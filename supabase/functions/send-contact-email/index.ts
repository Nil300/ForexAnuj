// @ts-ignore
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

// --- Resend API Configuration ---
const RESEND_API_URL = "https://api.resend.com/emails"; 
// --- End Resend API Configuration ---

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight request
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { name, email, subject, message } = await req.json();

    if (!name || !email || !subject || !message) {
      return new Response(JSON.stringify({ error: 'Missing required fields.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Retrieve the API key from Supabase Secrets
    // @ts-ignore
    const apiKey = Deno.env.get("EMAIL_API_KEY");
    if (!apiKey) {
      console.error("EMAIL_API_KEY secret is not set.");
      return new Response(JSON.stringify({ error: 'Server configuration error: Missing API Key.' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Construct the email payload for Resend
    const emailPayload = {
      // Updated recipient email address
      to: "nil300300@gmail.com", 
      from: "onboarding@resend.dev", 
      subject: `[Forex Academy Contact] ${subject}`,
      html: `
        <h1>New Contact Form Submission</h1>
        <p><strong>From:</strong> ${name} (${email})</p>
        <p><strong>Subject:</strong> ${subject}</p>
        <hr>
        <p><strong>Message:</strong></p>
        <p>${message.replace(/\n/g, '<br>')}</p>
      `,
      reply_to: email, // Allow replying directly to the user
    };

    // --- ACTUAL API CALL TO RESEND ---
    const emailResponse = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(emailPayload),
    });

    if (!emailResponse.ok) {
      const errorBody = await emailResponse.json();
      console.error("Resend API failed with status:", emailResponse.status, "Error:", errorBody);
      
      return new Response(JSON.stringify({ 
        error: `Email service failed: ${errorBody.message || 'Unknown API error'}` 
      }), {
        status: 502, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    // --- END ACTUAL API CALL ---


    return new Response(JSON.stringify({ message: 'Email sent successfully' }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error("Edge Function internal error:", error);
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});