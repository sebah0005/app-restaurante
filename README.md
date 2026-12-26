# App para restaurante (demo)

Demostración de una app móvil para restaurantes. Se entra con un correo, se ve el menú, se pide por WhatsApp y se suman puntos escaneando un QR.

## Qué incluye

- **Productos:** 53 platos en 10 categorías, con buscador, favoritos, extras y notas.
- **Promociones:** 8 combos con el ahorro calculado.
- **Cuenta:** puntos, premios, cupones y movimientos.
- **Escáner:** lee el QR con la cámara, desde una foto o escribiendo el código.
- **Caja:** pantalla del restaurante para crear el QR de cada compra.

## Personalizarla

| Qué | Dónde |
| --- | --- |
| Nombre, color, WhatsApp, reglas de puntos y premios | `js/config.js` |
| Platos, precios, extras y combos | `js/menu.js` |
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
- Tipografía: [Albert Sans](https://fonts.google.com/specimen/Albert+Sans) (OFL).
- QR: [jsQR](https://github.com/cozmo/jsQR) (Apache 2.0) y [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT).
