
// // ==========role based navigation ==========
// import React, { useContext, useState } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   Alert,
// } from 'react-native';
// import { DrawerContentScrollView } from '@react-navigation/drawer';
// import { Ionicons } from '@expo/vector-icons';
// import { AuthContext } from '../context/AuthContext';

// // ── ADMIN_NAV (full menu) ──
// const ADMIN_NAV = [
//   {
//     section: "Academic Management",
//     items: [
//       { label: "Dashboard", path: "/dashboard", icon: "grid-outline" },
//     ],
//   },
//   {
//     section: "Operations & Admin",
//     items: [
//       { label: "Fee Structure", path: "/fee-structure", icon: "list-outline" },
//       { label: "Cash Book & Accounting", path: "/cashbook", icon: "wallet-outline" },
//       { label: "Leave Management", path: "/leave", icon: "time-outline" },
//       { label: "Visitors", path: "/Visitors", icon: "person-outline" },
//     ],
//   },
//   {
//     section: "Resources & Comm",
//     items: [
//       { label: "chats", path: "/ChatScreen", icon: "chatbubble-ellipses-outline" },
//     ],
//   },
//   {
//     section: "System",
//     items: [
//       { label: "Settings", path: "/settings", icon: "settings-outline" },
//       { label: "Session Management", path: "/session", icon: "refresh-outline" },
//       { label: "Leave Policy", path: "/leave-policy", icon: "calendar-outline" },
//       { label: "Attendance Period", path: "/attendance-period", icon: "calendar-outline" },
//       { label: "Student Edit Requests", path: "/StudentEdit", icon: "pencil-outline" },
//     ],
//   },
//   {
//     section: "User Management",
//     items: [
//       { label: "Unassigned Staff", path: "/unassigned-staff", icon: "person-remove-outline" },
//     ],
//   },
// ];

// // ── CLERK_OVERVIEW_NAV (Dashboard, Help & Support, Gate Pass) ──
// const CLERK_OVERVIEW_NAV = [
//   {
//     section: "Main",
//     items: [
//       { label: "Dashboard", path: "/dashboard", icon: "grid-outline" },
//       { label: "Help & Support", path: "/ChatScreen", icon: "chatbubble-ellipses-outline" },
//       { label: "Gate Pass", path: "/gatepass", icon: "exit-outline" },
//     ],
//   },
// ];

// // ── TEACHER_NAV (as per screenshot) ──
// const TEACHER_NAV = [
//   {
//     section: "Subject Assistant Teacher Panel",
//     items: [
//       { label: "Dashboard", path: "/TeacherDashboard", icon: "grid-outline" },
//       { label: "Students", path: "/StudentScreen", icon: "school-outline" },
//       { label: "My Timetable", path: "/my-timetable", icon: "calendar-outline" },
//       { label: "Syllabus Tracker", path: "/syllabus", icon: "book-outline" },
//       { label: "Homework", path: "/homework", icon: "document-text-outline" },
//       { label: "Examinations", path: "/examinations", icon: "trophy-outline" },
//       { label: "Book Lab", path: "/lab-bookings", icon: "flask-outline" },
//       { label: "Apply Leave", path: "/leave", icon: "time-outline" },
//     ],
//   },
// ];

// // ── LIBRARIAN_NAV ──
// const LIBRARIAN_NAV = [
//   {
//     section: "Library Management",
//     items: [
//       { label: "Dashboard", path: "/dashboard", icon: "grid-outline" },
//       { label: "Books", path: "/books", icon: "book-outline" },
//       { label: "Issued Books", path: "/issued", icon: "book-outline" },
//       { label: "Apply Leave", path: "/leave", icon: "time-outline" },
//     ],
//   },
// ];

// // ── STUDENT_NAV ──
// const STUDENT_NAV = [
//   {
//     section: "My Portal",
//     items: [
//       { label: "Dashboard", path: "/dashboard", icon: "grid-outline" },
//       { label: "My Timetable", path: "/timetable", icon: "calendar-outline" },
//       { label: "Homework", path: "/homework", icon: "document-text-outline" },
//       { label: "Examinations", path: "/examinations", icon: "trophy-outline" },
//       { label: "Notices", path: "/circulars", icon: "megaphone-outline" },
//       { label: "School Calendar", path: "/calendar", icon: "calendar-outline" },
//       { label: "My Documents", path: "/documents", icon: "document-outline" },
//       { label: "Fee Receipts", path: "/receipts", icon: "cash-outline" },
//       { label: "Achievements", path: "/achievements", icon: "trophy-outline" },
//       { label: "Gate Pass", path: "/gatepass", icon: "exit-outline" },
//     ],
//   },
// ];

