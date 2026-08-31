import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface CampaignRequest {
  campaign_id: string;
}

async function fetchJson(url: string, opts: RequestInit = {}) {
  const res = await fetch(url, opts);
  return res.json();
}

function wrapEmailTemplate(
  bodyHtml: string,
  settings: {
    logo_url?: string | null;
    company_name?: string | null;
    company_address?: string | null;
    company_website?: string | null;
    company_phone?: string | null;
    primary_color?: string | null;
    preheader_text?: string | null;
  },
  unsubscribeUrl: string,
): string {
  const primaryColor = settings.primary_color || "#006A4E";
  const companyName = settings.company_name || "recruitment.bd";
  const logoHtml = settings.logo_url
    ? `<img src="${settings.logo_url}" alt="${companyName}" style="max-height:48px;margin-bottom:16px;" />`
    : `<div style="font-size:22px;font-weight:bold;color:${primaryColor};margin-bottom:16px;">${companyName}</div>`;

  const addressLines = [
    settings.company_address,
    settings.company_phone,
    settings.company_website,
  ].filter(Boolean);

  const footerHtml = addressLines.length > 0
    ? `<p style="margin:0 0 8px;color:#999;font-size:12px;">${addressLines.join(" · ")}</p>`
    : "";

  return `<!DOCTYPE html>
<html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f4f5f7;font-family:Arial,Helvetica,sans-serif;">
${settings.preheader_text ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;height:0;width:0;">${settings.preheader_text}</div>` : ""}
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f5f7;padding:32px 0;">
  <tr><td align="center">
    <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;max-width:600px;">
      <tr><td style="padding:24px 40px;text-align:center;border-bottom:1px solid #eee;">
        ${logoHtml}
      </td></tr>
      <tr><td style="padding:32px 40px;">
        ${bodyHtml}
      </td></tr>
      <tr><td style="padding:24px 40px;background:#f9f9f9;border-top:1px solid #eee;text-align:center;">
        ${footerHtml}
        <p style="margin:0;color:#999;font-size:12px;">
          You are receiving this email because you subscribed to ${companyName}.<br/>
          <a href="${unsubscribeUrl}" style="color:${primaryColor};text-decoration:none;">Unsubscribe</a>
        </p>
      </td></tr>
    </table>
  </td></tr>
