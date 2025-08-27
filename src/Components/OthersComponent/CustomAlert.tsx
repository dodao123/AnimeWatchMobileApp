import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
} from 'react-native';

interface CustomAlertProps {
  isVisible: boolean;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  onClose: () => void;
  onConfirm?: () => void;
  confirmText?: string;
  cancelText?: string;
  showCancel?: boolean;
}

export const CustomAlert: React.FC<CustomAlertProps> = ({
  isVisible,
  type,
  title,
  message,
  onClose,
  onConfirm,
  confirmText = 'OK',
  cancelText = 'Cancel',
  showCancel = false,
}) => {
  const slideAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isVisible) {
      // Show animation
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 1,
          duration: 300,
          easing: Easing.out(Easing.back(1.2)),
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 300,
          easing: Easing.out(Easing.back(1.1)),
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Hide animation
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 200,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.8,
          duration: 200,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isVisible, slideAnim, scaleAnim, opacityAnim]);

  if (!isVisible) return null;

  const getIconAndColors = () => {
    switch (type) {
      case 'success':
        return {
          icon: '✅',
          primaryColor: '#10B981',
          secondaryColor: '#D1FAE5',
          accentColor: '#059669',
        };
      case 'error':
        return {
          icon: '❌',
          primaryColor: '#EF4444',
          secondaryColor: '#FEE2E2',
          accentColor: '#DC2626',
        };
      case 'warning':
        return {
          icon: '⚠️',
          primaryColor: '#F59E0B',
          secondaryColor: '#FEF3C7',
          accentColor: '#D97706',
        };
      case 'info':
        return {
          icon: 'ℹ️',
          primaryColor: '#3B82F6',
          secondaryColor: '#DBEAFE',
          accentColor: '#2563EB',
        };
      default:
        return {
          icon: 'ℹ️',
          primaryColor: '#6B7280',
          secondaryColor: '#F3F4F6',
          accentColor: '#4B5563',
        };
    }
  };

  const { icon, primaryColor, secondaryColor, accentColor } = getIconAndColors();

  const translateY = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [50, 0],
  });

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    } else {
      onClose();
    }
  };

  return (
    <View style={styles.overlay}>
      <Animated.View
        style={[
          styles.alertContainer,
          {
            opacity: opacityAnim,
            transform: [
              { translateY },
              { scale: scaleAnim },
            ],
          },
        ]}
      >
        {/* Header với icon */}
        <View style={[styles.header, { backgroundColor: secondaryColor }]}>
          <View style={[styles.iconContainer, { backgroundColor: primaryColor }]}>
            <Text style={styles.iconText}>{icon}</Text>
          </View>
        </View>

        {/* Content */}
        <View style={styles.content}>
          <Text style={[styles.title, { color: primaryColor }]}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          {showCancel && (
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={onClose}
            >
              <Text style={[styles.buttonText, styles.cancelButtonText]}>
                {cancelText}
              </Text>
            </TouchableOpacity>
          )}
          
          <TouchableOpacity
            style={[
              styles.button,
              styles.confirmButton,
              { backgroundColor: primaryColor },
              showCancel && styles.buttonMarginLeft,
            ]}
            onPress={handleConfirm}
          >
            <Text style={[styles.buttonText, styles.confirmButtonText]}>
              {confirmText}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Decorative elements */}
        <View style={[styles.decorativeLine, { backgroundColor: primaryColor }]} />
        <View style={styles.decorativeCircles}>
          <View style={[styles.decorativeCircle, { backgroundColor: primaryColor, opacity: 0.1 }]} />
          <View style={[styles.decorativeCircle2, { backgroundColor: accentColor, opacity: 0.05 }]} />
        </View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2000,
    paddingHorizontal: 20,
  },
  alertContainer: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 15,
    },
    shadowOpacity: 0.3,
    shadowRadius: 25,
  },
  header: {
    paddingVertical: 24,
    paddingHorizontal: 32,
    alignItems: 'center',
    position: 'relative',
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  iconText: {
    fontSize: 28,
  },
  content: {
    paddingHorizontal: 32,
    paddingBottom: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 24,
  },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: 32,
    paddingBottom: 32,
    justifyContent: 'center',
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  buttonMarginLeft: {
    marginLeft: 12,
  },
  cancelButton: {
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  confirmButton: {
    // backgroundColor will be set dynamically
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButtonText: {
    color: '#6B7280',
  },
  confirmButtonText: {
    color: '#FFFFFF',
  },
  decorativeLine: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
  },
  decorativeCircles: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  decorativeCircle: {
    position: 'absolute',
    top: -50,
    right: -50,
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  decorativeCircle2: {
    position: 'absolute',
    bottom: -30,
    left: -30,
    width: 60,
    height: 60,
    borderRadius: 30,
  },
});

export default CustomAlert;
