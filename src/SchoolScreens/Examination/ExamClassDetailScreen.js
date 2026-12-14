

// // screens/Examination/ExamClassDetailScreen.js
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
//   Platform,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { SafeAreaView } from "react-native-safe-area-context";
// import * as FileSystem from 'expo-file-system/legacy';
// import * as Sharing from 'expo-sharing';
// import { API_URL } from "@env";
// import { useContext } from 'react';
// import { AuthContext } from '../../context/AuthContext';

// const { width } = Dimensions.get("window");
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
//   const { classId, className, sectionId } = route.params || {};
//   const { userData, userToken } = useContext(AuthContext);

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
//   const [exportType, setExportType] = useState('term1');
//   const [term1Id, setTerm1Id] = useState('');
//   const [term2Id, setTerm2Id] = useState('');
//   const [exportingMarkRegister, setExportingMarkRegister] = useState(false);

//   // Term dropdown modal
//   const [termModalVisible, setTermModalVisible] = useState(false);

//   // ─── Fetch Terms ────────────────────────────────────────
//   const fetchTerms = useCallback(async () => {
//     setLoadingTerms(true);
//     try {
//       const headers = userToken ? { 'Authorization': `Bearer ${userToken}` } : {};
//       const response = await fetch(`${API_URL}/exams/terms`, { headers });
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
//       const url = `${API_URL}/exams/class-consolidated?term_id=${selectedTerm}&class_id=${classId}${sectionId ? `&section_id=${sectionId}` : ''}&page=${page + 1}&limit=${ROWS_PER_PAGE}`;
//       console.log('🟢 Fetching class data from:', url);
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
//       console.error('🔴 Error fetching class data:', error);
//       Alert.alert("Error", "Failed to load class marks.");
//     } finally {
//       setLoadingData(false);
//       setRefreshing(false);
//     }
//   }, [selectedTerm, classId, sectionId, page]);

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
//   // const downloadFile = async (url, fileName) => {
//   //   try {
//   //     const fileUri = FileSystem.documentDirectory + fileName;
//   //     const { uri } = await FileSystem.downloadAsync(url, fileUri);
//   //     if (await Sharing.isAvailableAsync()) {
//   //       await Sharing.shareAsync(uri, {
//   //         mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
//   //         dialogTitle: fileName,
//   //       });
//   //     } else {
//   //       Alert.alert("Success", `File downloaded: ${fileName}`);
//   //     }
//   //   } catch (error) {
//   //     console.error('Download error:', error);
//   //     Alert.alert("Error", "Failed to download file.");
//   //   }
//   // };


// //   const downloadFile = async (url, fileName) => {
// //   try {
// //     // ── 1. Build the same headers that work for /exams/terms ──
// //     const headers = {};
// //     if (userToken) {
// //       // Send BOTH — the backend accepts Bearer, and the web uses the Cookie form
// //       headers["Authorization"] = `Bearer ${userToken}`;
// //       headers["Cookie"] = `token=${userToken}`;
// //     } else {
// //       console.warn("⚠️ userToken is missing — download will 401");
// //     }

// //     console.log("⬇️ Downloading:", url, "| auth:", !!headers.Authorization);

// //     // ── 2. Fetch the binary using the working auth path ──
// //     const response = await fetch(url, { headers });

// //     if (response.status === 401) {
// //       throw new Error("Unauthorized (401). Your session may have expired — please log out and log in again.");
// //     }
// //     if (!response.ok) {
// //       throw new Error(`Server responded ${response.status}`);
// //     }

// //     // ── 3. Read bytes as base64 (React Native supports FileReader + blob) ──
// //     const blob = await response.blob();
// //     const base64 = await new Promise((resolve, reject) => {
// //       const reader = new FileReader();
// //       reader.onloadend = () => {
// //         const result = reader.result;
// //         resolve(result.substring(result.indexOf(",") + 1)); // strip data: prefix
// //       };
// //       reader.onerror = reject;
// //       reader.readAsDataURL(blob);
// //     });

// //     // ── 4. Write into the app's document directory ──
// //     const localUri = FileSystem.documentDirectory + fileName;
// //     await FileSystem.writeAsStringAsync(localUri, base64, {
// //       encoding: FileSystem.EncodingType.Base64,
// //     });

// //     // ── 5. Android: let the user pick Downloads folder → real device storage ──
// //     if (Platform.OS === "android") {
// //       try {
// //         const perm = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
// //         if (perm.granted) {
// //           const destUri = await FileSystem.StorageAccessFramework.createFileAsync(
// //             perm.directoryUri,
// //             fileName,
// //             "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
// //           );
// //           await FileSystem.writeAsStringAsync(destUri, base64, {
// //             encoding: FileSystem.EncodingType.Base64,
// //           });
// //           Alert.alert("Saved", `File saved to your device:\n${fileName}`);
// //           return;
// //         }
// //       } catch (safErr) {
// //         console.warn("SAF save failed, falling back to share:", safErr);
// //       }
// //     }

// //     // ── 6. iOS (or Android SAF cancelled) — Share sheet ──
// //     if (await Sharing.isAvailableAsync()) {
// //       await Sharing.shareAsync(localUri, {
// //         mimeType:
// //           "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
// //         dialogTitle: fileName,
// //         UTI: "org.openxmlformats.spreadsheetml.sheet",
// //       });
// //     } else {
// //       Alert.alert("Saved", `File stored at:\n${localUri}`);
// //     }
// //   } catch (error) {
// //     console.error("Download error:", error);
// //     Alert.alert("Download Failed", error.message || "Could not download file.");
// //   }
// // };

//   const downloadFile = async (url, fileName, mimeType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") => {
//     try {
//       const headers = {};
//       if (userToken) {
//         headers["Authorization"] = `Bearer ${userToken}`;
//         headers["Cookie"] = `token=${userToken}`;
//       } else {
//         console.warn("⚠️ userToken is missing — download will 401");
//       }

//       console.log("⬇️ Downloading:", url, "| auth:", !!headers.Authorization);

//       const response = await fetch(url, { headers });

//       if (response.status === 401) {
//         throw new Error("Unauthorized (401). Your session may have expired — please log out and log in again.");
//       }
//       if (!response.ok) {
//         throw new Error(`Server responded ${response.status}`);
//       }

//       const blob = await response.blob();
//       const base64 = await new Promise((resolve, reject) => {
//         const reader = new FileReader();
//         reader.onloadend = () => {
//           const result = reader.result;
//           resolve(result.substring(result.indexOf(",") + 1)); 
//         };
//         reader.onerror = reject;
//         reader.readAsDataURL(blob);
//       });

//       const localUri = FileSystem.documentDirectory + fileName;
//       await FileSystem.writeAsStringAsync(localUri, base64, {
//         encoding: FileSystem.EncodingType.Base64,
//       });

//       if (Platform.OS === "android") {
//         try {
//           const perm = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
//           if (perm.granted) {
//             const destUri = await FileSystem.StorageAccessFramework.createFileAsync(
//               perm.directoryUri,
//               fileName,
//               mimeType // 👈 Use dynamic mime type
//             );
//             await FileSystem.writeAsStringAsync(destUri, base64, {
//               encoding: FileSystem.EncodingType.Base64,
//             });
//             Alert.alert("Saved", `File saved to your device:\n${fileName}`);
//             return;
//           }
//         } catch (safErr) {
//           console.warn("SAF save failed, falling back to share:", safErr);
//         }
//       }

//       if (await Sharing.isAvailableAsync()) {
//         await Sharing.shareAsync(localUri, {
//           mimeType: mimeType, // 👈 Use dynamic mime type
//           dialogTitle: fileName,
//         });
//       } else {
//         Alert.alert("Saved", `File stored at:\n${localUri}`);
//       }
//     } catch (error) {
//       console.error("Download error:", error);
//       Alert.alert("Download Failed", error.message || "Could not download file.");
//     }
//   };

//   // const handleExportFull = async () => {
//   //   if (!selectedTerm) return;
//   //   setExportingFull(true);
//   //   try {
//   //     const url = `${API_URL}/exams/export?class_id=${classId}&term_id=${selectedTerm}${sectionId ? `&section_id=${sectionId}` : ''}`;
//   //     const fileName = `Class_${classId}_Marksheet.xlsx`;
//   //     await downloadFile(url, fileName);
//   //   } catch (error) {
//   //     Alert.alert("Error", "Export failed.");
//   //   } finally {
//   //     setExportingFull(false);
//   //   }
//   // };

  
//   // const handleExportStudent = async (studentId, rollNo) => {
//   //   if (!selectedTerm) return;
//   //   setExportingStudentId(studentId);
//   //   try {
//   //     const url = `${API_URL}/exams/export/student?class_id=${classId}&term_id=${selectedTerm}&student_id=${studentId}`;
//   //     const fileName = `Student_${rollNo}_ReportCard.xlsx`;
//   //     await downloadFile(url, fileName);
//   //   } catch (error) {
//   //     Alert.alert("Error", "Student export failed.");
//   //   } finally {
//   //     setExportingStudentId(null);
//   //   }
//   // };

//   // // ─── Mark Register Export ──────────────────────────────
//   // const handleExportMarkRegister = async () => {
//   //   if (exportType !== 'term2' && !term1Id) {
//   //     Alert.alert("Validation", "Please select Term 1.");
//   //     return;
//   //   }
//   //   if (exportType !== 'term1' && !term2Id) {
//   //     Alert.alert("Validation", "Please select Term 2.");
//   //     return;
//   //   }

//   //   setExportingMarkRegister(true);
//   //   try {
//   //     const params = new URLSearchParams({
//   //       class_id: classId,
//   //       export_type: exportType,
//   //     });
//   //     if (sectionId) params.append('section_id', sectionId);
//   //     if (term1Id) params.append('term1_id', term1Id);
//   //     if (term2Id) params.append('term2_id', term2Id);

//   //     const url = `${API_URL}/exams/export/mark-register?${params.toString()}`;
//   //     const typeLabel = exportType === 'term1' ? 'Term1' : exportType === 'term2' ? 'Term2' : 'FullYear';
//   //     const fileName = `Mark_Register_Class${classId}_${typeLabel}.xlsx`;
//   //     await downloadFile(url, fileName);
//   //     setMarkRegisterOpen(false);
//   //   } catch (error) {
//   //     Alert.alert("Error", "Failed to export Mark Register.");
//   //   } finally {
//   //     setExportingMarkRegister(false);
//   //   }
//   // };

