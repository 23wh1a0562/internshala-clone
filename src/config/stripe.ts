// Stripe Configuration
export const STRIPE_CONFIG = {
  // Test Keys (replace with production keys when ready)
  PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
  SECRET_KEY: process.env.STRIPE_SECRET_KEY,
  
  // Stripe endpoints
  BASE_URL: 'https://api.stripe.com',
  
  // Payment settings
  CURRENCY: 'inr', // Indian Rupee
  COMPANY_NAME: 'Internshala Clone',
  
  // Time restrictions
  PAYMENT_WINDOW_START: 10, // 10:00 AM IST
  PAYMENT_WINDOW_END: 11,   // 11:00 AM IST
  
  // Plan configurations (in cents/paise)
  PLANS: {
    free: { id: 'free', name: 'Free Plan', price: 0, applications: 1 },
    bronze: { id: 'bronze', name: 'Bronze Plan', price: 10000, applications: 3 }, // ₹100 = 10000 cents
    silver: { id: 'silver', name: 'Silver Plan', price: 30000, applications: 5 }, // ₹300 = 30000 cents
    gold: { id: 'gold', name: 'Gold Plan', price: 100000, applications: -1 } // ₹1000 = 100000 cents
  }
};

export const isPaymentWindowAllowed = (): boolean => {
  const now = new Date();
  const istTime = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
  const hours = istTime.getHours();
  
  return hours >= STRIPE_CONFIG.PAYMENT_WINDOW_START && hours < STRIPE_CONFIG.PAYMENT_WINDOW_END;
};

export const getPlanById = (planId: string) => {
  return STRIPE_CONFIG.PLANS[planId as keyof typeof STRIPE_CONFIG.PLANS] || null;
};

export const formatAmount = (amount: number): string => {
  return (amount).toString(); // Already in cents
};
