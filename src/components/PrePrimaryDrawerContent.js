
// // ============= this is the new drawer code  

// // src/components/PrePrimaryDrawerContent.js

// import React, { useContext, useState } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   ScrollView,
//   Alert,
// } from 'react-native';
// import { DrawerContentScrollView } from '@react-navigation/drawer';
// import { Ionicons } from '@expo/vector-icons';
// import { AuthContext } from '../context/AuthContext';

// // ── SCHOOL_NAV (exactly as you provided, icons converted to Ionicons names) ──
// const SCHOOL_NAV = [
//   {
//     section: "Academic Management",
//     items: [
//       { label: "Dashboard", path: "/dashboard", icon: "grid-outline" },
//       { label: "Students", path: "/students", icon: "school-outline" },
//       { label: "Faculty & Staff", path: "/faculty", icon: "people-outline" },
//       { label: "Classes", path: "/classes", icon: "book-outline" },
//       { label: "Ex-Students", path: "/students/ex-students", icon: "person-remove-outline" },
//       { label: "Student Attendance", path: "/attendance", icon: "checkbox-outline" },
//        { label: "Teacher Attendance", path: "/TeacherAttendance", icon: "checkbox-outline" },
//       { label: "Timetable", path: "/timetable", icon: "calendar-outline" },
//       { label: "Syllabus Tracker", path: "/syllabus", icon: "book-outline" },
//       { label: "Homework", path: "/homework", icon: "document-text-outline" },
//       { label: "Examinations", path: "/Examinations", icon: "document-text-outline" },
//     ],
//   },
//   {
//     section: "Operations & Admin",
//     items: [
//       { label: "Fee Management", path: "/fees", icon: "cash-outline" },
//       { label: "Fee Structure", path: "/fee-structure", icon: "list-outline" },
//       { label: "Log Book", path: "/logbook", icon: "book-outline" },
//       { label: "Student Documents", path: "/documents", icon: "document-outline" },
//       { label: "Gate Pass / Guard", path: "/gatepass", icon: "exit-outline" },
//       // { label: "Leave Management", path: "/leave", icon: "time-outline" },
//       // { label: "School Inventory", path: "/inventory", icon: "cube-outline" },
//     ],
//   },
//   {
//     section: "Resources & Comm",
//     items: [
//       { label: "Library Hub", path: "/library-hub", icon: "library-outline" },
//       // { label: "Library Books", path: "/library", icon: "book-outline" },
//       // { label: "Issued Books", path: "/library/issued", icon: "book-outline" },
//       // { label: "Library Fines", path: "/library/fines", icon: "cash-outline" },
//       { label: "Lab Hub", path: "/lab", icon: "flask-outline" },
//       { label: "Circulars & Notices", path: "/circulars", icon: "megaphone-outline" },
//       { label: "School Calendar", path: "/calendar", icon: "calendar-outline" },
//       { label: "Chats", path: "/correspondence", icon: "chatbubble-ellipses-outline" },
//     ],
//   },
//   {
//     section: "Student Life",
//     items: [
//       { label: "Achievements", path: "/achievements", icon: "trophy-outline" },
//       { label: "House Management", path: "/houses", icon: "home-outline" },
//     ],
//   },
//   {
//     section: "System",
//     items: [
//       { label: "Settings", path: "/settings", icon: "settings-outline" },
//     ],
//   },
//   {
//     section: "Staff Records",
//     items: [
//       { label: "Experience Certificate", path: "/ExperienceCertificate", icon: "file-tray-full-outline" },
//       { label: "Inactive Staff", path: "/InactiveStaff", icon: "person-remove-outline" },

//     ],
//      section: "My Teaching",
//     items: [
//       { label: "My Timetable", path: "/MyTimetable", icon: "calendar-outline" },
//       { label: "My Syllabus", path: "/MySyllabus", icon: "book-outline" },
//       { label: "My Homework", path: "/MyHomework", icon: "library-outline" },

//     ],
//   },
  
// ];

// // ── Map path → screen name (must match PrePrimaryDrawerNavigator screen names) ──
// const SCREEN_MAP = {
//   '/dashboard': 'PrePrimaryDashboard',
//   '/students': 'Students',
//   '/faculty': 'FacultyStaff',
//   '/classes': 'Classes',
//   '/students/ex-students': 'ExStudents',
//   '/attendance': 'Attendance',
//   '/timetable': 'Timetable',
//   '/syllabus': 'SyllabusTracker',
//   '/homework': 'HomeworkTests',
//   '/fees': 'FeeManagement',
//   '/fee-structure': 'FeeStructurePrePrimary',
//   '/leave': 'LeaveManagement',
//   '/inventory': 'SchoolInventory',
//   '/logbook': 'LogBook',
//   '/documents': 'StudentDocuments',
//   '/gatepass': 'GatePass',
//   '/library-hub': 'LibraryHub',
//   '/library': 'LibraryBooks',
//   '/library/issued': 'IssuedBooks',
//   '/library/fines': 'LibraryFines',
//   '/lab': 'LabHub',
//   '/circulars': 'Circulars',
//   '/calendar': 'Calendar',
//   '/correspondence': 'Correspondence',
//   '/achievements': 'Achievements',
//   '/houses': 'HouseManagement',
//   '/settings': 'Settings',
// };

// export default function PrePrimaryDrawerContent({ navigation, state }) {
//   const { userData, logout } = useContext(AuthContext);
//   const activeRoute = state.routeNames[state.index];

//   // Collapsible sections
//   const [collapsed, setCollapsed] = useState({});
//   const toggleSection = (section) => {
//     setCollapsed(prev => ({ ...prev, [section]: !prev[section] }));
//   };

