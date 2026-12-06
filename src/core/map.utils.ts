import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import { fromLonLat, toLonLat } from 'ol/proj.js';
import OSM from 'ol/source/OSM';
import BaseLayer from 'ol/layer/Base';
import { Feature, Overlay } from 'ol';
import { Point } from 'ol/geom';
import Style from 'ol/style/Style';
import Icon from 'ol/style/Icon';
import VectorLayer from 'ol/layer/Vector';
import VectorSource from 'ol/source/Vector';

const DEFAULT_ZOOM = 18;

export interface Coords {
  lat: number;
  long: number;
  obj: any;
}

export interface Marker {
  coords: Coords;
  image: string;
}

export class MapUtils {
  private map: Map | null;
  private layer: BaseLayer | null;
  private selectionLayer: BaseLayer | null;
  private extraMarkersLayer: BaseLayer | null;
  private editionLayer: BaseLayer | null;
  private onSelection: Function | null;
  private overlay: Overlay | null;

  constructor() {
    this.map = null;
    this.layer = null;
    this.selectionLayer = null;
    this.extraMarkersLayer = null;
    this.editionLayer = null;
    this.onSelection = null;
    this.overlay = null;
  }

  setOverlay(target: string) {
    const container = document.getElementById(target);

    if (container) {
      const overlay = new Overlay({
        element: container,
        autoPan: {
          animation: {
            duration: 250,
          },
        },
      });

      this.map?.addOverlay(overlay);
      this.map?.on('singleclick', (evt) => {
        const feature = this.map?.forEachFeatureAtPixel(evt.pixel, (f) => f, {
          layerFilter: (l) =>
            l === this.selectionLayer || l === this.extraMarkersLayer,
        });

        if (feature) {
          if (this.onSelection) {
            const featureObj = feature.get('obj');
            this.onSelection(featureObj);
          }

          // Mostramos el overlay asignado
          const coordinate = evt.coordinate;
          overlay.setPosition(coordinate);
        } else {
          // Ocultamos el overlay
          overlay.setPosition(undefined);
        }
      });
    }
  }

  drawMap(target: string, center: Coords, zoom: number) {
    if (!this.map) {
      const view = new View({
        center: fromLonLat([center.long, center.lat]),
        zoom: !zoom ? DEFAULT_ZOOM : zoom,
      });

      this.layer = new TileLayer({
        source: new OSM({
          attributions: '',
        }),
      });

      this.layer.setVisible(true);

      const newMap = new Map({
        controls: [],
        target: target,
        layers: [this.layer],
        view: view,
      });

      this.map = newMap;

      // Procesamiento de clicks solo en capas de selección ó extramarkers
      newMap.on('singleclick', (evt) => {
        const feature = newMap.forEachFeatureAtPixel(evt.pixel, (f) => f, {
          layerFilter: (l) =>
            l === this.selectionLayer || l === this.extraMarkersLayer,
        });

        if (feature) {
          if (this.onSelection) {
            const featureObj = feature.get('obj');
            this.onSelection(featureObj);
          }
        }
      });
    } else {
      this.map.setTarget(target + 'fake!!');
      this.map.setTarget(target);
    }
  }

  setSelection(coords: Coords[], image: string) {
    const features = [] as Feature[];

    coords.forEach((c) => {
      const locationFeature = new Feature({
        geometry: new Point(fromLonLat([c.long, c.lat])),
      });

      locationFeature.set('obj', c.obj);
      locationFeature.setStyle(
        new Style({
          image: new Icon({
            crossOrigin: 'anonymous',
            src: image,
            width: 40,
          }),
        }),
      );

      features.push(locationFeature);
    });
    const markerLayer = new VectorLayer({
      source: new VectorSource({
        features: features,
      }),
    });
    this.selectionLayer = markerLayer;
  }

  addExtraMarkers(markers: Marker[]) {
    const features = [] as Feature[];
    markers.forEach((m) => {
      const coords = m.coords;
      const locationFeature = new Feature({
        geometry: new Point(fromLonLat([coords.long, coords.lat])),
      });
      locationFeature.set('obj', coords.obj);
      locationFeature.setStyle(
        new Style({
          image: new Icon({
            crossOrigin: 'anonymous',
            src: m.image,
            width: 40,
          }),
        }),
      );

      features.push(locationFeature);
    });

    const newLayer = new VectorLayer({
      source: new VectorSource({
        features: features,
      }),
    });

    this.extraMarkersLayer = newLayer;

    this.map?.addLayer(newLayer as BaseLayer);
  }

  createEditor(coords: Coords) {
    const locationFeature = new Feature({
      geometry: new Point(fromLonLat([coords.long, coords.lat])),
    });

    locationFeature.setStyle(
      new Style({
        image: new Icon({
          crossOrigin: 'anonymous',
          src: 'icons/circle.svg',
          width: 200,
          color: 'grey',
        }),
      }),
    );

    const editionLayer = new VectorLayer({
      source: new VectorSource({
        features: [locationFeature],
      }),
    });

    this.editionLayer = editionLayer;
  }

  clearSelection() {
    this.map?.removeLayer(this.selectionLayer as BaseLayer);
  }

  enableSelection() {
    this.map?.addLayer(this.selectionLayer as BaseLayer);
  }

  enableEditor() {
    this.map?.addLayer(this.editionLayer as BaseLayer);
  }

  clearEditor() {
    this.map?.removeLayer(this.editionLayer as BaseLayer);
  }

  clearMarkers() {
    this.map?.removeLayer(this.extraMarkersLayer as BaseLayer);
  }

  centerOn(coords: Coords) {
    //console.info('center on', coords);
    this.map?.getView().setCenter(fromLonLat([coords.long, coords.lat]));
  }

  getCenter(): Coords | null {
    const center = this.map?.getView().getCenter();

    if (center) {
      const longLat = toLonLat(center);
      return { lat: longLat[1], long: longLat[0] } as Coords;
    }

    return null;
  }

  setOnSelection(f: Function) {
    this.onSelection = f;
  }
}
