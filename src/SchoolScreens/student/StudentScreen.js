
// ====================== dynamic student list screen =======

// // screens/student/StudentListScreen.js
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
//   Platform,
// } from "react-native";
// import { Ionicons, MaterialIcons } from "@expo/vector-icons";
// import { useFocusEffect } from "@react-navigation/native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { API_URL } from "@env";

// const { width } = Dimensions.get("window");
// const PAGE_SIZE = 10;

// // ─── Helpers ──────────────────────────────────────────────
// const getInitials = (firstName, lastName) => {
//   if (!firstName) return "?";
//   return (firstName[0] + (lastName ? lastName[0] : "")).toUpperCase();
// };

// const formatDate = (dateStr) => {
//   if (!dateStr) return "--";
//   const d = new Date(dateStr);
//   return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
// };

// const fmtINR = (amount) => {
//   const n = parseFloat(amount || 0);
//   if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
//   if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
//   if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
//   return `₹${n.toLocaleString("en-IN")}`;
// };

// // ─── Main Component ──────────────────────────────────────
// export default function StudentListScreen({ navigation, route }) {
//   // Get schoolId from route params
//   const schoolId = route?.params?.schoolId || route?.params?.params?.schoolId || 1;

//   // ─── State ──────────────────────────────────────────────
//   const [students, setStudents] = useState([]);
//   const [filteredStudents, setFilteredStudents] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [classFilter, setClassFilter] = useState("");
//   const [sectionFilter, setSectionFilter] = useState("");
//   const [admissionTypeFilter, setAdmissionTypeFilter] = useState("");
//   const [genderFilter, setGenderFilter] = useState("");
//   const [sortBy, setSortBy] = useState("");
//   const [classes, setClasses] = useState([]);
//   const [feeStatus, setFeeStatus] = useState({});
//   const [page, setPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);
//   const [showFilters, setShowFilters] = useState(false);

//   // Action modals
//   const [deleteModalVisible, setDeleteModalVisible] = useState(false);
//   const [studentToDelete, setStudentToDelete] = useState(null);
//   const [demoteModalVisible, setDemoteModalVisible] = useState(false);
//   const [studentToDemote, setStudentToDemote] = useState(null);
//   const [promoteModalVisible, setPromoteModalVisible] = useState(false);
//   const [studentToPromote, setStudentToPromote] = useState(null);

//   // ─── Fetch Students ─────────────────────────────────────
//   const fetchStudents = useCallback(async () => {
//     setLoading(true);
//     try {
//       const url = `${API_URL}/students?school_id=${schoolId}`;
//       const response = await fetch(url);
//       const data = await response.json();
//       setStudents(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load students.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [schoolId]);

//   // Fetch classes for filters
//   const fetchClasses = useCallback(async () => {
//     try {
//       const response = await fetch(`${API_URL}/classes?school_id=${schoolId}`);
//       const data = await response.json();
//       setClasses(Array.isArray(data) ? data : []);
//     } catch (error) {
//       console.error("Failed to load classes:", error);
//     }
//   }, [schoolId]);

//   // Fetch fee status
//   const fetchFeeStatus = useCallback(async () => {
//     try {
//       const response = await fetch(`${API_URL}/receipts/fee-status?school_id=${schoolId}`);
//       const data = await response.json();
//       setFeeStatus(data || {});
//     } catch (error) {
//       console.error("Failed to load fee status:", error);
//     }
//   }, [schoolId]);

//   useFocusEffect(
//     useCallback(() => {
//       fetchStudents();
//       fetchClasses();
//       fetchFeeStatus();
//     }, [fetchStudents, fetchClasses, fetchFeeStatus])
//   );

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchStudents();
//     fetchClasses();
//     fetchFeeStatus();
//   };

//   // ─── Filtering and Pagination ──────────────────────────
//   const uniqueClasses = useMemo(() => {
//     const classNames = classes.length > 0
//       ? classes.map((c) => c.class_name)
//       : [...new Set(students.map((s) => s.class_id).filter(Boolean))];
//     return classNames.sort((a, b) => {
//       const numA = parseInt(a),
//         numB = parseInt(b);
//       if (isNaN(numA) && isNaN(numB)) return a.localeCompare(b);
//       if (isNaN(numA)) return -1;
//       if (isNaN(numB)) return 1;
//       return numA - numB;
//     });
//   }, [classes, students]);

//   const availableSections = useMemo(() => {
//     const found = classes.find((c) => String(c.class_name) === String(classFilter));
//     return found?.sections?.map((s) => s.name).filter(Boolean) || [];
//   }, [classes, classFilter]);

//   const uniqueSections = useMemo(() => {
//     return availableSections.length > 0
//       ? availableSections
//       : [...new Set(students.map((s) => s.section_id).filter(Boolean))].sort();
//   }, [availableSections, students]);

//   useEffect(() => {
//     let filtered = students.filter((s) => s.status !== "inactive");

//     // Search
//     if (searchQuery.trim()) {
//       const q = searchQuery.toLowerCase().trim();
//       filtered = filtered.filter(
//         (s) =>
//           (s.first_name && s.first_name.toLowerCase().includes(q)) ||
//           (s.last_name && s.last_name.toLowerCase().includes(q)) ||
//           (s.admission_number && s.admission_number.toLowerCase().includes(q)) ||
//           (s.phone_number && s.phone_number.includes(q)) ||
//           (s.email && s.email.toLowerCase().includes(q)) ||
//           (s.roll_number && s.roll_number.toLowerCase().includes(q))
//       );
//     }

//     // Class filter
//     if (classFilter) {
//       filtered = filtered.filter((s) => String(s.class_id) === String(classFilter));
//     }

//     // Section filter
//     if (sectionFilter) {
//       filtered = filtered.filter((s) => String(s.section_id) === String(sectionFilter));
//     }

//     // Admission Type filter
//     if (admissionTypeFilter) {
//       filtered = filtered.filter((s) => String(s.admission_type || "").toLowerCase() === admissionTypeFilter.toLowerCase());
//     }

//     // Gender filter
//     if (genderFilter) {
//       filtered = filtered.filter((s) => String(s.gender || "").toLowerCase() === genderFilter.toLowerCase());
//     }

