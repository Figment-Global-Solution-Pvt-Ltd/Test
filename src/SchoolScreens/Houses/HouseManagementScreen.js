

// // ==================


// // screens/HouseManagementScreen.js (updated)

// import React, { useState, useEffect, useCallback, useContext } from "react";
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
//   RefreshControl,
//   StatusBar,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { Ionicons } from "@expo/vector-icons";
// import { LinearGradient } from "expo-linear-gradient";
// import { AuthContext } from "../../context/AuthContext";
// import { API_URL } from "@env";

// const { width } = Dimensions.get("window");
// const isTablet = width >= 768;

// // ─── House Theme Mapping ──────────────────────────────────
// export const HOUSE_THEMES = {
//   Pelvat: {
//     color: "#ff3b30",
//     gradient: ["rgba(255, 59, 48, 0.10)", "#FFFFFF"],
//     border: "rgba(255, 59, 48, 0.35)",
//     shadow: "rgba(255, 59, 48, 0.15)",
//     motto: "Through difficulties to the heights",
//     crest: require("../../../assets/houses/pelvat.jpg"),
//   },
//   Coppel: {
//     color: "#007aff",
//     gradient: ["rgba(0, 122, 255, 0.10)", "#FFFFFF"],
//     border: "rgba(0, 122, 255, 0.35)",
//     shadow: "rgba(0, 122, 255, 0.15)",
//     motto: "Faithful to the end",
//     crest: require("../../../assets/houses/coppel.jpg"),
//   },
//   Dufresne: {
//     color: "#34c759",
//     gradient: ["rgba(52, 199, 89, 0.10)", "#FFFFFF"],
//     border: "rgba(52, 199, 89, 0.35)",
//     shadow: "rgba(52, 199, 89, 0.15)",
//     motto: "Duty before pleasure",
//     crest: require("../../../assets/houses/dufresne.jpg"),
//   },
//   "S.F.S.": {
//     color: "#ffcc00",
//     gradient: ["rgba(255, 204, 0, 0.12)", "#FFFFFF"],
//     border: "rgba(255, 204, 0, 0.45)",
//     shadow: "rgba(255, 204, 0, 0.15)",
//     motto: "Sacrifice before self",
//     crest: require("../../../assets/houses/sfs.jpg"),
//   },
//   "Don Bosco": {
//     color: "#af52de",
//     gradient: ["rgba(175, 82, 222, 0.10)", "#FFFFFF"],
//     border: "rgba(175, 82, 222, 0.35)",
//     shadow: "rgba(175, 82, 222, 0.15)",
//     motto: "Rise and shine",
//     crest: require("../../../assets/houses/donbosco.jpg"),
//   },
// };

// export const UNASSIGNED_THEME = {
//   color: "#8e8e93",
//   gradient: ["rgba(142, 142, 147, 0.08)", "#FFFFFF"],
//   border: "rgba(142, 142, 147, 0.25)",
//   shadow: "rgba(142, 142, 147, 0.08)",
//   motto: "Awaiting house manual assignment",
//   crest: null,
// };

// export const JUNIOR_HOUSE_NAMES = ["Pelvat", "Coppel", "Dufresne"];
// export const SENIOR_HOUSE_NAMES = ["S.F.S.", "Don Bosco"];

// function filterHousesForClasses(houses, classNames) {
//   const hasSenior = classNames.some((cls) => cls === "11" || cls === "12");
//   const hasJunior = classNames.some((cls) => cls !== "11" && cls !== "12");
//   if (hasSenior && hasJunior) return houses;
//   const allowed = hasSenior ? SENIOR_HOUSE_NAMES : JUNIOR_HOUSE_NAMES;
//   return houses.filter((h) => allowed.includes(h.name));
// }

