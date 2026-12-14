

// // src/components/LibraryDrawerContent.js

// import React, { useContext, useState } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   Alert,
//   Image,
// } from 'react-native';
// import { DrawerContentScrollView } from '@react-navigation/drawer';
// import { Ionicons } from '@expo/vector-icons';
// import { AuthContext } from '../context/AuthContext';

// // ── LIBRARY_NAV (as per screenshot) ──
// const LIBRARY_NAV = [
//   {
//     section: "LIBRARY MANAGEMENT",
//     items: [
//       { label: "Dashboard", path: "/dashboard", icon: "grid-outline" },
//       { label: "Books", path: "/books", icon: "book-outline" },
//       { label: "Issued Books", path: "/issued", icon: "book-outline" },
//     ],
//   },
//   {
//     section: "MY TEACHING",
//     items: [
//        { label: "MY Timetable", path: "/MyTimetable", icon: "calendar-outline" },
//       { label: "My Syllabus", path: "/MySyllabus", icon: "book-outline" },
//       { label: "My Homework", path: "/MyHomework", icon: "library-outline" },
//     ],
//   },
// ];

// // ── SCREEN_MAP ──
// const SCREEN_MAP = {
//   '/dashboard': 'LibraryDashboard',
//   '/books': 'LibraryBooks',
//   '/issued': 'LibraryIssuedBooks',
//   '/my-timetable': 'MyTimetableScreen',
//   '/syllabus': 'SyllabusTrackerScreen',
//   '/homework': 'HomeworkTestsScreen',
// };

// // ── Component ──
// export default function LibraryDrawerContent({ navigation, state }) {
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

//   const handleBackToHub = () => {
//     navigation.goBack();
//     // navigation.navigate("PrePrimaryDashboard")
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
//         {/* ─── School Header ───────────────────────────────────── */}
//         <View style={styles.topSection}>
//           <View style={styles.logoCircle}>
//             <Image 
//               source={require("../../assets/icon.png")} 
//               style={styles.logoImage}
//               resizeMode="contain"
//             />
//           </View>
//           <View>
//             <Text style={styles.schoolName}>St. Francis de Sales</Text>
//             <Text style={styles.schoolLocation}>Sadar · Nagpur</Text>
//           </View>
//         </View>

//         {/* ─── Library Management Title ───────────────────────── */}
//         <View style={styles.libraryHeader}>
//           {/* <Text style={styles.libraryTitle}>LIBRARY MANAGEMENT</Text> */}
//           <TouchableOpacity
//             style={styles.backButton}
//             onPress={handleBackToHub}
//             activeOpacity={0.7}
//           >
//             <Ionicons name="arrow-back" size={22} color="#fff" />
//             <Text style={styles.backButtonText}>    Back to Hub</Text>
//           </TouchableOpacity>
//         </View>

//         {/* ─── Navigation Sections ────────────────────────────── */}
//         {LIBRARY_NAV.map((section) => {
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

//       {/* ─── Footer / User Section ────────────────────────────── */}
//       <View style={styles.footer}>
//         <TouchableOpacity
//           style={styles.footerContent}
//           activeOpacity={0.7}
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

// // ─── Styles ──────────────────────────────────────────────────
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#071828',
//   },

//   // ─── Top Section ──────────────────────────────────────────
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
//     overflow: 'hidden',
//   },
//   logoImage: {
//     width: 44,
//     height: 44,
//     borderRadius: 22,
//   },
//   schoolName: {
//     color: '#C9B40D',
//     fontSize: 17,
//     fontWeight: '700',
//   },
//   schoolLocation: {
//     color: '#c7d2e1',
//     marginTop: 4,
//     fontSize: 13,
//   },

//   // ─── Library Header ───────────────────────────────────────
//   libraryHeader: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     paddingHorizontal: 18,
//     paddingVertical: 12,
//     borderTopWidth: 1,
//     borderTopColor: '#16324a',
//     borderBottomWidth: 1,
//     borderBottomColor: '#16324a',
//   },
//   libraryTitle: {
//     color: '#fff',
//     fontSize: 14,
//     fontWeight: '700',
//     letterSpacing: 1,
//   },
//   backButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     backgroundColor: '#0C1A22',
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 6,
//     gap: 4,
//   },
//   backButtonText: {
//     color: '#fff',
//     fontSize: 18,
//     fontWeight: '600',
//   },

//   // ─── Section Header ──────────────────────────────────────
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

//   // ─── Menu Items ──────────────────────────────────────────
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

//   // ─── Footer ──────────────────────────────────────────────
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
//     fontSize: 16,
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


// ============ ui fixed code excel point =============