//     // Sorting
//     if (sortBy === "reg_asc") {
//       filtered = [...filtered].sort((a, b) => {
//         const ra = parseInt(String(a.admission_number || "").replace(/\D/g, "")) || 99999;
//         const rb = parseInt(String(b.admission_number || "").replace(/\D/g, "")) || 99999;
//         return ra - rb;
//       });
//     } else if (sortBy === "reg_desc") {
//       filtered = [...filtered].sort((a, b) => {
//         const ra = parseInt(String(a.admission_number || "").replace(/\D/g, "")) || 0;
//         const rb = parseInt(String(b.admission_number || "").replace(/\D/g, "")) || 0;
//         return rb - ra;
//       });
//     } else if (sortBy === "admission_date") {
//       filtered = [...filtered].sort((a, b) => {
//         const da = a.admission_date ? new Date(a.admission_date).getTime() : 0;
//         const db = b.admission_date ? new Date(b.admission_date).getTime() : 0;
//         return db - da;
//       });
//     } else {
//       // Default sort: class → section → roll number
//       const classRank = (cls) => {
//         if (!cls) return 999;
//         const c = String(cls).trim();
//         if (c === "Nursery") return 1;
//         if (c === "JR KG") return 2;
//         if (c === "SR KG") return 3;
//         const n = parseInt(c);
//         return isNaN(n) ? 999 : 3 + n;
//       };
//       filtered = [...filtered].sort((a, b) => {
//         const classA = classRank(a.class_id);
//         const classB = classRank(b.class_id);
//         if (classA !== classB) return classA - classB;
//         const secA = String(a.section_id || "");
//         const secB = String(b.section_id || "");
//         if (secA !== secB) return secA.localeCompare(secB);
//         const rollA = parseInt(String(a.roll_number || "").replace(/\D/g, "")) || 99999;
//         const rollB = parseInt(String(b.roll_number || "").replace(/\D/g, "")) || 99999;
//         return rollA - rollB;
//       });
//     }

//     // Paginate
//     const total = filtered.length;
//     const pages = Math.ceil(total / PAGE_SIZE);
//     setTotalPages(pages);
//     if (page > pages) setPage(1);
//     const start = (page - 1) * PAGE_SIZE;
//     const end = start + PAGE_SIZE;
//     setFilteredStudents(filtered.slice(start, end));
//   }, [students, searchQuery, classFilter, sectionFilter, admissionTypeFilter, genderFilter, sortBy, page]);

//   // Reset page when filters change
//   useEffect(() => {
//     setPage(1);
//   }, [searchQuery, classFilter, sectionFilter, admissionTypeFilter, genderFilter, sortBy]);

//   // ─── Handlers ────────────────────────────────────────────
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
//       const response = await fetch(
//         `${API_URL}/students/${studentToDelete.student_id}`,
//         { method: "DELETE" }
//       );
//       if (!response.ok) throw new Error("Delete failed");
//       Alert.alert("Success", "Student deleted.");
//       setDeleteModalVisible(false);
//       setStudentToDelete(null);
//       fetchStudents();
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete student.");
//     }
//   };

//   const handleDemote = (student) => {
//     if (!student.last_class) {
//       Alert.alert("Info", "No previous class to demote to.");
//       return;
//     }
//     setStudentToDemote(student);
//     setDemoteModalVisible(true);
//   };

//   const confirmDemote = async () => {
//     if (!studentToDemote) return;
//     try {
//       const response = await fetch(
//         `${API_URL}/students/${studentToDemote.student_id}/demote`,
//         { method: "PUT" }
//       );
//       if (!response.ok) throw new Error("Demote failed");
//       Alert.alert("Success", "Student demoted.");
//       setDemoteModalVisible(false);
//       setStudentToDemote(null);
//       fetchStudents();
//     } catch (error) {
//       Alert.alert("Error", "Failed to demote student.");
//     }
//   };

//   const handlePromote = (student) => {
//     if (!student.demoted_from_class) {
//       Alert.alert("Info", "Student is not currently demoted.");
//       return;
//     }
//     setStudentToPromote(student);
//     setPromoteModalVisible(true);
//   };

//   const confirmPromote = async () => {
//     if (!studentToPromote) return;
//     try {
//       const response = await fetch(
//         `${API_URL}/students/${studentToPromote.student_id}/promote`,
//         { method: "PUT" }
//       );
//       if (!response.ok) throw new Error("Promote failed");
//       Alert.alert("Success", "Student promoted.");
//       setPromoteModalVisible(false);
//       setStudentToPromote(null);
//       fetchStudents();
//     } catch (error) {
//       Alert.alert("Error", "Failed to promote student.");
//     }
//   };

//   // ─── Render Item ────────────────────────────────────────
//   const renderStudent = ({ item: student }) => {
//     const fullName = `${student.first_name || ""} ${student.last_name || ""}`.trim() || "Unknown";
//     const hasPending = parseFloat(student.previous_year_pending || 0) > 0;
//     const isDemoted = student.is_demoted;
//     const feeStatusItem = feeStatus[student.student_id];
//     const isPaid = feeStatusItem?.fully_paid;

//     return (
//       <View style={styles.card}>
//         <View style={styles.cardHeader}>
//           <View style={styles.avatarContainer}>
//             <View style={styles.avatar}>
//               <Text style={styles.avatarText}>{getInitials(student.first_name, student.last_name)}</Text>
//             </View>
//           </View>
//           <View style={styles.infoContainer}>
//             <View style={styles.nameRow}>
//               <Text style={styles.name}>{fullName}</Text>
//               {isPaid && (
//                 <View style={styles.paidChip}>
//                   <Text style={styles.paidChipText}>Paid</Text>
//                 </View>
//               )}
//               {isDemoted && (
//                 <View style={styles.demotedChip}>
//                   <Text style={styles.demotedChipText}>Demoted</Text>
//                 </View>
//               )}
//             </View>
//             <Text style={styles.admissionNo}>Adm: {student.admission_number || "N/A"}</Text>
//           </View>
//           <View style={styles.chipContainer}>
//             {student.class_id && (
//               <View style={styles.classChip}>
//                 <Text style={styles.chipText}>{student.class_id}</Text>
//               </View>
//             )}
//           </View>
//         </View>

//         {hasPending && (
//           <View style={styles.pendingBanner}>
//             <Text style={styles.pendingText}>
//               ₹{student.previous_year_pending} pending fee from previous year
//             </Text>
//           </View>
//         )}

//         <View style={styles.detailsRow}>
//           <View style={styles.detailItem}>
//             <Ionicons name="school-outline" size={14} color="#64748B" />
//             <Text style={styles.detailText}>
//               Class: {student.class_id || "—"} {student.section_id ? `(${student.section_id})` : ""}
//             </Text>
//           </View>
//           {student.phone_number && (
//             <View style={styles.detailItem}>
//               <Ionicons name="call-outline" size={14} color="#64748B" />
//               <Text style={styles.detailText}>{student.phone_number}</Text>
//             </View>
//           )}
//           {student.admission_type && (
//             <View style={styles.detailItem}>
//               <Ionicons name="document-text-outline" size={14} color="#64748B" />
//               <Text style={styles.detailText}>{student.admission_type}</Text>
//             </View>
//           )}
//         </View>

