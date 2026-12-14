
// // LeaveManagementScreen.js

// import React, { useState, useEffect, useCallback } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   StatusBar,
//   ScrollView,
//   TouchableOpacity,
//   Modal,
//   TextInput,
//   ActivityIndicator,
//   RefreshControl,
//   Alert,
//   FlatList,
//   Dimensions,
//   Platform,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import {
//   Ionicons,
//   MaterialCommunityIcons,
//   Feather,
//   MaterialIcons,
// } from "@expo/vector-icons";
// import DateTimePicker from "@react-native-community/datetimepicker";
// import { API_URL } from "@env"

// const { width, height } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // adjust to your IP

// // ─── Helper ───────────────────────────────────────────────
// const formatDate = (dateStr) => {
//   if (!dateStr) return "--";
//   const d = new Date(dateStr);
//   return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
// };

// const getStatusColor = (status) => {
//   switch (status) {
//     case "APPROVED": return "#22c55e";
//     case "REJECTED": return "#ef4444";
//     case "PENDING": return "#f59e0b";
//     default: return "#6b7280";
//   }
// };

// // ─── Main Component ──────────────────────────────────────
// export default function LeaveManagementScreen({ navigation, route }) {
//   // ─── Permissions ────────────────────────────────────────
//   // In a real app, get from AuthContext; we'll assume admin for demo
//   const [isAdmin, setIsAdmin] = useState(true);
//   const [canEdit, setCanEdit] = useState(true);
//   const [canDelete, setCanDelete] = useState(true);

//   // ─── State ──────────────────────────────────────────────
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [leaveData, setLeaveData] = useState([]);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [reviewRemark, setReviewRemark] = useState("");
//   const [reviewingId, setReviewingId] = useState(null);

//   // ─── Apply / Edit Modal ─────────────────────────────────
//   const [modalVisible, setModalVisible] = useState(false);
//   const [isEditing, setIsEditing] = useState(false);
//   const [editForm, setEditForm] = useState({
//     id: null,
//     leave_type_id: "",
//     from_date: new Date(),
//     to_date: new Date(),
//     subject: "",
//     body: "",
//     status: "PENDING", // for admin edit
//     reviewer_remark: "",
//   });
//   const [leaveTypes, setLeaveTypes] = useState([]);
//   const [showFromDatePicker, setShowFromDatePicker] = useState(false);
//   const [showToDatePicker, setShowToDatePicker] = useState(false);

//   // ─── Confirm Dialog ─────────────────────────────────────
//   const [confirmAction, setConfirmAction] = useState(null); // { type, id, title }

//   // ─── Fetch Data ─────────────────────────────────────────
//   const fetchLeaveData = useCallback(async () => {
//     setLoading(true);
//     try {
//       const response = await fetch(`${API_URL}/leave-policy/applications`);
//       const data = await response.json();
//       setLeaveData(Array.isArray(data) ? data : []);
//     } catch (error) {
//       console.error("Error fetching leaves:", error);
//       Alert.alert("Error", "Failed to load leave applications.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, []);

//   const fetchLeaveTypes = useCallback(async () => {
//     try {
//       const response = await fetch(`${API_URL}leave-policy/types`);
//       const data = await response.json();
//       setLeaveTypes(Array.isArray(data) ? data : []);
//     } catch (error) {
//       // console.error("Error fetching leave types:", error);
//     }
//   }, []);

//   useEffect(() => {
//     fetchLeaveData();
//     fetchLeaveTypes();
//   }, []);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchLeaveData();
//   };

//   // ─── Search Filter ──────────────────────────────────────
//   const filteredData = leaveData.filter((item) => {
//     const searchStr = searchQuery.toLowerCase();
//     return (
//       String(item.leave_application_id).includes(searchStr) ||
//       (item.applicant_name?.toLowerCase() || "").includes(searchStr) ||
//       (item.applicant_role?.toLowerCase() || "").includes(searchStr) ||
//       (item.leave_type_name?.toLowerCase() || "").includes(searchStr) ||
//       (item.status?.toLowerCase() || "").includes(searchStr)
//     );
//   });

//   // ─── Actions ────────────────────────────────────────────

//   // View details (navigate)
//   const handleView = (id) => {
//     navigation.navigate("LeaveDetail", { leaveId: id });
//   };

//   // Approve / Reject
//   const handleReview = async (id, decision) => {
//     setReviewingId(id);
//     try {
//       const payload = { decision, reviewer_remark: reviewRemark || null };
//       const response = await fetch(`${API_URL}/leave-policy/applications/${id}/review`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Review failed");
//       Alert.alert("Success", `Leave ${decision.toLowerCase()} successfully.`);
//       setReviewRemark("");
//       fetchLeaveData();
//     } catch (error) {
//       Alert.alert("Error", "Failed to review leave.");
//     } finally {
//       setReviewingId(null);
//     }
//   };

//   // Delete
//   const handleDelete = async (id) => {
//     try {
//       const response = await fetch(`${API_URL}/leave-policy/applications/${id}`, {
//         method: "DELETE",
//       });
//       if (!response.ok) throw new Error("Delete failed");
//       Alert.alert("Success", "Leave application deleted.");
//       fetchLeaveData();
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete.");
//     }
//   };

//   // ─── Confirm Dialog ────────────────────────────────────
//   const showConfirm = (type, id, title) => {
//     Alert.alert(
//       "Confirm Action",
//       title,
//       [
//         { text: "Cancel", style: "cancel" },
//         {
//           text: "Confirm",
//           style: type === "DELETE" || type === "REJECTED" ? "destructive" : "default",
//           onPress: async () => {
//             setReviewingId(id);
//             try {
//               if (type === "DELETE") {
//                 await handleDelete(id);
//               } else {
//                 await handleReview(id, type);
//               }
//             } catch (error) {
//               // handled inside
//             } finally {
//               setReviewingId(null);
//             }
//           },
//         },
//       ]
//     );
//   };

//   // ─── Open Apply Modal ──────────────────────────────────
//   const openApplyModal = () => {
//     setIsEditing(false);
//     setEditForm({
//       id: null,
//       leave_type_id: leaveTypes.length > 0 ? leaveTypes[0].leave_type_id : "",
//       from_date: new Date(),
//       to_date: new Date(),
//       subject: "",
//       body: "",
//       status: "PENDING",
//       reviewer_remark: "",
//     });
//     setModalVisible(true);
//   };

//   // ─── Open Edit Modal ────────────────────────────────────
//   const openEditModal = (row) => {
//     setIsEditing(true);
//     setEditForm({
//       id: row.leave_application_id,
//       leave_type_id: row.leave_type_id || "",
//       from_date: new Date(row.from_date),
//       to_date: new Date(row.to_date),
//       subject: row.subject || "",
//       body: row.body || "",
//       status: row.status,
//       reviewer_remark: row.reviewer_remark || "",
//     });
//     setModalVisible(true);
//   };

//   // ─── Submit Apply / Edit ───────────────────────────────
//   const submitLeave = async () => {
//     // Validation
//     if (!editForm.leave_type_id) {
//       Alert.alert("Validation", "Please select a leave type.");
//       return;
//     }
//     if (!editForm.subject.trim()) {
//       Alert.alert("Validation", "Please enter a subject.");
//       return;
//     }
//     if (!editForm.body.trim()) {
//       Alert.alert("Validation", "Please enter a description.");
//       return;
//     }
//     if (editForm.from_date > editForm.to_date) {
//       Alert.alert("Validation", "From date must be before to date.");
//       return;
//     }

//     setReviewingId(editForm.id || "new");
//     try {
//       const url = isEditing
//         ? `${API_URL}/leave-policy/applications/${editForm.id}`
//         : `${API_URL}/leave-policy/applications`;
//       const method = isEditing ? "PUT" : "POST";
//       const payload = {
//         leave_type_id: editForm.leave_type_id,
//         from_date: editForm.from_date.toISOString().split("T")[0],
//         to_date: editForm.to_date.toISOString().split("T")[0],
//         subject: editForm.subject,
//         body: editForm.body,
//       };
//       const response = await fetch(url, {
//         method,
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Failed to save.");
//       Alert.alert("Success", isEditing ? "Leave updated." : "Leave applied.");
//       setModalVisible(false);
//       fetchLeaveData();
//     } catch (error) {
//       Alert.alert("Error", "Failed to save leave.");
//     } finally {
//       setReviewingId(null);
//     }
//   };

//   // ─── Render Row ─────────────────────────────────────────
//   const renderItem = ({ item }) => {
//     const isPending = item.status === "PENDING";
//     const canApproveReject = isAdmin && isPending;
//     const canEditItem = (isAdmin && item.status !== "PENDING") || (!isAdmin && isPending && item.applicant_user_id === 1); // replace with actual user id
//     const canDeleteItem = canDelete;

