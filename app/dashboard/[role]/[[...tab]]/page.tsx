import Dashboard from "@/components/Dashboard";
import Payment from "@/components/Payment";
import { notFound } from "next/navigation";
export default async function Page({
  params,
}: {
  params: Promise<{ role: string; tab?: string[] }>;
}) {
  const { role, tab = [] } = await params;
  if (
    role === "customer" &&
    tab.length === 3 &&
    tab[0] === "bookings" &&
    tab[2] === "pay"
  )
    return <Payment booking={tab[1]} />;
  if (tab.length > 1) notFound();
  return <Dashboard role={role} tab={tab[0] || "overview"} />;
}
