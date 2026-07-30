// // screens/HouseManagementScreen.js

// import React, { useState, useEffect, useCallback } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   FlatList,
//   TouchableOpacity,
//   ActivityIndicator,
//   Alert,
//   Dimensions,
//   Image,
//   ScrollView,
//   RefreshControl
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { SafeAreaView } from "react-native-safe-area-context";
// import {API_URL} from "@env"

// const { width } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your IP
// const isTablet = width >= 768;

// // ─── House Theme Mapping ──────────────────────────────────
// const HOUSE_THEMES = {
//   "Pelvat House": {
//     color: "#5BB8D4",
//     border: "#D0EAF5",
//     shadow: "rgba(91,184,212,0.35)",
//     motto: "Through difficulties to the heights",
//     gradient: ["#F0F9FF", "#E1F2F9"],
//     crest: null,
//   },
//   "Coppel House": {
//     color: "#1A4A3A",
//     border: "#C5D9D1",
//     shadow: "rgba(26,74,58,0.30)",
//     motto: "Faithful to the end",
//     gradient: ["#F0F7F3", "#E0EFE7"],
//     crest: null,
//   },
//   "Dufresne House": {
//     color: "#C9A800",
//     border: "#F0E6B8",
//     shadow: "rgba(201,168,0,0.35)",
//     motto: "Duty before pleasure",
//     gradient: ["#FFFBEF", "#FFF5D6"],
//     crest: null,
//   },
// };

// const UNASSIGNED_THEME = {
//   color: "#94A3B8",
//   border: "#E2E8F0",
//   shadow: "rgba(148,163,184,0.20)",
//   motto: "Awaiting house manual assignment",
//   gradient: ["#F8FAFC", "#F1F5F9"],
//   crest: null,
// };

// const getHouseTheme = (house) => {
//   if (!house?.name) return UNASSIGNED_THEME;
//   return HOUSE_THEMES[house.name] || {
//     color: "#64748B",
//     border: "#E2E8F0",
//     shadow: "rgba(100,116,139,0.20)",
//     motto: house.motto || "",
//     gradient: ["#F8FAFC", "#F1F5F9"],
//     crest: null,
//   };
// };

// // ─── Main Component ──────────────────────────────────────
// export default function HouseManagementScreen({ navigation, route }) {
//   const { schoolId } = route.params || {};
//   const isInstitutionView = !schoolId;

//   // ─── State ──────────────────────────────────────────────
//   const [loading, setLoading] = useState(true);
//   const [dashboard, setDashboard] = useState({ houses: [], unassigned: 0 });
//   const [allHouses, setAllHouses] = useState([]);
//   const [allowedHouses, setAllowedHouses] = useState([]);
//   const [scoreTotals, setScoreTotals] = useState({});
//   const [refreshing, setRefreshing] = useState(false);

//   // ─── Fetch Data ──────────────────────────────────────────
//   const fetchData = useCallback(async () => {
//     setLoading(true);
//     try {
//       const query = schoolId ? `?school_id=${schoolId}` : "";
//       const [dashRes, housesRes, scoresRes] = await Promise.all([
//         fetch(`${API_URL}/houses/dashboard${query}`),
//         fetch(`${API_URL}/houses`),
//         fetch(`${API_URL}/houses/scores`),
//       ]);
//       const dashData = await dashRes.json();
//       const housesData = await housesRes.json();
//       const scoresData = await scoresRes.json();

//       setDashboard(dashData);
//       setAllHouses(Array.isArray(housesData) ? housesData : []);
//       const totalsMap = {};
//       (scoresData.totals || []).forEach((t) => {
//         totalsMap[t.house_id] = t.total_score || 0;
//       });
//       setScoreTotals(totalsMap);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load house data.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [schoolId]);

//   useEffect(() => {
//     fetchData();
//   }, [fetchData]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchData();
//   };

