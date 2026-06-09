# Tasks: Full-Stack E-Commerce Application

**Input**: Design documents from `specs/001-fullstack-ecommerce/`

**Prerequisites**: `specs/001-fullstack-ecommerce/spec.md`,
`specs/001-fullstack-ecommerce/plan.md`

**Specification Authority**: `spec.md` is the source of truth. Use Java 17,
Spring Boot 3, Spring Data JPA, PostgreSQL, Maven, Swagger/OpenAPI, JUnit 5,
Mockito, and React. Backend work must use Spring Boot.

**Tests**: Required for user-facing and commerce-critical behavior. Write tests
first for each user story and confirm they fail before implementing the matching
feature code.

**Format**: `- [ ] T### [P?] [US?] Goal: ...; Files likely: ...; Acceptance criteria: ...; Test requirement: ...`

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the Java backend and React frontend project foundations.

- [X] T001 Goal: Create Spring Boot backend Maven project skeleton; Files likely: `backend/pom.xml`, `backend/src/main/java/com/ecommerce/EcommerceApplication.java`, `backend/src/main/resources/application.yml`; Acceptance criteria: Maven project targets Java 17 and Spring Boot 3 with Spring Web, Actuator, Data JPA, PostgreSQL driver, Springdoc OpenAPI, and test dependencies; Test requirement: run `mvn test` from `backend/`.
- [X] T002 [P] Goal: Configure PostgreSQL datasource and JPA settings; Files likely: `backend/src/main/resources/application.yml`, `backend/src/main/java/com/ecommerce/config/DataSourceConfig.java`; Acceptance criteria: datasource reads URL, username, password, and pool settings from environment variables with local defaults; Test requirement: run backend context test after T005.
- [X] T003 [P] Goal: Expose Actuator health endpoint for backend setup; Files likely: `backend/src/main/resources/application.yml`; Acceptance criteria: `/actuator/health` is exposed and reports application health; Test requirement: add or run `backend/src/test/java/com/ecommerce/HealthEndpointTest.java`.
- [X] T004 [P] Goal: Configure backend test profile; Files likely: `backend/src/test/resources/application-test.yml`; Acceptance criteria: test profile can start the Spring context without requiring real schema creation; Test requirement: run `mvn test -Dspring.profiles.active=test`.
- [X] T005 [P] Goal: Add backend setup tests; Files likely: `backend/src/test/java/com/ecommerce/EcommerceApplicationTests.java`, `backend/src/test/java/com/ecommerce/HealthEndpointTest.java`; Acceptance criteria: tests verify Spring context loads and Actuator health endpoint responds; Test requirement: run `mvn test`.
- [X] T006 [P] Goal: Create frontend React project skeleton; Files likely: `frontend/package.json`, `frontend/src/main.jsx`, `frontend/src/App.jsx`, `frontend/index.html`; Acceptance criteria: React app starts with routing-ready structure and no ecommerce feature screens yet; Test requirement: run frontend test command once dependencies are installed.
- [X] T007 [P] Goal: Configure frontend routing and test setup; Files likely: `frontend/src/routes/AppRoutes.jsx`, `frontend/src/tests/setupTests.js`; Acceptance criteria: routes can be rendered in tests and app shell loads without feature data; Test requirement: add or run `frontend/src/tests/App.test.jsx`.
- [X] T008 [P] Goal: Add repository ignore rules for Java, Maven, frontend build output, and environment files; Files likely: `.gitignore`; Acceptance criteria: ignores `target/`, frontend dependency folders, build output, logs, and local env files while allowing examples; Test requirement: inspect `.gitignore` and confirm no secrets are tracked.
- [X] T009 [P] Goal: Document setup commands for backend and frontend; Files likely: `README.md`; Acceptance criteria: README lists Java 17, Maven, PostgreSQL, backend test/run commands, frontend install/test/run commands, and active Spec Kit docs; Test requirement: review README command paths for accuracy.

**Checkpoint**: Backend and frontend shells can be built and tested without
business features.

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Add shared backend architecture, persistence foundation, security
foundation, API documentation foundation, and frontend infrastructure.

**Critical**: Complete this phase before user-story implementation.