//     return (
//       <View style={styles.card}>
//         <View style={styles.cardHeader}>
//           <View style={styles.leftHeader}>
//             <Text style={styles.idText}>ID: {item.leave_application_id}</Text>
//             <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
//               <Text style={styles.statusText}>{item.status}</Text>
//             </View>
//           </View>
//           <View style={styles.actions}>
//             <TouchableOpacity onPress={() => handleView(item.leave_application_id)}>
//               <Feather name="eye" size={18} color="#3b82f6" />
//             </TouchableOpacity>
//             {canApproveReject && (
//               <>
//                 <TouchableOpacity onPress={() => showConfirm("APPROVED", item.leave_application_id, "Approve this leave?")}>
//                   <Feather name="check-circle" size={18} color="#22c55e" />
//                 </TouchableOpacity>
//                 <TouchableOpacity onPress={() => showConfirm("REJECTED", item.leave_application_id, "Reject this leave?")}>
//                   <Feather name="x-circle" size={18} color="#ef4444" />
//                 </TouchableOpacity>
//               </>
//             )}
//             {canEditItem && (
//               <TouchableOpacity onPress={() => openEditModal(item)}>
//                 <Feather name="edit-2" size={18} color="#3b82f6" />
//               </TouchableOpacity>
//             )}
//             {canDeleteItem && (
//               <TouchableOpacity onPress={() => showConfirm("DELETE", item.leave_application_id, "Delete this leave?")}>
//                 <Feather name="trash-2" size={18} color="#ef4444" />
//               </TouchableOpacity>
//             )}
//           </View>
//         </View>

//         <View style={styles.row}>
//           <Text style={styles.label}>Applicant:</Text>
//           <Text style={styles.value}>{item.applicant_name || "N/A"}</Text>
//         </View>
//         <View style={styles.row}>
//           <Text style={styles.label}>Role:</Text>
//           <Text style={styles.value}>{item.applicant_role || "N/A"}</Text>
//         </View>
//         <View style={styles.row}>
//           <Text style={styles.label}>Leave Type:</Text>
//           <Text style={styles.value}>{item.leave_type_name || "N/A"}</Text>
//         </View>
//         <View style={styles.row}>
//           <Text style={styles.label}>From:</Text>
//           <Text style={styles.value}>{formatDate(item.from_date)}</Text>
//         </View>
//         <View style={styles.row}>
//           <Text style={styles.label}>To:</Text>
//           <Text style={styles.value}>{formatDate(item.to_date)}</Text>
//         </View>
//         {item.reviewer_remark && (
//           <View style={styles.row}>
//             <Text style={styles.label}>Remark:</Text>
//             <Text style={styles.value}>{item.reviewer_remark}</Text>
//           </View>
//         )}
//       </View>
//     );
//   };

//   // ─── Render ─────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0D1B4B" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading leaves...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#fff" />

//       {/* HEADER */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Leave Management</Text>
//         <View style={{ width: 40 }} />
//       </View>

//       {/* SEARCH & ACTIONS */}
//       <View style={styles.toolbar}>
//         <View style={styles.searchContainer}>
//           <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
//           <TextInput
//             style={styles.searchInput}
//             placeholder="Search leaves..."
//             value={searchQuery}
//             onChangeText={setSearchQuery}
//             placeholderTextColor="#9ca3af"
//           />
//         </View>
//         <TouchableOpacity style={styles.applyButton} onPress={openApplyModal}>
//           <Ionicons name="add" size={20} color="#fff" />
//           <Text style={styles.applyButtonText}>Apply Leave</Text>
//         </TouchableOpacity>
//       </View>

//       {/* REVIEW REMARK INPUT (Admin) */}
//       {isAdmin && (
//         <View style={styles.remarkContainer}>
//           <TextInput
//             style={styles.remarkInput}
//             placeholder="Reviewer remark (optional)"
//             value={reviewRemark}
//             onChangeText={setReviewRemark}
//             placeholderTextColor="#9ca3af"
//           />
//         </View>
//       )}

//       {/* LIST */}
//       {filteredData.length === 0 ? (
//         <View style={styles.emptyState}>
//           <MaterialCommunityIcons name="calendar-blank" size={48} color="#9ca3af" />
//           <Text style={styles.emptyText}>No leave applications found</Text>
//         </View>
//       ) : (
//         <FlatList
//           data={filteredData}
//           keyExtractor={(item) => String(item.leave_application_id)}
//           renderItem={renderItem}
//           refreshControl={
//             <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
//           }
//           contentContainerStyle={styles.listContent}
//           showsVerticalScrollIndicator={false}
//         />
//       )}

//       {/* ─── APPLY / EDIT MODAL ─────────────────────────── */}
//       <Modal
//         visible={modalVisible}
//         transparent
//         animationType="slide"
//         onRequestClose={() => setModalVisible(false)}
//       >
//         <TouchableOpacity
//           style={styles.modalOverlay}
//           activeOpacity={1}
//           onPress={() => setModalVisible(false)}
//         >
//           <View style={styles.modalContent}>
//             <View style={styles.modalHandle} />
//             <Text style={styles.modalTitle}>
//               {isEditing ? "Edit Leave" : "Apply Leave"}
//             </Text>

//             {/* Leave Type */}
//             <Text style={styles.modalLabel}>Leave Type</Text>
//             <View style={styles.leaveTypeContainer}>
//               {leaveTypes.map((type) => (
//                 <TouchableOpacity
//                   key={type.leave_type_id}
//                   style={[
//                     styles.typeChip,
//                     editForm.leave_type_id === type.leave_type_id && styles.typeChipActive,
//                   ]}
//                   onPress={() => setEditForm({ ...editForm, leave_type_id: type.leave_type_id })}
//                 >
//                   <Text
//                     style={[
//                       styles.typeChipText,
//                       editForm.leave_type_id === type.leave_type_id && styles.typeChipTextActive,
//                     ]}
//                   >
//                     {type.name}
//                   </Text>
//                 </TouchableOpacity>
//               ))}
//             </View>

//             {/* From Date */}
//             <Text style={styles.modalLabel}>From Date</Text>
//             <TouchableOpacity
//               style={styles.datePickerButton}
//               onPress={() => setShowFromDatePicker(true)}
//             >
//               <Text style={styles.datePickerText}>
//                 {formatDate(editForm.from_date)}
//               </Text>
//             </TouchableOpacity>
//             {showFromDatePicker && (
//               <DateTimePicker
//                 value={editForm.from_date}
//                 mode="date"
//                 display="default"
//                 onChange={(event, selectedDate) => {
//                   setShowFromDatePicker(false);
//                   if (selectedDate) {
//                     setEditForm({ ...editForm, from_date: selectedDate });
//                   }
//                 }}
//               />
//             )}

//             {/* To Date */}
//             <Text style={styles.modalLabel}>To Date</Text>
//             <TouchableOpacity
//               style={styles.datePickerButton}
//               onPress={() => setShowToDatePicker(true)}
//             >
//               <Text style={styles.datePickerText}>
//                 {formatDate(editForm.to_date)}
//               </Text>
//             </TouchableOpacity>
//             {showToDatePicker && (
//               <DateTimePicker
//                 value={editForm.to_date}
//                 mode="date"
//                 display="default"
//                 onChange={(event, selectedDate) => {
//                   setShowToDatePicker(false);
//                   if (selectedDate) {
//                     setEditForm({ ...editForm, to_date: selectedDate });
//                   }
//                 }}
//               />
//             )}

//             {/* Subject */}
//             <Text style={styles.modalLabel}>Subject</Text>
//             <TextInput
//               style={styles.modalInput}
//               placeholder="Enter subject"
//               value={editForm.subject}
//               onChangeText={(text) => setEditForm({ ...editForm, subject: text })}
//               placeholderTextColor="#9ca3af"
//             />

//             {/* Body */}
//             <Text style={styles.modalLabel}>Description</Text>
//             <TextInput
//               style={[styles.modalInput, styles.textArea]}
//               placeholder="Enter description"
//               multiline
//               numberOfLines={4}
//               value={editForm.body}
//               onChangeText={(text) => setEditForm({ ...editForm, body: text })}
//               placeholderTextColor="#9ca3af"
//             />