//   const getScreenName = (path) => SCREEN_MAP[path] || path.replace('/', '');

//   // User helpers
//   const getUserInitials = () => {
//     if (userData?.full_name) {
//       const parts = userData.full_name.trim().split(' ');
//       if (parts.length >= 2) return (parts[0][0] + parts[parts.length-1][0]).toUpperCase();
//       return parts[0][0].toUpperCase();
//     }
//     return 'U';
//   };

//   const getRoleDisplay = () => {
//     const role = userData?.role || 'User';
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

//   // Render a menu item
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
//       </TouchableOpacity>
//     );
//   };

//   return (
//     <View style={styles.container}>
//       <DrawerContentScrollView
//         showsVerticalScrollIndicator={false}
//         contentContainerStyle={{ paddingBottom: 20 }}
//       >
//         {/* TOP LOGO */}
//         <View style={styles.topSection}>
//           <View style={styles.logoCircle}>
//             <Text style={styles.logoText}>SFS</Text>
//           </View>
//           <View>
//             <Text style={styles.schoolName}>St. Francis de Sales</Text>
//             <Text style={styles.schoolLocation}>Sadar • Nagpur</Text>
//             <Text style={styles.moduleLabel}>Pre‑Primary Module</Text>
//           </View>
//         </View>

//         {/* NAVIGATION SECTIONS – using SCHOOL_NAV */}
//         {SCHOOL_NAV.map((section) => {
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

//       {/* FOOTER – user + logout */}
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

// // ── Styles (same as main CustomDrawer) ──
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#071828',
//   },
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
//   logoText: {
//     fontWeight: '700',
//     color: '#071828',
//     fontSize: 18,
//   },
//   schoolName: {
//     color: '#fff',
//     fontSize: 17,
//     fontWeight: '700',
//   },
//   schoolLocation: {
//     color: '#c7d2e1',
//     marginTop: 4,
//     fontSize: 13,
//   },
//   moduleLabel: {
//     color: '#f3c623',
//     marginTop: 4,
//     fontSize: 11,
//     fontWeight: '600',
//   },
//   sectionHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     paddingHorizontal: 18,
//     marginTop: 16,
//     marginBottom: 8,
//   },
//   heading: {
//     color: '#f4d03f',
//     fontSize: 12,
//     letterSpacing: 2,
//     fontWeight: '700',
//   },
//   sectionItems: {
//     paddingLeft: 8,
//   },
//   menuItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginHorizontal: 10,
//     paddingVertical: 12,
//     paddingHorizontal: 14,
//     borderRadius: 12,
//     marginBottom: 2,
//   },
//   activeMenuItem: {
//     backgroundColor: '#183043',
//   },
//   menuText: {
//     color: '#c7d2e1',
//     marginLeft: 14,
//     fontSize: 15,
//     flex: 1,
//   },
//   activeMenuText: {
//     color: '#fff',
//     fontWeight: '600',
//   },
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
//   userInitial: {
//     color: '#fff',
//     fontWeight: '700',
//   },
//   userName: {
//     color: '#fff',
//     fontWeight: '700',
//     fontSize: 14,
//   },
//   userRole: {
//     color: '#c7d2e1',
//     fontSize: 12,
//     marginTop: 2,
//   },
//   logoutButton: {
//     padding: 8,
//     borderRadius: 8,
//     backgroundColor: 'rgba(255,77,77,0.1)',
//   },
// });


// =========================/new Test updated code /======



// import React, { useContext, useState } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   ScrollView,
//   Alert,
// } from 'react-native';
// import { DrawerContentScrollView } from '@react-navigation/drawer';
// import { Ionicons } from '@expo/vector-icons';
// import { AuthContext } from '../context/AuthContext';

// // ── SCHOOL_NAV (exactly as you provided, icons converted to Ionicons names) ──
// const SCHOOL_NAV = [
//   {
//     section: "Academic Management",
//     items: [
//       { label: "Dashboard", path: "/dashboard", icon: "grid-outline" },
//       { label: "Students", path: "/students", icon: "school-outline" },
//       { label: "Faculty & Staff", path: "/faculty", icon: "people-outline" },
//       { label: "Classes", path: "/classes", icon: "book-outline" },
//       { label: "Ex-Students", path: "/students/ex-students", icon: "person-remove-outline" },
//       { label: "Student Attendance", path: "/attendance", icon: "checkbox-outline" },
//        { label: "Teacher Attendance", path: "/TeacherAttendance", icon: "checkbox-outline" },
//       { label: "Timetable", path: "/timetable", icon: "calendar-outline" },
//       { label: "Syllabus Tracker", path: "/syllabus", icon: "book-outline" },
//       { label: "Homework", path: "/homework", icon: "document-text-outline" },
//       { label: "Examinations", path: "/Examinations", icon: "document-text-outline" },
//     ],
//   },
//   {
//     section: "Operations & Admin",
//     items: [
//       { label: "Fee Management", path: "/fees", icon: "cash-outline" },
//       { label: "Fee Structure", path: "/fee-structure", icon: "list-outline" },
//       { label: "Log Book", path: "/logbook", icon: "book-outline" },
//       { label: "Student Documents", path: "/documents", icon: "document-outline" },
//       { label: "Gate Pass / Guard", path: "/gatepass", icon: "exit-outline" },
//       // { label: "Leave Management", path: "/leave", icon: "time-outline" },
//       // { label: "School Inventory", path: "/inventory", icon: "cube-outline" },
//     ],
//   },
//   {
//     section: "Resources & Comm",
//     items: [
//       { label: "Library Hub", path: "/library-hub", icon: "library-outline" },
//       // { label: "Library Books", path: "/library", icon: "book-outline" },
//       // { label: "Issued Books", path: "/library/issued", icon: "book-outline" },
//       // { label: "Library Fines", path: "/library/fines", icon: "cash-outline" },
//       { label: "Lab Hub", path: "/lab", icon: "flask-outline" },
//       { label: "Circulars & Notices", path: "/circulars", icon: "megaphone-outline" },
//       { label: "School Calendar", path: "/calendar", icon: "calendar-outline" },
//       { label: "Chats", path: "/correspondence", icon: "chatbubble-ellipses-outline" },
//     ],
//   },
//   {
//     section: "Student Life",
//     items: [
//       { label: "Achievements", path: "/achievements", icon: "trophy-outline" },
//       { label: "House Management", path: "/houses", icon: "home-outline" },
//     ],
//   },
//   {
//     section: "System",
//     items: [
//       { label: "Settings", path: "/settings", icon: "settings-outline" },
//     ],
//   },
//   {
//     section: "Staff Records",
//     items: [
//       { label: "Experience Certificate", path: "/ExperienceCertificate", icon: "file-tray-full-outline" },
//       { label: "Inactive Staff", path: "/InactiveStaff", icon: "person-remove-outline" },

