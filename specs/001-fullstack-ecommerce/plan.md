# Implementation Plan: Full-Stack E-Commerce Application

**Branch**: `master` | **Date**: 2026-06-04 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `specs/001-fullstack-ecommerce/spec.md`

**Correction Note**: This project uses a Java/Spring Boot backend. The prior
Node.js/Express backend direction is discarded and must not be used.

## Summary

Build a full-stack ecommerce application with customer and admin roles.
Customers register, authenticate, browse/search/filter products, manage one
active cart, place orders, perform mock payments, and view only their own order
history. Admins authenticate separately by role, manage products/categories,
view and update all orders, and review dashboard metrics.

The backend will be implemented with Java 17, Spring Boot 3, Spring Data JPA,
PostgreSQL, Maven, Swagger/OpenAPI, and JUnit 5. Authentication and
authorization remain required by the feature specification, but the initial
backend setup phase intentionally does not implement authentication yet.

## Technical Context

**Language/Version**: Java 17.

**Primary Backend Dependencies**:

- Spring Boot 3
- Spring Web for REST APIs
- Spring Data JPA for persistence
- PostgreSQL JDBC driver
- Spring Boot Actuator for health checks
- Swagger/OpenAPI via Springdoc
- JUnit 5 through Spring Boot test support
- Mockito through Spring Boot test support

**Storage**: PostgreSQL.

**Build Tool**: Maven.

**Testing**: JUnit 5 and Mockito for unit/integration testing. Backend tests
must cover commerce-critical flows before implementation is accepted.

**Target Platform**: Browser-facing full-stack application with a Spring Boot
HTTP JSON API backend and PostgreSQL database.

**Project Type**: Java full-stack web application. This plan currently starts
with backend setup only.

**Performance Goals**:

- Catalog search/filter returns visible results or a clear no-results state
  within 2 seconds for 1,000 products.
- Admin product changes are reflected in customer catalog behavior within 30
  seconds.
- Protected routes must eventually return correct `401` or `403` responses.

**Constraints**:

- No Node.js backend, Express code, `package.json`, npm scripts, or npm tests.
- Initial setup creates no authentication implementation.
- PostgreSQL is the planned database.
- Swagger/OpenAPI must document every backend API surface once APIs are added.
- Mock payment only; no real payment gateway calls.
- No email notifications, coupon system, promotion system, or mobile app.
- Stock must never become negative.
- Payment failure must not reduce stock or mark orders paid.

## Backend Architecture

The backend will follow Spring Boot conventions with clear domain boundaries:

- `controller`: REST controllers and request/response orchestration
- `service`: business rules, transactions, payment simulation, inventory
  changes, and authorization-sensitive workflows
- `repository`: Spring Data JPA repositories
- `entity`: JPA entities for persisted domain data
- `dto`: request/response DTOs
- `config`: application, datasource, OpenAPI, and future security configuration
- `exception`: centralized error handling and domain exceptions
- `validation`: request and business-rule validation helpers where needed

Controllers should stay thin. Services own ecommerce invariants such as one
active cart per customer, stock validation, order creation from cart snapshots,
payment-state transitions, and dashboard calculations.

## Planned Backend Structure

```text
backend/
  pom.xml
  src/
    main/
      java/
        com/
          ecommerce/
            EcommerceApplication.java
            config/
              DataSourceConfig.java
              OpenApiConfig.java
            controller/
            dto/
            entity/
            exception/
            repository/
            service/
            validation/
      resources/
        application.yml
    test/
      java/
        com/
          ecommerce/
```

## Initial Backend Setup Scope

This implementation phase creates only:

- Maven project file: `backend/pom.xml`
- Spring Boot application config: `backend/src/main/resources/application.yml`
- Main application class:
  `backend/src/main/java/com/ecommerce/EcommerceApplication.java`
- PostgreSQL datasource configuration:
  `backend/src/main/java/com/ecommerce/config/DataSourceConfig.java`