//         <View style={styles.actionRow}>
//           <TouchableOpacity style={styles.actionButton} onPress={() => handleView(student.student_id)}>
//             <Ionicons name="eye-outline" size={18} color="#3A95AF" />
//             <Text style={[styles.actionText, { color: "#3A95AF" }]}>View</Text>
//           </TouchableOpacity>
//           <TouchableOpacity style={styles.actionButton} onPress={() => handleEdit(student.student_id)}>
//             <Ionicons name="create-outline" size={18} color="#1A4A3A" />
//             <Text style={[styles.actionText, { color: "#1A4A3A" }]}>Edit</Text>
//           </TouchableOpacity>
//           {isDemoted && (
//             <TouchableOpacity style={styles.actionButton} onPress={() => handlePromote(student)}>
//               <Ionicons name="arrow-up-outline" size={18} color="#1A4A3A" />
//               <Text style={[styles.actionText, { color: "#1A4A3A" }]}>Promote</Text>
//             </TouchableOpacity>
//           )}
//           {student.last_class && !isDemoted && (
//             <TouchableOpacity style={styles.actionButton} onPress={() => handleDemote(student)}>
//               <Ionicons name="arrow-down-outline" size={18} color="#7A6400" />
//               <Text style={[styles.actionText, { color: "#7A6400" }]}>Demote</Text>
//             </TouchableOpacity>
//           )}
//           <TouchableOpacity style={styles.actionButton} onPress={() => handleDelete(student)}>
//             <Ionicons name="trash-outline" size={18} color="#C0381A" />
//             <Text style={[styles.actionText, { color: "#C0381A" }]}>Delete</Text>
//           </TouchableOpacity>
//         </View>
//       </View>
//     );
//   };

//   // ─── Render ─────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#355070" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading students...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         <View style={styles.headerLeft}>
//           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={26} color="#111827" />
//           </TouchableOpacity>
//           <View style={styles.headerIcon}>
//             <Ionicons name="school" size={22} color="#fff" />
//           </View>
//           <View>
//             <Text style={styles.headerTitle}>Students List</Text>
//             <Text style={styles.headerSub}>{filteredStudents.length} records found</Text>
//           </View>
//         </View>
//         <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate("AddStudent")}>
//           <Ionicons name="add" size={22} color="#fff" />
//         </TouchableOpacity>
//       </View>

//       {/* Search and Filters */}
//       <View style={styles.searchContainer}>
//         <View style={styles.searchBox}>
//           <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
//           <TextInput
//             style={styles.searchInput}
//             placeholder="Search students..."
//             value={searchQuery}
//             onChangeText={setSearchQuery}
//             placeholderTextColor="#9ca3af"
//           />
//         </View>
//         <TouchableOpacity style={styles.filterToggle} onPress={() => setShowFilters(!showFilters)}>
//           <Ionicons name="options" size={20} color={showFilters ? "#3A95AF" : "#6b7280"} />
//         </TouchableOpacity>
//       </View>

//       {showFilters && (
//         <ScrollView style={styles.filterRow} horizontal={false} showsVerticalScrollIndicator={false}>
//           <View style={styles.filterItem}>
//             <Text style={styles.filterLabel}>Class</Text>
//             <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
//               <TouchableOpacity
//                 style={[styles.filterChip, !classFilter && styles.filterChipActive]}
//                 onPress={() => setClassFilter("")}
//               >
//                 <Text style={[styles.filterChipText, !classFilter && styles.filterChipTextActive]}>All</Text>
//               </TouchableOpacity>
//               {uniqueClasses.map((cls) => (
//                 <TouchableOpacity
//                   key={cls}
//                   style={[styles.filterChip, cls === classFilter && styles.filterChipActive]}
//                   onPress={() => setClassFilter(cls)}
//                 >
//                   <Text style={[styles.filterChipText, cls === classFilter && styles.filterChipTextActive]}>
//                     {cls}
//                   </Text>
//                 </TouchableOpacity>
//               ))}
//             </ScrollView>
//           </View>

//           <View style={styles.filterItem}>
//             <Text style={styles.filterLabel}>Section</Text>
//             <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
//               <TouchableOpacity
//                 style={[styles.filterChip, !sectionFilter && styles.filterChipActive]}
//                 onPress={() => setSectionFilter("")}
//               >
//                 <Text style={[styles.filterChipText, !sectionFilter && styles.filterChipTextActive]}>All</Text>
//               </TouchableOpacity>
//               {uniqueSections.map((sec) => (
//                 <TouchableOpacity
//                   key={sec}
//                   style={[styles.filterChip, sec === sectionFilter && styles.filterChipActive]}
//                   onPress={() => setSectionFilter(sec)}
//                 >
//                   <Text style={[styles.filterChipText, sec === sectionFilter && styles.filterChipTextActive]}>
//                     {sec}
//                   </Text>
//                 </TouchableOpacity>
//               ))}
//             </ScrollView>
//           </View>

//           <View style={styles.filterItem}>
//             <Text style={styles.filterLabel}>Admission Type</Text>
//             <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
//               <TouchableOpacity
//                 style={[styles.filterChip, !admissionTypeFilter && styles.filterChipActive]}
//                 onPress={() => setAdmissionTypeFilter("")}
//               >
//                 <Text style={[styles.filterChipText, !admissionTypeFilter && styles.filterChipTextActive]}>All</Text>
//               </TouchableOpacity>
//               {["Fresh", "Regular", "Re-Admission"].map((type) => (
//                 <TouchableOpacity
//                   key={type}
//                   style={[styles.filterChip, type === admissionTypeFilter && styles.filterChipActive]}
//                   onPress={() => setAdmissionTypeFilter(type)}
//                 >
//                   <Text style={[styles.filterChipText, type === admissionTypeFilter && styles.filterChipTextActive]}>
//                     {type}
//                   </Text>
//                 </TouchableOpacity>
//               ))}
//             </ScrollView>
//           </View>

//           <View style={styles.filterItem}>
//             <Text style={styles.filterLabel}>Gender</Text>
//             <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
//               <TouchableOpacity
//                 style={[styles.filterChip, !genderFilter && styles.filterChipActive]}
//                 onPress={() => setGenderFilter("")}
//               >
//                 <Text style={[styles.filterChipText, !genderFilter && styles.filterChipTextActive]}>All</Text>
//               </TouchableOpacity>
//               {["Male", "Female"].map((gender) => (
//                 <TouchableOpacity
//                   key={gender}
//                   style={[styles.filterChip, gender === genderFilter && styles.filterChipActive]}
//                   onPress={() => setGenderFilter(gender)}
//                 >
//                   <Text style={[styles.filterChipText, gender === genderFilter && styles.filterChipTextActive]}>
//                     {gender}
//                   </Text>
//                 </TouchableOpacity>
//               ))}
//             </ScrollView>
//           </View>

