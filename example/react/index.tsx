import {LOCATION, MINIMAP_SIZE, MINIMAP_ZOOM_OFFSET} from '../common';

window.map = null;

main();
async function main() {
    const [ymaps3React] = await Promise.all([ymaps3.import('@yandex/ymaps3-reactify'), ymaps3.ready]);
    const reactify = ymaps3React.reactify.bindTo(React, ReactDOM);

    const {YMap, YMapDefaultSchemeLayer, YMapDefaultFeaturesLayer, YMapControls} = reactify.module(ymaps3);

    const {useState} = React;

    const {YMapMiniMap} = reactify.module(await ymaps3.import('@yandex/ymaps3-minimap'));

    ReactDOM.render(
        <React.StrictMode>
            <App />
        </React.StrictMode>,
        document.getElementById('app')
    );

    function App() {
        const [collapsed, setCollapsed] = useState(false);

        const onCollapsedChange = (value: boolean) => {
            setCollapsed(!value);
        };

        return (
            <YMap location={LOCATION} ref={(x) => (map = x)}>
                <YMapDefaultSchemeLayer />

                <YMapDefaultFeaturesLayer />

                <YMapControls position="left bottom">
                    <YMapMiniMap
                        collapsed={collapsed}
                        onCollapsedChange={onCollapsedChange}
                        size={MINIMAP_SIZE}
                        zoomOffset={MINIMAP_ZOOM_OFFSET}
                    />
                </YMapControls>
            </YMap>
        );
    }
}