- [ ] T010 Goal: Add backend package structure for controllers, services, repositories, entities, DTOs, exceptions, validation, and config; Files likely: `backend/src/main/java/com/ecommerce/controller/.gitkeep`, `backend/src/main/java/com/ecommerce/service/.gitkeep`, `backend/src/main/java/com/ecommerce/repository/.gitkeep`, `backend/src/main/java/com/ecommerce/entity/.gitkeep`, `backend/src/main/java/com/ecommerce/dto/.gitkeep`, `backend/src/main/java/com/ecommerce/exception/.gitkeep`, `backend/src/main/java/com/ecommerce/validation/.gitkeep`; Acceptance criteria: Spring packages match the implementation plan and compile cleanly; Test requirement: run `mvn test`.
- [ ] T011 [P] Goal: Add shared domain enums; Files likely: `backend/src/main/java/com/ecommerce/entity/UserRole.java`, `backend/src/main/java/com/ecommerce/entity/OrderStatus.java`, `backend/src/main/java/com/ecommerce/entity/PaymentStatus.java`; Acceptance criteria: enums cover customer/admin roles, order states, and mock payment states from the spec; Test requirement: add or run `backend/src/test/java/com/ecommerce/entity/DomainEnumTest.java`.
- [ ] T012 [P] Goal: Configure Flyway database migration support; Files likely: `backend/pom.xml`, `backend/src/main/resources/application.yml`, `backend/src/main/resources/db/migration/.gitkeep`; Acceptance criteria: migrations run on startup for PostgreSQL and are disabled or isolated for tests as appropriate; Test requirement: run backend context test with test profile.
- [ ] T013 [P] Goal: Add initial schema migration for users, categories, products, carts, orders, and payments; Files likely: `backend/src/main/resources/db/migration/V1__initial_schema.sql`; Acceptance criteria: schema supports required entities, foreign keys, unique login identity, one active cart per customer, positive quantities, nonnegative stock, and order item snapshots; Test requirement: add or run `backend/src/test/java/com/ecommerce/repository/SchemaMigrationTest.java`.
- [ ] T014 [P] Goal: Add JPA auditing configuration; Files likely: `backend/src/main/java/com/ecommerce/config/JpaConfig.java`; Acceptance criteria: created/updated timestamps can be populated consistently by JPA entities; Test requirement: run repository tests once entities exist.
- [ ] T015 [P] Goal: Add centralized exception response model; Files likely: `backend/src/main/java/com/ecommerce/exception/ApiError.java`, `backend/src/main/java/com/ecommerce/exception/GlobalExceptionHandler.java`; Acceptance criteria: validation, domain, not-found, conflict, unauthenticated, and unauthorized errors return consistent JSON; Test requirement: add or run `backend/src/test/java/com/ecommerce/exception/GlobalExceptionHandlerTest.java`.
- [ ] T016 [P] Goal: Add request validation dependency and validation error handling; Files likely: `backend/pom.xml`, `backend/src/main/java/com/ecommerce/exception/GlobalExceptionHandler.java`; Acceptance criteria: Jakarta Bean Validation annotations are available and invalid request bodies return clear field errors; Test requirement: run validation-focused controller tests when controllers are added.
- [ ] T017 [P] Goal: Configure Swagger/OpenAPI foundation; Files likely: `backend/src/main/java/com/ecommerce/config/OpenApiConfig.java`, `backend/src/main/resources/application.yml`; Acceptance criteria: OpenAPI UI and JSON docs are available and include application title/version; Test requirement: add or run `backend/src/test/java/com/ecommerce/OpenApiDocumentationTest.java`.
- [X] T018 [P] Goal: Add Spring Security dependency and placeholder security configuration; Files likely: `backend/pom.xml`, `backend/src/main/java/com/ecommerce/config/SecurityConfig.java`; Acceptance criteria: dependency is present but only public setup endpoints are configured until auth tasks implement JWT; Test requirement: backend context loads without custom auth behavior.
- [X] T019 [P] Goal: Add password encoder bean for future auth; Files likely: `backend/src/main/java/com/ecommerce/config/SecurityConfig.java`; Acceptance criteria: BCrypt password encoder is available as a bean and no registration/login endpoint is implemented yet; Test requirement: add or run `backend/src/test/java/com/ecommerce/config/SecurityConfigTest.java`.
- [ ] T020 [P] Goal: Add structured logging and sensitive-data redaction helper; Files likely: `backend/src/main/java/com/ecommerce/config/LoggingConfig.java`, `backend/src/main/java/com/ecommerce/service/AuditLogService.java`; Acceptance criteria: helper can log event type and resource identifiers without passwords, full tokens, or payment-like secrets; Test requirement: add or run `backend/src/test/java/com/ecommerce/service/AuditLogServiceTest.java`.
- [X] T021 [P] Goal: Add frontend API client foundation; Files likely: `frontend/src/api/client.js`; Acceptance criteria: client supports base URL config, JSON requests, credentials/token placeholder, and normalized error responses; Test requirement: add or run `frontend/src/tests/api/client.test.jsx`.
- [X] T022 [P] Goal: Add frontend auth state shell without real login behavior; Files likely: `frontend/src/auth/AuthProvider.jsx`, `frontend/src/auth/useAuth.js`; Acceptance criteria: provider stores current user/token shape and role placeholder for future protected routes; Test requirement: add or run `frontend/src/tests/auth/AuthProvider.test.jsx`.
- [X] T023 [P] Goal: Add frontend route guard components; Files likely: `frontend/src/routes/CustomerRoute.jsx`, `frontend/src/routes/AdminRoute.jsx`; Acceptance criteria: guards can render allowed content or access-denied/redirect states based on auth context; Test requirement: add or run `frontend/src/tests/routes/ProtectedRoute.test.jsx`.
- [X] T024 [P] Goal: Add shared frontend layout and feedback components; Files likely: `frontend/src/components/layout/AppLayout.jsx`, `frontend/src/components/feedback/Alert.jsx`, `frontend/src/components/feedback/LoadingState.jsx`, `frontend/src/components/feedback/EmptyState.jsx`; Acceptance criteria: pages can reuse consistent layout, loading, error, and empty states; Test requirement: add or run component render tests.

**Checkpoint**: Foundation is ready for user-story slices.

## Phase 3: User Story 1 - Customer Shops and Manages Cart (Priority: P1) MVP

**Goal**: A customer can register, log in, browse active products, search/filter
the catalog, view product details, and manage one active cart with valid
quantities.

**Independent Test**: With seeded catalog data, register a customer, log in,
search/filter products, view a product, add it to cart, update quantity, remove
an item, and confirm cart total recalculation.

### Tests for User Story 1

- [X] T025 [P] [US1] Goal: Write auth API tests for customer registration and login; Files likely: `backend/src/test/java/com/ecommerce/controller/AuthControllerTest.java`; Acceptance criteria: tests cover successful registration, duplicate identity, login success, invalid credentials, deactivated user, JWT response shape, and no password hash in response; Test requirement: run test and confirm it fails before implementation.
- [X] T026 [P] [US1] Goal: Write catalog API tests for browse, search, filters, and product detail; Files likely: `backend/src/test/java/com/ecommerce/controller/CatalogControllerTest.java`; Acceptance criteria: tests cover active-only product list, search text, category filter, price range filter, no-results state, and detail response; Test requirement: run test and confirm it fails before implementation.
- [X] T027 [P] [US1] Goal: Write cart API tests for active cart behavior; Files likely: `backend/src/test/java/com/ecommerce/controller/CartControllerTest.java`; Acceptance criteria: tests cover one active cart, add item, update quantity, remove item, total recalculation, inactive product rejection, and above-stock rejection; Test requirement: run test and confirm it fails before implementation.
- [ ] T028 [P] [US1] Goal: Write frontend customer shopping flow tests; Files likely: `frontend/src/tests/integration/customerShoppingFlow.test.jsx`; Acceptance criteria: tests cover registration, login, catalog filters, product details, add to cart, quantity update, remove item, and validation feedback; Test requirement: run test and confirm it fails before implementation.

