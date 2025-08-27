import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface BottomNavigationProps {
  activeTab?: number;
  onTabChange?: (tabIndex: number) => void;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({ 
  activeTab = 0, 
  onTabChange 
}) => {
  const navItems = [
    { name: 'Home', icon: 'home' as const },
    { name: 'Explore', icon: 'grid' as const },
    { name: 'Short', icon: 'play-circle' as const },
    { name: 'Download', icon: 'download' as const },
    { name: 'Me', icon: 'person' as const }
  ];

  const handleTabPress = (index: number) => {
    if (onTabChange) {
      onTabChange(index);
    }
  };

  return (
    <LinearGradient
      colors={['#0D1B2A', '#1B263B', '#2A4158']}
      style={styles.bottomNavGradient}
    >
      <View style={styles.bottomNav}>
        {navItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.navItem}
            onPress={() => handleTabPress(index)}
          >
            <View style={[
              styles.iconContainer,
              activeTab === index && styles.activeIconContainer
            ]}>
              <Ionicons 
                name={item.icon} 
                size={24} 
                color={activeTab === index ? '#00D4AA' : '#8A9BAE'} 
              />
              {activeTab === index && (
                <View style={styles.activeIndicator} />
              )}
            </View>
            <Text style={[
              styles.navItemText, 
              activeTab === index && styles.activeNavItemText
            ]}>
              {item.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  bottomNavGradient: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  bottomNav: {
    flexDirection: 'row',
    paddingVertical: 16,
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
  },
  iconContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    width: 32,
    height: 32,
    marginBottom: 4,
  },
  activeIconContainer: {
    // Add any active icon container styles if needed
  },
  activeIndicator: {
    position: 'absolute',
    bottom: -8,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#00D4AA',
  },
  navItemText: {
    color: '#8A9BAE',
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  activeNavItemText: {
    color: '#00D4AA',
    fontWeight: '700',
  },
});

export default BottomNavigation;
