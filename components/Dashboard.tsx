"use client";
import Link from "next/link";
import { useUser } from "@/lib/api";
import { title } from "@/lib/types";
import { ErrorBox, Loading } from "./ui";
import Customer from "./Customer";
import Technician from "./Technician";
import Admin from "./Admin";
import { notFound } from "next/navigation";
const tabs: Record<string, string[]> = {
  customer: ["overview", "bookings", "payments", "profile"],
  technician: [
    "overview",
    "bookings",
    "services",
    "availability",
    "profile",
    "reviews",
  ],
  admin: ["overview", "users", "categories", "bookings"],
};
export default function Dashboard({
  role,
  tab,
}: {
  role: string;
  tab: string;
}) {
  const me = useUser();
  if (!tabs[role]?.includes(tab)) return notFound();
  if (me.error) return <ErrorBox error={me.error} retry={me.refetch} />;
  if (!me.data || me.data.role.toLowerCase() !== role) return <Loading />;
  return (
    <section className="desk">
      <aside>
        <span className="eyebrow">{title(role)} workspace</span>
        <h3>{me.data.name}</h3>
        <div>
          {tabs[role].map((item) => (
            <Link
              key={item}
              aria-current={tab === item ? "page" : undefined}
              href={
                "/dashboard/" + role + (item === "overview" ? "" : "/" + item)
              }
            >
              {title(item)}
            </Link>
          ))}
        </div>
      </aside>
      <div className="stack">
        <h1>{title(tab)}</h1>
        {role === "admin" ? (
          <Admin tab={tab} />
        ) : role === "customer" ? (
          <Customer tab={tab} user={me.data} />
        ) : (
          <Technician tab={tab} />
        )}
      </div>
    </section>
  );
}
