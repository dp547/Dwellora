"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  DEMO_ADMIN_ACTIONS,
  DEMO_CONNECTIONS,
  DEMO_CONTRIBUTIONS,
  DEMO_DOCUMENTS,
  DEMO_EXIT_REQUESTS,
  DEMO_GROUPS,
  DEMO_GROUP_MEMBERS,
  DEMO_INVITATIONS,
  DEMO_MESSAGES,
  DEMO_NOTIFICATIONS,
  DEMO_OWNERSHIP,
  DEMO_PROPERTIES,
  DEMO_REPORTS,
  DEMO_USERS,
  buildInitialLegalChecklist,
} from "@/lib/demo-seed";
import { isDemoMode } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";
import type {
  AdminActionLog,
  AppNotification,
  CoBuyerConnection,
  CoBuyingGroup,
  ContentReport,
  ExitRequest,
  FullUserBundle,
  GroupContribution,
  GroupInvitation,
  GroupMember,
  GroupMessage,
  LegalChecklistItem,
  OwnershipAllocation,
  PropertyListing,
  UploadedDocument,
  VerificationStatus,
} from "@/types/database";

const STORAGE_KEY = "nestment_demo_state_v1";
const DEMO_COOKIE = "nestment_demo_uid";

export interface DemoStoreState {
  currentUserId: string | null;
  users: FullUserBundle[];
  properties: PropertyListing[];
  savedPropertyIdsByUser: Record<string, string[]>;
  connections: CoBuyerConnection[];
  groups: CoBuyingGroup[];
  groupMembers: GroupMember[];
  invitations: GroupInvitation[];
  contributions: GroupContribution[];
  ownershipAllocations: OwnershipAllocation[];
  legalChecklists: LegalChecklistItem[];
  documents: UploadedDocument[];
  exitRequests: ExitRequest[];
  notifications: AppNotification[];
  messages: GroupMessage[];
  reports: ContentReport[];
  adminActions: AdminActionLog[];
  faqs: Array<{ id: string; question: string; answer: string }>;
}

const DEFAULT_FAQS = [
  {
    id: "faq-1",
    question: "Does NESTMENT purchase properties or hold pooled investment funds?",
    answer:
      "No. NESTMENT is strictly a technology platform that helps compatible individuals discover each other, plan affordability, and organize co-buying workflows. All payments, loans, and registrations happen directly through regulated banks, sellers, and Sub-Registrar Offices.",
  },
  {
    id: "faq-2",
    question: "How is co-buyer compatibility calculated?",
    answer:
      "Compatibility (0–100%) is deterministically computed from 7 weighted criteria: preferred Chennai locality, budget alignment, down-payment capacity, property type and bedrooms, purchase timeline, group size, and intended usage (self-use vs. investment). Exact private incomes are never exposed without consent.",
  },
  {
    id: "faq-3",
    question: "Are combined incomes guaranteed for a joint home loan?",
    answer:
      "No. Combined income on NESTMENT is for planning clarity only. Banks and housing finance companies evaluate unrelated co-borrowers under their own RBI-compliant underwriting policies.",
  },
  {
    id: "faq-4",
    question: "How are ownership percentages legally established?",
    answer:
      "NESTMENT's Ownership Share Calculator produces proposed financial allocations. Legally enforceable ownership is established only through a registered Sale Deed and an independent Co-Ownership Agreement (Tenancy in Common) reviewed by a qualified Indian property lawyer.",
  },
  {
    id: "faq-5",
    question: "What happens if one co-buyer wants to exit later?",
    answer:
      "Co-buyers can log and track exit intentions in the Exit Management module—such as transferring shares to an existing co-owner, finding a replacement co-owner, or pursuing a jointly agreed sale—subject to lender NOC, agreement terms, and legal registration. NESTMENT does not guarantee a buyer or resale.",
  },
];