//     const handleExportFull = async () => {
//     if (!selectedTerm) return;
//     setExportingFull(true);
//     try {
//       const url = `${API_URL}/exams/export?class_id=${classId}&term_id=${selectedTerm}${sectionId ? `&section_id=${sectionId}` : ''}`;
//       const fileName = `Class_${classId}_Marksheet.xlsx`;
//       // Defaults to excel mimeType
//       await downloadFile(url, fileName);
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
//       const url = `${API_URL}/exams/export/student?class_id=${classId}&term_id=${selectedTerm}&student_id=${studentId}`;
//       const fileName = `Student_${rollNo}_ReportCard.pdf`; // 👈 Changed to .pdf
//       await downloadFile(url, fileName, "application/pdf"); // 👈 Passed PDF mime type
//     } catch (error) {
//       Alert.alert("Error", "Student export failed.");
//     } finally {
//       setExportingStudentId(null);
//     }
//   };

//   const handleExportMarkRegister = async () => {
//     // ... (validation logic remains the same)
//     setExportingMarkRegister(true);
//     try {
//       // ... (params logic remains the same)
//       const url = `${API_URL}/exams/export/mark-register?${params.toString()}`;
//       const typeLabel = exportType === 'term1' ? 'Term1' : exportType === 'term2' ? 'Term2' : 'FullYear';
//       const fileName = `Mark_Register_Class${classId}_${typeLabel}.xlsx`;
//       await downloadFile(url, fileName); // Defaults to excel
//       setMarkRegisterOpen(false);
//     } catch (error) {
//       Alert.alert("Error", "Failed to export Mark Register.");
//     } finally {
//       setExportingMarkRegister(false);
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
//   const columns = [];

//   // Student info columns
//   columns.push({ key: "roll", label: "Roll", width: 50 });
//   columns.push({ key: "name", label: "Student Name", width: 110 });
//   columns.push({ key: "action", label: "", width: 44 });

//   // Main subjects: each has C1, C2, Total, Grade
//   mainSubjects.forEach((sub) => {
//     const c1 = sub.components?.[0];
//     const c2 = sub.components?.[1];
//     const c1Label = c1 ? (c1.exam_name ? `${c1.exam_name} - ${c1.component_name}` : c1.component_name) : "C1";
//     const c2Label = c2 ? (c2.exam_name ? `${c2.exam_name} - ${c2.component_name}` : c2.component_name) : "C2";
//     const c1Max = c1 ? `(${c1.max_marks})` : "";
//     const c2Max = c2 ? `(${c2.max_marks})` : "";
//     columns.push({ key: `sub_${sub.structure_id}_c1`, label: `${c1Label}`, width: 40 });
//     columns.push({ key: `sub_${sub.structure_id}_c2`, label: `${c2Label}`, width: 40 });
//     columns.push({ key: `sub_${sub.structure_id}_total`, label: "Total", width: 44 });
//     columns.push({ key: `sub_${sub.structure_id}_grade`, label: "Grade", width: 44 });
//   });

//   // Overall main columns
//   columns.push({ key: "overall_total", label: "Total", width: 50 });
//   columns.push({ key: "overall_avg", label: "Avg %", width: 55 });
//   columns.push({ key: "overall_grade", label: "Grade", width: 44 });

//   // Graded subjects: each has C1, C2, Grade
//   gradedSubjects.forEach((sub) => {
//     const c1 = sub.components?.[0];
//     const c2 = sub.components?.[1];
//     const c1Label = c1 ? (c1.exam_name ? `${c1.exam_name} - ${c1.component_name}` : c1.component_name) : "C1";
//     const c2Label = c2 ? (c2.exam_name ? `${c2.exam_name} - ${c2.component_name}` : c2.component_name) : "C2";
//     const c1Max = c1 ? `(${c1.max_marks})` : "";
//     const c2Max = c2 ? `(${c2.max_marks})` : "";
//     columns.push({ key: `graded_${sub.structure_id}_c1`, label: `${c1Label}`, width: 40 });
//     columns.push({ key: `graded_${sub.structure_id}_c2`, label: `${c2Label}`, width: 40 });
//     columns.push({ key: `graded_${sub.structure_id}_grade`, label: "Grade", width: 44 });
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
//   // const renderRow = ({ item: student, index }) => {
//   //   const rowData = {};
//   //   const maxSubjectMarks = 200;
//   //   let grandTotal = 0;

//   //   // Process main subjects
//   //   mainSubjects.forEach((sub) => {
//   //     const c1 = sub.components?.[0];
//   //     const c2 = sub.components?.[1];
//   //     const k1 = c1 ? `${student.student_id}_${c1.component_id}` : null;
//   //     const k2 = c2 ? `${student.student_id}_${c2.component_id}` : null;
//   //     const m1 = k1 ? markData[k1] : null;
//   //     const m2 = k2 ? markData[k2] : null;
//   //     let t1 = 0,
//   //       t2 = 0;
//   //     if (m1 && !m1.is_absent && m1.marks_obtained !== "") t1 = Number(m1.marks_obtained);
//   //     if (m2 && !m2.is_absent && m2.marks_obtained !== "") t2 = Number(m2.marks_obtained);
//   //     const totalMarks = t1 + t2;
//   //     const avg = totalMarks / 2;
//   //     grandTotal += totalMarks;

//   //     rowData[`sub_${sub.structure_id}_c1`] = m1?.is_absent ? "AB" : (m1?.marks_obtained ?? "—");
//   //     rowData[`sub_${sub.structure_id}_c2`] = m2?.is_absent ? "AB" : (m2?.marks_obtained ?? "—");
//   //     rowData[`sub_${sub.structure_id}_total`] = totalMarks;
//   //     rowData[`sub_${sub.structure_id}_grade`] = getGrade(avg);
//   //   });

//   //   // Overall
//   //   const overallAvg = (grandTotal / (mainSubjects.length * maxSubjectMarks || 1)) * 100;
//   //   rowData.overall_total = grandTotal;
//   //   rowData.overall_avg = overallAvg.toFixed(2) + "%";
//   //   rowData.overall_grade = getGrade(overallAvg);

//   //   // Graded subjects
//   //   gradedSubjects.forEach((sub) => {
//   //     const c1 = sub.components?.[0];
//   //     const c2 = sub.components?.[1];
//   //     const k1 = c1 ? `${student.student_id}_${c1.component_id}` : null;
//   //     const k2 = c2 ? `${student.student_id}_${c2.component_id}` : null;
//   //     const m1 = k1 ? markData[k1] : null;
//   //     const m2 = k2 ? markData[k2] : null;
//   //     let t1 = 0,
//   //       t2 = 0;
//   //     if (m1 && !m1.is_absent && m1.marks_obtained !== "") t1 = Number(m1.marks_obtained);
//   //     if (m2 && !m2.is_absent && m2.marks_obtained !== "") t2 = Number(m2.marks_obtained);
//   //     const avg = (t1 + t2) / 2;

//   //     rowData[`graded_${sub.structure_id}_c1`] = m1?.is_absent ? "AB" : (m1?.marks_obtained ?? "—");
//   //     rowData[`graded_${sub.structure_id}_c2`] = m2?.is_absent ? "AB" : (m2?.marks_obtained ?? "—");
//   //     rowData[`graded_${sub.structure_id}_grade`] = getGrade(avg);
//   //   });

//   //   // Build row cells in column order
//   //   const cells = columns.map((col) => {
//   //     let value = "";
//   //     let style = {};
//   //     if (col.key === "roll") {
//   //       value = student.roll_number || index + 1;
//   //     } else if (col.key === "name") {
//   //       value = `${student.first_name} ${student.last_name}`.trim();
//   //     } else if (col.key === "action") {
//   //       return (
//   //         <View key={col.key} style={[styles.cell, { width: col.width, justifyContent: "center" }]}>
//   //           <TouchableOpacity
//   //             onPress={() => handleExportStudent(student.student_id, student.roll_number || index + 1)}
//   //             disabled={exportingStudentId === student.student_id}
//   //           >
//   //             {exportingStudentId === student.student_id ? (
//   //               <ActivityIndicator size="small" color="#0C1A22" />
//   //             ) : (
//   //               <Ionicons name="download-outline" size={18} color="#1976D2" />
//   //             )}
//   //           </TouchableOpacity>
//   //         </View>
//   //       );
//   //     } else {
//   //       value = rowData[col.key] !== undefined ? rowData[col.key] : "—";
//   //       // Apply styles for totals
//   //       if (col.key === "overall_total" || col.key === "overall_avg") {
//   //         style = { fontWeight: "bold", color: "#B91C1C" };
//   //       } else if (col.key === "overall_grade") {
//   //         style = { fontWeight: "bold" };
//   //       } else if (col.key.includes("_grade") && !col.key.includes("overall")) {
//   //         style = { color: "#1B3A50", fontWeight: "bold" };
//   //       }
//   //     }
//   //     return (
//   //       <View key={col.key} style={[styles.cell, { width: col.width }]}>
//   //         <Text style={[styles.cellText, style]} numberOfLines={1}>{String(value)}</Text>
//   //       </View>
//   //     );
//   //   });

//   //   return (
//   //     <View style={styles.row}>
//   //       {cells}
//   //     </View>
//   //   );
//   // };


//     const renderRow = ({ item: student, index }) => {
//     const rowData = {};
    
//     // 👈 Calculate the ACTUAL total max marks dynamically
//     let totalMaxMarks = 0;
//     mainSubjects.forEach((sub) => {
//       const c1 = sub.components?.[0];
//       const c2 = sub.components?.[1];
//       if (c1) totalMaxMarks += Number(c1.max_marks || 0);
//       if (c2) totalMaxMarks += Number(c2.max_marks || 0);
//     });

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
      
//       const totalMarks = t1 + t2;
//       const avg = totalMarks / 2; // Assuming avg is out of 100 per subject
//       grandTotal += totalMarks;

//       rowData[`sub_${sub.structure_id}_c1`] = m1?.is_absent ? "AB" : (m1?.marks_obtained ?? "—");
//       rowData[`sub_${sub.structure_id}_c2`] = m2?.is_absent ? "AB" : (m2?.marks_obtained ?? "—");
//       rowData[`sub_${sub.structure_id}_total`] = totalMarks;
//       rowData[`sub_${sub.structure_id}_grade`] = getGrade(avg);
//     });

//     // Overall (👈 Fixed dynamic calculation)
//     const overallAvg = totalMaxMarks > 0 ? (grandTotal / totalMaxMarks) * 100 : 0;
//     rowData.overall_total = grandTotal;
//     rowData.overall_avg = overallAvg.toFixed(2) + "%";
//     rowData.overall_grade = getGrade(overallAvg);

