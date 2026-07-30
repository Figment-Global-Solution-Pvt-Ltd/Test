// src/screens/PrePrimaryDashboard.js

// import React, { useContext } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   ScrollView,
//   Alert,
// } from "react-native";
// import {
//   Ionicons,
//   MaterialIcons,
// } from "@expo/vector-icons";
// import { AuthContext } from "../../context/AuthContext";
// import { SafeAreaView } from "react-native-safe-area-context";

// export default function PrePrimaryDashboard({ navigation }) {
//   const { userData } = useContext(AuthContext);

//   const stats = [
//     {
//       title: "Total Students",
//       value: "0",
//       color: "#7dc7f3",
//       icon: "school",
//       screen: "Students",
//     },
//     {
//       title: "Total Staff",
//       value: "4",
//       color: "#d5b400",
//       icon: "groups",
//       screen: "FacultyStaff",
//     },
//     {
//       title: "Fees Collected",
//       value: "₹0",
//       color: "#2d8a66",
//       icon: "payments",
//       screen: "FeeManagement",
//     },
//     {
//       title: "Overall Pass Rate",
//       value: "--",
//       color: "#ef7e2f",
//       icon: "emoji-events",
//       screen: "ResultsReportCards",
//     },
//   ];

//   const quickActions = [
//     { title: "Add Student", icon: "person-add-outline", screen: "Students" },
//     { title: "Issue Documents", icon: "document-text-outline", screen: "Students" },
//     { title: "Send Circular", icon: "mail-outline", screen: "Students" },
//     { title: "Report Card", icon: "bar-chart-outline", screen: "ResultsReportCards" },
//     { title: "Create Timetable", icon: "calendar-outline", screen: "Timetable" },
//     { title: "Record Fee", icon: "cash-outline", screen: "FeeManagement" },
//     { title: "Set Holiday", icon: "sunny-outline", screen: "LeaveManagement" },
//     { title: "New Session", icon: "refresh-outline", screen: "Classes" },
//     { title: "Issue Gate Pass", icon: "card-outline", screen: "Students" },
//     { title: "Open Ticket", icon: "ticket-outline", screen: "Students" },
//     { title: "Salary Calc.", icon: "calculator-outline", screen: "SalaryManagement" },
//     { title: "Export Data", icon: "download-outline", screen: "Students" },
//   ];

//   const handleQuickAction = (screenName) => {
//     try {
//       navigation.navigate(screenName);
//     } catch (error) {
//       Alert.alert('Info', 'This feature will be available soon');
//     }
//   };

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* HEADER */}
//       <View style={styles.header}>
//         <View style={styles.headerLeft}>

//             <TouchableOpacity onPress={() => navigation.openDrawer()}>
//           <Ionicons name="menu" size={30} color="#111" />
//         </TouchableOpacity>
    
//           <View style={{ marginLeft: 12 }}>
//             <Text style={styles.headerTitle}>SFS Pre-Primary School</Text>
//             <Text style={styles.headerSub}>
//               Welcome, {userData?.full_name || userData?.username || 'User'} · Academic Year 2026–2027
//             </Text>
//           </View>
//         </View>
//       {/* <TouchableOpacity onPress={() => navigation.goBack()}>
//             <Ionicons name="arrow-back" size={26} color="#111" />
//           </TouchableOpacity> */}

      
//       </View>

//       <ScrollView
//         showsVerticalScrollIndicator={false}
//         contentContainerStyle={{ padding: 16 }}
//       >
//         {/* STATS */}
//         <View style={styles.grid}>
//           {stats.map((item, index) => (
//             <TouchableOpacity
//               key={index}
//               style={[styles.card, { borderTopColor: item.color }]}
//               onPress={() => {
//                 try {
//                   navigation.navigate(item.screen);
//                 } catch (error) {
//                   // Screen not available yet
//                 }
//               }}
//               activeOpacity={0.8}
//             >
//               <View
//                 style={[
//                   styles.iconCircle,
//                   { backgroundColor: `${item.color}20` },
//                 ]}
//               >
//                 <MaterialIcons name={item.icon} size={22} color={item.color} />
//               </View>

//               <Text style={styles.cardValue}>{item.value}</Text>
//               <Text style={styles.cardTitle}>{item.title}</Text>

//               <View style={styles.line} />
//               <Text style={styles.subText}>Tap to view details</Text>
//             </TouchableOpacity>
//           ))}
//         </View>

//         {/* PERFORMANCE */}
//         <View style={styles.sectionCard}>
//           <View style={styles.sectionHeader}>
//             <Text style={styles.sectionTitle}>Student Performance Overview</Text>
//             <TouchableOpacity onPress={() => navigation.navigate("ResultsReportCards")}>
//               <Text style={styles.viewAll}>View All</Text>
//             </TouchableOpacity>
//           </View>

//           <View style={styles.emptyContainer}>
//             <MaterialIcons name="people-outline" size={48} color="#ccc" />
//             <Text style={styles.emptyText}>No student data available</Text>
//             <TouchableOpacity style={styles.addButton}>
//               <Text style={styles.addButtonText}>+ Add Students</Text>
//             </TouchableOpacity>
//           </View>
//         </View>

