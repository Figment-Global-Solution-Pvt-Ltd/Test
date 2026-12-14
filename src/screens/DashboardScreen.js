// // ===========================


// // screens/DashboardScreen.js
// import React, { useState, useEffect, useCallback, useContext } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   StatusBar,
//   ScrollView,
//   TouchableOpacity,
//   Modal,
//   FlatList,
//   ActivityIndicator,
//   RefreshControl,
//   Dimensions,
//   Image,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { API_URL } from "@env";
// import { AuthContext } from "../context/AuthContext";
// import { SafeAreaView } from "react-native-safe-area-context";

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

// // ─── School Subtitle Mapping ──────────────────────────────
// const SCHOOL_SUBTITLES = {
//   1: "Nursery, Junior KG & Senior KG",
//   2: "Classes I - IV",
//   3: "Classes V - X",
//   4: "Classes XI & XII",
// };

// const getSchoolIcon = (schoolId) => {
//   const map = {
//     1: "happy-outline",
//     2: "book-outline",
//     3: "school-outline",
//     4: "business-outline",
//   };
//   return map[schoolId] || "school-outline";
// };

// const getSchoolColor = (schoolId) => {
//   const map = {
//     1: "#ff8ba7",
//     2: "#7cc6f2",
//     3: "#d5b400",
//     4: "#2f8f6b",
//   };
//   return map[schoolId] || "#355070";
// };

// // ─── Quick Actions Config ──────────────────────────────────
// const QUICK_ACTIONS = [
//   { title: "Add Student", icon: "person-add-outline", screen: "Students" },
//   { title: "Issue Documents", icon: "document-text-outline", screen: "StudentDocuments" },
//   { title: "Send Circular", icon: "mail-outline", screen: "Circulars" },
//   { title: "Create Timetable", icon: "calendar-outline", screen: "Timetable" },
//   { title: "Record Fee", icon: "cash-outline", screen: "FeeManagement" },
//   { title: "Set Holiday", icon: "sunny-outline", screen: "Calendar" },
//   { title: "New Session", icon: "refresh-outline", screen: "SessionManagement" },
//   { title: "Issue Gate Pass", icon: "exit-outline", screen: "GatePass" },
//   { title: "Export Students", icon: "download-outline", screen: "Students" },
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
//       </View>
//       <Text style={styles.statValue}>{value}</Text>
//       <Text style={styles.statTitle}>{title}</Text>
//       <View style={styles.statDivider} />
//       <Text style={styles.statSub}>{sub}</Text>
//     </View>
//   );
// };

// // ─── Main Component ──────────────────────────────────────
// export default function DashboardScreen({ navigation, route }) {
//   const { userData } = useContext(AuthContext);
//   const role = userData?.role || "ADMIN";
//   const isClerk = role === "CLERK";
//   const isLeadership = ["VICE_PRINCIPAL", "SUPERVISOR", "HEAD_MASTER", "HEAD_MINISTER", "OFFICE_ADMIN"].includes(role);

//   // School context from route (if already in a school)
//   const schoolId = route?.params?.schoolId || null;
//   const isSchoolContext = Boolean(schoolId);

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

//   // School selection modal
//   const [schoolModalVisible, setSchoolModalVisible] = useState(false);
//   const [pendingAction, setPendingAction] = useState(null); // screen to navigate after school selection

//   // ─── Helpers for building API params ────────────────────
//   const getApiParams = useCallback(() => {
//     const assignedIds =
//       isLeadership || role === "ADMIN"
//         ? userData?.assigned_school_ids || []
//         : isClerk
//           ? userData?.clerk_school_ids || []
//           : [];

//     if (isSchoolContext) {
//       return { school_id: schoolId };
//     }
//     if (assignedIds.length > 0) {
//       return { school_ids: assignedIds.join(",") };
//     }
//     return {};
//   }, [schoolId, isSchoolContext, role, userData, isClerk, isLeadership]);

//   // ─── Fetch Schools ──────────────────────────────────────
//   const fetchSchools = useCallback(async () => {
//     try {
//       const response = await fetch(`${API_URL}/schools`);
//       let allSchools = await response.json();
//       if (!Array.isArray(allSchools)) allSchools = [];

//       if (isClerk && userData?.clerk_school_ids?.length) {
//         allSchools = allSchools.filter((s) => userData.clerk_school_ids.includes(s.school_id));
//       } else if (isLeadership && userData?.assigned_school_ids?.length) {
//         allSchools = allSchools.filter((s) => userData.assigned_school_ids.includes(s.school_id));
//       } else if (role === "ADMIN" && userData?.assigned_school_ids?.length) {
//         allSchools = allSchools.filter((s) => userData.assigned_school_ids.includes(s.school_id));
//       }
//       setSchools(allSchools);
//     } catch (error) {
//       console.error("Error fetching schools:", error);
//       setSchools([]);
//     }
//   }, [role, userData, isClerk, isLeadership]);

//   // ─── Fetch Data ──────────────────────────────────────────
//   // const fetchData = useCallback(async () => {
//   //   setLoading(true);
//   //   try {
//   //     const sessionsRes = await fetch(`${API_URL}/sessions`);
//   //     let sessionsData = await sessionsRes.json();
//   //     if (!Array.isArray(sessionsData)) sessionsData = [];
//   //     setSessions(sessionsData);
//   //     if (sessionsData.length > 0 && !selectedSession) {
//   //       setSelectedSession(sessionsData[0]);
//   //     }

//   //     await fetchSchools();

//   //     const params = getApiParams();
//   //     const queryString = new URLSearchParams(params).toString();

//   //     const studentsRes = await fetch(`${API_URL}/students?${queryString}`);
//   //     let studentsData = await studentsRes.json();
//   //     if (!Array.isArray(studentsData)) studentsData = [];
//   //     setStudents(studentsData);

//   //     if (!isClerk) {
//   //       const staffRes = await fetch(`${API_URL}/staff?${queryString}`);
//   //       let staffData = await staffRes.json();
//   //       if (!Array.isArray(staffData)) staffData = [];
//   //       setStaffList(staffData);
//   //     } else {
//   //       setStaffList([]);
//   //     }

//   //     if (!isClerk) {
//   //       const eventsRes = await fetch(`${API_URL}/events?${queryString}`);
//   //       let eventsData = await eventsRes.json();
//   //       if (!Array.isArray(eventsData)) eventsData = [];
//   //       const today = new Date().toISOString().split("T")[0];
//   //       const upcoming = eventsData.filter(
//   //         (ev) => ev.end_date >= today || ev.start_date >= today
//   //       );
//   //       setEvents(upcoming.slice(0, 5));
//   //     } else {
//   //       setEvents([]);
//   //     }

//   //     if (!isClerk) {
//   //       const feeRes = await fetch(`${API_URL}/receipts/collection-stats?${queryString}`);
//   //       const feeData = await feeRes.json();
//   //       setFeeStats({
//   //         total_expected: feeData.total_expected || 0,
//   //         collected: feeData.total_collected || 0,
//   //         pending: feeData.pending || 0,
//   //         receipt_count: feeData.receipt_count || 0,
//   //         collection_rate: feeData.collection_rate || 0,
//   //       });
//   //     }

