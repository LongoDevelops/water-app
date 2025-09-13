import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { Text, Card, Button, Avatar, Divider, useTheme } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';

import { RootState, AppDispatch } from '../../store';
import { theme } from '../../styles/theme';
import { getUserProfile } from '../../store/slices/userSlice';
import { logout } from '../../store/slices/authSlice';

const ProfileScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { profile } = useSelector((state: RootState) => state.user);
  const { user } = useSelector((state: RootState) => state.auth);

  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      await dispatch(getUserProfile()).unwrap();
    } catch (error) {
      console.error('Failed to load profile:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadProfile();
    setRefreshing(false);
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Logout', 
          style: 'destructive',
          onPress: () => dispatch(logout())
        },
      ]
    );
  };

  const formatJoinDate = (timestamp: number): string => {
    return new Date(timestamp).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long' 
    });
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

  const ProfileStat = ({ icon, label, value }: { icon: string; label: string; value: string }) => (
    <View style={styles.statItem}>
      <Icon name={icon} size={24} color={theme.colors.primary} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );

  const MenuItem = ({ 
    icon, 
    title, 
    subtitle, 
    onPress, 
    showArrow = true 
  }: { 
    icon: string; 
    title: string; 
    subtitle?: string; 
    onPress: () => void;
    showArrow?: boolean;
  }) => (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <View style={styles.menuItemLeft}>
        <View style={styles.menuIcon}>
          <Icon name={icon} size={24} color={theme.colors.primary} />
        </View>
        <View style={styles.menuItemText}>
          <Text style={styles.menuItemTitle}>{title}</Text>
          {subtitle && <Text style={styles.menuItemSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      {showArrow && (
        <Icon name="chevron-right" size={24} color={theme.colors.textSecondary} />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {/* Profile Header */}
        <Card style={styles.profileCard}>
          <Card.Content style={styles.profileContent}>
            <View style={styles.profileHeader}>
              <Avatar.Image
                size={80}
                source={profile?.profileImage ? { uri: profile.profileImage } : undefined}
                style={styles.avatar}
              />
              <View style={styles.profileInfo}>
                <Text style={styles.profileName}>{profile?.name || user?.name || 'User'}</Text>
                <Text style={styles.profileEmail}>{profile?.email || user?.email}</Text>
                <Text style={styles.profileJoinDate}>
                  Member since {profile?.joinDate ? formatJoinDate(profile.joinDate) : 'Unknown'}
                </Text>
              </View>
            </View>
            
            {profile?.bio && (
              <Text style={styles.profileBio}>{profile.bio}</Text>
            )}
          </Card.Content>
        </Card>

        {/* Stats */}
        {profile && (
          <Card style={styles.statsCard}>
            <Card.Content>
              <Text style={styles.sectionTitle}>Boating Stats</Text>
              <View style={styles.statsGrid}>
                <ProfileStat
                  icon="directions-boat"
                  label="Total Trips"
                  value={profile.totalTrips.toString()}
                />
                <ProfileStat
                  icon="straighten"
                  label="Distance"
                  value={formatDistance(profile.totalDistance)}
                />
                <ProfileStat
                  icon="access-time"
                  label="Time on Water"
                  value={formatDuration(profile.totalTime)}
                />
                <ProfileStat
                  icon="emoji-events"
                  label="Level"
                  value={profile.level.toString()}
                />
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Boats */}
        {profile?.boats && profile.boats.length > 0 && (
          <Card style={styles.boatsCard}>
            <Card.Content>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>My Boats</Text>
                <Button
                  mode="text"
                  onPress={() => navigation.navigate('BoatManagement')}
                  compact
                >
                  Manage
                </Button>
              </View>
              {profile.boats.slice(0, 2).map((boat) => (
                <View key={boat.id} style={styles.boatItem}>
                  <Icon name="directions-boat" size={20} color={theme.colors.textSecondary} />
                  <View style={styles.boatInfo}>
                    <Text style={styles.boatName}>{boat.name}</Text>
                    <Text style={styles.boatDetails}>
                      {boat.make} {boat.model} ({boat.year})
                    </Text>
                  </View>
                  <Chip mode="outlined" compact style={styles.boatTypeChip}>
                    {boat.type}
                  </Chip>
                </View>
              ))}
              {profile.boats.length > 2 && (
                <Text style={styles.moreBoatsText}>
                  +{profile.boats.length - 2} more boats
                </Text>
              )}
            </Card.Content>
          </Card>
        )}

        {/* Menu Items */}
        <Card style={styles.menuCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Account</Text>
            
            <MenuItem
              icon="person"
              title="Edit Profile"
              subtitle="Update your personal information"
              onPress={() => navigation.navigate('EditProfile')}
            />
            
            <MenuItem
              icon="directions-boat"
              title="My Boats"
              subtitle={`${profile?.boats?.length || 0} boats registered`}
              onPress={() => navigation.navigate('BoatManagement')}
            />
            
            <MenuItem
              icon="settings"
              title="Preferences"
              subtitle="Customize your app experience"
              onPress={() => navigation.navigate('UserPreferences')}
            />
            
            <MenuItem
              icon="emergency"
              title="Emergency Contacts"
              subtitle={`${profile?.emergencyContacts?.length || 0} contacts`}
              onPress={() => navigation.navigate('EmergencyContacts')}
            />
            
            <Divider style={styles.divider} />
            
            <MenuItem
              icon="help"
              title="Help & Support"
              subtitle="Get help and contact support"
              onPress={() => navigation.navigate('Help')}
            />
            
            <MenuItem
              icon="info"
              title="About"
              subtitle="App version and information"
              onPress={() => navigation.navigate('About')}
            />
            
            <MenuItem
              icon="privacy-tip"
              title="Privacy Policy"
              onPress={() => navigation.navigate('PrivacyPolicy')}
            />
            
            <MenuItem
              icon="description"
              title="Terms of Service"
              onPress={() => navigation.navigate('TermsOfService')}
            />
            
            <Divider style={styles.divider} />
            
            <MenuItem
              icon="logout"
              title="Logout"
              onPress={handleLogout}
              showArrow={false}
            />
          </Card.Content>
        </Card>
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
  profileCard: {
    marginBottom: theme.spacing.md,
    ...theme.shadows.sm,
  },
  profileContent: {
    padding: theme.spacing.lg,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  avatar: {
    marginRight: theme.spacing.md,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    ...theme.typography.h3,
    color: theme.colors.textPrimary,
  },
  profileEmail: {
    ...theme.typography.body2,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  profileJoinDate: {
    ...theme.typography.caption,
    color: theme.colors.textDisabled,
    marginTop: theme.spacing.xs,
  },
  profileBio: {
    ...theme.typography.body2,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
  },
  statsCard: {
    marginBottom: theme.spacing.md,
    ...theme.shadows.sm,
  },
  sectionTitle: {
    ...theme.typography.h4,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    ...theme.typography.h4,
    color: theme.colors.primary,
    fontWeight: 'bold',
    marginTop: theme.spacing.xs,
  },
  statLabel: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
    textAlign: 'center',
  },
  boatsCard: {
    marginBottom: theme.spacing.md,
    ...theme.shadows.sm,
  },
  boatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
  },
  boatInfo: {
    flex: 1,
    marginLeft: theme.spacing.sm,
  },
  boatName: {
    ...theme.typography.body1,
    color: theme.colors.textPrimary,
  },
  boatDetails: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  boatTypeChip: {
    marginLeft: theme.spacing.sm,
  },
  moreBoatsText: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginTop: theme.spacing.sm,
    fontStyle: 'italic',
  },
  menuCard: {
    ...theme.shadows.sm,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.md,
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  menuItemText: {
    flex: 1,
  },
  menuItemTitle: {
    ...theme.typography.body1,
    color: theme.colors.textPrimary,
  },
  menuItemSubtitle: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  divider: {
    marginVertical: theme.spacing.sm,
  },
});

export default ProfileScreen;