//     // ... (graded subjects logic remains the same)
//       gradedSubjects.forEach((sub) => {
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
//         value = `${student.first_name} ${student.last_name}`.trim();
//       } else if (col.key === "action") {
//         return (
//           <View key={col.key} style={[styles.cell, { width: col.width, justifyContent: "center" }]}>
//             <TouchableOpacity
//               onPress={() => handleExportStudent(student.student_id, student.roll_number || index + 1)}
//               disabled={exportingStudentId === student.student_id}
//             >
//               {exportingStudentId === student.student_id ? (
//                 <ActivityIndicator size="small" color="#0C1A22" />
//               ) : (
//                 <Ionicons name="download-outline" size={18} color="#1976D2" />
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
//           <Text style={[styles.cellText, style]} numberOfLines={1}>{String(value)}</Text>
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
//           <Ionicons name="arrow-back" size={24} color="#111827" />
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
//             Subject teachers need to setup their exam structures first before marks can be viewed here.
//           </Text>
//         </View>
//       ) : (
//         <View style={styles.tableContainer}>
//           <ScrollView horizontal showsHorizontalScrollIndicator={true}>
//             <View>
//               {/* Header */}
//               {renderHeader()}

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
//                   scrollEnabled={false}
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

//       {/* ─── Mark Register Export Modal ────────────────────── */}
//       <Modal visible={markRegisterOpen} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.markRegisterModal}>
//             <Text style={styles.modalTitle}>Export Mark Register</Text>
            
//             <View style={styles.exportTypeGroup}>
//               <Text style={styles.exportLabel}>Export Type</Text>
//               <View style={styles.toggleGroup}>
//                 {['term1', 'term2', 'full_year'].map((type) => (
//                   <TouchableOpacity
//                     key={type}
//                     style={[
//                       styles.toggleButton,
//                       exportType === type && styles.toggleButtonActive,
//                     ]}
//                     onPress={() => setExportType(type)}
//                   >
//                     <Text style={[
//                       styles.toggleButtonText,
//                       exportType === type && styles.toggleButtonTextActive,
//                     ]}>
//                       {type === 'term1' ? 'First Term' : type === 'term2' ? 'Second Term' : 'Full Year'}
//                     </Text>
//                   </TouchableOpacity>
//                 ))}
//               </View>
//             </View>

//             {(exportType === 'term1' || exportType === 'full_year') && (
//               <View style={styles.termSelectorGroup}>
//                 <Text style={styles.exportLabel}>First Term *</Text>
//                 <TouchableOpacity
//                   style={styles.termSelectButton}
//                   onPress={() => {
//                     Alert.alert(
//                       "Select Term",
//                       "",
//                       terms.filter(t => t.term_name.toLowerCase().includes('term 1') || t.term_name.toLowerCase() === 'first term').map((t) => ({
//                         text: t.term_name,
//                         onPress: () => setTerm1Id(t.term_id),
//                       }))
//                     );
//                   }}
//                 >
//                   <Text style={term1Id ? styles.termSelectText : styles.termSelectPlaceholder}>
//                     {terms.find(t => t.term_id === term1Id)?.term_name || "Select First Term"}
//                   </Text>
//                   <Ionicons name="chevron-down" size={18} color="#94A3B8" />
//                 </TouchableOpacity>
//               </View>
//             )}

//             {(exportType === 'term2' || exportType === 'full_year') && (
//               <View style={styles.termSelectorGroup}>
//                 <Text style={styles.exportLabel}>Second Term *</Text>
//                 <TouchableOpacity
//                   style={styles.termSelectButton}
//                   onPress={() => {
//                     Alert.alert(
//                       "Select Term",
//                       "",
//                       terms.filter(t => t.term_name.toLowerCase().includes('term 2') || t.term_name.toLowerCase() === 'second term').map((t) => ({
//                         text: t.term_name,
//                         onPress: () => setTerm2Id(t.term_id),
//                       }))
//                     );
//                   }}
//                 >
//                   <Text style={term2Id ? styles.termSelectText : styles.termSelectPlaceholder}>
//                     {terms.find(t => t.term_id === term2Id)?.term_name || "Select Second Term"}
//                   </Text>
//                   <Ionicons name="chevron-down" size={18} color="#94A3B8" />
//                 </TouchableOpacity>
//               </View>
//             )}

//             <View style={styles.infoBox}>
//               <Text style={styles.infoText}>
//                 Generates the official Mark Register Excel file with INSTRUCTIONS, COVER, DETAILS, per-subject sheets, Rough Schedule, and individual student report sheets.
//               </Text>
//             </View>

//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => setMarkRegisterOpen(false)}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.exportMarkButton]}
//                 onPress={handleExportMarkRegister}
//                 disabled={exportingMarkRegister}
//               >
//                 {exportingMarkRegister ? (
//                   <ActivityIndicator size="small" color="#fff" />
//                 ) : (
//                   <>
//                     <Ionicons name="download" size={16} color="#fff" />
//                     <Text style={styles.exportMarkButtonText}>Download</Text>
//                   </>
//                 )}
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
//     paddingVertical: 6,
//   },
//   headerCell: {
//     paddingHorizontal: 4,
//     paddingVertical: 4,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   headerCellText: {
//     fontSize: 9,
//     fontWeight: "700",
//     color: "#475569",
//     textAlign: "center",
//   },
//   row: {
//     flexDirection: "row",
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//     paddingVertical: 4,
//     minHeight: 36,
//   },
//   cell: {
//     paddingHorizontal: 3,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   cellText: {
//     fontSize: 11,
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
//     paddingVertical: 10,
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

