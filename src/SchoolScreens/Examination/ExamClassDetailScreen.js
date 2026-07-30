// // screens/ExamClassDetailScreen.js

// import React, { useState, useEffect, useCallback } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   FlatList,
//   TouchableOpacity,
//   Modal,
//   Alert,
//   ActivityIndicator,
//   RefreshControl,
//   Dimensions,
//   ScrollView,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import {SafeAreaView} from "react-native-safe-area-context"
// import { API_URL } from "@env";

// const { width } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your IP
// const ROWS_PER_PAGE = 10;

// // ─── Helper ──────────────────────────────────────────────
// const getGrade = (percentage) => {
//   if (percentage >= 75) return "A";
//   if (percentage >= 60) return "B";
//   if (percentage >= 45) return "C";
//   if (percentage >= 35) return "D";
//   return "E";
// };

// // ─── Main Component ──────────────────────────────────────
// export default function ExamClassDetailScreen({ navigation, route }) {
//   const { classId, className } = route.params || {};

//   // ─── State ──────────────────────────────────────────────
//   const [terms, setTerms] = useState([]);
//   const [selectedTerm, setSelectedTerm] = useState(null);
//   const [loadingTerms, setLoadingTerms] = useState(true);
//   const [loadingData, setLoadingData] = useState(false);
//   const [refreshing, setRefreshing] = useState(false);

//   const [students, setStudents] = useState([]);
//   const [structures, setStructures] = useState([]);
//   const [markData, setMarkData] = useState({});
//   const [total, setTotal] = useState(0);
//   const [page, setPage] = useState(0);

//   // Export states
//   const [exportingFull, setExportingFull] = useState(false);
//   const [exportingStudentId, setExportingStudentId] = useState(null);

//   // Mark Register modal
//   const [markRegisterOpen, setMarkRegisterOpen] = useState(false);

//   // Term dropdown modal
//   const [termModalVisible, setTermModalVisible] = useState(false);

//   // ─── Fetch Terms ────────────────────────────────────────
//   const fetchTerms = useCallback(async () => {
//     setLoadingTerms(true);
//     try {
//       const response = await fetch(`${API_URL}/exams/terms`);
//       const data = await response.json();
//       setTerms(Array.isArray(data) ? data : []);
//       if (data?.length > 0) {
//         setSelectedTerm(data[0].term_id);
//       }
//     } catch (error) {
//       Alert.alert("Error", "Failed to load exam terms.");
//     } finally {
//       setLoadingTerms(false);
//     }
//   }, []);

//   useEffect(() => {
//     fetchTerms();
//   }, [fetchTerms]);

//   // ─── Fetch Class Data ──────────────────────────────────
//   const fetchClassData = useCallback(async () => {
//     if (!selectedTerm || !classId) return;
//     setLoadingData(true);
//     try {
//       const url = `${API_URL}/exams/class-consolidated?term_id=${selectedTerm}&class_id=${classId}&page=${page + 1}&limit=${ROWS_PER_PAGE}`;
//       const response = await fetch(url);
//       const data = await response.json();
//       setStudents(data.students || []);
//       setStructures(data.structures || []);
//       setTotal(data.total || 0);

//       // Build mark map
//       const initial = {};
//       if (data.markMap) {
//         Object.entries(data.markMap).forEach(([key, m]) => {
//           initial[key] = {
//             marks_obtained: m.marks_obtained ?? "",
//             is_absent: Boolean(m.is_absent),
//           };
//         });
//       }
//       setMarkData(initial);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load class marks.");
//     } finally {
//       setLoadingData(false);
//       setRefreshing(false);
//     }
//   }, [selectedTerm, classId, page]);

//   useEffect(() => {
//     fetchClassData();
//   }, [fetchClassData]);

//   // Reset page when term changes
//   useEffect(() => {
//     setPage(0);
//   }, [selectedTerm]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchClassData();
//   };

//   // ─── Export Functions ──────────────────────────────────
//   const handleExportFull = async () => {
//     if (!selectedTerm) return;
//     setExportingFull(true);
//     try {
//       const response = await fetch(
//         `${API_URL}/exams/export?class_id=${classId}&term_id=${selectedTerm}`
//       );
//       // For now, simulate download by alerting
//       Alert.alert("Export", "Full marksheet exported successfully.");
//     } catch (error) {
//       Alert.alert("Error", "Export failed.");
//     } finally {
//       setExportingFull(false);
//     }
//   };

//   const handleExportStudent = async (studentId, rollNo) => {
//     if (!selectedTerm) return;
//     setExportingStudentId(studentId);
//     try {
//       const response = await fetch(
//         `${API_URL}/exams/export/student?class_id=${classId}&term_id=${selectedTerm}&student_id=${studentId}`
//       );
//       Alert.alert("Export", `Student report card for roll ${rollNo} exported.`);
//     } catch (error) {
//       Alert.alert("Error", "Student export failed.");
//     } finally {
//       setExportingStudentId(null);
//     }
//   };

//   // ─── Render ─────────────────────────────────────────────
//   if (loadingTerms) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0C1A22" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading terms...</Text>
//       </SafeAreaView>
//     );
//   }

//   // Filter subjects
//   const mainSubjects = structures.filter(
//     (s) => !s.subject_name.toLowerCase().includes("pt") && !s.subject_name.toLowerCase().includes("computer")
//   );
//   const gradedSubjects = structures.filter(
//     (s) => s.subject_name.toLowerCase().includes("pt") || s.subject_name.toLowerCase().includes("computer")
//   );

//   // ─── Build table columns ──────────────────────────────
//   // We'll build a list of column definitions for rendering
//   const columns = [];

//   // Student info columns
//   columns.push({ key: "roll", label: "Roll", width: 60 });
//   columns.push({ key: "name", label: "Student Name", width: 120 });
//   columns.push({ key: "action", label: "Action", width: 60 });

