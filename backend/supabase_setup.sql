-- Talent Intelligence Hub - Supabase Database Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Counties Table
CREATE TABLE IF NOT EXISTS counties (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(10) UNIQUE,
    population INTEGER,
    latitude FLOAT,
    longitude FLOAT,
    developer_count INTEGER DEFAULT 0,
    total_commits INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Developers Table
CREATE TABLE IF NOT EXISTS developers (
    id SERIAL PRIMARY KEY,
    github_username VARCHAR(100) UNIQUE NOT NULL,
    name VARCHAR(200),
    email_encrypted VARCHAR(200),
    county_id INTEGER REFERENCES counties(id),
    twitter_username VARCHAR(100),
    specialization VARCHAR(100),
    skills JSONB,
    total_commits INTEGER DEFAULT 0,
    total_repos INTEGER DEFAULT 0,
    activity_score FLOAT DEFAULT 0.0,
    created_at TIMESTAMP DEFAULT NOW(),
    last_updated TIMESTAMP DEFAULT NOW()
);

-- Repositories Table
CREATE TABLE IF NOT EXISTS repositories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    full_name VARCHAR(400) UNIQUE NOT NULL,
    owner_id INTEGER REFERENCES developers(id),
    language VARCHAR(50),
    stars INTEGER DEFAULT 0,
    commits_count INTEGER DEFAULT 0,
    is_private BOOLEAN DEFAULT FALSE,
    county_id INTEGER REFERENCES counties(id),
    last_activity TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Contributions Table
CREATE TABLE IF NOT EXISTS contributions (
    id SERIAL PRIMARY KEY,
    developer_id INTEGER REFERENCES developers(id),
    repo_id INTEGER REFERENCES repositories(id),
    commits INTEGER DEFAULT 0,
    date DATE,
    activity_score FLOAT DEFAULT 0.0,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Grants Table
CREATE TABLE IF NOT EXISTS grants (
    id SERIAL PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    description TEXT,
    category VARCHAR(100),
    amount VARCHAR(100),
    deadline TIMESTAMP,
    url VARCHAR(500),
    source VARCHAR(200),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Insert Kenya Counties Data
INSERT INTO counties (name, code, population, latitude, longitude) VALUES
('Nairobi', 'NRB', 4397073, -1.2921, 36.8219),
('Mombasa', 'MBA', 1208333, -4.0435, 39.6682),
('Kisumu', 'KSM', 1155574, -0.0917, 34.7680),
('Nakuru', 'NKR', 2162202, -0.3031, 36.0800),
('Uasin Gishu', 'UGS', 1163186, 0.5199, 35.2698),
('Kiambu', 'KBU', 2417735, -1.1714, 36.8356),
('Machakos', 'MKS', 1421932, -1.5177, 37.2634),
('Meru', 'MRU', 1545714, 0.0469, 37.6556),
('Nyeri', 'NYR', 759164, -0.4197, 36.9475),
('Kakamega', 'KKG', 1867579, 0.2827, 34.7519),
('Bungoma', 'BGM', 1670570, 0.5635, 34.5606),
('Trans Nzoia', 'TNZ', 990341, 1.0518, 34.9503),
('Kericho', 'KRC', 901777, -0.3676, 35.2839),
('Bomet', 'BMT', 875689, -0.7895, 35.3086),
('Nandi', 'NND', 885711, 0.1836, 35.1270),
('Baringo', 'BRG', 666763, 0.4684, 36.0891),
('Laikipia', 'LKP', 518560, 0.3629, 36.7820),
('Samburu', 'SMB', 310327, 1.2153, 36.9453),
('Turkana', 'TRK', 926976, 3.1167, 35.5989),
('West Pokot', 'WPK', 621241, 1.6208, 35.1115),
('Elgeyo Marakwet', 'EMW', 454480, 0.8333, 35.4667),
('Nyandarua', 'NYD', 638289, -0.1833, 36.5167),
('Kirinyaga', 'KRG', 610411, -0.6589, 37.3831),
('Murang''a', 'MRG', 1056640, -0.7833, 37.1500),
('Embu', 'EMB', 608599, -0.5392, 37.4575),
('Tharaka Nithi', 'THN', 393177, -0.2667, 37.9667),
('Kitui', 'KTI', 1136187, -1.3667, 38.0167),
('Makueni', 'MKN', 987653, -2.2667, 37.8333),
('Taita Taveta', 'TTT', 340671, -3.3167, 38.4833),
('Kilifi', 'KLF', 1453787, -3.6309, 39.8494),
('Kwale', 'KWL', 866820, -4.1833, 39.4500),
('Lamu', 'LMU', 143920, -2.2717, 40.9020),
('Tana River', 'TNR', 315943, -1.5167, 39.9833),
('Garissa', 'GRS', 841353, -0.4536, 39.6401),
('Wajir', 'WJR', 781263, 1.7500, 40.0667),
('Mandera', 'MND', 1025756, 3.9366, 41.8550),
('Marsabit', 'MSB', 459785, 2.3333, 37.9833),
('Isiolo', 'ISL', 268002, 0.3556, 37.5833),
('Kajiado', 'KJD', 1117840, -2.0978, 36.7820),
('Narok', 'NRK', 1157873, -1.0833, 35.8667),
('Vihiga', 'VHG', 590013, 0.0667, 34.7167),
('Busia', 'BSA', 893681, 0.4333, 34.1167),
('Siaya', 'SYA', 993183, 0.0667, 34.2833),
('Homa Bay', 'HMB', 1131950, -0.5167, 34.4500),
('Migori', 'MGR', 1116436, -1.0634, 34.4731),
('Nyamira', 'NYM', 605576, -0.5667, 34.9333)
ON CONFLICT (code) DO NOTHING;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_developers_username ON developers(github_username);
CREATE INDEX IF NOT EXISTS idx_developers_county ON developers(county_id);
CREATE INDEX IF NOT EXISTS idx_repositories_name ON repositories(name);
CREATE INDEX IF NOT EXISTS idx_repositories_language ON repositories(language);
CREATE INDEX IF NOT EXISTS idx_contributions_developer ON contributions(developer_id);
CREATE INDEX IF NOT EXISTS idx_contributions_repo ON contributions(repo_id);
CREATE INDEX IF NOT EXISTS idx_grants_category ON grants(category);
CREATE INDEX IF NOT EXISTS idx_grants_active ON grants(is_active);

-- Enable Row Level Security (RLS)
ALTER TABLE counties ENABLE ROW LEVEL SECURITY;
ALTER TABLE developers ENABLE ROW LEVEL SECURITY;
ALTER TABLE repositories ENABLE ROW LEVEL SECURITY;
ALTER TABLE contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE grants ENABLE ROW LEVEL SECURITY;

-- Create policies for public read access
CREATE POLICY "Public read access for counties" ON counties FOR SELECT USING (true);
CREATE POLICY "Public read access for developers" ON developers FOR SELECT USING (true);
CREATE POLICY "Public read access for repositories" ON repositories FOR SELECT USING (true);
CREATE POLICY "Public read access for contributions" ON contributions FOR SELECT USING (true);
CREATE POLICY "Public read access for grants" ON grants FOR SELECT USING (true);

-- Create policies for authenticated write access (you'll need to configure auth)
-- For now, allow service role to write
CREATE POLICY "Service role write access for developers" ON developers FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role write access for repositories" ON repositories FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role write access for contributions" ON contributions FOR ALL USING (auth.role() = 'service_role');
CREATE POLICY "Service role write access for grants" ON grants FOR ALL USING (auth.role() = 'service_role');

-- Create a function to update county statistics
CREATE OR REPLACE FUNCTION update_county_stats()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE counties
    SET 
        developer_count = (SELECT COUNT(*) FROM developers WHERE county_id = NEW.county_id),
        total_commits = (SELECT COALESCE(SUM(total_commits), 0) FROM developers WHERE county_id = NEW.county_id),
        updated_at = NOW()
    WHERE id = NEW.county_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-update county stats
CREATE TRIGGER update_county_stats_trigger
AFTER INSERT OR UPDATE ON developers
FOR EACH ROW
EXECUTE FUNCTION update_county_stats();

-- Create a view for dashboard overview
CREATE OR REPLACE VIEW dashboard_overview AS
SELECT 
    (SELECT COUNT(*) FROM developers) as total_developers,
    (SELECT COUNT(*) FROM repositories) as total_repositories,
    (SELECT COALESCE(SUM(total_commits), 0) FROM developers) as total_commits,
    (SELECT COUNT(*) FROM developers WHERE last_updated >= NOW() - INTERVAL '30 days') as active_developers_30d,
    (SELECT COUNT(*) FROM counties WHERE developer_count > 0) as counties_covered;

-- Grant access to the view
GRANT SELECT ON dashboard_overview TO anon, authenticated;

COMMENT ON TABLE counties IS 'Kenyan counties with developer statistics';
COMMENT ON TABLE developers IS 'Developer profiles with privacy-protected emails';
COMMENT ON TABLE repositories IS 'GitHub repositories tracked in the system';
COMMENT ON TABLE contributions IS 'Developer contributions to repositories';
COMMENT ON TABLE grants IS 'Available grants and opportunities';
