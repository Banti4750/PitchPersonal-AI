import { NextResponse } from "next/server";
import { PACKS, stripe, type Pack } from "@/lib/stripe";
import { supabaseServer } from "@/lib/supabase-server";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const supabase = supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: { pack?: Pack };
  try {
    body = (await req.json()) as { pack?: Pack };
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const pack = body.pack && PACKS[body.pack];
  if (!pack) {
    return NextResponse.json({ error: "invalid_pack" }, { status: 400 });
  }

  const priceId = process.env[pack.priceEnv];
  if (!priceId) {
    return NextResponse.json(
      { error: `missing_price_env_${pack.priceEnv}` },
      { status: 500 },
    );
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  const session = await stripe.checkout.sessions.create({
    mode: pack.mode,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${appUrl}/dashboard?success=true`,
    cancel_url: `${appUrl}/pricing?canceled=true`,
    client_reference_id: user.id,
    customer_email: user.email ?? undefined,
    metadata: {
      user_id: user.id,
      pack: body.pack as string,
      credits: String(pack.credits),
    },
  });

  return NextResponse.json({ url: session.url });
}