- Actuator health endpoint exposure through Spring Boot Actuator
- Maven build configuration for Java 17 and Spring Boot packaging

This phase does not create authentication, roles, entities, repositories,
services, business controllers, migrations, or ecommerce APIs.

## Future API Surface Plan

The planned endpoint groups remain:

- Auth: customer registration, login, current user/session validation
- Customer catalog: list/search/filter active products, product details
- Admin products: create, update, delete/deactivate, list including inactive
- Categories: admin management and customer-facing filter list
- Cart: get active cart, add item, update quantity, remove item
- Orders: create order from cart, customer order history, admin all-orders view
- Payments: mock payment attempt with success/failure simulation
- Admin dashboard: order count, paid revenue, product count, customer count,
  and stock-related signals

Every protected endpoint must eventually declare:

- Authentication requirement
- Required role
- Ownership rule where applicable
- Request schema
- Success response schema
- Validation errors
- `401` unauthenticated response
- `403` unauthorized response

## Security Plan

Security is still required by the specification, but not implemented in the
initial setup. A later authentication phase must add:

- JWT authentication
- Password hashing
- Role-based customer/admin authorization
- Customer-owned cart/order access checks
- Centralized error handling for authentication and authorization
- Sensitive-data redaction in logs and responses

No authentication code, filters, users, passwords, or Spring Security
configuration are created in the backend setup phase.

## Data Model Plan

Future implementation will model:

- `User`: customer/admin identity, password hash, role, active status
- `Category`: product grouping for filtering
- `Product`: catalog item with name, description, category, price, stock,
  image URL, and active status
- `Cart` and `CartItem`: one active cart per customer with validated quantities
- `Order` and `OrderItem`: product snapshots, total amount, payment state, and
  order status
- `PaymentTransaction`: mock success/failure outcome and reference ID
- `DashboardMetric`: derived admin operational summaries

Key invariants remain:

- One active cart per customer.
- Inactive products cannot be purchased.
- Cart quantities cannot exceed stock.
- Orders retain product snapshots.
- Stock is reduced only after successful mock payment.
- Failed mock payments leave stock unchanged.
- Customers access only their own carts and orders.

## Testing Plan

The backend will use JUnit 5 and Mockito. Future tests must cover:

- Application context and Actuator health
- Datasource configuration
- Authentication and role authorization
- Catalog browse/search/filter
- Cart quantity and stock validation
- Order creation with snapshots
- Mock payment success/failure behavior
- Customer order isolation
- Admin catalog/order/dashboard workflows
- Swagger/OpenAPI coverage

For the initial backend setup, validation is limited to Maven build/test,
application startup, and Actuator health availability.

## Constitution Check

*GATE: Must pass before implementation. Re-check after task regeneration or
future design artifacts.*

- **Specification source of truth**: PASS. Scope remains tied to `spec.md`.
- **Specification and planning before coding**: PASS. The plan is regenerated
  before continuing implementation.
- **Independent user value**: PASS. Future work can still be sliced by P1-P4.
- **Domain/data integrity**: PASS. Commerce invariants remain identified.
- **Secure/private commerce**: PASS. Security is planned but explicitly not
  implemented in the setup phase.
- **JWT and permissions**: PASS WITH DEFERRAL. Required for a later auth phase;
  intentionally absent from this backend setup.
- **API validation and Swagger**: PASS. Swagger/OpenAPI is included in the
  Spring Boot plan.
- **Training payments**: PASS. Payments remain mock-only.
- **Tests/contracts first**: PASS. JUnit 5/Mockito are planned for backend tests.
- **Observability/performance/readiness**: PASS. Actuator health is included at
  setup and broader observability remains future work.
- **Complexity review**: PASS. No constitution violations are introduced.

## Complexity Tracking

No constitution violations are identified.

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| N/A | N/A | N/A |
