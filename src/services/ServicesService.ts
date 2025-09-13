import { API_BASE_URL } from '../config/api';

export interface Dock {
  id: string;
  name: string;
  location: {
    latitude: number;
    longitude: number;
    address: string;
  };
  type: 'marina' | 'public_dock' | 'private_dock' | 'anchor_point';
  facilities: string[];
  pricing: {
    hourly?: number;
    daily?: number;
    weekly?: number;
    monthly?: number;
  };
  availability: Array<{
    date: string;
    timeSlots: Array<{
      start: string;
      end: string;
      available: boolean;
    }>;
  }>;
  ratings: Array<{
    userId: string;
    rating: number;
    comment: string;
    timestamp: number;
  }>;
  averageRating: number;
  totalReviews: number;
}

export interface Service {
  id: string;
  name: string;
  type: 'fuel_delivery' | 'maintenance' | 'cleaning' | 'water_taxi' | 'towing' | 'rental';
  provider: {
    id: string;
    name: string;
    phone: string;
    email: string;
    rating: number;
  };
  location: {
    latitude: number;
    longitude: number;
    serviceRadius: number;
  };
  pricing: {
    basePrice: number;
    priceUnit: 'hour' | 'day' | 'service' | 'per_mile';
    additionalFees?: Array<{
      name: string;
      amount: number;
    }>;
  };
  availability: Array<{
    day: string;
    startTime: string;
    endTime: string;
  }>;
  description: string;
  images: string[];
  isAvailable: boolean;
}

export interface Booking {
  id: string;
  serviceId: string;
  serviceType: 'dock' | 'service';
  startTime: number;
  endTime: number;
  location: {
    latitude: number;
    longitude: number;
  };
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  totalCost: number;
  notes?: string;
  createdAt: number;
  updatedAt: number;
}

class ServicesService {
  private baseUrl = `${API_BASE_URL}/services`;

  async getNearbyDocks(location: { latitude: number; longitude: number; radius?: number }): Promise<Dock[]> {
    try {
      const radius = location.radius || 50000; // Default 50km radius
      const response = await fetch(
        `${this.baseUrl}/docks?lat=${location.latitude}&lng=${location.longitude}&radius=${radius}`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch nearby docks');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching nearby docks');
    }
  }

  async getNearbyServices(location: { latitude: number; longitude: number; radius?: number }): Promise<Service[]> {
    try {
      const radius = location.radius || 50000; // Default 50km radius
      const response = await fetch(
        `${this.baseUrl}?lat=${location.latitude}&lng=${location.longitude}&radius=${radius}`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch nearby services');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching nearby services');
    }
  }

  async getDockDetails(dockId: string): Promise<Dock> {
    try {
      const response = await fetch(`${this.baseUrl}/docks/${dockId}`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch dock details');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching dock details');
    }
  }

  async getServiceDetails(serviceId: string): Promise<Service> {
    try {
      const response = await fetch(`${this.baseUrl}/${serviceId}`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch service details');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching service details');
    }
  }

  async bookDock(bookingData: {
    dockId: string;
    startTime: number;
    endTime: number;
    notes?: string;
  }): Promise<Booking> {
    try {
      const response = await fetch(`${this.baseUrl}/docks/${bookingData.dockId}/book`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          startTime: bookingData.startTime,
          endTime: bookingData.endTime,
          notes: bookingData.notes,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to book dock');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while booking dock');
    }
  }

  async bookService(bookingData: {
    serviceId: string;
    startTime: number;
    endTime: number;
    location: { latitude: number; longitude: number };
    notes?: string;
  }): Promise<Booking> {
    try {
      const response = await fetch(`${this.baseUrl}/${bookingData.serviceId}/book`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          startTime: bookingData.startTime,
          endTime: bookingData.endTime,
          location: bookingData.location,
          notes: bookingData.notes,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to book service');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while booking service');
    }
  }

  async getBookings(): Promise<Booking[]> {
    try {
      const response = await fetch(`${this.baseUrl}/bookings`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch bookings');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching bookings');
    }
  }

  async getBookingDetails(bookingId: string): Promise<Booking> {
    try {
      const response = await fetch(`${this.baseUrl}/bookings/${bookingId}`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch booking details');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching booking details');
    }
  }

  async cancelBooking(bookingId: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/bookings/${bookingId}/cancel`, {
        method: 'POST',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to cancel booking');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Network error while cancelling booking');
    }
  }

  async rescheduleBooking(bookingId: string, newStartTime: number, newEndTime: number): Promise<Booking> {
    try {
      const response = await fetch(`${this.baseUrl}/bookings/${bookingId}/reschedule`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          startTime: newStartTime,
          endTime: newEndTime,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to reschedule booking');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while rescheduling booking');
    }
  }

  async rateService(ratingData: {
    serviceId: string;
    serviceType: 'dock' | 'service';
    rating: number;
    comment: string;
  }): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/rate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(ratingData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to rate service');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while rating service');
    }
  }

  async getServiceAvailability(serviceId: string, date: string): Promise<Array<{
    start: string;
    end: string;
    available: boolean;
    price?: number;
  }>> {
    try {
      const response = await fetch(
        `${this.baseUrl}/${serviceId}/availability?date=${date}`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch service availability');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching service availability');
    }
  }

  async getDockAvailability(dockId: string, date: string): Promise<Array<{
    start: string;
    end: string;
    available: boolean;
    price?: number;
  }>> {
    try {
      const response = await fetch(
        `${this.baseUrl}/docks/${dockId}/availability?date=${date}`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch dock availability');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching dock availability');
    }
  }

  async requestFuelDelivery(location: { latitude: number; longitude: number }, fuelAmount: number): Promise<Booking> {
    try {
      const response = await fetch(`${this.baseUrl}/fuel-delivery/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          location,
          fuelAmount,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to request fuel delivery');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while requesting fuel delivery');
    }
  }

  async requestTowingService(location: { latitude: number; longitude: number }, description: string): Promise<Booking> {
    try {
      const response = await fetch(`${this.baseUrl}/towing/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          location,
          description,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to request towing service');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while requesting towing service');
    }
  }

  async getServiceCategories(): Promise<Array<{
    id: string;
    name: string;
    icon: string;
    description: string;
  }>> {
    try {
      const response = await fetch(`${this.baseUrl}/categories`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch service categories');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching service categories');
    }
  }

  async searchServices(query: string, location: { latitude: number; longitude: number }): Promise<Service[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/search?q=${encodeURIComponent(query)}&lat=${location.latitude}&lng=${location.longitude}`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to search services');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while searching services');
    }
  }
}

export const servicesService = new ServicesService();
