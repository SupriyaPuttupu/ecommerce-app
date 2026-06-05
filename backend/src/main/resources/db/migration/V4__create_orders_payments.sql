create table if not exists orders (
    id bigserial primary key,
    customer_id bigint not null references users(id),
    status varchar(40) not null,
    payment_status varchar(40) not null,
    total_amount numeric(12, 2) not null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint ck_orders_total_nonnegative check (total_amount >= 0)
);

create index if not exists ix_orders_customer_created
    on orders (customer_id, created_at desc);

create table if not exists order_items (
    id bigserial primary key,
    order_id bigint not null references orders(id) on delete cascade,
    product_id bigint not null references products(id),
    product_name varchar(160) not null,
    category_name varchar(120) not null,
    unit_price numeric(12, 2) not null,
    quantity integer not null,
    line_total numeric(12, 2) not null,
    image_url varchar(1000) not null,
    created_at timestamptz not null default now(),
    constraint ck_order_items_unit_price_positive check (unit_price >= 0.01),
    constraint ck_order_items_quantity_positive check (quantity > 0),
    constraint ck_order_items_line_total_nonnegative check (line_total >= 0)
);

create index if not exists ix_order_items_order
    on order_items (order_id);

create table if not exists payment_transactions (
    id bigserial primary key,
    order_id bigint not null references orders(id),
    transaction_id varchar(80) not null unique,
    status varchar(40) not null,
    amount numeric(12, 2) not null,
    failure_reason varchar(500),
    created_at timestamptz not null default now(),
    constraint ck_payment_transactions_amount_nonnegative check (amount >= 0)
);

create index if not exists ix_payment_transactions_order
    on payment_transactions (order_id);
