import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  Alert,
  TouchableOpacity,
  Text,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import Mapbox from '@rnmapbox/maps';
import Icon from 'react-native-vector-icons/MaterialIcons';

import { RootState, AppDispatch } from '../../store';
import { theme } from '../../styles/theme';
import { getCurrentLocation, getHazards, getWeatherAlerts } from '../../store/slices/navigationSlice';
import { getEvents, getFishingSpots } from '../../store/slices/socialSlice';
import { getNearbyDocks, getNearbyServices } from '../../store/slices/servicesSlice';
import MapControls from '../../components/map/MapControls';
import MapLayers from '../../components/map/MapLayers';
import HazardMarker from '../../components/map/HazardMarker';
import EventMarker from '../../components/map/EventMarker';
import DockMarker from '../../components/map/DockMarker';
import WeatherOverlay from '../../components/map/WeatherOverlay';
import { requestLocationPermission } from '../../utils/permissions';

const { width, height } = Dimensions.get('window');

// Set your Mapbox access token here
Mapbox.setAccessToken('YOUR_MAPBOX_ACCESS_TOKEN');

const MapScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const mapRef = useRef<Mapbox.MapView>(null);
  
  const [mapStyle, setMapStyle] = useState('mapbox://styles/mapbox/outdoors-v11');
  const [showLayers, setShowLayers] = useState(false);
  const [selectedMarker, setSelectedMarker] = useState<string | null>(null);
  
  const {
    currentLocation,
    hazards,
    weatherAlerts,
    nearbyBoats,
    isNavigating,
  } = useSelector((state: RootState) => state.navigation);
  
  const { events, fishingSpots } = useSelector((state: RootState) => state.social);
  const { docks, services } = useSelector((state: RootState) => state.services);

  useEffect(() => {
    initializeMap();
  }, []);

  useEffect(() => {
    if (currentLocation) {
      loadMapData();
    }
  }, [currentLocation]);

  const initializeMap = async () => {
    try {
      await requestLocationPermission();
      dispatch(getCurrentLocation());
    } catch (error) {
      console.error('Failed to initialize map:', error);
      Alert.alert('Location Error', 'Unable to access location services');
    }
  };

  const loadMapData = () => {
    if (currentLocation) {
      dispatch(getHazards(currentLocation));
      dispatch(getWeatherAlerts(currentLocation));
      dispatch(getEvents(currentLocation));
      dispatch(getFishingSpots(currentLocation));
      dispatch(getNearbyDocks(currentLocation));
      dispatch(getNearbyServices(currentLocation));
    }
  };

  const handleMapPress = () => {
    setSelectedMarker(null);
  };

  const handleMarkerPress = (markerId: string) => {
    setSelectedMarker(markerId);
  };

  const centerOnUser = () => {
    if (currentLocation && mapRef.current) {
      mapRef.current.flyTo([currentLocation.longitude, currentLocation.latitude], 1000);
    }
  };

  const toggleMapStyle = () => {
    const styles = [
      'mapbox://styles/mapbox/outdoors-v11',
      'mapbox://styles/mapbox/satellite-v9',
      'mapbox://styles/mapbox/navigation-day-v1',
    ];
    const currentIndex = styles.indexOf(mapStyle);
    const nextIndex = (currentIndex + 1) % styles.length;
    setMapStyle(styles[nextIndex]);
  };

  const renderHazardMarkers = () => {
    return hazards.map((hazard) => (
      <HazardMarker
        key={hazard.id}
        hazard={hazard}
        onPress={() => handleMarkerPress(hazard.id)}
        isSelected={selectedMarker === hazard.id}
      />
    ));
  };

  const renderEventMarkers = () => {
    return events.map((event) => (
      <EventMarker
        key={event.id}
        event={event}
        onPress={() => handleMarkerPress(event.id)}
        isSelected={selectedMarker === event.id}
      />
    ));
  };

  const renderDockMarkers = () => {
    return docks.map((dock) => (
      <DockMarker
        key={dock.id}
        dock={dock}
        onPress={() => handleMarkerPress(dock.id)}
        isSelected={selectedMarker === dock.id}
      />
    ));
  };

  return (
    <View style={styles.container}>
      <Mapbox.MapView
        ref={mapRef}
        style={styles.map}
        styleURL={mapStyle}
        onPress={handleMapPress}
        logoEnabled={false}
        attributionEnabled={false}
      >
        <Mapbox.Camera
          centerCoordinate={currentLocation ? [currentLocation.longitude, currentLocation.latitude] : [-74.006, 40.7128]}
          zoomLevel={currentLocation ? 12 : 10}
          animationMode="flyTo"
          animationDuration={1000}
        />

        {/* User location */}
        {currentLocation && (
          <Mapbox.PointAnnotation
            id="userLocation"
            coordinate={[currentLocation.longitude, currentLocation.latitude]}
          >
            <View style={styles.userLocationMarker}>
              <View style={styles.userLocationInner} />
            </View>
          </MapboxGL.PointAnnotation>
        )}

        {/* Weather overlay */}
        {weatherAlerts.length > 0 && (
          <WeatherOverlay alerts={weatherAlerts} />
        )}

        {/* Map layers */}
        <MapLayers
          showHazards={true}
          showEvents={true}
          showDocks={true}
          showFishingSpots={true}
          showTraffic={true}
        />

        {/* Markers */}
        {renderHazardMarkers()}
        {renderEventMarkers()}
        {renderDockMarkers()}
      </Mapbox.MapView>

      {/* Map controls */}
      <MapControls
        onCenterOnUser={centerOnUser}
        onToggleLayers={() => setShowLayers(!showLayers)}
        onToggleMapStyle={toggleMapStyle}
        isNavigating={isNavigating}
        currentLocation={currentLocation}
      />

      {/* Layer panel */}
      {showLayers && (
        <View style={styles.layerPanel}>
          <Text style={styles.layerPanelTitle}>Map Layers</Text>
          {/* Layer toggles will be implemented here */}
        </View>
      )}

      {/* Emergency SOS button */}
      <TouchableOpacity
        style={[styles.sosButton, isNavigating && styles.sosButtonActive]}
        onPress={() => {
          // Navigate to emergency screen
        }}
      >
        <Icon name="emergency" size={24} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  userLocationMarker: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: theme.colors.primary,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userLocationInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  layerPanel: {
    position: 'absolute',
    top: 60,
    right: 16,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    minWidth: 200,
    ...theme.shadows.md,
  },
  layerPanelTitle: {
    ...theme.typography.h4,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.sm,
  },
  sosButton: {
    position: 'absolute',
    bottom: 100,
    right: 16,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: theme.colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.lg,
  },
  sosButtonActive: {
    backgroundColor: theme.colors.warning,
  },
});

export default MapScreen;
