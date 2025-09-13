import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { Text, Card, Button, useTheme } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';

import { RootState, AppDispatch } from '../../store';
import { theme } from '../../styles/theme';
import { startNavigation, stopNavigation, calculateRoute } from '../../store/slices/navigationSlice';

const NavigationScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { currentLocation, currentRoute, isNavigating, hazards, weatherAlerts } = useSelector(
    (state: RootState) => state.navigation
  );

  const [destination, setDestination] = useState<{ latitude: number; longitude: number } | null>(null);

  const handleStartNavigation = () => {
    if (!currentLocation) {
      Alert.alert('Location Error', 'Current location not available');
      return;
    }

    if (!destination) {
      Alert.alert('Destination Required', 'Please select a destination first');
      return;
    }

    dispatch(calculateRoute({ start: currentLocation, end: destination }));
    dispatch(startNavigation());
  };

  const handleStopNavigation = () => {
    dispatch(stopNavigation());
  };

  const handleSelectDestination = () => {
    // Navigate to destination selection screen
    navigation.navigate('DestinationSelection');
  };

  const formatDistance = (distance: number): string => {
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m`;
    }
    return `${distance.toFixed(1)}km`;
  };

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Current Location Card */}
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.cardHeader}>
              <Icon name="my-location" size={24} color={theme.colors.primary} />
              <Text style={styles.cardTitle}>Current Location</Text>
            </View>
            {currentLocation ? (
              <Text style={styles.locationText}>
                {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
              </Text>
            ) : (
              <Text style={styles.noLocationText}>Location not available</Text>
            )}
          </Card.Content>
        </Card>

        {/* Destination Card */}
        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.cardHeader}>
              <Icon name="place" size={24} color={theme.colors.primary} />
              <Text style={styles.cardTitle}>Destination</Text>
            </View>
            <TouchableOpacity
              style={styles.destinationButton}
              onPress={handleSelectDestination}
            >
              {destination ? (
                <Text style={styles.destinationText}>
                  {destination.latitude.toFixed(6)}, {destination.longitude.toFixed(6)}
                </Text>
              ) : (
                <Text style={styles.selectDestinationText}>Select Destination</Text>
              )}
              <Icon name="chevron-right" size={24} color={theme.colors.textSecondary} />
            </TouchableOpacity>
          </Card.Content>
        </Card>

        {/* Route Information */}
        {currentRoute && (
          <Card style={styles.card}>
            <Card.Content>
              <View style={styles.cardHeader}>
                <Icon name="route" size={24} color={theme.colors.primary} />
                <Text style={styles.cardTitle}>Route Information</Text>
              </View>
              <View style={styles.routeInfo}>
                <View style={styles.routeItem}>
                  <Icon name="straighten" size={20} color={theme.colors.textSecondary} />
                  <Text style={styles.routeText}>
                    Distance: {formatDistance(currentRoute.distance)}
                  </Text>
                </View>
                <View style={styles.routeItem}>
                  <Icon name="access-time" size={20} color={theme.colors.textSecondary} />
                  <Text style={styles.routeText}>
                    Duration: {formatDuration(currentRoute.estimatedTime)}
                  </Text>
                </View>
                <View style={styles.routeItem}>
                  <Icon name="trending-up" size={20} color={theme.colors.textSecondary} />
                  <Text style={styles.routeText}>
                    Difficulty: {currentRoute.difficulty}
                  </Text>
                </View>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Hazards Alert */}
        {hazards.length > 0 && (
          <Card style={[styles.card, styles.warningCard]}>
            <Card.Content>
              <View style={styles.cardHeader}>
                <Icon name="warning" size={24} color={theme.colors.warning} />
                <Text style={[styles.cardTitle, { color: theme.colors.warning }]}>
                  Hazards ({hazards.length})
                </Text>
              </View>
              {hazards.slice(0, 3).map((hazard) => (
                <Text key={hazard.id} style={styles.hazardText}>
                  • {hazard.description}
                </Text>
              ))}
              {hazards.length > 3 && (
                <Text style={styles.moreHazardsText}>
                  +{hazards.length - 3} more hazards
                </Text>
              )}
            </Card.Content>
          </Card>
        )}

        {/* Weather Alerts */}
        {weatherAlerts.length > 0 && (
          <Card style={[styles.card, styles.dangerCard]}>
            <Card.Content>
              <View style={styles.cardHeader}>
                <Icon name="cloud" size={24} color={theme.colors.error} />
                <Text style={[styles.cardTitle, { color: theme.colors.error }]}>
                  Weather Alerts ({weatherAlerts.length})
                </Text>
              </View>
              {weatherAlerts.slice(0, 2).map((alert) => (
                <Text key={alert.id} style={styles.alertText}>
                  • {alert.description}
                </Text>
              ))}
            </Card.Content>
          </Card>
        )}

        {/* Navigation Controls */}
        <View style={styles.controlsContainer}>
          {!isNavigating ? (
            <Button
              mode="contained"
              onPress={handleStartNavigation}
              disabled={!currentLocation || !destination}
              style={styles.navigationButton}
              contentStyle={styles.buttonContent}
              icon="navigation"
            >
              Start Navigation
            </Button>
          ) : (
            <Button
              mode="contained"
              onPress={handleStopNavigation}
              style={[styles.navigationButton, styles.stopButton]}
              contentStyle={styles.buttonContent}
              icon="stop"
            >
              Stop Navigation
            </Button>
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('Map')}
          >
            <Icon name="map" size={24} color={theme.colors.primary} />
            <Text style={styles.quickActionText}>View Map</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('Safety')}
          >
            <Icon name="emergency" size={24} color={theme.colors.error} />
            <Text style={styles.quickActionText}>Emergency</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('Services')}
          >
            <Icon name="local-shipping" size={24} color={theme.colors.primary} />
            <Text style={styles.quickActionText}>Services</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContainer: {
    padding: theme.spacing.md,
  },
  card: {
    marginBottom: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    ...theme.shadows.sm,
  },
  warningCard: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.warning,
  },
  dangerCard: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.error,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  cardTitle: {
    ...theme.typography.h4,
    color: theme.colors.textPrimary,
    marginLeft: theme.spacing.sm,
  },
  locationText: {
    ...theme.typography.body2,
    color: theme.colors.textSecondary,
    fontFamily: 'monospace',
  },
  noLocationText: {
    ...theme.typography.body2,
    color: theme.colors.textDisabled,
    fontStyle: 'italic',
  },
  destinationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.sm,
  },
  destinationText: {
    ...theme.typography.body2,
    color: theme.colors.textSecondary,
    fontFamily: 'monospace',
  },
  selectDestinationText: {
    ...theme.typography.body2,
    color: theme.colors.textDisabled,
    fontStyle: 'italic',
  },
  routeInfo: {
    gap: theme.spacing.sm,
  },
  routeItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  routeText: {
    ...theme.typography.body2,
    color: theme.colors.textSecondary,
    marginLeft: theme.spacing.sm,
  },
  hazardText: {
    ...theme.typography.body2,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  moreHazardsText: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
  alertText: {
    ...theme.typography.body2,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.xs,
  },
  controlsContainer: {
    marginVertical: theme.spacing.lg,
  },
  navigationButton: {
    borderRadius: theme.borderRadius.md,
  },
  stopButton: {
    backgroundColor: theme.colors.error,
  },
  buttonContent: {
    paddingVertical: theme.spacing.sm,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: theme.spacing.lg,
  },
  quickAction: {
    alignItems: 'center',
    padding: theme.spacing.md,
  },
  quickActionText: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
});

export default NavigationScreen;
