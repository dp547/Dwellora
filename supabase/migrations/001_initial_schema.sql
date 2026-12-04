-- NESTMENT PostgreSQL Schema (Supabase Compatible)
-- Covers all 22 core tables with PKs, FKs, unique constraints, indexes, and updated_at triggers.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Generic updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. users (mirrors auth.users and stores role / account status)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  account_status TEXT NOT NULL DEFAULT 'active' CHECK (account_status IN ('active', 'suspended', 'deleted')),
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. user_profiles (personal details; limited public fields)
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  age_range TEXT CHECK (age_range IN ('21-25', '26-30', '31-35', '36-40', '41-50', '50+')),
  city TEXT NOT NULL DEFAULT 'Chennai',
  employment_status TEXT NOT NULL DEFAULT 'salaried' CHECK (employment_status IN ('salaried', 'self_employed', 'business_owner', 'freelancer', 'nri', 'other')),
  occupation TEXT,
  bio TEXT,
  is_discoverable BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. financial_profiles (STRICTLY PRIVATE unless explicitly shared with group/consent)
CREATE TABLE IF NOT EXISTS public.financial_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  annual_income_inr BIGINT NOT NULL DEFAULT 0 CHECK (annual_income_inr >= 0),
  monthly_income_inr BIGINT NOT NULL DEFAULT 0 CHECK (monthly_income_inr >= 0),
  approximate_savings_inr BIGINT NOT NULL DEFAULT 0 CHECK (approximate_savings_inr >= 0),
  available_down_payment_inr BIGINT NOT NULL DEFAULT 0 CHECK (available_down_payment_inr >= 0),
  existing_monthly_commitments_inr BIGINT NOT NULL DEFAULT 0 CHECK (existing_monthly_commitments_inr >= 0),
  preferred_property_budget_inr BIGINT NOT NULL DEFAULT 0 CHECK (preferred_property_budget_inr >= 0),
  share_summary_with_matches BOOLEAN NOT NULL DEFAULT FALSE,
  share_details_with_group BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. user_preferences (co-buying preferences used for compatibility scoring)
CREATE TABLE IF NOT EXISTS public.user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
  preferred_property_type TEXT NOT NULL DEFAULT 'apartment' CHECK (preferred_property_type IN ('apartment', 'villa', 'independent_house', 'plot', 'penthouse')),
  preferred_locations TEXT[] NOT NULL DEFAULT ARRAY['Chennai', 'OMR'],
  preferred_bedrooms INTEGER NOT NULL DEFAULT 3 CHECK (preferred_bedrooms BETWEEN 1 AND 6),
  purchase_timeline TEXT NOT NULL DEFAULT '3_6_months' CHECK (purchase_timeline IN ('immediate', '3_6_months', '6_12_months', '12_plus_months')),
  preferred_group_size INTEGER NOT NULL DEFAULT 3 CHECK (preferred_group_size BETWEEN 2 AND 8),
  purchase_purpose TEXT NOT NULL DEFAULT 'self_use' CHECK (purchase_purpose IN ('self_use', 'investment', 'hybrid')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. co_buyer_connections
CREATE TABLE IF NOT EXISTS public.co_buyer_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  recipient_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'blocked', 'saved')),
  compatibility_score INTEGER CHECK (compatibility_score BETWEEN 0 AND 100),
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT no_self_connection CHECK (requester_id <> recipient_id),
  CONSTRAINT unique_connection_pair UNIQUE (requester_id, recipient_id)
);

-- 6. co_buying_groups
CREATE TABLE IF NOT EXISTS public.co_buying_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  name TEXT NOT NULL,
  description TEXT,
  preferred_location TEXT NOT NULL DEFAULT 'OMR, Chennai',
  target_budget_inr BIGINT NOT NULL CHECK (target_budget_inr > 0),
  max_group_size INTEGER NOT NULL DEFAULT 4 CHECK (max_group_size BETWEEN 2 AND 10),
  status TEXT NOT NULL DEFAULT 'forming' CHECK (status IN ('forming', 'property_shortlisting', 'legal_review', 'completed', 'archived')),
  is_demo BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. group_members
CREATE TABLE IF NOT EXISTS public.group_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES public.co_buying_groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('creator', 'admin', 'member')),
  declared_contribution_inr BIGINT NOT NULL DEFAULT 0 CHECK (declared_contribution_inr >= 0),
  annual_income_shared_inr BIGINT NOT NULL DEFAULT 0 CHECK (annual_income_shared_inr >= 0),
  share_finances_with_group BOOLEAN NOT NULL DEFAULT TRUE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_group_member UNIQUE (group_id, user_id)
);

