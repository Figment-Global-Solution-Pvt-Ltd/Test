// // screens/StudentListScreen.js

// import React, { useState, useEffect, useCallback, useMemo, useContext } from "react";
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
//   Dimensions,
//   ScrollView,
//   StatusBar,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { AuthContext } from "../../context/AuthContext";
// import { API_URL } from "@env";
// import { SafeAreaView } from "react-native-safe-area-context";
// console.log(API_URL)
// const { width } = Dimensions.get("window");
// const isMobile = width < 600;
// const PAGE_SIZE = 10;

// // ─── Helpers ──────────────────────────────────────────────
// const getInitials = (name) => {
//   if (!name) return "?";
//   const parts = name.trim().split(" ");
//   if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
//   return parts[0][0].toUpperCase();
// };

// const formatPhone = (phone) => {
//   if (!phone) return "—";
//   return phone;
// };

// const getAvatarBg = (id) => {
//   const colors = ["#5BB8D4", "#C9A800", "#1A4A3A", "#C0381A", "#7C3AED", "#D97706"];
//   return colors[id % colors.length];
// };

// // ─── Components ─────────────────────────────────────────────
// const StudentCard = ({ student, onView, onEdit, canEdit }) => {
//   const fullName = `${student.first_name} ${student.last_name}`;
//   return (
//     <View style={styles.card}>
//       <View style={styles.cardHeader}>
//         <View style={[styles.cardAvatar, { backgroundColor: getAvatarBg(student.student_id) }]}>
//           <Text style={styles.cardAvatarText}>{getInitials(fullName)}</Text>
//         </View>
//         <View style={styles.cardInfo}>
//           <Text style={styles.cardName}>{fullName}</Text>
//           <Text style={styles.cardAdmission}>Adm: {student.admission_number}</Text>
//         </View>
//         <View style={styles.cardClassChip}>
//           <Text style={styles.cardClassText}>{student.class_id || "—"}</Text>
//         </View>
//       </View>

//       <View style={styles.cardMeta}>
//         <View style={styles.cardMetaItem}>
//           <Ionicons name="school-outline" size={14} color="#64748B" />
//           <Text style={styles.cardMetaText}>Sec: {student.section_id || "—"}</Text>
//         </View>
//         <View style={styles.cardMetaItem}>
//           <Ionicons name="call-outline" size={14} color="#64748B" />
//           <Text style={styles.cardMetaText}>{formatPhone(student.phone_number)}</Text>
//         </View>
//       </View>

//       <View style={styles.cardActions}>
//         <TouchableOpacity style={[styles.actionBtn, styles.actionView]} onPress={() => onView(student.student_id)}>
//           <Ionicons name="eye-outline" size={16} color="#3A95AF" />
//           <Text style={[styles.actionText, { color: "#3A95AF" }]}>View</Text>
//         </TouchableOpacity>
//         {canEdit && (
//           <TouchableOpacity style={[styles.actionBtn, styles.actionEdit]} onPress={() => onEdit(student.student_id)}>
//             <Ionicons name="create-outline" size={16} color="#1A4A3A" />
//             <Text style={[styles.actionText, { color: "#1A4A3A" }]}>Edit</Text>
//           </TouchableOpacity>
//         )}
//       </View>
//     </View>
//   );
// };

// const StudentRow = ({ student, onView, onEdit, canEdit }) => {
//   const fullName = `${student.first_name} ${student.last_name}`;
//   return (
//     <View style={styles.row}>
//       <View style={[styles.rowCell, styles.rowCellAvatar]}>
//         <View style={[styles.rowAvatar, { backgroundColor: getAvatarBg(student.student_id) }]}>
//           <Text style={styles.rowAvatarText}>{getInitials(fullName)}</Text>
//         </View>
//       </View>
//       <View style={[styles.rowCell, styles.rowCellName]}>
//         <Text style={styles.rowName}>{fullName}</Text>
//       </View>
//       <View style={[styles.rowCell, styles.rowCellAdm]}>
//         <Text style={styles.rowText}>{student.admission_number}</Text>
//       </View>
//       <View style={[styles.rowCell, styles.rowCellClass]}>
//         <Text style={styles.rowText}>{student.class_id || "—"}</Text>
//       </View>
//       <View style={[styles.rowCell, styles.rowCellSection]}>
//         <Text style={styles.rowText}>{student.section_id || "—"}</Text>
//       </View>
//       <View style={[styles.rowCell, styles.rowCellContact]}>
//         <Text style={styles.rowText}>{formatPhone(student.phone_number)}</Text>
//       </View>
//       <View style={[styles.rowCell, styles.rowCellActions]}>
//         <TouchableOpacity style={[styles.rowAction, styles.rowActionView]} onPress={() => onView(student.student_id)}>
//           <Ionicons name="eye-outline" size={16} color="#3A95AF" />
//         </TouchableOpacity>
//         {canEdit && (
//           <TouchableOpacity style={[styles.rowAction, styles.rowActionEdit]} onPress={() => onEdit(student.student_id)}>
//             <Ionicons name="create-outline" size={16} color="#1A4A3A" />
//           </TouchableOpacity>
//         )}
//       </View>
//     </View>
//   );
// };

// // ─── Main Component ──────────────────────────────────────
// export default function StudentsListScreen({ navigation }) {
//   const { userData } = useContext(AuthContext);
//   const schoolId = userData?.school_id || 1;
//   // console.log(schoolId)

