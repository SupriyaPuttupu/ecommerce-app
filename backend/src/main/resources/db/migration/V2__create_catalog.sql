create table if not exists categories (
    id bigserial primary key,
    name varchar(120) not null,
    description varchar(500),
    active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create unique index if not exists ux_categories_name_lower
    on categories (lower(name));

create table if not exists products (
    id bigserial primary key,
    name varchar(160) not null,
    description varchar(2000) not null,
    category_id bigint not null references categories(id),
    price numeric(12, 2) not null,
    stock_quantity integer not null default 0,
    image_url varchar(1000) not null,
    active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    constraint ck_products_price_positive check (price >= 0.01),
    constraint ck_products_stock_nonnegative check (stock_quantity >= 0)
);

create index if not exists ix_products_active_category
    on products (active, category_id);

create index if not exists ix_products_price
    on products (price);