### Implementation for User Story 1

- [X] T029 [P] [US1] Goal: Implement user entity and repository; Files likely: `backend/src/main/java/com/ecommerce/entity/User.java`, `backend/src/main/java/com/ecommerce/repository/UserRepository.java`; Acceptance criteria: user supports login identity, password hash, role, active flag, timestamps, and lookup by email/username; Test requirement: run auth controller and repository tests.
- [X] T030 [P] [US1] Goal: Implement category and product entities/repositories; Files likely: `backend/src/main/java/com/ecommerce/entity/Category.java`, `backend/src/main/java/com/ecommerce/entity/Product.java`, `backend/src/main/java/com/ecommerce/repository/CategoryRepository.java`, `backend/src/main/java/com/ecommerce/repository/ProductRepository.java`; Acceptance criteria: product stores name, description, category, price, stock quantity, image URL, active status, and supports active search/filter queries; Test requirement: run catalog controller and repository tests.
- [X] T031 [P] [US1] Goal: Implement cart and cart item entities/repositories; Files likely: `backend/src/main/java/com/ecommerce/entity/Cart.java`, `backend/src/main/java/com/ecommerce/entity/CartItem.java`, `backend/src/main/java/com/ecommerce/repository/CartRepository.java`, `backend/src/main/java/com/ecommerce/repository/CartItemRepository.java`; Acceptance criteria: cart belongs to a customer, supports active-cart lookup, item quantities, and total calculation data; Test requirement: run cart controller and repository tests.
- [X] T032 [P] [US1] Goal: Implement auth DTOs and validators; Files likely: `backend/src/main/java/com/ecommerce/dto/auth/RegisterRequest.java`, `backend/src/main/java/com/ecommerce/dto/auth/LoginRequest.java`, `backend/src/main/java/com/ecommerce/dto/auth/AuthResponse.java`; Acceptance criteria: DTOs validate required login fields and response excludes password hash; Test requirement: run auth controller validation tests.
- [X] T033 [P] [US1] Goal: Implement JWT token service; Files likely: `backend/src/main/java/com/ecommerce/service/JwtService.java`; Acceptance criteria: service signs and validates access tokens containing user ID and role; Test requirement: add or run `backend/src/test/java/com/ecommerce/service/JwtServiceTest.java`.
- [X] T034 [US1] Goal: Implement authentication service; Files likely: `backend/src/main/java/com/ecommerce/service/AuthService.java`; Acceptance criteria: service registers customers only, hashes passwords with BCrypt, blocks duplicates/inactive users, verifies credentials, and returns JWT response; Test requirement: run auth service and controller tests.
- [X] T035 [US1] Goal: Implement Spring Security JWT filter and role-aware principal; Files likely: `backend/src/main/java/com/ecommerce/config/SecurityConfig.java`, `backend/src/main/java/com/ecommerce/config/JwtAuthenticationFilter.java`, `backend/src/main/java/com/ecommerce/security/AuthenticatedUser.java`; Acceptance criteria: protected APIs reject missing/invalid JWT with `401` and expose authenticated user/role to services; Test requirement: run auth and protected route tests.
- [X] T036 [US1] Goal: Implement auth controller and OpenAPI docs; Files likely: `backend/src/main/java/com/ecommerce/controller/AuthController.java`, `backend/src/main/java/com/ecommerce/config/OpenApiConfig.java`; Acceptance criteria: `/api/auth/register` and `/api/auth/login` support validation, success, duplicate, invalid credential, and docs responses; Test requirement: run auth controller and OpenAPI tests.
- [X] T037 [P] [US1] Goal: Implement catalog DTOs; Files likely: `backend/src/main/java/com/ecommerce/dto/catalog/ProductSummaryResponse.java`, `backend/src/main/java/com/ecommerce/dto/catalog/ProductDetailResponse.java`, `backend/src/main/java/com/ecommerce/dto/catalog/ProductSearchRequest.java`, `backend/src/main/java/com/ecommerce/dto/catalog/CategoryResponse.java`; Acceptance criteria: DTOs expose customer-appropriate product/category fields; Test requirement: run catalog controller tests.
- [X] T038 [US1] Goal: Implement catalog service; Files likely: `backend/src/main/java/com/ecommerce/service/CatalogService.java`; Acceptance criteria: service returns active products only, applies search/category/price filters, returns product details, and handles no-results state; Test requirement: run catalog controller and service tests.
- [X] T039 [US1] Goal: Implement catalog controller and OpenAPI docs; Files likely: `backend/src/main/java/com/ecommerce/controller/CatalogController.java`; Acceptance criteria: endpoints expose product list, category list, and product detail with validation and documented responses; Test requirement: run catalog controller and OpenAPI tests.
- [X] T040 [P] [US1] Goal: Implement cart DTOs; Files likely: `backend/src/main/java/com/ecommerce/dto/cart/AddCartItemRequest.java`, `backend/src/main/java/com/ecommerce/dto/cart/UpdateCartItemRequest.java`, `backend/src/main/java/com/ecommerce/dto/cart/CartResponse.java`, `backend/src/main/java/com/ecommerce/dto/cart/CartItemResponse.java`; Acceptance criteria: DTOs validate positive quantities and expose item totals; Test requirement: run cart validation tests.
- [X] T041 [US1] Goal: Implement cart service; Files likely: `backend/src/main/java/com/ecommerce/service/CartService.java`; Acceptance criteria: service enforces one active cart, active product requirement, stock limits, quantity updates, item removal, and total recalculation; Test requirement: run cart service and controller tests.
- [X] T042 [US1] Goal: Implement cart controller and OpenAPI docs; Files likely: `backend/src/main/java/com/ecommerce/controller/CartController.java`; Acceptance criteria: customer cart endpoints require JWT, reject admin/customer role misuse as specified, return `401`/`403`, and support get/add/update/remove; Test requirement: run cart controller and OpenAPI tests.
- [X] T043 [P] [US1] Goal: Implement frontend auth API and pages; Files likely: `frontend/src/api/authApi.js`, `frontend/src/pages/RegisterPage.jsx`, `frontend/src/pages/LoginPage.jsx`; Acceptance criteria: pages submit registration/login, display validation errors, store auth state, and route by role; Test requirement: run `frontend/src/tests/auth/authApi.test.jsx` and `frontend/src/tests/pages/authPages.test.jsx`.
- [X] T044 [P] [US1] Goal: Implement frontend catalog API and pages; Files likely: `frontend/src/api/catalogApi.js`, `frontend/src/pages/CatalogPage.jsx`, `frontend/src/pages/ProductDetailsPage.jsx`, `frontend/src/components/catalog/ProductFilters.jsx`, `frontend/src/components/catalog/ProductGrid.jsx`; Acceptance criteria: customer can search/filter active products, view details, and see no-results/loading/error states; Test requirement: run `frontend/src/tests/api/catalogApi.test.jsx` and `frontend/src/tests/pages/catalogPages.test.jsx`.
- [X] T045 [P] [US1] Goal: Implement frontend cart API and page; Files likely: `frontend/src/api/cartApi.js`, `frontend/src/pages/CartPage.jsx`, `frontend/src/components/cart/CartItemRow.jsx`, `frontend/src/components/cart/CartSummary.jsx`; Acceptance criteria: customer can add/update/remove cart items, see recalculated totals, and see stock validation errors; Test requirement: run `frontend/src/tests/api/cartApi.test.jsx` and `frontend/src/tests/pages/cartPages.test.jsx`.
- [ ] T046 [US1] Goal: Add US1 audit events and redaction checks; Files likely: `backend/src/main/java/com/ecommerce/service/AuditLogService.java`, `backend/src/test/java/com/ecommerce/service/AuditLogServiceTest.java`; Acceptance criteria: registration, login failure, authorization failure, and cart changes are logged without passwords or full tokens; Test requirement: run audit log tests.
- [ ] T047 [US1] Goal: Validate US1 performance and desktop usability; Files likely: `backend/src/test/java/com/ecommerce/performance/CatalogPerformanceTest.java`, `frontend/src/tests/integration/customerShoppingFlow.test.jsx`; Acceptance criteria: 1,000-product search/filter target is tested and customer pages show readable feedback on desktop viewport; Test requirement: run backend performance test and frontend flow test.

