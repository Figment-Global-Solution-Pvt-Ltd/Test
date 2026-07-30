// // src/components/PrePrimaryDrawerContent.js

// import React from "react";

// import {
//   View,
//   Text,
//   TouchableOpacity,
//   ScrollView,
//   StyleSheet,
// } from "react-native";

// import {
//   Ionicons,
//   MaterialIcons,
//   FontAwesome5,
// } from "@expo/vector-icons";

// export default function PrePrimaryDrawerContent({
//   navigation,
// }) {
//   const academicMenus = [
//     {
//       title: "Dashboard",
//       icon: "grid-outline",
//       type: "ion",
//       active: true,
//     },

//     {
//       title: "Students",
//       icon: "school",
//       type: "material",
//     },

//     {
//       title: "Faculty & Staff",
//       icon: "people-outline",
//       type: "ion",
//     },

//     {
//       title: "Classes",
//       icon: "layers-outline",
//       type: "ion",
//     },

//     {
//       title: "Ex-Students",
//       icon: "person-remove-outline",
//       type: "ion",
//     },

//     {
//       title: "Timetable",
//       icon: "calendar-outline",
//       type: "ion",
//     },

//     {
//       title: "Syllabus Tracker",
//       icon: "book-outline",
//       type: "ion",
//     },

//     {
//       title: "Homework & Tests",
//       icon: "clipboard-outline",
//       type: "ion",
//     },

//     {
//       title: "Examinations",
//       icon: "trophy-outline",
//       type: "ion",
//     },

//     {
//       title: "Results & Report Cards",
//       icon: "bar-chart-outline",
//       type: "ion",
//     },
//   ];

//   const operationMenus = [
//     {
//       title: "Fee Management",
//       icon: "wallet-outline",
//     },

//     {
//       title: "Fee Structure",
//       icon: "card-outline",
//     },

//     {
//       title: "Salary Management",
//       icon: "cash-outline",
//     },

//     {
//       title: "Leave Management",
//       icon: "calendar-clear-outline",
//     },

//     {
//       title: "School Inventory",
//       icon: "cube-outline",
//     },

//     {
//       title: "Log Book",
//       icon: "document-text-outline",
//     },
//   ];

//   const renderIcon = (item) => {
//     if (item.type === "material") {
//       return (
//         <MaterialIcons
//           name={item.icon}
//           size={20}
//           color="#c7d2e1"
//         />
//       );
//     }

//     return (
//       <Ionicons
//         name={item.icon}
//         size={20}
//         color="#c7d2e1"
//       />
//     );
//   };

//   return (
//     <View style={styles.container}>
//       {/* TOP LOGO */}
//       <View style={styles.logoSection}>
//         <View style={styles.logoCircle}>
//           <Text style={styles.logoText}>SFS</Text>
//         </View>

//         <View>
//           <Text style={styles.schoolName}>
//             St. Francis de Sales
//           </Text>

//           <Text style={styles.location}>
//             Sadar · Nagpur
//           </Text>
//         </View>
//       </View>

//       {/* MENU */}
//       <ScrollView
//         showsVerticalScrollIndicator={false}
//       >
//         {/* ACADEMIC */}
//         <Text style={styles.heading}>
//           ACADEMIC MANAGEMENT
//         </Text>

//         {academicMenus.map((item, index) => (
//           <TouchableOpacity
//             key={index}
//             activeOpacity={0.8}
//             style={
//               item.active
//                 ? styles.activeMenu
//                 : styles.menuItem
//             }
//           >
//             {renderIcon(item)}

//             <Text
//               style={
//                 item.active
//                   ? styles.activeMenuText
//                   : styles.menuText
//               }
//             >
//               {item.title}
//             </Text>
//           </TouchableOpacity>
//         ))}

//         {/* OPERATION */}
//         <Text style={styles.heading}>
//           OPERATIONS & ADMIN
//         </Text>

//         {operationMenus.map((item, index) => (
//           <TouchableOpacity
//             key={index}
//             style={styles.menuItem}
//           >
//             <Ionicons
//               name={item.icon}
//               size={20}
//               color="#c7d2e1"
//             />

