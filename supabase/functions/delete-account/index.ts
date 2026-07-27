// Vitalis — account deletion (Supabase Edge Function)
// Google Play requires an in-app way to delete your account. This deletes the
// caller's auth user; their habits/profiles/ai_usage rows cascade automatically
// (FKs use ON DELETE CASCADE). A user can only ever delete themselves — the id
// comes from their own verified JWT, never from the request body.
// Deploy: supabase functions deploy delete-account
import { createClient } from "npm:@supabase/supabase-js@2"

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json" },
  })
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors })
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405)

  const url = Deno.env.get("SUPABASE_URL")
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
  const anon = Deno.env.get("SUPABASE_ANON_KEY")
  const auth = req.headers.get("Authorization")
  if (!url || !serviceKey || !anon || !auth) {
    return json({ error: "Account deletion is not configured on the server." }, 500)
  }

  // Identify the caller from their own JWT.
  const userClient = createClient(url, anon, { global: { headers: { Authorization: auth } } })
  const { data: { user } } = await userClient.auth.getUser()
  if (!user) return json({ error: "Not signed in." }, 401)

  // Delete the user with the service role; related rows cascade.
  const admin = createClient(url, serviceKey)
  const { error } = await admin.auth.admin.deleteUser(user.id)
  if (error) return json({ error: error.message }, 500)

  return json({ ok: true })
})
