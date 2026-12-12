// src/navigation/SupervisorDrawerNavigator.js

import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { View, Text, StyleSheet } from 'react-native';
import CustomDrawer from '../components/CustomDrawer';

// ── Import Supervisor Screens ──
import DashboardScreen from '../screens/DashboardScreen';
import HelpSupportScreen from '../SchoolScreens/dashboard/HelpSupportScreen';
import PrePrimaryDrawerNavigator from './PrePrimaryDrawerNavigator';
import LeaveManagementScreen from '../screens/LeaveManagementScreen';

const Drawer = createDrawerNavigator();

export default function ClerkDrawerNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawer {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: 'slide',
        overlayColor: 'transparent',
        drawerStyle: {
          width: 290,
          backgroundColor: '#071828',
        },
        sceneContainerStyle: {
          backgroundColor: '#f4f7fb',
        },
      }}
    >

      <Drawer.Screen name="DashboardScreen" component={DashboardScreen} />
      <Drawer.Screen name="helpsupport" component={HelpSupportScreen} />
      <Drawer.Screen name="LeaveManagementScreen" component={LeaveManagementScreen} />
      <Drawer.Screen name="PrePrimaryModule" component={PrePrimaryDrawerNavigator} />

    </Drawer.Navigator>
  );
}

