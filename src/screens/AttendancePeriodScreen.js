// // AttendancePeriodScreen.js

// import React, { useState, useEffect, useCallback } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   StatusBar,
//   ScrollView,
//   TouchableOpacity,
//   TextInput,
//   ActivityIndicator,
//   RefreshControl,
//   Alert,
// //   SafeAreaView,
//   Modal,
//   Dimensions,
//   Platform,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import DateTimePicker from "@react-native-community/datetimepicker";
// import {SafeAreaView} from "react-native-safe-area-context"
// import {API_URL} from "@env"

// const { width, height } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your server IP

// // ─── School config ────────────────────────────────────────
// const SCHOOLS = [
//   {
//     id: 1,
//     name: "SFS Pre-Primary School",
//     subtitle: "Nursery, Junior KG & Senior KG",
//     icon: "happy-outline",
//     gradient: ["#FF6B9D", "#C44569"],
//     accent: "#FF6B9D",
//     light: "rgba(255,107,157,0.10)",
//     border: "rgba(255,107,157,0.30)",
//   },
//   {
//     id: 2,
//     name: "SFS Primary School",
//     subtitle: "Classes I – IV",
//     icon: "book-outline",
//     gradient: ["#4ECDC4", "#1A9E96"],
//     accent: "#4ECDC4",
//     light: "rgba(78,205,196,0.10)",
//     border: "rgba(78,205,196,0.30)",
//   },
//   {
//     id: 3,
//     name: "SFS Middle & High School",
//     subtitle: "Classes V – X",
//     icon: "school-outline",
//     gradient: ["#5BB8D4", "#2E86C1"],
//     accent: "#5BB8D4",
//     light: "rgba(91,184,212,0.10)",
//     border: "rgba(91,184,212,0.30)",
//   },
//   {
//     id: 4,
//     name: "SFS Junior College",
//     subtitle: "Classes XI & XII",
//     icon: "business-outline",
//     gradient: ["#F5D800", "#C9A800"],
//     accent: "#C9A800",
//     light: "rgba(245,216,0,0.10)",
//     border: "rgba(245,216,0,0.30)",
//   },
// ];

// // ─── Helpers ──────────────────────────────────────────────
// const formatDate = (dateStr) => {
//   if (!dateStr) return null;
//   const d = new Date(dateStr + "T00:00:00");
//   return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
// };

// const formatDateForInput = (dateStr) => {
//   if (!dateStr) return "";
//   const d = new Date(dateStr + "T00:00:00");
//   return d.toISOString().split("T")[0];
// };

// // ─── Main Component ──────────────────────────────────────
// export default function AttendancePeriodScreen({ navigation }) {
//   // ─── State ──────────────────────────────────────────────
//   const [periods, setPeriods] = useState({}); // { schoolId: { start_date, end_date } }
//   const [fetching, setFetching] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [saving, setSaving] = useState({}); // { schoolId: true/false }
//   const [resetting, setResetting] = useState({}); // { schoolId: true/false }

//   // Local state for each school's date picker visibility
//   const [datePickerVisible, setDatePickerVisible] = useState({});
//   const [datePickerMode, setDatePickerMode] = useState({}); // "start" or "end"
//   const [tempDates, setTempDates] = useState({}); // { schoolId: { start_date, end_date } }

//   // ─── Fetch Periods ──────────────────────────────────────
//   const fetchPeriods = useCallback(async () => {
//     setFetching(true);
//     try {
//       const response = await fetch(`${API_URL}/attendance-periods`);
//       const data = await response.json();
//       const map = {};
//       data.forEach((row) => { map[row.school_id] = row; });
//       setPeriods(map);
//       // Init temp dates from periods
//       const initialTemp = {};
//       SCHOOLS.forEach((s) => {
//         const p = map[s.id] || {};
//         initialTemp[s.id] = {
//           start_date: p.start_date || "",
//           end_date: p.end_date || "",
//         };
//       });
//       setTempDates(initialTemp);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load attendance periods.");
//     } finally {
//       setFetching(false);
//       setRefreshing(false);
//     }
//   }, []);

//   useEffect(() => {
//     fetchPeriods();
//   }, [fetchPeriods]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchPeriods();
//   };

//   // ─── Handle Save ────────────────────────────────────────
//   const handleSave = async (schoolId, startDate, endDate) => {
//     if (!startDate || !endDate) {
//       Alert.alert("Validation", "Please select both start and end dates.");
//       return;
//     }
//     if (startDate > endDate) {
//       Alert.alert("Validation", "End date must be after start date.");
//       return;
//     }

//     // Check if changed
//     const current = periods[schoolId] || {};
//     if (startDate === (current.start_date || "") && endDate === (current.end_date || "")) {
//       Alert.alert("Info", "No changes to save.");
//       return;
//     }

