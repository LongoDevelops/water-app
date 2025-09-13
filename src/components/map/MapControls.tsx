import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

import { theme } from '../../styles/theme';

interface MapControlsProps {
  onCenterOnUser: () => void;
  onToggleLayers: () => void;
  onToggleMapStyle: () => void;
  isNavigating: boolean;
  currentLocation: any;
}

const MapControls: React.FC<MapControlsProps> = ({
  onCenterOnUser,
  onToggleLayers,
  onToggleMapStyle,
  isNavigating,
  currentLocation,
}) => {
  return (
    <View style={styles.container}>
      {/* Top controls */}
      <View style={styles.topControls}>
        <TouchableOpacity
          style={styles.controlButton}
          onPress={onToggleMapStyle}
        >
          <Icon name="layers" size={24} color={theme.colors.textPrimary} />
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.controlButton}
          onPress={onToggleLayers}
        >
          <Icon name="tune" size={24} color={theme.colors.textPrimary} />
        </TouchableOpacity>
      </View>

      {/* Right side controls */}
      <View style={styles.rightControls}>
        <TouchableOpacity
          style={[
            styles.controlButton,
            !currentLocation && styles.controlButtonDisabled,
          ]}
          onPress={onCenterOnUser}
          disabled={!currentLocation}
        >
          <Icon 
            name="my-location" 
            size={24} 
            color={currentLocation ? theme.colors.primary : theme.colors.textDisabled} 
          />
        </TouchableOpacity>

        {isNavigating && (
          <View style={styles.navigationIndicator}>
            <Icon name="navigation" size={20} color={theme.colors.onPrimary} />
            <Text style={styles.navigationText}>NAV</Text>
          </View>
        )}
      </View>

      {/* Zoom controls */}
      <View style={styles.zoomControls}>
        <TouchableOpacity style={styles.zoomButton}>
          <Icon name="add" size={24} color={theme.colors.textPrimary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.zoomButton}>
          <Icon name="remove" size={24} color={theme.colors.textPrimary} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'box-none',
  },
  topControls: {
    position: 'absolute',
    top: 60,
    right: 16,
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  rightControls: {
    position: 'absolute',
    top: 120,
    right: 16,
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  zoomControls: {
    position: 'absolute',
    bottom: 200,
    right: 16,
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  controlButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.md,
  },
  controlButtonDisabled: {
    backgroundColor: theme.colors.surfaceVariant,
  },
  navigationIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
    ...theme.shadows.sm,
  },
  navigationText: {
    ...theme.typography.caption,
    color: theme.colors.onPrimary,
    fontWeight: 'bold',
    marginLeft: theme.spacing.xs,
  },
  zoomButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.sm,
  },
});

export default MapControls;
