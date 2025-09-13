import { API_BASE_URL } from '../config/api';

export interface BoatEvent {
  id: string;
  title: string;
  description: string;
  location: {
    latitude: number;
    longitude: number;
    name: string;
  };
  startTime: number;
  endTime: number;
  type: 'regatta' | 'fishing' | 'party' | 'meetup' | 'race';
  organizer: {
    id: string;
    name: string;
    profileImage?: string;
  };
  attendees: Array<{
    id: string;
    name: string;
    profileImage?: string;
  }>;
  maxAttendees?: number;
  isPrivate: boolean;
}

export interface FishingSpot {
  id: string;
  name: string;
  location: {
    latitude: number;
    longitude: number;
  };
  fishTypes: string[];
  bestTimes: string[];
  difficulty: 'easy' | 'medium' | 'hard';
  rating: number;
  reviews: Array<{
    id: string;
    userId: string;
    rating: number;
    comment: string;
    timestamp: number;
  }>;
  recentCatches: Array<{
    id: string;
    fishType: string;
    size: string;
    timestamp: number;
    userId: string;
  }>;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  points: number;
  unlockedAt?: number;
  progress?: number;
  maxProgress?: number;
}

class SocialService {
  private baseUrl = `${API_BASE_URL}/social`;

  async getEvents(location: { latitude: number; longitude: number }): Promise<BoatEvent[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/events?lat=${location.latitude}&lng=${location.longitude}&radius=50000`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch events');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching events');
    }
  }

  async createEvent(eventData: Omit<BoatEvent, 'id' | 'attendees'>): Promise<BoatEvent> {
    try {
      const response = await fetch(`${this.baseUrl}/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(eventData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create event');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while creating event');
    }
  }

  async joinEvent(eventId: string): Promise<BoatEvent> {
    try {
      const response = await fetch(`${this.baseUrl}/events/${eventId}/join`, {
        method: 'POST',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to join event');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while joining event');
    }
  }

  async leaveEvent(eventId: string): Promise<BoatEvent> {
    try {
      const response = await fetch(`${this.baseUrl}/events/${eventId}/leave`, {
        method: 'POST',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to leave event');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while leaving event');
    }
  }

  async getFishingSpots(location: { latitude: number; longitude: number }): Promise<FishingSpot[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/fishing-spots?lat=${location.latitude}&lng=${location.longitude}&radius=50000`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch fishing spots');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching fishing spots');
    }
  }

  async reportCatch(catchData: {
    spotId: string;
    fishType: string;
    size: string;
  }): Promise<FishingSpot> {
    try {
      const response = await fetch(`${this.baseUrl}/fishing-spots/${catchData.spotId}/catches`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fishType: catchData.fishType,
          size: catchData.size,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to report catch');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while reporting catch');
    }
  }

  async getAchievements(): Promise<Achievement[]> {
    try {
      const response = await fetch(`${this.baseUrl}/achievements`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch achievements');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching achievements');
    }
  }

  async getLeaderboard(): Promise<Array<{
    userId: string;
    name: string;
    profileImage?: string;
    points: number;
    rank: number;
  }>> {
    try {
      const response = await fetch(`${this.baseUrl}/leaderboard`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch leaderboard');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching leaderboard');
    }
  }

  async addFriend(userId: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/friends`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to add friend');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Network error while adding friend');
    }
  }

  async removeFriend(userId: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/friends/${userId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to remove friend');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Network error while removing friend');
    }
  }

  async getFriends(): Promise<Array<{
    id: string;
    name: string;
    profileImage?: string;
    isOnline: boolean;
    lastSeen: number;
    currentLocation?: {
      latitude: number;
      longitude: number;
    };
  }>> {
    try {
      const response = await fetch(`${this.baseUrl}/friends`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch friends');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching friends');
    }
  }

  async shareLocation(share: boolean): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/share-location`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ share }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update location sharing');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Network error while updating location sharing');
    }
  }

  async getNearbyBoaters(location: { latitude: number; longitude: number }): Promise<Array<{
    id: string;
    name: string;
    profileImage?: string;
    boatType: string;
    distance: number;
    isOnline: boolean;
  }>> {
    try {
      const response = await fetch(
        `${this.baseUrl}/nearby-boaters?lat=${location.latitude}&lng=${location.longitude}&radius=10000`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch nearby boaters');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching nearby boaters');
    }
  }

  async reportEvent(eventId: string, reason: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/events/${eventId}/report`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reason }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to report event');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Network error while reporting event');
    }
  }

  async blockUser(userId: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/block-user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to block user');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Network error while blocking user');
    }
  }
}

export const socialService = new SocialService();
