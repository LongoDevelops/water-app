import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { Text, Card, Button, Chip, useTheme } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';

import { RootState, AppDispatch } from '../../store';
import { theme } from '../../styles/theme';
import { getNearbyDocks, getNearbyServices, getBookings } from '../../store/slices/servicesSlice';
import { getCurrentLocation } from '../../store/slices/navigationSlice';

const ServicesScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { docks, services, bookings } = useSelector((state: RootState) => state.services);
  const { currentLocation } = useSelector((state: RootState) => state.navigation);

  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'docks' | 'services' | 'bookings'>('docks');

  useEffect(() => {
    loadData();
  }, [currentLocation]);

  const loadData = async () => {
    if (currentLocation) {
      dispatch(getNearbyDocks(currentLocation));
      dispatch(getNearbyServices(currentLocation));
      dispatch(getBookings());
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const formatDistance = (lat1: number, lon1: number, lat2: number, lon2: number): string => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;
    return distance < 1 ? `${Math.round(distance * 1000)}m` : `${distance.toFixed(1)}km`;
  };

  const getServiceIcon = (type: string): string => {
    switch (type) {
      case 'fuel_delivery': return 'local-gas-station';
      case 'maintenance': return 'build';
      case 'cleaning': return 'cleaning-services';
      case 'water_taxi': return 'directions-boat';
      case 'towing': return 'rv-hookup';
      case 'rental': return 'local-shipping';
      default: return 'local-shipping';
    }
  };

  const getDockIcon = (type: string): string => {
    switch (type) {
      case 'marina': return 'business';
      case 'public_dock': return 'dock';
      case 'private_dock': return 'home';
      case 'anchor_point': return 'anchor';
      default: return 'dock';
    }
  };

  const renderDocks = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>Nearby Docks</Text>
        <Button
          mode="outlined"
          onPress={() => navigation.navigate('Map')}
          compact
          icon="map"
        >
          View on Map
        </Button>
      </View>
      
      {docks.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Card.Content style={styles.emptyContent}>
            <Icon name="dock" size={48} color={theme.colors.textDisabled} />
            <Text style={styles.emptyText}>No docks nearby</Text>
            <Text style={styles.emptySubtext}>Try expanding your search radius</Text>
          </Card.Content>
        </Card>
      ) : (
        docks.slice(0, 10).map((dock) => (
          <Card key={dock.id} style={styles.serviceCard}>
            <Card.Content>
              <View style={styles.serviceHeader}>
                <View style={styles.serviceInfo}>
                  <Text style={styles.serviceTitle}>{dock.name}</Text>
                  <Text style={styles.serviceLocation}>{dock.location.address}</Text>
                  {currentLocation && (
                    <Text style={styles.serviceDistance}>
                      {formatDistance(
                        currentLocation.latitude,
                        currentLocation.longitude,
                        dock.location.latitude,
                        dock.location.longitude
                      )}
                    </Text>
                  )}
                </View>
                <View style={styles.serviceIcon}>
                  <Icon name={getDockIcon(dock.type)} size={32} color={theme.colors.primary} />
                </View>
              </View>
              
              <View style={styles.facilities}>
                {dock.facilities.slice(0, 3).map((facility, index) => (
                  <Chip key={index} mode="outlined" compact style={styles.facilityChip}>
                    {facility}
                  </Chip>
                ))}
                {dock.facilities.length > 3 && (
                  <Chip mode="outlined" compact style={styles.facilityChip}>
                    +{dock.facilities.length - 3}
                  </Chip>
                )}
              </View>
              
              <View style={styles.serviceFooter}>
                <View style={styles.rating}>
                  <Icon name="star" size={16} color={theme.colors.warning} />
                  <Text style={styles.ratingText}>
                    {dock.averageRating.toFixed(1)} ({dock.totalReviews})
                  </Text>
                </View>
                <View style={styles.pricing}>
                  {dock.pricing.daily && (
                    <Text style={styles.priceText}>${dock.pricing.daily}/day</Text>
                  )}
                </View>
              </View>
              
              <Button
                mode="contained"
                onPress={() => navigation.navigate('DockDetails', { dockId: dock.id })}
                style={styles.actionButton}
                compact
              >
                View Details
              </Button>
            </Card.Content>
          </Card>
        ))
      )}
    </View>
  );

  const renderServices = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>Available Services</Text>
        <Button
          mode="outlined"
          onPress={() => navigation.navigate('Map')}
          compact
          icon="map"
        >
          View on Map
        </Button>
      </View>
      
      {services.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Card.Content style={styles.emptyContent}>
            <Icon name="local-shipping" size={48} color={theme.colors.textDisabled} />
            <Text style={styles.emptyText}>No services nearby</Text>
            <Text style={styles.emptySubtext}>Try expanding your search radius</Text>
          </Card.Content>
        </Card>
      ) : (
        services.slice(0, 10).map((service) => (
          <Card key={service.id} style={styles.serviceCard}>
            <Card.Content>
              <View style={styles.serviceHeader}>
                <View style={styles.serviceInfo}>
                  <Text style={styles.serviceTitle}>{service.name}</Text>
                  <Text style={styles.serviceProvider}>{service.provider.name}</Text>
                  {currentLocation && (
                    <Text style={styles.serviceDistance}>
                      {formatDistance(
                        currentLocation.latitude,
                        currentLocation.longitude,
                        service.location.latitude,
                        service.location.longitude
                      )}
                    </Text>
                  )}
                </View>
                <View style={styles.serviceIcon}>
                  <Icon name={getServiceIcon(service.type)} size={32} color={theme.colors.primary} />
                </View>
              </View>
              
              <Text style={styles.serviceDescription} numberOfLines={2}>
                {service.description}
              </Text>
              
              <View style={styles.serviceFooter}>
                <View style={styles.rating}>
                  <Icon name="star" size={16} color={theme.colors.warning} />
                  <Text style={styles.ratingText}>{service.provider.rating.toFixed(1)}</Text>
                </View>
                <View style={styles.pricing}>
                  <Text style={styles.priceText}>
                    ${service.pricing.basePrice}/{service.pricing.priceUnit}
                  </Text>
                </View>
              </View>
              
              <View style={styles.actionButtons}>
                <Button
                  mode="outlined"
                  onPress={() => navigation.navigate('ServiceDetails', { serviceId: service.id })}
                  style={styles.actionButton}
                  compact
                >
                  View Details
                </Button>
                <Button
                  mode="contained"
                  onPress={() => navigation.navigate('Booking', { serviceId: service.id })}
                  style={styles.actionButton}
                  compact
                >
                  Book Now
                </Button>
              </View>
            </Card.Content>
          </Card>
        ))
      )}
    </View>
  );

  const renderBookings = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>My Bookings</Text>
      
      {bookings.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Card.Content style={styles.emptyContent}>
            <Icon name="event-note" size={48} color={theme.colors.textDisabled} />
            <Text style={styles.emptyText}>No bookings yet</Text>
            <Text style={styles.emptySubtext}>Book a service to get started!</Text>
          </Card.Content>
        </Card>
      ) : (
        bookings.map((booking) => (
          <Card key={booking.id} style={styles.bookingCard}>
            <Card.Content>
              <View style={styles.bookingHeader}>
                <View style={styles.bookingInfo}>
                  <Text style={styles.bookingTitle}>
                    {booking.serviceType === 'dock' ? 'Dock Booking' : 'Service Booking'}
                  </Text>
                  <Text style={styles.bookingDate}>
                    {new Date(booking.startTime).toLocaleDateString()}
                  </Text>
                  <Text style={styles.bookingTime}>
                    {new Date(booking.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                    {new Date(booking.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </Text>
                </View>
                <Chip
                  mode="outlined"
                  compact
                  style={[
                    styles.statusChip,
                    booking.status === 'confirmed' && styles.confirmedStatus,
                    booking.status === 'pending' && styles.pendingStatus,
                    booking.status === 'cancelled' && styles.cancelledStatus,
                  ]}
                >
                  {booking.status}
                </Chip>
              </View>
              
              <View style={styles.bookingFooter}>
                <Text style={styles.bookingCost}>${booking.totalCost}</Text>
                {booking.status === 'confirmed' && (
                  <Button
                    mode="outlined"
                    onPress={() => {/* Handle cancellation */}}
                    compact
                    textColor={theme.colors.error}
                  >
                    Cancel
                  </Button>
                )}
              </View>
            </Card.Content>
          </Card>
        ))
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {/* Tab Navigation */}
        <View style={styles.tabNavigation}>
          {[
            { key: 'docks', label: 'Docks', icon: 'dock' },
            { key: 'services', label: 'Services', icon: 'local-shipping' },
            { key: 'bookings', label: 'Bookings', icon: 'event-note' },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[
                styles.tab,
                activeTab === tab.key && styles.activeTab,
              ]}
              onPress={() => setActiveTab(tab.key as any)}
            >
              <Icon
                name={tab.icon}
                size={20}
                color={activeTab === tab.key ? theme.colors.primary : theme.colors.textSecondary}
              />
              <Text style={[
                styles.tabText,
                activeTab === tab.key && styles.activeTabText,
              ]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Tab Content */}
        {activeTab === 'docks' && renderDocks()}
        {activeTab === 'services' && renderServices()}
        {activeTab === 'bookings' && renderBookings()}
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
  tabNavigation: {
    flexDirection: 'row',
    marginBottom: theme.spacing.lg,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.xs,
    ...theme.shadows.sm,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
  },
  activeTab: {
    backgroundColor: theme.colors.primaryContainer,
  },
  tabText: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  activeTabText: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  tabContent: {
    flex: 1,
  },
  tabHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  tabTitle: {
    ...theme.typography.h4,
    color: theme.colors.textPrimary,
  },
  emptyCard: {
    marginBottom: theme.spacing.md,
  },
  emptyContent: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
  },
  emptyText: {
    ...theme.typography.h4,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.md,
  },
  emptySubtext: {
    ...theme.typography.body2,
    color: theme.colors.textDisabled,
    textAlign: 'center',
    marginTop: theme.spacing.sm,
  },
  serviceCard: {
    marginBottom: theme.spacing.md,
  },
  serviceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  serviceInfo: {
    flex: 1,
  },
  serviceTitle: {
    ...theme.typography.h4,
    color: theme.colors.textPrimary,
  },
  serviceLocation: {
    ...theme.typography.body2,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  serviceProvider: {
    ...theme.typography.body2,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  serviceDistance: {
    ...theme.typography.caption,
    color: theme.colors.textDisabled,
    marginTop: theme.spacing.xs,
  },
  serviceIcon: {
    marginLeft: theme.spacing.md,
  },
  facilities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: theme.spacing.sm,
  },
  facilityChip: {
    marginRight: theme.spacing.xs,
    marginBottom: theme.spacing.xs,
  },
  serviceDescription: {
    ...theme.typography.body2,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  serviceFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    ...theme.typography.body2,
    color: theme.colors.textSecondary,
    marginLeft: theme.spacing.xs,
  },
  pricing: {
    alignItems: 'flex-end',
  },
  priceText: {
    ...theme.typography.body2,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: theme.spacing.xs,
  },
  bookingCard: {
    marginBottom: theme.spacing.md,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  bookingInfo: {
    flex: 1,
  },
  bookingTitle: {
    ...theme.typography.h4,
    color: theme.colors.textPrimary,
  },
  bookingDate: {
    ...theme.typography.body2,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  bookingTime: {
    ...theme.typography.caption,
    color: theme.colors.textDisabled,
    marginTop: theme.spacing.xs,
  },
  statusChip: {
    marginLeft: theme.spacing.md,
  },
  confirmedStatus: {
    backgroundColor: theme.colors.successContainer,
    borderColor: theme.colors.success,
  },
  pendingStatus: {
    backgroundColor: theme.colors.warningContainer,
    borderColor: theme.colors.warning,
  },
  cancelledStatus: {
    backgroundColor: theme.colors.errorContainer,
    borderColor: theme.colors.error,
  },
  bookingFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bookingCost: {
    ...theme.typography.h4,
    color: theme.colors.primary,
    fontWeight: '600',
  },
});

export default ServicesScreen;
