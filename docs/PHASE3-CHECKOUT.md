# Phase 3 Razorpay Checkout

## Integration

The customer billing page uses actual Razorpay
Standard Checkout in Test Mode.

The official checkout script is loaded dynamically
when the customer initiates payment.

## Backend endpoints

POST /api/payments/orders

GET /api/payments/orders/{orderId}

## Frontend architecture

features/payments/types
features/payments/services
features/payments/utils
features/payments/hooks
features/payments/components

## Security

The payable amount is determined by the backend.

Only the public Razorpay Key ID is sent to React.

The Razorpay secret is never stored in React.

The frontend rejects non-test-mode keys.

Payment credentials are collected by Razorpay.

Repeated checkout clicks are prevented.

A successful checkout callback does not mark
the bill as Paid.

## Current limitation

Backend payment verification and webhook
reconciliation will be implemented in Chunk 10.

Callback information is temporarily held in
component memory.

Failed or uncertain transactions must be
reconciled before another payment is attempted.

No real money is transferred in Test Mode.