// // Fallback
// const DEFAULT_NAV = ADMIN_NAV;

// // ── SCREEN_MAP (map path to screen names registered in DrawerNavigator) ──
// const SCREEN_MAP = {
//   '/dashboard': 'DashboardScreen',
//   '/fee-structure': 'FeeStructureScreen',
//   '/cashbook': 'cashbook',
//   '/leave': 'LeaveManagementScreen',
//   '/Visitors': 'Visitors',
//   '/ChatScreen': 'ChatScreen',
//   '/settings': 'SettingsScreen',
//   '/session': 'SessionManagementScreen',
//   '/leave-policy': 'LeavePolicyScreen',
//   '/attendance-period': 'AttendancePeriodScreen',
//   '/StudentEdit': 'StudentEdit',
//   '/unassigned-staff': 'UnassignedStaffScreen',
//   '/gatepass': 'GatePassScreen',
//   '/attendance': 'StudentAttendanceScreen', // ensure this screen exists
//   '/students': 'StudentScreen',
//   '/my-timetable': 'MyTimetableScreen',
//   '/syllabus': 'SyllabusTrackerScreen',
//   '/homework': 'HomeworkTestsScreen',
//   '/examinations': 'ExaminationsScreen',
//   '/subject-teachers': 'SubjectTeachersScreen',
//   '/lab-bookings': 'LabBookingsScreen',
//   '/books': 'LibraryBooksScreen', // might be in main navigator
//   '/issued': 'IssuedBooksScreen',
//   '/timetable': 'TimetableScreen',
//   '/circulars': 'CircularsScreen',
//   '/calendar': 'CalendarScreen',
//   '/documents': 'DocumentsScreen',
//   '/receipts': 'ReceiptsScreen',
//   '/achievements': 'AchievementsScreen',
// };

// // ── Component ──
// export default function CustomDrawer({ navigation, state }) {
//   const { userData, logout } = useContext(AuthContext);
//   const activeRoute = state.routeNames[state.index];

//   // Select nav based on role
//   let navConfig;
//   const role = userData?.role;
//   switch (role) {
//     case 'ADMIN':
//       navConfig = ADMIN_NAV;
//       break;
//     case 'CLERK':
//       navConfig = CLERK_OVERVIEW_NAV;
//       break;
//     case 'TEACHER':
//       navConfig = TEACHER_NAV;
//       break;
//     case 'LIBRARIAN':
//       navConfig = LIBRARIAN_NAV;
//       break;
//     case 'STUDENT':
//       navConfig = STUDENT_NAV;
//       break;
//     default:
//       navConfig = DEFAULT_NAV;
//   }

//   // Collapsible sections
//   const [collapsed, setCollapsed] = useState({});
//   const toggleSection = (section) => {
//     setCollapsed(prev => ({ ...prev, [section]: !prev[section] }));
//   };

//   const getScreenName = (path) => SCREEN_MAP[path] || path.replace('/', '');

//   // User helpers...
//   const getUserInitials = () => {
//     if (userData?.full_name) {
//       const parts = userData.full_name.trim().split(' ');
//       if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
//       return parts[0][0].toUpperCase();
//     }
//     return 'U';
//   };

//   const getRoleDisplay = () => {
//     const map = {
//       ADMIN: 'Full Access',
//       TEACHER: 'Teacher Access',
//       STUDENT: 'Student Access',
//       CLERK: 'Clerk Access',
//       LIBRARIAN: 'Library Access',
//       OFFICE_ADMIN: 'Admin Access',
//       GUARD: 'Guard Access',
//       LAB_ASSISTANT: 'Lab Assistant',
//     };
//     return map[role] || role;
//   };

//   const handleLogout = () => {
//     Alert.alert(
//       'Logout',
//       'Are you sure you want to logout?',
//       [
//         { text: 'Cancel', style: 'cancel' },
//         {
//           text: 'Logout',
//           style: 'destructive',
//           onPress: async () => {
//             try {
//               navigation.closeDrawer();
//               await logout();
//             } catch (error) {
//               Alert.alert('Error', 'Failed to logout. Please try again.');
//             }
//           },
//         },
//       ],
//       { cancelable: true }
//     );
//   };