//     setSaving((prev) => ({ ...prev, [schoolId]: true }));
//     try {
//       const response = await fetch(`${API_URL}/attendance-periods/${schoolId}`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ start_date: startDate, end_date: endDate }),
//       });
//       if (!response.ok) throw new Error("Save failed");
//       const data = await response.json();
//       setPeriods((prev) => ({ ...prev, [schoolId]: data }));
//       // Update temp dates
//       setTempDates((prev) => ({
//         ...prev,
//         [schoolId]: { start_date: data.start_date || "", end_date: data.end_date || "" },
//       }));
//       Alert.alert("Success", `Attendance period updated for ${SCHOOLS.find((s) => s.id === schoolId)?.name}`);
//     } catch (error) {
//       Alert.alert("Error", "Failed to update attendance period.");
//     } finally {
//       setSaving((prev) => ({ ...prev, [schoolId]: false }));
//     }
//   };

//   // ─── Handle Reset ────────────────────────────────────────
//   const handleReset = async (schoolId) => {
//     setResetting((prev) => ({ ...prev, [schoolId]: true }));
//     try {
//       const response = await fetch(`${API_URL}/attendance-periods/${schoolId}`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ start_date: null, end_date: null }),
//       });
//       if (!response.ok) throw new Error("Reset failed");
//       const data = await response.json();
//       setPeriods((prev) => ({ ...prev, [schoolId]: data }));
//       setTempDates((prev) => ({
//         ...prev,
//         [schoolId]: { start_date: "", end_date: "" },
//       }));
//       Alert.alert("Success", `Period reset — ${SCHOOLS.find((s) => s.id === schoolId)?.name} register is now disabled.`);
//     } catch (error) {
//       Alert.alert("Error", "Failed to reset attendance period.");
//     } finally {
//       setResetting((prev) => ({ ...prev, [schoolId]: false }));
//     }
//   };

//   // ─── Date Picker Handlers ──────────────────────────────
//   const openDatePicker = (schoolId, mode) => {
//     setDatePickerMode((prev) => ({ ...prev, [schoolId]: mode }));
//     setDatePickerVisible((prev) => ({ ...prev, [schoolId]: true }));
//   };

//   const onDateChange = (event, selectedDate) => {
//     setDatePickerVisible((prev) => ({ ...prev, [SCHOOLS.find((s) => s.id === selectedDate?.schoolId)?.id]: false }));
//     if (selectedDate) {
//       const schoolId = Object.keys(datePickerMode).find(
//         (id) => datePickerMode[id] === (event?.target?.id || "")
//       );
//       // We'll pass schoolId and mode via closure
//     }
//   };

//   // ─── Stats ──────────────────────────────────────────────
//   const activeCount = SCHOOLS.filter((s) => periods[s.id]?.start_date && periods[s.id]?.end_date).length;
//   const totalSchools = SCHOOLS.length;

//   // ─── Render School Card ─────────────────────────────────
//   const renderSchoolCard = (school) => {
//     const period = periods[school.id] || {};
//     const temp = tempDates[school.id] || { start_date: "", end_date: "" };
//     const isActive = Boolean(period.start_date && period.end_date);
//     const isDirty =
//       temp.start_date !== (period.start_date || "") ||
//       temp.end_date !== (period.end_date || "");
//     const canSave = temp.start_date && temp.end_date && temp.start_date <= temp.end_date;
//     const isSaving = saving[school.id] || false;
//     const isResetting = resetting[school.id] || false;

//     const gradientColors = school.gradient;
//     const accent = school.accent;
//     const light = school.light;
//     const border = school.border;

//     return (
//       <View key={school.id} style={[styles.card, { borderColor: border }]}>
//         {/* Card header */}
//         <View style={[styles.cardHeader, { background: `linear-gradient(135deg, ${gradientColors[0]}, ${gradientColors[1]})` }]}>
//           <View style={styles.headerIconContainer}>
//             <Ionicons name={school.icon} size={24} color="#fff" />
//           </View>
//           <View style={styles.headerText}>
//             <Text style={styles.schoolName}>{school.name}</Text>
//             <Text style={styles.schoolSubtitle}>{school.subtitle}</Text>
//           </View>
//           {isActive && (
//             <View style={styles.activeChip}>
//               <Ionicons name="checkmark-circle" size={14} color="#fff" />
//               <Text style={styles.activeChipText}>Active</Text>
//             </View>
//           )}
//         </View>

//         {/* Card body */}
//         <View style={styles.cardBody}>
//           {isActive && (
//             <View style={[styles.currentPeriodBox, { backgroundColor: light, borderColor: border }]}>
//               <Ionicons name="calendar" size={16} color={accent} />
//               <Text style={styles.currentPeriodText}>
//                 Current: {formatDate(period.start_date)} → {formatDate(period.end_date)}
//               </Text>
//             </View>
//           )}