//             <Text style={styles.menuText}>
//               {item.title}
//             </Text>
//           </TouchableOpacity>
//         ))}

//         <View style={{ height: 40 }} />
//       </ScrollView>

//       {/* FOOTER */}
//       <View style={styles.footer}>
//         <View style={styles.avatar}>
//           <Text style={styles.avatarText}>
//             HV
//           </Text>
//         </View>

//         <View style={{ flex: 1 }}>
//           <Text style={styles.footerName}>
//             Hargun Vohra (ADMIN)
//           </Text>

//           <Text style={styles.footerRole}>
//             Full Access
//           </Text>
//         </View>

//         <Ionicons
//           name="log-out-outline"
//           size={22}
//           color="#fff"
//         />
//       </View>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#071828",
//     paddingTop: 50,
//   },

//   logoSection: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 18,
//     marginBottom: 24,
//   },

//   logoCircle: {
//     width: 54,
//     height: 54,
//     borderRadius: 27,
//     backgroundColor: "#f4f4f4",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 14,
//   },

//   logoText: {
//     color: "#071828",
//     fontWeight: "700",
//   },

//   schoolName: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: 16,
//   },

//   location: {
//     color: "#c7d2e1",
//     marginTop: 4,
//     fontSize: 12,
//   },

//   heading: {
//     color: "#f3c623",
//     fontSize: 11,
//     letterSpacing: 2,
//     paddingHorizontal: 18,
//     marginTop: 22,
//     marginBottom: 14,
//     fontWeight: "700",
//   },

//   activeMenu: {
//     backgroundColor: "#183043",
//     marginHorizontal: 10,
//     borderRadius: 16,
//     paddingVertical: 14,
//     paddingHorizontal: 18,
//     flexDirection: "row",
//     alignItems: "center",
//   },

//   activeMenuText: {
//     color: "#fff",
//     marginLeft: 14,
//     fontWeight: "600",
//   },

//   menuItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 14,
//     paddingHorizontal: 18,
//   },

//   menuText: {
//     color: "#c7d2e1",
//     marginLeft: 14,
//     fontSize: 15,
//   },

//   footer: {
//     borderTopWidth: 1,
//     borderTopColor: "#16324a",
//     padding: 18,
//     flexDirection: "row",
//     alignItems: "center",
//   },

//   avatar: {
//     width: 42,
//     height: 42,
//     borderRadius: 21,
//     backgroundColor: "#355070",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 12,
//   },

//   avatarText: {
//     color: "#fff",
//     fontWeight: "700",
//   },

//   footerName: {
//     color: "#fff",
//     fontWeight: "700",
//   },

//   footerRole: {
//     color: "#c7d2e1",
//     fontSize: 12,
//     marginTop: 2,
//   },
// });


// src/components/PrePrimaryDrawerContent.js

// import React, { useContext, useState } from "react";
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   ScrollView,
//   StyleSheet,
//   Alert,
// } from "react-native";
// import {
//   Ionicons,
//   MaterialIcons,
//   FontAwesome5,
// } from "@expo/vector-icons";
// import { useNavigationState } from "@react-navigation/native";
// import { AuthContext } from "../context/AuthContext";

// export default function PrePrimaryDrawerContent({ navigation, state }) {
//   const { userData, logout } = useContext(AuthContext);
//   const currentRoute = state?.routeNames?.[state?.index] || "PrePrimaryDashboard";
  
//   // State to track active menu item
//   const [activeMenu, setActiveMenu] = useState("PrePrimaryDashboard");
  
//   // Get user initials for avatar
//   const getUserInitials = () => {
//     if (userData?.full_name) {
//       const nameParts = userData.full_name.split(' ');
//       if (nameParts.length >= 2) {
//         return (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase();
//       }
//       return nameParts[0][0].toUpperCase() + (nameParts[0][1] || '').toUpperCase();
//     }
//     if (userData?.username) {
//       return userData.username.substring(0, 2).toUpperCase();
//     }
//     return 'NA';
//   };

