import type {YMapLocationRequest} from '@yandex/ymaps3-types';

ymaps3.import.loaders.unshift(async (pkg) => {
    if (!pkg.startsWith('@yandex/ymaps3-minimap')) {
        return;
    }

    if (location.href.includes('localhost')) {
        await ymaps3.import.script(`/dist/index.js`);
    } else {
        await ymaps3.import.script(`https://unpkg.com/${pkg}/dist/index.js`);
    }

    return window['@yandex/ymaps3-minimap'];
});

export const LOCATION: YMapLocationRequest = {
    center: [37.629, 55.7521],
    zoom: 13
};
export const MINIMAP_SIZE = [200, 200];
export const MINIMAP_ZOOM_OFFSET = 5;