//   // ─── Filter Houses ──────────────────────────────────────
//   useEffect(() => {
//     if (isInstitutionView) {
//       setAllowedHouses(allHouses);
//       return;
//     }
//     if (!schoolId) return;
//     // For simplicity, we'll just filter by houses present in dashboard
//     const dashHouseIds = dashboard.houses.map((h) => h.house_id);
//     setAllowedHouses(allHouses.filter((h) => dashHouseIds.includes(h.house_id)));
//   }, [schoolId, allHouses, dashboard.houses, isInstitutionView]);

//   // ─── Compute Stats ──────────────────────────────────────
//   const visibleHouses = isInstitutionView
//     ? dashboard.houses
//     : dashboard.houses.filter((h) =>
//         allowedHouses.some((a) => a.house_id === h.house_id)
//       );

//   const totalAssigned = visibleHouses.reduce(
//     (acc, h) => acc + (h.student_count || 0),
//     0
//   );
//   const totalStudents = totalAssigned + (dashboard.unassigned || 0);

//   const maxScore = Math.max(
//     0,
//     ...visibleHouses.map((h) => scoreTotals[h.house_id] || 0)
//   );
//   const isLeader = (houseId) =>
//     maxScore > 0 && (scoreTotals[houseId] || 0) === maxScore;

//   // ─── Render House Card ──────────────────────────────────
//   const renderHouseCard = ({ item: house }) => {
//     const theme = getHouseTheme(house);
//     const count = house.student_count || 0;
//     const leading = isLeader(house.house_id);

//     return (
//       <TouchableOpacity
//         style={[
//           styles.houseCard,
//           {
//             borderColor: leading ? theme.color : theme.border,
//             borderWidth: leading ? 2 : 1,
//             shadowColor: theme.shadow,
//           },
//         ]}
//         onPress={() => {
//           const basePath = schoolId ? `/school/${schoolId}/houses` : "/houses";
//           navigation.navigate("HouseDetail", {
//             houseId: house.house_id,
//             houseName: house.name,
//             schoolId: schoolId,
//           });
//         }}
//         activeOpacity={0.8}
//       >
//         {/* Crown Badge */}
//         {leading && (
//           <View style={styles.crownBadge}>
//             <Ionicons name="trophy" size={24} color="#F5D800" />
//           </View>
//         )}

//         <View style={[styles.cardContent, { backgroundColor: theme.gradient?.[0] || "#fff" }]}>
//           <View style={styles.cardTop}>
//             <View>
//               <Text style={[styles.houseName, { color: theme.color }]}>
//                 {house.name} {house.house_id && "House"}
//               </Text>
//               <Text style={styles.houseMotto}>{theme.motto}</Text>
//             </View>
//             {theme.crest ? (
//               <Image source={{ uri: theme.crest }} style={styles.crestImage} />
//             ) : (
//               <View style={styles.crestPlaceholder}>
//                 <Ionicons name="shield" size={28} color="#94A3B8" />
//               </View>
//             )}
//           </View>

//           <View style={styles.cardBottom}>
//             <View>
//               <Text style={styles.studentLabel}>Total Students</Text>
//               <Text style={styles.studentCount}>{count}</Text>
//             </View>
//             <View style={[styles.arrowIcon, { borderColor: theme.border }]}>
//               <Ionicons name="arrow-forward" size={20} color={theme.color} />
//             </View>
//           </View>
//         </View>
//       </TouchableOpacity>
//     );
//   };

//   // ─── Unassigned Card ────────────────────────────────────
//   const renderUnassignedCard = () => {
//     const theme = UNASSIGNED_THEME;
//     const count = dashboard.unassigned || 0;

//     return (
//       <TouchableOpacity
//         style={[
//           styles.houseCard,
//           {
//             borderColor: theme.border,
//             borderWidth: 1,
//             shadowColor: theme.shadow,
//           },
//         ]}
//         onPress={() => {
//           const basePath = schoolId ? `/school/${schoolId}/houses` : "/houses";
//           navigation.navigate("HouseDetail", {
//             houseId: "Unassigned",
//             houseName: "Unassigned",
//             schoolId: schoolId,
//           });
//         }}
//         activeOpacity={0.8}
//       >
//         <View style={[styles.cardContent, { backgroundColor: theme.gradient?.[0] || "#fff" }]}>
//           <View style={styles.cardTop}>
//             <View>
//               <Text style={[styles.houseName, { color: theme.color }]}>
//                 Unassigned
//               </Text>
//               <Text style={styles.houseMotto}>{theme.motto}</Text>
//             </View>
//             <View style={styles.crestPlaceholder}>
//               <Ionicons name="people" size={28} color="#94A3B8" />
//             </View>
//           </View>