//           {/* Date pickers */}
//           <View style={styles.dateRow}>
//             <TouchableOpacity
//               style={[styles.dateInput, { borderColor: accent }]}
//               onPress={() => openDatePicker(school.id, "start")}
//             >
//               <Text style={styles.dateLabel}>Start Date</Text>
//               <Text style={styles.dateValue}>
//                 {temp.start_date ? formatDate(temp.start_date) : "dd/mm/yyyy"}
//               </Text>
//             </TouchableOpacity>

//             <TouchableOpacity
//               style={[styles.dateInput, { borderColor: accent }]}
//               onPress={() => openDatePicker(school.id, "end")}
//             >
//               <Text style={styles.dateLabel}>End Date</Text>
//               <Text style={styles.dateValue}>
//                 {temp.end_date ? formatDate(temp.end_date) : "dd/mm/yyyy"}
//               </Text>
//             </TouchableOpacity>
//           </View>

//           {temp.start_date && temp.end_date && temp.start_date > temp.end_date && (
//             <Text style={styles.validationError}>⚠ End date must be after start date.</Text>
//           )}

//           {/* Action buttons */}
//           <View style={styles.actionRow}>
//             <TouchableOpacity
//               style={[
//                 styles.applyButton,
//                 (!canSave || !isDirty || isSaving) && styles.applyButtonDisabled,
//                 { backgroundColor: canSave && isDirty ? accent : undefined },
//               ]}
//               onPress={() => handleSave(school.id, temp.start_date, temp.end_date)}
//               disabled={!canSave || !isDirty || isSaving}
//             >
//               {isSaving ? (
//                 <ActivityIndicator size="small" color="#fff" />
//               ) : (
//                 <Text style={styles.applyButtonText}>Apply Period</Text>
//               )}
//             </TouchableOpacity>

//             {isActive && (
//               <TouchableOpacity
//                 style={[styles.resetButton, isResetting && styles.resetButtonDisabled]}
//                 onPress={() => handleReset(school.id)}
//                 disabled={isResetting}
//               >
//                 {isResetting ? (
//                   <ActivityIndicator size="small" color="#C0381A" />
//                 ) : (
//                   <>
//                     <Ionicons name="refresh" size={16} color="#C0381A" />
//                     <Text style={styles.resetButtonText}>Reset</Text>
//                   </>
//                 )}
//               </TouchableOpacity>
//             )}
//           </View>
//         </View>

//         {/* Date Picker Modal */}
//         {datePickerVisible[school.id] && (
//           <DateTimePicker
//             value={
//               datePickerMode[school.id] === "start"
//                 ? new Date(temp.start_date || new Date())
//                 : new Date(temp.end_date || new Date())
//             }
//             mode="date"
//             display={Platform.OS === "ios" ? "spinner" : "default"}
//             onChange={(event, selectedDate) => {
//               setDatePickerVisible((prev) => ({ ...prev, [school.id]: false }));
//               if (selectedDate) {
//                 const dateStr = selectedDate.toISOString().split("T")[0];
//                 setTempDates((prev) => ({
//                   ...prev,
//                   [school.id]: {
//                     ...prev[school.id],
//                     [datePickerMode[school.id] === "start" ? "start_date" : "end_date"]: dateStr,
//                   },
//                 }));
//               }
//             }}
//           />
//         )}
//       </View>
//     );
//   };

//   // ─── Main Render ────────────────────────────────────────
//   if (fetching && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#5BB8D4" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading periods...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="light-content" backgroundColor="#0C1A22" />

//       <ScrollView
//         contentContainerStyle={styles.scrollContent}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         showsVerticalScrollIndicator={false}
//       >
//         {/* ── Header ────────────────────────────────────────── */}
//         <View style={styles.headerContainer}>
//           <View style={styles.headerGradient}>
//             <View style={styles.headerContent}>
//               <View style={styles.headerIcon}>
//                 <Ionicons name="calendar" size={28} color="#F5D800" />
//               </View>
//               <View style={styles.headerTextContainer}>
//                 <View style={styles.headerRow}>
//                   <Text style={styles.headerTitle}>Attendance Period</Text>
//                   {activeCount > 0 && (
//                     <View style={styles.headerBadge}>
//                       <Text style={styles.headerBadgeText}>
//                         {activeCount} of {totalSchools} active
//                       </Text>
//                     </View>
//                   )}
//                 </View>
//                 <Text style={styles.headerDescription}>
//                   Set the attendance tracking period for each school independently.
//                   The monthly register is only available after a period is configured; dates outside the period cannot be marked.
//                 </Text>
//               </View>
//             </View>

