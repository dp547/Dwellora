-- NESTMENT Demo Seed Data (Chennai Pilot)
-- Clearly marked as DEMO DATA (`is_demo = TRUE`). Never represents real individuals or verified live listings.

-- 15 Sample Demo Users (including 1 admin + 14 co-buyers)
INSERT INTO public.users (id, email, phone, role, email_verified, onboarding_completed, is_demo) VALUES
  ('10000000-0000-4000-8000-000000000001', 'arjun.subramanian@demo.nestment.in', '+91 98401 11001', 'user', TRUE, TRUE, TRUE),
  ('10000000-0000-4000-8000-000000000002', 'priya.nair@demo.nestment.in', '+91 98401 11002', 'user', TRUE, TRUE, TRUE),
  ('10000000-0000-4000-8000-000000000003', 'karthik.venkatesh@demo.nestment.in', '+91 98401 11003', 'user', TRUE, TRUE, TRUE),
  ('10000000-0000-4000-8000-000000000004', 'divya.krishnan@demo.nestment.in', '+91 98401 11004', 'user', TRUE, TRUE, TRUE),
  ('10000000-0000-4000-8000-000000000005', 'vikram.rajagopal@demo.nestment.in', '+91 98401 11005', 'user', TRUE, TRUE, TRUE),
  ('10000000-0000-4000-8000-000000000006', 'ananya.sharma@demo.nestment.in', '+91 98401 11006', 'user', TRUE, TRUE, TRUE),
  ('10000000-0000-4000-8000-000000000007', 'rohit.menon@demo.nestment.in', '+91 98401 11007', 'user', TRUE, TRUE, TRUE),
  ('10000000-0000-4000-8000-000000000008', 'meera.iyer@demo.nestment.in', '+91 98401 11008', 'user', TRUE, TRUE, TRUE),
  ('10000000-0000-4000-8000-000000000009', 'siddharth.raman@demo.nestment.in', '+91 98401 11009', 'user', TRUE, TRUE, TRUE),
  ('10000000-0000-4000-8000-000000000010', 'kavya.balaji@demo.nestment.in', '+91 98401 11010', 'user', TRUE, TRUE, TRUE),
  ('10000000-0000-4000-8000-000000000011', 'harish.natarajan@demo.nestment.in', '+91 98401 11011', 'user', TRUE, TRUE, TRUE),
  ('10000000-0000-4000-8000-000000000012', 'sneha.srinivasan@demo.nestment.in', '+91 98401 11012', 'user', TRUE, TRUE, TRUE),
  ('10000000-0000-4000-8000-000000000013', 'aditya.prakash@demo.nestment.in', '+91 98401 11013', 'user', TRUE, TRUE, TRUE),
  ('10000000-0000-4000-8000-000000000014', 'lakshmi.sundaram@demo.nestment.in', '+91 98401 11014', 'user', TRUE, TRUE, TRUE),
  ('10000000-0000-4000-8000-000000000015', 'admin.nestment@demo.nestment.in', '+91 98401 11099', 'admin', TRUE, TRUE, TRUE)
ON CONFLICT (id) DO NOTHING;

