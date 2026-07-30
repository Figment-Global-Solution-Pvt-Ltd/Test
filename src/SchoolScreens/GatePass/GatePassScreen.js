// // screens/GatePassScreen.js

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
// import {SafeAreaView} from "react-native-safe-area-context"
// import {API_URL} from "@env"

// const { width } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your IP
// const PAGE_SIZE = 6;

// // ─── Helpers ──────────────────────────────────────────────
// const getLocalDateString = () => {
//   const now = new Date();
//   const year = now.getFullYear();
//   const month = String(now.getMonth() + 1).padStart(2, "0");
//   const day = String(now.getDate()).padStart(2, "0");
//   return `${year}-${month}-${day}`;
// };

// const formatDate = (dateStr) => {
//   if (!dateStr) return "";
//   const d = new Date(dateStr);
//   return d.toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// };

// const formatTime = (dateStr) => {
//   if (!dateStr) return "";
//   const d = new Date(dateStr);
//   const istOffset = 5.5 * 60 * 60 * 1000;
//   const istDate = new Date(d.getTime() + istOffset);
//   return istDate.toLocaleTimeString("en-IN", {
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: true,
//   });
// };

// // ─── Main Component ──────────────────────────────────────
// export default function GatePassScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || 1;
//   const [userRole, setUserRole] = useState("ADMIN"); // For demo; replace with AuthContext
//   const isStudent = userRole === "STUDENT";
//   const isGuard = userRole === "GUARD";
//   const canAdd = ["ADMIN", "OFFICE_ADMIN", "CLERK", "TEACHER"].includes(userRole);
//   const canModify = canAdd; // For demo

//   // ─── State ──────────────────────────────────────────────
//   const [gatePasses, setGatePasses] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [search, setSearch] = useState("");
//   const [selectedDate, setSelectedDate] = useState(getLocalDateString());
//   const [page, setPage] = useState(1);

//   // Add Dialog
//   const [addModalVisible, setAddModalVisible] = useState(false);
//   const [students, setStudents] = useState([]);
//   const [classes, setClasses] = useState([]);
//   const [sections, setSections] = useState([]);
//   const [selectedClass, setSelectedClass] = useState("");
//   const [selectedSection, setSelectedSection] = useState("");
//   const [loadingStudents, setLoadingStudents] = useState(false);
//   const [formData, setFormData] = useState({
//     student_id: "",
//     reason: "",
//     gate_pass_date: getLocalDateString(),
//   });
//   const [selectedStudentAttendance, setSelectedStudentAttendance] = useState(null);
//   const [attendanceLoading, setAttendanceLoading] = useState(false);
//   const [submitting, setSubmitting] = useState(false);

//   // View Dialog
//   const [viewModalVisible, setViewModalVisible] = useState(false);
//   const [selectedPass, setSelectedPass] = useState(null);

//   // Edit Dialog
//   const [editModalVisible, setEditModalVisible] = useState(false);
//   const [editFormData, setEditFormData] = useState({ id: "", reason: "", gate_pass_date: "" });

//   // Delete Dialog
//   const [deleteModalVisible, setDeleteModalVisible] = useState(false);
//   const [passToDelete, setPassToDelete] = useState(null);

//   // Verify Dialog
//   const [verifyModalVisible, setVerifyModalVisible] = useState(false);
//   const [verifyData, setVerifyData] = useState({ id: "", code: "", currentStatus: "" });

//   // ─── Fetch Gate Passes ──────────────────────────────────
//   const fetchGatePasses = useCallback(async () => {
//     setLoading(true);
//     try {
//       const params = new URLSearchParams();
//       if (!isStudent) {
//         params.append("date", selectedDate);
//         if (!isGuard) params.append("school_id", schoolId);
//       }
//       const url = `${API_URL}/gate-passes?${params.toString()}`;
//       const response = await fetch(url);
//       const data = await response.json();
//       setGatePasses(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to fetch gate passes.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [isStudent, isGuard, schoolId, selectedDate]);

//   useEffect(() => {
//     fetchGatePasses();
//     // Poll every 30s if today
//     const today = getLocalDateString();
//     if (selectedDate === today) {
//       const interval = setInterval(fetchGatePasses, 30000);
//       return () => clearInterval(interval);
//     }
//   }, [fetchGatePasses, selectedDate]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchGatePasses();
//   };

//   // ─── Fetch Classes for Add Dialog ──────────────────────
//   useEffect(() => {
//     if (addModalVisible) {
//       fetch(`${API_URL}/classes?school_id=${schoolId}`)
//         .then((res) => res.json())
//         .then((data) => setClasses(Array.isArray(data) ? data : []))
//         .catch(() => {});
//     }
//   }, [addModalVisible]);

//   // ─── Update sections when class changes ──────────────────
//   useEffect(() => {
//     const cls = classes.find((c) => String(c.class_id) === String(selectedClass));
//     setSections(cls?.sections || []);
//     setSelectedSection("");
//     setStudents([]);
//     setFormData((prev) => ({ ...prev, student_id: "" }));
//   }, [selectedClass, classes]);

//   // ─── Fetch students when section changes ─────────────────
//   useEffect(() => {
//     if (selectedClass && selectedSection) {
//       setLoadingStudents(true);
//       const url = `${API_URL}/students?school_id=${schoolId}&class_id=${selectedClass}&section_id=${selectedSection}`;
//       fetch(url)
//         .then((res) => res.json())
//         .then((data) => setStudents(Array.isArray(data) ? data : []))
//         .catch(() => setStudents([]))
//         .finally(() => setLoadingStudents(false));
//     }
//   }, [selectedSection, selectedClass]);

//   // ─── Fetch attendance for selected student ───────────────
//   useEffect(() => {
//     const fetchAttendance = async () => {
//       if (!formData.student_id || !selectedClass || !selectedSection || !formData.gate_pass_date) {
//         setSelectedStudentAttendance(null);
//         return;
//       }
//       setAttendanceLoading(true);
//       try {
//         const url = `${API_URL}/attendance/daily?school_id=${schoolId}&class_id=${selectedClass}&section_id=${selectedSection}&date=${formData.gate_pass_date}`;
//         const res = await fetch(url);
//         const data = await res.json();
//         const record = data.find((r) => String(r.student_id) === String(formData.student_id));
//         setSelectedStudentAttendance(record?.daily_status || null);
//       } catch {
//         setSelectedStudentAttendance(null);
//       } finally {
//         setAttendanceLoading(false);
//       }
//     };
//     fetchAttendance();
//   }, [formData.student_id, formData.gate_pass_date, selectedClass, selectedSection]);