//     ],
//      section: "My Teaching",
//     items: [
//       { label: "My Timetable", path: "/MyTimetable", icon: "calendar-outline" },
//       { label: "My Syllabus", path: "/MySyllabus", icon: "book-outline" },
//       { label: "My Homework", path: "/MyHomework", icon: "library-outline" },

//     ],
//   },
  
// ];

// // ── Map path → screen name (must match PrePrimaryDrawerNavigator screen names) ──
// const SCREEN_MAP = {
//   '/dashboard': 'PrePrimaryDashboard',
//   '/students': 'Students',
//   '/faculty': 'FacultyStaff',
//   '/classes': 'Classes',
//   '/students/ex-students': 'ExStudents',
//   '/attendance': 'Attendance',
//   '/timetable': 'Timetable',
//   '/syllabus': 'SyllabusTracker',
//   '/homework': 'HomeworkTests',
//   '/fees': 'FeeManagement',
//   '/fee-structure': 'FeeStructurePrePrimary',
//   '/leave': 'LeaveManagement',
//   '/inventory': 'SchoolInventory',
//   '/logbook': 'LogBook',
//   '/documents': 'StudentDocuments',
//   '/gatepass': 'GatePass',
//   '/library-hub': 'LibraryHub',
//   '/library': 'LibraryBooks',
//   '/library/issued': 'IssuedBooks',
//   '/library/fines': 'LibraryFines',
//   '/lab': 'LabHub',
//   '/circulars': 'Circulars',
//   '/calendar': 'Calendar',
//   '/correspondence': 'Correspondence',
//   '/achievements': 'Achievements',
//   '/houses': 'HouseManagement',
//   '/settings': 'Settings',
// };

// export default function PrePrimaryDrawerContent({ navigation, state }) {
//   const { userData, logout } = useContext(AuthContext);
//   const activeRoute = state.routeNames[state.index];

//   // Collapsible sections
//   const [collapsed, setCollapsed] = useState({});
//   const toggleSection = (section) => {
//     setCollapsed(prev => ({ ...prev, [section]: !prev[section] }));
//   };

//   const getScreenName = (path) => SCREEN_MAP[path] || path.replace('/', '');

//   // User helpers
//   const getUserInitials = () => {
//     if (userData?.full_name) {
//       const parts = userData.full_name.trim().split(' ');
//       if (parts.length >= 2) return (parts[0][0] + parts[parts.length-1][0]).toUpperCase();
//       return parts[0][0].toUpperCase();
//     }
//     return 'U';
//   };

//   const getRoleDisplay = () => {
//     const role = userData?.role || 'User';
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

//   // Render a menu item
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
//       </TouchableOpacity>
//     );
//   };

//   return (
//     <View style={styles.container}>
//       <DrawerContentScrollView
//         showsVerticalScrollIndicator={false}
//         contentContainerStyle={{ paddingBottom: 20 }}
//       >
//         {/* TOP LOGO */}
//         <View style={styles.topSection}>
//           <View style={styles.logoCircle}>
//             <Text style={styles.logoText}>SFS</Text>
//           </View>
//           <View>
//             <Text style={styles.schoolName}>St. Francis de Sales</Text>
//             <Text style={styles.schoolLocation}>Sadar • Nagpur</Text>
//             <Text style={styles.moduleLabel}>Pre‑Primary Module</Text>
//           </View>
//         </View>

//         {/* BACK TO ADMIN PANEL */}
//         <TouchableOpacity
//           activeOpacity={0.85}
//           onPress={() => {
//             navigation.navigate('DashboardScreen');
//           }}
//           style={styles.backButton}
//         >
//           <Ionicons
//             name="arrow-back-circle-outline"
//             size={22}
//             color="#f4d03f"
//           />
//           <Text style={styles.backButtonText}>Back to admin panel</Text>
//         </TouchableOpacity>

//         {/* NAVIGATION SECTIONS – using SCHOOL_NAV */}
//         {SCHOOL_NAV.map((section) => {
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

//       {/* FOOTER – user + logout */}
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

