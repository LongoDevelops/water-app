import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { userService } from '../../services/UserService';

interface Boat {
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

interface UserPreferences {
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

interface UserProfile {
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

interface UserState {
  profile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: UserState = {
  profile: null,
  isLoading: false,
  error: null,
};

// Async thunks
export const getUserProfile = createAsyncThunk(
  'user/getUserProfile',
  async (_, { rejectWithValue }) => {
    try {
      const profile = await userService.getUserProfile();
      return profile;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateUserProfile = createAsyncThunk(
  'user/updateUserProfile',
  async (profileData: Partial<UserProfile>, { rejectWithValue }) => {
    try {
      const updatedProfile = await userService.updateUserProfile(profileData);
      return updatedProfile;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const addBoat = createAsyncThunk(
  'user/addBoat',
  async (boatData: Omit<Boat, 'id'>, { rejectWithValue }) => {
    try {
      const newBoat = await userService.addBoat(boatData);
      return newBoat;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateBoat = createAsyncThunk(
  'user/updateBoat',
  async (boat: Boat, { rejectWithValue }) => {
    try {
      const updatedBoat = await userService.updateBoat(boat);
      return updatedBoat;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const deleteBoat = createAsyncThunk(
  'user/deleteBoat',
  async (boatId: string, { rejectWithValue }) => {
    try {
      await userService.deleteBoat(boatId);
      return boatId;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const updatePreferences = createAsyncThunk(
  'user/updatePreferences',
  async (preferences: Partial<UserPreferences>, { rejectWithValue }) => {
    try {
      const updatedPreferences = await userService.updatePreferences(preferences);
      return updatedPreferences;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateUserStats = createAsyncThunk(
  'user/updateUserStats',
  async (stats: {
    totalTrips?: number;
    totalDistance?: number;
    totalTime?: number;
    experience?: number;
  }, { rejectWithValue }) => {
    try {
      const updatedStats = await userService.updateUserStats(stats);
      return updatedStats;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setProfile: (state, action: PayloadAction<UserProfile>) => {
      state.profile = action.payload;
    },
    updateBoatInState: (state, action: PayloadAction<Boat>) => {
      if (state.profile) {
        const index = state.profile.boats.findIndex(boat => boat.id === action.payload.id);
        if (index !== -1) {
          state.profile.boats[index] = action.payload;
        }
      }
    },
    removeBoatFromState: (state, action: PayloadAction<string>) => {
      if (state.profile) {
        state.profile.boats = state.profile.boats.filter(boat => boat.id !== action.payload);
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get User Profile
      .addCase(getUserProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getUserProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profile = action.payload;
        state.error = null;
      })
      .addCase(getUserProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Update User Profile
      .addCase(updateUserProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profile = action.payload;
        state.error = null;
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Add Boat
      .addCase(addBoat.fulfilled, (state, action) => {
        if (state.profile) {
          state.profile.boats.push(action.payload);
        }
      })
      // Update Boat
      .addCase(updateBoat.fulfilled, (state, action) => {
        if (state.profile) {
          const index = state.profile.boats.findIndex(boat => boat.id === action.payload.id);
          if (index !== -1) {
            state.profile.boats[index] = action.payload;
          }
        }
      })
      // Delete Boat
      .addCase(deleteBoat.fulfilled, (state, action) => {
        if (state.profile) {
          state.profile.boats = state.profile.boats.filter(boat => boat.id !== action.payload);
        }
      })
      // Update Preferences
      .addCase(updatePreferences.fulfilled, (state, action) => {
        if (state.profile) {
          state.profile.preferences = action.payload;
        }
      })
      // Update User Stats
      .addCase(updateUserStats.fulfilled, (state, action) => {
        if (state.profile) {
          state.profile = { ...state.profile, ...action.payload };
        }
      });
  },
});

export const {
  setProfile,
  updateBoatInState,
  removeBoatFromState,
  clearError,
} = userSlice.actions;

export default userSlice.reducer;