-- User Profiles
INSERT INTO public.user_profiles (user_id, full_name, age_range, city, employment_status, occupation, bio) VALUES
  ('10000000-0000-4000-8000-000000000001', 'Arjun Subramanian', '26-30', 'Chennai', 'salaried', 'Senior Software Engineer', 'Working along OMR IT Corridor, exploring co-ownership for a 3BHK in Sholinganallur/OMR.'),
  ('10000000-0000-4000-8000-000000000002', 'Priya Nair', '26-30', 'Chennai', 'salaried', 'Product Manager', 'Fintech PM looking to co-buy a modern apartment near Sholinganallur with 2-3 transparent partners.'),
  ('10000000-0000-4000-8000-000000000003', 'Karthik Venkatesh', '31-35', 'Chennai', 'salaried', 'Solutions Architect', 'Interested in OMR and Velachery gated communities for long-term equity building.'),
  ('10000000-0000-4000-8000-000000000004', 'Divya Krishnan', '26-30', 'Chennai', 'salaried', 'Data Scientist', 'Prefer Porur or Velachery residential projects close to metro expansion.'),
  ('10000000-0000-4000-8000-000000000005', 'Vikram Rajagopal', '31-35', 'Chennai', 'business_owner', 'SaaS Founder', 'Seeking co-owners for a spacious villa or 4BHK along ECR/OMR.'),
  ('10000000-0000-4000-8000-000000000006', 'Ananya Sharma', '26-30', 'Chennai', 'salaried', 'UX Lead', 'Looking for 2-3 compatible professionals for a 3BHK near Medavakkam or Pallikaranai.'),
  ('10000000-0000-4000-8000-000000000007', 'Rohit Menon', '31-35', 'Chennai', 'salaried', 'Finance Controller', 'Focused on clear legal documentation and conservative EMI ratios in Velachery.'),
  ('10000000-0000-4000-8000-000000000008', 'Meera Iyer', '36-40', 'Chennai', 'self_employed', 'Independent Architect', 'Interested in Tambaram and Medavakkam independent houses or low-rise apartments.'),
  ('10000000-0000-4000-8000-000000000009', 'Siddharth Raman', '26-30', 'Chennai', 'salaried', 'Cloud Engineer', 'First-time buyer seeking co-buyers for an OMR apartment within 6 months.'),
  ('10000000-0000-4000-8000-000000000010', 'Kavya Balaji', '21-25', 'Chennai', 'salaried', 'Management Consultant', 'Exploring co-buying with siblings or peers in Porur and Tambaram.'),
  ('10000000-0000-4000-8000-000000000011', 'Harish Natarajan', '31-35', 'Chennai', 'salaried', 'Cybersecurity Lead', 'Looking at Sholinganallur and Pallikaranai apartments for hybrid living/investment.'),
  ('10000000-0000-4000-8000-000000000012', 'Sneha Srinivasan', '26-30', 'Chennai', 'salaried', 'Biotech Researcher', 'Searching for calm gated communities in Porur with strong RERA records.'),
  ('10000000-0000-4000-8000-000000000013', 'Aditya Prakash', '36-40', 'Chennai', 'nri', 'Principal Engineer', 'NRI planning joint family/peer co-ownership in Velachery or OMR.'),
  ('10000000-0000-4000-8000-000000000014', 'Lakshmi Sundaram', '31-35', 'Chennai', 'salaried', 'Healthcare Operations Lead', 'Preferring Tambaram or Pallikaranai 3BHK units near hospitals and transit.'),
  ('10000000-0000-4000-8000-000000000015', 'Nandini Rao (Admin)', '31-35', 'Chennai', 'salaried', 'Platform Trust & Safety Lead', 'NESTMENT Platform Administrator (Demo).')
ON CONFLICT (user_id) DO NOTHING;

-- Financial Profiles (Demo figures in INR)
INSERT INTO public.financial_profiles (user_id, annual_income_inr, monthly_income_inr, approximate_savings_inr, available_down_payment_inr, existing_monthly_commitments_inr, preferred_property_budget_inr) VALUES
  ('10000000-0000-4000-8000-000000000001', 1500000, 125000, 1800000, 1500000, 15000, 9000000),
  ('10000000-0000-4000-8000-000000000002', 1800000, 150000, 2200000, 1800000, 12000, 9500000),
  ('10000000-0000-4000-8000-000000000003', 2000000, 166000, 2500000, 1500000, 20000, 9000000),
  ('10000000-0000-4000-8000-000000000004', 1600000, 133000, 1500000, 1200000, 10000, 8000000),
  ('10000000-0000-4000-8000-000000000005', 2800000, 233000, 4000000, 2500000, 30000, 14000000),
  ('10000000-0000-4000-8000-000000000006', 1400000, 116000, 1400000, 1000000, 8000, 7500000),
  ('10000000-0000-4000-8000-000000000007', 2200000, 183000, 3000000, 2000000, 18000, 10500000),
  ('10000000-0000-4000-8000-000000000008', 1700000, 141000, 2100000, 1400000, 15000, 8500000),
  ('10000000-0000-4000-8000-000000000009', 1550000, 129000, 1750000, 1400000, 10000, 9000000),
  ('10000000-0000-4000-8000-000000000010', 1200000, 100000, 1100000, 900000, 5000, 6500000),
  ('10000000-0000-4000-8000-000000000011', 1900000, 158000, 2400000, 1600000, 14000, 9500000),
  ('10000000-0000-4000-8000-000000000012', 1350000, 112000, 1300000, 1100000, 7000, 7500000),
  ('10000000-0000-4000-8000-000000000013', 3200000, 266000, 5000000, 3000000, 25000, 15000000),
  ('10000000-0000-4000-8000-000000000014', 1450000, 120000, 1600000, 1200000, 9000, 7800000),
  ('10000000-0000-4000-8000-000000000015', 0, 0, 0, 0, 0, 0)