//   // Get role display text
//   const getRoleDisplay = () => {
//     if (!userData?.role) return 'User';
    
//     const roleMap = {
//       'ADMIN': 'Full Access',
//       'TEACHER': 'Teacher Access',
//       'STUDENT': 'Student Access',
//       'STAFF': 'Staff Access',
//     };
    
//     return roleMap[userData.role] || `${userData.role} Access`;
//   };

//   // Handle logout
//   const handleLogout = () => {
//     Alert.alert(
//       'Logout',
//       'Are you sure you want to logout?',
//       [
//         {
//           text: 'Cancel',
//           style: 'cancel',
//         },
//         {
//           text: 'Logout',
//           style: 'destructive',
//           onPress: async () => {
//             try {
//               navigation.closeDrawer();
//               await logout();
//             } catch (error) {
//               console.error('Logout error:', error);
//               Alert.alert('Error', 'Failed to logout. Please try again.');
//             }
//           },
//         },
//       ],
//       { cancelable: true }
//     );
//   };

//   // Handle navigation
//   const handleNavigation = (screenName) => {
//     setActiveMenu(screenName);
//     navigation.navigate(screenName);
//   };

//   const academicMenus = [
//     {
//       title: "Dashboard",
//       icon: "grid-outline",
//       type: "ion",
//       screen: "PrePrimaryDashboard",
//     },
//     {
//       title: "Students",
//       icon: "school",
//       type: "material",
//       screen: "Students",
//     },
//     {
//       title: "Faculty & Staff",
//       icon: "people-outline",
//       type: "ion",
//       screen: "FacultyStaff",
//     },
//     {
//       title: "Classes",
//       icon: "layers-outline",
//       type: "ion",
//       screen: "Classes",
//     },
//     {
//       title: "Ex-Students",
//       icon: "person-remove-outline",
//       type: "ion",
//       screen: "ExStudents",
//     },
//     {
//       title: "Timetable",
//       icon: "calendar-outline",
//       type: "ion",
//       screen: "Timetable",
//     },
//     {
//       title: "Syllabus Tracker",
//       icon: "book-outline",
//       type: "ion",
//       screen: "SyllabusTracker",
//     },
//     {
//       title: "Homework & Tests",
//       icon: "clipboard-outline",
//       type: "ion",
//       screen: "HomeworkTests",
//     },
//     {
//       title: "Examinations",
//       icon: "trophy-outline",
//       type: "ion",
//       screen: "Examinations",
//     },
//     {
//       title: "Results & Report Cards",
//       icon: "bar-chart-outline",
//       type: "ion",
//       screen: "ResultsReportCards",
//     },
//   ];

//   const operationMenus = [
//     {
//       title: "Fee Management",
//       icon: "wallet-outline",
//       screen: "FeeManagement",
//     },
//     {
//       title: "Fee Structure",
//       icon: "card-outline",
//       screen: "FeeStructurePrePrimary",
//     },
//     {
//       title: "Salary Management",
//       icon: "cash-outline",
//       screen: "SalaryManagement",
//     },
//     {
//       title: "Leave Management",
//       icon: "calendar-clear-outline",
//       screen: "LeaveManagement",
//     },
//     {
//       title: "School Inventory",
//       icon: "cube-outline",
//       screen: "SchoolInventory",
//     },
//     {
//       title: "Log Book",
//       icon: "document-text-outline",
//       screen: "LogBook",
//     },
//   ];

//   const renderIcon = (item, isActive) => {
//     const iconColor = isActive ? "#fff" : "#c7d2e1";
    
//     if (item.type === "material") {
//       return (
//         <MaterialIcons
//           name={item.icon}
//           size={20}
//           color={iconColor}
//         />
//       );
//     }

//     return (
//       <Ionicons
//         name={item.icon}
//         size={20}
//         color={iconColor}
//       />
//     );
//   };

