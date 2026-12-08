// // screens/TeacherAttendanceScreen.js

// import React, { useState, useEffect, useCallback, useMemo } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   FlatList,
//   TouchableOpacity,
//   TextInput,
//   Modal,
//   Alert,
//   ActivityIndicator,
//   RefreshControl,
//   ScrollView,
//   Dimensions,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import DateTimePicker from "@react-native-community/datetimepicker";
// import {SafeAreaView} from "react-native-safe-area-context"
// import {API_URL} from "@env"
// const { width } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// // ─── Constants ────────────────────────────────────────────
// const STATUS_OPTIONS = [
//   { value: "Present", color: "#1A4A3A", bg: "rgba(26,74,58,0.10)" },
//   { value: "Absent", color: "#C0381A", bg: "rgba(192,56,26,0.10)" },
//   { value: "Half Day", color: "#7A6400", bg: "rgba(245,216,0,0.18)" },
//   { value: "Late", color: "#1565C0", bg: "rgba(21,101,192,0.10)" },
//   { value: "Leave", color: "#5B21B6", bg: "rgba(91,33,182,0.10)" },
// ];

// const SUMMARY_META = {
//   Present: { icon: "checkmark-circle", color: "#1A4A3A", bg: "rgba(26,74,58,0.10)" },
//   Absent: { icon: "close-circle", color: "#C0381A", bg: "rgba(192,56,26,0.10)" },
//   "Half Day": { icon: "time", color: "#7A6400", bg: "rgba(245,216,0,0.18)" },
//   Late: { icon: "time", color: "#1565C0", bg: "rgba(21,101,192,0.10)" },
//   Leave: { icon: "remove-circle", color: "#5B21B6", bg: "rgba(91,33,182,0.10)" },
// };

// const SCHOOL_NAMES = {
//   1: "SFS Pre-Primary School",
//   2: "SFS Primary School",
//   3: "SFS Middle & High School",
//   4: "SFS Junior College",
// };

// const getDesignationLabel = (teacherType) => {
//   if (!teacherType) return "Assistant Teacher";
//   return teacherType.toLowerCase() === "teaching" ? "Assistant Teacher" : teacherType;
// };

// // ─── Main Component ──────────────────────────────────────
// export default function TeacherAttendanceScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || 1;

//   // ─── State ──────────────────────────────────────────────
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [saving, setSaving] = useState(false);
//   const [teachers, setTeachers] = useState([]);
//   const [loadedTeachers, setLoadedTeachers] = useState([]);
//   const [summary, setSummary] = useState({});
//   const [attendanceDate, setAttendanceDate] = useState(
//     new Date().toISOString().split("T")[0]
//   );
//   const [search, setSearch] = useState("");
//   const [error, setError] = useState("");

//   // Modal states
//   const [remarkModalVisible, setRemarkModalVisible] = useState(false);
//   const [remarkTarget, setRemarkTarget] = useState(null);
//   const [remarkDraft, setRemarkDraft] = useState("");

//   const [viewModalVisible, setViewModalVisible] = useState(false);
//   const [viewTarget, setViewTarget] = useState(null);

//   const [exportModalVisible, setExportModalVisible] = useState(false);
//   const [exportStartDate, setExportStartDate] = useState("");
//   const [exportEndDate, setExportEndDate] = useState("");
//   const [exporting, setExporting] = useState(false);

//   // Date picker
//   const [showDatePicker, setShowDatePicker] = useState(false);

//   // ─── Fetch Attendance ──────────────────────────────────
//   const fetchAttendance = useCallback(async () => {
//     if (!schoolId) return;
//     setLoading(true);
//     setError("");
//     try {
//       const url = `${API_URL}/teacher-attendance?school_id=${schoolId}&attendance_date=${attendanceDate}`;
//       const response = await fetch(url);
//       const data = await response.json();
//       setTeachers(data.teachers || []);
//       setLoadedTeachers(data.teachers || []);
//       setSummary(data.summary || {});
//     } catch (err) {
//       setError("Failed to load teacher attendance.");
//       Alert.alert("Error", "Failed to load teacher attendance.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [schoolId, attendanceDate]);

//   useEffect(() => {
//     fetchAttendance();
//   }, [fetchAttendance]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchAttendance();
//   };

//   // ─── Record Map ──────────────────────────────────────────
//   const recordMap = useMemo(() => {
//     const map = new Map();
//     teachers.forEach((teacher) => {
//       map.set(String(teacher.user_id), {
//         status: teacher.status || "Present",
//         remarks: teacher.remarks || "",
//       });
//     });
//     return map;
//   }, [teachers]);

//   const hasChanges = useMemo(() => {
//     const hasAnyAttendance = loadedTeachers.some((t) => t.attendance_id);
//     if (!hasAnyAttendance && loadedTeachers.length > 0) return true;

//     return loadedTeachers.some((loaded) => {
//       const current = teachers.find((t) => String(t.user_id) === String(loaded.user_id));
//       if (!current) return false;
//       const loadedStatus = loaded.status || "Present";
//       const currentStatus = current.status || "Present";
//       const loadedRemarks = loaded.remarks || "";
//       const currentRemarks = current.remarks || "";
//       return loadedStatus !== currentStatus || loadedRemarks !== currentRemarks;
//     });
//   }, [teachers, loadedTeachers]);

//   // ─── Filtered Teachers ──────────────────────────────────
//   const filteredTeachers = useMemo(() => {
//     const term = search.trim().toLowerCase();
//     if (!term) return teachers;
//     return teachers.filter((t) => {
//       const haystack = [
//         t.full_name,
//         t.username,
//         t.email,
//         t.phone_number,
//         t.teacher_type,
//       ]
//         .filter(Boolean)
//         .join(" ")
//         .toLowerCase();
//       return haystack.includes(term);
//     });
//   }, [teachers, search]);

//   // ─── Update Record ──────────────────────────────────────
//   const updateRecord = (userId, patch) => {
//     setTeachers((current) =>
//       current.map((t) => {
//         if (String(t.user_id) !== String(userId)) return t;
//         return { ...t, ...patch };
//       })
//     );
//   };

//   const setStatus = (userId, status) => {
//     updateRecord(userId, { status });
//   };

//   const setRemarks = (userId, remarks) => {
//     updateRecord(userId, { remarks });
//   };

//   const markAllVisible = (status) => {
//     setTeachers((current) =>
//       current.map((t) =>
//         filteredTeachers.some((ft) => String(ft.user_id) === String(t.user_id))
//           ? { ...t, status }
//           : t
//       )
//     );
//   };