// const getHouseTheme = (house) => {
//   if (!house?.name) return UNASSIGNED_THEME;
//   return HOUSE_THEMES[house.name] || {
//     color: "#5BB8D4",
//     gradient: ["rgba(91,184,212,0.10)", "#FFFFFF"],
//     border: "rgba(91,184,212,0.35)",
//     shadow: "rgba(91,184,212,0.15)",
//     motto: house.motto || "",
//     crest: null,
//   };
// };

// // ─── Main Component ──────────────────────────────────────
// export default function HouseManagementScreen({ navigation, route }) {
//   const { userData } = useContext(AuthContext);
//   const { schoolId: routeSchoolId } = route.params || {};
//   const isInstitutionView = !routeSchoolId;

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
//       const query = routeSchoolId ? `?school_id=${routeSchoolId}` : "";
//       const [dashRes, housesRes, scoresRes] = await Promise.all([
//         fetch(`${API_URL}/houses/dashboard${query}`),
//         fetch(`${API_URL}/houses`),
//         fetch(`${API_URL}/houses/scores`),
//       ]);
      
//       if (!dashRes.ok || !housesRes.ok || !scoresRes.ok) {
//         throw new Error("Failed to fetch data");
//       }
      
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
//   }, [routeSchoolId]);

//   useEffect(() => {
//     fetchData();
//   }, [fetchData]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchData();
//   };

//   // ─── Filter Houses based on classes ──────────────────────
//   useEffect(() => {
//     if (!allHouses.length) return;
    
//     if (isInstitutionView) {
//       // For teachers without a specific school context, fetch their assigned schools
//       if (userData?.role === 'TEACHER') {
//         // Fetch teacher's schools from staff endpoint
//         const fetchTeacherSchools = async () => {
//           try {
//             const res = await fetch(`${API_URL}/staff/${userData.user_id}`);
//             const data = await res.json();
//             const teacherSchools = data?.assigned_school_ids?.length
//               ? data.assigned_school_ids
//               : data?.school_id ? [data.school_id] : [];
//             if (teacherSchools.length) {
//               // Fetch classes for each school and combine
//               const classNames = [];
//               for (const sid of teacherSchools) {
//                 const clsRes = await fetch(`${API_URL}/classes?school_id=${sid}`);
//                 const clsData = await clsRes.json();
//                 const names = clsData.map(c => 
//                   typeof c === "object" && c !== null
//                     ? c.name || c.class_name || c.id
//                     : c
//                 );
//                 classNames.push(...names);
//               }
//               const filtered = filterHousesForClasses(allHouses, classNames);
//               setAllowedHouses(filtered);
//             } else {
//               setAllowedHouses(allHouses);
//             }
//           } catch (err) {
//             console.error("Error fetching teacher schools:", err);
//             setAllowedHouses(allHouses);
//           }
//         };
//         fetchTeacherSchools();
//         return;
//       } else {
//         setAllowedHouses(allHouses);
//         return;
//       }
//     }

//     // For a specific school: fetch classes and filter
//     const fetchClasses = async () => {
//       try {
//         const res = await fetch(`${API_URL}/classes?school_id=${routeSchoolId}`);
//         const data = await res.json();
//         const classNames = data.map(c => 
//           typeof c === "object" && c !== null
//             ? c.name || c.class_name || c.id
//             : c
//         );
//         const filtered = filterHousesForClasses(allHouses, classNames);
//         setAllowedHouses(filtered);
//       } catch (err) {
//         console.error("Error fetching classes:", err);
//         setAllowedHouses(allHouses);
//       }
//     };
//     fetchClasses();
//   }, [allHouses, isInstitutionView, routeSchoolId, userData]);

//   // ─── Compute Stats ──────────────────────────────────────
//   const visibleHouses = isInstitutionView
//     ? dashboard.houses.filter(h => 
//         // If allowedHouses is set, filter; else show all
//         allowedHouses.length ? allowedHouses.some(a => a.house_id === h.house_id) : true
//       )
//     : dashboard.houses.filter((h) =>
//         allowedHouses.some((a) => a.house_id === h.house_id)
//       );

