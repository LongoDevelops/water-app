import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSelector } from 'react-redux';
import Icon from 'react-native-vector-icons/MaterialIcons';

import { RootState } from '../store';
import { theme } from '../styles/theme';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';

// Main Screens
import MapScreen from '../screens/main/MapScreen';
import NavigationScreen from '../screens/main/NavigationScreen';
import SocialScreen from '../screens/main/SocialScreen';
import ServicesScreen from '../screens/main/ServicesScreen';
import ProfileScreen from '../screens/main/ProfileScreen';

// Additional Screens
import SettingsScreen from '../screens/settings/SettingsScreen';
import SafetyScreen from '../screens/safety/SafetyScreen';
import EmergencyContactsScreen from '../screens/safety/EmergencyContactsScreen';
import BoatManagementScreen from '../screens/profile/BoatManagementScreen';
import UserPreferencesScreen from '../screens/profile/UserPreferencesScreen';
import EventDetailsScreen from '../screens/social/EventDetailsScreen';
import CreateEventScreen from '../screens/social/CreateEventScreen';
import DockDetailsScreen from '../screens/services/DockDetailsScreen';
import ServiceDetailsScreen from '../screens/services/ServiceDetailsScreen';
import BookingScreen from '../screens/services/BookingScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const AuthStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: theme.colors.background },
    }}
  >
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
    <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
  </Stack.Navigator>
);

const MainTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      tabBarIcon: ({ focused, color, size }) => {
        let iconName: string;

        switch (route.name) {
          case 'Map':
            iconName = 'map';
            break;
          case 'Navigation':
            iconName = 'navigation';
            break;
          case 'Social':
            iconName = 'people';
            break;
          case 'Services':
            iconName = 'local-shipping';
            break;
          case 'Profile':
            iconName = 'person';
            break;
          default:
            iconName = 'help';
        }

        return <Icon name={iconName} size={size} color={color} />;
      },
      tabBarActiveTintColor: theme.colors.primary,
      tabBarInactiveTintColor: theme.colors.textSecondary,
      tabBarStyle: {
        backgroundColor: theme.colors.surface,
        borderTopColor: theme.colors.border,
        paddingBottom: 5,
        paddingTop: 5,
        height: 60,
      },
      headerShown: false,
    })}
  >
    <Tab.Screen 
      name="Map" 
      component={MapScreen}
      options={{ tabBarLabel: 'Map' }}
    />
    <Tab.Screen 
      name="Navigation" 
      component={NavigationScreen}
      options={{ tabBarLabel: 'Navigate' }}
    />
    <Tab.Screen 
      name="Social" 
      component={SocialScreen}
      options={{ tabBarLabel: 'Community' }}
    />
    <Tab.Screen 
      name="Services" 
      component={ServicesScreen}
      options={{ tabBarLabel: 'Services' }}
    />
    <Tab.Screen 
      name="Profile" 
      component={ProfileScreen}
      options={{ tabBarLabel: 'Profile' }}
    />
  </Tab.Navigator>
);

const MainStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: {
        backgroundColor: theme.colors.primary,
      },
      headerTintColor: theme.colors.onPrimary,
      headerTitleStyle: {
        fontWeight: 'bold',
      },
      cardStyle: { backgroundColor: theme.colors.background },
    }}
  >
    <Stack.Screen 
      name="MainTabs" 
      component={MainTabs}
      options={{ headerShown: false }}
    />
    
    {/* Settings Screens */}
    <Stack.Screen 
      name="Settings" 
      component={SettingsScreen}
      options={{ title: 'Settings' }}
    />
    
    {/* Safety Screens */}
    <Stack.Screen 
      name="Safety" 
      component={SafetyScreen}
      options={{ title: 'Safety Center' }}
    />
    <Stack.Screen 
      name="EmergencyContacts" 
      component={EmergencyContactsScreen}
      options={{ title: 'Emergency Contacts' }}
    />
    
    {/* Profile Screens */}
    <Stack.Screen 
      name="BoatManagement" 
      component={BoatManagementScreen}
      options={{ title: 'My Boats' }}
    />
    <Stack.Screen 
      name="UserPreferences" 
      component={UserPreferencesScreen}
      options={{ title: 'Preferences' }}
    />
    
    {/* Social Screens */}
    <Stack.Screen 
      name="EventDetails" 
      component={EventDetailsScreen}
      options={{ title: 'Event Details' }}
    />
    <Stack.Screen 
      name="CreateEvent" 
      component={CreateEventScreen}
      options={{ title: 'Create Event' }}
    />
    
    {/* Services Screens */}
    <Stack.Screen 
      name="DockDetails" 
      component={DockDetailsScreen}
      options={{ title: 'Dock Details' }}
    />
    <Stack.Screen 
      name="ServiceDetails" 
      component={ServiceDetailsScreen}
      options={{ title: 'Service Details' }}
    />
    <Stack.Screen 
      name="Booking" 
      component={BookingScreen}
      options={{ title: 'Book Service' }}
    />
  </Stack.Navigator>
);

const AppNavigator = () => {
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <Stack.Screen name="MainStack" component={MainStack} />
      ) : (
        <Stack.Screen name="AuthStack" component={AuthStack} />
      )}
    </Stack.Navigator>
  );
};

export default AppNavigator;
