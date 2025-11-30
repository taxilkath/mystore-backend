# Stripe Payment Provider Setup

## Configuration Complete ✅

Stripe has been added to your Medusa configuration. Follow these steps to complete the setup:

## 1. Get Your Stripe API Keys

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/)
2. Navigate to **Developers** > **API keys**
3. Copy your **Secret key** (starts with `sk_`)
4. Copy your **Publishable key** (starts with `pk_`)

## 2. Add Environment Variables

Add these to your `.env` file:

```env
# Stripe Secret API Key (required)
STRIPE_API_KEY=sk_test_your_secret_key_here

# Stripe Webhook Secret (required for production, optional for development)
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here

# Stripe Publishable Key (for storefront - if using Next.js starter)
NEXT_PUBLIC_STRIPE_KEY=pk_test_your_publishable_key_here
```

**Important:**
- Use `sk_test_...` for test mode (development)
- Use `sk_live_...` for live mode (production)
- Never commit your secret keys to version control

## 3. Enable Stripe in Admin Dashboard

1. Start your Medusa server: `npm run dev`
2. Log in to Admin Dashboard: `http://localhost:9000/app`
3. Go to **Settings** > **Regions**
4. Click on your region (e.g., "Europe")
5. Click the **Edit** button (pencil icon)
6. In **Payment Providers**, select **Stripe**
7. Click **Save**

## 4. Set Up Webhooks (Production Only)

For production, configure Stripe webhooks:

1. In Stripe Dashboard, go to **Developers** > **Webhooks**
2. Click **Add endpoint**
3. Set the endpoint URL to:
   ```
   https://your-domain.com/hooks/payment/stripe_stripe
   ```
4. Select these events:
   - `payment_intent.amount_capturable_updated`
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `payment_intent.partially_funded`
5. Copy the **Signing secret** (starts with `whsec_`)
6. Add it to your `.env` as `STRIPE_WEBHOOK_SECRET`

## 5. Test the Integration

1. Create a test product in your store
2. Add it to cart
3. Go through checkout
4. Use Stripe test card: `4242 4242 4242 4242`
5. Use any future expiry date and any 3-digit CVC

## Test Cards

Stripe provides test cards for different scenarios:

- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`
- **Requires Authentication**: `4000 0025 0000 3155`

## Troubleshooting

### Stripe not showing in payment providers
- Make sure `STRIPE_API_KEY` is set in `.env`
- Restart your Medusa server
- Check server logs for errors

### Payment fails
- Verify your API key is correct
- Check that Stripe is enabled in the region
- Review Stripe Dashboard logs for errors

### Webhook issues
- Ensure webhook URL is accessible
- Verify webhook secret matches
- Check webhook events are selected correctly

## Files Modified

- ✅ `medusa-config.ts` - Added Stripe payment provider
- ✅ `src/scripts/seed.ts` - Added Stripe to default region

## Next Steps

1. Add environment variables to `.env`
2. Restart your server
3. Enable Stripe in Admin Dashboard
4. Test with a test transaction

For more information, see the [Medusa Stripe Documentation](https://docs.medusajs.com/resources/commerce-modules/payment/payment-provider/stripe).