//   // If no allowedHouses, use all dashboard houses
//   const finalHouses = visibleHouses.length ? visibleHouses : dashboard.houses;

//   const totalAssigned = finalHouses.reduce(
//     (acc, h) => acc + (h.student_count || 0),
//     0
//   );
//   const totalStudents = totalAssigned + (dashboard.unassigned || 0);

//   const maxScore = Math.max(
//     0,
//     ...finalHouses.map((h) => scoreTotals[h.house_id] || 0)
//   );
//   const isLeader = (houseId) =>
//     maxScore > 0 && (scoreTotals[houseId] || 0) === maxScore;

//   // ─── Render Crown Badge ──────────────────────────────────
//   const CrownBadge = ({ color }) => (
//     <View style={[styles.crownBadge, { borderColor: color || "#F5D800" }]}>
//       <Ionicons name="trophy" size={22} color={color || "#F5D800"} />
//     </View>
//   );

//   // ─── Render House Card ──────────────────────────────────
//   const renderHouseCard = (house) => {
//     const theme = getHouseTheme(house);
//     const count = house.student_count || 0;
//     const leading = isLeader(house.house_id);
//     const gradientColors = theme.gradient || ["#fff", "#f8fafc"];

//     return (
//       <TouchableOpacity
//         key={house.house_id}
//         style={[
//           styles.houseCard,
//           {
//             borderColor: leading ? theme.color : theme.border,
//             borderWidth: leading ? 2 : 1,
//           },
//         ]}
//         onPress={() => {
//           navigation.navigate("HouseDetail", {
//             houseId: house.house_id,
//             houseName: house.name,
//             schoolId: routeSchoolId,
//           });
//         }}
//         activeOpacity={0.8}
//       >
//         <LinearGradient
//           colors={gradientColors}
//           start={{ x: 0, y: 0 }}
//           end={{ x: 0, y: 1 }}
//           style={styles.cardGradient}
//         >
//           {leading && <CrownBadge color={theme.color} />}
//           <View style={styles.cardContent}>
//             <View style={styles.cardTop}>
//               <View style={styles.cardLeft}>
//                 <Text style={[styles.houseName, { color: theme.color }]}>
//                   {house.name}{house.house_id ? " House" : ""}
//                 </Text>
//                 <Text style={styles.houseMotto}>{theme.motto}</Text>
//               </View>
//               {theme.crest ? (
//                 <Image source={theme.crest} style={styles.crestImage} />
//               ) : (
//                 <View style={styles.crestPlaceholder}>
//                   <Ionicons name="shield" size={28} color="#94A3B8" />
//                 </View>
//               )}
//             </View>

//             <View style={styles.cardBottom}>
//               <View>
//                 <Text style={styles.studentLabel}>Total Students</Text>
//                 <Text style={styles.studentCount}>{count}</Text>
//               </View>
//               <View style={[styles.arrowIcon, { borderColor: theme.border }]}>
//                 <Ionicons name="arrow-forward" size={20} color={theme.color} />
//               </View>
//             </View>
//           </View>
//         </LinearGradient>
//       </TouchableOpacity>
//     );
//   };

//   // ─── Render Unassigned Card ──────────────────────────────────
//   const renderUnassignedCard = () => {
//     const theme = UNASSIGNED_THEME;
//     const count = dashboard.unassigned || 0;