// // ── Styles (same as main CustomDrawer) ──
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#071828',
//   },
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
//   logoText: {
//     fontWeight: '700',
//     color: '#071828',
//     fontSize: 18,
//   },
//   schoolName: {
//     color: '#fff',
//     fontSize: 17,
//     fontWeight: '700',
//   },
//   schoolLocation: {
//     color: '#c7d2e1',
//     marginTop: 4,
//     fontSize: 13,
//   },
//   moduleLabel: {
//     color: '#f3c623',
//     marginTop: 4,
//     fontSize: 11,
//     fontWeight: '600',
//   },
//   sectionHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     paddingHorizontal: 18,
//     marginTop: 16,
//     marginBottom: 8,
//   },
//   heading: {
//     color: '#f4d03f',
//     fontSize: 12,
//     letterSpacing: 2,
//     fontWeight: '700',
//   },
//   sectionItems: {
//     paddingLeft: 8,
//   },
//   menuItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginHorizontal: 10,
//     paddingVertical: 12,
//     paddingHorizontal: 14,
//     borderRadius: 12,
//     marginBottom: 2,
//   },
//   activeMenuItem: {
//     backgroundColor: '#183043',
//   },
//   menuText: {
//     color: '#c7d2e1',
//     marginLeft: 14,
//     fontSize: 15,
//     flex: 1,
//   },
//   activeMenuText: {
//     color: '#fff',
//     fontWeight: '600',
//   },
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
//   userInitial: {
//     color: '#fff',
//     fontWeight: '700',
//   },
//   userName: {
//     color: '#fff',
//     fontWeight: '700',
//     fontSize: 14,
//   },
//   userRole: {
//     color: '#c7d2e1',
//     fontSize: 12,
//     marginTop: 2,
//   },
//   logoutButton: {
//     padding: 8,
//     borderRadius: 8,
//     backgroundColor: 'rgba(255,77,77,0.1)',
//   },
//   backButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginHorizontal: 18,
//     paddingVertical: 12,
//     paddingHorizontal: 14,
//     borderRadius: 12,
//     backgroundColor: '#183043',
//     marginBottom: 10,
//     borderWidth: 1,
//     borderColor: 'rgba(244, 208, 63, 0.3)',
//   },
//   backButtonText: {
//     color: '#fff',
//     marginLeft: 10,
//     fontSize: 15,
//     fontWeight: '600',
//   },
// });


// ============ ui fixed code excel point =============



// import React, { useContext, useState } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   ScrollView,
//   Alert,
// } from 'react-native';
// import { DrawerContentScrollView } from '@react-navigation/drawer';
// import { Ionicons } from '@expo/vector-icons';
// import { AuthContext } from '../context/AuthContext';

// // ── SCHOOL_NAV (exactly as you provided, icons converted to Ionicons names) ──
// const SCHOOL_NAV = [
//   {
//     section: "Academic Management",
//     items: [
//       { label: "Dashboard", path: "/dashboard", icon: "grid-outline" },
//       { label: "Students", path: "/students", icon: "school-outline" },
//       { label: "Faculty & Staff", path: "/faculty", icon: "people-outline" },
//       { label: "Classes", path: "/classes", icon: "book-outline" },
//       { label: "Ex-Students", path: "/students/ex-students", icon: "person-remove-outline" },
//       { label: "Student Attendance", path: "/attendance", icon: "checkbox-outline" },
//        { label: "Teacher Attendance", path: "/TeacherAttendance", icon: "checkbox-outline" },
//       { label: "Timetable", path: "/timetable", icon: "calendar-outline" },
//       { label: "Syllabus Tracker", path: "/syllabus", icon: "book-outline" },
//       { label: "Homework", path: "/homework", icon: "document-text-outline" },
//       { label: "Examinations", path: "/Examinations", icon: "document-text-outline" },
//     ],
//   },
//   {
//     section: "Operations & Admin",
//     items: [
//       { label: "Fee Management", path: "/fees", icon: "cash-outline" },
//       { label: "Fee Structure", path: "/fee-structure", icon: "list-outline" },
//       { label: "Log Book", path: "/logbook", icon: "book-outline" },
//       { label: "Student Documents", path: "/documents", icon: "document-outline" },
//       { label: "Gate Pass / Guard", path: "/gatepass", icon: "exit-outline" },
//       // { label: "Leave Management", path: "/leave", icon: "time-outline" },
//       // { label: "School Inventory", path: "/inventory", icon: "cube-outline" },
//     ],
//   },
//   {
//     section: "Resources & Comm",
//     items: [
//       { label: "Library Hub", path: "/library-hub", icon: "library-outline" },
//       // { label: "Library Books", path: "/library", icon: "book-outline" },
//       // { label: "Issued Books", path: "/library/issued", icon: "book-outline" },
//       // { label: "Library Fines", path: "/library/fines", icon: "cash-outline" },
//       { label: "Lab Hub", path: "/lab", icon: "flask-outline" },
//       { label: "Circulars & Notices", path: "/circulars", icon: "megaphone-outline" },
//       { label: "School Calendar", path: "/calendar", icon: "calendar-outline" },
//       { label: "Chats", path: "/correspondence", icon: "chatbubble-ellipses-outline" },
//     ],
//   },
//   {
//     section: "Student Life",
//     items: [
//       { label: "Achievements", path: "/achievements", icon: "trophy-outline" },
//       { label: "House Management", path: "/houses", icon: "home-outline" },
//     ],
//   },
//   {
//     section: "System",
//     items: [
//       { label: "Settings", path: "/settings", icon: "settings-outline" },
//     ],
//   },
//   {
//     section: "Staff Records",
//     items: [
//       { label: "Experience Certificate", path: "/ExperienceCertificate", icon: "file-tray-full-outline" },
//       { label: "Inactive Staff", path: "/InactiveStaff", icon: "person-remove-outline" },