//   const renderMenuItem = (item) => {
//     const screenName = getScreenName(item.path);
//     const isActive = activeRoute === screenName;

//     return (
//       <TouchableOpacity
//         key={item.path}
//         activeOpacity={0.8}
//         onPress={() => navigation.navigate(screenName)}
//         style={[
//           styles.menuItem,
//           isActive && styles.activeMenuItem,
//         ]}
//       >
//         <Ionicons
//           name={item.icon}
//           size={20}
//           color={isActive ? '#fff' : '#c7d2e1'}
//         />
//         <Text
//           style={[
//             styles.menuText,
//             isActive && styles.activeMenuText,
//           ]}
//         >
//           {item.label}
//         </Text>
//         {item.badge && (
//           <View style={styles.badge}>
//             <Text style={styles.badgeText}>{item.badge}</Text>
//           </View>
//         )}
//       </TouchableOpacity>
//     );
//   };

//   return (
//     <View style={styles.container}>
//       <DrawerContentScrollView
//         showsVerticalScrollIndicator={false}
//         contentContainerStyle={{ paddingBottom: 20 }}
//       >
//         <View style={styles.topSection}>
//           <View style={styles.logoCircle}>
//             <Text style={styles.logoText}>SFS</Text>
//           </View>
//           <View>
//             <Text style={styles.schoolName}>St. Francis de Sales</Text>
//             <Text style={styles.schoolLocation}>Sadar • Nagpur</Text>
//           </View>
//         </View>

//         {navConfig.map((section) => {
//           const isCollapsed = collapsed[section.section] || false;
//           return (
//             <View key={section.section}>
//               <TouchableOpacity
//                 style={styles.sectionHeader}
//                 onPress={() => toggleSection(section.section)}
//                 activeOpacity={0.7}
//               >
//                 <Text style={styles.heading}>{section.section.toUpperCase()}</Text>
//                 <Ionicons
//                   name={isCollapsed ? 'chevron-down' : 'chevron-up'}
//                   size={18}
//                   color="#f4d03f"
//                 />
//               </TouchableOpacity>

//               {!isCollapsed && (
//                 <View style={styles.sectionItems}>
//                   {section.items.map((item) => renderMenuItem(item))}
//                 </View>
//               )}
//             </View>
//           );
//         })}
//       </DrawerContentScrollView>

//       <View style={styles.footer}>
//         <TouchableOpacity
//           style={styles.footerContent}
//           activeOpacity={0.7}
//           onPress={handleLogout}
//         >
//           <View style={styles.userCircle}>
//             <Text style={styles.userInitial}>{getUserInitials()}</Text>
//           </View>
//           <View style={{ flex: 1 }}>
//             <Text style={styles.userName}>
//               {userData?.full_name || userData?.username || 'User'}
//               {userData?.role ? ` (${userData.role})` : ''}
//             </Text>
//             <Text style={styles.userRole}>{getRoleDisplay()}</Text>
//           </View>
//           <TouchableOpacity
//             onPress={handleLogout}
//             style={styles.logoutButton}
//           >
//             <Ionicons name="log-out-outline" size={24} color="#fff" />
//           </TouchableOpacity>
//         </TouchableOpacity>
//       </View>
//     </View>
//   );
// }