//     return (
//       <TouchableOpacity
//         key="unassigned"
//         style={[
//           styles.houseCard,
//           {
//             borderColor: theme.border,
//             borderWidth: 1,
//           },
//         ]}
//         onPress={() => {
//           navigation.navigate("HouseDetail", {
//             houseId: "Unassigned",
//             houseName: "Unassigned",
//             schoolId: routeSchoolId,
//           });
//         }}
//         activeOpacity={0.8}
//       >
//         <LinearGradient
//           colors={theme.gradient}
//           start={{ x: 0, y: 0 }}
//           end={{ x: 0, y: 1 }}
//           style={styles.cardGradient}
//         >
//           <View style={styles.cardContent}>
//             <View style={styles.cardTop}>
//               <View style={styles.cardLeft}>
//                 <Text style={[styles.houseName, { color: theme.color }]}>
//                   Unassigned
//                 </Text>
//                 <Text style={styles.houseMotto}>{theme.motto}</Text>
//               </View>
//               <View style={styles.crestPlaceholder}>
//                 <Ionicons name="people" size={28} color="#94A3B8" />
//               </View>
//             </View>

//             <View style={styles.cardBottom}>
//               <View>
//                 <Text style={styles.studentLabel}>Total Students</Text>
//                 <Text style={styles.studentCount}>{count}</Text>
//               </View>
//               <View style={[styles.arrowIcon, { borderColor: theme.border }]}>
//                 <Ionicons name="arrow-forward" size={20} color={theme.color} />
//               </View>
//             </View>
//           </View>
//         </LinearGradient>
//       </TouchableOpacity>
//     );
//   };

//   // ─── Render ──────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#5BB8D4" />
//         <Text style={styles.loadingText}>Loading houses...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />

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
//           <View style={styles.headerText}>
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
//               <Ionicons name="people" size={22} color="#5BB8D4" />
//             </View>
//             <View>
//               <Text style={styles.metricLabel}>Total Students</Text>
//               <Text style={styles.metricValue}>{totalStudents}</Text>
//             </View>
//           </View>
//           <View style={styles.metricCard}>
//             <View style={[styles.metricIcon, { backgroundColor: "rgba(52,199,89,0.15)" }]}>
//               <Ionicons name="shield-checkmark" size={22} color="#34c759" />
//             </View>
//             <View>
//               <Text style={styles.metricLabel}>House Assigned</Text>
//               <Text style={styles.metricValue}>{totalAssigned}</Text>
//             </View>
//           </View>
//           <View style={styles.metricCard}>
//             <View style={[styles.metricIcon, { backgroundColor: "rgba(255,149,0,0.15)" }]}>
//               <Ionicons name="people-outline" size={22} color="#ff9500" />
//             </View>
//             <View>
//               <Text style={styles.metricLabel}>Unassigned</Text>
//               <Text style={styles.metricValue}>{dashboard.unassigned || 0}</Text>
//             </View>
//           </View>
//         </View>

//         {/* ─── House Cards ───────────────────────────────────── */}
//         <View style={styles.housesContainer}>
//           {finalHouses.map((house) => (
//             <View key={house.house_id} style={isTablet ? styles.gridItem : styles.fullWidth}>
//               {renderHouseCard(house)}
//             </View>
//           ))}
//           {renderUnassignedCard()}
//         </View>
//       </ScrollView>
//     </SafeAreaView>
//   );
// }

// // ─── Styles ──────────────────────────────────────────────
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#ffffff",
//   },
//   center: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     paddingHorizontal: 20,
//   },
//   loadingText: {
//     marginTop: 16,
//     color: "#6b7280",
//     fontSize: 14,
//   },
//   scrollContent: {
//     padding: 16,
//     paddingBottom: 40,
//   },

//   // ─── Header ──────────────────────────────────────────────
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 20,
//   },
//   backButton: {
//     marginRight: 12,
//     padding: 4,
//   },
//   headerIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 12,
//     backgroundColor: "#0C1A22",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 12,
//   },
//   headerText: {
//     flex: 1,
//   },
//   headerTitle: {
//     fontSize: 18,
//     fontWeight: "800",
//     color: "#0C1A22",
//   },
//   headerSub: {
//     fontSize: 12,
//     color: "#64748B",
//     marginTop: 2,
//     lineHeight: 16,
//   },

