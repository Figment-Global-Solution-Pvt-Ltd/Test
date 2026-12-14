import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { View, Text, StyleSheet } from 'react-native';
import CustomDrawer from '../components/CustomDrawer';

import PeonVisitorsScreen from '../screens/Visiotrs/PeonVisitorsScreen';
import HelpSupportScreen from '../SchoolScreens/dashboard/HelpSupportScreen';
import LeaveManagementScreen from '../screens/LeaveManagementScreen';

const Drawer = createDrawerNavigator();

export default function PeonDrawerNavigator() {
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
        name="PeonVisitors"
        component={PeonVisitorsScreen}
        
      />      
            <Drawer.Screen name="helpsupport" component={HelpSupportScreen} />
            <Drawer.Screen name="LeaveManagementScreen" component={LeaveManagementScreen} />
      
    </Drawer.Navigator>
  );
}