//             {/* Stats */}
//             <View style={styles.statsRow}>
//               <View style={styles.statItem}>
//                 <Text style={styles.statValue}>4</Text>
//                 <Text style={styles.statLabel}>Total Schools</Text>
//               </View>
//               <View style={styles.statItem}>
//                 <Text style={styles.statValue}>{activeCount}</Text>
//                 <Text style={styles.statLabel}>Active Periods</Text>
//               </View>
//               <View style={styles.statItem}>
//                 <Text style={styles.statValue}>{totalSchools - activeCount}</Text>
//                 <Text style={styles.statLabel}>No Custom Period</Text>
//               </View>
//             </View>
//           </View>
//         </View>

//         {/* ── Info Banner ──────────────────────────────────── */}
//         <View style={styles.infoBanner}>
//           <Ionicons name="information-circle" size={20} color="#5BB8D4" />
//           <Text style={styles.infoText}>
//             <Text style={{ fontWeight: "700" }}>How it works:</Text> When you set a period for a school, its Student Attendance module will show records within that date range instead of the current month. Leave blank to use the default monthly view. Changes take effect immediately across all users of that school.
//           </Text>
//         </View>

//         {/* ── School Cards ─────────────────────────────────── */}
//         <View style={styles.cardsGrid}>
//           {SCHOOLS.map((school) => renderSchoolCard(school))}
//         </View>

//         <View style={{ height: 40 }} />
//       </ScrollView>
//     </SafeAreaView>
//   );
// }

