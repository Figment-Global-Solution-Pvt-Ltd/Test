// // screens/LibraryDashboardScreen.js

// import React, { useState, useEffect, useCallback,useContext } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   ActivityIndicator,
//   Alert,
//   Dimensions,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { AuthContext } from "../../context/AuthContext";
// import {API_URL } from "@env"

// const { width } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// // ─── Helper ──────────────────────────────────────────────
// const formatCurrency = (amount) =>
//   `₹${Number(amount).toLocaleString("en-IN", { minimumFractionDigits: 0 })}`;

// // ─── Main Component ──────────────────────────────────────
// export default function LibraryDashboardScreen({ navigation, route }) {
//   const { libraryId: routeLibraryId } = route.params || {};
//   const [user, setUser] = useState({ full_name: "Librarian", library_id: null });
//   const [stats, setStats] = useState({
//     totalBooks: 0,
//     availableBooks: 0,
//     issuedBooks: 0,
//     fineCollected: 0,
//     finePending: 0,
//   });
//   const [loading, setLoading] = useState(true);
//   const { userData } = useContext(AuthContext);
//   // For demo: if no libraryId, we'll try to get from user context (simulated)
//   // In production, you'd get from AuthContext
//   const libraryId = routeLibraryId || user.library_id || 1;

//   // ─── Fetch Stats ──────────────────────────────────────────
//   const fetchStats = useCallback(async () => {
//     setLoading(true);
//     try {
//       const url = `${API_URL}/library/stats${libraryId ? `?library_id=${libraryId}` : ''}`;
//       const response = await fetch(url);
//       const data = await response.json();
//       setStats(data);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load library stats.");
//     } finally {
//       setLoading(false);
//     }
//   }, [libraryId]);

//   useEffect(() => {
//     fetchStats();
//   }, [fetchStats]);

//   // ─── Cards Data ──────────────────────────────────────────
//   const cards = [
//     {
//       title: "Total Books",
//       value: stats.totalBooks,
//       icon: "book-outline",
//       color: "#5BB8D4",
//     },
//     {
//       title: "Available Now",
//       value: stats.availableBooks,
//       icon: "checkmark-circle-outline",
//       color: "#4caf50",
//     },
//     {
//       title: "Books Issued",
//       value: stats.issuedBooks,
//       icon: "paper-plane-outline",
//       color: "#ff9800",
//     },
//     {
//       title: "Fine Collected",
//       value: formatCurrency(stats.fineCollected),
//       icon: "cash-outline",
//       color: "#4caf50",
//     },
//     {
//       title: "Fine Pending",
//       value: formatCurrency(stats.finePending),
//       icon: "alert-circle-outline",
//       color: "#f44336",
//     },
//   ];

//   // ─── Render ──────────────────────────────────────────────
//   if (loading) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0C1A22" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading dashboard...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>

//       <View style={styles.header}>
//               <View style={styles.headerLeft}>
//                 <TouchableOpacity onPress={() => navigation.openDrawer()}>
//                   <Ionicons name="menu" size={30} color="#111" />
//                 </TouchableOpacity>
//                 <View style={{ marginLeft: 12 }}>
//                   <Text style={styles.headerTitle}>SFS Pre-Primary School</Text>
//                   <Text style={styles.headerSub}>
//                     Welcome, {userData?.full_name || userData?.username || "User"} · Academic Year 2026–2027
//                   </Text>
//                 </View>
//               </View>
//             </View>
//       <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
//         {/* ─── Header ──────────────────────────────────────────── */}
//         <View style={styles.header}>
//           {/* <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={26} color="#111827" />
//           </TouchableOpacity> */}
//           <View>
//             <Text style={styles.headerTitle}>Library Dashboard</Text>
//             <Text style={styles.headerSub}>
//               {user.full_name || "Librarian"}, welcome to the library management overview.
//             </Text>
//           </View>
//         </View>

//         {/* ─── Stats Cards Grid ───────────────────────────────── */}
//         <View style={styles.grid}>
//           {cards.map((card, index) => (
//             <View key={index} style={styles.card}>
//               <View
//                 style={[
//                   styles.cardIcon,
//                   { backgroundColor: card.color + "20", borderColor: card.color + "40" },
//                 ]}
//               >
//                 <Ionicons name={card.icon} size={28} color={card.color} />
//               </View>
//               <Text style={styles.cardValue}>{card.value}</Text>
//               <Text style={styles.cardTitle}>{card.title}</Text>
//             </View>
//           ))}
//         </View>