//   // Main subjects: each has C1, C2, Total, Grade
//   mainSubjects.forEach((sub) => {
//     const c1 = sub.components?.[0];
//     const c2 = sub.components?.[1];
//     const c1Label = c1 ? (c1.exam_name ? `${c1.exam_name} - ${c1.component_name}` : c1.component_name) : "C1";
//     const c2Label = c2 ? (c2.exam_name ? `${c2.exam_name} - ${c2.component_name}` : c2.component_name) : "C2";
//     const c1Max = c1 ? `(${c1.max_marks})` : "";
//     const c2Max = c2 ? `(${c2.max_marks})` : "";
//     columns.push({ key: `sub_${sub.structure_id}_c1`, label: `${c1Label} ${c1Max}`, width: 50 });
//     columns.push({ key: `sub_${sub.structure_id}_c2`, label: `${c2Label} ${c2Max}`, width: 50 });
//     columns.push({ key: `sub_${sub.structure_id}_total`, label: "Total", width: 50 });
//     columns.push({ key: `sub_${sub.structure_id}_grade`, label: "Grade", width: 50 });
//   });

//   // Overall main columns
//   columns.push({ key: "overall_total", label: "Total", width: 60 });
//   columns.push({ key: "overall_avg", label: "Avg %", width: 60 });
//   columns.push({ key: "overall_grade", label: "Grade", width: 60 });

//   // Graded subjects: each has C1, C2, Grade
//   gradedSubjects.forEach((sub) => {
//     const c1 = sub.components?.[0];
//     const c2 = sub.components?.[1];
//     const c1Label = c1 ? (c1.exam_name ? `${c1.exam_name} - ${c1.component_name}` : c1.component_name) : "C1";
//     const c2Label = c2 ? (c2.exam_name ? `${c2.exam_name} - ${c2.component_name}` : c2.component_name) : "C2";
//     const c1Max = c1 ? `(${c1.max_marks})` : "";
//     const c2Max = c2 ? `(${c2.max_marks})` : "";
//     columns.push({ key: `graded_${sub.structure_id}_c1`, label: `${c1Label} ${c1Max}`, width: 50 });
//     columns.push({ key: `graded_${sub.structure_id}_c2`, label: `${c2Label} ${c2Max}`, width: 50 });
//     columns.push({ key: `graded_${sub.structure_id}_grade`, label: "Grade", width: 50 });
//   });

//   // ─── Render Header ──────────────────────────────────────
//   const renderHeader = () => (
//     <View style={styles.headerRow}>
//       {columns.map((col) => (
//         <View key={col.key} style={[styles.headerCell, { width: col.width }]}>
//           <Text style={styles.headerCellText}>{col.label}</Text>
//         </View>
//       ))}
//     </View>
//   );

//   // ─── Render Row ──────────────────────────────────────────
//   const renderRow = ({ item: student, index }) => {
//     const rowData = {};
//     const maxSubjectMarks = 200;
//     let grandTotal = 0;

//     // Process main subjects
//     mainSubjects.forEach((sub) => {
//       const c1 = sub.components?.[0];
//       const c2 = sub.components?.[1];
//       const k1 = c1 ? `${student.student_id}_${c1.component_id}` : null;
//       const k2 = c2 ? `${student.student_id}_${c2.component_id}` : null;
//       const m1 = k1 ? markData[k1] : null;
//       const m2 = k2 ? markData[k2] : null;
//       let t1 = 0,
//         t2 = 0;
//       if (m1 && !m1.is_absent && m1.marks_obtained !== "") t1 = Number(m1.marks_obtained);
//       if (m2 && !m2.is_absent && m2.marks_obtained !== "") t2 = Number(m2.marks_obtained);
//       const total = t1 + t2;
//       const avg = total / 2;
//       grandTotal += total;

//       rowData[`sub_${sub.structure_id}_c1`] = m1?.is_absent ? "AB" : (m1?.marks_obtained ?? "—");
//       rowData[`sub_${sub.structure_id}_c2`] = m2?.is_absent ? "AB" : (m2?.marks_obtained ?? "—");
//       rowData[`sub_${sub.structure_id}_total`] = total;
//       rowData[`sub_${sub.structure_id}_grade`] = getGrade(avg);
//     });

//     // Overall
//     const overallAvg = (grandTotal / (mainSubjects.length * maxSubjectMarks || 1)) * 100;
//     rowData.overall_total = grandTotal;
//     rowData.overall_avg = overallAvg.toFixed(2) + "%";
//     rowData.overall_grade = getGrade(overallAvg);

//     // Graded subjects
//     gradedSubjects.forEach((sub) => {
//       const c1 = sub.components?.[0];
//       const c2 = sub.components?.[1];
//       const k1 = c1 ? `${student.student_id}_${c1.component_id}` : null;
//       const k2 = c2 ? `${student.student_id}_${c2.component_id}` : null;
//       const m1 = k1 ? markData[k1] : null;
//       const m2 = k2 ? markData[k2] : null;
//       let t1 = 0,
//         t2 = 0;
//       if (m1 && !m1.is_absent && m1.marks_obtained !== "") t1 = Number(m1.marks_obtained);
//       if (m2 && !m2.is_absent && m2.marks_obtained !== "") t2 = Number(m2.marks_obtained);
//       const avg = (t1 + t2) / 2;

//       rowData[`graded_${sub.structure_id}_c1`] = m1?.is_absent ? "AB" : (m1?.marks_obtained ?? "—");
//       rowData[`graded_${sub.structure_id}_c2`] = m2?.is_absent ? "AB" : (m2?.marks_obtained ?? "—");
//       rowData[`graded_${sub.structure_id}_grade`] = getGrade(avg);
//     });