// // ─── Styles ──────────────────────────────────────────────
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#F8FAFC",
//   },
//   center: {
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   scrollContent: {
//     padding: 16,
//     paddingBottom: 40,
//   },

//   // ── Header ──────────────────────────────────────────────
//   headerContainer: {
//     borderRadius: 20,
//     overflow: "hidden",
//     marginBottom: 16,
//     shadowColor: "#000",
//     shadowOpacity: 0.2,
//     shadowRadius: 12,
//     shadowOffset: { width: 0, height: 6 },
//     elevation: 8,
//   },
//   headerGradient: {
//     background: "linear-gradient(135deg, #0C1A22 0%, #1B3A50 60%, #2A6080 100%)",
//     padding: 20,
//     backgroundColor: "#0C1A22", // fallback
//   },
//   headerContent: {
//     flexDirection: "row",
//     gap: 16,
//   },
//   headerIcon: {
//     width: 52,
//     height: 52,
//     borderRadius: 14,
//     backgroundColor: "rgba(245,216,0,0.15)",
//     borderWidth: 2,
//     borderColor: "rgba(245,216,0,0.35)",
//     justifyContent: "center",
//     alignItems: "center",
//     flexShrink: 0,
//   },
//   headerTextContainer: {
//     flex: 1,
//   },
//   headerRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     flexWrap: "wrap",
//     gap: 8,
//   },
//   headerTitle: {
//     fontSize: 24,
//     fontWeight: "900",
//     color: "#fff",
//     fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
//   },
//   headerBadge: {
//     backgroundColor: "rgba(245,216,0,0.18)",
//     borderWidth: 1,
//     borderColor: "rgba(245,216,0,0.35)",
//     borderRadius: 12,
//     paddingHorizontal: 10,
//     paddingVertical: 3,
//   },
//   headerBadgeText: {
//     color: "#F5D800",
//     fontSize: 12,
//     fontWeight: "700",
//   },
//   headerDescription: {
//     color: "rgba(255,255,255,0.65)",
//     fontSize: 14,
//     lineHeight: 20,
//     marginTop: 6,
//   },

//   statsRow: {
//     flexDirection: "row",
//     gap: 24,
//     marginTop: 16,
//     paddingTop: 14,
//     borderTopWidth: 1,
//     borderTopColor: "rgba(255,255,255,0.10)",
//   },
//   statItem: {
//     minWidth: 80,
//   },
//   statValue: {
//     fontSize: 24,
//     fontWeight: "800",
//     color: "#F5D800",
//   },
//   statLabel: {
//     fontSize: 12,
//     color: "rgba(255,255,255,0.50)",
//     marginTop: 2,
//     letterSpacing: 0.4,
//   },

//   // ── Info Banner ─────────────────────────────────────────
//   infoBanner: {
//     backgroundColor: "rgba(91,184,212,0.08)",
//     borderWidth: 1,
//     borderColor: "rgba(91,184,212,0.22)",
//     borderRadius: 12,
//     padding: 12,
//     flexDirection: "row",
//     gap: 10,
//     marginBottom: 16,
//   },
//   infoText: {
//     flex: 1,
//     fontSize: 13,
//     color: "#1B3A50",
//     lineHeight: 20,
//   },

//   // ── Cards Grid ──────────────────────────────────────────
//   cardsGrid: {
//     gap: 16,
//   },

//   // ── Card ────────────────────────────────────────────────
//   card: {
//     borderRadius: 20,
//     backgroundColor: "#fff",
//     borderWidth: 1.5,
//     overflow: "hidden",
//     shadowColor: "#000",
//     shadowOpacity: 0.05,
//     shadowRadius: 6,
//     shadowOffset: { width: 0, height: 2 },
//     elevation: 3,
//   },
//   cardHeader: {
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 12,
//     position: "relative",
//     overflow: "hidden",
//   },
//   headerIconContainer: {
//     width: 40,
//     height: 40,
//     borderRadius: 12,
//     backgroundColor: "rgba(255,255,255,0.22)",
//     justifyContent: "center",
//     alignItems: "center",
//     borderWidth: 1.5,
//     borderColor: "rgba(255,255,255,0.30)",
//   },
//   headerText: {
//     flex: 1,
//   },
//   schoolName: {
//     fontSize: 16,
//     fontWeight: "800",
//     color: "#fff",
//   },
//   schoolSubtitle: {
//     fontSize: 12,
//     color: "rgba(255,255,255,0.78)",
//     marginTop: 2,
//   },
//   activeChip: {
//     backgroundColor: "rgba(255,255,255,0.22)",
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: "rgba(255,255,255,0.35)",
//   },
//   activeChipText: {
//     color: "#fff",
//     fontSize: 11,
//     fontWeight: "700",
//   },

//   cardBody: {
//     padding: 16,
//   },
//   currentPeriodBox: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 8,
//     padding: 10,
//     borderRadius: 10,
//     borderWidth: 1,
//     marginBottom: 16,
//   },
//   currentPeriodText: {
//     fontSize: 13,
//     color: "#1B3A50",
//     fontWeight: "600",
//   },

//   dateRow: {
//     flexDirection: "row",
//     gap: 12,
//     marginBottom: 8,
//   },
//   dateInput: {
//     flex: 1,
//     borderWidth: 1,
//     borderRadius: 10,
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     backgroundColor: "#fff",
//   },
//   dateLabel: {
//     fontSize: 12,
//     color: "#64748B",
//     marginBottom: 2,
//   },
//   dateValue: {
//     fontSize: 14,
//     color: "#0C1A22",
//   },

//   validationError: {
//     fontSize: 12,
//     color: "#C0381A",
//     fontWeight: "600",
//     marginBottom: 8,
//   },

//   actionRow: {
//     flexDirection: "row",
//     gap: 10,
//     marginTop: 6,
//   },
//   applyButton: {
//     flex: 1,
//     paddingVertical: 10,
//     borderRadius: 10,
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   applyButtonDisabled: {
//     backgroundColor: "rgba(0,0,0,0.08)",
//   },
//   applyButtonText: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: 14,
//   },
//   resetButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 6,
//     paddingHorizontal: 14,
//     paddingVertical: 10,
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: "rgba(192,56,26,0.40)",
//     backgroundColor: "transparent",
//   },
//   resetButtonDisabled: {
//     opacity: 0.6,
//   },
//   resetButtonText: {
//     color: "#C0381A",
//     fontWeight: "600",
//     fontSize: 13,
//   },
// });


// ===============


// screens/AttendancePeriodScreen.js
import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Dimensions,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { LinearGradient } from "expo-linear-gradient";
import { API_URL } from "@env";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

// ─── School config ────────────────────────────────────────
const SCHOOLS = [
  {
    id: 1,
    name: "SFS Pre-Primary School",
    subtitle: "Nursery, Junior KG & Senior KG",
    icon: "happy-outline",
    gradient: ["#FF6B9D", "#C44569"],
    accent: "#FF6B9D",
    light: "rgba(255,107,157,0.10)",
    border: "rgba(255,107,157,0.30)",
  },
  {
    id: 2,
    name: "SFS Primary School",
    subtitle: "Classes I – IV",
    icon: "book-outline",
    gradient: ["#4ECDC4", "#1A9E96"],
    accent: "#4ECDC4",
    light: "rgba(78,205,196,0.10)",
    border: "rgba(78,205,196,0.30)",
  },
  {
    id: 3,
    name: "SFS Middle & High School",
    subtitle: "Classes V – X",
    icon: "school-outline",
    gradient: ["#5BB8D4", "#2E86C1"],
    accent: "#5BB8D4",
    light: "rgba(91,184,212,0.10)",
    border: "rgba(91,184,212,0.30)",
  },
  {
    id: 4,
    name: "SFS Junior College",
    subtitle: "Classes XI & XII",
    icon: "business-outline",
    gradient: ["#F5D800", "#C9A800"],
    accent: "#C9A800",
    light: "rgba(245,216,0,0.10)",
    border: "rgba(245,216,0,0.30)",
  },
];

// ─── Helpers ──────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return null;
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const formatDateForInput = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return d.toISOString().split("T")[0];
};

// ─── Main Component ──────────────────────────────────────
export default function AttendancePeriodScreen({ navigation }) {
  // ─── State ──────────────────────────────────────────────
  const [periods, setPeriods] = useState({});
  const [fetching, setFetching] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState({});
  const [resetting, setResetting] = useState({});

  // Local state for each school's date picker
  const [datePickerVisible, setDatePickerVisible] = useState({});
  const [datePickerMode, setDatePickerMode] = useState({});
  const [tempDates, setTempDates] = useState({});
  const [currentSchoolId, setCurrentSchoolId] = useState(null);

  // ─── Fetch Periods ──────────────────────────────────────
  const fetchPeriods = useCallback(async () => {
    setFetching(true);
    try {
      const response = await fetch(`${API_URL}/attendance-periods`);
      const data = await response.json();
      const map = {};
      data.forEach((row) => { map[row.school_id] = row; });
      setPeriods(map);
      // Init temp dates from periods
      const initialTemp = {};
      SCHOOLS.forEach((s) => {
        const p = map[s.id] || {};
        initialTemp[s.id] = {
          start_date: p.start_date || "",
          end_date: p.end_date || "",
        };
      });
      setTempDates(initialTemp);
    } catch (error) {
      Alert.alert("Error", "Failed to load attendance periods.");
    } finally {
      setFetching(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPeriods();
  }, [fetchPeriods]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPeriods();
  };

  // ─── Handle Save ────────────────────────────────────────
  const handleSave = async (schoolId, startDate, endDate) => {
    if (!startDate || !endDate) {
      Alert.alert("Validation", "Please select both start and end dates.");
      return;
    }
    if (startDate > endDate) {
      Alert.alert("Validation", "End date must be after start date.");
      return;
    }

    const current = periods[schoolId] || {};
    if (startDate === (current.start_date || "") && endDate === (current.end_date || "")) {
      Alert.alert("Info", "No changes to save.");
      return;
    }

    setSaving((prev) => ({ ...prev, [schoolId]: true }));
    try {
      const response = await fetch(`${API_URL}/attendance-periods/${schoolId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ start_date: startDate, end_date: endDate }),
      });
      if (!response.ok) throw new Error("Save failed");
      const data = await response.json();
      setPeriods((prev) => ({ ...prev, [schoolId]: data }));
      setTempDates((prev) => ({
        ...prev,
        [schoolId]: { start_date: data.start_date || "", end_date: data.end_date || "" },
      }));
      Alert.alert("Success", `Attendance period updated for ${SCHOOLS.find((s) => s.id === schoolId)?.name}`);
    } catch (error) {
      Alert.alert("Error", "Failed to update attendance period.");
    } finally {
      setSaving((prev) => ({ ...prev, [schoolId]: false }));
    }
  };

  // ─── Handle Reset ────────────────────────────────────────
  const handleReset = async (schoolId) => {
    setResetting((prev) => ({ ...prev, [schoolId]: true }));
    try {
      const response = await fetch(`${API_URL}/attendance-periods/${schoolId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ start_date: null, end_date: null }),
      });
      if (!response.ok) throw new Error("Reset failed");
      const data = await response.json();
      setPeriods((prev) => ({ ...prev, [schoolId]: data }));
      setTempDates((prev) => ({
        ...prev,
        [schoolId]: { start_date: "", end_date: "" },
      }));
      Alert.alert("Success", `Period reset — ${SCHOOLS.find((s) => s.id === schoolId)?.name} register is now disabled.`);
    } catch (error) {
      Alert.alert("Error", "Failed to reset attendance period.");
    } finally {
      setResetting((prev) => ({ ...prev, [schoolId]: false }));
    }
  };

  // ─── Date Picker Handlers ──────────────────────────────
  const openDatePicker = (schoolId, mode) => {
    setCurrentSchoolId(schoolId);
    setDatePickerMode((prev) => ({ ...prev, [schoolId]: mode }));
    setDatePickerVisible((prev) => ({ ...prev, [schoolId]: true }));
  };

  const onDateChange = (event, selectedDate, schoolId, mode) => {
    setDatePickerVisible((prev) => ({ ...prev, [schoolId]: false }));
    if (selectedDate) {
      const dateStr = selectedDate.toISOString().split("T")[0];
      setTempDates((prev) => ({
        ...prev,
        [schoolId]: {
          ...prev[schoolId],
          [mode === "start" ? "start_date" : "end_date"]: dateStr,
        },
      }));
    }
  };

  // ─── Stats ──────────────────────────────────────────────
  const activeCount = SCHOOLS.filter((s) => periods[s.id]?.start_date && periods[s.id]?.end_date).length;
  const totalSchools = SCHOOLS.length;

  // ─── Render School Card ─────────────────────────────────
  const renderSchoolCard = (school) => {
    const period = periods[school.id] || {};
    const temp = tempDates[school.id] || { start_date: "", end_date: "" };
    const isActive = Boolean(period.start_date && period.end_date);
    const isDirty =
      temp.start_date !== (period.start_date || "") ||
      temp.end_date !== (period.end_date || "");
    const canSave = temp.start_date && temp.end_date && temp.start_date <= temp.end_date;
    const isSaving = saving[school.id] || false;
    const isResetting = resetting[school.id] || false;

    const gradientColors = school.gradient;
    const accent = school.accent;
    const light = school.light;
    const border = school.border;

    return (
      <View key={school.id} style={[styles.card, { borderColor: border }]}>
        {/* Card header with gradient */}
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.cardHeader}
        >
          <View style={styles.headerIconContainer}>
            <Ionicons name={school.icon} size={24} color="#fff" />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.schoolName}>{school.name}</Text>
            <Text style={styles.schoolSubtitle}>{school.subtitle}</Text>
          </View>
          {isActive && (
            <View style={styles.activeChip}>
              <Ionicons name="checkmark-circle" size={14} color="#fff" />
              <Text style={styles.activeChipText}>Active</Text>
            </View>
          )}
        </LinearGradient>

        {/* Card body */}
        <View style={styles.cardBody}>
          {isActive && (
            <View style={[styles.currentPeriodBox, { backgroundColor: light, borderColor: border }]}>
              <Ionicons name="calendar" size={16} color={accent} />
              <Text style={styles.currentPeriodText}>
                Current: {formatDate(period.start_date)} → {formatDate(period.end_date)}
              </Text>
            </View>
          )}

          {/* Date pickers */}
          <View style={styles.dateRow}>
            <TouchableOpacity
              style={[styles.dateInput, { borderColor: accent }]}
              onPress={() => openDatePicker(school.id, "start")}
              activeOpacity={0.7}
            >
              <Text style={styles.dateLabel}>Start Date</Text>
              <Text style={[styles.dateValue, temp.start_date && { color: "#0C1A22" }]}>
                {temp.start_date ? formatDate(temp.start_date) : "Select date"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.dateInput, { borderColor: accent }]}
              onPress={() => openDatePicker(school.id, "end")}
              activeOpacity={0.7}
            >
              <Text style={styles.dateLabel}>End Date</Text>
              <Text style={[styles.dateValue, temp.end_date && { color: "#0C1A22" }]}>
                {temp.end_date ? formatDate(temp.end_date) : "Select date"}
              </Text>
            </TouchableOpacity>
          </View>

          {temp.start_date && temp.end_date && temp.start_date > temp.end_date && (
            <Text style={styles.validationError}>⚠ End date must be after start date.</Text>
          )}

          {/* Action buttons */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[
                styles.applyButton,
                (!canSave || !isDirty || isSaving) && styles.applyButtonDisabled,
              ]}
              onPress={() => handleSave(school.id, temp.start_date, temp.end_date)}
              disabled={!canSave || !isDirty || isSaving}
              activeOpacity={0.8}
            >
              {isSaving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.applyButtonText}>Apply Period</Text>
              )}
            </TouchableOpacity>

            {isActive && (
              <TouchableOpacity
                style={[styles.resetButton, isResetting && styles.resetButtonDisabled]}
                onPress={() => handleReset(school.id)}
                disabled={isResetting}
                activeOpacity={0.7}
              >
                {isResetting ? (
                  <ActivityIndicator size="small" color="#C0381A" />
                ) : (
                  <>
                    <Ionicons name="refresh" size={16} color="#C0381A" />
                    <Text style={styles.resetButtonText}>Reset</Text>
                  </>
                )}
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Date Picker Modal */}
        {datePickerVisible[school.id] && (
          <DateTimePicker
            value={
              datePickerMode[school.id] === "start"
                ? new Date(temp.start_date || new Date())
                : new Date(temp.end_date || new Date())
            }
            mode="date"
            display={Platform.OS === "ios" ? "spinner" : "default"}
            onChange={(event, selectedDate) => {
              onDateChange(event, selectedDate, school.id, datePickerMode[school.id]);
            }}
          />
        )}
      </View>
    );
  };

  // ─── Main Render ────────────────────────────────────────
  if (fetching && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#5BB8D4" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading periods...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#0C1A22" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ────────────────────────────────────────── */}
        <LinearGradient
          colors={["#0C1A22", "#1B3A50", "#2A6080"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.headerGradient}
        >
          <SafeAreaView style={styles.headerContent}>
            <View style={styles.headerIcon}>
              <Ionicons name="calendar" size={28} color="#F5D800" />
            </View>
            <View style={styles.headerTextContainer}>
              <View style={styles.headerRow}>
                <Text style={styles.headerTitle}>Attendance Period</Text>
                {activeCount > 0 && (
                  <View style={styles.headerBadge}>
                    <Text style={styles.headerBadgeText}>
                      {activeCount} of {totalSchools} active
                    </Text>
                  </View>
                )}
              </View>
              <Text style={styles.headerDescription}>
                Set the attendance tracking period for each school independently.
                The monthly register is only available after a period is configured; dates outside the period cannot be marked.
              </Text>
            </View>
          </SafeAreaView>

          {/* Stats */}
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{totalSchools}</Text>
              <Text style={styles.statLabel}>Total Schools</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{activeCount}</Text>
              <Text style={styles.statLabel}>Active Periods</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{totalSchools - activeCount}</Text>
              <Text style={styles.statLabel}>No Custom Period</Text>
            </View>
          </View>
        </LinearGradient>

        {/* ── Info Banner ──────────────────────────────────── */}
        <View style={styles.infoBanner}>
          <Ionicons name="information-circle" size={20} color="#5BB8D4" />
          <Text style={styles.infoText}>
            <Text style={{ fontWeight: "700" }}>How it works:</Text> When you set a period for a school, its Student Attendance module will show records within that date range instead of the current month. Leave blank to use the default monthly view. Changes take effect immediately across all users of that school.
          </Text>
        </View>

        {/* ── School Cards ─────────────────────────────────── */}
        <View style={styles.cardsGrid}>
          {SCHOOLS.map((school) => renderSchoolCard(school))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  center: {
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },

  // ── Header ──────────────────────────────────────────────
  headerGradient: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  headerContent: {
    flexDirection: "row",
    gap: 16,
  },
  headerIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: "rgba(245,216,0,0.15)",
    borderWidth: 2,
    borderColor: "rgba(245,216,0,0.35)",
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#fff",
    fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
  },
  headerBadge: {
    backgroundColor: "rgba(245,216,0,0.18)",
    borderWidth: 1,
    borderColor: "rgba(245,216,0,0.35)",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  headerBadgeText: {
    color: "#F5D800",
    fontSize: 11,
    fontWeight: "700",
  },
  headerDescription: {
    color: "rgba(255,255,255,0.65)",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
  },

  statsRow: {
    flexDirection: "row",
    gap: 24,
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.10)",
  },
  statItem: {
    minWidth: 80,
  },
  statValue: {
    fontSize: 22,
    fontWeight: "800",
    color: "#F5D800",
  },
  statLabel: {
    fontSize: 11,
    color: "rgba(255,255,255,0.50)",
    marginTop: 2,
    letterSpacing: 0.4,
  },

  // ── Info Banner ─────────────────────────────────────────
  infoBanner: {
    backgroundColor: "rgba(91,184,212,0.08)",
    borderWidth: 1,
    borderColor: "rgba(91,184,212,0.22)",
    borderRadius: 12,
    padding: 12,
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  infoText: {
    flex: 1,
    fontSize: 13,
    color: "#1B3A50",
    lineHeight: 20,
  },

  // ── Cards Grid ──────────────────────────────────────────
  cardsGrid: {
    gap: 16,
  },

  // ── Card ────────────────────────────────────────────────
  card: {
    borderRadius: 20,
    backgroundColor: "#fff",
    borderWidth: 1.5,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  cardHeader: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.22)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.30)",
  },
  headerText: {
    flex: 1,
  },
  schoolName: {
    fontSize: 15,
    fontWeight: "800",
    color: "#fff",
  },
  schoolSubtitle: {
    fontSize: 11,
    color: "rgba(255,255,255,0.78)",
    marginTop: 2,
  },
  activeChip: {
    backgroundColor: "rgba(255,255,255,0.22)",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
  },
  activeChipText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
  },

  cardBody: {
    padding: 16,
  },
  currentPeriodBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 16,
  },
  currentPeriodText: {
    fontSize: 13,
    color: "#1B3A50",
    fontWeight: "600",
    flex: 1,
  },

  dateRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 8,
  },
  dateInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  dateLabel: {
    fontSize: 11,
    color: "#64748B",
    marginBottom: 2,
    fontWeight: "500",
  },
  dateValue: {
    fontSize: 14,
    color: "#94A3B8",
  },

  validationError: {
    fontSize: 12,
    color: "#C0381A",
    fontWeight: "600",
    marginBottom: 8,
  },

  actionRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
  },
  applyButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1B3A50",
  },
  applyButtonDisabled: {
    backgroundColor: "rgba(0,0,0,0.08)",
  },
  applyButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 13,
  },
  resetButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(192,56,26,0.40)",
    backgroundColor: "transparent",
  },
  resetButtonDisabled: {
    opacity: 0.6,
  },
  resetButtonText: {
    color: "#C0381A",
    fontWeight: "600",
    fontSize: 13,
  },
});
