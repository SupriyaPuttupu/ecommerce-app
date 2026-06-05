create table if not exists carts (
    id bigserial primary key,
    customer_id bigint not null references users(id),
    active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create unique index if not exists ux_carts_one_active_per_customer
    on carts (customer_id)
    where active = true;

create table if not exists cart_items (
    id bigserial primary key,
    cart_id bigint not null references carts(id) on delete cascade,
    product_id bigint not null references products(id),
    quantity integer not null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint ck_cart_items_quantity_positive check (quantity > 0)
);

create unique index if not exists ux_cart_items_cart_product
    on cart_items (cart_id, product_id);