//         {/* EVENTS */}
//         <View style={styles.sectionCard}>
//           <Text style={styles.sectionTitle}>Notices & Upcoming Events</Text>

//           <View style={styles.eventRow}>
//             <View style={styles.dateCircle}>
//               <Text style={styles.day}>16</Text>
//               <Text style={styles.month}>MAY</Text>
//             </View>

//             <View style={{ flex: 1 }}>
//               <Text style={styles.eventTitle}>Holiday for primary schools</Text>
//               <Text style={styles.eventSchool}>
//                 ST. FRANCIS DE SALES PRE-PRIMARY SCHOOL
//               </Text>
//             </View>

//             <View style={styles.badge}>
//               <Text style={styles.badgeText}>Holiday</Text>
//             </View>
//           </View>

//           <View style={[styles.eventRow, { marginTop: 12 }]}>
//             <View style={styles.dateCircle}>
//               <Text style={styles.day}>05</Text>
//               <Text style={styles.month}>JUN</Text>
//             </View>

//             <View style={{ flex: 1 }}>
//               <Text style={styles.eventTitle}>World Environment Day</Text>
//               <Text style={styles.eventSchool}>
//                 ST. FRANCIS DE SALES PRE-PRIMARY SCHOOL
//               </Text>
//             </View>

//             <View style={[styles.badge, { backgroundColor: "#2d8a66" }]}>
//               <Text style={styles.badgeText}>Event</Text>
//             </View>
//           </View>
//         </View>

//         {/* QUICK ACTIONS */}
//         <View style={styles.sectionCard}>
//           <Text style={styles.sectionTitle}>Quick Actions</Text>

//           <View style={styles.quickGrid}>
//             {quickActions.map((item, index) => (
//               <TouchableOpacity
//                 key={index}
//                 style={styles.quickCard}
//                 onPress={() => handleQuickAction(item.screen)}
//                 activeOpacity={0.7}
//               >
//                 <Ionicons name={item.icon} size={22} color="#1b2b45" />
//                 <Text style={styles.quickText}>{item.title}</Text>
//               </TouchableOpacity>
//             ))}
//           </View>
//         </View>

//         <View style={{ height: 40 }} />
//       </ScrollView>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#f4f7fb",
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
//   },

//   card: {
//     width: "48%",
//     backgroundColor: "#fff",
//     borderRadius: 18,
//     padding: 18,
//     marginBottom: 16,
//     borderTopWidth: 4,
//     elevation: 2,
//   },

//   iconCircle: {
//     width: 52,
//     height: 52,
//     borderRadius: 26,
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: 18,
//   },

//   cardValue: {
//     fontSize: 34,
//     fontWeight: "700",
//     color: "#111827",
//   },

//   cardTitle: {
//     marginTop: 4,
//     color: "#355070",
//     fontSize: 15,
//   },

//   line: {
//     height: 1,
//     backgroundColor: "#e5e7eb",
//     marginVertical: 12,
//   },

//   subText: {
//     color: "#6b7280",
//     fontSize: 12,
//   },

//   sectionCard: {
//     backgroundColor: "#fff",
//     borderRadius: 18,
//     padding: 18,
//     marginBottom: 18,
//     elevation: 2,
//   },

//   sectionHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 14,
//   },

//   sectionTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#111827",
//     marginBottom: 14,
//   },

//   viewAll: {
//     color: "#355070",
//     fontWeight: "600",
//   },

//   emptyContainer: {
//     paddingVertical: 40,
//     alignItems: "center",
//   },

//   emptyText: {
//     color: "#6b7280",
//     marginTop: 10,
//   },

//   addButton: {
//     marginTop: 15,
//     backgroundColor: "#eef5fb",
//     paddingHorizontal: 20,
//     paddingVertical: 10,
//     borderRadius: 10,
//   },

//   addButtonText: {
//     color: "#1b2b45",
//     fontWeight: "600",
//   },

//   eventRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginTop: 8,
//   },

//   dateCircle: {
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     backgroundColor: "#eef5fb",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 14,
//   },

//   day: {
//     fontSize: 20,
//     fontWeight: "700",
//   },

//   month: {
//     fontSize: 11,
//     color: "#6b7280",
//   },

//   eventTitle: {
//     fontWeight: "700",
//     color: "#111827",
//   },

//   eventSchool: {
//     color: "#4a8db9",
//     marginTop: 4,
//     fontSize: 12,
//   },

//   badge: {
//     backgroundColor: "#d46b36",
//     paddingHorizontal: 12,
//     paddingVertical: 5,
//     borderRadius: 20,
//   },

//   badgeText: {
//     color: "#fff",
//     fontSize: 12,
//     fontWeight: "600",
//   },

//   quickGrid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     justifyContent: "space-between",
//   },

//   quickCard: {
//     width: "31%",
//     backgroundColor: "#eef5fb",
//     borderRadius: 18,
//     paddingVertical: 20,
//     alignItems: "center",
//     marginBottom: 14,
//   },

