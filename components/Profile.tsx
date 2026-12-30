"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAction, useData, useUser } from "@/lib/api";
import { Tech, date, time, day, money } from "@/lib/types";
import { Loading, Empty, Rating, fields, ErrorBox } from "./ui";
import { Avatar } from "./Discovery";
export default function Profile({
  id,
  selected,
}: {
  id: string;
  selected?: string;
}) {
  const q = useData<Tech>("technicians/" + encodeURIComponent(id), true, true),
    t = q.data,
    user = useUser(),
    { run, busy } = useAction(),
    router = useRouter();
  const [service, set] = useState(selected),
    [when, pick] = useState(""),
    [slot, choose] = useState("");
  if (q.error) return <ErrorBox error={q.error} retry={q.refetch} />;
  if (!t) return <Loading />;
  const chosen = t.services.find((s) => s.id === service) || t.services[0],
    slots = [...t.availabilitySlots].sort((a, b) =>
      a.startTime.localeCompare(b.startTime),
    );
  const days = Array.from(new Set(slots.map((s) => day(s.startTime)))),
    active = when || days[0],
    valid = slots.some(
      (s) => s.id === slot && s.isAvailable && day(s.startTime) === active,
    );
  return (
    <section className="split">
      <div className="stack">
        <article className="card stack">
          <div className="line">
            <Avatar tech={t} />
            <h2>{t.user.name}</h2>
            <Rating value={t.rating} />
          </div>
          <p>
            {t.location} · {t.experience} years of experience
          </p>
          <p>{t.bio}</p>
          <div className="line wrapline">
            {t.skills.map((s, i) => (
              <span key={i} className="tag">
                {s}
              </span>
            ))}
          </div>
        </article>
        <article className="card stack">
          <h2>Customer reviews</h2>
          {!t.reviews.length && <p>No reviews yet.</p>}
          {t.reviews.map((r, i) => (
            <div className="rule" key={i}>
              <Rating value={r.rating} /> <small>{date(r.createdAt)}</small>
              <p>{r.comment}</p>
            </div>
          ))}
        </article>
      </div>
      <form
        className="card stack"
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid || !chosen) return;
          run(
            "bookings",
            "POST",
            {
              ...Object.fromEntries(
                Object.entries(fields(e.currentTarget)).filter(([, v]) =>
                  v.trim(),
                ),
              ),
              serviceId: chosen.id,
              availabilitySlotId: slot,
            },
            "Booking requested",
            () => router.push("/dashboard/customer/bookings"),
          );
        }}
      >
        <h2>Book a visit</h2>
        {chosen ? (
          <>
            <label>
              Service
              <select value={chosen.id} onChange={(e) => set(e.target.value)}>
                {t.services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title} · {money(s.price)}
                  </option>
                ))}
              </select>
            </label>
            <p>{chosen.description}</p>
            {slots.length ? (
              <>
                <label>
                  Date
                  <select
                    value={active}
                    onChange={(e) => {
                      pick(e.target.value);
                      choose("");
                    }}
                  >
                    {days.map((d) => (
                      <option key={d} value={d}>
                        {date(d)}
                      </option>
                    ))}
                  </select>
                </label>
                <strong>Time in Bangladesh</strong>
                <div className="line wrapline">
                  {slots
                    .filter((s) => day(s.startTime) === active)
                    .map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        className={slot === s.id ? "" : "outline"}
                        aria-pressed={slot === s.id}
                        disabled={!s.isAvailable}
                        onClick={() => choose(s.id)}
                      >
                        {time(s.startTime)} – {time(s.endTime)}
                        {!s.isAvailable && " · Unavailable"}
                      </button>
                    ))}
                </div>
                {!user.data ? (
                  <Link
                    className="btn"
                    href={
                      "/auth/login?next=" +
                      encodeURIComponent(
                        "/technicians/" + id + "?service=" + chosen.id,
                      )
                    }
                  >
                    Log in to book
                  </Link>
                ) : user.data.role !== "CUSTOMER" ? (
                  <p>Only customers can book visits.</p>
                ) : (
                  <>
                    <label>
                      Service address
                      <textarea name="address" required maxLength={2000} />
                    </label>
                    <label>
                      Notes (optional)
                      <input name="notes" maxLength={2000} />
                    </label>
                    <button disabled={!valid || busy}>
                      Request booking · {money(chosen.price)}
                    </button>
                  </>
                )}
              </>
            ) : (
              <Empty>No upcoming slots. Check another technician.</Empty>
            )}
          </>
        ) : (
          <Empty>No services available.</Empty>
        )}
      </form>
    </section>
  );
}
