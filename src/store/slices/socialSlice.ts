import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { socialService } from '../../services/SocialService';

interface BoatEvent {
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

interface FishingSpot {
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

interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  points: number;
  unlockedAt?: number;
  progress?: number;
  maxProgress?: number;
}

interface SocialState {
  events: BoatEvent[];
  fishingSpots: FishingSpot[];
  achievements: Achievement[];
  leaderboard: Array<{
    userId: string;
    name: string;
    profileImage?: string;
    points: number;
    rank: number;
  }>;
  isLoading: boolean;
  error: string | null;
}

const initialState: SocialState = {
  events: [],
  fishingSpots: [],
  achievements: [],
  leaderboard: [],
  isLoading: false,
  error: null,
};

// Async thunks
export const getEvents = createAsyncThunk(
  'social/getEvents',
  async (location: { latitude: number; longitude: number }, { rejectWithValue }) => {
    try {
      const events = await socialService.getEvents(location);
      return events;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const createEvent = createAsyncThunk(
  'social/createEvent',
  async (eventData: Omit<BoatEvent, 'id' | 'attendees'>, { rejectWithValue }) => {
    try {
      const event = await socialService.createEvent(eventData);
      return event;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const joinEvent = createAsyncThunk(
  'social/joinEvent',
  async (eventId: string, { rejectWithValue }) => {
    try {
      const updatedEvent = await socialService.joinEvent(eventId);
      return updatedEvent;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const getFishingSpots = createAsyncThunk(
  'social/getFishingSpots',
  async (location: { latitude: number; longitude: number }, { rejectWithValue }) => {
    try {
      const spots = await socialService.getFishingSpots(location);
      return spots;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const reportCatch = createAsyncThunk(
  'social/reportCatch',
  async (catchData: {
    spotId: string;
    fishType: string;
    size: string;
  }, { rejectWithValue }) => {
    try {
      const updatedSpot = await socialService.reportCatch(catchData);
      return updatedSpot;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const getAchievements = createAsyncThunk(
  'social/getAchievements',
  async (_, { rejectWithValue }) => {
    try {
      const achievements = await socialService.getAchievements();
      return achievements;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const getLeaderboard = createAsyncThunk(
  'social/getLeaderboard',
  async (_, { rejectWithValue }) => {
    try {
      const leaderboard = await socialService.getLeaderboard();
      return leaderboard;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const socialSlice = createSlice({
  name: 'social',
  initialState,
  reducers: {
    addEvent: (state, action: PayloadAction<BoatEvent>) => {
      state.events.push(action.payload);
    },
    updateEvent: (state, action: PayloadAction<BoatEvent>) => {
      const index = state.events.findIndex(event => event.id === action.payload.id);
      if (index !== -1) {
        state.events[index] = action.payload;
      }
    },
    removeEvent: (state, action: PayloadAction<string>) => {
      state.events = state.events.filter(event => event.id !== action.payload);
    },
    addFishingSpot: (state, action: PayloadAction<FishingSpot>) => {
      state.fishingSpots.push(action.payload);
    },
    updateFishingSpot: (state, action: PayloadAction<FishingSpot>) => {
      const index = state.fishingSpots.findIndex(spot => spot.id === action.payload.id);
      if (index !== -1) {
        state.fishingSpots[index] = action.payload;
      }
    },
    updateAchievement: (state, action: PayloadAction<Achievement>) => {
      const index = state.achievements.findIndex(achievement => achievement.id === action.payload.id);
      if (index !== -1) {
        state.achievements[index] = action.payload;
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Events
      .addCase(getEvents.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getEvents.fulfilled, (state, action) => {
        state.isLoading = false;
        state.events = action.payload;
        state.error = null;
      })
      .addCase(getEvents.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Create Event
      .addCase(createEvent.fulfilled, (state, action) => {
        state.events.push(action.payload);
      })
      // Join Event
      .addCase(joinEvent.fulfilled, (state, action) => {
        const index = state.events.findIndex(event => event.id === action.payload.id);
        if (index !== -1) {
          state.events[index] = action.payload;
        }
      })
      // Get Fishing Spots
      .addCase(getFishingSpots.fulfilled, (state, action) => {
        state.fishingSpots = action.payload;
      })
      // Report Catch
      .addCase(reportCatch.fulfilled, (state, action) => {
        const index = state.fishingSpots.findIndex(spot => spot.id === action.payload.id);
        if (index !== -1) {
          state.fishingSpots[index] = action.payload;
        }
      })
      // Get Achievements
      .addCase(getAchievements.fulfilled, (state, action) => {
        state.achievements = action.payload;
      })
      // Get Leaderboard
      .addCase(getLeaderboard.fulfilled, (state, action) => {
        state.leaderboard = action.payload;
      });
  },
});

export const {
  addEvent,
  updateEvent,
  removeEvent,
  addFishingSpot,
  updateFishingSpot,
  updateAchievement,
  clearError,
} = socialSlice.actions;

export default socialSlice.reducer;