**Checkpoint**: User Story 1 is independently usable as the MVP.

## Phase 4: User Story 2 - Customer Places Order With Mock Payment (Priority: P2)

**Goal**: A customer can create an order from a valid cart, complete a mock
payment success or failure, and view only their own order history.

**Independent Test**: Place an order from a valid cart, run successful mock
payment and confirm paid/stock-reduced state, then run failed mock payment and
confirm unpaid/stock-unchanged state.

### Tests for User Story 2

- [X] T048 [P] [US2] Goal: Write order creation API tests; Files likely: `backend/src/test/java/com/ecommerce/controller/OrderControllerTest.java`; Acceptance criteria: tests cover valid cart checkout, empty cart rejection, inactive product rejection, stock revalidation, snapshots, total amount, and pending payment state; Test requirement: run test and confirm it fails before implementation.
- [X] T049 [P] [US2] Goal: Write mock payment API tests; Files likely: `backend/src/test/java/com/ecommerce/controller/PaymentControllerTest.java`; Acceptance criteria: tests cover success transaction ID, paid state, stock reduction, failure reference, unpaid state, unchanged stock, and retry after failure; Test requirement: run test and confirm it fails before implementation.
- [X] T050 [P] [US2] Goal: Write customer order history isolation tests; Files likely: `backend/src/test/java/com/ecommerce/controller/OrderHistoryIsolationTest.java`; Acceptance criteria: tests seed at least 20 mixed-customer orders and prove each customer sees only their own orders; Test requirement: run test and confirm it fails before implementation.
- [X] T051 [P] [US2] Goal: Write frontend checkout, order, and payment page tests; Files likely: `frontend/src/tests/pages/orderPages.test.jsx`, `frontend/src/tests/pages/paymentPages.test.jsx`; Acceptance criteria: tests cover checkout from cart, order creation, order confirmation, order history list, order details, mock payment success/failure, paid-order state, empty checkout, and API error feedback; Test requirement: run `frontend/src/tests/api/ordersApi.test.jsx`, `frontend/src/tests/api/paymentsApi.test.jsx`, `frontend/src/tests/pages/orderPages.test.jsx`, and `frontend/src/tests/pages/paymentPages.test.jsx`.

### Implementation for User Story 2