// // ── Styles (keep as before) ──
// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#071828' },
//   topSection: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 18,
//     paddingTop: 40,
//     marginBottom: 20,
//   },
//   logoCircle: {
//     width: 56,
//     height: 56,
//     borderRadius: 28,
//     backgroundColor: '#f4d03f',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 14,
//   },
//   logoText: { fontWeight: '700', color: '#071828', fontSize: 18 },
//   schoolName: { color: '#fff', fontSize: 17, fontWeight: '700' },
//   schoolLocation: { color: '#c7d2e1', marginTop: 4, fontSize: 13 },
//   sectionHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     paddingHorizontal: 18,
//     marginTop: 16,
//     marginBottom: 8,
//   },
//   heading: { color: '#f4d03f', fontSize: 12, letterSpacing: 2, fontWeight: '700' },
//   sectionItems: { paddingLeft: 8 },
//   menuItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginHorizontal: 10,
//     paddingVertical: 12,
//     paddingHorizontal: 14,
//     borderRadius: 12,
//     marginBottom: 2,
//   },
//   activeMenuItem: { backgroundColor: '#183043' },
//   menuText: { color: '#c7d2e1', marginLeft: 14, fontSize: 15, flex: 1 },
//   activeMenuText: { color: '#fff', fontWeight: '600' },
//   badge: {
//     backgroundColor: '#C0381A',
//     borderRadius: 10,
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     minWidth: 20,
//     alignItems: 'center',
//   },
//   badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
//   footer: {
//     borderTopWidth: 1,
//     borderTopColor: '#16324a',
//     padding: 18,
//     paddingBottom: 30,
//   },
//   footerContent: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   userCircle: {
//     width: 44,
//     height: 44,
//     borderRadius: 22,
//     backgroundColor: '#355070',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 12,
//   },
//   userInitial: { color: '#fff', fontWeight: '700' },
//   userName: { color: '#fff', fontWeight: '700', fontSize: 14 },
//   userRole: { color: '#c7d2e1', fontSize: 12, marginTop: 2 },
//   logoutButton: {
//     padding: 8,
//     borderRadius: 8,
//     backgroundColor: 'rgba(255,77,77,0.1)',
//   },
// });


// ==========/=======




// src/components/CustomDrawer.js