//           <View style={styles.cardBottom}>
//             <View>
//               <Text style={styles.studentLabel}>Total Students</Text>
//               <Text style={styles.studentCount}>{count}</Text>
//             </View>
//             <View style={[styles.arrowIcon, { borderColor: theme.border }]}>
//               <Ionicons name="arrow-forward" size={20} color={theme.color} />
//             </View>
//           </View>
//         </View>
//       </TouchableOpacity>
//     );
//   };

//   // ─── Render ──────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#5BB8D4" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading houses...</Text>
//       </SafeAreaView>
//     );
//   }

//   const data = [...visibleHouses, { id: "unassigned", isUnassigned: true }];

//   return (
//     <SafeAreaView style={styles.container}>
//       <ScrollView
//         contentContainerStyle={styles.scrollContent}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         showsVerticalScrollIndicator={false}
//       >
//         {/* ─── Header ──────────────────────────────────────────── */}
//         <View style={styles.header}>
//           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={26} color="#111827" />
//           </TouchableOpacity>
//           <View style={styles.headerIcon}>
//             <Ionicons name="shield" size={22} color="#fff" />
//           </View>
//           <View>
//             <Text style={styles.headerTitle}>House Leadership & Management</Text>
//             <Text style={styles.headerSub}>
//               {isInstitutionView
//                 ? "All schools — Pre-Primary, Primary, High School (Nursery–X) & Junior College (XI–XII). House roles are shared per house name."
//                 : "House traditions, manual assignments & positions for this school"}
//             </Text>
//           </View>
//         </View>

//         {/* ─── Metric Cards ──────────────────────────────────── */}
//         <View style={styles.metricsRow}>
//           <View style={styles.metricCard}>
//             <View style={[styles.metricIcon, { backgroundColor: "rgba(91,184,212,0.15)" }]}>
//               <Ionicons name="people" size={24} color="#5BB8D4" />
//             </View>
//             <View>
//               <Text style={styles.metricLabel}>Total Students</Text>
//               <Text style={styles.metricValue}>{totalStudents}</Text>
//             </View>
//           </View>
//           <View style={styles.metricCard}>
//             <View style={[styles.metricIcon, { backgroundColor: "rgba(52,199,89,0.15)" }]}>
//               <Ionicons name="shield-checkmark" size={24} color="#34c759" />
//             </View>
//             <View>
//               <Text style={styles.metricLabel}>House Assigned</Text>
//               <Text style={styles.metricValue}>{totalAssigned}</Text>
//             </View>
//           </View>
//           <View style={styles.metricCard}>
//             <View style={[styles.metricIcon, { backgroundColor: "rgba(255,149,0,0.15)" }]}>
//               <Ionicons name="people-outline" size={24} color="#ff9500" />
//             </View>
//             <View>
//               <Text style={styles.metricLabel}>Unassigned</Text>
//               <Text style={styles.metricValue}>{dashboard.unassigned || 0}</Text>
//             </View>
//           </View>
//         </View>