//         {/* ─── Quick Overview ────────────────────────────────── */}
//         <View style={styles.overviewCard}>
//           <Text style={styles.overviewTitle}>Quick Overview</Text>
//           <Text style={styles.overviewText}>
//             This dashboard shows the current inventory and circulation status of the library
//             associated with your section. Use the sidebar to manage books or track issuances.
//           </Text>
//         </View>

//         <View style={{ height: 20 }} />
//       </ScrollView>
//     </SafeAreaView>
//   );
// }

// // ─── Styles ──────────────────────────────────────────────
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#f4f7fb",
//   },
//   center: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     paddingHorizontal: 20,
//   },
//   scrollContent: {
//     padding: 16,
//     paddingBottom: 40,
//   },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 24,
//   },
//   backButton: {
//     marginRight: 12,
//   },
//   headerTitle: {
//     fontSize: 24,
//     fontWeight: "900",
//     color: "#0C1A22",
//   },
//   headerSub: {
//     fontSize: 14,
//     color: "#64748B",
//     marginTop: 2,
//   },
//    headerLeft: {
//     flexDirection: "row",
//     alignItems: "center",
//     flex: 1,
//   },
//   headerTitle: {
//     fontSize: 22,
//     fontWeight: "700",
//     color: "#111827",
//   },
//   headerSub: {
//     color: "#6b7280",
//     marginTop: 4,
//     fontSize: 12,
//   },
//   grid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     justifyContent: "space-between",
//     marginBottom: 24,
//   },
//   card: {
//     width: (width - 48) / 2, // 2 columns
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 16,
//     marginBottom: 16,
//     borderWidth: 1,
//     borderColor: "rgba(0,0,0,0.05)",
//     shadowColor: "#000",
//     shadowOpacity: 0.03,
//     shadowRadius: 4,
//     shadowOffset: { width: 0, height: 2 },
//     elevation: 1,
//   },
//   cardIcon: {
//     width: 48,
//     height: 48,
//     borderRadius: 12,
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: 10,
//     borderWidth: 1,
//   },
//   cardValue: {
//     fontSize: 28,
//     fontWeight: "800",
//     color: "#0C1A22",
//     marginBottom: 2,
//   },
//   cardTitle: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#64748B",
//   },
//   overviewCard: {
//     backgroundColor: "#F8FAFC",
//     borderRadius: 16,
//     padding: 20,
//     borderWidth: 1,
//     borderColor: "rgba(0,0,0,0.05)",
//   },
//   overviewTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 8,
//   },
//   overviewText: {
//     fontSize: 14,
//     color: "#64748B",
//     lineHeight: 22,
//   },
// });

// =====================


// screens/LibraryDashboardScreen.js