ON CONFLICT (user_id) DO NOTHING;

-- User Preferences
INSERT INTO public.user_preferences (user_id, preferred_property_type, preferred_locations, preferred_bedrooms, purchase_timeline, preferred_group_size, purchase_purpose) VALUES
  ('10000000-0000-4000-8000-000000000001', 'apartment', ARRAY['Chennai', 'OMR', 'Sholinganallur'], 3, '3_6_months', 3, 'self_use'),
  ('10000000-0000-4000-8000-000000000002', 'apartment', ARRAY['Chennai', 'Sholinganallur', 'OMR'], 3, '3_6_months', 3, 'self_use'),
  ('10000000-0000-4000-8000-000000000003', 'apartment', ARRAY['Chennai', 'OMR', 'Velachery'], 3, '3_6_months', 3, 'self_use'),
  ('10000000-0000-4000-8000-000000000004', 'apartment', ARRAY['Porur', 'Velachery', 'Chennai'], 3, '6_12_months', 3, 'self_use'),
  ('10000000-0000-4000-8000-000000000005', 'villa', ARRAY['Sholinganallur', 'OMR'], 4, '6_12_months', 4, 'investment'),
  ('10000000-0000-4000-8000-000000000006', 'apartment', ARRAY['Medavakkam', 'Pallikaranai'], 3, '3_6_months', 3, 'self_use'),
  ('10000000-0000-4000-8000-000000000007', 'apartment', ARRAY['Velachery', 'OMR'], 3, 'immediate', 3, 'hybrid'),
  ('10000000-0000-4000-8000-000000000008', 'independent_house', ARRAY['Tambaram', 'Medavakkam'], 3, '6_12_months', 2, 'self_use'),
  ('10000000-0000-4000-8000-000000000009', 'apartment', ARRAY['OMR', 'Sholinganallur'], 3, '3_6_months', 3, 'self_use'),
  ('10000000-0000-4000-8000-000000000010', 'apartment', ARRAY['Porur', 'Tambaram'], 2, '12_plus_months', 2, 'self_use'),
  ('10000000-0000-4000-8000-000000000011', 'apartment', ARRAY['Sholinganallur', 'Pallikaranai'], 3, '3_6_months', 3, 'hybrid'),
  ('10000000-0000-4000-8000-000000000012', 'apartment', ARRAY['Porur', 'Chennai'], 3, '6_12_months', 3, 'self_use'),
  ('10000000-0000-4000-8000-000000000013', 'villa', ARRAY['Velachery', 'OMR'], 4, '6_12_months', 3, 'investment'),
  ('10000000-0000-4000-8000-000000000014', 'apartment', ARRAY['Tambaram', 'Pallikaranai'], 3, '3_6_months', 3, 'self_use'),
  ('10000000-0000-4000-8000-000000000015', 'apartment', ARRAY['Chennai'], 3, '12_plus_months', 2, 'self_use')
ON CONFLICT (user_id) DO NOTHING;

