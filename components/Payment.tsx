"use client";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { useEffect, useState } from "react";
import { api, useData } from "@/lib/api";
import { Booking, Payment as RecordPayment, money } from "@/lib/types";
import { Loading, ErrorBox } from "./ui";
import Link from "next/link";
const key = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY;
const stripe = key?.startsWith("pk_test_") ? loadStripe(key) : null;
function Card({ id }: { id: string }) {
  const gateway = useStripe(),
    elements = useElements(),
    [busy, set] = useState(false),
    [error, fail] = useState<Error>();
  return (
    <form
      className="stack"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!gateway || !elements || busy) return;
        set(true);
        fail(undefined);
        const url = "/payment/success?id=" + id;
        try {
          const { error } = await gateway.confirmPayment({
            elements,
            confirmParams: { return_url: location.origin + url },
            redirect: "if_required",
          });
          if (error) {
            if (error.type === "card_error") {
              location.replace("/payment/failure?id=" + id);
              return;
            }
            throw Error(error.message || "Payment failed");
          }
          location.replace(url);
        } catch (err) {
          fail(err as Error);
          set(false);
        }
      }}
    >
      <PaymentElement
        onLoadError={() =>
          fail(
            Error("Stripe could not load. Check your connection and reload."),
          )
        }
      />
      <ErrorBox error={error} />
      <button disabled={busy || !gateway || !elements}>
        {busy ? "Processing…" : "Pay securely"}
      </button>
      <button
        disabled={busy}
        type="button"
        className="outline"
        onClick={() => location.assign("/payment/cancel?id=" + id)}
      >
        Cancel checkout
      </button>
    </form>
  );
}
export default function Payment({ booking }: { booking: string }) {
  const q = useData<Booking>("bookings/" + booking),
    [intent, set] = useState<{
      payment: RecordPayment;
      clientSecret: string;
    }>(),
    [busy, wait] = useState(false),
    [err, fail] = useState<Error>();
  if (q.error) return <ErrorBox error={q.error} />;
  if (!q.data) return <Loading />;
  return (
    <section className="narrow">
      <div className="card stack">
        <h2>Secure checkout</h2>
        <strong>
          {q.data.service?.title} · {money(q.data.totalAmount)}
        </strong>
        <p>Stripe test mode · Use a test card only.</p>
        {q.data.status !== "ACCEPTED" ? (
          <p>Payment is only available for accepted bookings.</p>
        ) : !stripe ? (
          <p>Stripe test configuration is unavailable.</p>
        ) : intent ? (
          <Elements
            stripe={stripe}
            options={{ clientSecret: intent.clientSecret }}
          >
            <Card id={intent.payment.id} />
          </Elements>
        ) : (
          <button
            disabled={busy}
            onClick={async () => {
              wait(true);
              try {
                set(
                  await api("payments/create", "POST", { bookingId: booking }),
                );
              } catch (e) {
                fail(e as Error);
              } finally {
                wait(false);
              }
            }}
          >
            Continue to Stripe
          </button>
        )}
        <ErrorBox error={err} />
        <Link className="more" href="/dashboard/customer/bookings">
          Back to bookings
        </Link>
      </div>
    </section>
  );
}
export function Outcome({ state, id }: { state: string; id: string }) {
  const [payment, set] = useState<RecordPayment>(),
    [err, fail] = useState<Error>();
  useEffect(() => {
    if (!id) {
      fail(Error("Missing payment reference"));
      return;
    }
    history.replaceState(
      history.state,
      "",
      location.pathname + "?id=" + encodeURIComponent(id),
    );
    api<RecordPayment>("payments/confirm", "POST", { paymentId: id })
      .then(set)
      .catch(fail);
  }, [id]);
  return (
    <section className="narrow">
      <div className="card stack" role="status">
        <h2>
          {err
            ? "Verification unavailable"
            : !payment
              ? "Verifying payment…"
              : payment.status === "COMPLETED"
                ? "Payment successful"
                : state === "cancel"
                  ? "Checkout cancelled"
                  : payment.status === "FAILED"
                    ? "Payment failed"
                    : "Payment pending"}
        </h2>
        <ErrorBox error={err} />
        {payment && (
          <>
            <p>
              {money(payment.amount)} · {payment.status}
            </p>
            {payment.status !== "COMPLETED" && (
              <Link
                className="btn"
                href={
                  "/dashboard/customer/bookings/" + payment.bookingId + "/pay"
                }
              >
                Return to checkout
              </Link>
            )}
          </>
        )}
        <Link className="more" href="/dashboard/customer/bookings">
          View bookings
        </Link>
      </div>
    </section>
  );
}