//   // ─── Save Attendance ────────────────────────────────────
//   const handleSave = async () => {
//     if (!hasChanges) {
//       Alert.alert("Info", "No changes to save.");
//       return;
//     }
//     setSaving(true);
//     try {
//       const payload = {
//         school_id: schoolId,
//         attendance_date: attendanceDate,
//         records: teachers.map((t) => ({
//           user_id: t.user_id,
//           status: t.status || "Present",
//           remarks: t.remarks || "",
//         })),
//       };
//       const response = await fetch(`${API_URL}/teacher-attendance`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Save failed");
//       Alert.alert("Success", "Teacher attendance saved.");
//       fetchAttendance();
//     } catch (err) {
//       Alert.alert("Error", "Failed to save attendance.");
//     } finally {
//       setSaving(false);
//     }
//   };

//   // ─── Export ─────────────────────────────────────────────
//   const handleExport = async () => {
//     if (!exportStartDate) {
//       Alert.alert("Validation", "Please select a start date.");
//       return;
//     }
//     setExporting(true);
//     try {
//       const start = new Date(exportStartDate);
//       const end = exportEndDate ? new Date(exportEndDate) : new Date(exportStartDate);
//       if (end < start) {
//         Alert.alert("Validation", "End date cannot be before start date.");
//         setExporting(false);
//         return;
//       }
//       const dates = [];
//       for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
//         dates.push(new Date(d).toISOString().split("T")[0]);
//       }
//       let allRows = [];
//       for (const date of dates) {
//         const response = await fetch(
//           `${API_URL}/teacher-attendance?school_id=${schoolId}&attendance_date=${date}`
//         );
//         const data = await response.json();
//         const teachersData = data.teachers || [];
//         for (const t of teachersData) {
//           allRows.push([
//             t.full_name || "",
//             t.email || t.username || "",
//             getDesignationLabel(t.teacher_type),
//             t.qualification || "",
//             t.status || "Not Marked",
//             date,
//           ]);
//         }
//       }
//       // Build CSV
//       const headers = ["Name", "Email", "Designation", "Qualification", "Status", "Date"];
//       const escape = (val) => {
//         const str = String(val);
//         if (str.includes(",") || str.includes('"') || str.includes("\n")) {
//           return `"${str.replace(/"/g, '""')}"`;
//         }
//         return str;
//       };
//       const csvContent = [headers, ...allRows]
//         .map((row) => row.map(escape).join(","))
//         .join("\n");
//       // For RN, we can share via share API or save to file. For now, alert with count.
//       Alert.alert(
//         "Export",
//         `Exported ${allRows.length} records. CSV data can be saved.`
//       );
//       setExportModalVisible(false);
//       setExportStartDate("");
//       setExportEndDate("");
//     } catch (err) {
//       Alert.alert("Error", "Export failed.");
//     } finally {
//       setExporting(false);
//     }
//   };

//   // ─── Render Teacher Item ─────────────────────────────────
//   const renderTeacher = ({ item: teacher }) => {
//     const current = recordMap.get(String(teacher.user_id)) || { status: "Present", remarks: "" };

//     return (
//       <View style={styles.teacherCard}>
//         <View style={styles.teacherHeader}>
//           <View style={styles.avatarContainer}>
//             <View style={styles.avatar}>
//               <Text style={styles.avatarText}>
//                 {(teacher.full_name || "T")
//                   .split(" ")
//                   .map((n) => n[0])
//                   .join("")
//                   .slice(0, 2)
//                   .toUpperCase()}
//               </Text>
//             </View>
//           </View>
//           <View style={styles.teacherInfo}>
//             <Text style={styles.teacherName}>{teacher.full_name}</Text>
//             <Text style={styles.teacherEmail}>{teacher.email || teacher.username || `ID ${teacher.user_id}`}</Text>
//           </View>
//         </View>

//         <View style={styles.teacherDetails}>
//           <View style={styles.detailItem}>
//             <Text style={styles.detailLabel}>Designation</Text>
//             <Text style={styles.detailValue}>{getDesignationLabel(teacher.teacher_type)}</Text>
//             <Text style={styles.detailSub}>{teacher.qualification || "No qualification"}</Text>
//           </View>
//         </View>

//         <View style={styles.statusRow}>
//           {STATUS_OPTIONS.map((option) => {
//             const active = current.status === option.value;
//             return (
//               <TouchableOpacity
//                 key={option.value}
//                 style={[
//                   styles.statusChip,
//                   { backgroundColor: active ? option.bg : "transparent", borderColor: active ? option.color : "#CBD5E1" },
//                 ]}
//                 onPress={() => setStatus(teacher.user_id, option.value)}
//               >
//                 <Text style={[styles.statusChipText, { color: option.color }]}>{option.value}</Text>
//               </TouchableOpacity>
//             );
//           })}
//         </View>

//         <View style={styles.actionRow}>
//           <TouchableOpacity
//             style={styles.actionButton}
//             onPress={() => {
//               setRemarkTarget(teacher);
//               setRemarkDraft(current.remarks || "");
//               setRemarkModalVisible(true);
//             }}
//           >
//             <Ionicons name="create-outline" size={18} color="#5B21B6" />
//             <Text style={[styles.actionText, { color: "#5B21B6" }]}>Remark</Text>
//           </TouchableOpacity>
//           <TouchableOpacity
//             style={styles.actionButton}
//             onPress={() => {
//               setViewTarget(teacher);
//               setViewModalVisible(true);
//             }}
//           >
//             <Ionicons name="eye-outline" size={18} color="#0B1E2D" />
//             <Text style={[styles.actionText, { color: "#0B1E2D" }]}>View</Text>
//           </TouchableOpacity>
//         </View>
//       </View>
//     );
//   };

//   // ─── Render ──────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0C1A22" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading attendance...</Text>
//       </SafeAreaView>
//     );
//   }

//   const schoolName = SCHOOL_NAMES[schoolId] || "Teacher Attendance";