-- 10 Sample Chennai Demo Properties
INSERT INTO public.properties (id, title, location, locality, city, state, price_inr, property_type, bedrooms, bathrooms, built_up_area_sqft, description, amenities, nearby_facilities, latitude, longitude, verification_status, is_demo) VALUES
  ('20000000-0000-4000-8000-000000000001', 'Aurelia Residences OMR', 'OMR IT Corridor, Chennai', 'OMR', 'Chennai', 'Tamil Nadu', 9000000, 'apartment', 3, 3, 1680, '[DEMO LISTING] Contemporary 3BHK sky-terrace residence along Old Mahabalipuram Road designed for co-living professionals.', ARRAY['Clubhouse', '24/7 Security', 'EV Charging', 'Gymnasium', 'Covered Parking', 'Solar Backup'], ARRAY['TCS Siruseri (3.2 km)', 'Upcoming Metro Station (900 m)', 'Chettinad Health City (4.5 km)'], 12.8812, 80.2279, 'verified', TRUE),
  ('20000000-0000-4000-8000-000000000002', 'Sholinganallur Crest Towers', 'Sholinganallur Junction, Chennai', 'Sholinganallur', 'Chennai', 'Tamil Nadu', 10500000, 'apartment', 3, 3, 1820, '[DEMO LISTING] Spacious corner 3BHK unit in a gated enclave near Sholinganallur tech parks.', ARRAY['Swimming Pool', 'Co-Working Lounge', 'Jogging Track', 'CCTV', 'Power Backup'], ARRAY['Infosys & Wipro Campus (2.1 km)', 'Gleneagles Global Hospital (3.8 km)', 'PSBB Millennium School (1.8 km)'], 12.9010, 80.2279, 'verified', TRUE),
  ('20000000-0000-4000-8000-000000000003', 'Velachery Heritage Greens', 'Velachery Main Road, Chennai', 'Velachery', 'Chennai', 'Tamil Nadu', 12400000, 'apartment', 3, 3, 1950, '[DEMO LISTING] Central South Chennai residence close to MRTS and Phoenix Marketcity.', ARRAY['Rooftop Garden', 'Gym', 'Intercom', 'Rainwater Harvesting', '2 Covered Car Parks'], ARRAY['Phoenix Marketcity (1.4 km)', 'Velachery MRTS (1.1 km)', 'IIT Madras Gate (4.2 km)'], 12.9815, 80.2180, 'verified', TRUE),
  ('20000000-0000-4000-8000-000000000004', 'Porur Lakeview Enclave', 'Mount Poonamallee Road, Porur, Chennai', 'Porur', 'Chennai', 'Tamil Nadu', 7800000, 'apartment', 3, 2, 1460, '[DEMO LISTING] Value-focused 3BHK apartment overlooking Porur Lake with easy DLF IT Park access.', ARRAY['Children Play Area', 'Multipurpose Hall', '24/7 Water Supply', 'Security'], ARRAY['DLF IT Park (2.4 km)', 'Sri Ramachandra Medical Centre (1.6 km)', 'Porur Junction (1.2 km)'], 13.0382, 80.1565, 'verification_pending', TRUE),
  ('20000000-0000-4000-8000-000000000005', 'Medavakkam Courtyard Villas', 'Medavakkam-Mambakkam Link Rd, Chennai', 'Medavakkam', 'Chennai', 'Tamil Nadu', 14200000, 'villa', 4, 4, 2450, '[DEMO LISTING] Gated duplex villa ideal for 3-4 co-buyers seeking shared equity and private garden spaces.', ARRAY['Private Garden', 'Clubhouse', 'Solar Water Heater', 'Visitor Parking', 'Gated Security'], ARRAY['Medavakkam Bus Terminus (2.0 km)', 'Pallikaranai Marsh Eco Park (3.1 km)', 'Vels University (4.0 km)'], 12.9171, 80.1923, 'verified', TRUE),
  ('20000000-0000-4000-8000-000000000006', 'Tambaram East Horizon Homes', 'Tambaram East, Chennai', 'Tambaram', 'Chennai', 'Tamil Nadu', 6800000, 'apartment', 3, 2, 1340, '[DEMO LISTING] Accessible residential apartment near Tambaram railway station and GST Road.', ARRAY['Lift', 'Power Backup', 'Covered Two-Wheeler & Car Parking', 'CCTV'], ARRAY['Tambaram Railway Station (2.2 km)', 'Madras Christian College (2.5 km)', 'Chromepet GH (4.8 km)'], 12.9249, 80.1275, 'unverified', TRUE),
  ('20000000-0000-4000-8000-000000000007', 'Pallikaranai Eco Heights', 'Velachery-Tambaram Main Rd, Pallikaranai', 'Pallikaranai', 'Chennai', 'Tamil Nadu', 8200000, 'apartment', 3, 2, 1520, '[DEMO LISTING] Modern mid-rise apartments connecting Velachery, OMR, and GST Road.', ARRAY['Gymnasium', 'Indoor Games', 'EV Charging Point', 'Fire Safety'], ARRAY['Kamakshi Memorial Hospital (2.9 km)', 'NIOT Campus (1.7 km)', 'Velachery Bypass (3.5 km)'], 12.9394, 80.2059, 'verified', TRUE),
  ('20000000-0000-4000-8000-000000000008', 'OMR Navallur Sky Penthouse', 'Navallur OMR, Chennai', 'OMR', 'Chennai', 'Tamil Nadu', 16500000, 'penthouse', 4, 4, 2780, '[DEMO LISTING] Dual-level penthouse designed for multi-partner ownership with separate private suites.', ARRAY['Private Deck', 'Infinity Pool Access', 'Concierge Desk', 'Smart Locks', '3 Car Parks'], ARRAY['Marina Mall OMR (1.0 km)', 'SIPCOT IT Park (2.8 km)', 'Hindustan University (4.1 km)'], 12.8458, 80.2265, 'verification_pending', TRUE),
  ('20000000-0000-4000-8000-000000000009', 'Tambaram Independent Corner Plot & Villa', 'Selaiyur, Tambaram, Chennai', 'Tambaram', 'Chennai', 'Tamil Nadu', 9600000, 'independent_house', 3, 3, 1850, '[DEMO LISTING] Independent two-storey house with dual-entry layout suitable for two co-owning families.', ARRAY['Terrace Solar Provision', 'Rainwater Sump', '2 Car Garages', 'Compound Wall'], ARRAY['Camp Road Junction (1.3 km)', 'Bharath University (2.1 km)', 'Tambaram Sanatorium (3.4 km)'], 12.9122, 80.1419, 'unverified', TRUE),
  ('20000000-0000-4000-8000-000000000010', 'Chennai Central Boutique Residences', 'Guindy-Velachery Link, Chennai', 'Chennai', 'Chennai', 'Tamil Nadu', 11200000, 'apartment', 3, 3, 1740, '[DEMO LISTING] Boutique low-density 3BHK apartments with quick metro access to Guindy and Anna Salai.', ARRAY['Rooftop Lounge', 'Fitness Studio', '24x7 Security', 'EV Bay'], ARRAY['Guindy Metro (2.3 km)', 'Olympia Tech Park (2.7 km)', 'Velachery Checkpost (1.5 km)'], 13.0068, 80.2206, 'verified', TRUE)
