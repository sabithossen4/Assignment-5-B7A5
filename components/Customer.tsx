"use client";
import { Booking, User, Payment, date, money } from "@/lib/types";
import { useAction, useData } from "@/lib/api";
import { ErrorBox, Loading, Empty, Status, fields } from "./ui";
import Jobs, { Stats } from "./Jobs";
import Link from "next/link";
export default function Customer({ tab, user }: { tab: string; user: User }) {
  const jobs = useData<Booking[]>("bookings", true, true),
    payments = useData<Payment[]>("payments"),
    { run, busy } = useAction();
  if (tab === "profile")
    return (
      <form
        className="card stack"
        onSubmit={(e) => {
          e.preventDefault();
          run(
            "users/me",
            "PATCH",
            Object.fromEntries(
              Object.entries(fields(e.currentTarget)).filter(([, v]) =>
                v.trim(),
              ),
            ),
            "Profile updated",
          );
        }}
      >
        <label>
          Name
          <input name="name" required defaultValue={user.name} />
        </label>
        <p>{user.email}</p>
        <label>
          Phone
          <input
            name="phone"
            pattern="[+]?[0-9]{7,15}"
            defaultValue={user.phone || ""}
          />
        </label>
        <label>
          Address
          <input name="address" defaultValue={user.address || ""} />
        </label>
        <label>
          Image URL
          <input type="url" name="image" defaultValue={user.image || ""} />
        </label>
        <button disabled={busy}>Save profile</button>
      </form>
    );
  if (tab === "payments")
    return payments.error ? (
      <ErrorBox error={payments.error} retry={payments.refetch} />
    ) : !payments.data ? (
      <Loading />
    ) : !payments.data.length ? (
      <Empty>No payments yet.</Empty>
    ) : (
      <div className="table">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Booking</th>
              <th>Amount</th>
              <th>Payment</th>
            </tr>
          </thead>
          <tbody>
            {payments.data.map((p) => (
              <tr key={p.id}>
                <td>{date(p.createdAt)}</td>
                <td>{p.bookingId.slice(0, 8)}</td>
                <td>{money(p.amount)}</td>
                <td>
                  <Status value={p.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  if (jobs.error) return <ErrorBox error={jobs.error} retry={jobs.refetch} />;
  if (!jobs.data) return <Loading />;
  return (
    <>
      {tab === "overview" && (
        <Stats
          items={{
            Bookings: jobs.data.length,
            "Awaiting payment": jobs.data.filter((b) => b.status === "ACCEPTED")
              .length,
            Completed: jobs.data.filter((b) => b.status === "COMPLETED").length,
          }}
        />
      )}
      <div className="line between">
        <h3>My visits</h3>
        <Link href="/services" className="btn">
          Book a service
        </Link>
      </div>
      <Jobs mode="customer" rows={jobs.data} />
    </>
  );
}