- [X] T052 [P] [US2] Goal: Implement order and order item entities/repositories; Files likely: `backend/src/main/java/com/ecommerce/entity/Order.java`, `backend/src/main/java/com/ecommerce/entity/OrderItem.java`, `backend/src/main/java/com/ecommerce/repository/OrderRepository.java`; Acceptance criteria: orders store customer, totals, statuses, and immutable item snapshots; Test requirement: run order repository and controller tests.
- [X] T053 [P] [US2] Goal: Implement payment transaction entity/repository; Files likely: `backend/src/main/java/com/ecommerce/entity/PaymentTransaction.java`, `backend/src/main/java/com/ecommerce/repository/PaymentTransactionRepository.java`; Acceptance criteria: payment attempts store outcome, reference ID, failure reason, and order relationship; Test requirement: run payment tests.
- [X] T054 [P] [US2] Goal: Implement order and payment DTOs; Files likely: `backend/src/main/java/com/ecommerce/dto/order/OrderResponse.java`, `backend/src/main/java/com/ecommerce/dto/order/OrderItemResponse.java`, `backend/src/main/java/com/ecommerce/dto/payment/MockPaymentRequest.java`, `backend/src/main/java/com/ecommerce/dto/payment/PaymentResponse.java`; Acceptance criteria: DTOs expose snapshots, totals, statuses, and validate mock payment outcome input; Test requirement: run order/payment controller validation tests.
- [X] T055 [US2] Goal: Implement order service transaction; Files likely: `backend/src/main/java/com/ecommerce/service/OrderService.java`; Acceptance criteria: service creates order from active cart, validates stock, stores snapshots, stores total, starts pending payment, and does not reduce stock; Test requirement: run order service and controller tests.
- [X] T056 [US2] Goal: Implement mock payment service transaction; Files likely: `backend/src/main/java/com/ecommerce/service/PaymentService.java`; Acceptance criteria: success records transaction, marks order paid, reduces stock atomically, while failure records outcome and leaves stock/order unpaid; Test requirement: run payment service and controller tests.
- [X] T057 [US2] Goal: Implement customer order controller and OpenAPI docs; Files likely: `backend/src/main/java/com/ecommerce/controller/OrderController.java`; Acceptance criteria: endpoints create orders and list customer history with JWT ownership checks, `401`, `403`, validation, and docs; Test requirement: run order controller and OpenAPI tests.
- [X] T058 [US2] Goal: Implement mock payment controller and OpenAPI docs; Files likely: `backend/src/main/java/com/ecommerce/controller/PaymentController.java`; Acceptance criteria: endpoint accepts success/failure simulation for customer-owned orders and returns correct payment state; Test requirement: run payment controller and OpenAPI tests.
- [X] T059 [P] [US2] Goal: Implement frontend order and payment API clients; Files likely: `frontend/src/api/ordersApi.js`, `frontend/src/api/paymentsApi.js`; Acceptance criteria: clients create an order from the current cart, list customer order history, submit mock payments, and normalize errors through the shared API client; Test requirement: run `frontend/src/tests/api/ordersApi.test.jsx` and `frontend/src/tests/api/paymentsApi.test.jsx`.
- [X] T060 [P] [US2] Goal: Implement checkout, order confirmation, and payment pages; Files likely: `frontend/src/pages/CheckoutPage.jsx`, `frontend/src/pages/OrderConfirmationPage.jsx`, `frontend/src/pages/PaymentPage.jsx`, `frontend/src/components/cart/CheckoutSummary.jsx`, `frontend/src/components/orders/PaymentResult.jsx`; Acceptance criteria: customer can review cart, create order, see confirmation and pending payment status, submit mock success/failure payment outcomes, and see empty/loading/error states; Test requirement: run `frontend/src/tests/pages/orderPages.test.jsx` and `frontend/src/tests/pages/paymentPages.test.jsx`.
- [X] T061 [P] [US2] Goal: Implement order history and order details pages; Files likely: `frontend/src/pages/OrderHistoryPage.jsx`, `frontend/src/pages/OrderDetailsPage.jsx`, `frontend/src/components/orders/OrderHistoryList.jsx`, `frontend/src/components/orders/OrderItemsTable.jsx`; Acceptance criteria: pages display current customer's orders with snapshots, totals, payment state, order status, details, and empty/loading/error states; Test requirement: run `frontend/src/tests/pages/orderPages.test.jsx`.
- [ ] T062 [US2] Goal: Add US2 audit events and stock consistency checks; Files likely: `backend/src/main/java/com/ecommerce/service/AuditLogService.java`, `backend/src/test/java/com/ecommerce/service/PaymentStockConsistencyTest.java`; Acceptance criteria: order creation, mock payment outcomes, and stock changes are logged safely and stock cannot go negative; Test requirement: run audit and stock consistency tests.

**Checkpoint**: User Story 2 works without breaking User Story 1.

## Phase 5: User Story 3 - Admin Manages Catalog and Categories (Priority: P3)

**Goal**: An admin can manage categories and products while customers are
blocked from catalog management.

**Independent Test**: Log in as admin, create/update category, create/update
product, deactivate/delete product, and confirm customers cannot manage catalog
or add inactive products.

### Tests for User Story 3

- [X] T063 [P] [US3] Goal: Write admin catalog authorization tests; Files likely: `backend/src/test/java/com/ecommerce/controller/AdminCatalogAuthorizationTest.java`; Acceptance criteria: tests cover admin success, customer `403`, unauthenticated `401`, and inactive product customer visibility; Test requirement: run test and confirm it fails before implementation.
- [X] T064 [P] [US3] Goal: Write admin category API tests; Files likely: `backend/src/test/java/com/ecommerce/controller/AdminCategoryControllerTest.java`; Acceptance criteria: tests cover create, update, list, validation errors, duplicate handling, and active category use in filters; Test requirement: run test and confirm it fails before implementation.
- [X] T065 [P] [US3] Goal: Write admin product API tests; Files likely: `backend/src/test/java/com/ecommerce/controller/AdminProductControllerTest.java`; Acceptance criteria: tests cover create, update fields/stock, deactivate/delete, required fields, and customer exclusion of inactive products; Test requirement: run test and confirm it fails before implementation.
- [ ] T066 [P] [US3] Goal: Write frontend admin catalog flow tests; Files likely: `frontend/src/tests/integration/adminCatalogFlow.test.jsx`; Acceptance criteria: tests cover admin product/category pages, forms, validation, deactivate/delete actions, and customer access denied state; Test requirement: run test and confirm it fails before implementation.

### Implementation for User Story 3

