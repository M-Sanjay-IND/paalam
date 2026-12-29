// Verifies the caller's Supabase session so only signed-in people can use the Sarvam routes.
import { HttpError } from "./sarvam.js";

export function supabaseConfig() {
  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new HttpError(500, "Server is missing SUPABASE_URL or SUPABASE_ANON_KEY");
  return { url: url.replace(/\/$/, ""), anonKey };
}

export async function requireUser(req) {
  const auth = req.headers["authorization"] || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) throw new HttpError(401, "Please sign in first");
  const { url, anonKey } = supabaseConfig();
  const res = await fetch(`${url}/auth/v1/user`, { headers: { apikey: anonKey, Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new HttpError(401, "Your session has ended. Please sign in again.");
  return res.json();
}
