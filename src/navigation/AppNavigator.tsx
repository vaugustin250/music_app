// src/navigation/AppNavigator.tsx

import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import HomeScreen from '../screens/HomeScreen';
import SearchScreen from '../screens/SearchScreen';
import AlbumDetailScreen from '../screens/AlbumDetailScreen';
import MiniPlayer from '../components/MiniPlayer';

import { colors, typography } from '../utils/theme';
import { RootStackParamList, TabParamList } from '../types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

// Custom tab bar with Spotify styling
function SpotifyTabBar({ state, descriptors, navigation }: any) {
  return (
    <View style={tabStyles.container}>
      {/* MiniPlayer sits above the tab bar */}
      <MiniPlayer />

      <View style={tabStyles.tabBar}>
        {state.routes.map((route: any, index: number) => {
          const { options } = descriptors[route.key];
          const label = options.tabBarLabel ?? route.name;
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              style={tabStyles.tab}
              onPress={onPress}
              accessibilityRole="button"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={options.tabBarAccessibilityLabel}
            >
              <TabIcon name={route.name} focused={isFocused} />
              <Text style={[tabStyles.label, isFocused && tabStyles.labelActive]}>
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// Tab icons drawn from primitives (no icon library)
function TabIcon({ name, focused }: { name: string; focused: boolean }) {
  const color = focused ? colors.textPrimary : colors.textTertiary;

  if (name === 'Home') {
    return (
      <View style={iconStyles.container}>
        {/* House shape */}
        <View style={[iconStyles.houseRoof, { borderBottomColor: color }]} />
        <View style={[iconStyles.houseBody, { borderColor: color }]} />
      </View>
    );
  }

  if (name === 'Search') {
    return (
      <View style={iconStyles.container}>
        <View style={[iconStyles.searchCircle, { borderColor: color }]} />
        <View style={[iconStyles.searchHandle, { backgroundColor: color }]} />
      </View>
    );
  }

  return null;
}

function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <SpotifyTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarLabel: 'Home' }}
      />
      <Tab.Screen
        name="Search"
        component={SearchScreen}
        options={{ tabBarLabel: 'Search' }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen
          name="AlbumDetail"
          component={AlbumDetailScreen}
          options={{ animation: 'slide_from_bottom' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const tabStyles = StyleSheet.create({
  container: {
    backgroundColor: colors.tabBarBg,
  },
  tabBar: {
    flexDirection: 'row',
    paddingTop: 8,
    paddingBottom: 24,
    borderTopWidth: 0.5,
    borderTopColor: colors.surfaceElevated,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  label: {
    ...typography.captionBold,
    color: colors.textTertiary,
  },
  labelActive: {
    color: colors.textPrimary,
  },
});

const iconStyles = StyleSheet.create({
  container: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  houseRoof: {
    width: 0,
    height: 0,
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderBottomWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginBottom: -1,
  },
  houseBody: {
    width: 14,
    height: 9,
    borderWidth: 2,
    borderTopWidth: 0,
  },
  searchCircle: {
    width: 13,
    height: 13,
    borderRadius: 7,
    borderWidth: 2,
    position: 'absolute',
    top: 2,
    left: 2,
  },
  searchHandle: {
    width: 6,
    height: 2,
    borderRadius: 1,
    position: 'absolute',
    bottom: 2,
    right: 2,
    transform: [{ rotate: '45deg' }],
  },
});
