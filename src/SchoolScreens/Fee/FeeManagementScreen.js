// // screens/FeeManagementScreen.js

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
// const PAGE_SIZE = 10;

// // ─── Helpers ──────────────────────────────────────────────
// const formatCurrency = (amount) =>
//   `₹${Number(amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

// const formatDate = (dateStr) => {
//   if (!dateStr) return "—";
//   const d = new Date(dateStr);
//   return d.toLocaleDateString("en-IN");
// };

// const getInitials = (firstName, lastName) => {
//   if (!firstName) return "?";
//   return (firstName[0] + (lastName ? lastName[0] : "")).toUpperCase();
// };

// const PAYMENT_MODES = ["Cash", "Online"];

// // ─── Main Component ──────────────────────────────────────
// export default function FeeManagementScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || 1;
//   const [userRole, setUserRole] = useState("ADMIN"); // For demo; replace with AuthContext

//   // ─── State ──────────────────────────────────────────────
//   const [receipts, setReceipts] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [search, setSearch] = useState("");
//   const [page, setPage] = useState(1);
//   const [total, setTotal] = useState(0);

//   // Delete modal
//   const [deleteModalVisible, setDeleteModalVisible] = useState(false);
//   const [deleteTarget, setDeleteTarget] = useState(null);

//   // Statement filter modal
//   const [stmtModalVisible, setStmtModalVisible] = useState(false);
//   const [stmtFromDate, setStmtFromDate] = useState("");
//   const [stmtToDate, setStmtToDate] = useState("");
//   const [stmtClasses, setStmtClasses] = useState([]);
//   const [stmtPaymentModes, setStmtPaymentModes] = useState([]);
//   const [stmtError, setStmtError] = useState("");
//   const [classes, setClasses] = useState([]);
//   const [sessions, setSessions] = useState([]);
//   const [showFromDatePicker, setShowFromDatePicker] = useState(false);
//   const [showToDatePicker, setShowToDatePicker] = useState(false);

//   // ─── Fetch Receipts ──────────────────────────────────────
//   const fetchReceipts = useCallback(async () => {
//     setLoading(true);
//     try {
//       const url = `${API_URL}/receipts?school_id=${schoolId}`;
//       const response = await fetch(url);
//       const data = await response.json();
//       setReceipts(Array.isArray(data) ? data : []);
//       setTotal(data.length || 0);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load receipts.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [schoolId]);

//   useEffect(() => {
//     fetchReceipts();
//   }, [fetchReceipts]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchReceipts();
//   };

//   // ─── Search & Pagination ─────────────────────────────────
//   const filtered = useMemo(() => {
//     const q = search.toLowerCase();
//     return receipts.filter((item) => {
//       const name = `${item.first_name || ""} ${item.last_name || ""}`.toLowerCase();
//       return (
//         name.includes(q) ||
//         (item.receipt_no || "").toLowerCase().includes(q) ||
//         (item.admission_number || "").toLowerCase().includes(q) ||
//         (item.created_by_name || "").toLowerCase().includes(q)
//       );
//     });
//   }, [receipts, search]);

//   const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
//   const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

//   // ─── Actions ──────────────────────────────────────────────
//   const handleView = (id) => {
//     navigation.navigate("ViewReceipt", { receiptId: id });
//   };

//   const handleEdit = (id) => {
//     navigation.navigate("EditReceipt", { receiptId: id });
//   };

//   const handlePrint = (item) => {
//     Alert.alert("Print", `Print receipt ${item.receipt_no} (simulated).`);
//   };

//   const handleDelete = (item) => {
//     setDeleteTarget(item);
//     setDeleteModalVisible(true);
//   };

//   const confirmDelete = async () => {
//     if (!deleteTarget) return;
//     try {
//       const response = await fetch(`${API_URL}/receipts/${deleteTarget.receipt_id}`, {
//         method: "DELETE",
//       });
//       if (!response.ok) throw new Error("Delete failed");
//       Alert.alert("Success", "Receipt deleted.");
//       setDeleteModalVisible(false);
//       setDeleteTarget(null);
//       fetchReceipts();
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete receipt.");
//     }
//   };

//   // ─── Statement Filter ─────────────────────────────────────
//   const openStatementModal = async () => {
//     // Fetch classes and sessions
//     try {
//       const [classesRes, sessionsRes] = await Promise.all([
//         fetch(`${API_URL}/classes?school_id=${schoolId}`),
//         fetch(`${API_URL}/sessions`),
//       ]);
//       const classesData = await classesRes.json();
//       const sessionsData = await sessionsRes.json();
//       setClasses(Array.isArray(classesData) ? classesData : []);
//       setSessions(Array.isArray(sessionsData) ? sessionsData : []);
//       setStmtError("");
//       setStmtModalVisible(true);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load filter options.");
//     }
//   };

//   const handleGenerateStatement = (mode = "preview") => {
//     if (!stmtFromDate) {
//       setStmtError("Please select a From Date.");
//       return;
//     }
//     setStmtModalVisible(false);
//     // Navigate to statement screen or preview
//     navigation.navigate("FeeStatement", {
//       schoolId,
//       fromDate: stmtFromDate,
//       toDate: stmtToDate,
//       classes: stmtClasses,
//       paymentModes: stmtPaymentModes,
//       mode,
//     });
//   };

//   // ─── Render Receipt Card ──────────────────────────────────
//   const renderReceipt = ({ item }) => {
//     const studentName = `${item.first_name || ""} ${item.last_name || ""}`.trim() || "Unknown";
//     const dueAmount = item.current_due_amount ?? item.student_balance ?? item.due_amount ?? 0;