//   return (
//     <SafeAreaView style={styles.container}>
//       <ScrollView
//         contentContainerStyle={styles.scrollContent}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         showsVerticalScrollIndicator={false}
//       >
//         {/* ─── Header ────────────────────────────────────────── */}
//         <View style={styles.headerCard}>
//           <View style={styles.headerTop}>
//             <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//               <Ionicons name="arrow-back" size={24} color="#fff" />
//             </TouchableOpacity>
//             <View style={styles.headerTextContainer}>
//               <Text style={styles.headerSub}>School Attendance</Text>
//               <Text style={styles.headerTitle}>Teacher Attendance</Text>
//               <Text style={styles.headerDescription}>
//                 {schoolName} · Mark daily attendance for teachers and save in one click.
//               </Text>
//             </View>
//           </View>

//           {/* Action buttons */}
//           <View style={styles.actionButtons}>
//             <TouchableOpacity style={styles.actionBtn} onPress={fetchAttendance}>
//               <Ionicons name="refresh" size={18} color="#fff" />
//               <Text style={styles.actionBtnText}>Refresh</Text>
//             </TouchableOpacity>
//             <TouchableOpacity
//               style={styles.actionBtn}
//               onPress={() => setExportModalVisible(true)}
//               disabled={loading || teachers.length === 0}
//             >
//               <Ionicons name="download" size={18} color="#fff" />
//               <Text style={styles.actionBtnText}>Export</Text>
//             </TouchableOpacity>
//             <TouchableOpacity
//               style={[styles.actionBtn, styles.saveBtn, (!hasChanges || saving) && styles.saveBtnDisabled]}
//               onPress={handleSave}
//               disabled={saving || !hasChanges}
//             >
//               {saving ? (
//                 <ActivityIndicator size="small" color="#0B1E2D" />
//               ) : (
//                 <>
//                   <Ionicons name="save" size={18} color="#0B1E2D" />
//                   <Text style={[styles.actionBtnText, styles.saveBtnText]}>
//                     {hasChanges ? "Save Attendance" : "No Changes"}
//                   </Text>
//                 </>
//               )}
//             </TouchableOpacity>
//           </View>
//         </View>

//         {/* ─── Controls ──────────────────────────────────────── */}
//         <View style={styles.controlsCard}>
//           <View style={styles.controlsRow}>
//             <View style={styles.searchContainer}>
//               <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
//               <TextInput
//                 style={styles.searchInput}
//                 placeholder="Search teachers..."
//                 value={search}
//                 onChangeText={setSearch}
//                 placeholderTextColor="#9ca3af"
//               />
//             </View>
//             <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
//               <Ionicons name="calendar" size={20} color="#0C1A22" />
//               <Text style={styles.dateButtonText}>{attendanceDate}</Text>
//             </TouchableOpacity>
//           </View>

//           {showDatePicker && (
//             <DateTimePicker
//               value={new Date(attendanceDate)}
//               mode="date"
//               display="default"
//               onChange={(event, selectedDate) => {
//                 setShowDatePicker(false);
//                 if (selectedDate) {
//                   const dateStr = selectedDate.toISOString().split("T")[0];
//                   setAttendanceDate(dateStr);
//                 }
//               }}
//             />
//           )}

//           <View style={styles.bulkActions}>
//             <TouchableOpacity style={styles.bulkBtn} onPress={() => markAllVisible("Present")}>
//               <Text style={styles.bulkBtnText}>All Present</Text>
//             </TouchableOpacity>
//             <TouchableOpacity style={[styles.bulkBtn, styles.bulkBtnDanger]} onPress={() => markAllVisible("Absent")}>
//               <Text style={[styles.bulkBtnText, styles.bulkBtnDangerText]}>All Absent</Text>
//             </TouchableOpacity>
//           </View>

//           {/* Summary chips */}
//           <View style={styles.summaryChips}>
//             <View style={styles.chip}>
//               <Ionicons name="calendar" size={14} color="#64748B" />
//               <Text style={styles.chipText}>Date: {attendanceDate}</Text>
//             </View>
//             <View style={styles.chip}>
//               <Ionicons name="people" size={14} color="#64748B" />
//               <Text style={styles.chipText}>{teachers.length} teachers</Text>
//             </View>
//             {Object.entries(SUMMARY_META).map(([key, meta]) => {
//               const count = summary[key === "Half Day" ? "halfDay" : key.toLowerCase()] || 0;
//               return (
//                 <View key={key} style={[styles.chip, { backgroundColor: meta.bg }]}>
//                   <Text style={[styles.chipText, { color: meta.color, fontWeight: "700" }]}>
//                     {key}: {count}
//                   </Text>
//                 </View>
//               );
//             })}
//           </View>
//         </View>

//         {/* ─── Teacher List ─────────────────────────────────── */}
//         <View style={styles.listCard}>
//           {filteredTeachers.length === 0 ? (
//             <View style={styles.emptyState}>
//               <Ionicons name="people-outline" size={48} color="#CBD5E1" />
//               <Text style={styles.emptyTitle}>No teachers found</Text>
//               <Text style={styles.emptySub}>Try adjusting your search.</Text>
//             </View>
//           ) : (
//             <FlatList
//               data={filteredTeachers}
//               keyExtractor={(item) => String(item.user_id)}
//               renderItem={renderTeacher}
//               scrollEnabled={false}
//               showsVerticalScrollIndicator={false}
//             />
//           )}
//         </View>

//         {/* ─── Remark Modal ────────────────────────────────── */}
//         <Modal visible={remarkModalVisible} transparent animationType="fade">
//           <View style={styles.modalOverlay}>
//             <View style={styles.modalContainer}>
//               <Text style={styles.modalTitle}>Teacher Remark</Text>
//               <Text style={styles.modalSub}>{remarkTarget?.full_name}</Text>
//               <TextInput
//                 style={styles.remarkInput}
//                 placeholder="Add or update the remark here"
//                 value={remarkDraft}
//                 onChangeText={setRemarkDraft}
//                 multiline
//                 numberOfLines={4}
//                 textAlignVertical="top"
//               />
//               <View style={styles.modalActions}>
//                 <TouchableOpacity
//                   style={[styles.modalButton, styles.cancelButton]}
//                   onPress={() => {
//                     setRemarkModalVisible(false);
//                     setRemarkTarget(null);
//                   }}
//                 >
//                   <Text style={styles.cancelButtonText}>Cancel</Text>
//                 </TouchableOpacity>
//                 <TouchableOpacity
//                   style={[styles.modalButton, styles.saveModalButton]}
//                   onPress={() => {
//                     if (remarkTarget) {
//                       setRemarks(remarkTarget.user_id, remarkDraft);
//                     }
//                     setRemarkModalVisible(false);
//                     setRemarkTarget(null);
//                   }}
//                 >
//                   <Text style={styles.saveModalButtonText}>Save Remark</Text>
//                 </TouchableOpacity>
//               </View>
//             </View>
//           </View>
//         </Modal>

