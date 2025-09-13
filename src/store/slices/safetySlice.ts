import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { safetyService } from '../../services/SafetyService';

interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  isPrimary: boolean;
}

interface EmergencyReport {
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

interface SafetyTip {
  id: string;
  title: string;
  description: string;
  category: 'weather' | 'navigation' | 'equipment' | 'emergency' | 'general';
  waterwayType: 'lake' | 'river' | 'ocean' | 'all';
  skillLevel: 'beginner' | 'intermediate' | 'advanced' | 'all';
}

interface SafetyState {
  emergencyContacts: EmergencyContact[];
  emergencyReports: EmergencyReport[];
  safetyTips: SafetyTip[];
  isEmergencyMode: boolean;
  lastSOSSent: number | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: SafetyState = {
  emergencyContacts: [],
  emergencyReports: [],
  safetyTips: [],
  isEmergencyMode: false,
  lastSOSSent: null,
  isLoading: false,
  error: null,
};

// Async thunks
export const sendSOS = createAsyncThunk(
  'safety/sendSOS',
  async (location: { latitude: number; longitude: number }, { rejectWithValue }) => {
    try {
      const emergencyReport = await safetyService.sendSOS(location);
      return emergencyReport;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const getEmergencyContacts = createAsyncThunk(
  'safety/getEmergencyContacts',
  async (_, { rejectWithValue }) => {
    try {
      const contacts = await safetyService.getEmergencyContacts();
      return contacts;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const addEmergencyContact = createAsyncThunk(
  'safety/addEmergencyContact',
  async (contact: Omit<EmergencyContact, 'id'>, { rejectWithValue }) => {
    try {
      const newContact = await safetyService.addEmergencyContact(contact);
      return newContact;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateEmergencyContact = createAsyncThunk(
  'safety/updateEmergencyContact',
  async (contact: EmergencyContact, { rejectWithValue }) => {
    try {
      const updatedContact = await safetyService.updateEmergencyContact(contact);
      return updatedContact;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteEmergencyContact = createAsyncThunk(
  'safety/deleteEmergencyContact',
  async (contactId: string, { rejectWithValue }) => {
    try {
      await safetyService.deleteEmergencyContact(contactId);
      return contactId;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const getSafetyTips = createAsyncThunk(
  'safety/getSafetyTips',
  async (params: {
    waterwayType?: string;
    skillLevel?: string;
    category?: string;
  }, { rejectWithValue }) => {
    try {
      const tips = await safetyService.getSafetyTips(params);
      return tips;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const reportEmergency = createAsyncThunk(
  'safety/reportEmergency',
  async (report: Omit<EmergencyReport, 'id' | 'timestamp' | 'status' | 'responders'>, { rejectWithValue }) => {
    try {
      const emergencyReport = await safetyService.reportEmergency(report);
      return emergencyReport;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const safetySlice = createSlice({
  name: 'safety',
  initialState,
  reducers: {
    setEmergencyMode: (state, action: PayloadAction<boolean>) => {
      state.isEmergencyMode = action.payload;
    },
    addEmergencyReport: (state, action: PayloadAction<EmergencyReport>) => {
      state.emergencyReports.push(action.payload);
    },
    updateEmergencyReport: (state, action: PayloadAction<EmergencyReport>) => {
      const index = state.emergencyReports.findIndex(report => report.id === action.payload.id);
      if (index !== -1) {
        state.emergencyReports[index] = action.payload;
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Send SOS
      .addCase(sendSOS.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(sendSOS.fulfilled, (state, action) => {
        state.isLoading = false;
        state.emergencyReports.push(action.payload);
        state.lastSOSSent = Date.now();
        state.error = null;
      })
      .addCase(sendSOS.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Get Emergency Contacts
      .addCase(getEmergencyContacts.fulfilled, (state, action) => {
        state.emergencyContacts = action.payload;
      })
      // Add Emergency Contact
      .addCase(addEmergencyContact.fulfilled, (state, action) => {
        state.emergencyContacts.push(action.payload);
      })
      // Update Emergency Contact
      .addCase(updateEmergencyContact.fulfilled, (state, action) => {
        const index = state.emergencyContacts.findIndex(contact => contact.id === action.payload.id);
        if (index !== -1) {
          state.emergencyContacts[index] = action.payload;
        }
      })
      // Delete Emergency Contact
      .addCase(deleteEmergencyContact.fulfilled, (state, action) => {
        state.emergencyContacts = state.emergencyContacts.filter(contact => contact.id !== action.payload);
      })
      // Get Safety Tips
      .addCase(getSafetyTips.fulfilled, (state, action) => {
        state.safetyTips = action.payload;
      })
      // Report Emergency
      .addCase(reportEmergency.fulfilled, (state, action) => {
        state.emergencyReports.push(action.payload);
      });
  },
});

export const {
  setEmergencyMode,
  addEmergencyReport,
  updateEmergencyReport,
  clearError,
} = safetySlice.actions;

export default safetySlice.reducer;
