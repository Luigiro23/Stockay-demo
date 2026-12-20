# Stockay

Prototipo navegable de Stockay, armado a partir de las plantillas de diseño de `templates/`.
Se ve igual que los diseños, usa datos de ejemplo y se puede abrir desde un teléfono en la red local.

## Requisitos

- [Node.js](https://nodejs.org/) 18 o superior (incluye `npx`).

## Regenerar las pantallas

`templates/` es la fuente de verdad y no se edita a mano. Las pantallas del prototipo se generan a partir de ahí:

```bash
node prototype/build.mjs
```

Copia las 7 plantillas a `prototype/screens/` con nombres sin espacios y les inyecta la capa de navegación (`prototype/proto.js`). Hay que volver a ejecutarlo cada vez que se exporten plantillas nuevas.

El mapa de pantallas y enlaces está en `prototype/routes.js`.

## Servir el prototipo

```bash
npx serve prototype
```

Abre en el navegador la dirección `Local` que imprime `serve` (por ejemplo, `http://localhost:3000`). La raíz lleva a la pantalla de bienvenida (0.1 First launch).

## Abrirlo desde el teléfono

1. Conecta el teléfono a la **misma red WiFi** que la computadora.
2. Con `npx serve prototype` en marcha, busca la línea **On Your Network** que imprime `serve` (por ejemplo, `http://192.168.1.50:3000`).
3. Abre esa dirección en el navegador del teléfono.

En el teléfono la app ocupa todo el ancho de la pantalla y el botón o gesto "atrás" vuelve a la pantalla anterior. En escritorio se ve centrada dentro del marco de teléfono.

Si el teléfono no carga la página, revisa que el firewall de la computadora permita conexiones entrantes a Node.js en redes privadas.