//         {/* ─── View Modal ───────────────────────────────────── */}
//         <Modal visible={viewModalVisible} transparent animationType="fade">
//           <View style={styles.modalOverlay}>
//             <View style={styles.modalContainer}>
//               <Text style={styles.modalTitle}>Attendance Details</Text>
//               {viewTarget && (
//                 <View style={styles.viewDetails}>
//                   <View style={styles.viewRow}>
//                     <Text style={styles.viewLabel}>Teacher</Text>
//                     <Text style={styles.viewValue}>{viewTarget.full_name}</Text>
//                   </View>
//                   <View style={styles.viewRow}>
//                     <Text style={styles.viewLabel}>Designation</Text>
//                     <Text style={styles.viewValue}>{getDesignationLabel(viewTarget.teacher_type)}</Text>
//                   </View>
//                   <View style={styles.viewRow}>
//                     <Text style={styles.viewLabel}>Status</Text>
//                     <Text style={styles.viewValue}>{viewTarget.status || "Present"}</Text>
//                   </View>
//                   <View style={styles.viewRow}>
//                     <Text style={styles.viewLabel}>Remark</Text>
//                     <Text style={styles.viewValue}>{viewTarget.remarks || "No remark added."}</Text>
//                   </View>
//                 </View>
//               )}
//               <View style={styles.modalActions}>
//                 <TouchableOpacity
//                   style={[styles.modalButton, styles.closeModalButton]}
//                   onPress={() => {
//                     setViewModalVisible(false);
//                     setViewTarget(null);
//                   }}
//                 >
//                   <Text style={styles.closeModalButtonText}>Close</Text>
//                 </TouchableOpacity>
//               </View>
//             </View>
//           </View>
//         </Modal>

//         {/* ─── Export Modal ─────────────────────────────────── */}
//         <Modal visible={exportModalVisible} transparent animationType="fade">
//           <View style={styles.modalOverlay}>
//             <View style={styles.modalContainer}>
//               <Text style={styles.modalTitle}>Export Report</Text>
//               <View style={styles.exportFields}>
//                 <Text style={styles.exportLabel}>Start Date *</Text>
//                 <TouchableOpacity
//                   style={styles.exportDateButton}
//                   onPress={() => {
//                     // Simple date picker for export - we'll use a text input with date format
//                     // For simplicity, we'll use a text input with placeholder
//                   }}
//                 >
//                   <TextInput
//                     style={styles.exportInput}
//                     placeholder="YYYY-MM-DD"
//                     value={exportStartDate}
//                     onChangeText={setExportStartDate}
//                   />
//                 </TouchableOpacity>
//                 <Text style={styles.exportLabel}>End Date (Optional)</Text>
//                 <TextInput
//                   style={styles.exportInput}
//                   placeholder="YYYY-MM-DD"
//                   value={exportEndDate}
//                   onChangeText={setExportEndDate}
//                 />
//               </View>
//               <View style={styles.modalActions}>
//                 <TouchableOpacity
//                   style={[styles.modalButton, styles.cancelButton]}
//                   onPress={() => {
//                     setExportModalVisible(false);
//                     setExportStartDate("");
//                     setExportEndDate("");
//                   }}
//                 >
//                   <Text style={styles.cancelButtonText}>Cancel</Text>
//                 </TouchableOpacity>
//                 <TouchableOpacity
//                   style={[styles.modalButton, styles.exportModalButton]}
//                   onPress={handleExport}
//                   disabled={exporting || !exportStartDate}
//                 >
//                   {exporting ? (
//                     <ActivityIndicator size="small" color="#fff" />
//                   ) : (
//                     <Text style={styles.exportModalButtonText}>Export</Text>
//                   )}
//                 </TouchableOpacity>
//               </View>
//             </View>
//           </View>
//         </Modal>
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
//   // Header
//   headerCard: {
//     backgroundColor: "#0B1E2D",
//     borderRadius: 16,
//     padding: 16,
//     marginBottom: 16,
//   },
//   headerTop: {
//     flexDirection: "row",
//     alignItems: "flex-start",
//     marginBottom: 12,
//   },
//   backButton: {
//     marginRight: 12,
//     marginTop: 2,
//   },
//   headerTextContainer: {
//     flex: 1,
//   },
//   headerSub: {
//     fontSize: 12,
//     color: "rgba(255,255,255,0.7)",
//     fontWeight: "600",
//   },
//   headerTitle: {
//     fontSize: 22,
//     fontWeight: "800",
//     color: "#fff",
//     lineHeight: 28,
//   },
//   headerDescription: {
//     fontSize: 13,
//     color: "rgba(255,255,255,0.8)",
//     marginTop: 4,
//     lineHeight: 18,
//   },
//   actionButtons: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 8,
//     marginTop: 8,
//   },
//   actionBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "rgba(255,255,255,0.1)",
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 8,
//     gap: 4,
//   },
//   actionBtnText: {
//     color: "#fff",
//     fontSize: 13,
//     fontWeight: "600",
//   },
//   saveBtn: {
//     backgroundColor: "#F5D800",
//     borderWidth: 2,
//     borderColor: "#E8C800",
//   },
//   saveBtnDisabled: {
//     backgroundColor: "#111827",
//     borderColor: "#111827",
//   },
//   saveBtnText: {
//     color: "#0B1E2D",
//   },

//   // Controls
//   controlsCard: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   controlsRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 10,
//   },
//   searchContainer: {
//     flex: 1,
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F8FAFC",
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     height: 40,
//   },
//   searchIcon: {
//     marginRight: 6,
//   },
//   searchInput: {
//     flex: 1,
//     fontSize: 14,
//     color: "#111827",
//     height: 40,
//   },
//   dateButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F8FAFC",
//     paddingHorizontal: 10,
//     paddingVertical: 8,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     gap: 4,
//     height: 40,
//   },
//   dateButtonText: {
//     fontSize: 13,
//     color: "#0C1A22",
//   },
//   bulkActions: {
//     flexDirection: "row",
//     gap: 8,
//     marginTop: 10,
//   },
//   bulkBtn: {
//     backgroundColor: "#F1F5F9",
//     paddingHorizontal: 14,
//     paddingVertical: 6,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   bulkBtnDanger: {
//     backgroundColor: "#FEF2F2",
//     borderColor: "#FCA5A5",
//   },
//   bulkBtnText: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   bulkBtnDangerText: {
//     color: "#C0381A",
//   },
//   summaryChips: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     marginTop: 10,
//     gap: 6,
//   },
//   chip: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F1F5F9",
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 16,
//     gap: 4,
//   },
//   chipText: {
//     fontSize: 12,
//     color: "#475569",
//     fontWeight: "500",
//   },