import React, { useState, useEffect, useCallback, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
  RefreshControl,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

// ─── Helper ──────────────────────────────────────────────
const formatCurrency = (amount) =>
  `₹${Number(amount).toLocaleString("en-IN", { minimumFractionDigits: 0 })}`;

// ─── Stat Card Component ──────────────────────────────────
const StatCard = ({ title, value, icon, color, index }) => {
  const isLastInRow = index % 2 === 1;
  return (
    <View style={[styles.card, isLastInRow && styles.cardLast]}>
      <View
        style={[
          styles.cardIcon,
          { backgroundColor: color + "15", borderColor: color + "30" },
        ]}
      >
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <Text style={styles.cardValue}>{value}</Text>
      <Text style={styles.cardTitle}>{title}</Text>
    </View>
  );
};

// ─── Main Component ──────────────────────────────────────
export default function LibraryDashboardScreen({ navigation, route }) {
  const { libraryId: routeLibraryId } = route.params || {};
  const { userData } = useContext(AuthContext);
  
  const [stats, setStats] = useState({
    totalBooks: 0,
    availableBooks: 0,
    issuedBooks: 0,
    fineCollected: 0,
    finePending: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [libraryId, setLibraryId] = useState(null);

  // ─── Get library ID from user context ──────────────────
  useEffect(() => {
    if (userData) {
      const libId = routeLibraryId || userData?.library_id || 1;
      setLibraryId(libId);
    }
  }, [userData, routeLibraryId]);

  // ─── Fetch Stats ──────────────────────────────────────────
  const fetchStats = useCallback(async () => {
    if (!libraryId) return;
    setLoading(true);
    try {
      const url = `${API_URL}/library/stats?library_id=${libraryId}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch stats");
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error("Error fetching library stats:", error);
      Alert.alert("Error", "Failed to load library stats.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [libraryId]);

  useEffect(() => {
    if (libraryId) {
      fetchStats();
    }
  }, [fetchStats, libraryId]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  // ─── Cards Data ──────────────────────────────────────────
  const cards = [
    {
      title: "Total Books",
      value: stats.totalBooks,
      icon: "book-outline",
      color: "#5BB8D4",
    },
    {
      title: "Available Now",
      value: stats.availableBooks,
      icon: "checkmark-circle-outline",
      color: "#4CAF50",
    },
    {
      title: "Books Issued",
      value: stats.issuedBooks,
      icon: "paper-plane-outline",
      color: "#FF9800",
    },
    {
      title: "Fine Collected",
      value: formatCurrency(stats.fineCollected),
      icon: "cash-outline",
      color: "#4CAF50",
    },
    {
      title: "Fine Pending",
      value: formatCurrency(stats.finePending),
      icon: "alert-circle-outline",
      color: "#F44336",
    },
  ];

  // ─── Render ──────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#1a237e" />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </SafeAreaView>
    );
  }

  const userName = userData?.full_name || userData?.username || "Librarian";

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* ─── Header ──────────────────────────────────────────── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity
              onPress={() => navigation.openDrawer()}
              style={styles.menuButton}
              activeOpacity={0.7}
            >
              <Ionicons name="menu" size={28} color="#0C1A22" />
            </TouchableOpacity>
            <View >
              <Text style={styles.headerTitle}>Library Dashboard</Text>
              <Text style={styles.headerSub} >
                {userName}, welcome to the library management overview.
              </Text>
            </View>
          </View>
        </View>

        {/* ─── Stats Cards Grid ───────────────────────────────── */}
        <View style={styles.grid}>
          {cards.map((card, index) => (
            <StatCard
              key={index}
              index={index}
              title={card.title}
              value={card.value}
              icon={card.icon}
              color={card.color}
            />
          ))}
        </View>

        {/* ─── Divider ────────────────────────────────────────── */}
        <View style={styles.divider} />

        {/* ─── Quick Overview ────────────────────────────────── */}
        <View style={styles.overviewCard}>
          <View style={styles.overviewHeader}>
            <Ionicons name="information-circle-outline" size={24} color="#1a237e" />
            <Text style={styles.overviewTitle}>Quick Overview</Text>
          </View>
          <Text style={styles.overviewText}>
            This dashboard shows the current inventory and circulation status of the
            library associated with your section. Use the sidebar to manage books or
            track issuances.
          </Text>
        </View>

        {/* ─── Quick Actions ──────────────────────────────────── */}
        {/* <View style={styles.quickActions}>
          <TouchableOpacity
            style={[styles.actionButton, styles.actionButtonPrimary]}
            onPress={() => navigation.navigate("LibraryBooks")}
            activeOpacity={0.8}
          >
            <Ionicons name="book-outline" size={22} color="#fff" />
            <Text style={styles.actionButtonText}>Manage Books</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.actionButtonSecondary]}
            onPress={() => navigation.navigate("LibraryIssued")}
            activeOpacity={0.8}
          >
            <Ionicons name="paper-plane-outline" size={22} color="#1a237e" />
            <Text style={[styles.actionButtonText, { color: "#1a237e" }]}>
              Track Issuances
            </Text>
          </TouchableOpacity>
        </View> */}

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 16,
    color: "#6b7280",
    fontSize: 14,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 40,
  },

  // ─── Header ──────────────────────────────────────────────
  header: {
    marginBottom: 24,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  menuButton: {
    marginRight: 14,
    padding: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "#0C1A22",
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 2,
    lineHeight: 20,
  },

  // ─── Grid ──────────────────────────────────────────────────
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 8,
  },

  // ─── Card ──────────────────────────────────────────────────
  card: {
    width: (width - 48) / 2,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.04)",
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  cardLast: {
    marginLeft: 0,
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    borderWidth: 1,
  },
  cardValue: {
    fontSize: 28,
    fontWeight: "800",
    color: "#0C1A22",
    marginBottom: 2,
    letterSpacing: -0.5,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.3,
  },

  // ─── Divider ──────────────────────────────────────────────
  divider: {
    height: 1,
    backgroundColor: "rgba(0,0,0,0.06)",
    marginVertical: 20,
  },

  // ─── Quick Overview ──────────────────────────────────────
  overviewCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.04)",
    marginBottom: 16,
  },
  overviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 8,
  },
  overviewTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0C1A22",
  },
  overviewText: {
    fontSize: 14,
    color: "#64748B",
    lineHeight: 22,
  },

  // ─── Quick Actions ────────────────────────────────────────
  quickActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 4,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
    borderWidth: 1,
  },
  actionButtonPrimary: {
    backgroundColor: "#1a237e",
    borderColor: "#1a237e",
  },
  actionButtonSecondary: {
    backgroundColor: "#fff",
    borderColor: "#E2E8F0",
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
  },
});
