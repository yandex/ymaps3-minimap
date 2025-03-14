import type {
    DomDetach,
    DrawingStyle,
    LngLat,
    YMap,
    YMapCameraRequest,
    YMapCenterLocation,
    YMapControls,
    YMapFeature,
    YMapListener,
    YMapLocationRequest,
    YMapZoomLocation
} from '@yandex/ymaps3-types';
import {CustomVuefyOptions} from '@yandex/ymaps3-types/modules/vuefy';
import {boundsToPolygonGeometry} from '../utils/boundsToPolygon';
import './index.css';

export interface YMapMiniMapProps {
    /** Size of the mini-map. */
    size?: [number, number];
    /** Difference in zoom levels between the overview map and the main map. */
    zoomOffset?: number;
    /** Zoom range of the mini-map. Can be used to fix the zoom level. */
    zoomRange?: {min: number; max: number};
    /** Display the boundaries of the main map's visible area on the mini-map. */
    showBounds?: boolean;
    /** Ability to control the main map through the mini-map interface. Moving the mini-map will move the main map. */
    controllable?: boolean;
    /** State of the mini-map: collapsed or expanded. */
    collapsed?: boolean;
    /** Show control for collapsing/expanding the mini-map. */
    showCollapsedControl?: boolean;
    /** Style for rendering the polygon of the main map's visible area boundaries on the mini-map. */
    boundsDrawingStyle?: DrawingStyle;
    /** Fixed center and zoom level of the mini-map, if required. */
    location?: YMapLocationRequest;
    /** Collapse button control click. */
    onCollapsedChange?: (collapse: boolean) => void;
    /** Mini-map camera, if required. By default, the mini-map camera matches the main map's camera. */
    camera?: YMapCameraRequest;
}

const defaultProps = Object.freeze({
    size: [128, 90],
    zoomOffset: 5,
    showBounds: true,
    collapsed: false,
    showCollapsedControl: true,
    controllable: true,
    boundsDrawingStyle: {
        stroke: [
            {
                color: '#cccccc',
                width: 1,
                opacity: 1
            }
        ],
        fill: '#ffffff',
        fillOpacity: 0.1
    }
});

type DefaultProps = typeof defaultProps;

export class YMapMiniMap extends ymaps3.YMapGroupEntity<YMapMiniMapProps, DefaultProps> {
    static [ymaps3.optionsKeyVuefy]: CustomVuefyOptions<YMapMiniMap> = {
        props: [
            'size',
            'zoomOffset',
            'showBounds',
            'collapsed',
            'showCollapsedControl',
            'controllable',
            'boundsDrawingStyle',
            'onCollapsedChange'
        ]
    };
    static defaultProps = defaultProps;

    private _minimap: YMap;
    private _boundsFeature: YMapFeature;
    private _button: HTMLButtonElement;
    private _controls: YMapControls;
    private _container: HTMLElement;
    private _minimapListener: YMapListener;
    private _mapListener: YMapListener;
    private _detachDom: DomDetach;

    private _minimapUpdating: boolean = false;
    private _mapUpdating: boolean = false;

    constructor(props: YMapMiniMapProps) {
        super(props);

        this._container = document.createElement('div');
        this._container.classList.add('ymaps3--minimap');
        this._container.style.width = '64px';
        this._container.style.height = '64px';

        this._minimap = new ymaps3.YMap(this._container, {
            showScaleInCopyrights: false,
            location: {
                center: [0, 0],
                zoom: 1
            },
            zoomRange: props.zoomRange
        });

        this._minimap.addChild(new ymaps3.YMapDefaultSchemeLayer({}));
        this._minimap.addChild(new ymaps3.YMapDefaultFeaturesLayer({}));
    }

    private _setLocation() {
        if (this._props.location) {
            this._minimap.setLocation(this._props.location);
        } else {
            this._minimap.setLocation({
                zoom: this.root.zoom - this._props.zoomOffset,
                center: this.root.center as LngLat
            });
        }
    }

    private _setCamera() {
        const camera = this._props.camera || {
            tilt: this.root.tilt,
            azimuth: this.root.azimuth
        };
        this._minimap.setCamera(camera);
    }

    private _setSize() {
        if (this._props.collapsed) {
            this._container.style.width = '64px';
            this._container.style.height = '64px';
        } else {
            this._container.style.width = `${this._props.size[0]}px`;
            this._container.style.height = `${this._props.size[1]}px`;
        }
    }

    private _onMapUpdate() {
        if (!this._minimapUpdating) {
            this._mapUpdating = true;
            this._setLocation();
            this._updateBoundsFeature();
            this._mapUpdating = false;
        }
    }

