"use client";
import { Booking, date, time, money, title } from "@/lib/types";
import { useAction } from "@/lib/api";
import { Empty, Status, Modal, fields } from "./ui";
import { useEffect, useState } from "react";
import Link from "next/link";
export function Stats({ items }: { items: Record<string, string | number> }) {
  return (
    <div className="grid3">
      {Object.entries(items).map(([name, value]) => (
        <div key={name} className="card">
          <p>{name}</p>
          <h2>{value}</h2>
        </div>
      ))}
    </div>
  );
}
const transitions: Record<string, string[]> = {
  REQUESTED: ["ACCEPTED", "DECLINED"],
  PAID: ["IN_PROGRESS"],
  IN_PROGRESS: ["COMPLETED"],
};
const labels: Record<string, string> = {
  ACCEPTED: "Accept",
  DECLINED: "Decline",
  IN_PROGRESS: "Start job",
  COMPLETED: "Complete job",
};
export default function Jobs({
  rows,
  mode,
}: {
  rows: Booking[];
  mode: "customer" | "technician" | "admin";
}) {
  const { run, busy } = useAction(),
    [detail, open] = useState<Booking>(),
    [review, rate] = useState<string>(),
    [sent, mark] = useState<string[]>([]);
  useEffect(() => {
    if (mode === "customer") {
      try {
        mark(
          rows
            .filter((b) => localStorage.getItem("reviewed:" + b.id) === "1")
            .map((b) => b.id),
        );
      } catch {
        /* Storage is optional. */
      }
    }
  }, [mode, rows]);
  if (!rows.length) return <Empty>No bookings to display.</Empty>;
  return (
    <>
      <div className="table">
        <table>
          <thead>
            <tr>
              <th>Booking</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b.id}>
                <td>
                  <strong>{b.service?.title || "#" + b.id.slice(0, 8)}</strong>
                  <small>
                    {b.availabilitySlot
                      ? date(b.availabilitySlot.startTime) +
                        " · " +
                        time(b.availabilitySlot.startTime)
                      : date(b.createdAt)}
                  </small>
                </td>
                <td>{money(b.totalAmount)}</td>
                <td>
                  <Status value={b.status} />
                </td>
                <td>
                  <div className="line wrapline">
                    <button className="bare" onClick={() => open(b)}>
                      Details
                    </button>
                    {mode === "customer" && (
                      <>
                        {b.status === "ACCEPTED" && (
                          <Link
                            className="btn"
                            href={
                              "/dashboard/customer/bookings/" + b.id + "/pay"
                            }
                          >
                            Pay now
                          </Link>
                        )}
                        {["ACCEPTED", "REQUESTED", "PAID"].includes(
                          b.status,
                        ) && (
                          <button
                            disabled={busy}
                            className="danger"
                            onClick={() => {
                              if (
                                confirm(
                                  "Cancel this visit? Paid bookings are not automatically refunded.",
                                )
                              )
                                run(
                                  "bookings/" + b.id + "/cancel",
                                  "PATCH",
                                  {},
                                  "Booking cancelled",
                                );
                            }}
                          >
                            Cancel
                          </button>
                        )}
                        {b.status === "COMPLETED" &&
                          (sent.includes(b.id) || b.review ? (
                            <span>Reviewed</span>
                          ) : (
                            <button onClick={() => rate(b.id)}>
                              Leave review
                            </button>
                          ))}
                      </>
                    )}
                    {mode === "technician" &&
                      transitions[b.status]?.map((status) => (
                        <button
                          key={status}
                          disabled={busy}
                          className={status === "DECLINED" ? "danger" : ""}
                          onClick={() =>
                            run(
                              "technician/bookings/" + b.id,
                              "PATCH",
                              { status },
                              "Job " + title(status),
                            )
                          }
                        >
                          {labels[status]}
                        </button>
                      ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {detail && (
        <Modal heading="Booking details" close={() => open(undefined)}>
          <div className="stack">
            <small>{detail.id}</small>
            <Status value={detail.status} />
            <strong>
              {detail.service?.title} · {money(detail.totalAmount)}
            </strong>
            <p>{detail.address}</p>
            <p>{detail.notes}</p>
            {detail.availabilitySlot && (
              <p>
                {date(detail.availabilitySlot.startTime)} ·{" "}
                {time(detail.availabilitySlot.startTime)} –{" "}
                {time(detail.availabilitySlot.endTime)}
              </p>
            )}
          </div>
        </Modal>
      )}
      {review && (
        <Modal heading="Review your visit" close={() => rate(undefined)}>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              const f = fields(e.currentTarget);
              run(
                "reviews",
                "POST",
                {
                  bookingId: review,
                  rating: Number(f.rating),
                  ...(f.comment.trim() ? { comment: f.comment } : {}),
                },
                "Review submitted",
                () => {
                  mark([...sent, review]);
                  try {
                    localStorage.setItem("reviewed:" + review, "1");
                  } catch {
                    /* Server enforces uniqueness. */
                  }
                  rate(undefined);
                },
              );
            }}
          >
            <label>
              Rating
              <select name="rating">
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} stars
                  </option>
                ))}
              </select>
            </label>
            <label>
              Comment
              <textarea name="comment" maxLength={2000} />
            </label>
            <button disabled={busy}>Submit review</button>
          </form>
        </Modal>
      )}
    </>
  );
}
