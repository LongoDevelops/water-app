import Geolocation from 'react-native-geolocation-service';
import { API_BASE_URL } from '../config/api';

export interface Location {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp: number;
}

export interface Route {
  id: string;
  start: Location;
  end: Location;
  waypoints: Location[];
  distance: number;
  estimatedTime: number;
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  weatherConditions: string[];
  hazards: any[];
  fuelRequired: number;
}

export interface Hazard {
  id: string;
  type: 'debris' | 'shallow' | 'storm' | 'traffic' | 'construction';
  severity: 'low' | 'medium' | 'high' | 'critical';
  location: Location;
  description: string;
  reportedBy: string;
  timestamp: number;
  verified: boolean;
}

export interface WeatherAlert {
  id: string;
  type: 'storm' | 'high_wind' | 'fog' | 'ice' | 'flood';
  severity: 'low' | 'medium' | 'high' | 'critical';
  location: Location;
  radius: number;
  description: string;
  startTime: number;
  endTime: number;
}

class NavigationService {
  private baseUrl = `${API_BASE_URL}/navigation`;

  async getCurrentLocation(): Promise<Location> {
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: position.timestamp,
          });
        },
        (error) => {
          reject(new Error(error.message || 'Failed to get current location'));
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
        }
      );
    });
  }

  async calculateRoute(params: {
    start: Location;
    end: Location;
    preferences?: any;
  }): Promise<Route> {
    try {
      const response = await fetch(`${this.baseUrl}/route`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Route calculation failed');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error during route calculation');
    }
  }

  async reportHazard(hazard: Omit<Hazard, 'id' | 'timestamp' | 'verified'>): Promise<Hazard> {
    try {
      const response = await fetch(`${this.baseUrl}/hazards`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(hazard),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Hazard reporting failed');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error during hazard reporting');
    }
  }

  async getHazards(location: Location): Promise<Hazard[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/hazards?lat=${location.latitude}&lng=${location.longitude}&radius=50000`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch hazards');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching hazards');
    }
  }

  async getWeatherAlerts(location: Location): Promise<WeatherAlert[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/weather-alerts?lat=${location.latitude}&lng=${location.longitude}`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch weather alerts');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching weather alerts');
    }
  }

  async getTideData(location: Location, date?: Date): Promise<any> {
    try {
      const dateParam = date ? `&date=${date.toISOString()}` : '';
      const response = await fetch(
        `${this.baseUrl}/tide-data?lat=${location.latitude}&lng=${location.longitude}${dateParam}`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch tide data');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching tide data');
    }
  }

  async getWaterDepth(location: Location): Promise<number> {
    try {
      const response = await fetch(
        `${this.baseUrl}/water-depth?lat=${location.latitude}&lng=${location.longitude}`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch water depth');
      }

      const data = await response.json();
      return data.depth;
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching water depth');
    }
  }

  async getNearbyBoats(location: Location, radius: number = 5000): Promise<any[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/nearby-boats?lat=${location.latitude}&lng=${location.longitude}&radius=${radius}`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch nearby boats');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching nearby boats');
    }
  }

  async getTrafficConditions(location: Location): Promise<any> {
    try {
      const response = await fetch(
        `${this.baseUrl}/traffic?lat=${location.latitude}&lng=${location.longitude}`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch traffic conditions');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching traffic conditions');
    }
  }

  async getRecommendedRoutes(location: Location, preferences: any): Promise<Route[]> {
    try {
      const response = await fetch(`${this.baseUrl}/recommended-routes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          location,
          preferences,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to get recommended routes');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while getting recommended routes');
    }
  }

  // Utility functions
  calculateDistance(point1: Location, point2: Location): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRad(point2.latitude - point1.latitude);
    const dLon = this.toRad(point2.longitude - point1.longitude);
    const lat1 = this.toRad(point1.latitude);
    const lat2 = this.toRad(point2.latitude);

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  calculateBearing(point1: Location, point2: Location): number {
    const dLon = this.toRad(point2.longitude - point1.longitude);
    const lat1 = this.toRad(point1.latitude);
    const lat2 = this.toRad(point2.latitude);

    const y = Math.sin(dLon) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);

    let bearing = Math.atan2(y, x);
    bearing = bearing * (180 / Math.PI);
    bearing = (bearing + 360) % 360;

    return bearing;
  }

  formatDistance(distance: number): string {
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m`;
    }
    return `${distance.toFixed(1)}km`;
  }

  formatDuration(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  }
}

export const navigationService = new NavigationService();
