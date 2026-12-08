


import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { View, Text, StyleSheet } from 'react-native';
import CustomDrawer from '../components/CustomDrawer';

// ── Import Supervisor Screens ──
import HelpSupportScreen from '../SchoolScreens/dashboard/HelpSupportScreen';
import LabBookingsScreen from "../SchoolScreens/Lab/LabBookingsScreen"
import LabInventoryScreen from '../SchoolScreens/Lab/LabInventoryScreen';
import LeaveManagementScreen from '../screens/LeaveManagementScreen';
import LibraryDashboardScreen from '../SchoolScreens/Library/LibraryDashboardScreen';
import LibraryBooksScreen from '../SchoolScreens/Library/LibraryBooksScreen';
import LibraryIssuedBooksScreen from '../SchoolScreens/Library/LibraryIssuedBooksScreen';

const Drawer = createDrawerNavigator();

export default function LibrarianDrawerNavigator() {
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
    
<Drawer.Screen
        name="LibraryDashboard"
        component={LibraryDashboardScreen}
        
      />      
      <Drawer.Screen
        name="LibraryBooks"
        component={LibraryBooksScreen}
       
      />
      <Drawer.Screen
        name="LibraryIssuedBooks"
        component={LibraryIssuedBooksScreen}
       
      />
            <Drawer.Screen name="LeaveManagementScreen" component={LeaveManagementScreen} />
      
    </Drawer.Navigator>
  );
}

