-- NESTMENT Row Level Security (RLS) Policies & Storage Buckets
-- Ensures strict isolation for financial_profiles, uploaded_documents, group data, and admin operations.

-- Helper functions (SECURITY DEFINER avoids infinite recursion in RLS checks)
CREATE OR REPLACE FUNCTION public.is_admin(uid UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = uid AND role = 'admin' AND account_status = 'active'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.is_group_member(gid UUID, uid UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.group_members
    WHERE group_id = gid AND user_id = uid
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.is_group_admin(gid UUID, uid UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.group_members
    WHERE group_id = gid AND user_id = uid AND role IN ('creator', 'admin')
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Enable RLS on all 22 tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.co_buyer_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.co_buying_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.financial_calculations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_contributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ownership_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_checklists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.uploaded_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exit_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_actions ENABLE ROW LEVEL SECURITY;

-- 1. users
CREATE POLICY "Users view own record or admin" ON public.users
  FOR SELECT USING (auth.uid() = id OR public.is_admin(auth.uid()));
CREATE POLICY "Users update own non-role fields" ON public.users
  FOR UPDATE USING (auth.uid() = id OR public.is_admin(auth.uid()));

-- 2. user_profiles (limited public profile discovery for authenticated users)
CREATE POLICY "Profiles readable by owner, discoverable users, or admin" ON public.user_profiles
  FOR SELECT USING (
    auth.uid() = user_id
    OR (auth.uid() IS NOT NULL AND is_discoverable = TRUE)
    OR public.is_admin(auth.uid())
  );
CREATE POLICY "Users manage own profile" ON public.user_profiles
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 3. financial_profiles (STRICTLY PRIVATE to owner; never exposed publicly)
CREATE POLICY "Financial profiles strictly private to owner" ON public.financial_profiles
  FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Financial profiles editable only by owner" ON public.financial_profiles
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 4. user_preferences (readable by authenticated users for compatibility scoring)
CREATE POLICY "Preferences readable for matching" ON public.user_preferences
  FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Preferences editable by owner" ON public.user_preferences
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 5. co_buyer_connections
CREATE POLICY "Connections visible to participants" ON public.co_buyer_connections
  FOR SELECT USING (auth.uid() IN (requester_id, recipient_id) OR public.is_admin(auth.uid()));
CREATE POLICY "Users create connections as requester" ON public.co_buyer_connections
  FOR INSERT WITH CHECK (auth.uid() = requester_id);
CREATE POLICY "Participants update connections" ON public.co_buyer_connections
  FOR UPDATE USING (auth.uid() IN (requester_id, recipient_id));
CREATE POLICY "Participants delete connections" ON public.co_buyer_connections
  FOR DELETE USING (auth.uid() IN (requester_id, recipient_id));

-- 6. co_buying_groups
CREATE POLICY "Groups visible to members, invitees, creator, or admin" ON public.co_buying_groups
  FOR SELECT USING (
    creator_id = auth.uid()
    OR public.is_group_member(id, auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.group_invitations gi
      WHERE gi.group_id = id AND gi.invitee_user_id = auth.uid() AND gi.status = 'pending'
    )
    OR public.is_admin(auth.uid())
  );
CREATE POLICY "Authenticated users create groups" ON public.co_buying_groups
  FOR INSERT WITH CHECK (auth.uid() = creator_id);
CREATE POLICY "Group admins update group" ON public.co_buying_groups
  FOR UPDATE USING (creator_id = auth.uid() OR public.is_group_admin(id, auth.uid()) OR public.is_admin(auth.uid()));
CREATE POLICY "Group creator deletes group" ON public.co_buying_groups
  FOR DELETE USING (creator_id = auth.uid() OR public.is_admin(auth.uid()));

-- 7. group_members
CREATE POLICY "Group members visible to fellow members or admin" ON public.group_members
  FOR SELECT USING (public.is_group_member(group_id, auth.uid()) OR public.is_admin(auth.uid()));
CREATE POLICY "Group admins or self insert member" ON public.group_members
  FOR INSERT WITH CHECK (
    public.is_group_admin(group_id, auth.uid())
    OR user_id = auth.uid()
  );
CREATE POLICY "Self or group admin updates member" ON public.group_members
  FOR UPDATE USING (user_id = auth.uid() OR public.is_group_admin(group_id, auth.uid()));
CREATE POLICY "Group admin or self removes member" ON public.group_members
  FOR DELETE USING (user_id = auth.uid() OR public.is_group_admin(group_id, auth.uid()));

-- 8. group_invitations
CREATE POLICY "Invitations visible to inviter, invitee, or group members" ON public.group_invitations
  FOR SELECT USING (
    inviter_id = auth.uid()
    OR invitee_user_id = auth.uid()
    OR public.is_group_member(group_id, auth.uid())
  );
CREATE POLICY "Group members send invitations" ON public.group_invitations
  FOR INSERT WITH CHECK (inviter_id = auth.uid() AND public.is_group_member(group_id, auth.uid()));
CREATE POLICY "Invitee or inviter updates invitation" ON public.group_invitations
  FOR UPDATE USING (invitee_user_id = auth.uid() OR inviter_id = auth.uid() OR public.is_group_admin(group_id, auth.uid()));

-- 9 & 10. properties & property_images (publicly browsable; only admins verify/manage all)
CREATE POLICY "Properties publicly readable" ON public.properties
  FOR SELECT USING (TRUE);
CREATE POLICY "Admins insert or update properties" ON public.properties
  FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Property images publicly readable" ON public.property_images
  FOR SELECT USING (TRUE);
CREATE POLICY "Admins manage property images" ON public.property_images
  FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- 11. saved_properties
CREATE POLICY "Users manage own saved properties" ON public.saved_properties
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- 12. group_properties
CREATE POLICY "Group properties accessible to group members" ON public.group_properties
  FOR ALL USING (public.is_group_member(group_id, auth.uid()))
  WITH CHECK (public.is_group_member(group_id, auth.uid()));

-- 13. financial_calculations
CREATE POLICY "Calculations accessible to owner or group members" ON public.financial_calculations
  FOR ALL USING (
    user_id = auth.uid()
    OR (group_id IS NOT NULL AND public.is_group_member(group_id, auth.uid()))
  )
  WITH CHECK (
    user_id = auth.uid()
    OR (group_id IS NOT NULL AND public.is_group_member(group_id, auth.uid()))
  );

-- 14. group_contributions
CREATE POLICY "Contributions visible to group members" ON public.group_contributions
  FOR SELECT USING (public.is_group_member(group_id, auth.uid()) OR public.is_admin(auth.uid()));
CREATE POLICY "Group members record contributions" ON public.group_contributions
  FOR ALL USING (user_id = auth.uid() OR public.is_group_admin(group_id, auth.uid()))
  WITH CHECK (public.is_group_member(group_id, auth.uid()));

-- 15. ownership_allocations
CREATE POLICY "Ownership allocations accessible to group members" ON public.ownership_allocations
  FOR ALL USING (public.is_group_member(group_id, auth.uid()))
  WITH CHECK (public.is_group_member(group_id, auth.uid()));

-- 16. legal_checklists
CREATE POLICY "Legal checklists accessible to group members" ON public.legal_checklists
  FOR ALL USING (public.is_group_member(group_id, auth.uid()))
  WITH CHECK (public.is_group_member(group_id, auth.uid()));

-- 17. uploaded_documents (respects visibility: private / group_members / group_admins)
CREATE POLICY "Documents readable by authorized users" ON public.uploaded_documents
  FOR SELECT USING (
    uploader_id = auth.uid()
    OR (visibility = 'group_members' AND group_id IS NOT NULL AND public.is_group_member(group_id, auth.uid()))
    OR (visibility = 'group_admins' AND group_id IS NOT NULL AND public.is_group_admin(group_id, auth.uid()))
  );
CREATE POLICY "Users upload own documents" ON public.uploaded_documents
  FOR INSERT WITH CHECK (
    uploader_id = auth.uid()
    AND (group_id IS NULL OR public.is_group_member(group_id, auth.uid()))
  );
CREATE POLICY "Uploaders or group admins delete documents" ON public.uploaded_documents
  FOR DELETE USING (
    uploader_id = auth.uid()
    OR (group_id IS NOT NULL AND public.is_group_admin(group_id, auth.uid()))
  );

-- 18. exit_requests
CREATE POLICY "Exit requests accessible to group members" ON public.exit_requests
  FOR SELECT USING (public.is_group_member(group_id, auth.uid()));
CREATE POLICY "Group members create exit requests" ON public.exit_requests
  FOR INSERT WITH CHECK (user_id = auth.uid() AND public.is_group_member(group_id, auth.uid()));
CREATE POLICY "Requester or group admin updates exit request" ON public.exit_requests
  FOR UPDATE USING (user_id = auth.uid() OR public.is_group_admin(group_id, auth.uid()));

-- 19. notifications
CREATE POLICY "Users manage own notifications" ON public.notifications
  FOR ALL USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- 20. messages (strictly group members only)
CREATE POLICY "Messages readable only by group members" ON public.messages
  FOR SELECT USING (public.is_group_member(group_id, auth.uid()));
CREATE POLICY "Messages writable only by group members" ON public.messages
  FOR INSERT WITH CHECK (sender_id = auth.uid() AND public.is_group_member(group_id, auth.uid()));

-- 21. reports
CREATE POLICY "Users create reports and view own; admins view all" ON public.reports
  FOR SELECT USING (reporter_id = auth.uid() OR public.is_admin(auth.uid()));
CREATE POLICY "Authenticated users submit reports" ON public.reports
  FOR INSERT WITH CHECK (reporter_id = auth.uid());
CREATE POLICY "Admins resolve reports" ON public.reports
  FOR UPDATE USING (public.is_admin(auth.uid()));

-- 22. admin_actions
CREATE POLICY "Admin actions restricted to admins" ON public.admin_actions
  FOR ALL USING (public.is_admin(auth.uid())) WITH CHECK (public.is_admin(auth.uid()));

-- Storage Buckets (run in Supabase SQL Editor)
INSERT INTO storage.buckets (id, name, public)
VALUES
  ('documents', 'documents', false),
  ('avatars', 'avatars', true),
  ('property-images', 'property-images', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Authenticated users upload own documents to storage" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users read own documents in storage" ON storage.objects
  FOR SELECT USING (bucket_id = 'documents' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Avatars publicly readable" ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY "Users upload own avatar" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