//     // Build row cells in column order
//     const cells = columns.map((col) => {
//       let value = "";
//       let style = {};
//       if (col.key === "roll") {
//         value = student.roll_number || index + 1;
//       } else if (col.key === "name") {
//         value = `${student.first_name} ${student.last_name}`;
//       } else if (col.key === "action") {
//         // Return action button
//         return (
//           <View key={col.key} style={[styles.cell, { width: col.width, justifyContent: "center" }]}>
//             <TouchableOpacity
//               onPress={() => handleExportStudent(student.student_id, student.roll_number || index + 1)}
//               disabled={exportingStudentId === student.student_id}
//             >
//               {exportingStudentId === student.student_id ? (
//                 <ActivityIndicator size="small" color="#0C1A22" />
//               ) : (
//                 <Ionicons name="download-outline" size={18} color="#0C1A22" />
//               )}
//             </TouchableOpacity>
//           </View>
//         );
//       } else {
//         value = rowData[col.key] !== undefined ? rowData[col.key] : "—";
//         // Apply styles for totals
//         if (col.key === "overall_total" || col.key === "overall_avg") {
//           style = { fontWeight: "bold", color: "#B91C1C" };
//         } else if (col.key === "overall_grade") {
//           style = { fontWeight: "bold" };
//         } else if (col.key.includes("_grade") && !col.key.includes("overall")) {
//           style = { color: "#1B3A50", fontWeight: "bold" };
//         }
//       }
//       return (
//         <View key={col.key} style={[styles.cell, { width: col.width }]}>
//           <Text style={[styles.cellText, style]}>{String(value)}</Text>
//         </View>
//       );
//     });

//     return (
//       <View style={styles.row}>
//         {cells}
//       </View>
//     );
//   };

//   // ─── Render ─────────────────────────────────────────────
//   return (
//     <SafeAreaView style={styles.container}>
//       {/* ─── Header ────────────────────────────────────────── */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity>
//         <View style={styles.headerIcon}>
//           <Ionicons name="trophy" size={20} color="#fff" />
//         </View>
//         <Text style={styles.headerTitle}>Class {className} — Examination Data</Text>
//       </View>

//       {/* ─── Controls ──────────────────────────────────────── */}
//       <View style={styles.controls}>
//         <TouchableOpacity
//           style={styles.termSelector}
//           onPress={() => setTermModalVisible(true)}
//         >
//           <Text style={styles.termSelectorText}>
//             {terms.find((t) => t.term_id === selectedTerm)?.term_name || "Select Term"}
//           </Text>
//           <Ionicons name="chevron-down" size={18} color="#0C1A22" />
//         </TouchableOpacity>

//         <View style={styles.actionButtons}>
//           <TouchableOpacity
//             style={[styles.actionBtn, styles.exportBtn]}
//             onPress={handleExportFull}
//             disabled={exportingFull || students.length === 0}
//           >
//             {exportingFull ? (
//               <ActivityIndicator size="small" color="#fff" />
//             ) : (
//               <>
//                 <Ionicons name="download" size={16} color="#fff" />
//                 <Text style={styles.actionBtnText}>Export Class</Text>
//               </>
//             )}
//           </TouchableOpacity>

//           <TouchableOpacity
//             style={[styles.actionBtn, styles.markRegisterBtn]}
//             onPress={() => setMarkRegisterOpen(true)}
//             disabled={terms.length === 0}
//           >
//             <Ionicons name="book" size={16} color="#0C1A22" />
//             <Text style={[styles.actionBtnText, styles.markRegisterBtnText]}>Mark Register</Text>
//           </TouchableOpacity>
//         </View>
//       </View>

//       {/* ─── Term Modal ────────────────────────────────────── */}
//       <Modal visible={termModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Select Exam Term</Text>
//             {terms.map((t) => (
//               <TouchableOpacity
//                 key={t.term_id}
//                 style={[
//                   styles.termOption,
//                   selectedTerm === t.term_id && styles.termOptionActive,
//                 ]}
//                 onPress={() => {
//                   setSelectedTerm(t.term_id);
//                   setTermModalVisible(false);
//                 }}
//               >
//                 <Text
//                   style={[
//                     styles.termOptionText,
//                     selectedTerm === t.term_id && styles.termOptionTextActive,
//                   ]}
//                 >
//                   {t.term_name}
//                 </Text>
//                 {selectedTerm === t.term_id && (
//                   <Ionicons name="checkmark" size={18} color="#0C1A22" />
//                 )}
//               </TouchableOpacity>
//             ))}
//             <TouchableOpacity
//               style={styles.modalCancel}
//               onPress={() => setTermModalVisible(false)}
//             >
//               <Text style={styles.modalCancelText}>Cancel</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Table ──────────────────────────────────────────── */}
//       {loadingData ? (
//         <View style={styles.center}>
//           <ActivityIndicator size="large" color="#0C1A22" />
//         </View>
//       ) : structures.length === 0 ? (
//         <View style={styles.emptyState}>
//           <Ionicons name="document-text-outline" size={48} color="#CBD5E1" />
//           <Text style={styles.emptyTitle}>No Exam Structures Found</Text>
//           <Text style={styles.emptySub}>
//             Subject teachers need to setup their exam structures first.
//           </Text>
//         </View>
//       ) : (
//         <View style={styles.tableContainer}>
//           <ScrollView horizontal showsHorizontalScrollIndicator={true}>
//             <View>
//               {/* Header */}
//               <View style={styles.headerRow}>
//                 {columns.map((col) => (
//                   <View key={col.key} style={[styles.headerCell, { width: col.width }]}>
//                     <Text style={styles.headerCellText}>{col.label}</Text>
//                   </View>
//                 ))}
//               </View>

//               {/* Data */}
//               {students.length === 0 ? (
//                 <View style={styles.emptyRows}>
//                   <Text style={styles.emptyRowsText}>No students found.</Text>
//                 </View>
//               ) : (
//                 <FlatList
//                   data={students}
//                   keyExtractor={(item) => String(item.student_id)}
//                   renderItem={renderRow}
//                   refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//                   showsVerticalScrollIndicator={false}
//                 />
//               )}
//             </View>
//           </ScrollView>

