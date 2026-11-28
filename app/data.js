// HearthLedger — the Alvarez household ledger, November 2026.
// One data file drives every page, so every figure on the site agrees.
// All amounts are US dollars. The family is fictional; the arithmetic is real.

export const TODAY = "2026-11-26";
export const MONTH_DAYS = 30;
export const DAY_OF_MONTH = 26;

export const FAMILY = {
  name: "The Alvarez household",
  members: ["Maya (teacher)", "Daniel (freelance designer)", "Sofia (age 9)", "Leo (age 6)"],
  month: "November 2026",
  currency: "USD",
};

export const INCOME = {
  sources: [
    { label: "Maya — teaching salary", amount: 3850 },
    { label: "Daniel — freelance design", amount: 1390 },
  ],
};

export function incomeTotal() {
  return INCOME.sources.reduce((sum, s) => sum + s.amount, 0);
}

// Ten envelopes. `planned` is the November allowance; `october` is what the
// same category cost last month, so the Reports page can show the change.
export const CATEGORIES = [
  { id: "housing", label: "Housing", planned: 1650, october: 1650.0, note: "Rent, paid on the 1st" },
  { id: "groceries", label: "Groceries", planned: 720, october: 742.8, note: "Weekly shop at GreenMart" },
  { id: "utilities", label: "Utilities", planned: 265, october: 261.1, note: "Electric, internet, gas" },
  { id: "transport", label: "Transport", planned: 480, october: 268.9, note: "Fuel, bus passes, parking" },
  { id: "dining", label: "Dining out", planned: 320, october: 171.45, note: "Takeout, cafes, pizza night" },
  { id: "kids", label: "Kids & school", planned: 340, october: 118.6, note: "Supplies, trips, activities" },
  { id: "health", label: "Health", planned: 200, october: 88.2, note: "Pharmacy, dentist, clinic" },
  { id: "fun", label: "Fun & entertainment", planned: 320, october: 94.15, note: "Movies, streaming, books" },
  { id: "clothing", label: "Clothing", planned: 160, october: 112.3, note: "Kids outgrow everything" },
  { id: "home", label: "Home & misc", planned: 360, october: 90.7, note: "Small repairs and household bits" },
];

export function plannedTotal() {
  return CATEGORIES.reduce((sum, c) => sum + c.planned, 0);
}

// Every purchase in November so far: 24 rows, dated, each in one envelope.
// Category totals: housing 1650.00, groceries 776.10, utilities 287.60,
// transport 210.50, dining 148.20, kids 132.75, health 96.40, fun 58.90,
// clothing 41.25, home 29.70 — grand total $3,431.40.
export const PURCHASES = [
  { date: "2026-11-01", label: "November rent", category: "housing", amount: 1650.0 },
  { date: "2026-11-02", label: "GreenMart weekly shop", category: "groceries", amount: 142.35 },
  { date: "2026-11-03", label: "Fuel — Shell station", category: "transport", amount: 58.0 },
  { date: "2026-11-05", label: "Pizza night", category: "dining", amount: 42.5 },
  { date: "2026-11-06", label: "GreenMart weekly shop", category: "groceries", amount: 168.9 },
  { date: "2026-11-07", label: "Pharmacy — cold medicine", category: "health", amount: 61.4 },
  { date: "2026-11-08", label: "Electricity bill", category: "utilities", amount: 124.8 },
  { date: "2026-11-09", label: "School supplies", category: "kids", amount: 48.0 },
  { date: "2026-11-10", label: "Internet bill", category: "utilities", amount: 86.45 },
  { date: "2026-11-11", label: "Bus passes (2)", category: "transport", amount: 68.0 },
  { date: "2026-11-12", label: "GreenMart weekly shop", category: "groceries", amount: 121.4 },
  { date: "2026-11-13", label: "Takeout Thai", category: "dining", amount: 61.3 },
  { date: "2026-11-14", label: "Gas bill", category: "utilities", amount: 76.35 },
  { date: "2026-11-15", label: "Kids' shoes — Leo", category: "clothing", amount: 41.25 },
  { date: "2026-11-16", label: "GreenMart weekly shop", category: "groceries", amount: 186.25 },
  { date: "2026-11-17", label: "Fuel — Shell station", category: "transport", amount: 84.5 },
  { date: "2026-11-18", label: "Movie night", category: "fun", amount: 34.0 },
  { date: "2026-11-19", label: "Dentist copay — Sofia", category: "health", amount: 35.0 },
  { date: "2026-11-20", label: "GreenMart weekly shop", category: "groceries", amount: 157.2 },
  { date: "2026-11-21", label: "Birthday gift — nephew", category: "kids", amount: 52.25 },
  { date: "2026-11-22", label: "Brunch cafe", category: "dining", amount: 44.4 },
  { date: "2026-11-23", label: "Streaming + books", category: "fun", amount: 24.9 },
  { date: "2026-11-24", label: "School field trip — Sofia", category: "kids", amount: 32.5 },
  { date: "2026-11-26", label: "Light bulbs & batteries", category: "home", amount: 29.7 },
];

export function spentByCategory() {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const p of PURCHASES) out[p.category] = +(out[p.category] + p.amount).toFixed(2);
  return out;
}

export function spentTotal() {
  return +PURCHASES.reduce((sum, p) => sum + p.amount, 0).toFixed(2);
}

// Nine recurring bills. Four are paid (each matches a purchase above);
// five are still open and add up to $2,156.19.
export const BILLS = [
  { label: "Rent — November", amount: 1650.0, due: "2026-11-01", paid: true },
  { label: "Electricity — November", amount: 124.8, due: "2026-11-08", paid: true },
  { label: "Internet — November", amount: 86.45, due: "2026-11-10", paid: true },
  { label: "Gas — November", amount: 76.35, due: "2026-11-14", paid: true },
  { label: "Rent — December", amount: 1650.0, due: "2026-12-01", paid: false },
  { label: "Electricity — December", amount: 132.4, due: "2026-12-03", paid: false },
  { label: "Internet — December", amount: 79.99, due: "2026-12-05", paid: false },
  { label: "Car insurance", amount: 188.5, due: "2026-12-10", paid: false },
  { label: "Phone — two lines", amount: 105.3, due: "2026-12-12", paid: false },
];

export function unpaidBillsTotal() {
  return +BILLS.filter((b) => !b.paid).reduce((sum, b) => sum + b.amount, 0).toFixed(2);
}

// Four savings goals: $5,600 put aside of a $9,020 target.
export const GOALS = [
  { id: "emergency", label: "Emergency fund", saved: 4250, target: 5000, note: "Six months of essentials, nearly there" },
  { id: "bikes", label: "Kids' bikes", saved: 400, target: 400, note: "Funded — Sofia and Leo pick them on Saturday" },
  { id: "vacation", label: "Family vacation", saved: 750, target: 2400, note: "A week at the lake next summer" },
  { id: "laptop", label: "New laptop — Daniel", saved: 200, target: 1220, note: "For freelance work; old one is five years old" },
];

export function goalsSavedTotal() {
  return GOALS.reduce((sum, g) => sum + g.saved, 0);
}

export function goalsTargetTotal() {
  return GOALS.reduce((sum, g) => sum + g.target, 0);
}

// 50/30/20 buckets, built from the envelopes: needs are the must-pays,
// wants are the nice-to-haves, savings is what is left for goals.
export const BUCKETS = {
  needs: ["housing", "groceries", "utilities", "transport", "health", "kids"],
  wants: ["dining", "fun", "clothing"],
  savings: ["home"],
};
