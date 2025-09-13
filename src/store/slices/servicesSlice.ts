import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { servicesService } from '../../services/ServicesService';

interface Dock {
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

interface Service {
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

interface Booking {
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

interface ServicesState {
  docks: Dock[];
  services: Service[];
  bookings: Booking[];
  selectedDock: Dock | null;
  selectedService: Service | null;
  isLoading: boolean;
  error: string | null;
}

const initialState: ServicesState = {
  docks: [],
  services: [],
  bookings: [],
  selectedDock: null,
  selectedService: null,
  isLoading: false,
  error: null,
};

// Async thunks
export const getNearbyDocks = createAsyncThunk(
  'services/getNearbyDocks',
  async (location: { latitude: number; longitude: number; radius?: number }, { rejectWithValue }) => {
    try {
      const docks = await servicesService.getNearbyDocks(location);
      return docks;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const getNearbyServices = createAsyncThunk(
  'services/getNearbyServices',
  async (location: { latitude: number; longitude: number; radius?: number }, { rejectWithValue }) => {
    try {
      const services = await servicesService.getNearbyServices(location);
      return services;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const bookDock = createAsyncThunk(
  'services/bookDock',
  async (bookingData: {
    dockId: string;
    startTime: number;
    endTime: number;
    notes?: string;
  }, { rejectWithValue }) => {
    try {
      const booking = await servicesService.bookDock(bookingData);
      return booking;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const bookService = createAsyncThunk(
  'services/bookService',
  async (bookingData: {
    serviceId: string;
    startTime: number;
    endTime: number;
    location: { latitude: number; longitude: number };
    notes?: string;
  }, { rejectWithValue }) => {
    try {
      const booking = await servicesService.bookService(bookingData);
      return booking;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const getBookings = createAsyncThunk(
  'services/getBookings',
  async (_, { rejectWithValue }) => {
    try {
      const bookings = await servicesService.getBookings();
      return bookings;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const cancelBooking = createAsyncThunk(
  'services/cancelBooking',
  async (bookingId: string, { rejectWithValue }) => {
    try {
      await servicesService.cancelBooking(bookingId);
      return bookingId;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

export const rateService = createAsyncThunk(
  'services/rateService',
  async (ratingData: {
    serviceId: string;
    serviceType: 'dock' | 'service';
    rating: number;
    comment: string;
  }, { rejectWithValue }) => {
    try {
      const result = await servicesService.rateService(ratingData);
      return result;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  }
);

const servicesSlice = createSlice({
  name: 'services',
  initialState,
  reducers: {
    setSelectedDock: (state, action: PayloadAction<Dock | null>) => {
      state.selectedDock = action.payload;
    },
    setSelectedService: (state, action: PayloadAction<Service | null>) => {
      state.selectedService = action.payload;
    },
    addBooking: (state, action: PayloadAction<Booking>) => {
      state.bookings.push(action.payload);
    },
    updateBooking: (state, action: PayloadAction<Booking>) => {
      const index = state.bookings.findIndex(booking => booking.id === action.payload.id);
      if (index !== -1) {
        state.bookings[index] = action.payload;
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get Nearby Docks
      .addCase(getNearbyDocks.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getNearbyDocks.fulfilled, (state, action) => {
        state.isLoading = false;
        state.docks = action.payload;
        state.error = null;
      })
      .addCase(getNearbyDocks.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Get Nearby Services
      .addCase(getNearbyServices.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getNearbyServices.fulfilled, (state, action) => {
        state.isLoading = false;
        state.services = action.payload;
        state.error = null;
      })
      .addCase(getNearbyServices.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Book Dock
      .addCase(bookDock.fulfilled, (state, action) => {
        state.bookings.push(action.payload);
      })
      // Book Service
      .addCase(bookService.fulfilled, (state, action) => {
        state.bookings.push(action.payload);
      })
      // Get Bookings
      .addCase(getBookings.fulfilled, (state, action) => {
        state.bookings = action.payload;
      })
      // Cancel Booking
      .addCase(cancelBooking.fulfilled, (state, action) => {
        const index = state.bookings.findIndex(booking => booking.id === action.payload);
        if (index !== -1) {
          state.bookings[index].status = 'cancelled';
        }
      })
      // Rate Service
      .addCase(rateService.fulfilled, (state, action) => {
        // Update the rating in the appropriate service or dock
        const { serviceId, serviceType, rating, comment } = action.payload;
        if (serviceType === 'dock') {
          const dock = state.docks.find(d => d.id === serviceId);
          if (dock) {
            dock.ratings.push({
              userId: 'current_user', // This would be the actual user ID
              rating,
              comment,
              timestamp: Date.now(),
            });
            dock.averageRating = dock.ratings.reduce((sum, r) => sum + r.rating, 0) / dock.ratings.length;
            dock.totalReviews = dock.ratings.length;
          }
        }
      });
  },
});

export const {
  setSelectedDock,
  setSelectedService,
  addBooking,
  updateBooking,
  clearError,
} = servicesSlice.actions;

export default servicesSlice.reducer;
