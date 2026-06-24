-- SQL schema for Aura Dental Portal setup in Supabase.
-- You can run this in the Supabase SQL Editor.

-- 1. Create appointments table
CREATE TABLE IF NOT EXISTS appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_name TEXT NOT NULL,
  patient_email TEXT NOT NULL,
  patient_phone TEXT,
  appointment_date DATE NOT NULL,
  time_slot TEXT NOT NULL,
  service_type TEXT NOT NULL,
  dentist_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- pending, approved, completed, cancelled
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS (optional but recommended)
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- Simple public policies for demo demonstration
CREATE POLICY "Allow public select of appointments" ON appointments FOR SELECT USING (true);
CREATE POLICY "Allow public insert of appointments" ON appointments FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update of appointments" ON appointments FOR UPDATE USING (true);

-- 2. Create treatments table (for history)
CREATE TABLE IF NOT EXISTS treatments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_email TEXT NOT NULL,
  treatment_name TEXT NOT NULL,
  dentist_name TEXT NOT NULL,
  date DATE NOT NULL,
  cost NUMERIC NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE treatments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public select of treatments" ON treatments FOR SELECT USING (true);
CREATE POLICY "Allow public insert of treatments" ON treatments FOR INSERT WITH CHECK (true);

-- 3. Create reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public select of reviews" ON reviews FOR SELECT USING (true);
CREATE POLICY "Allow public insert of reviews" ON reviews FOR INSERT WITH CHECK (true);

-- Insert demo sample data
INSERT INTO reviews (patient_name, rating, comment, date) VALUES
('Jane Doe', 5, 'Absolutely professional and pain-free cavity filling. Dr. Alex is the best!', '2026-06-15'),
('Milton Keynes', 4, 'Very friendly staff. Excellent checkup and hygienic clean.', '2026-06-18'),
('Alice Cooper', 5, 'The dental assistant was so gentle during the whitening procedure!', '2026-06-20')
ON CONFLICT DO NOTHING;
