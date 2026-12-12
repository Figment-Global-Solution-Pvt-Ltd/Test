

// navigation/PrePrimaryDrawerNavigator.js
import React, { useEffect } from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { useRoute } from '@react-navigation/native';
import PrePrimaryDrawerContent from '../components/PrePrimaryDrawerContent';

// Screens
import CommonScreen from '../screens/CommonScreens';
import PrePrimaryDashboard from '../SchoolScreens/dashboard/PrePrimaryDashboard';
import StudentScreen from '../SchoolScreens/student/StudentScreen';
import FacultyStaffScreen from '../SchoolScreens/FacultyStaff/FacultyStaffScreen';
import ClassesScreen from '../SchoolScreens/classes/ClassesScreen';
import ExStudentsScreen from '../SchoolScreens/ExStudent/ExStudentsScreen';
import StudentAttendanceScreen from '../SchoolScreens/StudentAttendance/StudentAttendanceScreen';
import TimetableListScreen from '../SchoolScreens/TimeTable/TimetableListScreen';
import TeacherAttendanceScreen from '../SchoolScreens/TeacherAttendance/TeacherAttendanceScreen';
import SyllabusTrackerScreen from '../SchoolScreens/Syllabus/SyllabusTrackerScreen';
import HomeworkScreen from '../SchoolScreens/Homework/HomeworkScreen';
import ExaminationScreen from '../SchoolScreens/Examination/ExaminationScreen';
import FeeManagementScreen from '../SchoolScreens/Fee/FeeManagementScreen';
import FeeStructureScreen from '../SchoolScreens/Fee/FeeStructure';
import LogBookScreen from '../SchoolScreens/LogBook/LogBookScreen';
import StudentDocumentsScreen from '../SchoolScreens/Document/StudentDocumentsScreen';
import GatePassScreen from '../SchoolScreens/GatePass/GatePassScreen';
import LibraryHubScreen from '../SchoolScreens/Library/LibraryHubScreen';
import CircularsScreen from '../SchoolScreens/Circular/CircularsScreen';
import CalendarScreen from '../SchoolScreens/Calendar/CalendarScreen';
import CorrespondenceScreen from '../SchoolScreens/Messaging/CorrespondenceScreen';
import AchievementsScreen from '../SchoolScreens/Achievements/AchievementsScreen';
import HouseManagementScreen from '../SchoolScreens/Houses/HouseManagementScreen';
import SettingsScreen from '../SchoolScreens/FacultyStaff/SettingsScreen';
import ExperienceCertificateScreen from '../SchoolScreens/Hr/ExperienceCertificateScreen';
import InactiveStaffScreen from '../SchoolScreens/FacultyStaff/InactiveStaffScreen';
import LabHubScreen from '../SchoolScreens/Library/LabHubScreen';
import MyTimetableScreen from '../SchoolScreens/MyTeaching/MyTimetableScreen';
import MySyllabusScreen from '../SchoolScreens/MyTeaching/MySyllabusScreen';
import MyHomeworkScreen from '../SchoolScreens/MyTeaching/MyHomeworkScreen';

const LeaveManagementScreen = () => <CommonScreen title="Leave Management" />;
const SchoolInventoryScreen = () => <CommonScreen title="School Inventory" />;

const Drawer = createDrawerNavigator();

// ─── Helper to get schoolId from route ────────────────────
const getSchoolIdFromRoute = (route) => {
  // console.log('🔵 PrePrimaryDrawerNavigator: Full route object:', JSON.stringify(route, null, 2));
  // console.log('🔵 route.params:', route?.params);
  // console.log('🔵 route.params.schoolId:', route?.params?.schoolId);
  
  // Try multiple ways to get schoolId
  const schoolId = route?.params?.schoolId || 
                   route?.params?.params?.schoolId || 
                   1; // fallback to 1 if all else fails
  
  // console.log('🔵 Final schoolId:', schoolId);
  return schoolId;
};