    private _createCollapseButton() {
        const button = document.createElement('button');
        button.type = 'button';
        button.classList.add('ymaps3--minimap-button');
        button.classList.toggle('ymaps3--minimap-button_collapsed', this._props.collapsed);
        button.onclick = () => this._props.onCollapsedChange(this._props.collapsed);
        return button;
    }

    private _updateCollapseButton() {
        this._button.classList.toggle('ymaps3--minimap-button_collapsed', this._props.collapsed);
        this._button.onclick = () => this._props.onCollapsedChange(this._props.collapsed);
    }

    private _createCollapsedControl() {
        const controls = new ymaps3.YMapControls({position: 'top right'}, [
            new ymaps3.YMapControl({transparent: true}, this._button)
        ]);
        return controls;
    }

    private _updateCollapsedControl(oldProps: YMapMiniMapProps) {
        if (this._controls) {
            if (this._props.collapsed) {
                this._controls.update({position: 'bottom left'});
            } else {
                this._controls.update({position: 'top right'});
            }
        }

        if (oldProps.showCollapsedControl && !this._props.showCollapsedControl) {
            this._minimap.removeChild(this._controls);
        } else if (!oldProps.showCollapsedControl && this._props.showCollapsedControl) {
            this._minimap.addChild(this._controls);
        }
    }

    private _createBoundsFeature() {
        const geometry = boundsToPolygonGeometry(this.root.bounds);
        const feature = new ymaps3.YMapFeature({
            geometry,
            style: this._props.boundsDrawingStyle
        });

        if (this._props.showBounds) {
            this._minimap.addChild(feature);
        }
        return feature;
    }

    private _updateBoundsFeature(oldProps?: YMapMiniMapProps) {
        if (this._boundsFeature) {
            const geometry = boundsToPolygonGeometry(this.root.bounds);
            this._boundsFeature.update({geometry, style: this._props.boundsDrawingStyle});
        }

        if (oldProps?.showBounds) {
            this._minimap.removeChild(this._boundsFeature);
        } else if (oldProps && !oldProps.showBounds && this._props.showBounds) {
            this._minimap.addChild(this._boundsFeature);
        }
    }

    private _createMinimapListener() {
        const listener = new ymaps3.YMapListener({
            onUpdate: (object) => {
                if (!this._mapUpdating) {
                    this._minimapUpdating = true;
                    const zoom = (object.location as YMapZoomLocation).zoom + this._props.zoomOffset;
                    this.root.setLocation({
                        center: (object.location as YMapCenterLocation).center,
                        zoom
                    });
                    this._updateBoundsFeature();
                    this._minimapUpdating = false;
                }
            }
        });
        return listener;
    }

    private _updateMinimapListener(oldProps: YMapMiniMapProps) {
        if (this._minimapListener) {
            if (oldProps.controllable && !this._props.controllable) {
                this._minimap.removeChild(this._minimapListener);
            } else if (!oldProps.controllable && this._props.controllable) {
                this._minimap.addChild(this._minimapListener);
            }
        }
    }

    protected override _onAttach(): void {
        this._setLocation();

        this._setSize();

        this._setCamera();

        this._boundsFeature = this._createBoundsFeature();

        if (this._props.showBounds) {
            this._minimap.addChild(this._boundsFeature);
        }

        this._button = this._createCollapseButton();

        this._controls = this._createCollapsedControl();

        if (this._props.showCollapsedControl) {
            this._minimap.addChild(this._controls);
        }

        this._minimapListener = this._createMinimapListener();

        if (this._props.controllable) {
            this._minimap.addChild(this._minimapListener);
        }

        this._mapListener = new ymaps3.YMapListener({
            onUpdate: () => this._onMapUpdate(),
            onResize: () => this._onMapUpdate(),
        });
        this.addChild(this._mapListener);

        this._detachDom = ymaps3.useDomContext(this, this._container, null);
    }

    protected override _onUpdate(props: Partial<YMapMiniMapProps>, oldProps: YMapMiniMapProps): void {
        this._setLocation();

        this._setSize();

        this._setCamera();

        this._updateBoundsFeature(oldProps);

        this._updateCollapseButton();

        this._updateCollapsedControl(oldProps);

        this._updateMinimapListener(oldProps);
    }

    protected override _onDetach(): void {
        this._detachDom?.();
        this._detachDom = null;
        this._minimap = null;
        this._boundsFeature = null;
        this._button = null;
        this._controls = null;
        this._container = null;
        this._minimapListener = null;
    }
}
