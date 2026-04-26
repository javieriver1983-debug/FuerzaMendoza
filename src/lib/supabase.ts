import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://euzavbiajzxljjdllgqj.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_E6U9oV__vtZ5K9YFqCMs4A_drXobKOK';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