//   //     if (!isClerk) {
//   //       const now = new Date();
//   //       const month = now.getMonth() + 1;
//   //       const year = now.getFullYear();
//   //       const attRes = await fetch(
//   //         `${API_URL}/attendance/summary?${queryString}&month=${month}&year=${year}`
//   //       );
//   //       const attData = await attRes.json();
//   //       setAttendanceSummary(attData);
//   //     } else {
//   //       setAttendanceSummary(null);
//   //     }
//   //   } catch (error) {
//   //     console.error("Error fetching dashboard data:", error);
//   //   } finally {
//   //     setLoading(false);
//   //     setRefreshing(false);
//   //   }
//   // }, [selectedSession, fetchSchools, isClerk, getApiParams]);

// // ─── Fetch Data ──────────────────────────────────────────
// const fetchData = useCallback(async () => {
//   setLoading(true);
//   try {
//     const sessionsRes = await fetch(`${API_URL}/sessions`);
//     let sessionsData = await sessionsRes.json();
//     if (!Array.isArray(sessionsData)) sessionsData = [];
//     setSessions(sessionsData);
//     if (sessionsData.length > 0 && !selectedSession) {
//       setSelectedSession(sessionsData[0]);
//     }

//     await fetchSchools();

//     const params = getApiParams();
//     const queryString = new URLSearchParams(params).toString();

//     const studentsRes = await fetch(`${API_URL}/students?${queryString}`);
//     let studentsData = await studentsRes.json();
//     if (!Array.isArray(studentsData)) studentsData = [];
//     setStudents(studentsData);

//     if (!isClerk) {
//       const staffRes = await fetch(`${API_URL}/staff?${queryString}`);
//       let staffData = await staffRes.json();
//       if (!Array.isArray(staffData)) staffData = [];
//       setStaffList(staffData);
//     } else {
//       setStaffList([]);
//     }

//     if (!isClerk) {
//       const eventsRes = await fetch(`${API_URL}/events?${queryString}`);
//       let eventsData = await eventsRes.json();
//       if (!Array.isArray(eventsData)) eventsData = [];
//       const today = new Date().toISOString().split("T")[0];
//       const upcoming = eventsData.filter(
//         (ev) => ev.end_date >= today || ev.start_date >= today
//       );
//       setEvents(upcoming.slice(0, 5));
//     } else {
//       setEvents([]);
//     }

//     // ✅ Fee stats – fetch for ALL roles (including CLERK)
//     const feeRes = await fetch(`${API_URL}/receipts/collection-stats?${queryString}`);
//     const feeData = await feeRes.json();
//     setFeeStats({
//       total_expected: feeData.total_expected || 0,
//       collected: feeData.total_collected || 0,
//       pending: feeData.pending || 0,
//       receipt_count: feeData.receipt_count || 0,
//       collection_rate: feeData.collection_rate || 0,
//     });

//     if (!isClerk) {
//       const now = new Date();
//       const month = now.getMonth() + 1;
//       const year = now.getFullYear();
//       const attRes = await fetch(
//         `${API_URL}/attendance/summary?${queryString}&month=${month}&year=${year}`
//       );
//       const attData = await attRes.json();
//       setAttendanceSummary(attData);
//     } else {
//       setAttendanceSummary(null);
//     }
//   } catch (error) {
//     console.error("Error fetching dashboard data:", error);
//   } finally {
//     setLoading(false);
//     setRefreshing(false);
//   }
// }, [selectedSession, fetchSchools, isClerk, getApiParams]);

//   useEffect(() => {
//     fetchData();
//   }, []);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchData();
//   };

//   // ─── Quick Action Handler ──────────────────────────────────
//   const handleQuickAction = (screen) => {
//     if (schools.length === 1) {
//       // If only one school, navigate directly
//       navigation.navigate("PrePrimaryModule", {
//         screen: screen,
//         params: { schoolId: schools[0].school_id },
//       });
//     } else {
//       // Show school selection modal
//       setPendingAction(screen);
//       setSchoolModalVisible(true);
//     }
//   };

//   const handleSchoolSelect = (school) => {
//     setSchoolModalVisible(false);
//     const targetScreen = pendingAction || "PrePrimaryDashboard";
//     navigation.navigate("PrePrimaryModule", {
//       screen: targetScreen,
//       params: { schoolId: school.school_id },
//     });
//     setPendingAction(null);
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

//   // ─── Render School Cards (inline) ──────────────────────
//   const renderSchoolCards = () => {
//     if (schools.length === 0) return null;

//     return (
//       <View style={styles.schoolGrid}>
//         {schools.map((school) => {
//           const color = getSchoolColor(school.school_id);
//           const icon = getSchoolIcon(school.school_id);
//           const subtitle = SCHOOL_SUBTITLES[school.school_id] || school.subtitle || "";
//           return (
//             <TouchableOpacity
//               key={school.school_id}
//               style={[styles.schoolCard, { borderTopColor: color }]}
//               activeOpacity={0.85}
//               onPress={() => handleSchoolSelect(school)}
//             >
//               <View style={[styles.schoolIconContainer, { backgroundColor: `${color}20` }]}>
//                 <Ionicons name={icon} size={28} color={color} />
//               </View>
//               <Text style={styles.schoolCardName}>{school.name}</Text>
//               <Text style={styles.schoolCardSubtitle}>{subtitle}</Text>
//               <Ionicons name="chevron-forward" size={20} color="#355070" style={{ marginTop: 8 }} />
//             </TouchableOpacity>
//           );
//         })}
//       </View>
//     );
//   };

//   // ─── Render Stats ────────────────────────────────────────
//   const renderStats = () => {
//     const stats = [
//       {
//         icon: "school-outline",
//         title: "Total Students",
//         value: students.length.toLocaleString(),
//         sub: `Active students: ${students.length.toLocaleString()}`,
//         color: "blue",
//       },
//       ...(isClerk
//         ? []
//         : [
//             {
//               icon: "people-outline",
//               title: "Total Staff",
//               value: staffList.length.toLocaleString() || "0",
//               sub: "Active staff",
//               color: "gold",
//             },
//           ]),
//       {
//         icon: "cash-outline",
//         title: "Fees Collected (This Session)",
//         value: fmtINR(feeStats.collected),
//         sub: `Pending: ${fmtINR(feeStats.pending)} · Receipts: ${feeStats.receipt_count}`,
//         color: "green",
//       },
//       ...(isClerk
//         ? []
//         : [
//             {
//               icon: "trophy-outline",
//               title: "Attendance This Month",
//               value: attendanceSummary?.percentage != null ? `${attendanceSummary.percentage}%` : "--",
//               sub:
//                 attendanceSummary?.total_count > 0
//                   ? `${attendanceSummary.present_count.toLocaleString()} present of ${attendanceSummary.total_count.toLocaleString()} records`
//                   : "No attendance data yet",
//               color: "amber",
//             },
//           ]),
//     ];

