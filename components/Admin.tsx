"use client";
import { Booking, User, Category, money, title } from "@/lib/types";
import { useAction, useData } from "@/lib/api";
import { ErrorBox, Loading, Empty, Status, fields, Modal, Pager } from "./ui";
import Jobs, { Stats } from "./Jobs";
import { useState } from "react";
export default function Admin({ tab }: { tab: string }) {
  const users = useData<User[]>(
      "admin/users",
      tab === "users" || tab === "overview",
    ),
    jobs = useData<Booking[]>(
      "admin/bookings",
      tab === "overview" || tab === "bookings",
      true,
    ),
    cats = useData<Category[]>("admin/categories", tab === "categories");
  const { run, busy } = useAction(),
    [edit, set] = useState<Category | null>(),
    [page, go] = useState(0),
    [search, find] = useState(""),
    [role, pick] = useState("");
  const error = [users, jobs, cats].find((q) => q.isError && q.isEnabled);
  if (error) return <ErrorBox error={error.error} retry={error.refetch} />;
  if (tab === "overview" && jobs.data && users.data)
    return (
      <>
        <Stats
          items={{
            "Customers & technicians": users.data.length,
            "Active bookings": jobs.data.filter((b) =>
              ["REQUESTED", "ACCEPTED", "PAID", "IN_PROGRESS"].includes(
                b.status,
              ),
            ).length,
            "Paid jobs (BDT)": money(
              jobs.data
                .filter((b) =>
                  ["PAID", "IN_PROGRESS", "COMPLETED"].includes(b.status),
                )
                .reduce((n, b) => n + Number(b.totalAmount), 0),
            ),
          }}
        />
        <p>Paid volume excludes cancelled bookings.</p>
        <h3>Latest bookings</h3>
        <Jobs rows={jobs.data.slice(0, 5)} mode="admin" />
      </>
    );
  if (tab === "categories" && cats.data)
    return (
      <>
        <button className="self-start" onClick={() => set(null)}>
          Add category
        </button>
        {!cats.data.length && <Empty>No categories yet.</Empty>}
        {cats.data.map((c) => (
          <div key={c.id} className="card line between wrapline">
            <span>
              {c.name} · {c.isActive ? "Active" : "Hidden"}
            </span>
            <button className="outline" onClick={() => set(c)}>
              Edit
            </button>
          </div>
        ))}
        {edit !== undefined && (
          <Modal
            heading={edit ? "Edit category" : "New category"}
            close={() => set(undefined)}
          >
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault();
                const f = fields(e.currentTarget);
                run(
                  "admin/categories" + (edit ? "/" + edit.id : ""),
                  edit ? "PATCH" : "POST",
                  {
                    name: f.name,
                    ...(f.description ? { description: f.description } : {}),
                    isActive: !!f.active,
                  },
                  "Category saved",
                  () => set(undefined),
                );
              }}
            >
              <label>
                Name
                <input
                  name="name"
                  defaultValue={edit?.name}
                  required
                  maxLength={120}
                />
              </label>
              <label>
                Description
                <textarea
                  name="description"
                  defaultValue={edit?.description || ""}
                />
              </label>
              <label className="line">
                <input
                  type="checkbox"
                  defaultChecked={edit?.isActive ?? true}
                  name="active"
                />{" "}
                Listed publicly
              </label>
              <button disabled={busy}>Save category</button>
            </form>
          </Modal>
        )}
      </>
    );
  const people = tab === "users";
  if (people ? !users.data : !jobs.data) return <Loading />;
  const matches = (s: string) => s.toLowerCase().includes(search.toLowerCase());
  const accounts = (users.data || []).filter(
    (u) => matches(u.name + " " + u.email) && (!role || u.role === role),
  );
  const bookings = (jobs.data || []).filter(
    (b) => matches(b.id + " " + b.address) && (!role || role === b.status),
  );
  const count = people ? accounts.length : bookings.length;
  return (
    <>
      <div className="line">
        <input
          aria-label="Search records"
          placeholder={people ? "Name or email" : "Booking ID or address"}
          value={search}
          onChange={(e) => {
            find(e.target.value);
            go(0);
          }}
        />
        <select
          className="compact"
          aria-label="Filter"
          value={role}
          onChange={(e) => {
            pick(e.target.value);
            go(0);
          }}
        >
          <option value="">All {people ? "roles" : "statuses"}</option>
          {(people
            ? ["CUSTOMER", "TECHNICIAN"]
            : Array.from(new Set(jobs.data?.map((b) => b.status)))
          ).map((v) => (
            <option value={v} key={v}>
              {title(v)}
            </option>
          ))}
        </select>
      </div>
      {!count ? (
        <Empty>No results.</Empty>
      ) : people ? (
        <div className="table">
          <table>
            <thead>
              <tr>
                <th>Account</th>
                <th>Role</th>
                <th>Status</th>
                <th>Access</th>
              </tr>
            </thead>
            <tbody>
              {accounts.slice(page * 8, page * 8 + 8).map((u) => (
                <tr key={u.id}>
                  <td>
                    {u.name}
                    <small>{u.email}</small>
                  </td>
                  <td>{title(u.role)}</td>
                  <td>
                    <Status value={u.status} />
                  </td>
                  <td>
                    <button
                      disabled={busy}
                      className="outline"
                      onClick={() => {
                        if (confirm("Change access for " + u.name + "?"))
                          run(
                            "admin/users/" + u.id,
                            "PATCH",
                            {
                              status:
                                u.status === "ACTIVE" ? "BANNED" : "ACTIVE",
                            },
                            "Access updated",
                          );
                      }}
                    >
                      {u.status === "ACTIVE" ? "Ban" : "Unban"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Jobs mode="admin" rows={bookings.slice(page * 8, page * 8 + 8)} />
      )}
      <Pager page={page} set={go} count={count} />
    </>
  );
}
