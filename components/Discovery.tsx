"use client";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Zap,
  PaintRoller,
  BrushCleaning,
  Wrench,
  ArrowUpRight,
  MapPin,
  ArrowRight,
  Drill,
} from "lucide-react";
import { useData } from "@/lib/api";
import { Category, Tech, Service, money } from "@/lib/types";
import { Empty, ErrorBox, Loading, Rating } from "./ui";
const kinds = [
  ["plumb", Wrench],
  ["electr", Zap],
  ["clean", BrushCleaning],
  ["paint", PaintRoller],
] as const;
const short = (v: string) => v.replace(/ [\da-f]{8}-[\da-f-]{27}$/i, "");
export function Categories() {
  const q = useData<Category[]>("categories");
  if (q.error) return <ErrorBox error={q.error} retry={q.refetch} />;
  if (!q.data) return <Loading />;
  const names = Array.from(new Set(q.data.map((c) => short(c.name))));
  return names.length ? (
    <div className="categories">
      {names.map((n) => {
        const i = kinds.findIndex(([word]) => n.toLowerCase().includes(word)),
          Icon = kinds[i]?.[1] || Drill;
        return (
          <Link
            key={n}
            href={"/services?type=" + encodeURIComponent(n)}
            className={"tile tone" + i}
          >
            <span>
              <Icon size={28} />
            </span>
            {n}
            <ArrowUpRight size={18} />
          </Link>
        );
      })}
    </div>
  ) : (
    <Empty>No active categories yet.</Empty>
  );
}
export function Avatar({ tech }: { tech: Tech }) {
  const [failed, set] = useState(false);
  return (
    <span className="avatar">
      {!failed && tech.user.image && /^https:\/\//.test(tech.user.image) ? (
        <Image
          unoptimized
          onError={() => set(true)}
          src={tech.user.image}
          alt=""
          width={70}
          height={70}
        />
      ) : (
        tech.user.name
          .split(" ")
          .slice(0, 2)
          .map((v) => v[0])
          .join("")
      )}
    </span>
  );
}
function Card({ tech: t, service: s }: { tech: Tech; service?: Service }) {
  return (
    <Link
      href={"/technicians/" + t.id + (s ? "?service=" + s.id : "")}
      className="card stack clickable"
    >
      <div className="line">
        <Avatar tech={t} />
        <div>
          <h3>{s?.title || t.user.name}</h3>
          <p>{s ? t.user.name : t.skills.join(" · ")}</p>
        </div>
        <Rating value={t.rating} />
      </div>
      <div className="muted line">
        <MapPin size={17} />
        {t.location} · {t.experience} yrs experience
      </div>
      {s && <p>{s.description}</p>}
      <div className="line between rule">
        <span>
          {s ? "" : "From "}
          <strong>
            {money(
              s?.price ?? Math.min(...t.services.map((v) => Number(v.price))),
            )}
          </strong>
        </span>
        <span className="more">
          {s ? "Book now" : "View profile"} <ArrowRight size={17} />
        </span>
      </div>
    </Link>
  );
}
export function FeaturedServices() {
  const q = useData<Service[]>("services");
  if (q.error) return <ErrorBox error={q.error} retry={q.refetch} />;
  if (!q.data) return <Loading />;
  const offers = [...q.data].sort(
    (a, b) => b.technician!.rating - a.technician!.rating,
  );
  const unique = offers
    .filter((item, i) => offers.findIndex((s) => s.title === item.title) === i)
    .slice(0, 3);
  return unique.length ? (
    <div className="grid3">
      {unique.map((s) => (
        <Card key={s.id} tech={s.technician!} service={s} />
      ))}
    </div>
  ) : (
    <Empty>No services listed yet.</Empty>
  );
}
export function Featured() {
  const q = useData<Tech[]>("technicians");
  if (q.error) return <ErrorBox error={q.error} retry={q.refetch} />;
  if (!q.data) return <Loading />;
  return q.data.length ? (
    <div className="grid3">
      {[...q.data]
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 3)
        .map((t) => (
          <Card key={t.id} tech={t} />
        ))}
    </div>
  ) : (
    <Empty>No technicians yet.</Empty>
  );
}
export default function Discovery({ people = false }: { people?: boolean }) {
  const params = useSearchParams(),
    cats = useData<Category[]>("categories");
  const [filter, set] = useState<Record<string, string>>({
      q: params.get("q") || "",
      type: params.get("type") || "",
    }),
    [sort, sortBy] = useState("rating"),
    [query, update] = useState("");
  useEffect(() => {
    const id = setTimeout(
      () =>
        update(
          new URLSearchParams(
            Object.entries(filter).filter(([, v]) => v.trim()),
          ).toString(),
        ),
      280,
    );
    return () => clearTimeout(id);
  }, [filter]);
  const q = useData<(Tech | Service)[]>(
    (people ? "technicians" : "services") + "?" + query,
  );
  const input = (k: string) => ({
    value: filter[k] || "",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      set({ ...filter, [k]: e.target.value }),
  });
  const results = (q.data || [])
    .map((v) =>
      "user" in v
        ? {
            t: v,
            s: undefined,
            p: Math.min(...v.services.map((s) => Number(s.price))),
          }
        : { t: v.technician!, s: v, p: Number(v.price) },
    )
    .sort((a, b) =>
      sort === "rating"
        ? b.t.rating - a.t.rating
        : sort === "low"
          ? a.p - b.p
          : b.p - a.p,
    );
  return (
    <section>
      <h1>{people ? "Find a technician" : "Explore services"}</h1>
      <div className="filters card">
        <label>
          Search
          <input placeholder="Service or name" {...input("q")} />
        </label>
        <label>
          Category
          <select {...input("type")}>
            <option value="">All categories</option>
            {Array.from(new Set(cats.data?.map((c) => short(c.name)))).map(
              (c) => (
                <option key={c}>{c}</option>
              ),
            )}
          </select>
        </label>
        <label>
          Location
          <input placeholder="City" {...input("location")} />
        </label>
        <label>
          Min price
          <input type="number" min={0} {...input("minPrice")} />
        </label>
        <label>
          Max price
          <input type="number" min={0} {...input("maxPrice")} />
        </label>
        <label>
          Rating
          <select {...input("rating")}>
            <option value="">Any</option>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {n} ★ & up
              </option>
            ))}
          </select>
        </label>
      </div>
      <ErrorBox error={cats.error} />
      <div className="line between">
        <button
          className="bare"
          onClick={() => {
            set({});
            sortBy("rating");
          }}
        >
          Clear filters
        </button>
        <select
          aria-label="Sort results"
          className="compact"
          value={sort}
          onChange={(e) => sortBy(e.target.value)}
        >
          <option value="rating">Highest rating</option>
          <option value="low">Lowest price</option>
          <option value="high">Highest price</option>
        </select>
      </div>
      {q.isFetching ? (
        <Loading />
      ) : q.error ? (
        <ErrorBox error={q.error} retry={q.refetch} />
      ) : results.length ? (
        <div className="grid3">
          {results.map(({ t, s }) => (
            <Card key={s?.id || t.id} tech={t} service={s} />
          ))}
        </div>
      ) : (
        <Empty>No matches. Try another location or price range.</Empty>
      )}
    </section>
  );
}
