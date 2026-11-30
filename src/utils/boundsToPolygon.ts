import {LngLat, LngLatBounds, PolygonGeometry} from '@yandex/ymaps3-types';

export function boundsToPolygonGeometry(bounds: LngLatBounds): PolygonGeometry {
    const [[x1, y1], [x2, y2]] = bounds;
    const coordinates: LngLat[] = [
        [x1, y1],
        [x2, y1],
        [x2, y2],
        [x1, y2],
        [x1, y1]
    ];

    return {
        type: 'Polygon',
        coordinates: [coordinates]
    };
}
