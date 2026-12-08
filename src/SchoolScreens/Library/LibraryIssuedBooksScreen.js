// import React, { useState, useEffect, useCallback, useContext } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   ActivityIndicator,
//   Alert,
//   Dimensions,
//   RefreshControl,
//   StatusBar,
//   TextInput,
//   Modal,
//   FlatList,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { AuthContext } from "../../context/AuthContext";
// import { API_URL } from "@env";

// const { width } = Dimensions.get("window");

// // ─── Helper ──────────────────────────────────────────────
// const formatDate = (dateStr) => {
//   if (!dateStr) return "N/A";
//   const d = new Date(dateStr);
//   return d.toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// };

// const formatCurrency = (amount) =>
//   `₹${Number(amount).toLocaleString("en-IN", { minimumFractionDigits: 0 })}`;

// // ─── Class Card Component ──────────────────────────────────
// const ClassCard = ({ cls, onPress }) => {
//   return (
//     <TouchableOpacity style={styles.classCard} onPress={onPress} activeOpacity={0.8}>
//       <View style={styles.classCardHeader}>
//         <View style={styles.classIcon}>
//           <Ionicons name="school-outline" size={28} color="#5BB8D4" />
//         </View>
//         <View>
//           <Text style={styles.classTitle}>Class {cls.class_id}</Text>
//           <Text style={styles.classSection}>Section {cls.section_id}</Text>
//         </View>
//       </View>
//       <View style={styles.classDivider} />
//       <View style={styles.classStats}>
//         <View style={styles.classStat}>
//           <Text style={styles.classStatLabel}>STUDENTS</Text>
//           <View style={styles.classStatRow}>
//             <Ionicons name="people-outline" size={16} color="#64748B" />
//             <Text style={styles.classStatValue}>{cls.total_students}</Text>
//           </View>
//         </View>
//         <View style={styles.classStat}>
//           <Text style={styles.classStatLabel}>ACTIVE ISSUES</Text>
//           <View style={styles.classStatRow}>
//             <Ionicons name="book-outline" size={16} color="#5BB8D4" />
//             <Text style={[styles.classStatValue, { color: "#5BB8D4" }]}>
//               {cls.active_issuances || 0}
//             </Text>
//           </View>
//         </View>
//       </View>
//     </TouchableOpacity>
//   );
// };

// // ─── Student Card Component ────────────────────────────────
// const StudentCard = ({ student, onIssue, onHistory, onReturn, onView, onEdit }) => {
//   const currentFine = student.active_books?.reduce((acc, b) => {
//     if (b.is_overdue) {
//       return acc + (b.overdue_days || 0) * (student.fine_per_day || 0);
//     }
//     return acc;
//   }, 0) || 0;
  
//   const totalFine = (Number(student.library_fine) || 0) + currentFine;
//   const hasOverdue = student.active_books?.some(b => b.is_overdue);

//   return (
//     <View style={[styles.studentCard, hasOverdue && styles.studentCardOverdue]}>
//       <View style={styles.studentCardHeader}>
//         <View>
//           <Text style={styles.studentName}>{student.first_name} {student.last_name}</Text>
//           <Text style={styles.studentAdm}>Adm No: {student.admission_number}</Text>
//         </View>
//         <View style={styles.studentFine}>
//           <Text style={[styles.studentFineValue, totalFine > 0 && { color: "#F44336" }]}>
//             {formatCurrency(totalFine)}
//           </Text>
//           <Text style={styles.studentFineLabel}>Fine Balance</Text>
//         </View>
//       </View>

//       <View style={styles.studentBooks}>
//         <Text style={styles.sectionLabel}>BOOKS CURRENTLY ISSUED</Text>
//         {student.active_books && student.active_books.length > 0 ? (
//           student.active_books.map((book) => (
//             <View key={book.issue_id} style={[styles.bookItem, book.is_overdue && styles.bookItemOverdue]}>
//               <View style={styles.bookItemLeft}>
//                 <Text style={[styles.bookItemTitle, book.is_overdue && { color: "#F44336" }]}>
//                   {book.title}
//                 </Text>
//                 {book.is_overdue && (
//                   <View style={styles.overdueBadge}>
//                     <Ionicons name="alert-circle" size={12} color="#F44336" />
//                     <Text style={styles.overdueText}>Overdue</Text>
//                   </View>
//                 )}
//               </View>
//               <View style={styles.bookItemActions}>
//                 <TouchableOpacity
//                   style={[styles.bookActionBtn, { backgroundColor: "rgba(91,184,212,0.1)" }]}
//                   onPress={() => onView({ ...book, student })}
//                 >
//                   <Ionicons name="eye-outline" size={16} color="#5BB8D4" />
//                 </TouchableOpacity>
//                 <TouchableOpacity
//                   style={[styles.bookActionBtn, { backgroundColor: "rgba(76,175,80,0.1)" }]}
//                   onPress={() => onReturn(book.issue_id, book)}
//                 >
//                   <Ionicons name="checkmark-circle-outline" size={16} color="#4CAF50" />
//                 </TouchableOpacity>
//                 <TouchableOpacity
//                   style={[styles.bookActionBtn, { backgroundColor: "rgba(26,35,126,0.08)" }]}
//                   onPress={() => onEdit(book)}
//                 >
//                   <Ionicons name="create-outline" size={16} color="#1a237e" />
//                 </TouchableOpacity>
//               </View>
//             </View>
//           ))
//         ) : (
//           <View style={styles.noBooksContainer}>
//             <Text style={styles.noBooksText}>No books issued</Text>
//           </View>
//         )}
//       </View>

//       <View style={styles.studentActions}>
//         <TouchableOpacity
//           style={[styles.studentActionBtn, styles.historyBtn]}
//           onPress={() => onHistory(student)}
//         >
//           <Ionicons name="time-outline" size={18} color="#5BB8D4" />
//           <Text style={styles.historyBtnText}>History</Text>
//         </TouchableOpacity>
//         <TouchableOpacity
//           style={[styles.studentActionBtn, styles.issueBtn]}
//           onPress={() => onIssue(student)}
//         >
//           <Ionicons name="add" size={18} color="#fff" />
//           <Text style={styles.issueBtnText}>Issue Book</Text>
//         </TouchableOpacity>
//       </View>
//     </View>
//   );
// };

// // ─── Main Component ──────────────────────────────────────
// export default function LibraryIssuedBooksScreen({ navigation, route }) {
//   const { schoolId: routeSchoolId, libraryId: routeLibraryId } = route.params || {};
//   const { userData } = useContext(AuthContext);

//   const [view, setView] = useState("classes");
//   const [selectedClass, setSelectedClass] = useState(null);
//   const [classes, setClasses] = useState([]);
//   const [students, setStudents] = useState([]);
//   const [issuedHistory, setIssuedHistory] = useState([]);
//   const [books, setBooks] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [page, setPage] = useState(1);
//   const [libraryId, setLibraryId] = useState(null);
//   const rowsPerPage = 10;

//   // Modal states
//   const [openIssueModal, setOpenIssueModal] = useState(false);
//   const [openReturnModal, setOpenReturnModal] = useState(false);
//   const [openHistoryModal, setOpenHistoryModal] = useState(false);
//   const [openViewModal, setOpenViewModal] = useState(false);
//   const [openEditModal, setOpenEditModal] = useState(false);

//   const [activeStudent, setActiveStudent] = useState(null);
//   const [selectedIssuance, setSelectedIssuance] = useState(null);
//   const [studentIssues, setStudentIssues] = useState([]);

//   const [issueData, setIssueData] = useState({
//     student_id: null,
//     book_id: null,
//     student_name: "",
//     issue_date: new Date().toISOString().split("T")[0],
//     due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
//   });

//   const [returnInfo, setReturnInfo] = useState({
//     issue_id: null,
//     fine_amount: 0,
//     isOverdue: false,
//   });

//   const [editData, setEditData] = useState({
//     issue_id: null,
//     book_id: null,
//     issue_date: "",
//     due_date: "",
//     status: "",
//     fine_amount: 0,
//     book_title: "",
//   });

//   // ─── Get Library ID ──────────────────────────────────────
//   useEffect(() => {
//     if (userData) {
//       const libId = routeLibraryId || userData?.library_id || 1;
//       setLibraryId(libId);
//     }
//   }, [userData, routeLibraryId]);

//   // ─── Fetch Data ──────────────────────────────────────────
//   const fetchClasses = useCallback(async () => {
//     if (!libraryId) return;
//     setLoading(true);
//     try {
//       const url = `${API_URL}/library/classes?library_id=${libraryId}`;
//       const response = await fetch(url);
//       if (!response.ok) throw new Error("Failed to fetch classes");
//       const data = await response.json();
//       setClasses(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load classes.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [libraryId]);

//   const fetchStudentsByClass = useCallback(async (classId, sectionId) => {
//     setLoading(true);
//     try {
//       const url = `${API_URL}/library/students?class_id=${classId}&section_id=${sectionId}&library_id=${libraryId}`;
//       const response = await fetch(url);
//       if (!response.ok) throw new Error("Failed to fetch students");
//       const data = await response.json();
//       setStudents(Array.isArray(data) ? data : []);
//       setSelectedClass({ class_id: classId, section_id: sectionId });
//       setView("students");
//     } catch (error) {
//       Alert.alert("Error", "Failed to load students.");
//     } finally {
//       setLoading(false);
//     }
//   }, [libraryId]);

//   const fetchGlobalHistory = useCallback(async () => {
//     setLoading(true);
//     try {
//       const url = `${API_URL}/library/issued-books?status=returned&library_id=${libraryId}`;
//       const response = await fetch(url);
//       if (!response.ok) throw new Error("Failed to fetch history");
//       const data = await response.json();
//       setIssuedHistory(Array.isArray(data) ? data : []);
//       setView("history");
//     } catch (error) {
//       Alert.alert("Error", "Failed to load history.");
//     } finally {
//       setLoading(false);
//     }
//   }, [libraryId]);

//   const fetchAvailableBooks = useCallback(async () => {
//     try {
//       const url = `${API_URL}/library/books?library_id=${libraryId}`;
//       const response = await fetch(url);
//       if (!response.ok) throw new Error("Failed to fetch books");
//       const data = await response.json();
//       setBooks((Array.isArray(data) ? data : []).filter(b => b.available_quantity > 0));
//     } catch (error) {
//       console.error("Error fetching books:", error);
//     }
//   }, [libraryId]);

//   const fetchStudentReturnHistory = useCallback(async (student) => {
//     try {
//       const url = `${API_URL}/library/issued-books?student_id=${student.student_id}&status=returned&library_id=${libraryId}`;
//       const response = await fetch(url);
//       if (!response.ok) throw new Error("Failed to fetch history");
//       const data = await response.json();
//       setStudentIssues(Array.isArray(data) ? data : []);
//       setActiveStudent(student);
//       setOpenHistoryModal(true);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load student history.");
//     }
//   }, [libraryId]);

//   useEffect(() => {
//     if (libraryId) {
//       fetchClasses();
//       fetchAvailableBooks();
//     }
//   }, [libraryId]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     if (view === "classes") fetchClasses();
//     else if (view === "students" && selectedClass) {
//       fetchStudentsByClass(selectedClass.class_id, selectedClass.section_id);
//     } else if (view === "history") fetchGlobalHistory();
//   };