//     ],
//      section: "My Teaching",
//     items: [
//       { label: "My Timetable", path: "/MyTimetable", icon: "calendar-outline" },
//       { label: "My Syllabus", path: "/MySyllabus", icon: "book-outline" },
//       { label: "My Homework", path: "/MyHomework", icon: "library-outline" },

//     ],
//   },
  
// ];

// // ── Map path → screen name (must match PrePrimaryDrawerNavigator screen names) ──
// const SCREEN_MAP = {
//   '/dashboard': 'PrePrimaryDashboard',
//   '/students': 'Students',
//   '/faculty': 'FacultyStaff',
//   '/classes': 'Classes',
//   '/students/ex-students': 'ExStudents',
//   '/attendance': 'Attendance',
//   '/timetable': 'Timetable',
//   '/syllabus': 'SyllabusTracker',
//   '/homework': 'HomeworkTests',
//   '/fees': 'FeeManagement',
//   '/fee-structure': 'FeeStructurePrePrimary',
//   '/leave': 'LeaveManagement',
//   '/inventory': 'SchoolInventory',
//   '/logbook': 'LogBook',
//   '/documents': 'StudentDocuments',
//   '/gatepass': 'GatePass',
//   '/library-hub': 'LibraryHub',
//   '/library': 'LibraryBooks',
//   '/library/issued': 'IssuedBooks',
//   '/library/fines': 'LibraryFines',
//   '/lab': 'LabHub',
//   '/circulars': 'Circulars',
//   '/calendar': 'Calendar',
//   '/correspondence': 'Correspondence',
//   '/achievements': 'Achievements',
//   '/houses': 'HouseManagement',
//   '/settings': 'Settings',
// };

// export default function PrePrimaryDrawerContent({ navigation, state }) {
//   const { userData, logout } = useContext(AuthContext);
//   const activeRoute = state.routeNames[state.index];
// const isAdmin = userData?.role === "ADMIN";
//   // Collapsible sections
//   const [collapsed, setCollapsed] = useState({});
//   const toggleSection = (section) => {
//     setCollapsed(prev => ({ ...prev, [section]: !prev[section] }));
//   };

//   const getScreenName = (path) => SCREEN_MAP[path] || path.replace('/', '');

//   // User helpers
//   const getUserInitials = () => {
//     if (userData?.full_name) {
//       const parts = userData.full_name.trim().split(' ');
//       if (parts.length >= 2) return (parts[0][0] + parts[parts.length-1][0]).toUpperCase();
//       return parts[0][0].toUpperCase();
//     }
//     return 'U';
//   };

//   const getRoleDisplay = () => {
//     const role = userData?.role || 'User';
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

//   // Render a menu item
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
//       </TouchableOpacity>
//     );
//   };

//   return (
//     <View style={styles.container}>
//       <DrawerContentScrollView
//         showsVerticalScrollIndicator={false}
//         contentContainerStyle={{ paddingBottom: 20 }}
//       >
//         {/* TOP LOGO */}
//         <View style={styles.topSection}>
//           <View style={styles.logoCircle}>
//             <Text style={styles.logoText}>SFS</Text>
//           </View>
//           <View>
//             <Text style={styles.schoolName}>St. Francis de Sales</Text>
//             <Text style={styles.schoolLocation}>Sadar • Nagpur</Text>
//             <Text style={styles.moduleLabel}>Pre‑Primary Module</Text>
//           </View>
//         </View>

//         {/* BACK TO ADMIN PANEL */}
//         <TouchableOpacity
//           activeOpacity={0.85}
//           onPress={() => {
//             navigation.navigate('DashboardScreen');
//           }}
//           style={styles.backButton}
//         >
//           <Ionicons
//             name="arrow-back-circle-outline"
//             size={22}
//             color="#f4d03f"
//           />
//           <Text style={styles.backButtonText}>Back to admin panel</Text>
//         </TouchableOpacity>

//         {/* NAVIGATION SECTIONS – using SCHOOL_NAV */}
//         {/* {SCHOOL_NAV.map((section) => {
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
//         })} */}
//         {SCHOOL_NAV
//   .filter((section) => {
//     // Only ADMIN can see the System section
//     if (section.section === "System") {
//       return isAdmin;
//     }

//     return true;
//   })
//   .map((section) => {
//     const isCollapsed = collapsed[section.section] || false;

//     return (
//       <View key={section.section}>
//         <TouchableOpacity
//           style={styles.sectionHeader}
//           onPress={() => toggleSection(section.section)}
//           activeOpacity={0.7}
//         >
//           <Text style={styles.heading}>
//             {section.section.toUpperCase()}
//           </Text>

//           <Ionicons
//             name={isCollapsed ? "chevron-down" : "chevron-up"}
//             size={18}
//             color="#f4d03f"
//           />
//         </TouchableOpacity>

//         {!isCollapsed && (
//           <View style={styles.sectionItems}>
//             {section.items.map((item) => renderMenuItem(item))}
//           </View>
//         )}
//       </View>
//     );
//   })}
//       </DrawerContentScrollView>

//       {/* FOOTER – user + logout */}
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