//   // ─── Metrics ──────────────────────────────────────────────
//   metricsRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginBottom: 20,
//     gap: 8,
//   },
//   metricCard: {
//     flex: 1,
//     backgroundColor: "#fff",
//     borderRadius: 14,
//     padding: 12,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     flexDirection: "column",
//     alignItems: "center",
//     gap: 10,
//     minHeight: 64,
//   },
//   metricIcon: {
//     width: 36,
//     height: 36,
//     borderRadius: 8,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   metricLabel: {
//     fontSize: 9,
//     fontWeight: "600",
//     color: "#64748B",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   metricValue: {
//     fontSize: 20,
//     fontWeight: "800",
//     color: "#0C1A22",
//   },

//   // ─── House Cards ──────────────────────────────────────────
//   housesContainer: {
//     paddingBottom: 8,
//   },
//   fullWidth: {
//     width: "100%",
//   },
//   gridItem: {
//     width: (width - 40) / 2,
//     marginHorizontal: 4,
//   },

//   houseCard: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     marginBottom: 14,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.06,
//     shadowRadius: 8,
//     elevation: 2,
//     overflow: "hidden",
//     position: "relative",
//   },
//   cardGradient: {
//     borderRadius: 16,
//     padding: 16,
//     minHeight: 130,
//   },
//   crownBadge: {
//     position: "absolute",
//     top: -14,
//     right: 12,
//     zIndex: 10,
//     backgroundColor: "#fff",
//     borderRadius: 20,
//     padding: 4,
//     borderWidth: 2,
//     shadowColor: "#C9A800",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.3,
//     shadowRadius: 6,
//     elevation: 4,
//   },
//   cardContent: {
//     flex: 1,
//   },
//   cardTop: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-start",
//   },
//   cardLeft: {
//     flex: 1,
//     marginRight: 8,
//   },
//   houseName: {
//     fontSize: 18,
//     fontWeight: "800",
//     lineHeight: 22,
//   },
//   houseMotto: {
//     fontSize: 12,
//     color: "#64748B",
//     fontStyle: "italic",
//     marginTop: 2,
//   },
//   crestImage: {
//     width: 50,
//     height: 50,
//     borderRadius: 25,
//     borderWidth: 2,
//     borderColor: "#CBD5E1",
//   },
//   crestPlaceholder: {
//     width: 50,
//     height: 50,
//     borderRadius: 25,
//     backgroundColor: "#F8FAFC",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     justifyContent: "center",
//     alignItems: "center",
//     flexShrink: 0,
//   },
//   cardBottom: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-end",
//     marginTop: 10,
//   },
//   studentLabel: {
//     fontSize: 9,
//     fontWeight: "600",
//     color: "#94A3B8",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   studentCount: {
//     fontSize: 26,
//     fontWeight: "900",
//     color: "#0C1A22",
//     lineHeight: 30,
//   },
//   arrowIcon: {
//     borderWidth: 1,
//     borderRadius: 30,
//     padding: 4,
//     backgroundColor: "rgba(12,26,34,0.04)",
//   },
// });




// ============ ui fixed code excel point =============


