// @ts-nocheck
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import Stripe from 'https://esm.sh/stripe@12.12.0';

console.log("Stripe Webhook Function starting up.");

const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const STRIPE_SECRET_KEY = Deno.env.get("STRIPE_SECRET_KEY");
const STRIPE_WEBHOOK_SIGNING_SECRET = Deno.env.get("STRIPE_WEBHOOK_SIGNING_SECRET");

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY || !STRIPE_SECRET_KEY || !STRIPE_WEBHOOK_SIGNING_SECRET) {
    console.error("Missing required environment variables for Stripe Webhook.");
    // We can't return a response here, as this runs on startup, not per request.
}

const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY
);

const stripe = new Stripe(STRIPE_SECRET_KEY, {
  apiVersion: "2022-11-15",
  httpClient: Stripe.createFetchHttpClient(),
});

serve(async (req) => {
  console.log(`[${new Date().toISOString()}] Webhook received request: ${req.method}`);
  
  const signature = req.headers.get("Stripe-Signature");
  const body = await req.text();

  if (!signature) {
      console.error("Missing Stripe-Signature header.");
      return new Response(JSON.stringify({ error: 'Missing signature' }), { status: 400 });
  }

  try {
    const event = await stripe.webhooks.constructEventAsync(
      body,
      signature,
      STRIPE_WEBHOOK_SIGNING_SECRET
    );
    
    console.log(`Successfully verified Stripe event: ${event.type}`);

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const { userId, courseId } = session.metadata;
      
      console.log(`Processing checkout.session.completed for User: ${userId}, Course: ${courseId}`);

      if (!userId || !courseId) {
          console.error('Missing metadata in session:', session.metadata);
          return new Response(JSON.stringify({ error: 'Missing metadata' }), { status: 400 });
      }

      // Add the user to the enrollments table
      const { error } = await supabase
        .from('enrollments')
        .insert([{ user_id: userId, course_id: courseId }]);

      if (error) {
        console.error('Error inserting into enrollments:', error);
        // Return 500 to signal Stripe to retry the webhook
        return new Response(JSON.stringify({ error: 'Database error' }), { status: 500 });
      }
      
      console.log(`Enrollment successful for User: ${userId}, Course: ${courseId}`);
    }

    return new Response(JSON.stringify({ received: true }), { status: 200 });
  } catch (err) {
    console.error(`Webhook Error: ${err.message}`);
    // Return 400 for signature errors, 500 for internal errors
    const status = err.message.includes('No signatures found') ? 400 : 500;
    return new Response(`Webhook Error: ${err.message}`, { status: status });
  }
});