//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelModalButton]}
//                 onPress={() => setModalVisible(false)}
//               >
//                 <Text style={styles.cancelModalText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.submitModalButton]}
//                 onPress={submitLeave}
//                 disabled={reviewingId === (editForm.id || "new")}
//               >
//                 {reviewingId === (editForm.id || "new") ? (
//                   <ActivityIndicator size="small" color="#fff" />
//                 ) : (
//                   <Text style={styles.submitModalText}>
//                     {isEditing ? "Update" : "Apply"}
//                   </Text>
//                 )}
//               </TouchableOpacity>
//             </View>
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
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   header: {
//     backgroundColor: "#fff",
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     borderBottomWidth: 1,
//     borderBottomColor: "#e5e7eb",
//   },
//   backButton: {
//     padding: 4,
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0D1B4B",
//   },
//   toolbar: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: "#fff",
//     borderBottomWidth: 1,
//     borderBottomColor: "#e5e7eb",
//   },
//   searchContainer: {
//     flex: 1,
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#f3f4f6",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     marginRight: 12,
//     height: 40,
//   },
//   searchIcon: {
//     marginRight: 8,
//   },
//   searchInput: {
//     flex: 1,
//     height: 40,
//     fontSize: 14,
//     color: "#111827",
//   },
//   applyButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#0D1B4B",
//     paddingHorizontal: 14,
//     paddingVertical: 8,
//     borderRadius: 8,
//     height: 40,
//   },
//   applyButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//     marginLeft: 4,
//     fontSize: 14,
//   },
//   remarkContainer: {
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     backgroundColor: "#fff",
//     borderBottomWidth: 1,
//     borderBottomColor: "#e5e7eb",
//   },
//   remarkInput: {
//     backgroundColor: "#f3f4f6",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     fontSize: 14,
//     color: "#111827",
//   },
//   listContent: {
//     padding: 16,
//     paddingBottom: 80,
//   },
//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 12,
//     shadowColor: "#000",
//     shadowOpacity: 0.05,
//     shadowRadius: 4,
//     shadowOffset: { width: 0, height: 2 },
//     elevation: 2,
//   },
//   cardHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 10,
//   },
//   leftHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   idText: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#111827",
//     marginRight: 8,
//   },
//   statusBadge: {
//     paddingHorizontal: 10,
//     paddingVertical: 2,
//     borderRadius: 12,
//   },
//   statusText: {
//     color: "#fff",
//     fontSize: 10,
//     fontWeight: "700",
//     textTransform: "uppercase",
//   },
//   actions: {
//     flexDirection: "row",
//     gap: 12,
//   },
//   row: {
//     flexDirection: "row",
//     paddingVertical: 2,
//   },
//   label: {
//     width: 100,
//     fontSize: 14,
//     color: "#6b7280",
//   },
//   value: {
//     flex: 1,
//     fontSize: 14,
//     color: "#111827",
//     fontWeight: "500",
//   },
//   emptyState: {
//     flex: 1,
//     alignItems: "center",
//     justifyContent: "center",
//     paddingVertical: 60,
//   },
//   emptyText: {
//     fontSize: 16,
//     color: "#6b7280",
//     marginTop: 12,
//   },

//   // Modal Styles (bottom sheet look)
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.4)",
//     justifyContent: "flex-end",
//   },
//   modalContent: {
//     backgroundColor: "#fff",
//     borderTopLeftRadius: 24,
//     borderTopRightRadius: 24,
//     paddingHorizontal: 20,
//     paddingTop: 12,
//     paddingBottom: Platform.OS === "ios" ? 40 : 20,
//     maxHeight: height * 0.9,
//   },
//   modalHandle: {
//     width: 40,
//     height: 4,
//     backgroundColor: "#d1d5db",
//     borderRadius: 2,
//     alignSelf: "center",
//     marginBottom: 16,
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0D1B4B",
//     marginBottom: 16,
//   },
//   modalLabel: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#374151",
//     marginBottom: 4,
//     marginTop: 12,
//   },
//   leaveTypeContainer: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     marginBottom: 4,
//   },
//   typeChip: {
//     paddingHorizontal: 14,
//     paddingVertical: 6,
//     borderRadius: 16,
//     backgroundColor: "#f3f4f6",
//     marginRight: 8,
//     marginBottom: 6,
//   },
//   typeChipActive: {
//     backgroundColor: "#0D1B4B",
//   },
//   typeChipText: {
//     fontSize: 14,
//     color: "#1f2937",
//   },
//   typeChipTextActive: {
//     color: "#fff",
//   },
//   datePickerButton: {
//     backgroundColor: "#f3f4f6",
//     borderRadius: 8,
//     paddingVertical: 10,
//     paddingHorizontal: 12,
//     marginBottom: 4,
//   },
//   datePickerText: {
//     fontSize: 14,
//     color: "#111827",
//   },
//   modalInput: {
//     backgroundColor: "#f3f4f6",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 14,
//     color: "#111827",
//     marginBottom: 4,
//   },
//   textArea: {
//     height: 80,
//     textAlignVertical: "top",
//   },
//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     marginTop: 20,
//     gap: 12,
//   },
//   modalButton: {
//     paddingHorizontal: 20,
//     paddingVertical: 10,
//     borderRadius: 8,
//     minWidth: 80,
//     alignItems: "center",
//   },
//   cancelModalButton: {
//     backgroundColor: "#f3f4f6",
//   },
//   cancelModalText: {
//     color: "#374151",
//     fontWeight: "600",
//   },
//   submitModalButton: {
//     backgroundColor: "#0D1B4B",
//   },
//   submitModalText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
// });


// =============



// // screens/LeaveManagementScreen.js

// import React, { useState, useEffect, useCallback, useContext } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   StatusBar,
//   ScrollView,
//   TouchableOpacity,
//   Modal,
//   TextInput,
//   ActivityIndicator,
//   RefreshControl,
//   Alert,
//   FlatList,
//   Dimensions,
//   Platform,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import {
//   Ionicons,
//   MaterialCommunityIcons,
//   Feather,
// } from "@expo/vector-icons";
// import DateTimePicker from "@react-native-community/datetimepicker";
// import { AuthContext } from "../context/AuthContext";
// import { API_URL } from "@env";

// const { width, height } = Dimensions.get("window");
// const CARDS_PER_PAGE = 6;

// // ─── Helper ───────────────────────────────────────────────
// const formatDate = (dateStr) => {
//   if (!dateStr) return "--";
//   const d = new Date(dateStr);
//   return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
// };

// const getStatusColor = (status) => {
//   switch (status) {
//     case "APPROVED": return "#22c55e";
//     case "REJECTED": return "#ef4444";
//     case "PENDING": return "#f59e0b";
//     default: return "#6b7280";
//   }
// };

// const StatusChip = ({ status }) => (
//   <View style={[styles.statusBadge, { backgroundColor: getStatusColor(status) }]}>
//     <Text style={styles.statusText}>{status}</Text>
//   </View>
// );

// // ─── Main Component ──────────────────────────────────────
// export default function LeaveManagementScreen({ navigation, route }) {
//   const { userData } = useContext(AuthContext);
//   const activeUser = userData;
//   const isAdmin = activeUser?.role === "ADMIN";
//   const canEditLeave = isAdmin;
//   const canDeleteLeave = isAdmin;
//   const canManageLeave = isAdmin;

//   // ─── State ──────────────────────────────────────────────
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [leaveData, setLeaveData] = useState([]);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [reviewRemark, setReviewRemark] = useState("");
//   const [reviewingId, setReviewingId] = useState(null);

//   // Card pagination
//   const [cardPage, setCardPage] = useState(0);

//   // ─── Apply / Edit Modal ─────────────────────────────────
//   const [modalVisible, setModalVisible] = useState(false);
//   const [isEditing, setIsEditing] = useState(false);
//   const [editForm, setEditForm] = useState({
//     id: null,
//     leave_type_id: "",
//     from_date: new Date(),
//     to_date: new Date(),
//     subject: "",
//     body: "",
//     status: "PENDING",
//     reviewer_remark: "",
//   });
//   const [leaveTypes, setLeaveTypes] = useState([]);
//   const [showFromDatePicker, setShowFromDatePicker] = useState(false);
//   const [showToDatePicker, setShowToDatePicker] = useState(false);

//   // ─── Confirm Dialog ─────────────────────────────────────
//   const [confirmAction, setConfirmAction] = useState(null);

//   // ─── Fetch Data ─────────────────────────────────────────
//   const fetchLeaveData = useCallback(async () => {
//     setLoading(true);
//     try {
//       const response = await fetch(`${API_URL}/leave-policy/applications`);
//       const data = await response.json();
//       setLeaveData(Array.isArray(data) ? data : []);
//     } catch (error) {
//       console.error("Error fetching leaves:", error);
//       Alert.alert("Error", "Failed to load leave applications.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, []);

//   const fetchLeaveTypes = useCallback(async () => {
//     try {
//       const response = await fetch(`${API_URL}/leave-policy/types`);
//       const data = await response.json();
//       setLeaveTypes(Array.isArray(data) ? data : []);
//     } catch (error) {
//       // silently fail
//     }
//   }, []);

//   useEffect(() => {
//     fetchLeaveData();
//     fetchLeaveTypes();
//   }, []);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchLeaveData();
//   };

//   // ─── Search & Filter ────────────────────────────────────
//   const filteredData = leaveData.filter((item) => {
//     const searchStr = searchQuery.toLowerCase();
//     return (
//       String(item.leave_application_id).includes(searchStr) ||
//       (item.applicant_name?.toLowerCase() || "").includes(searchStr) ||
//       (item.applicant_role?.toLowerCase() || "").includes(searchStr) ||
//       (item.leave_type_name?.toLowerCase() || "").includes(searchStr) ||
//       (item.status?.toLowerCase() || "").includes(searchStr)
//     );
//   });

//   const totalPages = Math.ceil(filteredData.length / CARDS_PER_PAGE);
//   const pagedCards = filteredData.slice(
//     cardPage * CARDS_PER_PAGE,
//     (cardPage + 1) * CARDS_PER_PAGE
//   );

//   // ─── Actions ────────────────────────────────────────────

//   const handleView = (id) => {
//     navigation.navigate("LeaveDetail", { applicationId: id });
//   };