// // ── Styles (same as main CustomDrawer) ──
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#071828',
//   },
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
//   logoText: {
//     fontWeight: '700',
//     color: '#071828',
//     fontSize: 18,
//   },
//   schoolName: {
//     color: '#fff',
//     fontSize: 17,
//     fontWeight: '700',
//   },
//   schoolLocation: {
//     color: '#c7d2e1',
//     marginTop: 4,
//     fontSize: 13,
//   },
//   moduleLabel: {
//     color: '#f3c623',
//     marginTop: 4,
//     fontSize: 11,
//     fontWeight: '600',
//   },
//   sectionHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     paddingHorizontal: 18,
//     marginTop: 16,
//     marginBottom: 8,
//   },
//   heading: {
//     color: '#f4d03f',
//     fontSize: 12,
//     letterSpacing: 2,
//     fontWeight: '700',
//   },
//   sectionItems: {
//     paddingLeft: 8,
//   },
//   menuItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginHorizontal: 10,
//     paddingVertical: 12,
//     paddingHorizontal: 14,
//     borderRadius: 12,
//     marginBottom: 2,
//   },
//   activeMenuItem: {
//     backgroundColor: '#183043',
//   },
//   menuText: {
//     color: '#c7d2e1',
//     marginLeft: 14,
//     fontSize: 15,
//     flex: 1,
//   },
//   activeMenuText: {
//     color: '#fff',
//     fontWeight: '600',
//   },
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
//   userInitial: {
//     color: '#fff',
//     fontWeight: '700',
//   },
//   userName: {
//     color: '#fff',
//     fontWeight: '700',
//     fontSize: 14,
//   },
//   userRole: {
//     color: '#c7d2e1',
//     fontSize: 12,
//     marginTop: 2,
//   },
//   logoutButton: {
//     padding: 8,
//     borderRadius: 8,
//     backgroundColor: 'rgba(255,77,77,0.1)',
//   },
//   backButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginHorizontal: 18,
//     paddingVertical: 12,
//     paddingHorizontal: 14,
//     borderRadius: 12,
//     backgroundColor: '#183043',
//     marginBottom: 10,
//     borderWidth: 1,
//     borderColor: 'rgba(244, 208, 63, 0.3)',
//   },
//   backButtonText: {
//     color: '#fff',
//     marginLeft: 10,
//     fontSize: 15,
//     fontWeight: '600',
//   },
// });

// ============ ui fixed code excel point =============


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

// ============================================================
// SCHOOL NAVIGATION
// ============================================================

const SCHOOL_NAV = [
  {
    section: "Academic Management",
    items: [
      {
        label: "Dashboard",
        path: "/dashboard",
        icon: "grid-outline",
      },
      {
        label: "Students",
        path: "/students",
        icon: "school-outline",
      },
      {
        label: "Faculty & Staff",
        path: "/faculty",
        icon: "people-outline",
      },
      {
        label: "Classes",
        path: "/classes",
        icon: "book-outline",
      },
      {
        label: "Ex-Students",
        path: "/students/ex-students",
        icon: "person-remove-outline",
      },
      {
        label: "Student Attendance",
        path: "/attendance",
        icon: "checkbox-outline",
      },
      {
        label: "Teacher Attendance",
        path: "/TeacherAttendance",
        icon: "checkbox-outline",
      },
      {
        label: "Timetable",
        path: "/timetable",
        icon: "calendar-outline",
      },
      {
        label: "Syllabus Tracker",
        path: "/syllabus",
        icon: "book-outline",
      },

      // ========================================================
      // HOMEWORK
      // ONLY ADMIN + TEACHER
      // ========================================================
      {
        label: "Homework",
        path: "/homework",
        icon: "document-text-outline",
        allowedRoles: ["ADMIN", "TEACHER"],
      },

      {
        label: "Examinations",
        path: "/Examinations",
        icon: "document-text-outline",
      },
    ],
  },

  // ============================================================
  // OPERATIONS & ADMIN
  // ============================================================

  {
    section: "Operations & Admin",
    items: [
      {
        label: "Fee Management",
        path: "/fees",
        icon: "cash-outline",
      },
      {
        label: "Fee Structure",
        path: "/fee-structure",
        icon: "list-outline",
      },
      {
        label: "Log Book",
        path: "/logbook",
        icon: "book-outline",
      },
      {
        label: "Student Documents",
        path: "/documents",
        icon: "document-outline",
      },
      {
        label: "Gate Pass / Guard",
        path: "/gatepass",
        icon: "exit-outline",
      },

      // Uncomment if required
      // {
      //   label: "Leave Management",
      //   path: "/leave",
      //   icon: "time-outline",
      // },
      // {
      //   label: "School Inventory",
      //   path: "/inventory",
      //   icon: "cube-outline",
      // },
    ],
  },

  // ============================================================
  // RESOURCES & COMM
  // ============================================================

  {
    section: "Resources & Comm",
    items: [
      {
        label: "Library Hub",
        path: "/library-hub",
        icon: "library-outline",
      },

      {
        label: "Lab Hub",
        path: "/lab",
        icon: "flask-outline",
      },

      {
        label: "Circulars & Notices",
        path: "/circulars",
        icon: "megaphone-outline",
      },

      {
        label: "School Calendar",
        path: "/calendar",
        icon: "calendar-outline",
      },

      // ========================================================
      // CHATS
      // ONLY ADMIN
      // ========================================================
      {
        label: "Chats",
        path: "/correspondence",
        icon: "chatbubble-ellipses-outline",
        allowedRoles: ["ADMIN"],
      },
    ],
  },

  // ============================================================
  // STUDENT LIFE
  // ============================================================

  {
    section: "Student Life",
    items: [
      {
        label: "Achievements",
        path: "/achievements",
        icon: "trophy-outline",
      },
      {
        label: "House Management",
        path: "/houses",
        icon: "home-outline",
      },
    ],
  },

  // ============================================================
  // SYSTEM
  // ============================================================

  {
    section: "System",
    items: [
      {
        label: "Settings",
        path: "/settings",
        icon: "settings-outline",
      },
    ],
  },

  // ============================================================
  // STAFF RECORDS
  // ============================================================

  {
    section: "Staff Records",
    items: [
      {
        label: "Experience Certificate",
        path: "/ExperienceCertificate",
        icon: "file-tray-full-outline",
      },
      {
        label: "Inactive Staff",
        path: "/InactiveStaff",
        icon: "person-remove-outline",
      },
    ],
  },

  // ============================================================
  // MY TEACHING
  // ONLY ADMIN + TEACHER
  // ============================================================

  {
    section: "My Teaching",
    items: [
      {
        label: "My Timetable",
        path: "/MyTimetable",
        icon: "calendar-outline",
        allowedRoles: ["ADMIN", "TEACHER"],
      },
      {
        label: "My Syllabus",
        path: "/MySyllabus",
        icon: "book-outline",
        allowedRoles: ["ADMIN", "TEACHER"],
      },
      {
        label: "My Homework",
        path: "/MyHomework",
        icon: "library-outline",
        allowedRoles: ["ADMIN", "TEACHER"],
      },
    ],
  },
];