//   // ─── Handlers ─────────────────────────────────────────────
//   const handleAdd = async () => {
//     if (!formData.student_id || !formData.reason) {
//       Alert.alert("Validation", "Please select a student and provide a reason.");
//       return;
//     }
//     if (selectedStudentAttendance === "Absent") {
//       Alert.alert("Validation", "Cannot issue a gate pass for a student marked absent.");
//       return;
//     }
//     setSubmitting(true);
//     try {
//       const payload = { ...formData, school_id: schoolId };
//       const response = await fetch(`${API_URL}/gate-passes`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Failed to issue");
//       Alert.alert("Success", "Gate pass issued.");
//       setAddModalVisible(false);
//       setFormData({ student_id: "", reason: "", gate_pass_date: getLocalDateString() });
//       setSelectedClass("");
//       setSelectedSection("");
//       fetchGatePasses();
//     } catch (error) {
//       Alert.alert("Error", "Failed to issue gate pass.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleEdit = async () => {
//     if (!editFormData.reason) {
//       Alert.alert("Validation", "Reason is required.");
//       return;
//     }
//     setSubmitting(true);
//     try {
//       const response = await fetch(`${API_URL}/gate-passes/${editFormData.id}`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(editFormData),
//       });
//       if (!response.ok) throw new Error("Update failed");
//       Alert.alert("Success", "Gate pass updated.");
//       setEditModalVisible(false);
//       fetchGatePasses();
//     } catch (error) {
//       Alert.alert("Error", "Failed to update.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleDelete = async () => {
//     if (!passToDelete) return;
//     setSubmitting(true);
//     try {
//       const response = await fetch(`${API_URL}/gate-passes/${passToDelete}`, {
//         method: "DELETE",
//       });
//       if (!response.ok) throw new Error("Delete failed");
//       Alert.alert("Success", "Gate pass deleted.");
//       setDeleteModalVisible(false);
//       setPassToDelete(null);
//       fetchGatePasses();
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleVerify = async () => {
//     if (verifyData.currentStatus !== "Verified" && !verifyData.code) {
//       Alert.alert("Validation", "Please enter the 6-digit pass number.");
//       return;
//     }
//     setSubmitting(true);
//     try {
//       const payload = { gate_pass_id: verifyData.id, pass_number: verifyData.code.toUpperCase() };
//       const response = await fetch(`${API_URL}/gate-passes/verify`, {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Invalid pass number");
//       Alert.alert("Success", verifyData.currentStatus === "Verified" ? "Status reverted." : "Pass verified.");
//       setVerifyModalVisible(false);
//       setVerifyData({ id: "", code: "", currentStatus: "" });
//       fetchGatePasses();
//     } catch (error) {
//       Alert.alert("Error", "Invalid gate pass number.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   // ─── Filter & Pagination ─────────────────────────────────
//   const filteredPasses = useMemo(() => {
//     const q = search.toLowerCase();
//     return gatePasses.filter(
//       (gp) =>
//         (gp.first_name || "").toLowerCase().includes(q) ||
//         (gp.last_name || "").toLowerCase().includes(q) ||
//         (gp.admission_number || "").toLowerCase().includes(q) ||
//         (gp.pass_number || "").toLowerCase().includes(q)
//     );
//   }, [gatePasses, search]);

//   const totalPages = Math.max(1, Math.ceil(filteredPasses.length / PAGE_SIZE));
//   const paginatedPasses = filteredPasses.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

//   // ─── Render ──────────────────────────────────────────────
//   if (isStudent) {
//     return (
//       <SafeAreaView style={styles.container}>
//         <View style={styles.header}>
//           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={26} color="#111827" />
//           </TouchableOpacity>
//           <Text style={styles.headerTitle}>My Gate Passes</Text>
//         </View>

//         {loading ? (
//           <View style={styles.center}>
//             <ActivityIndicator size="large" color="#1a237e" />
//           </View>
//         ) : gatePasses.length === 0 ? (
//           <View style={styles.emptyContainer}>
//             <Ionicons name="time-outline" size={48} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No gate passes issued yet</Text>
//             <Text style={styles.emptySub}>Gate passes will appear here once issued</Text>
//           </View>
//         ) : (
//           <FlatList
//             data={paginatedPasses}
//             keyExtractor={(item) => String(item.gate_pass_id)}
//             renderItem={({ item }) => (
//               <View style={styles.studentCard}>
//                 <View style={styles.studentCardTop}>
//                   <View style={styles.studentPassNumber}>
//                     <View style={styles.passIconContainer}>
//                       <Ionicons name="ticket-outline" size={20} color="#64748B" />
//                     </View>
//                     <View>
//                       <Text style={styles.passNumberLabel}>Pass number</Text>
//                       <Text style={styles.passNumberValue}>{item.pass_number}</Text>
//                     </View>
//                   </View>
//                   <View style={[styles.statusChip, { backgroundColor: item.status === "Verified" ? "#E8F5E9" : "#FFF3E0" }]}>
//                     <Text style={[styles.statusChipText, { color: item.status === "Verified" ? "#2E7D60" : "#E65100" }]}>
//                       {item.status === "Verified" ? "Verified" : "Pending"}
//                     </Text>
//                   </View>
//                 </View>
//                 <View style={styles.divider} />
//                 <Text style={styles.studentReason}>{item.reason}</Text>
//                 <View style={styles.studentMeta}>
//                   <View>
//                     <Text style={styles.metaLabel}>Date</Text>
//                     <Text style={styles.metaValue}>{formatDate(item.gate_pass_date)}</Text>
//                   </View>
//                   <View>
//                     <Text style={styles.metaLabel}>Issued at</Text>
//                     <Text style={styles.metaValue}>{formatTime(item.created_at)}</Text>
//                   </View>
//                 </View>
//               </View>
//             )}
//             refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//             ListFooterComponent={
//               totalPages > 1 ? (
//                 <View style={styles.pagination}>
//                   <TouchableOpacity
//                     style={[styles.pageBtn, page === 1 && styles.pageBtnDisabled]}
//                     onPress={() => setPage(page - 1)}
//                     disabled={page === 1}
//                   >
//                     <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
//                   </TouchableOpacity>
//                   <Text style={styles.pageText}>{page} / {totalPages}</Text>
//                   <TouchableOpacity
//                     style={[styles.pageBtn, page === totalPages && styles.pageBtnDisabled]}
//                     onPress={() => setPage(page + 1)}
//                     disabled={page === totalPages}
//                   >
//                     <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
//                   </TouchableOpacity>
//                 </View>
//               ) : null
//             }
//           />
//         )}
//       </SafeAreaView>
//     );
//   }

//   // ─── Admin / Staff View ──────────────────────────────────
//   const stats = {
//     total: gatePasses.length,
//     verified: gatePasses.filter((gp) => gp.status === "Verified").length,
//     pending: gatePasses.filter((gp) => gp.status === "Not Verified").length,
//   };

//   return (
//     <SafeAreaView style={styles.container}>
//       <ScrollView
//         contentContainerStyle={styles.scrollContent}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         showsVerticalScrollIndicator={false}
//       >
//         {/* ─── Header ────────────────────────────────────────── */}
//         <View style={styles.adminHeader}>
//           <View>
//             <Text style={styles.adminTitle}>Gate Pass Module</Text>
//             <Text style={styles.adminSub}>
//               {isGuard ? "Security Desk • Monitor and verify entries/exits" : "Administrative Desk • Issue and manage gate passes"}
//             </Text>
//           </View>
//           <View style={styles.adminActions}>
//             <TouchableOpacity style={styles.refreshBtn} onPress={fetchGatePasses}>
//               <Ionicons name="refresh" size={22} color="#0C1A22" />
//             </TouchableOpacity>
//             {canAdd && (
//               <TouchableOpacity style={styles.addBtn} onPress={() => setAddModalVisible(true)}>
//                 <Ionicons name="add" size={20} color="#fff" />
//                 <Text style={styles.addBtnText}>Issue New Pass</Text>
//               </TouchableOpacity>
//             )}
//           </View>
//         </View>

//         {/* ─── Search & Stats ───────────────────────────────── */}
//         <View style={styles.searchStats}>
//           <View style={styles.searchContainer}>
//             <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
//             <TextInput
//               style={styles.searchInput}
//               placeholder="Search by name, admission no, or pass code..."
//               value={search}
//               onChangeText={setSearch}
//               placeholderTextColor="#9ca3af"
//             />
//           </View>
//           <View style={styles.dateFilter}>
//             <TextInput
//               style={styles.dateInput}
//               placeholder="YYYY-MM-DD"
//               value={selectedDate}
//               onChangeText={setSelectedDate}
//             />
//           </View>
//           <View style={styles.statsRow}>
//             <View style={styles.statItem}>
//               <Text style={styles.statLabel}>TOTAL</Text>
//               <Text style={styles.statValue}>{stats.total}</Text>
//             </View>
//             <View style={styles.statItem}>
//               <Text style={styles.statLabel}>VERIFIED</Text>
//               <Text style={[styles.statValue, { color: "#2E7D60" }]}>{stats.verified}</Text>
//             </View>
//             <View style={styles.statItem}>
//               <Text style={styles.statLabel}>PENDING</Text>
//               <Text style={[styles.statValue, { color: "#E65100" }]}>{stats.pending}</Text>
//             </View>
//           </View>
//         </View>

//         {/* ─── Table ──────────────────────────────────────────── */}
//         <View style={styles.tableContainer}>
//           <View style={styles.tableHeader}>
//             {!isGuard && <Text style={[styles.headerCell, { width: 90 }]}>Pass Code</Text>}
//             <Text style={[styles.headerCell, { flex: 1.2 }]}>Student Details</Text>
//             <Text style={[styles.headerCell, { width: 90 }]}>Class/Sec</Text>
//             <Text style={[styles.headerCell, { width: 100 }]}>Reason</Text>
//             <Text style={[styles.headerCell, { width: 80 }]}>Issued At</Text>
//             <Text style={[styles.headerCell, { width: 70 }]}>Status</Text>
//             <Text style={[styles.headerCell, { width: isGuard ? 70 : 100, textAlign: "right" }]}>Actions</Text>
//           </View>

//           {loading ? (
//             <View style={styles.center}>
//               <ActivityIndicator size="large" color="#1a237e" />
//             </View>
//           ) : filteredPasses.length === 0 ? (
//             <View style={styles.emptyContainer}>
//               <Ionicons name="time-outline" size={48} color="#CBD5E1" />
//               <Text style={styles.emptyTitle}>No gate passes found for this date</Text>
//             </View>
//           ) : (
//             paginatedPasses.map((gp) => (
//               <View key={gp.gate_pass_id} style={styles.tableRow}>
//                 {!isGuard && (
//                   <View style={[styles.cell, { width: 90 }]}>
//                     <Text style={styles.passCode}>{gp.pass_number}</Text>
//                   </View>
//                 )}
//                 <View style={[styles.cell, { flex: 1.2 }]}>
//                   <Text style={styles.studentName}>{gp.first_name} {gp.last_name}</Text>
//                   <Text style={styles.studentAdm}>Adm: {gp.admission_number}</Text>
//                 </View>
//                 <View style={[styles.cell, { width: 90 }]}>
//                   <View style={styles.classChip}>
//                     <Text style={styles.classChipText}>{gp.class_name || "N/A"} - {gp.section_name || "N/A"}</Text>
//                   </View>
//                 </View>
//                 <View style={[styles.cell, { width: 100 }]}>
//                   <Text style={styles.reasonText} numberOfLines={1}>{gp.reason}</Text>
//                 </View>
//                 <View style={[styles.cell, { width: 80 }]}>
//                   <Text style={styles.issuedTime}>{formatTime(gp.created_at)}</Text>
//                   <Text style={styles.issuedBy}>By: {gp.created_by_name}</Text>
//                 </View>
//                 <View style={[styles.cell, { width: 70 }]}>
//                   <View style={[styles.statusChip, { backgroundColor: gp.status === "Verified" ? "#E8F5E9" : "#FFF3E0" }]}>
//                     <Text style={[styles.statusChipText, { color: gp.status === "Verified" ? "#2E7D60" : "#E65100" }]}>
//                       {gp.status}
//                     </Text>
//                   </View>
//                 </View>
//                 <View style={[styles.cell, { width: isGuard ? 70 : 100, flexDirection: "row", justifyContent: "flex-end", gap: 4 }]}>
//                   <TouchableOpacity onPress={() => { setSelectedPass(gp); setViewModalVisible(true); }}>
//                     <Ionicons name="eye-outline" size={18} color="#1a237e" />
//                   </TouchableOpacity>
//                   {isGuard ? (
//                     gp.status !== "Verified" && (
//                       <TouchableOpacity
//                         style={styles.verifyBtn}
//                         onPress={() => {
//                           setVerifyData({ id: gp.gate_pass_id, code: "", currentStatus: gp.status });
//                           setVerifyModalVisible(true);
//                         }}
//                       >
//                         <Text style={styles.verifyBtnText}>Verify</Text>
//                       </TouchableOpacity>
//                     )
//                   ) : (
//                     <>
//                       {canModify && (
//                         <TouchableOpacity onPress={() => {
//                           const d = new Date(gp.gate_pass_date);
//                           const formatted = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
//                           setEditFormData({ id: gp.gate_pass_id, reason: gp.reason, gate_pass_date: formatted });
//                           setEditModalVisible(true);
//                         }}>
//                           <Ionicons name="create-outline" size={18} color="#1a237e" />
//                         </TouchableOpacity>
//                       )}
//                       {canModify && (
//                         <TouchableOpacity onPress={() => { setPassToDelete(gp.gate_pass_id); setDeleteModalVisible(true); }}>
//                           <Ionicons name="trash-outline" size={18} color="#C0381A" />
//                         </TouchableOpacity>
//                       )}
//                     </>
//                   )}
//                 </View>
//               </View>
//             ))
//           )}
//         </View>

//         {/* Pagination */}
//         {!loading && totalPages > 1 && (
//           <View style={styles.pagination}>
//             <TouchableOpacity
//               style={[styles.pageBtn, page === 1 && styles.pageBtnDisabled]}
//               onPress={() => setPage(page - 1)}
//               disabled={page === 1}
//             >
//               <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
//             </TouchableOpacity>
//             <Text style={styles.pageText}>{page} / {totalPages}</Text>
//             <TouchableOpacity
//               style={[styles.pageBtn, page === totalPages && styles.pageBtnDisabled]}
//               onPress={() => setPage(page + 1)}
//               disabled={page === totalPages}
//             >
//               <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
//             </TouchableOpacity>
//           </View>
//         )}
//       </ScrollView>

//       {/* ─── Add Modal ───────────────────────────────────────── */}
//       <Modal visible={addModalVisible} transparent animationType="slide">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>Issue New Gate Pass</Text>
//             <ScrollView>
//               <View style={styles.field}>
//                 <Text style={styles.label}>Select Class</Text>
//                 <View style={styles.dropdownWrapper}>
//                   <TouchableOpacity
//                     style={styles.dropdown}
//                     onPress={() => {
//                       // For simplicity, we'll just cycle through classes or show a picker
//                       // In production, use a proper modal with list
//                       if (classes.length) {
//                         const currentIndex = classes.findIndex(c => String(c.class_id) === String(selectedClass));
//                         const nextIndex = (currentIndex + 1) % classes.length;
//                         setSelectedClass(String(classes[nextIndex].class_id));
//                       }
//                     }}
//                   >
//                     <Text style={selectedClass ? styles.dropdownText : styles.dropdownPlaceholder}>
//                       {selectedClass ? classes.find(c => String(c.class_id) === String(selectedClass))?.class_name : "Select class"}
//                     </Text>
//                     <Ionicons name="chevron-down" size={18} color="#64748B" />
//                   </TouchableOpacity>
//                 </View>
//               </View>

//               <View style={styles.field}>
//                 <Text style={styles.label}>Select Section</Text>
//                 <View style={styles.dropdownWrapper}>
//                   <TouchableOpacity
//                     style={[styles.dropdown, !selectedClass && styles.dropdownDisabled]}
//                     onPress={() => {
//                       if (!selectedClass) return;
//                       if (sections.length) {
//                         const currentIdx = sections.findIndex(s => String(s.section_id) === String(selectedSection));
//                         const nextIdx = (currentIdx + 1) % sections.length;
//                         setSelectedSection(String(sections[nextIdx].section_id));
//                       }
//                     }}
//                     disabled={!selectedClass}
//                   >
//                     <Text style={selectedSection ? styles.dropdownText : styles.dropdownPlaceholder}>
//                       {selectedSection ? sections.find(s => String(s.section_id) === String(selectedSection))?.name : "Select section"}
//                     </Text>
//                     <Ionicons name="chevron-down" size={18} color="#64748B" />
//                   </TouchableOpacity>
//                 </View>
//               </View>

//               <View style={styles.field}>
//                 <Text style={styles.label}>Select Student</Text>
//                 <View style={styles.dropdownWrapper}>
//                   <TouchableOpacity
//                     style={[styles.dropdown, (!selectedSection || loadingStudents) && styles.dropdownDisabled]}
//                     onPress={() => {
//                       if (!selectedSection || loadingStudents) return;
//                       if (students.length) {
//                         const currentIdx = students.findIndex(s => String(s.student_id) === String(formData.student_id));
//                         const nextIdx = (currentIdx + 1) % students.length;
//                         setFormData({ ...formData, student_id: String(students[nextIdx].student_id) });
//                       }
//                     }}
//                     disabled={!selectedSection || loadingStudents}
//                   >
//                     <Text style={formData.student_id ? styles.dropdownText : styles.dropdownPlaceholder}>
//                       {formData.student_id
//                         ? students.find(s => String(s.student_id) === String(formData.student_id))?.first_name + " " + students.find(s => String(s.student_id) === String(formData.student_id))?.last_name
//                         : loadingStudents ? "Loading..." : "Select student"}
//                     </Text>
//                     <Ionicons name="chevron-down" size={18} color="#64748B" />
//                   </TouchableOpacity>
//                 </View>
//               </View>

//               {selectedStudentAttendance && (
//                 <View style={styles.attendanceRow}>
//                   <Text style={[styles.attendanceText, selectedStudentAttendance === "Absent" ? { color: "#C0381A" } : { color: "#2E7D60" }]}>
//                     Attendance: {selectedStudentAttendance}
//                   </Text>
//                 </View>
//               )}

//               <View style={styles.field}>
//                 <Text style={styles.label}>Reason for Gate Pass</Text>
//                 <TextInput
//                   style={[styles.input, styles.textArea]}
//                   value={formData.reason}
//                   onChangeText={(v) => setFormData({ ...formData, reason: v })}
//                   placeholder="Enter reason"
//                   multiline
//                   numberOfLines={3}
//                   textAlignVertical="top"
//                 />
//               </View>

//               <View style={styles.field}>
//                 <Text style={styles.label}>Date</Text>
//                 <TextInput
//                   style={styles.input}
//                   value={formData.gate_pass_date}
//                   onChangeText={(v) => setFormData({ ...formData, gate_pass_date: v })}
//                   placeholder="YYYY-MM-DD"
//                 />
//               </View>
//             </ScrollView>

//             <View style={styles.modalActions}>
//               <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setAddModalVisible(false)}>
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.saveButton, (submitting || attendanceLoading || selectedStudentAttendance === "Absent") && styles.saveButtonDisabled]}
//                 onPress={handleAdd}
//                 disabled={submitting || attendanceLoading || selectedStudentAttendance === "Absent"}
//               >
//                 {submitting ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveButtonText}>Issue Gate Pass</Text>}
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── View Modal ───────────────────────────────────────── */}
//       <Modal visible={viewModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.viewModalContent}>
//             <View style={styles.viewHeader}>
//               <Text style={styles.modalTitle}>Gate Pass Details</Text>
//               <View style={[styles.statusChip, { backgroundColor: selectedPass?.status === "Verified" ? "#E8F5E9" : "#FFF3E0" }]}>
//                 <Text style={[styles.statusChipText, { color: selectedPass?.status === "Verified" ? "#2E7D60" : "#E65100" }]}>
//                   {selectedPass?.status}
//                 </Text>
//               </View>
//             </View>
//             <View style={styles.viewBody}>
//               {!isGuard && (
//                 <View style={styles.viewRow}>
//                   <Text style={styles.viewLabel}>Pass Number</Text>
//                   <Text style={styles.viewValue}>{selectedPass?.pass_number}</Text>
//                 </View>
//               )}
//               <View style={styles.viewRow}>
//                 <Text style={styles.viewLabel}>Date</Text>
//                 <Text style={styles.viewValue}>{formatDate(selectedPass?.gate_pass_date)}</Text>
//               </View>
//               <View style={styles.divider} />
//               <View style={styles.viewRow}>
//                 <Text style={styles.viewLabel}>Student Name</Text>
//                 <Text style={styles.viewValue}>{selectedPass?.first_name} {selectedPass?.last_name}</Text>
//               </View>
//               <View style={styles.viewRow}>
//                 <Text style={styles.viewLabel}>Admission Number</Text>
//                 <Text style={styles.viewValue}>{selectedPass?.admission_number}</Text>
//               </View>
//               <View style={styles.viewRow}>
//                 <Text style={styles.viewLabel}>Class & Section</Text>
//                 <Text style={styles.viewValue}>{selectedPass?.class_name} - {selectedPass?.section_name}</Text>
//               </View>
//               <View style={styles.divider} />
//               <View style={styles.viewRow}>
//                 <Text style={styles.viewLabel}>Reason</Text>
//                 <Text style={[styles.viewValue, { fontStyle: "italic" }]}>{selectedPass?.reason}</Text>
//               </View>
//               <View style={styles.divider} />
//               <View style={styles.viewRow}>
//                 <Text style={styles.viewLabel}>Issued By</Text>
//                 <Text style={styles.viewValue}>{selectedPass?.created_by_name}</Text>
//               </View>
//               <View style={styles.viewRow}>
//                 <Text style={styles.viewLabel}>Issued At</Text>
//                 <Text style={styles.viewValue}>{formatTime(selectedPass?.created_at)}</Text>
//               </View>
//             </View>
//             <View style={styles.modalActions}>
//               <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setViewModalVisible(false)}>
//                 <Text style={styles.cancelButtonText}>Close</Text>
//               </TouchableOpacity>
//               {selectedPass?.status !== "Verified" && isGuard && (
//                 <TouchableOpacity
//                   style={[styles.modalButton, styles.saveButton]}
//                   onPress={() => {
//                     setViewModalVisible(false);
//                     setVerifyData({ id: selectedPass.gate_pass_id, code: "", currentStatus: selectedPass.status });
//                     setVerifyModalVisible(true);
//                   }}
//                 >
//                   <Text style={styles.saveButtonText}>Verify Now</Text>
//                 </TouchableOpacity>
//               )}
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Edit Modal ───────────────────────────────────────── */}
//       <Modal visible={editModalVisible} transparent animationType="slide">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>Edit Gate Pass</Text>
//             <View style={styles.field}>
//               <Text style={styles.label}>Date</Text>
//               <TextInput
//                 style={styles.input}
//                 value={editFormData.gate_pass_date}
//                 onChangeText={(v) => setEditFormData({ ...editFormData, gate_pass_date: v })}
//                 placeholder="YYYY-MM-DD"
//               />
//             </View>
//             <View style={styles.field}>
//               <Text style={styles.label}>Reason for Leaving</Text>
//               <TextInput
//                 style={[styles.input, styles.textArea]}
//                 value={editFormData.reason}
//                 onChangeText={(v) => setEditFormData({ ...editFormData, reason: v })}
//                 placeholder="Enter reason"
//                 multiline
//                 numberOfLines={3}
//                 textAlignVertical="top"
//               />
//             </View>
//             <View style={styles.modalActions}>
//               <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setEditModalVisible(false)}>
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleEdit} disabled={submitting}>
//                 {submitting ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveButtonText}>Save Changes</Text>}
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Delete Modal ───────────────────────────────────────── */}
//       <Modal visible={deleteModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.confirmModal}>
//             <Ionicons name="trash" size={32} color="#C0381A" style={{ alignSelf: "center", marginBottom: 8 }} />
//             <Text style={styles.confirmTitle}>Confirm Deletion</Text>
//             <Text style={styles.confirmMessage}>
//               Are you sure you want to delete this gate pass? This action will revert attendance from 'Half Day' to 'Present'. This cannot be undone.
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setDeleteModalVisible(false)}>
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={[styles.modalButton, styles.deleteButton]} onPress={handleDelete} disabled={submitting}>
//                 {submitting ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.deleteButtonText}>Delete Pass</Text>}
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Verify Modal ───────────────────────────────────────── */}
//       <Modal visible={verifyModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.verifyModal}>
//             <Text style={styles.modalTitle}>Pass Verification</Text>
//             <View style={styles.verifyIconContainer}>
//               <Ionicons name="ticket" size={48} color="#1a237e" opacity={0.2} />
//             </View>
//             <Text style={styles.verifyDesc}>
//               Please enter the student's 6-digit gate pass number to verify their exit.
//             </Text>
//             <TextInput
//               style={styles.verifyInput}
//               placeholder="0 0 0 0 0 0"
//               value={verifyData.code}
//               onChangeText={(v) => setVerifyData({ ...verifyData, code: v.toUpperCase() })}
//               maxLength={6}
//               textAlign="center"
//             />
//             <TouchableOpacity
//               style={[styles.verifyConfirmBtn, (submitting || verifyData.code.length < 6) && styles.verifyConfirmBtnDisabled]}
//               onPress={handleVerify}
//               disabled={submitting || verifyData.code.length < 6}
//             >
//               {submitting ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.verifyConfirmText}>Confirm Verification</Text>}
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
//     backgroundColor: "#fff",
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   backButton: {
//     marginRight: 12,
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#1a237e",
//   },
//   emptyContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     paddingHorizontal: 40,
//     paddingVertical: 60,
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
//   // Student cards
//   studentCard: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     marginHorizontal: 16,
//     marginBottom: 12,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   studentCardTop: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//   },
//   studentPassNumber: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 10,
//   },
//   passIconContainer: {
//     width: 40,
//     height: 40,
//     borderRadius: 8,
//     backgroundColor: "#F1F5F9",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   passNumberLabel: {
//     fontSize: 11,
//     fontWeight: "500",
//     color: "#94A3B8",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   passNumberValue: {
//     fontSize: 16,
//     fontWeight: "600",
//     color: "#0C1A22",
//     letterSpacing: 2,
//     fontFamily: "monospace",
//   },
//   statusChip: {
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 20,
//   },
//   statusChipText: {
//     fontSize: 12,
//     fontWeight: "600",
//   },
//   divider: {
//     height: 1,
//     backgroundColor: "#E2E8F0",
//     marginVertical: 10,
//   },
//   studentReason: {
//     fontSize: 14,
//     color: "#475569",
//     fontStyle: "italic",
//     borderLeftWidth: 2,
//     borderLeftColor: "#E2E8F0",
//     paddingLeft: 12,
//     lineHeight: 20,
//   },
//   studentMeta: {
//     flexDirection: "row",
//     gap: 20,
//     marginTop: 8,
//   },
//   metaLabel: {
//     fontSize: 11,
//     fontWeight: "500",
//     color: "#94A3B8",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   metaValue: {
//     fontSize: 13,
//     color: "#475569",
//     marginTop: 2,
//   },
//   // Admin/Staff
//   adminHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 16,
//   },
//   adminTitle: {
//     fontSize: 22,
//     fontWeight: "900",
//     color: "#1a237e",
//     letterSpacing: -0.5,
//   },
//   adminSub: {
//     fontSize: 13,
//     color: "#64748B",
//     marginTop: 2,
//   },
//   adminActions: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 10,
//   },
//   refreshBtn: {
//     padding: 6,
//     backgroundColor: "#F1F5F9",
//     borderRadius: 8,
//   },
//   addBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#1a237e",
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderRadius: 8,
//     gap: 4,
//   },
//   addBtnText: {
//     color: "#fff",
//     fontWeight: "600",
//     fontSize: 13,
//   },
//   searchStats: {
//     marginBottom: 16,
//   },
//   searchContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     height: 44,
//     marginBottom: 10,
//   },
//   searchIcon: {
//     marginRight: 8,
//   },
//   searchInput: {
//     flex: 1,
//     fontSize: 14,
//     color: "#111827",
//     height: 44,
//   },
//   dateFilter: {
//     marginBottom: 10,
//   },
//   dateInput: {
//     backgroundColor: "#fff",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     paddingVertical: 8,
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   statsRow: {
//     flexDirection: "row",
//     justifyContent: "space-around",
//     backgroundColor: "#fff",
//     paddingVertical: 12,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   statItem: {
//     alignItems: "center",
//   },
//   statLabel: {
//     fontSize: 11,
//     fontWeight: "700",
//     color: "#64748B",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   statValue: {
//     fontSize: 18,
//     fontWeight: "800",
//     color: "#0C1A22",
//   },
//   tableContainer: {
//     backgroundColor: "#fff",
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     overflow: "hidden",
//     marginBottom: 12,
//   },
//   tableHeader: {
//     flexDirection: "row",
//     backgroundColor: "#F8FAFC",
//     paddingVertical: 10,
//     paddingHorizontal: 8,
//     borderBottomWidth: 2,
//     borderBottomColor: "#E2E8F0",
//   },
//   headerCell: {
//     fontSize: 11,
//     fontWeight: "700",
//     color: "#475569",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   tableRow: {
//     flexDirection: "row",
//     paddingVertical: 8,
//     paddingHorizontal: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//     alignItems: "center",
//   },
//   cell: {
//     justifyContent: "center",
//   },
//   passCode: {
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#1a237e",
//     fontFamily: "monospace",
//   },
//   studentName: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   studentAdm: {
//     fontSize: 11,
//     color: "#64748B",
//   },
//   classChip: {
//     backgroundColor: "#F1F5F9",
//     paddingHorizontal: 6,
//     paddingVertical: 2,
//     borderRadius: 4,
//   },
//   classChipText: {
//     fontSize: 11,
//     fontWeight: "500",
//     color: "#475569",
//   },
//   reasonText: {
//     fontSize: 13,
//     color: "#475569",
//   },
//   issuedTime: {
//     fontSize: 13,
//     color: "#0C1A22",
//   },
//   issuedBy: {
//     fontSize: 10,
//     color: "#94A3B8",
//   },
//   verifyBtn: {
//     backgroundColor: "#1a237e",
//     paddingHorizontal: 8,
//     paddingVertical: 4,
//     borderRadius: 4,
//   },
//   verifyBtnText: {
//     color: "#fff",
//     fontSize: 11,
//     fontWeight: "600",
//   },
//   pagination: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     gap: 16,
//     paddingVertical: 12,
//   },
//   pageBtn: {
//     width: 32,
//     height: 32,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   pageBtnDisabled: {
//     borderColor: "#F1F5F9",
//   },
//   pageText: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   // Modals
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 20,
//   },
//   modalContent: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 20,
//     width: width - 32,
//     maxHeight: "85%",
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#1a237e",
//     textAlign: "center",
//     marginBottom: 16,
//   },
//   field: {
//     marginBottom: 14,
//   },
//   label: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#1e293b",
//     marginBottom: 4,
//   },
//   input: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 14,
//     backgroundColor: "#fff",
//     color: "#0C1A22",
//   },
//   textArea: {
//     height: 80,
//     textAlignVertical: "top",
//   },
//   dropdownWrapper: {
//     marginTop: 4,
//   },
//   dropdown: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     backgroundColor: "#fff",
//   },
//   dropdownDisabled: {
//     opacity: 0.5,
//   },
//   dropdownText: {
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   dropdownPlaceholder: {
//     fontSize: 14,
//     color: "#94A3B8",
//   },
//   attendanceRow: {
//     marginBottom: 12,
//   },
//   attendanceText: {
//     fontSize: 14,
//     fontWeight: "600",
//   },
//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 10,
//     marginTop: 16,
//   },
//   modalButton: {
//     paddingHorizontal: 16,
//     paddingVertical: 10,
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
//   saveButton: {
//     backgroundColor: "#1a237e",
//   },
//   saveButtonDisabled: {
//     opacity: 0.5,
//   },
//   saveButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   deleteButton: {
//     backgroundColor: "#C0381A",
//   },
//   deleteButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   viewModalContent: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 20,
//     width: width - 32,
//   },
//   viewHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 12,
//   },
//   viewBody: {
//     marginBottom: 12,
//   },
//   viewRow: {
//     marginBottom: 6,
//   },
//   viewLabel: {
//     fontSize: 12,
//     color: "#64748B",
//     fontWeight: "500",
//   },
//   viewValue: {
//     fontSize: 15,
//     color: "#0C1A22",
//     fontWeight: "500",
//   },
//   confirmModal: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 24,
//     width: width - 48,
//     alignItems: "center",
//   },
//   confirmTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 8,
//   },
//   confirmMessage: {
//     fontSize: 14,
//     color: "#475569",
//     textAlign: "center",
//     marginBottom: 16,
//     lineHeight: 20,
//   },
//   verifyModal: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 24,
//     width: width - 48,
//     alignItems: "center",
//   },
//   verifyIconContainer: {
//     marginBottom: 12,
//   },
//   verifyDesc: {
//     fontSize: 14,
//     color: "#64748B",
//     textAlign: "center",
//     marginBottom: 16,
//     lineHeight: 20,
//   },
//   verifyInput: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 20,
//     letterSpacing: 4,
//     fontWeight: "bold",
//     textAlign: "center",
//     backgroundColor: "#fff",
//     color: "#0C1A22",
//     width: "100%",
//     marginBottom: 16,
//   },
//   verifyConfirmBtn: {
//     backgroundColor: "#1a237e",
//     paddingHorizontal: 20,
//     paddingVertical: 12,
//     borderRadius: 8,
//     width: "100%",
//     alignItems: "center",
//   },
//   verifyConfirmBtnDisabled: {
//     opacity: 0.5,
//   },
//   verifyConfirmText: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: 16,
//   },
// });


// ==============


// screens/GatePassScreen.js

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
//   SafeAreaView,
//   StatusBar,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import DropDownPicker from "react-native-dropdown-picker";
// import { API_URL } from "@env";

// const { width } = Dimensions.get("window");
// const PAGE_SIZE = 10;

// // ─── Helpers ──────────────────────────────────────────────
// const getLocalDateString = () => {
//   const now = new Date();
//   const year = now.getFullYear();
//   const month = String(now.getMonth() + 1).padStart(2, "0");
//   const day = String(now.getDate()).padStart(2, "0");
//   return `${year}-${month}-${day}`;
// };

// const formatDate = (dateStr) => {
//   if (!dateStr) return "";
//   const d = new Date(dateStr);
//   return d.toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// };

// const formatTime = (dateStr) => {
//   if (!dateStr) return "";
//   const d = new Date(dateStr);
//   return d.toLocaleTimeString("en-IN", {
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: true,
//   });
// };

// // ─── Main Component ──────────────────────────────────────
// export default function GatePassScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || 1;
//   const [userRole, setUserRole] = useState("ADMIN");
//   const isStudent = userRole === "STUDENT";
//   const isGuard = userRole === "GUARD";
//   const canAdd = ["ADMIN", "OFFICE_ADMIN", "CLERK", "TEACHER"].includes(userRole);
//   const canModify = canAdd;

//   // ─── State ──────────────────────────────────────────────
//   const [gatePasses, setGatePasses] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [search, setSearch] = useState("");
//   const [selectedDate, setSelectedDate] = useState(getLocalDateString());
//   const [page, setPage] = useState(1);

//   // Add Dialog
//   const [addModalVisible, setAddModalVisible] = useState(false);
//   const [submitting, setSubmitting] = useState(false);

//   // Dropdown states
//   const [classOpen, setClassOpen] = useState(false);
//   const [classValue, setClassValue] = useState(null);
//   const [classItems, setClassItems] = useState([]);

//   const [sectionOpen, setSectionOpen] = useState(false);
//   const [sectionValue, setSectionValue] = useState(null);
//   const [sectionItems, setSectionItems] = useState([]);

//   const [studentOpen, setStudentOpen] = useState(false);
//   const [studentValue, setStudentValue] = useState(null);
//   const [studentItems, setStudentItems] = useState([]);
//   const [loadingStudents, setLoadingStudents] = useState(false);

//   const [formData, setFormData] = useState({
//     reason: "",
//     gate_pass_date: getLocalDateString(),
//   });

//   const [selectedStudentAttendance, setSelectedStudentAttendance] = useState(null);
//   const [attendanceLoading, setAttendanceLoading] = useState(false);

//   // View Dialog
//   const [viewModalVisible, setViewModalVisible] = useState(false);
//   const [selectedPass, setSelectedPass] = useState(null);

//   // Edit Dialog
//   const [editModalVisible, setEditModalVisible] = useState(false);
//   const [editFormData, setEditFormData] = useState({ id: "", reason: "", gate_pass_date: "" });

//   // Delete Dialog
//   const [deleteModalVisible, setDeleteModalVisible] = useState(false);
//   const [passToDelete, setPassToDelete] = useState(null);

//   // Verify Dialog
//   const [verifyModalVisible, setVerifyModalVisible] = useState(false);
//   const [verifyData, setVerifyData] = useState({ id: "", code: "", currentStatus: "" });

//   // ─── Fetch Data ──────────────────────────────────────────
//   const fetchGatePasses = useCallback(async () => {
//     setLoading(true);
//     try {
//       const params = new URLSearchParams();
//       if (!isStudent) {
//         params.append("date", selectedDate);
//         if (!isGuard) params.append("school_id", schoolId);
//       }
//       const url = `${API_URL}/gate-passes?${params.toString()}`;
//       const response = await fetch(url);
//       const data = await response.json();
//       setGatePasses(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to fetch gate passes.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [isStudent, isGuard, schoolId, selectedDate]);

//   useEffect(() => {
//     fetchGatePasses();
//     const today = getLocalDateString();
//     if (selectedDate === today) {
//       const interval = setInterval(fetchGatePasses, 30000);
//       return () => clearInterval(interval);
//     }
//   }, [fetchGatePasses, selectedDate]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchGatePasses();
//   };

//   // ─── Fetch Classes ──────────────────────────────────────
//   useEffect(() => {
//     if (addModalVisible) {
//       fetch(`${API_URL}/classes?school_id=${schoolId}`)
//         .then((res) => res.json())
//         .then((data) => {
//           const items = (Array.isArray(data) ? data : []).map((c) => ({
//             label: c.class_name || `Class ${c.class_id}`,
//             value: String(c.class_id),
//           }));
//           setClassItems(items);
//         })
//         .catch(() => {});
//     }
//   }, [addModalVisible]);

//   // ─── Fetch Sections when class changes ──────────────────
//   useEffect(() => {
//     if (classValue) {
//       fetch(`${API_URL}/sections?class_id=${classValue}&school_id=${schoolId}`)
//         .then((res) => res.json())
//         .then((data) => {
//           const items = (Array.isArray(data) ? data : []).map((s) => ({
//             label: s.name || `Section ${s.section_id}`,
//             value: String(s.section_id),
//           }));
//           setSectionItems(items);
//           setSectionValue(null);
//           setStudentItems([]);
//           setStudentValue(null);
//         })
//         .catch(() => {
//           setSectionItems([]);
//         });
//     } else {
//       setSectionItems([]);
//       setSectionValue(null);
//       setStudentItems([]);
//       setStudentValue(null);
//     }
//   }, [classValue]);

//   // ─── Fetch Students when section changes ─────────────────
//   useEffect(() => {
//     if (classValue && sectionValue) {
//       setLoadingStudents(true);
//       const url = `${API_URL}/students?school_id=${schoolId}&class_id=${classValue}&section_id=${sectionValue}`;
//       fetch(url)
//         .then((res) => res.json())
//         .then((data) => {
//           const items = (Array.isArray(data) ? data : []).map((s) => ({
//             label: `${s.first_name || ""} ${s.last_name || ""}`.trim() || `Student ${s.student_id}`,
//             value: String(s.student_id),
//             student: s,
//           }));
//           setStudentItems(items);
//           setStudentValue(null);
//         })
//         .catch(() => setStudentItems([]))
//         .finally(() => setLoadingStudents(false));
//     } else {
//       setStudentItems([]);
//       setStudentValue(null);
//     }
//   }, [sectionValue]);

//   // ─── Fetch attendance for selected student ───────────────
//   useEffect(() => {
//     const fetchAttendance = async () => {
//       if (!studentValue || !classValue || !sectionValue || !formData.gate_pass_date) {
//         setSelectedStudentAttendance(null);
//         return;
//       }
//       setAttendanceLoading(true);
//       try {
//         const url = `${API_URL}/attendance/daily?school_id=${schoolId}&class_id=${classValue}&section_id=${sectionValue}&date=${formData.gate_pass_date}`;
//         const res = await fetch(url);
//         const data = await res.json();
//         const record = data.find((r) => String(r.student_id) === String(studentValue));
//         setSelectedStudentAttendance(record?.daily_status || null);
//       } catch {
//         setSelectedStudentAttendance(null);
//       } finally {
//         setAttendanceLoading(false);
//       }
//     };
//     fetchAttendance();
//   }, [studentValue, formData.gate_pass_date, classValue, sectionValue]);

//   // ─── Handlers ─────────────────────────────────────────────
//   const handleAdd = async () => {
//     if (!studentValue || !formData.reason) {
//       Alert.alert("Validation", "Please select a student and provide a reason.");
//       return;
//     }
//     if (selectedStudentAttendance === "Absent") {
//       Alert.alert("Validation", "Cannot issue a gate pass for a student marked absent.");
//       return;
//     }
//     setSubmitting(true);
//     try {
//       const payload = { 
//         student_id: studentValue, 
//         reason: formData.reason, 
//         gate_pass_date: formData.gate_pass_date,
//         school_id: schoolId 
//       };
//       const response = await fetch(`${API_URL}/gate-passes`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Failed to issue");
//       Alert.alert("Success", "Gate pass issued.");
//       setAddModalVisible(false);
//       setFormData({ reason: "", gate_pass_date: getLocalDateString() });
//       setClassValue(null);
//       setSectionValue(null);
//       setStudentValue(null);
//       // Reset dropdown states
//       setClassOpen(false);
//       setSectionOpen(false);
//       setStudentOpen(false);
//       fetchGatePasses();
//     } catch (error) {
//       Alert.alert("Error", "Failed to issue gate pass.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleEdit = async () => {
//     if (!editFormData.reason) {
//       Alert.alert("Validation", "Reason is required.");
//       return;
//     }
//     setSubmitting(true);
//     try {
//       const response = await fetch(`${API_URL}/gate-passes/${editFormData.id}`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(editFormData),
//       });
//       if (!response.ok) throw new Error("Update failed");
//       Alert.alert("Success", "Gate pass updated.");
//       setEditModalVisible(false);
//       fetchGatePasses();
//     } catch (error) {
//       Alert.alert("Error", "Failed to update.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleDelete = async () => {
//     if (!passToDelete) return;
//     setSubmitting(true);
//     try {
//       const response = await fetch(`${API_URL}/gate-passes/${passToDelete}`, {
//         method: "DELETE",
//       });
//       if (!response.ok) throw new Error("Delete failed");
//       Alert.alert("Success", "Gate pass deleted.");
//       setDeleteModalVisible(false);
//       setPassToDelete(null);
//       fetchGatePasses();
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleVerify = async () => {
//     if (verifyData.currentStatus !== "Verified" && !verifyData.code) {
//       Alert.alert("Validation", "Please enter the 6-digit pass number.");
//       return;
//     }
//     setSubmitting(true);
//     try {
//       const payload = { gate_pass_id: verifyData.id, pass_number: verifyData.code.toUpperCase() };
//       const response = await fetch(`${API_URL}/gate-passes/verify`, {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Invalid pass number");
//       Alert.alert("Success", verifyData.currentStatus === "Verified" ? "Status reverted." : "Pass verified.");
//       setVerifyModalVisible(false);
//       setVerifyData({ id: "", code: "", currentStatus: "" });
//       fetchGatePasses();
//     } catch (error) {
//       Alert.alert("Error", "Invalid gate pass number.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   // ─── Filter & Pagination ─────────────────────────────────
//   const filteredPasses = useMemo(() => {
//     const q = search.toLowerCase();
//     return gatePasses.filter(
//       (gp) =>
//         (gp.first_name || "").toLowerCase().includes(q) ||
//         (gp.last_name || "").toLowerCase().includes(q) ||
//         (gp.admission_number || "").toLowerCase().includes(q) ||
//         (gp.pass_number || "").toLowerCase().includes(q)
//     );
//   }, [gatePasses, search]);

//   const totalPages = Math.max(1, Math.ceil(filteredPasses.length / PAGE_SIZE));
//   const paginatedPasses = filteredPasses.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

//   // ─── Render Gate Pass Card ──────────────────────────────
//   const renderGatePassCard = ({ item }) => {
//     const isVerified = item.status === "Verified";
    
//     return (
//       <TouchableOpacity 
//         style={styles.passCard}
//         onPress={() => { setSelectedPass(item); setViewModalVisible(true); }}
//         activeOpacity={0.7}
//       >
//         <View style={styles.passCardHeader}>
//           <View style={styles.passCodeContainer}>
//             <Ionicons name="ticket-outline" size={18} color="#1a237e" />
//             <Text style={styles.passCodeText}>{item.pass_number}</Text>
//           </View>
//           <View style={[styles.statusBadge, { backgroundColor: isVerified ? "#E8F5E9" : "#FFF3E0" }]}>
//             <Text style={[styles.statusBadgeText, { color: isVerified ? "#2E7D60" : "#E65100" }]}>
//               {isVerified ? "Verified" : "Not Verified"}
//             </Text>
//           </View>
//         </View>

//         <View style={styles.passCardBody}>
//           <View style={styles.studentInfo}>
//             <Text style={styles.studentNameCard}>{item.first_name} {item.last_name}</Text>
//             <Text style={styles.studentAdmCard}>Adm: {item.admission_number}</Text>
//           </View>
//           <View style={styles.classChipCard}>
//             <Text style={styles.classChipTextCard}>{item.class_name || "N/A"}-{item.section_name || "N/A"}</Text>
//           </View>
//         </View>

//         <View style={styles.passCardFooter}>
//           <View style={styles.footerLeft}>
//             <Text style={styles.reasonTextCard} numberOfLines={1}>{item.reason}</Text>
//           </View>
//           <View style={styles.footerRight}>
//             <Text style={styles.timeText}>{formatTime(item.created_at)}</Text>
//             <Text style={styles.byText}>By: {item.created_by_name}</Text>
//           </View>
//         </View>

//         <View style={styles.passCardActions}>
//           {isGuard ? (
//             item.status !== "Verified" && (
//               <TouchableOpacity
//                 style={styles.actionVerifyBtn}
//                 onPress={() => {
//                   setVerifyData({ id: item.gate_pass_id, code: "", currentStatus: item.status });
//                   setVerifyModalVisible(true);
//                 }}
//               >
//                 <Ionicons name="checkmark-circle-outline" size={16} color="#fff" />
//                 <Text style={styles.actionVerifyText}>Verify</Text>
//               </TouchableOpacity>
//             )
//           ) : (
//             <View style={styles.actionButtons}>
//               <TouchableOpacity 
//                 style={styles.actionIconBtn}
//                 onPress={() => { setSelectedPass(item); setViewModalVisible(true); }}
//               >
//                 <Ionicons name="eye-outline" size={20} color="#1a237e" />
//               </TouchableOpacity>
//               {canModify && (
//                 <TouchableOpacity 
//                   style={styles.actionIconBtn}
//                   onPress={() => {
//                     const d = new Date(item.gate_pass_date);
//                     const formatted = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
//                     setEditFormData({ id: item.gate_pass_id, reason: item.reason, gate_pass_date: formatted });
//                     setEditModalVisible(true);
//                   }}
//                 >
//                   <Ionicons name="create-outline" size={20} color="#1a237e" />
//                 </TouchableOpacity>
//               )}
//               {canModify && (
//                 <TouchableOpacity 
//                   style={styles.actionIconBtn}
//                   onPress={() => { setPassToDelete(item.gate_pass_id); setDeleteModalVisible(true); }}
//                 >
//                   <Ionicons name="trash-outline" size={20} color="#C0381A" />
//                 </TouchableOpacity>
//               )}
//             </View>
//           )}
//         </View>
//       </TouchableOpacity>
//     );
//   };

//   // ─── Render ──────────────────────────────────────────────
//   if (isStudent) {
//     return (
//       <SafeAreaView style={styles.container}>
//         <View style={styles.header}>
//           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={26} color="#111827" />
//           </TouchableOpacity>
//           <Text style={styles.headerTitle}>My Gate Passes</Text>
//         </View>

//         {loading ? (
//           <View style={styles.center}>
//             <ActivityIndicator size="large" color="#1a237e" />
//           </View>
//         ) : gatePasses.length === 0 ? (
//           <View style={styles.emptyContainer}>
//             <Ionicons name="time-outline" size={48} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No gate passes issued yet</Text>
//             <Text style={styles.emptySub}>Gate passes will appear here once issued</Text>
//           </View>
//         ) : (
//           <FlatList
//             data={paginatedPasses}
//             keyExtractor={(item) => String(item.gate_pass_id)}
//             renderItem={renderGatePassCard}
//             contentContainerStyle={styles.listContent}
//             refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//             ListFooterComponent={
//               totalPages > 1 ? (
//                 <View style={styles.pagination}>
//                   <TouchableOpacity
//                     style={[styles.pageBtn, page === 1 && styles.pageBtnDisabled]}
//                     onPress={() => setPage(page - 1)}
//                     disabled={page === 1}
//                   >
//                     <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
//                   </TouchableOpacity>
//                   <Text style={styles.pageText}>{page} / {totalPages}</Text>
//                   <TouchableOpacity
//                     style={[styles.pageBtn, page === totalPages && styles.pageBtnDisabled]}
//                     onPress={() => setPage(page + 1)}
//                     disabled={page === totalPages}
//                   >
//                     <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
//                   </TouchableOpacity>
//                 </View>
//               ) : null
//             }
//           />
//         )}
//       </SafeAreaView>
//     );
//   }

//   // ─── Admin / Staff View ──────────────────────────────────
//   const stats = {
//     total: gatePasses.length,
//     verified: gatePasses.filter((gp) => gp.status === "Verified").length,
//     pending: gatePasses.filter((gp) => gp.status === "Not Verified").length,
//   };

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />
      
//       <ScrollView
//         contentContainerStyle={styles.scrollContent}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         showsVerticalScrollIndicator={false}
//         keyboardShouldPersistTaps="handled"
//       >
//         {/* ─── Header ────────────────────────────────────────── */}
//         <View style={styles.adminHeader}>
//           <View style={styles.headerLeft}>
//             <Text style={styles.adminTitle}>Gate Pass Module</Text>
//             <Text style={styles.adminSub}>
//               {isGuard ? "Security Desk • Monitor and verify entries/exits" : "Administrative Desk • Issue and manage gate passes"}
//             </Text>
//           </View>
//           <View style={styles.headerRight}>
//             <TouchableOpacity style={styles.refreshBtn} onPress={fetchGatePasses}>
//               <Ionicons name="refresh" size={20} color="#0C1A22" />
//             </TouchableOpacity>
//             {canAdd && (
//               <TouchableOpacity style={styles.addBtn} onPress={() => setAddModalVisible(true)}>
//                 <Ionicons name="add" size={18} color="#fff" />
//                 <Text style={styles.addBtnText}>Issue New Pass</Text>
//               </TouchableOpacity>
//             )}
//           </View>
//         </View>

//         {/* ─── Search & Stats ───────────────────────────────── */}
//         <View style={styles.searchStats}>
//           <View style={styles.searchContainer}>
//             <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
//             <TextInput
//               style={styles.searchInput}
//               placeholder="Search by name, admission no, or pass code..."
//               value={search}
//               onChangeText={setSearch}
//               placeholderTextColor="#9ca3af"
//             />
//           </View>
          
//           <View style={styles.statsRow}>
//             <View style={styles.statItem}>
//               <Text style={styles.statLabel}>TOTAL</Text>
//               <Text style={styles.statValue}>{stats.total}</Text>
//             </View>
//             <View style={styles.statItem}>
//               <Text style={styles.statLabel}>VERIFIED</Text>
//               <Text style={[styles.statValue, { color: "#2E7D60" }]}>{stats.verified}</Text>
//             </View>
//             <View style={styles.statItem}>
//               <Text style={styles.statLabel}>PENDING</Text>
//               <Text style={[styles.statValue, { color: "#E65100" }]}>{stats.pending}</Text>
//             </View>
//           </View>
//         </View>

//         {/* ─── Gate Pass Cards ───────────────────────────────── */}
//         {loading ? (
//           <View style={[styles.center, { paddingVertical: 40 }]}>
//             <ActivityIndicator size="large" color="#1a237e" />
//           </View>
//         ) : filteredPasses.length === 0 ? (
//           <View style={styles.emptyCardContainer}>
//             <Ionicons name="time-outline" size={48} color="#CBD5E1" />
//             <Text style={styles.emptyText}>No gate passes found for this date</Text>
//           </View>
//         ) : (
//           <FlatList
//             data={paginatedPasses}
//             keyExtractor={(item) => String(item.gate_pass_id)}
//             renderItem={renderGatePassCard}
//             scrollEnabled={false}
//             contentContainerStyle={styles.cardList}
//           />
//         )}

//         {/* Pagination */}
//         {!loading && totalPages > 1 && (
//           <View style={styles.pagination}>
//             <TouchableOpacity
//               style={[styles.pageBtn, page === 1 && styles.pageBtnDisabled]}
//               onPress={() => setPage(page - 1)}
//               disabled={page === 1}
//             >
//               <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
//             </TouchableOpacity>
//             <Text style={styles.pageText}>{page} / {totalPages}</Text>
//             <TouchableOpacity
//               style={[styles.pageBtn, page === totalPages && styles.pageBtnDisabled]}
//               onPress={() => setPage(page + 1)}
//               disabled={page === totalPages}
//             >
//               <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
//             </TouchableOpacity>
//           </View>
//         )}
//       </ScrollView>

//       {/* ─── Add Modal with Dropdowns ───────────────────────── */}
//       <Modal 
//         visible={addModalVisible} 
//         transparent 
//         animationType="slide"
//         onRequestClose={() => {
//           setAddModalVisible(false);
//           setClassOpen(false);
//           setSectionOpen(false);
//           setStudentOpen(false);
//         }}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>Issue New Gate Pass</Text>
            
//             {/* Use FlatList instead of ScrollView to avoid nesting issues */}
//             <FlatList
//               data={[1]} // Dummy data to render content
//               keyExtractor={() => "form-content"}
//               renderItem={() => (
//                 <View>
//                   {/* Class Dropdown */}
//                   <View style={styles.field}>
//                     <Text style={styles.label}>Select Class</Text>
//                     <DropDownPicker
//                       open={classOpen}
//                       value={classValue}
//                       items={classItems}
//                       setOpen={setClassOpen}
//                       setValue={setClassValue}
//                       setItems={setClassItems}
//                       placeholder="Select class"
//                       style={styles.dropdown}
//                       dropDownContainerStyle={styles.dropdownContainer}
//                       textStyle={styles.dropdownTextStyle}
//                       placeholderStyle={styles.dropdownPlaceholderStyle}
//                       zIndex={3000}
//                       zIndexInverse={1000}
//                       listMode="SCROLLVIEW"
//                       scrollViewProps={{
//                         nestedScrollEnabled: true,
//                       }}
//                     />
//                   </View>

//                   {/* Section Dropdown */}
//                   <View style={styles.field}>
//                     <Text style={styles.label}>Select Section</Text>
//                     <DropDownPicker
//                       open={sectionOpen}
//                       value={sectionValue}
//                       items={sectionItems}
//                       setOpen={setSectionOpen}
//                       setValue={setSectionValue}
//                       setItems={setSectionItems}
//                       placeholder="Select section"
//                       style={styles.dropdown}
//                       dropDownContainerStyle={styles.dropdownContainer}
//                       textStyle={styles.dropdownTextStyle}
//                       placeholderStyle={styles.dropdownPlaceholderStyle}
//                       disabled={!classValue}
//                       zIndex={2000}
//                       zIndexInverse={2000}
//                       listMode="SCROLLVIEW"
//                       scrollViewProps={{
//                         nestedScrollEnabled: true,
//                       }}
//                     />
//                   </View>

//                   {/* Student Dropdown */}
//                   <View style={styles.field}>
//                     <Text style={styles.label}>Select Student</Text>
//                     <DropDownPicker
//                       open={studentOpen}
//                       value={studentValue}
//                       items={studentItems}
//                       setOpen={setStudentOpen}
//                       setValue={setStudentValue}
//                       setItems={setStudentItems}
//                       placeholder={loadingStudents ? "Loading..." : "Select student"}
//                       style={styles.dropdown}
//                       dropDownContainerStyle={[styles.dropdownContainer, { maxHeight: 200 }]}
//                       textStyle={styles.dropdownTextStyle}
//                       placeholderStyle={styles.dropdownPlaceholderStyle}
//                       disabled={!sectionValue || loadingStudents}
//                       loading={loadingStudents}
//                       zIndex={1000}
//                       zIndexInverse={3000}
//                       listMode="SCROLLVIEW"
//                       scrollViewProps={{
//                         nestedScrollEnabled: true,
//                       }}
//                     />
//                   </View>

//                   {selectedStudentAttendance && (
//                     <View style={styles.attendanceRow}>
//                       <Text style={[styles.attendanceText, selectedStudentAttendance === "Absent" ? { color: "#C0381A" } : { color: "#2E7D60" }]}>
//                         Attendance: {selectedStudentAttendance}
//                       </Text>
//                     </View>
//                   )}

//                   {/* Reason */}
//                   <View style={styles.field}>
//                     <Text style={styles.label}>Reason for Gate Pass</Text>
//                     <TextInput
//                       style={[styles.input, styles.textArea]}
//                       value={formData.reason}
//                       onChangeText={(v) => setFormData({ ...formData, reason: v })}
//                       placeholder="Enter reason"
//                       multiline
//                       numberOfLines={3}
//                       textAlignVertical="top"
//                     />
//                   </View>

//                   {/* Date */}
//                   <View style={styles.field}>
//                     <Text style={styles.label}>Date</Text>
//                     <TextInput
//                       style={styles.input}
//                       value={formData.gate_pass_date}
//                       onChangeText={(v) => setFormData({ ...formData, gate_pass_date: v })}
//                       placeholder="YYYY-MM-DD"
//                     />
//                   </View>
//                 </View>
//               )}
//               contentContainerStyle={styles.modalScrollContent}
//               showsVerticalScrollIndicator={true}
//               nestedScrollEnabled={true}
//               keyboardShouldPersistTaps="handled"
//             />

//             <View style={styles.modalActions}>
//               <TouchableOpacity 
//                 style={[styles.modalButton, styles.cancelButton]} 
//                 onPress={() => {
//                   setAddModalVisible(false);
//                   setClassValue(null);
//                   setSectionValue(null);
//                   setStudentValue(null);
//                   setClassOpen(false);
//                   setSectionOpen(false);
//                   setStudentOpen(false);
//                   setFormData({ reason: "", gate_pass_date: getLocalDateString() });
//                 }}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.saveButton, (submitting || selectedStudentAttendance === "Absent") && styles.saveButtonDisabled]}
//                 onPress={handleAdd}
//                 disabled={submitting || selectedStudentAttendance === "Absent"}
//               >
//                 {submitting ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveButtonText}>Issue Gate Pass</Text>}
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── View Modal ───────────────────────────────────────── */}
//       <Modal visible={viewModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.viewModalContent}>
//             <View style={styles.viewHeader}>
//               <Text style={styles.modalTitle}>Gate Pass Details</Text>
//               <View style={[styles.statusBadge, { backgroundColor: selectedPass?.status === "Verified" ? "#E8F5E9" : "#FFF3E0" }]}>
//                 <Text style={[styles.statusBadgeText, { color: selectedPass?.status === "Verified" ? "#2E7D60" : "#E65100" }]}>
//                   {selectedPass?.status}
//                 </Text>
//               </View>
//             </View>
//             <ScrollView showsVerticalScrollIndicator={false}>
//               <View style={styles.viewBody}>
//                 <View style={styles.viewRow}>
//                   <Text style={styles.viewLabel}>Pass Number</Text>
//                   <Text style={styles.viewValue}>{selectedPass?.pass_number}</Text>
//                 </View>
//                 <View style={styles.viewRow}>
//                   <Text style={styles.viewLabel}>Date</Text>
//                   <Text style={styles.viewValue}>{formatDate(selectedPass?.gate_pass_date)}</Text>
//                 </View>
//                 <View style={styles.divider} />
//                 <View style={styles.viewRow}>
//                   <Text style={styles.viewLabel}>Student Name</Text>
//                   <Text style={styles.viewValue}>{selectedPass?.first_name} {selectedPass?.last_name}</Text>
//                 </View>
//                 <View style={styles.viewRow}>
//                   <Text style={styles.viewLabel}>Admission Number</Text>
//                   <Text style={styles.viewValue}>{selectedPass?.admission_number}</Text>
//                 </View>
//                 <View style={styles.viewRow}>
//                   <Text style={styles.viewLabel}>Class & Section</Text>
//                   <Text style={styles.viewValue}>{selectedPass?.class_name} - {selectedPass?.section_name}</Text>
//                 </View>
//                 <View style={styles.divider} />
//                 <View style={styles.viewRow}>
//                   <Text style={styles.viewLabel}>Reason</Text>
//                   <Text style={[styles.viewValue, { fontStyle: "italic" }]}>{selectedPass?.reason}</Text>
//                 </View>
//                 <View style={styles.divider} />
//                 <View style={styles.viewRow}>
//                   <Text style={styles.viewLabel}>Issued By</Text>
//                   <Text style={styles.viewValue}>{selectedPass?.created_by_name}</Text>
//                 </View>
//                 <View style={styles.viewRow}>
//                   <Text style={styles.viewLabel}>Issued At</Text>
//                   <Text style={styles.viewValue}>{formatTime(selectedPass?.created_at)}</Text>
//                 </View>
//               </View>
//             </ScrollView>
//             <View style={styles.modalActions}>
//               <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setViewModalVisible(false)}>
//                 <Text style={styles.cancelButtonText}>Close</Text>
//               </TouchableOpacity>
//               {selectedPass?.status !== "Verified" && isGuard && (
//                 <TouchableOpacity
//                   style={[styles.modalButton, styles.saveButton]}
//                   onPress={() => {
//                     setViewModalVisible(false);
//                     setVerifyData({ id: selectedPass.gate_pass_id, code: "", currentStatus: selectedPass.status });
//                     setVerifyModalVisible(true);
//                   }}
//                 >
//                   <Text style={styles.saveButtonText}>Verify Now</Text>
//                 </TouchableOpacity>
//               )}
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Edit Modal ───────────────────────────────────────── */}
//       <Modal visible={editModalVisible} transparent animationType="slide">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>Edit Gate Pass</Text>
//             <ScrollView showsVerticalScrollIndicator={false}>
//               <View style={styles.field}>
//                 <Text style={styles.label}>Date</Text>
//                 <TextInput
//                   style={styles.input}
//                   value={editFormData.gate_pass_date}
//                   onChangeText={(v) => setEditFormData({ ...editFormData, gate_pass_date: v })}
//                   placeholder="YYYY-MM-DD"
//                 />
//               </View>
//               <View style={styles.field}>
//                 <Text style={styles.label}>Reason for Leaving</Text>
//                 <TextInput
//                   style={[styles.input, styles.textArea]}
//                   value={editFormData.reason}
//                   onChangeText={(v) => setEditFormData({ ...editFormData, reason: v })}
//                   placeholder="Enter reason"
//                   multiline
//                   numberOfLines={3}
//                   textAlignVertical="top"
//                 />
//               </View>
//             </ScrollView>
//             <View style={styles.modalActions}>
//               <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setEditModalVisible(false)}>
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleEdit} disabled={submitting}>
//                 {submitting ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveButtonText}>Save Changes</Text>}
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Delete Modal ───────────────────────────────────────── */}
//       <Modal visible={deleteModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.confirmModal}>
//             <Ionicons name="trash" size={32} color="#C0381A" style={{ alignSelf: "center", marginBottom: 8 }} />
//             <Text style={styles.confirmTitle}>Confirm Deletion</Text>
//             <Text style={styles.confirmMessage}>
//               Are you sure you want to delete this gate pass? This action will revert attendance from 'Half Day' to 'Present'. This cannot be undone.
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setDeleteModalVisible(false)}>
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={[styles.modalButton, styles.deleteButton]} onPress={handleDelete} disabled={submitting}>
//                 {submitting ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.deleteButtonText}>Delete Pass</Text>}
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Verify Modal ───────────────────────────────────────── */}
//       <Modal visible={verifyModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.verifyModal}>
//             <Text style={styles.modalTitle}>Pass Verification</Text>
//             <View style={styles.verifyIconContainer}>
//               <Ionicons name="ticket" size={48} color="#1a237e" opacity={0.2} />
//             </View>
//             <Text style={styles.verifyDesc}>
//               Please enter the student's 6-digit gate pass number to verify their exit.
//             </Text>
//             <TextInput
//               style={styles.verifyInput}
//               placeholder="0 0 0 0 0 0"
//               value={verifyData.code}
//               onChangeText={(v) => setVerifyData({ ...verifyData, code: v.toUpperCase() })}
//               maxLength={6}
//               textAlign="center"
//             />
//             <TouchableOpacity
//               style={[styles.verifyConfirmBtn, (submitting || verifyData.code.length < 6) && styles.verifyConfirmBtnDisabled]}
//               onPress={handleVerify}
//               disabled={submitting || verifyData.code.length < 6}
//             >
//               {submitting ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.verifyConfirmText}>Confirm Verification</Text>}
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
//   center: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   scrollContent: {
//     paddingHorizontal: 12,
//     paddingTop: 12,
//     paddingBottom: 40,
//   },
  
