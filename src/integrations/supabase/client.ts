// Supabase client shared by the browser and server rendering.
// Both values are public; they're baked in at build time from VITE_* variables
// (.env locally, build variables on the Cloudflare Worker). vite.config.ts fails
// the build if either is missing.
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./types";

const isBrowser = typeof window !== "undefined";

export const supabase = createClient<Database>(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  {
    // Only the browser keeps a login session (the admin); server rendering reads public data.
    auth: { persistSession: isBrowser, autoRefreshToken: isBrowser },
  },
);
