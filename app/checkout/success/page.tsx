import RefreshCart from '@/components/checkout/RefreshCart';
import { fulfillCheckout } from '@/lib/server/fulfill';
import { getStripe } from '@/lib/server/stripe';
import { formatCents } from '@/lib/utils';
import { redirect } from 'next/navigation';

async function getSession(sessionId: string) {
    try {
        // Fulfills right away; the webhook remains the guarantee.
        return await fulfillCheckout(sessionId);
    } catch (error) {
        console.error('Fulfillment from success page failed', error);
        // The webhook will retry. Still show the customer their payment status.
        return getStripe().checkout.sessions.retrieve(sessionId).catch(() => null);
    }
}

const CheckoutSuccessPage = async ({ searchParams }: {
    searchParams: Promise<{ session_id?: string }>
}) => {
    const { session_id } = await searchParams;
    if (!session_id?.startsWith('cs_')) redirect('/');

    const session = await getSession(session_id);
    if (session?.status !== 'complete') redirect('/');
    const processing = session.payment_status === 'unpaid';

  return (
    <>
      <RefreshCart />
      <div className='min-h-[60vh] flex items-center justify-center bg-gray-50 dark:bg-gray-900 transition-colors duration-200'>
        <div className='max-w-md w-full mx-auto p-6'>
          <div className='bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 text-center transition-colors duration-200'>
            <div className='w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors duration-200'>
              <svg className='w-8 h-8 text-green-500 dark:text-green-400' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth='2' d='M5 13l4 4L19 7' />
              </svg>
            </div>
            <h1 className='text-2xl font-bold text-gray-900 dark:text-white mb-2'>Thank you for your order!</h1>
            <p className='text-gray-600 dark:text-gray-300 mb-6'>
              {processing
                ? 'Your payment is still processing. We will confirm your order once it clears.'
                : 'We have received your order.'}
            </p>
            <div className='text-sm text-gray-500 dark:text-gray-400'>
              Order total: {formatCents(session.amount_total ?? 0)}
            </div>
            <div className='text-sm text-gray-500 dark:text-gray-400'>Order email: {session.customer_details?.email}</div>
          </div>
        </div>
      </div>
    </>
    )
}

export default CheckoutSuccessPage