// ─── Create a wrapper that passes schoolId to each screen ───
function PrePrimaryDrawerNavigator({ route }) {
  const schoolId = getSchoolIdFromRoute(route);
  
  // console.log('🟢 PrePrimaryDrawerNavigator: Using schoolId:', schoolId);
  // console.log('🟢 PrePrimaryDrawerNavigator: Route object:', route);

  return (
    <Drawer.Navigator
      drawerContent={(props) => {
        // console.log('🟣 Drawer Content Props:', props);
        return <PrePrimaryDrawerContent {...props} />;
      }}
      screenOptions={{
        headerShown: false,
        drawerType: 'slide',
        overlayColor: 'transparent',
        sceneContainerStyle: {
          backgroundColor: '#f4f7fb',
        },
        drawerStyle: {
          width: 290,
          backgroundColor: '#071828',
        },
      }}
    >
      {/* ── Pass schoolId as props/params to each screen ── */}
      <Drawer.Screen 
        name="PrePrimaryDashboard" 
        component={PrePrimaryDashboard}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen 
        name="Students" 
        component={StudentScreen}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen 
        name="FacultyStaff" 
        component={FacultyStaffScreen}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen 
        name="Classes" 
        component={ClassesScreen}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen 
        name="ExStudents" 
        component={ExStudentsScreen}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen 
        name="Attendance" 
        component={StudentAttendanceScreen}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen 
        name="TeacherAttendance" 
        component={TeacherAttendanceScreen}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen 
        name="Timetable" 
        component={TimetableListScreen}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen 
        name="SyllabusTracker" 
        component={SyllabusTrackerScreen}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen 
        name="HomeworkTests" 
        component={HomeworkScreen}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen 
        name="Examinations" 
        component={ExaminationScreen}
        initialParams={{ schoolId }}
      />

      {/* ── Operations & Admin ── */}
      <Drawer.Screen 
        name="FeeManagement" 
        component={FeeManagementScreen}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen 
        name="FeeStructurePrePrimary" 
        component={FeeStructureScreen}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen 
        name="LeaveManagement" 
        component={LeaveManagementScreen}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen 
        name="SchoolInventory" 
        component={SchoolInventoryScreen}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen 
        name="LogBook" 
        component={LogBookScreen}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen 
        name="StudentDocuments" 
        component={StudentDocumentsScreen}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen 
        name="GatePass" 
        component={GatePassScreen}
        initialParams={{ schoolId }}
      />

      {/* ── Resources & Comm ── */}
      <Drawer.Screen 
        name="LibraryHub" 
        component={LibraryHubScreen}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen 
        name="LabHub" 
        component={LabHubScreen}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen 
        name="Circulars" 
        component={CircularsScreen}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen 
        name="Calendar" 
        component={CalendarScreen}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen 
        name="Correspondence" 
        component={CorrespondenceScreen}
        initialParams={{ schoolId }}
      />

      {/* ── Student Life ── */}
      <Drawer.Screen 
        name="Achievements" 
        component={AchievementsScreen}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen 
        name="HouseManagement" 
        component={HouseManagementScreen}
        initialParams={{ schoolId }}
      />

      {/* ── System ── */}
      <Drawer.Screen 
        name="Settings" 
        component={SettingsScreen}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen 
        name="ExperienceCertificate" 
        component={ExperienceCertificateScreen}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen 
        name="InactiveStaff" 
        component={InactiveStaffScreen}
        initialParams={{ schoolId }}
      />
      <Drawer.Screen name="MyTimetable" 
        component={MyTimetableScreen}
        initialParams={{ schoolId }}/>

      <Drawer.Screen name="MySyllabus" 
        component={MySyllabusScreen}
        initialParams={{ schoolId }}/>

      <Drawer.Screen name="MyHomework" 
        component={MyHomeworkScreen}
        initialParams={{ schoolId }}/>

    </Drawer.Navigator>
  );
}

export default PrePrimaryDrawerNavigator;