//   quickText: {
//     marginTop: 10,
//     fontSize: 11,
//     textAlign: "center",
//     color: "#1b2b45",
//     fontWeight: "500",
//   },
// });



// import React, { useState, useEffect, useCallback, useContext } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   TouchableOpacity,
//   ScrollView,
//   Alert,
//   ActivityIndicator,
//   RefreshControl,
// } from "react-native";
// import { Ionicons, MaterialIcons } from "@expo/vector-icons";
// import { AuthContext } from "../../context/AuthContext";
// import { SafeAreaView } from "react-native-safe-area-context";
// import {API_URL} from "@env"

// const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// export default function PrePrimaryDashboard({ navigation }) {
//   const { userData } = useContext(AuthContext);
//   const schoolId = 1; // hardcoded for demo, can be taken from user or route

//   // ─── State ──────────────────────────────────────────────
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [students, setStudents] = useState([]);
//   const [staffCount, setStaffCount] = useState(0);
//   const [feeStats, setFeeStats] = useState({ collected: 0, pending: 0, receipts: 0, rate: 0 });
//   const [events, setEvents] = useState([]);
//   const [totalStudents, setTotalStudents] = useState(0);

//   // ─── Fetch Data ──────────────────────────────────────────
//   const fetchDashboardData = useCallback(async () => {
//     setLoading(true);
//     try {
//       // 1. Students
//       const studentsRes = await fetch(`${API_URL}/students?school_id=${schoolId}`);
//       const studentsData = await studentsRes.json();
//       setStudents(Array.isArray(studentsData) ? studentsData : []);
//       setTotalStudents(studentsData.length);

//       // 2. Staff (filter by role != ADMIN and assigned school if needed)
//       const staffRes = await fetch(`${API_URL}/staff`);
//       const staffData = await staffRes.json();
//       // For simplicity, count all non-admin staff
//       const staffList = staffData.filter(s => s.role !== 'ADMIN');
//       setStaffCount(staffList.length);

//       // 3. Fee stats (if endpoint exists, else fallback)
//       try {
//         const feeRes = await fetch(`${API_URL}/receipts/collection-stats`);
//         const feeData = await feeRes.json();
//         setFeeStats({
//           collected: feeData.collected || 0,
//           pending: feeData.pending || 0,
//           receipts: feeData.receipt_count || 0,
//           rate: feeData.collection_rate || 0,
//         });
//       } catch {
//         // Fallback if endpoint not available
//         setFeeStats({ collected: 0, pending: 0, receipts: 0, rate: 0 });
//       }

//       // 4. Events (filter by school_id if needed)
//       const eventsRes = await fetch(`${API_URL}/events?school_id=${schoolId}`);
//       const eventsData = await eventsRes.json();
//       setEvents(Array.isArray(eventsData) ? eventsData : []);
//     } catch (error) {
//       console.error("Dashboard fetch error:", error);
//       Alert.alert("Error", "Failed to load dashboard data.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [schoolId]);

//   useEffect(() => {
//     fetchDashboardData();
//   }, [fetchDashboardData]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchDashboardData();
//   };

//   // ─── Quick Actions ──────────────────────────────────────
//   const quickActions = [
//     { title: "Add Student", icon: "person-add-outline", screen: "Students" },
//     { title: "Issue Documents", icon: "document-text-outline", screen: "Students" },
//     { title: "Send Circular", icon: "mail-outline", screen: "Students" },
//     { title: "Report Card", icon: "bar-chart-outline", screen: "ResultsReportCards" },
//     { title: "Create Timetable", icon: "calendar-outline", screen: "Timetable" },
//     { title: "Record Fee", icon: "cash-outline", screen: "FeeManagement" },
//     { title: "Set Holiday", icon: "sunny-outline", screen: "LeaveManagement" },
//     { title: "New Session", icon: "refresh-outline", screen: "Classes" },
//     { title: "Issue Gate Pass", icon: "card-outline", screen: "Students" },
//     { title: "Open Ticket", icon: "ticket-outline", screen: "Students" },
//     { title: "Salary Calc.", icon: "calculator-outline", screen: "SalaryManagement" },
//     { title: "Export Data", icon: "download-outline", screen: "Students" },
//   ];

//   const handleQuickAction = (screenName) => {
//     try {
//       navigation.navigate(screenName);
//     } catch (error) {
//       Alert.alert("Info", "This feature will be available soon");
//     }
//   };

//   // ─── Format events ──────────────────────────────────────
//   const formatEventDate = (dateStr) => {
//     if (!dateStr) return { day: "--", month: "---" };
//     const d = new Date(dateStr);
//     return {
//       day: d.getDate().toString().padStart(2, "0"),
//       month: d.toLocaleString("default", { month: "short" }).toUpperCase(),
//     };
//   };

