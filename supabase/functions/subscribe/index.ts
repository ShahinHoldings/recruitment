import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { email, name, account_type } = await req.json();

    if (!email || !email.trim()) {
      return new Response(JSON.stringify({ error: "Email is required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return new Response(JSON.stringify({ error: "Invalid email address" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const headers = {
      "Content-Type": "application/json",
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
    };

    // Upsert subscriber — insert or reactivate if already exists
    const res = await fetch(`${supabaseUrl}/rest/v1/email_subscribers?email=eq.${encodeURIComponent(email.trim())}&select=*`, { headers });
    const existing = await res.json();

    if (existing && existing.length > 0) {
      // Already exists — reactivate if unsubscribed
      await fetch(`${supabaseUrl}/rest/v1/email_subscribers?email=eq.${encodeURIComponent(email.trim())}`, {
        method: "PATCH",
        headers: { ...headers, "Prefer": "return=minimal" },
        body: JSON.stringify({ subscribed: true, name: name || existing[0].name, account_type: account_type || existing[0].account_type }),
      });
      return new Response(JSON.stringify({ success: true, message: "You are already subscribed!" }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Insert new subscriber
    await fetch(`${supabaseUrl}/rest/v1/email_subscribers`, {
      method: "POST",
      headers: { ...headers, "Prefer": "return=minimal" },
      body: JSON.stringify({
        email: email.trim(),
        name: (name || "").trim() || null,
        account_type: account_type || "jobseeker",
        subscribed: true,
      }),
    });

    return new Response(JSON.stringify({ success: true, message: "Successfully subscribed!" }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
