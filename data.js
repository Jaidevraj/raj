/* ==========================================================================
   FinFlow — Data, Icons, Currencies, Categories & Seed Dataset
   ========================================================================== */

window.FinFlowData = (function () {
  const ICONS = {
    grid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/></svg>`,
    list: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/></svg>`,
    pie: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>`,
    target: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>`,
    chart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18"/><path d="m7 15 4-4 4 3 5-6"/></svg>`,
    settings: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.74 0-1.25.4-1.51 1z"/></svg>`,
    plus: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`,
    x: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
    chevronLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`,
    chevronRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
    sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
    arrowDownLeft: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M17 7 7 17"/><path d="M17 17H7V7"/></svg>`,
    arrowUpRight: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>`,
    wallet: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 7H5a2 2 0 0 1 0-4h12v4"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1H5"/><path d="M16 14h2"/></svg>`,
    search: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
    download: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/></svg>`,
    upload: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/></svg>`,
    printer: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V3h12v6"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7" rx="1"/></svg>`,
    edit: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
    trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
    shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
    zap: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    bell: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
    sparkles: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 17l.7 1.8 1.8.7-1.8.7L19 22l-.7-1.8-1.8-.7 1.8-.7L19 17z"/></svg>`,
    check: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 5 5L20 7"/></svg>`,
    alert: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/></svg>`,
    food: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`,
    home: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m3 10 9-7 9 7v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/></svg>`,
    car: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2"/><circle cx="6.5" cy="16.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/></svg>`,
    bolt: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></svg>`,
    film: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 4v16M17 4v16M2 9h20M2 15h20"/></svg>`,
    bag: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
    heart: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
    briefcase: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>`,
    trendUp: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/></svg>`,
    coffee: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><path d="M6 2v2M10 2v2M14 2v2"/></svg>`,
    laptop: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/></svg>`,
    plane: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.2-1.1.7l-.5 1 6.1 3.7-2.8 2.8-2.4-.5-1.1 1.1 3 1.9 1.9 3 1.1-1.1-.5-2.4 2.8-2.8 3.7 6.1 1-.5c.5-.2.8-.6.7-1.1Z"/></svg>`,
    piggy: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M19 5c-1.5 0-2.8 1.4-3 2-3.5-1.5-11-.3-11 5 0 1.8 0 3 2 4.5V20h4v-2h3v2h4v-4c1-.5 1.7-1 2-2h2v-4h-2c0-1-.5-1.5-1-2V5z"/><path d="M2 9v1c0 1.1.9 2 2 2h1"/><circle cx="16" cy="11" r=".8" fill="currentColor"/></svg>`,
    calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`
  };

  const CURRENCIES = {
    INR: { code: "INR", symbol: "₹", label: "INR ₹ — Indian Rupee", locale: "en-IN", rateFromINR: 1, decimals: 0 },
    USD: { code: "USD", symbol: "$", label: "USD $ — US Dollar", locale: "en-US", rateFromINR: 0.0119, decimals: 2 },
    EUR: { code: "EUR", symbol: "€", label: "EUR € — Euro", locale: "de-DE", rateFromINR: 0.011, decimals: 2 },
    GBP: { code: "GBP", symbol: "£", label: "GBP £ — British Pound", locale: "en-GB", rateFromINR: 0.0094, decimals: 2 },
    JPY: { code: "JPY", symbol: "¥", label: "JPY ¥ — Japanese Yen", locale: "ja-JP", rateFromINR: 1.81, decimals: 0 }
  };

  const CATEGORIES = {
    Food: { label: "Food", icon: "food", color: "#10B981", bg: "rgba(16,185,129,0.12)", type: "expense" },
    Rent: { label: "Rent", icon: "home", color: "#1F6E5C", bg: "rgba(31,110,92,0.12)", type: "expense" },
    Transport: { label: "Transport", icon: "car", color: "#0EA5E9", bg: "rgba(14,165,233,0.12)", type: "expense" },
    Utilities: { label: "Utilities", icon: "bolt", color: "#F59E0B", bg: "rgba(245,158,11,0.13)", type: "expense" },
    Entertainment: { label: "Entertainment", icon: "film", color: "#8B5CF6", bg: "rgba(139,92,246,0.12)", type: "expense" },
    Shopping: { label: "Shopping", icon: "bag", color: "#EF4444", bg: "rgba(239,68,68,0.11)", type: "expense" },
    Health: { label: "Health", icon: "heart", color: "#EC4899", bg: "rgba(236,72,153,0.11)", type: "expense" },
    Savings: { label: "Savings", icon: "piggy", color: "#14B8A6", bg: "rgba(20,184,166,0.12)", type: "expense" },
    Salary: { label: "Salary", icon: "briefcase", color: "#10B981", bg: "rgba(16,185,129,0.14)", type: "income" },
    Freelance: { label: "Freelance", icon: "laptop", color: "#0D9488", bg: "rgba(13,148,136,0.14)", type: "income" },
    Investments: { label: "Investments", icon: "trendUp", color: "#2563EB", bg: "rgba(37,99,235,0.12)", type: "income" },
    Bonus: { label: "Bonus", icon: "sparkles", color: "#059669", bg: "rgba(5,150,105,0.13)", type: "income" }
  };

  const BUDGET_CATEGORY_ORDER = ["Food", "Rent", "Transport", "Utilities", "Entertainment", "Shopping"];

  const QUOTES = [
    "“Do not save what is left after spending, but spend what is left after saving.”",
    "“A budget is telling your money where to go instead of wondering where it went.”",
    "“Small, consistent financial habits build lasting peace of mind.”",
    "“Financial freedom starts with knowing where every rupee rests.”",
    "“Calm planning today creates flexible choices tomorrow.”"
  ];

  function toISODate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function makeDateOffset(monthsAgo, day) {
    const now = new Date();
    const target = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
    const maxDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
    target.setDate(Math.min(Math.max(1, day), maxDay));
    return toISODate(target);
  }

  function makeFutureDate(daysAhead) {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    return toISODate(d);
  }

  function buildEmptyState() {
    const budgets = {
      Food: 0,
      Rent: 0,
      Transport: 0,
      Utilities: 0,
      Entertainment: 0,
      Shopping: 0
    };

    const presets = [
      { id: "pre-1", title: "Coffee", amount: 240, category: "Food", method: "UPI", icon: "coffee" },
      { id: "pre-2", title: "Groceries", amount: 1250, category: "Food", method: "UPI", icon: "bag" },
      { id: "pre-3", title: "Fuel", amount: 1500, category: "Transport", method: "Credit Card", icon: "car" },
      { id: "pre-4", title: "Lunch", amount: 420, category: "Food", method: "UPI", icon: "food" },
      { id: "pre-5", title: "Cab Ride", amount: 350, category: "Transport", method: "UPI", icon: "car" },
      { id: "pre-6", title: "Streaming", amount: 499, category: "Entertainment", method: "Credit Card", icon: "film" }
    ];

    return {
      version: 2,
      theme: "light",
      currency: "INR",
      convertFx: false,
      transactions: [],
      budgets,
      goals: [],
      bills: [],
      presets
    };
  }

  function buildSeedState() {
    const uid = (p, i) => `${p}-${i}-${Math.random().toString(36).slice(2, 6)}`;

    const transactions = [
      // Current month (0 months ago)
      { id: uid("tx", 1), title: "Monthly Salary", amount: 88000, type: "income", category: "Salary", date: makeDateOffset(0, 1), method: "Bank Transfer", note: "Primary paycheck credit" },
      { id: uid("tx", 2), title: "Apartment Rent", amount: 22000, type: "expense", category: "Rent", date: makeDateOffset(0, 2), method: "Bank Transfer", note: "Monthly lease payment" },
      { id: uid("tx", 3), title: "Fresh Groceries Basket", amount: 4850, type: "expense", category: "Food", date: makeDateOffset(0, 4), method: "UPI", note: "Weekly vegetables & pantry" },
      { id: uid("tx", 4), title: "Electricity & Water Bill", amount: 3150, type: "expense", category: "Utilities", date: makeDateOffset(0, 5), method: "UPI", note: "Home utilities auto-pay" },
      { id: uid("tx", 5), title: "Metro & Fuel Top-up", amount: 2600, type: "expense", category: "Transport", date: makeDateOffset(0, 7), method: "Credit Card", note: "Commute & highway refill" },
      { id: uid("tx", 6), title: "UI Design Freelance Sprint", amount: 18500, type: "income", category: "Freelance", date: makeDateOffset(0, 8), method: "Bank Transfer", note: "Client milestone invoice" },
      { id: uid("tx", 7), title: "Weekend Dining with Friends", amount: 3400, type: "expense", category: "Food", date: makeDateOffset(0, 10), method: "Credit Card", note: "Dinner & dessert" },
      { id: uid("tx", 8), title: "Winter Jacket & Sneakers", amount: 6800, type: "expense", category: "Shopping", date: makeDateOffset(0, 11), method: "Credit Card", note: "Seasonal wardrobe refresh" },
      { id: uid("tx", 9), title: "Streaming & Movie Tickets", amount: 1850, type: "expense", category: "Entertainment", date: makeDateOffset(0, 13), method: "UPI", note: "OTT bundle + IMAX" },
      { id: uid("tx", 10), title: "Broadband Fiber Plan", amount: 1199, type: "expense", category: "Utilities", date: makeDateOffset(0, 14), method: "UPI", note: "200 Mbps monthly" },
      { id: uid("tx", 11), title: "Organic Supermarket Run", amount: 3920, type: "expense", category: "Food", date: makeDateOffset(0, 16), method: "Debit Card", note: "Meal prep groceries" },
      { id: uid("tx", 12), title: "Dividend Payout", amount: 3200, type: "income", category: "Investments", date: makeDateOffset(0, 17), method: "Bank Transfer", note: "Quarterly index fund dividend" },
      { id: uid("tx", 13), title: "Airport Cab & Toll", amount: 1650, type: "expense", category: "Transport", date: makeDateOffset(0, 18), method: "UPI", note: "Round trip ride" },
      { id: uid("tx", 14), title: "Home Desk Lamp & Books", amount: 2790, type: "expense", category: "Shopping", date: makeDateOffset(0, 19), method: "Credit Card", note: "Study workspace upgrade" },
      { id: uid("tx", 15), title: "Artisan Coffee & Lunch", amount: 980, type: "expense", category: "Food", date: makeDateOffset(0, 20), method: "UPI", note: "Cafe coworking day" },
      { id: uid("tx", 16), title: "Concert Pass", amount: 2900, type: "expense", category: "Entertainment", date: makeDateOffset(0, 21), method: "Credit Card", note: "Live acoustic evening" },
      { id: uid("tx", 17), title: "Dental Checkup", amount: 1500, type: "expense", category: "Health", date: makeDateOffset(0, 22), method: "Debit Card", note: "Annual wellness visit" },

      // 1 month ago
      { id: uid("tx", 21), title: "Monthly Salary", amount: 88000, type: "income", category: "Salary", date: makeDateOffset(1, 1), method: "Bank Transfer", note: "" },
      { id: uid("tx", 22), title: "Freelance Consulting", amount: 11000, type: "income", category: "Freelance", date: makeDateOffset(1, 12), method: "Bank Transfer", note: "" },
      { id: uid("tx", 23), title: "Apartment Rent", amount: 22000, type: "expense", category: "Rent", date: makeDateOffset(1, 2), method: "Bank Transfer", note: "" },
      { id: uid("tx", 24), title: "Groceries & Dining", amount: 11800, type: "expense", category: "Food", date: makeDateOffset(1, 9), method: "UPI", note: "Monthly combined" },
      { id: uid("tx", 25), title: "Utilities & Internet", amount: 4650, type: "expense", category: "Utilities", date: makeDateOffset(1, 11), method: "UPI", note: "" },
      { id: uid("tx", 26), title: "Fuel & Rideshare", amount: 4200, type: "expense", category: "Transport", date: makeDateOffset(1, 14), method: "Credit Card", note: "" },
      { id: uid("tx", 27), title: "Festive Shopping", amount: 8400, type: "expense", category: "Shopping", date: makeDateOffset(1, 18), method: "Credit Card", note: "Gifts & home decor" },
      { id: uid("tx", 28), title: "Weekend Cinema", amount: 2200, type: "expense", category: "Entertainment", date: makeDateOffset(1, 22), method: "UPI", note: "" },

      // 2 months ago
      { id: uid("tx", 31), title: "Monthly Salary", amount: 85000, type: "income", category: "Salary", date: makeDateOffset(2, 1), method: "Bank Transfer", note: "" },
      { id: uid("tx", 32), title: "Apartment Rent", amount: 22000, type: "expense", category: "Rent", date: makeDateOffset(2, 2), method: "Bank Transfer", note: "" },
      { id: uid("tx", 33), title: "Groceries & Meals", amount: 10900, type: "expense", category: "Food", date: makeDateOffset(2, 10), method: "UPI", note: "" },
      { id: uid("tx", 34), title: "Power & Broadband", amount: 4300, type: "expense", category: "Utilities", date: makeDateOffset(2, 12), method: "UPI", note: "" },
      { id: uid("tx", 35), title: "Commute & Fuel", amount: 3900, type: "expense", category: "Transport", date: makeDateOffset(2, 15), method: "Credit Card", note: "" },
      { id: uid("tx", 36), title: "Clothing & Accessories", amount: 5200, type: "expense", category: "Shopping", date: makeDateOffset(2, 19), method: "Debit Card", note: "" },
      { id: uid("tx", 37), title: "Streaming & Games", amount: 1950, type: "expense", category: "Entertainment", date: makeDateOffset(2, 24), method: "UPI", note: "" },

      // 3 months ago
      { id: uid("tx", 41), title: "Monthly Salary", amount: 85000, type: "income", category: "Salary", date: makeDateOffset(3, 1), method: "Bank Transfer", note: "" },
      { id: uid("tx", 42), title: "Quarterly Bonus", amount: 15000, type: "income", category: "Bonus", date: makeDateOffset(3, 15), method: "Bank Transfer", note: "Performance bonus" },
      { id: uid("tx", 43), title: "Apartment Rent", amount: 22000, type: "expense", category: "Rent", date: makeDateOffset(3, 2), method: "Bank Transfer", note: "" },
      { id: uid("tx", 44), title: "Food & Groceries", amount: 12100, type: "expense", category: "Food", date: makeDateOffset(3, 8), method: "UPI", note: "" },
      { id: uid("tx", 45), title: "Utilities Bundle", amount: 4100, type: "expense", category: "Utilities", date: makeDateOffset(3, 14), method: "UPI", note: "" },
      { id: uid("tx", 46), title: "Local Travel", amount: 4800, type: "expense", category: "Transport", date: makeDateOffset(3, 18), method: "Credit Card", note: "" },
      { id: uid("tx", 47), title: "Electronics Accessory", amount: 7400, type: "expense", category: "Shopping", date: makeDateOffset(3, 21), method: "Credit Card", note: "" },
      { id: uid("tx", 48), title: "Events & Dining", amount: 2600, type: "expense", category: "Entertainment", date: makeDateOffset(3, 25), method: "UPI", note: "" },

      // 4 months ago
      { id: uid("tx", 51), title: "Monthly Salary", amount: 82000, type: "income", category: "Salary", date: makeDateOffset(4, 1), method: "Bank Transfer", note: "" },
      { id: uid("tx", 52), title: "Freelance Audit", amount: 9000, type: "income", category: "Freelance", date: makeDateOffset(4, 20), method: "Bank Transfer", note: "" },
      { id: uid("tx", 53), title: "Apartment Rent", amount: 22000, type: "expense", category: "Rent", date: makeDateOffset(4, 2), method: "Bank Transfer", note: "" },
      { id: uid("tx", 54), title: "Food & Pantry", amount: 10400, type: "expense", category: "Food", date: makeDateOffset(4, 11), method: "UPI", note: "" },
      { id: uid("tx", 55), title: "Utilities & Gas", amount: 3950, type: "expense", category: "Utilities", date: makeDateOffset(4, 13), method: "UPI", note: "" },
      { id: uid("tx", 56), title: "Metro Pass & Fuel", amount: 3600, type: "expense", category: "Transport", date: makeDateOffset(4, 17), method: "Debit Card", note: "" },
      { id: uid("tx", 57), title: "Shopping Haul", amount: 6100, type: "expense", category: "Shopping", date: makeDateOffset(4, 22), method: "Credit Card", note: "" },
      { id: uid("tx", 58), title: "Movies & Apps", amount: 1800, type: "expense", category: "Entertainment", date: makeDateOffset(4, 26), method: "UPI", note: "" },

      // 5 months ago
      { id: uid("tx", 61), title: "Monthly Salary", amount: 82000, type: "income", category: "Salary", date: makeDateOffset(5, 1), method: "Bank Transfer", note: "" },
      { id: uid("tx", 62), title: "Apartment Rent", amount: 22000, type: "expense", category: "Rent", date: makeDateOffset(5, 2), method: "Bank Transfer", note: "" },
      { id: uid("tx", 63), title: "Food & Groceries", amount: 11200, type: "expense", category: "Food", date: makeDateOffset(5, 10), method: "UPI", note: "" },
      { id: uid("tx", 64), title: "Utilities", amount: 4250, type: "expense", category: "Utilities", date: makeDateOffset(5, 12), method: "UPI", note: "" },
      { id: uid("tx", 65), title: "Commute", amount: 3450, type: "expense", category: "Transport", date: makeDateOffset(5, 16), method: "UPI", note: "" },
      { id: uid("tx", 66), title: "Shopping", amount: 4900, type: "expense", category: "Shopping", date: makeDateOffset(5, 19), method: "Credit Card", note: "" },
      { id: uid("tx", 67), title: "Entertainment", amount: 2400, type: "expense", category: "Entertainment", date: makeDateOffset(5, 24), method: "UPI", note: "" }
    ];

    const budgets = {
      Food: 14000,
      Rent: 22000,
      Transport: 5500,
      Utilities: 5000,
      Entertainment: 6000,
      Shopping: 8500
    };

    const goals = [
      { id: "goal-1", name: "Emergency Fund", target: 300000, saved: 215000, deadline: makeFutureDate(210), color: "#1F6E5C", icon: "shield" },
      { id: "goal-2", name: "Vacation", target: 120000, saved: 74000, deadline: makeFutureDate(135), color: "#0EA5E9", icon: "plane" },
      { id: "goal-3", name: "Laptop", target: 95000, saved: 68500, deadline: makeFutureDate(90), color: "#8B5CF6", icon: "laptop" },
      { id: "goal-4", name: "Home Down Payment", target: 1200000, saved: 420000, deadline: makeFutureDate(640), color: "#10B981", icon: "home" }
    ];

    const bills = [
      { id: "bill-1", name: "Apartment Rent", amount: 22000, dueDate: makeFutureDate(9), category: "Rent", paid: true },
      { id: "bill-2", name: "Electricity Utility", amount: 2850, dueDate: makeFutureDate(2), category: "Utilities", paid: false },
      { id: "bill-3", name: "Health Insurance Premium", amount: 1890, dueDate: makeFutureDate(-2), category: "Health", paid: false },
      { id: "bill-4", name: "Broadband Fiber", amount: 1199, dueDate: makeFutureDate(4), category: "Utilities", paid: false },
      { id: "bill-5", name: "Cloud & Music Bundle", amount: 649, dueDate: makeFutureDate(12), category: "Entertainment", paid: false }
    ];

    const presets = [
      { id: "pre-1", title: "Coffee", amount: 240, category: "Food", method: "UPI", icon: "coffee" },
      { id: "pre-2", title: "Groceries", amount: 1250, category: "Food", method: "UPI", icon: "bag" },
      { id: "pre-3", title: "Fuel", amount: 1500, category: "Transport", method: "Credit Card", icon: "car" },
      { id: "pre-4", title: "Lunch", amount: 420, category: "Food", method: "UPI", icon: "food" },
      { id: "pre-5", title: "Cab Ride", amount: 350, category: "Transport", method: "UPI", icon: "car" },
      { id: "pre-6", title: "Streaming", amount: 499, category: "Entertainment", method: "Credit Card", icon: "film" }
    ];

    return {
      version: 1,
      theme: "light",
      currency: "INR",
      convertFx: false,
      transactions,
      budgets,
      goals,
      bills,
      presets
    };
  }

  function icon(name) {
    return ICONS[name] || ICONS.wallet;
  }

  function formatCurrency(amount, currencyCode, options = {}) {
    const cfg = CURRENCIES[currencyCode] || CURRENCIES.INR;
    const val = Number(amount) || 0;
    const abs = Math.abs(val);
    const maxDec = options.compact ? (abs >= 1000 ? 0 : cfg.decimals) : (Math.round(abs) === abs ? 0 : cfg.decimals);
    try {
      const formatted = new Intl.NumberFormat(cfg.locale, {
        style: "currency",
        currency: cfg.code,
        minimumFractionDigits: maxDec,
        maximumFractionDigits: maxDec
      }).format(abs);
      return val < 0 ? `-${formatted}` : formatted;
    } catch {
      const str = abs.toFixed(maxDec);
      return `${val < 0 ? "-" : ""}${cfg.symbol}${str}`;
    }
  }

  function formatShortNumber(val, currencyCode) {
    const cfg = CURRENCIES[currencyCode] || CURRENCIES.INR;
    const n = Number(val) || 0;
    const abs = Math.abs(n);
    const sign = n < 0 ? "-" : "";
    if (currencyCode === "INR") {
      if (abs >= 100000) return `${sign}${cfg.symbol}${(abs / 100000).toFixed(abs % 100000 === 0 ? 0 : 1)}L`;
      if (abs >= 1000) return `${sign}${cfg.symbol}${(abs / 1000).toFixed(0)}k`;
      return `${sign}${cfg.symbol}${Math.round(abs)}`;
    }
    if (abs >= 1000000) return `${sign}${cfg.symbol}${(abs / 1000000).toFixed(1)}M`;
    if (abs >= 1000) return `${sign}${cfg.symbol}${(abs / 1000).toFixed(abs % 1000 === 0 ? 0 : 1)}k`;
    return `${sign}${cfg.symbol}${Math.round(abs)}`;
  }

  function formatDatePretty(iso) {
    if (!iso) return "";
    const parts = iso.split("-").map(Number);
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  function formatMonthTitle(year, monthIndex) {
    return new Date(year, monthIndex, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  }

  function formatMonthShort(year, monthIndex) {
    return new Date(year, monthIndex, 1).toLocaleDateString("en-US", { month: "short" });
  }

  function monthKey(year, monthIndex) {
    return `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  return {
    ICONS,
    CURRENCIES,
    CATEGORIES,
    BUDGET_CATEGORY_ORDER,
    QUOTES,
    icon,
    toISODate,
    makeFutureDate,
    buildEmptyState,
    buildSeedState,
    formatCurrency,
    formatShortNumber,
    formatDatePretty,
    formatMonthTitle,
    formatMonthShort,
    monthKey,
    escapeHtml
  };
})();