//   // ─── Render ─────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#355070" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading dashboard...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* HEADER */}
//       <View style={styles.header}>
//         <View style={styles.headerLeft}>
//           <TouchableOpacity onPress={() => navigation.openDrawer()}>
//             <Ionicons name="menu" size={30} color="#111" />
//           </TouchableOpacity>
//           <View style={{ marginLeft: 12 }}>
//             <Text style={styles.headerTitle}>SFS Pre-Primary School</Text>
//             <Text style={styles.headerSub}>
//               Welcome, {userData?.full_name || userData?.username || "User"} · Academic Year 2026–2027
//             </Text>
//           </View>
//         </View>
//       </View>

//       <ScrollView
//         showsVerticalScrollIndicator={false}
//         contentContainerStyle={{ padding: 16 }}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//       >
//         {/* STATS CARDS */}
//         <View style={styles.grid}>
//           <TouchableOpacity
//             style={[styles.card, { borderTopColor: "#7dc7f3" }]}
//             onPress={() => navigation.navigate("Students")}
//             activeOpacity={0.8}
//           >
//             <View style={[styles.iconCircle, { backgroundColor: "#7dc7f320" }]}>
//               <MaterialIcons name="school" size={22} color="#7dc7f3" />
//             </View>
//             <Text style={styles.cardValue}>{totalStudents}</Text>
//             <Text style={styles.cardTitle}>Total Students</Text>
//             <View style={styles.line} />
//             <Text style={styles.subText}>Tap to view details</Text>
//           </TouchableOpacity>

//           <TouchableOpacity
//             style={[styles.card, { borderTopColor: "#d5b400" }]}
//             onPress={() => navigation.navigate("FacultyStaff")}
//             activeOpacity={0.8}
//           >
//             <View style={[styles.iconCircle, { backgroundColor: "#d5b40020" }]}>
//               <MaterialIcons name="groups" size={22} color="#d5b400" />
//             </View>
//             <Text style={styles.cardValue}>{staffCount}</Text>
//             <Text style={styles.cardTitle}>Total Staff</Text>
//             <View style={styles.line} />
//             <Text style={styles.subText}>Tap to view details</Text>
//           </TouchableOpacity>

//           <TouchableOpacity
//             style={[styles.card, { borderTopColor: "#2d8a66" }]}
//             onPress={() => navigation.navigate("FeeManagement")}
//             activeOpacity={0.8}
//           >
//             <View style={[styles.iconCircle, { backgroundColor: "#2d8a6620" }]}>
//               <MaterialIcons name="payments" size={22} color="#2d8a66" />
//             </View>
//             <Text style={styles.cardValue}>₹{(feeStats.collected / 1000).toFixed(1)}K</Text>
//             <Text style={styles.cardTitle}>Fees Collected</Text>
//             <View style={styles.line} />
//             <Text style={styles.subText}>Tap to view details</Text>
//           </TouchableOpacity>

//           <TouchableOpacity
//             style={[styles.card, { borderTopColor: "#ef7e2f" }]}
//             onPress={() => navigation.navigate("FeeManagement")}
//             activeOpacity={0.8}
//           >
//             <View style={[styles.iconCircle, { backgroundColor: "#ef7e2f20" }]}>
//               <MaterialIcons name="emoji-events" size={22} color="#ef7e2f" />
//             </View>
//             <Text style={styles.cardValue}>{feeStats.rate}%</Text>
//             <Text style={styles.cardTitle}>Collection Rate</Text>
//             <View style={styles.line} />
//             <Text style={styles.subText}>Tap to view details</Text>
//           </TouchableOpacity>
//         </View>

//         {/* PERFORMANCE OVERVIEW */}
//         <View style={styles.sectionCard}>
//           <View style={styles.sectionHeader}>
//             <Text style={styles.sectionTitle}>Student Performance Overview</Text>
//             <TouchableOpacity onPress={() => navigation.navigate("ResultsReportCards")}>
//               <Text style={styles.viewAll}>View All</Text>
//             </TouchableOpacity>
//           </View>

//           {students.length === 0 ? (
//             <View style={styles.emptyContainer}>
//               <MaterialIcons name="people-outline" size={48} color="#ccc" />
//               <Text style={styles.emptyText}>No student data available</Text>
//               <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate("Students")}>
//                 <Text style={styles.addButtonText}>+ Add Students</Text>
//               </TouchableOpacity>
//             </View>
//           ) : (
//             <View style={styles.performanceTable}>
//               <View style={styles.performanceRowHeader}>
//                 <Text style={[styles.performanceCell, styles.headerCell]}>STUDENT</Text>
//                 <Text style={[styles.performanceCell, styles.headerCell]}>CLASS</Text>
//                 <Text style={[styles.performanceCell, styles.headerCell]}>ATTEND.</Text>
//                 <Text style={[styles.performanceCell, styles.headerCell]}>SCORE</Text>
//               </View>
//               {students.slice(0, 5).map((student) => (
//                 <View key={student.student_id} style={styles.performanceRow}>
//                   <Text style={styles.performanceCell}>
//                     {student.first_name} {student.last_name || ""}
//                   </Text>
//                   <Text style={styles.performanceCell}>
//                     {student.class_id || "N/A"}
//                   </Text>
//                   <Text style={styles.performanceCell}>--</Text>
//                   <Text style={styles.performanceCell}>--</Text>
//                 </View>
//               ))}
//             </View>
//           )}
//         </View>