//         {/* ─── House Cards ───────────────────────────────────── */}
//         <FlatList
//           data={visibleHouses}
//           keyExtractor={(item) => String(item.house_id)}
//           renderItem={renderHouseCard}
//           numColumns={isTablet ? 2 : 1}
//           columnWrapperStyle={isTablet ? styles.gridWrapper : null}
//           scrollEnabled={false}
//           ListFooterComponent={renderUnassignedCard}
//           contentContainerStyle={styles.housesContainer}
//           showsVerticalScrollIndicator={false}
//         />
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
//   },
//   scrollContent: {
//     padding: 16,
//     paddingBottom: 40,
//   },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 20,
//   },
//   backButton: {
//     marginRight: 12,
//   },
//   headerIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 10,
//     backgroundColor: "#0C1A22",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 12,
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: "800",
//     color: "#0C1A22",
//   },
//   headerSub: {
//     fontSize: 13,
//     color: "#64748B",
//     marginTop: 2,
//   },
//   metricsRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginBottom: 24,
//     gap: 10,
//   },
//   metricCard: {
//     flex: 1,
//     backgroundColor: "#fff",
//     borderRadius: 14,
//     padding: 14,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 10,
//     minHeight: 70,
//   },
//   metricIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 8,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   metricLabel: {
//     fontSize: 10,
//     fontWeight: "600",
//     color: "#64748B",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   metricValue: {
//     fontSize: 22,
//     fontWeight: "800",
//     color: "#0C1A22",
//   },
//   housesContainer: {
//     paddingBottom: 20,
//   },
//   gridWrapper: {
//     justifyContent: "space-between",
//   },
//   houseCard: {
//     flex: 1,
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     marginBottom: 16,
//     marginHorizontal: isTablet ? 6 : 0,
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.08,
//     shadowRadius: 8,
//     elevation: 2,
//     overflow: "visible",
//     position: "relative",
//   },
//   cardContent: {
//     padding: 16,
//     borderRadius: 16,
//     minHeight: 140,
//   },
//   crownBadge: {
//     position: "absolute",
//     top: -12,
//     right: 12,
//     zIndex: 10,
//     backgroundColor: "#fff",
//     borderRadius: 20,
//     padding: 6,
//     shadowColor: "#C9A800",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.3,
//     shadowRadius: 6,
//     elevation: 4,
//   },
//   cardTop: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-start",
//   },
//   houseName: {
//     fontSize: 20,
//     fontWeight: "800",
//     lineHeight: 24,
//   },
//   houseMotto: {
//     fontSize: 13,
//     color: "#64748B",
//     fontStyle: "italic",
//     marginTop: 2,
//   },
//   crestImage: {
//     width: 56,
//     height: 56,
//     borderRadius: 28,
//     borderWidth: 2,
//     borderColor: "#CBD5E1",
//   },
//   crestPlaceholder: {
//     width: 56,
//     height: 56,
//     borderRadius: 28,
//     backgroundColor: "#F8FAFC",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   cardBottom: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-end",
//     marginTop: 12,
//   },
//   studentLabel: {
//     fontSize: 10,
//     fontWeight: "600",
//     color: "#94A3B8",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   studentCount: {
//     fontSize: 28,
//     fontWeight: "900",
//     color: "#0C1A22",
//     lineHeight: 32,
//   },
//   arrowIcon: {
//     borderWidth: 1,
//     borderRadius: 30,
//     padding: 6,
//     backgroundColor: "rgba(12,26,34,0.04)",
//   },
// });

// =======================



// screens/HouseManagementScreen.js

import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  ScrollView,
  RefreshControl,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { API_URL } from "@env";
import { SafeAreaView } from "react-native-safe-area-context";


const { width } = Dimensions.get("window");
const isTablet = width >= 768;

// ─── House Theme Mapping ──────────────────────────────────
export const HOUSE_THEMES = {
  Pelvat: {
    color: "#ff3b30",
    gradient: ["rgba(255, 59, 48, 0.10)", "#FFFFFF"],
    border: "rgba(255, 59, 48, 0.35)",
    shadow: "rgba(255, 59, 48, 0.15)",
    motto: "Through difficulties to the heights",
    crest: require("../../../assets/houses/pelvat.jpg"),
  },
  Coppel: {
    color: "#007aff",
    gradient: ["rgba(0, 122, 255, 0.10)", "#FFFFFF"],
    border: "rgba(0, 122, 255, 0.35)",
    shadow: "rgba(0, 122, 255, 0.15)",
    motto: "Faithful to the end",
    crest: require("../../../assets/houses/coppel.jpg"),
  },
  Dufresne: {
    color: "#34c759",
    gradient: ["rgba(52, 199, 89, 0.10)", "#FFFFFF"],
    border: "rgba(52, 199, 89, 0.35)",
    shadow: "rgba(52, 199, 89, 0.15)",
    motto: "Duty before pleasure",
    crest: require("../../../assets/houses/dufresne.jpg"),
  },
  "S.F.S.": {
    color: "#ffcc00",
    gradient: ["rgba(255, 204, 0, 0.12)", "#FFFFFF"],
    border: "rgba(255, 204, 0, 0.45)",
    shadow: "rgba(255, 204, 0, 0.15)",
    motto: "Sacrifice before self",
    crest: require("../../../assets/houses/sfs.jpg"),
  },
  "Don Bosco": {
    color: "#af52de",
    gradient: ["rgba(175, 82, 222, 0.10)", "#FFFFFF"],
    border: "rgba(175, 82, 222, 0.35)",
    shadow: "rgba(175, 82, 222, 0.15)",
    motto: "Rise and shine",
    crest: require("../../../assets/houses/donbosco.jpg"),
  },
};

