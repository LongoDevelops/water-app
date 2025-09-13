import { API_BASE_URL } from '../config/api';

export interface Boat {
  id: string;
  name: string;
  type: 'kayak' | 'sailboat' | 'motorboat' | 'yacht' | 'jet_ski' | 'fishing_boat';
  length: number;
  beam: number;
  draft: number;
  fuelCapacity: number;
  maxSpeed: number;
  year: number;
  make: string;
  model: string;
  registrationNumber?: string;
  isActive: boolean;
}

export interface UserPreferences {
  boatType: string;
  skillLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  preferredActivities: string[];
  waterwayTypes: string[];
  safetySettings: {
    hazardAlerts: boolean;
    weatherAlerts: boolean;
    emergencyContacts: boolean;
    locationSharing: boolean;
  };
  socialSettings: {
    showOnMap: boolean;
    allowFriendRequests: boolean;
    eventNotifications: boolean;
  };
  navigationSettings: {
    voiceGuidance: boolean;
    autoReroute: boolean;
    speedAlerts: boolean;
    depthAlerts: boolean;
  };
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  profileImage?: string;
  bio?: string;
  location?: {
    latitude: number;
    longitude: number;
    city: string;
    state: string;
    country: string;
  };
  joinDate: number;
  totalTrips: number;
  totalDistance: number;
  totalTime: number;
  achievements: string[];
  level: number;
  experience: number;
  boats: Boat[];
  preferences: UserPreferences;
  emergencyContacts: Array<{
    id: string;
    name: string;
    phone: string;
    relationship: string;
    isPrimary: boolean;
  }>;
}

class UserService {
  private baseUrl = `${API_BASE_URL}/user`;

  async getUserProfile(): Promise<UserProfile> {
    try {
      const response = await fetch(`${this.baseUrl}/profile`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch user profile');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching user profile');
    }
  }

  async updateUserProfile(profileData: Partial<UserProfile>): Promise<UserProfile> {
    try {
      const response = await fetch(`${this.baseUrl}/profile`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(profileData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update user profile');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while updating user profile');
    }
  }

  async uploadProfileImage(imageUri: string): Promise<string> {
    try {
      const formData = new FormData();
      formData.append('image', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'profile.jpg',
      } as any);

      const response = await fetch(`${this.baseUrl}/profile/image`, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to upload profile image');
      }

      const data = await response.json();
      return data.imageUrl;
    } catch (error: any) {
      throw new Error(error.message || 'Network error while uploading profile image');
    }
  }

  async addBoat(boatData: Omit<Boat, 'id'>): Promise<Boat> {
    try {
      const response = await fetch(`${this.baseUrl}/boats`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(boatData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to add boat');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while adding boat');
    }
  }

  async updateBoat(boat: Boat): Promise<Boat> {
    try {
      const response = await fetch(`${this.baseUrl}/boats/${boat.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(boat),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update boat');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while updating boat');
    }
  }

  async deleteBoat(boatId: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/boats/${boatId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to delete boat');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Network error while deleting boat');
    }
  }

  async getBoats(): Promise<Boat[]> {
    try {
      const response = await fetch(`${this.baseUrl}/boats`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch boats');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching boats');
    }
  }

  async updatePreferences(preferences: Partial<UserPreferences>): Promise<UserPreferences> {
    try {
      const response = await fetch(`${this.baseUrl}/preferences`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(preferences),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update preferences');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while updating preferences');
    }
  }

  async getPreferences(): Promise<UserPreferences> {
    try {
      const response = await fetch(`${this.baseUrl}/preferences`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch preferences');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching preferences');
    }
  }

  async updateUserStats(stats: {
    totalTrips?: number;
    totalDistance?: number;
    totalTime?: number;
    experience?: number;
  }): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/stats`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(stats),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update user stats');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while updating user stats');
    }
  }

  async getUserStats(): Promise<{
    totalTrips: number;
    totalDistance: number;
    totalTime: number;
    experience: number;
    level: number;
    achievements: string[];
  }> {
    try {
      const response = await fetch(`${this.baseUrl}/stats`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch user stats');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching user stats');
    }
  }

  async getBoatingHistory(): Promise<Array<{
    id: string;
    startTime: number;
    endTime: number;
    startLocation: { latitude: number; longitude: number };
    endLocation: { latitude: number; longitude: number };
    distance: number;
    duration: number;
    boatId: string;
    route?: Array<{ latitude: number; longitude: number }>;
  }>> {
    try {
      const response = await fetch(`${this.baseUrl}/boating-history`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch boating history');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching boating history');
    }
  }

  async addBoatingTrip(tripData: {
    startTime: number;
    endTime: number;
    startLocation: { latitude: number; longitude: number };
    endLocation: { latitude: number; longitude: number };
    distance: number;
    boatId: string;
    route?: Array<{ latitude: number; longitude: number }>;
  }): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/boating-trips`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(tripData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to add boating trip');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while adding boating trip');
    }
  }

  async getEmergencyContacts(): Promise<Array<{
    id: string;
    name: string;
    phone: string;
    relationship: string;
    isPrimary: boolean;
  }>> {
    try {
      const response = await fetch(`${this.baseUrl}/emergency-contacts`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch emergency contacts');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching emergency contacts');
    }
  }

  async addEmergencyContact(contact: {
    name: string;
    phone: string;
    relationship: string;
    isPrimary: boolean;
  }): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/emergency-contacts`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contact),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to add emergency contact');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while adding emergency contact');
    }
  }

  async updateEmergencyContact(contactId: string, contact: {
    name: string;
    phone: string;
    relationship: string;
    isPrimary: boolean;
  }): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/emergency-contacts/${contactId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contact),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update emergency contact');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while updating emergency contact');
    }
  }

  async deleteEmergencyContact(contactId: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/emergency-contacts/${contactId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to delete emergency contact');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Network error while deleting emergency contact');
    }
  }

  async deleteAccount(): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/account`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to delete account');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Network error while deleting account');
    }
  }

  async exportUserData(): Promise<{
    profile: UserProfile;
    boats: Boat[];
    preferences: UserPreferences;
    boatingHistory: any[];
    emergencyContacts: any[];
  }> {
    try {
      const response = await fetch(`${this.baseUrl}/export-data`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to export user data');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while exporting user data');
    }
  }
}

export const userService = new UserService();
