import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { View, Text, StyleSheet } from 'react-native';
import CustomDrawer from '../components/CustomDrawer';

// ── Import Supervisor Screens ──
import HelpSupportScreen from '../SchoolScreens/dashboard/HelpSupportScreen';
import LabBookingsScreen from "../SchoolScreens/Lab/LabBookingsScreen"
import LabInventoryScreen from '../SchoolScreens/Lab/LabInventoryScreen';
import LeaveManagementScreen from '../screens/LeaveManagementScreen';

const Drawer = createDrawerNavigator();

export default function LabAssistantDrawerNavigator() {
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
    
        <Drawer.Screen name="LabBookings" component={LabBookingsScreen} />
        <Drawer.Screen name="LabItems" component={LabInventoryScreen}/>
              <Drawer.Screen name="LeaveManagementScreen" component={LeaveManagementScreen} />
        <Drawer.Screen name="helpsupport" component={HelpSupportScreen} />

    </Drawer.Navigator>
  );
}