ON CONFLICT (id) DO NOTHING;

-- 5 Sample Co-Buying Groups
INSERT INTO public.co_buying_groups (id, creator_id, name, description, preferred_location, target_budget_inr, max_group_size, status, is_demo) VALUES
  ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'OMR Tech Collective', '[DEMO GROUP] Three OMR tech professionals pooling down payment for a 3BHK in Sholinganallur / OMR.', 'OMR & Sholinganallur, Chennai', 9000000, 3, 'property_shortlisting', TRUE),
  ('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000004', 'Porur Lake Co-Owners', '[DEMO GROUP] Salaried professionals exploring 3BHK apartments in Porur near DLF IT Park.', 'Porur, Chennai', 7800000, 3, 'forming', TRUE),
  ('30000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000005', 'Medavakkam Villa Syndicate', '[DEMO GROUP] Four co-buyers evaluating Medavakkam Courtyard Villas for long-term shared ownership.', 'Medavakkam, Chennai', 14200000, 4, 'legal_review', TRUE),
  ('30000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000007', 'Velachery Equity Partners', '[DEMO GROUP] Finance and tech professionals planning joint purchase near Velachery MRTS.', 'Velachery, Chennai', 12400000, 3, 'property_shortlisting', TRUE),
  ('30000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000008', 'Tambaram Dual-Home Group', '[DEMO GROUP] Two co-buyers targeting an independent home in Tambaram East.', 'Tambaram, Chennai', 9600000, 2, 'forming', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Group Members for OMR Tech Collective (exact prompt example: 15L + 18L + 20L = 53L income; 20L + 15L + 10L = 45L contribution)
INSERT INTO public.group_members (group_id, user_id, role, declared_contribution_inr, annual_income_shared_inr) VALUES
  ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 'creator', 2000000, 1500000),
  ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', 'member', 1500000, 1800000),
  ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000003', 'member', 1000000, 2000000),
  ('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000004', 'creator', 1200000, 1600000),
  ('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000012', 'member', 1100000, 1350000),
  ('30000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000005', 'creator', 2500000, 2800000),
  ('30000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000006', 'member', 1000000, 1400000),
  ('30000000-0000-4000-8000-000000000003', '10000000-0000-4000-8000-000000000011', 'member', 1600000, 1900000),
  ('30000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000007', 'creator', 2000000, 2200000),
  ('30000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000013', 'member', 3000000, 3200000),
  ('30000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000008', 'creator', 1400000, 1700000)