- [X] T067 [P] [US3] Goal: Implement admin category DTOs; Files likely: `backend/src/main/java/com/ecommerce/dto/admin/CategoryRequest.java`, `backend/src/main/java/com/ecommerce/dto/admin/CategoryAdminResponse.java`; Acceptance criteria: DTOs validate category create/update input and expose admin category fields; Test requirement: run admin category controller tests.
- [X] T068 [P] [US3] Goal: Implement admin product DTOs; Files likely: `backend/src/main/java/com/ecommerce/dto/admin/ProductRequest.java`, `backend/src/main/java/com/ecommerce/dto/admin/ProductAdminResponse.java`; Acceptance criteria: DTOs validate name, description, category ID, price, stock quantity, image URL, and active status; Test requirement: run admin product controller tests.
- [X] T069 [US3] Goal: Extend category service for admin management; Files likely: `backend/src/main/java/com/ecommerce/service/CategoryAdminService.java`; Acceptance criteria: service creates, updates, lists, and validates categories for admin workflows; Test requirement: run admin category service and controller tests.
- [X] T070 [US3] Goal: Extend product service for admin management; Files likely: `backend/src/main/java/com/ecommerce/service/ProductAdminService.java`; Acceptance criteria: service creates, updates, deactivates/deletes products, validates stock/price, and keeps inactive products out of customer catalog/cart actions; Test requirement: run admin product, customer catalog, and cart tests.
- [X] T071 [US3] Goal: Implement admin category controller and OpenAPI docs; Files likely: `backend/src/main/java/com/ecommerce/controller/AdminCategoryController.java`; Acceptance criteria: admin category endpoints require admin role, return `401`/`403`, validate input, and document responses; Test requirement: run admin category controller and OpenAPI tests.
- [X] T072 [US3] Goal: Implement admin product controller and OpenAPI docs; Files likely: `backend/src/main/java/com/ecommerce/controller/AdminProductController.java`; Acceptance criteria: admin product endpoints require admin role, expose create/update/deactivate/delete/list, validate input, and document responses; Test requirement: run admin product controller and OpenAPI tests.
- [X] T073 [P] [US3] Goal: Implement frontend admin API client; Files likely: `frontend/src/api/adminCatalogApi.js`; Acceptance criteria: client supports category/product create, update, list, deactivate/delete, and normalized validation/auth errors; Test requirement: run `frontend/src/tests/api/adminCatalogApi.test.jsx`.
- [X] T074 [P] [US3] Goal: Implement admin products page; Files likely: `frontend/src/pages/AdminProductsPage.jsx`, `frontend/src/components/admin/ProductForm.jsx`, `frontend/src/components/admin/ProductTable.jsx`; Acceptance criteria: page lists products, creates/updates product details and stock, deactivates/deletes products, and shows validation feedback; Test requirement: run `frontend/src/tests/pages/adminCatalogPages.test.jsx`.
- [X] T075 [P] [US3] Goal: Implement admin categories page; Files likely: `frontend/src/pages/AdminCategoriesPage.jsx`, `frontend/src/components/admin/CategoryForm.jsx`, `frontend/src/components/admin/CategoryTable.jsx`; Acceptance criteria: page lists categories, creates/updates categories, shows validation errors, and supports product assignment workflow; Test requirement: run `frontend/src/tests/pages/adminCatalogPages.test.jsx`.
- [ ] T076 [US3] Goal: Add US3 audit events and customer safety regression checks; Files likely: `backend/src/main/java/com/ecommerce/service/AuditLogService.java`, `backend/src/test/java/com/ecommerce/controller/AdminCatalogAuthorizationTest.java`; Acceptance criteria: admin writes and unauthorized attempts are logged safely and inactive products remain blocked from carts; Test requirement: run admin authz, cart, and audit tests.

**Checkpoint**: Admin catalog management works and customer catalog/cart rules
remain intact.

## Phase 6: User Story 4 - Admin Manages Orders and Dashboard (Priority: P4)

**Goal**: An admin can view all orders, update order statuses, and review
dashboard metrics without exposing sensitive data.

**Independent Test**: With mixed customer orders, admin views all orders,
updates a valid order status, and verifies dashboard metrics for orders, paid
revenue, products, customers, and stock signals.

### Tests for User Story 4

- [ ] T077 [P] [US4] Goal: Write admin all-orders API tests; Files likely: `backend/src/test/java/com/ecommerce/controller/AdminOrderControllerTest.java`; Acceptance criteria: tests cover all customer orders, snapshots, totals, payment state, order status, customer `403`, and unauthenticated `401`; Test requirement: run test and confirm it fails before implementation.
- [ ] T078 [P] [US4] Goal: Write admin order status update tests; Files likely: `backend/src/test/java/com/ecommerce/controller/AdminOrderStatusTest.java`; Acceptance criteria: tests cover valid status update, invalid transition rejection, customer visibility of new status, and unchanged state after invalid transition; Test requirement: run test and confirm it fails before implementation.
- [ ] T079 [P] [US4] Goal: Write dashboard metrics API tests; Files likely: `backend/src/test/java/com/ecommerce/controller/AdminDashboardControllerTest.java`; Acceptance criteria: tests cover order count, paid revenue, product count, customer count, stock signals, and empty-state metrics; Test requirement: run test and confirm it fails before implementation.
- [ ] T080 [P] [US4] Goal: Write frontend admin operations flow tests; Files likely: `frontend/src/tests/integration/adminOperationsFlow.test.jsx`; Acceptance criteria: tests cover all-orders table, status update action, dashboard metric cards, empty state, and sensitive-data absence; Test requirement: run test and confirm it fails before implementation.

### Implementation for User Story 4

