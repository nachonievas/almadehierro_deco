# Tienda online · carrito, stock y panel

## Cómo funciona

1. El cliente agrega productos al **carrito**. Si un producto tiene variantes, primero elige cuál.
2. En **/checkout** carga sus datos y elige:
   - **Entrega:** retiro en el taller o envío en Córdoba Capital.
   - **Pago:** efectivo (10% OFF) o transferencia / Mercado Pago (precio de lista).
3. Al confirmar, el pedido **se guarda y descuenta el stock**. Después el cliente pasa a WhatsApp con el número de pedido y el detalle.
4. En **/admin** se ven los pedidos y se manejan así:
   - **Confirmar pago** → **Marcar entregado**.
   - **Cancelar** devuelve el stock.
   - En **Productos y stock** se edita el stock, el precio, las fotos y las variantes, y se crean productos nuevos.

## Puesta en marcha (una sola vez)

1. Creá un proyecto gratis en https://supabase.com.
2. En **SQL Editor** pegá y ejecutá `supabase/schema.sql`. Después pegá y ejecutá `supabase/seed.sql`, que carga los productos actuales con **stock 5** por variante (ajustalo en el panel).
3. En **Project Settings → API** copiá la **Project URL** y la clave **service_role**.
4. En **Vercel → Settings → Environment Variables** cargá estas variables (ver `.env.example`) y volvé a publicar:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_PASSWORD`: la contraseña del panel.
   - `ADMIN_SECRET`: una cadena aleatoria larga. Podés generarla con `openssl rand -base64 32`.
5. Entrá a `https://almadehierrodeco.vercel.app/admin` con la contraseña.

Si las variables de Supabase no están cargadas, la tienda funciona igual con el catálogo de `src/data/products.ts`: el carrito y el pedido por WhatsApp andan, pero no hay control de stock ni se guardan los pedidos.

## Notas

- Una vez conectada la base de datos, los productos se editan **en el panel**, no en `src/data/products.ts`.
- La tienda puede tardar hasta un minuto en mostrar los cambios de stock que hagas en el panel. Al confirmar un pedido se vuelve a controlar el stock real, así que nunca se vende de más.
- Los pedidos "pendientes" reservan el stock. Si el cliente no paga, cancelá el pedido para liberarlo.