// ============================================================
// PATH -> SCREEN NAME
// ============================================================

const SCREEN_MAP = {
  "/dashboard": "PrePrimaryDashboard",
  "/students": "Students",
  "/faculty": "FacultyStaff",
  "/classes": "Classes",
  "/students/ex-students": "ExStudents",
  "/attendance": "Attendance",
  "/TeacherAttendance": "TeacherAttendance",
  "/timetable": "Timetable",
  "/syllabus": "SyllabusTracker",
  "/homework": "HomeworkTests",
  "/Examinations": "Examinations",

  "/fees": "FeeManagement",
  "/fee-structure": "FeeStructurePrePrimary",
  "/leave": "LeaveManagement",
  "/inventory": "SchoolInventory",
  "/logbook": "LogBook",
  "/documents": "StudentDocuments",
  "/gatepass": "GatePass",

  "/library-hub": "LibraryHub",
  "/library": "LibraryBooks",
  "/library/issued": "IssuedBooks",
  "/library/fines": "LibraryFines",

  "/lab": "LabHub",
  "/circulars": "Circulars",
  "/calendar": "Calendar",
  "/correspondence": "Correspondence",

  "/achievements": "Achievements",
  "/houses": "HouseManagement",
  "/settings": "Settings",

  "/ExperienceCertificate": "ExperienceCertificate",
  "/InactiveStaff": "InactiveStaff",

  "/MyTimetable": "MyTimetable",
  "/MySyllabus": "MySyllabus",
  "/MyHomework": "MyHomework",
};

// ============================================================
// DRAWER CONTENT
// ============================================================

