import { notFound } from "next/navigation";
import { createServerSupabase } from "@/lib/supabase-server";
import type { Metadata } from "next";
import GardenClient from "./GardenClient";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createServerSupabase();
  const { data: garden } = await supabase
    .from("gardens")
    .select("mom_name, your_name")
    .eq("slug", slug)
    .single();

  if (!garden) return { title: "Garden not found" };

  return {
    title: `${garden.mom_name}'s Living Garden`,
    description: `A garden of memories planted by ${garden.your_name}`,
    openGraph: {
      title: `${garden.mom_name}'s Living Garden`,
      description: `A garden of memories planted by ${garden.your_name}`,
      images: [`/api/og/${slug}`],
    },
  };
}

export default async function GardenPage({ params }: Props) {
  const { slug } = await params;
  const supabase = await createServerSupabase();

  const { data: garden } = await supabase
    .from("gardens")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!garden) notFound();

  const { data: memories } = await supabase
    .from("memories")
    .select("*")
    .eq("garden_id", garden.id)
    .order("slot_index", { ascending: true });

  // Log view
  await supabase.from("garden_views").insert({ garden_id: garden.id });

  return (
    <GardenClient
      garden={garden}
      initialMemories={memories ?? []}
      isEdit={false}
    />
  );
}
