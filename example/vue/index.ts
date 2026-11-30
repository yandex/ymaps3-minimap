import {LOCATION, MINIMAP_SIZE, MINIMAP_ZOOM_OFFSET} from '../common';

window.map = null;

main();
async function main() {
    const [ymaps3Vue] = await Promise.all([ymaps3.import('@yandex/ymaps3-vuefy'), ymaps3.ready]);
    const vuefy = ymaps3Vue.vuefy.bindTo(Vue);

    const {YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapControls} = vuefy.module(ymaps3);

    const {YMapMiniMap} = vuefy.module(await ymaps3.import('@yandex/ymaps3-minimap'));

    const app = Vue.createApp({
        components: {
            YMap,
            YMapDefaultSchemeLayer,
            YMapDefaultFeaturesLayer,
            YMapControls,
            YMapMiniMap
        },
        setup() {
            const refMap = (ref) => {
                window.map = ref?.entity;
            };
            const collapsed = Vue.ref(false);

            const onCollapsedChange = (value: boolean) => {
                collapsed.value = !value;
            };
            return {MINIMAP_SIZE, MINIMAP_ZOOM_OFFSET, LOCATION, refMap, onCollapsedChange, collapsed};
        },
        template: `
            <YMap :location="LOCATION" :ref="refMap">
                <YMapDefaultSchemeLayer />
                <YMapDefaultFeaturesLayer />
                <YMapControls position="left bottom">
                    <YMapMiniMap :size="MINIMAP_SIZE" :zoomOffset="MINIMAP_ZOOM_OFFSET" :onCollapsedChange="onCollapsedChange" :collapsed="collapsed" />
                </YMapControls>
            </YMap>`
    });
    app.mount('#app');
}