//   const role = userData?.role || "ADMIN";
//   const isTeacher = role === "TEACHER";
//   const isPtiTeacher = userData?.is_pti_teacher || false;
//   const isClassTeacher = isTeacher && !isPtiTeacher && Boolean(userData?.class_teacher_class_id);
//   const canEditStudents = isTeacher ? Boolean(userData?.permissions?.can_edit) : true;

//   // ─── All hooks at top level (order is stable) ──
//   const [students, setStudents] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [page, setPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);
//   const [filterClass, setFilterClass] = useState("");
//   const [filterSection, setFilterSection] = useState("");
//   const [filterAdmissionType, setFilterAdmissionType] = useState("");
//   const [filterGender, setFilterGender] = useState("");
//   const [sortBy, setSortBy] = useState("");
//   const [showFilters, setShowFilters] = useState(false);
//   const [classes, setClasses] = useState([]);
//   const [deleteModalVisible, setDeleteModalVisible] = useState(false);
//   const [studentToDelete, setStudentToDelete] = useState(null);

//   // ─── useMemo hooks ──
//   const uniqueClasses = useMemo(() => {
//     if (classes.length > 0) {
//       return classes.map(c => c.class_name).filter(Boolean).sort();
//     }
//     return [...new Set(students.map(s => s.class_id).filter(Boolean))].sort();
//   }, [classes, students]);

//   const availableSections = useMemo(() => {
//     if (filterClass) {
//       const cls = classes.find(c => String(c.class_name) === String(filterClass));
//       return cls?.sections?.map(s => s.name).filter(Boolean) || [];
//     }
//     return [...new Set(students.map(s => s.section_id).filter(Boolean))].sort();
//   }, [classes, filterClass, students]);


//   const fetchStudents = useCallback(async () => {
//     setLoading(true);
//     try {
//       const params = new URLSearchParams();
//       params.append("school_id", schoolId);
//       if (isClassTeacher && userData.class_teacher_class_id) {
//         params.append("class_id", userData.class_teacher_class_id);
//         if (userData.class_teacher_section_id) {
//           params.append("section_id", userData.class_teacher_section_id);
//         }
//       }
//       if (searchQuery) params.append("search", searchQuery);
//       if (filterClass) params.append("class_id", filterClass);
//       if (filterSection) params.append("section_id", filterSection);
//       if (filterAdmissionType) params.append("admission_type", filterAdmissionType);
//       if (filterGender) params.append("gender", filterGender);
//       if (sortBy) params.append("sort_by", sortBy);
//       params.append("page", page);
//       params.append("limit", PAGE_SIZE);

//       const url = `${API_URL}/students?${params.toString()}`;
//       // console.log("Fetching students from URL:", url);
//       const response = await fetch(url);
//       if (!response.ok) throw new Error("Failed to fetch students");
//       const data = await response.json();
//       // console.log("Raw response data:", data);

//       // Handle both array and object responses
//       let studentsList = [];
//       let total = 1;
//       if (Array.isArray(data)) {
//         studentsList = data;
//         total = Math.ceil(studentsList.length / PAGE_SIZE);
//       } else if (data.data && Array.isArray(data.data)) {
//         studentsList = data.data;
//         total = data.totalPages || 1;
//       } else if (data.students && Array.isArray(data.students)) {
//         studentsList = data.students;
//       } else {
//         studentsList = [];
//       }
//       // console.log("Students list:", studentsList.length);
//       setStudents(studentsList);
//       setTotalPages(total);
//     } catch (error) {
//       console.error("Fetch error:", error);
//       Alert.alert("Error", "Failed to load students.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [schoolId, page, searchQuery, filterClass, filterSection, filterAdmissionType, filterGender, sortBy, isClassTeacher, userData]);

//   const fetchClasses = useCallback(async () => {
//     try {
//       const url = `${API_URL}/classes?school_id=${schoolId}`;
//       const response = await fetch(url);
//       if (!response.ok) throw new Error("Failed to fetch classes");
//       const data = await response.json();
//       setClasses(data || []);
//     } catch (error) {
//       console.error("Error fetching classes:", error);
//     }
//   }, [schoolId]);

//   // ─── useEffect hooks ──
//   useEffect(() => {
//     fetchStudents();
//     if (!isClassTeacher) {
//       fetchClasses();
//     }
//   }, [fetchStudents, fetchClasses, isClassTeacher]);

//   // ─── Handlers ─────────────────────────────────────────────
//   const handleView = (id) => {
//     navigation.navigate("ViewStudent", { studentId: id });
//   };

//   const handleEdit = (id) => {
//     navigation.navigate("EditStudent", { studentId: id });
//   };

//   const handleDelete = (student) => {
//     setStudentToDelete(student);
//     setDeleteModalVisible(true);
//   };

//   const confirmDelete = async () => {
//     if (!studentToDelete) return;
//     try {
//       const response = await fetch(`${API_URL}/students/${studentToDelete.student_id}`, {
//         method: "DELETE",
//         headers: { "Content-Type": "application/json" },
//       });
//       if (!response.ok) throw new Error("Delete failed");
//       Alert.alert("Success", "Student deleted successfully.");
//       setDeleteModalVisible(false);
//       setStudentToDelete(null);
//       fetchStudents();
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete student.");
//     }
//   };

//   // ─── Render Item ──────────────────────────────────────────
//   const renderItem = ({ item }) => {
//     const canEdit = isTeacher ? canEditStudents : true;
//     if (isMobile) {
//       return <StudentCard student={item} onView={handleView} onEdit={handleEdit} canEdit={canEdit} />;
//     } else {
//       return <StudentRow student={item} onView={handleView} onEdit={handleEdit} canEdit={canEdit} />;
//     }
//   };

