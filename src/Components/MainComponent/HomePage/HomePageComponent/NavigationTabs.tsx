import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface NavigationTabsProps {
  isScrolled?: boolean;
  hasUnifiedBackground?: boolean;
  activeTab?: number;
  onTabChange?: (tabIndex: number) => void;
}

export const NavigationTabs: React.FC<NavigationTabsProps> = ({ 
  isScrolled = false, 
  hasUnifiedBackground = false,
  activeTab = 0,
  onTabChange
}) => {
  const tabs = ['For You', 'Anime', 'Drama', 'Movie'];
  const [localActiveTab, setLocalActiveTab] = useState(activeTab);

  const handleTabPress = (index: number) => {
    setLocalActiveTab(index);
    if (onTabChange) {
      onTabChange(index);
    }
  };

  const currentActiveTab = onTabChange ? activeTab : localActiveTab;

  return (
    <View style={styles.container}>
      {isScrolled && !hasUnifiedBackground && (
        <LinearGradient
          colors={['rgba(45, 55, 72, 0.92)', 'rgba(74, 85, 104, 0.92)', 'rgba(45, 55, 72, 0.92)']}
          style={styles.scrolledBackground}
        />
      )}
      <View style={styles.navTabs}>
        {tabs.map((tab, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.navTab]}
            onPress={() => handleTabPress(index)}
          >
            <Text style={[
              styles.navTabText, 
              currentActiveTab === index && styles.activeNavTabText
            ]}>
              {tab}
            </Text>
            {currentActiveTab === index && (
              <LinearGradient
                colors={['#00D4AA', '#00B894']}
                style={styles.activeTabIndicator}
              />
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  scrolledBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  navTabs: {
    flexDirection: 'row',
    paddingHorizontal: 30,
    paddingVertical: 10,
    paddingBottom: 10,
    backgroundColor: 'transparent',
    position: 'relative',
    zIndex: 2,
  },
  navTab: {
    marginRight: 32,
    position: 'relative',
    paddingBottom: 8,
  },
  navTabText: {
    color: '#E2E8F0',
    fontSize: 16,
    fontWeight: '500',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  activeNavTabText: {
    color: '#FFFFFF',
    fontWeight: '700',
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  activeTabIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    borderRadius: 2,
  },
});

export default NavigationTabs;
