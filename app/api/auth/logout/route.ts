import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const { createClient } = await import("@/utils/supabase/server");
    const supabase = await createClient();
    await supabase.auth.signOut();
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }
}