//   // List
//   listCard: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   teacherCard: {
//     backgroundColor: "#fff",
//     borderRadius: 10,
//     padding: 14,
//     marginBottom: 12,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   teacherHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 8,
//   },
//   avatarContainer: {
//     marginRight: 12,
//   },
//   avatar: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     backgroundColor: "#0B1E2D",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   avatarText: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: 14,
//   },
//   teacherInfo: {
//     flex: 1,
//   },
//   teacherName: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   teacherEmail: {
//     fontSize: 12,
//     color: "#64748B",
//   },
//   teacherDetails: {
//     marginBottom: 8,
//   },
//   detailItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     flexWrap: "wrap",
//   },
//   detailLabel: {
//     fontSize: 12,
//     color: "#64748B",
//     marginRight: 4,
//   },
//   detailValue: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   detailSub: {
//     fontSize: 11,
//     color: "#94A3B8",
//     marginLeft: 4,
//   },
//   statusRow: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 6,
//     marginBottom: 8,
//   },
//   statusChip: {
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 12,
//     borderWidth: 1,
//   },
//   statusChipText: {
//     fontSize: 12,
//     fontWeight: "600",
//   },
//   actionRow: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 12,
//     borderTopWidth: 1,
//     borderTopColor: "#F1F5F9",
//     paddingTop: 8,
//   },
//   actionButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//   },
//   actionText: {
//     fontSize: 13,
//     fontWeight: "600",
//   },

//   emptyState: {
//     alignItems: "center",
//     paddingVertical: 40,
//   },
//   emptyTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginTop: 12,
//   },
//   emptySub: {
//     fontSize: 14,
//     color: "#64748B",
//     textAlign: "center",
//     marginTop: 4,
//   },

//   // Modals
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
//     maxWidth: 400,
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//     textAlign: "center",
//     marginBottom: 4,
//   },
//   modalSub: {
//     fontSize: 14,
//     color: "#64748B",
//     textAlign: "center",
//     marginBottom: 12,
//   },
//   remarkInput: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 14,
//     height: 100,
//     backgroundColor: "#F8FAFC",
//     color: "#0C1A22",
//   },
//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 10,
//     marginTop: 16,
//   },
//   modalButton: {
//     paddingHorizontal: 18,
//     paddingVertical: 8,
//     borderRadius: 8,
//     minWidth: 80,
//     alignItems: "center",
//   },
//   cancelButton: {
//     backgroundColor: "#F1F5F9",
//   },
//   cancelButtonText: {
//     color: "#475569",
//     fontWeight: "600",
//   },
//   saveModalButton: {
//     backgroundColor: "#0C1A22",
//   },
//   saveModalButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   closeModalButton: {
//     backgroundColor: "#0C1A22",
//   },
//   closeModalButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   exportModalButton: {
//     backgroundColor: "#0C1A22",
//   },
//   exportModalButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   viewDetails: {
//     marginTop: 8,
//   },
//   viewRow: {
//     marginBottom: 10,
//   },
//   viewLabel: {
//     fontSize: 12,
//     color: "#64748B",
//     fontWeight: "500",
//   },
//   viewValue: {
//     fontSize: 14,
//     color: "#0C1A22",
//     fontWeight: "600",
//   },
//   exportFields: {
//     marginTop: 8,
//   },
//   exportLabel: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#0C1A22",
//     marginBottom: 4,
//   },
//   exportInput: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     fontSize: 14,
//     backgroundColor: "#F8FAFC",
//     color: "#0C1A22",
//     marginBottom: 10,
//   },
//   exportDateButton: {
//     marginBottom: 8,
//   },
// });

// =========================/new Test updated code /======



// screens/TeacherAttendanceScreen.js
// Weekly Register UI – matches StudentAttendanceScreen style

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

// ─── Constants ────────────────────────────────────────────
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const STATUS_OPTIONS = ["P", "A", "H", "L", ""];
const STATUS_LABELS = { P: "Present", A: "Absent", H: "Half Day", L: "Late", "": "Clear" };
const STATUS_COLORS = {
  P: { color: "#1A4A3A", bg: "#C6EFCE" },
  A: { color: "#C0381A", bg: "rgba(220,38,38,0.08)" },
  H: { color: "#D97706", bg: "#FEF3C7" },
  L: { color: "#1565C0", bg: "rgba(21,101,192,0.10)" },
};

const SCHOOL_NAMES = {
  1: "SFS Pre-Primary School",
  2: "SFS Primary School",
  3: "SFS Middle & High School",
  4: "SFS Junior College",
};

const getDesignationLabel = (teacherType) => {
  if (!teacherType) return "Assistant Teacher";
  return teacherType.toLowerCase() === "teaching" ? "Assistant Teacher" : teacherType;
};

// ─── Date Helpers ─────────────────────────────────────────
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

// Get week range anchored to month – clipped to month boundaries
const getMonthAnchorWeekRange = (month, year, today = getISTNow()) => {
  const anchorDay =
    today.getMonth() + 1 === Number(month) && today.getFullYear() === Number(year)
      ? today
      : new Date(year, month - 1, 1);
  const rawRange = getWeekRangeForDate(anchorDay);

  const monthFirst = `${String(year)}-${String(month).padStart(2, "0")}-01`;
  const lastDayNum = new Date(year, month, 0).getDate();
  const monthLast = `${String(year)}-${String(month).padStart(2, "0")}-${String(lastDayNum).padStart(2, "0")}`;

  return {
    startDate: rawRange.startDate < monthFirst ? monthFirst : rawRange.startDate,
    endDate: rawRange.endDate > monthLast ? monthLast : rawRange.endDate,
  };
};