//   return (
//     <View style={styles.container}>
//       {/* TOP LOGO */}
//       <View style={styles.logoSection}>
//         <View style={styles.logoCircle}>
//           <Text style={styles.logoText}>SFS</Text>
//         </View>

//         <View>
//           <Text style={styles.schoolName}>
//             St. Francis de Sales
//           </Text>
//           <Text style={styles.location}>
//             Sadar · Nagpur
//           </Text>
//           <Text style={styles.moduleLabel}>
//             Pre-Primary Module
//           </Text>
//         </View>
//       </View>

//       {/* MENU */}
//       <ScrollView showsVerticalScrollIndicator={false}>
//         {/* ACADEMIC */}
//         <Text style={styles.heading}>ACADEMIC MANAGEMENT</Text>

//         {academicMenus.map((item, index) => {
//           const isActive = activeMenu === item.screen;
          
//           return (
//             <TouchableOpacity
//               key={index}
//               activeOpacity={0.8}
//               onPress={() => handleNavigation(item.screen)}
//               style={isActive ? styles.activeMenu : styles.menuItem}
//             >
//               {renderIcon(item, isActive)}
//               <Text style={isActive ? styles.activeMenuText : styles.menuText}>
//                 {item.title}
//               </Text>
//               {isActive && <View style={styles.activeIndicator} />}
//             </TouchableOpacity>
//           );
//         })}

//         {/* OPERATION */}
//         <Text style={styles.heading}>OPERATIONS & ADMIN</Text>

//         {operationMenus.map((item, index) => {
//           const isActive = activeMenu === item.screen;
          
//           return (
//             <TouchableOpacity
//               key={index}
//               activeOpacity={0.8}
//               onPress={() => handleNavigation(item.screen)}
//               style={isActive ? styles.activeMenu : styles.menuItem}
//             >
//               <Ionicons
//                 name={item.icon}
//                 size={20}
//                 color={isActive ? "#fff" : "#c7d2e1"}
//               />
//               <Text style={isActive ? styles.activeMenuText : styles.menuText}>
//                 {item.title}
//               </Text>
//               {isActive && <View style={styles.activeIndicator} />}
//             </TouchableOpacity>
//           );
//         })}

//         <View style={{ height: 40 }} />
//       </ScrollView>

//       {/* FOOTER */}
//       <TouchableOpacity style={styles.footer} onPress={handleLogout} activeOpacity={0.7}>
//         <View style={styles.avatar}>
//           <Text style={styles.avatarText}>{getUserInitials()}</Text>
//         </View>

//         <View style={{ flex: 1 }}>
//           <Text style={styles.footerName}>
//             {userData?.full_name || userData?.username || 'User'} ({userData?.role || 'USER'})
//           </Text>
//           <Text style={styles.footerRole}>{getRoleDisplay()}</Text>
//         </View>

//         <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
//           <Ionicons name="log-out-outline" size={22} color="#fff" />
//         </TouchableOpacity>
//       </TouchableOpacity>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#071828",
//     paddingTop: 50,
//   },

//   logoSection: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 18,
//     marginBottom: 24,
//   },

//   logoCircle: {
//     width: 54,
//     height: 54,
//     borderRadius: 27,
//     backgroundColor: "#f4f4f4",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 14,
//   },

//   logoText: {
//     color: "#071828",
//     fontWeight: "700",
//   },

//   schoolName: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: 16,
//   },

//   location: {
//     color: "#c7d2e1",
//     marginTop: 4,
//     fontSize: 12,
//   },

//   moduleLabel: {
//     color: "#f3c623",
//     marginTop: 4,
//     fontSize: 11,
//     fontWeight: "600",
//   },

//   heading: {
//     color: "#f3c623",
//     fontSize: 11,
//     letterSpacing: 2,
//     paddingHorizontal: 18,
//     marginTop: 22,
//     marginBottom: 14,
//     fontWeight: "700",
//   },

//   activeMenu: {
//     backgroundColor: "#183043",
//     marginHorizontal: 10,
//     borderRadius: 16,
//     paddingVertical: 14,
//     paddingHorizontal: 18,
//     flexDirection: "row",
//     alignItems: "center",
//     position: "relative",
//   },

