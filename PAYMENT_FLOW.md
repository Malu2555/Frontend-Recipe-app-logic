# Payment Flow Documentation

## Overview

The recipe app uses **Paddle** for payment processing. Payments are initiated from the frontend, processed through Django backend, and confirmed with Paddle webhooks.

---

## Payment Types

| Type        | Purpose                      | Endpoint              |
| ----------- | ---------------------------- | --------------------- |
| **Badges**  | Purchase chef/premium badges | `/payments/checkout/` |
| **Recipes** | Purchase premium recipes     | `/payments/checkout/` |

---

## Complete Payment Flow

```
┌─────────────────────────────────────────────────────────────────────┐
│                         USER JOURNEY                                │
└─────────────────────────────────────────────────────────────────────┘

1. USER INITIATES PAYMENT
   ↓
   Component: RecipePaymentView.vue
   Action: User clicks "Buy Recipe" or "Get Badge"

2. FRONTEND CREATES CHECKOUT SESSION
   ↓
   Service: paymentService.createPaddleCheckout(priceId, type)
   API Call: POST ${BASE_API_URL}/payments/checkout/
   Sends: { priceId, type: "badge" | "recipe" }

3. DJANGO BACKEND PROCESSES REQUEST
   ↓
   Django View: Creates Paddle checkout session
   Returns: { checkoutUrl: "https://checkout.paddle.com/..." }

4. REDIRECT TO PADDLE CHECKOUT
   ↓
   Action: window.location.href = checkoutUrl
   User enters payment details on Paddle's hosted checkout

5. PAYMENT PROCESSING
   ↓
   Paddle: Processes payment securely
   ↓
   Success or Failure

6. USER RETURNS TO APP
   ↓
   Paddle Redirect: Returns to app with session ID
   URL: /payment-success?session_id=xxxxx

7. WEBHOOK CONFIRMATION
   ↓
   Paddle Webhook: POST to Django /webhooks/paddle/
   Django: Verifies payment, grants access, updates DB
   Updates: user.badges or user.purchased_recipes

8. FRONTEND CONFIRMATION
   ↓
   Component: PaymentRegistryView.vue
   Store: PaymentStore updates after webhook
   Display: Transaction history updated
```

---

## File Structure

```
src/
├── views/
│   ├── RecipePaymentView.vue      ← User initiates payment
│   └── PaymentRegistryView.vue    ← Shows payment history
├── components/
│   └── (Payment UI components)
├── services/
│   └── paymentService.js          ← API calls to backend
├── stores/
│   └── PaymentStore.js            ← Manages payment state
└── api/
    └── axios.js                   ← HTTP client with auth
```

---

## Code Example: Creating a Checkout Session

### Frontend (Vue Component)

```javascript
import { paymentService } from "../services/paymentService";

// When user clicks "Buy"
async function initiatePayment(priceId) {
  try {
    const checkoutUrl = await paymentService.createPaddleCheckout(
      priceId,
      "recipe", // or "badge"
    );
    // Redirect to Paddle checkout
    window.location.href = checkoutUrl;
  } catch (error) {
    console.error("Payment failed:", error);
  }
}
```

### Backend (Django)

```python
# views.py
@api_view(['POST'])
def create_paddle_checkout(request):
    price_id = request.data.get('priceId')
    payment_type = request.data.get('type')

    # Create Paddle checkout session
    checkout = paddle_client.checkout.create(
        items=[{"price_id": price_id}],
        customer_email=request.user.email,
        return_url=f"{FRONTEND_URL}/payment-success"
    )

    return Response({"checkoutUrl": checkout.url})
```

### Service (paymentService.js)

```javascript
const BASE_API_URL = import.meta.env.VITE_API_BASE_URL;

export const paymentService = {
  async createPaddleCheckout(priceId, type) {
    const response = await apiClient.post(
      `${BASE_API_URL}/payments/checkout/`,
      { priceId, type },
    );
    return response.data.checkoutUrl;
  },

  async getPaymentRegistry() {
    const response = await apiClient.get(`${BASE_API_URL}/payments/registry/`);
    return response.data; // { badges, recipes }
  },
};
```

---

## Payment States

```
┌──────────────┐
│   PENDING    │  ← User on checkout page
└──────┬───────┘
       │
       ├─→ SUCCESS ──→ ┌─────────────┐
       │               │  COMPLETED  │ ← Access granted
       │               └─────────────┘
       │
       └─→ FAILED ───→ ┌─────────────┐
                       │   FAILED    │ ← Retry payment
                       └─────────────┘
```

---

## Environment Variables Required

```env
# .env file
VITE_API_BASE_URL=http://localhost:8000/api
PADDLE_CLIENT_TOKEN=your_paddle_token
PADDLE_ENVIRONMENT=sandbox # or production
```

---

## Key Points

✅ **Security**: All payment details handled by Paddle, not stored locally  
✅ **Verification**: Backend verifies payments via Paddle webhooks  
✅ **User Experience**: Seamless redirect flow with confirmation page  
✅ **State Management**: PaymentStore keeps payment state synchronized  
✅ **Error Handling**: Try-catch blocks with user-friendly error messages

---

## Webhook Verification Flow

```
Paddle Sends Webhook Event
         ↓
Django Receives at /webhooks/paddle/
         ↓
Verify Paddle Signature (security check)
         ↓
Parse Event (e.g., "payment.completed")
         ↓
Update User Permissions (grant badge/recipe access)
         ↓
Update Database (transaction record)
         ↓
Send Response 200 OK
```
