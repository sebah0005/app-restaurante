# App para restaurante (demo)

Demostración de una app móvil para restaurantes. Tiene dos partes que se comunican: la **app de pedidos** (`index.html`), que usa el cliente, y el **panel del restaurante** (`panel.html`), que usa el personal.

## Qué incluye

- **Productos:** menú por categorías, con buscador, favoritos, extras y notas.
- **Promociones:** combos con el ahorro calculado.
- **Cuenta:** puntos, premios, cupones y movimientos.
- **Escáner:** lee el QR con la cámara, desde una foto o escribiendo el código.
- **Caja:** pantalla del restaurante para crear el QR de cada compra.
- **Pedido en vivo:** el cliente ve si está recibido, en preparación o listo, y sus puntos se suman solos al terminar.

## Panel del restaurante

Se abre en `panel.html` o desde **Cuenta > Panel**. Sirve para las cuatro versiones.

- **Pedidos:** abiertos, en preparación y terminados, con el reloj de cada uno, en cuántos minutos se hizo y cuánto costó.
- **Vender:** tomar pedidos en mesa o para llevar.
- **Inventario:** cada venta descuenta los insumos de la receta; avisa qué falta y arma la lista de compra.
- **Recetas:** cuánto gasta cada plato y para cuántos alcanza. Si no alcanza, la app lo muestra agotado.
- **Facturas:** se crean solas con número consecutivo, se cobran e imprimen. Son comprobantes internos, **no facturas fiscales**.

### Conectar varios aparatos

Sin configurar nada, la app y el panel se comunican dentro del **mismo navegador**. Para que los pedidos lleguen desde cualquier teléfono:

1. Crea un proyecto en [Supabase](https://supabase.com), aparte de los que ya uses.
2. En **SQL Editor**, pega todo `nube.sql` y toca **Run**.
3. En **Project Settings > API Keys** copia la clave *publishable* (nunca la *secret*) y la dirección del proyecto.
4. Ponlas en `js/config.js`, en `nube: { url, clave }`, y sube el cambio.
5. En el panel, **Ajustes > Conectar teléfonos** muestra el QR para los clientes y el enlace para otra pantalla del restaurante.

## Versiones

Se cambia de una a otra en **Cuenta > Versiones**. Cada una tiene su diseño, menú, combos, premios, carrito y puntos.

| Versión | Tipo | Enlace directo |
| --- | --- | --- |
| Casa Nueve | Restaurante variado | `?p=casa` |
| Nami | Cocina asiática | `?p=nami` |
| Café Bruma | Cafetería | `?p=cafe` |
| Leña 12 | Parrilla | `?p=lena` |

## Personalizarla

| Qué | Dónde |
| --- | --- |
| Nombre y color de Casa Nueve, WhatsApp, reglas de puntos | `js/config.js` |
| Platos, precios, extras y combos de Casa Nueve | `js/menu.js` |
| Las otras tres versiones | `js/prototipos.js` |
| Insumos, costos y recetas | `js/recetas.js` (o desde el panel) |
| Fotos | `img/<id del plato>.webp` |

## Abrirla en la computadora

No hay que instalar ni compilar nada. Desde esta carpeta:

```
python -m http.server 8123
```

y abre `http://localhost:8123`.

## Límites de la demo

Las cuentas y los puntos se guardan solo en cada teléfono, y el correo no se verifica. Los costos y las recetas son de ejemplo. El panel anota cómo pagó el cliente, pero no cobra. Para usarla con clientes reales hace falta validar cuentas y puntos en el servidor, usuarios para el personal y facturación electrónica autorizada.

## Créditos

- Fotos: [Unsplash](https://unsplash.com/license), recortadas.
- Tipografías: Albert Sans, Zen Maru Gothic, Urbanist y Sofia Sans Extra Condensed, de Google Fonts (OFL).
- QR: [jsQR](https://github.com/cozmo/jsQR) (Apache 2.0) y [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT).