import React, { useContext, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { DrawerContentScrollView } from '@react-navigation/drawer';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';

// ── ADMIN_NAV (full menu) ──
const ADMIN_NAV = [
  {
    section: "Academic Management",
    items: [
      { label: "Dashboard", path: "/dashboard", icon: "grid-outline" },
    ],
  },
  {
    section: "Operations & Admin",
    items: [
      { label: "Fee Structure", path: "/fee-structure", icon: "list-outline" },
      { label: "Cash Book & Accounting", path: "/cashbook", icon: "wallet-outline" },
      { label: "Leave Management", path: "/leave", icon: "time-outline" },
      { label: "Visitors", path: "/Visitors", icon: "person-outline" },
    ],
  },
  {
    section: "Resources & Comm",
    items: [
      { label: "chats", path: "/ChatScreen", icon: "chatbubble-ellipses-outline" },
    ],
  },
  {
    section: "System",
    items: [
      { label: "Settings", path: "/settings", icon: "settings-outline" },
      { label: "Session Management", path: "/session", icon: "refresh-outline" },
      { label: "Leave Policy", path: "/leave-policy", icon: "calendar-outline" },
      { label: "Attendance Period", path: "/attendance-period", icon: "calendar-outline" },
      { label: "Student Edit Requests", path: "/StudentEdit", icon: "pencil-outline" },
    ],
  },
  {
    section: "User Management",
    items: [
      { label: "Unassigned Staff", path: "/unassigned-staff", icon: "person-remove-outline" },
    ],
  },
];

// ── SUPERVISOR_NAV (only Dashboard & Apply Leave) ──
const SUPERVISOR_NAV = [
  {
    section: "MAIN",
    items: [
      { label: "Dashboard", path: "/dashboard", icon: "grid-outline" },
      { label: "Apply Leave", path: "/leave", icon: "time-outline" },
    ],
  },
];

// ── CLERK_OVERVIEW_NAV (Dashboard, Help & Support, Gate Pass) ──
const CLERK_OVERVIEW_NAV = [
  {
    section: "Main",
    items: [
      { label: "Dashboard", path: "/dashboard", icon: "grid-outline" },
      { label: "Help & Support", path: "/ChatScreen", icon: "chatbubble-ellipses-outline" },
      { label: "Gate Pass", path: "/gatepass", icon: "exit-outline" },
    ],
  },
];

// ── TEACHER_NAV (as per screenshot) ──
const TEACHER_NAV = [
  {
    section: "Subject Assistant Teacher Panel",
    items: [
      { label: "Dashboard", path: "/TeacherDashboard", icon: "grid-outline" },
      { label: "Students", path: "/StudentScreen", icon: "school-outline" },
      { label: "My Timetable", path: "/my-timetable", icon: "calendar-outline" },
      { label: "Syllabus Tracker", path: "/syllabus", icon: "book-outline" },
      { label: "Homework", path: "/homework", icon: "document-text-outline" },
      { label: "Examinations", path: "/examinations", icon: "trophy-outline" },
      { label: "Book Lab", path: "/lab-bookings", icon: "flask-outline" },
      { label: "Apply Leave", path: "/leave", icon: "time-outline" },
    ],
  },
];

// ── LIBRARIAN_NAV ──
const LIBRARIAN_NAV = [
  {
    section: "Library Management",
    items: [
      { label: "Dashboard", path: "/dashboard", icon: "grid-outline" },
      { label: "Books", path: "/books", icon: "book-outline" },
      { label: "Issued Books", path: "/issued", icon: "book-outline" },
      { label: "Apply Leave", path: "/leave", icon: "time-outline" },
    ],
  },
];

// ── STUDENT_NAV ──
const STUDENT_NAV = [
  {
    section: "My Portal",
    items: [
      { label: "Dashboard", path: "/dashboard", icon: "grid-outline" },
      { label: "My Timetable", path: "/timetable", icon: "calendar-outline" },
      { label: "Homework", path: "/homework", icon: "document-text-outline" },
      { label: "Examinations", path: "/examinations", icon: "trophy-outline" },
      { label: "Notices", path: "/circulars", icon: "megaphone-outline" },
      { label: "School Calendar", path: "/calendar", icon: "calendar-outline" },
      { label: "My Documents", path: "/documents", icon: "document-outline" },
      { label: "Fee Receipts", path: "/receipts", icon: "cash-outline" },
      { label: "Achievements", path: "/achievements", icon: "trophy-outline" },
      { label: "Gate Pass", path: "/gatepass", icon: "exit-outline" },
    ],
  },
];

// Fallback
const DEFAULT_NAV = ADMIN_NAV;

// ── SCREEN_MAP (map path to screen names registered in DrawerNavigator) ──
const SCREEN_MAP = {
  '/dashboard': 'DashboardScreen',
  '/fee-structure': 'FeeStructureScreen',
  '/cashbook': 'cashbook',
  '/leave': 'LeaveManagementScreen',
  '/Visitors': 'Visitors',
  '/ChatScreen': 'ChatScreen',
  '/settings': 'SettingsScreen',
  '/session': 'SessionManagementScreen',
  '/leave-policy': 'LeavePolicyScreen',
  '/attendance-period': 'AttendancePeriodScreen',
  '/StudentEdit': 'StudentEdit',
  '/unassigned-staff': 'UnassignedStaffScreen',
  '/gatepass': 'GatePassScreen',
  '/attendance': 'StudentAttendanceScreen',
  '/students': 'StudentScreen',
  '/my-timetable': 'MyTimetableScreen',
  '/syllabus': 'SyllabusTrackerScreen',
  '/homework': 'HomeworkTestsScreen',
  '/examinations': 'ExaminationsScreen',
  '/subject-teachers': 'SubjectTeachersScreen',
  '/lab-bookings': 'LabBookingsScreen',
  '/books': 'LibraryBooksScreen',
  '/issued': 'IssuedBooksScreen',
  '/timetable': 'TimetableScreen',
  '/circulars': 'CircularsScreen',
  '/calendar': 'CalendarScreen',
  '/documents': 'DocumentsScreen',
  '/receipts': 'ReceiptsScreen',
  '/achievements': 'AchievementsScreen',
  '/TeacherDashboard': 'TeacherDashboard',
};

// ── Component ──
export default function CustomDrawer({ navigation, state }) {
  const { userData, logout } = useContext(AuthContext);
  const activeRoute = state.routeNames[state.index];

  // Select nav based on role
  let navConfig;
  const role = userData?.role;
  switch (role) {
    case 'ADMIN':
      navConfig = ADMIN_NAV;
      break;
    case 'SUPERVISOR':
      navConfig = SUPERVISOR_NAV;
      break;
    case 'CLERK':
      navConfig = CLERK_OVERVIEW_NAV;
      break;
    case 'TEACHER':
      navConfig = TEACHER_NAV;
      break;
    case 'LIBRARIAN':
      navConfig = LIBRARIAN_NAV;
      break;
    case 'STUDENT':
      navConfig = STUDENT_NAV;
      break;
    default:
      navConfig = DEFAULT_NAV;
  }

  // Collapsible sections
  const [collapsed, setCollapsed] = useState({});
  const toggleSection = (section) => {
    setCollapsed(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const getScreenName = (path) => SCREEN_MAP[path] || path.replace('/', '');

  // User helpers...
  const getUserInitials = () => {
    if (userData?.full_name) {
      const parts = userData.full_name.trim().split(' ');
      if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
      return parts[0][0].toUpperCase();
    }
    return 'U';
  };

  const getRoleDisplay = () => {
    const map = {
      ADMIN: 'Full Access',
      TEACHER: 'Teacher Access',
      STUDENT: 'Student Access',
      CLERK: 'Clerk Access',
      LIBRARIAN: 'Library Access',
      OFFICE_ADMIN: 'Admin Access',
      GUARD: 'Guard Access',
      LAB_ASSISTANT: 'Lab Assistant',
      SUPERVISOR: 'Supervisor Access',
    };
    return map[role] || role;
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              navigation.closeDrawer();
              await logout();
            } catch (error) {
              Alert.alert('Error', 'Failed to logout. Please try again.');
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  const renderMenuItem = (item) => {
    const screenName = getScreenName(item.path);
    const isActive = activeRoute === screenName;

    return (
      <TouchableOpacity
        key={item.path}
        activeOpacity={0.8}
        onPress={() => navigation.navigate(screenName)}
        style={[
          styles.menuItem,
          isActive && styles.activeMenuItem,
        ]}
      >
        <Ionicons
          name={item.icon}
          size={20}
          color={isActive ? '#fff' : '#c7d2e1'}
        />
        <Text
          style={[
            styles.menuText,
            isActive && styles.activeMenuText,
          ]}
        >
          {item.label}
        </Text>
        {item.badge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{item.badge}</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <DrawerContentScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        <View style={styles.topSection}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>SFS</Text>
          </View>
          <View>
            <Text style={styles.schoolName}>St. Francis de Sales</Text>
            <Text style={styles.schoolLocation}>Sadar • Nagpur</Text>
          </View>
        </View>

        {navConfig.map((section) => {
          const isCollapsed = collapsed[section.section] || false;
          return (
            <View key={section.section}>
              <TouchableOpacity
                style={styles.sectionHeader}
                onPress={() => toggleSection(section.section)}
                activeOpacity={0.7}
              >
                <Text style={styles.heading}>{section.section.toUpperCase()}</Text>
                <Ionicons
                  name={isCollapsed ? 'chevron-down' : 'chevron-up'}
                  size={18}
                  color="#f4d03f"
                />
              </TouchableOpacity>

              {!isCollapsed && (
                <View style={styles.sectionItems}>
                  {section.items.map((item) => renderMenuItem(item))}
                </View>
              )}
            </View>
          );
        })}
      </DrawerContentScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.footerContent}
          activeOpacity={0.7}
          onPress={handleLogout}
        >
          <View style={styles.userCircle}>
            <Text style={styles.userInitial}>{getUserInitials()}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.userName}>
              {userData?.full_name || userData?.username || 'User'}
              {userData?.role ? ` (${userData.role})` : ''}
            </Text>
            <Text style={styles.userRole}>{getRoleDisplay()}</Text>
          </View>
          <TouchableOpacity
            onPress={handleLogout}
            style={styles.logoutButton}
          >
            <Ionicons name="log-out-outline" size={24} color="#fff" />
          </TouchableOpacity>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ── Styles ──
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#071828' },
  topSection: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 40,
    marginBottom: 20,
  },
  logoCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#f4d03f',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  logoText: { fontWeight: '700', color: '#071828', fontSize: 18 },
  schoolName: { color: '#fff', fontSize: 17, fontWeight: '700' },
  schoolLocation: { color: '#c7d2e1', marginTop: 4, fontSize: 13 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    marginTop: 16,
    marginBottom: 8,
  },
  heading: { color: '#f4d03f', fontSize: 12, letterSpacing: 2, fontWeight: '700' },
  sectionItems: { paddingLeft: 8 },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginBottom: 2,
  },
  activeMenuItem: { backgroundColor: '#183043' },
  menuText: { color: '#c7d2e1', marginLeft: 14, fontSize: 15, flex: 1 },
  activeMenuText: { color: '#fff', fontWeight: '600' },
  badge: {
    backgroundColor: '#C0381A',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    minWidth: 20,
    alignItems: 'center',
  },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#16324a',
    padding: 18,
    paddingBottom: 30,
  },
  footerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#355070',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  userInitial: { color: '#fff', fontWeight: '700' },
  userName: { color: '#fff', fontWeight: '700', fontSize: 14 },
  userRole: { color: '#c7d2e1', fontSize: 12, marginTop: 2 },
  logoutButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255,77,77,0.1)',
  },
});