- [ ] T081 [P] [US4] Goal: Implement admin order DTOs; Files likely: `backend/src/main/java/com/ecommerce/dto/admin/AdminOrderResponse.java`, `backend/src/main/java/com/ecommerce/dto/admin/UpdateOrderStatusRequest.java`; Acceptance criteria: DTOs expose order/customer/snapshot/payment/status data and validate status update input; Test requirement: run admin order controller tests.
- [ ] T082 [P] [US4] Goal: Implement dashboard DTOs; Files likely: `backend/src/main/java/com/ecommerce/dto/admin/DashboardMetricsResponse.java`; Acceptance criteria: DTO exposes order count, paid revenue, product count, customer count, and stock signals without sensitive data; Test requirement: run dashboard controller tests.
- [ ] T083 [US4] Goal: Implement admin order service; Files likely: `backend/src/main/java/com/ecommerce/service/AdminOrderService.java`; Acceptance criteria: service lists all orders, validates status transitions, updates status, and preserves customer visibility; Test requirement: run admin order and status tests.
- [ ] T084 [US4] Goal: Implement dashboard service; Files likely: `backend/src/main/java/com/ecommerce/service/DashboardService.java`; Acceptance criteria: service derives revenue only from paid orders and handles empty data sets; Test requirement: run dashboard service and controller tests.
- [ ] T085 [US4] Goal: Implement admin order controller and OpenAPI docs; Files likely: `backend/src/main/java/com/ecommerce/controller/AdminOrderController.java`; Acceptance criteria: endpoints require admin role, list all orders, update status, return `401`/`403`, and document responses; Test requirement: run admin order controller and OpenAPI tests.
- [ ] T086 [US4] Goal: Implement admin dashboard controller and OpenAPI docs; Files likely: `backend/src/main/java/com/ecommerce/controller/AdminDashboardController.java`; Acceptance criteria: endpoint requires admin role, returns metrics, handles empty states, and documents responses; Test requirement: run dashboard controller and OpenAPI tests.
- [ ] T087 [P] [US4] Goal: Implement frontend admin operations API client; Files likely: `frontend/src/api/adminOperationsApi.js`; Acceptance criteria: client supports all-orders list, status update, dashboard metrics, and normalized errors; Test requirement: run admin operations flow tests.
- [ ] T088 [P] [US4] Goal: Implement admin orders page; Files likely: `frontend/src/pages/AdminOrdersPage.jsx`, `frontend/src/components/admin/AdminOrderTable.jsx`; Acceptance criteria: page shows all orders with customer, snapshots, totals, payment state, order status, and status update controls; Test requirement: run admin operations flow tests.
- [ ] T089 [P] [US4] Goal: Implement admin dashboard page; Files likely: `frontend/src/pages/AdminDashboardPage.jsx`, `frontend/src/components/admin/DashboardMetrics.jsx`; Acceptance criteria: page shows order count, paid revenue, product count, customer count, stock signals, loading state, and empty state; Test requirement: run admin operations flow tests.
- [ ] T090 [US4] Goal: Add US4 audit events and sensitive-data regression checks; Files likely: `backend/src/main/java/com/ecommerce/service/AuditLogService.java`, `backend/src/test/java/com/ecommerce/controller/AdminDashboardControllerTest.java`; Acceptance criteria: admin order status updates and dashboard reads are logged without passwords, full tokens, or sensitive payment-like data; Test requirement: run audit, admin order, and dashboard tests.

**Checkpoint**: Admin order management and dashboard metrics work without
exposing sensitive data.

## Phase 7: Polish and Cross-Cutting Review

**Purpose**: Validate the whole system after desired user stories are complete.

- [X] T091 [P] Goal: Run full backend regression suite; Files likely: `backend/src/test/java/com/ecommerce/**/*.java`; Acceptance criteria: all existing JUnit 5/Mockito tests for setup, auth, authorization, catalog, cart, orders, payments, admin, and OpenAPI pass; Test requirement: run `mvn test` from `backend/`.
- [X] T092 [P] Goal: Run full frontend regression suite; Files likely: `frontend/src/tests/**/*.test.jsx`; Acceptance criteria: all React tests for public, customer, and admin flows pass; Test requirement: run frontend test command.
- [ ] T093 [P] Goal: Review Swagger/OpenAPI coverage; Files likely: `backend/src/main/java/com/ecommerce/config/OpenApiConfig.java`, `backend/src/test/java/com/ecommerce/OpenApiDocumentationTest.java`; Acceptance criteria: every backend route has documented auth, request, response, validation, `401`, and `403` behavior where applicable; Test requirement: run OpenAPI documentation test and compare controllers to docs.
- [ ] T094 [P] Goal: Review security boundaries and sensitive-data redaction; Files likely: `backend/src/main/java/com/ecommerce/config/SecurityConfig.java`, `backend/src/main/java/com/ecommerce/config/JwtAuthenticationFilter.java`, `backend/src/main/java/com/ecommerce/service/AuditLogService.java`; Acceptance criteria: missing tokens return `401`, wrong roles return `403`, ownership is enforced, and logs redact sensitive data; Test requirement: run authz, ownership, and audit tests.
- [X] T095 [P] Goal: Validate customer-facing accessibility and responsive UI polish; Files likely: `frontend/src/components/layout/AppLayout.jsx`, `frontend/src/components/feedback/*.jsx`, `frontend/src/pages/*.jsx`, `frontend/src/styles/global.css`, `docs/manual-e2e-test.md`; Acceptance criteria: forms have labels, focus states are visible, route guards preserve intended destinations, loading/error/empty states are clear, and responsive layouts avoid overlapping page controls; Test requirement: run frontend regression tests, production build, and use the manual E2E checklist for viewport checks.
- [ ] T096 [P] Goal: Validate catalog performance with 1,000 products; Files likely: `backend/src/test/java/com/ecommerce/performance/CatalogPerformanceTest.java`, `backend/src/main/java/com/ecommerce/repository/ProductRepository.java`; Acceptance criteria: at least 95% of search/filter requests return result or no-results state within 2 seconds; Test requirement: run catalog performance test with seeded data.
- [X] T097 Goal: Update final student handoff documentation; Files likely: `README.md`, `docs/manual-e2e-test.md`, `specs/001-fullstack-ecommerce/tasks.md`; Acceptance criteria: docs explain Java 17, Maven, PostgreSQL, Spring Boot run/test commands, frontend commands, mock payment behavior, user roles, manual E2E checks, and out-of-scope items; Test requirement: review docs against `spec.md` and confirm no out-of-scope feature is described as implemented.

## Phase 8: Targeted Extension - Pending Order Management

**Purpose**: Allow customers to manage unpaid orders without changing mock
payment behavior.

