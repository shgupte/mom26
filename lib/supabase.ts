import { createBrowserClient } from "@supabase/ssr";

export type Garden = {
  id: string;
  slug: string;
  owner_id: string | null;
  edit_token: string;
  mom_name: string;
  your_name: string;
  letter: string | null;
  created_at: string;
};

export type Memory = {
  id: string;
  garden_id: string;
  title: string;
  story: string | null;
  year: string | null;
  image_url: string | null;
  planted_by: string;
  slot_index: number | null;
  created_at: string;
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export function createBrowserSupabase() {
  return createBrowserClient(supabaseUrl, supabaseAnonKey);
}
