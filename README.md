# App para restaurante (demo)

Demostración de una app móvil para restaurantes. Se entra con un correo, se ve el menú, se pide por WhatsApp y se suman puntos escaneando un QR.

## Qué incluye

- **Productos:** menú por categorías, con buscador, favoritos, extras y notas.
- **Promociones:** combos con el ahorro calculado.
- **Cuenta:** puntos, premios, cupones y movimientos.
- **Escáner:** lee el QR con la cámara, desde una foto o escribiendo el código.
- **Caja:** pantalla del restaurante para crear el QR de cada compra.

## Prototipos

Se cambia de uno a otro en **Cuenta > Prototipos**. Cada uno tiene su diseño, menú, combos, premios, carrito y puntos.

| Prototipo | Tipo | Enlace directo |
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
| Los otros tres prototipos | `js/prototipos.js` |
| Fotos | `img/<id del plato>.webp` |

## Abrirla en la computadora

No hay que instalar ni compilar nada. Desde esta carpeta:

```
python -m http.server 8123
```

y abre `http://localhost:8123`.

## Límites de la demo

Las cuentas, los puntos y los pedidos se guardan solo en cada teléfono, y el correo no se verifica. Para usarla con clientes reales hace falta un servidor que valide las cuentas y los códigos QR.

## Créditos

- Fotos: [Unsplash](https://unsplash.com/license), recortadas.
- Tipografías: Albert Sans, Zen Maru Gothic, Urbanist y Sofia Sans Extra Condensed, de Google Fonts (OFL).
- QR: [jsQR](https://github.com/cozmo/jsQR) (Apache 2.0) y [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT).
