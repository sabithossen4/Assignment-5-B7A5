"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { House, Menu, X, ArrowUpRight, LogOut } from "lucide-react";
import { api, useUser, Notice } from "@/lib/api";
function Brand() {
  return (
    <Link className="brand" href="/">
      <span>
        <House size={23} strokeWidth={2.6} />
      </span>
      FixIt<b>Now</b>
    </Link>
  );
}
function Header() {
  const path = usePathname(),
    [open, set] = useState(false),
    { data: user, isFetched, error } = useUser();
  useEffect(() => {
    set(false);
  }, [path]);
  useEffect(() => {
    if (isFetched && (!user || error) && /^\/(dashboard|payment)/.test(path))
      location.replace("/auth/login");
  }, [path, user, error, isFetched]);
  return (
    <header>
      <div className="wrap line">
        <Brand />
        <button
          className="mobile"
          aria-label="Navigation menu"
          aria-expanded={open}
          onClick={() => set(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav className={open ? "open" : ""} onClick={() => set(false)}>
          {["Home", "Services", "Technicians"].map((s, i) => {
            const href = i ? "/" + s.toLowerCase() : "/";
            return (
              <Link
                key={s}
                href={href}
                aria-current={path === href ? "page" : undefined}
              >
                {s}
              </Link>
            );
          })}
          <div className="line">
            {user ? (
              <>
                <Link
                  className="btn"
                  href={"/dashboard/" + user.role.toLowerCase()}
                >
                  Dashboard
                </Link>
                <button
                  className="bare"
                  onClick={async () => {
                    try {
                      await api("logout", "POST");
                      location.assign("/");
                    } catch {
                      alert("Could not log out. Please retry.");
                    }
                  }}
                >
                  <LogOut size={18} /> Log out
                </button>
              </>
            ) : (
              <>
                <Link href="/auth/login">Log in</Link>
                <Link className="btn" href="/auth/register">
                  Get started <ArrowUpRight size={18} />
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
export default function Shell({ children }: { children: React.ReactNode }) {
  const [client] = useState(
      () =>
        new QueryClient({
          defaultOptions: {
            queries: { staleTime: 15000, refetchOnWindowFocus: true },
          },
        }),
    ),
    [msg, show] = useState(""),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  return (
    <QueryClientProvider client={client}>
      <Notice.Provider
        value={(m) => {
          const dialog = document.querySelector("dialog[open]");
          if (dialog) {
            const output = dialog.querySelector("output");
            if (output) output.textContent = m;
          }
          show(m);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => show(""), 4000);
        }}
      >
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Header />
        <main id="main" className="wrap">
          {children}
        </main>
        <footer>
          <div className="wrap line">
            <Brand />
            <span>Home services in Bangladesh</span>
            <Link href="/services">Services</Link>
            <Link href="/technicians">Technicians</Link>
          </div>
        </footer>
        {msg && (
          <button role="status" className="toast" onClick={() => show("")}>
            {msg} <X size={16} />
          </button>
        )}
      </Notice.Provider>
    </QueryClientProvider>
  );
}
