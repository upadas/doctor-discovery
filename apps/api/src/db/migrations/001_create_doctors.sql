CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS doctors (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          TEXT NOT NULL,
  email         TEXT UNIQUE NOT NULL,
  specialty     TEXT NOT NULL,
  bio           TEXT,
  location_city TEXT NOT NULL,
  location_state TEXT NOT NULL,
  latitude      DECIMAL(9,6),
  longitude     DECIMAL(9,6),
  rating        DECIMAL(3,2) DEFAULT 0,
  review_count  INTEGER DEFAULT 0,
  accepting_patients BOOLEAN DEFAULT true,
  availability  JSONB,
  languages     TEXT[],
  education     JSONB,
  certifications TEXT[],
  photo_url     TEXT,
  verified      BOOLEAN DEFAULT false,
  npi_number    TEXT UNIQUE,
  created_at    TIMESTAMPTZ DEFAULT now(),
  updated_at    TIMESTAMPTZ DEFAULT now(),
  search_vector TSVECTOR GENERATED ALWAYS AS (
    to_tsvector('english', name || ' ' || specialty || ' ' || location_city)
  ) STORED
);

CREATE INDEX IF NOT EXISTS idx_doctors_search ON doctors USING GIN(search_vector);
CREATE INDEX IF NOT EXISTS idx_doctors_specialty ON doctors(specialty);
CREATE INDEX IF NOT EXISTS idx_doctors_location ON doctors(location_city, location_state);
CREATE INDEX IF NOT EXISTS idx_doctors_rating ON doctors(rating DESC);
CREATE INDEX IF NOT EXISTS idx_doctors_accepting ON doctors(accepting_patients) WHERE accepting_patients = true;
