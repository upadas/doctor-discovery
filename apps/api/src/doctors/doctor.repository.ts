import { Pool } from "pg";
import type { CreateDoctor, Doctor, SearchDoctor, UpdateDoctor } from "./doctor.model";

export class DoctorRepository {
  constructor(private pool: Pool) {}

  async findAll(params: SearchDoctor): Promise<{ data: Doctor[]; total: number }> {
    const conditions: string[] = [];
    const values: unknown[] = [];
    let idx = 1;

    if (params.q) {
      conditions.push(`search_vector @@ plainto_tsquery('english', $${idx++})`);
      values.push(params.q);
    }
    if (params.specialty) {
      conditions.push(`lower(specialty) = lower($${idx++})`);
      values.push(params.specialty);
    }
    if (params.city) {
      conditions.push(`lower(location_city) = lower($${idx++})`);
      values.push(params.city);
    }
    if (params.state) {
      conditions.push(`lower(location_state) = lower($${idx++})`);
      values.push(params.state);
    }
    if (params.accepting_patients !== undefined) {
      conditions.push(`accepting_patients = $${idx++}`);
      values.push(params.accepting_patients);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
    const orderBy = params.sort === "name" ? "name ASC" : "rating DESC";

    const countSql = `SELECT COUNT(*) FROM doctors ${where}`;
    const dataSql = `
      SELECT id, name, email, specialty, bio, location_city, location_state,
             latitude, longitude, rating, review_count, accepting_patients,
             availability, languages, education, certifications, photo_url,
             verified, npi_number, created_at, updated_at
      FROM doctors ${where}
      ORDER BY ${orderBy}
      LIMIT $${idx++} OFFSET $${idx++}
    `;

    const [countResult, dataResult] = await Promise.all([
      this.pool.query(countSql, values),
      this.pool.query(dataSql, [...values, params.limit, params.offset]),
    ]);

    return {
      data: dataResult.rows,
      total: parseInt(countResult.rows[0].count, 10),
    };
  }

  async findById(id: string): Promise<Doctor | null> {
    const result = await this.pool.query(
      `SELECT * FROM doctors WHERE id = $1`,
      [id]
    );
    return result.rows[0] ?? null;
  }

  async create(data: CreateDoctor): Promise<Doctor> {
    const fields = Object.keys(data) as (keyof CreateDoctor)[];
    const placeholders = fields.map((_, i) => `$${i + 1}`).join(", ");
    const columns = fields.join(", ");
    const values = fields.map((f) => data[f]);

    const result = await this.pool.query(
      `INSERT INTO doctors (${columns}) VALUES (${placeholders}) RETURNING *`,
      values
    );
    return result.rows[0];
  }

  async update(id: string, data: UpdateDoctor): Promise<Doctor | null> {
    const fields = Object.keys(data) as (keyof UpdateDoctor)[];
    if (fields.length === 0) return this.findById(id);

    const setClauses = fields.map((f, i) => `${f} = $${i + 2}`).join(", ");
    const values = fields.map((f) => data[f]);

    const result = await this.pool.query(
      `UPDATE doctors SET ${setClauses}, updated_at = now() WHERE id = $1 RETURNING *`,
      [id, ...values]
    );
    return result.rows[0] ?? null;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.pool.query(
      `DELETE FROM doctors WHERE id = $1`,
      [id]
    );
    return (result.rowCount ?? 0) > 0;
  }
}