//   // ─── Handlers ─────────────────────────────────────────────
//   const handleIssue = async () => {
//     if (!issueData.student_id || !issueData.book_id) {
//       Alert.alert("Validation", "Please select both a student and a book.");
//       return;
//     }
//     try {
//       const response = await fetch(`${API_URL}/library/issue`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(issueData),
//       });
//       if (!response.ok) throw new Error("Failed to issue book");
//       Alert.alert("Success", "Book issued successfully!");
//       setOpenIssueModal(false);
//       if (view === "students" && selectedClass) {
//         fetchStudentsByClass(selectedClass.class_id, selectedClass.section_id);
//       }
//     } catch (error) {
//       Alert.alert("Error", "Failed to issue book.");
//     }
//   };

//   const handleReturn = async () => {
//     try {
//       const response = await fetch(`${API_URL}/library/return`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(returnInfo),
//       });
//       if (!response.ok) throw new Error("Failed to return book");
//       Alert.alert("Success", "Book returned successfully!");
//       setOpenReturnModal(false);
//       if (view === "students" && selectedClass) {
//         fetchStudentsByClass(selectedClass.class_id, selectedClass.section_id);
//       }
//     } catch (error) {
//       Alert.alert("Error", "Failed to return book.");
//     }
//   };

//   const handleEditIssuance = async () => {
//     try {
//       const response = await fetch(`${API_URL}/library/issued-books/${editData.issue_id}`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(editData),
//       });
//       if (!response.ok) throw new Error("Failed to update");
//       Alert.alert("Success", "Issuance updated successfully!");
//       setOpenEditModal(false);
//       if (view === "students" && selectedClass) {
//         fetchStudentsByClass(selectedClass.class_id, selectedClass.section_id);
//       }
//       if (view === "history") fetchGlobalHistory();
//     } catch (error) {
//       Alert.alert("Error", "Failed to update issuance.");
//     }
//   };

//   const openIssueForStudent = (student) => {
//     setIssueData({
//       ...issueData,
//       student_id: student.student_id,
//       student_name: `${student.first_name} ${student.last_name}`,
//       issue_date: new Date().toISOString().split("T")[0],
//       due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
//     });
//     setOpenIssueModal(true);
//   };

//   const openReturnAction = (issueId, book) => {
//     const isOverdue = book?.is_overdue || false;
//     const fine = isOverdue ? (book.overdue_days || 0) * (book.fine_per_day || 0) : 0;
//     setReturnInfo({ issue_id: issueId, fine_amount: fine, isOverdue });
//     setOpenReturnModal(true);
//   };

//   const openViewAction = (data) => {
//     setSelectedIssuance(data);
//     setOpenViewModal(true);
//   };

//   const openEditAction = (issuance) => {
//     setEditData({
//       issue_id: issuance.issue_id,
//       book_id: issuance.book_id,
//       issue_date: new Date(issuance.issue_date).toISOString().split("T")[0],
//       due_date: new Date(issuance.due_date).toISOString().split("T")[0],
//       status: issuance.status || "issued",
//       fine_amount: issuance.fine_amount || 0,
//       book_title: issuance.title || issuance.book_title || "",
//     });
//     setOpenEditModal(true);
//   };

//   // ─── Filter Students ──────────────────────────────────────
//   const filteredStudents = students.filter(s =>
//     `${s.first_name} ${s.last_name}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
//     s.admission_number?.toLowerCase().includes(searchQuery.toLowerCase())
//   );

//   const paginatedStudents = filteredStudents.slice((page - 1) * rowsPerPage, page * rowsPerPage);
//   const totalPages = Math.ceil(filteredStudents.length / rowsPerPage);

//   // ─── Render ──────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#1a237e" />
//         <Text style={styles.loadingText}>Loading library data...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#fbfcfd" />

//       <View style={styles.header}>
//         <TouchableOpacity
//           onPress={() => navigation.goBack()}
//           style={styles.backButton}
//           activeOpacity={0.7}
//         >
//           <Ionicons name="arrow-back" size={24} color="#0C1A22" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>
//           {view === "classes" ? "Select Class" : 
//            view === "students" ? `Class ${selectedClass?.class_id} - ${selectedClass?.section_id}` :
//            "Returned History"}
//         </Text>
//       </View>

//       <ScrollView
//         contentContainerStyle={styles.content}
//         refreshControl={
//           <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
//         }
//         showsVerticalScrollIndicator={false}
//       >
//         {view === "classes" ? (
//           // ─── Classes View ──────────────────────────────────────
//           <>
//             <View style={styles.viewHeader}>
//               <View>
//                 <Text style={styles.viewTitle}>Select Class</Text>
//                 <Text style={styles.viewSub}>Select a class to manage students and books issuance</Text>
//               </View>
//               <TouchableOpacity
//                 style={styles.historyButton}
//                 onPress={fetchGlobalHistory}
//               >
//                 <Ionicons name="time-outline" size={18} color="#1a237e" />
//                 <Text style={styles.historyButtonText}>View History</Text>
//               </TouchableOpacity>
//             </View>

//             <View style={styles.classGrid}>
//               {classes.map((cls, index) => (
//                 <ClassCard
//                   key={index}
//                   cls={cls}
//                   onPress={() => fetchStudentsByClass(cls.class_id, cls.section_id)}
//                 />
//               ))}
//               {classes.length === 0 && (
//                 <View style={styles.emptyContainer}>
//                   <Ionicons name="school-outline" size={48} color="#CBD5E1" />
//                   <Text style={styles.emptyTitle}>No classes found</Text>
//                 </View>
//               )}
//             </View>
//           </>
//         ) : view === "students" ? (
//           // ─── Students View ──────────────────────────────────────
//           <>
//             <View style={styles.viewHeader}>
//               <TouchableOpacity
//                 style={styles.backToClasses}
//                 onPress={() => {
//                   setView("classes");
//                   fetchClasses();
//                 }}
//               >
//                 <Ionicons name="arrow-back" size={20} color="#0C1A22" />
//                 <Text style={styles.backToClassesText}>Back to Classes</Text>
//               </TouchableOpacity>
//             </View>

//             {/* Stats */}
//             <View style={styles.statsRow}>
//               <View style={[styles.statCard, { backgroundColor: "rgba(91,184,212,0.05)" }]}>
//                 <Text style={styles.statLabel}>TOTAL ISSUED</Text>
//                 <Text style={[styles.statValue, { color: "#5BB8D4" }]}>
//                   {students.reduce((acc, s) => acc + (s.active_books?.length || 0), 0)}
//                 </Text>
//               </View>
//               <View style={[styles.statCard, { backgroundColor: "rgba(244,67,54,0.05)" }]}>
//                 <Text style={styles.statLabel}>OVERDUE BOOKS</Text>
//                 <Text style={[styles.statValue, { color: "#F44336" }]}>
//                   {students.reduce((acc, s) => acc + (s.active_books?.filter(b => b.is_overdue).length || 0), 0)}
//                 </Text>
//               </View>
//               <View style={[styles.statCard, { backgroundColor: "rgba(76,175,80,0.05)" }]}>
//                 <Text style={styles.statLabel}>PENDING FINE</Text>
//                 <Text style={[styles.statValue, { color: "#4CAF50" }]}>
//                   {formatCurrency(students.reduce((acc, s) => {
//                     const fine = s.active_books?.reduce((f, b) => {
//                       if (b.is_overdue) return f + (b.overdue_days || 0) * (s.fine_per_day || 0);
//                       return f;
//                     }, 0) || 0;
//                     return acc + (Number(s.library_fine) || 0) + fine;
//                   }, 0))}
//                 </Text>
//               </View>
//             </View>

//             {/* Search */}
//             <View style={styles.searchContainer}>
//               <Ionicons name="search" size={20} color="#94a3b8" />
//               <TextInput
//                 style={styles.searchInput}
//                 placeholder="Search students..."
//                 value={searchQuery}
//                 onChangeText={setSearchQuery}
//                 placeholderTextColor="#94a3b8"
//               />
//             </View>

//             {/* Student Cards */}
//             {paginatedStudents.map((student) => (
//               <StudentCard
//                 key={student.student_id}
//                 student={student}
//                 onIssue={openIssueForStudent}
//                 onHistory={fetchStudentReturnHistory}
//                 onReturn={openReturnAction}
//                 onView={openViewAction}
//                 onEdit={openEditAction}
//               />
//             ))}

//             {filteredStudents.length === 0 && (
//               <View style={styles.emptyContainer}>
//                 <Ionicons name="people-outline" size={48} color="#CBD5E1" />
//                 <Text style={styles.emptyTitle}>No students found</Text>
//               </View>
//             )}

//             {/* Pagination */}
//             {totalPages > 1 && (
//               <View style={styles.pagination}>
//                 <TouchableOpacity
//                   style={[styles.pageBtn, page === 1 && styles.pageBtnDisabled]}
//                   onPress={() => setPage(page - 1)}
//                   disabled={page === 1}
//                 >
//                   <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
//                 </TouchableOpacity>
//                 <Text style={styles.pageText}>{page} / {totalPages}</Text>
//                 <TouchableOpacity
//                   style={[styles.pageBtn, page === totalPages && styles.pageBtnDisabled]}
//                   onPress={() => setPage(page + 1)}
//                   disabled={page === totalPages}
//                 >
//                   <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
//                 </TouchableOpacity>
//               </View>
//             )}
//           </>
//         ) : (
//           // ─── History View ──────────────────────────────────────
//           <>
//             <View style={styles.viewHeader}>
//               <TouchableOpacity
//                 style={styles.backToClasses}
//                 onPress={() => {
//                   setView("classes");
//                   fetchClasses();
//                 }}
//               >
//                 <Ionicons name="arrow-back" size={20} color="#0C1A22" />
//                 <Text style={styles.backToClassesText}>Back to Classes</Text>
//               </TouchableOpacity>
//             </View>

//             <Text style={styles.historyTitle}>Returned History</Text>

//             {issuedHistory.length === 0 ? (
//               <View style={styles.emptyContainer}>
//                 <Ionicons name="time-outline" size={48} color="#CBD5E1" />
//                 <Text style={styles.emptyTitle}>No returned records found</Text>
//               </View>
//             ) : (
//               issuedHistory.map((item) => (
//                 <View key={item.issue_id} style={styles.historyItem}>
//                   <View style={styles.historyItemHeader}>
//                     <Text style={styles.historyBookTitle}>{item.title}</Text>
//                     <View style={[styles.statusChip, 
//                       { backgroundColor: item.status === "returned" ? "rgba(76,175,80,0.1)" : "rgba(91,184,212,0.1)" }
//                     ]}>
//                       <Text style={[styles.statusChipText,
//                         { color: item.status === "returned" ? "#4CAF50" : "#5BB8D4" }
//                       ]}>
//                         {item.status?.toUpperCase() || "ISSUED"}
//                       </Text>
//                     </View>
//                   </View>
//                   <Text style={styles.historyStudent}>{item.first_name} {item.last_name}</Text>
//                   <View style={styles.historyDetails}>
//                     <View>
//                       <Text style={styles.historyDetailLabel}>Issue Date</Text>
//                       <Text style={styles.historyDetailValue}>{formatDate(item.issue_date)}</Text>
//                     </View>
//                     <View>
//                       <Text style={styles.historyDetailLabel}>Return Date</Text>
//                       <Text style={[styles.historyDetailValue, { color: "#4CAF50" }]}>
//                         {formatDate(item.return_date)}
//                       </Text>
//                     </View>
//                     <View>
//                       <Text style={styles.historyDetailLabel}>Fine</Text>
//                       <Text style={[styles.historyDetailValue, { fontWeight: "700" }]}>
//                         {formatCurrency(item.fine_amount || 0)}
//                       </Text>
//                     </View>
//                   </View>
//                   <TouchableOpacity
//                     style={styles.historyEditBtn}
//                     onPress={() => openEditAction(item)}
//                   >
//                     <Ionicons name="create-outline" size={16} color="#1a237e" />
//                     <Text style={styles.historyEditText}>Edit</Text>
//                   </TouchableOpacity>
//                 </View>
//               ))
//             )}
//           </>
//         )}
//       </ScrollView>