//         {/* EVENTS */}
//         <View style={styles.sectionCard}>
//           <Text style={styles.sectionTitle}>Notices & Upcoming Events</Text>
//           {events.length === 0 ? (
//             <View style={styles.emptyContainer}>
//               <MaterialIcons name="event-note" size={48} color="#ccc" />
//               <Text style={styles.emptyText}>No events</Text>
//             </View>
//           ) : (
//             events.map((event) => {
//               const { day, month } = formatEventDate(event.start_date);
//               return (
//                 <View key={event.event_id} style={styles.eventRow}>
//                   <View style={styles.dateCircle}>
//                     <Text style={styles.day}>{day}</Text>
//                     <Text style={styles.month}>{month}</Text>
//                   </View>
//                   <View style={{ flex: 1 }}>
//                     <Text style={styles.eventTitle}>{event.title}</Text>
//                     <Text style={styles.eventSchool}>
//                       {event.school_name || "School"}
//                     </Text>
//                   </View>
//                   <View style={styles.badge}>
//                     <Text style={styles.badgeText}>
//                       {event.event_type || "Event"}
//                     </Text>
//                   </View>
//                 </View>
//               );
//             })
//           )}
//         </View>

//         {/* QUICK ACTIONS */}
//         <View style={styles.sectionCard}>
//           <Text style={styles.sectionTitle}>Quick Actions</Text>
//           <View style={styles.quickGrid}>
//             {quickActions.map((item, index) => (
//               <TouchableOpacity
//                 key={index}
//                 style={styles.quickCard}
//                 onPress={() => handleQuickAction(item.screen)}
//                 activeOpacity={0.7}
//               >
//                 <Ionicons name={item.icon} size={22} color="#1b2b45" />
//                 <Text style={styles.quickText}>{item.title}</Text>
//               </TouchableOpacity>
//             ))}
//           </View>
//         </View>

//         <View style={{ height: 40 }} />
//       </ScrollView>
//     </SafeAreaView>
//   );
// }

// // ─── STYLES (unchanged) ─────────────────────────────────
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
//   },
//   card: {
//     width: "48%",
//     backgroundColor: "#fff",
//     borderRadius: 18,
//     padding: 18,
//     marginBottom: 16,
//     borderTopWidth: 4,
//     elevation: 2,
//   },
//   iconCircle: {
//     width: 52,
//     height: 52,
//     borderRadius: 26,
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: 18,
//   },
//   cardValue: {
//     fontSize: 34,
//     fontWeight: "700",
//     color: "#111827",
//   },
//   cardTitle: {
//     marginTop: 4,
//     color: "#355070",
//     fontSize: 15,
//   },
//   line: {
//     height: 1,
//     backgroundColor: "#e5e7eb",
//     marginVertical: 12,
//   },
//   subText: {
//     color: "#6b7280",
//     fontSize: 12,
//   },
//   sectionCard: {
//     backgroundColor: "#fff",
//     borderRadius: 18,
//     padding: 18,
//     marginBottom: 18,
//     elevation: 2,
//   },
//   sectionHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 14,
//   },
//   sectionTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#111827",
//     marginBottom: 14,
//   },
//   viewAll: {
//     color: "#355070",
//     fontWeight: "600",
//   },
//   emptyContainer: {
//     paddingVertical: 40,
//     alignItems: "center",
//   },
//   emptyText: {
//     color: "#6b7280",
//     marginTop: 10,
//   },
//   addButton: {
//     marginTop: 15,
//     backgroundColor: "#eef5fb",
//     paddingHorizontal: 20,
//     paddingVertical: 10,
//     borderRadius: 10,
//   },
//   addButtonText: {
//     color: "#1b2b45",
//     fontWeight: "600",
//   },
//   eventRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginTop: 8,
//   },
//   dateCircle: {
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     backgroundColor: "#eef5fb",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 14,
//   },
//   day: {
//     fontSize: 20,
//     fontWeight: "700",
//   },
//   month: {
//     fontSize: 11,
//     color: "#6b7280",
//   },
//   eventTitle: {
//     fontWeight: "700",
//     color: "#111827",
//   },
//   eventSchool: {
//     color: "#4a8db9",
//     marginTop: 4,
//     fontSize: 12,
//   },
//   badge: {
//     backgroundColor: "#d46b36",
//     paddingHorizontal: 12,
//     paddingVertical: 5,
//     borderRadius: 20,
//   },
//   badgeText: {
//     color: "#fff",
//     fontSize: 12,
//     fontWeight: "600",
//   },
//   quickGrid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     justifyContent: "space-between",
//   },
//   quickCard: {
//     width: "31%",
//     backgroundColor: "#eef5fb",
//     borderRadius: 18,
//     paddingVertical: 20,
//     alignItems: "center",
//     marginBottom: 14,
//   },
//   quickText: {
//     marginTop: 10,
//     fontSize: 11,
//     textAlign: "center",
//     color: "#1b2b45",
//     fontWeight: "500",
//   },
//   performanceTable: {
//     marginTop: 8,
//   },
//   performanceRowHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     paddingVertical: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: "#f0f0f0",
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
// });