// src/components/LibraryDrawerContent.js

import React, { useContext, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { DrawerContentScrollView } from '@react-navigation/drawer';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';

// ── LIBRARY_NAV (as per screenshot) ──
const LIBRARY_NAV = [
  {
    section: "LIBRARY MANAGEMENT",
    items: [
      { label: "Dashboard", path: "/dashboard", icon: "grid-outline" },
      { label: "Books", path: "/books", icon: "book-outline" },
      { label: "Issued Books", path: "/issued", icon: "book-outline" },
    ],
  },
  {
    section: "MY TEACHING",
    items: [
      { label: "MY Timetable", path: "/MyTimetable", icon: "calendar-outline" },
      { label: "My Syllabus", path: "/MySyllabus", icon: "book-outline" },
      { label: "My Homework", path: "/MyHomework", icon: "library-outline" },
    ],
  },
];

// ── SCREEN_MAP ──
const SCREEN_MAP = {
  '/dashboard': 'LibraryDashboard',
  '/books': 'LibraryBooks',
  '/issued': 'LibraryIssuedBooks',
  '/my-timetable': 'MyTimetableScreen',
  '/syllabus': 'SyllabusTrackerScreen',
  '/homework': 'HomeworkTestsScreen',
};

// ── Component ──
export default function LibraryDrawerContent({ navigation, state }) {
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
      if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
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

  // // ─── FIX: Back to Hub ──────────────────────────────────────
  // const handleBackToHub = () => {
  //   // 1. Close the Library drawer
  //   navigation.closeDrawer();

  //   // 2. Get the parent navigator (the root stack – AuthNavigator)
  //   const parent = navigation.getParent();

  //   // 3. Navigate to the main hub (PrePrimaryDashboard) and reset the stack
  //   if (parent) {
  //     parent.reset({
  //       index: 0,
  //       routes: [{ name: 'PrePrimaryDashboard' }],
  //     });
  //   } else {
  //     // Fallback: if parent not found, try navigating directly
  //     navigation.reset({
  //       index: 0,
  //       routes: [{ name: 'PrePrimaryDashboard' }],
  //     });
  //   }
  // };

  // ─── FIX: Back to Hub ──────────────────────────────────────
const handleBackToHub = () => {
  // Close the Library drawer
  navigation.closeDrawer();

  // Get the root stack navigator (AuthNavigator)
  const rootStack = navigation.getParent();

  if (rootStack) {
    // Reset the stack to MainApp – this will show the first screen of the main drawer,
    // which is PrePrimaryDashboard (as defined in PrePrimaryDrawerNavigator)
    rootStack.reset({
      index: 0,
      routes: [{ name: 'MainApp' }],
    });
  } else {
    // Fallback: try to navigate directly
    navigation.navigate('PrePrimaryDashboard');
  }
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
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <DrawerContentScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        {/* ─── School Header ───────────────────────────────────── */}
        <View style={styles.topSection}>
          <View style={styles.logoCircle}>
            <Image 
              source={require("../../assets/icon.png")} 
              style={styles.logoImage}
              resizeMode="contain"
            />
          </View>
          <View>
            <Text style={styles.schoolName}>St. Francis de Sales</Text>
            <Text style={styles.schoolLocation}>Sadar · Nagpur</Text>
          </View>
        </View>

        {/* ─── Library Management Title ───────────────────────── */}
        <View style={styles.libraryHeader}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={handleBackToHub}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={22} color="#fff" />
            <Text style={styles.backButtonText}>    Back to Hub</Text>
          </TouchableOpacity>
        </View>

        {/* ─── Navigation Sections ────────────────────────────── */}
        {LIBRARY_NAV.map((section) => {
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

      {/* ─── Footer / User Section ────────────────────────────── */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.footerContent}
          activeOpacity={0.7}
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

// ─── Styles (unchanged) ──────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#071828',
  },

  // ─── Top Section ──────────────────────────────────────────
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
    overflow: 'hidden',
  },
  logoImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  schoolName: {
    color: '#C9B40D',
    fontSize: 17,
    fontWeight: '700',
  },
  schoolLocation: {
    color: '#c7d2e1',
    marginTop: 4,
    fontSize: 13,
  },

  // ─── Library Header ───────────────────────────────────────
  libraryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#16324a',
    borderBottomWidth: 1,
    borderBottomColor: '#16324a',
  },
  libraryTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0C1A22',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },

  // ─── Section Header ──────────────────────────────────────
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

  // ─── Menu Items ──────────────────────────────────────────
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

  // ─── Footer ──────────────────────────────────────────────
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
    fontSize: 16,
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
