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
import { getEvents, getFishingSpots, getAchievements, getLeaderboard } from '../../store/slices/socialSlice';

const SocialScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { events, fishingSpots, achievements, leaderboard } = useSelector(
    (state: RootState) => state.social
  );
  const { currentLocation } = useSelector((state: RootState) => state.navigation);

  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'events' | 'fishing' | 'achievements' | 'leaderboard'>('events');

  useEffect(() => {
    loadData();
  }, [currentLocation]);

  const loadData = async () => {
    if (currentLocation) {
      dispatch(getEvents(currentLocation));
      dispatch(getFishingSpots(currentLocation));
      dispatch(getAchievements());
      dispatch(getLeaderboard());
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const formatEventTime = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderEvents = () => (
    <View style={styles.tabContent}>
      <View style={styles.tabHeader}>
        <Text style={styles.tabTitle}>Upcoming Events</Text>
        <Button
          mode="outlined"
          onPress={() => navigation.navigate('CreateEvent')}
          compact
          icon="plus"
        >
          Create Event
        </Button>
      </View>
      
      {events.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Card.Content style={styles.emptyContent}>
            <Icon name="event" size={48} color={theme.colors.textDisabled} />
            <Text style={styles.emptyText}>No events nearby</Text>
            <Text style={styles.emptySubtext}>Be the first to create an event in your area!</Text>
          </Card.Content>
        </Card>
      ) : (
        events.slice(0, 5).map((event) => (
          <Card key={event.id} style={styles.eventCard}>
            <Card.Content>
              <View style={styles.eventHeader}>
                <View style={styles.eventInfo}>
                  <Text style={styles.eventTitle}>{event.title}</Text>
                  <Text style={styles.eventLocation}>{event.location.name}</Text>
                  <Text style={styles.eventTime}>{formatEventTime(event.startTime)}</Text>
                </View>
                <Chip
                  mode="outlined"
                  compact
                  style={styles.eventTypeChip}
                >
                  {event.type}
                </Chip>
              </View>
              <Text style={styles.eventDescription} numberOfLines={2}>
                {event.description}
              </Text>
              <View style={styles.eventFooter}>
                <View style={styles.attendees}>
                  <Icon name="people" size={16} color={theme.colors.textSecondary} />
                  <Text style={styles.attendeesText}>
                    {event.attendees.length}{event.maxAttendees ? `/${event.maxAttendees}` : ''}
                  </Text>
                </View>
                <Button
                  mode="text"
                  onPress={() => navigation.navigate('EventDetails', { eventId: event.id })}
                  compact
                >
                  View Details
                </Button>
              </View>
            </Card.Content>
          </Card>
        ))
      )}
    </View>
  );

  const renderFishingSpots = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Fishing Spots</Text>
      
      {fishingSpots.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Card.Content style={styles.emptyContent}>
            <Icon name="fishing" size={48} color={theme.colors.textDisabled} />
            <Text style={styles.emptyText}>No fishing spots nearby</Text>
            <Text style={styles.emptySubtext}>Check back later for new fishing spots!</Text>
          </Card.Content>
        </Card>
      ) : (
        fishingSpots.slice(0, 5).map((spot) => (
          <Card key={spot.id} style={styles.fishingCard}>
            <Card.Content>
              <View style={styles.fishingHeader}>
                <Text style={styles.fishingTitle}>{spot.name}</Text>
                <View style={styles.rating}>
                  <Icon name="star" size={16} color={theme.colors.warning} />
                  <Text style={styles.ratingText}>{spot.rating.toFixed(1)}</Text>
                </View>
              </View>
              <View style={styles.fishTypes}>
                {spot.fishTypes.slice(0, 3).map((fish, index) => (
                  <Chip key={index} mode="outlined" compact style={styles.fishChip}>
                    {fish}
                  </Chip>
                ))}
                {spot.fishTypes.length > 3 && (
                  <Chip mode="outlined" compact style={styles.fishChip}>
                    +{spot.fishTypes.length - 3}
                  </Chip>
                )}
              </View>
              <View style={styles.fishingFooter}>
                <Chip
                  mode="outlined"
                  compact
                  style={[
                    styles.difficultyChip,
                    spot.difficulty === 'easy' && styles.easyDifficulty,
                    spot.difficulty === 'medium' && styles.mediumDifficulty,
                    spot.difficulty === 'hard' && styles.hardDifficulty,
                  ]}
                >
                  {spot.difficulty}
                </Chip>
                <Text style={styles.recentCatches}>
                  {spot.recentCatches.length} recent catches
                </Text>
              </View>
            </Card.Content>
          </Card>
        ))
      )}
    </View>
  );

  const renderAchievements = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Achievements</Text>
      
      {achievements.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Card.Content style={styles.emptyContent}>
            <Icon name="emoji-events" size={48} color={theme.colors.textDisabled} />
            <Text style={styles.emptyText}>No achievements yet</Text>
            <Text style={styles.emptySubtext}>Start boating to earn your first achievement!</Text>
          </Card.Content>
        </Card>
      ) : (
        achievements.slice(0, 10).map((achievement) => (
          <Card key={achievement.id} style={styles.achievementCard}>
            <Card.Content>
              <View style={styles.achievementHeader}>
                <View style={styles.achievementIcon}>
                  <Icon name={achievement.icon} size={24} color={
                    achievement.unlockedAt ? theme.colors.warning : theme.colors.textDisabled
                  } />
                </View>
                <View style={styles.achievementInfo}>
                  <Text style={[
                    styles.achievementTitle,
                    !achievement.unlockedAt && styles.lockedAchievement
                  ]}>
                    {achievement.name}
                  </Text>
                  <Text style={styles.achievementDescription}>
                    {achievement.description}
                  </Text>
                </View>
                <View style={styles.achievementPoints}>
                  <Text style={styles.pointsText}>{achievement.points} pts</Text>
                </View>
              </View>
              {achievement.progress !== undefined && achievement.maxProgress && (
                <View style={styles.progressContainer}>
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        { width: `${(achievement.progress / achievement.maxProgress) * 100}%` }
                      ]}
                    />
                  </View>
                  <Text style={styles.progressText}>
                    {achievement.progress}/{achievement.maxProgress}
                  </Text>
                </View>
              )}
            </Card.Content>
          </Card>
        ))
      )}
    </View>
  );

  const renderLeaderboard = () => (
    <View style={styles.tabContent}>
      <Text style={styles.tabTitle}>Leaderboard</Text>
      
      {leaderboard.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Card.Content style={styles.emptyContent}>
            <Icon name="leaderboard" size={48} color={theme.colors.textDisabled} />
            <Text style={styles.emptyText}>No leaderboard data</Text>
            <Text style={styles.emptySubtext}>Check back later for rankings!</Text>
          </Card.Content>
        </Card>
      ) : (
        leaderboard.map((user, index) => (
          <Card key={user.userId} style={styles.leaderboardCard}>
            <Card.Content>
              <View style={styles.leaderboardItem}>
                <View style={styles.rankContainer}>
                  <Text style={[
                    styles.rankText,
                    index < 3 && styles.topRank
                  ]}>
                    #{user.rank}
                  </Text>
                </View>
                <View style={styles.userInfo}>
                  <Text style={styles.userName}>{user.name}</Text>
                  <Text style={styles.userPoints}>{user.points.toLocaleString()} points</Text>
                </View>
                {index < 3 && (
                  <View style={styles.medalContainer}>
                    <Icon
                      name={index === 0 ? 'emoji-events' : index === 1 ? 'looks-two' : 'looks-3'}
                      size={24}
                      color={index === 0 ? '#FFD700' : index === 1 ? '#C0C0C0' : '#CD7F32'}
                    />
                  </View>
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
            { key: 'events', label: 'Events', icon: 'event' },
            { key: 'fishing', label: 'Fishing', icon: 'fishing' },
            { key: 'achievements', label: 'Achievements', icon: 'emoji-events' },
            { key: 'leaderboard', label: 'Leaderboard', icon: 'leaderboard' },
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
        {activeTab === 'events' && renderEvents()}
        {activeTab === 'fishing' && renderFishingSpots()}
        {activeTab === 'achievements' && renderAchievements()}
        {activeTab === 'leaderboard' && renderLeaderboard()}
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
  eventCard: {
    marginBottom: theme.spacing.md,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.sm,
  },
  eventInfo: {
    flex: 1,
  },
  eventTitle: {
    ...theme.typography.h4,
    color: theme.colors.textPrimary,
  },
  eventLocation: {
    ...theme.typography.body2,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  eventTime: {
    ...theme.typography.caption,
    color: theme.colors.textDisabled,
    marginTop: theme.spacing.xs,
  },
  eventTypeChip: {
    marginLeft: theme.spacing.sm,
  },
  eventDescription: {
    ...theme.typography.body2,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.sm,
  },
  eventFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  attendees: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  attendeesText: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    marginLeft: theme.spacing.xs,
  },
  fishingCard: {
    marginBottom: theme.spacing.md,
  },
  fishingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  fishingTitle: {
    ...theme.typography.h4,
    color: theme.colors.textPrimary,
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
  fishTypes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: theme.spacing.sm,
  },
  fishChip: {
    marginRight: theme.spacing.xs,
    marginBottom: theme.spacing.xs,
  },
  fishingFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  difficultyChip: {
    borderColor: theme.colors.textSecondary,
  },
  easyDifficulty: {
    backgroundColor: theme.colors.successContainer,
    borderColor: theme.colors.success,
  },
  mediumDifficulty: {
    backgroundColor: theme.colors.warningContainer,
    borderColor: theme.colors.warning,
  },
  hardDifficulty: {
    backgroundColor: theme.colors.errorContainer,
    borderColor: theme.colors.error,
  },
  recentCatches: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
  },
  achievementCard: {
    marginBottom: theme.spacing.md,
  },
  achievementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  achievementIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.md,
  },
  achievementInfo: {
    flex: 1,
  },
  achievementTitle: {
    ...theme.typography.h4,
    color: theme.colors.textPrimary,
  },
  lockedAchievement: {
    color: theme.colors.textDisabled,
  },
  achievementDescription: {
    ...theme.typography.body2,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  achievementPoints: {
    alignItems: 'flex-end',
  },
  pointsText: {
    ...theme.typography.body2,
    color: theme.colors.primary,
    fontWeight: '600',
  },
  progressContainer: {
    marginTop: theme.spacing.sm,
  },
  progressBar: {
    height: 4,
    backgroundColor: theme.colors.surfaceVariant,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: theme.colors.primary,
  },
  progressText: {
    ...theme.typography.caption,
    color: theme.colors.textSecondary,
    textAlign: 'right',
    marginTop: theme.spacing.xs,
  },
  leaderboardCard: {
    marginBottom: theme.spacing.md,
  },
  leaderboardItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rankContainer: {
    width: 40,
    alignItems: 'center',
  },
  rankText: {
    ...theme.typography.h4,
    color: theme.colors.textSecondary,
    fontWeight: 'bold',
  },
  topRank: {
    color: theme.colors.primary,
  },
  userInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  userName: {
    ...theme.typography.h4,
    color: theme.colors.textPrimary,
  },
  userPoints: {
    ...theme.typography.body2,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.xs,
  },
  medalContainer: {
    marginLeft: theme.spacing.md,
  },
});

export default SocialScreen;