//   // ─── Header ──────────────────────────────────────────────
//   adminHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-start",
//     marginBottom: 12,
//     flexWrap: "wrap",
//   },
//   headerLeft: {
//     flex: 1,
//     marginRight: 8,
//   },
//   adminTitle: {
//     fontSize: 18,
//     fontWeight: "800",
//     color: "#1a237e",
//     letterSpacing: -0.5,
//   },
//   adminSub: {
//     fontSize: 12,
//     color: "#64748B",
//     marginTop: 2,
//   },
//   headerRight: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 6,
//     flexShrink: 0,
//   },
//   refreshBtn: {
//     padding: 8,
//     backgroundColor: "#F1F5F9",
//     borderRadius: 8,
//   },
//   addBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#1a237e",
//     paddingHorizontal: 10,
//     paddingVertical: 7,
//     borderRadius: 8,
//     gap: 4,
//   },
//   addBtnText: {
//     color: "#fff",
//     fontWeight: "600",
//     fontSize: 12,
//   },

//   // ─── Search & Stats ──────────────────────────────────────
//   searchStats: {
//     marginBottom: 12,
//   },
//   searchContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     height: 40,
//     marginBottom: 10,
//   },
//   searchIcon: {
//     marginRight: 8,
//   },
//   searchInput: {
//     flex: 1,
//     fontSize: 13,
//     color: "#111827",
//     height: 40,
//     padding: 0,
//   },
//   statsRow: {
//     flexDirection: "row",
//     justifyContent: "space-around",
//     backgroundColor: "#fff",
//     paddingVertical: 10,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   statItem: {
//     alignItems: "center",
//   },
//   statLabel: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#64748B",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   statValue: {
//     fontSize: 18,
//     fontWeight: "800",
//     color: "#0C1A22",
//   },