//           {/* Pagination */}
//           {total > ROWS_PER_PAGE && (
//             <View style={styles.pagination}>
//               <TouchableOpacity
//                 style={[styles.pageButton, page === 0 && styles.pageButtonDisabled]}
//                 onPress={() => setPage(page - 1)}
//                 disabled={page === 0}
//               >
//                 <Ionicons name="chevron-back" size={20} color={page === 0 ? "#CBD5E1" : "#0C1A22"} />
//               </TouchableOpacity>
//               <Text style={styles.pageText}>
//                 {page + 1} of {Math.ceil(total / ROWS_PER_PAGE)}
//               </Text>
//               <TouchableOpacity
//                 style={[styles.pageButton, page >= Math.ceil(total / ROWS_PER_PAGE) - 1 && styles.pageButtonDisabled]}
//                 onPress={() => setPage(page + 1)}
//                 disabled={page >= Math.ceil(total / ROWS_PER_PAGE) - 1}
//               >
//                 <Ionicons name="chevron-forward" size={20} color={page >= Math.ceil(total / ROWS_PER_PAGE) - 1 ? "#CBD5E1" : "#0C1A22"} />
//               </TouchableOpacity>
//             </View>
//           )}
//         </View>
//       )}

//       {/* ─── Mark Register Modal (placeholder) ────────────── */}
//       <Modal visible={markRegisterOpen} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Mark Register</Text>
//             <Text style={styles.modalSub}>Coming soon: mark entry and editing.</Text>
//             <TouchableOpacity
//               style={[styles.modalButton, styles.closeModalButton]}
//               onPress={() => setMarkRegisterOpen(false)}
//             >
//               <Text style={styles.closeModalButtonText}>Close</Text>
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
//     marginRight: 10,
//   },
//   headerIcon: {
//     width: 36,
//     height: 36,
//     borderRadius: 10,
//     backgroundColor: "#0C1A22",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 10,
//   },
//   headerTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//     flex: 1,
//   },

//   controls: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     alignItems: "center",
//     justifyContent: "space-between",
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: "#fff",
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//     gap: 8,
//   },
//   termSelector: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F1F5F9",
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 8,
//     gap: 4,
//   },
//   termSelectorText: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   actionButtons: {
//     flexDirection: "row",
//     gap: 8,
//   },
//   actionBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 8,
//     gap: 4,
//   },
//   exportBtn: {
//     backgroundColor: "#0C1A22",
//   },
//   markRegisterBtn: {
//     backgroundColor: "#E8F5E9",
//     borderWidth: 1,
//     borderColor: "#A5D6A7",
//   },
//   actionBtnText: {
//     fontSize: 12,
//     fontWeight: "600",
//     color: "#fff",
//   },
//   markRegisterBtnText: {
//     color: "#0C1A22",
//   },

//   tableContainer: {
//     flex: 1,
//     backgroundColor: "#fff",
//     marginHorizontal: 16,
//     marginVertical: 12,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     overflow: "hidden",
//   },
//   headerRow: {
//     flexDirection: "row",
//     backgroundColor: "#F8FAFC",
//     borderBottomWidth: 2,
//     borderBottomColor: "#E2E8F0",
//     paddingVertical: 8,
//   },
//   headerCell: {
//     paddingHorizontal: 6,
//     paddingVertical: 4,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   headerCellText: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#475569",
//     textAlign: "center",
//   },
//   row: {
//     flexDirection: "row",
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//     paddingVertical: 6,
//     minHeight: 40,
//   },
//   cell: {
//     paddingHorizontal: 4,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   cellText: {
//     fontSize: 12,
//     color: "#0C1A22",
//     textAlign: "center",
//   },
//   emptyRows: {
//     paddingVertical: 40,
//     alignItems: "center",
//   },
//   emptyRowsText: {
//     fontSize: 14,
//     color: "#94A3B8",
//   },

//   pagination: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     paddingVertical: 12,
//     borderTopWidth: 1,
//     borderTopColor: "#E2E8F0",
//     gap: 16,
//   },
//   pageButton: {
//     width: 32,
//     height: 32,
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
//     width: width - 40,
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//     textAlign: "center",
//     marginBottom: 12,
//   },
//   modalSub: {
//     fontSize: 14,
//     color: "#64748B",
//     textAlign: "center",
//     marginBottom: 16,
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
//   modalButton: {
//     paddingHorizontal: 20,
//     paddingVertical: 10,
//     borderRadius: 8,
//     alignItems: "center",
//   },
//   closeModalButton: {
//     backgroundColor: "#0C1A22",
//   },
//   closeModalButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   termOption: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//   },
//   termOptionActive: {
//     backgroundColor: "rgba(12,26,34,0.04)",
//   },
//   termOptionText: {
//     fontSize: 16,
//     color: "#0C1A22",
//   },
//   termOptionTextActive: {
//     fontWeight: "600",
//   },
// });


// =======


// screens/Examination/ExamClassDetailScreen.js
import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
  ScrollView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { API_URL } from "@env";

const { width } = Dimensions.get("window");
const ROWS_PER_PAGE = 10;

// ─── Helper ──────────────────────────────────────────────
const getGrade = (percentage) => {
  if (percentage >= 75) return "A";
  if (percentage >= 60) return "B";
  if (percentage >= 45) return "C";
  if (percentage >= 35) return "D";
  return "E";
};