//           <View style={styles.filterItem}>
//             <Text style={styles.filterLabel}>Sort By</Text>
//             <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
//               <TouchableOpacity
//                 style={[styles.filterChip, !sortBy && styles.filterChipActive]}
//                 onPress={() => setSortBy("")}
//               >
//                 <Text style={[styles.filterChipText, !sortBy && styles.filterChipTextActive]}>Default</Text>
//               </TouchableOpacity>
//               {[
//                 { key: "reg_asc", label: "Adm. No ↑" },
//                 { key: "reg_desc", label: "Adm. No ↓" },
//                 { key: "admission_date", label: "Adm. Date" },
//               ].map((item) => (
//                 <TouchableOpacity
//                   key={item.key}
//                   style={[styles.filterChip, item.key === sortBy && styles.filterChipActive]}
//                   onPress={() => setSortBy(item.key)}
//                 >
//                   <Text style={[styles.filterChipText, item.key === sortBy && styles.filterChipTextActive]}>
//                     {item.label}
//                   </Text>
//                 </TouchableOpacity>
//               ))}
//             </ScrollView>
//           </View>
//         </ScrollView>
//       )}

//       {/* List */}
//       {filteredStudents.length === 0 ? (
//         <View style={styles.emptyState}>
//           <Ionicons name="people-outline" size={48} color="#CBD5E1" />
//           <Text style={styles.emptyTitle}>No students found</Text>
//           <Text style={styles.emptySub}>Try adjusting your search or filters.</Text>
//         </View>
//       ) : (
//         <FlatList
//           data={filteredStudents}
//           keyExtractor={(item) => String(item.student_id)}
//           renderItem={renderStudent}
//           contentContainerStyle={styles.listContent}
//           refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//           showsVerticalScrollIndicator={false}
//         />
//       )}

//       {/* Pagination */}
//       {totalPages > 1 && (
//         <View style={styles.pagination}>
//           <TouchableOpacity
//             style={[styles.pageButton, page === 1 && styles.pageButtonDisabled]}
//             onPress={() => setPage(page - 1)}
//             disabled={page === 1}
//           >
//             <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
//           </TouchableOpacity>
//           <Text style={styles.pageText}>
//             {page} / {totalPages}
//           </Text>
//           <TouchableOpacity
//             style={[styles.pageButton, page === totalPages && styles.pageButtonDisabled]}
//             onPress={() => setPage(page + 1)}
//             disabled={page === totalPages}
//           >
//             <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
//           </TouchableOpacity>
//         </View>
//       )}