//   // ─── Gate Pass Cards ─────────────────────────────────────
//   cardList: {
//     paddingBottom: 4,
//   },
//   passCard: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 14,
//     marginBottom: 10,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.05,
//     shadowRadius: 2,
//     elevation: 1,
//   },
//   passCardHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 8,
//   },
//   passCodeContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 6,
//   },
//   passCodeText: {
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#1a237e",
//     fontFamily: "monospace",
//     letterSpacing: 1,
//   },
//   statusBadge: {
//     paddingHorizontal: 8,
//     paddingVertical: 3,
//     borderRadius: 12,
//   },
//   statusBadgeText: {
//     fontSize: 10,
//     fontWeight: "600",
//   },
//   passCardBody: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 6,
//   },
//   studentInfo: {
//     flex: 1,
//   },
//   studentNameCard: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   studentAdmCard: {
//     fontSize: 11,
//     color: "#64748B",
//   },
//   classChipCard: {
//     backgroundColor: "#F1F5F9",
//     paddingHorizontal: 8,
//     paddingVertical: 3,
//     borderRadius: 4,
//   },
//   classChipTextCard: {
//     fontSize: 11,
//     fontWeight: "500",
//     color: "#475569",
//   },
//   passCardFooter: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderTopWidth: 1,
//     borderTopColor: "#F1F5F9",
//     paddingTop: 6,
//     marginTop: 4,
//   },
//   footerLeft: {
//     flex: 1,
//     marginRight: 8,
//   },
//   reasonTextCard: {
//     fontSize: 12,
//     color: "#475569",
//     fontStyle: "italic",
//   },
//   footerRight: {
//     alignItems: "flex-end",
//     flexShrink: 0,
//   },
//   timeText: {
//     fontSize: 12,
//     color: "#0C1A22",
//     fontWeight: "500",
//   },
//   byText: {
//     fontSize: 10,
//     color: "#94A3B8",
//   },
//   passCardActions: {
//     marginTop: 8,
//     borderTopWidth: 1,
//     borderTopColor: "#F1F5F9",
//     paddingTop: 8,
//     flexDirection: "row",
//     justifyContent: "flex-end",
//   },
//   actionButtons: {
//     flexDirection: "row",
//     gap: 12,
//   },
//   actionIconBtn: {
//     padding: 4,
//   },
//   actionVerifyBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#1a237e",
//     paddingHorizontal: 12,
//     paddingVertical: 5,
//     borderRadius: 6,
//     gap: 4,
//   },
//   actionVerifyText: {
//     color: "#fff",
//     fontSize: 12,
//     fontWeight: "600",
//   },