// Get all date keys in a range
const getDatesBetween = (startDate, endDate) => {
  const dates = [];
  let cur = new Date(startDate);
  const end = new Date(endDate);
  while (cur <= end) {
    dates.push(formatDateKey(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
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
export default function TeacherAttendanceScreen({ navigation, route }) {
  const schoolId = route.params?.schoolId || route.params?.params?.schoolId || 1;

  // ─── Week / Month State ──────────────────────────────────
  const [filters, setFilters] = useState(() => {
    const now = getISTNow();
    const week = getWeekRangeForDate(now);
    return {
      school_id: schoolId,
      month: now.getMonth() + 1,
      year: now.getFullYear(),
      weekStart: week.startDate,
      weekEnd: week.endDate,
    };
  });

  // ─── Attendance data: { [dateKey]: { [userId]: { status, remarks } } }
  const [weekData, setWeekData] = useState({});
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editedRecords, setEditedRecords] = useState({});
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  // Status picker modal
  const [statusPickerVisible, setStatusPickerVisible] = useState(false);
  const [pickerTarget, setPickerTarget] = useState({ userId: null, dateKey: null });

  // Remark modal
  const [remarkModalVisible, setRemarkModalVisible] = useState(false);
  const [remarkTarget, setRemarkTarget] = useState(null);
  const [remarkDraft, setRemarkDraft] = useState("");

  // ─── Fetch Week Attendance ─────────────────────────────
  const fetchWeekAttendance = useCallback(async (overrideFilters) => {
    const activeFilters = overrideFilters || filters;
    if (!activeFilters.school_id) return;
    setLoading(true);
    setError("");
    try {
      const dateKeys = getDatesBetween(activeFilters.weekStart, activeFilters.weekEnd);
      // Fetch each day in parallel
      const results = await Promise.all(
        dateKeys.map(async (dateKey) => {
          const url = `${API_URL}/teacher-attendance?school_id=${activeFilters.school_id}&attendance_date=${dateKey}`;
          const res = await fetch(url);
          const data = await res.json();
          return { dateKey, teachers: data.teachers || [] };
        })
      );

      // Build teacher list from first non-empty day (or union of all)
      const teacherMap = new Map();
      for (const { dateKey, teachers: dayTeachers } of results) {
        for (const t of dayTeachers) {
          if (!teacherMap.has(String(t.user_id))) {
            teacherMap.set(String(t.user_id), t);
          }
        }
      }
      const teacherList = Array.from(teacherMap.values());
      setTeachers(teacherList);

      // Build weekData: { [dateKey]: { [userId]: { status, remarks } } }
      const wd = {};
      for (const { dateKey, teachers: dayTeachers } of results) {
        wd[dateKey] = {};
        for (const t of dayTeachers) {
          wd[dateKey][String(t.user_id)] = {
            status: t.status || "",
            remarks: t.remarks || "",
          };
        }
      }
      setWeekData(wd);

      // Set default P for today only (for teachers without saved status)
      const todayKey = formatDateKey(getISTNow());
      if (dateKeys.includes(todayKey)) {
        const todayTeachers = wd[todayKey] || {};
        const defaults = {};
        for (const t of teacherList) {
          const uid = String(t.user_id);
          const key = `${uid}_${todayKey}`;
          const saved = todayTeachers[uid]?.status;
          if (!saved && !editedRecords[key]) {
            defaults[key] = "P";
          }
        }
        setEditedRecords((prev) => ({ ...defaults, ...prev }));
      }
    } catch (err) {
      setError("Failed to load teacher attendance.");
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchWeekAttendance();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchWeekAttendance();
  };

  // ─── Computed dates list ──────────────────────────────────
  const dateKeys = useMemo(
    () => getDatesBetween(filters.weekStart, filters.weekEnd),
    [filters.weekStart, filters.weekEnd]
  );

  // ─── Filtered teachers ────────────────────────────────────
  const filteredTeachers = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return teachers;
    return teachers.filter((t) =>
      [t.full_name, t.username, t.email, t.teacher_type]
        .filter(Boolean).join(" ").toLowerCase().includes(term)
    );
  }, [teachers, search]);

  // ─── Get status for cell ──────────────────────────────────
  const getStatus = (userId, dateKey) => {
    const key = `${userId}_${dateKey}`;
    if (editedRecords[key] !== undefined) return editedRecords[key];
    const saved = weekData[dateKey]?.[String(userId)]?.status;
    if (!saved) return "";
    // Map full status names to abbreviations
    const statusMap = { Present: "P", Absent: "A", "Half Day": "H", Late: "L", Leave: "L" };
    return statusMap[saved] || "";
  };

  // ─── Handle status change ─────────────────────────────────
  const handleStatusChange = (userId, dateKey, value) => {
    setEditedRecords((prev) => ({
      ...prev,
      [`${userId}_${dateKey}`]: value,
    }));
  };

  const openStatusPicker = (userId, dateKey) => {
    setPickerTarget({ userId, dateKey });
    setStatusPickerVisible(true);
  };

  const selectStatus = (value) => {
    if (pickerTarget.userId && pickerTarget.dateKey) {
      handleStatusChange(pickerTarget.userId, pickerTarget.dateKey, value);
    }
    setStatusPickerVisible(false);
    setPickerTarget({ userId: null, dateKey: null });
  };

  const markAllVisible = (status) => {
    const todayKey = formatDateKey(getISTNow());
    const newEdits = {};
    for (const t of filteredTeachers) {
      newEdits[`${String(t.user_id)}_${todayKey}`] = status;
    }
    setEditedRecords((prev) => ({ ...prev, ...newEdits }));
  };

  // ─── Week Navigation ──────────────────────────────────────
  const handleWeekChange = (direction) => {
    const day = direction === "prev" ? filters.weekStart : filters.weekEnd;
    const offset = direction === "prev" ? -1 : 1;
    const newDay = shiftDateKey(day, offset);
    const rawRange = getWeekRangeForDate(newDay);
    const shiftedMonth = new Date(rawRange.startDate);
    const newMonth = shiftedMonth.getMonth() + 1;
    const newYear = shiftedMonth.getFullYear();

    // Clip to month boundaries
    const monthFirst = `${String(newYear)}-${String(newMonth).padStart(2, "0")}-01`;
    const lastDayNum = new Date(newYear, newMonth, 0).getDate();
    const monthLast = `${String(newYear)}-${String(newMonth).padStart(2, "0")}-${String(lastDayNum).padStart(2, "0")}`;
    const clippedStart = rawRange.startDate < monthFirst ? monthFirst : rawRange.startDate;
    const clippedEnd = rawRange.endDate > monthLast ? monthLast : rawRange.endDate;

    const nextFilters = {
      ...filters,
      weekStart: clippedStart,
      weekEnd: clippedEnd,
      month: newMonth,
      year: newYear,
    };
    setFilters(nextFilters);
    setEditedRecords({});
    fetchWeekAttendance(nextFilters);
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
    setEditedRecords({});
    fetchWeekAttendance(nextFilters);
  };

  // ─── Save Attendance ──────────────────────────────────────
  const handleSave = async () => {
    if (Object.keys(editedRecords).length === 0) {
      Alert.alert("Info", "No changes to save.");
      return;
    }
    setSaving(true);
    try {
      // Group edits by date
      const byDate = {};
      for (const key of Object.keys(editedRecords)) {
        const parts = key.split("_");
        const dateKey = parts.slice(1).join("_"); // handle user_id with underscores
        const userId = parts[0];
        const abbr = editedRecords[key];
        const statusMap = { P: "Present", A: "Absent", H: "Half Day", L: "Late" };
        const status = statusMap[abbr];
        if (!status) continue;
        if (!byDate[dateKey]) byDate[dateKey] = [];
        byDate[dateKey].push({ user_id: userId, status, remarks: "" });
      }

      const promises = Object.keys(byDate).map((date) =>
        fetch(`${API_URL}/teacher-attendance`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            school_id: schoolId,
            attendance_date: date,
            records: byDate[date],
          }),
        })
      );
      await Promise.all(promises);
      Alert.alert("Success", "Teacher attendance saved.");
      setEditedRecords({});
      fetchWeekAttendance();
    } catch (err) {
      Alert.alert("Error", "Failed to save attendance.");
    } finally {
      setSaving(false);
    }
  };

  const rangeLabel = formatRangeLabel(filters.weekStart, filters.weekEnd);
  const schoolName = SCHOOL_NAMES[schoolId] || "Teacher Attendance";
  const todayKey = formatDateKey(getISTNow());
  const hasChanges = Object.keys(editedRecords).length > 0;

  // ─── Render ──────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Teacher Attendance</Text>
        </View>
        <Text style={styles.headerSub}>
          {schoolName} · Weekly Register
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Info Bar */}
        <View style={styles.registerInfoBar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.infoRow}>
              <Text style={styles.infoText}>School: {schoolName}</Text>
              <Text style={styles.infoText}>Week: {rangeLabel}</Text>
              <Text style={styles.infoText}>
                Today: {getISTNow().toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short", year: "numeric" })}
              </Text>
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

          <TouchableOpacity
            onPress={() => { setEditedRecords({}); fetchWeekAttendance(); }}
            disabled={loading}
            style={styles.refreshButton}
          >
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

        {/* Search + Bulk Actions */}
        <View style={styles.controlsCard}>
          <View style={styles.controlsRow}>
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={18} color="#6b7280" style={{ marginRight: 6 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search teachers..."
                value={search}
                onChangeText={setSearch}
                placeholderTextColor="#9ca3af"
              />
            </View>
          </View>
          <View style={styles.bulkActions}>
            <TouchableOpacity style={styles.bulkBtn} onPress={() => markAllVisible("P")}>
              <Text style={styles.bulkBtnText}>All Present</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.bulkBtn, styles.bulkBtnDanger]} onPress={() => markAllVisible("A")}>
              <Text style={[styles.bulkBtnText, styles.bulkBtnDangerText]}>All Absent</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Error */}
        {!!error && (
          <View style={styles.warningBanner}>
            <Ionicons name="warning" size={20} color="#D97706" />
            <Text style={styles.warningText}>{error}</Text>
          </View>
        )}

        {/* Weekly Register Table */}
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#0C1A22" />
            <Text style={{ marginTop: 12, color: "#6b7280" }}>Loading attendance...</Text>
          </View>
        ) : (
          <View style={styles.tableContainer}>
            <View style={styles.tableInner}>
              {/* Header Row */}
              <View style={[styles.tableRow, styles.tableHeaderRow]}>
                <View style={[styles.cell, styles.nameCell]}>
                  <Text style={styles.headerCellText}>Teacher</Text>
                </View>
                <View style={[styles.cell, styles.desgCell]}>
                  <Text style={styles.headerCellText}>Designation</Text>
                </View>
                {dateKeys.map((dateKey) => {
                  const d = new Date(dateKey);
                  const dayNum = dateKey.split("-")[2];
                  const dayName = DAY_NAMES[d.getDay()];
                  const isWeekend = d.getDay() === 0 || d.getDay() === 6;
                  const isToday = dateKey === todayKey;
                  return (
                    <View
                      key={dateKey}
                      style={[
                        styles.cell,
                        styles.dateCell,
                        isToday && styles.todayHeaderCell,
                      ]}
                    >
                      <Text style={[styles.headerCellText, isWeekend && styles.weekendText, isToday && styles.todayText]}>
                        {dayNum}
                      </Text>
                      <Text style={[styles.subHeaderText, isWeekend && styles.weekendText, isToday && styles.todayText]}>
                        {dayName}
                      </Text>
                    </View>
                  );
                })}
              </View>

              {/* Teacher Rows */}
              {filteredTeachers.length === 0 ? (
                <View style={styles.emptyRow}>
                  <Text style={styles.emptyText}>No teachers found.</Text>
                </View>
              ) : (
                filteredTeachers.map((teacher) => {
                  const uid = String(teacher.user_id);
                  return (
                    <View key={uid} style={styles.tableRow}>
                      {/* Name cell */}
                      <View style={[styles.cell, styles.nameCell]}>
                        <Text style={styles.teacherName} numberOfLines={1}>
                          {teacher.full_name || `ID ${uid}`}
                        </Text>
                        <Text style={styles.teacherEmail} numberOfLines={1}>
                          {teacher.email || teacher.username || ""}
                        </Text>
                      </View>
                      {/* Designation cell */}
                      <View style={[styles.cell, styles.desgCell]}>
                        <Text style={styles.desgText} numberOfLines={2}>
                          {getDesignationLabel(teacher.teacher_type)}
                        </Text>
                      </View>
                      {/* Date cells */}
                      {dateKeys.map((dateKey) => {
                        const d = new Date(dateKey);
                        const isWeekend = d.getDay() === 0 || d.getDay() === 6;
                        const isToday = dateKey === todayKey;
                        const status = getStatus(uid, dateKey);
                        const meta = STATUS_COLORS[status] || {};
                        const isEditable = !isWeekend;

                        let displayValue = isWeekend ? (DAY_NAMES[d.getDay()].toUpperCase()) : (status || "-");
                        let bgColor = isWeekend ? "#FCE4D6" : (meta.bg || "transparent");
                        let textColor = isWeekend ? "#b45309" : (meta.color || "#0C1A22");

                        return (
                          <TouchableOpacity
                            key={dateKey}
                            style={[
                              styles.cell,
                              styles.dateCell,
                              { backgroundColor: bgColor },
                              isToday && !isWeekend && styles.todayCell,
                            ]}
                            onPress={() => isEditable && openStatusPicker(uid, dateKey)}
                            disabled={!isEditable}
                          >
                            <Text style={[styles.statusText, { color: textColor, fontWeight: status ? "700" : "400" }]}>
                              {displayValue}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  );
                })
              )}
            </View>
          </View>
        )}

        {/* Controls */}
        <View style={styles.registerControls}>
          <View style={styles.legend}>
            <Text style={styles.legendText}>P = Present · A = Absent · H = Half Day · L = Late/Leave</Text>
          </View>
          {hasChanges && (
            <View style={styles.pendingBadge}>
              <Text style={styles.pendingText}>{Object.keys(editedRecords).length} changes pending</Text>
            </View>
          )}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.saveButton, (!hasChanges || saving) && styles.saveButtonDisabled]}
              onPress={handleSave}
              disabled={saving || !hasChanges}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.saveButtonText}>Save</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Status Picker Modal */}
      <Modal visible={statusPickerVisible} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setStatusPickerVisible(false)}
        >
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Select Status</Text>
            {STATUS_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt || "clear"}
                style={styles.modalItem}
                onPress={() => selectStatus(opt)}
              >
                <Text style={[styles.modalItemText, !opt && styles.modalItemClear]}>
                  {opt ? `${opt} – ${STATUS_LABELS[opt]}` : "Clear"}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.modalCancel} onPress={() => setStatusPickerVisible(false)}>
              <Text style={styles.modalCancelText}>Cancel</Text>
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
  scrollContent: {
    paddingBottom: 40,
  },

  // Header
  header: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#1a237e",
    marginLeft: 12,
  },
  headerSub: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 4,
    marginLeft: 38,
  },

  // Info Bar
  registerInfoBar: {
    backgroundColor: "#EEF2FF",
    borderBottomWidth: 1,
    borderBottomColor: "#C7D2FE",
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  infoRow: {
    flexDirection: "row",
    gap: 16,
  },
  infoText: {
    fontSize: 12,
    color: "#3730A3",
    fontWeight: "600",
  },

  // Week Navigation
  weekNavContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    gap: 8,
  },
  weekNavButton: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: "#F1F5F9",
  },
  weekLabel: {
    flex: 1,
    alignItems: "center",
  },
  weekLabelText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1b5e20",
    textAlign: "center",
  },
  refreshButton: {
    padding: 6,
    borderRadius: 8,
    backgroundColor: "#F1F5F9",
  },

  // Month Picker
  monthPickerContainer: {
    backgroundColor: "#fff",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  monthChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
    marginRight: 6,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  monthChipActive: {
    backgroundColor: "#1b5e20",
    borderColor: "#1b5e20",
  },
  monthChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#475569",
  },
  monthChipTextActive: {
    color: "#fff",
  },

  // Controls
  controlsCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    margin: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    height: 38,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#111827",
    height: 38,
  },
  bulkActions: {
    flexDirection: "row",
    gap: 8,
  },
  bulkBtn: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  bulkBtnDanger: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FCA5A5",
  },
  bulkBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0C1A22",
  },
  bulkBtnDangerText: {
    color: "#C0381A",
  },

  // Warning
  warningBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FEF3C7",
    borderWidth: 1,
    borderColor: "#FCD34D",
    borderRadius: 8,
    padding: 12,
    margin: 12,
    gap: 10,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    color: "#92400E",
    lineHeight: 18,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },

  // Table
  tableContainer: {
    margin: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#fff",
    overflow: "hidden",
  },
  tableInner: {
    width: "100%",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  tableHeaderRow: {
    backgroundColor: "#1a237e",
  },
  cell: {
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 2,
    borderRightWidth: 1,
    borderRightColor: "#E2E8F0",
  },
  nameCell: {
    flex: 2,
    minWidth: 80,
    alignItems: "flex-start",
    paddingHorizontal: 6,
  },
  desgCell: {
    flex: 1.3,
    minWidth: 50,
    alignItems: "flex-start",
    paddingHorizontal: 4,
  },
  dateCell: {
    flex: 1,
    minWidth: 26,
  },
  headerCellText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#fff",
    textAlign: "center",
  },
  subHeaderText: {
    fontSize: 7,
    color: "#C7D2FE",
    textAlign: "center",
    marginTop: 1,
  },
  weekendText: {
    color: "#FCA5A5",
  },
  todayHeaderCell: {
    backgroundColor: "#F5D800",
  },
  todayCell: {
    borderWidth: 2,
    borderColor: "#F5D800",
  },
  todayText: {
    color: "#0C1A22",
  },
  teacherName: {
    fontSize: 11,
    fontWeight: "700",
    color: "#0C1A22",
  },
  teacherEmail: {
    fontSize: 8,
    color: "#64748B",
    marginTop: 1,
  },
  desgText: {
    fontSize: 9,
    color: "#475569",
    lineHeight: 12,
  },
  statusText: {
    fontSize: 11,
    textAlign: "center",
  },
  emptyRow: {
    padding: 32,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    color: "#64748B",
  },

  // Controls bottom
  registerControls: {
    margin: 12,
    marginTop: 4,
    padding: 12,
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 10,
  },
  legend: {
    paddingVertical: 4,
  },
  legendText: {
    fontSize: 12,
    color: "#475569",
  },
  pendingBadge: {
    backgroundColor: "#FEF3C7",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  pendingText: {
    fontSize: 12,
    color: "#92400E",
    fontWeight: "600",
  },
  actionButtons: {
    flexDirection: "row",
    gap: 10,
  },
  saveButton: {
    backgroundColor: "#1b5e20",
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: "center",
    minWidth: 100,
  },
  saveButtonDisabled: {
    backgroundColor: "#94A3B8",
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },

  // Modal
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
    width: width - 80,
    maxWidth: 320,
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
    fontSize: 15,
    fontWeight: "600",
    color: "#0C1A22",
  },
  modalItemClear: {
    color: "#94A3B8",
  },
  modalCancel: {
    marginTop: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
  },
  modalCancelText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
  },
});