//       {/* ─── Delete Confirmation Modal ────────────────────── */}
//       <Modal visible={deleteModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Delete Student</Text>
//             <Text style={styles.modalMessage}>
//               Are you sure you want to delete {studentToDelete?.first_name} {studentToDelete?.last_name}? This cannot be undone.
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => {
//                   setDeleteModalVisible(false);
//                   setStudentToDelete(null);
//                 }}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.deleteButton]}
//                 onPress={confirmDelete}
//               >
//                 <Text style={styles.deleteButtonText}>Delete</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Demote Confirmation Modal ────────────────────── */}
//       <Modal visible={demoteModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Demote Student</Text>
//             <Text style={styles.modalMessage}>
//               Demote {studentToDemote?.first_name} {studentToDemote?.last_name} from{" "}
//               {studentToDemote?.class_id}{studentToDemote?.section_id ? ` – ${studentToDemote.section_id}` : ""} back to{" "}
//               {studentToDemote?.last_class}{studentToDemote?.last_section ? ` – ${studentToDemote.last_section}` : ""}?
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => {
//                   setDemoteModalVisible(false);
//                   setStudentToDemote(null);
//                 }}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.demoteButton]}
//                 onPress={confirmDemote}
//               >
//                 <Text style={styles.deleteButtonText}>Demote</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Promote Confirmation Modal ────────────────────── */}
//       <Modal visible={promoteModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Promote Student</Text>
//             <Text style={styles.modalMessage}>
//               Promote {studentToPromote?.first_name} {studentToPromote?.last_name} from{" "}
//               {studentToPromote?.class_id}{studentToPromote?.section_id ? ` – ${studentToPromote.section_id}` : ""} back to{" "}
//               {studentToPromote?.demoted_from_class}{studentToPromote?.demoted_from_section ? ` – ${studentToPromote.demoted_from_section}` : ""}?
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => {
//                   setPromoteModalVisible(false);
//                   setStudentToPromote(null);
//                 }}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.promoteButton]}
//                 onPress={confirmPromote}
//               >
//                 <Text style={styles.deleteButtonText}>Promote</Text>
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
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   header: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   headerLeft: {
//     flexDirection: "row",
//     alignItems: "center",
//     flex: 1,
//   },
//   backButton: {
//     marginRight: 10,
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
//   addButton: {
//     backgroundColor: "#0C1A22",
//     width: 40,
//     height: 40,
//     borderRadius: 10,
//     justifyContent: "center",
//     alignItems: "center",
//   },

//   searchContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: "#fff",
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   searchBox: {
//     flex: 1,
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F8FAFC",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     height: 40,
//     marginRight: 8,
//   },
//   searchIcon: {
//     marginRight: 8,
//   },
//   searchInput: {
//     flex: 1,
//     fontSize: 14,
//     color: "#111827",
//   },
//   filterToggle: {
//     width: 40,
//     height: 40,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "#fff",
//   },

//   filterRow: {
//     backgroundColor: "#fff",
//     paddingHorizontal: 16,
//     paddingBottom: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//     maxHeight: 280,
//   },
//   filterItem: {
//     marginBottom: 8,
//   },
//   filterLabel: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#475569",
//     marginBottom: 4,
//   },
//   chipScroll: {
//     flexDirection: "row",
//   },
//   filterChip: {
//     paddingHorizontal: 12,
//     paddingVertical: 4,
//     borderRadius: 16,
//     backgroundColor: "#F1F5F9",
//     marginRight: 6,
//   },
//   filterChipActive: {
//     backgroundColor: "#0C1A22",
//   },
//   filterChipText: {
//     fontSize: 12,
//     color: "#475569",
//   },
//   filterChipTextActive: {
//     color: "#fff",
//   },

//   listContent: {
//     padding: 16,
//     paddingBottom: 80,
//   },

//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 14,
//     marginBottom: 12,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   cardHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   avatarContainer: {
//     marginRight: 10,
//   },
//   avatar: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     backgroundColor: "#5BB8D4",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   avatarText: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: 16,
//   },
//   infoContainer: {
//     flex: 1,
//   },
//   nameRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     flexWrap: "wrap",
//     gap: 4,
//   },
//   name: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   paidChip: {
//     backgroundColor: "rgba(26,74,58,0.12)",
//     paddingHorizontal: 6,
//     paddingVertical: 2,
//     borderRadius: 8,
//   },
//   paidChipText: {
//     fontSize: 9,
//     fontWeight: "700",
//     color: "#1A4A3A",
//   },
//   demotedChip: {
//     backgroundColor: "rgba(245,216,0,0.20)",
//     paddingHorizontal: 6,
//     paddingVertical: 2,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "rgba(201,168,0,0.40)",
//   },
//   demotedChipText: {
//     fontSize: 9,
//     fontWeight: "700",
//     color: "#7A6400",
//   },
//   admissionNo: {
//     fontSize: 12,
//     color: "#64748B",
//     marginTop: 2,
//   },
//   chipContainer: {
//     flexDirection: "row",
//     gap: 4,
//   },
//   classChip: {
//     backgroundColor: "rgba(91,184,212,0.15)",
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: "rgba(91,184,212,0.30)",
//   },
//   chipText: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#1B3A50",
//   },

//   pendingBanner: {
//     backgroundColor: "rgba(192,56,26,0.08)",
//     borderWidth: 1,
//     borderColor: "rgba(192,56,26,0.15)",
//     borderRadius: 6,
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     marginTop: 8,
//   },
//   pendingText: {
//     fontSize: 12,
//     color: "#C0381A",
//     fontWeight: "600",
//   },

//   detailsRow: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     marginTop: 8,
//     gap: 12,
//   },
//   detailItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//   },
//   detailText: {
//     fontSize: 12,
//     color: "#64748B",
//   },

//   actionRow: {
//     flexDirection: "row",
//     justifyContent: "space-around",
//     marginTop: 12,
//     borderTopWidth: 1,
//     borderTopColor: "#F1F5F9",
//     paddingTop: 10,
//   },
//   actionButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//   },
//   actionText: {
//     fontSize: 12,
//     fontWeight: "600",
//   },

//   emptyState: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     paddingHorizontal: 40,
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

//   pagination: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     paddingVertical: 12,
//     backgroundColor: "#fff",
//     borderTopWidth: 1,
//     borderTopColor: "#E2E8F0",
//     gap: 16,
//   },
//   pageButton: {
//     width: 36,
//     height: 36,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   pageButtonDisabled: {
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
//   modalContainer: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 24,
//     width: width - 48,
//     maxWidth: 400,
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 12,
//   },
//   modalMessage: {
//     fontSize: 15,
//     color: "#475569",
//     marginBottom: 20,
//     lineHeight: 22,
//   },
//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 12,
//   },
//   modalButton: {
//     paddingHorizontal: 20,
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
//   deleteButton: {
//     backgroundColor: "#C0381A",
//   },
//   demoteButton: {
//     backgroundColor: "#C9A800",
//   },
//   promoteButton: {
//     backgroundColor: "#1A4A3A",
//   },
//   deleteButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
// });



// ============ ui fixed code excel point =============



// screens/student/StudentListScreen.js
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
  ScrollView,
  Dimensions,
  Platform,
} from "react-native";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");
const PAGE_SIZE = 10;

// ─── Helpers ──────────────────────────────────────────────
const getInitials = (firstName, lastName) => {
  if (!firstName) return "?";
  return (firstName[0] + (lastName ? lastName[0] : "")).toUpperCase();
};

const formatDate = (dateStr) => {
  if (!dateStr) return "--";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const fmtINR = (amount) => {
  const n = parseFloat(amount || 0);
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n.toLocaleString("en-IN")}`;
};

// ─── Main Component ──────────────────────────────────────
export default function StudentListScreen({ navigation, route }) {
  // Get schoolId from route params
  const schoolId = route?.params?.schoolId || route?.params?.params?.schoolId || 1;
  const { userData } = useContext(AuthContext);

  // ─── Permission logic (mirroring React version) ──────────
  const isTeacher = userData?.role === "TEACHER";
  const permissions = userData?.permissions || {};

  // For non‑teachers: allow edit by default (admins, office admins, clerks)
  // For teachers: only if permissions.can_edit is true
  const canEdit = isTeacher ? !!permissions.can_edit : true;
  // Delete is only allowed if permissions.can_delete is true (non‑teachers only)
  const canDelete = isTeacher ? false : !!permissions.can_delete;
  // Demote/Promote: only non‑teachers
  const canDemotePromote = !isTeacher;

  // ─── State ──────────────────────────────────────────────
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [sectionFilter, setSectionFilter] = useState("");
  const [admissionTypeFilter, setAdmissionTypeFilter] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [classes, setClasses] = useState([]);
  const [feeStatus, setFeeStatus] = useState({});
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showFilters, setShowFilters] = useState(false);

  // Action modals
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [demoteModalVisible, setDemoteModalVisible] = useState(false);
  const [studentToDemote, setStudentToDemote] = useState(null);
  const [promoteModalVisible, setPromoteModalVisible] = useState(false);
  const [studentToPromote, setStudentToPromote] = useState(null);

  // ─── Fetch Students ─────────────────────────────────────
  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const url = `${API_URL}/students?school_id=${schoolId}`;
      const response = await fetch(url);
      const data = await response.json();
      setStudents(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("Error", "Failed to load students.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [schoolId]);

  // Fetch classes for filters
  const fetchClasses = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/classes?school_id=${schoolId}`);
      const data = await response.json();
      setClasses(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load classes:", error);
    }
  }, [schoolId]);

  // Fetch fee status
  const fetchFeeStatus = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/receipts/fee-status?school_id=${schoolId}`);
      const data = await response.json();
      setFeeStatus(data || {});
    } catch (error) {
      console.error("Failed to load fee status:", error);
    }
  }, [schoolId]);

  useFocusEffect(
    useCallback(() => {
      fetchStudents();
      fetchClasses();
      fetchFeeStatus();
    }, [fetchStudents, fetchClasses, fetchFeeStatus])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchStudents();
    fetchClasses();
    fetchFeeStatus();
  };

  // ─── Filtering and Pagination ──────────────────────────
  const uniqueClasses = useMemo(() => {
    const classNames = classes.length > 0
      ? classes.map((c) => c.class_name)
      : [...new Set(students.map((s) => s.class_id).filter(Boolean))];
    return classNames.sort((a, b) => {
      const numA = parseInt(a),
        numB = parseInt(b);
      if (isNaN(numA) && isNaN(numB)) return a.localeCompare(b);
      if (isNaN(numA)) return -1;
      if (isNaN(numB)) return 1;
      return numA - numB;
    });
  }, [classes, students]);

  const availableSections = useMemo(() => {
    const found = classes.find((c) => String(c.class_name) === String(classFilter));
    return found?.sections?.map((s) => s.name).filter(Boolean) || [];
  }, [classes, classFilter]);

  const uniqueSections = useMemo(() => {
    return availableSections.length > 0
      ? availableSections
      : [...new Set(students.map((s) => s.section_id).filter(Boolean))].sort();
  }, [availableSections, students]);

  useEffect(() => {
    let filtered = students.filter((s) => s.status !== "inactive");

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(
        (s) =>
          (s.first_name && s.first_name.toLowerCase().includes(q)) ||
          (s.last_name && s.last_name.toLowerCase().includes(q)) ||
          (s.admission_number && s.admission_number.toLowerCase().includes(q)) ||
          (s.phone_number && s.phone_number.includes(q)) ||
          (s.email && s.email.toLowerCase().includes(q)) ||
          (s.roll_number && s.roll_number.toLowerCase().includes(q))
      );
    }

    // Class filter
    if (classFilter) {
      filtered = filtered.filter((s) => String(s.class_id) === String(classFilter));
    }

    // Section filter
    if (sectionFilter) {
      filtered = filtered.filter((s) => String(s.section_id) === String(sectionFilter));
    }

    // Admission Type filter
    if (admissionTypeFilter) {
      filtered = filtered.filter((s) => String(s.admission_type || "").toLowerCase() === admissionTypeFilter.toLowerCase());
    }

    // Gender filter
    if (genderFilter) {
      filtered = filtered.filter((s) => String(s.gender || "").toLowerCase() === genderFilter.toLowerCase());
    }

    // Sorting
    if (sortBy === "reg_asc") {
      filtered = [...filtered].sort((a, b) => {
        const ra = parseInt(String(a.admission_number || "").replace(/\D/g, "")) || 99999;
        const rb = parseInt(String(b.admission_number || "").replace(/\D/g, "")) || 99999;
        return ra - rb;
      });
    } else if (sortBy === "reg_desc") {
      filtered = [...filtered].sort((a, b) => {
        const ra = parseInt(String(a.admission_number || "").replace(/\D/g, "")) || 0;
        const rb = parseInt(String(b.admission_number || "").replace(/\D/g, "")) || 0;
        return rb - ra;
      });
    } else if (sortBy === "admission_date") {
      filtered = [...filtered].sort((a, b) => {
        const da = a.admission_date ? new Date(a.admission_date).getTime() : 0;
        const db = b.admission_date ? new Date(b.admission_date).getTime() : 0;
        return db - da;
      });
    } else {
      // Default sort: class → section → roll number
      const classRank = (cls) => {
        if (!cls) return 999;
        const c = String(cls).trim();
        if (c === "Nursery") return 1;
        if (c === "JR KG") return 2;
        if (c === "SR KG") return 3;
        const n = parseInt(c);
        return isNaN(n) ? 999 : 3 + n;
      };
      filtered = [...filtered].sort((a, b) => {
        const classA = classRank(a.class_id);
        const classB = classRank(b.class_id);
        if (classA !== classB) return classA - classB;
        const secA = String(a.section_id || "");
        const secB = String(b.section_id || "");
        if (secA !== secB) return secA.localeCompare(secB);
        const rollA = parseInt(String(a.roll_number || "").replace(/\D/g, "")) || 99999;
        const rollB = parseInt(String(b.roll_number || "").replace(/\D/g, "")) || 99999;
        return rollA - rollB;
      });
    }

    // Paginate
    const total = filtered.length;
    const pages = Math.ceil(total / PAGE_SIZE);
    setTotalPages(pages);
    if (page > pages) setPage(1);
    const start = (page - 1) * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    setFilteredStudents(filtered.slice(start, end));
  }, [students, searchQuery, classFilter, sectionFilter, admissionTypeFilter, genderFilter, sortBy, page]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [searchQuery, classFilter, sectionFilter, admissionTypeFilter, genderFilter, sortBy]);

  // ─── Handlers ────────────────────────────────────────────
  const handleView = (id) => {
    navigation.navigate("ViewStudent", { studentId: id });
  };

  const handleEdit = (id) => {
    // Only allow if canEdit
    if (!canEdit) {
      Alert.alert("Permission", "You do not have permission to edit.");
      return;
    }
    navigation.navigate("EditStudent", { studentId: id });
  };

  const handleDelete = (student) => {
    if (!canDelete) {
      Alert.alert("Permission", "You do not have permission to delete.");
      return;
    }
    setStudentToDelete(student);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!studentToDelete) return;
    try {
      const response = await fetch(
        `${API_URL}/students/${studentToDelete.student_id}`,
        { method: "DELETE" }
      );
      if (!response.ok) throw new Error("Delete failed");
      Alert.alert("Success", "Student deleted.");
      setDeleteModalVisible(false);
      setStudentToDelete(null);
      fetchStudents();
    } catch (error) {
      Alert.alert("Error", "Failed to delete student.");
    }
  };

  const handleDemote = (student) => {
    if (!canDemotePromote) {
      Alert.alert("Permission", "You do not have permission to demote.");
      return;
    }
    if (!student.last_class) {
      Alert.alert("Info", "No previous class to demote to.");
      return;
    }
    setStudentToDemote(student);
    setDemoteModalVisible(true);
  };

  const confirmDemote = async () => {
    if (!studentToDemote) return;
    try {
      const response = await fetch(
        `${API_URL}/students/${studentToDemote.student_id}/demote`,
        { method: "PUT" }
      );
      if (!response.ok) throw new Error("Demote failed");
      Alert.alert("Success", "Student demoted.");
      setDemoteModalVisible(false);
      setStudentToDemote(null);
      fetchStudents();
    } catch (error) {
      Alert.alert("Error", "Failed to demote student.");
    }
  };

  const handlePromote = (student) => {
    if (!canDemotePromote) {
      Alert.alert("Permission", "You do not have permission to promote.");
      return;
    }
    if (!student.demoted_from_class) {
      Alert.alert("Info", "Student is not currently demoted.");
      return;
    }
    setStudentToPromote(student);
    setPromoteModalVisible(true);
  };

  const confirmPromote = async () => {
    if (!studentToPromote) return;
    try {
      const response = await fetch(
        `${API_URL}/students/${studentToPromote.student_id}/promote`,
        { method: "PUT" }
      );
      if (!response.ok) throw new Error("Promote failed");
      Alert.alert("Success", "Student promoted.");
      setPromoteModalVisible(false);
      setStudentToPromote(null);
      fetchStudents();
    } catch (error) {
      Alert.alert("Error", "Failed to promote student.");
    }
  };

  // ─── Render Item ────────────────────────────────────────
  const renderStudent = ({ item: student }) => {
    const fullName = `${student.first_name || ""} ${student.last_name || ""}`.trim() || "Unknown";
    const hasPending = parseFloat(student.previous_year_pending || 0) > 0;
    const isDemoted = student.is_demoted;
    const feeStatusItem = feeStatus[student.student_id];
    const isPaid = feeStatusItem?.fully_paid;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitials(student.first_name, student.last_name)}</Text>
            </View>
          </View>
          <View style={styles.infoContainer}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{fullName}</Text>
              {isPaid && (
                <View style={styles.paidChip}>
                  <Text style={styles.paidChipText}>Paid</Text>
                </View>
              )}
              {isDemoted && (
                <View style={styles.demotedChip}>
                  <Text style={styles.demotedChipText}>Demoted</Text>
                </View>
              )}
            </View>
            <Text style={styles.admissionNo}>Adm: {student.admission_number || "N/A"}</Text>
          </View>
          <View style={styles.chipContainer}>
            {student.class_id && (
              <View style={styles.classChip}>
                <Text style={styles.chipText}>{student.class_id}</Text>
              </View>
            )}
          </View>
        </View>

        {hasPending && (
          <View style={styles.pendingBanner}>
            <Text style={styles.pendingText}>
              ₹{student.previous_year_pending} pending fee from previous year
            </Text>
          </View>
        )}

        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <Ionicons name="school-outline" size={14} color="#64748B" />
            <Text style={styles.detailText}>
              Class: {student.class_id || "—"} {student.section_id ? `(${student.section_id})` : ""}
            </Text>
          </View>
          {student.phone_number && (
            <View style={styles.detailItem}>
              <Ionicons name="call-outline" size={14} color="#64748B" />
              <Text style={styles.detailText}>{student.phone_number}</Text>
            </View>
          )}
          {student.admission_type && (
            <View style={styles.detailItem}>
              <Ionicons name="document-text-outline" size={14} color="#64748B" />
              <Text style={styles.detailText}>{student.admission_type}</Text>
            </View>
          )}
        </View>

        <View style={styles.actionRow}>
          {/* View – always visible */}
          <TouchableOpacity style={styles.actionButton} onPress={() => handleView(student.student_id)}>
            <Ionicons name="eye-outline" size={18} color="#3A95AF" />
            <Text style={[styles.actionText, { color: "#3A95AF" }]}>View</Text>
          </TouchableOpacity>

          {/* Edit – only if canEdit */}
          {canEdit && (
            <TouchableOpacity style={styles.actionButton} onPress={() => handleEdit(student.student_id)}>
              <Ionicons name="create-outline" size={18} color="#1A4A3A" />
              <Text style={[styles.actionText, { color: "#1A4A3A" }]}>Edit</Text>
            </TouchableOpacity>
          )}

          {/* Promote – only if canDemotePromote and student is demoted */}
          {canDemotePromote && isDemoted && (
            <TouchableOpacity style={styles.actionButton} onPress={() => handlePromote(student)}>
              <Ionicons name="arrow-up-outline" size={18} color="#1A4A3A" />
              <Text style={[styles.actionText, { color: "#1A4A3A" }]}>Promote</Text>
            </TouchableOpacity>
          )}

          {/* Demote – only if canDemotePromote and student has a last_class and is not demoted */}
          {canDemotePromote && student.last_class && !isDemoted && (
            <TouchableOpacity style={styles.actionButton} onPress={() => handleDemote(student)}>
              <Ionicons name="arrow-down-outline" size={18} color="#7A6400" />
              <Text style={[styles.actionText, { color: "#7A6400" }]}>Demote</Text>
            </TouchableOpacity>
          )}

          {/* Delete – only if canDelete */}
          {canDelete && (
            <TouchableOpacity style={styles.actionButton} onPress={() => handleDelete(student)}>
              <Ionicons name="trash-outline" size={18} color="#C0381A" />
              <Text style={[styles.actionText, { color: "#C0381A" }]}>Delete</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  // ─── Render ─────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#355070" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading students...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </TouchableOpacity>
          <View style={styles.headerIcon}>
            <Ionicons name="school" size={22} color="#fff" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Students List</Text>
            <Text style={styles.headerSub}>{filteredStudents.length} records found</Text>
          </View>
        </View>
        {/* Add Student: only if not a teacher (or if teacher has permission, but we keep it simple) */}
        {!isTeacher && (
          <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate("AddStudent")}>
            <Ionicons name="add" size={22} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      {/* Search and Filters */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search students..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9ca3af"
          />
        </View>
        <TouchableOpacity style={styles.filterToggle} onPress={() => setShowFilters(!showFilters)}>
          <Ionicons name="options" size={20} color={showFilters ? "#3A95AF" : "#6b7280"} />
        </TouchableOpacity>
      </View>

      {showFilters && (
        <ScrollView style={styles.filterRow} horizontal={false} showsVerticalScrollIndicator={false}>
          <View style={styles.filterItem}>
            <Text style={styles.filterLabel}>Class</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
              <TouchableOpacity
                style={[styles.filterChip, !classFilter && styles.filterChipActive]}
                onPress={() => setClassFilter("")}
              >
                <Text style={[styles.filterChipText, !classFilter && styles.filterChipTextActive]}>All</Text>
              </TouchableOpacity>
              {uniqueClasses.map((cls) => (
                <TouchableOpacity
                  key={cls}
                  style={[styles.filterChip, cls === classFilter && styles.filterChipActive]}
                  onPress={() => setClassFilter(cls)}
                >
                  <Text style={[styles.filterChipText, cls === classFilter && styles.filterChipTextActive]}>
                    {cls}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.filterItem}>
            <Text style={styles.filterLabel}>Section</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
              <TouchableOpacity
                style={[styles.filterChip, !sectionFilter && styles.filterChipActive]}
                onPress={() => setSectionFilter("")}
              >
                <Text style={[styles.filterChipText, !sectionFilter && styles.filterChipTextActive]}>All</Text>
              </TouchableOpacity>
              {uniqueSections.map((sec) => (
                <TouchableOpacity
                  key={sec}
                  style={[styles.filterChip, sec === sectionFilter && styles.filterChipActive]}
                  onPress={() => setSectionFilter(sec)}
                >
                  <Text style={[styles.filterChipText, sec === sectionFilter && styles.filterChipTextActive]}>
                    {sec}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.filterItem}>
            <Text style={styles.filterLabel}>Admission Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
              <TouchableOpacity
                style={[styles.filterChip, !admissionTypeFilter && styles.filterChipActive]}
                onPress={() => setAdmissionTypeFilter("")}
              >
                <Text style={[styles.filterChipText, !admissionTypeFilter && styles.filterChipTextActive]}>All</Text>
              </TouchableOpacity>
              {["Fresh", "Regular", "Re-Admission"].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[styles.filterChip, type === admissionTypeFilter && styles.filterChipActive]}
                  onPress={() => setAdmissionTypeFilter(type)}
                >
                  <Text style={[styles.filterChipText, type === admissionTypeFilter && styles.filterChipTextActive]}>
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.filterItem}>
            <Text style={styles.filterLabel}>Gender</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
              <TouchableOpacity
                style={[styles.filterChip, !genderFilter && styles.filterChipActive]}
                onPress={() => setGenderFilter("")}
              >
                <Text style={[styles.filterChipText, !genderFilter && styles.filterChipTextActive]}>All</Text>
              </TouchableOpacity>
              {["Male", "Female"].map((gender) => (
                <TouchableOpacity
                  key={gender}
                  style={[styles.filterChip, gender === genderFilter && styles.filterChipActive]}
                  onPress={() => setGenderFilter(gender)}
                >
                  <Text style={[styles.filterChipText, gender === genderFilter && styles.filterChipTextActive]}>
                    {gender}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.filterItem}>
            <Text style={styles.filterLabel}>Sort By</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll}>
              <TouchableOpacity
                style={[styles.filterChip, !sortBy && styles.filterChipActive]}
                onPress={() => setSortBy("")}
              >
                <Text style={[styles.filterChipText, !sortBy && styles.filterChipTextActive]}>Default</Text>
              </TouchableOpacity>
              {[
                { key: "reg_asc", label: "Adm. No ↑" },
                { key: "reg_desc", label: "Adm. No ↓" },
                { key: "admission_date", label: "Adm. Date" },
              ].map((item) => (
                <TouchableOpacity
                  key={item.key}
                  style={[styles.filterChip, item.key === sortBy && styles.filterChipActive]}
                  onPress={() => setSortBy(item.key)}
                >
                  <Text style={[styles.filterChipText, item.key === sortBy && styles.filterChipTextActive]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </ScrollView>
      )}

      {/* List */}
      {filteredStudents.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="people-outline" size={48} color="#CBD5E1" />
          <Text style={styles.emptyTitle}>No students found</Text>
          <Text style={styles.emptySub}>Try adjusting your search or filters.</Text>
        </View>
      ) : (
        <FlatList
          data={filteredStudents}
          keyExtractor={(item) => String(item.student_id)}
          renderItem={renderStudent}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <View style={styles.pagination}>
          <TouchableOpacity
            style={[styles.pageButton, page === 1 && styles.pageButtonDisabled]}
            onPress={() => setPage(page - 1)}
            disabled={page === 1}
          >
            <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
          </TouchableOpacity>
          <Text style={styles.pageText}>
            {page} / {totalPages}
          </Text>
          <TouchableOpacity
            style={[styles.pageButton, page === totalPages && styles.pageButtonDisabled]}
            onPress={() => setPage(page + 1)}
            disabled={page === totalPages}
          >
            <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
          </TouchableOpacity>
        </View>
      )}

      {/* ─── Delete Confirmation Modal ────────────────────── */}
      <Modal visible={deleteModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Delete Student</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to delete {studentToDelete?.first_name} {studentToDelete?.last_name}? This cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setDeleteModalVisible(false);
                  setStudentToDelete(null);
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.deleteButton]}
                onPress={confirmDelete}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Demote Confirmation Modal ────────────────────── */}
      <Modal visible={demoteModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Demote Student</Text>
            <Text style={styles.modalMessage}>
              Demote {studentToDemote?.first_name} {studentToDemote?.last_name} from{" "}
              {studentToDemote?.class_id}{studentToDemote?.section_id ? ` – ${studentToDemote.section_id}` : ""} back to{" "}
              {studentToDemote?.last_class}{studentToDemote?.last_section ? ` – ${studentToDemote.last_section}` : ""}?
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setDemoteModalVisible(false);
                  setStudentToDemote(null);
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.demoteButton]}
                onPress={confirmDemote}
              >
                <Text style={styles.deleteButtonText}>Demote</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Promote Confirmation Modal ────────────────────── */}
      <Modal visible={promoteModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Promote Student</Text>
            <Text style={styles.modalMessage}>
              Promote {studentToPromote?.first_name} {studentToPromote?.last_name} from{" "}
              {studentToPromote?.class_id}{studentToPromote?.section_id ? ` – ${studentToPromote.section_id}` : ""} back to{" "}
              {studentToPromote?.demoted_from_class}{studentToPromote?.demoted_from_section ? ` – ${studentToPromote.demoted_from_section}` : ""}?
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setPromoteModalVisible(false);
                  setStudentToPromote(null);
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.promoteButton]}
                onPress={confirmPromote}
              >
                <Text style={styles.deleteButtonText}>Promote</Text>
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
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  backButton: {
    marginRight: 10,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#0C1A22",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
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

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    height: 40,
    marginRight: 8,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#111827",
  },
  filterToggle: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },

  filterRow: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    maxHeight: 280,
  },
  filterItem: {
    marginBottom: 8,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 4,
  },
  chipScroll: {
    flexDirection: "row",
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    backgroundColor: "#F1F5F9",
    marginRight: 6,
  },
  filterChipActive: {
    backgroundColor: "#0C1A22",
  },
  filterChipText: {
    fontSize: 12,
    color: "#475569",
  },
  filterChipTextActive: {
    color: "#fff",
  },

  listContent: {
    padding: 16,
    paddingBottom: 80,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarContainer: {
    marginRight: 10,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#5BB8D4",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  infoContainer: {
    flex: 1,
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
  },
  paidChip: {
    backgroundColor: "rgba(26,74,58,0.12)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  paidChipText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#1A4A3A",
  },
  demotedChip: {
    backgroundColor: "rgba(245,216,0,0.20)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "rgba(201,168,0,0.40)",
  },
  demotedChipText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#7A6400",
  },
  admissionNo: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  chipContainer: {
    flexDirection: "row",
    gap: 4,
  },
  classChip: {
    backgroundColor: "rgba(91,184,212,0.15)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(91,184,212,0.30)",
  },
  chipText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#1B3A50",
  },

  pendingBanner: {
    backgroundColor: "rgba(192,56,26,0.08)",
    borderWidth: 1,
    borderColor: "rgba(192,56,26,0.15)",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginTop: 8,
  },
  pendingText: {
    fontSize: 12,
    color: "#C0381A",
    fontWeight: "600",
  },

  detailsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 8,
    gap: 12,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  detailText: {
    fontSize: 12,
    color: "#64748B",
  },

  actionRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 10,
    flexWrap: "wrap",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  actionText: {
    fontSize: 12,
    fontWeight: "600",
  },

  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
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

  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    gap: 16,
  },
  pageButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
  },
  pageButtonDisabled: {
    borderColor: "#F1F5F9",
  },
  pageText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C1A22",
  },

  // Modals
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
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 12,
  },
  modalMessage: {
    fontSize: 15,
    color: "#475569",
    marginBottom: 20,
    lineHeight: 22,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
  },
  modalButton: {
    paddingHorizontal: 20,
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
  deleteButton: {
    backgroundColor: "#C0381A",
  },
  demoteButton: {
    backgroundColor: "#C9A800",
  },
  promoteButton: {
    backgroundColor: "#1A4A3A",
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
});