//   emptyCardContainer: {
//     paddingVertical: 40,
//     alignItems: "center",
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   emptyText: {
//     fontSize: 14,
//     color: "#94A3B8",
//     marginTop: 8,
//   },

//   // ─── Student View ────────────────────────────────────────
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   backButton: {
//     marginRight: 12,
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#1a237e",
//   },
//   emptyContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     paddingHorizontal: 40,
//     paddingVertical: 60,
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
//   listContent: {
//     paddingHorizontal: 16,
//     paddingTop: 12,
//   },

//   // ─── Pagination ──────────────────────────────────────────
//   pagination: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     gap: 16,
//     paddingVertical: 10,
//     marginTop: 4,
//   },
//   pageBtn: {
//     width: 32,
//     height: 32,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   pageBtnDisabled: {
//     borderColor: "#F1F5F9",
//   },
//   pageText: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },

//   // ─── Modals ──────────────────────────────────────────────
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 20,
//   },
//   modalContent: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 20,
//     width: width - 32,
//     maxHeight: "85%",
//   },
//   modalScrollContent: {
//     paddingBottom: 10,
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#1a237e",
//     textAlign: "center",
//     marginBottom: 16,
//   },
//   field: {
//     marginBottom: 14,
//   },
//   label: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#1e293b",
//     marginBottom: 4,
//   },
//   input: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 14,
//     backgroundColor: "#fff",
//     color: "#0C1A22",
//   },
//   textArea: {
//     height: 80,
//     textAlignVertical: "top",
//   },
//   dropdown: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     backgroundColor: "#fff",
//     minHeight: 44,
//   },
//   dropdownContainer: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     backgroundColor: "#fff",
//   },
//   dropdownTextStyle: {
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   dropdownPlaceholderStyle: {
//     fontSize: 14,
//     color: "#94A3B8",
//   },
//   attendanceRow: {
//     marginBottom: 12,
//   },
//   attendanceText: {
//     fontSize: 14,
//     fontWeight: "600",
//   },
//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 10,
//     marginTop: 16,
//     borderTopWidth: 1,
//     borderTopColor: "#F1F5F9",
//     paddingTop: 16,
//   },
//   modalButton: {
//     paddingHorizontal: 16,
//     paddingVertical: 10,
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
//   saveButton: {
//     backgroundColor: "#1a237e",
//   },
//   saveButtonDisabled: {
//     opacity: 0.5,
//   },
//   saveButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   deleteButton: {
//     backgroundColor: "#C0381A",
//   },
//   deleteButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },

//   // View Modal
//   viewModalContent: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 20,
//     width: width - 32,
//     maxHeight: "85%",
//   },
//   viewHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 12,
//   },
//   viewBody: {
//     marginBottom: 12,
//   },
//   viewRow: {
//     marginBottom: 6,
//   },
//   viewLabel: {
//     fontSize: 12,
//     color: "#64748B",
//     fontWeight: "500",
//   },
//   viewValue: {
//     fontSize: 15,
//     color: "#0C1A22",
//     fontWeight: "500",
//   },
//   divider: {
//     height: 1,
//     backgroundColor: "#E2E8F0",
//     marginVertical: 8,
//   },

//   // Confirm Modal
//   confirmModal: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 24,
//     width: width - 48,
//     alignItems: "center",
//   },
//   confirmTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 8,
//   },
//   confirmMessage: {
//     fontSize: 14,
//     color: "#475569",
//     textAlign: "center",
//     marginBottom: 16,
//     lineHeight: 20,
//   },

//   // Verify Modal
//   verifyModal: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 24,
//     width: width - 48,
//     alignItems: "center",
//   },
//   verifyIconContainer: {
//     marginBottom: 12,
//   },
//   verifyDesc: {
//     fontSize: 14,
//     color: "#64748B",
//     textAlign: "center",
//     marginBottom: 16,
//     lineHeight: 20,
//   },
//   verifyInput: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 20,
//     letterSpacing: 4,
//     fontWeight: "bold",
//     textAlign: "center",
//     backgroundColor: "#fff",
//     color: "#0C1A22",
//     width: "100%",
//     marginBottom: 16,
//   },
//   verifyConfirmBtn: {
//     backgroundColor: "#1a237e",
//     paddingHorizontal: 20,
//     paddingVertical: 12,
//     borderRadius: 8,
//     width: "100%",
//     alignItems: "center",
//   },
//   verifyConfirmBtnDisabled: {
//     opacity: 0.5,
//   },
//   verifyConfirmText: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: 16,
//   },
// });


// ============


// screens/GatePassScreen.js - Fixed API calls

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
  SafeAreaView,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");
const PAGE_SIZE = 10;

// ─── Helpers ──────────────────────────────────────────────
const getLocalDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

// ─── Custom Select Field + Overlay ───────────────────────
function SelectField({ label, placeholder, value, items, disabled, onPress }) {
  const selectedLabel = items.find((i) => i.value === value)?.label;
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={[styles.dropdown, disabled && styles.dropdownDisabled]}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.7}
      >
        <Text
          style={selectedLabel ? styles.dropdownValueText : styles.dropdownPlaceholderStyle}
          numberOfLines={1}
        >
          {selectedLabel || placeholder}
        </Text>
        <Ionicons name="chevron-down" size={18} color={disabled ? "#CBD5E1" : "#6b7280"} />
      </TouchableOpacity>
    </View>
  );
}

function SelectOverlay({ 
  visible, 
  title, 
  items, 
  value, 
  onSelect, 
  onClose, 
  loading, 
  searchPlaceholder,
  emptyText 
}) {
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (visible) setQuery("");
  }, [visible]);

  if (!visible) return null;

  const q = query.trim().toLowerCase();
  const filtered = q ? items.filter((i) => i.label.toLowerCase().includes(q)) : items;

  return (
    <View style={styles.selectOverlay}>
      <View style={styles.selectOverlayHeader}>
        <Text style={styles.selectOverlayTitle}>{title}</Text>
        <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Ionicons name="close" size={24} color="#0C1A22" />
        </TouchableOpacity>
      </View>

      <View style={styles.selectSearchBox}>
        <Ionicons name="search" size={18} color="#6b7280" />
        <TextInput
          style={styles.selectSearchInput}
          placeholder={searchPlaceholder || "Search..."}
          placeholderTextColor="#9ca3af"
          value={query}
          onChangeText={setQuery}
          autoFocus
        />
      </View>

      {loading ? (
        <ActivityIndicator style={{ marginTop: 24 }} size="small" color="#1a237e" />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.value}
          keyboardShouldPersistTaps="handled"
          style={styles.selectList}
          renderItem={({ item }) => {
            const active = String(value) === String(item.value);
            return (
              <TouchableOpacity
                style={[styles.selectOption, active && styles.selectOptionActive]}
                onPress={() => {
                  onSelect(item.value);
                  onClose();
                }}
              >
                <Text style={[styles.selectOptionText, active && styles.selectOptionTextActive]}>
                  {item.label}
                </Text>
                {active && <Ionicons name="checkmark" size={18} color="#1a237e" />}
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            <Text style={styles.selectEmptyText}>
              {emptyText || "No results found"}
            </Text>
          }
        />
      )}
    </View>
  );
}

