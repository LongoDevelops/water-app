import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { navigationService } from '../../services/NavigationService';

interface Location {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp: number;
}

interface Hazard {
  id: string;
  type: 'debris' | 'shallow' | 'storm' | 'traffic' | 'construction';
  severity: 'low' | 'medium' | 'high' | 'critical';
  location: Location;
  description: string;
  reportedBy: string;
  timestamp: number;
  verified: boolean;
}

interface Route {
  id: string;
  start: Location;
  end: Location;
  waypoints: Location[];
  distance: number;
  estimatedTime: number;
  difficulty: 'easy' | 'medium' | 'hard' | 'expert';
  weatherConditions: string[];
  hazards: Hazard[];
  fuelRequired: number;
}

interface WeatherAlert {
  id: string;
  type: 'storm' | 'high_wind' | 'fog' | 'ice' | 'flood';
  severity: 'low' | 'medium' | 'high' | 'critical';
  location: Location;
  radius: number;
  description: string;
  startTime: number;
  endTime: number;
}

interface NavigationState {
  currentLocation: Location | null;
  destination: Location | null;
  currentRoute: Route | null;
  isNavigating: boolean;
  hazards: Hazard[];
  weatherAlerts: WeatherAlert[];
  nearbyBoats: Array<{
    id: string;
    location: Location;
    boatType: string;
    speed: number;
    heading: number;
    lastSeen: number;
  }>;
  isLoading: boolean;
  error: string | null;
}

const initialState: NavigationState = {
  currentLocation: null,
  destination: null,
  currentRoute: null,
  isNavigating: false,
  hazards: [],
  weatherAlerts: [],
  nearbyBoats: [],
  isLoading: false,
  error: null,
};

// Async thunks
export const getCurrentLocation = createAsyncThunk(
  'navigation/getCurrentLocation',
  async (_, { rejectWithValue }) => {
    try {
      const location = await navigationService.getCurrentLocation();
      return location;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const calculateRoute = createAsyncThunk(
  'navigation/calculateRoute',
  async (params: { start: Location; end: Location; preferences?: any }, { rejectWithValue }) => {
    try {
      const route = await navigationService.calculateRoute(params);
      return route;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const reportHazard = createAsyncThunk(
  'navigation/reportHazard',
  async (hazard: Omit<Hazard, 'id' | 'timestamp' | 'verified'>, { rejectWithValue }) => {
    try {
      const reportedHazard = await navigationService.reportHazard(hazard);
      return reportedHazard;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const getHazards = createAsyncThunk(
  'navigation/getHazards',
  async (location: Location, { rejectWithValue }) => {
    try {
      const hazards = await navigationService.getHazards(location);
      return hazards;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const getWeatherAlerts = createAsyncThunk(
  'navigation/getWeatherAlerts',
  async (location: Location, { rejectWithValue }) => {
    try {
      const alerts = await navigationService.getWeatherAlerts(location);
      return alerts;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const navigationSlice = createSlice({
  name: 'navigation',
  initialState,
  reducers: {
    setCurrentLocation: (state, action: PayloadAction<Location>) => {
      state.currentLocation = action.payload;
    },
    setDestination: (state, action: PayloadAction<Location | null>) => {
      state.destination = action.payload;
    },
    startNavigation: (state) => {
      state.isNavigating = true;
    },
    stopNavigation: (state) => {
      state.isNavigating = false;
      state.currentRoute = null;
    },
    updateRoute: (state, action: PayloadAction<Route>) => {
      state.currentRoute = action.payload;
    },
    addHazard: (state, action: PayloadAction<Hazard>) => {
      state.hazards.push(action.payload);
    },
    removeHazard: (state, action: PayloadAction<string>) => {
      state.hazards = state.hazards.filter(hazard => hazard.id !== action.payload);
    },
    updateNearbyBoats: (state, action: PayloadAction<Array<typeof initialState.nearbyBoats[0]>>) => {
      state.nearbyBoats = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Current Location
      .addCase(getCurrentLocation.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getCurrentLocation.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentLocation = action.payload;
        state.error = null;
      })
      .addCase(getCurrentLocation.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Calculate Route
      .addCase(calculateRoute.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(calculateRoute.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentRoute = action.payload;
        state.error = null;
      })
      .addCase(calculateRoute.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Report Hazard
      .addCase(reportHazard.fulfilled, (state, action) => {
        state.hazards.push(action.payload);
      })
      // Get Hazards
      .addCase(getHazards.fulfilled, (state, action) => {
        state.hazards = action.payload;
      })
      // Get Weather Alerts
      .addCase(getWeatherAlerts.fulfilled, (state, action) => {
        state.weatherAlerts = action.payload;
      });
  },
});

export const {
  setCurrentLocation,
  setDestination,
  startNavigation,
  stopNavigation,
  updateRoute,
  addHazard,
  removeHazard,
  updateNearbyBoats,
  clearError,
} = navigationSlice.actions;

export default navigationSlice.reducer;
