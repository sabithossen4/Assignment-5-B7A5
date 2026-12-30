"use client";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api";
import { fields, ErrorBox } from "./ui";
import type { Role } from "@/lib/types";
export default function Auth({
  register,
  next,
}: {
  register: boolean;
  next?: string;
}) {
  const [busy, set] = useState(false),
    [error, fail] = useState<Error>();
  const redirect =
    typeof next === "string" &&
    /^\/(dashboard\/customer|technicians\/|payment\/)/.test(next) &&
    !next.includes("\\")
      ? next
      : "";
  return (
    <section className="narrow">
      <form
        className="card stack"
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy) return;
          const { email, password, ...extra } = fields(e.currentTarget);
          set(true);
          fail(undefined);
          try {
            if (register)
              await api("auth/register", "POST", { email, password, ...extra });
            const { role } = await api<{ role: Role }>("auth/login", "POST", {
              email,
              password,
            });
            location.assign(
              redirect && role === "CUSTOMER"
                ? redirect
                : "/dashboard/" + role.toLowerCase(),
            );
          } catch (e) {
            fail(e as Error);
            set(false);
          }
        }}
      >
        <h1>{register ? "Create account" : "Welcome back"}</h1>
        {register && (
          <>
            <label>
              Full name
              <input name="name" required maxLength={120} autoComplete="name" />
            </label>
            <label>
              Join as
              <select name="role">
                <option value="CUSTOMER">Customer</option>
                <option value="TECHNICIAN">Technician</option>
              </select>
            </label>
          </>
        )}
        <label>
          Email address
          <input name="email" autoComplete="email" type="email" required />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            required
            minLength={8}
            maxLength={72}
            autoComplete={register ? "new-password" : "current-password"}
            placeholder="At least 8 characters"
          />
        </label>
        <ErrorBox error={error} />
        <button disabled={busy}>
          {busy ? "Please wait…" : register ? "Create account" : "Log in"}
        </button>
        <Link
          className="more"
          href={
            "/auth/" +
            (register ? "login" : "register") +
            (redirect ? "?next=" + encodeURIComponent(redirect) : "")
          }
        >
          {register
            ? "Already registered? Log in"
            : "New here? Create an account"}
        </Link>
      </form>
    </section>
  );
}
