import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadImages, loadStables } from "@/lib/store";
import StableView from "../../stable-view";

type Props = { params: Promise<{ key: string }> };

export async function generateStaticParams() {
  return [];
}

async function find(params: Props["params"]) {
  const key = decodeURIComponent((await params).key);
  return (await loadStables()).find((s) => s.stable_key === key);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const stable = await find(params);
  return { title: stable?.stable.stable_name ?? "Stable" };
}

export default async function StablePage({ params }: Props) {
  const stable = await find(params);
  if (!stable) notFound();
  return <StableView stable={stable} images={await loadImages()} />;
}