// ─── Main Component ──────────────────────────────────────
export default function ExamClassDetailScreen({ navigation, route }) {
  const { classId, className, sectionId } = route.params || {};

  // ─── State ──────────────────────────────────────────────
  const [terms, setTerms] = useState([]);
  const [selectedTerm, setSelectedTerm] = useState(null);
  const [loadingTerms, setLoadingTerms] = useState(true);
  const [loadingData, setLoadingData] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [students, setStudents] = useState([]);
  const [structures, setStructures] = useState([]);
  const [markData, setMarkData] = useState({});
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);

  // Export states
  const [exportingFull, setExportingFull] = useState(false);
  const [exportingStudentId, setExportingStudentId] = useState(null);

  // Mark Register modal
  const [markRegisterOpen, setMarkRegisterOpen] = useState(false);
  const [exportType, setExportType] = useState('term1');
  const [term1Id, setTerm1Id] = useState('');
  const [term2Id, setTerm2Id] = useState('');
  const [exportingMarkRegister, setExportingMarkRegister] = useState(false);

  // Term dropdown modal
  const [termModalVisible, setTermModalVisible] = useState(false);

  // ─── Fetch Terms ────────────────────────────────────────
  const fetchTerms = useCallback(async () => {
    setLoadingTerms(true);
    try {
      const response = await fetch(`${API_URL}/exams/terms`);
      const data = await response.json();
      setTerms(Array.isArray(data) ? data : []);
      if (data?.length > 0) {
        setSelectedTerm(data[0].term_id);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to load exam terms.");
    } finally {
      setLoadingTerms(false);
    }
  }, []);

  useEffect(() => {
    fetchTerms();
  }, [fetchTerms]);

  // ─── Fetch Class Data ──────────────────────────────────
  const fetchClassData = useCallback(async () => {
    if (!selectedTerm || !classId) return;
    setLoadingData(true);
    try {
      const url = `${API_URL}/exams/class-consolidated?term_id=${selectedTerm}&class_id=${classId}${sectionId ? `&section_id=${sectionId}` : ''}&page=${page + 1}&limit=${ROWS_PER_PAGE}`;
      console.log('🟢 Fetching class data from:', url);
      const response = await fetch(url);
      const data = await response.json();
      setStudents(data.students || []);
      setStructures(data.structures || []);
      setTotal(data.total || 0);

      // Build mark map
      const initial = {};
      if (data.markMap) {
        Object.entries(data.markMap).forEach(([key, m]) => {
          initial[key] = {
            marks_obtained: m.marks_obtained ?? "",
            is_absent: Boolean(m.is_absent),
          };
        });
      }
      setMarkData(initial);
    } catch (error) {
      console.error('🔴 Error fetching class data:', error);
      Alert.alert("Error", "Failed to load class marks.");
    } finally {
      setLoadingData(false);
      setRefreshing(false);
    }
  }, [selectedTerm, classId, sectionId, page]);

  useEffect(() => {
    fetchClassData();
  }, [fetchClassData]);

  // Reset page when term changes
  useEffect(() => {
    setPage(0);
  }, [selectedTerm]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchClassData();
  };

  // ─── Export Functions ──────────────────────────────────
  const downloadFile = async (url, fileName) => {
    try {
      const fileUri = FileSystem.documentDirectory + fileName;
      const { uri } = await FileSystem.downloadAsync(url, fileUri);
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          dialogTitle: fileName,
        });
      } else {
        Alert.alert("Success", `File downloaded: ${fileName}`);
      }
    } catch (error) {
      console.error('Download error:', error);
      Alert.alert("Error", "Failed to download file.");
    }
  };

  const handleExportFull = async () => {
    if (!selectedTerm) return;
    setExportingFull(true);
    try {
      const url = `${API_URL}/exams/export?class_id=${classId}&term_id=${selectedTerm}${sectionId ? `&section_id=${sectionId}` : ''}`;
      const fileName = `Class_${classId}_Marksheet.xlsx`;
      await downloadFile(url, fileName);
    } catch (error) {
      Alert.alert("Error", "Export failed.");
    } finally {
      setExportingFull(false);
    }
  };

  const handleExportStudent = async (studentId, rollNo) => {
    if (!selectedTerm) return;
    setExportingStudentId(studentId);
    try {
      const url = `${API_URL}/exams/export/student?class_id=${classId}&term_id=${selectedTerm}&student_id=${studentId}`;
      const fileName = `Student_${rollNo}_ReportCard.xlsx`;
      await downloadFile(url, fileName);
    } catch (error) {
      Alert.alert("Error", "Student export failed.");
    } finally {
      setExportingStudentId(null);
    }
  };

  // ─── Mark Register Export ──────────────────────────────
  const handleExportMarkRegister = async () => {
    if (exportType !== 'term2' && !term1Id) {
      Alert.alert("Validation", "Please select Term 1.");
      return;
    }
    if (exportType !== 'term1' && !term2Id) {
      Alert.alert("Validation", "Please select Term 2.");
      return;
    }

    setExportingMarkRegister(true);
    try {
      const params = new URLSearchParams({
        class_id: classId,
        export_type: exportType,
      });
      if (sectionId) params.append('section_id', sectionId);
      if (term1Id) params.append('term1_id', term1Id);
      if (term2Id) params.append('term2_id', term2Id);

      const url = `${API_URL}/exams/export/mark-register?${params.toString()}`;
      const typeLabel = exportType === 'term1' ? 'Term1' : exportType === 'term2' ? 'Term2' : 'FullYear';
      const fileName = `Mark_Register_Class${classId}_${typeLabel}.xlsx`;
      await downloadFile(url, fileName);
      setMarkRegisterOpen(false);
    } catch (error) {
      Alert.alert("Error", "Failed to export Mark Register.");
    } finally {
      setExportingMarkRegister(false);
    }
  };

  // ─── Render ─────────────────────────────────────────────
  if (loadingTerms) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading terms...</Text>
      </SafeAreaView>
    );
  }

  // Filter subjects
  const mainSubjects = structures.filter(
    (s) => !s.subject_name.toLowerCase().includes("pt") && !s.subject_name.toLowerCase().includes("computer")
  );
  const gradedSubjects = structures.filter(
    (s) => s.subject_name.toLowerCase().includes("pt") || s.subject_name.toLowerCase().includes("computer")
  );

  // ─── Build table columns ──────────────────────────────
  const columns = [];

  // Student info columns
  columns.push({ key: "roll", label: "Roll", width: 50 });
  columns.push({ key: "name", label: "Student Name", width: 110 });
  columns.push({ key: "action", label: "", width: 44 });

  // Main subjects: each has C1, C2, Total, Grade
  mainSubjects.forEach((sub) => {
    const c1 = sub.components?.[0];
    const c2 = sub.components?.[1];
    const c1Label = c1 ? (c1.exam_name ? `${c1.exam_name} - ${c1.component_name}` : c1.component_name) : "C1";
    const c2Label = c2 ? (c2.exam_name ? `${c2.exam_name} - ${c2.component_name}` : c2.component_name) : "C2";
    const c1Max = c1 ? `(${c1.max_marks})` : "";
    const c2Max = c2 ? `(${c2.max_marks})` : "";
    columns.push({ key: `sub_${sub.structure_id}_c1`, label: `${c1Label}`, width: 40 });
    columns.push({ key: `sub_${sub.structure_id}_c2`, label: `${c2Label}`, width: 40 });
    columns.push({ key: `sub_${sub.structure_id}_total`, label: "Total", width: 44 });
    columns.push({ key: `sub_${sub.structure_id}_grade`, label: "Grade", width: 44 });
  });

  // Overall main columns
  columns.push({ key: "overall_total", label: "Total", width: 50 });
  columns.push({ key: "overall_avg", label: "Avg %", width: 55 });
  columns.push({ key: "overall_grade", label: "Grade", width: 44 });

  // Graded subjects: each has C1, C2, Grade
  gradedSubjects.forEach((sub) => {
    const c1 = sub.components?.[0];
    const c2 = sub.components?.[1];
    const c1Label = c1 ? (c1.exam_name ? `${c1.exam_name} - ${c1.component_name}` : c1.component_name) : "C1";
    const c2Label = c2 ? (c2.exam_name ? `${c2.exam_name} - ${c2.component_name}` : c2.component_name) : "C2";
    const c1Max = c1 ? `(${c1.max_marks})` : "";
    const c2Max = c2 ? `(${c2.max_marks})` : "";
    columns.push({ key: `graded_${sub.structure_id}_c1`, label: `${c1Label}`, width: 40 });
    columns.push({ key: `graded_${sub.structure_id}_c2`, label: `${c2Label}`, width: 40 });
    columns.push({ key: `graded_${sub.structure_id}_grade`, label: "Grade", width: 44 });
  });

  // ─── Render Header ──────────────────────────────────────
  const renderHeader = () => (
    <View style={styles.headerRow}>
      {columns.map((col) => (
        <View key={col.key} style={[styles.headerCell, { width: col.width }]}>
          <Text style={styles.headerCellText}>{col.label}</Text>
        </View>
      ))}
    </View>
  );

  // ─── Render Row ──────────────────────────────────────────
  const renderRow = ({ item: student, index }) => {
    const rowData = {};
    const maxSubjectMarks = 200;
    let grandTotal = 0;

    // Process main subjects
    mainSubjects.forEach((sub) => {
      const c1 = sub.components?.[0];
      const c2 = sub.components?.[1];
      const k1 = c1 ? `${student.student_id}_${c1.component_id}` : null;
      const k2 = c2 ? `${student.student_id}_${c2.component_id}` : null;
      const m1 = k1 ? markData[k1] : null;
      const m2 = k2 ? markData[k2] : null;
      let t1 = 0,
        t2 = 0;
      if (m1 && !m1.is_absent && m1.marks_obtained !== "") t1 = Number(m1.marks_obtained);
      if (m2 && !m2.is_absent && m2.marks_obtained !== "") t2 = Number(m2.marks_obtained);
      const totalMarks = t1 + t2;
      const avg = totalMarks / 2;
      grandTotal += totalMarks;

      rowData[`sub_${sub.structure_id}_c1`] = m1?.is_absent ? "AB" : (m1?.marks_obtained ?? "—");
      rowData[`sub_${sub.structure_id}_c2`] = m2?.is_absent ? "AB" : (m2?.marks_obtained ?? "—");
      rowData[`sub_${sub.structure_id}_total`] = totalMarks;
      rowData[`sub_${sub.structure_id}_grade`] = getGrade(avg);
    });

    // Overall
    const overallAvg = (grandTotal / (mainSubjects.length * maxSubjectMarks || 1)) * 100;
    rowData.overall_total = grandTotal;
    rowData.overall_avg = overallAvg.toFixed(2) + "%";
    rowData.overall_grade = getGrade(overallAvg);

    // Graded subjects
    gradedSubjects.forEach((sub) => {
      const c1 = sub.components?.[0];
      const c2 = sub.components?.[1];
      const k1 = c1 ? `${student.student_id}_${c1.component_id}` : null;
      const k2 = c2 ? `${student.student_id}_${c2.component_id}` : null;
      const m1 = k1 ? markData[k1] : null;
      const m2 = k2 ? markData[k2] : null;
      let t1 = 0,
        t2 = 0;
      if (m1 && !m1.is_absent && m1.marks_obtained !== "") t1 = Number(m1.marks_obtained);
      if (m2 && !m2.is_absent && m2.marks_obtained !== "") t2 = Number(m2.marks_obtained);
      const avg = (t1 + t2) / 2;

      rowData[`graded_${sub.structure_id}_c1`] = m1?.is_absent ? "AB" : (m1?.marks_obtained ?? "—");
      rowData[`graded_${sub.structure_id}_c2`] = m2?.is_absent ? "AB" : (m2?.marks_obtained ?? "—");
      rowData[`graded_${sub.structure_id}_grade`] = getGrade(avg);
    });

    // Build row cells in column order
    const cells = columns.map((col) => {
      let value = "";
      let style = {};
      if (col.key === "roll") {
        value = student.roll_number || index + 1;
      } else if (col.key === "name") {
        value = `${student.first_name} ${student.last_name}`.trim();
      } else if (col.key === "action") {
        return (
          <View key={col.key} style={[styles.cell, { width: col.width, justifyContent: "center" }]}>
            <TouchableOpacity
              onPress={() => handleExportStudent(student.student_id, student.roll_number || index + 1)}
              disabled={exportingStudentId === student.student_id}
            >
              {exportingStudentId === student.student_id ? (
                <ActivityIndicator size="small" color="#0C1A22" />
              ) : (
                <Ionicons name="download-outline" size={18} color="#1976D2" />
              )}
            </TouchableOpacity>
          </View>
        );
      } else {
        value = rowData[col.key] !== undefined ? rowData[col.key] : "—";
        // Apply styles for totals
        if (col.key === "overall_total" || col.key === "overall_avg") {
          style = { fontWeight: "bold", color: "#B91C1C" };
        } else if (col.key === "overall_grade") {
          style = { fontWeight: "bold" };
        } else if (col.key.includes("_grade") && !col.key.includes("overall")) {
          style = { color: "#1B3A50", fontWeight: "bold" };
        }
      }
      return (
        <View key={col.key} style={[styles.cell, { width: col.width }]}>
          <Text style={[styles.cellText, style]} numberOfLines={1}>{String(value)}</Text>
        </View>
      );
    });

    return (
      <View style={styles.row}>
        {cells}
      </View>
    );
  };

  // ─── Render ─────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      {/* ─── Header ────────────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <View style={styles.headerIcon}>
          <Ionicons name="trophy" size={20} color="#fff" />
        </View>
        <Text style={styles.headerTitle}>Class {className} — Examination Data</Text>
      </View>

      {/* ─── Controls ──────────────────────────────────────── */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={styles.termSelector}
          onPress={() => setTermModalVisible(true)}
        >
          <Text style={styles.termSelectorText}>
            {terms.find((t) => t.term_id === selectedTerm)?.term_name || "Select Term"}
          </Text>
          <Ionicons name="chevron-down" size={18} color="#0C1A22" />
        </TouchableOpacity>

        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.exportBtn]}
            onPress={handleExportFull}
            disabled={exportingFull || students.length === 0}
          >
            {exportingFull ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <>
                <Ionicons name="download" size={16} color="#fff" />
                <Text style={styles.actionBtnText}>Export Class</Text>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.markRegisterBtn]}
            onPress={() => setMarkRegisterOpen(true)}
            disabled={terms.length === 0}
          >
            <Ionicons name="book" size={16} color="#0C1A22" />
            <Text style={[styles.actionBtnText, styles.markRegisterBtnText]}>Mark Register</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* ─── Term Modal ────────────────────────────────────── */}
      <Modal visible={termModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Select Exam Term</Text>
            {terms.map((t) => (
              <TouchableOpacity
                key={t.term_id}
                style={[
                  styles.termOption,
                  selectedTerm === t.term_id && styles.termOptionActive,
                ]}
                onPress={() => {
                  setSelectedTerm(t.term_id);
                  setTermModalVisible(false);
                }}
              >
                <Text
                  style={[
                    styles.termOptionText,
                    selectedTerm === t.term_id && styles.termOptionTextActive,
                  ]}
                >
                  {t.term_name}
                </Text>
                {selectedTerm === t.term_id && (
                  <Ionicons name="checkmark" size={18} color="#0C1A22" />
                )}
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={styles.modalCancel}
              onPress={() => setTermModalVisible(false)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ─── Table ──────────────────────────────────────────── */}
      {loadingData ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#0C1A22" />
        </View>
      ) : structures.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="document-text-outline" size={48} color="#CBD5E1" />
          <Text style={styles.emptyTitle}>No Exam Structures Found</Text>
          <Text style={styles.emptySub}>
            Subject teachers need to setup their exam structures first before marks can be viewed here.
          </Text>
        </View>
      ) : (
        <View style={styles.tableContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={true}>
            <View>
              {/* Header */}
              {renderHeader()}

              {/* Data */}
              {students.length === 0 ? (
                <View style={styles.emptyRows}>
                  <Text style={styles.emptyRowsText}>No students found.</Text>
                </View>
              ) : (
                <FlatList
                  data={students}
                  keyExtractor={(item) => String(item.student_id)}
                  renderItem={renderRow}
                  refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                  showsVerticalScrollIndicator={false}
                  scrollEnabled={false}
                />
              )}
            </View>
          </ScrollView>

          {/* Pagination */}
          {total > ROWS_PER_PAGE && (
            <View style={styles.pagination}>
              <TouchableOpacity
                style={[styles.pageButton, page === 0 && styles.pageButtonDisabled]}
                onPress={() => setPage(page - 1)}
                disabled={page === 0}
              >
                <Ionicons name="chevron-back" size={20} color={page === 0 ? "#CBD5E1" : "#0C1A22"} />
              </TouchableOpacity>
              <Text style={styles.pageText}>
                {page + 1} of {Math.ceil(total / ROWS_PER_PAGE)}
              </Text>
              <TouchableOpacity
                style={[styles.pageButton, page >= Math.ceil(total / ROWS_PER_PAGE) - 1 && styles.pageButtonDisabled]}
                onPress={() => setPage(page + 1)}
                disabled={page >= Math.ceil(total / ROWS_PER_PAGE) - 1}
              >
                <Ionicons name="chevron-forward" size={20} color={page >= Math.ceil(total / ROWS_PER_PAGE) - 1 ? "#CBD5E1" : "#0C1A22"} />
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {/* ─── Mark Register Export Modal ────────────────────── */}
      <Modal visible={markRegisterOpen} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.markRegisterModal}>
            <Text style={styles.modalTitle}>Export Mark Register</Text>
            
            <View style={styles.exportTypeGroup}>
              <Text style={styles.exportLabel}>Export Type</Text>
              <View style={styles.toggleGroup}>
                {['term1', 'term2', 'full_year'].map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.toggleButton,
                      exportType === type && styles.toggleButtonActive,
                    ]}
                    onPress={() => setExportType(type)}
                  >
                    <Text style={[
                      styles.toggleButtonText,
                      exportType === type && styles.toggleButtonTextActive,
                    ]}>
                      {type === 'term1' ? 'First Term' : type === 'term2' ? 'Second Term' : 'Full Year'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {(exportType === 'term1' || exportType === 'full_year') && (
              <View style={styles.termSelectorGroup}>
                <Text style={styles.exportLabel}>First Term *</Text>
                <TouchableOpacity
                  style={styles.termSelectButton}
                  onPress={() => {
                    Alert.alert(
                      "Select Term",
                      "",
                      terms.filter(t => t.term_name.toLowerCase().includes('term 1') || t.term_name.toLowerCase() === 'first term').map((t) => ({
                        text: t.term_name,
                        onPress: () => setTerm1Id(t.term_id),
                      }))
                    );
                  }}
                >
                  <Text style={term1Id ? styles.termSelectText : styles.termSelectPlaceholder}>
                    {terms.find(t => t.term_id === term1Id)?.term_name || "Select First Term"}
                  </Text>
                  <Ionicons name="chevron-down" size={18} color="#94A3B8" />
                </TouchableOpacity>
              </View>
            )}

            {(exportType === 'term2' || exportType === 'full_year') && (
              <View style={styles.termSelectorGroup}>
                <Text style={styles.exportLabel}>Second Term *</Text>
                <TouchableOpacity
                  style={styles.termSelectButton}
                  onPress={() => {
                    Alert.alert(
                      "Select Term",
                      "",
                      terms.filter(t => t.term_name.toLowerCase().includes('term 2') || t.term_name.toLowerCase() === 'second term').map((t) => ({
                        text: t.term_name,
                        onPress: () => setTerm2Id(t.term_id),
                      }))
                    );
                  }}
                >
                  <Text style={term2Id ? styles.termSelectText : styles.termSelectPlaceholder}>
                    {terms.find(t => t.term_id === term2Id)?.term_name || "Select Second Term"}
                  </Text>
                  <Ionicons name="chevron-down" size={18} color="#94A3B8" />
                </TouchableOpacity>
              </View>
            )}

            <View style={styles.infoBox}>
              <Text style={styles.infoText}>
                Generates the official Mark Register Excel file with INSTRUCTIONS, COVER, DETAILS, per-subject sheets, Rough Schedule, and individual student report sheets.
              </Text>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setMarkRegisterOpen(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.exportMarkButton]}
                onPress={handleExportMarkRegister}
                disabled={exportingMarkRegister}
              >
                {exportingMarkRegister ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Ionicons name="download" size={16} color="#fff" />
                    <Text style={styles.exportMarkButtonText}>Download</Text>
                  </>
                )}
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
    marginRight: 10,
  },
  headerIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#0C1A22",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    flex: 1,
  },

  controls: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    gap: 8,
  },
  termSelector: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  termSelectorText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C1A22",
  },
  actionButtons: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  exportBtn: {
    backgroundColor: "#0C1A22",
  },
  markRegisterBtn: {
    backgroundColor: "#E8F5E9",
    borderWidth: 1,
    borderColor: "#A5D6A7",
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#fff",
  },
  markRegisterBtnText: {
    color: "#0C1A22",
  },

  tableContainer: {
    flex: 1,
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
  },
  headerRow: {
    flexDirection: "row",
    backgroundColor: "#F8FAFC",
    borderBottomWidth: 2,
    borderBottomColor: "#E2E8F0",
    paddingVertical: 6,
  },
  headerCell: {
    paddingHorizontal: 4,
    paddingVertical: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  headerCellText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#475569",
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    paddingVertical: 4,
    minHeight: 36,
  },
  cell: {
    paddingHorizontal: 3,
    justifyContent: "center",
    alignItems: "center",
  },
  cellText: {
    fontSize: 11,
    color: "#0C1A22",
    textAlign: "center",
  },
  emptyRows: {
    paddingVertical: 40,
    alignItems: "center",
  },
  emptyRowsText: {
    fontSize: 14,
    color: "#94A3B8",
  },

  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    gap: 16,
  },
  pageButton: {
    width: 32,
    height: 32,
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
    width: width - 40,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    textAlign: "center",
    marginBottom: 12,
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
  modalButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  termOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  termOptionActive: {
    backgroundColor: "rgba(12,26,34,0.04)",
  },
  termOptionText: {
    fontSize: 16,
    color: "#0C1A22",
  },
  termOptionTextActive: {
    fontWeight: "600",
  },

  // Mark Register Modal
  markRegisterModal: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: width - 40,
  },
  exportTypeGroup: {
    marginBottom: 16,
  },
  exportLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C1A22",
    marginBottom: 6,
  },
  toggleGroup: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    borderRadius: 8,
    padding: 4,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: "center",
  },
  toggleButtonActive: {
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleButtonText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
  },
  toggleButtonTextActive: {
    color: "#0C1A22",
  },
  termSelectorGroup: {
    marginBottom: 12,
  },
  termSelectButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  termSelectText: {
    fontSize: 14,
    color: "#0C1A22",
  },
  termSelectPlaceholder: {
    fontSize: 14,
    color: "#94A3B8",
  },
  infoBox: {
    backgroundColor: "rgba(91,184,212,0.07)",
    borderRadius: 10,
    padding: 12,
    marginVertical: 12,
  },
  infoText: {
    fontSize: 12,
    color: "#64748B",
    lineHeight: 16,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 8,
  },
  cancelButton: {
    backgroundColor: "#F1F5F9",
  },
  cancelButtonText: {
    color: "#475569",
    fontWeight: "600",
  },
  exportMarkButton: {
    backgroundColor: "#0C1A22",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  exportMarkButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
});
