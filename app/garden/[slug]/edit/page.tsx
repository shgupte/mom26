import { notFound, redirect } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase-server";
import EditClient from "./EditClient";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ key?: string }>;
}

export default async function EditPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { key } = await searchParams;
  const supabase = await createServerSupabase();

  const { data: garden } = await supabase
    .from("gardens")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!garden) notFound();

  // Token must match — if missing or wrong, drop to read-only view
  if (!key || key !== garden.edit_token) {
    redirect(`/garden/${slug}`);
  }

  const { data: memories } = await supabase
    .from("memories")
    .select("*")
    .eq("garden_id", garden.id)
    .order("slot_index", { ascending: true });

  return <EditClient garden={garden} initialMemories={memories ?? []} editToken={key} />;
}
