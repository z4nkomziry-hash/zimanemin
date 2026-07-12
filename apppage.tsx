import { createServerSupabase } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import DashboardClient from "./DashboardClient";

export default async function Home() {
  const supabase = await createServerSupabase();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect("/auth");
  }

  // ئەگەر پرۆفایل نەبوو دروستی دکەین، ئەگەر هەبوو د خوینین
  let { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", session.user.id)
    .single();

  if (!profile) {
    const { data: newProfile } = await supabase
      .from("profiles")
      .insert([{ id: session.user.id, xp: 0, level: 1 }])
      .select()
      .single();
    profile = newProfile;
  }

  return <DashboardClient user={session.user} initialProfile={profile} />;
}