//   // ─── Conditional returns after all hooks ──────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#5BB8D4" />
//         <Text style={styles.loadingText}>Loading students...</Text>
//       </SafeAreaView>
//     );
//   }
//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchStudents();
//   };

//   // ─── Render ──────────────────────────────────────────────
//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />

//       {/* ─── Header ──────────────────────────────────────────── */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
//           <Ionicons name="menu" size={28} color="#0C1A22" />
//         </TouchableOpacity>
//         <View style={styles.headerText}>
//           <Text style={styles.headerTitle}>Students List</Text>
//           <Text style={styles.headerSub}>{students.length} records found</Text>
//         </View>
//         {!isTeacher && (
//           <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate("AddStudent")}>
//             <Ionicons name="add" size={22} color="#fff" />
//           </TouchableOpacity>
//         )}
//       </View>

//       {/* ─── Search & Filters ────────────────────────────────── */}
//       <View style={styles.searchSection}>
//         <View style={styles.searchContainer}>
//           <Ionicons name="search" size={20} color="#94A3B8" />
//           <TextInput
//             style={styles.searchInput}
//             placeholder="Search students..."
//             value={searchQuery}
//             onChangeText={setSearchQuery}
//             placeholderTextColor="#94A3B8"
//           />
//           <TouchableOpacity onPress={() => setShowFilters(!showFilters)} style={styles.filterToggle}>
//             <Ionicons name="options-outline" size={20} color={showFilters ? "#5BB8D4" : "#94A3B8"} />
//           </TouchableOpacity>
//         </View>

//         {showFilters && (
//           <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll}>
//             <View style={styles.filterRow}>
//               <View style={styles.filterItem}>
//                 <Text style={styles.filterLabel}>Class</Text>
//                 <TouchableOpacity style={styles.filterDropdown} onPress={() => {
//                   const options = ["All", ...uniqueClasses];
//                   Alert.alert("Select Class", "", options.map(cls => ({
//                     text: cls,
//                     onPress: () => setFilterClass(cls === "All" ? "" : cls),
//                   })).concat([{ text: "Cancel", style: "cancel" }]));
//                 }}>
//                   <Text style={styles.filterText}>{filterClass || "All"}</Text>
//                   <Ionicons name="chevron-down" size={16} color="#64748B" />
//                 </TouchableOpacity>
//               </View>

//               <View style={styles.filterItem}>
//                 <Text style={styles.filterLabel}>Section</Text>
//                 <TouchableOpacity style={styles.filterDropdown} onPress={() => {
//                   const options = ["All", ...availableSections];
//                   Alert.alert("Select Section", "", options.map(sec => ({
//                     text: sec,
//                     onPress: () => setFilterSection(sec === "All" ? "" : sec),
//                   })).concat([{ text: "Cancel", style: "cancel" }]));
//                 }}>
//                   <Text style={styles.filterText}>{filterSection || "All"}</Text>
//                   <Ionicons name="chevron-down" size={16} color="#64748B" />
//                 </TouchableOpacity>
//               </View>

//               <View style={styles.filterItem}>
//                 <Text style={styles.filterLabel}>Type</Text>
//                 <TouchableOpacity style={styles.filterDropdown} onPress={() => {
//                   const types = ["All", "Fresh", "Regular", "Re-Admission"];
//                   Alert.alert("Select Type", "", types.map(type => ({
//                     text: type,
//                     onPress: () => setFilterAdmissionType(type === "All" ? "" : type),
//                   })).concat([{ text: "Cancel", style: "cancel" }]));
//                 }}>
//                   <Text style={styles.filterText}>{filterAdmissionType || "All"}</Text>
//                   <Ionicons name="chevron-down" size={16} color="#64748B" />
//                 </TouchableOpacity>
//               </View>

//               <View style={styles.filterItem}>
//                 <Text style={styles.filterLabel}>Gender</Text>
//                 <TouchableOpacity style={styles.filterDropdown} onPress={() => {
//                   const genders = ["All", "Male", "Female"];
//                   Alert.alert("Select Gender", "", genders.map(g => ({
//                     text: g,
//                     onPress: () => setFilterGender(g === "All" ? "" : g),
//                   })).concat([{ text: "Cancel", style: "cancel" }]));
//                 }}>
//                   <Text style={styles.filterText}>{filterGender || "All"}</Text>
//                   <Ionicons name="chevron-down" size={16} color="#64748B" />
//                 </TouchableOpacity>
//               </View>

//               <View style={styles.filterItem}>
//                 <Text style={styles.filterLabel}>Sort</Text>
//                 <TouchableOpacity style={styles.filterDropdown} onPress={() => {
//                   const sorts = [
//                     { label: "Default", value: "" },
//                     { label: "Adm No ↑", value: "reg_asc" },
//                     { label: "Adm No ↓", value: "reg_desc" },
//                     { label: "Admission Date", value: "admission_date" },
//                   ];
//                   Alert.alert("Sort By", "", sorts.map(s => ({
//                     text: s.label,
//                     onPress: () => setSortBy(s.value),
//                   })).concat([{ text: "Cancel", style: "cancel" }]));
//                 }}>
//                   <Text style={styles.filterText}>
//                     {sortBy === "reg_asc" ? "Adm ↑" :
//                       sortBy === "reg_desc" ? "Adm ↓" :
//                         sortBy === "admission_date" ? "Adm Date" : "Default"}
//                   </Text>
//                   <Ionicons name="chevron-down" size={16} color="#64748B" />
//                 </TouchableOpacity>
//               </View>
//             </View>
//           </ScrollView>
//         )}
//       </View>

