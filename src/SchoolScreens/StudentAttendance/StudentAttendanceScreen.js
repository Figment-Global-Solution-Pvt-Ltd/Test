
// // screens/StudentAttendanceScreen.js

// import React, { useState, useEffect, useCallback, useMemo } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   FlatList,
//   TouchableOpacity,
//   ScrollView,
//   Modal,
//   Alert,
//   ActivityIndicator,
//   RefreshControl,
//   Dimensions,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import {SafeAreaView} from "react-native-safe-area-context"
// import {API_URL} from "@env"

// const { width } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// const MONTHS = [
//   "January", "February", "March", "April", "May", "June",
//   "July", "August", "September", "October", "November", "December",
// ];

// const getMonthBounds = (month, year) => {
//   const lastDay = new Date(year, month, 0).getDate();
//   return {
//     start: `${year}-${String(month).padStart(2, "0")}-01`,
//     end: `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`,
//   };
// };

// // ─── Main Component ──────────────────────────────────────
// export default function StudentAttendanceScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || 1;

//   // ─── State ──────────────────────────────────────────────
//   const [viewMode, setViewMode] = useState("classes");
//   const [classes, setClasses] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [saving, setSaving] = useState(false);
//   const [refreshing, setRefreshing] = useState(false);

//   const [filters, setFilters] = useState({
//     school_id: schoolId,
//     class_id: "",
//     section_id: "",
//     month: new Date().getMonth() + 1,
//     year: new Date().getFullYear(),
//   });

//   const [periodLoading, setPeriodLoading] = useState(true);
//   const [periodConfigured, setPeriodConfigured] = useState(false);
//   const [customRange, setCustomRange] = useState({ startDate: "", endDate: "", active: false });

//   const [monthlyData, setMonthlyData] = useState({
//     students: [],
//     attendance: {},
//     holidays: [],
//     classTeachers: [],
//     stats: null,
//     lastMonthPresent: {},
//     grandTotalPresent: {},
//     thisMonthPresent: {},
//   });
//   const [editedRecords, setEditedRecords] = useState({});

//   // ─── Status picker modal ──────────────────────────────
//   const [statusPickerVisible, setStatusPickerVisible] = useState(false);
//   const [pickerTarget, setPickerTarget] = useState({ studentId: null, dateKey: null });

//   // ─── Fetch Functions ────────────────────────────────────
//   const fetchClasses = useCallback(async () => {
//     setLoading(true);
//     try {
//       const response = await fetch(`${API_URL}/classes?school_id=${schoolId}`);
//       const data = await response.json();
//       setClasses(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load classes.");
//     } finally {
//       setLoading(false);
//     }
//   }, [schoolId]);

//   const fetchAttendancePeriod = useCallback(async () => {
//     setPeriodLoading(true);
//     try {
//       const response = await fetch(`${API_URL}/attendance-periods/${schoolId}`);
//       const data = await response.json();
//       if (data?.start_date && data?.end_date) {
//         setCustomRange({ startDate: data.start_date, endDate: data.end_date, active: true });
//         setPeriodConfigured(true);
//         const { start: monthStart, end: monthEnd } = getMonthBounds(filters.month, filters.year);
//         if (monthEnd < data.start_date || monthStart > data.end_date) {
//           const [y, m] = data.start_date.split("-").map(Number);
//           setFilters(prev => ({ ...prev, month: m, year: y }));
//         }
//       } else {
//         setCustomRange({ startDate: "", endDate: "", active: false });
//         setPeriodConfigured(false);
//         setViewMode("classes");
//       }
//     } catch (error) {
//       setCustomRange({ startDate: "", endDate: "", active: false });
//       setPeriodConfigured(false);
//     } finally {
//       setPeriodLoading(false);
//     }
//   }, [schoolId, filters.month, filters.year]);

//   const fetchMonthlyAttendance = useCallback(async () => {
//     if (!filters.class_id || !periodConfigured) return;
//     setLoading(true);
//     try {
//       const url = `${API_URL}/attendance/monthly?school_id=${filters.school_id}&class_id=${filters.class_id}&section_id=${filters.section_id}&month=${filters.month}&year=${filters.year}`;
//       const response = await fetch(url);
//       const data = await response.json();
//       setMonthlyData(data);
//       setEditedRecords({});
//     } catch (error) {
//       Alert.alert("Error", "Failed to load attendance.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [filters, periodConfigured]);

//   // ─── Initial Load ──────────────────────────────────────
//   useEffect(() => {
//     fetchClasses();
//     fetchAttendancePeriod();
//   }, []);

//   // ─── Refresh ─────────────────────────────────────────────
//   const onRefresh = () => {
//     setRefreshing(true);
//     if (viewMode === "classes") {
//       fetchClasses();
//     } else {
//       fetchMonthlyAttendance();
//     }
//   };

//   // ─── Handlers ────────────────────────────────────────────
//   const handleClassSelect = (classId, sectionId) => {
//     if (!periodConfigured) {
//       Alert.alert("Info", "Attendance period is not configured.");
//       return;
//     }
//     setFilters(prev => ({ ...prev, class_id: classId, section_id: sectionId }));
//     setViewMode("register");
//     fetchMonthlyAttendance();
//   };

//   const handleStatusChange = (studentId, dateKey, value) => {
//     const upperValue = value.toUpperCase();
//     if (["P", "A", "H", ""].includes(upperValue)) {
//       setEditedRecords(prev => ({
//         ...prev,
//         [`${studentId}_${dateKey}`]: upperValue,
//       }));
//     }
//   };

//   const openStatusPicker = (studentId, dateKey) => {
//     setPickerTarget({ studentId, dateKey });
//     setStatusPickerVisible(true);
//   };

//   const selectStatus = (value) => {
//     if (pickerTarget.studentId && pickerTarget.dateKey) {
//       handleStatusChange(pickerTarget.studentId, pickerTarget.dateKey, value);
//     }
//     setStatusPickerVisible(false);
//     setPickerTarget({ studentId: null, dateKey: null });
//   };

//   const handleSave = async () => {
//     if (Object.keys(editedRecords).length === 0) {
//       Alert.alert("Info", "No changes to save.");
//       return;
//     }
//     setSaving(true);
//     try {
//       const editsByDate = {};
//       Object.keys(editedRecords).forEach(key => {
//         const [studentId, date] = key.split("_");
//         const statusMap = { P: "Present", A: "Absent", H: "Half Day" };
//         const status = statusMap[editedRecords[key]];
//         if (status) {
//           if (!editsByDate[date]) editsByDate[date] = [];
//           editsByDate[date].push({ student_id: studentId, status });
//         }
//       });
//       const promises = Object.keys(editsByDate).map(date => {
//         const payload = {
//           school_id: filters.school_id,
//           class_id: filters.class_id,
//           section_id: filters.section_id,
//           attendance_date: date,
//           attendance_records: editsByDate[date],
//         };
//         return fetch(`${API_URL}/attendance/daily`, {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify(payload),
//         });
//       });
//       await Promise.all(promises);
//       Alert.alert("Success", "Attendance saved.");
//       setEditedRecords({});
//       fetchMonthlyAttendance();
//     } catch (error) {
//       Alert.alert("Error", "Failed to save.");
//     } finally {
//       setSaving(false);
//     }
//   };

//   // ─── Memoized Dates ─────────────────────────────────────
//   const dates = useMemo(() => {
//     const totalDays = new Date(filters.year, filters.month, 0).getDate();
//     return Array.from({ length: totalDays }, (_, i) => {
//       const date = i + 1;
//       const dateObj = new Date(filters.year, filters.month - 1, date);
//       const dateKey = `${filters.year}-${String(filters.month).padStart(2, "0")}-${String(date).padStart(2, "0")}`;
//       let disabled = false;
//       if (customRange.active) {
//         if (customRange.startDate && dateKey < customRange.startDate) disabled = true;
//         if (customRange.endDate && dateKey > customRange.endDate) disabled = true;
//       }
//       return {
//         date,
//         dayName: dateObj.toLocaleDateString("en-US", { weekday: "short" }),
//         dateKey,
//         disabled,
//       };
//     });
//   }, [filters.month, filters.year, customRange]);

//   const isHoliday = (dateKey) => {
//     return monthlyData.holidays.some(h => {
//       const start = new Date(h.start_date);
//       const end = new Date(h.end_date);
//       const d = new Date(dateKey);
//       return d >= start && d <= end;
//     });
//   };

//   const getStatus = (studentId, dateKey) => {
//     const key = `${studentId}_${dateKey}`;
//     if (editedRecords[key] !== undefined) return editedRecords[key];
//     const statusMap = { Present: "P", Absent: "A", "Half Day": "H" };
//     const saved = monthlyData.attendance[studentId]?.[dateKey];
//     return statusMap[saved] || "";
//   };

//   // ─── Render Classes View ────────────────────────────────
//   const renderClassesView = () => {
//     if (loading && !refreshing) {
//       return (
//         <View style={styles.center}>
//           <ActivityIndicator size="large" color="#0C1A22" />
//           <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading classes...</Text>
//         </View>
//       );
//     }

//     return (
//       <View style={{ flex: 1 }}>
//         {!periodConfigured && !periodLoading && (
//           <View style={styles.warningBanner}>
//             <Ionicons name="warning" size={24} color="#D97706" />
//             <Text style={styles.warningText}>
//               Attendance period is not configured for this school. An admin must set the start and end dates under Admin → Attendance Period before the monthly register can be used.
//             </Text>
//           </View>
//         )}

//         <FlatList
//           data={classes}
//           keyExtractor={(item) => String(item.class_id)}
//           renderItem={({ item: cls }) => {
//             const sections = cls.sections || [];
//             return (
//               <View style={styles.classCard}>
//                 <View style={styles.classCardHeader}>
//                   <View style={styles.cardIcon}>
//                     <Ionicons name="calendar" size={22} color="#3f51b5" />
//                   </View>
//                   <Text style={styles.classCardTitle}>{cls.class_name}</Text>
//                 </View>

//                 <Text style={styles.classCardSub}>
//                   {sections.length} Sections Available
//                 </Text>

//                 <View style={styles.sectionList}>
//                   {sections.map((sec) => (
//                     <TouchableOpacity
//                       key={sec.section_id}
//                       style={[
//                         styles.sectionChip,
//                         !periodConfigured && styles.sectionChipDisabled,
//                       ]}
//                       onPress={() => handleClassSelect(cls.class_id, sec.section_id)}
//                       disabled={!periodConfigured}
//                     >
//                       <Text
//                         style={[
//                           styles.sectionChipText,
//                           !periodConfigured && styles.sectionChipTextDisabled,
//                         ]}
//                       >
//                         Section {sec.name}
//                       </Text>
//                     </TouchableOpacity>
//                   ))}
//                 </View>
//               </View>
//             );
//           }}
//           contentContainerStyle={styles.classListContent}
//           refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//           ListEmptyComponent={
//             <View style={styles.emptyState}>
//               <Text style={styles.emptyText}>No classes found.</Text>
//             </View>
//           }
//           showsVerticalScrollIndicator={false}
//         />
//       </View>
//     );
//   };

//   // ─── Render Register View ──────────────────────────────
//   const renderRegisterView = () => {
//     const className = classes.find(c => String(c.class_id) === String(filters.class_id))?.class_name || "";
//     const sectionName = monthlyData.students[0]?.section_name || "";
//     const stats = monthlyData.stats || {};

//     return (
//       <View style={styles.registerContainer}>
//         <View style={styles.registerHeader}>
//           <TouchableOpacity onPress={() => setViewMode("classes")} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={24} color="#0C1A22" />
//           </TouchableOpacity>
//           <Text style={styles.registerTitle}>
//             STUDENT ATTENDANCE REGISTER – {className}
//             {sectionName ? ` (SECTION ${sectionName})` : ""}
//           </Text>
//         </View>

//         <View style={styles.registerInfoBar}>
//           <Text style={styles.infoText}>Class Teacher: {monthlyData.classTeachers.join(", ") || "Not Assigned"}</Text>
//           <Text style={styles.infoText}>Session: {filters.year} – {filters.year + 1}</Text>
//           {customRange.active && (
//             <Text style={styles.infoText}>Period: {customRange.startDate} → {customRange.endDate}</Text>
//           )}
//         </View>

//         <View style={styles.monthPickerContainer}>
//           <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//             {MONTHS.map((m, i) => {
//               const monthNum = i + 1;
//               const { start: monthStart, end: monthEnd } = getMonthBounds(monthNum, filters.year);
//               const outOfPeriod =
//                 customRange.active &&
//                 (monthEnd < customRange.startDate || monthStart > customRange.endDate);
//               return (
//                 <TouchableOpacity
//                   key={monthNum}
//                   style={[
//                     styles.monthChip,
//                     filters.month === monthNum && styles.monthChipActive,
//                     outOfPeriod && styles.monthChipDisabled,
//                   ]}
//                   onPress={() => {
//                     if (!outOfPeriod) {
//                       setFilters(prev => ({ ...prev, month: monthNum }));
//                     }
//                   }}
//                   disabled={outOfPeriod}
//                 >
//                   <Text
//                     style={[
//                       styles.monthChipText,
//                       filters.month === monthNum && styles.monthChipTextActive,
//                       outOfPeriod && styles.monthChipTextDisabled,
//                     ]}
//                   >
//                     {m.slice(0, 3)}
//                   </Text>
//                 </TouchableOpacity>
//               );
//             })}
//           </ScrollView>
//           <TouchableOpacity onPress={fetchMonthlyAttendance} disabled={loading}>
//             <Ionicons name="refresh" size={24} color="#0C1A22" />
//           </TouchableOpacity>
//         </View>

