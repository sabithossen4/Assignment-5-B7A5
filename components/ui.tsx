"use client";
import { useEffect, useRef } from "react";
import { X, Star } from "lucide-react";
import { title } from "@/lib/types";
export function Loading() {
  return (
    <div role="status" aria-label="Loading" className="grid3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="skeleton" />
      ))}
    </div>
  );
}
export function ErrorBox({
  error,
  retry,
}: {
  error?: Error | null;
  retry?: () => void;
}) {
  return error ? (
    <p role="alert" className="alert">
      {error.message} {retry && <button onClick={retry}>Retry</button>}
    </p>
  ) : null;
}
export function Empty({ children }: { children: React.ReactNode }) {
  return <div className="empty">{children}</div>;
}
export function Status({ value }: { value: string }) {
  return <span className={"tag " + value}>{title(value)}</span>;
}
export function Rating({ value }: { value: number }) {
  return (
    <span className="rating">
      <Star size={15} fill="currentColor" />
      {value ? value.toFixed(1) : "New"}
    </span>
  );
}
export function Modal({
  heading,
  close,
  children,
}: {
  heading: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    d?.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog ref={ref} onCancel={close} aria-label={heading}>
      <div className="line between">
        <h2>{heading}</h2>
        <button className="bare" onClick={close} aria-label="Close">
          <X />
        </button>
      </div>
      {children}
      <output role="status" />
    </dialog>
  );
}
export function fields(form: HTMLFormElement) {
  return Object.fromEntries(new FormData(form)) as Record<string, string>;
}
export function Pager({
  page,
  set,
  count,
}: {
  page: number;
  set: (n: number) => void;
  count: number;
}) {
  return count > 8 ? (
    <div className="line">
      <button
        className="outline"
        disabled={!page}
        onClick={() => set(page - 1)}
      >
        Previous
      </button>
      {page + 1} / {Math.ceil(count / 8)}
      <button
        className="outline"
        disabled={(page + 1) * 8 >= count}
        onClick={() => set(page + 1)}
      >
        Next
      </button>
    </div>
  ) : null;
}
