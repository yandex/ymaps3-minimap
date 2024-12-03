# ymaps3-minimap package

---

Yandex JS API package

[![npm version](https://badge.fury.io/js/ymaps3-minimap.svg)](https://badge.fury.io/js/ymaps3-minimap)
[![npm](https://img.shields.io/npm/dm/ymaps3-minimap.svg)](https://www.npmjs.com/package/ymaps3-minimap)

## How use

The package is located in the `dist` folder:

- `dist/types` TypeScript types
- `dist/esm` es6 modules for direct connection in your project
- `dist/index.js` Yandex JS Module

Recommended use `YMapButtonExample` as usual npm package:

```sh
npm i ymaps3-minimap
```

and dynamic import

```js
await ymaps3.ready;

// ...

const {YMapButtonExample} = await import('ymaps3-minimap');

// ...

map.addChild(new YMapButtonExample(props));
```

### Usage without npm

You can use CDN with module loading handler in JS API on your page.

Just use `ymaps3.import`:

```js
const pkg = await ymaps3.import('ymaps3-minimap');
```

By default `ymaps3.import` can load self modules.
If you want also load your package, should register cdn:

```js
ymaps3.import.registerCdn('https://cdn.jsdelivr.net/npm/{package}', 'ymaps3-minimap@latest');
```