</table>
</body></html>`;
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
    const campaign = (await fetchJson(`${supabaseUrl}/rest/v1/email_campaigns?id=eq.${campaign_id}&select=*`, { headers }))?.[0];

    if (!campaign) {
      return new Response(JSON.stringify({ error: "Campaign not found" }), { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (campaign.status === "sent" || campaign.status === "sending") {
      return new Response(JSON.stringify({ error: "Campaign already sent or in progress" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // 2. Fetch email settings
    const settings = (await fetchJson(`${supabaseUrl}/rest/v1/email_settings?id=eq.1&select=*`, { headers }))?.[0] || {};

    // 3. Fetch subscribers based on audience
    let subscriberQuery = "subscribed=eq.true&select=email,name";
    if (campaign.audience === "jobseeker") subscriberQuery += "&account_type=eq.jobseeker";
    else if (campaign.audience === "employer") subscriberQuery += "&account_type=eq.employer";

    const subscribers = await fetchJson(`${supabaseUrl}/rest/v1/email_subscribers?${subscriberQuery}`, { headers }) as Array<{ email: string; name: string | null }>;

    if (!subscribers || subscribers.length === 0) {
      return new Response(JSON.stringify({ error: "No subscribers found for this audience" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // 4. Update campaign to 'sending'
    await fetch(`${supabaseUrl}/rest/v1/email_campaigns?id=eq.${campaign_id}`, {
      method: "PATCH",
      headers: { ...headers, "Prefer": "return=minimal" },
      body: JSON.stringify({ status: "sending", recipient_count: subscribers.length }),
    });

    // 5. Create email_logs entries
    const logEntries = subscribers.map((s) => ({ campaign_id, subscriber_email: s.email, status: "pending" }));
    for (let i = 0; i < logEntries.length; i += 500) {
      const batch = logEntries.slice(i, i + 500);
      await fetch(`${supabaseUrl}/rest/v1/email_logs`, {
        method: "POST",
        headers: { ...headers, "Prefer": "return=minimal" },
        body: JSON.stringify(batch),
      });
    }

    // 6. Determine email provider
    const provider = settings.provider || "none";
    const apiKey = Deno.env.get("RESEND_API_KEY") || settings.api_key;
    const fromEmail = campaign.from_email || settings.from_email || "noreply@recruitment.bd";
    const fromName = campaign.from_name || settings.from_name || "recruitment.bd";
    const siteUrl = settings.company_website || "https://recruitment.bd";

    // 7. Build the full email HTML with template wrapper
    const fullHtml = wrapEmailTemplate(campaign.body_html, {
      logo_url: campaign.logo_url || settings.logo_url,
      company_name: campaign.footer_company || settings.company_name,
      company_address: campaign.footer_address || settings.company_address,
      company_website: settings.company_website,
      company_phone: settings.company_phone,
      primary_color: settings.primary_color,
      preheader_text: campaign.preheader_text,
    }, `${siteUrl}/unsubscribe?email=`);

    let sentCount = 0;
    let failedCount = 0;

    for (const subscriber of subscribers) {
      const personalizedHtml = fullHtml + encodeURIComponent(subscriber.email);
      try {
        if (provider === "resend" && apiKey) {
          const emailRes = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
            body: JSON.stringify({
              from: `${fromName} <${fromEmail}>`,
              to: subscriber.email,
              subject: campaign.subject,
              html: personalizedHtml,
              ...(settings.reply_to ? { reply_to: settings.reply_to } : {}),
            }),
          });
          if (!emailRes.ok) {
            const errText = await emailRes.text();
            await fetch(`${supabaseUrl}/rest/v1/email_logs?campaign_id=eq.${campaign_id}&subscriber_email=eq.${subscriber.email}`, {
              method: "PATCH", headers: { ...headers, "Prefer": "return=minimal" },
              body: JSON.stringify({ status: "failed", error_message: errText.substring(0, 500), sent_at: new Date().toISOString() }),
            });
            failedCount++;
            continue;
          }
        }

        sentCount++;
        await fetch(`${supabaseUrl}/rest/v1/email_logs?campaign_id=eq.${campaign_id}&subscriber_email=eq.${subscriber.email}`, {
          method: "PATCH", headers: { ...headers, "Prefer": "return=minimal" },
          body: JSON.stringify({ status: "sent", sent_at: new Date().toISOString() }),
        });
      } catch (err) {
        failedCount++;
        await fetch(`${supabaseUrl}/rest/v1/email_logs?campaign_id=eq.${campaign_id}&subscriber_email=eq.${subscriber.email}`, {
          method: "PATCH", headers: { ...headers, "Prefer": "return=minimal" },
          body: JSON.stringify({ status: "failed", error_message: (err as Error).message.substring(0, 500), sent_at: new Date().toISOString() }),
        });
      }
    }

    // 8. Update campaign final status
    const finalStatus = failedCount === subscribers.length ? "failed" : "sent";
    await fetch(`${supabaseUrl}/rest/v1/email_campaigns?id=eq.${campaign_id}`, {
      method: "PATCH", headers: { ...headers, "Prefer": "return=minimal" },
      body: JSON.stringify({ status: finalStatus, sent_count: sentCount, failed_count: failedCount, sent_at: new Date().toISOString() }),
    });

    return new Response(JSON.stringify({
      success: true, campaign_id,
      recipient_count: subscribers.length,
      sent_count: sentCount, failed_count: failedCount,
    }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
