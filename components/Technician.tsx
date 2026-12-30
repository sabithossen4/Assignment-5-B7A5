"use client";
import {
  Booking,
  Tech,
  Service,
  Category,
  Slot,
  date,
  time,
  day,
  money,
} from "@/lib/types";
import { ApiError, useAction, useData, useUser } from "@/lib/api";
import { ErrorBox, Loading, Empty, fields, Modal, Rating } from "./ui";
import Jobs, { Stats } from "./Jobs";
import { useState } from "react";
import Link from "next/link";
export default function Technician({ tab }: { tab: string }) {
  const profile = useData<Tech>("technician/profile"),
    p = profile.data,
    me = useUser().data,
    { run, busy } = useAction();
  const jobs = useData<Booking[]>(
      "technician/bookings",
      !!p && ["overview", "bookings", "availability"].includes(tab),
      true,
    ),
    services = useData<Service[]>(
      "technician/services",
      !!p && tab === "services",
    ),
    cats = useData<Category[]>("categories", tab === "services"),
    slots = useData<Slot[]>(
      "technician/availability",
      !!p && tab === "availability",
      true,
    ),
    reviews = useData<Tech>("technicians/" + p?.id, !!p && tab === "reviews");
  const [edit, set] = useState<Service | null>(),
    [when, pick] = useState(() => day(Date.now()));
  if (profile.isPending) return <Loading />;
  if (
    profile.error &&
    (!(profile.error instanceof ApiError) || profile.error.status !== 409)
  )
    return <ErrorBox error={profile.error} retry={profile.refetch} />;
  if (!p || tab === "profile")
    return (
      <form
        className="card stack"
        onSubmit={(e) => {
          e.preventDefault();
          const f = fields(e.currentTarget);
          run(
            "technician/profile",
            "PUT",
            {
              location: f.location,
              experience: Number(f.experience),
              skills: f.skills
                .split(",")
                .map((v) => v.trim())
                .filter(Boolean),
              ...(f.bio ? { bio: f.bio } : {}),
              ...(f.image ? { image: f.image } : {}),
            },
            "Profile saved",
          );
        }}
      >
        <h3>
          {p ? "Professional profile" : "Create your professional profile"}
        </h3>
        <label>
          Location
          <input required name="location" defaultValue={p?.location} />
        </label>
        <label>
          Years of experience
          <input
            required
            type="number"
            min={0}
            max={100}
            name="experience"
            defaultValue={p?.experience}
          />
        </label>
        <label>
          Skills, separated by commas
          <input name="skills" required defaultValue={p?.skills.join(", ")} />
        </label>
        <label>
          About you
          <textarea name="bio" defaultValue={p?.bio || ""} />
        </label>
        <label>
          Profile photo URL
          <input
            type="url"
            pattern="https://.+"
            placeholder="https://"
            name="image"
            defaultValue={me?.image || ""}
          />
        </label>
        <button disabled={busy}>Save profile</button>
      </form>
    );
  const failed = [jobs, services, cats, slots, reviews].find(
    (q) => q.isEnabled && q.error,
  );
  if (failed) return <ErrorBox error={failed.error} retry={failed.refetch} />;
  if (tab === "reviews" && reviews.data)
    return reviews.data.reviews.length ? (
      reviews.data.reviews.map((r, i) => (
        <div className="card" key={i}>
          <Rating value={r.rating} /> {date(r.createdAt)}
          <p>{r.comment}</p>
        </div>
      ))
    ) : (
      <Empty>No reviews yet.</Empty>
    );
  if (tab === "services" && services.data && cats.data)
    return (
      <>
        <button className="self-start" onClick={() => set(null)}>
          Add service
        </button>
        {!services.data.length && <Empty>Publish your first service.</Empty>}
        {services.data.map((s) => (
          <div key={s.id} className="card line between wrapline">
            <strong>
              {s.title} · {money(s.price)}
            </strong>
            {s.isActive ? "Listed" : "Hidden"}
            <button className="outline" onClick={() => set(s)}>
              Edit
            </button>
          </div>
        ))}
        {edit !== undefined && (
          <Modal
            heading={edit ? "Edit service" : "Add service"}
            close={() => set(undefined)}
          >
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault();
                const { active, price, ...f } = fields(e.currentTarget);
                run(
                  "technician/services" + (edit ? "/" + edit.id : ""),
                  edit ? "PATCH" : "POST",
                  { ...f, price: Number(price), isActive: !!active },
                  "Service saved",
                  () => set(undefined),
                );
              }}
            >
              <label>
                Title
                <input name="title" required defaultValue={edit?.title} />
              </label>
              <label>
                Category
                <select
                  required
                  name="categoryId"
                  defaultValue={edit?.categoryId}
                >
                  {cats.data.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Price in BDT
                <input
                  type="number"
                  name="price"
                  min={0.01}
                  step={0.01}
                  required
                  defaultValue={edit?.price}
                />
              </label>
              <label>
                Description
                <textarea
                  required
                  name="description"
                  defaultValue={edit?.description}
                />
              </label>
              <label className="line">
                <input
                  name="active"
                  type="checkbox"
                  defaultChecked={edit?.isActive ?? true}
                />
                Listed publicly
              </label>
              <button disabled={busy}>Save service</button>
            </form>
          </Modal>
        )}
      </>
    );
  if (tab === "availability" && slots.data)
    return (
      <>
        <form
          className="card stack"
          onSubmit={(e) => {
            e.preventDefault();
            const f = fields(e.currentTarget);
            run(
              "technician/availability",
              "PUT",
              {
                startTime: when + "T" + f.start + ":00+06:00",
                endTime: when + "T" + f.end + ":00+06:00",
              },
              "Slot added",
            );
          }}
        >
          <label>
            Working day · Bangladesh time
            <input
              type="date"
              required
              min={day(Date.now())}
              value={when}
              onChange={(e) => pick(e.target.value)}
            />
          </label>
          <div className="grid2">
            <label>
              Start
              <input name="start" type="time" required />
            </label>
            <label>
              End
              <input name="end" type="time" required />
            </label>
          </div>
          <button disabled={busy}>Add time slot</button>
        </form>
        {!slots.data.some((s) => day(s.startTime) === when) && (
          <Empty>No published slots on this date.</Empty>
        )}
        {slots.data
          .filter((s) => day(s.startTime) === when)
          .map((s) => (
            <div className="card line between" key={s.id}>
              {time(s.startTime)} – {time(s.endTime)}
              <button
                className="outline"
                disabled={
                  !jobs.data ||
                  jobs.data.some(
                    (j) =>
                      j.availabilitySlot?.id === s.id &&
                      !["DECLINED", "CANCELLED"].includes(j.status),
                  ) ||
                  busy ||
                  +new Date(s.startTime) < Date.now()
                }
                onClick={() =>
                  run(
                    "technician/availability/" + s.id,
                    "PATCH",
                    { isAvailable: !s.isAvailable },
                    "Availability updated",
                  )
                }
              >
                {s.isAvailable
                  ? "Block"
                  : jobs.data?.some(
                        (j) =>
                          j.availabilitySlot?.id === s.id &&
                          !["DECLINED", "CANCELLED"].includes(j.status),
                      )
                    ? "Booked"
                    : "Reopen"}
              </button>
            </div>
          ))}
      </>
    );
  if (!jobs.data) return <Loading />;
  const pending = jobs.data.filter((j) => j.status === "REQUESTED"),
    upcoming = jobs.data.filter((j) =>
      ["ACCEPTED", "PAID", "IN_PROGRESS"].includes(j.status),
    );
  return (
    <>
      {tab === "overview" && (
        <>
          <Stats
            items={{
              Pending: pending.length,
              Upcoming: upcoming.length,
              "Completed earnings": money(
                jobs.data
                  .filter((j) => j.status === "COMPLETED")
                  .reduce((n, b) => n + Number(b.totalAmount), 0),
              ),
            }}
          />
          <Link className="more" href={"/technicians/" + p.id}>
            View public profile →
          </Link>
        </>
      )}
      <Jobs
        rows={tab === "overview" ? [...pending, ...upcoming] : jobs.data}
        mode="technician"
      />
    </>
  );
}