// ─── Main Component ──────────────────────────────────────
export default function GatePassScreen({ navigation, route }) {
  const schoolId = route.params?.schoolId || 1;
  // Get user role from auth context - replace with actual context
  const [userRole, setUserRole] = useState("ADMIN");
  const isStudent = userRole === "STUDENT";
  const isGuard = userRole === "GUARD";

  // Role-based permissions (matching React logic)
  const canAdd = ["ADMIN", "OFFICE_ADMIN", "HEAD_MASTER", "CLERK", "TEACHER"].includes(userRole);
  const canModify = canAdd;

  // ─── State ──────────────────────────────────────────────
  const [gatePasses, setGatePasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState(getLocalDateString());
  const [page, setPage] = useState(1);

  // Add Dialog
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Which select overlay is open: 'class' | 'section' | 'student' | null
  const [activeField, setActiveField] = useState(null);

  const [classValue, setClassValue] = useState(null);
  const [classItems, setClassItems] = useState([]);

  const [sectionValue, setSectionValue] = useState(null);
  const [sectionItems, setSectionItems] = useState([]);

  const [studentValue, setStudentValue] = useState(null);
  const [studentItems, setStudentItems] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);

  const [formData, setFormData] = useState({
    reason: "",
    gate_pass_date: getLocalDateString(),
  });

  const [selectedStudentAttendance, setSelectedStudentAttendance] = useState(null);
  const [attendanceLoading, setAttendanceLoading] = useState(false);

  // View Dialog
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [selectedPass, setSelectedPass] = useState(null);

  // Edit Dialog
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editFormData, setEditFormData] = useState({ id: "", reason: "", gate_pass_date: "" });

  // Delete Dialog
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [passToDelete, setPassToDelete] = useState(null);

  // Verify Dialog
  const [verifyModalVisible, setVerifyModalVisible] = useState(false);
  const [verifyData, setVerifyData] = useState({ id: "", code: "", currentStatus: "" });

  // ─── Fetch Gate Passes ──────────────────────────────────
  const fetchGatePasses = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (!isStudent) {
        params.append("date", selectedDate);
        if (!isGuard) params.append("school_id", schoolId);
      }
      const url = `${API_URL}/gate-passes?${params.toString()}`;
      const response = await fetch(url);
      const data = await response.json();
      setGatePasses(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("Error", "Failed to fetch gate passes.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isStudent, isGuard, schoolId, selectedDate]);

  useEffect(() => {
    fetchGatePasses();
    const today = getLocalDateString();
    if (selectedDate === today) {
      const interval = setInterval(fetchGatePasses, 30000);
      return () => clearInterval(interval);
    }
  }, [fetchGatePasses, selectedDate]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchGatePasses();
  };

  // ─── Fetch Classes ──────────────────────────────────────
  useEffect(() => {
    if (addModalVisible) {
      fetch(`${API_URL}/classes?school_id=${schoolId}`)
        .then((res) => res.json())
        .then((data) => {
          console.log("Classes received:", data);
          const items = (Array.isArray(data) ? data : []).map((c) => ({
            label: c.class_name || `Class ${c.class_id}`,
            value: String(c.class_id),
          }));
          setClassItems(items);
        })
        .catch((error) => {
          console.error("Error fetching classes:", error);
          setClassItems([]);
        });
    }
  }, [addModalVisible]);

  // ─── Fetch Sections when class changes ──────────────────
  // FIXED: Using the same endpoint pattern that works in your first code
  useEffect(() => {
    // Reset section and student when class changes
    setSectionValue(null);
    setStudentValue(null);
    setStudentItems([]);

    if (classValue) {
      console.log("Fetching sections for class:", classValue);
      
      // Try the endpoint that works in your original code
      // Using the classes endpoint which includes sections data
      fetch(`${API_URL}/classes?school_id=${schoolId}`)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
          return res.json();
        })
        .then((data) => {
          console.log("All classes data:", data);
          
          // Find the selected class and get its sections
          const selectedClass = (Array.isArray(data) ? data : []).find(
            (c) => String(c.class_id) === String(classValue)
          );
          
          console.log("Selected class:", selectedClass);
          
          if (selectedClass && selectedClass.sections) {
            const items = (Array.isArray(selectedClass.sections) ? selectedClass.sections : []).map((s) => ({
              label: s.name || `Section ${s.section_id}`,
              value: String(s.section_id),
            }));
            console.log("Sections items:", items);
            setSectionItems(items);
          } else {
            console.log("No sections found for class:", classValue);
            setSectionItems([]);
          }
        })
        .catch((error) => {
          console.error("Error fetching sections:", error);
          setSectionItems([]);
        });
    } else {
      setSectionItems([]);
    }
  }, [classValue, schoolId]);

  // ─── Fetch Students when section changes ─────────────────
  useEffect(() => {
    // Reset student when section changes
    setStudentValue(null);
    setStudentItems([]);

    if (classValue && sectionValue) {
      console.log("Fetching students for class:", classValue, "section:", sectionValue);
      setLoadingStudents(true);
      const url = `${API_URL}/students?school_id=${schoolId}&class_id=${classValue}&section_id=${sectionValue}`;
      fetch(url)
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
          return res.json();
        })
        .then((data) => {
          console.log("Students received:", data.length);
          const items = (Array.isArray(data) ? data : []).map((s) => ({
            label: `${s.first_name || ""} ${s.last_name || ""}`.trim() || `Student ${s.student_id}`,
            value: String(s.student_id),
            student: s,
          }));
          setStudentItems(items);
        })
        .catch((error) => {
          console.error("Error fetching students:", error);
          setStudentItems([]);
        })
        .finally(() => setLoadingStudents(false));
    } else {
      setLoadingStudents(false);
    }
  }, [sectionValue, classValue, schoolId]);

  // ─── Fetch attendance for selected student ───────────────
  useEffect(() => {
    const fetchAttendance = async () => {
      if (!studentValue || !classValue || !sectionValue || !formData.gate_pass_date) {
        setSelectedStudentAttendance(null);
        return;
      }
      setAttendanceLoading(true);
      try {
        const url = `${API_URL}/attendance/daily?school_id=${schoolId}&class_id=${classValue}&section_id=${sectionValue}&date=${formData.gate_pass_date}`;
        const res = await fetch(url);
        const data = await res.json();
        const record = data.find((r) => String(r.student_id) === String(studentValue));
        setSelectedStudentAttendance(record?.daily_status || null);
      } catch {
        setSelectedStudentAttendance(null);
      } finally {
        setAttendanceLoading(false);
      }
    };
    fetchAttendance();
  }, [studentValue, formData.gate_pass_date, classValue, sectionValue, schoolId]);

  // ─── Reset the whole Add form ──────────────────────────
  const resetAddForm = () => {
    setAddModalVisible(false);
    setActiveField(null);
    setClassValue(null);
    setSectionValue(null);
    setStudentValue(null);
    setSectionItems([]);
    setStudentItems([]);
    setFormData({ reason: "", gate_pass_date: getLocalDateString() });
  };

  // ─── Handlers ─────────────────────────────────────────────
  const handleAdd = async () => {
    if (!studentValue || !formData.reason) {
      Alert.alert("Validation", "Please select a student and provide a reason.");
      return;
    }
    if (selectedStudentAttendance === "Absent") {
      Alert.alert("Validation", "Cannot issue a gate pass for a student marked absent.");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        student_id: studentValue,
        reason: formData.reason,
        gate_pass_date: formData.gate_pass_date,
        school_id: schoolId,
      };
      const response = await fetch(`${API_URL}/gate-passes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Failed to issue");
      Alert.alert("Success", "Gate pass issued successfully.");
      resetAddForm();
      fetchGatePasses();
    } catch (error) {
      Alert.alert("Error", "Failed to issue gate pass.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = async () => {
    if (!editFormData.reason) {
      Alert.alert("Validation", "Reason is required.");
      return;
    }
    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/gate-passes/${editFormData.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editFormData),
      });
      if (!response.ok) throw new Error("Update failed");
      Alert.alert("Success", "Gate pass updated successfully.");
      setEditModalVisible(false);
      fetchGatePasses();
    } catch (error) {
      Alert.alert("Error", "Failed to update.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!passToDelete) return;
    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/gate-passes/${passToDelete}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Delete failed");
      Alert.alert("Success", "Gate pass deleted successfully.");
      setDeleteModalVisible(false);
      setPassToDelete(null);
      fetchGatePasses();
    } catch (error) {
      Alert.alert("Error", "Failed to delete.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async () => {
    if (verifyData.currentStatus !== "Verified" && !verifyData.code) {
      Alert.alert("Validation", "Please enter the 6-digit pass number.");
      return;
    }
    setSubmitting(true);
    try {
      const payload = { gate_pass_id: verifyData.id, pass_number: verifyData.code.toUpperCase() };
      const response = await fetch(`${API_URL}/gate-passes/verify`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Invalid pass number");
      Alert.alert(
        "Success",
        verifyData.currentStatus === "Verified" ? "Status reverted to Not Verified" : "Gate pass verified successfully."
      );
      setVerifyModalVisible(false);
      setVerifyData({ id: "", code: "", currentStatus: "" });
      fetchGatePasses();
    } catch (error) {
      Alert.alert("Error", "Invalid gate pass number.");
    } finally {
      setSubmitting(false);
    }
  };

  // ─── Filter & Pagination ─────────────────────────────────
  const filteredPasses = useMemo(() => {
    const q = search.toLowerCase();
    return gatePasses.filter(
      (gp) =>
        (gp.first_name || "").toLowerCase().includes(q) ||
        (gp.last_name || "").toLowerCase().includes(q) ||
        (gp.admission_number || "").toLowerCase().includes(q) ||
        (gp.pass_number || "").toLowerCase().includes(q)
    );
  }, [gatePasses, search]);

  const totalPages = Math.max(1, Math.ceil(filteredPasses.length / PAGE_SIZE));
  const paginatedPasses = filteredPasses.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // ─── Render Gate Pass Card ──────────────────────────────
  const renderGatePassCard = ({ item }) => {
    const isVerified = item.status === "Verified";

    return (
      <TouchableOpacity
        style={styles.passCard}
        onPress={() => {
          setSelectedPass(item);
          setViewModalVisible(true);
        }}
        activeOpacity={0.7}
      >
        <View style={styles.passCardHeader}>
          <View style={styles.passCodeContainer}>
            <Ionicons name="ticket-outline" size={18} color="#1a237e" />
            <Text style={styles.passCodeText}>{item.pass_number}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: isVerified ? "#E8F5E9" : "#FFF3E0" }]}>
            <Text style={[styles.statusBadgeText, { color: isVerified ? "#2E7D60" : "#E65100" }]}>
              {isVerified ? "Verified" : "Not Verified"}
            </Text>
          </View>
        </View>

        <View style={styles.passCardBody}>
          <View style={styles.studentInfo}>
            <Text style={styles.studentNameCard}>
              {item.first_name} {item.last_name}
            </Text>
            <Text style={styles.studentAdmCard}>Adm: {item.admission_number}</Text>
          </View>
          <View style={styles.classChipCard}>
            <Text style={styles.classChipTextCard}>
              {item.class_name || "N/A"}-{item.section_name || "N/A"}
            </Text>
          </View>
        </View>

        <View style={styles.passCardFooter}>
          <View style={styles.footerLeft}>
            <Text style={styles.reasonTextCard} numberOfLines={1}>
              {item.reason}
            </Text>
          </View>
          <View style={styles.footerRight}>
            <Text style={styles.timeText}>{formatTime(item.created_at)}</Text>
            <Text style={styles.byText}>By: {item.created_by_name}</Text>
          </View>
        </View>

        <View style={styles.passCardActions}>
          {isGuard ? (
            item.status !== "Verified" && (
              <TouchableOpacity
                style={styles.actionVerifyBtn}
                onPress={() => {
                  setVerifyData({ id: item.gate_pass_id, code: "", currentStatus: item.status });
                  setVerifyModalVisible(true);
                }}
              >
                <Ionicons name="checkmark-circle-outline" size={16} color="#fff" />
                <Text style={styles.actionVerifyText}>Verify</Text>
              </TouchableOpacity>
            )
          ) : (
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={styles.actionIconBtn}
                onPress={() => {
                  setSelectedPass(item);
                  setViewModalVisible(true);
                }}
              >
                <Ionicons name="eye-outline" size={20} color="#1a237e" />
              </TouchableOpacity>
              {canModify && (
                <TouchableOpacity
                  style={styles.actionIconBtn}
                  onPress={() => {
                    const d = new Date(item.gate_pass_date);
                    const formatted = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
                      d.getDate()
                    ).padStart(2, "0")}`;
                    setEditFormData({ id: item.gate_pass_id, reason: item.reason, gate_pass_date: formatted });
                    setEditModalVisible(true);
                  }}
                >
                  <Ionicons name="create-outline" size={20} color="#1a237e" />
                </TouchableOpacity>
              )}
              {canModify && (
                <TouchableOpacity
                  style={styles.actionIconBtn}
                  onPress={() => {
                    setPassToDelete(item.gate_pass_id);
                    setDeleteModalVisible(true);
                  }}
                >
                  <Ionicons name="trash-outline" size={20} color="#C0381A" />
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  // ─── Render ──────────────────────────────────────────────
  if (isStudent) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>My Gate Passes</Text>
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#1a237e" />
          </View>
        ) : gatePasses.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="time-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No gate passes issued yet</Text>
            <Text style={styles.emptySub}>Gate passes will appear here once issued</Text>
          </View>
        ) : (
          <FlatList
            data={paginatedPasses}
            keyExtractor={(item) => String(item.gate_pass_id)}
            renderItem={renderGatePassCard}
            contentContainerStyle={styles.listContent}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            ListFooterComponent={
              totalPages > 1 ? (
                <View style={styles.pagination}>
                  <TouchableOpacity
                    style={[styles.pageBtn, page === 1 && styles.pageBtnDisabled]}
                    onPress={() => setPage(page - 1)}
                    disabled={page === 1}
                  >
                    <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
                  </TouchableOpacity>
                  <Text style={styles.pageText}>
                    {page} / {totalPages}
                  </Text>
                  <TouchableOpacity
                    style={[styles.pageBtn, page === totalPages && styles.pageBtnDisabled]}
                    onPress={() => setPage(page + 1)}
                    disabled={page === totalPages}
                  >
                    <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
                  </TouchableOpacity>
                </View>
              ) : null
            }
          />
        )}
      </SafeAreaView>
    );
  }

  // ─── Admin / Staff View ──────────────────────────────────
  const stats = {
    total: gatePasses.length,
    verified: gatePasses.filter((gp) => gp.status === "Verified").length,
    pending: gatePasses.filter((gp) => gp.status === "Not Verified").length,
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* ─── Header ────────────────────────────────────────── */}
        <View style={styles.adminHeader}>
          <View style={styles.headerLeft}>
            <Text style={styles.adminTitle}>Gate Pass Module</Text>
            <Text style={styles.adminSub}>
              {isGuard ? "Security Desk • Monitor and verify entries/exits" : "Administrative Desk • Issue and manage gate passes"}
            </Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.refreshBtn} onPress={fetchGatePasses}>
              <Ionicons name="refresh" size={20} color="#0C1A22" />
            </TouchableOpacity>
            {canAdd && (
              <TouchableOpacity style={styles.addBtn} onPress={() => setAddModalVisible(true)}>
                <Ionicons name="add" size={18} color="#fff" />
                <Text style={styles.addBtnText}>Issue New Pass</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* ─── Search & Stats ───────────────────────────────── */}
        <View style={styles.searchStats}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name, admission no, or pass code..."
              value={search}
              onChangeText={setSearch}
              placeholderTextColor="#9ca3af"
            />
          </View>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>TOTAL</Text>
              <Text style={styles.statValue}>{stats.total}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>VERIFIED</Text>
              <Text style={[styles.statValue, { color: "#2E7D60" }]}>{stats.verified}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>PENDING</Text>
              <Text style={[styles.statValue, { color: "#E65100" }]}>{stats.pending}</Text>
            </View>
          </View>
        </View>

        {/* ─── Gate Pass Cards ───────────────────────────────── */}
        {loading ? (
          <View style={[styles.center, { paddingVertical: 40 }]}>
            <ActivityIndicator size="large" color="#1a237e" />
          </View>
        ) : filteredPasses.length === 0 ? (
          <View style={styles.emptyCardContainer}>
            <Ionicons name="time-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyText}>No gate passes found for this date</Text>
          </View>
        ) : (
          <FlatList
            data={paginatedPasses}
            keyExtractor={(item) => String(item.gate_pass_id)}
            renderItem={renderGatePassCard}
            scrollEnabled={false}
            contentContainerStyle={styles.cardList}
          />
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <View style={styles.pagination}>
            <TouchableOpacity
              style={[styles.pageBtn, page === 1 && styles.pageBtnDisabled]}
              onPress={() => setPage(page - 1)}
              disabled={page === 1}
            >
              <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
            </TouchableOpacity>
            <Text style={styles.pageText}>
              {page} / {totalPages}
            </Text>
            <TouchableOpacity
              style={[styles.pageBtn, page === totalPages && styles.pageBtnDisabled]}
              onPress={() => setPage(page + 1)}
              disabled={page === totalPages}
            >
              <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* ─── Add Modal with custom searchable selects ─────────── */}
      <Modal
        visible={addModalVisible}
        transparent
        animationType="slide"
        onRequestClose={resetAddForm}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Issue New Gate Pass</Text>

            <ScrollView
              showsVerticalScrollIndicator={true}
              keyboardShouldPersistTaps="handled"
              style={styles.modalScrollView}
            >
              <SelectField
                label="Select Class"
                placeholder="Select class"
                value={classValue}
                items={classItems}
                onPress={() => setActiveField("class")}
              />

              <SelectField
                label="Select Section"
                placeholder={sectionItems.length === 0 && classValue ? "No sections available" : "Select section"}
                value={sectionValue}
                items={sectionItems}
                disabled={!classValue || sectionItems.length === 0}
                onPress={() => setActiveField("section")}
              />

              <SelectField
                label="Select Student"
                placeholder={loadingStudents ? "Loading..." : studentItems.length === 0 && sectionValue ? "No students available" : "Select student"}
                value={studentValue}
                items={studentItems}
                disabled={!sectionValue || loadingStudents || studentItems.length === 0}
                onPress={() => setActiveField("student")}
              />

              {selectedStudentAttendance && (
                <View style={styles.attendanceRow}>
                  <Text
                    style={[
                      styles.attendanceText,
                      selectedStudentAttendance === "Absent" ? { color: "#C0381A" } : { color: "#2E7D60" },
                    ]}
                  >
                    Attendance: {selectedStudentAttendance}
                  </Text>
                </View>
              )}

              {/* Reason */}
              <View style={styles.field}>
                <Text style={styles.label}>Reason for Gate Pass</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={formData.reason}
                  onChangeText={(v) => setFormData({ ...formData, reason: v })}
                  placeholder="Enter reason"
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>

              {/* Date */}
              <View style={styles.field}>
                <Text style={styles.label}>Date</Text>
                <TextInput
                  style={styles.input}
                  value={formData.gate_pass_date}
                  onChangeText={(v) => setFormData({ ...formData, gate_pass_date: v })}
                  placeholder="YYYY-MM-DD"
                />
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={resetAddForm}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalButton,
                  styles.saveButton,
                  (submitting || selectedStudentAttendance === "Absent") && styles.saveButtonDisabled,
                ]}
                onPress={handleAdd}
                disabled={submitting || selectedStudentAttendance === "Absent"}
              >
                {submitting ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveButtonText}>Issue Gate Pass</Text>}
              </TouchableOpacity>
            </View>

            {/* Overlays render on top of the form, inside this SAME modal */}
            <SelectOverlay
              visible={activeField === "class"}
              title="Select Class"
              items={classItems}
              value={classValue}
              onSelect={setClassValue}
              onClose={() => setActiveField(null)}
              searchPlaceholder="Search class..."
              emptyText="No classes found"
            />
            <SelectOverlay
              visible={activeField === "section"}
              title="Select Section"
              items={sectionItems}
              value={sectionValue}
              onSelect={setSectionValue}
              onClose={() => setActiveField(null)}
              searchPlaceholder="Search section..."
              emptyText={classValue ? "No sections available for this class" : "Please select a class first"}
            />
            <SelectOverlay
              visible={activeField === "student"}
              title="Select Student"
              items={studentItems}
              value={studentValue}
              onSelect={setStudentValue}
              onClose={() => setActiveField(null)}
              loading={loadingStudents}
              searchPlaceholder="Search student..."
              emptyText={sectionValue ? "No students available in this section" : "Please select a section first"}
            />
          </View>
        </View>
      </Modal>

      {/* ─── View Modal ───────────────────────────────────────── */}
      <Modal visible={viewModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.viewModalContent}>
            <View style={styles.viewHeader}>
              <Text style={styles.modalTitle}>Gate Pass Details</Text>
              <View style={[styles.statusBadge, { backgroundColor: selectedPass?.status === "Verified" ? "#E8F5E9" : "#FFF3E0" }]}>
                <Text style={[styles.statusBadgeText, { color: selectedPass?.status === "Verified" ? "#2E7D60" : "#E65100" }]}>
                  {selectedPass?.status}
                </Text>
              </View>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.viewBody}>
                <View style={styles.viewRow}>
                  <Text style={styles.viewLabel}>Pass Number</Text>
                  <Text style={styles.viewValue}>{selectedPass?.pass_number}</Text>
                </View>
                <View style={styles.viewRow}>
                  <Text style={styles.viewLabel}>Date</Text>
                  <Text style={styles.viewValue}>{formatDate(selectedPass?.gate_pass_date)}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.viewRow}>
                  <Text style={styles.viewLabel}>Student Name</Text>
                  <Text style={styles.viewValue}>
                    {selectedPass?.first_name} {selectedPass?.last_name}
                  </Text>
                </View>
                <View style={styles.viewRow}>
                  <Text style={styles.viewLabel}>Admission Number</Text>
                  <Text style={styles.viewValue}>{selectedPass?.admission_number}</Text>
                </View>
                <View style={styles.viewRow}>
                  <Text style={styles.viewLabel}>Class & Section</Text>
                  <Text style={styles.viewValue}>
                    {selectedPass?.class_name} - {selectedPass?.section_name}
                  </Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.viewRow}>
                  <Text style={styles.viewLabel}>Reason</Text>
                  <Text style={[styles.viewValue, { fontStyle: "italic" }]}>{selectedPass?.reason}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.viewRow}>
                  <Text style={styles.viewLabel}>Issued By</Text>
                  <Text style={styles.viewValue}>{selectedPass?.created_by_name}</Text>
                </View>
                <View style={styles.viewRow}>
                  <Text style={styles.viewLabel}>Issued At</Text>
                  <Text style={styles.viewValue}>{formatTime(selectedPass?.created_at)}</Text>
                </View>
              </View>
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setViewModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Close</Text>
              </TouchableOpacity>
              {selectedPass?.status !== "Verified" && isGuard && (
                <TouchableOpacity
                  style={[styles.modalButton, styles.saveButton]}
                  onPress={() => {
                    setViewModalVisible(false);
                    setVerifyData({ id: selectedPass.gate_pass_id, code: "", currentStatus: selectedPass.status });
                    setVerifyModalVisible(true);
                  }}
                >
                  <Text style={styles.saveButtonText}>Verify Now</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Edit Modal ───────────────────────────────────────── */}
      <Modal visible={editModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Gate Pass</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.field}>
                <Text style={styles.label}>Date</Text>
                <TextInput
                  style={styles.input}
                  value={editFormData.gate_pass_date}
                  onChangeText={(v) => setEditFormData({ ...editFormData, gate_pass_date: v })}
                  placeholder="YYYY-MM-DD"
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>Reason for Leaving</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={editFormData.reason}
                  onChangeText={(v) => setEditFormData({ ...editFormData, reason: v })}
                  placeholder="Enter reason"
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setEditModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleEdit} disabled={submitting}>
                {submitting ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveButtonText}>Save Changes</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Delete Modal ───────────────────────────────────────── */}
      <Modal visible={deleteModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.confirmModal}>
            <Ionicons name="trash" size={32} color="#C0381A" style={{ alignSelf: "center", marginBottom: 8 }} />
            <Text style={styles.confirmTitle}>Confirm Deletion</Text>
            <Text style={styles.confirmMessage}>
              Are you sure you want to delete this gate pass? This action will revert attendance from 'Half Day' to 'Present'. This cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setDeleteModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.deleteButton]} onPress={handleDelete} disabled={submitting}>
                {submitting ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.deleteButtonText}>Delete Pass</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Verify Modal ───────────────────────────────────────── */}
      <Modal visible={verifyModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.verifyModal}>
            <Text style={styles.modalTitle}>Pass Verification</Text>
            <View style={styles.verifyIconContainer}>
              <Ionicons name="ticket" size={48} color="#1a237e" opacity={0.2} />
            </View>
            <Text style={styles.verifyDesc}>
              Please enter the student's 6-digit gate pass number to verify their exit.
            </Text>
            <TextInput
              style={styles.verifyInput}
              placeholder="0 0 0 0 0 0"
              value={verifyData.code}
              onChangeText={(v) => setVerifyData({ ...verifyData, code: v.toUpperCase() })}
              maxLength={6}
              textAlign="center"
            />
            <TouchableOpacity
              style={[styles.verifyConfirmBtn, (submitting || verifyData.code.length < 6) && styles.verifyConfirmBtnDisabled]}
              onPress={handleVerify}
              disabled={submitting || verifyData.code.length < 6}
            >
              {submitting ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.verifyConfirmText}>Confirm Verification</Text>}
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
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 40,
  },
  modalScrollView: {
    maxHeight: "70%",
  },

  // ─── Header ──────────────────────────────────────────────
  adminHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
    flexWrap: "wrap",
  },
  headerLeft: {
    flex: 1,
    marginRight: 8,
  },
  adminTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#1a237e",
    letterSpacing: -0.5,
  },
  adminSub: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexShrink: 0,
  },
  refreshBtn: {
    padding: 8,
    backgroundColor: "#F1F5F9",
    borderRadius: 8,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a237e",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    gap: 4,
  },
  addBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 12,
  },

  // ─── Search & Stats ──────────────────────────────────────
  searchStats: {
    marginBottom: 12,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    height: 40,
    marginBottom: 10,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: "#111827",
    height: 40,
    padding: 0,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#fff",
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  statItem: {
    alignItems: "center",
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0C1A22",
  },

  // ─── Gate Pass Cards ─────────────────────────────────────
  cardList: {
    paddingBottom: 4,
  },
  passCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  passCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  passCodeContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  passCodeText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1a237e",
    fontFamily: "monospace",
    letterSpacing: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  statusBadgeText: {
    fontSize: 10,
    fontWeight: "600",
  },
  passCardBody: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  studentInfo: {
    flex: 1,
  },
  studentNameCard: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C1A22",
  },
  studentAdmCard: {
    fontSize: 11,
    color: "#64748B",
  },
  classChipCard: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  classChipTextCard: {
    fontSize: 11,
    fontWeight: "500",
    color: "#475569",
  },
  passCardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 6,
    marginTop: 4,
  },
  footerLeft: {
    flex: 1,
    marginRight: 8,
  },
  reasonTextCard: {
    fontSize: 12,
    color: "#475569",
    fontStyle: "italic",
  },
  footerRight: {
    alignItems: "flex-end",
    flexShrink: 0,
  },
  timeText: {
    fontSize: 12,
    color: "#0C1A22",
    fontWeight: "500",
  },
  byText: {
    fontSize: 10,
    color: "#94A3B8",
  },
  passCardActions: {
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 8,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  actionButtons: {
    flexDirection: "row",
    gap: 12,
  },
  actionIconBtn: {
    padding: 4,
  },
  actionVerifyBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a237e",
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
    gap: 4,
  },
  actionVerifyText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },

  emptyCardContainer: {
    paddingVertical: 40,
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  emptyText: {
    fontSize: 14,
    color: "#94A3B8",
    marginTop: 8,
  },

  // ─── Student View ────────────────────────────────────────
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  backButton: {
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1a237e",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    marginTop: 12,
  },
  emptySub: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    marginTop: 4,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },

  // ─── Pagination ──────────────────────────────────────────
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    paddingVertical: 10,
    marginTop: 4,
  },
  pageBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
  },
  pageBtnDisabled: {
    borderColor: "#F1F5F9",
  },
  pageText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C1A22",
  },

  // ─── Modals ──────────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 32,
    maxHeight: "85%",
    position: "relative",
    overflow: "hidden",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1a237e",
    textAlign: "center",
    marginBottom: 16,
  },
  field: {
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: "#fff",
    color: "#0C1A22",
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },

  // ─── Custom select field ─────────────────────────────────
  dropdown: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    backgroundColor: "#fff",
    minHeight: 44,
    paddingHorizontal: 12,
  },
  dropdownDisabled: {
    backgroundColor: "#F8FAFC",
    borderColor: "#E2E8F0",
  },
  dropdownValueText: {
    fontSize: 14,
    color: "#0C1A22",
    flex: 1,
    marginRight: 8,
  },
  dropdownPlaceholderStyle: {
    fontSize: 14,
    color: "#94A3B8",
    flex: 1,
    marginRight: 8,
  },

  // ─── Custom select overlay ──────────────────────────────
  selectOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#fff",
    zIndex: 10,
    elevation: 10,
    borderRadius: 16,
    padding: 16,
  },
  selectOverlayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  selectOverlayTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#0C1A22",
  },
  selectSearchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 40,
    marginBottom: 8,
    gap: 8,
  },
  selectSearchInput: {
    flex: 1,
    fontSize: 14,
    color: "#0C1A22",
    height: 40,
    padding: 0,
  },
  selectList: {
    flex: 1,
  },
  selectOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  selectOptionActive: {
    backgroundColor: "#EEF2FF",
    borderRadius: 8,
  },
  selectOptionText: {
    fontSize: 14,
    color: "#0C1A22",
  },
  selectOptionTextActive: {
    fontWeight: "700",
    color: "#1a237e",
  },
  selectEmptyText: {
    textAlign: "center",
    color: "#94A3B8",
    fontSize: 13,
    marginTop: 24,
  },

  attendanceRow: {
    marginBottom: 12,
  },
  attendanceText: {
    fontSize: 14,
    fontWeight: "600",
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 16,
  },
  modalButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 80,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#F1F5F9",
  },
  cancelButtonText: {
    color: "#475569",
    fontWeight: "600",
  },
  saveButton: {
    backgroundColor: "#1a237e",
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  deleteButton: {
    backgroundColor: "#C0381A",
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "600",
  },

  // View Modal
  viewModalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 32,
    maxHeight: "85%",
  },
  viewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  viewBody: {
    marginBottom: 12,
  },
  viewRow: {
    marginBottom: 6,
  },
  viewLabel: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "500",
  },
  viewValue: {
    fontSize: 15,
    color: "#0C1A22",
    fontWeight: "500",
  },
  divider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginVertical: 8,
  },

  // Confirm Modal
  confirmModal: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: width - 48,
    alignItems: "center",
  },
  confirmTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 8,
  },
  confirmMessage: {
    fontSize: 14,
    color: "#475569",
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 20,
  },

  // Verify Modal
  verifyModal: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: width - 48,
    alignItems: "center",
  },
  verifyIconContainer: {
    marginBottom: 12,
  },
  verifyDesc: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 20,
  },
  verifyInput: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 20,
    letterSpacing: 4,
    fontWeight: "bold",
    textAlign: "center",
    backgroundColor: "#fff",
    color: "#0C1A22",
    width: "100%",
    marginBottom: 16,
  },
  verifyConfirmBtn: {
    backgroundColor: "#1a237e",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
  },
  verifyConfirmBtnDisabled: {
    opacity: 0.5,
  },
  verifyConfirmText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});

// ===========

