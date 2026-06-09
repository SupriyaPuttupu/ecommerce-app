# Manual End-To-End Test Checklist

Use this checklist after starting the backend and frontend.

## Setup

1. Confirm PostgreSQL is running.
2. Confirm the backend is running at `http://localhost:8080`.
3. Confirm the frontend is running at `http://localhost:5173`.
4. Confirm `http://localhost:8080/actuator/health` responds.
5. Confirm Swagger UI loads at `http://localhost:8080/swagger-ui/index.html`.

## Customer Flow

1. Open `http://localhost:5173/register`.
2. Register a customer with a unique email and password of at least 8 characters.
3. Confirm the app redirects to the customer workspace.
4. Open Products.
5. Search by product name.
6. Apply a category or price filter.
7. Open a product details page.
8. Add the product to cart.
9. Open Cart.
10. Update the quantity and confirm the total changes.
11. Remove an item and confirm the empty cart state.
12. Add an item again.
13. Open Checkout.
14. Create an order.
15. Confirm the order confirmation page shows pending payment status.
16. Open Pay order.
17. Submit a successful mock payment.
18. Confirm payment status changes to `PAID`.
19. Create another order.
20. Submit a failed mock payment with a failure reason.
21. Confirm payment status changes to `FAILED` and retry remains available.
22. Open Orders.
23. Open order details and verify product snapshots, totals, order status, and payment status.

## Route Guard Checks

1. Log out.
2. Try opening `/customer/cart`.
3. Confirm the app redirects to Login.
4. Log in as a customer.
5. Confirm the app returns to the requested customer page.
6. Try opening `/admin/products` as a customer.
7. Confirm the access denied page appears.

## Admin Catalog Flow

Admin testing requires an existing `ADMIN` user.

1. Log in as an admin.
2. Open Admin Products.
3. Create a category if needed.
4. Create a product with name, description, category, price, stock, and image URL.
5. Edit the product.
6. Deactivate the product.
7. Open Admin Categories.
8. Create a category.
9. Edit the category.
10. Deactivate the category.

## Responsive Smoke Check

1. Test desktop width around 1440 px.
2. Test tablet width around 768 px.
3. Test mobile width around 390 px.
4. Confirm navigation wraps without overlap.
5. Confirm forms remain readable.
6. Confirm tables scroll horizontally when needed.
7. Confirm product, cart, checkout, order, payment, and admin pages do not overlap.

## Out Of Scope

Do not expect these to work yet:

- Admin order management
- Admin dashboard metrics
- Real payment gateway processing
- Email notifications
- Coupons or promotions