//     return (
//       <View style={styles.statsGrid}>
//         {stats.map((stat, index) => (
//           <StatCard key={index} {...stat} />
//         ))}
//       </View>
//     );
//   };

//   // ─── Render Performance (hidden for Clerk) ──────────────
//   const renderPerformance = () => {
//     if (isClerk) return null;

//     const displayStudents = students.slice(0, 6);
//     return (
//       <View style={styles.sectionCard}>
//         <View style={styles.sectionHeader}>
//           <Text style={styles.sectionTitle}>Student Performance Overview</Text>
//         </View>
//         <Text style={styles.sectionSub}>
//           Top attendance this month —{" "}
//           {selectedSession
//             ? `${selectedSession.start_year}–${selectedSession.end_year}`
//             : "----"}
//         </Text>

//         <View style={styles.tableHeader}>
//           <Text style={[styles.tableCell, styles.tableHeaderCell, { flex: 2.5 }]}>Student</Text>
//           <Text style={[styles.tableCell, styles.tableHeaderCell, { flex: 1 }]}>Class</Text>
//           <Text style={[styles.tableCell, styles.tableHeaderCell, { flex: 1 }]}>Attend.</Text>
//           <Text style={[styles.tableCell, styles.tableHeaderCell, { flex: 1 }]}>Score</Text>
//         </View>

//         {displayStudents.length === 0 ? (
//           <Text style={styles.noDataText}>No student data available</Text>
//         ) : (
//           displayStudents.map((student, index) => (
//             <View key={student.student_id || index} style={styles.tableRow}>
//               <View style={[styles.tableCell, { flex: 2.5, flexDirection: "row", alignItems: "center", gap: 8 }]}>
//                 <View style={[styles.avatar, { backgroundColor: `hsl(${index * 60}, 70%, 50%)` }]}>
//                   <Text style={styles.avatarText}>
//                     {getInitials(student.first_name, student.last_name)}
//                   </Text>
//                 </View>
//                 <View style={{ flex: 1 }}>
//                   <Text style={styles.studentName} numberOfLines={1}>
//                     {student.first_name} {student.last_name || ""}
//                   </Text>
//                   <Text style={styles.studentRoll}>Roll #{student.roll_number || "N/A"}</Text>
//                 </View>
//               </View>
//               <Text style={[styles.tableCell, { flex: 1, textAlign: "center" }]}>
//                 {student.class_id || "N/A"}
//               </Text>
//               <Text style={[styles.tableCell, { flex: 1, textAlign: "center", fontWeight: "700" }]}>
//                 {student.attendance ?? "--"}
//               </Text>
//               <Text style={[styles.tableCell, { flex: 1, textAlign: "center" }]}>
//                 {student.score || "--"}
//               </Text>
//             </View>
//           ))
//         )}
//       </View>
//     );
//   };

//   // ─── Render Events (hidden for Clerk) ──────────────────
//   const renderEvents = () => {
//     if (isClerk) return null;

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
//                   <Text style={styles.eventTitle} numberOfLines={1}>
//                     {event.title}
//                   </Text>
//                   <Text style={styles.eventSchool}>{event.school_name || "All Schools"}</Text>
//                 </View>
//                 <View style={[styles.eventBadge, isHoliday ? styles.eventBadgeHoliday : styles.eventBadgeEvent]}>
//                   <Text
//                     style={[
//                       styles.eventBadgeText,
//                       isHoliday ? styles.eventBadgeTextHoliday : styles.eventBadgeTextEvent,
//                     ]}
//                   >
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

//   // ─── Render Fee Summary (shown for non-Clerk) ──────────
//   const renderFeeSummary = () => {
//     if (isClerk) return null;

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

//   // ─── Render Quick Actions ────────────────────────────────
// // ─── Render Quick Actions ────────────────────────────────
// // const renderQuickActions = () => {
// //   // if (isClerk) return null;
 
// //   <View style={styles.sectionCard}>
// //     <Text style={styles.sectionTitle}>Quick Actions</Text>
// //     <Text style={styles.sectionSub}>ERP Modules</Text>
// //     <View style={styles.quickGrid}>
// //       {QUICK_ACTIONS.map((item, index) => (
// //         <TouchableOpacity
// //           key={index}
// //           style={styles.quickItem}
// //           onPress={() => handleQuickAction(item.screen)}
// //           activeOpacity={0.7}
// //         >
// //           <View style={styles.quickIcon}>
// //             <Ionicons name={item.icon} size={22} color="#1b2b45" />
// //           </View>
// //           <Text style={styles.quickLabel}>{item.title}</Text>
// //         </TouchableOpacity>
// //       ))}
// //     </View>
// //   </View>
// // };

// const renderQuickActions = () => {

//    if (isClerk) return null;
  
//   return (
//   <View style={styles.sectionCard}>
//     <Text style={styles.sectionTitle}>Quick Actions</Text>
//     <Text style={styles.sectionSub}>ERP Modules</Text>
//     <View style={styles.quickGrid}>
//       {QUICK_ACTIONS.map((item, index) => (
//         <TouchableOpacity
//           key={index}
//           style={styles.quickItem}
//           onPress={() => handleQuickAction(item.screen)}
//           activeOpacity={0.7}
//         >
//           <View style={styles.quickIcon}>
//             <Ionicons name={item.icon} size={22} color="#1b2b45" />
//           </View>
//           <Text style={styles.quickLabel}>{item.title}</Text>
//         </TouchableOpacity>
//       ))}
//     </View>
//   </View> )
// };


//   // ─── Loading State ──────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <Image source={require("../../assets/logo.png")} style={styles.logoImage} resizeMode="contain" />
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
//           <TouchableOpacity activeOpacity={0.7} onPress={() => navigation.openDrawer()} style={styles.menuButton}>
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
//           {/* <TouchableOpacity onPress={() => setSchoolModalVisible(true)} style={styles.schoolSelectorHeader}>
//             <Text style={styles.schoolSelectorText}>Select School</Text>
//             <Ionicons name="chevron-down" size={18} color="#355070" />
//           </TouchableOpacity> */}
//           <TouchableOpacity style={{ marginLeft: 12 }}>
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
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//       >
//         {/* School Cards */}
//         {renderSchoolCards()}

//         {/* Stats Cards */}
//         {renderStats()}

//         {/* Performance Overview (hidden for Clerk) */}
//         {renderPerformance()}

//         {/* Events (hidden for Clerk) */}
//         {renderEvents()}

//         {/* Fee Summary (hidden for Clerk) */}
//         {renderFeeSummary()}

//         {/* Quick Actions */}
//         {renderQuickActions()}

//         <View style={{ height: 40 }} />
//       </ScrollView>

//       {/* ─── Session Selector Modal ────────────────────────── */}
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

//       {/* ─── School Selection Modal (Bottom Sheet) ────────── */}
//       <Modal
//         visible={schoolModalVisible}
//         transparent
//         animationType="slide"
//         onRequestClose={() => {
//           setSchoolModalVisible(false);
//           setPendingAction(null);
//         }}
//       >
//         <TouchableOpacity
//           style={styles.modalOverlay}
//           activeOpacity={1}
//           onPress={() => {
//             setSchoolModalVisible(false);
//             setPendingAction(null);
//           }}
//         >
//           <View style={styles.schoolModalContent}>
//             <View style={styles.schoolModalHandle} />
//             <Text style={styles.schoolModalTitle}>Select School</Text>