export const UNASSIGNED_THEME = {
  color: "#8e8e93",
  gradient: ["rgba(142, 142, 147, 0.08)", "#FFFFFF"],
  border: "rgba(142, 142, 147, 0.25)",
  shadow: "rgba(142, 142, 147, 0.08)",
  motto: "Awaiting house manual assignment",
  crest: null,
};

const getHouseTheme = (house) => {
  if (!house?.name) return UNASSIGNED_THEME;
  return HOUSE_THEMES[house.name] || {
    color: "#5BB8D4",
    gradient: ["rgba(91,184,212,0.10)", "#FFFFFF"],
    border: "rgba(91,184,212,0.35)",
    shadow: "rgba(91,184,212,0.15)",
    motto: house.motto || "",
    crest: null,
  };
};

// ─── Main Component ──────────────────────────────────────
export default function HouseManagementScreen({ navigation, route }) {
  const { schoolId: routeSchoolId } = route.params || {};
  const isInstitutionView = !routeSchoolId;

  // ─── State ──────────────────────────────────────────────
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState({ houses: [], unassigned: 0 });
  const [allHouses, setAllHouses] = useState([]);
  const [allowedHouses, setAllowedHouses] = useState([]);
  const [scoreTotals, setScoreTotals] = useState({});
  const [refreshing, setRefreshing] = useState(false);

  // ─── Fetch Data ──────────────────────────────────────────
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const query = routeSchoolId ? `?school_id=${routeSchoolId}` : "";
      const [dashRes, housesRes, scoresRes] = await Promise.all([
        fetch(`${API_URL}/houses/dashboard${query}`),
        fetch(`${API_URL}/houses`),
        fetch(`${API_URL}/houses/scores`),
      ]);
      
      if (!dashRes.ok || !housesRes.ok || !scoresRes.ok) {
        throw new Error("Failed to fetch data");
      }
      
      const dashData = await dashRes.json();
      const housesData = await housesRes.json();
      const scoresData = await scoresRes.json();

      setDashboard(dashData);
      setAllHouses(Array.isArray(housesData) ? housesData : []);
      const totalsMap = {};
      (scoresData.totals || []).forEach((t) => {
        totalsMap[t.house_id] = t.total_score || 0;
      });
      setScoreTotals(totalsMap);
    } catch (error) {
      Alert.alert("Error", "Failed to load house data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [routeSchoolId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  // ─── Filter Houses ──────────────────────────────────────
  useEffect(() => {
    if (isInstitutionView) {
      setAllowedHouses(allHouses);
      return;
    }
    if (!routeSchoolId) return;
    const dashHouseIds = dashboard.houses.map((h) => h.house_id);
    setAllowedHouses(allHouses.filter((h) => dashHouseIds.includes(h.house_id)));
  }, [routeSchoolId, allHouses, dashboard.houses, isInstitutionView]);

  // ─── Compute Stats ──────────────────────────────────────
  const visibleHouses = isInstitutionView
    ? dashboard.houses
    : dashboard.houses.filter((h) =>
        allowedHouses.some((a) => a.house_id === h.house_id)
      );

  const totalAssigned = visibleHouses.reduce(
    (acc, h) => acc + (h.student_count || 0),
    0
  );
  const totalStudents = totalAssigned + (dashboard.unassigned || 0);

  const maxScore = Math.max(
    0,
    ...visibleHouses.map((h) => scoreTotals[h.house_id] || 0)
  );
  const isLeader = (houseId) =>
    maxScore > 0 && (scoreTotals[houseId] || 0) === maxScore;

  // ─── Render Crown Badge ──────────────────────────────────
  const CrownBadge = ({ color }) => (
    <View style={[styles.crownBadge, { borderColor: color || "#F5D800" }]}>
      <Ionicons name="trophy" size={22} color={color || "#F5D800"} />
    </View>
  );

  // ─── Render House Card ──────────────────────────────────
  const renderHouseCard = ({ item: house }) => {
    const theme = getHouseTheme(house);
    const count = house.student_count || 0;
    const leading = isLeader(house.house_id);
    const gradientColors = theme.gradient || ["#fff", "#f8fafc"];

    return (
      <TouchableOpacity
        style={[
          styles.houseCard,
          {
            borderColor: leading ? theme.color : theme.border,
            borderWidth: leading ? 2 : 1,
          },
        ]}
        onPress={() => {
          navigation.navigate("HouseDetail", {
            houseId: house.house_id,
            houseName: house.name,
            schoolId: routeSchoolId,
          });
        }}
        activeOpacity={0.8}
      >
        {/* Crown badge for leading house */}
        {leading && <CrownBadge color={theme.color} />}

        <View style={[styles.cardContent, { backgroundColor: gradientColors[0] || "#fff" }]}>
          <View style={styles.cardTop}>
            <View style={styles.cardLeft}>
              <Text style={[styles.houseName, { color: theme.color }]}>
                {house.name}{house.house_id ? " House" : ""}
              </Text>
              <Text style={styles.houseMotto}>{theme.motto}</Text>
            </View>
            {theme.crest ? (
              <Image source={theme.crest} style={styles.crestImage} />
            ) : (
              <View style={styles.crestPlaceholder}>
                <Ionicons name="shield" size={28} color="#94A3B8" />
              </View>
            )}
          </View>

          <View style={styles.cardBottom}>
            <View>
              <Text style={styles.studentLabel}>Total Students</Text>
              <Text style={styles.studentCount}>{count}</Text>
            </View>
            <View style={[styles.arrowIcon, { borderColor: theme.border }]}>
              <Ionicons name="arrow-forward" size={20} color={theme.color} />
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // ─── Render Unassigned Card ──────────────────────────────────
  const renderUnassignedCard = () => {
    const theme = UNASSIGNED_THEME;
    const count = dashboard.unassigned || 0;

    return (
      <TouchableOpacity
        style={[
          styles.houseCard,
          {
            borderColor: theme.border,
            borderWidth: 1,
          },
        ]}
        onPress={() => {
          navigation.navigate("HouseDetail", {
            houseId: "Unassigned",
            houseName: "Unassigned",
            schoolId: routeSchoolId,
          });
        }}
        activeOpacity={0.8}
      >
        <View style={[styles.cardContent, { backgroundColor: theme.gradient[0] || "#fff" }]}>
          <View style={styles.cardTop}>
            <View style={styles.cardLeft}>
              <Text style={[styles.houseName, { color: theme.color }]}>
                Unassigned
              </Text>
              <Text style={styles.houseMotto}>{theme.motto}</Text>
            </View>
            <View style={styles.crestPlaceholder}>
              <Ionicons name="people" size={28} color="#94A3B8" />
            </View>
          </View>

          <View style={styles.cardBottom}>
            <View>
              <Text style={styles.studentLabel}>Total Students</Text>
              <Text style={styles.studentCount}>{count}</Text>
            </View>
            <View style={[styles.arrowIcon, { borderColor: theme.border }]}>
              <Ionicons name="arrow-forward" size={20} color={theme.color} />
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // ─── Render ──────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#5BB8D4" />
        <Text style={styles.loadingText}>Loading houses...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Header ──────────────────────────────────────────── */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </TouchableOpacity>
          <View style={styles.headerIcon}>
            <Ionicons name="shield" size={22} color="#fff" />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>House Leadership & Management</Text>
            <Text style={styles.headerSub}>
              {isInstitutionView
                ? "All schools — Pre-Primary, Primary, High School (Nursery–X) & Junior College (XI–XII). House roles are shared per house name."
                : "House traditions, manual assignments & positions for this school"}
            </Text>
          </View>
        </View>

        {/* ─── Metric Cards ──────────────────────────────────── */}
        <View style={styles.metricsRow}>
          <View style={styles.metricCard}>
            <View style={[styles.metricIcon, { backgroundColor: "rgba(91,184,212,0.15)" }]}>
              <Ionicons name="people" size={22} color="#5BB8D4" />
            </View>
            <View>
              <Text style={styles.metricLabel}>Total Students</Text>
              <Text style={styles.metricValue}>{totalStudents}</Text>
            </View>
          </View>
          <View style={styles.metricCard}>
            <View style={[styles.metricIcon, { backgroundColor: "rgba(52,199,89,0.15)" }]}>
              <Ionicons name="shield-checkmark" size={22} color="#34c759" />
            </View>
            <View>
              <Text style={styles.metricLabel}>House Assigned</Text>
              <Text style={styles.metricValue}>{totalAssigned}</Text>
            </View>
          </View>
          <View style={styles.metricCard}>
            <View style={[styles.metricIcon, { backgroundColor: "rgba(255,149,0,0.15)" }]}>
              <Ionicons name="people-outline" size={22} color="#ff9500" />
            </View>
            <View>
              <Text style={styles.metricLabel}>Unassigned</Text>
              <Text style={styles.metricValue}>{dashboard.unassigned || 0}</Text>
            </View>
          </View>
        </View>

        {/* ─── House Cards ───────────────────────────────────── */}
        <View style={styles.housesContainer}>
          {visibleHouses.map((house) => (
            <View key={house.house_id} style={isTablet ? styles.gridItem : styles.fullWidth}>
              {renderHouseCard({ item: house })}
            </View>
          ))}
          {renderUnassignedCard()}
        </View>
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
    padding: 16,
    paddingBottom: 40,
  },

  // ─── Header ──────────────────────────────────────────────
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#0C1A22",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0C1A22",
  },
  headerSub: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
    lineHeight: 16,
  },

  // ─── Metrics ──────────────────────────────────────────────
  metricsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
    gap: 8,
  },
  metricCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 64,
  },
  metricIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  metricLabel: {
    fontSize: 9,
    fontWeight: "600",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0C1A22",
  },

  // ─── House Cards ──────────────────────────────────────────
  housesContainer: {
    paddingBottom: 8,
  },
  fullWidth: {
    width: "100%",
  },
  gridItem: {
    width: (width - 40) / 2,
    marginHorizontal: 4,
  },

  houseCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
    overflow: "visible",
    position: "relative",
  },
  cardContent: {
    padding: 16,
    borderRadius: 16,
    minHeight: 130,
  },
  crownBadge: {
    position: "absolute",
    top: -14,
    right: 12,
    zIndex: 10,
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 4,
    borderWidth: 2,
    shadowColor: "#C9A800",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  cardLeft: {
    flex: 1,
    marginRight: 8,
  },
  houseName: {
    fontSize: 18,
    fontWeight: "800",
    lineHeight: 22,
  },
  houseMotto: {
    fontSize: 12,
    color: "#64748B",
    fontStyle: "italic",
    marginTop: 2,
  },
  crestImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: "#CBD5E1",
  },
  crestPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
  },
  cardBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 10,
  },
  studentLabel: {
    fontSize: 9,
    fontWeight: "600",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  studentCount: {
    fontSize: 26,
    fontWeight: "900",
    color: "#0C1A22",
    lineHeight: 30,
  },
  arrowIcon: {
    borderWidth: 1,
    borderRadius: 30,
    padding: 4,
    backgroundColor: "rgba(12,26,34,0.04)",
  },
});
