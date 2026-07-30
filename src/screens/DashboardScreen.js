// =============api intigrate code =====


// import React, { useState, useEffect, useCallback } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   // SafeAreaView,
//   StatusBar,
//   ScrollView,
//   TouchableOpacity,
//   Modal,
//   FlatList,
//   ActivityIndicator,
//   RefreshControl,
// } from "react-native";
// import { Ionicons, MaterialIcons, FontAwesome5 } from "@expo/vector-icons";
// import { SafeAreaView } from "react-native-safe-area-context";
// import {API_URL} from "@env"

// // -------------------- API BASE --------------------
// const API_BASE =  "http://10.254.24.169:5001";

// // -------------------- HELPER FUNCTIONS --------------------
// const formatDate = (dateStr) => {
//   if (!dateStr) return { day: "--", month: "---" };
//   const d = new Date(dateStr);
//   return {
//     day: d.getDate().toString().padStart(2, "0"),
//     month: d.toLocaleString("default", { month: "short" }).toUpperCase(),
//   };
// };

// const getInitials = (firstName, lastName) => {
//   if (!firstName) return "?";
//   return (firstName[0] + (lastName ? lastName[0] : "")).toUpperCase();
// };

// // -------------------- MAIN COMPONENT --------------------
// export default function DashboardScreen({ navigation }) {
//   // ---------- STATE ----------
//   const [sessions, setSessions] = useState([]);
//   const [selectedSession, setSelectedSession] = useState(null);
//   const [sessionModalVisible, setSessionModalVisible] = useState(false);

//   const [schools, setSchools] = useState([]);
//   const [students, setStudents] = useState([]);
//   const [events, setEvents] = useState([]);
//   const [feeStats, setFeeStats] = useState({
//     total_expected: 0,
//     collected: 0,
//     pending: 0,
//     receipt_count: 0,
//     collection_rate: 0,
//   });

//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);

//   // ---------- FETCH DATA ----------
//   const fetchData = useCallback(async () => {
//     setLoading(true);
//     try {
//       // 1. Sessions
//       const sessionsRes = await fetch(`${API_URL}/sessions`);
//       const sessionsData = await sessionsRes.json();
//       setSessions(sessionsData);
//       if (sessionsData.length > 0 && !selectedSession) {
//         setSelectedSession(sessionsData[0]); // default to first
//       }

//       // 2. Schools
//       const schoolsRes = await fetch(`${API_URL}/schools`);
//       const schoolsData = await schoolsRes.json();
//       setSchools(schoolsData);

//       // 3. Students (for performance overview)
//       const studentsRes = await fetch(`${API_URL}/students`);
//       const studentsData = await studentsRes.json();
//       setStudents(studentsData);

//       // 4. Events
//       const eventsRes = await fetch(`${API_URL}/events`);
//       const eventsData = await eventsRes.json();
//       setEvents(eventsData);

//       // 5. Fee collection stats
//       const feeRes = await fetch(`${API_URL}/receipts/collection-stats`);
//       const feeData = await feeRes.json();
//       setFeeStats(feeData);
//     } catch (error) {
//       console.error("Error fetching dashboard data:", error);
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [selectedSession]);

//   useEffect(() => {
//     fetchData();
//   }, []);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchData();
//   };

//   // ---------- HELPERS FOR SCHOOL CARDS ----------
//   const getSchoolIcon = (schoolId) => {
//     const map = {
//       1: "happy-outline",
//       2: "book-outline",
//       3: "school-outline",
//       4: "business-outline",
//     };
//     return map[schoolId] || "school-outline";
//   };

//   const getSchoolColor = (schoolId) => {
//     const map = {
//       1: "#ff8ba7",
//       2: "#7cc6f2",
//       3: "#d5b400",
//       4: "#2f8f6b",
//     };
//     return map[schoolId] || "#355070";
//   };

//   // ---------- RENDER SESSION DROPDOWN ----------
//   const renderSessionSelector = () => (
//     <TouchableOpacity
//       style={styles.sessionSelector}
//       onPress={() => setSessionModalVisible(true)}
//     >
//       <Text style={styles.sessionText}>
//         {selectedSession
//           ? `${selectedSession.start_year}–${selectedSession.end_year}`
//           : "Select Session"}
//       </Text>
//       <Ionicons name="chevron-down" size={18} color="#355070" />
//     </TouchableOpacity>
//   );

//   // ---------- RENDER SCHOOL CARDS ----------
//   const renderSchoolCards = () => {
//     if (schools.length === 0)
//       return <Text style={styles.emptyText}>No schools found</Text>;

//     return schools.map((school) => {
//       const color = getSchoolColor(school.school_id);
//       const icon = getSchoolIcon(school.school_id);
//       return (
//         <TouchableOpacity
//           key={school.school_id}
//           style={[styles.schoolCard, { borderTopColor: color }]}
//           activeOpacity={0.85}
//           onPress={() => {
//             // Navigate to school module if needed
//              navigation.navigate("PrePrimaryModule");
//           }}
//         >
//           <View style={[styles.iconCircle, { backgroundColor: `${color}20` }]}>
//             <Ionicons name={icon} size={28} color={color} />
//           </View>
//           <Text style={styles.schoolTitle}>{school.name}</Text>
//           <Text style={styles.schoolSubtitle}>{school.subtitle}</Text>
//           <Ionicons
//             name="chevron-forward-outline"
//             size={22}
//             color="#355070"
//             style={{ marginTop: 10 }}
//           />
//         </TouchableOpacity>
//       );
//     });
//   };

//   // ---------- RENDER PERFORMANCE OVERVIEW ----------
//   const renderPerformance = () => {
//     const header = (
//       <View style={styles.performanceHeader}>
//         <Text style={styles.performanceTitle}>Student Performance Overview</Text>
//         {/* <Text style={styles.performanceSub}>
//           Top attendance this month –{" "}
//           {selectedSession
//             ? `${selectedSession.start_year}–${selectedSession.end_year}`
//             : "----"}
//         </Text> */}
//       </View>
//     );

//     if (students.length === 0) {
//       return (
//         <View style={styles.sectionCard}>
//           {header}
//           <View style={styles.performanceTable}>
//             <View style={styles.performanceRow}>
//               <Text style={[styles.performanceCell, styles.headerCell]}>
//                 STUDENT
//               </Text>
//               <Text style={[styles.performanceCell, styles.headerCell]}>
//                 CLASS
//               </Text>
//               <Text style={[styles.performanceCell, styles.headerCell]}>
//                 ATTEND.
//               </Text>
//               <Text style={[styles.performanceCell, styles.headerCell]}>
//                 SCORE
//               </Text>
//             </View>
//             <Text style={styles.noDataText}>No student data available</Text>
//           </View>
//         </View>
//       );
//     }

//     // Show top 5 students (or all) - we need to compute attendance and score.
//     // Since API doesn't provide attendance/score, we'll show placeholders.
//     const displayStudents = students.slice(0, 5);
//     return (
//       <View style={styles.sectionCard}>
//         {header}
//         <View style={styles.performanceTable}>
//           <View style={styles.performanceRow}>
//             <Text style={[styles.performanceCell, styles.headerCell]}>
//               STUDENT
//             </Text>
//             <Text style={[styles.performanceCell, styles.headerCell]}>
//               CLASS
//             </Text>
//             <Text style={[styles.performanceCell, styles.headerCell]}>
//               ATTEND.
//             </Text>
//             <Text style={[styles.performanceCell, styles.headerCell]}>
//               SCORE
//             </Text>
//           </View>
//           {displayStudents.map((student) => (
//             <View key={student.student_id} style={styles.performanceRow}>
//               <Text style={styles.performanceCell}>
//                 {student.first_name} {student.last_name || ""}
//               </Text>
//               <Text style={styles.performanceCell}>
//                 {student.class_id || "N/A"}
//               </Text>
//               <Text style={styles.performanceCell}>--</Text>
//               <Text style={styles.performanceCell}>--</Text>
//             </View>
//           ))}
//         </View>
//       </View>
//     );
//   };

//   // ---------- RENDER EVENTS ----------
//   const renderEvents = () => {
//     if (events.length === 0)
//       return (
//         <View style={styles.sectionCard}>
//           <Text style={styles.sectionTitle}>Notices & Upcoming Events</Text>
//           <Text style={styles.noDataText}>No events</Text>
//         </View>
//       );

//     return (
//       <View style={styles.sectionCard}>
//         <Text style={styles.sectionTitle}>Notices & Upcoming Events</Text>
//         {events.map((event) => {
//           const { day, month } = formatDate(event.start_date);
//           return (
//             <View key={event.event_id} style={styles.eventRow}>
//               <View style={styles.dateBox}>
//                 <Text style={styles.dateDay}>{day}</Text>
//                 <Text style={styles.dateMonth}>{month}</Text>
//               </View>
//               <View style={{ flex: 1 }}>
//                 <Text style={styles.eventTitle}>{event.title}</Text>
//                 <Text style={styles.eventSchool}>
//                   {event.school_name || "School"}
//                 </Text>
//               </View>
//               <View style={styles.holidayBadge}>
//                 <Text style={styles.holidayText}>
//                   {event.event_type || "Event"}
//                 </Text>
//               </View>
//             </View>
//           );
//         })}
//       </View>
//     );
//   };

