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
import { Text, Card, Button, Chip, useTheme } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';

import { RootState, AppDispatch } from '../../store';
import { theme } from '../../styles/theme';
import { sendSOS, getEmergencyContacts, getSafetyTips } from '../../store/slices/safetySlice';
import { getCurrentLocation } from '../../store/slices/navigationSlice';

const SafetyScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { emergencyContacts, safetyTips, isEmergencyMode } = useSelector(
    (state: RootState) => state.safety
  );
  const { currentLocation } = useSelector((state: RootState) => state.navigation);

  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadSafetyData();
  }, []);

  const loadSafetyData = async () => {
    try {
      dispatch(getEmergencyContacts());
      dispatch(getSafetyTips({}));
      if (currentLocation) {
        dispatch(getCurrentLocation());
      }
    } catch (error) {
      console.error('Failed to load safety data:', error);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadSafetyData();
    setRefreshing(false);
  };

  const handleSOS = () => {
    Alert.alert(
      'Emergency SOS',
      'Are you in immediate danger? This will alert emergency services and nearby boaters.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send SOS',
          style: 'destructive',
          onPress: async () => {
            if (currentLocation) {
              try {
                await dispatch(sendSOS(currentLocation)).unwrap();
                Alert.alert(
                  'SOS Sent',
                  'Emergency services and nearby boaters have been alerted. Help is on the way.',
                  [{ text: 'OK' }]
                );
              } catch (error: any) {
                Alert.alert('Error', error.message || 'Failed to send SOS');
              }
            } else {
              Alert.alert('Location Error', 'Unable to determine your location');
            }
          },
        },
      ]
    );
  };

  const EmergencyButton = ({ 
    icon, 
    title, 
    subtitle, 
    color, 
    onPress 
  }: { 
    icon: string; 
    title: string; 
    subtitle: string; 
    color: string; 
    onPress: () => void;
  }) => (
    <TouchableOpacity style={styles.emergencyButton} onPress={onPress}>
      <View style={[styles.emergencyIcon, { backgroundColor: color }]}>
        <Icon name={icon} size={24} color="#FFFFFF" />
      </View>
      <View style={styles.emergencyText}>
        <Text style={styles.emergencyTitle}>{title}</Text>
        <Text style={styles.emergencySubtitle}>{subtitle}</Text>
      </View>
    </TouchableOpacity>
  );

  const SafetyTip = ({ tip }: { tip: any }) => (
    <Card style={styles.tipCard}>
      <Card.Content>
        <View style={styles.tipHeader}>
          <Icon name="lightbulb" size={20} color={theme.colors.warning} />
          <Text style={styles.tipTitle}>{tip.title}</Text>
        </View>
        <Text style={styles.tipDescription}>{tip.description}</Text>
        <View style={styles.tipTags}>
          <Chip mode="outlined" compact style={styles.tipChip}>
            {tip.category}
          </Chip>
          <Chip mode="outlined" compact style={styles.tipChip}>
            {tip.skillLevel}
          </Chip>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {/* Emergency Actions */}
        <Card style={[styles.emergencyCard, isEmergencyMode && styles.emergencyModeCard]}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Emergency Actions</Text>
            
            <TouchableOpacity
              style={styles.sosButton}
              onPress={handleSOS}
            >
              <View style={styles.sosIcon}>
                <Icon name="emergency" size={32} color="#FFFFFF" />
              </View>
              <View style={styles.sosText}>
                <Text style={styles.sosTitle}>EMERGENCY SOS</Text>
                <Text style={styles.sosSubtitle}>Alert emergency services and nearby boaters</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.emergencyActions}>
              <EmergencyButton
                icon="phone"
                title="Call Coast Guard"
                subtitle="Direct emergency line"
                color={theme.colors.primary}
                onPress={() => {
                  // Handle coast guard call
                  Alert.alert('Coast Guard', 'Calling Coast Guard...');
                }}
              />
              
              <EmergencyButton
                icon="medical-services"
                title="Medical Emergency"
                subtitle="Request medical assistance"
                color={theme.colors.error}
                onPress={() => {
                  navigation.navigate('MedicalEmergency');
                }}
              />
              
              <EmergencyButton
                icon="build"
                title="Mechanical Issue"
                subtitle="Report mechanical problems"
                color={theme.colors.warning}
                onPress={() => {
                  navigation.navigate('MechanicalEmergency');
                }}
              />
            </View>
          </Card.Content>
        </Card>

        {/* Emergency Contacts */}
        <Card style={styles.contactsCard}>
          <Card.Content>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Emergency Contacts</Text>
              <Button
                mode="text"
                onPress={() => navigation.navigate('EmergencyContacts')}
                compact
              >
                Manage
              </Button>
            </View>
            
            {emergencyContacts.length === 0 ? (
              <View style={styles.emptyContacts}>
                <Icon name="contacts" size={48} color={theme.colors.textDisabled} />
                <Text style={styles.emptyText}>No emergency contacts</Text>
                <Text style={styles.emptySubtext}>Add emergency contacts for quick access</Text>
                <Button
                  mode="outlined"
                  onPress={() => navigation.navigate('EmergencyContacts')}
                  style={styles.addContactButton}
                >
                  Add Contact
                </Button>
              </View>
            ) : (
              emergencyContacts.slice(0, 3).map((contact) => (
                <TouchableOpacity key={contact.id} style={styles.contactItem}>
                  <View style={styles.contactInfo}>
                    <Text style={styles.contactName}>{contact.name}</Text>
                    <Text style={styles.contactRelationship}>{contact.relationship}</Text>
                  </View>
                  <View style={styles.contactActions}>
                    <TouchableOpacity style={styles.callButton}>
                      <Icon name="phone" size={20} color={theme.colors.primary} />
                    </TouchableOpacity>
                    {contact.isPrimary && (
                      <Chip mode="outlined" compact style={styles.primaryChip}>
                        Primary
                      </Chip>
                    )}
                  </View>
                </TouchableOpacity>
              ))
            )}
          </Card.Content>
        </Card>

        {/* Safety Tips */}
        <Card style={styles.tipsCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Safety Tips</Text>
            
            {safetyTips.length === 0 ? (
              <View style={styles.emptyTips}>
                <Icon name="lightbulb" size={48} color={theme.colors.textDisabled} />
                <Text style={styles.emptyText}>No safety tips available</Text>
                <Text style={styles.emptySubtext}>Check back later for safety information</Text>
              </View>
            ) : (
              safetyTips.slice(0, 5).map((tip) => (
                <SafetyTip key={tip.id} tip={tip} />
              ))
            )}
          </Card.Content>
        </Card>

        {/* Weather Alerts */}
        <Card style={styles.weatherCard}>
          <Card.Content>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Weather Alerts</Text>
              <Button
                mode="text"
                onPress={() => navigation.navigate('WeatherAlerts')}
                compact
              >
                View All
              </Button>
            </View>
            
            <View style={styles.weatherStatus}>
              <Icon name="cloud" size={24} color={theme.colors.info} />
              <Text style={styles.weatherText}>No active weather alerts</Text>
            </View>
          </Card.Content>
        </Card>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('SafetyChecklist')}
          >
            <Icon name="checklist" size={24} color={theme.colors.primary} />
            <Text style={styles.quickActionText}>Safety Checklist</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('ReportHazard')}
          >
            <Icon name="report" size={24} color={theme.colors.warning} />
            <Text style={styles.quickActionText}>Report Hazard</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.quickAction}
            onPress={() => navigation.navigate('SafetyResources')}
          >
            <Icon name="book" size={24} color={theme.colors.primary} />
            <Text style={styles.quickActionText}>Resources</Text>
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
  emergencyCard: {
    marginBottom: theme.spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.error,
    ...theme.shadows.sm,
  },
  emergencyModeCard: {
    backgroundColor: theme.colors.errorContainer,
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
  sosButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.error,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.md,
    ...theme.shadows.md,
  },
  sosIcon: {
    marginRight: theme.spacing.md,
  },
  sosText: {
    flex: 1,
  },
  sosTitle: {
    ...theme.typography.h4,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  sosSubtitle: {
    ...theme.typography.body2,
    color: '#FFFFFF',
    opacity: 0.9,
    marginTop: theme.spacing.xs,
  },
  emergencyActions: {
    gap: theme.spacing.sm,
  },
  emergencyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    ...theme.shadows.sm,
  },
  emergencyIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  emergencyText: {
    flex: 1,
  },
  emergencyTitle: {
    ...theme.typography.h4,
    color: theme.colors.textPrimary,
  },
  emergencySubtitle: {
    ...theme.typography.body2,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  contactsCard: {
    marginBottom: theme.spacing.md,
    ...theme.shadows.sm,
  },
  emptyContacts: {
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
  addContactButton: {
    marginTop: theme.spacing.md,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  contactInfo: {
    flex: 1,
  },
  contactName: {
    ...theme.typography.body1,
    color: theme.colors.textPrimary,
  },
  contactRelationship: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  contactActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  callButton: {
    padding: theme.spacing.sm,
    marginRight: theme.spacing.sm,
  },
  primaryChip: {
    backgroundColor: theme.colors.primaryContainer,
    borderColor: theme.colors.primary,
  },
  tipsCard: {
    marginBottom: theme.spacing.md,
    ...theme.shadows.sm,
  },
  emptyTips: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
  },
  tipCard: {
    marginBottom: theme.spacing.sm,
    backgroundColor: theme.colors.surfaceVariant,
  },
  tipHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  tipTitle: {
    ...theme.typography.h4,
    color: theme.colors.textPrimary,
    marginLeft: theme.spacing.sm,
  },
  tipDescription: {
    ...theme.typography.body2,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  tipTags: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
  },
  tipChip: {
    backgroundColor: theme.colors.surface,
  },
  weatherCard: {
    marginBottom: theme.spacing.md,
    ...theme.shadows.sm,
  },
  weatherStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.infoContainer,
    borderRadius: theme.borderRadius.md,
  },
  weatherText: {
    ...theme.typography.body1,
    color: theme.colors.onInfoContainer,
    marginLeft: theme.spacing.sm,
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

export default SafetyScreen;