//         {stats && (
//           <View style={styles.statsBar}>
//             {[
//               { label: "Working Days", value: stats.workingDays },
//               { label: "Total Students", value: stats.totalStudents },
//               { label: "% Attendance", value: `${stats.percentageAttendance || 0}%` },
//             ].map(s => (
//               <View key={s.label} style={styles.statItem}>
//                 <Text style={styles.statLabel}>{s.label}</Text>
//                 <Text style={styles.statValue}>{s.value}</Text>
//               </View>
//             ))}
//           </View>
//         )}

//         {loading ? (
//           <View style={styles.center}>
//             <ActivityIndicator size="large" color="#0C1A22" />
//           </View>
//         ) : (
//           <ScrollView horizontal showsHorizontalScrollIndicator={true}>
//             <View style={styles.tableContainer}>
//               <View style={[styles.tableRow, styles.headerRow]}>
//                 <View style={[styles.cell, styles.nameCell]}>
//                   <Text style={styles.headerText}>Student</Text>
//                 </View>
//                 <View style={[styles.cell, styles.rollCell]}>
//                   <Text style={styles.headerText}>Roll</Text>
//                 </View>
//                 {dates.map(d => (
//                   <View key={d.dateKey} style={[styles.cell, styles.dateCell]}>
//                     <Text style={[styles.headerText, d.dayName === "Sun" && styles.weekendText]}>
//                       {d.date}
//                     </Text>
//                     <Text style={[styles.subHeaderText, d.dayName === "Sun" && styles.weekendText]}>
//                       {d.dayName}
//                     </Text>
//                   </View>
//                 ))}
//                 <View style={[styles.cell, styles.totalCell]}>
//                   <Text style={styles.headerText}>Present</Text>
//                 </View>
//                 <View style={[styles.cell, styles.totalCell]}>
//                   <Text style={styles.headerText}>Last M</Text>
//                 </View>
//                 <View style={[styles.cell, styles.totalCell]}>
//                   <Text style={styles.headerText}>Grand</Text>
//                 </View>
//               </View>

//               {monthlyData.students.map((student) => (
//                 <View key={student.student_id} style={styles.tableRow}>
//                   <View style={[styles.cell, styles.nameCell]}>
//                     <Text style={styles.rowText}>{student.first_name} {student.last_name}</Text>
//                   </View>
//                   <View style={[styles.cell, styles.rollCell]}>
//                     <Text style={styles.rowText}>{student.roll_number}</Text>
//                   </View>
//                   {dates.map(d => {
//                     const holiday = isHoliday(d.dateKey);
//                     const status = getStatus(student.student_id, d.dateKey);
//                     const isSun = d.dayName === "Sun";
//                     const disabled = d.disabled || holiday || isSun;

//                     let displayValue = "";
//                     let statusColor = "#0C1A22";
//                     let bgColor = "transparent";

//                     if (holiday) {
//                       displayValue = "HOL";
//                       bgColor = "#FEF3C7";
//                       statusColor = "#92400E";
//                     } else if (isSun) {
//                       displayValue = "S";
//                       bgColor = "#FCE4D6";
//                       statusColor = "#999";
//                     } else if (disabled) {
//                       displayValue = "-";
//                       bgColor = "#F3F4F6";
//                       statusColor = "#999";
//                     } else {
//                       displayValue = status || "-";
//                       if (displayValue === "P") {
//                         statusColor = "#1A4A3A";
//                         bgColor = "#C6EFCE";
//                       } else if (displayValue === "A") {
//                         statusColor = "#C0381A";
//                       } else if (displayValue === "H") {
//                         statusColor = "#D97706";
//                       }
//                     }

//                     return (
//                       <TouchableOpacity
//                         key={d.dateKey}
//                         style={[styles.cell, styles.dateCell, { backgroundColor: bgColor }]}
//                         onPress={() => {
//                           if (!disabled) {
//                             openStatusPicker(student.student_id, d.dateKey);
//                           }
//                         }}
//                         disabled={disabled}
//                       >
//                         <Text style={[styles.rowText, { color: statusColor, fontWeight: status ? "700" : "400" }]}>
//                           {displayValue}
//                         </Text>
//                       </TouchableOpacity>
//                     );
//                   })}
//                   <View style={[styles.cell, styles.totalCell, { backgroundColor: "#F0F4FF" }]}>
//                     <Text style={[styles.rowText, { fontWeight: "700", color: "#1a237e" }]}>
//                       {monthlyData.thisMonthPresent?.[student.student_id] ?? 0}
//                     </Text>
//                   </View>
//                   <View style={[styles.cell, styles.totalCell, { backgroundColor: "#F0F4FF" }]}>
//                     <Text style={styles.rowText}>
//                       {monthlyData.lastMonthPresent?.[student.student_id] ?? 0}
//                     </Text>
//                   </View>
//                   <View style={[styles.cell, styles.totalCell, { backgroundColor: "#E8EAF6" }]}>
//                     <Text style={[styles.rowText, { fontWeight: "700", color: "#1a237e" }]}>
//                       {monthlyData.grandTotalPresent?.[student.student_id] ?? 0}
//                     </Text>
//                   </View>
//                 </View>
//               ))}
//             </View>
//           </ScrollView>
//         )}

//         <View style={styles.registerControls}>
//           <View style={styles.legend}>
//             <Text style={styles.legendText}>P = Present, A = Absent, H = Half-day</Text>
//           </View>
//           {Object.keys(editedRecords).length > 0 && (
//             <View style={styles.pendingBadge}>
//               <Text style={styles.pendingText}>{Object.keys(editedRecords).length} changes pending…</Text>
//             </View>
//           )}
//           <View style={styles.actionButtons}>
//             <TouchableOpacity
//               style={[styles.saveButton, (saving || Object.keys(editedRecords).length === 0) && styles.saveButtonDisabled]}
//               onPress={handleSave}
//               disabled={saving || Object.keys(editedRecords).length === 0}
//             >
//               {saving ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveButtonText}>Save Register</Text>}
//             </TouchableOpacity>
//             <TouchableOpacity style={styles.exportButton} onPress={() => Alert.alert("Info", "Export coming soon.")}>
//               <Ionicons name="download" size={20} color="#1A4A3A" />
//               <Text style={styles.exportButtonText}>Export</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </View>
//     );
//   };

//   // ─── Main Render ────────────────────────────────────────
//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.header}>
//         <Text style={styles.headerTitle}>
//           {viewMode === "classes" ? "Attendance Hub" : "Monthly Register"}
//         </Text>
//         <Text style={styles.headerSub}>
//           {viewMode === "classes"
//             ? "Select a class to mark attendance"
//             : "Class Register Management"}
//         </Text>
//       </View>

//       {viewMode === "classes" ? renderClassesView() : renderRegisterView()}

