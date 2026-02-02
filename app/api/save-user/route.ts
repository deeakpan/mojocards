import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

const supabase = createClient(supabaseUrl, supabaseKey);

export async function POST(req: NextRequest) {
  try {
    const { email, firstName, lastName, walletAddress } = await req.json();

    if (!email || !firstName || !lastName || !walletAddress) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Generate a card ID (simple UUID-like string)
    const cardId = `CARD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    // Save to Supabase
    const { data, error } = await supabase.from("users").insert({
      email,
      first_name: firstName,
      last_name: lastName,
      card_wallet_address: walletAddress,
      card_id: cardId,
      created_at: new Date().toISOString(),
    });

    if (error) {
      console.error("Supabase error:", error);
      return NextResponse.json(
        { error: "Failed to save user" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, cardId });
  } catch (error) {
    console.error("Error saving user:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