//   const handleReview = async (id, decision) => {
//     setReviewingId(id);
//     try {
//       const payload = { decision, reviewer_remark: reviewRemark || null };
//       const response = await fetch(`${API_URL}/leave-policy/applications/${id}/review`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Review failed");
//       Alert.alert("Success", `Leave ${decision.toLowerCase()} successfully.`);
//       setReviewRemark("");
//       fetchLeaveData();
//     } catch (error) {
//       Alert.alert("Error", "Failed to review leave.");
//     } finally {
//       setReviewingId(null);
//     }
//   };

//   const handleDelete = async (id) => {
//     try {
//       const response = await fetch(`${API_URL}/leave-policy/applications/${id}`, {
//         method: "DELETE",
//       });
//       if (!response.ok) throw new Error("Delete failed");
//       Alert.alert("Success", "Leave application deleted.");
//       fetchLeaveData();
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete.");
//     }
//   };

//   const showConfirm = (type, id, title) => {
//     Alert.alert(
//       "Confirm Action",
//       title,
//       [
//         { text: "Cancel", style: "cancel" },
//         {
//           text: "Confirm",
//           style: type === "DELETE" || type === "REJECTED" ? "destructive" : "default",
//           onPress: async () => {
//             setReviewingId(id);
//             try {
//               if (type === "DELETE") {
//                 await handleDelete(id);
//               } else {
//                 await handleReview(id, type);
//               }
//             } catch (error) {
//               // handled inside
//             } finally {
//               setReviewingId(null);
//             }
//           },
//         },
//       ]
//     );
//   };

//   // ─── Open Apply / Edit Modal ────────────────────────────
//   const openApplyModal = () => {
//     setIsEditing(false);
//     setEditForm({
//       id: null,
//       leave_type_id: leaveTypes.length > 0 ? leaveTypes[0].leave_type_id : "",
//       from_date: new Date(),
//       to_date: new Date(),
//       subject: "",
//       body: "",
//       status: "PENDING",
//       reviewer_remark: "",
//     });
//     setModalVisible(true);
//   };

//   const openEditModal = (row) => {
//     setIsEditing(true);
//     setEditForm({
//       id: row.leave_application_id,
//       leave_type_id: row.leave_type_id || "",
//       from_date: new Date(row.from_date),
//       to_date: new Date(row.to_date),
//       subject: row.subject || "",
//       body: row.body || "",
//       status: row.status || "PENDING",
//       reviewer_remark: row.reviewer_remark || "",
//     });
//     setModalVisible(true);
//   };

//   // ─── Submit Apply / Edit ────────────────────────────────
//   const submitLeave = async () => {
//     // Basic validation
//     if (!editForm.leave_type_id) {
//       Alert.alert("Validation", "Please select a leave type.");
//       return;
//     }
//     if (!editForm.subject.trim()) {
//       Alert.alert("Validation", "Please enter a subject.");
//       return;
//     }
//     if (!editForm.body.trim()) {
//       Alert.alert("Validation", "Please enter a description.");
//       return;
//     }
//     if (editForm.from_date > editForm.to_date) {
//       Alert.alert("Validation", "From date must be before to date.");
//       return;
//     }

//     setReviewingId(editForm.id || "new");
//     try {
//       let url, method, payload;
//       if (isEditing) {
//         if (isAdmin) {
//           // Admin editing decision: only status and reviewer_remark can change
//           url = `${API_URL}/leave-policy/applications/${editForm.id}/review`;
//           method = "PUT";
//           payload = {
//             decision: editForm.status,
//             reviewer_remark: editForm.reviewer_remark || null,
//           };
//         } else {
//           // Non-admin editing their own pending application
//           url = `${API_URL}/leave-policy/applications/${editForm.id}`;
//           method = "PUT";
//           payload = {
//             subject: editForm.subject,
//             body: editForm.body,
//           };
//         }
//       } else {
//         // New application
//         url = `${API_URL}/leave-policy/applications`;
//         method = "POST";
//         payload = {
//           leave_type_id: editForm.leave_type_id,
//           from_date: editForm.from_date.toISOString().split("T")[0],
//           to_date: editForm.to_date.toISOString().split("T")[0],
//           subject: editForm.subject,
//           body: editForm.body,
//         };
//       }

//       const response = await fetch(url, {
//         method,
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Failed to save.");
//       Alert.alert("Success", isEditing ? "Leave updated." : "Leave applied.");
//       setModalVisible(false);
//       fetchLeaveData();
//     } catch (error) {
//       Alert.alert("Error", "Failed to save leave.");
//     } finally {
//       setReviewingId(null);
//     }
//   };

//   // ─── Render Card ────────────────────────────────────────
//   const renderCard = (item) => {
//     const isPending = item.status === "PENDING";
//     const canApproveReject = isAdmin && isPending;
//     const canEdit = (isAdmin && item.status !== "PENDING") || (!isAdmin && isPending && item.applicant_user_id === activeUser?.user_id);
//     const canDelete = isAdmin;

//     return (
//       <View style={styles.card}>
//         <View style={styles.cardHeader}>
//           <View style={styles.leftHeader}>
//             <Text style={styles.idText}>ID: {item.leave_application_id}</Text>
//             <StatusChip status={item.status} />
//           </View>
//           <View style={styles.actions}>
//             <TouchableOpacity onPress={() => handleView(item.leave_application_id)}>
//               <Feather name="eye" size={18} color="#3b82f6" />
//             </TouchableOpacity>
//             {canApproveReject && (
//               <>
//                 <TouchableOpacity onPress={() => showConfirm("APPROVED", item.leave_application_id, "Approve this leave?")}>
//                   <Feather name="check-circle" size={18} color="#22c55e" />
//                 </TouchableOpacity>
//                 <TouchableOpacity onPress={() => showConfirm("REJECTED", item.leave_application_id, "Reject this leave?")}>
//                   <Feather name="x-circle" size={18} color="#ef4444" />
//                 </TouchableOpacity>
//               </>
//             )}
//             {canEdit && (
//               <TouchableOpacity onPress={() => openEditModal(item)}>
//                 <Feather name="edit-2" size={18} color="#3b82f6" />
//               </TouchableOpacity>
//             )}
//             {canDelete && (
//               <TouchableOpacity onPress={() => showConfirm("DELETE", item.leave_application_id, "Delete this leave?")}>
//                 <Feather name="trash-2" size={18} color="#ef4444" />
//               </TouchableOpacity>
//             )}
//           </View>
//         </View>

//         <View style={styles.row}>
//           <Text style={styles.label}>Applicant:</Text>
//           <Text style={styles.value}>{item.applicant_name || "N/A"}</Text>
//         </View>
//         <View style={styles.row}>
//           <Text style={styles.label}>Role:</Text>
//           <Text style={styles.value}>{item.applicant_role || "N/A"}</Text>
//         </View>
//         <View style={styles.row}>
//           <Text style={styles.label}>Leave Type:</Text>
//           <Text style={styles.value}>{item.leave_type_name || "N/A"}</Text>
//         </View>
//         <View style={styles.row}>
//           <Text style={styles.label}>From:</Text>
//           <Text style={styles.value}>{formatDate(item.from_date)}</Text>
//         </View>
//         <View style={styles.row}>
//           <Text style={styles.label}>To:</Text>
//           <Text style={styles.value}>{formatDate(item.to_date)}</Text>
//         </View>
//         {item.reviewer_remark && (
//           <View style={styles.row}>
//             <Text style={styles.label}>Remark:</Text>
//             <Text style={styles.value}>{item.reviewer_remark}</Text>
//           </View>
//         )}
//       </View>
//     );
//   };

//   // ─── Render ─────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0D1B4B" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading leaves...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#fff" />

//       {/* ─── Header ──────────────────────────────────────────── */}
//       <View style={styles.header}>
//         {isAdmin ? <TouchableOpacity
//           onPress={() => navigation.openDrawer()}
//           style={{ marginRight: 12, padding: 4 }}
//         >
//           <Ionicons name="menu" size={28} color="#0C1A22" />
//         </TouchableOpacity>
//           :

//           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={26} color="#111827" />
//           </TouchableOpacity>}
//         <Text style={styles.headerTitle}>Leave Management</Text>
//         <View style={{ width: 40 }} />
//       </View>

//       {/* ─── Toolbar ─────────────────────────────────────────── */}
//       <View style={styles.toolbar}>
//         <View style={styles.searchContainer}>
//           <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
//           <TextInput
//             style={styles.searchInput}
//             placeholder="Search leaves..."
//             value={searchQuery}
//             onChangeText={(text) => { setSearchQuery(text); setCardPage(0); }}
//             placeholderTextColor="#9ca3af"
//           />
//         </View>
//         {!isAdmin && (
//           <TouchableOpacity style={styles.applyButton} onPress={openApplyModal}>
//             <Ionicons name="add" size={20} color="#fff" />
//             <Text style={styles.applyButtonText}>Apply Leave</Text>
//           </TouchableOpacity>
//         )}
//         {isAdmin && (
//           <TouchableOpacity
//             style={styles.exportButton}
//             onPress={() => navigation.navigate("LeaveExportScreen")}
//           >
//             <Feather name="download" size={20} color="#0D1B4B" />
//             <Text style={styles.exportButtonText}>Export</Text>
//           </TouchableOpacity>
//         )}
//       </View>