- [X] T098 [P] [US2] Goal: Add backend tests for pending-order actions; Files likely: `backend/src/test/java/com/ecommerce/controller/OrderControllerTest.java`, `backend/src/test/java/com/ecommerce/service/OrderServiceTest.java`; Acceptance criteria: tests cover cancel, move items back to cart, current-customer ownership lookup, pending-only rules, cart merge, stock validation, and unchanged payment status; Test requirement: run `mvn "-Dtest=OrderServiceTest,OrderControllerTest" test` from `backend/`.
- [X] T099 [US2] Goal: Implement backend pending-order actions; Files likely: `backend/src/main/java/com/ecommerce/entity/OrderStatus.java`, `backend/src/main/java/com/ecommerce/entity/Order.java`, `backend/src/main/java/com/ecommerce/service/OrderService.java`, `backend/src/main/java/com/ecommerce/controller/OrderController.java`; Acceptance criteria: customer can cancel only their own `PENDING_PAYMENT` order, move only their own `PENDING_PAYMENT` order items back to one active cart, and non-pending orders return a conflict without modifying payment transactions; Test requirement: run backend order tests and full backend regression suite.
- [X] T100 [P] [US2] Goal: Add frontend tests for pending-order actions; Files likely: `frontend/src/tests/api/ordersApi.test.jsx`, `frontend/src/tests/pages/orderPages.test.jsx`; Acceptance criteria: tests cover cancel API call, move-back API call, pending-only button visibility, successful cancellation, cart/order refresh after move-back, and hidden actions for paid orders; Test requirement: run `npm run test:run -- src/tests/api/ordersApi.test.jsx src/tests/pages/orderPages.test.jsx` from `frontend/`.
- [X] T101 [US2] Goal: Implement frontend pending-order actions; Files likely: `frontend/src/api/ordersApi.js`, `frontend/src/api/index.js`, `frontend/src/pages/OrderDetailsPage.jsx`, `frontend/src/components/orders/OrderSummaryPanel.jsx`; Acceptance criteria: order details shows `Cancel Order` and `Move Back To Cart` only for `PENDING_PAYMENT` orders, calls the backend endpoints, shows clear success/error feedback, refreshes order/cart state, and hides payment action once an order is no longer pending; Test requirement: run focused frontend tests and full frontend regression suite.

## Dependencies and Execution Order

### Phase Dependencies

- Phase 1 Setup has no dependency.
- Phase 2 Foundational depends on Phase 1.
- User stories depend on Phase 2.
- User Story 1 is the MVP and should be completed first.
- User Story 2 depends on the customer auth, catalog, and cart flow from US1.
- User Story 3 can start after Phase 2 but must preserve US1 customer visibility and cart rules.
- User Story 4 depends on US2 order/payment data for meaningful order and dashboard behavior.
- Phase 7 depends on whichever user stories are selected for delivery.

### User Story Dependency Graph

```text
Setup -> Foundational -> US1 -> US2 -> US4 -> Polish
                       -> US3 --------^
```

### Parallel Opportunities

- Setup tasks marked `[P]` can run in parallel after T001.
- Foundational package/config tasks marked `[P]` can run in parallel if file ownership is separate.
- Test tasks within each user story can run in parallel before implementation.
- Backend DTO/entity/repository tasks can often run alongside frontend API/page test tasks.
- US3 admin catalog work can proceed after Phase 2 while US2 checkout work is underway, with integration review before polish.

## Parallel Examples

### User Story 1

```text
Student A: T025 auth API tests in backend/src/test/java/com/ecommerce/controller/AuthControllerTest.java
Student B: T026 catalog API tests in backend/src/test/java/com/ecommerce/controller/CatalogControllerTest.java
Student C: T027 cart API tests in backend/src/test/java/com/ecommerce/controller/CartControllerTest.java
Student D: T028 frontend flow tests in frontend/src/tests/integration/customerShoppingFlow.test.jsx
```

### User Story 2

```text
Student A: T052 order entities/repository in backend/src/main/java/com/ecommerce/entity/ and repository/
Student B: T053 payment transaction entity/repository in backend/src/main/java/com/ecommerce/entity/ and repository/
Student C: T059 frontend order/payment clients in frontend/src/api/
Student D: T060 checkout page in frontend/src/pages/CheckoutPage.jsx
```

### User Story 3

```text
Student A: T067 admin category DTOs in backend/src/main/java/com/ecommerce/dto/admin/
Student B: T068 admin product DTOs in backend/src/main/java/com/ecommerce/dto/admin/
Student C: T074 admin products page in frontend/src/pages/AdminProductsPage.jsx
Student D: T075 admin categories page in frontend/src/pages/AdminCategoriesPage.jsx
```

### User Story 4

```text
Student A: T077 admin order API tests in backend/src/test/java/com/ecommerce/controller/AdminOrderControllerTest.java
Student B: T079 dashboard API tests in backend/src/test/java/com/ecommerce/controller/AdminDashboardControllerTest.java
Student C: T088 admin orders page in frontend/src/pages/AdminOrdersPage.jsx
Student D: T089 dashboard page in frontend/src/pages/AdminDashboardPage.jsx
```

## Implementation Strategy

### MVP First

1. Complete Phase 1.
2. Complete Phase 2.
3. Complete Phase 3, User Story 1.
4. Stop and validate the independent customer shopping/cart flow.

### Incremental Delivery

1. Add User Story 1 for registration, login, catalog, product details, and cart.
2. Add User Story 2 for order creation, mock payment, and order history.
3. Add User Story 3 for admin catalog and category management.
4. Add User Story 4 for admin order operations and dashboard metrics.
5. Run Phase 7 checks after each selected story.

## Format Validation

- Every task starts with `- [ ]`.
- Every task has a sequential `T###` ID.
- User story tasks include `[US1]`, `[US2]`, `[US3]`, or `[US4]`.
- Parallelizable tasks include `[P]`.
- Every task includes goal, likely files, acceptance criteria, and test requirement.
- Backend tasks use Java 17, Spring Boot 3, Spring Data JPA, PostgreSQL, Maven, Swagger/OpenAPI, JUnit 5, and Mockito.
