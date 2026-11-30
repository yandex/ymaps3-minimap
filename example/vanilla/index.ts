import {LOCATION, MINIMAP_SIZE, MINIMAP_ZOOM_OFFSET} from '../common';
window.map = null;

main();
async function main() {
    await ymaps3.ready;
    const {YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapControls} = ymaps3;

    const {YMapMiniMap} = await ymaps3.import('@yandex/ymaps3-minimap');

    let collapsed = false;

    map = new YMap(document.getElementById('app'), {location: LOCATION});

    map.addChild(new YMapDefaultSchemeLayer({}));
    map.addChild(new YMapDefaultFeaturesLayer({}));

    const onCollapsedChange = (value: boolean) => {
        collapsed = !value;
        minimap.update({collapsed});
    };

    const minimap = new YMapMiniMap({
        size: MINIMAP_SIZE,
        zoomOffset: MINIMAP_ZOOM_OFFSET,
        collapsed,
        onCollapsedChange
    });
    map.addChild(new YMapControls({position: 'left bottom'}).addChild(minimap));
}
