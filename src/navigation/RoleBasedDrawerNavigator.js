// // src/navigation/RoleBasedDrawerNavigator.js

// import React, { useContext } from 'react';
// import { View, Text, StyleSheet } from 'react-native';
// import { AuthContext } from '../context/AuthContext';

// // ── Import role-specific drawer navigators ──
// // import AdminDrawerNavigator from './AdminDrawerNavigator'; // Your existing admin drawer
// import TeacherDrawerNavigator from './TeacherDrawerNavigator';
// import DrawerNavigator from './DrawerNavigator';

// // ── Placeholder for unsupported roles ──
// const PlaceholderScreen = ({ title }) => (
//   <View style={styles.placeholderContainer}>
//     <Text style={styles.placeholderText}>Role Not Configured</Text>
//     <Text style={styles.placeholderSub}>Please contact administrator.</Text>
//   </View>
// );

// export default function RoleBasedDrawerNavigator() {
//   const { userData } = useContext(AuthContext);
//   const role = userData?.role || 'ADMIN';

//   // Map roles to drawer components
//   const roleDrawerMap = {
//     ADMIN: DrawerNavigator,
//     TEACHER: TeacherDrawerNavigator,
//     // Add more roles later: STUDENT, CLERK, LIBRARIAN, etc.
//   };

//   const DrawerComponent = roleDrawerMap[role];

//   if (!DrawerComponent) {
//     return <PlaceholderScreen />;
//   }

//   return <DrawerComponent />;
// }

// const styles = StyleSheet.create({
//   placeholderContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     backgroundColor: '#f4f7fb',
//     paddingHorizontal: 20,
//   },
//   placeholderText: {
//     fontSize: 18,
//     color: '#355070',
//     fontWeight: '700',
//   },
//   placeholderSub: {
//     fontSize: 13,
//     color: '#94A3B8',
//     marginTop: 6,
//   },
// });


import React, { useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';

// ── Import role-specific drawer navigators ──
import TeacherDrawerNavigator from './TeacherDrawerNavigator';
import DrawerNavigator from './DrawerNavigator';
import SupervisorDrawerNavigator from './SupervisorDrawerNavigator'; // Fixed spelling

// ── Placeholder for unsupported roles ──
const PlaceholderScreen = () => {
  const { logout } = useContext(AuthContext);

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

  return (
    <View style={styles.placeholderContainer}>
      <Text style={styles.placeholderText}>Role Not Configured</Text>
      <Text style={styles.placeholderSub}>Please contact administrator.</Text>
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color="#fff" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
};

export default function RoleBasedDrawerNavigator() {
  const { userData } = useContext(AuthContext);
  const role = userData?.role || 'ADMIN';

  // Map roles to drawer components
  const roleDrawerMap = {
    ADMIN: DrawerNavigator,
    TEACHER: TeacherDrawerNavigator,
    SUPERVISOR:SupervisorDrawerNavigator
    // Add more roles later: STUDENT, CLERK, LIBRARIAN, etc.
  };

  const DrawerComponent = roleDrawerMap[role];

  if (!DrawerComponent) {
    return <PlaceholderScreen />;
  }

  return <DrawerComponent />;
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
    marginBottom: 4,
  },
  placeholderSub: {
    fontSize: 13,
    color: '#94A3B8',
    marginBottom: 20,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#C0381A',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 8,
  },
  logoutText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});