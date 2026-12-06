import {
  LocationDetails,
  LocationPrediction,
  LocationUtils,
} from './location.utils';

export class NominatimUtils extends LocationUtils {
  private baseUrl = 'https://nominatim.openstreetmap.org';
  private userAgent = 'SIRES-Frontend/1.0';
  private defaultLanguage = 'es';

  constructor() {
    super();
  }

  async getAutocompletePredictions(
    input: string,
    options?: {
      locationBias?: { lat: number; lng: number; radius: number };
      countryCode?: string;
      language?: string;
    },
  ): Promise<LocationPrediction[]> {
    if (!input || input.trim().length < 2) {
      return [];
    }

    try {
      const params = new URLSearchParams({
        q: input,
        format: 'json',
        addressdetails: '1',
        limit: '10',
      });

      if (options?.language) {
        params.append('accept-language', options.language);
      } else {
        params.append('accept-language', this.defaultLanguage);
      }

      if (options?.countryCode) {
        params.append('countrycodes', options.countryCode.toLowerCase());
      }

      if (options?.locationBias) {
        const { lat, lng, radius } = options.locationBias;
        const radiusDeg = radius / 111000; // Convert meters to degrees
        const viewbox = [
          lng - radiusDeg,
          lat - radiusDeg,
          lng + radiusDeg,
          lat + radiusDeg,
        ].join(',');
        params.append('viewbox', viewbox);
        params.append('bounded', '0');
      }

      const response = await fetch(
        `${this.baseUrl}/search?${params.toString()}`,
        {
          headers: {
            'User-Agent': this.userAgent,
          },
        },
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const results = await response.json();

      return results.map((result: any) => ({
        place_id: result.place_id,
        display_name: result.display_name,
        main_text: this.getMainText(result),
        secondary_text: this.getSecondaryText(result),
        type: result.type,
        lat: parseFloat(result.lat),
        lng: parseFloat(result.lon),
      }));
    } catch (error) {
      console.error('Error fetching place predictions from Nominatim:', error);
      return [];
    }
  }

  async getPlaceDetails(placeId: string): Promise<LocationDetails | null> {
    try {
      const params = new URLSearchParams({
        osm_id: placeId.toString(),
        format: 'json',
        addressdetails: '1',
      });

      const response = await fetch(
        `${this.baseUrl}/lookup?${params.toString()}`,
        {
          headers: {
            'User-Agent': this.userAgent,
          },
        },
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const results = await response.json();
      if (!results || results.length === 0) {
        return null;
      }

      const result = results[0];
      return {
        lat: parseFloat(result.lat),
        lng: parseFloat(result.lon),
        formatted_address: result.display_name,
        placeId: result.place_id,
      };
    } catch (error) {
      console.error('Error fetching place details from Nominatim:', error);
      return null;
    }
  }

  async geocodeAddress(
    address: string,
    options?: {
      countryCode?: string;
      language?: string;
    },
  ): Promise<LocationDetails | null> {
    try {
      const autocompleteOptions: {
        countryCode?: string;
        language?: string;
      } = {};

      if (options?.countryCode) {
        autocompleteOptions.countryCode = options.countryCode;
      }
      if (options?.language) {
        autocompleteOptions.language = options.language;
      }

      const predictions = await this.getAutocompletePredictions(
        address,
        autocompleteOptions,
      );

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
    try {
      const params = new URLSearchParams({
        lat: lat.toString(),
        lon: lng.toString(),
        format: 'json',
        zoom: '18',
        addressdetails: '1',
      });

      params.append('accept-language', this.defaultLanguage);

      const response = await fetch(
        `${this.baseUrl}/reverse?${params.toString()}`,
        {
          headers: {
            'User-Agent': this.userAgent,
          },
        },
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      return result.display_name || null;
    } catch (error) {
      console.error('Error reverse geocoding:', error);
      return null;
    }
  }

  private getMainText(result: any): string {
    // Try to extract the most relevant part of the display name
    const displayName = result.display_name || '';
    const parts = displayName.split(',');
    return parts[0]?.trim() || displayName;
  }

  private getSecondaryText(result: any): string | undefined {
    // Get the address parts after the main text
    const displayName = result.display_name || '';
    const parts = displayName.split(',');
    if (parts.length > 1) {
      return parts.slice(1).join(',').trim();
    }
    return undefined;
  }

  isAvailable(): boolean {
    // Nominatim is always available (it's a public API)
    return true;
  }
}
