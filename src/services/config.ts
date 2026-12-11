/**
 * Which backend the site uses, fixed at build time from environment variables
 * (.env.local locally; Cloudflare Pages → Settings → Variables and secrets when deployed).
 * Without both values the site runs on the browser-only demo data.
 */
const url = import.meta.env.VITE_SUPABASE_URL?.trim().replace(/\/+$/, '');
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();

export const supabaseConfig = url && key ? { url, key } : null;

export const backendMode: 'supabase' | 'demo' = supabaseConfig ? 'supabase' : 'demo';