//       {/* ─── Issue Book Modal ─────────────────────────────────── */}
//       <Modal visible={openIssueModal} transparent animationType="slide">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>Issue Book</Text>
//             <ScrollView showsVerticalScrollIndicator={false}>
//               <View style={styles.issueStudentBox}>
//                 <Text style={styles.issueStudentLabel}>ISSUING TO</Text>
//                 <Text style={styles.issueStudentName}>{issueData.student_name}</Text>
//               </View>

//               <View style={styles.field}>
//                 <Text style={styles.label}>Select Book</Text>
//                 <View style={styles.bookSelectContainer}>
//                   {books.map((book) => (
//                     <TouchableOpacity
//                       key={book.book_id}
//                       style={[
//                         styles.bookOption,
//                         issueData.book_id === book.book_id && styles.bookOptionSelected,
//                       ]}
//                       onPress={() => setIssueData({ ...issueData, book_id: book.book_id })}
//                     >
//                       <Text style={[
//                         styles.bookOptionText,
//                         issueData.book_id === book.book_id && styles.bookOptionTextSelected,
//                       ]}>
//                         {book.title} ({book.available_quantity} available)
//                       </Text>
//                       {issueData.book_id === book.book_id && (
//                         <Ionicons name="checkmark-circle" size={20} color="#1a237e" />
//                       )}
//                     </TouchableOpacity>
//                   ))}
//                   {books.length === 0 && (
//                     <Text style={styles.noBooksText}>No books available</Text>
//                   )}
//                 </View>
//               </View>

//               <View style={styles.formRow}>
//                 <View style={[styles.field, { flex: 1, marginRight: 8 }]}>
//                   <Text style={styles.label}>Issue Date</Text>
//                   <TextInput
//                     style={styles.formInput}
//                     value={issueData.issue_date}
//                     onChangeText={(text) => setIssueData({ ...issueData, issue_date: text })}
//                     placeholder="YYYY-MM-DD"
//                   />
//                 </View>
//                 <View style={[styles.field, { flex: 1, marginLeft: 8 }]}>
//                   <Text style={styles.label}>Due Date</Text>
//                   <TextInput
//                     style={styles.formInput}
//                     value={issueData.due_date}
//                     onChangeText={(text) => setIssueData({ ...issueData, due_date: text })}
//                     placeholder="YYYY-MM-DD"
//                   />
//                 </View>
//               </View>
//             </ScrollView>

//             <View style={styles.modalActions}>
//               <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setOpenIssueModal(false)}>
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleIssue}>
//                 <Text style={styles.saveButtonText}>Confirm & Issue</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Return Book Modal ─────────────────────────────────── */}
//       <Modal visible={openReturnModal} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={[styles.modalContent, { maxHeight: 400 }]}>
//             <Text style={styles.modalTitle}>Return Book</Text>
//             <View style={styles.returnBox}>
//               <Ionicons name="checkmark-circle" size={32} color="#4CAF50" />
//               <Text style={styles.returnBoxTitle}>Mark as returned</Text>
//               <Text style={styles.returnBoxSub}>Verify details below</Text>
//             </View>
//             <View style={styles.field}>
//               <Text style={styles.label}>Fine Amount (if any)</Text>
//               <TextInput
//                 style={[styles.formInput, !returnInfo.isOverdue && styles.formInputDisabled]}
//                 value={String(returnInfo.fine_amount)}
//                 onChangeText={(text) => setReturnInfo({ ...returnInfo, fine_amount: parseFloat(text) || 0 })}
//                 keyboardType="numeric"
//                 editable={returnInfo.isOverdue}
//                 placeholder="0"
//               />
//               {!returnInfo.isOverdue && (
//                 <Text style={styles.helperText}>Book is returned on time. No fine required.</Text>
//               )}
//             </View>
//             <View style={styles.modalActions}>
//               <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setOpenReturnModal(false)}>
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={[styles.modalButton, { backgroundColor: "#4CAF50" }]} onPress={handleReturn}>
//                 <Text style={styles.saveButtonText}>Process Return</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── View Issuance Modal ─────────────────────────────────── */}
//       <Modal visible={openViewModal} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <View style={styles.viewHeaderModal}>
//               <Text style={styles.modalTitle}>Issuance Details</Text>
//               <TouchableOpacity onPress={() => setOpenViewModal(false)}>
//                 <Ionicons name="close" size={24} color="#0C1A22" />
//               </TouchableOpacity>
//             </View>
//             {selectedIssuance && (
//               <ScrollView>
//                 <View style={styles.detailBox}>
//                   <Text style={styles.detailLabel}>BOOK</Text>
//                   <Text style={styles.detailValue}>{selectedIssuance.title}</Text>
//                 </View>
//                 <View style={styles.detailBox}>
//                   <Text style={styles.detailLabel}>STUDENT</Text>
//                   <Text style={styles.detailValue}>
//                     {selectedIssuance.first_name} {selectedIssuance.last_name}
//                   </Text>
//                   <Text style={styles.detailSub}>
//                     Admission: {selectedIssuance.admission_number}
//                   </Text>
//                 </View>
//                 <View style={styles.detailRow}>
//                   <View style={{ flex: 1 }}>
//                     <Text style={styles.detailLabel}>ISSUE DATE</Text>
//                     <Text style={styles.detailValue}>{formatDate(selectedIssuance.issue_date)}</Text>
//                   </View>
//                   <View style={{ flex: 1 }}>
//                     <Text style={styles.detailLabel}>DUE DATE</Text>
//                     <Text style={[styles.detailValue, selectedIssuance.is_overdue && { color: "#F44336" }]}>
//                       {formatDate(selectedIssuance.due_date)}
//                     </Text>
//                   </View>
//                 </View>
//                 {selectedIssuance.return_date && (
//                   <View style={styles.detailRow}>
//                     <View style={{ flex: 1 }}>
//                       <Text style={styles.detailLabel}>RETURN DATE</Text>
//                       <Text style={[styles.detailValue, { color: "#4CAF50" }]}>
//                         {formatDate(selectedIssuance.return_date)}
//                       </Text>
//                     </View>
//                     <View style={{ flex: 1 }}>
//                       <Text style={styles.detailLabel}>FINE AMOUNT</Text>
//                       <Text style={[styles.detailValue, selectedIssuance.fine_amount > 0 && { color: "#F44336" }]}>
//                         {formatCurrency(selectedIssuance.fine_amount || 0)}
//                       </Text>
//                     </View>
//                   </View>
//                 )}
//                 <View style={styles.detailBox}>
//                   <Text style={styles.detailLabel}>STATUS</Text>
//                   <View style={[styles.statusChip, 
//                     { backgroundColor: selectedIssuance.status === "returned" ? "rgba(76,175,80,0.1)" : "rgba(91,184,212,0.1)" }
//                   ]}>
//                     <Text style={[styles.statusChipText,
//                       { color: selectedIssuance.status === "returned" ? "#4CAF50" : "#5BB8D4" }
//                     ]}>
//                       {selectedIssuance.status?.toUpperCase() || "ISSUED"}
//                     </Text>
//                   </View>
//                 </View>
//               </ScrollView>
//             )}
//             <TouchableOpacity style={[styles.modalButton, styles.saveButton, { width: "100%" }]} onPress={() => setOpenViewModal(false)}>
//               <Text style={styles.saveButtonText}>Close</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Edit Issuance Modal ─────────────────────────────────── */}
//       <Modal visible={openEditModal} transparent animationType="slide">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>Edit Issuance</Text>
//             <ScrollView showsVerticalScrollIndicator={false}>
//               <View style={styles.field}>
//                 <Text style={styles.label}>Book</Text>
//                 <View style={styles.bookSelectContainer}>
//                   {books.map((book) => (
//                     <TouchableOpacity
//                       key={book.book_id}
//                       style={[
//                         styles.bookOption,
//                         editData.book_id === book.book_id && styles.bookOptionSelected,
//                       ]}
//                       onPress={() => setEditData({ ...editData, book_id: book.book_id, book_title: book.title })}
//                     >
//                       <Text style={[
//                         styles.bookOptionText,
//                         editData.book_id === book.book_id && styles.bookOptionTextSelected,
//                       ]}>
//                         {book.title} ({book.available_quantity} available)
//                       </Text>
//                       {editData.book_id === book.book_id && (
//                         <Ionicons name="checkmark-circle" size={20} color="#1a237e" />
//                       )}
//                     </TouchableOpacity>
//                   ))}
//                 </View>
//               </View>

//               <View style={styles.formRow}>
//                 <View style={[styles.field, { flex: 1, marginRight: 8 }]}>
//                   <Text style={styles.label}>Issue Date</Text>
//                   <TextInput
//                     style={styles.formInput}
//                     value={editData.issue_date}
//                     onChangeText={(text) => setEditData({ ...editData, issue_date: text })}
//                     placeholder="YYYY-MM-DD"
//                   />
//                 </View>
//                 <View style={[styles.field, { flex: 1, marginLeft: 8 }]}>
//                   <Text style={styles.label}>Due Date</Text>
//                   <TextInput
//                     style={styles.formInput}
//                     value={editData.due_date}
//                     onChangeText={(text) => setEditData({ ...editData, due_date: text })}
//                     placeholder="YYYY-MM-DD"
//                   />
//                 </View>
//               </View>
//             </ScrollView>

//             <View style={styles.modalActions}>
//               <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setOpenEditModal(false)}>
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleEditIssuance}>
//                 <Text style={styles.saveButtonText}>Save Changes</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Student History Modal ─────────────────────────────────── */}
//       <Modal visible={openHistoryModal} transparent animationType="slide">
//         <View style={styles.modalOverlay}>
//           <View style={[styles.modalContent, { maxHeight: "85%" }]}>
//             <View style={styles.viewHeaderModal}>
//               <View>
//                 <Text style={styles.modalTitle}>{activeStudent?.first_name} {activeStudent?.last_name}</Text>
//                 <Text style={styles.modalSub}>Admission No: {activeStudent?.admission_number}</Text>
//               </View>
//               <TouchableOpacity onPress={() => setOpenHistoryModal(false)}>
//                 <Ionicons name="close" size={24} color="#0C1A22" />
//               </TouchableOpacity>
//             </View>
//             <Text style={styles.historySectionTitle}>Return History (Completed)</Text>
            
//             {studentIssues.filter(i => i.status === "returned").length === 0 ? (
//               <View style={styles.emptyContainer}>
//                 <Ionicons name="time-outline" size={48} color="#CBD5E1" />
//                 <Text style={styles.emptyTitle}>No returned records found</Text>
//               </View>
//             ) : (
//               studentIssues.filter(i => i.status === "returned").map((issue) => (
//                 <View key={issue.issue_id} style={styles.historyItemCompact}>
//                   <View style={styles.historyItemHeader}>
//                     <Text style={styles.historyBookTitle}>{issue.title}</Text>
//                     <View style={[styles.statusChip, { backgroundColor: "rgba(76,175,80,0.1)" }]}>
//                       <Text style={[styles.statusChipText, { color: "#4CAF50" }]}>RETURNED</Text>
//                     </View>
//                   </View>
//                   <View style={styles.historyDetailsCompact}>
//                     <Text style={styles.historyDetailLabel}>Issued: {formatDate(issue.issue_date)}</Text>
//                     <Text style={styles.historyDetailLabel}>Returned: {formatDate(issue.return_date)}</Text>
//                     <Text style={[styles.historyDetailLabel, { fontWeight: "700" }]}>
//                       Fine: {formatCurrency(issue.fine_amount || 0)}
//                     </Text>
//                   </View>
//                   <TouchableOpacity
//                     style={styles.historyEditBtn}
//                     onPress={() => {
//                       setOpenHistoryModal(false);
//                       openEditAction(issue);
//                     }}
//                   >
//                     <Ionicons name="create-outline" size={16} color="#1a237e" />
//                     <Text style={styles.historyEditText}>Edit</Text>
//                   </TouchableOpacity>
//                 </View>
//               ))
//             )}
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
//     backgroundColor: "#fbfcfd",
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

