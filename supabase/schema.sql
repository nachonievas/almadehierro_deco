-- =====================================================================
-- Alma de Hierro Deco · Tienda (catálogo, stock y pedidos)
-- Pegá TODO este archivo en Supabase → SQL Editor → Run.
-- Después corré supabase/seed.sql para cargar los productos actuales.
-- =====================================================================

-- ---------- Productos ----------
create table if not exists products (
  id          text primary key,                 -- slug, ej "porta-vela"
  name        text not null,
  description text not null default '',
  category    text not null default 'Deco',
  images      text[] not null default '{}',     -- la primera es la portada
  featured    boolean not null default false,   -- "Ideal para regalar"
  active      boolean not null default true,    -- false = oculto en la tienda
  sort        int not null default 0,
  created_at  timestamptz not null default now()
);

-- ---------- Variantes (cada una con su precio y su stock) ----------
create table if not exists variants (
  id          uuid primary key default gen_random_uuid(),
  product_id  text not null references products(id) on delete cascade,
  label       text,                              -- "Grande", "Chica"... null = única
  cash        int  not null check (cash >= 0),   -- precio EFECTIVO (lista = +10%)
  stock       int  not null default 0 check (stock >= 0),
  sort        int  not null default 0
);
create index if not exists variants_product_idx on variants(product_id);

-- ---------- Ajustes de la tienda ----------
create table if not exists settings (
  id               int primary key default 1 check (id = 1),
  shipping_enabled boolean not null default true,
  shipping_cost    int not null default 0,       -- envío fijo en Córdoba Capital
  pickup_note      text not null default 'Retiro sin cargo en nuestro taller (Córdoba). Te pasamos la dirección por WhatsApp.'
);
insert into settings (id) values (1) on conflict (id) do nothing;

-- ---------- Pedidos ----------
create table if not exists orders (
  id            bigint generated always as identity primary key,  -- N° de pedido
  created_at    timestamptz not null default now(),
  customer_name text not null,
  phone         text not null,
  delivery      text not null check (delivery in ('retiro','envio')),
  address       text,
  notes         text,
  payment       text not null check (payment in ('efectivo','lista')),
  shipping_cost int not null default 0,
  subtotal      int not null default 0,
  total         int not null default 0,
  status        text not null default 'pendiente'
                check (status in ('pendiente','confirmado','entregado','cancelado'))
);

create table if not exists order_items (
  id            bigint generated always as identity primary key,
  order_id      bigint not null references orders(id) on delete cascade,
  product_id    text,
  variant_id    uuid references variants(id) on delete set null,
  product_name  text not null,
  variant_label text,
  unit_price    int not null,
  qty           int not null check (qty > 0)
);
create index if not exists order_items_order_idx on order_items(order_id);

-- ---------- Seguridad ----------
-- Todo el acceso se hace desde el servidor de Next.js con la service_role key.
-- Con RLS activado y SIN políticas, nadie puede leer ni escribir con la anon key.
alter table products    enable row level security;
alter table variants    enable row level security;
alter table settings    enable row level security;
alter table orders      enable row level security;
alter table order_items enable row level security;

-- ---------- Crear pedido (descuenta stock de forma atómica) ----------
-- p = { customer_name, phone, delivery, address, notes, payment,
--       items: [{ variant_id, qty }] }
create or replace function create_order(p jsonb) returns bigint
language plpgsql as $$
declare
  o_id   bigint;
  it     jsonb;
  v      record;
  q      int;
  price  int;
  sub    int := 0;
  ship   int := 0;
  s      record;
begin
  select * into s from settings where id = 1;

  if p->>'delivery' = 'envio' then
    if not s.shipping_enabled then
      raise exception 'ENVIO_NO_DISPONIBLE';
    end if;
    ship := s.shipping_cost;
  end if;

  insert into orders (customer_name, phone, delivery, address, notes, payment, shipping_cost)
  values (p->>'customer_name', p->>'phone', p->>'delivery', p->>'address', p->>'notes', p->>'payment', ship)
  returning id into o_id;

  for it in select * from jsonb_array_elements(p->'items') loop
    q := (it->>'qty')::int;
    if q is null or q < 1 or q > 99 then
      raise exception 'CANTIDAD_INVALIDA';
    end if;

    select va.id, va.label, va.cash, va.stock, pr.id as pid, pr.name as pname, pr.active
      into v
      from variants va join products pr on pr.id = va.product_id
     where va.id = (it->>'variant_id')::uuid
       for update of va;

    if not found or not v.active then
      raise exception 'NO_DISPONIBLE:%', it->>'variant_id';
    end if;
    if v.stock < q then
      raise exception 'SIN_STOCK:%:%', v.id, v.stock;
    end if;

    update variants set stock = stock - q where id = v.id;

    price := case when p->>'payment' = 'efectivo' then v.cash
                  else round(v.cash * 1.1)::int end;

    insert into order_items (order_id, product_id, variant_id, product_name, variant_label, unit_price, qty)
    values (o_id, v.pid, v.id, v.pname, v.label, price, q);

    sub := sub + price * q;
  end loop;

  if sub = 0 then
    raise exception 'CARRITO_VACIO';
  end if;

  update orders set subtotal = sub, total = sub + ship where id = o_id;
  return o_id;
end $$;

-- ---------- Cancelar pedido (devuelve el stock) ----------
create or replace function cancel_order(o bigint) returns void
language plpgsql as $$
begin
  if exists (select 1 from orders where id = o and status <> 'cancelado') then
    update variants va
       set stock = va.stock + oi.qty
      from order_items oi
     where oi.order_id = o and oi.variant_id = va.id;
    update orders set status = 'cancelado' where id = o;
  end if;
end $$;

-- Solo el servidor (service_role) puede ejecutar estas funciones.
revoke execute on function create_order(jsonb) from public, anon, authenticated;
revoke execute on function cancel_order(bigint) from public, anon, authenticated;

-- ---------- Fotos ----------
-- Bucket público para las fotos de productos (lectura pública, escritura solo servidor).
insert into storage.buckets (id, name, public)
values ('productos', 'productos', true)
on conflict (id) do nothing;

-- ---------- Permisos para el servidor ----------
-- Algunos proyectos nuevos de Supabase no dan permisos automáticos sobre tablas nuevas.
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on function create_order(jsonb) to service_role;
grant execute on function cancel_order(bigint) to service_role;