//       {/* ─── Reviewer Remark Input (Admin only) ───────────── */}
//       {isAdmin && (
//         <View style={styles.remarkContainer}>
//           <TextInput
//             style={styles.remarkInput}
//             placeholder="Reviewer remark (optional)"
//             value={reviewRemark}
//             onChangeText={setReviewRemark}
//             placeholderTextColor="#9ca3af"
//           />
//         </View>
//       )}

//       {/* ─── Card List ──────────────────────────────────────── */}
//       {filteredData.length === 0 ? (
//         <View style={styles.emptyState}>
//           <MaterialCommunityIcons name="calendar-blank" size={48} color="#9ca3af" />
//           <Text style={styles.emptyText}>No leave applications found</Text>
//         </View>
//       ) : (
//         <FlatList
//           data={pagedCards}
//           keyExtractor={(item) => String(item.leave_application_id)}
//           renderItem={({ item }) => renderCard(item)}
//           refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//           contentContainerStyle={styles.listContent}
//           showsVerticalScrollIndicator={false}
//           ListFooterComponent={
//             totalPages > 1 ? (
//               <View style={styles.paginationContainer}>
//                 <TouchableOpacity
//                   style={[styles.pageButton, cardPage === 0 && styles.pageButtonDisabled]}
//                   onPress={() => setCardPage((p) => p - 1)}
//                   disabled={cardPage === 0}
//                 >
//                   <Text style={styles.pageButtonText}>Prev</Text>
//                 </TouchableOpacity>
//                 <Text style={styles.pageInfo}>
//                   {cardPage + 1} / {totalPages}
//                 </Text>
//                 <TouchableOpacity
//                   style={[styles.pageButton, cardPage >= totalPages - 1 && styles.pageButtonDisabled]}
//                   onPress={() => setCardPage((p) => p + 1)}
//                   disabled={cardPage >= totalPages - 1}
//                 >
//                   <Text style={styles.pageButtonText}>Next</Text>
//                 </TouchableOpacity>
//               </View>
//             ) : null
//           }
//         />
//       )}

//       {/* ─── Apply / Edit Modal ────────────────────────────── */}
//       <Modal
//         visible={modalVisible}
//         transparent
//         animationType="slide"
//         onRequestClose={() => setModalVisible(false)}
//       >
//         <TouchableOpacity
//           style={styles.modalOverlay}
//           activeOpacity={1}
//           onPress={() => setModalVisible(false)}
//         >
//           <View style={styles.modalContent}>
//             <View style={styles.modalHandle} />
//             <Text style={styles.modalTitle}>
//               {isEditing ? (isAdmin ? "Edit Leave Decision" : "Edit Leave Application") : "Apply Leave"}
//             </Text>

//             {isEditing && isAdmin ? (
//               // Admin edit decision
//               <>
//                 <Text style={styles.modalLabel}>Decision</Text>
//                 <View style={styles.decisionContainer}>
//                   {["APPROVED", "REJECTED"].map((dec) => (
//                     <TouchableOpacity
//                       key={dec}
//                       style={[
//                         styles.decisionChip,
//                         editForm.status === dec && styles.decisionChipActive,
//                       ]}
//                       onPress={() => setEditForm({ ...editForm, status: dec })}
//                     >
//                       <Text
//                         style={[
//                           styles.decisionChipText,
//                           editForm.status === dec && styles.decisionChipTextActive,
//                         ]}
//                       >
//                         {dec}
//                       </Text>
//                     </TouchableOpacity>
//                   ))}
//                 </View>
//                 <Text style={styles.modalLabel}>Remark (optional)</Text>
//                 <TextInput
//                   style={[styles.modalInput, styles.textArea]}
//                   placeholder="Add reviewer remark"
//                   multiline
//                   rows={4}
//                   value={editForm.reviewer_remark}
//                   onChangeText={(text) => setEditForm({ ...editForm, reviewer_remark: text })}
//                   placeholderTextColor="#9ca3af"
//                 />
//               </>
//             ) : (
//               // Non-admin apply / edit application
//               <>
//                 <Text style={styles.modalLabel}>Leave Type</Text>
//                 <View style={styles.leaveTypeContainer}>
//                   {leaveTypes.map((type) => (
//                     <TouchableOpacity
//                       key={type.leave_type_id}
//                       style={[
//                         styles.typeChip,
//                         editForm.leave_type_id === type.leave_type_id && styles.typeChipActive,
//                       ]}
//                       onPress={() => setEditForm({ ...editForm, leave_type_id: type.leave_type_id })}
//                     >
//                       <Text
//                         style={[
//                           styles.typeChipText,
//                           editForm.leave_type_id === type.leave_type_id && styles.typeChipTextActive,
//                         ]}
//                       >
//                         {type.name}
//                       </Text>
//                     </TouchableOpacity>
//                   ))}
//                 </View>

//                 <Text style={styles.modalLabel}>From Date</Text>
//                 <TouchableOpacity
//                   style={styles.datePickerButton}
//                   onPress={() => setShowFromDatePicker(true)}
//                 >
//                   <Text style={styles.datePickerText}>
//                     {formatDate(editForm.from_date)}
//                   </Text>
//                 </TouchableOpacity>
//                 {showFromDatePicker && (
//                   <DateTimePicker
//                     value={editForm.from_date}
//                     mode="date"
//                     display="default"
//                     onChange={(event, selectedDate) => {
//                       setShowFromDatePicker(false);
//                       if (selectedDate) {
//                         setEditForm({ ...editForm, from_date: selectedDate });
//                       }
//                     }}
//                   />
//                 )}

//                 <Text style={styles.modalLabel}>To Date</Text>
//                 <TouchableOpacity
//                   style={styles.datePickerButton}
//                   onPress={() => setShowToDatePicker(true)}
//                 >
//                   <Text style={styles.datePickerText}>
//                     {formatDate(editForm.to_date)}
//                   </Text>
//                 </TouchableOpacity>
//                 {showToDatePicker && (
//                   <DateTimePicker
//                     value={editForm.to_date}
//                     mode="date"
//                     display="default"
//                     onChange={(event, selectedDate) => {
//                       setShowToDatePicker(false);
//                       if (selectedDate) {
//                         setEditForm({ ...editForm, to_date: selectedDate });
//                       }
//                     }}
//                   />
//                 )}

//                 <Text style={styles.modalLabel}>Subject</Text>
//                 <TextInput
//                   style={styles.modalInput}
//                   placeholder="Enter subject"
//                   value={editForm.subject}
//                   onChangeText={(text) => setEditForm({ ...editForm, subject: text })}
//                   placeholderTextColor="#9ca3af"
//                 />

//                 <Text style={styles.modalLabel}>Description</Text>
//                 <TextInput
//                   style={[styles.modalInput, styles.textArea]}
//                   placeholder="Enter description"
//                   multiline
//                   rows={4}
//                   value={editForm.body}
//                   onChangeText={(text) => setEditForm({ ...editForm, body: text })}
//                   placeholderTextColor="#9ca3af"
//                 />
//               </>
//             )}