-- 8. group_invitations
CREATE TABLE IF NOT EXISTS public.group_invitations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES public.co_buying_groups(id) ON DELETE CASCADE,
  inviter_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  invitee_user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  invitee_email TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'cancelled')),
  message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. properties
CREATE TABLE IF NOT EXISTS public.properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  location TEXT NOT NULL,
  locality TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Chennai',
  state TEXT NOT NULL DEFAULT 'Tamil Nadu',
  price_inr BIGINT NOT NULL CHECK (price_inr > 0),
  property_type TEXT NOT NULL CHECK (property_type IN ('apartment', 'villa', 'independent_house', 'plot', 'penthouse')),
  bedrooms INTEGER NOT NULL DEFAULT 3 CHECK (bedrooms BETWEEN 0 AND 10),
  bathrooms INTEGER NOT NULL DEFAULT 2 CHECK (bathrooms BETWEEN 1 AND 10),
  built_up_area_sqft INTEGER NOT NULL CHECK (built_up_area_sqft > 0),
  description TEXT NOT NULL,
  amenities TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  nearby_facilities TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'verification_pending', 'verified')),
  is_demo BOOLEAN NOT NULL DEFAULT TRUE,
  listed_by_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. property_images
CREATE TABLE IF NOT EXISTS public.property_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. saved_properties
CREATE TABLE IF NOT EXISTS public.saved_properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_saved_property UNIQUE (user_id, property_id)
);

-- 12. group_properties (properties shortlisted by a co-buying group)
CREATE TABLE IF NOT EXISTS public.group_properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES public.co_buying_groups(id) ON DELETE CASCADE,
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  added_by_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'shortlisted' CHECK (status IN ('shortlisted', 'site_visit_planned', 'selected', 'rejected')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_group_property UNIQUE (group_id, property_id)
);

-- 13. financial_calculations
CREATE TABLE IF NOT EXISTS public.financial_calculations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  group_id UUID REFERENCES public.co_buying_groups(id) ON DELETE CASCADE,
  property_id UUID REFERENCES public.properties(id) ON DELETE SET NULL,
  title TEXT NOT NULL DEFAULT 'Affordability Estimate',
  property_price_inr BIGINT NOT NULL CHECK (property_price_inr > 0),
  co_buyer_count INTEGER NOT NULL CHECK (co_buyer_count >= 1),
  down_payment_percent NUMERIC(5,2) NOT NULL CHECK (down_payment_percent BETWEEN 5 AND 90),
  annual_interest_rate NUMERIC(5,2) NOT NULL CHECK (annual_interest_rate BETWEEN 1 AND 30),
  loan_tenure_years INTEGER NOT NULL CHECK (loan_tenure_years BETWEEN 1 AND 35),
  total_down_payment_inr BIGINT NOT NULL,
  loan_amount_inr BIGINT NOT NULL,
  estimated_monthly_emi_inr BIGINT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. group_contributions
CREATE TABLE IF NOT EXISTS public.group_contributions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES public.co_buying_groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  amount_inr BIGINT NOT NULL CHECK (amount_inr >= 0),
  contribution_type TEXT NOT NULL DEFAULT 'down_payment' CHECK (contribution_type IN ('down_payment', 'stamp_duty', 'registration', 'legal_fee', 'reserve')),
  status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'pending', 'verified_paid')),
  notes TEXT,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. ownership_allocations
CREATE TABLE IF NOT EXISTS public.ownership_allocations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES public.co_buying_groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  cash_contribution_inr BIGINT NOT NULL DEFAULT 0 CHECK (cash_contribution_inr >= 0),
  agreed_contribution_inr BIGINT NOT NULL DEFAULT 0 CHECK (agreed_contribution_inr >= 0),
  calculated_percentage NUMERIC(6,2) NOT NULL CHECK (calculated_percentage BETWEEN 0 AND 100),
  agreed_percentage NUMERIC(6,2) NOT NULL CHECK (agreed_percentage BETWEEN 0 AND 100),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_group_user_ownership UNIQUE (group_id, user_id)
);

-- 16. legal_checklists
CREATE TABLE IF NOT EXISTS public.legal_checklists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES public.co_buying_groups(id) ON DELETE CASCADE,
  item_key TEXT NOT NULL,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_by_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_group_checklist_item UNIQUE (group_id, item_key)
);

