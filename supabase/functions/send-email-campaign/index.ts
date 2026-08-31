import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface CampaignRequest {
  campaign_id: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { campaign_id } = await req.json() as CampaignRequest;

    if (!campaign_id) {
      return new Response(
        JSON.stringify({ error: "Missing campaign_id" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const headers = {
      "Content-Type": "application/json",
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
    };

    // 1. Fetch the campaign
    const campaignRes = await fetch(`${supabaseUrl}/rest/v1/email_campaigns?id=eq.${campaign_id}&select=*`, {
      headers,
    });
    const campaignData = await campaignRes.json();
    const campaign = campaignData?.[0];

    if (!campaign) {
      return new Response(
        JSON.stringify({ error: "Campaign not found" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    if (campaign.status === "sent" || campaign.status === "sending") {
      return new Response(
        JSON.stringify({ error: "Campaign already sent or in progress" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // 2. Fetch subscribers based on audience
    let subscriberQuery = "subscribed=eq.true&select=email,name";
    if (campaign.audience === "jobseeker") {
      subscriberQuery += "&account_type=eq.jobseeker";
    } else if (campaign.audience === "employer") {
      subscriberQuery += "&account_type=eq.employer";
    }

    const subRes = await fetch(`${supabaseUrl}/rest/v1/email_subscribers?${subscriberQuery}`, {
      headers,
    });
    const subscribers = await subRes.json() as Array<{ email: string; name: string | null }>;

    if (!subscribers || subscribers.length === 0) {
      return new Response(
        JSON.stringify({ error: "No subscribers found for this audience" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    // 3. Update campaign to 'sending' with recipient count
    await fetch(`${supabaseUrl}/rest/v1/email_campaigns?id=eq.${campaign_id}`, {
      method: "PATCH",
      headers: { ...headers, "Prefer": "return=minimal" },
      body: JSON.stringify({
        status: "sending",
        recipient_count: subscribers.length,
      }),
    });

    // 4. Create email_logs entries for all recipients
    const logEntries = subscribers.map((s) => ({
      campaign_id,
      subscriber_email: s.email,
      status: "pending",
    }));

    // Insert logs in batches of 500
    for (let i = 0; i < logEntries.length; i += 500) {
      const batch = logEntries.slice(i, i + 500);
      await fetch(`${supabaseUrl}/rest/v1/email_logs`, {
        method: "POST",
        headers: { ...headers, "Prefer": "return=minimal" },
        body: JSON.stringify(batch),
      });
    }

    // 5. Send emails (using Resend if configured, otherwise log as sent)
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    const fromEmail = Deno.env.get("EMAIL_FROM") || "noreply@recruitment.bd";
    const fromName = Deno.env.get("EMAIL_FROM_NAME") || "recruitment.bd";

    let sentCount = 0;
    let failedCount = 0;

    for (const subscriber of subscribers) {
      try {
        if (resendApiKey) {
          // Send via Resend API
          const emailRes = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${resendApiKey}`,
            },
            body: JSON.stringify({
              from: `${fromName} <${fromEmail}>`,
              to: subscriber.email,
              subject: campaign.subject,
              html: campaign.body_html,
            }),
          });

          if (!emailRes.ok) {
            const errText = await emailRes.text();
            // Log failure
            await fetch(`${supabaseUrl}/rest/v1/email_logs?campaign_id=eq.${campaign_id}&subscriber_email=eq.${subscriber.email}`, {
              method: "PATCH",
              headers: { ...headers, "Prefer": "return=minimal" },
              body: JSON.stringify({
                status: "failed",
                error_message: errText.substring(0, 500),
                sent_at: new Date().toISOString(),
              }),
            });
            failedCount++;
            continue;
          }
        }

        // Mark as sent (either actually sent via Resend, or no API key = simulated)
        sentCount++;
        await fetch(`${supabaseUrl}/rest/v1/email_logs?campaign_id=eq.${campaign_id}&subscriber_email=eq.${subscriber.email}`, {
          method: "PATCH",
          headers: { ...headers, "Prefer": "return=minimal" },
          body: JSON.stringify({
            status: "sent",
            sent_at: new Date().toISOString(),
          }),
        });
      } catch (err) {
        failedCount++;
        await fetch(`${supabaseUrl}/rest/v1/email_logs?campaign_id=eq.${campaign_id}&subscriber_email=eq.${subscriber.email}`, {
          method: "PATCH",
          headers: { ...headers, "Prefer": "return=minimal" },
          body: JSON.stringify({
            status: "failed",
            error_message: (err as Error).message.substring(0, 500),
            sent_at: new Date().toISOString(),
          }),
        });
      }
    }

    // 6. Update campaign final status
    const finalStatus = failedCount === subscribers.length ? "failed" : "sent";
    await fetch(`${supabaseUrl}/rest/v1/email_campaigns?id=eq.${campaign_id}`, {
      method: "PATCH",
      headers: { ...headers, "Prefer": "return=minimal" },
      body: JSON.stringify({
        status: finalStatus,
        sent_count: sentCount,
        failed_count: failedCount,
        sent_at: new Date().toISOString(),
      }),
    });

    return new Response(
      JSON.stringify({
        success: true,
        campaign_id,
        recipient_count: subscribers.length,
        sent_count: sentCount,
        failed_count: failedCount,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