//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelModalButton]}
//                 onPress={() => setModalVisible(false)}
//               >
//                 <Text style={styles.cancelModalText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.submitModalButton]}
//                 onPress={submitLeave}
//                 disabled={reviewingId === (editForm.id || "new")}
//               >
//                 {reviewingId === (editForm.id || "new") ? (
//                   <ActivityIndicator size="small" color="#fff" />
//                 ) : (
//                   <Text style={styles.submitModalText}>
//                     {isEditing ? "Save" : "Apply"}
//                   </Text>
//                 )}
//               </TouchableOpacity>
//             </View>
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
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   header: {
//     backgroundColor: "#fff",
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     borderBottomWidth: 1,
//     borderBottomColor: "#e5e7eb",
//   },
//   backButton: {
//     padding: 4,
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0D1B4B",
//   },
//   toolbar: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: "#fff",
//     borderBottomWidth: 1,
//     borderBottomColor: "#e5e7eb",
//   },
//   searchContainer: {
//     flex: 1,
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#f3f4f6",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     marginRight: 12,
//     height: 40,
//   },
//   searchIcon: {
//     marginRight: 8,
//   },
//   searchInput: {
//     flex: 1,
//     height: 40,
//     fontSize: 14,
//     color: "#111827",
//   },
//   applyButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#0D1B4B",
//     paddingHorizontal: 14,
//     paddingVertical: 8,
//     borderRadius: 8,
//     height: 40,
//   },
//   applyButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//     marginLeft: 4,
//     fontSize: 14,
//   },
//   exportButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#0D1B4B",
//     backgroundColor: "#fff",
//     height: 40,
//   },
//   exportButtonText: {
//     color: "#0D1B4B",
//     fontWeight: "600",
//     marginLeft: 4,
//     fontSize: 14,
//   },
//   remarkContainer: {
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     backgroundColor: "#fff",
//     borderBottomWidth: 1,
//     borderBottomColor: "#e5e7eb",
//   },
//   remarkInput: {
//     backgroundColor: "#f3f4f6",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     fontSize: 14,
//     color: "#111827",
//   },
//   listContent: {
//     padding: 16,
//     paddingBottom: 80,
//   },
//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 12,
//     shadowColor: "#000",
//     shadowOpacity: 0.05,
//     shadowRadius: 4,
//     shadowOffset: { width: 0, height: 2 },
//     elevation: 2,
//   },
//   cardHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 10,
//   },
//   leftHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   idText: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#111827",
//     marginRight: 8,
//   },
//   statusBadge: {
//     paddingHorizontal: 10,
//     paddingVertical: 2,
//     borderRadius: 12,
//   },
//   statusText: {
//     color: "#fff",
//     fontSize: 10,
//     fontWeight: "700",
//     textTransform: "uppercase",
//   },
//   actions: {
//     flexDirection: "row",
//     gap: 12,
//   },
//   row: {
//     flexDirection: "row",
//     paddingVertical: 2,
//   },
//   label: {
//     width: 100,
//     fontSize: 14,
//     color: "#6b7280",
//   },
//   value: {
//     flex: 1,
//     fontSize: 14,
//     color: "#111827",
//     fontWeight: "500",
//   },
//   emptyState: {
//     flex: 1,
//     alignItems: "center",
//     justifyContent: "center",
//     paddingVertical: 60,
//   },
//   emptyText: {
//     fontSize: 16,
//     color: "#6b7280",
//     marginTop: 12,
//   },
//   paginationContainer: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     paddingVertical: 16,
//     gap: 16,
//   },
//   pageButton: {
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#d1d5db",
//     backgroundColor: "#fff",
//   },
//   pageButtonDisabled: {
//     opacity: 0.4,
//   },
//   pageButtonText: {
//     color: "#111827",
//     fontWeight: "600",
//   },
//   pageInfo: {
//     fontSize: 14,
//     color: "#6b7280",
//   },

//   // ─── Modal Styles ──────────────────────────────────────
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.4)",
//     justifyContent: "flex-end",
//   },
//   modalContent: {
//     backgroundColor: "#fff",
//     borderTopLeftRadius: 24,
//     borderTopRightRadius: 24,
//     paddingHorizontal: 20,
//     paddingTop: 12,
//     paddingBottom: Platform.OS === "ios" ? 40 : 20,
//     maxHeight: height * 0.9,
//   },
//   modalHandle: {
//     width: 40,
//     height: 4,
//     backgroundColor: "#d1d5db",
//     borderRadius: 2,
//     alignSelf: "center",
//     marginBottom: 16,
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0D1B4B",
//     marginBottom: 16,
//   },
//   modalLabel: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#374151",
//     marginBottom: 4,
//     marginTop: 12,
//   },
//   decisionContainer: {
//     flexDirection: "row",
//     gap: 12,
//   },
//   decisionChip: {
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#d1d5db",
//     backgroundColor: "#fff",
//   },
//   decisionChipActive: {
//     backgroundColor: "#0D1B4B",
//     borderColor: "#0D1B4B",
//   },
//   decisionChipText: {
//     fontSize: 14,
//     color: "#1f2937",
//   },
//   decisionChipTextActive: {
//     color: "#fff",
//   },
//   leaveTypeContainer: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     marginBottom: 4,
//   },
//   typeChip: {
//     paddingHorizontal: 14,
//     paddingVertical: 6,
//     borderRadius: 16,
//     backgroundColor: "#f3f4f6",
//     marginRight: 8,
//     marginBottom: 6,
//   },
//   typeChipActive: {
//     backgroundColor: "#0D1B4B",
//   },
//   typeChipText: {
//     fontSize: 14,
//     color: "#1f2937",
//   },
//   typeChipTextActive: {
//     color: "#fff",
//   },
//   datePickerButton: {
//     backgroundColor: "#f3f4f6",
//     borderRadius: 8,
//     paddingVertical: 10,
//     paddingHorizontal: 12,
//     marginBottom: 4,
//   },
//   datePickerText: {
//     fontSize: 14,
//     color: "#111827",
//   },
//   modalInput: {
//     backgroundColor: "#f3f4f6",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 14,
//     color: "#111827",
//     marginBottom: 4,
//   },
//   textArea: {
//     height: 80,
//     textAlignVertical: "top",
//   },
//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     marginTop: 20,
//     gap: 12,
//   },
//   modalButton: {
//     paddingHorizontal: 20,
//     paddingVertical: 10,
//     borderRadius: 8,
//     minWidth: 80,
//     alignItems: "center",
//   },
//   cancelModalButton: {
//     backgroundColor: "#f3f4f6",
//   },
//   cancelModalText: {
//     color: "#374151",
//     fontWeight: "600",
//   },
//   submitModalButton: {
//     backgroundColor: "#0D1B4B",
//   },
//   submitModalText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
// });

// ============ ui fixed code excel point =============


import React, { useState, useEffect, useCallback, useContext, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Alert,
  FlatList,
  Dimensions,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Ionicons,
  MaterialCommunityIcons,
  Feather,
} from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { AuthContext } from "../context/AuthContext";
import { API_URL } from "@env";

const { width, height } = Dimensions.get("window");
const CARDS_PER_PAGE = 6;

// ─── Helper ───────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return "--";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

const getStatusColor = (status) => {
  switch (status) {
    case "APPROVED": return "#22c55e";
    case "REJECTED": return "#ef4444";
    case "PENDING": return "#f59e0b";
    default: return "#6b7280";
  }
};

const StatusChip = ({ status }) => (
  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(status) }]}>
    <Text style={styles.statusText}>{status}</Text>
  </View>
);