//   // ---------- RENDER FEE SUMMARY ----------
//   const renderFeeSummary = () => {
//     const {
//       total_expected = 0,
//       collected = 0,
//       pending = 0,
//       receipt_count = 0,
//       collection_rate = 0,
//     } = feeStats;

//     return (
//       <View style={styles.sectionCard}>
//         <Text style={styles.sectionTitle}>Fee Summary</Text>
//         <Text style={styles.feeSub}>All Time Collection</Text>
//         <View style={styles.feeRow}>
//           <Text style={styles.feeLabel}>Total Expected</Text>
//           <Text style={styles.feeValue}>{total_expected}</Text>
//         </View>
//         <View style={styles.feeRow}>
//           <Text style={styles.feeLabel}>Collected</Text>
//           <Text style={styles.feeValue}>{collected}</Text>
//         </View>
//         <View style={styles.feeRow}>
//           <Text style={styles.feeLabel}>Pending</Text>
//           <Text style={styles.feeValue}>{pending}</Text>
//         </View>
//         <View style={styles.feeRow}>
//           <Text style={styles.feeLabel}>Receipts Issued</Text>
//           <Text style={styles.feeValue}>{receipt_count}</Text>
//         </View>
//         <View style={styles.feeRow}>
//           <Text style={styles.feeLabel}>Collection Rate</Text>
//           <Text style={styles.feeValue}>{collection_rate}%</Text>
//         </View>
//       </View>
//     );
//   };

//   // ---------- RENDER QUICK ACTIONS ----------
//   const renderQuickActions = () => {
//     const actions = [
//       { icon: "person-add", label: "Add Student", color: "#7cc6f2" },
//       { icon: "document-text", label: "Issue Documents", color: "#d5b400" },
//       { icon: "cash", label: "Record Fee", color: "#2f8f6b" },
//       { icon: "exit", label: "Issue Gate Pass", color: "#f28b30" },
//       { icon: "download", label: "Export Students", color: "#355070" },
//     ];

//     return (
//       <View style={styles.sectionCard}>
//         <Text style={styles.sectionTitle}>Quick Actions</Text>
//         <Text style={styles.quickSub}>ERP Modules</Text>
//         <View style={styles.quickGrid}>
//           {actions.map((action, idx) => (
//             <TouchableOpacity key={idx} style={styles.quickItem}>
//               <View
//                 style={[styles.quickIcon, { backgroundColor: `${action.color}20` }]}
//               >
//                 <Ionicons name={action.icon} size={24} color={action.color} />
//               </View>
//               <Text style={styles.quickLabel}>{action.label}</Text>
//             </TouchableOpacity>
//           ))}
//         </View>
//       </View>
//     );
//   };

//   // ---------- RENDER LOADING ----------
//   if (loading) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#355070" />
//         <Text style={{ marginTop: 20, color: "#6b7280" }}>Loading dashboard...</Text>
//       </SafeAreaView>
//     );
//   }

//   // ---------- MAIN RENDER ----------
//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

//       {/* HEADER */}
//       <View style={styles.header}>
//         <View style={styles.headerLeft}>
//           <TouchableOpacity
//             activeOpacity={0.7}
//             onPress={() => navigation.openDrawer()}
//             style={styles.menuButton}
//           >
//             <Ionicons name="menu" size={30} color="#071828" />
//           </TouchableOpacity>
//           <View>
//             <Text style={styles.headerTitle}>SFS Primary School</Text>
//             <Text style={styles.headerSub}>
//               SFS School ERP • {selectedSession ? `${selectedSession.start_year}–${selectedSession.end_year}` : "----"} • Sapere Aude
//             </Text>
//           </View>
//         </View>
//         <View style={styles.headerRight}>
//           <TouchableOpacity>
//             <Ionicons name="notifications-outline" size={24} color="#111" />
//           </TouchableOpacity>
//           <View style={styles.avatar}>
//             <Text style={styles.avatarText}>HV</Text>
//           </View>
//         </View>
//       </View>

//       {/* SESSION SELECTOR */}
//       <View style={styles.sessionBar}>{renderSessionSelector()}</View>

//       {/* MAIN CONTENT */}
//       <ScrollView
//         style={styles.content}
//         showsVerticalScrollIndicator={false}
//         refreshControl={
//           <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
//         }
//       >
//         {/* SCHOOL CARDS */}
//         <View style={styles.grid}>{renderSchoolCards()}</View>

//         {/* PERFORMANCE OVERVIEW */}
//         {renderPerformance()}

//         {/* EVENTS */}
//         {renderEvents()}

//         {/* FEE SUMMARY */}
//         {renderFeeSummary()}

//         {/* QUICK ACTIONS */}
//         {renderQuickActions()}

//         <View style={{ height: 40 }} />
//       </ScrollView>

//       {/* SESSION SELECTOR MODAL */}
//       <Modal
//         visible={sessionModalVisible}
//         transparent
//         animationType="slide"
//         onRequestClose={() => setSessionModalVisible(false)}
//       >
//         <TouchableOpacity
//           style={styles.modalOverlay}
//           activeOpacity={1}
//           onPress={() => setSessionModalVisible(false)}
//         >
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>Select Academic Year</Text>
//             <FlatList
//               data={sessions}
//               keyExtractor={(item) => item.session_id.toString()}
//               renderItem={({ item }) => (
//                 <TouchableOpacity
//                   style={styles.modalItem}
//                   onPress={() => {
//                     setSelectedSession(item);
//                     setSessionModalVisible(false);
//                   }}
//                 >
//                   <Text style={styles.modalItemText}>
//                     {item.start_year}–{item.end_year}
//                   </Text>
//                   {selectedSession?.session_id === item.session_id && (
//                     <Ionicons name="checkmark-circle" size={24} color="#355070" />
//                   )}
//                 </TouchableOpacity>
//               )}
//             />
//           </View>
//         </TouchableOpacity>
//       </Modal>
//     </SafeAreaView>
//   );
// }

