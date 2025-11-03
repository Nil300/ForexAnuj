// @ts-nocheck
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.0';
import Stripe from 'https://esm.sh/stripe@12.12.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, {
  apiVersion: "2022-11-15",
  httpClient: Stripe.createFetchHttpClient(),
});

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_ANON_KEY")!
);

serve(async (req) => {
  // Handle CORS preflight request
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }
  
  try {
    const { courseId, userId, targetCurrency } = await req.json();

    if (!courseId || !userId) {
      return new Response(JSON.stringify({ error: "Missing courseId or userId" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 1. Get course details from Supabase
    const { data: course, error: courseError } = await supabase
      .from('courses')
      .select('title, price')
      .eq('id', courseId)
      .single();

    if (courseError || !course) {
      throw new Error(`Course not found: ${courseId}`);
    }
    
    const siteUrl = Deno.env.get("SITE_URL");
    const successUrl = `${siteUrl}/courses/${courseId}?payment=success`;
    const cancelUrl = `${siteUrl}/courses/${courseId}?payment=cancelled`;
    
    console.log(`Generated Success URL: ${successUrl}`);
    console.log(`Generated Cancel URL: ${cancelUrl}`);

    // 2. Create a Stripe Checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd', // Always use USD as the base currency for the product data
            product_data: {
              name: course.title,
            },
            unit_amount: Math.round(course.price * 100), // Price in cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        userId: userId,
        courseId: courseId,
      },
    });

    // Return the full session URL for client-side redirection
    return new Response(JSON.stringify({ sessionUrl: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Edge Function Error:", error);
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});