// screens/HouseManagementScreen.js
import React, { useState, useEffect, useCallback, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  ScrollView,
  RefreshControl,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");
const isTablet = width >= 768;
// Small phones (iPhone SE, older Androids ~320-360px) need slightly smaller
// type so nothing wraps awkwardly or overflows its container.
const isSmallPhone = width < 360;
const rf = (size) => Math.round(size * (isSmallPhone ? 0.92 : 1));

const GRID_GAP = 12;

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

export const JUNIOR_HOUSE_NAMES = ["Pelvat", "Coppel", "Dufresne"];
export const SENIOR_HOUSE_NAMES = ["S.F.S.", "Don Bosco"];

function filterHousesForClasses(houses, classNames) {
  const hasSenior = classNames.some((cls) => cls === "11" || cls === "12");
  const hasJunior = classNames.some((cls) => cls !== "11" && cls !== "12");
  if (hasSenior && hasJunior) return houses;
  const allowed = hasSenior ? SENIOR_HOUSE_NAMES : JUNIOR_HOUSE_NAMES;
  return houses.filter((h) => allowed.includes(h.name));
}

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
  const { userData } = useContext(AuthContext);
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
      console.log(query)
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

  // ─── Filter Houses based on classes ──────────────────────
  useEffect(() => {
    if (!allHouses.length) return;

    if (isInstitutionView) {
      // For teachers without a specific school context, fetch their assigned schools
      if (userData?.role === "TEACHER") {
        // Fetch teacher's schools from staff endpoint
        const fetchTeacherSchools = async () => {
          try {
            const res = await fetch(`${API_URL}/staff/${userData.user_id}`);
            const data = await res.json();
            const teacherSchools = data?.assigned_school_ids?.length
              ? data.assigned_school_ids
              : data?.school_id
              ? [data.school_id]
              : [];
            if (teacherSchools.length) {
              // Fetch classes for each school and combine
              const classNames = [];
              for (const sid of teacherSchools) {
                const clsRes = await fetch(`${API_URL}/classes?school_id=${sid}`);
                const clsData = await clsRes.json();
                const names = clsData.map((c) =>
                  typeof c === "object" && c !== null ? c.name || c.class_name || c.id : c
                );
                classNames.push(...names);
              }
              const filtered = filterHousesForClasses(allHouses, classNames);
              setAllowedHouses(filtered);
            } else {
              setAllowedHouses(allHouses);
            }
          } catch (err) {
            console.error("Error fetching teacher schools:", err);
            setAllowedHouses(allHouses);
          }
        };
        fetchTeacherSchools();
        return;
      } else {
        setAllowedHouses(allHouses);
        return;
      }
    }

    // For a specific school: fetch classes and filter
    const fetchClasses = async () => {
      try {
        const res = await fetch(`${API_URL}/classes?school_id=${routeSchoolId}`);
        const data = await res.json();
        const classNames = data.map((c) =>
          typeof c === "object" && c !== null ? c.name || c.class_name || c.id : c
        );
        const filtered = filterHousesForClasses(allHouses, classNames);
        setAllowedHouses(filtered);
      } catch (err) {
        console.error("Error fetching classes:", err);
        setAllowedHouses(allHouses);
      }
    };
    fetchClasses();
  }, [allHouses, isInstitutionView, routeSchoolId, userData]);

  // ─── Compute Stats ──────────────────────────────────────
  const visibleHouses = isInstitutionView
    ? dashboard.houses.filter((h) =>
        // If allowedHouses is set, filter; else show all
        allowedHouses.length ? allowedHouses.some((a) => a.house_id === h.house_id) : true
      )
    : dashboard.houses.filter((h) => allowedHouses.some((a) => a.house_id === h.house_id));

  // If no allowedHouses, use all dashboard houses
  const finalHouses = visibleHouses.length ? visibleHouses : dashboard.houses;

  const totalAssigned = finalHouses.reduce((acc, h) => acc + (h.student_count || 0), 0);
  const totalStudents = totalAssigned + (dashboard.unassigned || 0);

  const maxScore = Math.max(0, ...finalHouses.map((h) => scoreTotals[h.house_id] || 0));
  const isLeader = (houseId) => maxScore > 0 && (scoreTotals[houseId] || 0) === maxScore;

  // ─── Render Crown Badge ──────────────────────────────────
  const CrownBadge = ({ color }) => (
    <View style={[styles.crownBadge, { borderColor: color || "#F5D800" }]}>
      <Ionicons name="trophy" size={rf(20)} color={color || "#F5D800"} />
    </View>
  );

  // ─── Render House Card ──────────────────────────────────
  const renderHouseCard = (house) => {
    const theme = getHouseTheme(house);
    const count = house.student_count || 0;
    const leading = isLeader(house.house_id);
    const gradientColors = theme.gradient || ["#fff", "#f8fafc"];

    return (
      <TouchableOpacity
        key={house.house_id}
        // `overflow: visible` on the outer wrapper is what stops the crown
        // badge from being clipped — the gradient itself (below) is the one
        // that needs its corners clipped, not this wrapper.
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
        activeOpacity={0.85}
      >
        {leading && <CrownBadge color={theme.color} />}
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.cardGradient}
        >
          <View style={styles.cardContent}>
            <View style={styles.cardTop}>
              <View style={styles.cardLeft}>
                <Text style={[styles.houseName, { color: theme.color }]} numberOfLines={1}>
                  {house.name}
                  {house.house_id ? " House" : ""}
                </Text>
                <Text style={styles.houseMotto} numberOfLines={2}>
                  {theme.motto}
                </Text>
              </View>
              {theme.crest ? (
                <Image source={theme.crest} style={styles.crestImage} />
              ) : (
                <View style={styles.crestPlaceholder}>
                  <Ionicons name="shield" size={rf(26)} color="#94A3B8" />
                </View>
              )}
            </View>

            <View style={styles.cardBottom}>
              <View>
                <Text style={styles.studentLabel}>Total Students</Text>
                <Text style={styles.studentCount}>{count}</Text>
              </View>
              <View style={[styles.arrowIcon, { borderColor: theme.border }]}>
                <Ionicons name="arrow-forward" size={rf(18)} color={theme.color} />
              </View>
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  // ─── Render Unassigned Card ──────────────────────────────────
  const renderUnassignedCard = () => {
    const theme = UNASSIGNED_THEME;
    const count = dashboard.unassigned || 0;

    return (
      <TouchableOpacity
        key="unassigned"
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
        activeOpacity={0.85}
      >
        <LinearGradient
          colors={theme.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={styles.cardGradient}
        >
          <View style={styles.cardContent}>
            <View style={styles.cardTop}>
              <View style={styles.cardLeft}>
                <Text style={[styles.houseName, { color: theme.color }]} numberOfLines={1}>
                  Unassigned
                </Text>
                <Text style={styles.houseMotto} numberOfLines={2}>
                  {theme.motto}
                </Text>
              </View>
              <View style={styles.crestPlaceholder}>
                <Ionicons name="people" size={rf(26)} color="#94A3B8" />
              </View>
            </View>

            <View style={styles.cardBottom}>
              <View>
                <Text style={styles.studentLabel}>Total Students</Text>
                <Text style={styles.studentCount}>{count}</Text>
              </View>
              <View style={[styles.arrowIcon, { borderColor: theme.border }]}>
                <Ionicons name="arrow-forward" size={rf(18)} color={theme.color} />
              </View>
            </View>
          </View>
        </LinearGradient>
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
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </TouchableOpacity>
          <View style={styles.headerIcon}>
            <Ionicons name="shield" size={20} color="#fff" />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle} numberOfLines={2}>House Leadership & Management</Text>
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
              <Ionicons name="people" size={rf(20)} color="#5BB8D4" />
            </View>
            <Text style={styles.metricLabel} numberOfLines={2}>Total Students</Text>
            <Text style={styles.metricValue}>{totalStudents}</Text>
          </View>
          <View style={styles.metricCard}>
            <View style={[styles.metricIcon, { backgroundColor: "rgba(52,199,89,0.15)" }]}>
              <Ionicons name="shield-checkmark" size={rf(20)} color="#34c759" />
            </View>
            <Text style={styles.metricLabel} numberOfLines={2}>House Assigned</Text>
            <Text style={[styles.metricValue, { color: "#34c759" }]}>{totalAssigned}</Text>
          </View>
          <View style={styles.metricCard}>
            <View style={[styles.metricIcon, { backgroundColor: "rgba(255,149,0,0.15)" }]}>
              <Ionicons name="people-outline" size={rf(20)} color="#ff9500" />
            </View>
            <Text style={styles.metricLabel} numberOfLines={2}>Unassigned</Text>
            <Text style={[styles.metricValue, { color: "#ff9500" }]}>{dashboard.unassigned || 0}</Text>
          </View>
        </View>

        {/* ─── House Cards ───────────────────────────────────── */}
        {/* paddingTop here reserves room so the leading house's crown badge
            (which sits above the card) never gets clipped by the top of the
            scroll area, matching the earlier screenshot issue. */}
        <View style={styles.housesContainer}>
          {isTablet ? (
            <View style={styles.grid}>
              {finalHouses.map((house) => (
                <View key={house.house_id} style={styles.gridItem}>
                  {renderHouseCard(house)}
                </View>
              ))}
              <View style={styles.gridItem}>{renderUnassignedCard()}</View>
            </View>
          ) : (
            <>
              {finalHouses.map((house) => (
                <View key={house.house_id} style={styles.fullWidth}>
                  {renderHouseCard(house)}
                </View>
              ))}
              {renderUnassignedCard()}
            </>
          )}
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
    alignItems: "flex-start",
    marginBottom: 20,
  },
  backButton: {
    marginRight: 10,
    padding: 4,
    marginTop: 2,
  },
  headerIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: "#0C1A22",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    flexShrink: 0,
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  headerTitle: {
    fontSize: rf(17),
    fontWeight: "800",
    color: "#0C1A22",
    lineHeight: rf(21),
  },
  headerSub: {
    fontSize: rf(11.5),
    color: "#64748B",
    marginTop: 3,
    lineHeight: rf(15.5),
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
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
    minHeight: 108,
    justifyContent: "flex-start",
  },
  metricIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  metricLabel: {
    fontSize: rf(9.5),
    fontWeight: "700",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.3,
    textAlign: "center",
    lineHeight: rf(12.5),
    minHeight: rf(25),
  },
  metricValue: {
    fontSize: rf(19),
    fontWeight: "800",
    color: "#0C1A22",
    marginTop: 4,
  },

  // ─── House Cards ──────────────────────────────────────────
  housesContainer: {
    paddingTop: 10, // room for the crown badge above the leading card
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: GRID_GAP,
  },
  fullWidth: {
    width: "100%",
    marginTop: 6,
  },
  gridItem: {
    width: (width - 32 - GRID_GAP) / 2,
    marginTop: 6,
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
    // Kept visible (not "hidden") on purpose — the crown badge is a sibling
    // of the gradient below and must be allowed to render above the card's
    // top edge without being clipped.
    overflow: "visible",
    position: "relative",
  },
  cardGradient: {
    borderRadius: 16,
    padding: 16,
    minHeight: 132,
    overflow: "hidden",
  },
  crownBadge: {
    position: "absolute",
    top: -16,
    right: 14,
    zIndex: 10,
    backgroundColor: "#fff",
    borderRadius: 20,
    width: 34,
    height: 34,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    shadowColor: "#C9A800",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  cardContent: {
    flex: 1,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  cardLeft: {
    flex: 1,
    marginRight: 10,
    minWidth: 0,
  },
  houseName: {
    fontSize: rf(17),
    fontWeight: "800",
    lineHeight: rf(21),
  },
  houseMotto: {
    fontSize: rf(11.5),
    color: "#64748B",
    fontStyle: "italic",
    marginTop: 3,
    lineHeight: rf(15),
  },
  crestImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: "#CBD5E1",
    flexShrink: 0,
  },
  crestPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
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
    marginTop: 14,
  },
  studentLabel: {
    fontSize: rf(9),
    fontWeight: "700",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  studentCount: {
    fontSize: rf(25),
    fontWeight: "900",
    color: "#0C1A22",
    lineHeight: rf(29),
    marginTop: 2,
  },
  arrowIcon: {
    borderWidth: 1,
    borderRadius: 30,
    width: 34,
    height: 34,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(12,26,34,0.04)",
  },
});