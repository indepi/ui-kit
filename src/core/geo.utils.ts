import { Geolocation } from '@capacitor/geolocation';

export class GeoUtils {
  async getCurrentLocation() {
    try {
      const position = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
      });

      return {
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      };
    } catch (error) {
      console.error('unable to get geolocation', error);
    }
  }
}