export default function PrePrimaryDrawerContent({
  navigation,
  state,
}) {
  const { userData, logout } = useContext(AuthContext);

  // ============================================================
  // GET CURRENT ROLE
  // ============================================================

  const userRole = String(userData?.role || "")
    .trim()
    .toUpperCase();

  // Debug - remove after testing
  console.log("DRAWER USER ROLE:", userRole);

  const activeRoute = state.routeNames[state.index];

  // ============================================================
  // COLLAPSED SECTIONS
  // ============================================================

  const [collapsed, setCollapsed] = useState({});

  const toggleSection = (section) => {
    setCollapsed((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  // ============================================================
  // SCREEN NAME
  // ============================================================

  const getScreenName = (path) => {
    return SCREEN_MAP[path] || path.replace("/", "");
  };

  // ============================================================
  // CHECK WHETHER MENU ITEM SHOULD BE VISIBLE
  // ============================================================

  const isItemVisible = (item) => {
    // If item has no allowedRoles,
    // it is visible to everyone.
    if (!item.allowedRoles) {
      return true;
    }

    // Normalize roles to uppercase
    const allowedRoles = item.allowedRoles.map((role) =>
      String(role).trim().toUpperCase()
    );

    return allowedRoles.includes(userRole);
  };

  // ============================================================
  // GET USER INITIALS
  // ============================================================

  const getUserInitials = () => {
    if (userData?.full_name) {
      const parts = userData.full_name.trim().split(" ");

      if (parts.length >= 2) {
        return (
          parts[0][0] +
          parts[parts.length - 1][0]
        ).toUpperCase();
      }

      return parts[0][0].toUpperCase();
    }

    return "U";
  };

  // ============================================================
  // ROLE DISPLAY
  // ============================================================

  const getRoleDisplay = () => {
    const map = {
      ADMIN: "Full Access",
      TEACHER: "Teacher Access",
      STUDENT: "Student Access",
      CLERK: "Clerk Access",
      LIBRARIAN: "Library Access",
      OFFICE_ADMIN: "Admin Access",
      GUARD: "Guard Access",
      LAB_ASSISTANT: "Lab Assistant",
      SUPERVISOR: "Supervisor Access",
      ACCOUNTANT: "Accountant Access",
      VICE_PRINCIPAL: "Vice Principal Access",
      PEON: "Staff Access",
    };

    return map[userRole] || userRole || "User";
  };

  // ============================================================
  // LOGOUT
  // ============================================================

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            try {
              navigation.closeDrawer();
              await logout();
            } catch (error) {
              Alert.alert(
                "Error",
                "Failed to logout. Please try again."
              );
            }
          },
        },
      ],
      {
        cancelable: true,
      }
    );
  };

  // ============================================================
  // RENDER MENU ITEM
  // ============================================================

  const renderMenuItem = (item) => {
    // ========================================================
    // IMPORTANT:
    // DO NOT RENDER THE ITEM IF ROLE IS NOT ALLOWED
    // ========================================================

    if (!isItemVisible(item)) {
      return null;
    }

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
          color={
            isActive
              ? "#fff"
              : "#c7d2e1"
          }
        />

        <Text
          style={[
            styles.menuText,
            isActive && styles.activeMenuText,
          ]}
        >
          {item.label}
        </Text>
      </TouchableOpacity>
    );
  };

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <View style={styles.container}>
      <DrawerContentScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 20,
        }}
      >
        {/* ======================================================
            TOP LOGO
        ====================================================== */}

        <View style={styles.topSection}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>
              SFS
            </Text>
          </View>

          <View>
            <Text style={styles.schoolName}>
              St. Francis de Sales
            </Text>

            <Text style={styles.schoolLocation}>
              Sadar • Nagpur
            </Text>

            <Text style={styles.moduleLabel}>
              Pre-Primary Module
            </Text>
          </View>
        </View>

        {/* ======================================================
            BACK TO ADMIN PANEL
        ====================================================== */}

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => {
            navigation.navigate("DashboardScreen");
          }}
          style={styles.backButton}
        >
          <Ionicons
            name="arrow-back-circle-outline"
            size={22}
            color="#f4d03f"
          />

          <Text style={styles.backButtonText}>
            Back to admin panel
          </Text>
        </TouchableOpacity>

        {/* ======================================================
            NAVIGATION
        ====================================================== */}

        {SCHOOL_NAV.map((section) => {
          // ====================================================
          // FILTER ITEMS BASED ON USER ROLE
          // ====================================================

          const visibleItems = section.items.filter(
            (item) => isItemVisible(item)
          );

          // ====================================================
          // IF SECTION HAS NO VISIBLE ITEMS,
          // DON'T SHOW THE SECTION HEADER EITHER.
          // ====================================================

          if (visibleItems.length === 0) {
            return null;
          }

          const isCollapsed =
            collapsed[section.section] || false;

          return (
            <View key={section.section}>
              {/* SECTION HEADER */}

              <TouchableOpacity
                style={styles.sectionHeader}
                onPress={() =>
                  toggleSection(section.section)
                }
                activeOpacity={0.7}
              >
                <Text style={styles.heading}>
                  {section.section.toUpperCase()}
                </Text>

                <Ionicons
                  name={
                    isCollapsed
                      ? "chevron-down"
                      : "chevron-up"
                  }
                  size={18}
                  color="#f4d03f"
                />
              </TouchableOpacity>

              {/* SECTION ITEMS */}

              {!isCollapsed && (
                <View style={styles.sectionItems}>
                  {visibleItems.map((item) =>
                    renderMenuItem(item)
                  )}
                </View>
              )}
            </View>
          );
        })}
      </DrawerContentScrollView>

      {/* ========================================================
          FOOTER
      ======================================================== */}

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.footerContent}
          activeOpacity={0.7}
          onPress={handleLogout}
        >
          {/* USER CIRCLE */}

          <View style={styles.userCircle}>
            <Text style={styles.userInitial}>
              {getUserInitials()}
            </Text>
          </View>

          {/* USER INFO */}

          <View style={{ flex: 1 }}>
            <Text style={styles.userName}>
              {userData?.full_name ||
                userData?.username ||
                "User"}

              {userRole
                ? ` (${userRole})`
                : ""}
            </Text>

            <Text style={styles.userRole}>
              {getRoleDisplay()}
            </Text>
          </View>

          {/* LOGOUT */}

          <TouchableOpacity
            onPress={handleLogout}
            style={styles.logoutButton}
          >
            <Ionicons
              name="log-out-outline"
              size={24}
              color="#fff"
            />
          </TouchableOpacity>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#071828",
  },

  topSection: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingTop: 40,
    marginBottom: 20,
  },

  logoCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#f4d03f",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },

  logoText: {
    fontWeight: "700",
    color: "#071828",
    fontSize: 18,
  },

  schoolName: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
  },

  schoolLocation: {
    color: "#c7d2e1",
    marginTop: 4,
    fontSize: 13,
  },

  moduleLabel: {
    color: "#f3c623",
    marginTop: 4,
    fontSize: 11,
    fontWeight: "600",
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 18,
    marginTop: 16,
    marginBottom: 8,
  },

  heading: {
    color: "#f4d03f",
    fontSize: 12,
    letterSpacing: 2,
    fontWeight: "700",
  },

  sectionItems: {
    paddingLeft: 8,
  },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginBottom: 2,
  },

  activeMenuItem: {
    backgroundColor: "#183043",
  },

  menuText: {
    color: "#c7d2e1",
    marginLeft: 14,
    fontSize: 15,
    flex: 1,
  },

  activeMenuText: {
    color: "#fff",
    fontWeight: "600",
  },

  footer: {
    borderTopWidth: 1,
    borderTopColor: "#16324a",
    padding: 18,
    paddingBottom: 30,
  },

  footerContent: {
    flexDirection: "row",
    alignItems: "center",
  },

  userCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#355070",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  userInitial: {
    color: "#fff",
    fontWeight: "700",
  },

  userName: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },

  userRole: {
    color: "#c7d2e1",
    fontSize: 12,
    marginTop: 2,
  },

  logoutButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: "rgba(255,77,77,0.1)",
  },

  backButton: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 18,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: "#183043",
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "rgba(244, 208, 63, 0.3)",
  },

  backButtonText: {
    color: "#fff",
    marginLeft: 10,
    fontSize: 15,
    fontWeight: "600",
  },
});