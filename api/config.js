// Public client settings for the browser (the Supabase URL and publishable key are meant to be public).
import { supabaseConfig } from "../lib/auth.js";

export default function handler(req, res) {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  try {
    const { url, anonKey } = supabaseConfig();
    res.statusCode = 200;
    res.end(JSON.stringify({ supabaseUrl: url, supabaseAnonKey: anonKey }));
  } catch (err) {
    res.statusCode = 500;
    res.end(JSON.stringify({ error: err.message }));
  }
}