//             <FlatList
//               data={schools}
//               keyExtractor={(item) => String(item.school_id)}
//               renderItem={({ item }) => {
//                 const color = getSchoolColor(item.school_id);
//                 const icon = getSchoolIcon(item.school_id);
//                 const subtitle = SCHOOL_SUBTITLES[item.school_id] || item.subtitle || "";
//                 return (
//                   <TouchableOpacity
//                     style={styles.schoolModalItem}
//                     onPress={() => handleSchoolSelect(item)}
//                     activeOpacity={0.7}
//                   >
//                     <View style={[styles.schoolModalIcon, { backgroundColor: `${color}20` }]}>
//                       <Ionicons name={icon} size={24} color={color} />
//                     </View>
//                     <View style={styles.schoolModalInfo}>
//                       <Text style={styles.schoolModalName}>{item.name}</Text>
//                       <Text style={styles.schoolModalSubtitle}>{subtitle}</Text>
//                     </View>
//                     <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
//                   </TouchableOpacity>
//                 );
//               }}
//               contentContainerStyle={{ paddingBottom: 8 }}
//             />

//             <TouchableOpacity
//               style={styles.schoolModalClose}
//               onPress={() => {
//                 setSchoolModalVisible(false);
//                 setPendingAction(null);
//               }}
//             >
//               <Text style={styles.schoolModalCloseText}>Close</Text>
//             </TouchableOpacity>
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
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   logoImage: {
//     width: 84,
//     height: 84,
//     borderRadius: 22,
//   },

//   // ─── Header ──────────────────────────────────────────────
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
//   schoolSelectorHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F0F2F5",
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     borderRadius: 20,
//     gap: 4,
//   },
//   schoolSelectorText: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#355070",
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

//   // ─── Session Bar ──────────────────────────────────────────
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

//   // ─── Content ──────────────────────────────────────────────
//   content: {
//     flex: 1,
//     padding: 14,
//   },

//   // ─── School Cards ─────────────────────────────────────────
//   schoolGrid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     justifyContent: "space-between",
//     marginBottom: 14,
//   },
//   schoolCard: {
//     width: isTablet ? "23%" : "48%",
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 16,
//     marginBottom: 12,
//     borderTopWidth: 4,
//     elevation: 2,
//     alignItems: "center",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.05,
//     shadowRadius: 2,
//   },
//   schoolIconContainer: {
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: 10,
//   },
//   schoolCardName: {
//     textAlign: "center",
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#111827",
//   },
//   schoolCardSubtitle: {
//     textAlign: "center",
//     color: "#6b7280",
//     fontSize: 11,
//     marginTop: 2,
//   },

//   // ─── Stats ────────────────────────────────────────────────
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

//   // ─── Section Card ─────────────────────────────────────────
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
//     marginBottom: 4,
//   },
//   sectionTitle: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#111827",
//   },
//   sectionSub: {
//     fontSize: 12,
//     color: "#6b7280",
//     marginBottom: 10,
//   },

//   // ─── Table ────────────────────────────────────────────────
//   tableHeader: {
//     flexDirection: "row",
//     backgroundColor: "#E6F5FB",
//     paddingVertical: 8,
//     paddingHorizontal: 8,
//     borderRadius: 8,
//     marginBottom: 4,
//   },
//   tableHeaderCell: {
//     fontWeight: "700",
//     color: "#3A6A80",
//     fontSize: 10,
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   tableCell: {
//     fontSize: 12,
//     color: "#0C1A22",
//   },
//   tableRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 8,
//     paddingHorizontal: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: "#f0f0f0",
//   },
//   avatar: {
//     width: 28,
//     height: 28,
//     borderRadius: 14,
//     justifyContent: "center",
//     alignItems: "center",
//     flexShrink: 0,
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

//   // ─── Events ───────────────────────────────────────────────
//   eventItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 10,
//     borderBottomWidth: 1,
//     borderBottomColor: "#f0f0f0",
//   },
//   eventDateBox: {
//     width: 46,
//     height: 46,
//     borderRadius: 23,
//     backgroundColor: "#EEF5FB",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 10,
//     borderWidth: 1,
//     borderColor: "#C2E8F2",
//     flexShrink: 0,
//   },
//   eventDateBoxHoliday: {
//     backgroundColor: "#FEEBEA",
//     borderColor: "#F5C6CB",
//   },
//   eventDay: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   eventMonth: {
//     fontSize: 8,
//     fontWeight: "600",
//     color: "#5A7A96",
//     textTransform: "uppercase",
//   },
//   eventContent: {
//     flex: 1,
//     marginRight: 6,
//   },
//   eventTitle: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   eventSchool: {
//     fontSize: 9,
//     fontWeight: "700",
//     color: "#5BB8D4",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   eventBadge: {
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     borderRadius: 10,
//     flexShrink: 0,
//   },
//   eventBadgeHoliday: {
//     backgroundColor: "#FEEBEA",
//   },
//   eventBadgeEvent: {
//     backgroundColor: "#E8F5E9",
//   },
//   eventBadgeText: {
//     fontSize: 8,
//     fontWeight: "700",
//   },
//   eventBadgeTextHoliday: {
//     color: "#C0381A",
//   },
//   eventBadgeTextEvent: {
//     color: "#2E7D60",
//   },

//   // ─── Fee Summary ──────────────────────────────────────────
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

//   // ─── Quick Actions ────────────────────────────────────────
//  // ─── Quick Actions ────────────────────────────────────────
// quickGrid: {
//   flexDirection: "row",
//   flexWrap: "wrap",
//   justifyContent: "space-between",
// },
// quickItem: {
//   width: "30%", // 3 columns on mobile
//   alignItems: "center",
//   marginVertical: 8,
// },
// quickIcon: {
//   width: 50,
//   height: 50,
//   borderRadius: 25,
//   backgroundColor: "#EEF5FB",
//   justifyContent: "center",
//   alignItems: "center",
//   marginBottom: 4,
// },
// quickLabel: {
//   fontSize: 11,
//   textAlign: "center",
//   color: "#1b2b45",
//   fontWeight: "500",
// },
//   noDataText: {
//     textAlign: "center",
//     color: "#9ca3af",
//     paddingVertical: 16,
//     fontSize: 14,
//   },

//   // ─── Modals ────────────────────────────────────────────────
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

//   // ─── School Selection Modal (Bottom Sheet) ──────────────
//   schoolModalContent: {
//     backgroundColor: "#fff",
//     borderTopLeftRadius: 24,
//     borderTopRightRadius: 24,
//     paddingHorizontal: 20,
//     paddingTop: 12,
//     paddingBottom: 30,
//     maxHeight: "80%",
//     width: "100%",
//     alignSelf: "center",
//     marginTop: "auto",
//   },
//   schoolModalHandle: {
//     width: 40,
//     height: 4,
//     backgroundColor: "#D1D5DB",
//     borderRadius: 2,
//     alignSelf: "center",
//     marginBottom: 16,
//   },
//   schoolModalTitle: {
//     fontSize: 20,
//     fontWeight: "800",
//     color: "#0C1A22",
//     marginBottom: 16,
//     textAlign: "center",
//   },
//   schoolModalItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//     gap: 12,
//   },
//   schoolModalIcon: {
//     width: 48,
//     height: 48,
//     borderRadius: 24,
//     justifyContent: "center",
//     alignItems: "center",
//     flexShrink: 0,
//   },
//   schoolModalInfo: {
//     flex: 1,
//   },
//   schoolModalName: {
//     fontSize: 15,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   schoolModalSubtitle: {
//     fontSize: 12,
//     color: "#64748B",
//     marginTop: 1,
//   },
//   schoolModalClose: {
//     paddingVertical: 12,
//     marginTop: 8,
//     alignItems: "center",
//   },
//   schoolModalCloseText: {
//     fontSize: 16,
//     color: "#EF4444",
//     fontWeight: "600",
//   },
// });

// =========================/new Test updated code /======



// screens/DashboardScreen.js
import React, { useState, useEffect, useCallback, useContext, useRef } from "react";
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
  Image,
  AppState,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { API_URL } from "@env";
import { AuthContext } from "../context/AuthContext";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Notifications from "expo-notifications";
import { useFocusEffect } from "@react-navigation/native";

const { width } = Dimensions.get("window");
const isTablet = width > 768;

// ─── Notifications config (port of web DashboardLayout bell) ──
const NOTIF_ALLOWED_ROLES = [
  "ADMIN",
  "OFFICE_ADMIN",
  "STUDENT",
  "HEAD_MASTER",
  "HEAD_MINISTER",
  "VICE_PRINCIPAL",
  "SUPERVISOR",
  "TEACHER",
  "LAB_ASSISTANT",
];
const NOTIF_CHANNEL_ID = "sfs-app-notifications";
// Foreground-only in-app banner when NEW notifications arrive while the app is
// open. Set to false to keep polling + badge only (no system banner pop-ups).
const SHOW_FOREGROUND_BANNER = true;

// Foreground notifications are NOT displayed by default — the handler must be
// set so freshly-fetched notifications can be shown as banners while open.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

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

// ─── School Subtitle Mapping ──────────────────────────────
const SCHOOL_SUBTITLES = {
  1: "Nursery, Junior KG & Senior KG",
  2: "Classes I - IV",
  3: "Classes V - X",
  4: "Classes XI & XII",
};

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

// ─── Quick Actions Config ──────────────────────────────────
const QUICK_ACTIONS = [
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
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
      <View style={styles.statDivider} />
      <Text style={styles.statSub}>{sub}</Text>
    </View>
  );
};

// ─── Main Component ──────────────────────────────────────
export default function DashboardScreen({ navigation, route }) {
  const { userData, getToken, logout } = useContext(AuthContext);
  const role = userData?.role || "ADMIN";
  const isClerk = role === "CLERK";
  const isLeadership = ["VICE_PRINCIPAL", "SUPERVISOR", "HEAD_MASTER", "HEAD_MINISTER", "OFFICE_ADMIN"].includes(role);

  // School context from route (if already in a school)
  const schoolId = route?.params?.schoolId || null;
  const isSchoolContext = Boolean(schoolId);

  // ─── State ──────────────────────────────────────────────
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

  // School selection modal
  const [schoolModalVisible, setSchoolModalVisible] = useState(false);
  const [pendingAction, setPendingAction] = useState(null); // screen to navigate after school selection

  // ─── Helpers for building API params ────────────────────
  const getApiParams = useCallback(() => {
    const assignedIds =
      isLeadership || role === "ADMIN"
        ? userData?.assigned_school_ids || []
        : isClerk
          ? userData?.clerk_school_ids || []
          : [];

    if (isSchoolContext) {
      return { school_id: schoolId };
    }
    if (assignedIds.length > 0) {
      return { school_ids: assignedIds.join(",") };
    }
    return {};
  }, [schoolId, isSchoolContext, role, userData, isClerk, isLeadership]);

  // ─── Token Expiry Check ──────────────────────────────────
  const isTokenExpired = (token) => {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      const now = Math.floor(Date.now() / 1000);
      const expired = payload.exp < now;
      if (expired) {
        console.warn(`[DashboardScreen] Token EXPIRED at ${new Date(payload.exp * 1000).toISOString()}, now is ${new Date().toISOString()}`);
      }
      return expired;
    } catch (e) {
      console.warn('[DashboardScreen] Could not decode token to check expiry:', e.message);
      return false;
    }
  };

  const handleAuthError = useCallback(async () => {
    await logout();
  }, [logout]);

  // ─── Notifications: bell badge + foreground polling ──────
  const canUseNotifications = NOTIF_ALLOWED_ROLES.includes(role);
  const [notifUnread, setNotifUnread] = useState(0);
  const notifPrevUnreadRef = useRef(0);
  const notifHasPolledRef = useRef(false);
  const notifFetchingRef = useRef(false);
  const notifPermTriedRef = useRef(false);
  const notifChannelReadyRef = useRef(false);

  const ensureNotifChannel = async () => {
    if (Platform.OS !== "android" || notifChannelReadyRef.current) return;
    try {
      await Notifications.setNotificationChannelAsync(NOTIF_CHANNEL_ID, {
        name: "App notifications",
        importance: Notifications.AndroidImportance.HIGH,
      });
      notifChannelReadyRef.current = true;
    } catch (e) {
      // channel creation is best-effort; the banner falls back to the default channel
    }
  };

  // In-app banner (foreground only) when NEW notifications arrive while the
  // user has the app open. Permission is requested lazily, once, only here.
  const showForegroundBanner = async (newCount) => {
    if (!SHOW_FOREGROUND_BANNER) return;
    try {
      if (!notifPermTriedRef.current) {
        notifPermTriedRef.current = true;
        const current = await Notifications.getPermissionsAsync();
        if (!current?.granted && current?.canAskAgain) {
          await Notifications.requestPermissionsAsync();
        }
      }
      let title = "SFS School ERP";
      let body = `You have ${newCount} new notification${newCount > 1 ? "s" : ""}`;
      try {
        let token = await getToken();
        if (!token) token = userData?.token;
        const res = await fetch(`${API_URL}/notifications`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            Cookie: `token=${token}`,
          },
          credentials: "include",
        });
        if (res.ok) {
          const list = await res.json();
          const newest = Array.isArray(list) ? list[0] : null;
          if (newest?.title) title = newest.title;
          if (newest?.body) body = newest.body;
        }
      } catch (e) {
        // keep the generic banner text if the list fetch fails
      }
      await ensureNotifChannel();
      await Notifications.scheduleNotificationAsync({
        content: { title, body },
        trigger: Platform.OS === "android" ? { channelId: NOTIF_CHANNEL_ID } : null,
      });
    } catch (e) {
      // banner is best-effort only — badge logic is unaffected
    }
  };

  const fetchNotifUnread = useCallback(async () => {
    if (!canUseNotifications || notifFetchingRef.current) return;
    notifFetchingRef.current = true;
    try {
      let token = await getToken();
      if (!token) token = userData?.token;
      if (!token) return;
      const res = await fetch(`${API_URL}/notifications/unread`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          Cookie: `token=${token}`,
        },
        credentials: "include",
      });
      if (res.status === 401 || res.status === 400) {
        await handleAuthError();
        return;
      }
      if (!res.ok) return;
      const data = await res.json();
      const count = Number(data?.unreadCount) || 0;
      const prev = notifPrevUnreadRef.current;
      setNotifUnread(count);
      // Banner only when NEW notifications arrive while the app is open —
      // never on first load / app resume when the count merely stays the same.
      if (notifHasPolledRef.current && count > prev && AppState.currentState === "active") {
        showForegroundBanner(count - prev);
      }
      notifPrevUnreadRef.current = count;
      notifHasPolledRef.current = true;
    } catch (e) {
      // silent — the badge refreshes on the next poll
    } finally {
      notifFetchingRef.current = false;
    }
  }, [canUseNotifications, getToken, userData, handleAuthError]);

  // Poll only while this screen is focused AND the app is in the foreground.
  // Opening NotificationScreen (root stack) unfocuses this screen → polling
  // pauses; returning re-focuses → fresh count (0 after mark-read, badge gone).
  useFocusEffect(
    useCallback(() => {
      if (!canUseNotifications) return undefined;
      let intervalId = null;

      const startPolling = () => {
        if (intervalId == null) {
          fetchNotifUnread();
          // Admins poll more frequently (same split as the web dashboard)
          intervalId = setInterval(fetchNotifUnread, role === "ADMIN" ? 30000 : 60000);
        }
      };
      const stopPolling = () => {
        if (intervalId != null) {
          clearInterval(intervalId);
          intervalId = null;
        }
      };

      const onAppStateChange = (state) => {
        if (state === "active") startPolling();
        else stopPolling(); // app in background → pause polling (foreground only)
      };

      startPolling();
      const subscription = AppState.addEventListener("change", onAppStateChange);
      return () => {
        stopPolling();
        if (subscription?.remove) subscription.remove();
      };
    }, [canUseNotifications, role, fetchNotifUnread])
  );


  // ─── Fetch Schools ──────────────────────────────────────
  const fetchSchools = useCallback(async (authHeaders) => {
    try {
      const response = await fetch(`${API_URL}/schools`, {
        headers: authHeaders,
        credentials: 'include'
      });
      if (response.status === 401 || response.status === 400) {
        await handleAuthError();
        return;
      }
      let allSchools = await response.json();
      if (!Array.isArray(allSchools)) allSchools = [];

      if (isClerk && userData?.clerk_school_ids?.length) {
        allSchools = allSchools.filter((s) => userData.clerk_school_ids.includes(s.school_id));
      } else if (isLeadership && userData?.assigned_school_ids?.length) {
        allSchools = allSchools.filter((s) => userData.assigned_school_ids.includes(s.school_id));
      } else if (role === "ADMIN" && userData?.assigned_school_ids?.length) {
        allSchools = allSchools.filter((s) => userData.assigned_school_ids.includes(s.school_id));
      }
      setSchools(allSchools);
    } catch (error) {
      setSchools([]);
    }
  }, [role, userData, isClerk, isLeadership, handleAuthError]);

  // ─── Fetch Data ──────────────────────────────────────────
  // const fetchData = useCallback(async () => {
  //   setLoading(true);
  //   try {
  //     const sessionsRes = await fetch(`${API_URL}/sessions`);
  //     let sessionsData = await sessionsRes.json();
  //     if (!Array.isArray(sessionsData)) sessionsData = [];
  //     setSessions(sessionsData);
  //     if (sessionsData.length > 0 && !selectedSession) {
  //       setSelectedSession(sessionsData[0]);
  //     }

  //     await fetchSchools();

  //     const params = getApiParams();
  //     const queryString = new URLSearchParams(params).toString();

  //     const studentsRes = await fetch(`${API_URL}/students?${queryString}`);
  //     let studentsData = await studentsRes.json();
  //     if (!Array.isArray(studentsData)) studentsData = [];
  //     setStudents(studentsData);

  //     if (!isClerk) {
  //       const staffRes = await fetch(`${API_URL}/staff?${queryString}`);
  //       let staffData = await staffRes.json();
  //       if (!Array.isArray(staffData)) staffData = [];
  //       setStaffList(staffData);
  //     } else {
  //       setStaffList([]);
  //     }

  //     if (!isClerk) {
  //       const eventsRes = await fetch(`${API_URL}/events?${queryString}`);
  //       let eventsData = await eventsRes.json();
  //       if (!Array.isArray(eventsData)) eventsData = [];
  //       const today = new Date().toISOString().split("T")[0];
  //       const upcoming = eventsData.filter(
  //         (ev) => ev.end_date >= today || ev.start_date >= today
  //       );
  //       setEvents(upcoming.slice(0, 5));
  //     } else {
  //       setEvents([]);
  //     }

  //     if (!isClerk) {
  //       const feeRes = await fetch(`${API_URL}/receipts/collection-stats?${queryString}`);
  //       const feeData = await feeRes.json();
  //       setFeeStats({
  //         total_expected: feeData.total_expected || 0,
  //         collected: feeData.total_collected || 0,
  //         pending: feeData.pending || 0,
  //         receipt_count: feeData.receipt_count || 0,
  //         collection_rate: feeData.collection_rate || 0,
  //       });
  //     }

  //     if (!isClerk) {
  //       const now = new Date();
  //       const month = now.getMonth() + 1;
  //       const year = now.getFullYear();
  //       const attRes = await fetch(
  //         `${API_URL}/attendance/summary?${queryString}&month=${month}&year=${year}`
  //       );
  //       const attData = await attRes.json();
  //       setAttendanceSummary(attData);
  //     } else {
  //       setAttendanceSummary(null);
  //     }
  //   } catch (error) {
  //     console.error("Error fetching dashboard data:", error);
  //   } finally {
  //     setLoading(false);
  //     setRefreshing(false);
  //   }
  // }, [selectedSession, fetchSchools, isClerk, getApiParams]);

  // ─── Fetch Data ──────────────────────────────────────────
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      let token = await getToken();
      if (!token) token = userData?.token;

      if (!token) {
        await handleAuthError();
        return;
      }

      // ── Check token expiry BEFORE making any API call ──
      if (isTokenExpired(token)) {
        await handleAuthError();
        return;
      }


      const authHeaders = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
        'Cookie': `token=${token}`,
      };

      const sessionsRes = await fetch(`${API_URL}/sessions`, {
        headers: authHeaders,
        credentials: 'include'
      });
      if (sessionsRes.status === 401 || sessionsRes.status === 400) {
        await handleAuthError();
        return;
      }
      let sessionsData = await sessionsRes.json();
      if (!Array.isArray(sessionsData)) sessionsData = [];
      setSessions(sessionsData);
      if (sessionsData.length > 0 && !selectedSession) {
        setSelectedSession(sessionsData[0]);
      }

      await fetchSchools(authHeaders);

      const params = getApiParams();
      const queryString = new URLSearchParams(params).toString();

      const studentsRes = await fetch(`${API_URL}/students?${queryString}`, {
        headers: authHeaders,
        credentials: 'include'
      });
      let studentsData = await studentsRes.json();
      if (!Array.isArray(studentsData)) studentsData = [];
      setStudents(studentsData);

      if (!isClerk) {
        const staffRes = await fetch(`${API_URL}/staff?${queryString}`, {
          headers: authHeaders,
          credentials: 'include'
        });
        let staffData = await staffRes.json();
        if (!Array.isArray(staffData)) staffData = [];
        setStaffList(staffData);
      } else {
        setStaffList([]);
      }

      if (!isClerk) {
        const eventsRes = await fetch(`${API_URL}/events?${queryString}`, {
          headers: authHeaders,
          credentials: 'include'
        });
        let eventsData = await eventsRes.json();
        if (!Array.isArray(eventsData)) eventsData = [];
        const today = new Date().toISOString().split("T")[0];
        const upcoming = eventsData.filter(
          (ev) => ev.end_date >= today || ev.start_date >= today
        );
        setEvents(upcoming.slice(0, 5));
      } else {
        setEvents([]);
      }

      const feeRes = await fetch(`${API_URL}/receipts/collection-stats?${queryString}`, {
        headers: authHeaders,
        credentials: 'include'
      });
      const feeData = await feeRes.json();
      setFeeStats({
        total_expected: feeData.total_expected || 0,
        collected: feeData.total_collected || 0,
        pending: feeData.pending || 0,
        receipt_count: feeData.receipt_count || 0,
        collection_rate: feeData.collection_rate || 0,
      });

      if (!isClerk) {
        const now = new Date();
        const month = now.getMonth() + 1;
        const year = now.getFullYear();
        const attRes = await fetch(
          `${API_URL}/attendance/summary?${queryString}&month=${month}&year=${year}`, {
          headers: authHeaders,
          credentials: 'include'
        }
        );
        const attData = await attRes.json();
        setAttendanceSummary(attData);
      } else {
        setAttendanceSummary(null);
      }
    } catch (error) {
      console.error("[DashboardScreen] Error fetching dashboard data:", error.message, error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedSession, fetchSchools, isClerk, getApiParams, handleAuthError]);
  useEffect(() => {
    fetchData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  // ─── Quick Action Handler ──────────────────────────────────
  const handleQuickAction = (screen) => {
    if (schools.length === 1) {
      // If only one school, navigate directly
      navigation.navigate("PrePrimaryModule", {
        screen: screen,
        params: { schoolId: schools[0].school_id },
      });
    } else {
      // Show school selection modal
      setPendingAction(screen);
      setSchoolModalVisible(true);
    }
  };

  const handleSchoolSelect = (school) => {
    setSchoolModalVisible(false);
    const targetScreen = pendingAction || "PrePrimaryDashboard";
    navigation.navigate("PrePrimaryModule", {
      screen: targetScreen,
      params: { schoolId: school.school_id },
    });
    setPendingAction(null);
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

  // ─── Render School Cards (inline) ──────────────────────
  const renderSchoolCards = () => {
    if (schools.length === 0) return null;

    return (
      <View style={styles.schoolGrid}>
        {schools.map((school) => {
          const color = getSchoolColor(school.school_id);
          const icon = getSchoolIcon(school.school_id);
          const subtitle = SCHOOL_SUBTITLES[school.school_id] || school.subtitle || "";
          return (
            <TouchableOpacity
              key={school.school_id}
              style={[styles.schoolCard, { borderTopColor: color }]}
              activeOpacity={0.85}
              onPress={() => handleSchoolSelect(school)}
            >
              <View style={[styles.schoolIconContainer, { backgroundColor: `${color}20` }]}>
                <Ionicons name={icon} size={28} color={color} />
              </View>
              <Text style={styles.schoolCardName}>{school.name}</Text>
              <Text style={styles.schoolCardSubtitle}>{subtitle}</Text>
              <Ionicons name="chevron-forward" size={20} color="#355070" style={{ marginTop: 8 }} />
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  // ─── Render Stats ────────────────────────────────────────
  const renderStats = () => {
    const stats = [
      {
        icon: "school-outline",
        title: "Total Students",
        value: students.length.toLocaleString(),
        sub: `Active students: ${students.length.toLocaleString()}`,
        color: "blue",
      },
      ...(isClerk
        ? []
        : [
          {
            icon: "people-outline",
            title: "Total Staff",
            value: staffList.length.toLocaleString() || "0",
            sub: "Active staff",
            color: "gold",
          },
        ]),
      {
        icon: "cash-outline",
        title: "Fees Collected (This Session)",
        value: fmtINR(feeStats.collected),
        sub: `Pending: ${fmtINR(feeStats.pending)} · Receipts: ${feeStats.receipt_count}`,
        color: "green",
      },
      ...(isClerk
        ? []
        : [
          {
            icon: "trophy-outline",
            title: "Attendance This Month",
            value: attendanceSummary?.percentage != null ? `${attendanceSummary.percentage}%` : "--",
            sub:
              attendanceSummary?.total_count > 0
                ? `${attendanceSummary.present_count.toLocaleString()} present of ${attendanceSummary.total_count.toLocaleString()} records`
                : "No attendance data yet",
            color: "amber",
          },
        ]),
    ];

    return (
      <View style={styles.statsGrid}>
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </View>
    );
  };

  // ─── Render Performance (hidden for Clerk) ──────────────
  const renderPerformance = () => {
    if (isClerk) return null;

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
                {student.attendance ?? "--"}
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

  // ─── Render Events (hidden for Clerk) ──────────────────
  const renderEvents = () => {
    if (isClerk) return null;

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
                  <Text style={styles.eventTitle} numberOfLines={1}>
                    {event.title}
                  </Text>
                  <Text style={styles.eventSchool}>{event.school_name || "All Schools"}</Text>
                </View>
                <View style={[styles.eventBadge, isHoliday ? styles.eventBadgeHoliday : styles.eventBadgeEvent]}>
                  <Text
                    style={[
                      styles.eventBadgeText,
                      isHoliday ? styles.eventBadgeTextHoliday : styles.eventBadgeTextEvent,
                    ]}
                  >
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

  // ─── Render Fee Summary (shown for non-Clerk) ──────────
  const renderFeeSummary = () => {
    if (isClerk) return null;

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

  // ─── Render Quick Actions ────────────────────────────────
  // ─── Render Quick Actions ────────────────────────────────
  // const renderQuickActions = () => {
  //   // if (isClerk) return null;

  //   <View style={styles.sectionCard}>
  //     <Text style={styles.sectionTitle}>Quick Actions</Text>
  //     <Text style={styles.sectionSub}>ERP Modules</Text>
  //     <View style={styles.quickGrid}>
  //       {QUICK_ACTIONS.map((item, index) => (
  //         <TouchableOpacity
  //           key={index}
  //           style={styles.quickItem}
  //           onPress={() => handleQuickAction(item.screen)}
  //           activeOpacity={0.7}
  //         >
  //           <View style={styles.quickIcon}>
  //             <Ionicons name={item.icon} size={22} color="#1b2b45" />
  //           </View>
  //           <Text style={styles.quickLabel}>{item.title}</Text>
  //         </TouchableOpacity>
  //       ))}
  //     </View>
  //   </View>
  // };

  const renderQuickActions = () => {

    if (isClerk) return null;

    return (
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <Text style={styles.sectionSub}>ERP Modules</Text>
        <View style={styles.quickGrid}>
          {QUICK_ACTIONS.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.quickItem}
              onPress={() => handleQuickAction(item.screen)}
              activeOpacity={0.7}
            >
              <View style={styles.quickIcon}>
                <Ionicons name={item.icon} size={22} color="#1b2b45" />
              </View>
              <Text style={styles.quickLabel}>{item.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>)
  };


  // ─── Loading State ──────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <Image source={require("../../assets/logo.png")} style={styles.logoImage} resizeMode="contain" />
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
          <TouchableOpacity activeOpacity={0.7} onPress={() => navigation.openDrawer()} style={styles.menuButton}>
            <Ionicons name="menu" size={30} color="#071828" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Admin Dashboard</Text>
            <Text style={styles.headerSub}>
              SFS School ERP • {selectedSession ? `${selectedSession.start_year}–${selectedSession.end_year}` : "----"} • Sapere Aude
            </Text>
          </View>
        </View>
        
        <View style={styles.headerRight}>
          {/* <TouchableOpacity onPress={() => setSchoolModalVisible(true)} style={styles.schoolSelectorHeader}>
            <Text style={styles.schoolSelectorText}>Select School</Text>
            <Ionicons name="chevron-down" size={18} color="#355070" />
          </TouchableOpacity> */}
          <TouchableOpacity style={{ marginLeft: 12 }} onPress={()=>navigation.navigate("NotificationScreen")}>
            <View>
              <Ionicons name="notifications-outline" size={24} color="#111" />
              {canUseNotifications && notifUnread > 0 && (
                <View style={styles.notifBadge}>
                  <Text style={styles.notifBadgeText}>
                    {notifUnread > 99 ? "99+" : String(notifUnread)}
                  </Text>
                </View>
              )}
            </View>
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
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* School Cards */}
        {renderSchoolCards()}

        {/* Stats Cards */}
        {renderStats()}

        {/* Performance Overview (hidden for Clerk) */}
        {renderPerformance()}

        {/* Events (hidden for Clerk) */}
        {renderEvents()}

        {/* Fee Summary (hidden for Clerk) */}
        {renderFeeSummary()}

        {/* Quick Actions */}
        {renderQuickActions()}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ─── Session Selector Modal ────────────────────────── */}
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

      {/* ─── School Selection Modal (Bottom Sheet) ────────── */}
      <Modal
        visible={schoolModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setSchoolModalVisible(false);
          setPendingAction(null);
        }}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => {
            setSchoolModalVisible(false);
            setPendingAction(null);
          }}
        >
          <View style={styles.schoolModalContent}>
            <View style={styles.schoolModalHandle} />
            <Text style={styles.schoolModalTitle}>Select School</Text>

            <FlatList
              data={schools}
              keyExtractor={(item) => String(item.school_id)}
              renderItem={({ item }) => {
                const color = getSchoolColor(item.school_id);
                const icon = getSchoolIcon(item.school_id);
                const subtitle = SCHOOL_SUBTITLES[item.school_id] || item.subtitle || "";
                return (
                  <TouchableOpacity
                    style={styles.schoolModalItem}
                    onPress={() => handleSchoolSelect(item)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.schoolModalIcon, { backgroundColor: `${color}20` }]}>
                      <Ionicons name={icon} size={24} color={color} />
                    </View>
                    <View style={styles.schoolModalInfo}>
                      <Text style={styles.schoolModalName}>{item.name}</Text>
                      <Text style={styles.schoolModalSubtitle}>{subtitle}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
                  </TouchableOpacity>
                );
              }}
              contentContainerStyle={{ paddingBottom: 8 }}
            />

            <TouchableOpacity
              style={styles.schoolModalClose}
              onPress={() => {
                setSchoolModalVisible(false);
                setPendingAction(null);
              }}
            >
              <Text style={styles.schoolModalCloseText}>Close</Text>
            </TouchableOpacity>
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
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  logoImage: {
    width: 84,
    height: 84,
    borderRadius: 22,
  },

  // ─── Header ──────────────────────────────────────────────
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
  notifBadge: {
    position: "absolute",
    top: -6,
    right: -10,
    backgroundColor: "#C0381A",
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#fff",
  },
  notifBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
  },
  schoolSelectorHeader: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F0F2F5",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  schoolSelectorText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#355070",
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

  // ─── Session Bar ──────────────────────────────────────────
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

  // ─── Content ──────────────────────────────────────────────
  content: {
    flex: 1,
    padding: 14,
  },

  // ─── School Cards ─────────────────────────────────────────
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

  // ─── Stats ────────────────────────────────────────────────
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

  // ─── Section Card ─────────────────────────────────────────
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

  // ─── Table ────────────────────────────────────────────────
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

  // ─── Events ───────────────────────────────────────────────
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

  // ─── Fee Summary ──────────────────────────────────────────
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

  // ─── Quick Actions ────────────────────────────────────────
  // ─── Quick Actions ────────────────────────────────────────
  quickGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  quickItem: {
    width: "30%", // 3 columns on mobile
    alignItems: "center",
    marginVertical: 8,
  },
  quickIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#EEF5FB",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 4,
  },
  quickLabel: {
    fontSize: 11,
    textAlign: "center",
    color: "#1b2b45",
    fontWeight: "500",
  },
  noDataText: {
    textAlign: "center",
    color: "#9ca3af",
    paddingVertical: 16,
    fontSize: 14,
  },

  // ─── Modals ────────────────────────────────────────────────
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

  // ─── School Selection Modal (Bottom Sheet) ──────────────
  schoolModalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 30,
    maxHeight: "80%",
    width: "100%",
    alignSelf: "center",
    marginTop: "auto",
  },
  schoolModalHandle: {
    width: 40,
    height: 4,
    backgroundColor: "#D1D5DB",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  schoolModalTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0C1A22",
    marginBottom: 16,
    textAlign: "center",
  },
  schoolModalItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    gap: 12,
  },
  schoolModalIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
  },
  schoolModalInfo: {
    flex: 1,
  },
  schoolModalName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0C1A22",
  },
  schoolModalSubtitle: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 1,
  },
  schoolModalClose: {
    paddingVertical: 12,
    marginTop: 8,
    alignItems: "center",
  },
  schoolModalCloseText: {
    fontSize: 16,
    color: "#EF4444",
    fontWeight: "600",
  },
});

