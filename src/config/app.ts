export const APP_CONFIG = {
  name: 'Findora',
  tagline: 'Find it. Verify it. Reclaim it.',
  institution: 'Northgate University & Campus Events',
  // Modular integration flags for future Supabase & Gemini backend
  integrations: {
    supabaseConfigured: Boolean(import.meta.env.VITE_SUPABASE_URL),
    geminiConfigured: Boolean(import.meta.env.VITE_GEMINI_API_KEY),
  },
} as const;

export const ITEM_CATEGORIES = [
  'Electronics',
  'Wallets & Bags',
  'ID Cards & Documents',
  'Keys & Access Cards',
  'Books & Stationery',
  'Accessories & Watches',
  'Clothing',
  'Other',
] as const;

export const CAMPUS_LOCATIONS = [
  'Main Library — 2nd Floor',
  'Student Union Cafeteria',
  'Engineering Block B',
  'Science Auditorium',
  'Central Sports Complex',
  'North Shuttle Stop',
  'Convention Hall A',
  'Campus Parking Lot C',
] as const;
