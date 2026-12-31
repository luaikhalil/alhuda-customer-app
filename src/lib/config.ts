export const SUPABASE_URL = 'https://aulwgntjxvfajdppawss.supabase.co';
// Public (anon) key: safe to ship in the app. Data access is controlled by database rules.
export const SUPABASE_ANON =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF1bHdnbnRqeHZmYWpkcHBhd3NzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTc1NjAwNjEsImV4cCI6MjExMzEzNjA2MX0.kcMnL-cWfZkpbO8hfZ7tBHdOmdZJxrU0WF4VpIJkflI';
export const STORE_URL = 'https://alhudaye.com';
export const WHATSAPP = '967781500066';
export const PHONE = '+967781500066';
export const HOURS = { ar: 'يومياً 8 ص – 12 م', en: 'Daily 8 AM – 12 AM' };

export const DEFAULTS = {
  minOrder: 3000,
  zones: [
    { id: 'near', ar: 'قريب', en: 'Near', fee: 200 },
    { id: 'mid', ar: 'متوسط', en: 'Medium', fee: 500 },
    { id: 'far', ar: 'بعيد', en: 'Far', fee: 1000 },
  ],
};

export const COLORS = {
  y: '#ffc128', yd: '#e8a900', ink: '#1b1b1b', g: '#f3f4f6', line: '#e5e7eb',
  mut: '#6b7280', ok: '#16a34a', red: '#e11d48', white: '#ffffff',
};
export const TINT: Record<string, string> = {
  dairy: '#e0f2fe', icecream: '#fce7f3', drinks: '#dcfce7', tea: '#ffedd5', snacks: '#fef3c7',
  grocery: '#fef9c3', cleaning: '#e0e7ff', care: '#fae8ff', baby: '#ccfbf1', other: '#f1f5f9',
};
export const WALLETS: [string, string, string, string][] = [
  ['jaib', '💳', 'Jaib', 'جيب'],
  ['jawali', '📱', 'Jawwal (Yemen Mobile)', 'جوّال (يمن موبايل)'],
  ['onecash', '📱', 'ONE Cash', 'ون كاش'],
  ['floosak', '📱', 'Floosak', 'فلوسك'],
  ['transfer', '🏦', 'Bank transfer', 'حوالة بنكية'],
];
