
import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { View, Text, StyleSheet } from 'react-native';
import CustomDrawer from '../components/CustomDrawer';
import StudentDashboardScreen from '../screens/Dashboards/StudentDashboardScreen';
import TimetableScreen from "../SchoolScreens/TimeTable/TimeTableScreen"
import StudentHomeWrokScreen from '../SchoolScreens/Homework/StudentHomeWrokScreen';
import StudentExaminationScreen from '../SchoolScreens/Examination/StudentExaminationScreen';
import CircularsScreen from '../SchoolScreens/Circular/CircularsScreen';
import CalendarScreen from '../SchoolScreens/Calendar/CalendarScreen';
import StudentDocuments from '../SchoolScreens/Document/StudentDocuments';
import StudentReceiptScreen from '../SchoolScreens/Fee/StudentReceiptScreen';
import AchievementsScreen from '../SchoolScreens/Achievements/AchievementsScreen';
import GatePassScreen from '../SchoolScreens/GatePass/GatePassScreen';
const Drawer = createDrawerNavigator();

export default function StudentDraweNavigator() {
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
     
        <Drawer.Screen name="DashboardScreen" component={StudentDashboardScreen} />
<Drawer.Screen name="timetable" component={TimetableScreen} />
    <Drawer.Screen name="StudentHomework" component={StudentHomeWrokScreen} />
<Drawer.Screen name="Examinations" component={StudentExaminationScreen} />
<Drawer.Screen name="CircularsScreen" component={CircularsScreen}/>
<Drawer.Screen name="calendar" component={CalendarScreen}/>
<Drawer.Screen name="DocumentsScreen" component={StudentDocuments}/>

<Drawer.Screen name="ReceiptsScreen" component={StudentReceiptScreen}/>
<Drawer.Screen name="AchievementsScreen" component={AchievementsScreen}/>
<Drawer.Screen name="GatePassScreen" component={GatePassScreen}/>






    </Drawer.Navigator>
  );
}

