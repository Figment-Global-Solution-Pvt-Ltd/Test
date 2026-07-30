// import React from "react";
// import { SafeAreaView, View, Text, StyleSheet } from "react-native";
// import {
//   Ionicons,
//   MaterialCommunityIcons,
//   Feather,
//   FontAwesome6,
// } from "@expo/vector-icons";

// export default function App() {
//   return (
//     <SafeAreaView style={styles.container}>
//       <Text style={styles.title}>Expo Vector Icons Test</Text>

//       <View style={styles.row}>
//         <Ionicons name="eye-outline" size={32} color="#2563EB" />
//         <Text style={styles.text}>Eye Icon</Text>
//       </View>

//       <View style={styles.row}>
//         <Ionicons name="people-outline" size={32} color="#16A34A" />
//         <Text style={styles.text}>People Icon</Text>
//       </View>

//       <View style={styles.row}>
//         <MaterialCommunityIcons
//           name="trash-can-outline"
//           size={32}
//           color="#DC2626"
//         />
//         <Text style={styles.text}>Trash Icon</Text>
//       </View>

//       <View style={styles.row}>
//         <Feather name="home" size={32} color="#F59E0B" />
//         <Text style={styles.text}>Home Icon</Text>
//       </View>

//       <View style={styles.row}>
//         <Ionicons
//           name="notifications-outline"
//           size={32}
//           color="#8B5CF6"
//         />
//         <Text style={styles.text}>Notification Icon</Text>
//       </View>

//       <View style={styles.row}>
//         <MaterialCommunityIcons
//           name="dots-vertical"
//           size={32}
//           color="#374151"
//         />
//         <Text style={styles.text}>Menu Icon</Text>
//       </View>

//       <View style={styles.row}>
//         <FontAwesome6
//           name="circle-check"
//           size={32}
//           color="#10B981"
//         />
//         <Text style={styles.text}>Check Icon</Text>
//       </View>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     justifyContent: "center",
//     backgroundColor: "#fff",
//     padding: 24,
//   },

//   title: {
//     fontSize: 28,
//     fontWeight: "bold",
//     marginBottom: 30,
//     textAlign: "center",
//   },

//   row: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 20,
//   },

//   text: {
//     marginLeft: 15,
//     fontSize: 18,
//     color: "#111827",
//   },
// });





import React from "react";

import {
  GestureHandlerRootView,
} from "react-native-gesture-handler";

import AppNavigator from "./src/navigation/AppNavigator";

import AuthProvider from "./src/context/AuthContext";

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      
      <AuthProvider>
        <AppNavigator />
      </AuthProvider>

    </GestureHandlerRootView>
  );
}