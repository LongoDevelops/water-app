import { Platform, PermissionsAndroid, Alert } from 'react-native';
import { request, PERMISSIONS, RESULTS, check } from 'react-native-permissions';

// Permission types
export type PermissionType = 'location' | 'camera' | 'storage' | 'notification' | 'contacts';

// Permission configurations
const PERMISSION_CONFIG = {
  location: {
    android: PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    ios: PERMISSIONS.IOS.LOCATION_WHEN_IN_USE,
  },
  camera: {
    android: PermissionsAndroid.PERMISSIONS.CAMERA,
    ios: PERMISSIONS.IOS.CAMERA,
  },
  storage: {
    android: PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
    ios: PERMISSIONS.IOS.PHOTO_LIBRARY,
  },
  notification: {
    android: PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    ios: PERMISSIONS.IOS.NOTIFICATIONS,
  },
  contacts: {
    android: PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
    ios: PERMISSIONS.IOS.CONTACTS,
  },
};

/**
 * Request a specific permission
 */
export const requestPermission = async (permissionType: PermissionType): Promise<boolean> => {
  try {
    if (Platform.OS === 'android') {
      const permission = PERMISSION_CONFIG[permissionType].android;
      const granted = await PermissionsAndroid.request(permission, {
        title: getPermissionTitle(permissionType),
        message: getPermissionMessage(permissionType),
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'OK',
      });
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } else {
      const permission = PERMISSION_CONFIG[permissionType].ios;
      const result = await request(permission);
      return result === RESULTS.GRANTED;
    }
  } catch (error) {
    console.error(`Error requesting ${permissionType} permission:`, error);
    return false;
  }
};

/**
 * Check if a permission is granted
 */
export const checkPermission = async (permissionType: PermissionType): Promise<boolean> => {
  try {
    if (Platform.OS === 'android') {
      const permission = PERMISSION_CONFIG[permissionType].android;
      const granted = await PermissionsAndroid.check(permission);
      return granted;
    } else {
      const permission = PERMISSION_CONFIG[permissionType].ios;
      const result = await check(permission);
      return result === RESULTS.GRANTED;
    }
  } catch (error) {
    console.error(`Error checking ${permissionType} permission:`, error);
    return false;
  }
};

/**
 * Request location permission
 */
export const requestLocationPermission = async (): Promise<boolean> => {
  return await requestPermission('location');
};

/**
 * Request camera permission
 */
export const requestCameraPermission = async (): Promise<boolean> => {
  return await requestPermission('camera');
};

/**
 * Request storage permission
 */
export const requestStoragePermission = async (): Promise<boolean> => {
  return await requestPermission('storage');
};

/**
 * Request notification permission
 */
export const requestNotificationPermission = async (): Promise<boolean> => {
  return await requestPermission('notification');
};

/**
 * Request contacts permission
 */
export const requestContactsPermission = async (): Promise<boolean> => {
  return await requestPermission('contacts');
};

/**
 * Request all necessary permissions for the app
 */
export const requestAllPermissions = async (): Promise<boolean> => {
  const permissions = ['location', 'notification'] as PermissionType[];
  
  for (const permission of permissions) {
    const granted = await requestPermission(permission);
    if (!granted) {
      showPermissionDeniedAlert(permission);
      return false;
    }
  }
  
  return true;
};

/**
 * Check all necessary permissions
 */
export const checkAllPermissions = async (): Promise<Record<PermissionType, boolean>> => {
  const permissions = ['location', 'camera', 'storage', 'notification', 'contacts'] as PermissionType[];
  const results: Record<PermissionType, boolean> = {} as Record<PermissionType, boolean>;
  
  for (const permission of permissions) {
    results[permission] = await checkPermission(permission);
  }
  
  return results;
};

/**
 * Get permission title for Android
 */
const getPermissionTitle = (permissionType: PermissionType): string => {
  switch (permissionType) {
    case 'location':
      return 'Location Permission';
    case 'camera':
      return 'Camera Permission';
    case 'storage':
      return 'Storage Permission';
    case 'notification':
      return 'Notification Permission';
    case 'contacts':
      return 'Contacts Permission';
    default:
      return 'Permission';
  }
};

/**
 * Get permission message for Android
 */
const getPermissionMessage = (permissionType: PermissionType): string => {
  switch (permissionType) {
    case 'location':
      return 'Water App needs access to your location to provide navigation and safety features.';
    case 'camera':
      return 'Water App needs access to your camera to take photos for reporting hazards and sharing experiences.';
    case 'storage':
      return 'Water App needs access to storage to save maps and photos offline.';
    case 'notification':
      return 'Water App needs permission to send you important safety alerts and navigation updates.';
    case 'contacts':
      return 'Water App needs access to your contacts to set up emergency contacts for safety features.';
    default:
      return 'This app needs this permission to function properly.';
  }
};

/**
 * Show alert when permission is denied
 */
const showPermissionDeniedAlert = (permissionType: PermissionType): void => {
  const title = `${getPermissionTitle(permissionType)} Required`;
  const message = `${getPermissionMessage(permissionType)}\n\nPlease enable this permission in your device settings to use this feature.`;
  
  Alert.alert(
    title,
    message,
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Open Settings', onPress: () => {
        // This would typically open the app settings
        // Implementation depends on the specific use case
      }},
    ]
  );
};

/**
 * Check if location services are enabled
 */
export const isLocationServicesEnabled = async (): Promise<boolean> => {
  try {
    if (Platform.OS === 'android') {
      // For Android, we can check if location permission is granted
      // and assume location services are enabled if permission is granted
      return await checkPermission('location');
    } else {
      // For iOS, we need to check if location services are enabled
      // This is a simplified check - in a real app, you might want to use
      // a library like react-native-location-services
      return await checkPermission('location');
    }
  } catch (error) {
    console.error('Error checking location services:', error);
    return false;
  }
};

/**
 * Request permissions with custom messaging
 */
export const requestPermissionWithMessage = async (
  permissionType: PermissionType,
  customTitle?: string,
  customMessage?: string
): Promise<boolean> => {
  try {
    if (Platform.OS === 'android') {
      const permission = PERMISSION_CONFIG[permissionType].android;
      const granted = await PermissionsAndroid.request(permission, {
        title: customTitle || getPermissionTitle(permissionType),
        message: customMessage || getPermissionMessage(permissionType),
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'OK',
      });
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } else {
      const permission = PERMISSION_CONFIG[permissionType].ios;
      const result = await request(permission);
      return result === RESULTS.GRANTED;
    }
  } catch (error) {
    console.error(`Error requesting ${permissionType} permission:`, error);
    return false;
  }
};
