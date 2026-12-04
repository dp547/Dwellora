export interface LegalChecklistTemplateItem {
  item_key: string;
  title: string;
  category:
    | "KYC & Readiness"
    | "Financial & Loan"
    | "Property Due Diligence"
    | "Co-Ownership Governance"
    | "Registration & Exit";
  description: string;
}

export const LEGAL_READINESS_DISCLAIMER =
  "Informational template only — NESTMENT does not provide legal advice or generate legally binding contracts. Always engage a qualified Indian property lawyer and verify documents with independent institutions before signing or transferring funds.";

export const LEGAL_CHECKLIST_ITEMS: LegalChecklistTemplateItem[] = [
  {
    item_key: "identity_verification",
    title: "Identity Verification",
    category: "KYC & Readiness",
    description:
      "Confirm PAN, Aadhaar, and passport/voter ID records for all prospective co-buyers for bank and Sub-Registrar KYC.",
  },
  {
    item_key: "address_verification",
    title: "Address Verification",
    category: "KYC & Readiness",
    description:
      "Collect current residential proof (utility bills, rental agreement, or bank statement) for each co-owner.",
  },
  {
    item_key: "financial_contribution_agreement",
    title: "Financial Contribution Agreement",
    category: "Financial & Loan",
    description:
      "Document each co-buyer's planned down payment, stamp duty share, and ongoing monthly EMI contribution with legal counsel.",
  },
  {
    item_key: "ownership_percentage_agreement",
    title: "Ownership Percentage Agreement",
    category: "Financial & Loan",
    description:
      "Confirm how undivided share of land (UDS) and built-up equity percentages will be reflected in the sale deed.",
  },
  {
    item_key: "property_title_verification",
    title: "Property Title Verification",
    category: "Property Due Diligence",
    description:
      "Have an independent Tamil Nadu property advocate review parent deeds, patta/chitta, and chain of title for 30+ years.",
  },
  {
    item_key: "encumbrance_and_document_checks",
    title: "Encumbrance and Document Checks",
    category: "Property Due Diligence",
    description:
      "Obtain an updated Encumbrance Certificate (EC), CMDA/DTCP approvals, RERA registration, and completion/occupancy certificates.",
  },
  {
    item_key: "loan_eligibility_confirmation",
    title: "Loan Eligibility and Lender Confirmation",
    category: "Financial & Loan",
    description:
      "Verify joint home loan co-borrower rules directly with RBI-regulated banks or HFCs (note: lenders assess unrelated co-applicants individually).",
  },
  {
    item_key: "co_ownership_agreement",
    title: "Co-Ownership Agreement (Tenancy in Common)",
    category: "Co-Ownership Governance",
    description:
      "Engage a lawyer to draft a co-ownership MoU specifying Tenancy in Common shares, rights, and obligations.",
  },
  {
    item_key: "occupancy_arrangements",
    title: "Occupancy Arrangements",
    category: "Co-Ownership Governance",
    description:
      "Agree on primary residence vs. rental usage, room allocation, guest policies, or imputed rent if one co-owner occupies alone.",
  },
  {
    item_key: "maintenance_responsibilities",
    title: "Maintenance Responsibilities",
    category: "Co-Ownership Governance",
    description:
      "Define how society maintenance fees, property tax, repairs, and capital improvements will be split.",
  },
  {
    item_key: "decision_making_arrangements",
    title: "Decision-Making Arrangements",
    category: "Co-Ownership Governance",
    description:
      "Specify voting thresholds (simple majority vs. unanimous consent) for leasing, renovation, refinancing, or sale.",
  },
  {
    item_key: "exit_and_transfer_arrangements",
    title: "Exit and Transfer Arrangements",
    category: "Registration & Exit",
    description:
      "Establish Right of First Refusal (ROFR), valuation methodology, notice period, and lender NOC process for an exiting co-owner.",
  },
  {
    item_key: "dispute_resolution",
    title: "Dispute Resolution",
    category: "Registration & Exit",
    description:
      "Include mediation and arbitration clauses seated in Chennai under the Arbitration and Conciliation Act, 1996.",
  },
  {
    item_key: "succession_and_inheritance",
    title: "Succession and Inheritance Considerations",
    category: "Registration & Exit",
    description:
      "Ensure each co-owner updates nominations/wills so heirs' rights and co-owners' buyout options are clear.",
  },
  {
    item_key: "property_registration",
    title: "Property Registration",
    category: "Registration & Exit",
    description:
      "Execute and register the Sale Deed at the jurisdictional Sub-Registrar Office in Tamil Nadu with accurate co-owner names and shares.",
  },
];

export function generateChecklistDownloadText(
  groupName: string,
  completedKeys: Set<string>
): string {
  const lines = [
    `NESTMENT - CO-BUYING LEGAL READINESS CHECKLIST`,
    `Group: ${groupName}`,
    `Generated: ${new Date().toISOString().slice(0, 10)}`,
    ``,
    `IMPORTANT DISCLAIMER:`,
    LEGAL_READINESS_DISCLAIMER,
    ``,
    `------------------------------------------------------------`,
    ``,
  ];

  for (const item of LEGAL_CHECKLIST_ITEMS) {
    const status = completedKeys.has(item.item_key) ? "[x]" : "[ ]";
    lines.push(`${status} ${item.title} (${item.category})`);
    lines.push(`    ${item.description}`);
    lines.push("");
  }

  return lines.join("\n");
}