//   // Mark Register Modal
//   markRegisterModal: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 24,
//     width: width - 40,
//   },
//   exportTypeGroup: {
//     marginBottom: 16,
//   },
//   exportLabel: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0C1A22",
//     marginBottom: 6,
//   },
//   toggleGroup: {
//     flexDirection: "row",
//     backgroundColor: "#F1F5F9",
//     borderRadius: 8,
//     padding: 4,
//   },
//   toggleButton: {
//     flex: 1,
//     paddingVertical: 8,
//     borderRadius: 6,
//     alignItems: "center",
//   },
//   toggleButtonActive: {
//     backgroundColor: "#fff",
//     shadowColor: "#000",
//     shadowOffset: { width: 0, height: 1 },
//     shadowOpacity: 0.1,
//     shadowRadius: 2,
//     elevation: 2,
//   },
//   toggleButtonText: {
//     fontSize: 12,
//     fontWeight: "600",
//     color: "#64748B",
//   },
//   toggleButtonTextActive: {
//     color: "#0C1A22",
//   },
//   termSelectorGroup: {
//     marginBottom: 12,
//   },
//   termSelectButton: {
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
//   termSelectText: {
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   termSelectPlaceholder: {
//     fontSize: 14,
//     color: "#94A3B8",
//   },
//   infoBox: {
//     backgroundColor: "rgba(91,184,212,0.07)",
//     borderRadius: 10,
//     padding: 12,
//     marginVertical: 12,
//   },
//   infoText: {
//     fontSize: 12,
//     color: "#64748B",
//     lineHeight: 16,
//   },
//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 10,
//     marginTop: 8,
//   },
//   cancelButton: {
//     backgroundColor: "#F1F5F9",
//   },
//   cancelButtonText: {
//     color: "#475569",
//     fontWeight: "600",
//   },
//   exportMarkButton: {
//     backgroundColor: "#0C1A22",
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 6,
//     paddingHorizontal: 16,
//     paddingVertical: 10,
//     borderRadius: 8,
//   },
//   exportMarkButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
// });



// ====================


// // screens/Examination/ExamClassDetailScreen.js
// import React, { useState, useEffect, useCallback, useContext } from "react";
// import {
//   View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, Alert,
//   ActivityIndicator, RefreshControl, Dimensions, ScrollView, Platform, Image
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { SafeAreaView } from "react-native-safe-area-context";
// import * as FileSystem from 'expo-file-system/legacy';
// import * as Sharing from 'expo-sharing';
// import * as Print from 'expo-print';
// import { API_URL } from "@env";
// import { AuthContext } from '../../context/AuthContext';
// import { isStd1To4Report, buildStd1To4ReportHtml } from '../Examination/reportCardHtml'; // Adjust path

// const { width } = Dimensions.get("window");
// const ROWS_PER_PAGE = 10;

// const getGrade = (percentage) => {
//   if (percentage >= 75) return "A";
//   if (percentage >= 60) return "B";
//   if (percentage >= 45) return "C";
//   if (percentage >= 35) return "D";
//   return "E";
// };

// // Helper to convert local images to Base64
// const getBase64Image = async (assetModule) => {
//   const asset = Image.resolveAssetSource(assetModule);
//   const response = await fetch(asset.uri);
//   const blob = await response.blob();
//   return new Promise((resolve, reject) => {
//     const reader = new FileReader();
//     reader.onloadend = () => resolve(reader.result);
//     reader.onerror = reject;
//     reader.readAsDataURL(blob);
//   });
// };

// export default function ExamClassDetailScreen({ navigation, route }) {
//   const { classId, className, sectionId } = route.params || {};
//   const { userToken } = useContext(AuthContext);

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

//   const [exportingFull, setExportingFull] = useState(false);
//   const [exportingStudentId, setExportingStudentId] = useState(null);

//   const [markRegisterOpen, setMarkRegisterOpen] = useState(false);
//   const [exportType, setExportType] = useState('term1');
//   const [term1Id, setTerm1Id] = useState('');
//   const [term2Id, setTerm2Id] = useState('');
//   const [exportingMarkRegister, setExportingMarkRegister] = useState(false);

//   const [termModalVisible, setTermModalVisible] = useState(false);

//   const fetchTerms = useCallback(async () => {
//     setLoadingTerms(true);
//     try {
//       const headers = userToken ? { 'Authorization': `Bearer ${userToken}`, 'Cookie': `token=${userToken}` } : {};
//       const response = await fetch(`${API_URL}/exams/terms`, { headers });
//       const data = await response.json();
//       setTerms(Array.isArray(data) ? data : []);
//       if (data?.length > 0) setSelectedTerm(data[0].term_id);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load exam terms.");
//     } finally {
//       setLoadingTerms(false);
//     }
//   }, [userToken]);

//   useEffect(() => { fetchTerms(); }, [fetchTerms]);

//   const fetchClassData = useCallback(async () => {
//     if (!selectedTerm || !classId) return;
//     setLoadingData(true);
//     try {
//       const url = `${API_URL}/exams/class-consolidated?term_id=${selectedTerm}&class_id=${classId}${sectionId ? `&section_id=${sectionId}` : ''}&page=${page + 1}&limit=${ROWS_PER_PAGE}`;
//       const headers = userToken ? { 'Authorization': `Bearer ${userToken}`, 'Cookie': `token=${userToken}` } : {};
//       const response = await fetch(url, { headers });
//       const data = await response.json();
//       setStudents(data.students || []);
//       setStructures(data.structures || []);
//       setTotal(data.total || 0);

//       const initial = {};
//       if (data.markMap) {
//         Object.entries(data.markMap).forEach(([key, m]) => {
//           initial[key] = { marks_obtained: m.marks_obtained ?? "", is_absent: Boolean(m.is_absent) };
//         });
//       }
//       setMarkData(initial);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load class marks.");
//     } finally {
//       setLoadingData(false);
//       setRefreshing(false);
//     }
//   }, [selectedTerm, classId, sectionId, page, userToken]);

//   useEffect(() => { fetchClassData(); }, [fetchClassData]);
//   useEffect(() => { setPage(0); }, [selectedTerm]);

//   const onRefresh = () => { setRefreshing(true); fetchClassData(); };

//   // For Excel Exports (Class Full / Mark Register)
//   const downloadExcel = async (url, fileName) => {
//     try {
//       const headers = userToken ? { 'Authorization': `Bearer ${userToken}`, 'Cookie': `token=${userToken}` } : {};
//       const response = await fetch(url, { headers });
//       if (!response.ok) throw new Error(`Server responded ${response.status}`);
      
//       const blob = await response.blob();
//       const base64 = await new Promise((resolve, reject) => {
//         const reader = new FileReader();
//         reader.onloadend = () => resolve(reader.result.substring(reader.result.indexOf(",") + 1));
//         reader.onerror = reject;
//         reader.readAsDataURL(blob);
//       });

//       const localUri = FileSystem.documentDirectory + fileName;
//       await FileSystem.writeAsStringAsync(localUri, base64, { encoding: FileSystem.EncodingType.Base64 });

//       if (Platform.OS === "android") {
//         const perm = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
//         if (perm.granted) {
//           const destUri = await FileSystem.StorageAccessFramework.createFileAsync(perm.directoryUri, fileName, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
//           await FileSystem.writeAsStringAsync(destUri, base64, { encoding: FileSystem.EncodingType.Base64 });
//           Alert.alert("Saved", `File saved to device:\n${fileName}`);
//           return;
//         }
//       }
//       if (await Sharing.isAvailableAsync()) {
//         await Sharing.shareAsync(localUri, { mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", dialogTitle: fileName });
//       }
//     } catch (error) {
//       Alert.alert("Download Failed", error.message);
//     }
//   };

//   const handleExportFull = async () => {
//     if (!selectedTerm) return;
//     setExportingFull(true);
//     const url = `${API_URL}/exams/export?class_id=${classId}&term_id=${selectedTerm}${sectionId ? `&section_id=${sectionId}` : ''}`;
//     await downloadExcel(url, `Class_${classId}_Marksheet.xlsx`);
//     setExportingFull(false);
//   };

//   // NEW LOGIC: Fetch JSON -> Build HTML -> Generate PDF
//   const handleExportStudent = async (studentId, rollNo) => {
//     if (!selectedTerm) return;
//     setExportingStudentId(studentId);
    
//     try {
//       // 1. Fetch JSON data exactly like the web app
//       const url = `${API_URL}/exams/report-card-data?class_id=${classId}&term_id=${selectedTerm}&student_id=${studentId}`;
//       const headers = userToken ? { 'Authorization': `Bearer ${userToken}`, 'Cookie': `token=${userToken}` } : {};
//       const response = await fetch(url, { headers });
      
//       if (!response.ok) throw new Error(`Failed to fetch data: ${response.status}`);
//       const reportData = await response.json();

//       // 2. Convert Images to Base64
//       const images = {
//         border: await getBase64Image(require('../../../assets/ReportCard_TopBorder.png')),
//         leftBanner: await getBase64Image(require('../../../assets/PrePrimaryReport_LeftBanner.png')),
//         rightPanel: await getBase64Image(require('../../../assets/PrePrimaryReport_LeftBanner.png')),
//       };

//       // 3. Build HTML
//       let html = '';
//       if (isStd1To4Report(reportData)) {
//         html = buildStd1To4ReportHtml(reportData, images);
//       } else {
//         // Render fallback report format for mobile - basic table layout
//         // const student = reportData.student || {};
//         const student = reportData.student || {};
//   const p = reportData.std1to4_report || reportData.pre_primary_report || reportData.data || {}; 
  
//   // Safely extract data with fallbacks
//   const displayYear = p.academic_year || student.session_name || "N/A";
//   const termExamLabel = p.is_term2 ? "SECOND TERM EXAMINATION" : "FIRST TERM EXAMINATION";
//   const fullName = `${student.first_name || ""} ${student.last_name || ""}`.trim().toUpperCase() || "STUDENT NAME";
//   const classSec = `${student.class_name || ""}${student.section_name ? ` - ${student.section_name}` : ""}`.trim() || "CLASS";
//   const rollNo = student.roll_number || "N/A";
//   const attRatio = p.attendance?.ratio || p.attendance || "N/A";

//   // Build a dynamic marks table if data exists
//   let marksTableHtml = "";
//   const marksData = p.marks || p.subjects || []; // Adjust based on your actual API payload
  
//   if (Array.isArray(marksData) && marksData.length > 0) {
//     marksTableHtml = `
//       <table style="width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 14px;">
//         <thead>
//           <tr style="background-color: #f2f2f2;">
//             <th style="border: 1px solid #ddd; padding: 10px; text-align: left;">Subject</th>
//             <th style="border: 1px solid #ddd; padding: 10px; text-align: center;">Marks Obtained</th>
//             <th style="border: 1px solid #ddd; padding: 10px; text-align: center;">Max Marks</th>
//             <th style="border: 1px solid #ddd; padding: 10px; text-align: center;">Grade</th>
//           </tr>
//         </thead>
//         <tbody>
//           ${marksData.map(subject => `
//             <tr>
//               <td style="border: 1px solid #ddd; padding: 8px;">${subject.subject_name || subject.name || '-'}</td>
//               <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${subject.marks_obtained || subject.score || '-'}</td>
//               <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${subject.max_marks || '100'}</td>
//               <td style="border: 1px solid #ddd; padding: 8px; text-align: center;">${subject.grade || '-'}</td>
//             </tr>
//           `).join('')}
//         </tbody>
//       </table>
//     `;
//   } else {
//     marksTableHtml = `<p style="margin-top: 20px; font-style: italic; color: #666;">Detailed marks are not available for this format.</p>`;
//   }

//   // Final Responsive HTML layout
//   html = `
//   <div style="width: 100%; padding: 20px; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #333;">
    
//     <!-- Header -->
//     <div style="text-align: center; border-bottom: 2px solid #0C1A22; padding-bottom: 15px; margin-bottom: 20px;">
//       <h2 style="margin: 0; color: #0C1A22; text-transform: uppercase;">Student Report Card</h2>
//       <p style="margin: 5px 0 0 0; font-size: 14px; color: #666;">${termExamLabel} &bull; Academic Year: ${displayYear}</p>
//     </div>
    
//     <!-- Student Details Grid -->
//     <div style="display: flex; justify-content: space-between; margin-bottom: 25px; font-size: 14px; background-color: #f9f9f9; padding: 15px; border-radius: 8px;">
//       <div style="width: 48%;">
//         <p style="margin: 6px 0;"><strong>Name:</strong> ${fullName}</p>
//         <p style="margin: 6px 0;"><strong>Class:</strong> ${classSec}</p>
//       </div>
//       <div style="width: 48%;">
//         <p style="margin: 6px 0;"><strong>Roll No:</strong> ${rollNo}</p>
//         <p style="margin: 6px 0;"><strong>Attendance:</strong> ${attRatio}</p>
//       </div>
//     </div>
    
//     <!-- Marks Table -->
//     ${marksTableHtml}
    
//     <!-- Footer -->
//     <div style="margin-top: 40px; text-align: center; font-size: 12px; color: #999; border-top: 1px solid #eee; padding-top: 10px;">
//       <p>This is a system-generated report card.</p>
//       <p style="margin-top: 5px;">Contact school administration for any discrepancies.</p>
//     </div>
    
//   </div>`;
//       }

//       // 4. Generate PDF
//       const { uri } = await Print.printToFileAsync({ html });
//       const fileName = `Student_${rollNo}_ReportCard.pdf`;
//       const newUri = FileSystem.documentDirectory + fileName;
//       await FileSystem.moveAsync({ from: uri, to: newUri });

//       // 5. Save to Device
//       if (Platform.OS === 'android') {
//         const perm = await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();
//         if (perm.granted) {
//           const base64 = await FileSystem.readAsStringAsync(newUri, { encoding: FileSystem.EncodingType.Base64 });
//           const destUri = await FileSystem.StorageAccessFramework.createFileAsync(perm.directoryUri, fileName, "application/pdf");
//           await FileSystem.writeAsStringAsync(destUri, base64, { encoding: FileSystem.EncodingType.Base64 });
//           Alert.alert("Saved", `Report card saved to your device:\n${fileName}`);
//           return;
//         }
//       }

//       // Fallback to Share sheet (iOS)
//       if (await Sharing.isAvailableAsync()) {
//         await Sharing.shareAsync(newUri, { mimeType: "application/pdf", dialogTitle: fileName });
//       }

//     } catch (error) {
//       Alert.alert("Error", error.message || "Failed to generate report card.");
//     } finally {
//       setExportingStudentId(null);
//     }
//   };

//   const handleExportMarkRegister = async () => {
//     if (exportType !== 'term2' && !term1Id) return Alert.alert("Validation", "Please select Term 1.");
//     if (exportType !== 'term1' && !term2Id) return Alert.alert("Validation", "Please select Term 2.");

//     setExportingMarkRegister(true);
//     const params = new URLSearchParams({ class_id: classId, export_type: exportType });
//     if (sectionId) params.append('section_id', sectionId);
//     if (term1Id) params.append('term1_id', term1Id);
//     if (term2Id) params.append('term2_id', term2Id);

//     const url = `${API_URL}/exams/export/mark-register?${params.toString()}`;
//     const typeLabel = exportType === 'term1' ? 'Term1' : exportType === 'term2' ? 'Term2' : 'FullYear';
//     await downloadExcel(url, `Mark_Register_Class${classId}_${typeLabel}.xlsx`);
//     setMarkRegisterOpen(false);
//     setExportingMarkRegister(false);
//   };

//   if (loadingTerms) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0C1A22" />
//       </SafeAreaView>
//     );
//   }

//   const mainSubjects = structures.filter((s) => !s.subject_name.toLowerCase().includes("pt") && !s.subject_name.toLowerCase().includes("computer"));
//   const gradedSubjects = structures.filter((s) => s.subject_name.toLowerCase().includes("pt") || s.subject_name.toLowerCase().includes("computer"));

//   const columns = [
//     { key: "roll", label: "Roll", width: 50 },
//     { key: "name", label: "Student Name", width: 110 },
//     { key: "action", label: "", width: 44 }
//   ];

//   mainSubjects.forEach((sub) => {
//     const c1 = sub.components?.[0];
//     const c2 = sub.components?.[1];
//     columns.push({ key: `sub_${sub.structure_id}_c1`, label: c1 ? (c1.exam_name || c1.component_name) : "C1", width: 40 });
//     columns.push({ key: `sub_${sub.structure_id}_c2`, label: c2 ? (c2.exam_name || c2.component_name) : "C2", width: 40 });
//     columns.push({ key: `sub_${sub.structure_id}_total`, label: "Total", width: 44 });
//     columns.push({ key: `sub_${sub.structure_id}_grade`, label: "Grade", width: 44 });
//   });

//   columns.push({ key: "overall_total", label: "Total", width: 50 });
//   columns.push({ key: "overall_avg", label: "Avg %", width: 55 });
//   columns.push({ key: "overall_grade", label: "Grade", width: 44 });

//   gradedSubjects.forEach((sub) => {
//     const c1 = sub.components?.[0];
//     const c2 = sub.components?.[1];
//     columns.push({ key: `graded_${sub.structure_id}_c1`, label: c1 ? (c1.exam_name || c1.component_name) : "C1", width: 40 });
//     columns.push({ key: `graded_${sub.structure_id}_c2`, label: c2 ? (c2.exam_name || c2.component_name) : "C2", width: 40 });
//     columns.push({ key: `graded_${sub.structure_id}_grade`, label: "Grade", width: 44 });
//   });

//   const renderHeader = () => (
//     <View style={styles.headerRow}>
//       {columns.map((col) => (
//         <View key={col.key} style={[styles.headerCell, { width: col.width }]}>
//           <Text style={styles.headerCellText}>{col.label}</Text>
//         </View>
//       ))}
//     </View>
//   );

//   const renderRow = ({ item: student, index }) => {
//     const rowData = {};
//     let totalMaxMarks = 0;
//     mainSubjects.forEach((sub) => {
//       const c1 = sub.components?.[0];
//       const c2 = sub.components?.[1];
//       if (c1) totalMaxMarks += Number(c1.max_marks || 0);
//       if (c2) totalMaxMarks += Number(c2.max_marks || 0);
//     });
//     let grandTotal = 0;

//     mainSubjects.forEach((sub) => {
//       const c1 = sub.components?.[0];
//       const c2 = sub.components?.[1];
//       const m1 = c1 ? markData[`${student.student_id}_${c1.component_id}`] : null;
//       const m2 = c2 ? markData[`${student.student_id}_${c2.component_id}`] : null;
//       let t1 = (m1 && !m1.is_absent && m1.marks_obtained !== "") ? Number(m1.marks_obtained) : 0;
//       let t2 = (m2 && !m2.is_absent && m2.marks_obtained !== "") ? Number(m2.marks_obtained) : 0;
//       const totalMarks = t1 + t2;
//       grandTotal += totalMarks;
//       rowData[`sub_${sub.structure_id}_c1`] = m1?.is_absent ? "AB" : (m1?.marks_obtained ?? "—");
//       rowData[`sub_${sub.structure_id}_c2`] = m2?.is_absent ? "AB" : (m2?.marks_obtained ?? "—");
//       rowData[`sub_${sub.structure_id}_total`] = totalMarks;
//       rowData[`sub_${sub.structure_id}_grade`] = getGrade(totalMarks / 2);
//     });

//     const overallAvg = totalMaxMarks > 0 ? (grandTotal / totalMaxMarks) * 100 : 0;
//     rowData.overall_total = grandTotal;
//     rowData.overall_avg = overallAvg.toFixed(2) + "%";
//     rowData.overall_grade = getGrade(overallAvg);

//     gradedSubjects.forEach((sub) => {
//       const c1 = sub.components?.[0];
//       const c2 = sub.components?.[1];
//       const m1 = c1 ? markData[`${student.student_id}_${c1.component_id}`] : null;
//       const m2 = c2 ? markData[`${student.student_id}_${c2.component_id}`] : null;
//       let t1 = (m1 && !m1.is_absent && m1.marks_obtained !== "") ? Number(m1.marks_obtained) : 0;
//       let t2 = (m2 && !m2.is_absent && m2.marks_obtained !== "") ? Number(m2.marks_obtained) : 0;
//       rowData[`graded_${sub.structure_id}_c1`] = m1?.is_absent ? "AB" : (m1?.marks_obtained ?? "—");
//       rowData[`graded_${sub.structure_id}_c2`] = m2?.is_absent ? "AB" : (m2?.marks_obtained ?? "—");
//       rowData[`graded_${sub.structure_id}_grade`] = getGrade((t1 + t2) / 2);
//     });

//     const cells = columns.map((col) => {
//       let value = "", style = {};
//       if (col.key === "roll") value = student.roll_number || index + 1;
//       else if (col.key === "name") value = `${student.first_name} ${student.last_name}`.trim();
//       else if (col.key === "action") {
//         return (
//           <View key={col.key} style={[styles.cell, { width: col.width, justifyContent: "center" }]}>
//             <TouchableOpacity onPress={() => handleExportStudent(student.student_id, student.roll_number || index + 1)} disabled={exportingStudentId === student.student_id}>
//               {exportingStudentId === student.student_id ? <ActivityIndicator size="small" color="#0C1A22" /> : <Ionicons name="download-outline" size={18} color="#1976D2" />}
//             </TouchableOpacity>
//           </View>
//         );
//       } else {
//         value = rowData[col.key] !== undefined ? rowData[col.key] : "—";
//         if (col.key === "overall_total" || col.key === "overall_avg") style = { fontWeight: "bold", color: "#B91C1C" };
//         else if (col.key === "overall_grade") style = { fontWeight: "bold" };
//         else if (col.key.includes("_grade") && !col.key.includes("overall")) style = { color: "#1B3A50", fontWeight: "bold" };
//       }
//       return <View key={col.key} style={[styles.cell, { width: col.width }]}><Text style={[styles.cellText, style]} numberOfLines={1}>{String(value)}</Text></View>;
//     });

//     return <View style={styles.row}>{cells}</View>;
//   };

//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//           <Ionicons name="arrow-back" size={24} color="#111827" />
//         </TouchableOpacity>
//         <View style={styles.headerIcon}><Ionicons name="trophy" size={20} color="#fff" /></View>
//         <Text style={styles.headerTitle}>Class {className} — Examination Data</Text>
//       </View>

//       <View style={styles.controls}>
//         <TouchableOpacity style={styles.termSelector} onPress={() => setTermModalVisible(true)}>
//           <Text style={styles.termSelectorText}>{terms.find((t) => t.term_id === selectedTerm)?.term_name || "Select Term"}</Text>
//           <Ionicons name="chevron-down" size={18} color="#0C1A22" />
//         </TouchableOpacity>
//         <View style={styles.actionButtons}>
//           <TouchableOpacity style={[styles.actionBtn, styles.exportBtn]} onPress={handleExportFull} disabled={exportingFull || students.length === 0}>
//             {exportingFull ? <ActivityIndicator size="small" color="#fff" /> : <><Ionicons name="download" size={16} color="#fff" /><Text style={styles.actionBtnText}>Export Class</Text></>}
//           </TouchableOpacity>
//           <TouchableOpacity style={[styles.actionBtn, styles.markRegisterBtn]} onPress={() => setMarkRegisterOpen(true)} disabled={terms.length === 0}>
//             <Ionicons name="book" size={16} color="#0C1A22" /><Text style={[styles.actionBtnText, styles.markRegisterBtnText]}>Mark Register</Text>
//           </TouchableOpacity>
//         </View>
//       </View>

//       <Modal visible={termModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Select Exam Term</Text>
//             {terms.map((t) => (
//               <TouchableOpacity key={t.term_id} style={[styles.termOption, selectedTerm === t.term_id && styles.termOptionActive]} onPress={() => { setSelectedTerm(t.term_id); setTermModalVisible(false); }}>
//                 <Text style={[styles.termOptionText, selectedTerm === t.term_id && styles.termOptionTextActive]}>{t.term_name}</Text>
//                 {selectedTerm === t.term_id && <Ionicons name="checkmark" size={18} color="#0C1A22" />}
//               </TouchableOpacity>
//             ))}
//             <TouchableOpacity style={styles.modalCancel} onPress={() => setTermModalVisible(false)}><Text style={styles.modalCancelText}>Cancel</Text></TouchableOpacity>
//           </View>
//         </View>
//       </Modal>

//       {loadingData ? (
//         <View style={styles.center}><ActivityIndicator size="large" color="#0C1A22" /></View>
//       ) : structures.length === 0 ? (
//         <View style={styles.emptyState}>
//           <Ionicons name="document-text-outline" size={48} color="#CBD5E1" />
//           <Text style={styles.emptyTitle}>No Exam Structures Found</Text>
//         </View>
//       ) : (
//         <View style={styles.tableContainer}>
//           <ScrollView horizontal showsHorizontalScrollIndicator={true}>
//             <View>
//               {renderHeader()}
//               {students.length === 0 ? (
//                 <View style={styles.emptyRows}><Text style={styles.emptyRowsText}>No students found.</Text></View>
//               ) : (
//                 <FlatList data={students} keyExtractor={(item) => String(item.student_id)} renderItem={renderRow} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />} showsVerticalScrollIndicator={false} scrollEnabled={false} />
//               )}
//             </View>
//           </ScrollView>
//           {total > ROWS_PER_PAGE && (
//             <View style={styles.pagination}>
//               <TouchableOpacity style={[styles.pageButton, page === 0 && styles.pageButtonDisabled]} onPress={() => setPage(page - 1)} disabled={page === 0}><Ionicons name="chevron-back" size={20} color={page === 0 ? "#CBD5E1" : "#0C1A22"} /></TouchableOpacity>
//               <Text style={styles.pageText}>{page + 1} of {Math.ceil(total / ROWS_PER_PAGE)}</Text>
//               <TouchableOpacity style={[styles.pageButton, page >= Math.ceil(total / ROWS_PER_PAGE) - 1 && styles.pageButtonDisabled]} onPress={() => setPage(page + 1)} disabled={page >= Math.ceil(total / ROWS_PER_PAGE) - 1}><Ionicons name="chevron-forward" size={20} color={page >= Math.ceil(total / ROWS_PER_PAGE) - 1 ? "#CBD5E1" : "#0C1A22"} /></TouchableOpacity>
//             </View>
//           )}
//         </View>
//       )}

//       <Modal visible={markRegisterOpen} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.markRegisterModal}>
//             <Text style={styles.modalTitle}>Export Mark Register</Text>
//             <View style={styles.exportTypeGroup}>
//               <Text style={styles.exportLabel}>Export Type</Text>
//               <View style={styles.toggleGroup}>
//                 {['term1', 'term2', 'full_year'].map((type) => (
//                   <TouchableOpacity key={type} style={[styles.toggleButton, exportType === type && styles.toggleButtonActive]} onPress={() => setExportType(type)}>
//                     <Text style={[styles.toggleButtonText, exportType === type && styles.toggleButtonTextActive]}>{type === 'term1' ? 'First Term' : type === 'term2' ? 'Second Term' : 'Full Year'}</Text>
//                   </TouchableOpacity>
//                 ))}
//               </View>
//             </View>
//             {(exportType === 'term1' || exportType === 'full_year') && (
//               <View style={styles.termSelectorGroup}>
//                 <Text style={styles.exportLabel}>First Term *</Text>
//                 <TouchableOpacity style={styles.termSelectButton} onPress={() => Alert.alert("Select Term", "", terms.filter(t => t.term_name.toLowerCase().includes('term 1')).map((t) => ({ text: t.term_name, onPress: () => setTerm1Id(t.term_id) })))}>
//                   <Text style={term1Id ? styles.termSelectText : styles.termSelectPlaceholder}>{terms.find(t => t.term_id === term1Id)?.term_name || "Select First Term"}</Text>
//                   <Ionicons name="chevron-down" size={18} color="#94A3B8" />
//                 </TouchableOpacity>
//               </View>
//             )}
//             {(exportType === 'term2' || exportType === 'full_year') && (
//               <View style={styles.termSelectorGroup}>
//                 <Text style={styles.exportLabel}>Second Term *</Text>
//                 <TouchableOpacity style={styles.termSelectButton} onPress={() => Alert.alert("Select Term", "", terms.filter(t => t.term_name.toLowerCase().includes('term 2')).map((t) => ({ text: t.term_name, onPress: () => setTerm2Id(t.term_id) })))}>
//                   <Text style={term2Id ? styles.termSelectText : styles.termSelectPlaceholder}>{terms.find(t => t.term_id === term2Id)?.term_name || "Select Second Term"}</Text>
//                   <Ionicons name="chevron-down" size={18} color="#94A3B8" />
//                 </TouchableOpacity>
//               </View>
//             )}
//             <View style={styles.infoBox}><Text style={styles.infoText}>Generates the official Mark Register Excel file.</Text></View>
//             <View style={styles.modalActions}>
//               <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setMarkRegisterOpen(false)}><Text style={styles.cancelButtonText}>Cancel</Text></TouchableOpacity>
//               <TouchableOpacity style={[styles.modalButton, styles.exportMarkButton]} onPress={handleExportMarkRegister} disabled={exportingMarkRegister}>
//                 {exportingMarkRegister ? <ActivityIndicator size="small" color="#fff" /> : <><Ionicons name="download" size={16} color="#fff" /><Text style={styles.exportMarkButtonText}>Download</Text></>}
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#f4f7fb" },
//   center: { flex: 1, justifyContent: "center", alignItems: "center" },
//   header: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#E2E8F0" },
//   backButton: { marginRight: 10 },
//   headerIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: "#0C1A22", justifyContent: "center", alignItems: "center", marginRight: 10 },
//   headerTitle: { fontSize: 18, fontWeight: "700", color: "#0C1A22", flex: 1 },
//   controls: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 12, backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#E2E8F0", gap: 8 },
//   termSelector: { flexDirection: "row", alignItems: "center", backgroundColor: "#F1F5F9", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, gap: 4 },
//   termSelectorText: { fontSize: 14, fontWeight: "600", color: "#0C1A22" },
//   actionButtons: { flexDirection: "row", gap: 8 },
//   actionBtn: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, gap: 4 },
//   exportBtn: { backgroundColor: "#0C1A22" },
//   markRegisterBtn: { backgroundColor: "#E8F5E9", borderWidth: 1, borderColor: "#A5D6A7" },
//   actionBtnText: { fontSize: 12, fontWeight: "600", color: "#fff" },
//   markRegisterBtnText: { color: "#0C1A22" },
//   tableContainer: { flex: 1, backgroundColor: "#fff", marginHorizontal: 16, marginVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: "#E2E8F0", overflow: "hidden" },
//   headerRow: { flexDirection: "row", backgroundColor: "#F8FAFC", borderBottomWidth: 2, borderBottomColor: "#E2E8F0", paddingVertical: 6 },
//   headerCell: { paddingHorizontal: 4, paddingVertical: 4, justifyContent: "center", alignItems: "center" },
//   headerCellText: { fontSize: 9, fontWeight: "700", color: "#475569", textAlign: "center" },
//   row: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#F1F5F9", paddingVertical: 4, minHeight: 36 },
//   cell: { paddingHorizontal: 3, justifyContent: "center", alignItems: "center" },
//   cellText: { fontSize: 11, color: "#0C1A22", textAlign: "center" },
//   emptyRows: { paddingVertical: 40, alignItems: "center" },
//   emptyRowsText: { fontSize: 14, color: "#94A3B8" },
//   pagination: { flexDirection: "row", justifyContent: "center", alignItems: "center", paddingVertical: 10, borderTopWidth: 1, borderTopColor: "#E2E8F0", gap: 16 },
//   pageButton: { width: 32, height: 32, borderRadius: 8, borderWidth: 1, borderColor: "#E2E8F0", justifyContent: "center", alignItems: "center" },
//   pageButtonDisabled: { borderColor: "#F1F5F9" },
//   pageText: { fontSize: 14, fontWeight: "600", color: "#0C1A22" },
//   emptyState: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 40 },
//   emptyTitle: { fontSize: 18, fontWeight: "700", color: "#0C1A22", marginTop: 12 },
//   modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center", padding: 20 },
//   modalContainer: { backgroundColor: "#fff", borderRadius: 16, padding: 24, width: width - 40 },
//   modalTitle: { fontSize: 20, fontWeight: "700", color: "#0C1A22", textAlign: "center", marginBottom: 12 },
//   modalCancel: { paddingVertical: 12, marginTop: 8 },
//   modalCancelText: { fontSize: 16, color: "#EF4444", textAlign: "center", fontWeight: "600" },
//   modalButton: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8, alignItems: "center" },
//   termOption: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#F1F5F9" },
//   termOptionActive: { backgroundColor: "rgba(12,26,34,0.04)" },
//   termOptionText: { fontSize: 16, color: "#0C1A22" },
//   termOptionTextActive: { fontWeight: "600" },
//   markRegisterModal: { backgroundColor: "#fff", borderRadius: 16, padding: 24, width: width - 40 },
//   exportTypeGroup: { marginBottom: 16 },
//   exportLabel: { fontSize: 14, fontWeight: "600", color: "#0C1A22", marginBottom: 6 },
//   toggleGroup: { flexDirection: "row", backgroundColor: "#F1F5F9", borderRadius: 8, padding: 4 },
//   toggleButton: { flex: 1, paddingVertical: 8, borderRadius: 6, alignItems: "center" },
//   toggleButtonActive: { backgroundColor: "#fff", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },
//   toggleButtonText: { fontSize: 12, fontWeight: "600", color: "#64748B" },
//   toggleButtonTextActive: { color: "#0C1A22" },
//   termSelectorGroup: { marginBottom: 12 },
//   termSelectButton: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderWidth: 1, borderColor: "#CBD5E1", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: "#fff" },
//   termSelectText: { fontSize: 14, color: "#0C1A22" },
//   termSelectPlaceholder: { fontSize: 14, color: "#94A3B8" },
//   infoBox: { backgroundColor: "rgba(91,184,212,0.07)", borderRadius: 10, padding: 12, marginVertical: 12 },
//   infoText: { fontSize: 12, color: "#64748B", lineHeight: 16 },
//   modalActions: { flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 8 },
//   cancelButton: { backgroundColor: "#F1F5F9" },
//   cancelButtonText: { color: "#475569", fontWeight: "600" },
//   exportMarkButton: { backgroundColor: "#0C1A22", flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
//   exportMarkButtonText: { color: "#fff", fontWeight: "600" },
// });

// =============claude =====


// screens/Examination/ExamClassDetailScreen.js
import React, { useState, useEffect, useCallback, useContext, useMemo } from "react";
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Modal, Alert,
  ActivityIndicator, RefreshControl, Dimensions, ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "@env";
import { AuthContext } from "../../context/AuthContext";
import useReportCardDownload from "../../utils/useReportCardDownload"; // adjust if you put the hook in /hooks
import { saveFileToDevice } from "../../utils/downloadStorage";

const { width } = Dimensions.get("window");
const ROWS_PER_PAGE = 10;
const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

const getGrade = (percentage) => {
  if (percentage >= 75) return "A";
  if (percentage >= 60) return "B";
  if (percentage >= 45) return "C";
  if (percentage >= 35) return "D";
  return "E";
};

const isGradedStructure = (s) => Boolean(s?.is_graded);
const markOf = (markData, studentId, comp) => markData[`${studentId}_${comp.component_id}`];
const numericMark = (m) => (m && !m.is_absent && m.marks_obtained !== "" && m.marks_obtained !== null ? Number(m.marks_obtained) : 0);

export default function ExamClassDetailScreen({ navigation, route }) {
  const { classId, className, sectionId } = route.params || {};
  const { userToken } = useContext(AuthContext);

  const authHeaders = useMemo(
    () => (userToken ? { Authorization: `Bearer ${userToken}`, Cookie: `token=${userToken}` } : {}),
    [userToken]
  );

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

  const [exportingFull, setExportingFull] = useState(false);
  const [markRegisterOpen, setMarkRegisterOpen] = useState(false);
  const [exportType, setExportType] = useState("term1");
  const [term1Id, setTerm1Id] = useState("");
  const [term2Id, setTerm2Id] = useState("");
  const [exportingMarkRegister, setExportingMarkRegister] = useState(false);

  const [termModalVisible, setTermModalVisible] = useState(false);
  const [termPicker, setTermPicker] = useState(null); // { options, onSelect }

  // Report card PDF: fetch data -> HTML -> PDF -> save to the remembered folder
  const { downloadStudentReport, exportingStudentId, changeDownloadFolder, promotedToModal } =
    useReportCardDownload({ headers: authHeaders, classId, selectedTerm });

  /* ───────── data ───────── */
  const fetchTerms = useCallback(async () => {
    setLoadingTerms(true);
    try {
      const response = await fetch(`${API_URL}/exams/terms`, { headers: authHeaders });
      const data = await response.json();
      setTerms(Array.isArray(data) ? data : []);
      if (data?.length > 0) setSelectedTerm(data[0].term_id);
    } catch (error) {
      Alert.alert("Error", "Failed to load exam terms.");
    } finally {
      setLoadingTerms(false);
    }
  }, [authHeaders]);

  useEffect(() => { fetchTerms(); }, [fetchTerms]);

  const fetchClassData = useCallback(async () => {
    if (!selectedTerm || !classId) return;
    setLoadingData(true);
    try {
      const url = `${API_URL}/exams/class-consolidated?term_id=${selectedTerm}&class_id=${classId}${sectionId ? `&section_id=${sectionId}` : ""}&page=${page + 1}&limit=${ROWS_PER_PAGE}`;
      const response = await fetch(url, { headers: authHeaders });
      const data = await response.json();
      setStudents(data.students || []);
      setStructures(data.structures || []);
      setTotal(data.total || 0);

      const initial = {};
      if (data.markMap) {
        Object.entries(data.markMap).forEach(([key, m]) => {
          initial[key] = { marks_obtained: m.marks_obtained ?? "", is_absent: Boolean(m.is_absent) };
        });
      }
      setMarkData(initial);
    } catch (error) {
      Alert.alert("Error", "Failed to load class marks.");
    } finally {
      setLoadingData(false);
      setRefreshing(false);
    }
  }, [selectedTerm, classId, sectionId, page, authHeaders]);

  useEffect(() => { fetchClassData(); }, [fetchClassData]);
  useEffect(() => { setPage(0); }, [selectedTerm]);

  const onRefresh = () => { setRefreshing(true); fetchClassData(); };

  /* ───────── Excel exports (same remembered folder as the PDFs) ───────── */
  const downloadExcel = async (url, fileName) => {
    try {
      const response = await fetch(url, { headers: authHeaders });
      if (!response.ok) throw new Error(`Server responded ${response.status}`);
      const blob = await response.blob();
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result.substring(reader.result.indexOf(",") + 1));
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      const r = await saveFileToDevice({ base64, fileName, mime: XLSX_MIME });
      if (r.saved && !r.shared) Alert.alert("Saved", `File saved to device:\n${fileName}`);
    } catch (error) {
      Alert.alert("Download Failed", error.message);
    }
  };

  const handleExportFull = async () => {
    if (!selectedTerm) return;
    setExportingFull(true);
    const url = `${API_URL}/exams/export?class_id=${classId}&term_id=${selectedTerm}${sectionId ? `&section_id=${sectionId}` : ""}`;
    await downloadExcel(url, `Class_${className || classId}_Students_Reports.xlsx`);
    setExportingFull(false);
  };

  const handleExportMarkRegister = async () => {
    if (exportType !== "term2" && !term1Id) return Alert.alert("Validation", "Please select Term 1.");
    if (exportType !== "term1" && !term2Id) return Alert.alert("Validation", "Please select Term 2.");

    setExportingMarkRegister(true);
    const params = new URLSearchParams({ class_id: classId, export_type: exportType });
    if (sectionId) params.append("section_id", sectionId);
    if (term1Id) params.append("term1_id", term1Id);
    if (term2Id) params.append("term2_id", term2Id);

    const typeLabel = exportType === "term1" ? "Term1" : exportType === "term2" ? "Term2" : "FullYear";
    await downloadExcel(`${API_URL}/exams/export/mark-register?${params.toString()}`, `Mark_Register_Class${className || classId}_${typeLabel}.xlsx`);
    setMarkRegisterOpen(false);
    setExportingMarkRegister(false);
  };

  /* ───────── table model (all components per subject, like the web) ───────── */
  const orderedStructures = useMemo(
    () => [...structures].sort((a, b) => {
      const ag = isGradedStructure(a) ? 1 : 0;
      const bg = isGradedStructure(b) ? 1 : 0;
      if (ag !== bg) return ag - bg;
      return String(a.subject_name || "").localeCompare(String(b.subject_name || ""));
    }),
    [structures]
  );
  const mainSubjects = orderedStructures.filter((s) => !isGradedStructure(s));
  const gradedSubjects = orderedStructures.filter((s) => isGradedStructure(s));

  const columns = useMemo(() => {
    const cols = [
      { key: "roll", label: "Roll", width: 50 },
      { key: "name", label: "Student Name", width: 120 },
      { key: "action", label: "PDF", width: 44 },
    ];
    mainSubjects.forEach((sub) => {
      (sub.components || []).forEach((c) =>
        cols.push({ key: `c_${c.component_id}`, label: `${sub.subject_name}\n${c.component_name} (${c.max_marks})`, width: 76, comp: c })
      );
      cols.push({ key: `sub_${sub.structure_id}_total`, label: `${sub.subject_name}\nTotal`, width: 62 });
      cols.push({ key: `sub_${sub.structure_id}_grade`, label: `${sub.subject_name}\nGrade`, width: 54 });
    });
    gradedSubjects.forEach((sub) => {
      (sub.components || []).forEach((c) =>
        cols.push({ key: `c_${c.component_id}`, label: `${sub.subject_name}\n${c.component_name} (${c.max_marks})`, width: 76, comp: c })
      );
      cols.push({ key: `graded_${sub.structure_id}_grade`, label: `${sub.subject_name}\nGrade`, width: 60 });
    });
    return cols;
  }, [mainSubjects, gradedSubjects]);

  if (loadingTerms) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
      </SafeAreaView>
    );
  }

  const renderHeader = () => (
    <View style={styles.headerRow}>
      {columns.map((col) => (
        <View key={col.key} style={[styles.headerCell, { width: col.width }]}>
          <Text style={styles.headerCellText} numberOfLines={3}>{col.label}</Text>
        </View>
      ))}
    </View>
  );

  const renderRow = ({ item: student, index }) => {
    const rowData = {};

    mainSubjects.forEach((sub) => {
      const comps = sub.components || [];
      let tot = 0;
      let max = 0;
      comps.forEach((c) => {
        const m = markOf(markData, student.student_id, c);
        rowData[`c_${c.component_id}`] = m?.is_absent ? "AB" : (m?.marks_obtained ?? "—");
        tot += numericMark(m);
        max += Number(c.max_marks || 0);
      });
      rowData[`sub_${sub.structure_id}_total`] = tot;
      rowData[`sub_${sub.structure_id}_grade`] = max > 0 ? getGrade((tot / max) * 100) : "—";
    });

    gradedSubjects.forEach((sub) => {
      const comps = sub.components || [];
      let tot = 0;
      let max = 0;
      comps.forEach((c) => {
        const m = markOf(markData, student.student_id, c);
        rowData[`c_${c.component_id}`] = m?.is_absent ? "AB" : (m?.marks_obtained ?? "—");
        tot += numericMark(m);
        max += Number(c.max_marks || 0);
      });
      rowData[`graded_${sub.structure_id}_grade`] = max > 0 ? getGrade((tot / max) * 100) : "—";
    });

    return (
      <View style={styles.row}>
        {columns.map((col) => {
          if (col.key === "action") {
            const busy = exportingStudentId === student.student_id;
            return (
              <View key={col.key} style={[styles.cell, { width: col.width }]}>
                <TouchableOpacity onPress={() => downloadStudentReport(student.student_id)} disabled={busy}>
                  {busy ? <ActivityIndicator size="small" color="#0C1A22" /> : <Ionicons name="download-outline" size={18} color="#1976D2" />}
                </TouchableOpacity>
              </View>
            );
          }
          let value;
          let style = {};
          if (col.key === "roll") value = student.roll_number || index + 1;
          else if (col.key === "name") value = `${student.first_name || ""} ${student.last_name || ""}`.trim();
          else {
            value = rowData[col.key] !== undefined ? rowData[col.key] : "—";
            if (col.key.endsWith("_grade")) style = { color: "#1B3A50", fontWeight: "bold" };
            if (value === "AB") style = { color: "#DC2626", fontWeight: "bold" };
          }
          return (
            <View key={col.key} style={[styles.cell, { width: col.width }]}>
              <Text style={[styles.cellText, style]} numberOfLines={1}>{String(value)}</Text>
            </View>
          );
        })}
      </View>
    );
  };

  const pickTerm = (filterWord, onSelect) => {
    const options = terms.filter((t) => t.term_name.toLowerCase().includes(filterWord));
    setTermPicker({ options: options.length ? options : terms, onSelect });
  };

  const lastPage = Math.ceil(total / ROWS_PER_PAGE) - 1;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <View style={styles.headerIcon}><Ionicons name="trophy" size={20} color="#fff" /></View>
        <Text style={styles.headerTitle} numberOfLines={1}>Class {className} — Examination Data</Text>
        <TouchableOpacity onPress={changeDownloadFolder} style={styles.folderBtn}>
          <Ionicons name="folder-open-outline" size={20} color="#0C1A22" />
        </TouchableOpacity>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity style={styles.termSelector} onPress={() => setTermModalVisible(true)}>
          <Text style={styles.termSelectorText}>{terms.find((t) => t.term_id === selectedTerm)?.term_name || "Select Term"}</Text>
          <Ionicons name="chevron-down" size={18} color="#0C1A22" />
        </TouchableOpacity>
        <View style={styles.actionButtons}>
          <TouchableOpacity style={[styles.actionBtn, styles.exportBtn]} onPress={handleExportFull} disabled={exportingFull || students.length === 0}>
            {exportingFull ? <ActivityIndicator size="small" color="#fff" /> : <><Ionicons name="download" size={16} color="#fff" /><Text style={styles.actionBtnText}>Export Class</Text></>}
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.markRegisterBtn]} onPress={() => setMarkRegisterOpen(true)} disabled={terms.length === 0}>
            <Ionicons name="book" size={16} color="#0C1A22" /><Text style={[styles.actionBtnText, styles.markRegisterBtnText]}>Mark Register</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Term picker */}
      <Modal visible={termModalVisible} transparent animationType="fade" onRequestClose={() => setTermModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Select Exam Term</Text>
            {terms.map((t) => (
              <TouchableOpacity key={t.term_id} style={[styles.termOption, selectedTerm === t.term_id && styles.termOptionActive]}
                onPress={() => { setSelectedTerm(t.term_id); setTermModalVisible(false); }}>
                <Text style={[styles.termOptionText, selectedTerm === t.term_id && styles.termOptionTextActive]}>{t.term_name}</Text>
                {selectedTerm === t.term_id && <Ionicons name="checkmark" size={18} color="#0C1A22" />}
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.modalCancel} onPress={() => setTermModalVisible(false)}><Text style={styles.modalCancelText}>Cancel</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>

      {loadingData ? (
        <View style={styles.center}><ActivityIndicator size="large" color="#0C1A22" /></View>
      ) : structures.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="document-text-outline" size={48} color="#CBD5E1" />
          <Text style={styles.emptyTitle}>No Exam Structures Found</Text>
          <Text style={{fontSize: 14, fontWeight: "400", color: "#0C1A22", marginTop: 2, textAlign:"center"}}>Subjects Teachers needs to setup their exam structures first before marks can be iewed  here.</Text>
        </View>
      ) : (
        <View style={styles.tableContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator>
            <View>
              {renderHeader()}
              {students.length === 0 ? (
                <View style={styles.emptyRows}><Text style={styles.emptyRowsText}>No students found.</Text></View>
              ) : (
                <FlatList
                  data={students}
                  keyExtractor={(item) => String(item.student_id)}
                  renderItem={renderRow}
                  refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                  showsVerticalScrollIndicator={false}
                />
              )}
            </View>
          </ScrollView>
          {total > ROWS_PER_PAGE && (
            <View style={styles.pagination}>
              <TouchableOpacity style={[styles.pageButton, page === 0 && styles.pageButtonDisabled]} onPress={() => setPage(page - 1)} disabled={page === 0}>
                <Ionicons name="chevron-back" size={20} color={page === 0 ? "#CBD5E1" : "#0C1A22"} /></TouchableOpacity>
              <Text style={styles.pageText}>{page + 1} of {lastPage + 1}</Text>
              <TouchableOpacity style={[styles.pageButton, page >= lastPage && styles.pageButtonDisabled]} onPress={() => setPage(page + 1)} disabled={page >= lastPage}>
                <Ionicons name="chevron-forward" size={20} color={page >= lastPage ? "#CBD5E1" : "#0C1A22"} /></TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {/* Mark register export */}
      <Modal visible={markRegisterOpen} transparent animationType="fade" onRequestClose={() => setMarkRegisterOpen(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.markRegisterModal}>
            <Text style={styles.modalTitle}>Export Mark Register</Text>
            <View style={styles.exportTypeGroup}>
              <Text style={styles.exportLabel}>Export Type</Text>
              <View style={styles.toggleGroup}>
                {["term1", "term2", "full_year"].map((type) => (
                  <TouchableOpacity key={type} style={[styles.toggleButton, exportType === type && styles.toggleButtonActive]} onPress={() => setExportType(type)}>
                    <Text style={[styles.toggleButtonText, exportType === type && styles.toggleButtonTextActive]}>
                      {type === "term1" ? "First Term" : type === "term2" ? "Second Term" : "Full Year"}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            {(exportType === "term1" || exportType === "full_year") && (
              <View style={styles.termSelectorGroup}>
                <Text style={styles.exportLabel}>First Term *</Text>
                <TouchableOpacity style={styles.termSelectButton} onPress={() => pickTerm("term 1", setTerm1Id)}>
                  <Text style={term1Id ? styles.termSelectText : styles.termSelectPlaceholder}>{terms.find((t) => t.term_id === term1Id)?.term_name || "Select First Term"}</Text>
                  <Ionicons name="chevron-down" size={18} color="#94A3B8" />
                </TouchableOpacity>
              </View>
            )}
            {(exportType === "term2" || exportType === "full_year") && (
              <View style={styles.termSelectorGroup}>
                <Text style={styles.exportLabel}>Second Term *</Text>
                <TouchableOpacity style={styles.termSelectButton} onPress={() => pickTerm("term 2", setTerm2Id)}>
                  <Text style={term2Id ? styles.termSelectText : styles.termSelectPlaceholder}>{terms.find((t) => t.term_id === term2Id)?.term_name || "Select Second Term"}</Text>
                  <Ionicons name="chevron-down" size={18} color="#94A3B8" />
                </TouchableOpacity>
              </View>
            )}
            <View style={styles.infoBox}><Text style={styles.infoText}>Generates the official Mark Register Excel file.</Text></View>
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setMarkRegisterOpen(false)}><Text style={styles.cancelButtonText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.exportMarkButton]} onPress={handleExportMarkRegister} disabled={exportingMarkRegister}>
                {exportingMarkRegister ? <ActivityIndicator size="small" color="#fff" /> : <><Ionicons name="download" size={16} color="#fff" /><Text style={styles.exportMarkButtonText}>Download</Text></>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Small term chooser used by the mark register form (Alert only supports 3 buttons on Android) */}
      <Modal visible={!!termPicker} transparent animationType="fade" onRequestClose={() => setTermPicker(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Select Term</Text>
            {(termPicker?.options || []).map((t) => (
              <TouchableOpacity key={t.term_id} style={styles.termOption} onPress={() => { termPicker.onSelect(t.term_id); setTermPicker(null); }}>
                <Text style={styles.termOptionText}>{t.term_name}</Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.modalCancel} onPress={() => setTermPicker(null)}><Text style={styles.modalCancelText}>Cancel</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* "Passed & Promoted To" prompt (Std 1–4 Term 2) */}
      {promotedToModal}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f7fb" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#E2E8F0" },
  backButton: { marginRight: 10 },
  folderBtn: { padding: 6 },
  headerIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: "#0C1A22", justifyContent: "center", alignItems: "center", marginRight: 10 },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#0C1A22", flex: 1 },
  controls: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, paddingVertical: 12, backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#E2E8F0", gap: 8 },
  termSelector: { flexDirection: "row", alignItems: "center", backgroundColor: "#F1F5F9", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, gap: 4 },
  termSelectorText: { fontSize: 14, fontWeight: "600", color: "#0C1A22" },
  actionButtons: { flexDirection: "row", gap: 8 },
  actionBtn: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, gap: 4 },
  exportBtn: { backgroundColor: "#0C1A22" },
  markRegisterBtn: { backgroundColor: "#E8F5E9", borderWidth: 1, borderColor: "#A5D6A7" },
  actionBtnText: { fontSize: 12, fontWeight: "600", color: "#fff" },
  markRegisterBtnText: { color: "#0C1A22" },
  tableContainer: { flex: 1, backgroundColor: "#fff", marginHorizontal: 16, marginVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: "#E2E8F0", overflow: "hidden" },
  headerRow: { flexDirection: "row", backgroundColor: "#F8FAFC", borderBottomWidth: 2, borderBottomColor: "#E2E8F0", paddingVertical: 6 },
  headerCell: { paddingHorizontal: 4, paddingVertical: 4, justifyContent: "center", alignItems: "center" },
  headerCellText: { fontSize: 9, fontWeight: "700", color: "#475569", textAlign: "center" },
  row: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#F1F5F9", paddingVertical: 4, minHeight: 36 },
  cell: { paddingHorizontal: 3, justifyContent: "center", alignItems: "center" },
  cellText: { fontSize: 11, color: "#0C1A22", textAlign: "center" },
  emptyRows: { paddingVertical: 40, alignItems: "center" },
  emptyRowsText: { fontSize: 14, color: "#94A3B8" },
  pagination: { flexDirection: "row", justifyContent: "center", alignItems: "center", paddingVertical: 10, borderTopWidth: 1, borderTopColor: "#E2E8F0", gap: 16 },
  pageButton: { width: 32, height: 32, borderRadius: 8, borderWidth: 1, borderColor: "#E2E8F0", justifyContent: "center", alignItems: "center" },
  pageButtonDisabled: { borderColor: "#F1F5F9" },
  pageText: { fontSize: 14, fontWeight: "600", color: "#0C1A22" },
  emptyState: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 40 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: "#0C1A22", marginTop: 12 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center", padding: 20 },
  modalContainer: { backgroundColor: "#fff", borderRadius: 16, padding: 24, width: width - 40 },
  modalTitle: { fontSize: 20, fontWeight: "700", color: "#0C1A22", textAlign: "center", marginBottom: 12 },
  modalCancel: { paddingVertical: 12, marginTop: 8 },
  modalCancelText: { fontSize: 16, color: "#EF4444", textAlign: "center", fontWeight: "600" },
  modalButton: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8, alignItems: "center" },
  termOption: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: "#F1F5F9" },
  termOptionActive: { backgroundColor: "rgba(12,26,34,0.04)" },
  termOptionText: { fontSize: 16, color: "#0C1A22" },
  termOptionTextActive: { fontWeight: "600" },
  markRegisterModal: { backgroundColor: "#fff", borderRadius: 16, padding: 24, width: width - 40 },
  exportTypeGroup: { marginBottom: 16 },
  exportLabel: { fontSize: 14, fontWeight: "600", color: "#0C1A22", marginBottom: 6 },
  toggleGroup: { flexDirection: "row", backgroundColor: "#F1F5F9", borderRadius: 8, padding: 4 },
  toggleButton: { flex: 1, paddingVertical: 8, borderRadius: 6, alignItems: "center" },
  toggleButtonActive: { backgroundColor: "#fff", shadowColor: "#000", shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },
  toggleButtonText: { fontSize: 12, fontWeight: "600", color: "#64748B" },
  toggleButtonTextActive: { color: "#0C1A22" },
  termSelectorGroup: { marginBottom: 12 },
  termSelectButton: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderWidth: 1, borderColor: "#CBD5E1", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: "#fff" },
  termSelectText: { fontSize: 14, color: "#0C1A22" },
  termSelectPlaceholder: { fontSize: 14, color: "#94A3B8" },
  infoBox: { backgroundColor: "rgba(91,184,212,0.07)", borderRadius: 10, padding: 12, marginVertical: 12 },
  infoText: { fontSize: 12, color: "#64748B", lineHeight: 16 },
  modalActions: { flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 8 },
  cancelButton: { backgroundColor: "#F1F5F9" },
  cancelButtonText: { color: "#475569", fontWeight: "600" },
  exportMarkButton: { backgroundColor: "#0C1A22", flexDirection: "row", alignItems: "center", gap: 6, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  exportMarkButtonText: { color: "#fff", fontWeight: "600" },
});