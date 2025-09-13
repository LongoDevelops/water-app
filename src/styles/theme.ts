import { MD3LightTheme } from 'react-native-paper';

export const theme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    // Primary colors - Ocean blues
    primary: '#1976D2', // Deep blue
    primaryContainer: '#E3F2FD', // Light blue
    onPrimary: '#FFFFFF',
    onPrimaryContainer: '#0D47A1',
    
    // Secondary colors - Navigation greens
    secondary: '#388E3C', // Forest green
    secondaryContainer: '#E8F5E8', // Light green
    onSecondary: '#FFFFFF',
    onSecondaryContainer: '#1B5E20',
    
    // Surface colors
    surface: '#FFFFFF',
    surfaceVariant: '#F5F5F5',
    onSurface: '#212121',
    onSurfaceVariant: '#757575',
    
    // Background colors
    background: '#FAFAFA',
    onBackground: '#212121',
    
    // Error colors
    error: '#D32F2F',
    errorContainer: '#FFEBEE',
    onError: '#FFFFFF',
    onErrorContainer: '#B71C1C',
    
    // Warning colors
    warning: '#FF9800',
    warningContainer: '#FFF3E0',
    onWarning: '#FFFFFF',
    
    // Success colors
    success: '#4CAF50',
    successContainer: '#E8F5E8',
    onSuccess: '#FFFFFF',
    
    // Info colors
    info: '#2196F3',
    infoContainer: '#E3F2FD',
    onInfo: '#FFFFFF',
    
    // Navigation specific colors
    navigation: {
      route: '#1976D2',
      hazard: '#FF5722',
      weather: '#FF9800',
      social: '#9C27B0',
      services: '#607D8B',
    },
    
    // Text colors
    textPrimary: '#212121',
    textSecondary: '#757575',
    textDisabled: '#BDBDBD',
    
    // Border colors
    border: '#E0E0E0',
    borderLight: '#F0F0F0',
    borderDark: '#BDBDBD',
    
    // Status colors
    status: {
      safe: '#4CAF50',
      warning: '#FF9800',
      danger: '#F44336',
      info: '#2196F3',
    },
    
    // Social colors
    social: {
      event: '#9C27B0',
      fishing: '#795548',
      achievement: '#FFC107',
      leaderboard: '#FF9800',
    },
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    round: 50,
  },
  typography: {
    h1: {
      fontSize: 32,
      fontWeight: 'bold' as const,
      lineHeight: 40,
    },
    h2: {
      fontSize: 24,
      fontWeight: 'bold' as const,
      lineHeight: 32,
    },
    h3: {
      fontSize: 20,
      fontWeight: '600' as const,
      lineHeight: 28,
    },
    h4: {
      fontSize: 18,
      fontWeight: '600' as const,
      lineHeight: 24,
    },
    body1: {
      fontSize: 16,
      fontWeight: 'normal' as const,
      lineHeight: 24,
    },
    body2: {
      fontSize: 14,
      fontWeight: 'normal' as const,
      lineHeight: 20,
    },
    caption: {
      fontSize: 12,
      fontWeight: 'normal' as const,
      lineHeight: 16,
    },
    button: {
      fontSize: 16,
      fontWeight: '600' as const,
      lineHeight: 24,
    },
  },
  shadows: {
    sm: {
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 1,
      },
      shadowOpacity: 0.1,
      shadowRadius: 2,
      elevation: 2,
    },
    md: {
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 4,
    },
    lg: {
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.2,
      shadowRadius: 8,
      elevation: 8,
    },
  },
};