//     return (
//       <View style={styles.card}>
//         <View style={styles.cardHeader}>
//           <View style={styles.avatarContainer}>
//             <View style={styles.avatar}>
//               <Text style={styles.avatarText}>{getInitials(item.first_name, item.last_name)}</Text>
//             </View>
//           </View>
//           <View style={styles.cardInfo}>
//             <Text style={styles.studentName}>{studentName}</Text>
//             <Text style={styles.receiptNo}>{item.receipt_no}</Text>
//           </View>
//           <View style={styles.paymentChip}>
//             <Text style={styles.paymentChipText}>{item.payment_mode}</Text>
//           </View>
//         </View>

//         <View style={styles.cardPills}>
//           <View style={styles.pill}>
//             <Ionicons name="cash" size={14} color="#5BB8D4" />
//             <Text style={styles.pillText}>{formatCurrency(item.total_amount)}</Text>
//           </View>
//           <View style={styles.pill}>
//             <Ionicons name="calendar" size={14} color="#5BB8D4" />
//             <Text style={styles.pillText}>{formatDate(item.payment_date)}</Text>
//           </View>
//         </View>

//         {dueAmount > 0 && (
//           <View style={styles.dueBadge}>
//             <Text style={styles.dueText}>Due: {formatCurrency(dueAmount)}</Text>
//           </View>
//         )}

//         {item.created_by_name && (
//           <Text style={styles.createdBy}>By: {item.created_by_name}</Text>
//         )}

//         <View style={styles.actionRow}>
//           <TouchableOpacity style={styles.actionBtn} onPress={() => handleView(item.receipt_id)}>
//             <Ionicons name="eye-outline" size={16} color="#3A95AF" />
//             <Text style={[styles.actionBtnText, { color: "#3A95AF" }]}>View</Text>
//           </TouchableOpacity>
//           <TouchableOpacity style={styles.actionBtn} onPress={() => handleEdit(item.receipt_id)}>
//             <Ionicons name="create-outline" size={16} color="#1A4A3A" />
//             <Text style={[styles.actionBtnText, { color: "#1A4A3A" }]}>Edit</Text>
//           </TouchableOpacity>
//           <TouchableOpacity style={styles.actionBtn} onPress={() => handlePrint(item)}>
//             <Ionicons name="print-outline" size={16} color="#1B3A50" />
//             <Text style={[styles.actionBtnText, { color: "#1B3A50" }]}>Print</Text>
//           </TouchableOpacity>
//           <TouchableOpacity style={styles.actionBtn} onPress={() => handleDelete(item)}>
//             <Ionicons name="trash-outline" size={16} color="#C0381A" />
//             <Text style={[styles.actionBtnText, { color: "#C0381A" }]}>Delete</Text>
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
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading receipts...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* ─── Header ──────────────────────────────────────────── */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity>
//         <View style={styles.headerIcon}>
//           <Ionicons name="receipt" size={22} color="#fff" />
//         </View>
//         <View>
//           <Text style={styles.headerTitle}>Fee Receipts</Text>
//           <Text style={styles.headerSub}>{filtered.length} receipts found</Text>
//         </View>
//       </View>

//       {/* ─── Toolbar ─────────────────────────────────────────── */}
//       <View style={styles.toolbar}>
//         <View style={styles.searchContainer}>
//           <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
//           <TextInput
//             style={styles.searchInput}
//             placeholder="Search receipts..."
//             value={search}
//             onChangeText={setSearch}
//             placeholderTextColor="#9ca3af"
//           />
//         </View>
//         <TouchableOpacity style={styles.toolbarBtn} onPress={openStatementModal}>
//           <Ionicons name="bar-chart" size={20} color="#1B3A50" />
//           <Text style={styles.toolbarBtnText}>Statement</Text>
//         </TouchableOpacity>
//         <TouchableOpacity style={styles.createBtn} onPress={() => navigation.navigate("CreateReceipt")}>
//           <Ionicons name="add" size={22} color="#fff" />
//         </TouchableOpacity>
//       </View>

//       {/* ─── Receipt List ───────────────────────────────────── */}
//       <FlatList
//         data={paginated}
//         keyExtractor={(item) => String(item.receipt_id)}
//         renderItem={renderReceipt}
//         contentContainerStyle={styles.listContent}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         showsVerticalScrollIndicator={false}
//         ListEmptyComponent={
//           <View style={styles.emptyState}>
//             <Ionicons name="receipt-outline" size={48} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No receipts found</Text>
//             <Text style={styles.emptySub}>Try adjusting your search.</Text>
//           </View>
//         }
//         ListFooterComponent={
//           totalPages > 1 ? (
//             <View style={styles.pagination}>
//               <TouchableOpacity
//                 style={[styles.pageButton, page === 1 && styles.pageButtonDisabled]}
//                 onPress={() => setPage(page - 1)}
//                 disabled={page === 1}
//               >
//                 <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
//               </TouchableOpacity>
//               <Text style={styles.pageText}>{page} / {totalPages}</Text>
//               <TouchableOpacity
//                 style={[styles.pageButton, page === totalPages && styles.pageButtonDisabled]}
//                 onPress={() => setPage(page + 1)}
//                 disabled={page === totalPages}
//               >
//                 <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
//               </TouchableOpacity>
//             </View>
//           ) : null
//         }
//       />

