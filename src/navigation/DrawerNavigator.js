import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { View, Text, StyleSheet } from 'react-native';

// ── Existing screens ──
import DashboardScreen from '../screens/DashboardScreen';
import FacultyStaffScreen from '../screens/FacultyStaff/FacultyStaffScreen';
import FeeStructureScreen from '../screens/FeeStructureScreen';
import SessionManagementScreen from '../screens/SessionManagementScreen';
import LeaveManagementScreen from '../screens/LeaveManagementScreen';
// ── Custom Drawer ──
import CustomDrawer from '../components/CustomDrawer';
import PrePrimaryDrawerNavigator from './PrePrimaryDrawerNavigator';
import ChatScreen from '../screens/ChatScreen';
import SettingScreen from '../screens/settings/SettingScreen';
import LeavePolicyScreen from "../screens/LeavePolicyScreen"
import AttendancePeriodScreen from "../screens/AttendancePeriodScreen"
import UnassignedStaffScreen from "../screens/UnassignedStaffScreen"
import CashBookAccountingScreen from '../screens/Accounting/CashBookAccountingScreen';
import PeonVisitors from '../screens/Visiotrs/PeonVisitors';
import StudentEditScreen from '../screens/StudentEditScreen';
import TeacherDashboardScreen from '../screens/Dashboards/TeacherDashboardScreen';
const Drawer = createDrawerNavigator();

// ── Placeholders for screens not yet created ──
const PlaceholderScreen = ({ title }) => (
  <View style={styles.placeholderContainer}>
    <Text style={styles.placeholderText}>{title}</Text>
  </View>
);

// Operations & Admin
const FeeManagementScreen = () => <PlaceholderScreen title="Fee Management" />;
// const LeaveManagementScreen = () => <PlaceholderScreen title="Leave Management" />;
const InventoryScreen = () => <PlaceholderScreen title="School Inventory" />;
const LogBookScreen = () => <PlaceholderScreen title="Log Book" />;
const DocumentsScreen = () => <PlaceholderScreen title="Student Documents" />;
const GatePassScreen = () => <PlaceholderScreen title="Gate Pass / Guard" />;

// Resources & Comm
const LibraryHubScreen = () => <PlaceholderScreen title="Library Hub" />;
const LibraryBooksScreen = () => <PlaceholderScreen title="Library Books" />;
const IssuedBooksScreen = () => <PlaceholderScreen title="Issued Books" />;
const LibraryFinesScreen = () => <PlaceholderScreen title="Library Fines" />;
const LabHubScreen = () => <PlaceholderScreen title="Lab Hub" />;
const CircularsScreen = () => <PlaceholderScreen title="Circulars & Notices" />;
const CalendarScreen = () => <PlaceholderScreen title="School Calendar" />;
const CorrespondenceScreen = () => <PlaceholderScreen title="Correspondence" />;

// Student Life
const AchievementsScreen = () => <PlaceholderScreen title="Achievements" />;

// System
// const LeavePolicyScreen = () => <PlaceholderScreen title="Leave Policy" />;
// const AttendancePeriodScreen = () => <PlaceholderScreen title="Attendance Period" />;

// User Management
const OfficeAdminsScreen = () => <PlaceholderScreen title="Office Admins" />;
const LibrariansScreen = () => <PlaceholderScreen title="Librarians" />;
// const UnassignedStaffScreen = () => <PlaceholderScreen title="Unassigned Staff" />;

export default function DrawerNavigator() {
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
      {/* ── Academic Management ── */}
      <Drawer.Screen name="DashboardScreen" component={DashboardScreen} />
    
      {/* ── Operations & Admin ── */}
      <Drawer.Screen name="FeeManagementScreen" component={FeeManagementScreen} />
      <Drawer.Screen name="FeeStructureScreen" component={FeeStructureScreen} />
      <Drawer.Screen name="LeaveManagementScreen" component={LeaveManagementScreen} />
      <Drawer.Screen name="InventoryScreen" component={InventoryScreen} />
      <Drawer.Screen name="LogBookScreen" component={LogBookScreen} />
      <Drawer.Screen name="DocumentsScreen" component={DocumentsScreen} />
      <Drawer.Screen name="GatePassScreen" component={GatePassScreen} />
      <Drawer.Screen name="cashbook" component={CashBookAccountingScreen} />
      <Drawer.Screen name="Visitors" component={PeonVisitors} />

      {/* ── Resources & Comm ── */}
      <Drawer.Screen name="LibraryHubScreen" component={LibraryHubScreen} />
      <Drawer.Screen name="LibraryBooksScreen" component={LibraryBooksScreen} />
      <Drawer.Screen name="IssuedBooksScreen" component={IssuedBooksScreen} />
      <Drawer.Screen name="LibraryFinesScreen" component={LibraryFinesScreen} />
      <Drawer.Screen name="LabHubScreen" component={LabHubScreen} />
      <Drawer.Screen name="CircularsScreen" component={CircularsScreen} />
      <Drawer.Screen name="CalendarScreen" component={CalendarScreen} />
      <Drawer.Screen name="ChatScreen" component={ChatScreen} />

      {/* ── Student Life ── */}
      <Drawer.Screen name="AchievementsScreen" component={AchievementsScreen} />

      {/* ── System ── */}
      <Drawer.Screen name="SettingsScreen" component={SettingScreen} />
      <Drawer.Screen name="SessionManagementScreen" component={SessionManagementScreen} />
      <Drawer.Screen name="LeavePolicyScreen" component={LeavePolicyScreen} />
      <Drawer.Screen name="AttendancePeriodScreen" component={AttendancePeriodScreen} />
      <Drawer.Screen name="StudentEdit" component={StudentEditScreen} />

      {/* ── User Management ── */}
      <Drawer.Screen name="OfficeAdminsScreen" component={OfficeAdminsScreen} />
      <Drawer.Screen name="LibrariansScreen" component={LibrariansScreen} />
      <Drawer.Screen name="UnassignedStaffScreen" component={UnassignedStaffScreen} />
      <Drawer.Screen
        name="PrePrimaryModule"
        component={PrePrimaryDrawerNavigator}
      />
      <Drawer.Screen name="TeacherDashboard" component={TeacherDashboardScreen}/>
    </Drawer.Navigator>
  );
}

const styles = StyleSheet.create({
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f4f7fb',
  },
  placeholderText: {
    fontSize: 18,
    color: '#355070',
    fontWeight: '600',
  },
});

