import { API_BASE_URL } from '../config/api';

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  isPrimary: boolean;
}

export interface EmergencyReport {
  id: string;
  type: 'sos' | 'medical' | 'mechanical' | 'weather' | 'other';
  location: {
    latitude: number;
    longitude: number;
  };
  description: string;
  timestamp: number;
  status: 'pending' | 'responded' | 'resolved';
  responders: Array<{
    id: string;
    name: string;
    type: 'coast_guard' | 'nearby_boater' | 'marina' | 'emergency_services';
    estimatedArrival: number;
  }>;
}

export interface SafetyTip {
  id: string;
  title: string;
  description: string;
  category: 'weather' | 'navigation' | 'equipment' | 'emergency' | 'general';
  waterwayType: 'lake' | 'river' | 'ocean' | 'all';
  skillLevel: 'beginner' | 'intermediate' | 'advanced' | 'all';
}

class SafetyService {
  private baseUrl = `${API_BASE_URL}/safety`;

  async sendSOS(location: { latitude: number; longitude: number }): Promise<EmergencyReport> {
    try {
      const response = await fetch(`${this.baseUrl}/sos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'sos',
          location,
          description: 'Emergency SOS signal sent from Water App',
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to send SOS');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while sending SOS');
    }
  }

  async getEmergencyContacts(): Promise<EmergencyContact[]> {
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

  async addEmergencyContact(contact: Omit<EmergencyContact, 'id'>): Promise<EmergencyContact> {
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

  async updateEmergencyContact(contact: EmergencyContact): Promise<EmergencyContact> {
    try {
      const response = await fetch(`${this.baseUrl}/emergency-contacts/${contact.id}`, {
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

  async getSafetyTips(params: {
    waterwayType?: string;
    skillLevel?: string;
    category?: string;
  }): Promise<SafetyTip[]> {
    try {
      const queryParams = new URLSearchParams();
      if (params.waterwayType) queryParams.append('waterwayType', params.waterwayType);
      if (params.skillLevel) queryParams.append('skillLevel', params.skillLevel);
      if (params.category) queryParams.append('category', params.category);

      const response = await fetch(`${this.baseUrl}/safety-tips?${queryParams.toString()}`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch safety tips');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching safety tips');
    }
  }

  async reportEmergency(report: Omit<EmergencyReport, 'id' | 'timestamp' | 'status' | 'responders'>): Promise<EmergencyReport> {
    try {
      const response = await fetch(`${this.baseUrl}/emergencies`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(report),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to report emergency');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while reporting emergency');
    }
  }

  async getEmergencyReports(): Promise<EmergencyReport[]> {
    try {
      const response = await fetch(`${this.baseUrl}/emergencies`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch emergency reports');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching emergency reports');
    }
  }

  async updateEmergencyReport(reportId: string, status: string): Promise<EmergencyReport> {
    try {
      const response = await fetch(`${this.baseUrl}/emergencies/${reportId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to update emergency report');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while updating emergency report');
    }
  }

  async getWeatherAlerts(location: { latitude: number; longitude: number }): Promise<Array<{
    id: string;
    type: string;
    severity: string;
    description: string;
    startTime: number;
    endTime: number;
    location: { latitude: number; longitude: number };
    radius: number;
  }>> {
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

  async getCoastGuardContacts(location: { latitude: number; longitude: number }): Promise<Array<{
    name: string;
    phone: string;
    frequency: string;
    distance: number;
  }>> {
    try {
      const response = await fetch(
        `${this.baseUrl}/coast-guard-contacts?lat=${location.latitude}&lng=${location.longitude}`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch coast guard contacts');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching coast guard contacts');
    }
  }

  async getMarinaEmergencyServices(location: { latitude: number; longitude: number }): Promise<Array<{
    name: string;
    phone: string;
    services: string[];
    distance: number;
    isAvailable: boolean;
  }>> {
    try {
      const response = await fetch(
        `${this.baseUrl}/marina-emergency-services?lat=${location.latitude}&lng=${location.longitude}`
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch marina emergency services');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching marina emergency services');
    }
  }

  async sendEmergencyNotification(
    contactId: string,
    message: string,
    location: { latitude: number; longitude: number }
  ): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/emergency-notification`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contactId,
          message,
          location,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to send emergency notification');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Network error while sending emergency notification');
    }
  }

  async getSafetyChecklist(boatType: string): Promise<Array<{
    id: string;
    category: string;
    items: Array<{
      id: string;
      name: string;
      description: string;
      isRequired: boolean;
    }>;
  }>> {
    try {
      const response = await fetch(`${this.baseUrl}/safety-checklist?boatType=${boatType}`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to fetch safety checklist');
      }

      return await response.json();
    } catch (error: any) {
      throw new Error(error.message || 'Network error while fetching safety checklist');
    }
  }

  async reportSafetyViolation(violation: {
    type: string;
    location: { latitude: number; longitude: number };
    description: string;
    evidence?: string[];
  }): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/safety-violations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(violation),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to report safety violation');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Network error while reporting safety violation');
    }
  }
}

export const safetyService = new SafetyService();