//       {/* ─── Delete Confirmation Modal ─────────────────────── */}
//       <Modal visible={deleteModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Delete Receipt</Text>
//             <Text style={styles.modalMessage}>
//               Are you sure you want to delete receipt {deleteTarget?.receipt_no}? This cannot be undone.
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => {
//                   setDeleteModalVisible(false);
//                   setDeleteTarget(null);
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

//       {/* ─── Statement Filter Modal ────────────────────────── */}
//       <Modal visible={stmtModalVisible} transparent animationType="slide">
//         <View style={styles.modalOverlay}>
//           <View style={styles.stmtModalContent}>
//             <Text style={styles.modalTitle}>Fee Collection Statement</Text>
//             <ScrollView showsVerticalScrollIndicator={false}>
//               {stmtError && (
//                 <View style={styles.errorBox}>
//                   <Text style={styles.errorText}>{stmtError}</Text>
//                 </View>
//               )}
//               <View style={styles.stmtRow}>
//                 <TouchableOpacity
//                   style={[styles.stmtField, { flex: 1, marginRight: 8 }]}
//                   onPress={() => setShowFromDatePicker(true)}
//                 >
//                   <Text style={styles.stmtLabel}>From Date</Text>
//                   <Text style={stmtFromDate ? styles.stmtValue : styles.stmtPlaceholder}>
//                     {stmtFromDate || "Select date"}
//                   </Text>
//                 </TouchableOpacity>
//                 {showFromDatePicker && (
//                   <DateTimePicker
//                     value={stmtFromDate ? new Date(stmtFromDate) : new Date()}
//                     mode="date"
//                     display="default"
//                     onChange={(e, date) => {
//                       setShowFromDatePicker(false);
//                       if (date) {
//                         const dateStr = date.toISOString().split("T")[0];
//                         setStmtFromDate(dateStr);
//                         setStmtError("");
//                       }
//                     }}
//                   />
//                 )}
//                 <TouchableOpacity
//                   style={[styles.stmtField, { flex: 1, marginLeft: 8 }]}
//                   onPress={() => setShowToDatePicker(true)}
//                 >
//                   <Text style={styles.stmtLabel}>To Date</Text>
//                   <Text style={stmtToDate ? styles.stmtValue : styles.stmtPlaceholder}>
//                     {stmtToDate || "Select date"}
//                   </Text>
//                 </TouchableOpacity>
//                 {showToDatePicker && (
//                   <DateTimePicker
//                     value={stmtToDate ? new Date(stmtToDate) : new Date()}
//                     mode="date"
//                     display="default"
//                     onChange={(e, date) => {
//                       setShowToDatePicker(false);
//                       if (date) {
//                         const dateStr = date.toISOString().split("T")[0];
//                         setStmtToDate(dateStr);
//                       }
//                     }}
//                   />
//                 )}
//               </View>

//               <View style={styles.stmtField}>
//                 <Text style={styles.stmtLabel}>Academic Year</Text>
//                 <Text style={styles.stmtValue}>
//                   {sessions.length > 0
//                     ? `${sessions[0].start_year}-${sessions[0].end_year}`
//                     : "—"}
//                 </Text>
//               </View>

//               <View style={styles.stmtField}>
//                 <Text style={styles.stmtLabel}>Class</Text>
//                 <View style={styles.classChips}>
//                   <TouchableOpacity
//                     style={[
//                       styles.classChip,
//                       stmtClasses.length === classes.length && styles.classChipActive,
//                     ]}
//                     onPress={() => {
//                       if (stmtClasses.length === classes.length) {
//                         setStmtClasses([]);
//                       } else {
//                         setStmtClasses(classes.map((c) => c.class_name));
//                       }
//                     }}
//                   >
//                     <Text
//                       style={[
//                         styles.classChipText,
//                         stmtClasses.length === classes.length && styles.classChipTextActive,
//                       ]}
//                     >
//                       All
//                     </Text>
//                   </TouchableOpacity>
//                   {classes.map((c) => (
//                     <TouchableOpacity
//                       key={c.class_id}
//                       style={[
//                         styles.classChip,
//                         stmtClasses.includes(c.class_name) && styles.classChipActive,
//                       ]}
//                       onPress={() => {
//                         setStmtClasses((prev) =>
//                           prev.includes(c.class_name)
//                             ? prev.filter((n) => n !== c.class_name)
//                             : [...prev, c.class_name]
//                         );
//                       }}
//                     >
//                       <Text
//                         style={[
//                           styles.classChipText,
//                           stmtClasses.includes(c.class_name) && styles.classChipTextActive,
//                         ]}
//                       >
//                         {c.class_name}
//                       </Text>
//                     </TouchableOpacity>
//                   ))}
//                 </View>
//               </View>

//               <View style={styles.stmtField}>
//                 <Text style={styles.stmtLabel}>Payment Type</Text>
//                 <View style={styles.classChips}>
//                   {PAYMENT_MODES.map((mode) => (
//                     <TouchableOpacity
//                       key={mode}
//                       style={[
//                         styles.classChip,
//                         stmtPaymentModes.includes(mode) && styles.classChipActive,
//                       ]}
//                       onPress={() => {
//                         setStmtPaymentModes((prev) =>
//                           prev.includes(mode)
//                             ? prev.filter((m) => m !== mode)
//                             : [...prev, mode]
//                         );
//                       }}
//                     >
//                       <Text
//                         style={[
//                           styles.classChipText,
//                           stmtPaymentModes.includes(mode) && styles.classChipTextActive,
//                         ]}
//                       >
//                         {mode}
//                       </Text>
//                     </TouchableOpacity>
//                   ))}
//                 </View>
//               </View>
//             </ScrollView>

//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => setStmtModalVisible(false)}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.previewButton]}
//                 onPress={() => handleGenerateStatement("preview")}
//               >
//                 <Ionicons name="eye-outline" size={18} color="#1B3A50" />
//                 <Text style={styles.previewButtonText}>Preview</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.downloadButton]}
//                 onPress={() => handleGenerateStatement("download")}
//               >
//                 <Ionicons name="download-outline" size={18} color="#fff" />
//                 <Text style={styles.downloadButtonText}>Download</Text>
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

//   toolbar: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     paddingHorizontal: 16,
//     paddingVertical: 10,
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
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
//     marginRight: 8,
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
//   toolbarBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "transparent",
//     borderWidth: 1,
//     borderColor: "#1B3A50",
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     borderRadius: 8,
//     marginRight: 8,
//     gap: 4,
//   },
//   toolbarBtnText: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#1B3A50",
//   },
//   createBtn: {
//     backgroundColor: "#0C1A22",
//     width: 40,
//     height: 40,
//     borderRadius: 8,
//     justifyContent: "center",
//     alignItems: "center",
//   },

//   listContent: {
//     padding: 16,
//     paddingBottom: 40,
//   },

//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 16,
//     marginBottom: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   cardHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 10,
//   },
//   avatarContainer: {
//     marginRight: 12,
//   },
//   avatar: {
//     width: 44,
//     height: 44,
//     borderRadius: 22,
//     backgroundColor: "#5BB8D4",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   avatarText: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: 16,
//   },
//   cardInfo: {
//     flex: 1,
//   },
//   studentName: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   receiptNo: {
//     fontSize: 12,
//     color: "#64748B",
//   },
//   paymentChip: {
//     backgroundColor: "rgba(91,184,212,0.15)",
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 12,
//   },
//   paymentChipText: {
//     fontSize: 11,
//     fontWeight: "700",
//     color: "#3A95AF",
//   },

//   cardPills: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 8,
//     marginBottom: 8,
//   },
//   pill: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "rgba(91,184,212,0.08)",
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 8,
//     gap: 4,
//   },
//   pillText: {
//     fontSize: 12,
//     color: "#64748B",
//     fontWeight: "500",
//   },

//   dueBadge: {
//     backgroundColor: "rgba(192,56,26,0.07)",
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 8,
//     alignSelf: "flex-start",
//     marginBottom: 4,
//   },
//   dueText: {
//     fontSize: 12,
//     color: "#C0381A",
//     fontWeight: "600",
//   },

//   createdBy: {
//     fontSize: 12,
//     color: "#64748B",
//     marginBottom: 8,
//   },

//   actionRow: {
//     flexDirection: "row",
//     justifyContent: "space-around",
//     borderTopWidth: 1,
//     borderTopColor: "#F1F5F9",
//     paddingTop: 10,
//   },
//   actionBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//   },
//   actionBtnText: {
//     fontSize: 12,
//     fontWeight: "600",
//   },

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
//     color: "#64748B",
//     textAlign: "center",
//     marginTop: 4,
//   },

//   pagination: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     paddingVertical: 12,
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
//     textAlign: "center",
//   },
//   modalMessage: {
//     fontSize: 15,
//     color: "#475569",
//     marginBottom: 20,
//     lineHeight: 22,
//     textAlign: "center",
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
//   deleteButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },

//   // Statement Modal
//   stmtModalContent: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 24,
//     width: width - 32,
//     maxHeight: "85%",
//   },
//   errorBox: {
//     backgroundColor: "rgba(192,56,26,0.1)",
//     borderWidth: 1,
//     borderColor: "#C0381A",
//     borderRadius: 8,
//     padding: 8,
//     marginBottom: 12,
//   },
//   errorText: {
//     color: "#C0381A",
//     fontSize: 13,
//     fontWeight: "600",
//   },
//   stmtRow: {
//     flexDirection: "row",
//     marginBottom: 12,
//   },
//   stmtField: {
//     marginBottom: 12,
//   },
//   stmtLabel: {
//     fontSize: 12,
//     fontWeight: "600",
//     color: "#475569",
//     marginBottom: 4,
//   },
//   stmtValue: {
//     fontSize: 14,
//     color: "#0C1A22",
//     paddingVertical: 8,
//     paddingHorizontal: 10,
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     backgroundColor: "#F8FAFC",
//   },
//   stmtPlaceholder: {
//     fontSize: 14,
//     color: "#94A3B8",
//     paddingVertical: 8,
//     paddingHorizontal: 10,
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     backgroundColor: "#F8FAFC",
//   },
//   classChips: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 6,
//   },
//   classChip: {
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     backgroundColor: "#F8FAFC",
//   },
//   classChipActive: {
//     backgroundColor: "#0C1A22",
//     borderColor: "#0C1A22",
//   },
//   classChipText: {
//     fontSize: 13,
//     color: "#0C1A22",
//   },
//   classChipTextActive: {
//     color: "#fff",
//   },
//   previewButton: {
//     backgroundColor: "#F1F5F9",
//     borderWidth: 1,
//     borderColor: "#1B3A50",
//   },
//   previewButtonText: {
//     color: "#1B3A50",
//     fontWeight: "600",
//     marginLeft: 4,
//   },
//   downloadButton: {
//     backgroundColor: "#0C1A22",
//   },
//   downloadButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//     marginLeft: 4,
//   },
// });


// ================


// screens/FeeManagementScreen.js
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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "@env";
import { AuthContext } from "../../context/AuthContext";

const { width } = Dimensions.get("window");
const PAGE_SIZE = 10;

// ─── Helpers ──────────────────────────────────────────────
const formatCurrency = (amount) =>
  `₹${Number(amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN");
};

const getInitials = (firstName, lastName) => {
  if (!firstName) return "?";
  return (firstName[0] + (lastName ? lastName[0] : "")).toUpperCase();
};

const PAYMENT_MODES = ["Cash", "Online", "Cheque", "NEFT", "UPI"];

// ─── Number to Words ──────────────────────────────────────
const numberToWords = (n) => {
  if (n === 0) return "zero";
  const ones = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  if (n < 20) return ones[n];
  if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
  if (n < 1000) return ones[Math.floor(n / 100)] + " hundred" + (n % 100 ? " and " + numberToWords(n % 100) : "");
  if (n < 100000) return numberToWords(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? " " + numberToWords(n % 1000) : "");
  if (n < 10000000) return numberToWords(Math.floor(n / 100000)) + " lakh" + (n % 100000 ? " " + numberToWords(n % 100000) : "");
  return numberToWords(Math.floor(n / 10000000)) + " crore" + (n % 10000000 ? " " + numberToWords(n % 10000000) : "");
};

const amountToWords = (amount) => {
  const n = Math.round(parseFloat(amount || 0) * 100) / 100;
  const rupees = Math.floor(n);
  const paise = Math.round((n - rupees) * 100);
  let result = "Rupees " + numberToWords(rupees);
  if (paise > 0) result += " and " + numberToWords(paise) + " paise";
  return result + " only";
};

// ─── Main Component ──────────────────────────────────────
export default function FeeManagementScreen({ navigation, route }) {
  const { userData } = useContext(AuthContext);
  const schoolId = route.params?.schoolId || route.params?.params?.schoolId || 1;
  
  const isAdmin = userData?.role === "ADMIN";
  const canEdit = true; // Based on permissions
  const canDelete = true;

  // ─── State ──────────────────────────────────────────────
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  // Delete modal
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Statement filter modal
  const [stmtModalVisible, setStmtModalVisible] = useState(false);
  const [stmtFromDate, setStmtFromDate] = useState("");
  const [stmtToDate, setStmtToDate] = useState("");
  const [stmtClasses, setStmtClasses] = useState([]);
  const [stmtPaymentModes, setStmtPaymentModes] = useState([]);
  const [stmtError, setStmtError] = useState("");
  const [stmtType, setStmtType] = useState("regular"); // 'regular' | 'incidental'
  const [classes, setClasses] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [showFromDatePicker, setShowFromDatePicker] = useState(false);
  const [showToDatePicker, setShowToDatePicker] = useState(false);
  const [stmtAction, setStmtAction] = useState("preview"); // 'preview' | 'download'

  // Reconciliation modal
  const [reconModalVisible, setReconModalVisible] = useState(false);
  const [reconFromDate, setReconFromDate] = useState("");
  const [reconToDate, setReconToDate] = useState("");
  const [reconError, setReconError] = useState("");
  const [showReconFromPicker, setShowReconFromPicker] = useState(false);
  const [showReconToPicker, setShowReconToPicker] = useState(false);

  // ─── Fetch Receipts ──────────────────────────────────────
  const fetchReceipts = useCallback(async () => {
    setLoading(true);
    try {
      const url = `${API_URL}/receipts?school_id=${schoolId}`;
      console.log('🟢 Fetching receipts from:', url);
      const response = await fetch(url);
      const data = await response.json();
      setReceipts(Array.isArray(data) ? data : []);
      setTotal(data.length || 0);
    } catch (error) {
      console.error('🔴 Error fetching receipts:', error);
      Alert.alert("Error", "Failed to load receipts.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [schoolId]);

  useEffect(() => {
    fetchReceipts();
  }, [fetchReceipts]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchReceipts();
  };

  // ─── Search & Pagination ─────────────────────────────────
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return receipts.filter((item) => {
      const name = `${item.first_name || ""} ${item.last_name || ""}`.toLowerCase();
      return (
        name.includes(q) ||
        (item.receipt_no || "").toLowerCase().includes(q) ||
        (item.admission_number || "").toLowerCase().includes(q) ||
        (item.created_by_name || "").toLowerCase().includes(q)
      );
    });
  }, [receipts, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // ─── Actions ──────────────────────────────────────────────
  const handleView = (id) => {
    navigation.navigate("ViewReceipt", { receiptId: id });
  };

  const handleEdit = (id) => {
    navigation.navigate("EditReceipt", { receiptId: id });
  };

  const handlePrint = (item , id) => {
    Alert.alert("Print", `Print receipt ${item.receipt_no} (simulated).`);
    // navigation.navigate("ViewReceipt", { receiptId: id });
  };

  const handleDelete = (item) => {
    setDeleteTarget(item);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const response = await fetch(`${API_URL}/receipts/${deleteTarget.receipt_id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Delete failed");
      Alert.alert("Success", "Receipt deleted.");
      setDeleteModalVisible(false);
      setDeleteTarget(null);
      fetchReceipts();
    } catch (error) {
      Alert.alert("Error", "Failed to delete receipt.");
    }
  };

  // ─── Statement Filter ─────────────────────────────────────
  const openStatementModal = async () => {
    try {
      const [classesRes, sessionsRes] = await Promise.all([
        fetch(`${API_URL}/classes?school_id=${schoolId}`),
        fetch(`${API_URL}/sessions`),
      ]);
      const classesData = await classesRes.json();
      const sessionsData = await sessionsRes.json();
      setClasses(Array.isArray(classesData) ? classesData : []);
      setSessions(Array.isArray(sessionsData) ? sessionsData : []);
      
      // Auto-select current session
      if (sessionsData.length) {
        // We don't set stmtSessions as we only show the current session
      }
      setStmtError("");
      setStmtModalVisible(true);
    } catch (error) {
      console.error('🔴 Error loading filter options:', error);
      Alert.alert("Error", "Failed to load filter options.");
    }
  };

  const handleGenerateStatement = (mode) => {
    if (!stmtFromDate) {
      setStmtError("Please select a From Date.");
      return;
    }
    setStmtModalVisible(false);
    // Navigate to statement screen
    navigation.navigate("FeeStatement", {
      schoolId,
      fromDate: stmtFromDate,
      toDate: stmtToDate,
      classes: stmtClasses,
      paymentModes: stmtPaymentModes,
      statementType: stmtType,
      mode,
    });
  };

  // ─── Reconciliation Report ──────────────────────────────
  const openReconModal = () => {
    setReconFromDate("");
    setReconToDate("");
    setReconError("");
    setReconModalVisible(true);
  };

  const handleGenerateRecon = () => {
    if (!reconFromDate) {
      setReconError("Please select at least a From date.");
      return;
    }
    const effectiveEndDate = reconToDate || reconFromDate;
    setReconModalVisible(false);
    navigation.navigate("ReconciliationReport", {
      schoolId,
      fromDate: reconFromDate,
      toDate: effectiveEndDate,
    });
  };

  // ─── Render Receipt Card ──────────────────────────────────
  const renderReceipt = ({ item }) => {
    const studentName = `${item.first_name || ""} ${item.last_name || ""}`.trim() || "Unknown";
    const dueAmount = item.current_due_amount ?? item.student_balance ?? item.due_amount ?? 0;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitials(item.first_name, item.last_name)}</Text>
            </View>
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.studentName}>{studentName}</Text>
            <Text style={styles.receiptNo}>{item.receipt_no}</Text>
          </View>
          <View style={styles.paymentChip}>
            <Text style={styles.paymentChipText}>{item.payment_mode}</Text>
          </View>
        </View>

        <View style={styles.cardPills}>
          <View style={styles.pill}>
            <Ionicons name="cash" size={14} color="#5BB8D4" />
            <Text style={styles.pillText}>{formatCurrency(item.total_amount)}</Text>
          </View>
          <View style={styles.pill}>
            <Ionicons name="calendar" size={14} color="#5BB8D4" />
            <Text style={styles.pillText}>{formatDate(item.payment_date)}</Text>
          </View>
        </View>

        {dueAmount > 0 && (
          <View style={styles.dueBadge}>
            <Text style={styles.dueText}>Due: {formatCurrency(dueAmount)}</Text>
          </View>
        )}

        {item.created_by_name && (
          <Text style={styles.createdBy}>By: {item.created_by_name}</Text>
        )}

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => handleView(item.receipt_id)}>
            <Ionicons name="eye-outline" size={16} color="#3A95AF" />
            <Text style={[styles.actionBtnText, { color: "#3A95AF" }]}>View</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => handleEdit(item.receipt_id)}>
            <Ionicons name="create-outline" size={16} color="#1A4A3A" />
            <Text style={[styles.actionBtnText, { color: "#1A4A3A" }]}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => handlePrint(item)}>
            <Ionicons name="print-outline" size={16} color="#1B3A50" />
            <Text style={[styles.actionBtnText, { color: "#1B3A50" }]}>Print</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => handleDelete(item)}>
            <Ionicons name="trash-outline" size={16} color="#C0381A" />
            <Text style={[styles.actionBtnText, { color: "#C0381A" }]}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ─── Render ──────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading receipts...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* ─── Header ──────────────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <View style={styles.headerIcon}>
          <Ionicons name="receipt" size={22} color="#fff" />
        </View>
        <View>
          <Text style={styles.headerTitle}>Fee Receipts</Text>
          <Text style={styles.headerSub}>{filtered.length} receipts found</Text>
        </View>
      </View>

      {/* ─── Toolbar ─────────────────────────────────────────── */}
      <View style={styles.toolbar}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search receipts..."
            value={search}
            onChangeText={setSearch}
            placeholderTextColor="#9ca3af"
          />
        </View>
        <TouchableOpacity style={styles.toolbarBtn} onPress={openStatementModal}>
          <Ionicons name="bar-chart" size={18} color="#1B3A50" />
          <Text style={styles.toolbarBtnText}>Statement</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.toolbarBtn, styles.reconBtn]} onPress={openReconModal}>
          <Ionicons name="refresh" size={18} color="#C0381A" />
          <Text style={[styles.toolbarBtnText, styles.reconBtnText]}>Recon</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.createBtn} onPress={() => navigation.navigate("CreateReceipt")}>
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* ─── Receipt List ───────────────────────────────────── */}
      <FlatList
        data={paginated}
        keyExtractor={(item) => String(item.receipt_id)}
        renderItem={renderReceipt}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="receipt-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No receipts found</Text>
            <Text style={styles.emptySub}>Try adjusting your search.</Text>
          </View>
        }
        ListFooterComponent={
          totalPages > 1 ? (
            <View style={styles.pagination}>
              <TouchableOpacity
                style={[styles.pageButton, page === 1 && styles.pageButtonDisabled]}
                onPress={() => setPage(page - 1)}
                disabled={page === 1}
              >
                <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
              </TouchableOpacity>
              <Text style={styles.pageText}>{page} / {totalPages}</Text>
              <TouchableOpacity
                style={[styles.pageButton, page === totalPages && styles.pageButtonDisabled]}
                onPress={() => setPage(page + 1)}
                disabled={page === totalPages}
              >
                <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
              </TouchableOpacity>
            </View>
          ) : null
        }
      />

      {/* ─── Delete Confirmation Modal ─────────────────────── */}
      <Modal visible={deleteModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Delete Receipt</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to delete receipt {deleteTarget?.receipt_no}? This cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setDeleteModalVisible(false);
                  setDeleteTarget(null);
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

      {/* ─── Statement Filter Modal ────────────────────────── */}
      <Modal visible={stmtModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.stmtModalContent}>
            <Text style={styles.modalTitle}>Fee Collection Statement</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {stmtError && (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>{stmtError}</Text>
                </View>
              )}
              
              <View style={styles.stmtRow}>
                <TouchableOpacity
                  style={[styles.stmtField, { flex: 1, marginRight: 8 }]}
                  onPress={() => setShowFromDatePicker(true)}
                >
                  <Text style={styles.stmtLabel}>From Date *</Text>
                  <Text style={stmtFromDate ? styles.stmtValue : styles.stmtPlaceholder}>
                    {stmtFromDate || "Select date"}
                  </Text>
                </TouchableOpacity>
                {showFromDatePicker && (
                  <DateTimePicker
                    value={stmtFromDate ? new Date(stmtFromDate) : new Date()}
                    mode="date"
                    display="default"
                    onChange={(e, date) => {
                      setShowFromDatePicker(false);
                      if (date) {
                        const dateStr = date.toISOString().split("T")[0];
                        setStmtFromDate(dateStr);
                        setStmtError("");
                      }
                    }}
                  />
                )}
                <TouchableOpacity
                  style={[styles.stmtField, { flex: 1, marginLeft: 8 }]}
                  onPress={() => setShowToDatePicker(true)}
                >
                  <Text style={styles.stmtLabel}>To Date</Text>
                  <Text style={stmtToDate ? styles.stmtValue : styles.stmtPlaceholder}>
                    {stmtToDate || "Select date"}
                  </Text>
                </TouchableOpacity>
                {showToDatePicker && (
                  <DateTimePicker
                    value={stmtToDate ? new Date(stmtToDate) : new Date()}
                    mode="date"
                    display="default"
                    onChange={(e, date) => {
                      setShowToDatePicker(false);
                      if (date) {
                        const dateStr = date.toISOString().split("T")[0];
                        setStmtToDate(dateStr);
                      }
                    }}
                  />
                )}
              </View>

              <View style={styles.stmtField}>
                <Text style={styles.stmtLabel}>Academic Year</Text>
                <Text style={styles.stmtValue}>
                  {sessions.length > 0
                    ? `${sessions[0].start_year}-${sessions[0].end_year}`
                    : "—"}
                </Text>
              </View>

              <View style={styles.stmtField}>
                <Text style={styles.stmtLabel}>Class</Text>
                <View style={styles.classChips}>
                  <TouchableOpacity
                    style={[
                      styles.classChip,
                      stmtClasses.length === classes.length && stmtClasses.length > 0 && styles.classChipActive,
                    ]}
                    onPress={() => {
                      if (stmtClasses.length === classes.length) {
                        setStmtClasses([]);
                      } else {
                        setStmtClasses(classes.map((c) => c.class_name));
                      }
                    }}
                  >
                    <Text
                      style={[
                        styles.classChipText,
                        stmtClasses.length === classes.length && stmtClasses.length > 0 && styles.classChipTextActive,
                      ]}
                    >
                      All
                    </Text>
                  </TouchableOpacity>
                  {classes.map((c) => (
                    <TouchableOpacity
                      key={c.class_id}
                      style={[
                        styles.classChip,
                        stmtClasses.includes(c.class_name) && styles.classChipActive,
                      ]}
                      onPress={() => {
                        setStmtClasses((prev) =>
                          prev.includes(c.class_name)
                            ? prev.filter((n) => n !== c.class_name)
                            : [...prev, c.class_name]
                        );
                      }}
                    >
                      <Text
                        style={[
                          styles.classChipText,
                          stmtClasses.includes(c.class_name) && styles.classChipTextActive,
                        ]}
                      >
                        {c.class_name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <View style={styles.stmtField}>
                <Text style={styles.stmtLabel}>Payment Type</Text>
                <View style={styles.classChips}>
                  {PAYMENT_MODES.map((mode) => (
                    <TouchableOpacity
                      key={mode}
                      style={[
                        styles.classChip,
                        stmtPaymentModes.includes(mode) && styles.classChipActive,
                      ]}
                      onPress={() => {
                        setStmtPaymentModes((prev) =>
                          prev.includes(mode)
                            ? prev.filter((m) => m !== mode)
                            : [...prev, mode]
                        );
                      }}
                    >
                      <Text
                        style={[
                          styles.classChipText,
                          stmtPaymentModes.includes(mode) && styles.classChipTextActive,
                        ]}
                      >
                        {mode}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Statement Type - Admin only */}
              {isAdmin && (
                <View style={styles.stmtField}>
                  <Text style={styles.stmtLabel}>Statement Type</Text>
                  <View style={styles.classChips}>
                    {["regular", "incidental"].map((type) => (
                      <TouchableOpacity
                        key={type}
                        style={[
                          styles.classChip,
                          stmtType === type && styles.classChipActive,
                        ]}
                        onPress={() => setStmtType(type)}
                      >
                        <Text
                          style={[
                            styles.classChipText,
                            stmtType === type && styles.classChipTextActive,
                          ]}
                        >
                          {type === "regular" ? "Regular Fees" : "Incidental Fee"}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              )}
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setStmtModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.previewButton]}
                onPress={() => handleGenerateStatement("preview")}
              >
                <Ionicons name="eye-outline" size={18} color="#1B3A50" />
                <Text style={styles.previewButtonText}>Preview</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.downloadButton]}
                onPress={() => handleGenerateStatement("download")}
              >
                <Ionicons name="download-outline" size={18} color="#fff" />
                <Text style={styles.downloadButtonText}>Download</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Reconciliation Report Modal ───────────────────── */}
      <Modal visible={reconModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.reconModalContent}>
            <Text style={styles.modalTitle}>Reconciliation Report</Text>
            
            {reconError && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{reconError}</Text>
              </View>
            )}

            <TouchableOpacity
              style={styles.stmtField}
              onPress={() => setShowReconFromPicker(true)}
            >
              <Text style={styles.stmtLabel}>From Date *</Text>
              <Text style={reconFromDate ? styles.stmtValue : styles.stmtPlaceholder}>
                {reconFromDate || "Select date"}
              </Text>
            </TouchableOpacity>
            {showReconFromPicker && (
              <DateTimePicker
                value={reconFromDate ? new Date(reconFromDate) : new Date()}
                mode="date"
                display="default"
                onChange={(e, date) => {
                  setShowReconFromPicker(false);
                  if (date) {
                    const dateStr = date.toISOString().split("T")[0];
                    setReconFromDate(dateStr);
                    setReconError("");
                  }
                }}
              />
            )}

            <TouchableOpacity
              style={styles.stmtField}
              onPress={() => setShowReconToPicker(true)}
            >
              <Text style={styles.stmtLabel}>To Date</Text>
              <Text style={reconToDate ? styles.stmtValue : styles.stmtPlaceholder}>
                {reconToDate || "Select date"}
              </Text>
            </TouchableOpacity>
            {showReconToPicker && (
              <DateTimePicker
                value={reconToDate ? new Date(reconToDate) : new Date()}
                mode="date"
                display="default"
                onChange={(e, date) => {
                  setShowReconToPicker(false);
                  if (date) {
                    const dateStr = date.toISOString().split("T")[0];
                    setReconToDate(dateStr);
                  }
                }}
              />
            )}

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setReconModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.downloadButton]}
                onPress={handleGenerateRecon}
              >
                <Ionicons name="download-outline" size={18} color="#fff" />
                <Text style={styles.downloadButtonText}>Generate Report</Text>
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

  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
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
    height: 40,
    marginRight: 8,
  },
  searchIcon: {
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#111827",
    height: 40,
  },
  toolbarBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#1B3A50",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginRight: 8,
    gap: 4,
  },
  toolbarBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1B3A50",
  },
  reconBtn: {
    borderColor: "#C0381A",
  },
  reconBtnText: {
    color: "#C0381A",
  },
  createBtn: {
    backgroundColor: "#0C1A22",
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },

  listContent: {
    padding: 16,
    paddingBottom: 40,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  avatarContainer: {
    marginRight: 12,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#5BB8D4",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  cardInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
  },
  receiptNo: {
    fontSize: 12,
    color: "#64748B",
  },
  paymentChip: {
    backgroundColor: "rgba(91,184,212,0.15)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  paymentChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#3A95AF",
  },

  cardPills: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 8,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(91,184,212,0.08)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 4,
  },
  pillText: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "500",
  },

  dueBadge: {
    backgroundColor: "rgba(192,56,26,0.07)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginBottom: 4,
  },
  dueText: {
    fontSize: 12,
    color: "#C0381A",
    fontWeight: "600",
  },

  createdBy: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 8,
  },

  actionRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 10,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: "600",
  },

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
    color: "#64748B",
    textAlign: "center",
    marginTop: 4,
  },

  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 12,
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
    textAlign: "center",
  },
  modalMessage: {
    fontSize: 15,
    color: "#475569",
    marginBottom: 20,
    lineHeight: 22,
    textAlign: "center",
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
  deleteButtonText: {
    color: "#fff",
    fontWeight: "600",
  },

  // Statement Modal
  stmtModalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 32,
    maxHeight: "85%",
  },
  stmtRow: {
    flexDirection: "row",
    marginBottom: 12,
  },
  stmtField: {
    marginBottom: 12,
  },
  stmtLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 4,
  },
  stmtValue: {
    fontSize: 14,
    color: "#0C1A22",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    backgroundColor: "#F8FAFC",
  },
  stmtPlaceholder: {
    fontSize: 14,
    color: "#94A3B8",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    backgroundColor: "#F8FAFC",
  },
  errorBox: {
    backgroundColor: "rgba(192,56,26,0.1)",
    borderWidth: 1,
    borderColor: "#C0381A",
    borderRadius: 8,
    padding: 8,
    marginBottom: 12,
  },
  errorText: {
    color: "#C0381A",
    fontSize: 13,
    fontWeight: "600",
  },
  classChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  classChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#F8FAFC",
  },
  classChipActive: {
    backgroundColor: "#0C1A22",
    borderColor: "#0C1A22",
  },
  classChipText: {
    fontSize: 12,
    color: "#0C1A22",
  },
  classChipTextActive: {
    color: "#fff",
  },
  previewButton: {
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#1B3A50",
  },
  previewButtonText: {
    color: "#1B3A50",
    fontWeight: "600",
    marginLeft: 4,
  },
  downloadButton: {
    backgroundColor: "#0C1A22",
  },
  downloadButtonText: {
    color: "#fff",
    fontWeight: "600",
    marginLeft: 4,
  },

  // Reconciliation Modal
  reconModalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 32,
  },
});