//   // ─── Header ──────────────────────────────────────────────
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     backgroundColor: "#fff",
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   backButton: {
//     marginRight: 12,
//     padding: 4,
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: "800",
//     color: "#0C1A22",
//   },

//   content: {
//     paddingHorizontal: 16,
//     paddingBottom: 30,
//   },

//   // ─── View Header ──────────────────────────────────────────
//   viewHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginVertical: 16,
//     flexWrap: "wrap",
//   },
//   viewTitle: {
//     fontSize: 22,
//     fontWeight: "900",
//     color: "#0C1A22",
//   },
//   viewSub: {
//     fontSize: 14,
//     color: "#64748B",
//     marginTop: 2,
//   },
//   historyButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F1F5F9",
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderRadius: 10,
//     gap: 6,
//   },
//   historyButtonText: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#1a237e",
//   },
//   backToClasses: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 6,
//   },
//   backToClassesText: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },

//   // ─── Class Cards ──────────────────────────────────────────
//   classGrid: {
//     gap: 12,
//   },
//   classCard: {
//     backgroundColor: "#fff",
//     borderRadius: 20,
//     padding: 16,
//     marginBottom: 12,
//     borderWidth: 1,
//     borderColor: "rgba(0,0,0,0.05)",
//     shadowColor: "#000",
//     shadowOpacity: 0.03,
//     shadowRadius: 8,
//     shadowOffset: { width: 0, height: 4 },
//     elevation: 2,
//   },
//   classCardHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 12,
//   },
//   classIcon: {
//     width: 48,
//     height: 48,
//     borderRadius: 14,
//     backgroundColor: "rgba(91,184,212,0.1)",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   classTitle: {
//     fontSize: 18,
//     fontWeight: "800",
//     color: "#0C1A22",
//   },
//   classSection: {
//     fontSize: 16,
//     fontWeight: "600",
//     color: "#5BB8D4",
//   },
//   classDivider: {
//     height: 1,
//     backgroundColor: "rgba(0,0,0,0.05)",
//     marginVertical: 12,
//   },
//   classStats: {
//     flexDirection: "row",
//     justifyContent: "space-around",
//   },
//   classStat: {
//     alignItems: "center",
//   },
//   classStatLabel: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#64748B",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   classStatRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//     marginTop: 4,
//   },
//   classStatValue: {
//     fontSize: 18,
//     fontWeight: "800",
//     color: "#0C1A22",
//   },

//   // ─── Stats ────────────────────────────────────────────────
//   statsRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     gap: 8,
//     marginBottom: 14,
//   },
//   statCard: {
//     flex: 1,
//     padding: 12,
//     borderRadius: 12,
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
//     fontSize: 20,
//     fontWeight: "800",
//     marginTop: 2,
//   },

//   // ─── Search ──────────────────────────────────────────────
//   searchContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     paddingHorizontal: 12,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     height: 44,
//     marginBottom: 14,
//   },
//   searchInput: {
//     flex: 1,
//     fontSize: 14,
//     color: "#0C1A22",
//     height: 44,
//     paddingHorizontal: 8,
//   },

//   // ─── Student Cards ────────────────────────────────────────
//   studentCard: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 14,
//     marginBottom: 12,
//     borderWidth: 1,
//     borderColor: "rgba(0,0,0,0.05)",
//     shadowColor: "#000",
//     shadowOpacity: 0.02,
//     shadowRadius: 4,
//     shadowOffset: { width: 0, height: 2 },
//     elevation: 1,
//   },
//   studentCardOverdue: {
//     borderColor: "rgba(244,67,54,0.2)",
//     backgroundColor: "rgba(244,67,54,0.02)",
//   },
//   studentCardHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-start",
//     marginBottom: 10,
//   },
//   studentName: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   studentAdm: {
//     fontSize: 12,
//     color: "#64748B",
//   },
//   studentFine: {
//     alignItems: "flex-end",
//   },
//   studentFineValue: {
//     fontSize: 20,
//     fontWeight: "800",
//     color: "#0C1A22",
//   },
//   studentFineLabel: {
//     fontSize: 10,
//     color: "#64748B",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },

//   studentBooks: {
//     marginBottom: 10,
//   },
//   sectionLabel: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#64748B",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//     marginBottom: 6,
//   },
//   bookItem: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     backgroundColor: "#F8FAFC",
//     padding: 10,
//     borderRadius: 10,
//     marginBottom: 4,
//     borderWidth: 1,
//     borderColor: "rgba(0,0,0,0.03)",
//   },
//   bookItemOverdue: {
//     backgroundColor: "rgba(244,67,54,0.05)",
//     borderColor: "rgba(244,67,54,0.1)",
//   },
//   bookItemLeft: {
//     flex: 1,
//   },
//   bookItemTitle: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   overdueBadge: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//     marginTop: 2,
//   },
//   overdueText: {
//     fontSize: 11,
//     fontWeight: "600",
//     color: "#F44336",
//   },
//   bookItemActions: {
//     flexDirection: "row",
//     gap: 4,
//   },
//   bookActionBtn: {
//     width: 30,
//     height: 30,
//     borderRadius: 6,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   noBooksContainer: {
//     backgroundColor: "#F8FAFC",
//     padding: 12,
//     borderRadius: 10,
//     alignItems: "center",
//   },
//   noBooksText: {
//     fontSize: 13,
//     color: "#94a3b8",
//     fontStyle: "italic",
//   },

//   studentActions: {
//     flexDirection: "row",
//     gap: 8,
//   },
//   studentActionBtn: {
//     flex: 1,
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     paddingVertical: 10,
//     borderRadius: 10,
//     gap: 6,
//   },
//   historyBtn: {
//     backgroundColor: "rgba(91,184,212,0.08)",
//     borderWidth: 1,
//     borderColor: "rgba(91,184,212,0.2)",
//   },
//   historyBtnText: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#5BB8D4",
//   },
//   issueBtn: {
//     backgroundColor: "#0C1A22",
//   },
//   issueBtnText: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#fff",
//   },

//   // ─── History View ──────────────────────────────────────────
//   historyTitle: {
//     fontSize: 20,
//     fontWeight: "800",
//     color: "#0C1A22",
//     marginBottom: 12,
//   },
//   historyItem: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 14,
//     marginBottom: 10,
//     borderWidth: 1,
//     borderColor: "rgba(0,0,0,0.05)",
//   },
//   historyItemCompact: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 12,
//     marginBottom: 8,
//     borderWidth: 1,
//     borderColor: "rgba(0,0,0,0.05)",
//   },
//   historyItemHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 4,
//   },
//   historyBookTitle: {
//     fontSize: 15,
//     fontWeight: "700",
//     color: "#0C1A22",
//     flex: 1,
//   },
//   historyStudent: {
//     fontSize: 14,
//     color: "#64748B",
//     marginBottom: 6,
//   },
//   historyDetails: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     paddingVertical: 6,
//   },
//   historyDetailsCompact: {
//     flexDirection: "row",
//     gap: 12,
//     flexWrap: "wrap",
//     paddingVertical: 4,
//   },
//   historyDetailLabel: {
//     fontSize: 11,
//     color: "#94a3b8",
//   },
//   historyDetailValue: {
//     fontSize: 13,
//     color: "#0C1A22",
//     fontWeight: "500",
//   },
//   historyEditBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "flex-end",
//     gap: 4,
//     marginTop: 6,
//     paddingTop: 6,
//     borderTopWidth: 1,
//     borderTopColor: "#F1F5F9",
//   },
//   historyEditText: {
//     fontSize: 12,
//     fontWeight: "600",
//     color: "#1a237e",
//   },
//   historySectionTitle: {
//     fontSize: 15,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginVertical: 8,
//   },

//   // ─── Status Chip ──────────────────────────────────────────
//   statusChip: {
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 6,
//   },
//   statusChipText: {
//     fontSize: 11,
//     fontWeight: "700",
//   },

//   // ─── Pagination ────────────────────────────────────────────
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

//   // ─── Empty State ──────────────────────────────────────────
//   emptyContainer: {
//     alignItems: "center",
//     justifyContent: "center",
//     paddingVertical: 60,
//   },
//   emptyTitle: {
//     fontSize: 16,
//     fontWeight: "600",
//     color: "#94a3b8",
//     marginTop: 8,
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
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#1a237e",
//     textAlign: "center",
//     marginBottom: 16,
//   },
//   modalSub: {
//     fontSize: 13,
//     color: "#64748B",
//     textAlign: "center",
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
//   saveButton: {
//     backgroundColor: "#1a237e",
//   },
//   saveButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },

//   // ─── Form ──────────────────────────────────────────────────
//   field: {
//     marginBottom: 14,
//   },
//   label: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#1e293b",
//     marginBottom: 4,
//   },
//   formInput: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 14,
//     backgroundColor: "#fff",
//     color: "#0C1A22",
//   },
//   formInputDisabled: {
//     backgroundColor: "#F8FAFC",
//   },
//   formRow: {
//     flexDirection: "row",
//   },
//   helperText: {
//     fontSize: 11,
//     color: "#64748B",
//     marginTop: 4,
//   },
//   issueStudentBox: {
//     backgroundColor: "rgba(91,184,212,0.05)",
//     padding: 12,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: "rgba(91,184,212,0.2)",
//     borderStyle: "dashed",
//     marginBottom: 14,
//   },
//   issueStudentLabel: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#64748B",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   issueStudentName: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginTop: 2,
//   },

//   // ─── Book Select ──────────────────────────────────────────
//   bookSelectContainer: {
//     gap: 4,
//   },
//   bookOption: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     padding: 10,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     backgroundColor: "#fff",
//   },
//   bookOptionSelected: {
//     borderColor: "#1a237e",
//     backgroundColor: "rgba(26,35,126,0.05)",
//   },
//   bookOptionText: {
//     fontSize: 13,
//     color: "#0C1A22",
//     flex: 1,
//   },
//   bookOptionTextSelected: {
//     fontWeight: "600",
//     color: "#1a237e",
//   },

//   // ─── Return Modal ──────────────────────────────────────────
//   returnBox: {
//     alignItems: "center",
//     padding: 16,
//     backgroundColor: "rgba(76,175,80,0.05)",
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: "rgba(76,175,80,0.2)",
//     marginBottom: 14,
//   },
//   returnBoxTitle: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginTop: 6,
//   },
//   returnBoxSub: {
//     fontSize: 13,
//     color: "#64748B",
//   },

//   // ─── View Modal ──────────────────────────────────────────
//   viewHeaderModal: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-start",
//     marginBottom: 12,
//   },
//   detailBox: {
//     backgroundColor: "#F8FAFC",
//     padding: 12,
//     borderRadius: 10,
//     marginBottom: 8,
//   },
//   detailRow: {
//     flexDirection: "row",
//     gap: 12,
//     marginBottom: 8,
//   },
//   detailLabel: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#64748B",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   detailValue: {
//     fontSize: 15,
//     fontWeight: "600",
//     color: "#0C1A22",
//     marginTop: 2,
//   },
//   detailSub: {
//     fontSize: 13,
//     color: "#64748B",
//     marginTop: 2,
//   },
// });


// ============ ui fixed code excel point =============

// screens/LibraryIssuedBooksScreen.js

import React, { useState, useEffect, useCallback, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
  RefreshControl,
  StatusBar,
  TextInput,
  Modal,
  FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

// ─── Helper ──────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return "N/A";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatCurrency = (amount) =>
  `₹${Number(amount).toLocaleString("en-IN", { minimumFractionDigits: 0 })}`;

// ─── Class Card Component ──────────────────────────────────
const ClassCard = ({ cls, onPress }) => {
  return (
    <TouchableOpacity style={styles.classCard} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.classCardHeader}>
        <View style={styles.classIcon}>
          <Ionicons name="school-outline" size={28} color="#5BB8D4" />
        </View>
        <View>
          <Text style={styles.classTitle}>Class {cls.class_id}</Text>
          <Text style={styles.classSection}>Section {cls.section_id}</Text>
        </View>
      </View>
      <View style={styles.classDivider} />
      <View style={styles.classStats}>
        <View style={styles.classStat}>
          <Text style={styles.classStatLabel}>STUDENTS</Text>
          <View style={styles.classStatRow}>
            <Ionicons name="people-outline" size={16} color="#64748B" />
            <Text style={styles.classStatValue}>{cls.total_students}</Text>
          </View>
        </View>
        <View style={styles.classStat}>
          <Text style={styles.classStatLabel}>ACTIVE ISSUES</Text>
          <View style={styles.classStatRow}>
            <Ionicons name="book-outline" size={16} color="#5BB8D4" />
            <Text style={[styles.classStatValue, { color: "#5BB8D4" }]}>
              {cls.active_issuances || 0}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

// ─── Student Card Component ────────────────────────────────
// const StudentCard = ({ student, onIssue, onHistory, onReturn, onView, onEdit }) => {
//   const currentFine = student.active_books?.reduce((acc, b) => {
//     if (b.is_overdue) {
//       return acc + (b.overdue_days || 0) * (student.fine_per_day || 0);
//     }
//     return acc;
//   }, 0) || 0;
  
//   const totalFine = (Number(student.library_fine) || 0) + currentFine;
//   const hasOverdue = student.active_books?.some(b => b.is_overdue);

//   return (
//     <View style={[styles.studentCard, hasOverdue && styles.studentCardOverdue]}>
//       <View style={styles.studentCardHeader}>
//         <View>
//           <Text style={styles.studentName}>{student.first_name} {student.last_name}</Text>
//           <Text style={styles.studentAdm}>Adm No: {student.admission_number}</Text>
//         </View>
//         <View style={styles.studentFine}>
//           <Text style={[styles.studentFineValue, totalFine > 0 && { color: "#F44336" }]}>
//             {formatCurrency(totalFine)}
//           </Text>
//           <Text style={styles.studentFineLabel}>Fine Balance</Text>
//         </View>
//       </View>

//       <View style={styles.studentBooks}>
//         <Text style={styles.sectionLabel}>BOOKS CURRENTLY ISSUED</Text>
//         {student.active_books && student.active_books.length > 0 ? (
//           student.active_books.map((book) => (
//             <View key={book.issue_id} style={[styles.bookItem, book.is_overdue && styles.bookItemOverdue]}>
//               <View style={styles.bookItemLeft}>
//                 <Text style={[styles.bookItemTitle, book.is_overdue && { color: "#F44336" }]}>
//                   {book.title}
//                 </Text>
//                 {book.is_overdue && (
//                   <View style={styles.overdueBadge}>
//                     <Ionicons name="alert-circle" size={12} color="#F44336" />
//                     <Text style={styles.overdueText}>Overdue</Text>
//                   </View>
//                 )}
//               </View>
//               <View style={styles.bookItemActions}>
//                 <TouchableOpacity
//                   style={[styles.bookActionBtn, { backgroundColor: "rgba(91,184,212,0.1)" }]}
//                   onPress={() => onView({ ...book, student })}
//                 >
//                   <Ionicons name="eye-outline" size={16} color="#5BB8D4" />
//                 </TouchableOpacity>
//                 <TouchableOpacity
//                   style={[styles.bookActionBtn, { backgroundColor: "rgba(76,175,80,0.1)" }]}
//                   onPress={() => onReturn(book.issue_id, book)}
//                 >
//                   <Ionicons name="checkmark-circle-outline" size={16} color="#4CAF50" />
//                 </TouchableOpacity>
//                 <TouchableOpacity
//                   style={[styles.bookActionBtn, { backgroundColor: "rgba(26,35,126,0.08)" }]}
//                   onPress={() => onEdit(book)}
//                 >
//                   <Ionicons name="create-outline" size={16} color="#1a237e" />
//                 </TouchableOpacity>
//               </View>
//             </View>
//           ))
//         ) : (
//           <View style={styles.noBooksContainer}>
//             <Text style={styles.noBooksText}>No books issued</Text>
//           </View>
//         )}
//       </View>

//       <View style={styles.studentActions}>
//         <TouchableOpacity
//           style={[styles.studentActionBtn, styles.historyBtn]}
//           onPress={() => onHistory(student)}
//         >
//           <Ionicons name="time-outline" size={18} color="#5BB8D4" />
//           <Text style={styles.historyBtnText}>History</Text>
//         </TouchableOpacity>
//         <TouchableOpacity
//           style={[styles.studentActionBtn, styles.issueBtn]}
//           onPress={() => onIssue(student)}
//         >
//           <Ionicons name="add" size={18} color="#fff" />
//           <Text style={styles.issueBtnText}>Issue Book</Text>
//         </TouchableOpacity>
//       </View>
//     </View>
//   );
// };

// ─── Student Card Component (updated) ──────────────────────
const StudentCard = ({ student, onIssue, onHistory, onReturn, onView, onEdit }) => {
  const currentFine = student.active_books?.reduce((acc, b) => {
    if (b.is_overdue) {
      return acc + (b.overdue_days || 0) * (student.fine_per_day || 0);
    }
    return acc;
  }, 0) || 0;
  
  const totalFine = (Number(student.library_fine) || 0) + currentFine;
  const hasOverdue = student.active_books?.some(b => b.is_overdue);

  return (
    <View style={[styles.studentCard, hasOverdue && styles.studentCardOverdue]}>
      <View style={styles.studentCardHeader}>
        <View>
          <Text style={styles.studentName}>{student.first_name} {student.last_name}</Text>
          <Text style={styles.studentAdm}>Adm No: {student.admission_number}</Text>
        </View>
        <View style={styles.studentFine}>
          <Text style={[styles.studentFineValue, totalFine > 0 && { color: "#F44336" }]}>
            {formatCurrency(totalFine)}
          </Text>
          <Text style={styles.studentFineLabel}>Fine Balance</Text>
        </View>
      </View>

      <View style={styles.studentBooks}>
        <Text style={styles.sectionLabel}>BOOKS CURRENTLY ISSUED</Text>
        {student.active_books && student.active_books.length > 0 ? (
          student.active_books.map((book) => (
            <View key={book.issue_id} style={[styles.bookItem, book.is_overdue && styles.bookItemOverdue]}>
              <View style={styles.bookItemLeft}>
                <Text style={[styles.bookItemTitle, book.is_overdue && { color: "#F44336" }]}>
                  {book.title}
                </Text>
                {book.is_overdue && (
                  <View style={styles.overdueBadge}>
                    <Ionicons name="alert-circle" size={12} color="#F44336" />
                    <Text style={styles.overdueText}>Overdue</Text>
                  </View>
                )}
              </View>
              <View style={styles.bookItemActions}>
                <TouchableOpacity
                  style={[styles.bookActionBtn, { backgroundColor: "rgba(91,184,212,0.1)" }]}
                  onPress={() => onView({ ...book, student })}
                >
                  <Ionicons name="eye-outline" size={16} color="#5BB8D4" />
                </TouchableOpacity>
                {/* ─── FIX: Pass student.fine_per_day ────────── */}
                <TouchableOpacity
                  style={[styles.bookActionBtn, { backgroundColor: "rgba(76,175,80,0.1)" }]}
                  onPress={() => onReturn(book.issue_id, book, student.fine_per_day)}
                >
                  <Ionicons name="checkmark-circle-outline" size={16} color="#4CAF50" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.bookActionBtn, { backgroundColor: "rgba(26,35,126,0.08)" }]}
                  onPress={() => onEdit(book)}
                >
                  <Ionicons name="create-outline" size={16} color="#1a237e" />
                </TouchableOpacity>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.noBooksContainer}>
            <Text style={styles.noBooksText}>No books issued</Text>
          </View>
        )}
      </View>

      <View style={styles.studentActions}>
        <TouchableOpacity
          style={[styles.studentActionBtn, styles.historyBtn]}
          onPress={() => onHistory(student)}
        >
          <Ionicons name="time-outline" size={18} color="#5BB8D4" />
          <Text style={styles.historyBtnText}>History</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.studentActionBtn, styles.issueBtn]}
          onPress={() => onIssue(student)}
        >
          <Ionicons name="add" size={18} color="#fff" />
          <Text style={styles.issueBtnText}>Issue Book</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ─── Main Component ──────────────────────────────────────
export default function LibraryIssuedBooksScreen({ navigation, route }) {
  const { schoolId: routeSchoolId, libraryId: routeLibraryId } = route.params || {};
  const { userData } = useContext(AuthContext);

  const [view, setView] = useState("classes");
  const [selectedClass, setSelectedClass] = useState(null);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [issuedHistory, setIssuedHistory] = useState([]);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [libraryId, setLibraryId] = useState(null);
  const rowsPerPage = 10;

  // ─── Book selection dropdown state ──────────────────────
  const [bookDropdownVisible, setBookDropdownVisible] = useState(false);
  const [bookSearch, setBookSearch] = useState("");

  // Modal states
  const [openIssueModal, setOpenIssueModal] = useState(false);
  const [openReturnModal, setOpenReturnModal] = useState(false);
  const [openHistoryModal, setOpenHistoryModal] = useState(false);
  const [openViewModal, setOpenViewModal] = useState(false);
  const [openEditModal, setOpenEditModal] = useState(false);

  const [activeStudent, setActiveStudent] = useState(null);
  const [selectedIssuance, setSelectedIssuance] = useState(null);
  const [studentIssues, setStudentIssues] = useState([]);

  const [issueData, setIssueData] = useState({
    student_id: null,
    book_id: null,
    student_name: "",
    issue_date: new Date().toISOString().split("T")[0],
    due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
  });

  const [returnInfo, setReturnInfo] = useState({
    issue_id: null,
    fine_amount: 0,
    isOverdue: false,
  });

  const [editData, setEditData] = useState({
    issue_id: null,
    book_id: null,
    issue_date: "",
    due_date: "",
    status: "",
    fine_amount: 0,
    book_title: "",
  });

  // ─── Get Library ID ──────────────────────────────────────
  useEffect(() => {
    if (userData) {
      const libId = routeLibraryId || userData?.library_id || 1;
      setLibraryId(libId);
    }
  }, [userData, routeLibraryId]);

  // ─── Fetch Data ──────────────────────────────────────────
  const fetchClasses = useCallback(async () => {
    if (!libraryId) return;
    setLoading(true);
    try {
      const url = `${API_URL}/library/classes?library_id=${libraryId}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch classes");
      const data = await response.json();
      setClasses(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("Error", "Failed to load classes.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [libraryId]);

  const fetchStudentsByClass = useCallback(async (classId, sectionId) => {
    setLoading(true);
    try {
      const url = `${API_URL}/library/students?class_id=${classId}&section_id=${sectionId}&library_id=${libraryId}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch students");
      const data = await response.json();
      setStudents(Array.isArray(data) ? data : []);
      setSelectedClass({ class_id: classId, section_id: sectionId });
      setView("students");
    } catch (error) {
      Alert.alert("Error", "Failed to load students.");
    } finally {
      setLoading(false);
    }
  }, [libraryId]);

  const fetchGlobalHistory = useCallback(async () => {
    setLoading(true);
    try {
      const url = `${API_URL}/library/issued-books?status=returned&library_id=${libraryId}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch history");
      const data = await response.json();
      setIssuedHistory(Array.isArray(data) ? data : []);
      setView("history");
    } catch (error) {
      Alert.alert("Error", "Failed to load history.");
    } finally {
      setLoading(false);
    }
  }, [libraryId]);

  const fetchAvailableBooks = useCallback(async () => {
    try {
      const url = `${API_URL}/library/books?library_id=${libraryId}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch books");
      const data = await response.json();
      setBooks((Array.isArray(data) ? data : []).filter(b => b.available_quantity > 0));
    } catch (error) {
      console.error("Error fetching books:", error);
    }
  }, [libraryId]);

  const fetchStudentReturnHistory = useCallback(async (student) => {
    try {
      const url = `${API_URL}/library/issued-books?student_id=${student.student_id}&status=returned&library_id=${libraryId}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch history");
      const data = await response.json();
      setStudentIssues(Array.isArray(data) ? data : []);
      setActiveStudent(student);
      setOpenHistoryModal(true);
    } catch (error) {
      Alert.alert("Error", "Failed to load student history.");
    }
  }, [libraryId]);

  useEffect(() => {
    if (libraryId) {
      fetchClasses();
      fetchAvailableBooks();
    }
  }, [libraryId]);

  const onRefresh = () => {
    setRefreshing(true);
    if (view === "classes") fetchClasses();
    else if (view === "students" && selectedClass) {
      fetchStudentsByClass(selectedClass.class_id, selectedClass.section_id);
    } else if (view === "history") fetchGlobalHistory();
  };

  // ─── Handlers ─────────────────────────────────────────────
  const handleIssue = async () => {
    if (!issueData.student_id || !issueData.book_id) {
      Alert.alert("Validation", "Please select both a student and a book.");
      return;
    }
    try {
      const response = await fetch(`${API_URL}/library/issue`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(issueData),
      });
      if (!response.ok) throw new Error("Failed to issue book");
      Alert.alert("Success", "Book issued successfully!");
      setOpenIssueModal(false);
      if (view === "students" && selectedClass) {
        fetchStudentsByClass(selectedClass.class_id, selectedClass.section_id);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to issue book.");
    }
  };

  // const handleReturn = async () => {
  //   try {
  //     const response = await fetch(`${API_URL}/library/return`, {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify(returnInfo),
  //     });
  //     if (!response.ok) throw new Error("Failed to return book");
  //     Alert.alert("Success", "Book returned successfully!");
  //     setOpenReturnModal(false);
  //     if (view === "students" && selectedClass) {
  //       fetchStudentsByClass(selectedClass.class_id, selectedClass.section_id);
  //     }
  //   } catch (error) {
  //     Alert.alert("Error", "Failed to return book.");
  //   }
  // };
 const handleReturn = async () => {
    if (returnInfo.isOverdue && (!returnInfo.fine_amount || Number(returnInfo.fine_amount) <= 0)) {
      Alert.alert("Validation", "This book is overdue. Please collect the fine before returning.");
      return;
    }
    try {
      const payload = {
        issue_id: returnInfo.issue_id,
        fine_amount: Number(returnInfo.fine_amount) || 0,
      };
      const response = await fetch(`${API_URL}/library/return`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Failed to return book");
      Alert.alert("Success", "Book returned successfully!");
      setOpenReturnModal(false);
      if (view === "students" && selectedClass) {
        fetchStudentsByClass(selectedClass.class_id, selectedClass.section_id);
      }
      if (view === "history") fetchGlobalHistory();
    } catch (error) {
      Alert.alert("Error", "Failed to return book.");
    }
  };

  const handleEditIssuance = async () => {
    try {
      const response = await fetch(`${API_URL}/library/issued-books/${editData.issue_id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editData),
      });
      if (!response.ok) throw new Error("Failed to update");
      Alert.alert("Success", "Issuance updated successfully!");
      setOpenEditModal(false);
      if (view === "students" && selectedClass) {
        fetchStudentsByClass(selectedClass.class_id, selectedClass.section_id);
      }
      if (view === "history") fetchGlobalHistory();
    } catch (error) {
      Alert.alert("Error", "Failed to update issuance.");
    }
  };

  const openIssueForStudent = (student) => {
    setIssueData({
      ...issueData,
      student_id: student.student_id,
      student_name: `${student.first_name} ${student.last_name}`,
      issue_date: new Date().toISOString().split("T")[0],
      due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    });
    setOpenIssueModal(true);
  };

  // const openReturnAction = (issueId, book) => {
  //   const isOverdue = book?.is_overdue || false;
  //   const fine = isOverdue ? (book.overdue_days || 0) * (book.fine_per_day || 0) : 0;
  //   console.log(fine)
  //   setReturnInfo({ issue_id: issueId, fine_amount: fine, isOverdue });
  //   setOpenReturnModal(true);
  // };
const openReturnAction = (issueId, book, finePerDay) => {
    const isOverdue = book?.is_overdue || false;
    const overdueDays = book?.overdue_days || 0;
    const fine = isOverdue ? overdueDays * (finePerDay || 0) : 0;

    setReturnInfo({
      issue_id: issueId,
      fine_amount: fine,
      isOverdue,
      overdue_days: overdueDays,
      fine_per_day: finePerDay || 0,
      book_title: book?.title || "",
    });
    setOpenReturnModal(true);
  };

  const openViewAction = (data) => {
    setSelectedIssuance(data);
    setOpenViewModal(true);
  };

  const openEditAction = (issuance) => {
    setEditData({
      issue_id: issuance.issue_id,
      book_id: issuance.book_id,
      issue_date: new Date(issuance.issue_date).toISOString().split("T")[0],
      due_date: new Date(issuance.due_date).toISOString().split("T")[0],
      status: issuance.status || "issued",
      fine_amount: issuance.fine_amount || 0,
      book_title: issuance.title || issuance.book_title || "",
    });
    setOpenEditModal(true);
  };

  // ─── Book selection helpers ──────────────────────────────
  const filteredBooksForDropdown = books.filter(b =>
    b.title?.toLowerCase().includes(bookSearch.toLowerCase()) ||
    b.author?.toLowerCase().includes(bookSearch.toLowerCase())
  );

  const selectBook = (book) => {
    setIssueData({ ...issueData, book_id: book.book_id });
    setBookDropdownVisible(false);
    setBookSearch("");
  };

  // ─── Filter Students ──────────────────────────────────────
  const filteredStudents = students.filter(s =>
    `${s.first_name} ${s.last_name}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.admission_number?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const paginatedStudents = filteredStudents.slice((page - 1) * rowsPerPage, page * rowsPerPage);
  const totalPages = Math.ceil(filteredStudents.length / rowsPerPage);

  // ─── Render ──────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#1a237e" />
        <Text style={styles.loadingText}>Loading library data...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fbfcfd" />

      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
          activeOpacity={0.7}
        >
          <Ionicons name="arrow-back" size={24} color="#0C1A22" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {view === "classes" ? "Select Class" : 
           view === "students" ? `Class ${selectedClass?.class_id} - ${selectedClass?.section_id}` :
           "Returned History"}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {view === "classes" ? (
          // ─── Classes View ──────────────────────────────────────
          <>
            <View style={styles.viewHeader}>
              <View>
                <Text style={styles.viewTitle}>Select Class</Text>
                <Text style={styles.viewSub}>Select a class to manage students and books issuance</Text>
              </View>
              <TouchableOpacity
                style={styles.historyButton}
                onPress={fetchGlobalHistory}
              >
                <Ionicons name="time-outline" size={18} color="#1a237e" />
                <Text style={styles.historyButtonText}>View History</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.classGrid}>
              {classes.map((cls, index) => (
                <ClassCard
                  key={index}
                  cls={cls}
                  onPress={() => fetchStudentsByClass(cls.class_id, cls.section_id)}
                />
              ))}
              {classes.length === 0 && (
                <View style={styles.emptyContainer}>
                  <Ionicons name="school-outline" size={48} color="#CBD5E1" />
                  <Text style={styles.emptyTitle}>No classes found</Text>
                </View>
              )}
            </View>
          </>
        ) : view === "students" ? (
          // ─── Students View ──────────────────────────────────────
          <>
            <View style={styles.viewHeader}>
              <TouchableOpacity
                style={styles.backToClasses}
                onPress={() => {
                  setView("classes");
                  fetchClasses();
                }}
              >
                <Ionicons name="arrow-back" size={20} color="#0C1A22" />
                <Text style={styles.backToClassesText}>Back to Classes</Text>
              </TouchableOpacity>
            </View>

            {/* Stats */}
            <View style={styles.statsRow}>
              <View style={[styles.statCard, { backgroundColor: "rgba(91,184,212,0.05)" }]}>
                <Text style={styles.statLabel}>TOTAL ISSUED</Text>
                <Text style={[styles.statValue, { color: "#5BB8D4" }]}>
                  {students.reduce((acc, s) => acc + (s.active_books?.length || 0), 0)}
                </Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: "rgba(244,67,54,0.05)" }]}>
                <Text style={styles.statLabel}>OVERDUE BOOKS</Text>
                <Text style={[styles.statValue, { color: "#F44336" }]}>
                  {students.reduce((acc, s) => acc + (s.active_books?.filter(b => b.is_overdue).length || 0), 0)}
                </Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: "rgba(76,175,80,0.05)" }]}>
                <Text style={styles.statLabel}>PENDING FINE</Text>
                <Text style={[styles.statValue, { color: "#4CAF50" }]}>
                  {formatCurrency(students.reduce((acc, s) => {
                    const fine = s.active_books?.reduce((f, b) => {
                      if (b.is_overdue) return f + (b.overdue_days || 0) * (s.fine_per_day || 0);
                      return f;
                    }, 0) || 0;
                    return acc + (Number(s.library_fine) || 0) + fine;
                  }, 0))}
                </Text>
              </View>
            </View>

            {/* Search */}
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={20} color="#94a3b8" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search students..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholderTextColor="#94a3b8"
              />
            </View>

            {/* Student Cards */}
            {paginatedStudents.map((student) => (
              <StudentCard
                key={student.student_id}
                student={student}
                onIssue={openIssueForStudent}
                onHistory={fetchStudentReturnHistory}
                onReturn={openReturnAction}
                onView={openViewAction}
                onEdit={openEditAction}
              />
            ))}

            {filteredStudents.length === 0 && (
              <View style={styles.emptyContainer}>
                <Ionicons name="people-outline" size={48} color="#CBD5E1" />
                <Text style={styles.emptyTitle}>No students found</Text>
              </View>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <View style={styles.pagination}>
                <TouchableOpacity
                  style={[styles.pageBtn, page === 1 && styles.pageBtnDisabled]}
                  onPress={() => setPage(page - 1)}
                  disabled={page === 1}
                >
                  <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
                </TouchableOpacity>
                <Text style={styles.pageText}>{page} / {totalPages}</Text>
                <TouchableOpacity
                  style={[styles.pageBtn, page === totalPages && styles.pageBtnDisabled]}
                  onPress={() => setPage(page + 1)}
                  disabled={page === totalPages}
                >
                  <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
                </TouchableOpacity>
              </View>
            )}
          </>
        ) : (
          // ─── History View ──────────────────────────────────────
          <>
            <View style={styles.viewHeader}>
              <TouchableOpacity
                style={styles.backToClasses}
                onPress={() => {
                  setView("classes");
                  fetchClasses();
                }}
              >
                <Ionicons name="arrow-back" size={20} color="#0C1A22" />
                <Text style={styles.backToClassesText}>Back to Classes</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.historyTitle}>Returned History</Text>

            {issuedHistory.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="time-outline" size={48} color="#CBD5E1" />
                <Text style={styles.emptyTitle}>No returned records found</Text>
              </View>
            ) : (
              issuedHistory.map((item) => (
                <View key={item.issue_id} style={styles.historyItem}>
                  <View style={styles.historyItemHeader}>
                    <Text style={styles.historyBookTitle}>{item.title}</Text>
                    <View style={[styles.statusChip, 
                      { backgroundColor: item.status === "returned" ? "rgba(76,175,80,0.1)" : "rgba(91,184,212,0.1)" }
                    ]}>
                      <Text style={[styles.statusChipText,
                        { color: item.status === "returned" ? "#4CAF50" : "#5BB8D4" }
                      ]}>
                        {item.status?.toUpperCase() || "ISSUED"}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.historyStudent}>{item.first_name} {item.last_name}</Text>
                  <View style={styles.historyDetails}>
                    <View>
                      <Text style={styles.historyDetailLabel}>Issue Date</Text>
                      <Text style={styles.historyDetailValue}>{formatDate(item.issue_date)}</Text>
                    </View>
                    <View>
                      <Text style={styles.historyDetailLabel}>Return Date</Text>
                      <Text style={[styles.historyDetailValue, { color: "#4CAF50" }]}>
                        {formatDate(item.return_date)}
                      </Text>
                    </View>
                    <View>
                      <Text style={styles.historyDetailLabel}>Fine</Text>
                      <Text style={[styles.historyDetailValue, { fontWeight: "700" }]}>
                        {formatCurrency(item.fine_amount || 0)}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={styles.historyEditBtn}
                    onPress={() => openEditAction(item)}
                  >
                    <Ionicons name="create-outline" size={16} color="#1a237e" />
                    <Text style={styles.historyEditText}>Edit</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </>
        )}
      </ScrollView>

      {/* ─── Issue Book Modal ─────────────────────────────────── */}
      <Modal visible={openIssueModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Issue Book</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.issueStudentBox}>
                <Text style={styles.issueStudentLabel}>ISSUING TO</Text>
                <Text style={styles.issueStudentName}>{issueData.student_name}</Text>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Select Book</Text>
                <TouchableOpacity
                  style={styles.bookSelectButton}
                  onPress={() => setBookDropdownVisible(true)}
                >
                  <Text style={[
                    styles.bookSelectText,
                    issueData.book_id ? styles.bookSelectTextSelected : null
                  ]}>
                    {issueData.book_id
                      ? books.find(b => b.book_id === issueData.book_id)?.title || "Book selected"
                      : "Choose a book..."}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color="#94a3b8" />
                </TouchableOpacity>
              </View>

              <View style={styles.formRow}>
                <View style={[styles.field, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.label}>Issue Date</Text>
                  <TextInput
                    style={styles.formInput}
                    value={issueData.issue_date}
                    onChangeText={(text) => setIssueData({ ...issueData, issue_date: text })}
                    placeholder="YYYY-MM-DD"
                  />
                </View>
                <View style={[styles.field, { flex: 1, marginLeft: 8 }]}>
                  <Text style={styles.label}>Due Date</Text>
                  <TextInput
                    style={styles.formInput}
                    value={issueData.due_date}
                    onChangeText={(text) => setIssueData({ ...issueData, due_date: text })}
                    placeholder="YYYY-MM-DD"
                  />
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setOpenIssueModal(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleIssue}>
                <Text style={styles.saveButtonText}>Confirm & Issue</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Book Selection Dropdown Modal ────────────────────── */}
      <Modal visible={bookDropdownVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: "70%" }]}>
            <View style={styles.dropdownHeader}>
              <Text style={styles.modalTitle}>Select Book</Text>
              <TouchableOpacity onPress={() => setBookDropdownVisible(false)}>
                <Ionicons name="close" size={24} color="#0C1A22" />
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.dropdownSearch}
              placeholder="Search books..."
              value={bookSearch}
              onChangeText={setBookSearch}
              placeholderTextColor="#94a3b8"
            />
            <FlatList
              data={filteredBooksForDropdown}
              keyExtractor={(item) => String(item.book_id)}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.dropdownItem,
                    issueData.book_id === item.book_id && styles.dropdownItemSelected,
                  ]}
                  onPress={() => selectBook(item)}
                >
                  <View>
                    <Text style={styles.dropdownItemTitle}>{item.title}</Text>
                    <Text style={styles.dropdownItemSub}>
                      {item.author} · {item.available_quantity} available
                    </Text>
                  </View>
                  {issueData.book_id === item.book_id && (
                    <Ionicons name="checkmark-circle" size={20} color="#1a237e" />
                  )}
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={styles.dropdownEmpty}>No books available</Text>
              }
            />
          </View>
        </View>
      </Modal>

      {/* ─── Return Book Modal ─────────────────────────────────── */}
      {/* <Modal visible={openReturnModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: 400 }]}>
            <Text style={styles.modalTitle}>Return Book</Text>
            <View style={styles.returnBox}>
              <Ionicons name="checkmark-circle" size={32} color="#4CAF50" />
              <Text style={styles.returnBoxTitle}>Mark as returned</Text>
              <Text style={styles.returnBoxSub}>Verify details below</Text>
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>Fine Amount (if any)</Text>
              <TextInput
                style={[styles.formInput, !returnInfo.isOverdue && styles.formInputDisabled]}
                value={String(returnInfo.fine_amount)}
                onChangeText={(text) => setReturnInfo({ ...returnInfo, fine_amount: parseFloat(text) || 0 })}
                keyboardType="numeric"
                editable={returnInfo.isOverdue}
                placeholder="0"
              />
              {!returnInfo.isOverdue && (
                <Text style={styles.helperText}>Book is returned on time. No fine required.</Text>
              )}
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setOpenReturnModal(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, { backgroundColor: "#4CAF50" }]} onPress={handleReturn}>
                <Text style={styles.saveButtonText}>Process Return</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal> */}
      <Modal visible={openReturnModal} transparent animationType="fade">
    <View style={styles.modalOverlay}>
      <View style={[styles.modalContent, { maxHeight: 500 }]}>
        <Text style={styles.modalTitle}>Return Book</Text>

        <View style={styles.returnBox}>
          <Ionicons name="checkmark-circle" size={32} color="#4CAF50" />
          <Text style={styles.returnBoxTitle}>Mark as returned</Text>
          <Text style={styles.returnBoxSub}>
            {returnInfo.isOverdue
              ? `This book is overdue by ${returnInfo.overdue_days || 0} day(s).`
              : "Book is returned on time."}
          </Text>
        </View>

        {returnInfo.book_title && (
          <View style={styles.field}>
            <Text style={styles.label}>Book</Text>
            <Text style={styles.bookTitleDisplay}>{returnInfo.book_title}</Text>
          </View>
        )}
        <View style={styles.field}>
          <Text style={styles.label}>
            Fine Amount {returnInfo.isOverdue ? "(collect from student)" : "(if any)"}
          </Text>
          <TextInput
            style={[
              styles.formInput,
              !returnInfo.isOverdue && styles.formInputDisabled,
              returnInfo.isOverdue && styles.formInputEditable,
            ]}
            value={String(returnInfo.fine_amount)}
            onChangeText={(text) => {
              const val = parseFloat(text) || 0;
              setReturnInfo({ ...returnInfo, fine_amount: val });
            }}
            keyboardType="numeric"
            editable={returnInfo.isOverdue}
            placeholder="0"
          />
          {returnInfo.isOverdue && (
            <Text style={styles.helperText}>
              Fine calculated: {returnInfo.overdue_days || 0} days × ₹{returnInfo.fine_per_day || 0} = ₹{returnInfo.fine_amount}
            </Text>
          )}
          {!returnInfo.isOverdue && (
            <Text style={styles.helperText}>No fine required – book returned on time.</Text>
          )}
        </View>

        <View style={styles.modalActions}>
          <TouchableOpacity
            style={[styles.modalButton, styles.cancelButton]}
            onPress={() => setOpenReturnModal(false)}
          >
           <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.modalButton,
              { backgroundColor: "#4CAF50" },
              returnInfo.isOverdue && (!returnInfo.fine_amount || returnInfo.fine_amount <= 0) && styles.disabledButton,
            ]}
            onPress={handleReturn}
            disabled={returnInfo.isOverdue && (!returnInfo.fine_amount || returnInfo.fine_amount <= 0)}
          >
            <Text style={styles.saveButtonText}>Process Return</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  </Modal>

      {/* ─── View Issuance Modal ─────────────────────────────────── */}
      <Modal visible={openViewModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.viewHeaderModal}>
              <Text style={styles.modalTitle}>Issuance Details</Text>
              <TouchableOpacity onPress={() => setOpenViewModal(false)}>
                <Ionicons name="close" size={24} color="#0C1A22" />
              </TouchableOpacity>
            </View>
            {selectedIssuance && (
              <ScrollView>
                <View style={styles.detailBox}>
                  <Text style={styles.detailLabel}>BOOK</Text>
                  <Text style={styles.detailValue}>{selectedIssuance.title}</Text>
                </View>
                <View style={styles.detailBox}>
                  <Text style={styles.detailLabel}>STUDENT</Text>
                  <Text style={styles.detailValue}>
                    {selectedIssuance.first_name} {selectedIssuance.last_name}
                  </Text>
                  <Text style={styles.detailSub}>
                    Admission: {selectedIssuance.admission_number}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.detailLabel}>ISSUE DATE</Text>
                    <Text style={styles.detailValue}>{formatDate(selectedIssuance.issue_date)}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.detailLabel}>DUE DATE</Text>
                    <Text style={[styles.detailValue, selectedIssuance.is_overdue && { color: "#F44336" }]}>
                      {formatDate(selectedIssuance.due_date)}
                    </Text>
                  </View>
                </View>
                {selectedIssuance.return_date && (
                  <View style={styles.detailRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.detailLabel}>RETURN DATE</Text>
                      <Text style={[styles.detailValue, { color: "#4CAF50" }]}>
                        {formatDate(selectedIssuance.return_date)}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.detailLabel}>FINE AMOUNT</Text>
                      <Text style={[styles.detailValue, selectedIssuance.fine_amount > 0 && { color: "#F44336" }]}>
                        {formatCurrency(selectedIssuance.fine_amount || 0)}
                      </Text>
                    </View>
                  </View>
                )}
                <View style={styles.detailBox}>
                  <Text style={styles.detailLabel}>STATUS</Text>
                  <View style={[styles.statusChip, 
                    { backgroundColor: selectedIssuance.status === "returned" ? "rgba(76,175,80,0.1)" : "rgba(91,184,212,0.1)" }
                  ]}>
                    <Text style={[styles.statusChipText,
                      { color: selectedIssuance.status === "returned" ? "#4CAF50" : "#5BB8D4" }
                    ]}>
                      {selectedIssuance.status?.toUpperCase() || "ISSUED"}
                    </Text>
                  </View>
                </View>
              </ScrollView>
            )}
            <TouchableOpacity style={[styles.modalButton, styles.saveButton, { width: "100%" }]} onPress={() => setOpenViewModal(false)}>
              <Text style={styles.saveButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ─── Edit Issuance Modal ─────────────────────────────────── */}
      <Modal visible={openEditModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Issuance</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.field}>
                <Text style={styles.label}>Book</Text>
                <TouchableOpacity
                  style={styles.bookSelectButton}
                  onPress={() => setBookDropdownVisible(true)}
                >
                  <Text style={[
                    styles.bookSelectText,
                    editData.book_id ? styles.bookSelectTextSelected : null
                  ]}>
                    {editData.book_id
                      ? books.find(b => b.book_id === editData.book_id)?.title || editData.book_title || "Book selected"
                      : "Choose a book..."}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color="#94a3b8" />
                </TouchableOpacity>
              </View>

              <View style={styles.formRow}>
                <View style={[styles.field, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.label}>Issue Date</Text>
                  <TextInput
                    style={styles.formInput}
                    value={editData.issue_date}
                    onChangeText={(text) => setEditData({ ...editData, issue_date: text })}
                    placeholder="YYYY-MM-DD"
                  />
                </View>
                <View style={[styles.field, { flex: 1, marginLeft: 8 }]}>
                  <Text style={styles.label}>Due Date</Text>
                  <TextInput
                    style={styles.formInput}
                    value={editData.due_date}
                    onChangeText={(text) => setEditData({ ...editData, due_date: text })}
                    placeholder="YYYY-MM-DD"
                  />
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setOpenEditModal(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleEditIssuance}>
                <Text style={styles.saveButtonText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Student History Modal ─────────────────────────────────── */}
      <Modal visible={openHistoryModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { maxHeight: "85%" }]}>
            <View style={styles.viewHeaderModal}>
              <View>
                <Text style={styles.modalTitle}>{activeStudent?.first_name} {activeStudent?.last_name}</Text>
                <Text style={styles.modalSub}>Admission No: {activeStudent?.admission_number}</Text>
              </View>
              <TouchableOpacity onPress={() => setOpenHistoryModal(false)}>
                <Ionicons name="close" size={24} color="#0C1A22" />
              </TouchableOpacity>
            </View>
            <Text style={styles.historySectionTitle}>Return History (Completed)</Text>
            
            {studentIssues.filter(i => i.status === "returned").length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="time-outline" size={48} color="#CBD5E1" />
                <Text style={styles.emptyTitle}>No returned records found</Text>
              </View>
            ) : (
              studentIssues.filter(i => i.status === "returned").map((issue) => (
                <View key={issue.issue_id} style={styles.historyItemCompact}>
                  <View style={styles.historyItemHeader}>
                    <Text style={styles.historyBookTitle}>{issue.title}</Text>
                    <View style={[styles.statusChip, { backgroundColor: "rgba(76,175,80,0.1)" }]}>
                      <Text style={[styles.statusChipText, { color: "#4CAF50" }]}>RETURNED</Text>
                    </View>
                  </View>
                  <View style={styles.historyDetailsCompact}>
                    <Text style={styles.historyDetailLabel}>Issued: {formatDate(issue.issue_date)}</Text>
                    <Text style={styles.historyDetailLabel}>Returned: {formatDate(issue.return_date)}</Text>
                    <Text style={[styles.historyDetailLabel, { fontWeight: "700" }]}>
                      Fine: {formatCurrency(issue.fine_amount || 0)}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.historyEditBtn}
                    onPress={() => {
                      setOpenHistoryModal(false);
                      openEditAction(issue);
                    }}
                  >
                    <Ionicons name="create-outline" size={16} color="#1a237e" />
                    <Text style={styles.historyEditText}>Edit</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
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
    backgroundColor: "#fbfcfd",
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

  // ─── Header ──────────────────────────────────────────────
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0C1A22",
  },

  content: {
    paddingHorizontal: 16,
    paddingBottom: 30,
  },

  // ─── View Header ──────────────────────────────────────────
  viewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: 16,
    flexWrap: "wrap",
  },
  viewTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#0C1A22",
  },
  viewSub: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 2,
  },
  historyButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 6,
  },
  historyButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1a237e",
  },
  backToClasses: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  backToClassesText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C1A22",
  },

  // ─── Class Cards ──────────────────────────────────────────
  classGrid: {
    gap: 12,
  },
  classCard: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderWidth: 0.5,
    borderColor: "rgba(0,0,0,0.06)",
    shadowColor: "#000",
    shadowOpacity: 0.02,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  classCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  classIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "rgba(91,184,212,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  classTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0C1A22",
  },
  classSection: {
    fontSize: 16,
    fontWeight: "600",
    color: "#5BB8D4",
  },
  classDivider: {
    height: 1,
    backgroundColor: "rgba(0,0,0,0.05)",
    marginVertical: 12,
  },
  classStats: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  classStat: {
    alignItems: "center",
  },
  classStatLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  classStatRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  classStatValue: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0C1A22",
  },

  // ─── Stats ────────────────────────────────────────────────
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 14,
  },
  statCard: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 0.5,
    borderColor: "rgba(0,0,0,0.04)",
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "800",
    marginTop: 2,
  },

  // ─── Search ──────────────────────────────────────────────
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: "rgba(0,0,0,0.06)",
    height: 44,
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#0C1A22",
    height: 44,
    paddingHorizontal: 8,
  },

  // ─── Student Cards ────────────────────────────────────────
  studentCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 0.5,
    borderColor: "rgba(0,0,0,0.06)",
    shadowColor: "#000",
    shadowOpacity: 0.02,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  studentCardOverdue: {
    // borderColor: "rgba(244,67,54,0.2)",
    // backgroundColor: "rgba(244,67,54,0.02)",
  },
  studentCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  studentName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
  },
  studentAdm: {
    fontSize: 12,
    color: "#64748B",
  },
  studentFine: {
    alignItems: "flex-end",
  },
  studentFineValue: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0C1A22",
  },
  studentFineLabel: {
    fontSize: 10,
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  studentBooks: {
    marginBottom: 10,
  },
  sectionLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  bookItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    padding: 10,
    borderRadius: 10,
    marginBottom: 4,
    borderWidth: 0.5,
    borderColor: "rgba(0,0,0,0.03)",
  },
  bookItemOverdue: {
    backgroundColor: "rgba(244,67,54,0.05)",
    borderColor: "rgba(244,67,54,0.1)",
  },
  bookItemLeft: {
    flex: 1,
  },
  bookItemTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0C1A22",
  },
  overdueBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  overdueText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#F44336",
  },
  bookItemActions: {
    flexDirection: "row",
    gap: 4,
  },
  bookActionBtn: {
    width: 30,
    height: 30,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  noBooksContainer: {
    backgroundColor: "#F8FAFC",
    padding: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  noBooksText: {
    fontSize: 13,
    color: "#94a3b8",
    fontStyle: "italic",
  },

  studentActions: {
    flexDirection: "row",
    gap: 8,
  },
  studentActionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
  },
  historyBtn: {
    backgroundColor: "rgba(91,184,212,0.08)",
    borderWidth: 0.5,
    borderColor: "rgba(91,184,212,0.2)",
  },
  historyBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#5BB8D4",
  },
  issueBtn: {
    backgroundColor: "#0C1A22",
  },
  issueBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#fff",
  },

  // ─── History View ──────────────────────────────────────────
  historyTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0C1A22",
    marginBottom: 12,
  },
  historyItem: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 0.5,
    borderColor: "rgba(0,0,0,0.06)",
  },
  historyItemCompact: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 0.5,
    borderColor: "rgba(0,0,0,0.06)",
  },
  historyItemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  historyBookTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0C1A22",
    flex: 1,
  },
  historyStudent: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 6,
  },
  historyDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
  },
  historyDetailsCompact: {
    flexDirection: "row",
    gap: 12,
    flexWrap: "wrap",
    paddingVertical: 4,
  },
  historyDetailLabel: {
    fontSize: 11,
    color: "#94a3b8",
  },
  historyDetailValue: {
    fontSize: 13,
    color: "#0C1A22",
    fontWeight: "500",
  },
  historyEditBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 4,
    marginTop: 6,
    paddingTop: 6,
    borderTopWidth: 0.5,
    borderTopColor: "#F1F5F9",
  },
  historyEditText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1a237e",
  },
  historySectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0C1A22",
    marginVertical: 8,
  },

  // ─── Status Chip ──────────────────────────────────────────
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusChipText: {
    fontSize: 11,
    fontWeight: "700",
  },

  // ─── Pagination ────────────────────────────────────────────
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    paddingVertical: 12,
  },
  pageBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 0.5,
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

  // ─── Empty State ──────────────────────────────────────────
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#94a3b8",
    marginTop: 8,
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
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1a237e",
    textAlign: "center",
    marginBottom: 16,
  },
  modalSub: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 16,
    borderTopWidth: 0.5,
    borderTopColor: "#F1F5F9",
    paddingTop: 16,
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
  saveButton: {
    backgroundColor: "#1a237e",
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "600",
  },

  // ─── Book Selection Dropdown ──────────────────────────────
  bookSelectButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 0.5,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  bookSelectText: {
    fontSize: 14,
    color: "#94a3b8",
  },
  bookSelectTextSelected: {
    color: "#0C1A22",
  },
  dropdownHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  dropdownSearch: {
    borderWidth: 0.5,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: "#F8FAFC",
    marginBottom: 12,
    color: "#0C1A22",
  },
  dropdownItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: "#F1F5F9",
  },
  dropdownItemSelected: {
    backgroundColor: "rgba(26,35,126,0.05)",
  },
  dropdownItemTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C1A22",
  },
  dropdownItemSub: {
    fontSize: 12,
    color: "#64748B",
  },
  dropdownEmpty: {
    textAlign: "center",
    color: "#94a3b8",
    paddingVertical: 20,
  },

  // ─── Form ──────────────────────────────────────────────────
  field: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 4,
  },
  formInput: {
    borderWidth: 0.5,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: "#fff",
    color: "#0C1A22",
  },
  formInputDisabled: {
    backgroundColor: "#F8FAFC",
  },
  formRow: {
    flexDirection: "row",
  },
  helperText: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 4,
  },
  issueStudentBox: {
    backgroundColor: "rgba(91,184,212,0.05)",
    padding: 12,
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: "rgba(91,184,212,0.2)",
    borderStyle: "dashed",
    marginBottom: 14,
  },
  issueStudentLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  issueStudentName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
    marginTop: 2,
  },

  // ─── Return Modal ──────────────────────────────────────────
  returnBox: {
    alignItems: "center",
    padding: 16,
    backgroundColor: "rgba(76,175,80,0.05)",
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: "rgba(76,175,80,0.2)",
    marginBottom: 14,
  },
  returnBoxTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
    marginTop: 6,
  },
  returnBoxSub: {
    fontSize: 13,
    color: "#64748B",
  },

  // ─── View Modal ──────────────────────────────────────────
  viewHeaderModal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  detailBox: {
    backgroundColor: "#F8FAFC",
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
  },
  detailRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  detailValue: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0C1A22",
    marginTop: 2,
  },
  detailSub: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },
});


