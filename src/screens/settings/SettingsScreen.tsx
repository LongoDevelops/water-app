import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from 'react-native';
import { useSelector } from 'react-redux';
import { Text, Card, Divider, useTheme } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';

import { RootState } from '../../store';
import { theme } from '../../styles/theme';

const SettingsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user } = useSelector((state: RootState) => state.auth);
  
  const [settings, setSettings] = useState({
    notifications: {
      hazards: true,
      weather: true,
      events: true,
      emergency: true,
    },
    location: {
      shareLocation: true,
      backgroundLocation: true,
    },
    map: {
      showTraffic: true,
      showHazards: true,
      showEvents: true,
      showDocks: true,
    },
    privacy: {
      shareBoatingActivity: false,
      allowFriendRequests: true,
    },
    navigation: {
      voiceGuidance: true,
      autoReroute: true,
      speedAlerts: true,
      depthAlerts: true,
    },
  });

  const updateSetting = (category: string, key: string, value: boolean) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category as keyof typeof prev],
        [key]: value,
      },
    }));
  };

  const SettingItem = ({
    icon,
    title,
    subtitle,
    value,
    onValueChange,
    type = 'switch',
    onPress,
  }: {
    icon: string;
    title: string;
    subtitle?: string;
    value?: boolean;
    onValueChange?: (value: boolean) => void;
    type?: 'switch' | 'navigation';
    onPress?: () => void;
  }) => (
    <TouchableOpacity
      style={styles.settingItem}
      onPress={type === 'navigation' ? onPress : undefined}
      disabled={type === 'switch'}
    >
      <View style={styles.settingLeft}>
        <View style={styles.settingIcon}>
          <Icon name={icon} size={24} color={theme.colors.primary} />
        </View>
        <View style={styles.settingText}>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      {type === 'switch' && onValueChange !== undefined ? (
        <Switch
          value={value || false}
          onValueChange={onValueChange}
          trackColor={{ false: theme.colors.surfaceVariant, true: theme.colors.primaryContainer }}
          thumbColor={value ? theme.colors.primary : theme.colors.surface}
        />
      ) : (
        <Icon name="chevron-right" size={24} color={theme.colors.textSecondary} />
      )}
    </TouchableOpacity>
  );

  const handleExportData = () => {
    Alert.alert(
      'Export Data',
      'This will export all your boating data, trips, and preferences. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Export', onPress: () => {
          // Handle data export
          Alert.alert('Success', 'Data export started. You will receive an email when ready.');
        }},
      ]
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Delete Account',
      'This action cannot be undone. All your data will be permanently deleted.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Confirm Deletion',
              'Type "DELETE" to confirm account deletion',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: () => {
                  // Handle account deletion
                  Alert.alert('Account Deleted', 'Your account has been deleted.');
                }},
              ]
            );
          }
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* Account Settings */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Account</Text>
            
            <SettingItem
              icon="person"
              title="Profile"
              subtitle="Edit your profile information"
              type="navigation"
              onPress={() => navigation.navigate('EditProfile')}
            />
            
            <SettingItem
              icon="security"
              title="Privacy & Security"
              subtitle="Manage your privacy settings"
              type="navigation"
              onPress={() => navigation.navigate('PrivacySettings')}
            />
            
            <SettingItem
              icon="download"
              title="Export Data"
              subtitle="Download your boating data"
              type="navigation"
              onPress={handleExportData}
            />
          </Card.Content>
        </Card>

        {/* Notifications */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Notifications</Text>
            
            <SettingItem
              icon="warning"
              title="Hazard Alerts"
              subtitle="Get notified about hazards on your route"
              value={settings.notifications.hazards}
              onValueChange={(value) => updateSetting('notifications', 'hazards', value)}
            />
            
            <SettingItem
              icon="cloud"
              title="Weather Alerts"
              subtitle="Receive weather warnings and updates"
              value={settings.notifications.weather}
              onValueChange={(value) => updateSetting('notifications', 'weather', value)}
            />
            
            <SettingItem
              icon="event"
              title="Event Notifications"
              subtitle="Get notified about nearby events"
              value={settings.notifications.events}
              onValueChange={(value) => updateSetting('notifications', 'events', value)}
            />
            
            <SettingItem
              icon="emergency"
              title="Emergency Alerts"
              subtitle="Critical safety notifications"
              value={settings.notifications.emergency}
              onValueChange={(value) => updateSetting('notifications', 'emergency', value)}
            />
          </Card.Content>
        </Card>

        {/* Location & Privacy */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Location & Privacy</Text>
            
            <SettingItem
              icon="location-on"
              title="Share Location"
              subtitle="Allow friends to see your location"
              value={settings.location.shareLocation}
              onValueChange={(value) => updateSetting('location', 'shareLocation', value)}
            />
            
            <SettingItem
              icon="location-searching"
              title="Background Location"
              subtitle="Track location when app is closed"
              value={settings.location.backgroundLocation}
              onValueChange={(value) => updateSetting('location', 'backgroundLocation', value)}
            />
            
            <SettingItem
              icon="share"
              title="Share Boating Activity"
              subtitle="Share your trips and achievements"
              value={settings.privacy.shareBoatingActivity}
              onValueChange={(value) => updateSetting('privacy', 'shareBoatingActivity', value)}
            />
            
            <SettingItem
              icon="person-add"
              title="Friend Requests"
              subtitle="Allow others to send friend requests"
              value={settings.privacy.allowFriendRequests}
              onValueChange={(value) => updateSetting('privacy', 'allowFriendRequests', value)}
            />
          </Card.Content>
        </Card>

        {/* Map Settings */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Map Display</Text>
            
            <SettingItem
              icon="traffic"
              title="Show Traffic"
              subtitle="Display boat traffic on map"
              value={settings.map.showTraffic}
              onValueChange={(value) => updateSetting('map', 'showTraffic', value)}
            />
            
            <SettingItem
              icon="warning"
              title="Show Hazards"
              subtitle="Display reported hazards"
              value={settings.map.showHazards}
              onValueChange={(value) => updateSetting('map', 'showHazards', value)}
            />
            
            <SettingItem
              icon="event"
              title="Show Events"
              subtitle="Display nearby events"
              value={settings.map.showEvents}
              onValueChange={(value) => updateSetting('map', 'showEvents', value)}
            />
            
            <SettingItem
              icon="dock"
              title="Show Docks"
              subtitle="Display marinas and docking spots"
              value={settings.map.showDocks}
              onValueChange={(value) => updateSetting('map', 'showDocks', value)}
            />
          </Card.Content>
        </Card>

        {/* Navigation Settings */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Navigation</Text>
            
            <SettingItem
              icon="volume-up"
              title="Voice Guidance"
              subtitle="Audio navigation instructions"
              value={settings.navigation.voiceGuidance}
              onValueChange={(value) => updateSetting('navigation', 'voiceGuidance', value)}
            />
            
            <SettingItem
              icon="route"
              title="Auto Reroute"
              subtitle="Automatically find alternative routes"
              value={settings.navigation.autoReroute}
              onValueChange={(value) => updateSetting('navigation', 'autoReroute', value)}
            />
            
            <SettingItem
              icon="speed"
              title="Speed Alerts"
              subtitle="Notify when exceeding speed limits"
              value={settings.navigation.speedAlerts}
              onValueChange={(value) => updateSetting('navigation', 'speedAlerts', value)}
            />
            
            <SettingItem
              icon="straighten"
              title="Depth Alerts"
              subtitle="Warn about shallow water"
              value={settings.navigation.depthAlerts}
              onValueChange={(value) => updateSetting('navigation', 'depthAlerts', value)}
            />
          </Card.Content>
        </Card>

        {/* App Settings */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>App</Text>
            
            <SettingItem
              icon="language"
              title="Language"
              subtitle="English"
              type="navigation"
              onPress={() => navigation.navigate('LanguageSettings')}
            />
            
            <SettingItem
              icon="palette"
              title="Theme"
              subtitle="Light"
              type="navigation"
              onPress={() => navigation.navigate('ThemeSettings')}
            />
            
            <SettingItem
              icon="storage"
              title="Storage"
              subtitle="Manage offline maps and data"
              type="navigation"
              onPress={() => navigation.navigate('StorageSettings')}
            />
            
            <SettingItem
              icon="update"
              title="Check for Updates"
              subtitle="App version 1.0.0"
              type="navigation"
              onPress={() => {
                Alert.alert('Updates', 'You are using the latest version');
              }}
            />
          </Card.Content>
        </Card>

        {/* Support */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Support</Text>
            
            <SettingItem
              icon="help"
              title="Help Center"
              subtitle="Get help and tutorials"
              type="navigation"
              onPress={() => navigation.navigate('Help')}
            />
            
            <SettingItem
              icon="bug-report"
              title="Report Bug"
              subtitle="Report issues or problems"
              type="navigation"
              onPress={() => navigation.navigate('ReportBug')}
            />
            
            <SettingItem
              icon="feedback"
              title="Send Feedback"
              subtitle="Share your thoughts"
              type="navigation"
              onPress={() => navigation.navigate('Feedback')}
            />
            
            <SettingItem
              icon="info"
              title="About"
              subtitle="App information and credits"
              type="navigation"
              onPress={() => navigation.navigate('About')}
            />
          </Card.Content>
        </Card>

        {/* Danger Zone */}
        <Card style={[styles.sectionCard, styles.dangerCard]}>
          <Card.Content>
            <Text style={[styles.sectionTitle, { color: theme.colors.error }]}>Danger Zone</Text>
            
            <SettingItem
              icon="delete-forever"
              title="Delete Account"
              subtitle="Permanently delete your account"
              type="navigation"
              onPress={handleDeleteAccount}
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
  sectionCard: {
    marginBottom: theme.spacing.md,
    ...theme.shadows.sm,
  },
  dangerCard: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.error,
  },
  sectionTitle: {
    ...theme.typography.h4,
    color: theme.colors.textPrimary,
    marginBottom: theme.spacing.md,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  settingText: {
    flex: 1,
  },
  settingTitle: {
    ...theme.typography.body1,
    color: theme.colors.textPrimary,
  },
  settingSubtitle: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
});

export default SettingsScreen;