ON CONFLICT (group_id, user_id) DO NOTHING;

-- Sample Ownership Allocations for OMR Tech Collective
INSERT INTO public.ownership_allocations (group_id, user_id, cash_contribution_inr, agreed_contribution_inr, calculated_percentage, agreed_percentage, notes) VALUES
  ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', 2000000, 2000000, 44.44, 44.44, 'Proposed initial allocation subject to legal co-ownership agreement.'),
  ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', 1500000, 1500000, 33.33, 33.33, 'Proposed initial allocation subject to legal co-ownership agreement.'),
  ('30000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000003', 1000000, 1000000, 22.22, 22.22, 'Proposed initial allocation subject to legal co-ownership agreement.')
ON CONFLICT (group_id, user_id) DO NOTHING;

-- Sample Invitations
INSERT INTO public.group_invitations (group_id, inviter_id, invitee_user_id, invitee_email, status, message) VALUES
  ('30000000-0000-4000-8000-000000000002', '10000000-0000-4000-8000-000000000004', '10000000-0000-4000-8000-000000000001', 'arjun.subramanian@demo.nestment.in', 'pending', 'Hi Arjun, we are exploring 3BHK units in Porur and think your profile aligns well.'),
  ('30000000-0000-4000-8000-000000000005', '10000000-0000-4000-8000-000000000008', '10000000-0000-4000-8000-000000000014', 'lakshmi.sundaram@demo.nestment.in', 'pending', 'Looking for a second co-owner for our Tambaram East independent house shortlist.');

-- Sample Financial Calculation
INSERT INTO public.financial_calculations (user_id, group_id, property_id, title, property_price_inr, co_buyer_count, down_payment_percent, annual_interest_rate, loan_tenure_years, total_down_payment_inr, loan_amount_inr, estimated_monthly_emi_inr) VALUES
  ('10000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', 'Aurelia Residences OMR - 3 Co-Buyers Estimate', 9000000, 3, 20.00, 8.75, 20, 1800000, 7200000, 63627);

-- Sample Notifications
INSERT INTO public.notifications (user_id, type, title, body, action_url, is_read) VALUES
  ('10000000-0000-4000-8000-000000000001', 'group_invitation', 'Group Invitation: Porur Lake Co-Owners', 'Divya Krishnan invited you to join Porur Lake Co-Owners (Demo).', '/groups', FALSE),
  ('10000000-0000-4000-8000-000000000001', 'document_reminder', 'Legal Readiness Checklist Reminder', 'Review Property Title Verification and Encumbrance Certificate items with an independent lawyer.', '/groups/30000000-0000-4000-8000-000000000001/documents', FALSE),
  ('10000000-0000-4000-8000-000000000001', 'property_update', 'Demo Property Verified: Aurelia Residences OMR', 'Aurelia Residences OMR in your shortlist is marked Verified in demo records.', '/properties/20000000-0000-4000-8000-000000000001', TRUE);
