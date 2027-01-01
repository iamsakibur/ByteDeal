import { redirect } from "next/navigation";
import { fulfillOrder } from "@/lib/fulfill-order";
import { getStripe } from "@/lib/stripe";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;
  if (typeof session_id !== "string" || !session_id.startsWith("cs_")) redirect("/");

  const session = await getStripe()
    .checkout.sessions.retrieve(session_id)
    .catch(() => null);
  if (!session || session.status !== "complete") redirect("/");

  const paid = session.payment_status !== "unpaid";
  if (paid) {
    // The webhook retries if this fails, so the customer still sees the confirmation
    await fulfillOrder(session.id).catch((error) => console.error("Fulfilment error:", error));
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="max-w-md w-full mx-auto p-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 text-center">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Thank you for your order!
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            {paid
              ? "We have received your order, and will send you a confirmation email shortly!"
              : "Your payment is still processing. We will confirm your order once it clears."}
          </p>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Order total:{" "}
            {new Intl.NumberFormat("en-US", {
              style: "currency",
              currency: session.currency ?? "usd",
            }).format((session.amount_total ?? 0) / 100)}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Order email: {session.customer_details?.email}
          </div>
        </div>
      </div>
    </div>
  );
}
