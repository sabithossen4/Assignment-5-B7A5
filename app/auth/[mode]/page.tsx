import Auth from "@/components/Auth";
import { notFound } from "next/navigation";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ mode: string }>;
  searchParams: Promise<{ next?: string }>;
}) {
  const { mode } = await params;
  if (!["login", "register"].includes(mode)) notFound();
  return (
    <Auth register={mode === "register"} next={(await searchParams).next} />
  );
}