function createInitialDemoState(): DemoStoreState {
  const initialChecklists = DEMO_GROUPS.flatMap((g) =>
    buildInitialLegalChecklist(g.id)
  );
  return {
    currentUserId: null,
    users: DEMO_USERS,
    properties: DEMO_PROPERTIES,
    savedPropertyIdsByUser: {
      "10000000-0000-4000-8000-000000000001": [
        "20000000-0000-4000-8000-000000000001",
        "20000000-0000-4000-8000-000000000002",
      ],
    },
    connections: DEMO_CONNECTIONS,
    groups: DEMO_GROUPS,
    groupMembers: DEMO_GROUP_MEMBERS,
    invitations: DEMO_INVITATIONS,
    contributions: DEMO_CONTRIBUTIONS,
    ownershipAllocations: DEMO_OWNERSHIP,
    legalChecklists: initialChecklists,
    documents: DEMO_DOCUMENTS,
    exitRequests: DEMO_EXIT_REQUESTS,
    notifications: DEMO_NOTIFICATIONS,
    messages: DEMO_MESSAGES,
    reports: DEMO_REPORTS,
    adminActions: DEMO_ADMIN_ACTIONS,
    faqs: DEFAULT_FAQS,
  };
}

function setDemoCookie(userId: string | null) {
  if (typeof document === "undefined") return;
  if (!userId) {
    document.cookie = `${DEMO_COOKIE}=; path=/; max-age=0; SameSite=Lax`;
  } else {
    document.cookie = `${DEMO_COOKIE}=${encodeURIComponent(userId)}; path=/; max-age=604800; SameSite=Lax`;
  }
}