//   activeMenuText: {
//     color: "#fff",
//     marginLeft: 14,
//     fontWeight: "600",
//     fontSize: 15,
//   },

//   activeIndicator: {
//     position: "absolute",
//     right: 10,
//     width: 6,
//     height: 6,
//     borderRadius: 3,
//     backgroundColor: "#f3c623",
//   },

//   menuItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 14,
//     paddingHorizontal: 18,
//   },

//   menuText: {
//     color: "#c7d2e1",
//     marginLeft: 14,
//     fontSize: 15,
//   },

//   footer: {
//     borderTopWidth: 1,
//     borderTopColor: "#16324a",
//     padding: 18,
//     flexDirection: "row",
//     alignItems: "center",
//   },

//   avatar: {
//     width: 42,
//     height: 42,
//     borderRadius: 21,
//     backgroundColor: "#355070",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 12,
//   },

//   avatarText: {
//     color: "#fff",
//     fontWeight: "700",
//   },

//   footerName: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: 13,
//   },

//   footerRole: {
//     color: "#c7d2e1",
//     fontSize: 12,
//     marginTop: 2,
//   },

//   logoutButton: {
//     padding: 8,
//     borderRadius: 8,
//     backgroundColor: "rgba(255, 77, 77, 0.1)",
//   },
// });


// ============= this is the new drawer code  

// src/components/PrePrimaryDrawerContent.js

