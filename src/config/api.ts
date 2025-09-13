// API Configuration
export const API_BASE_URL = __DEV__ 
  ? 'http://localhost:3000/api' 
  : 'https://api.waterapp.com';

export const API_ENDPOINTS = {
  // Auth endpoints
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    logout: '/auth/logout',
    profile: '/auth/profile',
    changePassword: '/auth/change-password',
    resetPassword: '/auth/reset-password',
    verifyEmail: '/auth/verify-email',
  },
  
  // Navigation endpoints
  navigation: {
    currentLocation: '/navigation/location',
    calculateRoute: '/navigation/route',
    reportHazard: '/navigation/hazards',
    getHazards: '/navigation/hazards',
    getWeatherAlerts: '/navigation/weather-alerts',
  },
  
  // Social endpoints
  social: {
    events: '/social/events',
    fishingSpots: '/social/fishing-spots',
    achievements: '/social/achievements',
    leaderboard: '/social/leaderboard',
    reportCatch: '/social/fishing-spots/:id/catches',
  },
  
  // Safety endpoints
  safety: {
    sos: '/safety/sos',
    emergencyContacts: '/safety/emergency-contacts',
    safetyTips: '/safety/tips',
    reportEmergency: '/safety/emergencies',
  },
  
  // Services endpoints
  services: {
    docks: '/services/docks',
    services: '/services',
    bookings: '/services/bookings',
    rateService: '/services/rate',
  },
  
  // User endpoints
  user: {
    profile: '/user/profile',
    boats: '/user/boats',
    preferences: '/user/preferences',
    stats: '/user/stats',
  },
};

// Request timeout configuration
export const REQUEST_TIMEOUT = 30000; // 30 seconds

// Retry configuration
export const RETRY_CONFIG = {
  retries: 3,
  retryDelay: 1000, // 1 second
  retryCondition: (error: any) => {
    // Retry on network errors or 5xx status codes
    return !error.response || error.response.status >= 500;
  },
};

// WebSocket configuration
export const WS_CONFIG = {
  url: __DEV__ 
    ? 'ws://localhost:3000/ws' 
    : 'wss://api.waterapp.com/ws',
  reconnectInterval: 5000,
  maxReconnectAttempts: 5,
};

// Map configuration
export const MAP_CONFIG = {
  mapboxToken: 'YOUR_MAPBOX_ACCESS_TOKEN', // Replace with your Mapbox token
  defaultCenter: {
    latitude: 40.7128,
    longitude: -74.006,
  },
  defaultZoom: 10,
  maxZoom: 20,
  minZoom: 5,
};

// Weather API configuration
export const WEATHER_CONFIG = {
  apiKey: 'YOUR_WEATHER_API_KEY', // Replace with your weather API key
  baseUrl: 'https://api.openweathermap.org/data/2.5',
  updateInterval: 300000, // 5 minutes
};

// Push notification configuration
export const PUSH_CONFIG = {
  senderId: 'YOUR_FCM_SENDER_ID', // Replace with your FCM sender ID
  serverKey: 'YOUR_FCM_SERVER_KEY', // Replace with your FCM server key
};

// File upload configuration
export const UPLOAD_CONFIG = {
  maxFileSize: 10 * 1024 * 1024, // 10MB
  allowedTypes: ['image/jpeg', 'image/png', 'image/gif'],
  uploadUrl: `${API_BASE_URL}/upload`,
};

// Analytics configuration
export const ANALYTICS_CONFIG = {
  enabled: !__DEV__,
  apiKey: 'YOUR_ANALYTICS_API_KEY',
  trackEvents: [
    'navigation_started',
    'hazard_reported',
    'event_joined',
    'service_booked',
    'sos_sent',
  ],
};