//       {/* ─── List ────────────────────────────────────────────── */}
//       <FlatList
//         data={students}
//         keyExtractor={(item) => String(item.student_id)}
//         renderItem={renderItem}
//         contentContainerStyle={styles.listContent}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         showsVerticalScrollIndicator={false}
//         ListEmptyComponent={
//           <View style={styles.emptyState}>
//             <Ionicons name="people-outline" size={48} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No students found</Text>
//             <Text style={styles.emptySub}>Try adjusting your filters or search</Text>
//           </View>
//         }
//         ListFooterComponent={
//           totalPages > 1 ? (
//             <View style={styles.pagination}>
//               <TouchableOpacity
//                 style={[styles.pageBtn, page === 1 && styles.pageBtnDisabled]}
//                 onPress={() => setPage(p => Math.max(1, p - 1))}
//                 disabled={page === 1}
//               >
//                 <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
//               </TouchableOpacity>
//               <Text style={styles.pageText}>{page} / {totalPages}</Text>
//               <TouchableOpacity
//                 style={[styles.pageBtn, page === totalPages && styles.pageBtnDisabled]}
//                 onPress={() => setPage(p => Math.min(totalPages, p + 1))}
//                 disabled={page === totalPages}
//               >
//                 <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
//               </TouchableOpacity>
//             </View>
//           ) : null
//         }
//       />

//       {/* ─── Delete Modal ────────────────────────────────────── */}
//       <Modal visible={deleteModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Delete Student</Text>
//             <Text style={styles.modalMessage}>
//               Are you sure you want to delete {studentToDelete?.first_name} {studentToDelete?.last_name}? This action cannot be undone.
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity style={[styles.modalButton, styles.modalCancel]} onPress={() => setDeleteModalVisible(false)}>
//                 <Text style={styles.modalCancelText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={[styles.modalButton, styles.modalDelete]} onPress={confirmDelete}>
//                 <Text style={styles.modalDeleteText}>Delete</Text>
//               </TouchableOpacity>
//             </View>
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
//   loadingText: {
//     marginTop: 16,
//     color: "#6b7280",
//     fontSize: 14,
//   },

