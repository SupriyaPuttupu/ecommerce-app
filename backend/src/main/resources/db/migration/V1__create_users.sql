create table if not exists users (
    id bigserial primary key,
    email varchar(320) not null,
    username varchar(80),
    password_hash varchar(100) not null,
    role varchar(30) not null,
    active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create unique index if not exists ux_users_email_lower
    on users (lower(email));

create unique index if not exists ux_users_username_lower
    on users (lower(username))
    where username is not null;