// // -------------------- STYLES --------------------
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#f4f7fb",
//   },
//   center: {
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   header: {
//     backgroundColor: "#fff",
//     paddingHorizontal: 18,
//     paddingVertical: 16,
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     elevation: 2,
//   },
//   headerLeft: {
//     flexDirection: "row",
//     alignItems: "center",
//     flex: 1,
//   },
//   menuButton: {
//     marginRight: 14,
//   },
//   headerTitle: {
//     fontSize: 24,
//     fontWeight: "700",
//     color: "#111",
//   },
//   headerSub: {
//     color: "#6b7280",
//     marginTop: 2,
//     fontSize: 12,
//   },
//   headerRight: {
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
//     marginLeft: 16,
//   },
//   avatarText: {
//     color: "#fff",
//     fontWeight: "700",
//   },

//   sessionBar: {
//     backgroundColor: "#fff",
//     paddingHorizontal: 18,
//     paddingVertical: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: "#e5e7eb",
//   },
//   sessionSelector: {
//     flexDirection: "row",
//     alignItems: "center",
//     alignSelf: "flex-start",
//     paddingVertical: 6,
//     paddingHorizontal: 12,
//     backgroundColor: "#f0f2f5",
//     borderRadius: 20,
//   },
//   sessionText: {
//     fontWeight: "600",
//     color: "#355070",
//     marginRight: 6,
//   },

//   content: {
//     flex: 1,
//     padding: 16,
//   },
//   grid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     justifyContent: "space-between",
//   },
//   schoolCard: {
//     width: "48%",
//     backgroundColor: "#fff",
//     borderRadius: 18,
//     padding: 18,
//     marginBottom: 16,
//     borderTopWidth: 4,
//     elevation: 2,
//     alignItems: "center",
//   },
//   iconCircle: {
//     width: 64,
//     height: 64,
//     borderRadius: 32,
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: 16,
//   },
//   schoolTitle: {
//     textAlign: "center",
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#111827",
//   },
//   schoolSubtitle: {
//     textAlign: "center",
//     color: "#6b7280",
//     marginTop: 8,
//     fontSize: 13,
//     lineHeight: 18,
//   },
//   sectionCard: {
//     backgroundColor: "#fff",
//     borderRadius: 18,
//     padding: 18,
//     marginBottom: 18,
//     elevation: 2,
//   },
//   sectionTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#111827",
//     marginBottom: 4,
//   },
//   noDataText: {
//     textAlign: "center",
//     color: "#9ca3af",
//     marginTop: 20,
//     marginBottom: 10,
//     fontSize: 16,
//   },
//   emptyText: {
//     textAlign: "center",
//     color: "#6b7280",
//     marginVertical: 20,
//     width: "100%",
//   },

//   // Performance
//   performanceHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 12,
//   },
//   performanceTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#111827",
//   },
//   performanceSub: {
//     fontSize: 12,
//     color: "#6b7280",
//   },
//   performanceTable: {
//     marginTop: 8,
//   },
//   performanceRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     paddingVertical: 10,
//     borderBottomWidth: 1,
//     borderBottomColor: "#f0f0f0",
//   },
//   performanceCell: {
//     flex: 1,
//     fontSize: 14,
//     color: "#111827",
//     textAlign: "center",
//   },
//   headerCell: {
//     fontWeight: "700",
//     color: "#6b7280",
//     fontSize: 13,
//   },

//   // Events
//   eventRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginTop: 18,
//   },
//   dateBox: {
//     width: 58,
//     height: 58,
//     borderRadius: 29,
//     backgroundColor: "#eef5fb",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 14,
//   },
//   dateDay: {
//     fontSize: 20,
//     fontWeight: "700",
//   },
//   dateMonth: {
//     fontSize: 11,
//     color: "#6b7280",
//   },
//   eventTitle: {
//     fontWeight: "700",
//     fontSize: 16,
//     color: "#111827",
//   },
//   eventSchool: {
//     fontSize: 12,
//     color: "#4a8db9",
//     marginTop: 4,
//   },
//   holidayBadge: {
//     backgroundColor: "#d46b36",
//     paddingHorizontal: 12,
//     paddingVertical: 5,
//     borderRadius: 20,
//   },
//   holidayText: {
//     color: "#fff",
//     fontSize: 12,
//     fontWeight: "600",
//   },

//   // Fee Summary
//   feeSub: {
//     color: "#6b7280",
//     marginBottom: 12,
//     fontSize: 14,
//   },
//   feeRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     paddingVertical: 6,
//     borderBottomWidth: 1,
//     borderBottomColor: "#f0f0f0",
//   },
//   feeLabel: {
//     fontSize: 15,
//     color: "#4b5563",
//   },
//   feeValue: {
//     fontSize: 15,
//     fontWeight: "600",
//     color: "#111827",
//   },

//   // Quick Actions
//   quickSub: {
//     color: "#6b7280",
//     marginBottom: 12,
//     fontSize: 14,
//   },
//   quickGrid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     justifyContent: "space-between",
//   },
//   quickItem: {
//     width: "18%", // 5 items per row
//     alignItems: "center",
//     marginVertical: 8,
//   },
//   quickIcon: {
//     width: 48,
//     height: 48,
//     borderRadius: 24,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   quickLabel: {
//     fontSize: 10,
//     textAlign: "center",
//     marginTop: 6,
//     color: "#4b5563",
//   },

//   // Modal
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   modalContent: {
//     backgroundColor: "#fff",
//     borderRadius: 20,
//     padding: 20,
//     width: "80%",
//     maxHeight: "60%",
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     marginBottom: 16,
//     textAlign: "center",
//     color: "#111827",
//   },
//   modalItem: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingVertical: 14,
//     borderBottomWidth: 1,
//     borderBottomColor: "#f0f0f0",
//   },
//   modalItemText: {
//     fontSize: 16,
//     color: "#111827",
//   },
// });

// ===============



// // screens/DashboardScreen.js
// import React, { useState, useEffect, useCallback } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   SafeAreaView,
//   StatusBar,
//   ScrollView,
//   TouchableOpacity,
//   Modal,
//   FlatList,
//   ActivityIndicator,
//   RefreshControl,
//   Dimensions,
// } from "react-native";
// import { Ionicons, MaterialIcons, FontAwesome5 } from "@expo/vector-icons";
// import { LinearGradient } from "expo-linear-gradient";
// import { API_URL } from "@env";

// const { width } = Dimensions.get("window");
// const isTablet = width > 768;

// // ─── Helpers ──────────────────────────────────────────────
// const formatDate = (dateStr) => {
//   if (!dateStr) return { day: "--", month: "---" };
//   const d = new Date(dateStr);
//   return {
//     day: d.getDate().toString().padStart(2, "0"),
//     month: d.toLocaleString("default", { month: "short" }).toUpperCase(),
//   };
// };

// const getInitials = (firstName, lastName) => {
//   if (!firstName) return "?";
//   return (firstName[0] + (lastName ? lastName[0] : "")).toUpperCase();
// };

// const fmtINR = (amount) => {
//   const n = parseFloat(amount || 0);
//   if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
//   if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
//   if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
//   return `₹${n.toLocaleString("en-IN")}`;
// };

// const SCHOOL_ICONS = [
//   { icon: "happy-outline", gradient: ["#FF9A8B", "#FF6A88"], color: "#FF6A88" },
//   { icon: "book-outline", gradient: ["#A8DBEE", "#5BB8D4"], color: "#5BB8D4" },
//   { icon: "school-outline", gradient: ["#F5D800", "#C9A800"], color: "#C9A800" },
//   { icon: "business-outline", gradient: ["#2E7D60", "#1A4A3A"], color: "#2E7D60" },
// ];

// const QUICK_ACTIONS = [
//   { icon: "person-add", label: "Add Student", color: "#7cc6f2", screen: "AddStudent" },
//   { icon: "document-text", label: "Issue Documents", color: "#d5b400", screen: "Documents" },
//   { icon: "send", label: "Send Circular", color: "#f28b30", screen: "Circulars" },
//   { icon: "calendar", label: "Create Timetable", color: "#5BB8D4", screen: "Timetable" },
//   { icon: "cash", label: "Record Fee", color: "#2f8f6b", screen: "FeeManagement" },
//   { icon: "calendar", label: "Set Holiday", color: "#C9A800", screen: "Calendar" },
//   { icon: "refresh", label: "New Session", color: "#355070", screen: "SessionManagement" },
//   { icon: "exit", label: "Issue Gate Pass", color: "#C0381A", screen: "GatePass" },
//   { icon: "download", label: "Export Students", color: "#1B3A50", screen: "Students" },
// ];

// // ─── Stat Card Component ──────────────────────────────────
// const StatCard = ({ icon, title, value, sub, color, trend, trendUp }) => {
//   const colors = {
//     blue: { bg: "rgba(91,184,212,0.14)", iconColor: "#5BB8D4", borderColor: "#5BB8D4" },
//     gold: { bg: "rgba(201,168,0,0.14)", iconColor: "#C9A800", borderColor: "#C9A800" },
//     green: { bg: "rgba(26,74,58,0.12)", iconColor: "#1A4A3A", borderColor: "#2E7D60" },
//     amber: { bg: "rgba(232,123,30,0.12)", iconColor: "#E87B1E", borderColor: "#E87B1E" },
//   };
//   const c = colors[color] || colors.blue;

//   return (
//     <View style={[styles.statCard, { borderTopColor: c.borderColor }]}>
//       <View style={styles.statHeader}>
//         <View style={[styles.statIcon, { backgroundColor: c.bg }]}>
//           <Ionicons name={icon} size={22} color={c.iconColor} />
//         </View>
//         {trend && (
//           <View style={[styles.trendChip, trendUp ? styles.trendUp : styles.trendDown]}>
//             <Ionicons name={trendUp ? "trending-up" : "trending-down"} size={12} color={trendUp ? "#1A4A3A" : "#C0381A"} />
//             <Text style={[styles.trendText, trendUp ? styles.trendUpText : styles.trendDownText]}>
//               {trend}
//             </Text>
//           </View>
//         )}
//       </View>
//       <Text style={styles.statValue}>{value}</Text>
//       <Text style={styles.statTitle}>{title}</Text>
//       <View style={styles.statDivider} />
//       <Text style={styles.statSub}>{sub}</Text>
//     </View>
//   );
// };

// // ─── Status Chip Component ──────────────────────────────
// const StatusChip = ({ status }) => {
//   const colors = {
//     Present: { bg: "#E8F5E9", text: "#2E7D60" },
//     Absent: { bg: "#FEEBEA", text: "#C0381A" },
//     Late: { bg: "#FFF3E0", text: "#E65100" },
//   };
//   const c = colors[status] || colors.Present;
//   return (
//     <View style={[styles.statusChip, { backgroundColor: c.bg }]}>
//       <Text style={[styles.statusChipText, { color: c.text }]}>{status}</Text>
//     </View>
//   );
// };

// // ─── Main Component ──────────────────────────────────────
// export default function DashboardScreen({ navigation }) {
//   // ─── State ──────────────────────────────────────────────
//   const [sessions, setSessions] = useState([]);
//   const [selectedSession, setSelectedSession] = useState(null);
//   const [sessionModalVisible, setSessionModalVisible] = useState(false);

//   const [schools, setSchools] = useState([]);
//   const [students, setStudents] = useState([]);
//   const [staffList, setStaffList] = useState([]);
//   const [events, setEvents] = useState([]);
//   const [feeStats, setFeeStats] = useState({
//     total_expected: 0,
//     collected: 0,
//     pending: 0,
//     receipt_count: 0,
//     collection_rate: 0,
//   });
//   const [attendanceSummary, setAttendanceSummary] = useState(null);

//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);

//   // ─── Fetch Data ──────────────────────────────────────────
//   const fetchData = useCallback(async () => {
//     setLoading(true);
//     try {
//       // 1. Sessions
//       const sessionsRes = await fetch(`${API_URL}/sessions`);
//       const sessionsData = await sessionsRes.json();
//       setSessions(sessionsData);
//       if (sessionsData.length > 0 && !selectedSession) {
//         setSelectedSession(sessionsData[0]);
//       }

//       // 2. Schools
//       const schoolsRes = await fetch(`${API_URL}/schools`);
//       const schoolsData = await schoolsRes.json();
//       setSchools(schoolsData);

//       // 3. Students
//       const studentsRes = await fetch(`${API_URL}/students`);
//       const studentsData = await studentsRes.json();
//       setStudents(studentsData);

//       // 4. Staff
//       const staffRes = await fetch(`${API_URL}/staff`);
//       const staffData = await staffRes.json();
//       setStaffList(staffData);

//       // 5. Events
//       const eventsRes = await fetch(`${API_URL}/events`);
//       const eventsData = await eventsRes.json();
//       // Filter to today and upcoming events
//       const today = new Date().toISOString().split("T")[0];
//       const upcoming = eventsData.filter(
//         (ev) => ev.end_date >= today || ev.start_date >= today
//       );
//       setEvents(upcoming.slice(0, 5));

//       // 6. Fee collection stats
//       const feeRes = await fetch(`${API_URL}/receipts/collection-stats`);
//       const feeData = await feeRes.json();
//       setFeeStats(feeData);

//       // 7. Attendance summary
//       const now = new Date();
//       const month = now.getMonth() + 1;
//       const year = now.getFullYear();
//       const attRes = await fetch(`${API_URL}/attendance/summary?month=${month}&year=${year}`);
//       const attData = await attRes.json();
//       setAttendanceSummary(attData);

//     } catch (error) {
//       console.error("Error fetching dashboard data:", error);
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [selectedSession]);

//   useEffect(() => {
//     fetchData();
//   }, []);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchData();
//   };

//   // ─── Helpers ─────────────────────────────────────────────
//   const getSchoolIcon = (schoolId) => {
//     const map = {
//       1: "happy-outline",
//       2: "book-outline",
//       3: "school-outline",
//       4: "business-outline",
//     };
//     return map[schoolId] || "school-outline";
//   };

//   const getSchoolColor = (schoolId) => {
//     const map = {
//       1: "#FF6A88",
//       2: "#5BB8D4",
//       3: "#C9A800",
//       4: "#2E7D60",
//     };
//     return map[schoolId] || "#355070";
//   };

//   const getSchoolGradient = (schoolId) => {
//     const map = {
//       1: ["#FF9A8B", "#FF6A88"],
//       2: ["#A8DBEE", "#5BB8D4"],
//       3: ["#F5D800", "#C9A800"],
//       4: ["#2E7D60", "#1A4A3A"],
//     };
//     return map[schoolId] || ["#5BB8D4", "#2E86C1"];
//   };

//   // ─── Render Session Selector ────────────────────────────
//   const renderSessionSelector = () => (
//     <TouchableOpacity
//       style={styles.sessionSelector}
//       onPress={() => setSessionModalVisible(true)}
//     >
//       <Text style={styles.sessionText}>
//         {selectedSession
//           ? `${selectedSession.start_year}–${selectedSession.end_year}`
//           : "Select Session"}
//       </Text>
//       <Ionicons name="chevron-down" size={18} color="#355070" />
//     </TouchableOpacity>
//   );

//   // ─── Render School Cards ────────────────────────────────
//   const renderSchoolCards = () => {
//     if (schools.length === 0) return null;

//     return (
//       <View style={styles.schoolGrid}>
//         {schools.map((school, index) => {
//           const color = getSchoolColor(school.school_id);
//           const icon = getSchoolIcon(school.school_id);
//           const gradient = getSchoolGradient(school.school_id);
//           const cfg = SCHOOL_ICONS[index] || SCHOOL_ICONS[0];

//           return (
//             <TouchableOpacity
//               key={school.school_id}
//               style={styles.schoolCard}
//               activeOpacity={0.85}
//               onPress={() => {
//                 // Navigate to school module
//                 navigation.navigate("PrePrimaryModule");
//               }}
//             >
//               <LinearGradient
//                 colors={gradient}
//                 style={styles.schoolCardGradient}
//                 start={{ x: 0, y: 0 }}
//                 end={{ x: 1, y: 1 }}
//               >
//                 <View style={[styles.schoolIconContainer, { backgroundColor: `${color}25` }]}>
//                   <Ionicons name={icon} size={32} color="#fff" />
//                 </View>
//                 <Text style={styles.schoolCardName}>{school.name}</Text>
//                 <Text style={styles.schoolCardSubtitle}>{school.subtitle}</Text>
//                 <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.6)" />
//               </LinearGradient>
//             </TouchableOpacity>
//           );
//         })}
//       </View>
//     );
//   };

//   // ─── Render Performance Overview ────────────────────────
//   const renderPerformance = () => {
//     const displayStudents = students.slice(0, 6);

//     return (
//       <View style={styles.sectionCard}>
//         <View style={styles.sectionHeader}>
//           <Text style={styles.sectionTitle}>Student Performance Overview</Text>
//           <Text style={styles.sectionSub}>
//             Top attendance this month —{" "}
//             {selectedSession
//               ? `${selectedSession.start_year}–${selectedSession.end_year}`
//               : "----"}
//           </Text>
//         </View>

//         <View style={styles.tableHeader}>
//           <Text style={[styles.tableCell, styles.tableHeaderCell, { flex: 2 }]}>Student</Text>
//           <Text style={[styles.tableCell, styles.tableHeaderCell, { flex: 1 }]}>Class</Text>
//           <Text style={[styles.tableCell, styles.tableHeaderCell, { flex: 1 }]}>Attend.</Text>
//           <Text style={[styles.tableCell, styles.tableHeaderCell, { flex: 1 }]}>Score</Text>
//         </View>

//         {displayStudents.length === 0 ? (
//           <Text style={styles.noDataText}>No student data available</Text>
//         ) : (
//           displayStudents.map((student, index) => (
//             <View key={student.student_id || index} style={styles.tableRow}>
//               <View style={[styles.tableCell, { flex: 2, flexDirection: "row", alignItems: "center", gap: 8 }]}>
//                 <View style={[styles.avatar, { backgroundColor: `hsl(${index * 60}, 70%, 50%)` }]}>
//                   <Text style={styles.avatarText}>
//                     {getInitials(student.first_name, student.last_name)}
//                   </Text>
//                 </View>
//                 <View>
//                   <Text style={styles.studentName}>
//                     {student.first_name} {student.last_name || ""}
//                   </Text>
//                   <Text style={styles.studentRoll}>Roll #{student.roll_number || "N/A"}</Text>
//                 </View>
//               </View>
//               <Text style={[styles.tableCell, { flex: 1 }]}>
//                 {student.class_id || "N/A"}
//               </Text>
//               <Text style={[styles.tableCell, { flex: 1, fontWeight: "700" }]}>
//                 {student.attendance || "--"}
//               </Text>
//               <Text style={[styles.tableCell, { flex: 1 }]}>
//                 {student.score || "--"}
//               </Text>
//             </View>
//           ))
//         )}
//       </View>
//     );
//   };

//   // ─── Render Events ──────────────────────────────────────
//   const renderEvents = () => {
//     return (
//       <View style={styles.sectionCard}>
//         <View style={styles.sectionHeader}>
//           <Text style={styles.sectionTitle}>Notices & Upcoming Events</Text>
//           <Text style={styles.sectionSub}>
//             {new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
//           </Text>
//         </View>

//         {events.length === 0 ? (
//           <Text style={styles.noDataText}>No upcoming events</Text>
//         ) : (
//           events.map((event, index) => {
//             const { day, month } = formatDate(event.start_date);
//             const isHoliday = event.event_type === "Holiday";
//             return (
//               <View key={event.event_id || index} style={styles.eventItem}>
//                 <View style={[styles.eventDateBox, isHoliday && styles.eventDateBoxHoliday]}>
//                   <Text style={styles.eventDay}>{day}</Text>
//                   <Text style={styles.eventMonth}>{month}</Text>
//                 </View>
//                 <View style={styles.eventContent}>
//                   <Text style={styles.eventTitle}>{event.title}</Text>
//                   <Text style={styles.eventSchool}>{event.school_name || "All Schools"}</Text>
//                   <Text style={styles.eventDesc} numberOfLines={1}>
//                     {event.description || ""}
//                   </Text>
//                 </View>
//                 <View style={[styles.eventBadge, isHoliday ? styles.eventBadgeHoliday : styles.eventBadgeEvent]}>
//                   <Text style={[styles.eventBadgeText, isHoliday ? styles.eventBadgeTextHoliday : styles.eventBadgeTextEvent]}>
//                     {event.event_type || "Event"}
//                   </Text>
//                 </View>
//               </View>
//             );
//           })
//         )}
//       </View>
//     );
//   };

//   // ─── Render Fee Summary ─────────────────────────────────
//   const renderFeeSummary = () => {
//     const feeRows = [
//       { label: "Total Expected", value: fmtINR(feeStats.total_expected), color: "#0C1A22" },
//       { label: "Collected", value: fmtINR(feeStats.collected), color: "#2E7D60" },
//       { label: "Pending", value: fmtINR(feeStats.pending), color: "#C0381A" },
//       { label: "Receipts Issued", value: String(feeStats.receipt_count), color: "#E87B1E" },
//     ];

//     return (
//       <View style={styles.sectionCard}>
//         <View style={styles.sectionHeader}>
//           <Text style={styles.sectionTitle}>Fee Summary</Text>
//           <Text style={styles.sectionSub}>All Time Collection</Text>
//         </View>

//         {feeRows.map((row, index) => (
//           <View key={index} style={styles.feeRow}>
//             <Text style={styles.feeLabel}>{row.label}</Text>
//             <Text style={[styles.feeValue, { color: row.color }]}>{row.value}</Text>
//           </View>
//         ))}

//         <View style={styles.collectionRateContainer}>
//           <View style={styles.collectionRateHeader}>
//             <Text style={styles.collectionRateLabel}>Collection Rate</Text>
//             <Text style={styles.collectionRateValue}>{feeStats.collection_rate}%</Text>
//           </View>
//           <View style={styles.progressBar}>
//             <View
//               style={[
//                 styles.progressFill,
//                 { width: `${Math.min(feeStats.collection_rate, 100)}%` },
//               ]}
//             />
//           </View>
//         </View>
//       </View>
//     );
//   };

//   // ─── Render Quick Actions ──────────────────────────────
//   const renderQuickActions = () => {
//     return (
//       <View style={styles.sectionCard}>
//         <View style={styles.sectionHeader}>
//           <Text style={styles.sectionTitle}>Quick Actions</Text>
//           <Text style={styles.sectionSub}>ERP Modules</Text>
//         </View>

//         <View style={styles.quickGrid}>
//           {QUICK_ACTIONS.map((action, idx) => (
//             <TouchableOpacity
//               key={idx}
//               style={styles.quickItem}
//               onPress={() => {
//                 if (action.screen) {
//                   navigation.navigate(action.screen);
//                 }
//               }}
//             >
//               <View style={[styles.quickIcon, { backgroundColor: `${action.color}20` }]}>
//                 <Ionicons name={action.icon} size={24} color={action.color} />
//               </View>
//               <Text style={styles.quickLabel}>{action.label}</Text>
//             </TouchableOpacity>
//           ))}
//         </View>
//       </View>
//     );
//   };

//   // ─── Render Stats Row ───────────────────────────────────
//   const renderStats = () => {
//     const stats = [
//       {
//         icon: "school-outline",
//         title: "Total Students",
//         value: students.length.toLocaleString(),
//         sub: `Active students: ${students.length.toLocaleString()}`,
//         color: "blue",
//       },
//       {
//         icon: "people-outline",
//         title: "Total Staff",
//         value: staffList.length.toLocaleString(),
//         sub: "Active staff",
//         color: "gold",
//         trend: "+2",
//         trendUp: true,
//       },
//       {
//         icon: "cash-outline",
//         title: "Fees Collected (This Session)",
//         value: fmtINR(feeStats.collected),
//         sub: `Pending: ${fmtINR(feeStats.pending)} · Receipts: ${feeStats.receipt_count}`,
//         color: "green",
//         trend: `${feeStats.collection_rate}%`,
//         trendUp: feeStats.collection_rate >= 50,
//       },
//       {
//         icon: "trophy-outline",
//         title: "Attendance This Month",
//         value: attendanceSummary?.percentage != null ? `${attendanceSummary.percentage}%` : "--",
//         sub: attendanceSummary?.total_count > 0
//           ? `${attendanceSummary.present_count.toLocaleString()} present of ${attendanceSummary.total_count.toLocaleString()} records`
//           : "No attendance data yet",
//         color: "amber",
//         trend: attendanceSummary?.percentage >= 75 ? "Good" : "Needs Improvement",
//         trendUp: attendanceSummary?.percentage >= 75,
//       },
//     ];

//     return (
//       <View style={styles.statsGrid}>
//         {stats.map((stat, index) => (
//           <StatCard key={index} {...stat} />
//         ))}
//       </View>
//     );
//   };

//   // ─── Loading State ──────────────────────────────────────
//   if (loading) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#355070" />
//         <Text style={{ marginTop: 20, color: "#6b7280" }}>Loading dashboard...</Text>
//       </SafeAreaView>
//     );
//   }

//   // ─── Main Render ────────────────────────────────────────
//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

//       {/* Header */}
//       <View style={styles.header}>
//         <View style={styles.headerLeft}>
//           <TouchableOpacity
//             activeOpacity={0.7}
//             onPress={() => navigation.openDrawer()}
//             style={styles.menuButton}
//           >
//             <Ionicons name="menu" size={30} color="#071828" />
//           </TouchableOpacity>
//           <View>
//             <Text style={styles.headerTitle}>SFS Primary School</Text>
//             <Text style={styles.headerSub}>
//               SFS School ERP • {selectedSession ? `${selectedSession.start_year}–${selectedSession.end_year}` : "----"} • Sapere Aude
//             </Text>
//           </View>
//         </View>
//         <View style={styles.headerRight}>
//           <TouchableOpacity>
//             <Ionicons name="notifications-outline" size={24} color="#111" />
//           </TouchableOpacity>
//           <View style={styles.avatar}>
//             <Text style={styles.avatarText}>HV</Text>
//           </View>
//         </View>
//       </View>

//       {/* Session Selector */}
//       <View style={styles.sessionBar}>{renderSessionSelector()}</View>

//       {/* Main Content */}
//       <ScrollView
//         style={styles.content}
//         showsVerticalScrollIndicator={false}
//         refreshControl={
//           <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
//         }
//       >
//         {/* School Cards */}
//         {renderSchoolCards()}

//         {/* Stats Cards */}
//         {renderStats()}

//         {/* Performance Overview */}
//         {renderPerformance()}

//         {/* Events */}
//         {renderEvents()}

//         {/* Fee Summary */}
//         {renderFeeSummary()}

//         {/* Quick Actions */}
//         {renderQuickActions()}

//         <View style={{ height: 40 }} />
//       </ScrollView>

//       {/* Session Selector Modal */}
//       <Modal
//         visible={sessionModalVisible}
//         transparent
//         animationType="slide"
//         onRequestClose={() => setSessionModalVisible(false)}
//       >
//         <TouchableOpacity
//           style={styles.modalOverlay}
//           activeOpacity={1}
//           onPress={() => setSessionModalVisible(false)}
//         >
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>Select Academic Year</Text>
//             <FlatList
//               data={sessions}
//               keyExtractor={(item) => item.session_id.toString()}
//               renderItem={({ item }) => (
//                 <TouchableOpacity
//                   style={styles.modalItem}
//                   onPress={() => {
//                     setSelectedSession(item);
//                     setSessionModalVisible(false);
//                   }}
//                 >
//                   <Text style={styles.modalItemText}>
//                     {item.start_year}–{item.end_year}
//                   </Text>
//                   {selectedSession?.session_id === item.session_id && (
//                     <Ionicons name="checkmark-circle" size={24} color="#355070" />
//                   )}
//                 </TouchableOpacity>
//               )}
//             />
//           </View>
//         </TouchableOpacity>
//       </Modal>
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
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   header: {
//     backgroundColor: "#fff",
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     elevation: 2,
//   },
//   headerLeft: {
//     flexDirection: "row",
//     alignItems: "center",
//     flex: 1,
//   },
//   menuButton: {
//     marginRight: 12,
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#111",
//   },
//   headerSub: {
//     color: "#6b7280",
//     marginTop: 2,
//     fontSize: 11,
//   },
//   headerRight: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   avatar: {
//     width: 38,
//     height: 38,
//     borderRadius: 19,
//     backgroundColor: "#355070",
//     justifyContent: "center",
//     alignItems: "center",
//     marginLeft: 12,
//   },
//   avatarText: {
//     color: "#fff",
//     fontWeight: "700",
//   },

//   sessionBar: {
//     backgroundColor: "#fff",
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: "#e5e7eb",
//   },
//   sessionSelector: {
//     flexDirection: "row",
//     alignItems: "center",
//     alignSelf: "flex-start",
//     paddingVertical: 6,
//     paddingHorizontal: 12,
//     backgroundColor: "#f0f2f5",
//     borderRadius: 20,
//   },
//   sessionText: {
//     fontWeight: "600",
//     color: "#355070",
//     marginRight: 6,
//     fontSize: 13,
//   },

//   content: {
//     flex: 1,
//     padding: 14,
//   },

//   // School Cards
//   schoolGrid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     justifyContent: "space-between",
//     marginBottom: 14,
//   },
//   schoolCard: {
//     width: isTablet ? "23%" : "48%",
//     marginBottom: 12,
//     borderRadius: 16,
//     overflow: "hidden",
//     elevation: 3,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//   },
//   schoolCardGradient: {
//     padding: 16,
//     alignItems: "center",
//     minHeight: 140,
//     justifyContent: "center",
//   },
//   schoolIconContainer: {
//     width: 56,
//     height: 56,
//     borderRadius: 28,
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: 10,
//   },
//   schoolCardName: {
//     color: "#fff",
//     fontSize: 14,
//     fontWeight: "700",
//     textAlign: "center",
//   },
//   schoolCardSubtitle: {
//     color: "rgba(255,255,255,0.8)",
//     fontSize: 11,
//     textAlign: "center",
//     marginTop: 2,
//   },

//   // Stats
//   statsGrid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     justifyContent: "space-between",
//     marginBottom: 14,
//   },
//   statCard: {
//     width: isTablet ? "23%" : "48%",
//     backgroundColor: "#fff",
//     borderRadius: 14,
//     padding: 14,
//     marginBottom: 12,
//     borderTopWidth: 3,
//     elevation: 2,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.05,
//     shadowRadius: 2,
//   },
//   statHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 8,
//   },
//   statIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 10,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   statValue: {
//     fontSize: 22,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   statTitle: {
//     fontSize: 13,
//     color: "#3A6A80",
//     marginTop: 2,
//   },
//   statDivider: {
//     height: 1,
//     backgroundColor: "#E2E8F0",
//     marginVertical: 8,
//   },
//   statSub: {
//     fontSize: 11,
//     color: "#5A7A96",
//   },
//   trendChip: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 8,
//     paddingVertical: 3,
//     borderRadius: 12,
//     gap: 3,
//   },
//   trendUp: {
//     backgroundColor: "rgba(26,74,58,0.10)",
//   },
//   trendDown: {
//     backgroundColor: "rgba(192,56,26,0.10)",
//   },
//   trendText: {
//     fontSize: 10,
//     fontWeight: "600",
//   },
//   trendUpText: {
//     color: "#1A4A3A",
//   },
//   trendDownText: {
//     color: "#C0381A",
//   },

//   // Section Card
//   sectionCard: {
//     backgroundColor: "#fff",
//     borderRadius: 14,
//     padding: 14,
//     marginBottom: 14,
//     elevation: 2,
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.05,
//     shadowRadius: 2,
//   },
//   sectionHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 10,
//   },
//   sectionTitle: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#111827",
//   },
//   sectionSub: {
//     fontSize: 11,
//     color: "#6b7280",
//   },

//   // Table
//   tableHeader: {
//     flexDirection: "row",
//     backgroundColor: "#E6F5FB",
//     paddingVertical: 8,
//     paddingHorizontal: 10,
//     borderRadius: 8,
//     marginBottom: 4,
//   },
//   tableHeaderCell: {
//     fontWeight: "700",
//     color: "#3A6A80",
//     fontSize: 11,
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   tableCell: {
//     fontSize: 12,
//     color: "#0C1A22",
//     textAlign: "center",
//   },
//   tableRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 8,
//     paddingHorizontal: 10,
//     borderBottomWidth: 1,
//     borderBottomColor: "#f0f0f0",
//   },
//   avatar: {
//     width: 28,
//     height: 28,
//     borderRadius: 14,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   avatarText: {
//     color: "#fff",
//     fontSize: 10,
//     fontWeight: "700",
//   },
//   studentName: {
//     fontSize: 12,
//     fontWeight: "500",
//     color: "#0C1A22",
//   },
//   studentRoll: {
//     fontSize: 10,
//     color: "#5A7A96",
//   },

//   // Events
//   eventItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 10,
//     borderBottomWidth: 1,
//     borderBottomColor: "#f0f0f0",
//   },
//   eventDateBox: {
//     width: 50,
//     height: 50,
//     borderRadius: 25,
//     backgroundColor: "#EEF5FB",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 12,
//     borderWidth: 1,
//     borderColor: "#C2E8F2",
//   },
//   eventDateBoxHoliday: {
//     backgroundColor: "#FEEBEA",
//     borderColor: "#F5C6CB",
//   },
//   eventDay: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   eventMonth: {
//     fontSize: 9,
//     fontWeight: "600",
//     color: "#5A7A96",
//     textTransform: "uppercase",
//   },
//   eventContent: {
//     flex: 1,
//   },
//   eventTitle: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   eventSchool: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#5BB8D4",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   eventDesc: {
//     fontSize: 11,
//     color: "#5A7A96",
//     marginTop: 2,
//   },
//   eventBadge: {
//     paddingHorizontal: 8,
//     paddingVertical: 3,
//     borderRadius: 12,
//     marginLeft: 8,
//   },
//   eventBadgeHoliday: {
//     backgroundColor: "#FEEBEA",
//   },
//   eventBadgeEvent: {
//     backgroundColor: "#E8F5E9",
//   },
//   eventBadgeText: {
//     fontSize: 9,
//     fontWeight: "700",
//   },
//   eventBadgeTextHoliday: {
//     color: "#C0381A",
//   },
//   eventBadgeTextEvent: {
//     color: "#2E7D60",
//   },

//   // Fee Summary
//   feeRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     paddingVertical: 6,
//     borderBottomWidth: 1,
//     borderBottomColor: "#f0f0f0",
//   },
//   feeLabel: {
//     fontSize: 13,
//     color: "#4b5563",
//   },
//   feeValue: {
//     fontSize: 13,
//     fontWeight: "600",
//   },
//   collectionRateContainer: {
//     marginTop: 10,
//   },
//   collectionRateHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginBottom: 4,
//   },
//   collectionRateLabel: {
//     fontSize: 13,
//     color: "#4b5563",
//   },
//   collectionRateValue: {
//     fontSize: 13,
//     fontWeight: "700",
//     color: "#2E7D60",
//   },
//   progressBar: {
//     height: 6,
//     backgroundColor: "#DDF0F8",
//     borderRadius: 3,
//     overflow: "hidden",
//   },
//   progressFill: {
//     height: "100%",
//     backgroundColor: "#2E7D60",
//     borderRadius: 3,
//   },

//   // Quick Actions
//   quickGrid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     justifyContent: "space-between",
//   },
//   quickItem: {
//     width: isTablet ? "10%" : "18%",
//     alignItems: "center",
//     marginVertical: 6,
//   },
//   quickIcon: {
//     width: 44,
//     height: 44,
//     borderRadius: 22,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   quickLabel: {
//     fontSize: 9,
//     textAlign: "center",
//     marginTop: 4,
//     color: "#4b5563",
//   },

//   // Status Chip
//   statusChip: {
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     borderRadius: 12,
//     alignSelf: "flex-start",
//   },
//   statusChipText: {
//     fontSize: 10,
//     fontWeight: "700",
//   },

//   noDataText: {
//     textAlign: "center",
//     color: "#9ca3af",
//     paddingVertical: 16,
//     fontSize: 14,
//   },

//   // Modal
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   modalContent: {
//     backgroundColor: "#fff",
//     borderRadius: 20,
//     padding: 20,
//     width: "80%",
//     maxHeight: "60%",
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     marginBottom: 16,
//     textAlign: "center",
//     color: "#111827",
//   },
//   modalItem: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingVertical: 14,
//     borderBottomWidth: 1,
//     borderBottomColor: "#f0f0f0",
//   },
//   modalItemText: {
//     fontSize: 16,
//     color: "#111827",
//   },
// });

// =================


// screens/DashboardScreen.js
import React, { useState, useEffect, useCallback,useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  Modal,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
} from "react-native";
import { Ionicons, MaterialIcons, FontAwesome5 } from "@expo/vector-icons";
import { API_URL } from "@env";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthContext } from "../context/AuthContext";   // <-- add this

console.log(API_URL)

const { width } = Dimensions.get("window");
const isTablet = width > 768;

// ─── Helpers ──────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return { day: "--", month: "---" };
  const d = new Date(dateStr);
  return {
    day: d.getDate().toString().padStart(2, "0"),
    month: d.toLocaleString("default", { month: "short" }).toUpperCase(),
  };
};

const getInitials = (firstName, lastName) => {
  if (!firstName) return "?";
  return (firstName[0] + (lastName ? lastName[0] : "")).toUpperCase();
};

const fmtINR = (amount) => {
  const n = parseFloat(amount || 0);
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n.toLocaleString("en-IN")}`;
};

const QUICK_ACTIONS = [
  { icon: "person-add", label: "Add Student", color: "#7cc6f2" },
  { icon: "document-text", label: "Issue Documents", color: "#d5b400" },
  { icon: "send", label: "Send Circular", color: "#f28b30" },
  { icon: "calendar", label: "Create Timetable", color: "#5BB8D4" },
  { icon: "cash", label: "Record Fee", color: "#2f8f6b" },
  { icon: "calendar", label: "Set Holiday", color: "#C9A800" },
  { icon: "refresh", label: "New Session", color: "#355070" },
  { icon: "exit", label: "Issue Gate Pass", color: "#C0381A" },
  { icon: "download", label: "Export Students", color: "#1B3A50" },
];

// ─── Stat Card Component ──────────────────────────────────
const StatCard = ({ icon, title, value, sub, color, trend, trendUp }) => {
  const colors = {
    blue: { bg: "rgba(91,184,212,0.14)", iconColor: "#5BB8D4", borderColor: "#5BB8D4" },
    gold: { bg: "rgba(201,168,0,0.14)", iconColor: "#C9A800", borderColor: "#C9A800" },
    green: { bg: "rgba(26,74,58,0.12)", iconColor: "#1A4A3A", borderColor: "#2E7D60" },
    amber: { bg: "rgba(232,123,30,0.12)", iconColor: "#E87B1E", borderColor: "#E87B1E" },
  };
  const c = colors[color] || colors.blue;

  return (
    <View style={[styles.statCard, { borderTopColor: c.borderColor }]}>
      <View style={styles.statHeader}>
        <View style={[styles.statIcon, { backgroundColor: c.bg }]}>
          <Ionicons name={icon} size={22} color={c.iconColor} />
        </View>
        {trend && (
          <View style={[styles.trendChip, trendUp ? styles.trendUp : styles.trendDown]}>
            <Ionicons name={trendUp ? "trending-up" : "trending-down"} size={12} color={trendUp ? "#1A4A3A" : "#C0381A"} />
            <Text style={[styles.trendText, trendUp ? styles.trendUpText : styles.trendDownText]}>
              {trend}
            </Text>
          </View>
        )}
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
      <View style={styles.statDivider} />
      <Text style={styles.statSub}>{sub}</Text>
    </View>
  );
};

// ─── Main Component ──────────────────────────────────────
export default function DashboardScreen({ navigation }) {
  // ─── State ──────────────────────────────────────────────
    const { userData } = useContext(AuthContext);   // <-- add this
    const role = userData?.role;
  const assignedSchoolIds = userData?.assigned_school_ids || [];
  const clerkSchoolIds = userData?.clerk_school_ids || [];
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [sessionModalVisible, setSessionModalVisible] = useState(false);

  const [schools, setSchools] = useState([]);
  const [students, setStudents] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [events, setEvents] = useState([]);
  const [feeStats, setFeeStats] = useState({
    total_expected: 0,
    collected: 0,
    pending: 0,
    receipt_count: 0,
    collection_rate: 0,
  });
  const [attendanceSummary, setAttendanceSummary] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchSchools = useCallback(async () => {
  try {
    const response = await fetch(`${API_URL}/schools`);
    let allSchools = await response.json();

    // Filter schools based on role
    if (['OFFICE_ADMIN', 'HEAD_MASTER', 'HEAD_MINISTER', 'VICE_PRINCIPAL', 'SUPERVISOR'].includes(role)) {
      // Show only assigned schools
      allSchools = allSchools.filter(s => assignedSchoolIds.includes(s.school_id));
    } else if (role === 'CLERK' && clerkSchoolIds.length > 1) {
      allSchools = allSchools.filter(s => clerkSchoolIds.includes(s.school_id));
    }
    // For ADMIN or other roles, show all schools

    setSchools(allSchools);
  } catch (error) {
    console.error("Error fetching schools:", error);
  }
}, [role, assignedSchoolIds, clerkSchoolIds]);

  // ─── Fetch Data ──────────────────────────────────────────
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Sessions
      const sessionsRes = await fetch(`${API_URL}/sessions`);
      const sessionsData = await sessionsRes.json();
      setSessions(sessionsData);
      if (sessionsData.length > 0 && !selectedSession) {
        setSelectedSession(sessionsData[0]);
      }

      // 2. Schools
      // const schoolsRes = await fetch(`${API_URL}/schools`);
      // const schoolsData = await schoolsRes.json();
      // setSchools(schoolsData);
      await fetchSchools();

      // 3. Students
      const studentsRes = await fetch(`${API_URL}/students`);
      const studentsData = await studentsRes.json();
      setStudents(studentsData);

      // 4. Staff
      const staffRes = await fetch(`${API_URL}/staff`);
      const staffData = await staffRes.json();
      setStaffList(staffData);

      // 5. Events
      const eventsRes = await fetch(`${API_URL}/events`);
      const eventsData = await eventsRes.json();
      const today = new Date().toISOString().split("T")[0];
      const upcoming = eventsData.filter(
        (ev) => ev.end_date >= today || ev.start_date >= today
      );
      setEvents(upcoming.slice(0, 5));

      // 6. Fee collection stats
      const feeRes = await fetch(`${API_URL}/receipts/collection-stats`);
      const feeData = await feeRes.json();
      setFeeStats(feeData);

      // 7. Attendance summary
      const now = new Date();
      const month = now.getMonth() + 1;
      const year = now.getFullYear();
      const attRes = await fetch(`${API_URL}/attendance/summary?month=${month}&year=${year}`);
      const attData = await attRes.json();
      setAttendanceSummary(attData);

    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedSession , fetchSchools]);

  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  // ─── Helpers ─────────────────────────────────────────────
  const getSchoolIcon = (schoolId) => {
    const map = {
      1: "happy-outline",
      2: "book-outline",
      3: "school-outline",
      4: "business-outline",
    };
    return map[schoolId] || "school-outline";
  };

  const getSchoolColor = (schoolId) => {
    const map = {
      1: "#ff8ba7",
      2: "#7cc6f2",
      3: "#d5b400",
      4: "#2f8f6b",
    };
    return map[schoolId] || "#355070";
  };

  // ─── Render Session Selector ────────────────────────────
  const renderSessionSelector = () => (
    <TouchableOpacity
      style={styles.sessionSelector}
      onPress={() => setSessionModalVisible(true)}
    >
      <Text style={styles.sessionText}>
        {selectedSession
          ? `${selectedSession.start_year}–${selectedSession.end_year}`
          : "Select Session"}
      </Text>
      <Ionicons name="chevron-down" size={18} color="#355070" />
    </TouchableOpacity>
  );

  // ─── Render School Cards (Original Design) ──────────────
  const renderSchoolCards = () => {
    if (schools.length === 0) return null;

    return (
      <View style={styles.schoolGrid}>
        {schools.map((school) => {
          const color = getSchoolColor(school.school_id);
          const icon = getSchoolIcon(school.school_id);
          return (

            <TouchableOpacity
              key={school.school_id}
              style={[styles.schoolCard, { borderTopColor: color }]}
              activeOpacity={0.85}
              onPress={() => {
                // console.log('🟢 Dashboard: Navigating to PrePrimaryModule with schoolId:', school.school_id);
                // console.log('🟢 School name:', school.name);

                // Pass schoolId as param when navigating to PrePrimaryModule
                navigation.navigate("PrePrimaryModule", {
                  screen: "PrePrimaryDashboard",
                  params: { schoolId: school.school_id }
                });
              }}
            >
              <View style={[styles.schoolIconContainer, { backgroundColor: `${color}20` }]}>
                <Ionicons name={icon} size={28} color={color} />
              </View>
              <Text style={styles.schoolCardName}>{school.name}</Text>
              <Text style={styles.schoolCardSubtitle}>{school.subtitle}</Text>
              <Ionicons name="chevron-forward" size={20} color="#355070" style={{ marginTop: 8 }} />
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  // ─── Render Performance Overview ────────────────────────
  const renderPerformance = () => {
    const displayStudents = students.slice(0, 6);

    return (
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Student Performance Overview</Text>
        </View>
        <Text style={styles.sectionSub}>
          Top attendance this month —{" "}
          {selectedSession
            ? `${selectedSession.start_year}–${selectedSession.end_year}`
            : "----"}
        </Text>

        <View style={styles.tableHeader}>
          <Text style={[styles.tableCell, styles.tableHeaderCell, { flex: 2.5 }]}>Student</Text>
          <Text style={[styles.tableCell, styles.tableHeaderCell, { flex: 1 }]}>Class</Text>
          <Text style={[styles.tableCell, styles.tableHeaderCell, { flex: 1 }]}>Attend.</Text>
          <Text style={[styles.tableCell, styles.tableHeaderCell, { flex: 1 }]}>Score</Text>
        </View>

        {displayStudents.length === 0 ? (
          <Text style={styles.noDataText}>No student data available</Text>
        ) : (
          displayStudents.map((student, index) => (
            <View key={student.student_id || index} style={styles.tableRow}>
              <View style={[styles.tableCell, { flex: 2.5, flexDirection: "row", alignItems: "center", gap: 8 }]}>
                <View style={[styles.avatar, { backgroundColor: `hsl(${index * 60}, 70%, 50%)` }]}>
                  <Text style={styles.avatarText}>
                    {getInitials(student.first_name, student.last_name)}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.studentName} numberOfLines={1}>
                    {student.first_name} {student.last_name || ""}
                  </Text>
                  <Text style={styles.studentRoll}>Roll #{student.roll_number || "N/A"}</Text>
                </View>
              </View>
              <Text style={[styles.tableCell, { flex: 1, textAlign: "center" }]}>
                {student.class_id || "N/A"}
              </Text>
              <Text style={[styles.tableCell, { flex: 1, textAlign: "center", fontWeight: "700" }]}>
                {student.attendance || "--"}
              </Text>
              <Text style={[styles.tableCell, { flex: 1, textAlign: "center" }]}>
                {student.score || "--"}
              </Text>
            </View>
          ))
        )}
      </View>
    );
  };

  // ─── Render Events ──────────────────────────────────────
  const renderEvents = () => {
    return (
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Notices & Upcoming Events</Text>
          <Text style={styles.sectionSub}>
            {new Date().toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
          </Text>
        </View>

        {events.length === 0 ? (
          <Text style={styles.noDataText}>No upcoming events</Text>
        ) : (
          events.map((event, index) => {
            const { day, month } = formatDate(event.start_date);
            const isHoliday = event.event_type === "Holiday";
            return (
              <View key={event.event_id || index} style={styles.eventItem}>
                <View style={[styles.eventDateBox, isHoliday && styles.eventDateBoxHoliday]}>
                  <Text style={styles.eventDay}>{day}</Text>
                  <Text style={styles.eventMonth}>{month}</Text>
                </View>
                <View style={styles.eventContent}>
                  <Text style={styles.eventTitle} numberOfLines={1}>{event.title}</Text>
                  <Text style={styles.eventSchool}>{event.school_name || "All Schools"}</Text>
                </View>
                <View style={[styles.eventBadge, isHoliday ? styles.eventBadgeHoliday : styles.eventBadgeEvent]}>
                  <Text style={[styles.eventBadgeText, isHoliday ? styles.eventBadgeTextHoliday : styles.eventBadgeTextEvent]}>
                    {event.event_type || "Event"}
                  </Text>
                </View>
              </View>
            );
          })
        )}
      </View>
    );
  };

  // ─── Render Fee Summary ─────────────────────────────────
  const renderFeeSummary = () => {
    const feeRows = [
      { label: "Total Expected", value: fmtINR(feeStats.total_expected), color: "#0C1A22" },
      { label: "Collected", value: fmtINR(feeStats.collected), color: "#2E7D60" },
      { label: "Pending", value: fmtINR(feeStats.pending), color: "#C0381A" },
      { label: "Receipts Issued", value: String(feeStats.receipt_count), color: "#E87B1E" },
    ];

    return (
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Fee Summary</Text>
          <Text style={styles.sectionSub}>All Time Collection</Text>
        </View>

        {feeRows.map((row, index) => (
          <View key={index} style={styles.feeRow}>
            <Text style={styles.feeLabel}>{row.label}</Text>
            <Text style={[styles.feeValue, { color: row.color }]}>{row.value}</Text>
          </View>
        ))}

        <View style={styles.collectionRateContainer}>
          <View style={styles.collectionRateHeader}>
            <Text style={styles.collectionRateLabel}>Collection Rate</Text>
            <Text style={styles.collectionRateValue}>{feeStats.collection_rate}%</Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.min(feeStats.collection_rate, 100)}%` },
              ]}
            />
          </View>
        </View>
      </View>
    );
  };

  // ─── Render Quick Actions ──────────────────────────────
  const renderQuickActions = () => {
    return (
      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <Text style={styles.sectionSub}>ERP Modules</Text>
        </View>

        <View style={styles.quickGrid}>
          {QUICK_ACTIONS.map((action, idx) => (
            <TouchableOpacity
              key={idx}
              style={styles.quickItem}
              onPress={() => {
                // Navigate to respective screen
              }}
            >
              <View style={[styles.quickIcon, { backgroundColor: `${action.color}20` }]}>
                <Ionicons name={action.icon} size={24} color={action.color} />
              </View>
              <Text style={styles.quickLabel}>{action.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  // ─── Render Stats Row ───────────────────────────────────
  const renderStats = () => {
    const stats = [
      {
        icon: "school-outline",
        title: "Total Students",
        value: students.length.toLocaleString(),
        sub: `Active students: ${students.length.toLocaleString()}`,
        color: "blue",
      },
      {
        icon: "people-outline",
        title: "Total Staff",
        // value: staffList.length.toLocaleString() || 0,
        sub: "Active staff",
        color: "gold",
        trend: "+2",
        trendUp: true,
      },
      {
        icon: "cash-outline",
        title: "Fees Collected (This Session)",
        value: fmtINR(feeStats.collected),
        sub: `Pending: ${fmtINR(feeStats.pending)} · Receipts: ${feeStats.receipt_count}`,
        color: "green",
        trend: `${feeStats.collection_rate}%`,
        trendUp: feeStats.collection_rate >= 50,
      },
      {
        icon: "trophy-outline",
        title: "Attendance This Month",
        value: attendanceSummary?.percentage != null ? `${attendanceSummary.percentage}%` : "--",
        sub: attendanceSummary?.total_count > 0
          ? `${attendanceSummary.present_count.toLocaleString()} present of ${attendanceSummary.total_count.toLocaleString()} records`
          : "No attendance data yet",
        color: "amber",
        trend: attendanceSummary?.percentage >= 75 ? "Good" : "Needs Improvement",
        trendUp: attendanceSummary?.percentage >= 75,
      },
    ];

    return (
      <View style={styles.statsGrid}>
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </View>
    );
  };

  // ─── Loading State ──────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#355070" />
        <Text style={{ marginTop: 20, color: "#6b7280" }}>Loading dashboard...</Text>
      </SafeAreaView>
    );
  }

  // ─── Main Render ────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => navigation.openDrawer()}
            style={styles.menuButton}
          >
            <Ionicons name="menu" size={30} color="#071828" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>SFS Primary School</Text>
            <Text style={styles.headerSub}>
              SFS School ERP • {selectedSession ? `${selectedSession.start_year}–${selectedSession.end_year}` : "----"} • Sapere Aude
            </Text>
          </View>
        </View>
        <View style={styles.headerRight}>
          <TouchableOpacity>
            <Ionicons name="notifications-outline" size={24} color="#111" />
          </TouchableOpacity>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>HV</Text>
          </View>
        </View>
      </View>

      {/* Session Selector */}
      <View style={styles.sessionBar}>{renderSessionSelector()}</View>

      {/* Main Content */}
      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* School Cards */}
        {renderSchoolCards()}

        {/* Stats Cards */}
        {renderStats()}

        {/* Performance Overview */}
        {renderPerformance()}

        {/* Events */}
        {renderEvents()}

        {/* Fee Summary */}
        {renderFeeSummary()}

        {/* Quick Actions */}
        {renderQuickActions()}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Session Selector Modal */}
      <Modal
        visible={sessionModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setSessionModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setSessionModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Academic Year</Text>
            <FlatList
              data={sessions}
              keyExtractor={(item) => item.session_id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    setSelectedSession(item);
                    setSessionModalVisible(false);
                  }}
                >
                  <Text style={styles.modalItemText}>
                    {item.start_year}–{item.end_year}
                  </Text>
                  {selectedSession?.session_id === item.session_id && (
                    <Ionicons name="checkmark-circle" size={24} color="#355070" />
                  )}
                </TouchableOpacity>
              )}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f7fb",
  },
  center: {
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 2,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  menuButton: {
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111",
  },
  headerSub: {
    color: "#6b7280",
    marginTop: 2,
    fontSize: 11,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#355070",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 12,
  },
  avatarText: {
    color: "#fff",
    fontWeight: "700",
  },

  sessionBar: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  sessionSelector: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: "#f0f2f5",
    borderRadius: 20,
  },
  sessionText: {
    fontWeight: "600",
    color: "#355070",
    marginRight: 6,
    fontSize: 13,
  },

  content: {
    flex: 1,
    padding: 14,
  },

  // School Cards (Original Design)
  schoolGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  schoolCard: {
    width: isTablet ? "23%" : "48%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderTopWidth: 4,
    elevation: 2,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  schoolIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  schoolCardName: {
    textAlign: "center",
    fontSize: 14,
    fontWeight: "700",
    color: "#111827",
  },
  schoolCardSubtitle: {
    textAlign: "center",
    color: "#6b7280",
    fontSize: 11,
    marginTop: 2,
  },

  // Stats
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  statCard: {
    width: isTablet ? "23%" : "48%",
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderTopWidth: 3,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  statHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  statValue: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0C1A22",
  },
  statTitle: {
    fontSize: 13,
    color: "#3A6A80",
    marginTop: 2,
  },
  statDivider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginVertical: 8,
  },
  statSub: {
    fontSize: 11,
    color: "#5A7A96",
  },
  trendChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    gap: 3,
  },
  trendUp: {
    backgroundColor: "rgba(26,74,58,0.10)",
  },
  trendDown: {
    backgroundColor: "rgba(192,56,26,0.10)",
  },
  trendText: {
    fontSize: 10,
    fontWeight: "600",
  },
  trendUpText: {
    color: "#1A4A3A",
  },
  trendDownText: {
    color: "#C0381A",
  },

  // Section Card
  sectionCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 14,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  sectionSub: {
    fontSize: 12,
    color: "#6b7280",
    marginBottom: 10,
  },

  // Table
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#E6F5FB",
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 8,
    marginBottom: 4,
  },
  tableHeaderCell: {
    fontWeight: "700",
    color: "#3A6A80",
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  tableCell: {
    fontSize: 12,
    color: "#0C1A22",
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
  },
  avatarText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
  },
  studentName: {
    fontSize: 12,
    fontWeight: "500",
    color: "#0C1A22",
  },
  studentRoll: {
    fontSize: 10,
    color: "#5A7A96",
  },

  // Events
  eventItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  eventDateBox: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#EEF5FB",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
    borderWidth: 1,
    borderColor: "#C2E8F2",
    flexShrink: 0,
  },
  eventDateBoxHoliday: {
    backgroundColor: "#FEEBEA",
    borderColor: "#F5C6CB",
  },
  eventDay: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
  },
  eventMonth: {
    fontSize: 8,
    fontWeight: "600",
    color: "#5A7A96",
    textTransform: "uppercase",
  },
  eventContent: {
    flex: 1,
    marginRight: 6,
  },
  eventTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0C1A22",
  },
  eventSchool: {
    fontSize: 9,
    fontWeight: "700",
    color: "#5BB8D4",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  eventBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    flexShrink: 0,
  },
  eventBadgeHoliday: {
    backgroundColor: "#FEEBEA",
  },
  eventBadgeEvent: {
    backgroundColor: "#E8F5E9",
  },
  eventBadgeText: {
    fontSize: 8,
    fontWeight: "700",
  },
  eventBadgeTextHoliday: {
    color: "#C0381A",
  },
  eventBadgeTextEvent: {
    color: "#2E7D60",
  },

  // Fee Summary
  feeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  feeLabel: {
    fontSize: 13,
    color: "#4b5563",
  },
  feeValue: {
    fontSize: 13,
    fontWeight: "600",
  },
  collectionRateContainer: {
    marginTop: 10,
  },
  collectionRateHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  collectionRateLabel: {
    fontSize: 13,
    color: "#4b5563",
  },
  collectionRateValue: {
    fontSize: 13,
    fontWeight: "700",
    color: "#2E7D60",
  },
  progressBar: {
    height: 6,
    backgroundColor: "#DDF0F8",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#2E7D60",
    borderRadius: 3,
  },

  // Quick Actions
  quickGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  quickItem: {
    width: isTablet ? "10%" : "18%",
    alignItems: "center",
    marginVertical: 6,
  },
  quickIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  quickLabel: {
    fontSize: 9,
    textAlign: "center",
    marginTop: 4,
    color: "#4b5563",
  },

  noDataText: {
    textAlign: "center",
    color: "#9ca3af",
    paddingVertical: 16,
    fontSize: 14,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
    width: "80%",
    maxHeight: "60%",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 16,
    textAlign: "center",
    color: "#111827",
  },
  modalItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  modalItemText: {
    fontSize: 16,
    color: "#111827",
  },
});

