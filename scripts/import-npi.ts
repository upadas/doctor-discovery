/**
 * NPI Registry Import Script
 *
 * Pulls doctor data from the public NPI Registry API and imports it via the
 * local doctor API. Targets ~50-100 doctors for v1 launch.
 *
 * Usage:
 *   npx tsx scripts/import-npi.ts --state CA --limit 50
 *   npx tsx scripts/import-npi.ts --state NY --specialty "207Q00000X" --limit 30
 *
 * NPI API docs: https://npiregistry.cms.hhs.gov/api
 * Taxonomy codes: https://nucc.org/index.php/code-lists-mainmenu-41
 */

const NPI_API = "https://npiregistry.cms.hhs.gov/api";
const LOCAL_API = process.env.API_URL ?? "http://localhost:4000";

interface NpiResult {
  number: string;
  basic: {
    first_name?: string;
    last_name?: string;
    middle_name?: string;
    credential?: string;
    gender?: string;
    sole_proprietor?: string;
  };
  addresses: Array<{
    address_purpose: string;
    address_1: string;
    city: string;
    state: string;
    postal_code: string;
  }>;
  taxonomies: Array<{
    code: string;
    desc: string;
    primary: boolean;
    state?: string;
  }>;
  emails?: string[];
}

interface NpiResponse {
  result_count: number;
  results: NpiResult[];
}

// Map common NPI taxonomy codes to friendly specialty names
const TAXONOMY_MAP: Record<string, string> = {
  "207Q00000X": "Family Medicine",
  "207R00000X": "Internal Medicine",
  "207RC0000X": "Cardiology",
  "207RD0101X": "Gastroenterology",
  "207RE0101X": "Endocrinology",
  "207RG0100X": "Gastroenterology",
  "207RN0300X": "Nephrology",
  "207RP1001X": "Pulmonology",
  "2084P0800X": "Psychiatry",
  "208600000X": "Surgery",
  "207L00000X": "Anesthesiology",
  "207X00000X": "Orthopedics",
  "207W00000X": "Ophthalmology",
  "207Y00000X": "Otolaryngology",
  "207ZP0101X": "Pathology",
  "2085R0001X": "Radiology",
  "207V00000X": "Obstetrics & Gynecology",
  "208000000X": "Pediatrics",
  "207N00000X": "Dermatology",
  "208G00000X": "Oncology",
  "207P00000X": "Emergency Medicine",
  "208800000X": "Urology",
  "207RH0000X": "Hematology",
  "207RN0200X": "Neurology",
};

async function fetchNpiPage(
  state: string,
  taxonomyCode: string | null,
  skip: number,
  limit: number
): Promise<NpiResponse> {
  const params = new URLSearchParams({
    version: "2.1",
    enumeration_type: "NPI-1",
    state,
    limit: String(Math.min(limit, 200)),
    skip: String(skip),
  });
  if (taxonomyCode) params.set("taxonomy_description", taxonomyCode);

  const url = `${NPI_API}/?${params.toString()}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`NPI API error: ${res.status}`);
  return res.json();
}

function extractDoctor(npi: NpiResult) {
  const loc = npi.addresses.find((a) => a.address_purpose === "LOCATION") ?? npi.addresses[0];
  const taxonomy = npi.taxonomies.find((t) => t.primary) ?? npi.taxonomies[0];

  const firstName = npi.basic.first_name ?? "";
  const lastName = npi.basic.last_name ?? "";
  const credential = npi.basic.credential ? `, ${npi.basic.credential}` : "";
  const name = `${firstName} ${lastName}${credential}`.trim();

  if (!name || !loc?.city || !loc?.state) return null;

  const specialty = taxonomy
    ? TAXONOMY_MAP[taxonomy.code] ?? taxonomy.desc ?? "General Practice"
    : "General Practice";

  return {
    name,
    email: `${npi.number}@npi.placeholder.doctordiscovery.com`,
    specialty,
    location_city: loc.city,
    location_state: loc.state,
    npi_number: npi.number,
    accepting_patients: true,
    verified: false,
  };
}

async function importDoctor(doctor: ReturnType<typeof extractDoctor>) {
  if (!doctor) return { ok: false, reason: "skip" };
  const res = await fetch(`${LOCAL_API}/api/doctors`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(doctor),
  });
  if (res.status === 409) return { ok: false, reason: "duplicate" };
  if (!res.ok) {
    const body = await res.text();
    return { ok: false, reason: `api-error: ${res.status} ${body}` };
  }
  return { ok: true };
}

async function main() {
  const args = process.argv.slice(2);
  const state = args[args.indexOf("--state") + 1] ?? "CA";
  const targetLimit = parseInt(args[args.indexOf("--limit") + 1] ?? "50", 10);
  const taxonomyCode = args.includes("--specialty") ? args[args.indexOf("--specialty") + 1] : null;

  console.log(`Importing up to ${targetLimit} doctors in ${state}...`);

  let imported = 0;
  let skipped = 0;
  let skip = 0;
  const pageSize = 50;

  while (imported < targetLimit) {
    const data = await fetchNpiPage(state, taxonomyCode, skip, pageSize);
    if (!data.results || data.results.length === 0) break;

    for (const npi of data.results) {
      if (imported >= targetLimit) break;
      const doctor = extractDoctor(npi);
      const result = await importDoctor(doctor);
      if (result.ok) {
        imported++;
        console.log(`  [${imported}] Imported: ${doctor?.name} (${doctor?.specialty})`);
      } else {
        skipped++;
      }
    }

    skip += pageSize;
    if (data.results.length < pageSize) break;
  }

  console.log(`\nDone. Imported: ${imported}, Skipped: ${skipped}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