interface NestmentContextValue {
  isDemo: boolean;
  isLoading: boolean;
  state: DemoStoreState;
  currentUser: FullUserBundle | null;
  loginDemoUser: (userId: string) => void;
  loginWithEmailPassword: (
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string; redirectTo?: string }>;
  registerAccount: (payload: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    city: string;
    employmentType: FullUserBundle["profile"]["employment_status"];
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateOnboardingProfile: (
    userId: string,
    updates: {
      profile: Partial<FullUserBundle["profile"]>;
      financial: Partial<FullUserBundle["financial"]>;
      preferences: Partial<FullUserBundle["preferences"]>;
    }
  ) => Promise<void>;
  toggleSaveProperty: (propertyId: string) => void;
  sendConnectionRequest: (
    recipientId: string,
    compatibilityScore: number,
    status?: CoBuyerConnection["status"],
    note?: string
  ) => void;
  respondToConnection: (
    connectionId: string,
    status: "accepted" | "rejected" | "blocked"
  ) => void;
  createGroup: (payload: {
    name: string;
    description: string;
    preferredLocation: string;
    targetBudgetInr: number;
    maxGroupSize: number;
    declaredContributionInr: number;
  }) => CoBuyingGroup | null;
  inviteToGroup: (groupId: string, inviteeUserId: string, message?: string) => void;
  respondToInvitation: (
    invitationId: string,
    status: "accepted" | "rejected"
  ) => void;
  removeGroupMember: (groupId: string, userId: string) => void;
  updateGroupSettings: (
    groupId: string,
    updates: Partial<CoBuyingGroup>
  ) => void;
  addGroupContribution: (
    groupId: string,
    payload: Omit<GroupContribution, "id" | "group_id" | "user_id" | "recorded_at">
  ) => void;
  updateContributionStatus: (
    contributionId: string,
    status: GroupContribution["status"]
  ) => void;
  saveOwnershipAllocations: (
    groupId: string,
    allocations: OwnershipAllocation[]
  ) => void;
  toggleChecklistItem: (groupId: string, itemKey: string) => void;
  addDocumentRecord: (
    doc: Omit<UploadedDocument, "id" | "created_at" | "uploader_id">
  ) => void;
  submitExitRequest: (
    groupId: string,
    payload: Omit<ExitRequest, "id" | "group_id" | "user_id" | "status" | "created_at" | "agreed_next_steps">
  ) => void;
  updateExitRequestStatus: (
    exitId: string,
    status: ExitRequest["status"],
    agreedNextSteps?: string
  ) => void;
  sendGroupMessage: (groupId: string, content: string) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  submitReport: (payload: {
    targetType: ContentReport["target_type"];
    targetId: string;
    reason: string;
    details?: string;
  }) => void;
  adminVerifyProperty: (
    propertyId: string,
    status: VerificationStatus
  ) => void;
  adminUpdateUserStatus: (
    userId: string,
    status: FullUserBundle["user"]["account_status"]
  ) => void;
  adminResolveReport: (
    reportId: string,
    status: ContentReport["status"],
    notes: string
  ) => void;
  adminUpdateFaq: (id: string, question: string, answer: string) => void;
  deleteCurrentAccount: () => Promise<void>;
  resetDemoData: () => void;
}

const NestmentContext = createContext<NestmentContextValue | null>(null);

export function NestmentProvider({ children }: { children: React.ReactNode }) {
  const demoMode = isDemoMode();
  const [state, setState] = useState<DemoStoreState>(createInitialDemoState);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function hydrate() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as DemoStoreState;
          if (active && parsed && Array.isArray(parsed.users)) {
            setState(parsed);
            if (parsed.currentUserId) {
              setDemoCookie(parsed.currentUserId);
            }
          }
        }
      } catch {
        // Ignore corrupt localStorage
      }

      if (!demoMode) {
        const supabase = createClient();
        if (supabase) {
          const {
            data: { user },
          } = await supabase.auth.getUser();
          if (user && active) {
            setState((prev) => ({ ...prev, currentUserId: user.id }));
          }
        }
      }

      if (active) setIsLoading(false);
    }
    hydrate();
    return () => {
      active = false;
    };
  }, [demoMode]);

  const persist = useCallback((updater: (prev: DemoStoreState) => DemoStoreState) => {
    setState((prev) => {
      const next = updater(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  }, []);

  const currentUser =
    state.users.find((u) => u.user.id === state.currentUserId) ?? null;

  const loginDemoUser = useCallback(
    (userId: string) => {
      setDemoCookie(userId);
      persist((prev) => ({ ...prev, currentUserId: userId }));
    },
    [persist]
  );

  const loginWithEmailPassword = useCallback(
    async (email: string, password: string) => {
      if (!demoMode) {
        const supabase = createClient();
        if (!supabase) {
          return { ok: false, error: "Supabase client unavailable" };
        }
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) return { ok: false, error: error.message };
        if (data.user) {
          persist((prev) => ({ ...prev, currentUserId: data.user!.id }));
        }
        return { ok: true, redirectTo: "/dashboard" };
      }

      // Demo mode login: match existing demo user by email or allow any password >= 4 chars for demo accounts
      const found = state.users.find(
        (u) => u.user.email.toLowerCase() === email.trim().toLowerCase()
      );
      if (!found) {
        return {
          ok: false,
          error:
            "Account not found in Demo Mode. Use one of the quick Demo Login presets or register a new account.",
        };
      }
      if (found.user.account_status === "suspended") {
        return { ok: false, error: "This account has been suspended by an administrator." };
      }
      setDemoCookie(found.user.id);
      persist((prev) => ({ ...prev, currentUserId: found.user.id }));
      return {
        ok: true,
        redirectTo:
          found.user.role === "admin"
            ? "/admin"
            : found.user.onboarding_completed
            ? "/dashboard"
            : "/onboarding",
      };
    },
    [demoMode, persist, state.users]
  );

  const registerAccount = useCallback(
    async (payload: {
      fullName: string;
      email: string;
      phone: string;
      password: string;
      city: string;
      employmentType: FullUserBundle["profile"]["employment_status"];
    }) => {
      if (!demoMode) {
        const supabase = createClient();
        if (!supabase) return { ok: false, error: "Supabase unavailable" };
        const { data, error } = await supabase.auth.signUp({
          email: payload.email,
          password: payload.password,
          options: {
            data: {
              full_name: payload.fullName,
              phone: payload.phone,
              city: payload.city,
              employment_type: payload.employmentType,
            },
          },
        });
        if (error) return { ok: false, error: error.message };
        if (data.user) {
          persist((prev) => ({ ...prev, currentUserId: data.user!.id }));
        }
        return { ok: true };
      }

      const exists = state.users.some(
        (u) => u.user.email.toLowerCase() === payload.email.trim().toLowerCase()
      );
      if (exists) {
        return { ok: false, error: "An account with this email already exists." };
      }

      const newId = `demo-custom-${Date.now()}`;
      const ts = new Date().toISOString();
      const newBundle: FullUserBundle = {
        user: {
          id: newId,
          email: payload.email.trim(),
          phone: payload.phone,
          role: "user",
          account_status: "active",
          email_verified: true,
          onboarding_completed: false,
          is_demo: true,
          created_at: ts,
          updated_at: ts,
        },
        profile: {
          id: `p-${newId}`,
          user_id: newId,
          full_name: payload.fullName,
          avatar_url: null,
          age_range: "26-30",
          city: payload.city,
          employment_status: payload.employmentType,
          occupation: "",
          bio: "",
          is_discoverable: true,
          created_at: ts,
          updated_at: ts,
        },
        financial: {
          id: `f-${newId}`,
          user_id: newId,
          annual_income_inr: 1_500_000,
          monthly_income_inr: 125_000,
          approximate_savings_inr: 1_200_000,
          available_down_payment_inr: 1_000_000,
          existing_monthly_commitments_inr: 0,
          preferred_property_budget_inr: 8_500_000,
          share_summary_with_matches: false,
          share_details_with_group: true,
          created_at: ts,
          updated_at: ts,
        },
        preferences: {
          id: `pref-${newId}`,
          user_id: newId,
          preferred_property_type: "apartment",
          preferred_locations: ["Chennai", "OMR"],
          preferred_bedrooms: 3,
          purchase_timeline: "3_6_months",
          preferred_group_size: 3,
          purchase_purpose: "self_use",
          created_at: ts,
          updated_at: ts,
        },
      };

      setDemoCookie(newId);
      persist((prev) => ({
        ...prev,
        currentUserId: newId,
        users: [newBundle, ...prev.users],
        notifications: [
          {
            id: `notif-${Date.now()}`,
            user_id: newId,
            type: "system",
            title: "Welcome to NESTMENT (Demo Mode)",
            body: "Complete your co-buyer onboarding profile to unlock personalized compatibility scores.",
            action_url: "/onboarding",
            is_read: false,
            created_at: ts,
          },
          ...prev.notifications,
        ],
      }));

      return { ok: true };
    },
    [demoMode, persist, state.users]
  );

  const logout = useCallback(async () => {
    if (!demoMode) {
      const supabase = createClient();
      await supabase?.auth.signOut();
    }
    setDemoCookie(null);
    persist((prev) => ({ ...prev, currentUserId: null }));
  }, [demoMode, persist]);

  const updateOnboardingProfile = useCallback(
    async (
      userId: string,
      updates: {
        profile: Partial<FullUserBundle["profile"]>;
        financial: Partial<FullUserBundle["financial"]>;
        preferences: Partial<FullUserBundle["preferences"]>;
      }
    ) => {
      const ts = new Date().toISOString();
      persist((prev) => ({
        ...prev,
        users: prev.users.map((u) => {
          if (u.user.id !== userId) return u;
          return {
            user: { ...u.user, onboarding_completed: true, updated_at: ts },
            profile: { ...u.profile, ...updates.profile, updated_at: ts },
            financial: { ...u.financial, ...updates.financial, updated_at: ts },
            preferences: { ...u.preferences, ...updates.preferences, updated_at: ts },
          };
        }),
      }));
    },
    [persist]
  );

  const toggleSaveProperty = useCallback(
    (propertyId: string) => {
      if (!state.currentUserId) return;
      const uid = state.currentUserId;
      persist((prev) => {
        const existing = prev.savedPropertyIdsByUser[uid] ?? [];
        const has = existing.includes(propertyId);
        const nextSaved = has
          ? existing.filter((id) => id !== propertyId)
          : [...existing, propertyId];
        return {
          ...prev,
          savedPropertyIdsByUser: {
            ...prev.savedPropertyIdsByUser,
            [uid]: nextSaved,
          },
        };
      });
    },
    [persist, state.currentUserId]
  );

  const sendConnectionRequest = useCallback(
    (
      recipientId: string,
      compatibilityScore: number,
      status: CoBuyerConnection["status"] = "pending",
      note?: string
    ) => {
      if (!state.currentUserId) return;
      const requesterId = state.currentUserId;
      const ts = new Date().toISOString();
      persist((prev) => {
        const existing = prev.connections.find(
          (c) =>
            (c.requester_id === requesterId && c.recipient_id === recipientId) ||
            (c.requester_id === recipientId && c.recipient_id === requesterId)
        );
        if (existing) {
          return {
            ...prev,
            connections: prev.connections.map((c) =>
              c.id === existing.id ? { ...c, status, updated_at: ts } : c
            ),
          };
        }
        const senderName =
          prev.users.find((u) => u.user.id === requesterId)?.profile.full_name ??
          "A co-buyer";
        const newConn: CoBuyerConnection = {
          id: `conn-${Date.now()}`,
          requester_id: requesterId,
          recipient_id: recipientId,
          status,
          compatibility_score: compatibilityScore,
          note: note ?? null,
          created_at: ts,
          updated_at: ts,
        };
        const notif: AppNotification | null =
          status === "pending"
            ? {
                id: `notif-${Date.now()}`,
                user_id: recipientId,
                type: "connection_request",
                title: "New Co-Buyer Connection Request",
                body: `${senderName} (${compatibilityScore}% compatibility) wants to connect with you.`,
                action_url: "/connections",
                is_read: false,
                created_at: ts,
              }
            : null;
        return {
          ...prev,
          connections: [newConn, ...prev.connections],
          notifications: notif ? [notif, ...prev.notifications] : prev.notifications,
        };
      });
    },
    [persist, state.currentUserId]
  );

  const respondToConnection = useCallback(
    (connectionId: string, status: "accepted" | "rejected" | "blocked") => {
      const ts = new Date().toISOString();
      persist((prev) => ({
        ...prev,
        connections: prev.connections.map((c) =>
          c.id === connectionId ? { ...c, status, updated_at: ts } : c
        ),
      }));
    },
    [persist]
  );

  const createGroup = useCallback(
    (payload: {
      name: string;
      description: string;
      preferredLocation: string;
      targetBudgetInr: number;
      maxGroupSize: number;
      declaredContributionInr: number;
    }) => {
      if (!currentUser) return null;
      const ts = new Date().toISOString();
      const groupId = `group-${Date.now()}`;
      const newGroup: CoBuyingGroup = {
        id: groupId,
        creator_id: currentUser.user.id,
        name: payload.name,
        description: payload.description,
        preferred_location: payload.preferredLocation,
        target_budget_inr: payload.targetBudgetInr,
        max_group_size: payload.maxGroupSize,
        status: "forming",
        is_demo: demoMode,
        created_at: ts,
        updated_at: ts,
      };
      const newMember: GroupMember = {
        id: `gm-${Date.now()}`,
        group_id: groupId,
        user_id: currentUser.user.id,
        role: "creator",
        declared_contribution_inr: payload.declaredContributionInr,
        annual_income_shared_inr: currentUser.financial.annual_income_inr,
        share_finances_with_group: true,
        joined_at: ts,
      };
      const initialChecklists = buildInitialLegalChecklist(groupId).map((c) => ({
        ...c,
        is_completed: false,
        completed_at: null,
        completed_by_user_id: null,
      }));
      persist((prev) => ({
        ...prev,
        groups: [newGroup, ...prev.groups],
        groupMembers: [...prev.groupMembers, newMember],
        legalChecklists: [...prev.legalChecklists, ...initialChecklists],
      }));
      return newGroup;
    },
    [currentUser, demoMode, persist]
  );

  const inviteToGroup = useCallback(
    (groupId: string, inviteeUserId: string, message?: string) => {
      if (!currentUser) return;
      const ts = new Date().toISOString();
      persist((prev) => {
        const group = prev.groups.find((g) => g.id === groupId);
        const invitee = prev.users.find((u) => u.user.id === inviteeUserId);
        if (!group || !invitee) return prev;
        const newInv: GroupInvitation = {
          id: `inv-${Date.now()}`,
          group_id: groupId,
          inviter_id: currentUser.user.id,
          invitee_user_id: inviteeUserId,
          invitee_email: invitee.user.email,
          status: "pending",
          message: message ?? `Join ${group.name} to co-buy in ${group.preferred_location}.`,
          created_at: ts,
        };
        const notif: AppNotification = {
          id: `notif-${Date.now()}`,
          user_id: inviteeUserId,
          type: "group_invitation",
          title: `Group Invitation: ${group.name}`,
          body: `${currentUser.profile.full_name} invited you to join ${group.name}.`,
          action_url: "/groups",
          is_read: false,
          created_at: ts,
        };
        return {
          ...prev,
          invitations: [newInv, ...prev.invitations],
          notifications: [notif, ...prev.notifications],
        };
      });
    },
    [currentUser, persist]
  );

  const respondToInvitation = useCallback(
    (invitationId: string, status: "accepted" | "rejected") => {
      if (!currentUser) return;
      const ts = new Date().toISOString();
      persist((prev) => {
        const inv = prev.invitations.find((i) => i.id === invitationId);
        if (!inv) return prev;
        const alreadyMember = prev.groupMembers.some(
          (m) => m.group_id === inv.group_id && m.user_id === currentUser.user.id
        );
        const nextMembers =
          status === "accepted" && !alreadyMember
            ? [
                ...prev.groupMembers,
                {
                  id: `gm-${Date.now()}`,
                  group_id: inv.group_id,
                  user_id: currentUser.user.id,
                  role: "member" as const,
                  declared_contribution_inr:
                    currentUser.financial.available_down_payment_inr,
                  annual_income_shared_inr: currentUser.financial.annual_income_inr,
                  share_finances_with_group: true,
                  joined_at: ts,
                },
              ]
            : prev.groupMembers;

        return {
          ...prev,
          invitations: prev.invitations.map((i) =>
            i.id === invitationId ? { ...i, status } : i
          ),
          groupMembers: nextMembers,
        };
      });
    },
    [currentUser, persist]
  );

  const removeGroupMember = useCallback(
    (groupId: string, userId: string) => {
      persist((prev) => ({
        ...prev,
        groupMembers: prev.groupMembers.filter(
          (m) => !(m.group_id === groupId && m.user_id === userId)
        ),
      }));
    },
    [persist]
  );

  const updateGroupSettings = useCallback(
    (groupId: string, updates: Partial<CoBuyingGroup>) => {
      const ts = new Date().toISOString();
      persist((prev) => ({
        ...prev,
        groups: prev.groups.map((g) =>
          g.id === groupId ? { ...g, ...updates, updated_at: ts } : g
        ),
      }));
    },
    [persist]
  );

  const addGroupContribution = useCallback(
    (
      groupId: string,
      payload: Omit<GroupContribution, "id" | "group_id" | "user_id" | "recorded_at">
    ) => {
      if (!currentUser) return;
      const ts = new Date().toISOString();
      persist((prev) => ({
        ...prev,
        contributions: [
          {
            id: `contrib-${Date.now()}`,
            group_id: groupId,
            user_id: currentUser.user.id,
            ...payload,
            recorded_at: ts,
          },
          ...prev.contributions,
        ],
      }));
    },
    [currentUser, persist]
  );

  const updateContributionStatus = useCallback(
    (contributionId: string, status: GroupContribution["status"]) => {
      persist((prev) => ({
        ...prev,
        contributions: prev.contributions.map((c) =>
          c.id === contributionId ? { ...c, status } : c
        ),
      }));
    },
    [persist]
  );

  const saveOwnershipAllocations = useCallback(
    (groupId: string, allocations: OwnershipAllocation[]) => {
      persist((prev) => ({
        ...prev,
        ownershipAllocations: [
          ...prev.ownershipAllocations.filter((o) => o.group_id !== groupId),
          ...allocations,
        ],
      }));
    },
    [persist]
  );

  const toggleChecklistItem = useCallback(
    (groupId: string, itemKey: string) => {
      if (!currentUser) return;
      const ts = new Date().toISOString();
      persist((prev) => ({
        ...prev,
        legalChecklists: prev.legalChecklists.map((item) => {
          if (item.group_id === groupId && item.item_key === itemKey) {
            const nextDone = !item.is_completed;
            return {
              ...item,
              is_completed: nextDone,
              completed_by_user_id: nextDone ? currentUser.user.id : null,
              completed_at: nextDone ? ts : null,
            };
          }
          return item;
        }),
      }));
    },
    [currentUser, persist]
  );

  const addDocumentRecord = useCallback(
    (doc: Omit<UploadedDocument, "id" | "created_at" | "uploader_id">) => {
      if (!currentUser) return;
      const ts = new Date().toISOString();
      persist((prev) => ({
        ...prev,
        documents: [
          {
            id: `doc-${Date.now()}`,
            uploader_id: currentUser.user.id,
            created_at: ts,
            ...doc,
          },
          ...prev.documents,
        ],
      }));
    },
    [currentUser, persist]
  );

  const submitExitRequest = useCallback(
    (
      groupId: string,
      payload: Omit<
        ExitRequest,
        "id" | "group_id" | "user_id" | "status" | "created_at" | "agreed_next_steps"
      >
    ) => {
      if (!currentUser) return;
      const ts = new Date().toISOString();
      persist((prev) => {
        const fellowMembers = prev.groupMembers.filter(
          (m) => m.group_id === groupId && m.user_id !== currentUser.user.id
        );
        const newNotifs: AppNotification[] = fellowMembers.map((m, idx) => ({
          id: `notif-exit-${Date.now()}-${idx}`,
          user_id: m.user_id,
          type: "exit_request",
          title: "Co-Buyer Exit Request Submitted",
          body: `${currentUser.profile.full_name} submitted an exit notice for group review.`,
          action_url: `/groups/${groupId}/exit`,
          is_read: false,
          created_at: ts,
        }));
        return {
          ...prev,
          exitRequests: [
            {
              id: `exit-${Date.now()}`,
              group_id: groupId,
              user_id: currentUser.user.id,
              status: "submitted",
              agreed_next_steps: null,
              created_at: ts,
              ...payload,
            },
            ...prev.exitRequests,
          ],
          notifications: [...newNotifs, ...prev.notifications],
        };
      });
    },
    [currentUser, persist]
  );

  const updateExitRequestStatus = useCallback(
    (
      exitId: string,
      status: ExitRequest["status"],
      agreedNextSteps?: string
    ) => {
      persist((prev) => ({
        ...prev,
        exitRequests: prev.exitRequests.map((er) =>
          er.id === exitId
            ? {
                ...er,
                status,
                agreed_next_steps: agreedNextSteps ?? er.agreed_next_steps,
              }
            : er
        ),
      }));
    },
    [persist]
  );

  const sendGroupMessage = useCallback(
    (groupId: string, content: string) => {
      if (!currentUser || !content.trim()) return;
      const ts = new Date().toISOString();
      persist((prev) => ({
        ...prev,
        messages: [
          ...prev.messages,
          {
            id: `msg-${Date.now()}`,
            group_id: groupId,
            sender_id: currentUser.user.id,
            content: content.trim(),
            created_at: ts,
          },
        ],
      }));
    },
    [currentUser, persist]
  );

  const markNotificationRead = useCallback(
    (notificationId: string) => {
      persist((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === notificationId ? { ...n, is_read: true } : n
        ),
      }));
    },
    [persist]
  );

  const markAllNotificationsRead = useCallback(() => {
    if (!currentUser) return;
    persist((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.user_id === currentUser.user.id ? { ...n, is_read: true } : n
      ),
    }));
  }, [currentUser, persist]);

  const submitReport = useCallback(
    (payload: {
      targetType: ContentReport["target_type"];
      targetId: string;
      reason: string;
      details?: string;
    }) => {
      if (!currentUser) return;
      const ts = new Date().toISOString();
      persist((prev) => ({
        ...prev,
        reports: [
          {
            id: `rep-${Date.now()}`,
            reporter_id: currentUser.user.id,
            target_type: payload.targetType,
            target_id: payload.targetId,
            reason: payload.reason,
            details: payload.details ?? null,
            status: "open",
            resolution_notes: null,
            created_at: ts,
          },
          ...prev.reports,
        ],
      }));
    },
    [currentUser, persist]
  );

  const adminVerifyProperty = useCallback(
    (propertyId: string, status: VerificationStatus) => {
      if (currentUser?.user.role !== "admin") return;
      const ts = new Date().toISOString();
      persist((prev) => ({
        ...prev,
        properties: prev.properties.map((p) =>
          p.id === propertyId ? { ...p, verification_status: status, updated_at: ts } : p
        ),
        adminActions: [
          {
            id: `adm-${Date.now()}`,
            admin_id: currentUser.user.id,
            action_type: "UPDATE_PROPERTY_VERIFICATION",
            target_table: "properties",
            target_id: propertyId,
            summary: `Updated property ${propertyId} verification status to ${status}.`,
            created_at: ts,
          },
          ...prev.adminActions,
        ],
      }));
    },
    [currentUser, persist]
  );

  const adminUpdateUserStatus = useCallback(
    (userId: string, status: FullUserBundle["user"]["account_status"]) => {
      if (currentUser?.user.role !== "admin") return;
      const ts = new Date().toISOString();
      persist((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.user.id === userId
            ? { ...u, user: { ...u.user, account_status: status, updated_at: ts } }
            : u
        ),
        adminActions: [
          {
            id: `adm-${Date.now()}`,
            admin_id: currentUser.user.id,
            action_type: "UPDATE_USER_STATUS",
            target_table: "users",
            target_id: userId,
            summary: `Changed account ${userId} status to ${status}.`,
            created_at: ts,
          },
          ...prev.adminActions,
        ],
      }));
    },
    [currentUser, persist]
  );

  const adminResolveReport = useCallback(
    (reportId: string, status: ContentReport["status"], notes: string) => {
      if (currentUser?.user.role !== "admin") return;
      const ts = new Date().toISOString();
      persist((prev) => ({
        ...prev,
        reports: prev.reports.map((r) =>
          r.id === reportId ? { ...r, status, resolution_notes: notes } : r
        ),
        adminActions: [
          {
            id: `adm-${Date.now()}`,
            admin_id: currentUser.user.id,
            action_type: "RESOLVE_REPORT",
            target_table: "reports",
            target_id: reportId,
            summary: `Marked report ${reportId} as ${status}.`,
            created_at: ts,
          },
          ...prev.adminActions,
        ],
      }));
    },
    [currentUser, persist]
  );

  const adminUpdateFaq = useCallback(
    (id: string, question: string, answer: string) => {
      if (currentUser?.user.role !== "admin") return;
      persist((prev) => ({
        ...prev,
        faqs: prev.faqs.map((f) => (f.id === id ? { id, question, answer } : f)),
      }));
    },
    [currentUser, persist]
  );

  const deleteCurrentAccount = useCallback(async () => {
    if (!currentUser) return;
    const uid = currentUser.user.id;
    setDemoCookie(null);
    persist((prev) => ({
      ...prev,
      currentUserId: null,
      users: prev.users.filter((u) => u.user.id !== uid),
      groupMembers: prev.groupMembers.filter((m) => m.user_id !== uid),
      connections: prev.connections.filter(
        (c) => c.requester_id !== uid && c.recipient_id !== uid
      ),
    }));
  }, [currentUser, persist]);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialDemoState();
    setDemoCookie(null);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore
    }
    setState(fresh);
  }, []);

  return (
    <NestmentContext.Provider
      value={{
        isDemo: demoMode,
        isLoading,
        state,
        currentUser,
        loginDemoUser,
        loginWithEmailPassword,
        registerAccount,
        logout,
        updateOnboardingProfile,
        toggleSaveProperty,
        sendConnectionRequest,
        respondToConnection,
        createGroup,
        inviteToGroup,
        respondToInvitation,
        removeGroupMember,
        updateGroupSettings,
        addGroupContribution,
        updateContributionStatus,
        saveOwnershipAllocations,
        toggleChecklistItem,
        addDocumentRecord,
        submitExitRequest,
        updateExitRequestStatus,
        sendGroupMessage,
        markNotificationRead,
        markAllNotificationsRead,
        submitReport,
        adminVerifyProperty,
        adminUpdateUserStatus,
        adminResolveReport,
        adminUpdateFaq,
        deleteCurrentAccount,
        resetDemoData,
      }}
    >
      {children}
    </NestmentContext.Provider>
  );
}

export function useNestment() {
  const ctx = useContext(NestmentContext);
  if (!ctx) {
    throw new Error("useNestment must be used inside NestmentProvider");
  }
  return ctx;
}
