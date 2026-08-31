import { createClient } from "@supabase/supabase-js";

// Note: Vite statically replaces these strings during build. Do not alias import.meta.env!
// @ts-expect-error - Bypassing strict index signature check for Vite env vars
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
// @ts-expect-error - Bypassing strict index signature check for Vite env vars
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn("Supabase URL or Anon Key is missing. Please check your .env.local file.");
}

export const supabase = createClient(
  supabaseUrl ?? "https://placeholder-url.supabase.co",
  supabaseAnonKey ?? "placeholder-key"
);