//       {/* Status Picker Modal */}
//       <Modal visible={statusPickerVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Select Status</Text>
//             {["P", "A", "H", ""].map(opt => (
//               <TouchableOpacity
//                 key={opt || "clear"}
//                 style={styles.modalItem}
//                 onPress={() => selectStatus(opt)}
//               >
//                 <Text style={[styles.modalItemText, !opt && styles.modalItemClear]}>
//                   {opt || "Clear"}
//                 </Text>
//               </TouchableOpacity>
//             ))}
//             <TouchableOpacity style={styles.modalCancel} onPress={() => setStatusPickerVisible(false)}>
//               <Text style={styles.modalCancelText}>Cancel</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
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
//   header: {
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     backgroundColor: "#fff",
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   headerTitle: {
//     fontSize: 24,
//     fontWeight: "900",
//     color: "#1a237e",
//     letterSpacing: -0.5,
//   },
//   headerSub: {
//     fontSize: 14,
//     color: "#64748B",
//     marginTop: 2,
//   },
//   center: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//   },

//   // ── Warning Banner ──────────────────────────────────────
//   warningBanner: {
//     flexDirection: "row",
//     alignItems: "flex-start",
//     backgroundColor: "#FEF3C7",
//     borderWidth: 1,
//     borderColor: "#FCD34D",
//     borderRadius: 8,
//     padding: 12,
//     margin: 16,
//     gap: 10,
//   },
//   warningText: {
//     flex: 1,
//     fontSize: 13,
//     color: "#92400E",
//     lineHeight: 20,
//   },

//   // ── Classes View ────────────────────────────────────────
//   classListContent: {
//     padding: 16,
//     paddingBottom: 40,
//   },
//   classCard: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     shadowColor: "#000",
//     shadowOpacity: 0.04,
//     shadowRadius: 4,
//     shadowOffset: { width: 0, height: 2 },
//     elevation: 2,
//   },
//   classCardHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 10,
//     marginBottom: 6,
//   },
//   cardIcon: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     backgroundColor: "#E8EAF6",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   classCardTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   classCardSub: {
//     fontSize: 14,
//     color: "#64748B",
//     marginBottom: 12,
//   },
//   sectionList: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 8,
//   },
//   sectionChip: {
//     backgroundColor: "#F1F5F9",
//     paddingHorizontal: 14,
//     paddingVertical: 6,
//     borderRadius: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   sectionChipDisabled: {
//     opacity: 0.45,
//   },
//   sectionChipText: {
//     fontSize: 13,
//     fontWeight: "500",
//     color: "#1e293b",
//   },
//   sectionChipTextDisabled: {
//     color: "#94A3B8",
//   },
//   emptyState: {
//     alignItems: "center",
//     paddingVertical: 60,
//   },
//   emptyText: {
//     fontSize: 16,
//     color: "#94A3B8",
//   },

//   // ── Register View ──────────────────────────────────────
//   registerContainer: {
//     flex: 1,
//     padding: 16,
//   },
//   registerHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 12,
//   },
//   backButton: {
//     marginRight: 10,
//   },
//   registerTitle: {
//     flex: 1,
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   registerInfoBar: {
//     backgroundColor: "#F8FAFC",
//     padding: 10,
//     borderRadius: 8,
//     marginBottom: 12,
//   },
//   infoText: {
//     fontSize: 12,
//     color: "#475569",
//     marginVertical: 2,
//   },
//   monthPickerContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     marginBottom: 12,
//     gap: 12,
//   },
//   monthChip: {
//     paddingHorizontal: 14,
//     paddingVertical: 6,
//     borderRadius: 16,
//     backgroundColor: "#E2E8F0",
//     marginRight: 8,
//   },
//   monthChipActive: {
//     backgroundColor: "#0C1A22",
//   },
//   monthChipDisabled: {
//     opacity: 0.4,
//   },
//   monthChipText: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#475569",
//   },
//   monthChipTextActive: {
//     color: "#fff",
//   },
//   monthChipTextDisabled: {
//     color: "#94A3B8",
//   },
//   statsBar: {
//     flexDirection: "row",
//     justifyContent: "space-around",
//     backgroundColor: "#F0F4FF",
//     paddingVertical: 8,
//     borderRadius: 8,
//     marginBottom: 12,
//   },
//   statItem: {
//     alignItems: "center",
//   },
//   statLabel: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#5a6a9a",
//     textTransform: "uppercase",
//     letterSpacing: 0.6,
//   },
//   statValue: {
//     fontSize: 16,
//     fontWeight: "800",
//     color: "#1a237e",
//   },
//   tableContainer: {
//     minWidth: "100%",
//   },
//   tableRow: {
//     flexDirection: "row",
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   headerRow: {
//     backgroundColor: "#F1F5F9",
//     borderBottomWidth: 2,
//     borderBottomColor: "#E2E8F0",
//   },
//   cell: {
//     paddingVertical: 6,
//     paddingHorizontal: 4,
//     justifyContent: "center",
//     alignItems: "center",
//     minHeight: 36,
//   },
//   nameCell: {
//     minWidth: 100,
//     alignItems: "flex-start",
//     paddingLeft: 8,
//   },
//   rollCell: {
//     minWidth: 40,
//   },
//   dateCell: {
//     minWidth: 44,
//   },
//   totalCell: {
//     minWidth: 50,
//   },
//   headerText: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#475569",
//     textAlign: "center",
//   },
//   subHeaderText: {
//     fontSize: 8,
//     color: "#94A3B8",
//     textAlign: "center",
//   },
//   weekendText: {
//     color: "#EF4444",
//   },
//   rowText: {
//     fontSize: 12,
//     color: "#0C1A22",
//     textAlign: "center",
//   },
//   registerControls: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     alignItems: "center",
//     justifyContent: "space-between",
//     marginTop: 12,
//     paddingVertical: 12,
//     borderTopWidth: 1,
//     borderTopColor: "#E2E8F0",
//   },
//   legend: {
//     flex: 1,
//   },
//   legendText: {
//     fontSize: 12,
//     color: "#666",
//     fontWeight: "600",
//   },
//   pendingBadge: {
//     backgroundColor: "#E8F0FE",
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 12,
//   },
//   pendingText: {
//     fontSize: 12,
//     fontWeight: "600",
//     color: "#1a237e",
//   },
//   actionButtons: {
//     flexDirection: "row",
//     gap: 8,
//   },
//   saveButton: {
//     backgroundColor: "#0C1A22",
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     borderRadius: 8,
//   },
//   saveButtonDisabled: {
//     opacity: 0.5,
//   },
//   saveButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   exportButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "transparent",
//     borderWidth: 1,
//     borderColor: "#1A4A3A",
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderRadius: 8,
//     gap: 4,
//   },
//   exportButtonText: {
//     color: "#1A4A3A",
//     fontWeight: "600",
//   },

//   // ─── Modal ──────────────────────────────────────────────
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 20,
//   },
//   modalContainer: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 20,
//     width: width - 48,
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//     textAlign: "center",
//     marginBottom: 12,
//   },
//   modalItem: {
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//     alignItems: "center",
//   },
//   modalItemText: {
//     fontSize: 18,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   modalItemClear: {
//     color: "#EF4444",
//   },
//   modalCancel: {
//     paddingVertical: 12,
//     marginTop: 8,
//   },
//   modalCancelText: {
//     fontSize: 16,
//     color: "#EF4444",
//     textAlign: "center",
//     fontWeight: "600",
//   },
// });


// =======================


// // screens/StudentAttendance/StudentAttendanceScreen.js
// import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   FlatList,
//   TouchableOpacity,
//   ScrollView,
//   Modal,
//   Alert,
//   ActivityIndicator,
//   RefreshControl,
//   Dimensions,
//   TextInput,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { API_URL } from "@env";

// const { width } = Dimensions.get("window");

// // ─── Constants ──────────────────────────────────────────────
// const MONTHS = [
//   "January", "February", "March", "April", "May", "June",
//   "July", "August", "September", "October", "November", "December",
// ];

// const getISTNow = () => {
//   const now = new Date();
//   return new Date(now.getTime() + 330 * 60000);
// };

// const formatDateKey = (date) => {
//   const d = new Date(date);
//   return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
// };

// const shiftDateKey = (dateKey, offsetDays) => {
//   const d = new Date(dateKey);
//   d.setDate(d.getDate() + offsetDays);
//   return formatDateKey(d);
// };

// const getWeekRangeForDate = (dateValue) => {
//   const current = new Date(dateValue);
//   const day = current.getDay();
//   const diffToMonday = day === 0 ? 6 : day - 1;
//   const start = new Date(current);
//   start.setDate(start.getDate() - diffToMonday);
//   const end = new Date(start);
//   end.setDate(start.getDate() + 6);
//   return {
//     startDate: formatDateKey(start),
//     endDate: formatDateKey(end),
//   };
// };

// const getMonthAnchorWeekRange = (month, year, today = getISTNow()) => {
//   if (today.getMonth() + 1 === Number(month) && today.getFullYear() === Number(year)) {
//     return getWeekRangeForDate(today);
//   }
//   const firstDay = new Date(year, month - 1, 1);
//   return getWeekRangeForDate(firstDay);
// };

// const formatRangeLabel = (startDate, endDate) => {
//   if (!startDate || !endDate) return "";
//   const start = new Date(startDate);
//   const end = new Date(endDate);
//   return `${start.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })} - ${end.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`;
// };

// // ─── Main Component ──────────────────────────────────────
// export default function StudentAttendanceScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || route.params?.params?.schoolId || 1;

//   // ─── State ──────────────────────────────────────────────
//   const [viewMode, setViewMode] = useState("classes");
//   const [classes, setClasses] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [saving, setSaving] = useState(false);
//   const [refreshing, setRefreshing] = useState(false);

//   const [filters, setFilters] = useState({
//     school_id: schoolId,
//     class_id: "",
//     section_id: "",
//     month: getISTNow().getMonth() + 1,
//     year: getISTNow().getFullYear(),
//     weekStart: getWeekRangeForDate(getISTNow()).startDate,
//     weekEnd: getWeekRangeForDate(getISTNow()).endDate,
//   });

//   const [periodLoading, setPeriodLoading] = useState(true);
//   const [periodConfigured, setPeriodConfigured] = useState(false);
//   const [customRange, setCustomRange] = useState({
//     startDate: "",
//     endDate: "",
//     active: false,
//   });

//   const [monthlyData, setMonthlyData] = useState({
//     students: [],
//     attendance: {},
//     holidays: [],
//     classTeachers: [],
//     stats: null,
//     lastMonthPresent: {},
//     grandTotalPresent: {},
//     thisMonthPresent: {},
//     dates: [],
//     range: { start_date: "", end_date: "", label: "" },
//   });
//   const [editedRecords, setEditedRecords] = useState({});

//   // Pagination
//   const [page, setPage] = useState(1);
//   const [rowsPerPage, setRowsPerPage] = useState(10);
//   const [totalStudents, setTotalStudents] = useState(0);

//   // Absentees modal
//   const [absenteesOpen, setAbsenteesOpen] = useState(false);
//   const [absenteesDate, setAbsenteesDate] = useState(formatDateKey(getISTNow()));
//   const [absenteesData, setAbsenteesData] = useState(null);
//   const [absenteesLoading, setAbsenteesLoading] = useState(false);

//   // Status picker modal
//   const [statusPickerVisible, setStatusPickerVisible] = useState(false);
//   const [pickerTarget, setPickerTarget] = useState({ studentId: null, dateKey: null });

//   // ─── Fetch Functions ────────────────────────────────────
//   const fetchClasses = useCallback(async () => {
//     setLoading(true);
//     try {
//       const response = await fetch(`${API_URL}/classes?school_id=${schoolId}`);
//       const data = await response.json();
//       setClasses(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load classes.");
//     } finally {
//       setLoading(false);
//     }
//   }, [schoolId]);

//   const fetchAttendancePeriod = useCallback(async () => {
//     setPeriodLoading(true);
//     try {
//       const response = await fetch(`${API_URL}/attendance-periods/${schoolId}`);
//       const data = await response.json();
//       if (data?.start_date && data?.end_date) {
//         setCustomRange({
//           startDate: data.start_date,
//           endDate: data.end_date,
//           active: true,
//         });
//         setPeriodConfigured(true);
//       } else {
//         setCustomRange({ startDate: "", endDate: "", active: false });
//         setPeriodConfigured(false);
//       }
//     } catch (error) {
//       setCustomRange({ startDate: "", endDate: "", active: false });
//       setPeriodConfigured(false);
//     } finally {
//       setPeriodLoading(false);
//     }
//   }, [schoolId]);

//   const fetchMonthlyAttendance = useCallback(async (overrideFilters, options = {}) => {
//     const activeFilters = overrideFilters || filters;
//     if (!activeFilters.class_id || !activeFilters.school_id) return;
//     setLoading(true);
//     try {
//       const pageValue = options.page ?? page;
//       const rowsValue = options.rowsPerPage ?? rowsPerPage;
//       const url = `${API_URL}/attendance/monthly?school_id=${activeFilters.school_id}&class_id=${activeFilters.class_id}&section_id=${activeFilters.section_id || ""}&month=${activeFilters.month}&year=${activeFilters.year}&view=week&start_date=${activeFilters.weekStart}&end_date=${activeFilters.weekEnd}&page=${pageValue}&limit=${rowsValue}`;
//       const response = await fetch(url);
//       const data = await response.json();
//       setMonthlyData(data);
//       setTotalStudents(data.stats?.totalStudents || data.students?.length || 0);
//       setEditedRecords({});
//       setViewMode("register");
//     } catch (error) {
//       Alert.alert("Error", "Failed to load attendance.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [filters, page, rowsPerPage]);

//   // ─── Initial Load ──────────────────────────────────────
//   useEffect(() => {
//     fetchClasses();
//     fetchAttendancePeriod();
//   }, []);

//   // ─── Refresh ─────────────────────────────────────────────
//   const onRefresh = () => {
//     setRefreshing(true);
//     if (viewMode === "classes") {
//       fetchClasses();
//     } else {
//       fetchMonthlyAttendance();
//     }
//   };

//   // ─── Handlers ────────────────────────────────────────────
//   const handleClassSelect = (classId, sectionId) => {
//     if (!periodConfigured) {
//       Alert.alert("Info", "Attendance period is not configured. Please contact admin.");
//       return;
//     }
//     const newFilters = { ...filters, class_id: classId, section_id: sectionId || "" };
//     setFilters(newFilters);
//     setPage(1);
//     fetchMonthlyAttendance(newFilters, { page: 1, rowsPerPage });
//   };

//   const handleWeekChange = (direction) => {
//     const day = direction === "prev" ? filters.weekStart : filters.weekEnd;
//     const offset = direction === "prev" ? -1 : 1;
//     const newDay = shiftDateKey(day, offset);
//     const newRange = getWeekRangeForDate(newDay);
//     const shiftedMonth = new Date(newRange.startDate);
//     const nextFilters = {
//       ...filters,
//       weekStart: newRange.startDate,
//       weekEnd: newRange.endDate,
//       month: shiftedMonth.getMonth() + 1,
//       year: shiftedMonth.getFullYear(),
//     };
//     setFilters(nextFilters);
//     setPage(1);
//     fetchMonthlyAttendance(nextFilters, { page: 1, rowsPerPage });
//   };

//   const handleMonthChange = (month) => {
//     const anchor = getMonthAnchorWeekRange(month, filters.year);
//     const nextFilters = {
//       ...filters,
//       month,
//       weekStart: anchor.startDate,
//       weekEnd: anchor.endDate,
//     };
//     setFilters(nextFilters);
//     setPage(1);
//     fetchMonthlyAttendance(nextFilters, { page: 1, rowsPerPage });
//   };

//   const handleStatusChange = (studentId, dateKey, value) => {
//     const upperValue = value.toUpperCase();
//     if (["P", "A", "H", ""].includes(upperValue)) {
//       setEditedRecords(prev => ({
//         ...prev,
//         [`${studentId}_${dateKey}`]: upperValue,
//       }));
//     }
//   };

//   const openStatusPicker = (studentId, dateKey) => {
//     setPickerTarget({ studentId, dateKey });
//     setStatusPickerVisible(true);
//   };

//   const selectStatus = (value) => {
//     if (pickerTarget.studentId && pickerTarget.dateKey) {
//       handleStatusChange(pickerTarget.studentId, pickerTarget.dateKey, value);
//     }
//     setStatusPickerVisible(false);
//     setPickerTarget({ studentId: null, dateKey: null });
//   };

//   const handleSave = async () => {
//     if (Object.keys(editedRecords).length === 0) {
//       Alert.alert("Info", "No changes to save.");
//       return;
//     }
//     setSaving(true);
//     try {
//       const editsByDate = {};
//       Object.keys(editedRecords).forEach(key => {
//         const [studentId, date] = key.split("_");
//         const statusMap = { P: "Present", A: "Absent", H: "Half Day" };
//         const status = statusMap[editedRecords[key]];
//         if (status) {
//           if (!editsByDate[date]) editsByDate[date] = [];
//           editsByDate[date].push({ student_id: studentId, status });
//         }
//       });
//       const promises = Object.keys(editsByDate).map(date => {
//         const payload = {
//           school_id: filters.school_id,
//           class_id: filters.class_id,
//           section_id: filters.section_id || "",
//           attendance_date: date,
//           attendance_records: editsByDate[date],
//         };
//         return fetch(`${API_URL}/attendance/daily`, {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify(payload),
//         });
//       });
//       await Promise.all(promises);
//       Alert.alert("Success", "Attendance saved successfully.");
//       setEditedRecords({});
//       fetchMonthlyAttendance();
//     } catch (error) {
//       Alert.alert("Error", "Failed to save attendance.");
//     } finally {
//       setSaving(false);
//     }
//   };

//   // ─── Memoized Values ─────────────────────────────────────
//   const dates = useMemo(() => {
//     return monthlyData.dates || [];
//   }, [monthlyData.dates]);

//   const holidaySet = useMemo(() => {
//     const set = new Set();
//     for (const h of monthlyData.holidays || []) {
//       if (h.event_type === 'Report Showing') continue;
//       const dStart = new Date(h.start_date);
//       const start = formatDateKey(dStart);
//       const dEnd = new Date(h.end_date);
//       const end = formatDateKey(dEnd);
//       let cur = start;
//       while (cur <= end) {
//         set.add(cur);
//         const d = new Date(cur);
//         d.setDate(d.getDate() + 1);
//         cur = formatDateKey(d);
//       }
//     }
//     return set;
//   }, [monthlyData.holidays]);

//   const reportDaySet = useMemo(() => {
//     const set = new Set();
//     for (const h of monthlyData.holidays || []) {
//       if (h.event_type !== 'Report Showing') continue;
//       const dStart = new Date(h.start_date);
//       const start = formatDateKey(dStart);
//       const dEnd = new Date(h.end_date);
//       const end = formatDateKey(dEnd);
//       let cur = start;
//       while (cur <= end) {
//         set.add(cur);
//         const d = new Date(cur);
//         d.setDate(d.getDate() + 1);
//         cur = formatDateKey(d);
//       }
//     }
//     return set;
//   }, [monthlyData.holidays]);

//   const isHoliday = (dateKey) => holidaySet.has(dateKey) || reportDaySet.has(dateKey);
//   const isReportDay = (dateKey) => reportDaySet.has(dateKey);

//   const getStatus = (studentId, dateKey) => {
//     const key = `${studentId}_${dateKey}`;
//     if (editedRecords[key] !== undefined) return editedRecords[key];
//     const statusMap = { Present: "P", Absent: "A", "Half Day": "H" };
//     const saved = monthlyData.attendance[studentId]?.[dateKey];
//     return statusMap[saved] || "";
//   };

//   const totalPages = Math.max(1, Math.ceil(totalStudents / rowsPerPage));

//   // ─── Render Classes View ────────────────────────────────
//   const renderClassesView = () => {
//     if ((loading || periodLoading) && !refreshing) {
//       return (
//         <View style={styles.center}>
//           <ActivityIndicator size="large" color="#0C1A22" />
//           <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading...</Text>
//         </View>
//       );
//     }

//     return (
//       <View style={{ flex: 1 }}>
//         {!periodConfigured && !periodLoading && (
//           <View style={styles.warningBanner}>
//             <Ionicons name="warning" size={24} color="#D97706" />
//             <Text style={styles.warningText}>
//               Attendance period is not configured for this school. An admin must set the start and end dates under Admin → Attendance Period before the register can be used.
//             </Text>
//           </View>
//         )}

//         <FlatList
//           data={classes}
//           keyExtractor={(item) => String(item.class_id)}
//           renderItem={({ item: cls }) => {
//             const sections = cls.sections || [];
//             return (
//               <View style={styles.classCard}>
//                 <View style={styles.classCardHeader}>
//                   <View style={styles.cardIcon}>
//                     <Ionicons name="calendar" size={22} color="#3f51b5" />
//                   </View>
//                   <Text style={styles.classCardTitle}>{cls.class_name}</Text>
//                 </View>

//                 <Text style={styles.classCardSub}>
//                   {sections.length} Sections Available
//                 </Text>

//                 <View style={styles.sectionList}>
//                   {sections.map((sec) => (
//                     <TouchableOpacity
//                       key={sec.section_id}
//                       style={[
//                         styles.sectionChip,
//                         !periodConfigured && styles.sectionChipDisabled,
//                       ]}
//                       onPress={() => handleClassSelect(cls.class_id, sec.section_id)}
//                       disabled={!periodConfigured}
//                     >
//                       <Text
//                         style={[
//                           styles.sectionChipText,
//                           !periodConfigured && styles.sectionChipTextDisabled,
//                         ]}
//                       >
//                         Section {sec.name}
//                       </Text>
//                     </TouchableOpacity>
//                   ))}
//                 </View>
//               </View>
//             );
//           }}
//           contentContainerStyle={styles.classListContent}
//           refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//           ListEmptyComponent={
//             <View style={styles.emptyState}>
//               <Text style={styles.emptyText}>No classes found.</Text>
//             </View>
//           }
//           showsVerticalScrollIndicator={false}
//         />
//       </View>
//     );
//   };

//   // ─── Render Register View ──────────────────────────────
//   const renderRegisterView = () => {
//     const className = classes.find(c => String(c.class_id) === String(filters.class_id))?.class_name || "";
//     const sectionName = monthlyData.students[0]?.section_name || "";
//     const stats = monthlyData.stats || {};
//     const rangeLabel = monthlyData.range?.label || formatRangeLabel(filters.weekStart, filters.weekEnd);

//     return (
//       <View style={styles.registerContainer}>
//         {/* Register Header */}
//         <View style={styles.registerHeader}>
//           <TouchableOpacity onPress={() => setViewMode("classes")} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={24} color="#0C1A22" />
//           </TouchableOpacity>
//           <Text style={styles.registerTitle}>
//             WEEKLY ATTENDANCE REGISTER – {className}
//             {sectionName ? ` (SECTION ${sectionName})` : ""}
//           </Text>
//         </View>

//         {/* Info Bar */}
//         <View style={styles.registerInfoBar}>
//           <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//             <View style={styles.infoRow}>
//               <Text style={styles.infoText}>Class Teacher: {monthlyData.classTeachers?.join(", ") || "Not Assigned"}</Text>
//               <Text style={styles.infoText}>Session: {filters.year} – {filters.year + 1}</Text>
//               {customRange.active && (
//                 <Text style={styles.infoText}>Period: {customRange.startDate} → {customRange.endDate}</Text>
//               )}
//               {rangeLabel && (
//                 <Text style={styles.infoText}>Week: {rangeLabel}</Text>
//               )}
//               <Text style={styles.infoText}>
//                 Today: {getISTNow().toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short", year: "numeric" })}
//               </Text>
//             </View>
//           </ScrollView>
//         </View>

//         {/* Week Navigation */}
//         <View style={styles.weekNavContainer}>
//           <TouchableOpacity
//             style={styles.weekNavButton}
//             onPress={() => handleWeekChange("prev")}
//             disabled={loading}
//           >
//             <Ionicons name="chevron-back" size={24} color={loading ? "#CBD5E1" : "#0C1A22"} />
//           </TouchableOpacity>

//           <View style={styles.weekLabel}>
//             <Text style={styles.weekLabelText}>
//               {rangeLabel || "Select Week"}
//             </Text>
//           </View>

//           <TouchableOpacity
//             style={styles.weekNavButton}
//             onPress={() => handleWeekChange("next")}
//             disabled={loading}
//           >
//             <Ionicons name="chevron-forward" size={24} color={loading ? "#CBD5E1" : "#0C1A22"} />
//           </TouchableOpacity>

//           <TouchableOpacity onPress={() => fetchMonthlyAttendance()} disabled={loading} style={styles.refreshButton}>
//             <Ionicons name="refresh" size={24} color={loading ? "#CBD5E1" : "#0C1A22"} />
//           </TouchableOpacity>
//         </View>

//         {/* Month Picker */}
//         <View style={styles.monthPickerContainer}>
//           <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//             {MONTHS.map((m, i) => {
//               const monthNum = i + 1;
//               const monthStart = `${filters.year}-${String(monthNum).padStart(2, "0")}-01`;
//               const monthEndObj = new Date(filters.year, monthNum, 0);
//               const monthEnd = `${monthEndObj.getFullYear()}-${String(monthEndObj.getMonth() + 1).padStart(2, "0")}-${String(monthEndObj.getDate()).padStart(2, "0")}`;
//               const outOfPeriod = customRange.active && (monthEnd < customRange.startDate || monthStart > customRange.endDate);
//               return (
//                 <TouchableOpacity
//                   key={monthNum}
//                   style={[
//                     styles.monthChip,
//                     filters.month === monthNum && styles.monthChipActive,
//                     outOfPeriod && styles.monthChipDisabled,
//                   ]}
//                   onPress={() => !outOfPeriod && handleMonthChange(monthNum)}
//                   disabled={outOfPeriod || loading}
//                 >
//                   <Text
//                     style={[
//                       styles.monthChipText,
//                       filters.month === monthNum && styles.monthChipTextActive,
//                       outOfPeriod && styles.monthChipTextDisabled,
//                     ]}
//                   >
//                     {m.slice(0, 3)}
//                   </Text>
//                 </TouchableOpacity>
//               );
//             })}
//           </ScrollView>
//         </View>

//         {/* Stats Bar */}
//         {stats && (
//           <View style={styles.statsBar}>
//             {[
//               { label: "Working Days", value: stats.workingDays || 0 },
//               { label: "Total Students", value: stats.totalStudents || 0 },
//               { label: "% Attendance", value: `${stats.percentageAttendance || 0}%` },
//             ].map(s => (
//               <View key={s.label} style={styles.statItem}>
//                 <Text style={styles.statLabel}>{s.label}</Text>
//                 <Text style={styles.statValue}>{s.value}</Text>
//               </View>
//             ))}
//           </View>
//         )}

//         {/* Table */}
//         {loading ? (
//           <View style={styles.center}>
//             <ActivityIndicator size="large" color="#0C1A22" />
//           </View>
//         ) : (
//           <>
//             <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.tableScroll}>
//               <View style={styles.tableContainer}>
//                 <View style={[styles.tableRow, styles.headerRow]}>
//                   <View style={[styles.cell, styles.nameCell]}>
//                     <Text style={styles.headerText}>Student</Text>
//                   </View>
//                   <View style={[styles.cell, styles.rollCell]}>
//                     <Text style={styles.headerText}>Roll</Text>
//                   </View>
//                   {dates.map(d => (
//                     <View key={d.dateKey || d.date} style={[styles.cell, styles.dateCell]}>
//                       <Text style={[styles.headerText, d.offDay && styles.weekendText]}>
//                         {d.date || d.dateKey?.split("-")[2]}
//                       </Text>
//                       <Text style={[styles.subHeaderText, d.offDay && styles.weekendText]}>
//                         {d.dayName?.slice(0, 3) || ""}
//                       </Text>
//                     </View>
//                   ))}
//                   <View style={[styles.cell, styles.totalCell]}>
//                     <Text style={styles.headerText}>Month</Text>
//                   </View>
//                   <View style={[styles.cell, styles.totalCell]}>
//                     <Text style={styles.headerText}>Last M</Text>
//                   </View>
//                   <View style={[styles.cell, styles.totalCell]}>
//                     <Text style={styles.headerText}>Grand</Text>
//                   </View>
//                 </View>

//                 {monthlyData.students?.map((student) => (
//                   <View key={student.student_id} style={styles.tableRow}>
//                     <View style={[styles.cell, styles.nameCell]}>
//                       <Text style={styles.rowText} numberOfLines={2}>
//                         {student.first_name} {student.last_name}
//                       </Text>
//                     </View>
//                     <View style={[styles.cell, styles.rollCell]}>
//                       <Text style={styles.rowText}>{student.roll_number || "-"}</Text>
//                     </View>
//                     {dates.map(d => {
//                       const dateKey = d.dateKey || d.date;
//                       const holiday = isHoliday(dateKey);
//                       const reportDay = isReportDay(dateKey);
//                       const status = getStatus(student.student_id, dateKey);
//                       const isOffDay = d.offDay === true;

//                       let displayValue = "";
//                       let statusColor = "#0C1A22";
//                       let bgColor = "transparent";

//                       if (isOffDay) {
//                         displayValue = d.dayName?.slice(0, 3).toUpperCase() || "";
//                         bgColor = "#FCE4D6";
//                         statusColor = "#b45309";
//                       } else if (holiday) {
//                         displayValue = reportDay ? "RD" : "H";
//                         bgColor = "#FEF3C7";
//                         statusColor = reportDay ? "#D97706" : "#92400E";
//                       } else if (status) {
//                         displayValue = status;
//                         if (status === "P") {
//                           statusColor = "#1A4A3A";
//                           bgColor = "#C6EFCE";
//                         } else if (status === "A") {
//                           statusColor = "#C0381A";
//                           bgColor = "rgba(220,38,38,0.08)";
//                         } else if (status === "H") {
//                           statusColor = "#D97706";
//                         }
//                       } else {
//                         displayValue = "-";
//                         statusColor = "#94A3B8";
//                       }

//                       const isEditable = !isOffDay && !holiday && !reportDay;

//                       return (
//                         <TouchableOpacity
//                           key={dateKey}
//                           style={[styles.cell, styles.dateCell, { backgroundColor: bgColor }]}
//                           onPress={() => {
//                             if (isEditable) {
//                               openStatusPicker(student.student_id, dateKey);
//                             }
//                           }}
//                           disabled={!isEditable}
//                         >
//                           <Text style={[styles.rowText, { color: statusColor, fontWeight: status ? "700" : "400" }]}>
//                             {displayValue}
//                           </Text>
//                         </TouchableOpacity>
//                       );
//                     })}
//                     <View style={[styles.cell, styles.totalCell, { backgroundColor: "#F0F4FF" }]}>
//                       <Text style={[styles.rowText, { fontWeight: "700", color: "#1a237e" }]}>
//                         {monthlyData.thisMonthPresent?.[student.student_id] ?? 0}
//                       </Text>
//                     </View>
//                     <View style={[styles.cell, styles.totalCell, { backgroundColor: "#F0F4FF" }]}>
//                       <Text style={styles.rowText}>
//                         {monthlyData.lastMonthPresent?.[student.student_id] ?? 0}
//                       </Text>
//                     </View>
//                     <View style={[styles.cell, styles.totalCell, { backgroundColor: "#E8EAF6" }]}>
//                       <Text style={[styles.rowText, { fontWeight: "700", color: "#1a237e" }]}>
//                         {monthlyData.grandTotalPresent?.[student.student_id] ?? 0}
//                       </Text>
//                     </View>
//                   </View>
//                 ))}
//               </View>
//             </ScrollView>

//             {/* Pagination */}
//             {totalPages > 1 && (
//               <View style={styles.pagination}>
//                 <TouchableOpacity
//                   style={[styles.pageButton, page === 1 && styles.pageButtonDisabled]}
//                   onPress={() => {
//                     if (page > 1) {
//                       setPage(page - 1);
//                       fetchMonthlyAttendance(undefined, { page: page - 1, rowsPerPage });
//                     }
//                   }}
//                   disabled={page === 1}
//                 >
//                   <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
//                 </TouchableOpacity>
//                 <Text style={styles.pageText}>{page} / {totalPages}</Text>
//                 <TouchableOpacity
//                   style={[styles.pageButton, page === totalPages && styles.pageButtonDisabled]}
//                   onPress={() => {
//                     if (page < totalPages) {
//                       setPage(page + 1);
//                       fetchMonthlyAttendance(undefined, { page: page + 1, rowsPerPage });
//                     }
//                   }}
//                   disabled={page === totalPages}
//                 >
//                   <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
//                 </TouchableOpacity>
//               </View>
//             )}
//           </>
//         )}

//         {/* Controls */}
//         <View style={styles.registerControls}>
//           <View style={styles.legend}>
//             <Text style={styles.legendText}>P = Present, A = Absent, H = Half-day</Text>
//           </View>
//           {Object.keys(editedRecords).length > 0 && (
//             <View style={styles.pendingBadge}>
//               <Text style={styles.pendingText}>{Object.keys(editedRecords).length} changes pending…</Text>
//             </View>
//           )}
//           <View style={styles.actionButtons}>
//             <TouchableOpacity
//               style={[styles.saveButton, (saving || Object.keys(editedRecords).length === 0) && styles.saveButtonDisabled]}
//               onPress={handleSave}
//               disabled={saving || Object.keys(editedRecords).length === 0}
//             >
//               {saving ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveButtonText}>Save</Text>}
//             </TouchableOpacity>
//             <TouchableOpacity style={styles.exportButton} onPress={() => Alert.alert("Info", "Excel export coming soon.")}>
//               <Ionicons name="download" size={18} color="#1A4A3A" />
//               <Text style={styles.exportButtonText}>Export</Text>
//             </TouchableOpacity>
//             <TouchableOpacity style={styles.absenteesButton} onPress={() => {
//               const today = formatDateKey(getISTNow());
//               setAbsenteesDate(today);
//               setAbsenteesOpen(true);
//             }}>
//               <Ionicons name="people" size={18} color="#c62828" />
//               <Text style={styles.absenteesButtonText}>Absentees</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </View>
//     );
//   };

//   // ─── Main Render ────────────────────────────────────────
//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.header}>
//         <Text style={styles.headerTitle}>
//           {viewMode === "classes" ? "Attendance Hub" : "Weekly Register"}
//         </Text>
//         <Text style={styles.headerSub}>
//           {viewMode === "classes"
//             ? "Select a class to mark attendance"
//             : "Class Register Management"}
//         </Text>
//       </View>

//       {viewMode === "classes" ? renderClassesView() : renderRegisterView()}

//       {/* Status Picker Modal */}
//       <Modal visible={statusPickerVisible} transparent animationType="fade">
//         <TouchableOpacity
//           style={styles.modalOverlay}
//           activeOpacity={1}
//           onPress={() => setStatusPickerVisible(false)}
//         >
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Select Status</Text>
//             {["P", "A", "H", ""].map(opt => (
//               <TouchableOpacity
//                 key={opt || "clear"}
//                 style={styles.modalItem}
//                 onPress={() => selectStatus(opt)}
//               >
//                 <Text style={[styles.modalItemText, !opt && styles.modalItemClear]}>
//                   {opt || "Clear"}
//                 </Text>
//               </TouchableOpacity>
//             ))}
//             <TouchableOpacity style={styles.modalCancel} onPress={() => setStatusPickerVisible(false)}>
//               <Text style={styles.modalCancelText}>Cancel</Text>
//             </TouchableOpacity>
//           </View>
//         </TouchableOpacity>
//       </Modal>

//       {/* Absentees Modal */}
//       <Modal visible={absenteesOpen} transparent animationType="slide">
//         <View style={styles.modalOverlay}>
//           <View style={styles.absenteesModalContent}>
//             <View style={styles.modalHeader}>
//               <Text style={styles.modalTitle}>Absentees</Text>
//               <TouchableOpacity onPress={() => setAbsenteesOpen(false)}>
//                 <Ionicons name="close" size={24} color="#64748B" />
//               </TouchableOpacity>
//             </View>

//             <View style={styles.absenteesDatePicker}>
//               <Text style={styles.datePickerLabel}>Select Date</Text>
//               <TextInput
//                 style={styles.datePickerInput}
//                 value={absenteesDate}
//                 onChangeText={setAbsenteesDate}
//                 placeholder="YYYY-MM-DD"
//                 placeholderTextColor="#94A3B8"
//               />
//               <TouchableOpacity
//                 style={styles.fetchAbsenteesButton}
//                 onPress={() => {
//                   setAbsenteesLoading(true);
//                   fetchAttendanceForDate(absenteesDate);
//                 }}
//               >
//                 <Text style={styles.fetchAbsenteesButtonText}>Fetch</Text>
//               </TouchableOpacity>
//             </View>

//             {absenteesLoading ? (
//               <View style={styles.center}>
//                 <ActivityIndicator size="large" color="#0C1A22" />
//               </View>
//             ) : (() => {
//               const students = absenteesData?.students || [];
//               const attendance = absenteesData?.attendance || {};
//               const absentStudents = students.filter((s) => {
//                 const serverStatus = attendance[s.student_id]?.[absenteesDate];
//                 return serverStatus === "Absent";
//               });

//               if (absentStudents.length === 0) {
//                 return (
//                   <Text style={styles.noAbsenteesText}>No absentees on this date.</Text>
//                 );
//               }

//               return (
//                 <View style={styles.absenteesList}>
//                   <Text style={styles.absenteesCount}>
//                     {absentStudents.length} absent
//                   </Text>
//                   {absentStudents.map((s, i) => (
//                     <View key={s.student_id} style={styles.absenteeItem}>
//                       <Text style={styles.absenteeNumber}>{i + 1}.</Text>
//                       <Text style={styles.absenteeName}>
//                         {s.roll_number ? `(${s.roll_number}) ` : ""}{s.first_name} {s.last_name}
//                       </Text>
//                     </View>
//                   ))}
//                 </View>
//               );
//             })()}

//             <TouchableOpacity style={styles.modalCancel} onPress={() => setAbsenteesOpen(false)}>
//               <Text style={styles.modalCancelText}>Close</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>
//     </SafeAreaView>
//   );
// }

// // ─── Helper function for absentees ──────────────────────
// const fetchAttendanceForDate = async (dateKey) => {
//   // This is called from the absentees modal
//   // We'll implement it inside the component
// };

// // ─── Styles ──────────────────────────────────────────────
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#f4f7fb",
//   },
//   header: {
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     backgroundColor: "#fff",
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   headerTitle: {
//     fontSize: 24,
//     fontWeight: "900",
//     color: "#1a237e",
//     letterSpacing: -0.5,
//   },
//   headerSub: {
//     fontSize: 14,
//     color: "#64748B",
//     marginTop: 2,
//   },
//   center: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//   },

//   // ─── Warning Banner ──────────────────────────────────────
//   warningBanner: {
//     flexDirection: "row",
//     alignItems: "flex-start",
//     backgroundColor: "#FEF3C7",
//     borderWidth: 1,
//     borderColor: "#FCD34D",
//     borderRadius: 8,
//     padding: 12,
//     margin: 16,
//     gap: 10,
//   },
//   warningText: {
//     flex: 1,
//     fontSize: 13,
//     color: "#92400E",
//     lineHeight: 20,
//   },

//   // ─── Classes View ────────────────────────────────────────
//   classListContent: {
//     padding: 16,
//     paddingBottom: 40,
//   },
//   classCard: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     shadowColor: "#000",
//     shadowOpacity: 0.04,
//     shadowRadius: 4,
//     shadowOffset: { width: 0, height: 2 },
//     elevation: 2,
//   },
//   classCardHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 10,
//     marginBottom: 6,
//   },
//   cardIcon: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     backgroundColor: "#E8EAF6",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   classCardTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   classCardSub: {
//     fontSize: 14,
//     color: "#64748B",
//     marginBottom: 12,
//   },
//   sectionList: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 8,
//   },
//   sectionChip: {
//     backgroundColor: "#F1F5F9",
//     paddingHorizontal: 14,
//     paddingVertical: 6,
//     borderRadius: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   sectionChipDisabled: {
//     opacity: 0.45,
//   },
//   sectionChipText: {
//     fontSize: 13,
//     fontWeight: "500",
//     color: "#1e293b",
//   },
//   sectionChipTextDisabled: {
//     color: "#94A3B8",
//   },
//   emptyState: {
//     alignItems: "center",
//     paddingVertical: 60,
//   },
//   emptyText: {
//     fontSize: 16,
//     color: "#94A3B8",
//   },

//   // ─── Register View ──────────────────────────────────────
//   registerContainer: {
//     flex: 1,
//     padding: 12,
//     backgroundColor: "#E8F5E9",
//   },
//   registerHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 8,
//   },
//   backButton: {
//     marginRight: 10,
//     padding: 4,
//   },
//   registerTitle: {
//     flex: 1,
//     fontSize: 15,
//     fontWeight: "700",
//     color: "#1b5e20",
//     textTransform: "uppercase",
//   },
//   registerInfoBar: {
//     backgroundColor: "#F8FAFC",
//     padding: 8,
//     borderRadius: 8,
//     marginBottom: 8,
//     borderWidth: 1,
//     borderColor: "#2e7d32",
//   },
//   infoRow: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//   },
//   infoText: {
//     fontSize: 11,
//     color: "#33691e",
//     fontStyle: "italic",
//     marginRight: 12,
//     marginVertical: 1,
//   },
//   weekNavContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     marginBottom: 8,
//     backgroundColor: "#fff",
//     borderRadius: 8,
//     padding: 4,
//     borderWidth: 1,
//     borderColor: "#2e7d32",
//   },
//   weekNavButton: {
//     padding: 8,
//     borderRadius: 8,
//     backgroundColor: "#f5f5f5",
//   },
//   weekLabel: {
//     flex: 1,
//     paddingHorizontal: 8,
//     alignItems: "center",
//   },
//   weekLabelText: {
//     fontWeight: "700",
//     color: "#1a237e",
//     fontSize: 12,
//     textAlign: "center",
//   },
//   refreshButton: {
//     padding: 8,
//   },
//   monthPickerContainer: {
//     marginBottom: 8,
//   },
//   monthChip: {
//     paddingHorizontal: 12,
//     paddingVertical: 4,
//     borderRadius: 16,
//     backgroundColor: "#E2E8F0",
//     marginRight: 6,
//   },
//   monthChipActive: {
//     backgroundColor: "#0C1A22",
//   },
//   monthChipDisabled: {
//     opacity: 0.4,
//   },
//   monthChipText: {
//     fontSize: 12,
//     fontWeight: "600",
//     color: "#475569",
//   },
//   monthChipTextActive: {
//     color: "#fff",
//   },
//   monthChipTextDisabled: {
//     color: "#94A3B8",
//   },
//   statsBar: {
//     flexDirection: "row",
//     justifyContent: "space-around",
//     backgroundColor: "#F0F4FF",
//     paddingVertical: 6,
//     borderRadius: 8,
//     marginBottom: 8,
//     borderWidth: 1,
//     borderColor: "#2e7d32",
//   },
//   statItem: {
//     alignItems: "center",
//   },
//   statLabel: {
//     fontSize: 9,
//     fontWeight: "700",
//     color: "#5a6a9a",
//     textTransform: "uppercase",
//     letterSpacing: 0.6,
//   },
//   statValue: {
//     fontSize: 14,
//     fontWeight: "800",
//     color: "#1a237e",
//   },
//   tableScroll: {
//     flex: 1,
//   },
//   tableContainer: {
//     minWidth: "100%",
//     backgroundColor: "#E8F5E9",
//   },
//   tableRow: {
//     flexDirection: "row",
//     borderBottomWidth: 1,
//     borderBottomColor: "#81c784",
//   },
//   headerRow: {
//     backgroundColor: "#C8E6C9",
//     borderBottomWidth: 2,
//     borderBottomColor: "#2e7d32",
//   },
//   cell: {
//     paddingVertical: 4,
//     paddingHorizontal: 3,
//     justifyContent: "center",
//     alignItems: "center",
//     minHeight: 32,
//     borderRightWidth: 1,
//     borderRightColor: "#81c784",
//   },
//   nameCell: {
//     minWidth: 90,
//     alignItems: "flex-start",
//     paddingLeft: 6,
//   },
//   rollCell: {
//     minWidth: 32,
//   },
//   dateCell: {
//     minWidth: 38,
//   },
//   totalCell: {
//     minWidth: 44,
//   },
//   headerText: {
//     fontSize: 9,
//     fontWeight: "700",
//     color: "#1b5e20",
//     textAlign: "center",
//   },
//   subHeaderText: {
//     fontSize: 7,
//     color: "#1b5e20",
//     textAlign: "center",
//     opacity: 0.7,
//   },
//   weekendText: {
//     color: "#b45309",
//   },
//   rowText: {
//     fontSize: 11,
//     color: "#0C1A22",
//     textAlign: "center",
//   },
//   pagination: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     paddingVertical: 6,
//     gap: 12,
//     backgroundColor: "#fff",
//     borderRadius: 8,
//     marginTop: 4,
//   },
//   pageButton: {
//     width: 32,
//     height: 32,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "#fff",
//   },
//   pageButtonDisabled: {
//     borderColor: "#F1F5F9",
//   },
//   pageText: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   registerControls: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     alignItems: "center",
//     justifyContent: "space-between",
//     marginTop: 6,
//     paddingVertical: 8,
//     borderTopWidth: 1,
//     borderTopColor: "#2e7d32",
//   },
//   legend: {
//     flex: 1,
//   },
//   legendText: {
//     fontSize: 11,
//     color: "#1b5e20",
//     fontWeight: "600",
//   },
//   pendingBadge: {
//     backgroundColor: "#E8F0FE",
//     paddingHorizontal: 8,
//     paddingVertical: 3,
//     borderRadius: 10,
//   },
//   pendingText: {
//     fontSize: 11,
//     fontWeight: "600",
//     color: "#1a237e",
//   },
//   actionButtons: {
//     flexDirection: "row",
//     gap: 4,
//     flexWrap: "wrap",
//   },
//   saveButton: {
//     backgroundColor: "#2e7d32",
//     paddingHorizontal: 12,
//     paddingVertical: 7,
//     borderRadius: 8,
//   },
//   saveButtonDisabled: {
//     opacity: 0.5,
//   },
//   saveButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//     fontSize: 12,
//   },
//   exportButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "transparent",
//     borderWidth: 1,
//     borderColor: "#1A4A3A",
//     paddingHorizontal: 8,
//     paddingVertical: 7,
//     borderRadius: 8,
//     gap: 3,
//   },
//   exportButtonText: {
//     color: "#1A4A3A",
//     fontWeight: "600",
//     fontSize: 11,
//   },
//   absenteesButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "transparent",
//     borderWidth: 1,
//     borderColor: "#c62828",
//     paddingHorizontal: 8,
//     paddingVertical: 7,
//     borderRadius: 8,
//     gap: 3,
//   },
//   absenteesButtonText: {
//     color: "#c62828",
//     fontWeight: "600",
//     fontSize: 11,
//   },

//   // ─── Modals ──────────────────────────────────────────────
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 20,
//   },
//   modalContainer: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 20,
//     width: width - 40,
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//     textAlign: "center",
//     marginBottom: 12,
//   },
//   modalItem: {
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//     alignItems: "center",
//   },
//   modalItemText: {
//     fontSize: 18,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   modalItemClear: {
//     color: "#EF4444",
//   },
//   modalCancel: {
//     paddingVertical: 12,
//     marginTop: 8,
//   },
//   modalCancelText: {
//     fontSize: 16,
//     color: "#EF4444",
//     textAlign: "center",
//     fontWeight: "600",
//   },

//   // ─── Absentees Modal ─────────────────────────────────────
//   absenteesModalContent: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 20,
//     width: width - 32,
//     maxHeight: "80%",
//   },
//   modalHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 16,
//   },
//   absenteesDatePicker: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 8,
//     marginBottom: 12,
//   },
//   datePickerLabel: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   datePickerInput: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     padding: 8,
//     flex: 1,
//     fontSize: 14,
//     backgroundColor: "#fff",
//     color: "#0C1A22",
//   },
//   fetchAbsenteesButton: {
//     backgroundColor: "#0C1A22",
//     paddingHorizontal: 14,
//     paddingVertical: 8,
//     borderRadius: 8,
//   },
//   fetchAbsenteesButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   absenteesList: {
//     flex: 1,
//   },
//   absenteesCount: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#c62828",
//     marginBottom: 8,
//   },
//   absenteeItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 4,
//     paddingHorizontal: 8,
//     backgroundColor: "#fff3f3",
//     borderWidth: 1,
//     borderColor: "#ffcdd2",
//     borderRadius: 6,
//     marginBottom: 4,
//   },
//   absenteeNumber: {
//     fontWeight: "800",
//     fontSize: 13,
//     color: "#c62828",
//     width: 24,
//   },
//   absenteeName: {
//     fontSize: 13,
//     fontWeight: "500",
//     color: "#0C1A22",
//   },
//   noAbsenteesText: {
//     textAlign: "center",
//     paddingVertical: 20,
//     color: "#64748B",
//     fontSize: 14,
//   },
// });

// ==================

// screens/StudentAttendance/StudentAttendanceScreen.js
import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

// ─── Constants ──────────────────────────────────────────────
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const getISTNow = () => {
  const now = new Date();
  return new Date(now.getTime() + 330 * 60000);
};

const formatDateKey = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const shiftDateKey = (dateKey, offsetDays) => {
  const d = new Date(dateKey);
  d.setDate(d.getDate() + offsetDays);
  return formatDateKey(d);
};

const getWeekRangeForDate = (dateValue) => {
  const current = new Date(dateValue);
  const day = current.getDay();
  const diffToMonday = day === 0 ? 6 : day - 1;
  const start = new Date(current);
  start.setDate(start.getDate() - diffToMonday);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return {
    startDate: formatDateKey(start),
    endDate: formatDateKey(end),
  };
};

const getMonthAnchorWeekRange = (month, year, today = getISTNow()) => {
  if (today.getMonth() + 1 === Number(month) && today.getFullYear() === Number(year)) {
    return getWeekRangeForDate(today);
  }
  const firstDay = new Date(year, month - 1, 1);
  return getWeekRangeForDate(firstDay);
};

const formatRangeLabel = (startDate, endDate) => {
  if (!startDate || !endDate) return "";
  const start = new Date(startDate);
  const end = new Date(endDate);
  const startStr = start.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  const endStr = end.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  return `${startStr} - ${endStr}`;
};

// ─── Main Component ──────────────────────────────────────
export default function StudentAttendanceScreen({ navigation, route }) {
  // ─── Get schoolId from route params (with fallback) ────
  const schoolId = route.params?.schoolId || route.params?.params?.schoolId || 1;
  
  // Log for debugging
  // console.log('🟢 AttendanceScreen: schoolId from route:', schoolId);

  // ─── State ──────────────────────────────────────────────
  const [viewMode, setViewMode] = useState("classes");
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [filters, setFilters] = useState({
    school_id: schoolId,
    class_id: "",
    section_id: "",
    month: getISTNow().getMonth() + 1,
    year: getISTNow().getFullYear(),
    weekStart: getWeekRangeForDate(getISTNow()).startDate,
    weekEnd: getWeekRangeForDate(getISTNow()).endDate,
  });

  const [periodLoading, setPeriodLoading] = useState(true);
  const [periodConfigured, setPeriodConfigured] = useState(false);
  const [customRange, setCustomRange] = useState({
    startDate: "",
    endDate: "",
    active: false,
  });

  const [monthlyData, setMonthlyData] = useState({
    students: [],
    attendance: {},
    holidays: [],
    classTeachers: [],
    stats: null,
    lastMonthPresent: {},
    grandTotalPresent: {},
    thisMonthPresent: {},
    dates: [],
    range: { start_date: "", end_date: "", label: "" },
  });
  const [editedRecords, setEditedRecords] = useState({});

  // Pagination
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalStudents, setTotalStudents] = useState(0);

  // Absentees modal
  const [absenteesOpen, setAbsenteesOpen] = useState(false);
  const [absenteesDate, setAbsenteesDate] = useState(formatDateKey(getISTNow()));
  const [absenteesData, setAbsenteesData] = useState(null);
  const [absenteesLoading, setAbsenteesLoading] = useState(false);

  // Status picker modal
  const [statusPickerVisible, setStatusPickerVisible] = useState(false);
  const [pickerTarget, setPickerTarget] = useState({ studentId: null, dateKey: null });

  // ─── Reset everything when schoolId changes ──────────────
  useEffect(() => {
    // console.log('🟢 School ID changed to:', schoolId);
    // Reset filters with new schoolId
    setFilters({
      school_id: schoolId,
      class_id: "",
      section_id: "",
      month: getISTNow().getMonth() + 1,
      year: getISTNow().getFullYear(),
      weekStart: getWeekRangeForDate(getISTNow()).startDate,
      weekEnd: getWeekRangeForDate(getISTNow()).endDate,
    });
    setViewMode("classes");
    setClasses([]);
    setMonthlyData({
      students: [],
      attendance: {},
      holidays: [],
      classTeachers: [],
      stats: null,
      lastMonthPresent: {},
      grandTotalPresent: {},
      thisMonthPresent: {},
      dates: [],
      range: { start_date: "", end_date: "", label: "" },
    });
    setEditedRecords({});
    setPage(1);
    // Fetch new data
    fetchAttendancePeriod();
    fetchClasses();
  }, [schoolId]);

  // ─── Fetch Functions ────────────────────────────────────
  const fetchClasses = useCallback(async () => {
    setLoading(true);
    try {
      const url = `${API_URL}/classes?school_id=${schoolId}`;
      // console.log('🟢 Fetching classes from:', url);
      const response = await fetch(url);
      const data = await response.json();
      // console.log('🟢 Classes fetched:', data.length);
      setClasses(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('🔴 Error fetching classes:', error);
      Alert.alert("Error", "Failed to load classes.");
    } finally {
      setLoading(false);
    }
  }, [schoolId]);

  const fetchAttendancePeriod = useCallback(async () => {
    setPeriodLoading(true);
    try {
      const url = `${API_URL}/attendance-periods/${schoolId}`;
      // console.log('🟢 Fetching attendance period from:', url);
      const response = await fetch(url);
      const data = await response.json();
      // console.log('🟢 Attendance period data:', data);
      if (data?.start_date && data?.end_date) {
        setCustomRange({
          startDate: data.start_date,
          endDate: data.end_date,
          active: true,
        });
        setPeriodConfigured(true);
      } else {
        setCustomRange({ startDate: "", endDate: "", active: false });
        setPeriodConfigured(false);
      }
    } catch (error) {
      console.error('🔴 Error fetching attendance period:', error);
      setCustomRange({ startDate: "", endDate: "", active: false });
      setPeriodConfigured(false);
    } finally {
      setPeriodLoading(false);
    }
  }, [schoolId]);

  const fetchMonthlyAttendance = useCallback(async (overrideFilters, options = {}) => {
    const activeFilters = overrideFilters || filters;
    if (!activeFilters.class_id || !activeFilters.school_id) {
      // console.log('🟡 No class selected, skipping fetch');
      return;
    }
    setLoading(true);
    try {
      const pageValue = options.page ?? page;
      const rowsValue = options.rowsPerPage ?? rowsPerPage;
      const url = `${API_URL}/attendance/monthly?school_id=${activeFilters.school_id}&class_id=${activeFilters.class_id}&section_id=${activeFilters.section_id || ""}&month=${activeFilters.month}&year=${activeFilters.year}&view=week&start_date=${activeFilters.weekStart}&end_date=${activeFilters.weekEnd}&page=${pageValue}&limit=${rowsValue}`;
      // console.log('🟢 Fetching attendance from:', url);
      const response = await fetch(url);
      const data = await response.json();
      // console.log('🟢 Attendance data received, students:', data.students?.length);
      setMonthlyData(data);
      setTotalStudents(data.stats?.totalStudents || data.students?.length || 0);
      setEditedRecords({});
      setViewMode("register");
    } catch (error) {
      console.error('🔴 Error fetching attendance:', error);
      Alert.alert("Error", "Failed to load attendance.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filters, page, rowsPerPage]);

  // ─── Initial Load ──────────────────────────────────────
  useEffect(() => {
    fetchClasses();
    fetchAttendancePeriod();
  }, []);

  // ─── Refresh ─────────────────────────────────────────────
  const onRefresh = () => {
    setRefreshing(true);
    if (viewMode === "classes") {
      fetchClasses();
    } else {
      fetchMonthlyAttendance();
    }
  };

  // ─── Handlers ────────────────────────────────────────────
  const handleClassSelect = (classId, sectionId) => {
    if (!periodConfigured) {
      Alert.alert("Info", "Attendance period is not configured. Please contact admin.");
      return;
    }
    // console.log('🟢 Selecting class:', classId, 'section:', sectionId);
    const newFilters = { ...filters, class_id: classId, section_id: sectionId || "" };
    setFilters(newFilters);
    setPage(1);
    fetchMonthlyAttendance(newFilters, { page: 1, rowsPerPage });
  };

  const handleWeekChange = (direction) => {
    const day = direction === "prev" ? filters.weekStart : filters.weekEnd;
    const offset = direction === "prev" ? -1 : 1;
    const newDay = shiftDateKey(day, offset);
    const newRange = getWeekRangeForDate(newDay);
    const shiftedMonth = new Date(newRange.startDate);
    const nextFilters = {
      ...filters,
      weekStart: newRange.startDate,
      weekEnd: newRange.endDate,
      month: shiftedMonth.getMonth() + 1,
      year: shiftedMonth.getFullYear(),
    };
    setFilters(nextFilters);
    setPage(1);
    fetchMonthlyAttendance(nextFilters, { page: 1, rowsPerPage });
  };

  const handleMonthChange = (month) => {
    const anchor = getMonthAnchorWeekRange(month, filters.year);
    const nextFilters = {
      ...filters,
      month,
      weekStart: anchor.startDate,
      weekEnd: anchor.endDate,
    };
    setFilters(nextFilters);
    setPage(1);
    fetchMonthlyAttendance(nextFilters, { page: 1, rowsPerPage });
  };

  const handleStatusChange = (studentId, dateKey, value) => {
    const upperValue = value.toUpperCase();
    if (["P", "A", "H", ""].includes(upperValue)) {
      setEditedRecords(prev => ({
        ...prev,
        [`${studentId}_${dateKey}`]: upperValue,
      }));
    }
  };

  const openStatusPicker = (studentId, dateKey) => {
    setPickerTarget({ studentId, dateKey });
    setStatusPickerVisible(true);
  };

  const selectStatus = (value) => {
    if (pickerTarget.studentId && pickerTarget.dateKey) {
      handleStatusChange(pickerTarget.studentId, pickerTarget.dateKey, value);
    }
    setStatusPickerVisible(false);
    setPickerTarget({ studentId: null, dateKey: null });
  };

  const handleSave = async () => {
    if (Object.keys(editedRecords).length === 0) {
      Alert.alert("Info", "No changes to save.");
      return;
    }
    setSaving(true);
    try {
      const editsByDate = {};
      Object.keys(editedRecords).forEach(key => {
        const [studentId, date] = key.split("_");
        const statusMap = { P: "Present", A: "Absent", H: "Half Day" };
        const status = statusMap[editedRecords[key]];
        if (status) {
          if (!editsByDate[date]) editsByDate[date] = [];
          editsByDate[date].push({ student_id: studentId, status });
        }
      });
      const promises = Object.keys(editsByDate).map(date => {
        const payload = {
          school_id: filters.school_id,
          class_id: filters.class_id,
          section_id: filters.section_id || "",
          attendance_date: date,
          attendance_records: editsByDate[date],
        };
        return fetch(`${API_URL}/attendance/daily`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      });
      await Promise.all(promises);
      Alert.alert("Success", "Attendance saved successfully.");
      setEditedRecords({});
      fetchMonthlyAttendance();
    } catch (error) {
      Alert.alert("Error", "Failed to save attendance.");
    } finally {
      setSaving(false);
    }
  };

  // ─── Memoized Values ─────────────────────────────────────
  const dates = useMemo(() => {
    return monthlyData.dates || [];
  }, [monthlyData.dates]);

  const holidaySet = useMemo(() => {
    const set = new Set();
    for (const h of monthlyData.holidays || []) {
      if (h.event_type === 'Report Showing') continue;
      const dStart = new Date(h.start_date);
      const start = formatDateKey(dStart);
      const dEnd = new Date(h.end_date);
      const end = formatDateKey(dEnd);
      let cur = start;
      while (cur <= end) {
        set.add(cur);
        const d = new Date(cur);
        d.setDate(d.getDate() + 1);
        cur = formatDateKey(d);
      }
    }
    return set;
  }, [monthlyData.holidays]);

  const reportDaySet = useMemo(() => {
    const set = new Set();
    for (const h of monthlyData.holidays || []) {
      if (h.event_type !== 'Report Showing') continue;
      const dStart = new Date(h.start_date);
      const start = formatDateKey(dStart);
      const dEnd = new Date(h.end_date);
      const end = formatDateKey(dEnd);
      let cur = start;
      while (cur <= end) {
        set.add(cur);
        const d = new Date(cur);
        d.setDate(d.getDate() + 1);
        cur = formatDateKey(d);
      }
    }
    return set;
  }, [monthlyData.holidays]);

  const isHoliday = (dateKey) => holidaySet.has(dateKey) || reportDaySet.has(dateKey);
  const isReportDay = (dateKey) => reportDaySet.has(dateKey);

  const getStatus = (studentId, dateKey) => {
    const key = `${studentId}_${dateKey}`;
    if (editedRecords[key] !== undefined) return editedRecords[key];
    const statusMap = { Present: "P", Absent: "A", "Half Day": "H" };
    const saved = monthlyData.attendance[studentId]?.[dateKey];
    return statusMap[saved] || "";
  };

  const totalPages = Math.max(1, Math.ceil(totalStudents / rowsPerPage));

  // ─── Render Classes View ────────────────────────────────
  const renderClassesView = () => {
    if ((loading || periodLoading) && !refreshing) {
      return (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#0C1A22" />
          <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading...</Text>
        </View>
      );
    }

    return (
      <View style={{ flex: 1 }}>
        {!periodConfigured && !periodLoading && (
          <View style={styles.warningBanner}>
            <Ionicons name="warning" size={24} color="#D97706" />
            <Text style={styles.warningText}>
              Attendance period is not configured for this school. An admin must set the start and end dates under Admin → Attendance Period before the register can be used.
            </Text>
          </View>
        )}

        <FlatList
          data={classes}
          keyExtractor={(item) => String(item.class_id)}
          renderItem={({ item: cls }) => {
            const sections = cls.sections || [];
            return (
              <View style={styles.classCard}>
                <View style={styles.classCardHeader}>
                  <View style={styles.cardIcon}>
                    <Ionicons name="calendar" size={22} color="#3f51b5" />
                  </View>
                  <Text style={styles.classCardTitle}>{cls.class_name}</Text>
                </View>

                <Text style={styles.classCardSub}>
                  {sections.length} Sections Available
                </Text>

                <View style={styles.sectionList}>
                  {sections.map((sec) => (
                    <TouchableOpacity
                      key={sec.section_id}
                      style={[
                        styles.sectionChip,
                        !periodConfigured && styles.sectionChipDisabled,
                      ]}
                      onPress={() => handleClassSelect(cls.class_id, sec.section_id)}
                      disabled={!periodConfigured}
                    >
                      <Text
                        style={[
                          styles.sectionChipText,
                          !periodConfigured && styles.sectionChipTextDisabled,
                        ]}
                      >
                        Section {sec.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            );
          }}
          contentContainerStyle={styles.classListContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No classes found.</Text>
            </View>
          }
          showsVerticalScrollIndicator={false}
        />
      </View>
    );
  };

  // ─── Render Register View ──────────────────────────────
  const renderRegisterView = () => {
    const className = classes.find(c => String(c.class_id) === String(filters.class_id))?.class_name || "";
    const sectionName = monthlyData.students[0]?.section_name || "";
    const stats = monthlyData.stats || {};
    const rangeLabel = monthlyData.range?.label || formatRangeLabel(filters.weekStart, filters.weekEnd);

    return (
      <View style={styles.registerContainer}>
        {/* Register Header */}
        <View style={styles.registerHeader}>
          <TouchableOpacity onPress={() => setViewMode("classes")} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#0C1A22" />
          </TouchableOpacity>
          <Text style={styles.registerTitle}>
            WEEKLY ATTENDANCE REGISTER – {className}
            {sectionName ? ` (SECTION ${sectionName})` : ""}
          </Text>
        </View>

        {/* Info Bar */}
        <View style={styles.registerInfoBar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.infoRow}>
              <Text style={styles.infoText}>Class Teacher: {monthlyData.classTeachers?.join(", ") || "Not Assigned"}</Text>
              <Text style={styles.infoText}>Session: {filters.year} – {filters.year + 1}</Text>
              {customRange.active && (
                <Text style={styles.infoText}>Period: {customRange.startDate} → {customRange.endDate}</Text>
              )}
              <Text style={styles.infoText}>Week: {rangeLabel}</Text>
            </View>
          </ScrollView>
        </View>

        {/* Week Navigation */}
        <View style={styles.weekNavContainer}>
          <TouchableOpacity
            style={styles.weekNavButton}
            onPress={() => handleWeekChange("prev")}
            disabled={loading}
          >
            <Ionicons name="chevron-back" size={24} color={loading ? "#CBD5E1" : "#0C1A22"} />
          </TouchableOpacity>

          <View style={styles.weekLabel}>
            <Text style={styles.weekLabelText}>{rangeLabel}</Text>
          </View>

          <TouchableOpacity
            style={styles.weekNavButton}
            onPress={() => handleWeekChange("next")}
            disabled={loading}
          >
            <Ionicons name="chevron-forward" size={24} color={loading ? "#CBD5E1" : "#0C1A22"} />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => fetchMonthlyAttendance()} disabled={loading} style={styles.refreshButton}>
            <Ionicons name="refresh" size={24} color={loading ? "#CBD5E1" : "#0C1A22"} />
          </TouchableOpacity>
        </View>

        {/* Month Picker */}
        <View style={styles.monthPickerContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {MONTHS.map((m, i) => {
              const monthNum = i + 1;
              return (
                <TouchableOpacity
                  key={monthNum}
                  style={[
                    styles.monthChip,
                    filters.month === monthNum && styles.monthChipActive,
                  ]}
                  onPress={() => handleMonthChange(monthNum)}
                  disabled={loading}
                >
                  <Text
                    style={[
                      styles.monthChipText,
                      filters.month === monthNum && styles.monthChipTextActive,
                    ]}
                  >
                    {m.slice(0, 3)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Stats Bar */}
        {stats && (
          <View style={styles.statsBar}>
            {[
              { label: "Working Days", value: stats.workingDays || 0 },
              { label: "Total Students", value: stats.totalStudents || 0 },
              { label: "% Attendance", value: `${stats.percentageAttendance || 0}%` },
            ].map(s => (
              <View key={s.label} style={styles.statItem}>
                <Text style={styles.statLabel}>{s.label}</Text>
                <Text style={styles.statValue}>{s.value}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Table */}
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#0C1A22" />
          </View>
        ) : (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.tableScroll}>
              <View style={styles.tableContainer}>
                {/* Header Row */}
                <View style={[styles.tableRow, styles.headerRow]}>
                  <View style={[styles.cell, styles.nameCell]}>
                    <Text style={styles.headerText}>Student</Text>
                  </View>
                  <View style={[styles.cell, styles.rollCell]}>
                    <Text style={styles.headerText}>Roll</Text>
                  </View>
                  {dates.map((d, idx) => (
                    <View key={d.dateKey || d.date || idx} style={[styles.cell, styles.dateCell]}>
                      <Text style={[styles.headerText, d.offDay && styles.weekendText]}>
                        {d.date || d.dateKey?.split("-")[2] || ""}
                      </Text>
                      <Text style={[styles.subHeaderText, d.offDay && styles.weekendText]}>
                        {d.dayName?.slice(0, 3) || ""}
                      </Text>
                    </View>
                  ))}
                  <View style={[styles.cell, styles.totalCell]}>
                    <Text style={styles.headerText}>Month</Text>
                  </View>
                  <View style={[styles.cell, styles.totalCell]}>
                    <Text style={styles.headerText}>Last</Text>
                  </View>
                  <View style={[styles.cell, styles.totalCell]}>
                    <Text style={styles.headerText}>Grand</Text>
                  </View>
                </View>

                {/* Data Rows */}
                {monthlyData.students?.map((student) => (
                  <View key={student.student_id} style={styles.tableRow}>
                    <View style={[styles.cell, styles.nameCell]}>
                      <Text style={styles.rowText} numberOfLines={1}>
                        {student.first_name} {student.last_name}
                      </Text>
                    </View>
                    <View style={[styles.cell, styles.rollCell]}>
                      <Text style={styles.rowText}>{student.roll_number || "-"}</Text>
                    </View>
                    {dates.map((d, idx) => {
                      const dateKey = d.dateKey || d.date;
                      const holiday = isHoliday(dateKey);
                      const reportDay = isReportDay(dateKey);
                      const status = getStatus(student.student_id, dateKey);
                      const isOffDay = d.offDay === true;

                      let displayValue = "-";
                      let statusColor = "#0C1A22";
                      let bgColor = "transparent";

                      if (isOffDay) {
                        displayValue = d.dayName?.slice(0, 3).toUpperCase() || "";
                        bgColor = "#FCE4D6";
                        statusColor = "#b45309";
                      } else if (holiday) {
                        displayValue = reportDay ? "RD" : "H";
                        bgColor = "#FEF3C7";
                        statusColor = reportDay ? "#D97706" : "#92400E";
                      } else if (status) {
                        displayValue = status;
                        if (status === "P") {
                          statusColor = "#1A4A3A";
                          bgColor = "#C6EFCE";
                        } else if (status === "A") {
                          statusColor = "#C0381A";
                          bgColor = "rgba(220,38,38,0.08)";
                        } else if (status === "H") {
                          statusColor = "#D97706";
                        }
                      }

                      const isEditable = !isOffDay && !holiday && !reportDay;

                      return (
                        <TouchableOpacity
                          key={dateKey || idx}
                          style={[styles.cell, styles.dateCell, { backgroundColor: bgColor }]}
                          onPress={() => {
                            if (isEditable) {
                              openStatusPicker(student.student_id, dateKey);
                            }
                          }}
                          disabled={!isEditable}
                        >
                          <Text style={[styles.rowText, { color: statusColor, fontWeight: status ? "700" : "400" }]}>
                            {displayValue}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                    <View style={[styles.cell, styles.totalCell, { backgroundColor: "#F0F4FF" }]}>
                      <Text style={[styles.rowText, { fontWeight: "700", color: "#1a237e" }]}>
                        {monthlyData.thisMonthPresent?.[student.student_id] ?? 0}
                      </Text>
                    </View>
                    <View style={[styles.cell, styles.totalCell, { backgroundColor: "#F0F4FF" }]}>
                      <Text style={styles.rowText}>
                        {monthlyData.lastMonthPresent?.[student.student_id] ?? 0}
                      </Text>
                    </View>
                    <View style={[styles.cell, styles.totalCell, { backgroundColor: "#E8EAF6" }]}>
                      <Text style={[styles.rowText, { fontWeight: "700", color: "#1a237e" }]}>
                        {monthlyData.grandTotalPresent?.[student.student_id] ?? 0}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </ScrollView>

            {/* Pagination */}
            {totalPages > 1 && (
              <View style={styles.pagination}>
                <TouchableOpacity
                  style={[styles.pageButton, page === 1 && styles.pageButtonDisabled]}
                  onPress={() => {
                    if (page > 1) {
                      setPage(page - 1);
                      fetchMonthlyAttendance(undefined, { page: page - 1, rowsPerPage });
                    }
                  }}
                  disabled={page === 1}
                >
                  <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
                </TouchableOpacity>
                <Text style={styles.pageText}>{page} / {totalPages}</Text>
                <TouchableOpacity
                  style={[styles.pageButton, page === totalPages && styles.pageButtonDisabled]}
                  onPress={() => {
                    if (page < totalPages) {
                      setPage(page + 1);
                      fetchMonthlyAttendance(undefined, { page: page + 1, rowsPerPage });
                    }
                  }}
                  disabled={page === totalPages}
                >
                  <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
                </TouchableOpacity>
              </View>
            )}
          </>
        )}

        {/* Controls */}
        <View style={styles.registerControls}>
          <View style={styles.legend}>
            <Text style={styles.legendText}>P = Present, A = Absent, H = Half-day</Text>
          </View>
          {Object.keys(editedRecords).length > 0 && (
            <View style={styles.pendingBadge}>
              <Text style={styles.pendingText}>{Object.keys(editedRecords).length} changes pending…</Text>
            </View>
          )}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.saveButton, (saving || Object.keys(editedRecords).length === 0) && styles.saveButtonDisabled]}
              onPress={handleSave}
              disabled={saving || Object.keys(editedRecords).length === 0}
            >
              {saving ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveButtonText}>Save</Text>}
            </TouchableOpacity>
            <TouchableOpacity style={styles.exportButton} onPress={() => Alert.alert("Info", "Excel export coming soon.")}>
              <Ionicons name="download" size={18} color="#1A4A3A" />
              <Text style={styles.exportButtonText}>Export</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.absenteesButton} onPress={() => {
              const today = formatDateKey(getISTNow());
              setAbsenteesDate(today);
              setAbsenteesOpen(true);
              // Fetch absentees for today
              setAbsenteesLoading(true);
              fetch(`${API_URL}/attendance/monthly?school_id=${filters.school_id}&class_id=${filters.class_id}&section_id=${filters.section_id || ""}&start_date=${today}&end_date=${today}&view=week&page=1&limit=0`)
                .then(res => res.json())
                .then(data => {
                  setAbsenteesData(data);
                  setAbsenteesLoading(false);
                })
                .catch(() => setAbsenteesLoading(false));
            }}>
              <Ionicons name="people" size={18} color="#c62828" />
              <Text style={styles.absenteesButtonText}>Absentees</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  // ─── Main Render ────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>
          {viewMode === "classes" ? "Attendance Hub" : "Weekly Register"}
        </Text>
        <Text style={styles.headerSub}>
          {viewMode === "classes"
            ? "Select a class to mark attendance"
            : "Class Register Management"}
        </Text>
      </View>

      {viewMode === "classes" ? renderClassesView() : renderRegisterView()}

      {/* Status Picker Modal */}
      <Modal visible={statusPickerVisible} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setStatusPickerVisible(false)}
        >
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Select Status</Text>
            {["P", "A", "H", ""].map(opt => (
              <TouchableOpacity
                key={opt || "clear"}
                style={styles.modalItem}
                onPress={() => selectStatus(opt)}
              >
                <Text style={[styles.modalItemText, !opt && styles.modalItemClear]}>
                  {opt || "Clear"}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.modalCancel} onPress={() => setStatusPickerVisible(false)}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Absentees Modal */}
      <Modal visible={absenteesOpen} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.absenteesModalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Absentees</Text>
              <TouchableOpacity onPress={() => setAbsenteesOpen(false)}>
                <Ionicons name="close" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            <View style={styles.absenteesDatePicker}>
              <Text style={styles.datePickerLabel}>Select Date</Text>
              <TextInput
                style={styles.datePickerInput}
                value={absenteesDate}
                onChangeText={setAbsenteesDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#94A3B8"
              />
              <TouchableOpacity
                style={styles.fetchAbsenteesButton}
                onPress={() => {
                  setAbsenteesLoading(true);
                  fetch(`${API_URL}/attendance/monthly?school_id=${filters.school_id}&class_id=${filters.class_id}&section_id=${filters.section_id || ""}&start_date=${absenteesDate}&end_date=${absenteesDate}&view=week&page=1&limit=0`)
                    .then(res => res.json())
                    .then(data => {
                      setAbsenteesData(data);
                      setAbsenteesLoading(false);
                    })
                    .catch(() => setAbsenteesLoading(false));
                }}
              >
                <Text style={styles.fetchAbsenteesButtonText}>Fetch</Text>
              </TouchableOpacity>
            </View>

            {absenteesLoading ? (
              <View style={styles.center}>
                <ActivityIndicator size="large" color="#0C1A22" />
              </View>
            ) : (() => {
              const students = absenteesData?.students || [];
              const attendance = absenteesData?.attendance || {};
              const absentStudents = students.filter((s) => {
                const serverStatus = attendance[s.student_id]?.[absenteesDate];
                return serverStatus === "Absent";
              });

              if (absentStudents.length === 0) {
                return (
                  <Text style={styles.noAbsenteesText}>No absentees on this date.</Text>
                );
              }

              return (
                <View style={styles.absenteesList}>
                  <Text style={styles.absenteesCount}>
                    {absentStudents.length} absent
                  </Text>
                  {absentStudents.map((s, i) => (
                    <View key={s.student_id} style={styles.absenteeItem}>
                      <Text style={styles.absenteeNumber}>{i + 1}.</Text>
                      <Text style={styles.absenteeName}>
                        {s.roll_number ? `(${s.roll_number}) ` : ""}{s.first_name} {s.last_name}
                      </Text>
                    </View>
                  ))}
                </View>
              );
            })()}

            <TouchableOpacity style={styles.modalCancel} onPress={() => setAbsenteesOpen(false)}>
              <Text style={styles.modalCancelText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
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
  header: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "#1a237e",
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 2,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  // ─── Warning Banner ──────────────────────────────────────
  warningBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FEF3C7",
    borderWidth: 1,
    borderColor: "#FCD34D",
    borderRadius: 8,
    padding: 12,
    margin: 16,
    gap: 10,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    color: "#92400E",
    lineHeight: 20,
  },

  // ─── Classes View ────────────────────────────────────────
  classListContent: {
    padding: 16,
    paddingBottom: 40,
  },
  classCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  classCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 6,
  },
  cardIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#E8EAF6",
    justifyContent: "center",
    alignItems: "center",
  },
  classCardTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
  },
  classCardSub: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 12,
  },
  sectionList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  sectionChip: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  sectionChipDisabled: {
    opacity: 0.45,
  },
  sectionChipText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#1e293b",
  },
  sectionChipTextDisabled: {
    color: "#94A3B8",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: "#94A3B8",
  },

  // ─── Register View ──────────────────────────────────────
  registerContainer: {
    flex: 1,
    padding: 12,
    backgroundColor: "#E8F5E9",
  },
  registerHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  backButton: {
    marginRight: 10,
    padding: 4,
  },
  registerTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: "700",
    color: "#1b5e20",
    textTransform: "uppercase",
  },
  registerInfoBar: {
    backgroundColor: "#F8FAFC",
    padding: 8,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#2e7d32",
  },
  infoRow: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  infoText: {
    fontSize: 11,
    color: "#33691e",
    fontStyle: "italic",
    marginRight: 12,
    marginVertical: 1,
  },
  weekNavContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 4,
    borderWidth: 1,
    borderColor: "#2e7d32",
  },
  weekNavButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: "#f5f5f5",
  },
  weekLabel: {
    flex: 1,
    paddingHorizontal: 8,
    alignItems: "center",
  },
  weekLabelText: {
    fontWeight: "700",
    color: "#1a237e",
    fontSize: 12,
    textAlign: "center",
  },
  refreshButton: {
    padding: 8,
  },
  monthPickerContainer: {
    marginBottom: 8,
  },
  monthChip: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    backgroundColor: "#E2E8F0",
    marginRight: 6,
  },
  monthChipActive: {
    backgroundColor: "#0C1A22",
  },
  monthChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#475569",
  },
  monthChipTextActive: {
    color: "#fff",
  },
  statsBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#F0F4FF",
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#2e7d32",
  },
  statItem: {
    alignItems: "center",
  },
  statLabel: {
    fontSize: 9,
    fontWeight: "700",
    color: "#5a6a9a",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
  statValue: {
    fontSize: 14,
    fontWeight: "800",
    color: "#1a237e",
  },
  tableScroll: {
    flex: 1,
    marginBottom: 4,
  },
  tableContainer: {
    minWidth: "100%",
    backgroundColor: "#E8F5E9",
    borderWidth: 1,
    borderColor: "#2e7d32",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#81c784",
  },
  headerRow: {
    backgroundColor: "#C8E6C9",
    borderBottomWidth: 2,
    borderBottomColor: "#2e7d32",
  },
  cell: {
    paddingVertical: 4,
    paddingHorizontal: 3,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 30,
    borderRightWidth: 1,
    borderRightColor: "#81c784",
  },
  nameCell: {
    minWidth: 90,
    alignItems: "flex-start",
    paddingLeft: 6,
    backgroundColor: "#E8F5E9",
  },
  rollCell: {
    minWidth: 32,
    backgroundColor: "#E8F5E9",
  },
  dateCell: {
    minWidth: 36,
  },
  totalCell: {
    minWidth: 40,
  },
  headerText: {
    fontSize: 8,
    fontWeight: "700",
    color: "#1b5e20",
    textAlign: "center",
  },
  subHeaderText: {
    fontSize: 6,
    color: "#1b5e20",
    textAlign: "center",
    opacity: 0.7,
  },
  weekendText: {
    color: "#b45309",
  },
  rowText: {
    fontSize: 10,
    color: "#0C1A22",
    textAlign: "center",
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 6,
    gap: 12,
    backgroundColor: "#fff",
    borderRadius: 8,
    marginTop: 4,
  },
  pageButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  pageButtonDisabled: {
    borderColor: "#F1F5F9",
  },
  pageText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0C1A22",
  },
  registerControls: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: "#2e7d32",
  },
  legend: {
    flex: 1,
  },
  legendText: {
    fontSize: 10,
    color: "#1b5e20",
    fontWeight: "600",
  },
  pendingBadge: {
    backgroundColor: "#E8F0FE",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  pendingText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#1a237e",
  },
  actionButtons: {
    flexDirection: "row",
    gap: 4,
    flexWrap: "wrap",
  },
  saveButton: {
    backgroundColor: "#2e7d32",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 11,
  },
  exportButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#1A4A3A",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 3,
  },
  exportButtonText: {
    color: "#1A4A3A",
    fontWeight: "600",
    fontSize: 10,
  },
  absenteesButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#c62828",
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 3,
  },
  absenteesButtonText: {
    color: "#c62828",
    fontWeight: "600",
    fontSize: 10,
  },

  // ─── Modals ──────────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContainer: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 40,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    textAlign: "center",
    marginBottom: 12,
  },
  modalItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    alignItems: "center",
  },
  modalItemText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#0C1A22",
  },
  modalItemClear: {
    color: "#EF4444",
  },
  modalCancel: {
    paddingVertical: 12,
    marginTop: 8,
  },
  modalCancelText: {
    fontSize: 16,
    color: "#EF4444",
    textAlign: "center",
    fontWeight: "600",
  },

  // ─── Absentees Modal ─────────────────────────────────────
  absenteesModalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 32,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  absenteesDatePicker: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  datePickerLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C1A22",
  },
  datePickerInput: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    padding: 8,
    flex: 1,
    fontSize: 14,
    backgroundColor: "#fff",
    color: "#0C1A22",
  },
  fetchAbsenteesButton: {
    backgroundColor: "#0C1A22",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  fetchAbsenteesButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  absenteesList: {
    flex: 1,
  },
  absenteesCount: {
    fontSize: 14,
    fontWeight: "700",
    color: "#c62828",
    marginBottom: 8,
  },
  absenteeItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: "#fff3f3",
    borderWidth: 1,
    borderColor: "#ffcdd2",
    borderRadius: 6,
    marginBottom: 4,
  },
  absenteeNumber: {
    fontWeight: "800",
    fontSize: 12,
    color: "#c62828",
    width: 24,
  },
  absenteeName: {
    fontSize: 12,
    fontWeight: "500",
    color: "#0C1A22",
  },
  noAbsenteesText: {
    textAlign: "center",
    paddingVertical: 20,
    color: "#64748B",
    fontSize: 14,
  },
});

