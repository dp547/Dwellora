import { z } from "zod";

export const PILOT_LOCATIONS = [
  "Bengaluru",
  "Mumbai",
  "Pune",
  "Hyderabad",
  "Delhi NCR",
  "Chennai",
  "Kolkata",
  "Ahmedabad",
  "Kochi",
  "Jaipur",
  "Chandigarh",
  "Coimbatore",
] as const;

export const registerSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Enter a valid email address"),
  phone: z
    .string()
    .min(10, "Enter a valid Indian mobile number")
    .max(16, "Phone number is too long"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Include at least one uppercase letter")
    .regex(/[0-9]/, "Include at least one number"),
  city: z.string().min(2, "Select or enter your city"),
  employmentType: z.enum([
    "salaried",
    "self_employed",
    "business_owner",
    "freelancer",
    "nri",
    "other",
  ]),
});

export const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export const onboardingSchema = z.object({
  // Personal
  fullName: z.string().min(2, "Full name is required"),
  ageRange: z.enum(["21-25", "26-30", "31-35", "36-40", "41-50", "50+"]),
  city: z.string().min(2, "City is required"),
  employmentStatus: z.enum([
    "salaried",
    "self_employed",
    "business_owner",
    "freelancer",
    "nri",
    "other",
  ]),
  occupation: z.string().min(2, "Occupation is required"),
  bio: z.string().max(400).optional().default(""),
  // Financial (private)
  annualIncomeInr: z.coerce.number().min(0, "Cannot be negative"),
  monthlyIncomeInr: z.coerce.number().min(0, "Cannot be negative"),
  approximateSavingsInr: z.coerce.number().min(0, "Cannot be negative"),
  availableDownPaymentInr: z.coerce.number().min(0, "Cannot be negative"),
  existingMonthlyCommitmentsInr: z.coerce
    .number()
    .min(0, "Cannot be negative")
    .optional()
    .default(0),
  preferredPropertyBudgetInr: z.coerce
    .number()
    .min(500000, "Budget should be at least ₹5,00,000"),
  // Preferences
  preferredPropertyType: z.enum([
    "apartment",
    "villa",
    "independent_house",
    "plot",
    "penthouse",
  ]),
  preferredLocations: z
    .array(z.string())
    .min(1, "Select at least one preferred Bengaluru, Mumbai, Pune & more locality"),
  preferredBedrooms: z.coerce.number().int().min(1).max(6),
  purchaseTimeline: z.enum([
    "immediate",
    "3_6_months",
    "6_12_months",
    "12_plus_months",
  ]),
  preferredGroupSize: z.coerce.number().int().min(2).max(8),
  purchasePurpose: z.enum(["self_use", "investment", "hybrid"]),
});

export const createGroupSchema = z.object({
  name: z.string().min(3, "Group name must be at least 3 characters").max(80),
  description: z.string().max(500).optional().default(""),
  preferredLocation: z.string().min(2, "Select a preferred location"),
  targetBudgetInr: z.coerce.number().min(1000000, "Minimum budget ₹10,00,000"),
  maxGroupSize: z.coerce.number().int().min(2).max(10),
  declaredContributionInr: z.coerce.number().min(0),
});

export const contributionSchema = z.object({
  amountInr: z.coerce.number().min(1000, "Amount must be at least ₹1,000"),
  contributionType: z.enum([
    "down_payment",
    "stamp_duty",
    "registration",
    "legal_fee",
    "reserve",
  ]),
  status: z.enum(["planned", "pending", "verified_paid"]),
  notes: z.string().max(300).optional().default(""),
});

export const exitRequestSchema = z.object({
  intendedExitDate: z.string().min(4, "Select an intended exit date"),
  transferOption: z.enum([
    "transfer_to_co_owner",
    "find_replacement_co_owner",
    "joint_property_sale",
  ]),
  proposedTransferToUserId: z.string().nullable().optional(),
  proposedOwnershipPercentage: z.coerce.number().min(0.1).max(100),
  reason: z.string().min(10, "Please provide context for your exit request"),
});

export const reportSchema = z.object({
  targetType: z.enum(["user", "property", "group", "message"]),
  targetId: z.string().min(1),
  reason: z.string().min(3, "Select or enter a reason"),
  details: z.string().max(500).optional().default(""),
});
