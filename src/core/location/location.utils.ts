export interface LocationPrediction {
  placeId: string;
  description: string;
  mainText: string;
  secondaryText: string | undefined;
  types: string[];
  lat?: number;
  lng?: number;
}

export interface LocationDetails {
  lat: number;
  lng: number;
  formatted_address: string;
  placeId: string;
}

export abstract class LocationUtils {
  abstract getAutocompletePredictions(
    input: string,
    options?: {
      locationBias?: { lat: number; lng: number; radius: number };
      types?: string[];
      language?: string;
    },
  ): Promise<LocationPrediction[]>;

  abstract getPlaceDetails(placeId: string): Promise<LocationDetails | null>;
  abstract geocodeAddress(address: string): Promise<LocationDetails | null>;
  abstract reverseGeocode(lat: number, lng: number): Promise<string | null>;
}
