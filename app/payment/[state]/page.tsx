import { Outcome } from "@/components/Payment";
import { notFound } from "next/navigation";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ state: string }>;
  searchParams: Promise<{ id?: string }>;
}) {
  const { state } = await params;
  if (!["success", "failure", "cancel"].includes(state)) notFound();
  return <Outcome state={state} id={(await searchParams).id || ""} />;
}