-- 17. uploaded_documents
CREATE TABLE IF NOT EXISTS public.uploaded_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID REFERENCES public.co_buying_groups(id) ON DELETE CASCADE,
  uploader_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('identity', 'address', 'income', 'property_title', 'encumbrance', 'agreement_draft', 'other')),
  storage_path TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size_bytes BIGINT NOT NULL DEFAULT 0,
  mime_type TEXT,
  visibility TEXT NOT NULL DEFAULT 'group_members' CHECK (visibility IN ('private', 'group_members', 'group_admins')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 18. exit_requests
CREATE TABLE IF NOT EXISTS public.exit_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES public.co_buying_groups(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  intended_exit_date DATE NOT NULL,
  transfer_option TEXT NOT NULL CHECK (transfer_option IN ('transfer_to_co_owner', 'find_replacement_co_owner', 'joint_property_sale')),
  proposed_transfer_to_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  proposed_ownership_percentage NUMERIC(6,2) NOT NULL CHECK (proposed_ownership_percentage BETWEEN 0 AND 100),
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'under_discussion', 'approved_next_steps', 'withdrawn', 'completed')),
  agreed_next_steps TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 19. notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('connection_request', 'group_invitation', 'group_update', 'property_update', 'document_reminder', 'contribution_reminder', 'exit_request', 'system')),
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  action_url TEXT,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 20. messages (group messaging accessible only to authorized group members)
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id UUID NOT NULL REFERENCES public.co_buying_groups(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 21. reports (user / property / group flagging for admin moderation)
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL CHECK (target_type IN ('user', 'property', 'group', 'message')),
  target_id UUID NOT NULL,
  reason TEXT NOT NULL,
  details TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'reviewing', 'resolved', 'dismissed')),
  resolution_notes TEXT,
  resolved_by_admin_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 22. admin_actions (audit log for administrative operations)
CREATE TABLE IF NOT EXISTS public.admin_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL,
  target_table TEXT NOT NULL,
  target_id UUID,
  summary TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for common query paths
CREATE INDEX IF NOT EXISTS idx_user_profiles_city ON public.user_profiles(city);
CREATE INDEX IF NOT EXISTS idx_connections_requester ON public.co_buyer_connections(requester_id);
CREATE INDEX IF NOT EXISTS idx_connections_recipient ON public.co_buyer_connections(recipient_id);
CREATE INDEX IF NOT EXISTS idx_group_members_group ON public.group_members(group_id);
CREATE INDEX IF NOT EXISTS idx_group_members_user ON public.group_members(user_id);
CREATE INDEX IF NOT EXISTS idx_group_invitations_invitee ON public.group_invitations(invitee_user_id);
CREATE INDEX IF NOT EXISTS idx_properties_locality ON public.properties(locality);
CREATE INDEX IF NOT EXISTS idx_properties_price ON public.properties(price_inr);
CREATE INDEX IF NOT EXISTS idx_properties_verification ON public.properties(verification_status);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON public.notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_messages_group_created ON public.messages(group_id, created_at);
CREATE INDEX IF NOT EXISTS idx_reports_status ON public.reports(status);

-- Attach updated_at triggers to all 22 tables
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'users', 'user_profiles', 'financial_profiles', 'user_preferences',
    'co_buyer_connections', 'co_buying_groups', 'group_members', 'group_invitations',
    'properties', 'property_images', 'saved_properties', 'group_properties',
    'financial_calculations', 'group_contributions', 'ownership_allocations',
    'legal_checklists', 'uploaded_documents', 'exit_requests',
    'notifications', 'messages', 'reports', 'admin_actions'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON public.%I;', tbl, tbl);
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();', tbl, tbl);
  END LOOP;
END $$;

-- Automatically sync new Supabase auth.users into public.users
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, phone, role, email_verified)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'phone', NULL),
    'user',
    NEW.email_confirmed_at IS NOT NULL
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    email_verified = EXCLUDED.email_verified;

  INSERT INTO public.user_profiles (user_id, full_name, city, employment_status)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'city', 'Chennai'),
    COALESCE(NEW.raw_user_meta_data->>'employment_type', 'salaried')
  )
  ON CONFLICT (user_id) DO NOTHING;

  INSERT INTO public.financial_profiles (user_id) VALUES (NEW.id) ON CONFLICT (user_id) DO NOTHING;
  INSERT INTO public.user_preferences (user_id) VALUES (NEW.id) ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();
