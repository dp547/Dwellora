export type UserRole = "user" | "admin";
export type AccountStatus = "active" | "suspended" | "deleted";
export type EmploymentStatus =
  | "salaried"
  | "self_employed"
  | "business_owner"
  | "freelancer"
  | "nri"
  | "other";
export type PropertyType =
  | "apartment"
  | "villa"
  | "independent_house"
  | "plot"
  | "penthouse";
export type PurchaseTimeline =
  | "immediate"
  | "3_6_months"
  | "6_12_months"
  | "12_plus_months";
export type PurchasePurpose = "self_use" | "investment" | "hybrid";
export type VerificationStatus =
  | "unverified"
  | "verification_pending"
  | "verified";
export type ConnectionStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "blocked"
  | "saved";
export type GroupStatus =
  | "forming"
  | "property_shortlisting"
  | "legal_review"
  | "completed"
  | "archived";
export type ContributionStatus = "planned" | "pending" | "verified_paid";
export type DocumentVisibility = "private" | "group_members" | "group_admins";
export type TransferOption =
  | "transfer_to_co_owner"
  | "find_replacement_co_owner"
  | "joint_property_sale";
export type ExitRequestStatus =
  | "submitted"
  | "under_discussion"
  | "approved_next_steps"
  | "withdrawn"
  | "completed";

export interface UserRecord {
  id: string;
  email: string;
  phone: string | null;
  role: UserRole;
  account_status: AccountStatus;
  email_verified: boolean;
  onboarding_completed: boolean;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserProfile {
  id: string;
  user_id: string;
  full_name: string;
  avatar_url: string | null;
  age_range: string | null;
  city: string;
  employment_status: EmploymentStatus;
  occupation: string | null;
  bio: string | null;
  is_discoverable: boolean;
  created_at: string;
  updated_at: string;
}

export interface FinancialProfile {
  id: string;
  user_id: string;
  annual_income_inr: number;
  monthly_income_inr: number;
  approximate_savings_inr: number;
  available_down_payment_inr: number;
  existing_monthly_commitments_inr: number;
  preferred_property_budget_inr: number;
  share_summary_with_matches: boolean;
  share_details_with_group: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserPreferences {
  id: string;
  user_id: string;
  preferred_property_type: PropertyType;
  preferred_locations: string[];
  preferred_bedrooms: number;
  purchase_timeline: PurchaseTimeline;
  preferred_group_size: number;
  purchase_purpose: PurchasePurpose;
  created_at: string;
  updated_at: string;
}

export interface CoBuyerConnection {
  id: string;
  requester_id: string;
  recipient_id: string;
  status: ConnectionStatus;
  compatibility_score: number | null;
  note: string | null;
  created_at: string;
  updated_at: string;
}

export interface CoBuyingGroup {
  id: string;
  creator_id: string;
  name: string;
  description: string | null;
  preferred_location: string;
  target_budget_inr: number;
  max_group_size: number;
  status: GroupStatus;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
}

export interface GroupMember {
  id: string;
  group_id: string;
  user_id: string;
  role: "creator" | "admin" | "member";
  declared_contribution_inr: number;
  annual_income_shared_inr: number;
  share_finances_with_group: boolean;
  joined_at: string;
}

export interface GroupInvitation {
  id: string;
  group_id: string;
  inviter_id: string;
  invitee_user_id: string | null;
  invitee_email: string | null;
  status: "pending" | "accepted" | "rejected" | "cancelled";
  message: string | null;
  created_at: string;
}

export interface PropertyListing {
  id: string;
  title: string;
  location: string;
  locality: string;
  city: string;
  state: string;
  price_inr: number;
  property_type: PropertyType;
  bedrooms: number;
  bathrooms: number;
  built_up_area_sqft: number;
  description: string;
  amenities: string[];
  nearby_facilities: string[];
  latitude: number | null;
  longitude: number | null;
  verification_status: VerificationStatus;
  is_demo: boolean;
  images: string[];
  created_at: string;
  updated_at: string;
}

export interface GroupContribution {
  id: string;
  group_id: string;
  user_id: string;
  amount_inr: number;
  contribution_type:
    | "down_payment"
    | "stamp_duty"
    | "registration"
    | "legal_fee"
    | "reserve";
  status: ContributionStatus;
  notes: string | null;
  recorded_at: string;
}

export interface OwnershipAllocation {
  id: string;
  group_id: string;
  user_id: string;
  cash_contribution_inr: number;
  agreed_contribution_inr: number;
  calculated_percentage: number;
  agreed_percentage: number;
  notes: string | null;
}

export interface LegalChecklistItem {
  id: string;
  group_id: string;
  item_key: string;
  title: string;
  category: string;
  description: string;
  is_completed: boolean;
  completed_by_user_id: string | null;
  completed_at: string | null;
}

export interface UploadedDocument {
  id: string;
  group_id: string | null;
  uploader_id: string;
  title: string;
  category:
    | "identity"
    | "address"
    | "income"
    | "property_title"
    | "encumbrance"
    | "agreement_draft"
    | "other";
  storage_path: string;
  file_name: string;
  file_size_bytes: number;
  mime_type: string | null;
  visibility: DocumentVisibility;
  created_at: string;
}

export interface ExitRequest {
  id: string;
  group_id: string;
  user_id: string;
  intended_exit_date: string;
  transfer_option: TransferOption;
  proposed_transfer_to_user_id: string | null;
  proposed_ownership_percentage: number;
  reason: string;
  status: ExitRequestStatus;
  agreed_next_steps: string | null;
  created_at: string;
}

export interface AppNotification {
  id: string;
  user_id: string;
  type:
    | "connection_request"
    | "group_invitation"
    | "group_update"
    | "property_update"
    | "document_reminder"
    | "contribution_reminder"
    | "exit_request"
    | "system";
  title: string;
  body: string;
  action_url: string | null;
  is_read: boolean;
  created_at: string;
}

export interface GroupMessage {
  id: string;
  group_id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

export interface ContentReport {
  id: string;
  reporter_id: string;
  target_type: "user" | "property" | "group" | "message";
  target_id: string;
  reason: string;
  details: string | null;
  status: "open" | "reviewing" | "resolved" | "dismissed";
  resolution_notes: string | null;
  created_at: string;
}

export interface AdminActionLog {
  id: string;
  admin_id: string;
  action_type: string;
  target_table: string;
  target_id: string | null;
  summary: string;
  created_at: string;
}

export interface FullUserBundle {
  user: UserRecord;
  profile: UserProfile;
  financial: FinancialProfile;
  preferences: UserPreferences;
}
