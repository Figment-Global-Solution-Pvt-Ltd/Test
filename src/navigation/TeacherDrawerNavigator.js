// src/navigation/TeacherDrawerNavigator.js

import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { View, Text, StyleSheet } from 'react-native';
import CustomDrawer from '../components/CustomDrawer';

// ── Import Teacher Screens (only import what exists) ──
import TeacherDashboardScreen from '../screens/Dashboards/TeacherDashboardScreen';
import StudentsListScreen from '../SchoolScreens/student/StudentsListScreen';
import MyTimetableScreen from '../SchoolScreens/MyTeaching/MyTimetableScreen';
import SyllabusTrackerScreen from '../SchoolScreens/Syllabus/SyllabusTrackerScreen';
import MyHomeworkScreen from '../SchoolScreens/MyTeaching/MyHomeworkScreen';
import TeacherExamDashboardScreen from '../screens/Dashboards/TeacherExamDashboardScreen';
import LabBookingsScreen from '../SchoolScreens/Lab/LabBookingsScreen';
import LeaveManagementScreen from '../screens/LeaveManagementScreen';
// import StudentScreen from '../screens/StudentScreen';
// import MyTimetableScreen from '../screens/MyTimetableScreen';
// import SyllabusTrackerScreen from '../screens/SyllabusTrackerScreen';
// import HomeworkTestsScreen from '../screens/HomeworkTestsScreen';
// import ExaminationsScreen from '../screens/ExaminationsScreen';
// import SubjectTeachersScreen from '../screens/SubjectTeachersScreen';
// import LabBookingsScreen from '../screens/LabBookingsScreen';
// import LeaveManagementScreen from '../screens/LeaveManagementScreen';
// import ChatScreen from '../screens/ChatScreen';
// import StudentAttendanceScreen from '../screens/StudentAttendanceScreen';

const Drawer = createDrawerNavigator();

// ── Placeholder for screens not yet created ──
const PlaceholderScreen = ({ title }) => (
  <View style={styles.placeholderContainer}>
    <Text style={styles.placeholderText}>{title}</Text>
    <Text style={styles.placeholderSub}>Coming Soon</Text>
  </View>
);

export default function TeacherDrawerNavigator() {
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
      {/* ── Teacher Screens ── */}
      <Drawer.Screen name="TeacherDashboard" component={TeacherDashboardScreen} />
      <Drawer.Screen name="StudentScreen" component={StudentsListScreen} />
      <Drawer.Screen name="MyTimetableScreen" component={MyTimetableScreen} />
      <Drawer.Screen name="SyllabusTrackerScreen" component={SyllabusTrackerScreen} />
      <Drawer.Screen name="MyHomeworkScreen" component={MyHomeworkScreen} />
      <Drawer.Screen name="ExaminationsScreen" component={TeacherExamDashboardScreen} />
      <Drawer.Screen name="LabBookingsScreen" component={LabBookingsScreen} />
      <Drawer.Screen name="LeaveManagementScreen" component={LeaveManagementScreen} />
    </Drawer.Navigator>
  );
}

const styles = StyleSheet.create({
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f4f7fb',
    paddingHorizontal: 20,
  },
  placeholderText: {
    fontSize: 18,
    color: '#355070',
    fontWeight: '700',
  },
  placeholderSub: {
    fontSize: 13,
    color: '#94A3B8',
    marginTop: 6,
  },
});