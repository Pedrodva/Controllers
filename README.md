# LicenseShop

Tienda web de licencias de software construida con el patrón **App → Controller → Type**, en HTML, CSS y JavaScript puro (módulos ES).

## Estructura

```
index.html
style.css
data/licenses.json            34 licencias (11 programas ficticios, varias versiones cada uno)
resources/icons/              un icono SVG por programa
scripts/
  app.js                      App: carga datos, decide qué secciones se pintan y en qué orden
  controllers/
    licenseController.js      LicenseController: renderFeatured / renderOffers / renderLatest / renderAll
    cartController.js         CartController: carrito (extra), guardado en localStorage
  types/license.js            License: render(parent) y buy()
  utils/dom.js                utilidades de DOM y formato de precio
```

## Funcionalidades

- **Destacados**, **Ofertas** (ordenadas por descuento), **Últimas versiones** (la más reciente de cada software) y **Catálogo** en orden aleatorio.
- Filtros del catálogo: categoría, software, precio máximo, solo ofertas y ordenación.
- Buscador en la cabecera, carrito de compra, tema claro/oscuro y ventana con la clave al comprar.

## Ejecutar

Al usar módulos ES y `fetch`, hay que abrirla desde un servidor local (no con doble clic):

```
npx http-server -p 8080
```

y visitar <http://localhost:8080>. Los programas y las claves son ficticios.