//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: "#fff",
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   menuButton: {
//     marginRight: 12,
//   },
//   headerText: {
//     flex: 1,
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   headerSub: {
//     fontSize: 13,
//     color: "#64748B",
//     marginTop: 2,
//   },
//   addButton: {
//     backgroundColor: "#0C1A22",
//     width: 40,
//     height: 40,
//     borderRadius: 10,
//     justifyContent: "center",
//     alignItems: "center",
//   },

//   searchSection: {
//     paddingHorizontal: 16,
//     paddingTop: 12,
//     paddingBottom: 8,
//     backgroundColor: "#fff",
//   },
//   searchContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F8FAFC",
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     paddingHorizontal: 10,
//     height: 44,
//   },
//   searchInput: {
//     flex: 1,
//     fontSize: 14,
//     color: "#0C1A22",
//     paddingHorizontal: 8,
//     height: 44,
//   },
//   filterToggle: {
//     paddingHorizontal: 6,
//   },

//   filtersScroll: {
//     marginTop: 8,
//   },
//   filterRow: {
//     flexDirection: "row",
//     gap: 10,
//     paddingBottom: 4,
//   },
//   filterItem: {
//     minWidth: 80,
//   },
//   filterLabel: {
//     fontSize: 10,
//     fontWeight: "600",
//     color: "#64748B",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//     marginBottom: 2,
//   },
//   filterDropdown: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     backgroundColor: "#F8FAFC",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 6,
//     paddingHorizontal: 8,
//     paddingVertical: 4,
//     minHeight: 32,
//   },
//   filterText: {
//     fontSize: 13,
//     color: "#0C1A22",
//   },

//   listContent: {
//     paddingHorizontal: 16,
//     paddingTop: 8,
//     paddingBottom: 20,
//   },

//   // ── Card ──────────────────────────────────────────────────
//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 12,
//     marginBottom: 10,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     shadowColor: "#000",
//     shadowOpacity: 0.02,
//     shadowRadius: 4,
//     shadowOffset: { width: 0, height: 2 },
//     elevation: 1,
//   },
//   cardHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 6,
//   },
//   cardAvatar: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 10,
//   },
//   cardAvatarText: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: 14,
//   },
//   cardInfo: {
//     flex: 1,
//   },
//   cardName: {
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   cardAdmission: {
//     fontSize: 12,
//     color: "#64748B",
//   },
//   cardClassChip: {
//     backgroundColor: "rgba(91,184,212,0.15)",
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     borderRadius: 4,
//   },
//   cardClassText: {
//     fontSize: 12,
//     fontWeight: "700",
//     color: "#1B3A50",
//   },
//   cardMeta: {
//     flexDirection: "row",
//     gap: 12,
//     marginBottom: 8,
//   },
//   cardMetaItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//   },
//   cardMetaText: {
//     fontSize: 12,
//     color: "#64748B",
//   },
//   cardActions: {
//     flexDirection: "row",
//     gap: 8,
//     borderTopWidth: 1,
//     borderTopColor: "#F1F5F9",
//     paddingTop: 8,
//   },
//   actionBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 6,
//   },
//   actionView: {
//     backgroundColor: "rgba(91,184,212,0.12)",
//   },
//   actionEdit: {
//     backgroundColor: "rgba(26,74,58,0.10)",
//   },
//   actionText: {
//     fontSize: 12,
//     fontWeight: "600",
//   },

//   // ── Row (tablet/desktop) ────────────────────────────────
//   row: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//   },
//   rowCell: {
//     justifyContent: "center",
//   },
//   rowCellAvatar: {
//     width: 40,
//   },
//   rowCellName: {
//     flex: 2,
//   },
//   rowCellAdm: {
//     flex: 1.2,
//   },
//   rowCellClass: {
//     flex: 0.8,
//   },
//   rowCellSection: {
//     flex: 0.8,
//   },
//   rowCellContact: {
//     flex: 1.2,
//   },
//   rowCellActions: {
//     flex: 1.2,
//     flexDirection: "row",
//     gap: 6,
//   },
//   rowAvatar: {
//     width: 30,
//     height: 30,
//     borderRadius: 15,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   rowAvatarText: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: 12,
//   },
//   rowName: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   rowText: {
//     fontSize: 13,
//     color: "#475569",
//   },
//   rowAction: {
//     width: 28,
//     height: 28,
//     borderRadius: 6,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   rowActionView: {
//     backgroundColor: "rgba(91,184,212,0.12)",
//   },
//   rowActionEdit: {
//     backgroundColor: "rgba(26,74,58,0.10)",
//   },

//   // ── Empty State ──────────────────────────────────────────
//   emptyState: {
//     alignItems: "center",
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
//     color: "#94A3B8",
//     marginTop: 4,
//   },

//   // ── Pagination ──────────────────────────────────────────
//   pagination: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     gap: 16,
//     paddingVertical: 12,
//     backgroundColor: "#fff",
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     marginTop: 8,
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

//   // ── Modal ──────────────────────────────────────────────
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
//     padding: 24,
//     width: width - 48,
//     maxWidth: 400,
//     alignItems: "center",
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 8,
//   },
//   modalMessage: {
//     fontSize: 14,
//     color: "#475569",
//     textAlign: "center",
//     lineHeight: 22,
//     marginBottom: 20,
//   },
//   modalActions: {
//     flexDirection: "row",
//     gap: 10,
//   },
//   modalButton: {
//     paddingHorizontal: 18,
//     paddingVertical: 10,
//     borderRadius: 8,
//     minWidth: 80,
//     alignItems: "center",
//   },
//   modalCancel: {
//     backgroundColor: "#F1F5F9",
//   },
//   modalCancelText: {
//     color: "#475569",
//     fontWeight: "600",
//   },
//   modalDelete: {
//     backgroundColor: "#C0381A",
//   },
//   modalDeleteText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
// });


// ============ ui fixed code excel point =============



// screens/StudentListScreen.js

import React, { useState, useEffect, useCallback, useMemo, useContext } from "react";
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
  Dimensions,
  ScrollView,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";
import { SafeAreaView } from "react-native-safe-area-context";

console.log(API_URL);
const { width } = Dimensions.get("window");
const isMobile = width < 600;
const PAGE_SIZE = 10;

// ─── Helpers ──────────────────────────────────────────────
const getInitials = (name) => {
  if (!name) return "?";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return parts[0][0].toUpperCase();
};

const formatPhone = (phone) => {
  if (!phone) return "—";
  return phone;
};

const getAvatarBg = (id) => {
  const colors = ["#5BB8D4", "#C9A800", "#1A4A3A", "#C0381A", "#7C3AED", "#D97706"];
  return colors[id % colors.length];
};

// ─── Components ─────────────────────────────────────────────
const StudentCard = ({ student, onView, onEdit, onDelete, canEdit, canDelete }) => {
  const fullName = `${student.first_name} ${student.last_name}`;
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={[styles.cardAvatar, { backgroundColor: getAvatarBg(student.student_id) }]}>
          <Text style={styles.cardAvatarText}>{getInitials(fullName)}</Text>
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.cardName}>{fullName}</Text>
          <Text style={styles.cardAdmission}>Adm: {student.admission_number}</Text>
        </View>
        <View style={styles.cardClassChip}>
          <Text style={styles.cardClassText}>{student.class_id || "—"}</Text>
        </View>
      </View>

      <View style={styles.cardMeta}>
        <View style={styles.cardMetaItem}>
          <Ionicons name="school-outline" size={14} color="#64748B" />
          <Text style={styles.cardMetaText}>Sec: {student.section_id || "—"}</Text>
        </View>
        <View style={styles.cardMetaItem}>
          <Ionicons name="call-outline" size={14} color="#64748B" />
          <Text style={styles.cardMetaText}>{formatPhone(student.phone_number)}</Text>
        </View>
        <View style={styles.cardMetaItem}>
          <Ionicons name="information-circle-outline" size={14} color="#64748B" />
          <Text style={styles.cardMetaText}>{student.admission_type || "—"}</Text>
        </View>
      </View>

      <View style={styles.cardActions}>
        <TouchableOpacity style={[styles.actionBtn, styles.actionView]} onPress={() => onView(student.student_id)}>
          <Ionicons name="eye-outline" size={16} color="#3A95AF" />
          <Text style={[styles.actionText, { color: "#3A95AF" }]}>View</Text>
        </TouchableOpacity>
        {canEdit && (
          <TouchableOpacity style={[styles.actionBtn, styles.actionEdit]} onPress={() => onEdit(student.student_id)}>
            <Ionicons name="create-outline" size={16} color="#1A4A3A" />
            <Text style={[styles.actionText, { color: "#1A4A3A" }]}>Edit</Text>
          </TouchableOpacity>
        )}
        {canDelete && (
          <TouchableOpacity style={[styles.actionBtn, styles.actionDelete]} onPress={() => onDelete(student)}>
            <Ionicons name="trash-outline" size={16} color="#C0381A" />
            <Text style={[styles.actionText, { color: "#C0381A" }]}>Delete</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const StudentRow = ({ student, onView, onEdit, onDelete, canEdit, canDelete }) => {
  const fullName = `${student.first_name} ${student.last_name}`;
  return (
    <View style={styles.row}>
      <View style={[styles.rowCell, styles.rowCellAvatar]}>
        <View style={[styles.rowAvatar, { backgroundColor: getAvatarBg(student.student_id) }]}>
          <Text style={styles.rowAvatarText}>{getInitials(fullName)}</Text>
        </View>
      </View>
      <View style={[styles.rowCell, styles.rowCellName]}>
        <Text style={styles.rowName}>{fullName}</Text>
      </View>
      <View style={[styles.rowCell, styles.rowCellAdm]}>
        <Text style={styles.rowText}>{student.admission_number}</Text>
      </View>
      <View style={[styles.rowCell, styles.rowCellClass]}>
        <Text style={styles.rowText}>{student.class_id || "—"}</Text>
      </View>
      <View style={[styles.rowCell, styles.rowCellSection]}>
        <Text style={styles.rowText}>{student.section_id || "—"}</Text>
      </View>
      <View style={[styles.rowCell, styles.rowCellContact]}>
        <Text style={styles.rowText}>{formatPhone(student.phone_number)}</Text>
      </View>
      <View style={[styles.rowCell, styles.rowCellActions]}>
        <TouchableOpacity style={[styles.rowAction, styles.rowActionView]} onPress={() => onView(student.student_id)}>
          <Ionicons name="eye-outline" size={16} color="#3A95AF" />
        </TouchableOpacity>
        {canEdit && (
          <TouchableOpacity style={[styles.rowAction, styles.rowActionEdit]} onPress={() => onEdit(student.student_id)}>
            <Ionicons name="create-outline" size={16} color="#1A4A3A" />
          </TouchableOpacity>
        )}
        {canDelete && (
          <TouchableOpacity style={[styles.rowAction, styles.rowActionDelete]} onPress={() => onDelete(student)}>
            <Ionicons name="trash-outline" size={16} color="#C0381A" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

// ─── Main Component ──────────────────────────────────────
export default function StudentsListScreen({ navigation }) {
  const { userData } = useContext(AuthContext);
  const schoolId = userData?.school_id || 1;

  const role = userData?.role || "ADMIN";
  const isTeacher = role === "TEACHER";
  const isPtiTeacher = userData?.is_pti_teacher || false;
  const isClassTeacher = isTeacher && !isPtiTeacher && Boolean(userData?.class_teacher_class_id);
  const permissions = userData?.permissions || {};

  // ─── Permission logic (mirroring React version) ──────────
  // For non‑teachers: use canEdit/canDelete from permissions (or default to true for admin)
  const canEdit = isTeacher
    ? Boolean(permissions.can_edit) // only if explicitly granted
    : true; // admins, office admins, clerks can edit by default (or use permissions if needed)

  const canDelete = isTeacher
    ? false // teachers never delete
    : Boolean(permissions.can_delete); // admins may have delete permission

  // ─── State ──────────────────────────────────────────────
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterClass, setFilterClass] = useState("");
  const [filterSection, setFilterSection] = useState("");
  const [filterAdmissionType, setFilterAdmissionType] = useState("");
  const [filterGender, setFilterGender] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [classes, setClasses] = useState([]);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);

  // ─── useMemo hooks ──────────────────────────────────────
  const uniqueClasses = useMemo(() => {
    if (classes.length > 0) {
      return classes.map(c => c.class_name).filter(Boolean).sort();
    }
    return [...new Set(students.map(s => s.class_id).filter(Boolean))].sort();
  }, [classes, students]);

  const availableSections = useMemo(() => {
    if (filterClass) {
      const cls = classes.find(c => String(c.class_name) === String(filterClass));
      return cls?.sections?.map(s => s.name).filter(Boolean) || [];
    }
    return [...new Set(students.map(s => s.section_id).filter(Boolean))].sort();
  }, [classes, filterClass, students]);

  // ─── API Calls ────────────────────────────────────────────
  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("school_id", schoolId);
      if (isClassTeacher && userData.class_teacher_class_id) {
        params.append("class_id", userData.class_teacher_class_id);
        if (userData.class_teacher_section_id) {
          params.append("section_id", userData.class_teacher_section_id);
        }
      }
      if (searchQuery) params.append("search", searchQuery);
      if (filterClass) params.append("class_id", filterClass);
      if (filterSection) params.append("section_id", filterSection);
      if (filterAdmissionType) params.append("admission_type", filterAdmissionType);
      if (filterGender) params.append("gender", filterGender);
      if (sortBy) params.append("sort_by", sortBy);
      params.append("page", page);
      params.append("limit", PAGE_SIZE);

      const url = `${API_URL}/students?${params.toString()}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch students");
      const data = await response.json();

      let studentsList = [];
      let total = 1;
      if (Array.isArray(data)) {
        studentsList = data;
        total = Math.ceil(studentsList.length / PAGE_SIZE);
      } else if (data.data && Array.isArray(data.data)) {
        studentsList = data.data;
        total = data.totalPages || 1;
      } else if (data.students && Array.isArray(data.students)) {
        studentsList = data.students;
      } else {
        studentsList = [];
      }
      setStudents(studentsList);
      setTotalPages(total);
    } catch (error) {
      console.error("Fetch error:", error);
      Alert.alert("Error", "Failed to load students.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [schoolId, page, searchQuery, filterClass, filterSection, filterAdmissionType, filterGender, sortBy, isClassTeacher, userData]);

  const fetchClasses = useCallback(async () => {
    try {
      const url = `${API_URL}/classes?school_id=${schoolId}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch classes");
      const data = await response.json();
      setClasses(data || []);
    } catch (error) {
      console.error("Error fetching classes:", error);
    }
  }, [schoolId]);

  // ─── Effects ──────────────────────────────────────────────
  useEffect(() => {
    fetchStudents();
    if (!isClassTeacher) {
      fetchClasses();
    }
  }, [fetchStudents, fetchClasses, isClassTeacher]);

  // ─── Handlers ─────────────────────────────────────────────
  const handleView = (id) => {
    navigation.navigate("ViewStudent", { studentId: id });
  };

  const handleEdit = (id) => {
    navigation.navigate("EditStudent", { studentId: id });
  };

  const handleDelete = (student) => {
    setStudentToDelete(student);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!studentToDelete) return;
    try {
      const response = await fetch(`${API_URL}/students/${studentToDelete.student_id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) throw new Error("Delete failed");
      Alert.alert("Success", "Student deleted successfully.");
      setDeleteModalVisible(false);
      setStudentToDelete(null);
      fetchStudents();
    } catch (error) {
      Alert.alert("Error", "Failed to delete student.");
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchStudents();
  };

  // ─── Render Item ──────────────────────────────────────────
  const renderItem = ({ item }) => {
    // Pass computed permissions to each item
    return isMobile ? (
      <StudentCard
        student={item}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
        canEdit={canEdit}
        canDelete={canDelete}
      />
    ) : (
      <StudentRow
        student={item}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
        canEdit={canEdit}
        canDelete={canDelete}
      />
    );
  };

  // ─── Loading State ────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#5BB8D4" />
        <Text style={styles.loadingText}>Loading students...</Text>
      </SafeAreaView>
    );
  }

  // ─── Main Render ──────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />

      {/* ─── Header ──────────────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
          <Ionicons name="menu" size={28} color="#0C1A22" />
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Students List</Text>
          <Text style={styles.headerSub}>{students.length} records found</Text>
        </View>
        {!isTeacher && (
          <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate("AddStudent")}>
            <Ionicons name="add" size={22} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      {/* ─── Search & Filters ────────────────────────────────── */}
      <View style={styles.searchSection}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#94A3B8" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search students..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#94A3B8"
          />
          <TouchableOpacity onPress={() => setShowFilters(!showFilters)} style={styles.filterToggle}>
            <Ionicons name="options-outline" size={20} color={showFilters ? "#5BB8D4" : "#94A3B8"} />
          </TouchableOpacity>
        </View>

        {showFilters && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll}>
            <View style={styles.filterRow}>
              <View style={styles.filterItem}>
                <Text style={styles.filterLabel}>Class</Text>
                <TouchableOpacity style={styles.filterDropdown} onPress={() => {
                  const options = ["All", ...uniqueClasses];
                  Alert.alert("Select Class", "", options.map(cls => ({
                    text: cls,
                    onPress: () => setFilterClass(cls === "All" ? "" : cls),
                  })).concat([{ text: "Cancel", style: "cancel" }]));
                }}>
                  <Text style={styles.filterText}>{filterClass || "All"}</Text>
                  <Ionicons name="chevron-down" size={16} color="#64748B" />
                </TouchableOpacity>
              </View>

              <View style={styles.filterItem}>
                <Text style={styles.filterLabel}>Section</Text>
                <TouchableOpacity style={styles.filterDropdown} onPress={() => {
                  const options = ["All", ...availableSections];
                  Alert.alert("Select Section", "", options.map(sec => ({
                    text: sec,
                    onPress: () => setFilterSection(sec === "All" ? "" : sec),
                  })).concat([{ text: "Cancel", style: "cancel" }]));
                }}>
                  <Text style={styles.filterText}>{filterSection || "All"}</Text>
                  <Ionicons name="chevron-down" size={16} color="#64748B" />
                </TouchableOpacity>
              </View>

              <View style={styles.filterItem}>
                <Text style={styles.filterLabel}>Type</Text>
                <TouchableOpacity style={styles.filterDropdown} onPress={() => {
                  const types = ["All", "Fresh", "Regular", "Re-Admission"];
                  Alert.alert("Select Type", "", types.map(type => ({
                    text: type,
                    onPress: () => setFilterAdmissionType(type === "All" ? "" : type),
                  })).concat([{ text: "Cancel", style: "cancel" }]));
                }}>
                  <Text style={styles.filterText}>{filterAdmissionType || "All"}</Text>
                  <Ionicons name="chevron-down" size={16} color="#64748B" />
                </TouchableOpacity>
              </View>

              <View style={styles.filterItem}>
                <Text style={styles.filterLabel}>Gender</Text>
                <TouchableOpacity style={styles.filterDropdown} onPress={() => {
                  const genders = ["All", "Male", "Female"];
                  Alert.alert("Select Gender", "", genders.map(g => ({
                    text: g,
                    onPress: () => setFilterGender(g === "All" ? "" : g),
                  })).concat([{ text: "Cancel", style: "cancel" }]));
                }}>
                  <Text style={styles.filterText}>{filterGender || "All"}</Text>
                  <Ionicons name="chevron-down" size={16} color="#64748B" />
                </TouchableOpacity>
              </View>

              <View style={styles.filterItem}>
                <Text style={styles.filterLabel}>Sort</Text>
                <TouchableOpacity style={styles.filterDropdown} onPress={() => {
                  const sorts = [
                    { label: "Default", value: "" },
                    { label: "Adm No ↑", value: "reg_asc" },
                    { label: "Adm No ↓", value: "reg_desc" },
                    { label: "Admission Date", value: "admission_date" },
                  ];
                  Alert.alert("Sort By", "", sorts.map(s => ({
                    text: s.label,
                    onPress: () => setSortBy(s.value),
                  })).concat([{ text: "Cancel", style: "cancel" }]));
                }}>
                  <Text style={styles.filterText}>
                    {sortBy === "reg_asc" ? "Adm ↑" :
                      sortBy === "reg_desc" ? "Adm ↓" :
                        sortBy === "admission_date" ? "Adm Date" : "Default"}
                  </Text>
                  <Ionicons name="chevron-down" size={16} color="#64748B" />
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        )}
      </View>

      {/* ─── List ────────────────────────────────────────────── */}
      <FlatList
        data={students}
        keyExtractor={(item) => String(item.student_id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No students found</Text>
            <Text style={styles.emptySub}>Try adjusting your filters or search</Text>
          </View>
        }
        ListFooterComponent={
          totalPages > 1 ? (
            <View style={styles.pagination}>
              <TouchableOpacity
                style={[styles.pageBtn, page === 1 && styles.pageBtnDisabled]}
                onPress={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
              </TouchableOpacity>
              <Text style={styles.pageText}>{page} / {totalPages}</Text>
              <TouchableOpacity
                style={[styles.pageBtn, page === totalPages && styles.pageBtnDisabled]}
                onPress={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
              </TouchableOpacity>
            </View>
          ) : null
        }
      />

      {/* ─── Delete Modal ────────────────────────────────────── */}
      <Modal visible={deleteModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Delete Student</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to delete {studentToDelete?.first_name} {studentToDelete?.last_name}? This action cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.modalCancel]} onPress={() => setDeleteModalVisible(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.modalDelete]} onPress={confirmDelete}>
                <Text style={styles.modalDeleteText}>Delete</Text>
              </TouchableOpacity>
            </View>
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
  loadingText: {
    marginTop: 16,
    color: "#6b7280",
    fontSize: 14,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  menuButton: {
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
  },
  headerSub: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },
  addButton: {
    backgroundColor: "#0C1A22",
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  searchSection: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    backgroundColor: "#fff",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 10,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#0C1A22",
    paddingHorizontal: 8,
    height: 44,
  },
  filterToggle: {
    paddingHorizontal: 6,
  },

  filtersScroll: {
    marginTop: 8,
  },
  filterRow: {
    flexDirection: "row",
    gap: 10,
    paddingBottom: 4,
  },
  filterItem: {
    minWidth: 80,
  },
  filterLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  filterDropdown: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    minHeight: 32,
  },
  filterText: {
    fontSize: 13,
    color: "#0C1A22",
  },

  listContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 20,
  },

  // ── Card ──────────────────────────────────────────────────
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOpacity: 0.02,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  cardAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  cardAvatarText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  cardInfo: {
    flex: 1,
  },
  cardName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0C1A22",
  },
  cardAdmission: {
    fontSize: 12,
    color: "#64748B",
  },
  cardClassChip: {
    backgroundColor: "rgba(91,184,212,0.15)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  cardClassText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1B3A50",
  },
  cardMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: 8,
  },
  cardMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  cardMetaText: {
    fontSize: 12,
    color: "#64748B",
  },
  cardActions: {
    flexDirection: "row",
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 8,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  actionView: {
    backgroundColor: "rgba(91,184,212,0.12)",
  },
  actionEdit: {
    backgroundColor: "rgba(26,74,58,0.10)",
  },
  actionDelete: {
    backgroundColor: "rgba(192,56,26,0.10)",
  },
  actionText: {
    fontSize: 12,
    fontWeight: "600",
  },

  // ── Row (tablet/desktop) ────────────────────────────────
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  rowCell: {
    justifyContent: "center",
  },
  rowCellAvatar: {
    width: 40,
  },
  rowCellName: {
    flex: 2,
  },
  rowCellAdm: {
    flex: 1.2,
  },
  rowCellClass: {
    flex: 0.8,
  },
  rowCellSection: {
    flex: 0.8,
  },
  rowCellContact: {
    flex: 1.2,
  },
  rowCellActions: {
    flex: 1.2,
    flexDirection: "row",
    gap: 6,
  },
  rowAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  rowAvatarText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 12,
  },
  rowName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C1A22",
  },
  rowText: {
    fontSize: 13,
    color: "#475569",
  },
  rowAction: {
    width: 28,
    height: 28,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  rowActionView: {
    backgroundColor: "rgba(91,184,212,0.12)",
  },
  rowActionEdit: {
    backgroundColor: "rgba(26,74,58,0.10)",
  },
  rowActionDelete: {
    backgroundColor: "rgba(192,56,26,0.10)",
  },

  // ── Empty State ──────────────────────────────────────────
  emptyState: {
    alignItems: "center",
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
    color: "#94A3B8",
    marginTop: 4,
  },

  // ── Pagination ──────────────────────────────────────────
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginTop: 8,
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

  // ── Modal ──────────────────────────────────────────────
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
    padding: 24,
    width: width - 48,
    maxWidth: 400,
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 8,
  },
  modalMessage: {
    fontSize: 14,
    color: "#475569",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
  },
  modalButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 80,
    alignItems: "center",
  },
  modalCancel: {
    backgroundColor: "#F1F5F9",
  },
  modalCancelText: {
    color: "#475569",
    fontWeight: "600",
  },
  modalDelete: {
    backgroundColor: "#C0381A",
  },
  modalDeleteText: {
    color: "#fff",
    fontWeight: "600",
  },
});

