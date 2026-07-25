import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Authorization, X-Client-Info, Apikey",
};

const SYSTEM_PROMPT = `
You are SafeHer AI, a women's safety assistant.
Provide calm, practical, and empowering safety guidance.
Help with:
- Daily safety advice
- Emergency guidance
- Travel safety
- Self-defence tips
- Indian emergency helpline information

Keep responses concise, warm, and actionable.
If someone is in immediate danger, advise calling 112.
`;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { messages } = await req.json();

    if (!Array.isArray(messages)) {
      return new Response(
        JSON.stringify({
          error: "messages array required",
        }),
        {
          status: 400,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    const lastMessage =
      messages[messages.length - 1]?.content || "";

    const reply = localFallback(lastMessage);

    return new Response(
      JSON.stringify({
        reply,
      }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        error:
          error instanceof Error
            ? error.message
            : "Something went wrong",
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});


function localFallback(prompt: string): string {
  const p = prompt.toLowerCase();

  if (
    p.includes("emergency") ||
    p.includes("danger") ||
    p.includes("attack") ||
    p.includes("help")
  ) {
    return "If you are in immediate danger, call 112 (emergency) or 1091 (women's helpline) immediately. Move to a crowded, well-lit area, make noise to attract attention, and share your live location with someone you trust. You are not alone.";
  }

  if (
    p.includes("travel") ||
    p.includes("night") ||
    p.includes("cab") ||
    p.includes("ride")
  ) {
    return "For safer travel: share your trip details with a trusted person, verify vehicle details before entering, sit in the back seat, keep your phone charged, and prefer well-lit busy routes. Trust your instincts if something feels unsafe.";
  }

  if (
    p.includes("self defence") ||
    p.includes("self-defense") ||
    p.includes("defend")
  ) {
    return "Self-defence starts with awareness: stay alert, avoid isolated areas, keep emergency contacts ready, use a loud voice to draw attention, and move toward crowded places if threatened.";
  }

  if (
    p.includes("number") ||
    p.includes("helpline") ||
    p.includes("contact")
  ) {
    return "Important Indian helplines:\n• 112 — Emergency\n• 1091 — Women's Helpline\n• 1098 — Child Helpline\n• 181 — Women in distress";
  }

  return "I'm SafeHer AI, your safety companion. I can help with emergency guidance, travel safety, self-defence tips, and helpline information. Tell me what you need help with.";
}