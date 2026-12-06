import {
  LocationDetails,
  LocationPrediction,
  LocationUtils,
} from './location.utils';

export class GooglePlacesUtils extends LocationUtils {
  private apiKey: string;
  private autocompleteService: any = null;
  private geocoder: any = null;
  private sessionToken: any = null;
  private isInitialized = false;

  constructor(apiKey: string) {
    super();
    this.apiKey = apiKey;
  }

  private async initialize() {
    if (this.isInitialized) return;

    try {
      const scriptId = 'google-maps-script';
      if (!document.getElementById(scriptId)) {
        const script = document.createElement('script');
        script.id = scriptId;
        script.src = `https://maps.googleapis.com/maps/api/js?key=${this.apiKey}&loading=async&libraries=places`;
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);

        await new Promise((resolve, reject) => {
          script.onload = resolve;
          script.onerror = reject;
        });
      }

      const g = window as any;
      this.autocompleteService = new g.google.maps.places.AutocompleteService();
      this.geocoder = new g.google.maps.Geocoder();
      this.sessionToken = new g.google.maps.places.AutocompleteSessionToken();
      this.isInitialized = true;
    } catch (error) {
      console.error('Error initializing Google Maps API:', error);
    }
  }

  private regenerateSessionToken() {
    const g = window as any;
    this.sessionToken = new g.google.maps.places.AutocompleteSessionToken();
  }

  async getAutocompletePredictions(
    input: string,
    options?: {
      locationBias?: { lat: number; lng: number; radius: number };
      types?: string[];
      language?: string;
    },
  ): Promise<LocationPrediction[]> {
    await this.initialize();

    if (!this.autocompleteService || !input || input.trim().length < 2) {
      return [];
    }

    try {
      const g = window as any;
      const request: any = {
        input,
        sessionToken: this.sessionToken || undefined,
        language: options?.language || 'es',
      };

      if (options?.types && options.types.length > 0) {
        request.types = options.types;
      }

      if (options?.locationBias) {
        request.componentRestrictions = {
          strictBounds: false,
          bounds: new g.google.maps.LatLngBounds(
            new g.google.maps.LatLng(
              options.locationBias.lat - options.locationBias.radius / 111000,
              options.locationBias.lng - options.locationBias.radius / 111000,
            ),
            new g.google.maps.LatLng(
              options.locationBias.lat + options.locationBias.radius / 111000,
              options.locationBias.lng + options.locationBias.radius / 111000,
            ),
          ),
        };
      }

      const response =
        await this.autocompleteService.getPlacePredictions(request);

      return (response.predictions || []).map((prediction: any) => ({
        place_id: prediction.place_id,
        description: prediction.description,
        mainText: prediction.main_text || '',
        secondaryText: prediction.secondary_text || undefined,
        types: prediction.types || [],
        lat: undefined,
        lng: undefined,
      }));
    } catch (error) {
      console.error('Error fetching place predictions:', error);
      return [];
    }
  }

  async getPlaceDetails(placeId: string): Promise<LocationDetails | null> {
    await this.initialize();

    if (!this.geocoder) {
      return null;
    }

    try {
      const g = window as any;
      const service = new g.google.maps.places.PlacesService(
        document.createElement('div'),
      );

      const response = await new Promise<any>((resolve, reject) => {
        service.getDetails(
          {
            placeId,
            fields: ['geometry', 'formatted_address'],
            sessionToken: this.sessionToken || undefined,
          },
          (result: any, status: any) => {
            if (
              status === g.google.maps.places.PlacesServiceStatus.OK &&
              result
            ) {
              resolve(result);
            } else {
              reject(new Error(`PlacesService error: ${status}`));
            }
          },
        );
      });

      if (response?.geometry?.location) {
        this.regenerateSessionToken();

        return {
          lat: response.geometry.location.lat(),
          lng: response.geometry.location.lng(),
          formatted_address: response.formatted_address || '',
          placeId: placeId,
        };
      }

      return null;
    } catch (error) {
      console.error('Error fetching place details:', error);
      return null;
    }
  }

  async geocodeAddress(address: string): Promise<LocationDetails | null> {
    await this.initialize();

    if (!this.geocoder) {
      return null;
    }

    try {
      const predictions = await this.getAutocompletePredictions(address);

      if (!predictions || predictions.length === 0) {
        return null;
      }

      const firstPrediction = predictions[0];
      if (!firstPrediction) {
        return null;
      }

      return await this.getPlaceDetails(firstPrediction.placeId);
    } catch (error) {
      console.error('Error geocoding address:', error);
      return null;
    }
  }

  async reverseGeocode(lat: number, lng: number): Promise<string | null> {
    await this.initialize();

    if (!this.geocoder) {
      return null;
    }

    try {
      const g = window as any;
      const response = await this.geocoder.geocode({
        location: new g.google.maps.LatLng(lat, lng),
      });

      if (response.results && response.results.length > 0) {
        return response.results[0].formatted_address || null;
      }

      return null;
    } catch (error) {
      console.error('Error reverse geocoding:', error);
      return null;
    }
  }

  isAvailable(): boolean {
    return this.isInitialized && !!this.autocompleteService;
  }
}