import React, { useContext, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { DrawerContentScrollView } from '@react-navigation/drawer';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';

// ── SCHOOL_NAV (exactly as you provided, icons converted to Ionicons names) ──
const SCHOOL_NAV = [
  {
    section: "Academic Management",
    items: [
      { label: "Dashboard", path: "/dashboard", icon: "grid-outline" },
      { label: "Students", path: "/students", icon: "school-outline" },
      { label: "Faculty & Staff", path: "/faculty", icon: "people-outline" },
      { label: "Classes", path: "/classes", icon: "book-outline" },
      { label: "Ex-Students", path: "/students/ex-students", icon: "person-remove-outline" },
      { label: "Student Attendance", path: "/attendance", icon: "checkbox-outline" },
       { label: "Teacher Attendance", path: "/TeacherAttendance", icon: "checkbox-outline" },
      { label: "Timetable", path: "/timetable", icon: "calendar-outline" },
      { label: "Syllabus Tracker", path: "/syllabus", icon: "book-outline" },
      { label: "Homework", path: "/homework", icon: "document-text-outline" },
      { label: "Examinations", path: "/Examinations", icon: "document-text-outline" },
    ],
  },
  {
    section: "Operations & Admin",
    items: [
      { label: "Fee Management", path: "/fees", icon: "cash-outline" },
      { label: "Fee Structure", path: "/fee-structure", icon: "list-outline" },
      { label: "Log Book", path: "/logbook", icon: "book-outline" },
      { label: "Student Documents", path: "/documents", icon: "document-outline" },
      { label: "Gate Pass / Guard", path: "/gatepass", icon: "exit-outline" },
      // { label: "Leave Management", path: "/leave", icon: "time-outline" },
      // { label: "School Inventory", path: "/inventory", icon: "cube-outline" },
    ],
  },
  {
    section: "Resources & Comm",
    items: [
      { label: "Library Hub", path: "/library-hub", icon: "library-outline" },
      // { label: "Library Books", path: "/library", icon: "book-outline" },
      // { label: "Issued Books", path: "/library/issued", icon: "book-outline" },
      // { label: "Library Fines", path: "/library/fines", icon: "cash-outline" },
      { label: "Lab Hub", path: "/lab", icon: "flask-outline" },
      { label: "Circulars & Notices", path: "/circulars", icon: "megaphone-outline" },
      { label: "School Calendar", path: "/calendar", icon: "calendar-outline" },
      { label: "Chats", path: "/correspondence", icon: "chatbubble-ellipses-outline" },
    ],
  },
  {
    section: "Student Life",
    items: [
      { label: "Achievements", path: "/achievements", icon: "trophy-outline" },
      { label: "House Management", path: "/houses", icon: "home-outline" },
    ],
  },
  {
    section: "System",
    items: [
      { label: "Settings", path: "/settings", icon: "settings-outline" },
    ],
  },
  {
    section: "Staff Records",
    items: [
      { label: "Experience Certificate", path: "/ExperienceCertificate", icon: "file-tray-full-outline" },
      { label: "Inactive Staff", path: "/InactiveStaff", icon: "person-remove-outline" },

    ],
     section: "My Teaching",
    items: [
      { label: "MY Timetable", path: "/MyTimetable", icon: "calendar-outline" },
      { label: "My Syllabus", path: "/MySyllabus", icon: "book-outline" },
      { label: "My Homework", path: "/MyHomework", icon: "library-outline" },

    ],
  },
  
];

// ── Map path → screen name (must match PrePrimaryDrawerNavigator screen names) ──
const SCREEN_MAP = {
  '/dashboard': 'PrePrimaryDashboard',
  '/students': 'Students',
  '/faculty': 'FacultyStaff',
  '/classes': 'Classes',
  '/students/ex-students': 'ExStudents',
  '/attendance': 'Attendance',
  '/timetable': 'Timetable',
  '/syllabus': 'SyllabusTracker',
  '/homework': 'HomeworkTests',
  '/fees': 'FeeManagement',
  '/fee-structure': 'FeeStructurePrePrimary',
  '/leave': 'LeaveManagement',
  '/inventory': 'SchoolInventory',
  '/logbook': 'LogBook',
  '/documents': 'StudentDocuments',
  '/gatepass': 'GatePass',
  '/library-hub': 'LibraryHub',
  '/library': 'LibraryBooks',
  '/library/issued': 'IssuedBooks',
  '/library/fines': 'LibraryFines',
  '/lab': 'LabHub',
  '/circulars': 'Circulars',
  '/calendar': 'Calendar',
  '/correspondence': 'Correspondence',
  '/achievements': 'Achievements',
  '/houses': 'HouseManagement',
  '/settings': 'Settings',
};

export default function PrePrimaryDrawerContent({ navigation, state }) {
  const { userData, logout } = useContext(AuthContext);
  const activeRoute = state.routeNames[state.index];

  // Collapsible sections
  const [collapsed, setCollapsed] = useState({});
  const toggleSection = (section) => {
    setCollapsed(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const getScreenName = (path) => SCREEN_MAP[path] || path.replace('/', '');

  // User helpers
  const getUserInitials = () => {
    if (userData?.full_name) {
      const parts = userData.full_name.trim().split(' ');
      if (parts.length >= 2) return (parts[0][0] + parts[parts.length-1][0]).toUpperCase();
      return parts[0][0].toUpperCase();
    }
    return 'U';
  };

  const getRoleDisplay = () => {
    const role = userData?.role || 'User';
    const map = {
      ADMIN: 'Full Access',
      TEACHER: 'Teacher Access',
      STUDENT: 'Student Access',
      CLERK: 'Clerk Access',
      LIBRARIAN: 'Library Access',
      OFFICE_ADMIN: 'Admin Access',
      GUARD: 'Guard Access',
      LAB_ASSISTANT: 'Lab Assistant',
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

  // Render a menu item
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
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <DrawerContentScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        {/* TOP LOGO */}
        <View style={styles.topSection}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoText}>SFS</Text>
          </View>
          <View>
            <Text style={styles.schoolName}>St. Francis de Sales</Text>
            <Text style={styles.schoolLocation}>Sadar • Nagpur</Text>
            <Text style={styles.moduleLabel}>Pre‑Primary Module</Text>
          </View>
        </View>

        {/* NAVIGATION SECTIONS – using SCHOOL_NAV */}
        {SCHOOL_NAV.map((section) => {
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

      {/* FOOTER – user + logout */}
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

// ── Styles (same as main CustomDrawer) ──
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#071828',
  },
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
  logoText: {
    fontWeight: '700',
    color: '#071828',
    fontSize: 18,
  },
  schoolName: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
  schoolLocation: {
    color: '#c7d2e1',
    marginTop: 4,
    fontSize: 13,
  },
  moduleLabel: {
    color: '#f3c623',
    marginTop: 4,
    fontSize: 11,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    marginTop: 16,
    marginBottom: 8,
  },
  heading: {
    color: '#f4d03f',
    fontSize: 12,
    letterSpacing: 2,
    fontWeight: '700',
  },
  sectionItems: {
    paddingLeft: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginBottom: 2,
  },
  activeMenuItem: {
    backgroundColor: '#183043',
  },
  menuText: {
    color: '#c7d2e1',
    marginLeft: 14,
    fontSize: 15,
    flex: 1,
  },
  activeMenuText: {
    color: '#fff',
    fontWeight: '600',
  },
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
  userInitial: {
    color: '#fff',
    fontWeight: '700',
  },
  userName: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  userRole: {
    color: '#c7d2e1',
    fontSize: 12,
    marginTop: 2,
  },
  logoutButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255,77,77,0.1)',
  },
});


// =============== Dynamic Role Based Navigation ===========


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

// // ── SCHOOL_NAV (the base school menu) ──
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
//       { label: "Teacher Attendance", path: "/TeacherAttendance", icon: "checkbox-outline" },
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
//     ],
//   },
//   {
//     section: "Resources & Comm",
//     items: [
//       { label: "Library Hub", path: "/library-hub", icon: "library-outline" },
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
//   },
// ];

// // ── Screen mapping for school screens ──
// const SCREEN_MAP = {
//   '/dashboard': 'PrePrimaryDashboard',
//   '/students': 'Students',
//   '/faculty': 'FacultyStaff',
//   '/classes': 'Classes',
//   '/students/ex-students': 'ExStudents',
//   '/attendance': 'Attendance',
//   '/TeacherAttendance': 'TeacherAttendance',
//   '/timetable': 'Timetable',
//   '/syllabus': 'SyllabusTracker',
//   '/homework': 'HomeworkTests',
//   '/Examinations': 'Examinations',
//   '/fees': 'FeeManagement',
//   '/fee-structure': 'FeeStructurePrePrimary',
//   '/logbook': 'LogBook',
//   '/documents': 'StudentDocuments',
//   '/gatepass': 'GatePass',
//   '/library-hub': 'LibraryHub',
//   '/lab': 'LabHub',
//   '/circulars': 'Circulars',
//   '/calendar': 'Calendar',
//   '/correspondence': 'Correspondence',
//   '/achievements': 'Achievements',
//   '/houses': 'HouseManagement',
//   '/settings': 'Settings',
//   '/ExperienceCertificate': 'ExperienceCertificate',
//   '/InactiveStaff': 'InactiveStaff',
// };

// export default function PrePrimaryDrawerContent({ navigation, state }) {
//   const { userData, logout } = useContext(AuthContext);
//   const activeRoute = state.routeNames[state.index];

//   // ── Filter SCHOOL_NAV based on role ──
//   const getFilteredNav = () => {
//     const role = userData?.role;

//     // For clerks, hide teacher-only items and some operational ones
//     if (role === 'CLERK') {
//       const clerkHiddenPaths = ['/logbook', '/library-hub', '/lab'];
//       return SCHOOL_NAV.map(section => ({
//         ...section,
//         items: section.items.filter(item => {
//           // Hide teacher-only items and items in clerkHiddenPaths
//           if (item.teacherOnly || clerkHiddenPaths.includes(item.path)) return false;
//           return true;
//         })
//       })).filter(section => section.items.length > 0);
//     }

//     // For other roles, show full SCHOOL_NAV (admins, office admins, etc.)
//     return SCHOOL_NAV;
//   };

//   const navConfig = getFilteredNav();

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
//       if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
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

//         {/* NAVIGATION SECTIONS */}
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

//       {/* FOOTER */}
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

// // ── Styles (same as before) ──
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