# Full-Stack E-Commerce Application

Java 17 + Spring Boot 3 backend, PostgreSQL persistence, and a React/Vite frontend.

## Current Scope

Implemented flows:

- Customer registration and login with JWT-backed API access
- Customer product browsing, search, filters, pagination, and product details
- Customer cart add/update/remove with totals
- Customer checkout, order creation, order history, order details, and mock payment success/failure
- Admin category and product management when an ADMIN account exists

Not implemented in the current UI:

- Admin order operations and dashboard metrics
- Real payment gateway integration
- Email notifications, coupons, promotions, or mobile app features

## Prerequisites

- Java 17
- Maven
- Node.js 18 or newer
- PostgreSQL running locally or reachable through environment variables

## Backend Configuration

The backend reads these environment variables and falls back to local defaults from `backend/src/main/resources/application.yml`:

```powershell
$env:DATABASE_URL="jdbc:postgresql://localhost:5432/ecommerce_app"
$env:DATABASE_USERNAME="postgres"
$env:DATABASE_PASSWORD="<your-password>"
$env:JWT_SECRET="<at-least-32-character-development-secret>"
```

Create the local database before starting the backend:

```powershell
createdb ecommerce_app
```

Flyway migrations run on backend startup.

## Run The Backend

```powershell
cd C:\Projects\ecommerce-app\backend
mvn spring-boot:run
```

Backend URLs:

- API base URL: `http://localhost:8080`
- Health: `http://localhost:8080/actuator/health`
- Swagger UI: `http://localhost:8080/swagger-ui/index.html`

## Run The Frontend

```powershell
cd C:\Projects\ecommerce-app\frontend
npm install
npm run dev
```

Frontend URL:

- `http://localhost:5173`

The frontend uses `http://localhost:8080` by default. To override it:

```powershell
$env:VITE_API_BASE_URL="http://localhost:8080"
npm run dev
```

## Test Commands

Backend:

```powershell
cd C:\Projects\ecommerce-app\backend
mvn test
```

Frontend:

```powershell
cd C:\Projects\ecommerce-app\frontend
npm run test:run
npm run build
```

## Manual End-To-End Test

Use the checklist in [docs/manual-e2e-test.md](docs/manual-e2e-test.md).

Recommended customer flow:

1. Start PostgreSQL, backend, and frontend.
2. Register a customer.
3. Log in.
4. Browse products.
5. Add a product to cart.
6. Update quantity and verify totals.
7. Create an order from checkout.
8. Submit a mock successful payment.
9. Create another order and submit a mock failed payment.
10. Confirm order history and details show the expected statuses.

Admin product/category testing requires an existing `ADMIN` user in the database.

## Spec Kit Artifacts

- Specification: `specs/001-fullstack-ecommerce/spec.md`
- Implementation plan: `specs/001-fullstack-ecommerce/plan.md`
- Tasks: `specs/001-fullstack-ecommerce/tasks.md`
- Requirements checklist: `specs/001-fullstack-ecommerce/checklists/requirements.md`