// ─── Main Component ──────────────────────────────────────
export default function LeaveManagementScreen({ navigation, route }) {
  const { userData } = useContext(AuthContext);
  const activeUser = userData;
  const isAdmin = activeUser?.role === "ADMIN";
  const canEditLeave = isAdmin;
  const canDeleteLeave = isAdmin;
  const canManageLeave = isAdmin;

  // ─── State ──────────────────────────────────────────────
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [leaveData, setLeaveData] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [reviewRemark, setReviewRemark] = useState("");
  const [reviewingId, setReviewingId] = useState(null);

  // Card pagination
  const [cardPage, setCardPage] = useState(0);

  // ─── Apply / Edit Modal ─────────────────────────────────
  const [modalVisible, setModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    id: null,
    leave_type_id: "",
    from_date: new Date(),
    to_date: new Date(),
    subject: "",
    body: "",
    status: "PENDING",
    reviewer_remark: "",
  });
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [balances, setBalances] = useState({});
  const [showFromDatePicker, setShowFromDatePicker] = useState(false);
  const [showToDatePicker, setShowToDatePicker] = useState(false);

  // ─── Confirm Dialog ─────────────────────────────────────
  const [confirmAction, setConfirmAction] = useState(null);

  // ─── Fetch Data ─────────────────────────────────────────
  const fetchLeaveData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/leave-policy/applications`);
      const data = await response.json();
      setLeaveData(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching leaves:", error);
      Alert.alert("Error", "Failed to load leave applications.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const fetchLeaveMeta = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/leave-policy/meta`);
      const data = await response.json();
      setLeaveTypes(data.leave_types || []);
      setBalances(data.leave_balance || {});
    } catch (error) {
      console.error("Error fetching leave meta:", error);
      // If meta fails, try types separately (fallback)
      try {
        const typesRes = await fetch(`${API_URL}/leave-policy/types`);
        const typesData = await typesRes.json();
        setLeaveTypes(Array.isArray(typesData) ? typesData : []);
      } catch (e) {
        // silently fail
      }
    }
  }, []);

  useEffect(() => {
    fetchLeaveData();
    fetchLeaveMeta();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchLeaveData();
    fetchLeaveMeta();
  };

  // ─── Search & Filter ────────────────────────────────────
  const filteredData = leaveData.filter((item) => {
    const searchStr = searchQuery.toLowerCase();
    return (
      String(item.leave_application_id).includes(searchStr) ||
      (item.applicant_name?.toLowerCase() || "").includes(searchStr) ||
      (item.applicant_role?.toLowerCase() || "").includes(searchStr) ||
      (item.leave_type_name?.toLowerCase() || "").includes(searchStr) ||
      (item.status?.toLowerCase() || "").includes(searchStr)
    );
  });

  const totalPages = Math.ceil(filteredData.length / CARDS_PER_PAGE);
  const pagedCards = filteredData.slice(
    cardPage * CARDS_PER_PAGE,
    (cardPage + 1) * CARDS_PER_PAGE
  );

  // ─── Computed values for modal ──────────────────────────
  const selectedType = useMemo(
    () => leaveTypes.find((l) => String(l.leave_type_id) === String(editForm.leave_type_id)),
    [leaveTypes, editForm.leave_type_id]
  );

  const requestedDays = useMemo(() => {
    if (!editForm.from_date || !editForm.to_date) return 0;
    const from = new Date(editForm.from_date);
    const to = new Date(editForm.to_date);
    if (isNaN(from.getTime()) || isNaN(to.getTime()) || to < from) return 0;
    const diffTime = to.setHours(0, 0, 0, 0) - from.setHours(0, 0, 0, 0);
    return Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
  }, [editForm.from_date, editForm.to_date]);

  const availableBalance = selectedType
    ? Number(balances[String(selectedType.abbreviation || "").toUpperCase()] || 0)
    : 0;

  // ─── Actions ────────────────────────────────────────────

  const handleView = (id) => {
    navigation.navigate("LeaveDetail", { applicationId: id });
  };

  const handleReview = async (id, decision) => {
    setReviewingId(id);
    try {
      const payload = { decision, reviewer_remark: reviewRemark || null };
      const response = await fetch(`${API_URL}/leave-policy/applications/${id}/review`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Review failed");
      Alert.alert("Success", `Leave ${decision.toLowerCase()} successfully.`);
      setReviewRemark("");
      fetchLeaveData();
    } catch (error) {
      Alert.alert("Error", "Failed to review leave.");
    } finally {
      setReviewingId(null);
    }
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`${API_URL}/leave-policy/applications/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Delete failed");
      Alert.alert("Success", "Leave application deleted.");
      fetchLeaveData();
    } catch (error) {
      Alert.alert("Error", "Failed to delete.");
    }
  };

  const showConfirm = (type, id, title) => {
    Alert.alert(
      "Confirm Action",
      title,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          style: type === "DELETE" || type === "REJECTED" ? "destructive" : "default",
          onPress: async () => {
            setReviewingId(id);
            try {
              if (type === "DELETE") {
                await handleDelete(id);
              } else {
                await handleReview(id, type);
              }
            } catch (error) {
              // handled inside
            } finally {
              setReviewingId(null);
            }
          },
        },
      ]
    );
  };

  // ─── Open Apply / Edit Modal ────────────────────────────
  const openApplyModal = () => {
    setIsEditing(false);
    const defaultTypeId = leaveTypes.length > 0 ? leaveTypes[0].leave_type_id : "";
    setEditForm({
      id: null,
      leave_type_id: defaultTypeId,
      from_date: new Date(),
      to_date: new Date(),
      subject: "",
      body: "",
      status: "PENDING",
      reviewer_remark: "",
    });
    setModalVisible(true);
  };

  const openEditModal = (row) => {
    setIsEditing(true);
    setEditForm({
      id: row.leave_application_id,
      leave_type_id: row.leave_type_id || "",
      from_date: new Date(row.from_date),
      to_date: new Date(row.to_date),
      subject: row.subject || "",
      body: row.body || "",
      status: row.status || "PENDING",
      reviewer_remark: row.reviewer_remark || "",
    });
    setModalVisible(true);
  };

  // ─── Submit Apply / Edit ────────────────────────────────
  const submitLeave = async () => {
    // Basic validation
    if (!editForm.leave_type_id) {
      Alert.alert("Validation", "Please select a leave type.");
      return;
    }
    if (!editForm.subject.trim()) {
      Alert.alert("Validation", "Please enter a subject.");
      return;
    }
    if (!editForm.body.trim()) {
      Alert.alert("Validation", "Please enter a description.");
      return;
    }
    if (editForm.from_date > editForm.to_date) {
      Alert.alert("Validation", "From date must be before to date.");
      return;
    }
    // Validate against available balance (only for non-admin, and if balance is defined)
    if (!isEditing && selectedType && requestedDays > availableBalance) {
      Alert.alert("Validation", `You cannot apply for more than available balance (${availableBalance} day(s)).`);
      return;
    }

    setReviewingId(editForm.id || "new");
    try {
      let url, method, payload;
      if (isEditing) {
        if (isAdmin) {
          // Admin editing decision: only status and reviewer_remark can change
          url = `${API_URL}/leave-policy/applications/${editForm.id}/review`;
          method = "PUT";
          payload = {
            decision: editForm.status,
            reviewer_remark: editForm.reviewer_remark || null,
          };
        } else {
          // Non-admin editing their own pending application
          url = `${API_URL}/leave-policy/applications/${editForm.id}`;
          method = "PUT";
          payload = {
            subject: editForm.subject,
            body: editForm.body,
          };
        }
      } else {
        // New application
        url = `${API_URL}/leave-policy/applications`;
        method = "POST";
        payload = {
          leave_type_id: editForm.leave_type_id,
          from_date: editForm.from_date.toISOString().split("T")[0],
          to_date: editForm.to_date.toISOString().split("T")[0],
          subject: editForm.subject,
          body: editForm.body,
        };
      }

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Failed to save.");
      Alert.alert("Success", isEditing ? "Leave updated." : "Leave applied.");
      setModalVisible(false);
      fetchLeaveData();
    } catch (error) {
      Alert.alert("Error", "Failed to save leave.");
    } finally {
      setReviewingId(null);
    }
  };

  // ─── Render Card ────────────────────────────────────────
  const renderCard = (item) => {
    const isPending = item.status === "PENDING";
    const canApproveReject = isAdmin && isPending;
    // const canEdit = (isAdmin && item.status !== "PENDING") || (!isAdmin && isPending && item.applicant_user_id === activeUser?.user_id);
    const canDelete = isAdmin;
const canEdit = isAdmin; // Only admins can edit any leave

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.leftHeader}>
            <Text style={styles.idText}>ID: {item.leave_application_id}</Text>
            <StatusChip status={item.status} />
          </View>
          <View style={styles.actions}>
            <TouchableOpacity onPress={() => handleView(item.leave_application_id)}>
              <Feather name="eye" size={18} color="#3b82f6" />
            </TouchableOpacity>
            {canApproveReject && (
              <>
                <TouchableOpacity onPress={() => showConfirm("APPROVED", item.leave_application_id, "Approve this leave?")}>
                  <Feather name="check-circle" size={18} color="#22c55e" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => showConfirm("REJECTED", item.leave_application_id, "Reject this leave?")}>
                  <Feather name="x-circle" size={18} color="#ef4444" />
                </TouchableOpacity>
              </>
            )}
            {canEdit && (
              <TouchableOpacity onPress={() => openEditModal(item)}>
                <Feather name="edit-2" size={18} color="#3b82f6" />
              </TouchableOpacity>
            )}
            {canDelete && (
              <TouchableOpacity onPress={() => showConfirm("DELETE", item.leave_application_id, "Delete this leave?")}>
                <Feather name="trash-2" size={18} color="#ef4444" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Applicant:</Text>
          <Text style={styles.value}>{item.applicant_name || "N/A"}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Role:</Text>
          <Text style={styles.value}>{item.applicant_role || "N/A"}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Leave Type:</Text>
          <Text style={styles.value}>{item.leave_type_name || "N/A"}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>From:</Text>
          <Text style={styles.value}>{formatDate(item.from_date)}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>To:</Text>
          <Text style={styles.value}>{formatDate(item.to_date)}</Text>
        </View>
        {item.reviewer_remark && (
          <View style={styles.row}>
            <Text style={styles.label}>Remark:</Text>
            <Text style={styles.value}>{item.reviewer_remark}</Text>
          </View>
        )}
      </View>
    );
  };

  // ─── Render ─────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0D1B4B" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading leaves...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* ─── Header ──────────────────────────────────────────── */}
      <View style={styles.header}>
        {isAdmin ? (
          <TouchableOpacity
            onPress={() => navigation.openDrawer()}
            style={{ marginRight: 12, padding: 4 }}
          >
            <Ionicons name="menu" size={28} color="#0C1A22" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </TouchableOpacity>
        )}
        <Text style={styles.headerTitle}>Leave Management</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* ─── Toolbar ─────────────────────────────────────────── */}
      <View style={styles.toolbar}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search leaves..."
            value={searchQuery}
            onChangeText={(text) => { setSearchQuery(text); setCardPage(0); }}
            placeholderTextColor="#9ca3af"
          />
        </View>
        {!isAdmin && (
          <TouchableOpacity style={styles.applyButton} onPress={openApplyModal}>
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.applyButtonText}>Apply Leave</Text>
          </TouchableOpacity>
        )}
        {isAdmin && (
          <TouchableOpacity
            style={styles.exportButton}
            onPress={() => navigation.navigate("LeaveExportScreen")}
          >
            <Feather name="download" size={20} color="#0D1B4B" />
            <Text style={styles.exportButtonText}>Export</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* ─── Reviewer Remark Input (Admin only) ───────────── */}
      {isAdmin && (
        <View style={styles.remarkContainer}>
          <TextInput
            style={styles.remarkInput}
            placeholder="Reviewer remark (optional)"
            value={reviewRemark}
            onChangeText={setReviewRemark}
            placeholderTextColor="#9ca3af"
          />
        </View>
      )}

      {/* ─── Card List ──────────────────────────────────────── */}
      {filteredData.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="calendar-blank" size={48} color="#9ca3af" />
          <Text style={styles.emptyText}>No leave applications found</Text>
        </View>
      ) : (
        <FlatList
          data={pagedCards}
          keyExtractor={(item) => String(item.leave_application_id)}
          renderItem={({ item }) => renderCard(item)}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            totalPages > 1 ? (
              <View style={styles.paginationContainer}>
                <TouchableOpacity
                  style={[styles.pageButton, cardPage === 0 && styles.pageButtonDisabled]}
                  onPress={() => setCardPage((p) => p - 1)}
                  disabled={cardPage === 0}
                >
                  <Text style={styles.pageButtonText}>Prev</Text>
                </TouchableOpacity>
                <Text style={styles.pageInfo}>
                  {cardPage + 1} / {totalPages}
                </Text>
                <TouchableOpacity
                  style={[styles.pageButton, cardPage >= totalPages - 1 && styles.pageButtonDisabled]}
                  onPress={() => setCardPage((p) => p + 1)}
                  disabled={cardPage >= totalPages - 1}
                >
                  <Text style={styles.pageButtonText}>Next</Text>
                </TouchableOpacity>
              </View>
            ) : null
          }
        />
      )}

      {/* ─── Apply / Edit Modal ────────────────────────────── */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>
              {isEditing ? (isAdmin ? "Edit Leave Decision" : "Edit Leave Application") : "Apply Leave"}
            </Text>

            {isEditing && isAdmin ? (
              // Admin edit decision
              <>
                <Text style={styles.modalLabel}>Decision</Text>
                <View style={styles.decisionContainer}>
                  {["APPROVED", "REJECTED"].map((dec) => (
                    <TouchableOpacity
                      key={dec}
                      style={[
                        styles.decisionChip,
                        editForm.status === dec && styles.decisionChipActive,
                      ]}
                      onPress={() => setEditForm({ ...editForm, status: dec })}
                    >
                      <Text
                        style={[
                          styles.decisionChipText,
                          editForm.status === dec && styles.decisionChipTextActive,
                        ]}
                      >
                        {dec}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <Text style={styles.modalLabel}>Remark (optional)</Text>
                <TextInput
                  style={[styles.modalInput, styles.textArea]}
                  placeholder="Add reviewer remark"
                  multiline
                  rows={4}
                  value={editForm.reviewer_remark}
                  onChangeText={(text) => setEditForm({ ...editForm, reviewer_remark: text })}
                  placeholderTextColor="#9ca3af"
                />
              </>
            ) : (
              // Non-admin apply / edit application (or admin editing application details – but admin usually only edits decision)
              // We'll show the full form for non-admin
              <>
                {/* Leave Type */}
                <Text style={styles.modalLabel}>Leave Type</Text>
                <View style={styles.leaveTypeContainer}>
                  {leaveTypes.map((type) => (
                    <TouchableOpacity
                      key={type.leave_type_id}
                      style={[
                        styles.typeChip,
                        editForm.leave_type_id === type.leave_type_id && styles.typeChipActive,
                      ]}
                      onPress={() => setEditForm({ ...editForm, leave_type_id: type.leave_type_id })}
                    >
                      <Text
                        style={[
                          styles.typeChipText,
                          editForm.leave_type_id === type.leave_type_id && styles.typeChipTextActive,
                        ]}
                      >
                        {type.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Available Balance (read-only) */}
                <Text style={styles.modalLabel}>Available Balance</Text>
                <View style={styles.balanceContainer}>
                  <Text style={styles.balanceText}>
                    {selectedType
                      ? `${availableBalance} days (${selectedType.abbreviation})`
                      : "Select leave type"}
                  </Text>
                </View>

                {/* From Date */}
                <Text style={styles.modalLabel}>From Date</Text>
                <TouchableOpacity
                  style={styles.datePickerButton}
                  onPress={() => setShowFromDatePicker(true)}
                >
                  <Text style={styles.datePickerText}>
                    {formatDate(editForm.from_date)}
                  </Text>
                </TouchableOpacity>
                {showFromDatePicker && (
                  <DateTimePicker
                    value={editForm.from_date}
                    mode="date"
                    display="default"
                    onChange={(event, selectedDate) => {
                      setShowFromDatePicker(false);
                      if (selectedDate) {
                        setEditForm({ ...editForm, from_date: selectedDate });
                      }
                    }}
                  />
                )}

                {/* To Date */}
                <Text style={styles.modalLabel}>To Date</Text>
                <TouchableOpacity
                  style={styles.datePickerButton}
                  onPress={() => setShowToDatePicker(true)}
                >
                  <Text style={styles.datePickerText}>
                    {formatDate(editForm.to_date)}
                  </Text>
                </TouchableOpacity>
                {showToDatePicker && (
                  <DateTimePicker
                    value={editForm.to_date}
                    mode="date"
                    display="default"
                    onChange={(event, selectedDate) => {
                      setShowToDatePicker(false);
                      if (selectedDate) {
                        setEditForm({ ...editForm, to_date: selectedDate });
                      }
                    }}
                  />
                )}

                {/* No. of Days (read-only) */}
                <Text style={styles.modalLabel}>No. of Days</Text>
                <View style={styles.daysContainer}>
                  <Text style={styles.daysText}>{requestedDays || 0}</Text>
                </View>

                {/* Subject */}
                <Text style={styles.modalLabel}>Subject</Text>
                <TextInput
                  style={styles.modalInput}
                  placeholder="Enter subject"
                  value={editForm.subject}
                  onChangeText={(text) => setEditForm({ ...editForm, subject: text })}
                  placeholderTextColor="#9ca3af"
                />

                {/* Description */}
                <Text style={styles.modalLabel}>Description</Text>
                <TextInput
                  style={[styles.modalInput, styles.textArea]}
                  placeholder="Enter description"
                  multiline
                  rows={4}
                  value={editForm.body}
                  onChangeText={(text) => setEditForm({ ...editForm, body: text })}
                  placeholderTextColor="#9ca3af"
                />
              </>
            )}

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelModalButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelModalText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.submitModalButton]}
                onPress={submitLeave}
                disabled={reviewingId === (editForm.id || "new")}
              >
                {reviewingId === (editForm.id || "new") ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.submitModalText}>
                    {isEditing ? "Save" : "Apply"}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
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
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0D1B4B",
  },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f3f4f6",
    borderRadius: 8,
    paddingHorizontal: 12,
    marginRight: 12,
    height: 40,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: 40,
    fontSize: 14,
    color: "#111827",
  },
  applyButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0D1B4B",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    height: 40,
  },
  applyButtonText: {
    color: "#fff",
    fontWeight: "600",
    marginLeft: 4,
    fontSize: 14,
  },
  exportButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#0D1B4B",
    backgroundColor: "#fff",
    height: 40,
  },
  exportButtonText: {
    color: "#0D1B4B",
    fontWeight: "600",
    marginLeft: 4,
    fontSize: 14,
  },
  remarkContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  remarkInput: {
    backgroundColor: "#f3f4f6",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: "#111827",
  },
  listContent: {
    padding: 16,
    paddingBottom: 80,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  leftHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  idText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#111827",
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 12,
  },
  statusText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  actions: {
    flexDirection: "row",
    gap: 12,
  },
  row: {
    flexDirection: "row",
    paddingVertical: 2,
  },
  label: {
    width: 100,
    fontSize: 14,
    color: "#6b7280",
  },
  value: {
    flex: 1,
    fontSize: 14,
    color: "#111827",
    fontWeight: "500",
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: "#6b7280",
    marginTop: 12,
  },
  paginationContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    gap: 16,
  },
  pageButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#d1d5db",
    backgroundColor: "#fff",
  },
  pageButtonDisabled: {
    opacity: 0.4,
  },
  pageButtonText: {
    color: "#111827",
    fontWeight: "600",
  },
  pageInfo: {
    fontSize: 14,
    color: "#6b7280",
  },

  // ─── Modal Styles ──────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: Platform.OS === "ios" ? 40 : 20,
    maxHeight: height * 0.9,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: "#d1d5db",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0D1B4B",
    marginBottom: 16,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 4,
    marginTop: 12,
  },
  decisionContainer: {
    flexDirection: "row",
    gap: 12,
  },
  decisionChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#d1d5db",
    backgroundColor: "#fff",
  },
  decisionChipActive: {
    backgroundColor: "#0D1B4B",
    borderColor: "#0D1B4B",
  },
  decisionChipText: {
    fontSize: 14,
    color: "#1f2937",
  },
  decisionChipTextActive: {
    color: "#fff",
  },
  leaveTypeContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 4,
  },
  typeChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "#f3f4f6",
    marginRight: 8,
    marginBottom: 6,
  },
  typeChipActive: {
    backgroundColor: "#0D1B4B",
  },
  typeChipText: {
    fontSize: 14,
    color: "#1f2937",
  },
  typeChipTextActive: {
    color: "#fff",
  },
  balanceContainer: {
    backgroundColor: "#f3f4f6",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 4,
  },
  balanceText: {
    fontSize: 14,
    color: "#111827",
  },
  daysContainer: {
    backgroundColor: "#f3f4f6",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 4,
  },
  daysText: {
    fontSize: 14,
    color: "#111827",
  },
  datePickerButton: {
    backgroundColor: "#f3f4f6",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 4,
  },
  datePickerText: {
    fontSize: 14,
    color: "#111827",
  },
  modalInput: {
    backgroundColor: "#f3f4f6",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#111827",
    marginBottom: 4,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 20,
    gap: 12,
  },
  modalButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 80,
    alignItems: "center",
  },
  cancelModalButton: {
    backgroundColor: "#f3f4f6",
  },
  cancelModalText: {
    color: "#374151",
    fontWeight: "600",
  },
  submitModalButton: {
    backgroundColor: "#0D1B4B",
  },
  submitModalText: {
    color: "#fff",
    fontWeight: "600",
  },
});


