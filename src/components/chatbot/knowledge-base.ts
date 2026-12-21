export interface ChatbotLink {
  label: string;
  href: string;
}

export interface ChatbotReply {
  text: string;
  links?: ChatbotLink[];
}

export const QUICK_PROMPTS = [
  "How does co-buying work?",
  "Calculate ownership split",
  "RERA & legal checklist",
  "Find co-buyers across India",
] as const;

interface KnowledgeEntry {
  keywords: string[];
  reply: ChatbotReply;
}

const KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    keywords: ["how", "work", "co-buy", "cobuy", "start", "process", "explain"],
    reply: {
      text: "Dwellora lets 2–4 verified buyers pool their down payments and home-loan eligibility to co-own residential properties across India. You can match with compatible co-buyers, model exact ownership splits, complete State RERA & legal checks, and manage joint finances in one place.",
      links: [
        { label: "How It Works", href: "/how-it-works" },
        { label: "Explore Properties", href: "/explore-properties" },
      ],
    },
  },
  {
    keywords: ["split", "calculator", "emi", "loan", "share", "ownership", "budget", "cost"],
    reply: {
      text: "You can model custom ownership percentages, down payment contributions, stamp duty, and monthly EMI splits using our Co-Buying Calculator. It also shows how much more property value you can afford together.",
      links: [{ label: "Open Calculator", href: "/calculator" }],
    },
  },
  {
    keywords: ["legal", "rera", "stamp", "registration", "document", "agreement", "exit", "buyout"],
    reply: {
      text: "Every Dwellora group gets a structured pan-India legal checklist covering State RERA verification, title & encumbrance checks, co-ownership deed drafting, and exit/buyout clauses so every co-owner's equity is protected.",
      links: [
        { label: "View FAQ", href: "/faq" },
        { label: "Create a Group", href: "/groups/create" },
      ],
    },
  },
  {
    keywords: ["find", "match", "co-buyer", "cobuyer", "partner", "city", "india", "bengaluru", "mumbai", "pune", "hyderabad", "delhi", "chennai"],
    reply: {
      text: "Dwellora supports co-buying across major Indian cities including Bengaluru, Mumbai, Pune, Hyderabad, Delhi NCR, and Chennai. Browse verified co-buyers filtered by city, budget, timeline, and investment goals.",
      links: [
        { label: "Find Co-Buyers", href: "/find-co-buyers" },
        { label: "Explore Properties", href: "/explore-properties" },
      ],
    },
  },
  {
    keywords: ["group", "create", "invite", "dashboard"],
    reply: {
      text: "Ready to team up? You can start a co-buying group, invite matched co-buyers, track shared documents, and manage joint finances directly from your dashboard.",
      links: [
        { label: "Create a Group", href: "/groups/create" },
        { label: "Go to Dashboard", href: "/dashboard" },
      ],
    },
  },
];

export function getChatbotReply(input: string): ChatbotReply {
  const normalized = input.trim().toLowerCase();
  if (!normalized) {
    return {
      text: "Ask me anything about co-buying on Dwellora—ownership splits, finding co-buyers across India, RERA & legal steps, or creating a group.",
    };
  }

  for (const entry of KNOWLEDGE_BASE) {
    if (entry.keywords.some((kw) => normalized.includes(kw))) {
      return entry.reply;
    }
  }

  return {
    text: "I can help you with Dwellora's All-India co-buying process, ownership & EMI calculations, State RERA legal checklists, or finding compatible co-buyers. Try one of the quick topics below or visit our FAQ.",
    links: [
      { label: "Explore Properties", href: "/explore-properties" },
      { label: "Find Co-Buyers", href: "/find-co-buyers" },
      { label: "FAQ", href: "/faq" },
    ],
  };
}