// =========== Dynamic api calling ==========


// SchoolScreens/dashboard/PrePrimaryDashboard.js
import React, { useState, useEffect, useCallback, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { AuthContext } from "../../context/AuthContext";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "@env";

// ─── Helpers ──────────────────────────────────────────────
const fmtINR = (amount) => {
  const n = parseFloat(amount || 0);
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n.toLocaleString("en-IN")}`;
};

const getInitials = (firstName, lastName) => {
  if (!firstName) return "?";
  return (firstName[0] + (lastName ? lastName[0] : "")).toUpperCase();
};

export default function PrePrimaryDashboard({ navigation, route }) {
  const { userData } = useContext(AuthContext);
  
  // ─── Get schoolId from route params ─────────────────────
  // Safe check: get schoolId from route params or use default
  // const schoolId = route?.params?.schoolId || userData?.school_id || 1;

  const schoolId = route?.params?.schoolId || 1;
  
  // console.log(schoolId)
  // ─── State ──────────────────────────────────────────────
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [schoolName, setSchoolName] = useState("School");
  const [schoolSubtitle, setSchoolSubtitle] = useState("");
  const [students, setStudents] = useState([]);
  const [staffCount, setStaffCount] = useState(0);
  const [feeStats, setFeeStats] = useState({ 
    collected: 0, 
    pending: 0, 
    receipts: 0, 
    rate: 0,
    total_expected: 0,
  });
  const [events, setEvents] = useState([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [attendanceSummary, setAttendanceSummary] = useState(null);

  // ─── Fetch Data ──────────────────────────────────────────
  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Schools - to get school name
      const schoolsRes = await fetch(`${API_URL}/schools`);
      const schoolsData = await schoolsRes.json();
      const school = schoolsData.find(s => s.school_id === parseInt(schoolId));
      if (school) {
        setSchoolName(school.name);
        setSchoolSubtitle(school.subtitle || "");
      } else {
        // Fallback: try to get from user data
        setSchoolName(userData?.school_name || `School ${schoolId}`);
      }

      // 2. Students
      const studentsRes = await fetch(`${API_URL}/students?school_id=${schoolId}`);
      const studentsData = await studentsRes.json();
      setStudents(Array.isArray(studentsData) ? studentsData : []);
      setTotalStudents(studentsData.length);

      // 3. Staff
      const staffRes = await fetch(`${API_URL}/staff`);
      const staffData = await staffRes.json();
      // Filter staff by assigned school or school_id
      const staffList = staffData.filter(s => 
        s.role !== 'ADMIN' && 
        (s.school_id === parseInt(schoolId) || 
         (s.assigned_school_ids && s.assigned_school_ids.includes(parseInt(schoolId))))
      );
      setStaffCount(staffList.length);

      // 4. Fee stats
      try {
        const feeRes = await fetch(`${API_URL}/receipts/collection-stats?school_id=${schoolId}`);
        const feeData = await feeRes.json();
        setFeeStats({
          collected: feeData.total_collected || 0,
          pending: feeData.pending || 0,
          receipts: feeData.receipt_count || 0,
          rate: feeData.collection_rate || 0,
          total_expected: feeData.total_expected || 0,
        });
      } catch {
        setFeeStats({ collected: 0, pending: 0, receipts: 0, rate: 0, total_expected: 0 });
      }

      // 5. Events
      const eventsRes = await fetch(`${API_URL}/events?school_id=${schoolId}`);
      const eventsData = await eventsRes.json();
      // Filter upcoming events
      const today = new Date().toISOString().split("T")[0];
      const upcoming = eventsData.filter(
        (ev) => ev.end_date >= today || ev.start_date >= today
      );
      setEvents(upcoming.slice(0, 5));

      // 6. Attendance summary
      try {
        const now = new Date();
        const month = now.getMonth() + 1;
        const year = now.getFullYear();
        const attRes = await fetch(`${API_URL}/attendance/summary?school_id=${schoolId}&month=${month}&year=${year}`);
        const attData = await attRes.json();
        setAttendanceSummary(attData);
      } catch {
        setAttendanceSummary(null);
      }
    } catch (error) {
      console.error("Dashboard fetch error:", error);
      Alert.alert("Error", "Failed to load dashboard data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [schoolId]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  // ─── Quick Actions ──────────────────────────────────────
  const quickActions = [
    { title: "Add Student", icon: "person-add-outline", screen: "Students" },
    { title: "Issue Documents", icon: "document-text-outline", screen: "StudentDocuments" },
    { title: "Send Circular", icon: "mail-outline", screen: "Circulars" },
    { title: "Create Timetable", icon: "calendar-outline", screen: "Timetable" },
    { title: "Record Fee", icon: "cash-outline", screen: "FeeManagement" },
    { title: "Set Holiday", icon: "sunny-outline", screen: "Calendar" },
    { title: "New Session", icon: "refresh-outline", screen: "SessionManagement" },
    { title: "Issue Gate Pass", icon: "exit-outline", screen: "GatePass" },
    { title: "Export Students", icon: "download-outline", screen: "Students" },
  ];

  const handleQuickAction = (screenName) => {
    try {
      // Navigate within the nested drawer
      navigation.navigate(screenName);
    } catch (error) {
      Alert.alert("Info", "This feature will be available soon");
    }
  };

  // ─── Format events ──────────────────────────────────────
  const formatEventDate = (dateStr) => {
    if (!dateStr) return { day: "--", month: "---" };
    const d = new Date(dateStr);
    return {
      day: d.getDate().toString().padStart(2, "0"),
      month: d.toLocaleString("default", { month: "short" }).toUpperCase(),
    };
  };

  // ─── Render ─────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#355070" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading dashboard...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.openDrawer()}>
            <Ionicons name="menu" size={30} color="#111" />
          </TouchableOpacity>
          <View style={{ marginLeft: 12 }}>
            <Text style={styles.headerTitle}>{schoolName}</Text>
            <Text style={styles.headerSub}>
              {schoolSubtitle} · Academic Year 2026–2027
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* STATS CARDS */}
        <View style={styles.grid}>
          <TouchableOpacity
            style={[styles.card, { borderTopColor: "#7dc7f3" }]}
            onPress={() => navigation.navigate("Students")}
            activeOpacity={0.8}
          >
            <View style={[styles.iconCircle, { backgroundColor: "#7dc7f320" }]}>
              <MaterialIcons name="school" size={22} color="#7dc7f3" />
            </View>
            <Text style={styles.cardValue}>{totalStudents}</Text>
            <Text style={styles.cardTitle}>Total Students</Text>
            <View style={styles.line} />
            <Text style={styles.subText}>Active students: {totalStudents}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.card, { borderTopColor: "#d5b400" }]}
            onPress={() => navigation.navigate("FacultyStaff")}
            activeOpacity={0.8}
          >
            <View style={[styles.iconCircle, { backgroundColor: "#d5b40020" }]}>
              <MaterialIcons name="groups" size={22} color="#d5b400" />
            </View>
            <Text style={styles.cardValue}>{staffCount}</Text>
            <Text style={styles.cardTitle}>Total Staff</Text>
            <View style={styles.line} />
            <Text style={styles.subText}>Active staff</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.card, { borderTopColor: "#2d8a66" }]}
            onPress={() => navigation.navigate("FeeManagement")}
            activeOpacity={0.8}
          >
            <View style={[styles.iconCircle, { backgroundColor: "#2d8a6620" }]}>
              <MaterialIcons name="payments" size={22} color="#2d8a66" />
            </View>
            <Text style={styles.cardValue}>{fmtINR(feeStats.collected)}</Text>
            <Text style={styles.cardTitle}>Fees Collected</Text>
            <View style={styles.line} />
            <Text style={styles.subText}>
              Pending: {fmtINR(feeStats.pending)} · Receipts: {feeStats.receipts}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.card, { borderTopColor: "#ef7e2f" }]}
            onPress={() => navigation.navigate("Attendance")}
            activeOpacity={0.8}
          >
            <View style={[styles.iconCircle, { backgroundColor: "#ef7e2f20" }]}>
              <MaterialIcons name="emoji-events" size={22} color="#ef7e2f" />
            </View>
            <Text style={styles.cardValue}>
              {attendanceSummary?.percentage != null ? `${attendanceSummary.percentage}%` : "--"}
            </Text>
            <Text style={styles.cardTitle}>Attendance This Month</Text>
            <View style={styles.line} />
            <Text style={styles.subText}>
              {attendanceSummary?.total_count > 0
                ? `${attendanceSummary.present_count} present of ${attendanceSummary.total_count} records`
                : "No attendance data yet"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* PERFORMANCE OVERVIEW */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Student Performance Overview</Text>
            <TouchableOpacity onPress={() => navigation.navigate("Examinations")}>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>

          {students.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialIcons name="people-outline" size={48} color="#ccc" />
              <Text style={styles.emptyText}>No student data available</Text>
            </View>
          ) : (
            <View style={styles.performanceTable}>
              <View style={styles.performanceRowHeader}>
                <Text style={[styles.performanceCell, styles.headerCell, { flex: 2.5 }]}>Student</Text>
                <Text style={[styles.performanceCell, styles.headerCell, { flex: 1 }]}>Class</Text>
                <Text style={[styles.performanceCell, styles.headerCell, { flex: 1 }]}>Attend.</Text>
                <Text style={[styles.performanceCell, styles.headerCell, { flex: 1 }]}>Score</Text>
              </View>
              {students.slice(0, 6).map((student, index) => (
                <View key={student.student_id || index} style={styles.performanceRow}>
                  <View style={[styles.performanceCell, { flex: 2.5, flexDirection: "row", alignItems: "center", gap: 8 }]}>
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
                  <Text style={[styles.performanceCell, { flex: 1, textAlign: "center" }]}>
                    {student.class_id || "N/A"}
                  </Text>
                  <Text style={[styles.performanceCell, { flex: 1, textAlign: "center", fontWeight: "700" }]}>
                    {student.attendance || "--"}
                  </Text>
                  <Text style={[styles.performanceCell, { flex: 1, textAlign: "center" }]}>
                    {student.score || "--"}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* EVENTS */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Notices & Upcoming Events</Text>
          {events.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialIcons name="event-note" size={48} color="#ccc" />
              <Text style={styles.emptyText}>No upcoming events</Text>
            </View>
          ) : (
            events.slice(0, 5).map((event) => {
              const { day, month } = formatEventDate(event.start_date);
              const isHoliday = event.event_type === "Holiday";
              return (
                <View key={event.event_id} style={styles.eventRow}>
                  <View style={[styles.dateCircle, isHoliday && styles.dateCircleHoliday]}>
                    <Text style={styles.day}>{day}</Text>
                    <Text style={styles.month}>{month}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.eventTitle} numberOfLines={1}>{event.title}</Text>
                    <Text style={styles.eventSchool}>
                      {event.school_name || "School"}
                    </Text>
                  </View>
                  <View style={[styles.badge, isHoliday ? styles.badgeHoliday : styles.badgeEvent]}>
                    <Text style={[styles.badgeText, isHoliday ? styles.badgeTextHoliday : styles.badgeTextEvent]}>
                      {event.event_type || "Event"}
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </View>

        {/* QUICK ACTIONS */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <Text style={styles.sectionSub}>ERP Modules</Text>
          <View style={styles.quickGrid}>
            {quickActions.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.quickCard}
                onPress={() => handleQuickAction(item.screen)}
                activeOpacity={0.7}
              >
                <Ionicons name={item.icon} size={22} color="#1b2b45" />
                <Text style={styles.quickText}>{item.title}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── STYLES ──────────────────────────────────────────────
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
    paddingHorizontal: 18,
    paddingVertical: 16,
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
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
  },
  headerSub: {
    color: "#6b7280",
    marginTop: 2,
    fontSize: 12,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  card: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderTopWidth: 4,
    elevation: 2,
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  cardValue: {
    fontSize: 28,
    fontWeight: "700",
    color: "#111827",
  },
  cardTitle: {
    marginTop: 2,
    color: "#355070",
    fontSize: 14,
  },
  line: {
    height: 1,
    backgroundColor: "#e5e7eb",
    marginVertical: 8,
  },
  subText: {
    color: "#6b7280",
    fontSize: 11,
  },
  sectionCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    elevation: 2,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },
  sectionSub: {
    fontSize: 12,
    color: "#6b7280",
    marginTop: -4,
    marginBottom: 10,
  },
  viewAll: {
    color: "#355070",
    fontWeight: "600",
    fontSize: 13,
  },
  emptyContainer: {
    paddingVertical: 30,
    alignItems: "center",
  },
  emptyText: {
    color: "#6b7280",
    marginTop: 8,
    fontSize: 14,
  },
  eventRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  dateCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#eef5fb",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    borderWidth: 1,
    borderColor: "#C2E8F2",
    flexShrink: 0,
  },
  dateCircleHoliday: {
    backgroundColor: "#FEEBEA",
    borderColor: "#F5C6CB",
  },
  day: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
  },
  month: {
    fontSize: 9,
    fontWeight: "600",
    color: "#5A7A96",
    textTransform: "uppercase",
  },
  eventTitle: {
    fontWeight: "600",
    fontSize: 14,
    color: "#111827",
  },
  eventSchool: {
    color: "#4a8db9",
    marginTop: 2,
    fontSize: 11,
    fontWeight: "600",
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    flexShrink: 0,
  },
  badgeHoliday: {
    backgroundColor: "#FEEBEA",
  },
  badgeEvent: {
    backgroundColor: "#E8F5E9",
  },
  badgeText: {
    fontSize: 9,
    fontWeight: "700",
  },
  badgeTextHoliday: {
    color: "#C0381A",
  },
  badgeTextEvent: {
    color: "#2E7D60",
  },
  quickGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  quickCard: {
    width: "31%",
    backgroundColor: "#eef5fb",
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 10,
  },
  quickText: {
    marginTop: 6,
    fontSize: 10,
    textAlign: "center",
    color: "#1b2b45",
    fontWeight: "500",
  },
  performanceTable: {
    marginTop: 4,
  },
  performanceRowHeader: {
    flexDirection: "row",
    backgroundColor: "#E6F5FB",
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 8,
    marginBottom: 4,
  },
  performanceRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  performanceCell: {
    fontSize: 12,
    color: "#111827",
    textAlign: "center",
  },
  headerCell: {
    fontWeight: "700",
    color: "#3A6A80",
    fontSize: 10,
    textTransform: "uppercase",
    letterSpacing: 0.5,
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
});