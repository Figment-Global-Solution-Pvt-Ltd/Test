// =========================/new Test updated code /======


// // screens/FacultyStaff/FacultyStaffScreen.js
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
//   ScrollView,
//   Dimensions,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { useFocusEffect } from "@react-navigation/native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { AuthContext } from "../../context/AuthContext";
// import { API_URL } from "@env";

// const { width } = Dimensions.get("window");
// const PAGE_SIZE = 10;

// // ─── Helpers ──────────────────────────────────────────────
// const getInitials = (name) => {
//   if (!name) return "?";
//   const parts = name.trim().split(" ");
//   if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
//   return parts[0][0].toUpperCase();
// };

// const roleLabel = (role, gender) => {
//   if (role === "TEACHER") return gender === "Female" ? "Asst. Teacher (F)" : "Asst. Teacher";
//   if (role === "ACCOUNTANT") return "Accountant";
//   return role?.replace(/_/g, " ") || "";
// };

// const roleColor = (role) => {
//   const map = {
//     ADMIN: { bg: "rgba(12,26,34,0.10)", text: "#0C1A22" },
//     HEAD_MASTER: { bg: "rgba(12,26,34,0.10)", text: "#0C1A22" },
//     VICE_PRINCIPAL: { bg: "rgba(211,47,47,0.10)", text: "#D32F2F" },
//     SUPERVISOR: { bg: "rgba(255,152,0,0.15)", text: "#E65100" },
//     OFFICE_ADMIN: { bg: "rgba(25,118,210,0.12)", text: "#1976D2" },
//     TEACHER: { bg: "rgba(91,184,212,0.15)", text: "#1B3A50" },
//     CLERK: { bg: "rgba(26,74,58,0.12)", text: "#1A4A3A" },
//     LIBRARIAN: { bg: "rgba(91,184,212,0.20)", text: "#3A95AF" },
//     ACCOUNTANT: { bg: "rgba(214,96,23,0.12)", text: "#C65C12" },
//     DEFAULT: { bg: "rgba(245,216,0,0.20)", text: "#7A6400" },
//   };
//   return map[role] || map.DEFAULT;
// };

// // ─── Main Component ──────────────────────────────────────
// export default function FacultyStaffScreen({ navigation, route }) {
//   const { userData } = useContext(AuthContext);
//   const currentUserId = userData?.user_id;
//   const currentRole = userData?.role || "ADMIN";
//   const canEdit = userData?.canEdit || false;
//   const canDelete = userData?.canDelete || false;
//   const isAdmin = currentRole === "ADMIN";
//   const isClerk = currentRole === "CLERK";

//   const schoolId = route.params?.schoolId || null;

//   // ─── State ──────────────────────────────────────────────
//   const [staff, setStaff] = useState([]);
//   const [filteredStaff, setFilteredStaff] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [search, setSearch] = useState("");
//   const [page, setPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);

//   // Modal states
//   const [deleteModalVisible, setDeleteModalVisible] = useState(false);
//   const [staffToDelete, setStaffToDelete] = useState(null);
//   const [statusModalVisible, setStatusModalVisible] = useState(false);
//   const [statusTarget, setStatusTarget] = useState(null);
//   const [editModalVisible, setEditModalVisible] = useState(false);
//   const [editingStaff, setEditingStaff] = useState(null);
//   const [editForm, setEditForm] = useState({});

//   // ─── Fetch Staff ─────────────────────────────────────────
//   const fetchStaff = useCallback(async () => {
//     setLoading(true);
//     try {
//       const url = schoolId ? `${API_URL}/staff?school_id=${schoolId}` : `${API_URL}/staff`;
//       const response = await fetch(url);
//       const data = await response.json();
//       setStaff(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load staff.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [schoolId]);

//   useFocusEffect(
//     useCallback(() => {
//       fetchStaff();
//     }, [fetchStaff])
//   );

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchStaff();
//   };

//   // ─── Filter and Paginate ─────────────────────────────────
//   useEffect(() => {
//     let filtered = staff;
//     if (search.trim()) {
//       const q = search.toLowerCase().trim();
//       filtered = filtered.filter(
//         (s) =>
//           (s.full_name && s.full_name.toLowerCase().includes(q)) ||
//           (s.username && s.username.toLowerCase().includes(q)) ||
//           (s.email && s.email.toLowerCase().includes(q)) ||
//           (s.role && s.role.toLowerCase().includes(q))
//       );
//     }
//     const total = filtered.length;
//     const pages = Math.ceil(total / PAGE_SIZE);
//     setTotalPages(pages);
//     if (page > pages) setPage(1);
//     const start = (page - 1) * PAGE_SIZE;
//     const end = start + PAGE_SIZE;
//     setFilteredStaff(filtered.slice(start, end));
//   }, [staff, search, page]);

//   // ─── Actions ─────────────────────────────────────────────
//   const handleView = (id) => {
//     navigation.navigate("ViewStaff", { staffId: id, schoolId });
//   };

//   const handleEdit = (staffMember) => {
//     // Only allow edit if user has permission and it's not self? We allow self-edit but not block/delete.
//     if (!canEdit && !isAdmin) {
//       Alert.alert("Permission", "You do not have permission to edit.");
//       return;
//     }
//     setEditingStaff(staffMember);
//     setEditForm({
//       full_name: staffMember.full_name || "",
//       email: staffMember.email || "",
//       phone_number: staffMember.phone_number || "",
//       role: staffMember.role || "CLERK",
//       gender: staffMember.gender || "",
//       designation: staffMember.designation || "",
//       qualification: staffMember.qualification || "",
//       appointment_date: staffMember.appointment_date || "",
//       current_address: staffMember.current_address || "",
//       permanent_address: staffMember.permanent_address || "",
//     });
//     setEditModalVisible(true);
//   };

//   const handleToggleStatus = (staffMember) => {
//     // Only admins can block/unblock (matching React: isAdmin && ...)
//     if (!isAdmin) {
//       Alert.alert("Permission", "Only admins can block/unblock.");
//       return;
//     }
//     if (staffMember.user_id === currentUserId) {
//       Alert.alert("Self‑action", "You cannot block yourself.");
//       return;
//     }
//     setStatusTarget(staffMember);
//     setStatusModalVisible(true);
//   };

//   const confirmToggleStatus = async () => {
//     if (!statusTarget) return;
//     const newStatus = !statusTarget.is_active;
//     try {
//       const response = await fetch(`${API_URL}/staff/${statusTarget.user_id}/status`, {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ is_active: newStatus }),
//       });
//       if (!response.ok) throw new Error("Failed to toggle status");
//       Alert.alert("Success", `Staff ${newStatus ? "unblocked" : "blocked"} successfully.`);
//       setStatusModalVisible(false);
//       setStatusTarget(null);
//       fetchStaff(); // refresh list
//     } catch (error) {
//       Alert.alert("Error", "Failed to update status.");
//     }
//   };

//   const handleDelete = (staffMember) => {
//     if (!canDelete && !isAdmin) {
//       Alert.alert("Permission", "You do not have permission to delete.");
//       return;
//     }
//     if (staffMember.user_id === currentUserId) {
//       Alert.alert("Self‑action", "You cannot delete yourself.");
//       return;
//     }
//     setStaffToDelete(staffMember);
//     setDeleteModalVisible(true);
//   };

//   const confirmDelete = async () => {
//     if (!staffToDelete) return;
//     try {
//       const response = await fetch(`${API_URL}/staff/${staffToDelete.user_id}`, {
//         method: "DELETE",
//       });
//       if (!response.ok) throw new Error("Delete failed");
//       Alert.alert("Success", "Staff deleted.");
//       setDeleteModalVisible(false);
//       setStaffToDelete(null);
//       fetchStaff();
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete staff.");
//     }
//   };

//   const saveEdit = async () => {
//     if (!editingStaff) return;
//     try {
//       const response = await fetch(`${API_URL}/staff/${editingStaff.user_id}`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(editForm),
//       });
//       if (!response.ok) throw new Error("Update failed");
//       Alert.alert("Success", "Staff updated.");
//       setEditModalVisible(false);
//       setEditingStaff(null);
//       fetchStaff();
//     } catch (error) {
//       Alert.alert("Error", "Failed to update staff.");
//     }
//   };

//   // ─── Render Item ─────────────────────────────────────────
//   const renderItem = ({ item }) => {
//     const rc = roleColor(item.role);
//     const isActive = item.is_active;
//     const isSelf = item.user_id === currentUserId;

//     // Determine which actions to show
//     const canEditThis = (canEdit || isAdmin) && !isSelf; // we allow self-edit? Let's allow edit self, but not block/delete.
//     const canDeleteThis = (canDelete || isAdmin) && !isSelf;
//     const canBlockThis = isAdmin && !isSelf;

//     return (
//       <View style={styles.card}>
//         <View style={styles.cardHeader}>
//           <View style={styles.avatarContainer}>
//             <View style={styles.avatar}>
//               <Text style={styles.avatarText}>{getInitials(item.full_name)}</Text>
//             </View>
//           </View>
//           <View style={styles.infoContainer}>
//             <Text style={styles.name}>{item.full_name}</Text>
//             <Text style={styles.username}>@{item.username || "N/A"}</Text>
//             <Text style={styles.email}>{item.email}</Text>
//           </View>
//           <View style={styles.chipContainer}>
//             <View style={[styles.roleChip, { backgroundColor: rc.bg }]}>
//               <Text style={[styles.roleChipText, { color: rc.text }]}>
//                 {roleLabel(item.role, item.gender)}
//               </Text>
//             </View>
//             <View style={[styles.statusChip, { backgroundColor: isActive ? "rgba(26,74,58,0.12)" : "rgba(12,26,34,0.07)" }]}>
//               <Text style={[styles.statusChipText, { color: isActive ? "#1A4A3A" : "#475569" }]}>
//                 {isActive ? "Active" : "Inactive"}
//               </Text>
//             </View>
//           </View>
//         </View>

//         {/* Actions */}
//         <View style={styles.actionRow}>
//           <TouchableOpacity style={styles.actionButton} onPress={() => handleView(item.user_id)}>
//             <Ionicons name="eye-outline" size={18} color="#3A95AF" />
//             <Text style={[styles.actionText, { color: "#3A95AF" }]}>View</Text>
//           </TouchableOpacity>

//           {canEditThis && (
//             <TouchableOpacity style={styles.actionButton} onPress={() => handleEdit(item)}>
//               <Ionicons name="create-outline" size={18} color="#1B3A50" />
//               <Text style={[styles.actionText, { color: "#1B3A50" }]}>Edit</Text>
//             </TouchableOpacity>
//           )}

//           {canBlockThis && (
//             <TouchableOpacity style={styles.actionButton} onPress={() => handleToggleStatus(item)}>
//               <Ionicons
//                 name={isActive ? "ban-outline" : "checkmark-circle-outline"}
//                 size={18}
//                 color={isActive ? "#C0381A" : "#1A4A3A"}
//               />
//               <Text style={[styles.actionText, { color: isActive ? "#C0381A" : "#1A4A3A" }]}>
//                 {isActive ? "Block" : "Unblock"}
//               </Text>
//             </TouchableOpacity>
//           )}

//           {canDeleteThis && (
//             <TouchableOpacity style={styles.actionButton} onPress={() => handleDelete(item)}>
//               <Ionicons name="trash-outline" size={18} color="#C0381A" />
//               <Text style={[styles.actionText, { color: "#C0381A" }]}>Delete</Text>
//             </TouchableOpacity>
//           )}
//         </View>
//       </View>
//     );
//   };

//   // ─── Main Render ─────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0C1A22" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading staff...</Text>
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
//             <Ionicons name="people" size={22} color="#fff" />
//           </View>
//           <View>
//             <Text style={styles.headerTitle}>Staff Management</Text>
//             <Text style={styles.headerSub}>{filteredStaff.length} records found</Text>
//           </View>
//         </View>
//         {!isClerk && (
//           <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
//             <TouchableOpacity style={styles.importButton} onPress={() => navigation.navigate("BulkImportStaff", { schoolId })}>
//               <Ionicons name="cloud-upload-outline" size={20} color="#0C1A22" />
//             </TouchableOpacity>
//             <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate("AddStaff", { schoolId })}>
//               <Ionicons name="add" size={22} color="#fff" />
//             </TouchableOpacity>
//           </View>
//         )}
//       </View>

//       {/* Search */}
//       <View style={styles.searchContainer}>
//         <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
//         <TextInput
//           style={styles.searchInput}
//           placeholder="Search staff..."
//           value={search}
//           onChangeText={setSearch}
//           placeholderTextColor="#9ca3af"
//         />
//       </View>

//       {/* List */}
//       <FlatList
//         data={filteredStaff}
//         keyExtractor={(item) => String(item.user_id)}
//         renderItem={renderItem}
//         contentContainerStyle={styles.listContent}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         showsVerticalScrollIndicator={false}
//         ListEmptyComponent={
//           <View style={styles.emptyState}>
//             <Ionicons name="people-outline" size={48} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No staff found</Text>
//             <Text style={styles.emptySub}>Try adjusting your search.</Text>
//           </View>
//         }
//       />

//       {/* Pagination */}
//       {totalPages > 1 && (
//         <View style={styles.pagination}>
//           <TouchableOpacity
//             style={[styles.pageButton, page === 1 && styles.pageButtonDisabled]}
//             onPress={() => setPage(Math.max(1, page - 1))}
//             disabled={page === 1}
//           >
//             <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
//           </TouchableOpacity>
//           <Text style={styles.pageText}>{page} / {totalPages}</Text>
//           <TouchableOpacity
//             style={[styles.pageButton, page === totalPages && styles.pageButtonDisabled]}
//             onPress={() => setPage(Math.min(totalPages, page + 1))}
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
//             <Text style={styles.modalTitle}>Delete Staff</Text>
//             <Text style={styles.modalMessage}>
//               Are you sure you want to delete "{staffToDelete?.full_name}"? This cannot be undone.
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => { setDeleteModalVisible(false); setStaffToDelete(null); }}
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

//       {/* ─── Status Confirmation Modal ────────────────────── */}
//       <Modal visible={statusModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>{statusTarget?.is_active ? "Block" : "Unblock"} Staff</Text>
//             <Text style={styles.modalMessage}>
//               Are you sure you want to {statusTarget?.is_active ? "block" : "unblock"} "{statusTarget?.full_name}"?
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => { setStatusModalVisible(false); setStatusTarget(null); }}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, statusTarget?.is_active ? styles.blockButton : styles.unblockButton]}
//                 onPress={confirmToggleStatus}
//               >
//                 <Text style={styles.deleteButtonText}>{statusTarget?.is_active ? "Block" : "Unblock"}</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Edit Modal ────────────────────────────────────── */}
//       <Modal visible={editModalVisible} transparent animationType="slide">
//         <View style={styles.editModalOverlay}>
//           <View style={styles.editModalContainer}>
//             <Text style={styles.editModalTitle}>Edit Staff Member</Text>
//             <ScrollView showsVerticalScrollIndicator={false}>
//               <TextInput
//                 style={styles.editInput}
//                 placeholder="Full Name"
//                 value={editForm.full_name}
//                 onChangeText={(v) => setEditForm({ ...editForm, full_name: v })}
//               />
//               <TextInput
//                 style={styles.editInput}
//                 placeholder="Email"
//                 value={editForm.email}
//                 onChangeText={(v) => setEditForm({ ...editForm, email: v })}
//                 keyboardType="email-address"
//               />
//               <TextInput
//                 style={styles.editInput}
//                 placeholder="Phone Number"
//                 value={editForm.phone_number}
//                 onChangeText={(v) => setEditForm({ ...editForm, phone_number: v })}
//                 keyboardType="phone-pad"
//               />
//               <TextInput
//                 style={styles.editInput}
//                 placeholder="Designation"
//                 value={editForm.designation}
//                 onChangeText={(v) => setEditForm({ ...editForm, designation: v })}
//               />
//               <TextInput
//                 style={styles.editInput}
//                 placeholder="Qualification"
//                 value={editForm.qualification}
//                 onChangeText={(v) => setEditForm({ ...editForm, qualification: v })}
//               />
//               <TextInput
//                 style={styles.editInput}
//                 placeholder="Gender"
//                 value={editForm.gender}
//                 onChangeText={(v) => setEditForm({ ...editForm, gender: v })}
//               />
//               <TextInput
//                 style={styles.editInput}
//                 placeholder="Appointment Date (YYYY-MM-DD)"
//                 value={editForm.appointment_date}
//                 onChangeText={(v) => setEditForm({ ...editForm, appointment_date: v })}
//               />
//               <TextInput
//                 style={[styles.editInput, styles.textArea]}
//                 placeholder="Current Address"
//                 value={editForm.current_address}
//                 onChangeText={(v) => setEditForm({ ...editForm, current_address: v })}
//                 multiline
//                 numberOfLines={3}
//               />
//               <TextInput
//                 style={[styles.editInput, styles.textArea]}
//                 placeholder="Permanent Address"
//                 value={editForm.permanent_address}
//                 onChangeText={(v) => setEditForm({ ...editForm, permanent_address: v })}
//                 multiline
//                 numberOfLines={3}
//               />
//             </ScrollView>
//             <View style={styles.editModalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => { setEditModalVisible(false); setEditingStaff(null); }}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.saveButton]}
//                 onPress={saveEdit}
//               >
//                 <Text style={styles.saveButtonText}>Save</Text>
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
//     paddingHorizontal: 20,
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
//   importButton: {
//     backgroundColor: "rgba(91,184,212,0.15)",
//     width: 40,
//     height: 40,
//     borderRadius: 10,
//     justifyContent: "center",
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#5BB8D4",
//   },

//   searchContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     marginHorizontal: 16,
//     marginTop: 14,
//     paddingHorizontal: 12,
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     height: 44,
//   },
//   searchIcon: {
//     marginRight: 8,
//   },
//   searchInput: {
//     flex: 1,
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
//     fontSize: 18,
//   },
//   infoContainer: {
//     flex: 1,
//   },
//   name: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   username: {
//     fontSize: 12,
//     color: "#64748B",
//     fontFamily: "monospace",
//   },
//   email: {
//     fontSize: 12,
//     color: "#64748B",
//     marginTop: 2,
//   },
//   chipContainer: {
//     alignItems: "flex-end",
//     gap: 4,
//   },
//   roleChip: {
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     borderRadius: 10,
//   },
//   roleChipText: {
//     fontSize: 10,
//     fontWeight: "700",
//   },
//   statusChip: {
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     borderRadius: 10,
//   },
//   statusChipText: {
//     fontSize: 10,
//     fontWeight: "700",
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
//     paddingHorizontal: 4,
//   },
//   actionText: {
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
//   deleteButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   blockButton: {
//     backgroundColor: "#C0381A",
//   },
//   unblockButton: {
//     backgroundColor: "#1A4A3A",
//   },

//   // Edit Modal
//   editModalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 16,
//   },
//   editModalContainer: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 20,
//     width: width - 32,
//     maxHeight: "80%",
//   },
//   editModalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 16,
//     textAlign: "center",
//   },
//   editInput: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 14,
//     marginBottom: 12,
//     backgroundColor: "#F8FAFC",
//     color: "#000",
//   },
//   textArea: {
//     height: 80,
//     textAlignVertical: "top",
//   },
//   editModalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 12,
//     marginTop: 8,
//   },
//   saveButton: {
//     backgroundColor: "#0C1A22",
//   },
//   saveButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
// });



// ============ ui fixed code excel point =============

// // screens/FacultyStaff/FacultyStaffScreen.js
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
//   ScrollView,
//   Dimensions,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { useFocusEffect } from "@react-navigation/native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { AuthContext } from "../../context/AuthContext";
// import { API_URL } from "@env";
// import DateTimePicker from "@react-native-community/datetimepicker";

// const { width } = Dimensions.get("window");
// const PAGE_SIZE = 10;

// // ─── Helpers ──────────────────────────────────────────────
// const getInitials = (name) => {
//   if (!name) return "?";
//   const parts = name.trim().split(" ");
//   if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
//   return parts[0][0].toUpperCase();
// };

// const roleLabel = (role, gender) => {
//   if (role === "TEACHER") return gender === "Female" ? "Asst. Teacher (F)" : "Asst. Teacher";
//   if (role === "ACCOUNTANT") return "Accountant";
//   return role?.replace(/_/g, " ") || "";
// };

// const roleColor = (role) => {
//   const map = {
//     ADMIN: { bg: "rgba(12,26,34,0.10)", text: "#0C1A22" },
//     HEAD_MASTER: { bg: "rgba(12,26,34,0.10)", text: "#0C1A22" },
//     VICE_PRINCIPAL: { bg: "rgba(211,47,47,0.10)", text: "#D32F2F" },
//     SUPERVISOR: { bg: "rgba(255,152,0,0.15)", text: "#E65100" },
//     OFFICE_ADMIN: { bg: "rgba(25,118,210,0.12)", text: "#1976D2" },
//     TEACHER: { bg: "rgba(91,184,212,0.15)", text: "#1B3A50" },
//     CLERK: { bg: "rgba(26,74,58,0.12)", text: "#1A4A3A" },
//     LIBRARIAN: { bg: "rgba(91,184,212,0.20)", text: "#3A95AF" },
//     ACCOUNTANT: { bg: "rgba(214,96,23,0.12)", text: "#C65C12" },
//     DEFAULT: { bg: "rgba(245,216,0,0.20)", text: "#7A6400" },
//   };
//   return map[role] || map.DEFAULT;
// };

// const getStaffRoleLabel = (role) => {
//   const map = {
//     ADMIN: "Admin",
//     HEAD_MASTER: "Head Master",
//     VICE_PRINCIPAL: "Vice Principal",
//     SUPERVISOR: "Supervisor",
//     OFFICE_ADMIN: "Office Admin",
//     CLERK: "Clerk",
//     ACCOUNTANT: "Accountant",
//     TEACHER: "Assistant Teacher",
//     LIBRARIAN: "Librarian",
//     LAB_ASSISTANT: "Lab Assistant",
//     GUARD: "Guard",
//     PEON: "Peon",
//   };
//   return map[role] || role;
// };

// // ─── Dropdown Field (copied from AddStaffScreen) ──────────
// const DropdownField = ({
//   label,
//   value,
//   options,
//   onSelect,
//   placeholder,
//   required,
//   multiSelect = false,
// }) => {
//   const [modalVisible, setModalVisible] = useState(false);
//   const [selectedValues, setSelectedValues] = useState(value || []);

//   // Sync internal state when value prop changes
//   useEffect(() => {
//     if (multiSelect) {
//       setSelectedValues(value || []);
//     }
//   }, [value, multiSelect]);

//   const handleSelect = (val) => {
//     if (multiSelect) {
//       const updated = selectedValues.includes(val)
//         ? selectedValues.filter((v) => v !== val)
//         : [...selectedValues, val];
//       setSelectedValues(updated);
//       onSelect(updated);
//     } else {
//       onSelect(val);
//       setModalVisible(false);
//     }
//   };

//   const displayValue = multiSelect
//     ? selectedValues.length
//       ? selectedValues.map((v) => options.find((o) => o.value === v)?.label || v).join(", ")
//       : placeholder
//     : options.find((o) => o.value === value)?.label || placeholder;

//   return (
//     <View style={styles.fieldContainer}>
//       <Text style={styles.fieldLabel}>
//         {label} {required && <Text style={styles.requiredStar}>*</Text>}
//       </Text>
//       <TouchableOpacity style={styles.dropdown} onPress={() => setModalVisible(true)}>
//         <Text
//           style={
//             value || (multiSelect && selectedValues.length)
//               ? styles.dropdownText
//               : styles.dropdownPlaceholder
//           }
//           numberOfLines={1}
//         >
//           {displayValue}
//         </Text>
//         <Ionicons name="chevron-down" size={20} color="#94A3B8" />
//       </TouchableOpacity>
//       <Modal visible={modalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>{label}</Text>
//             {multiSelect ? (
//               <View>
//                 {options.map((opt) => (
//                   <TouchableOpacity
//                     key={opt.value}
//                     style={styles.modalItem}
//                     onPress={() => handleSelect(opt.value)}
//                   >
//                     <View style={styles.checkboxRow}>
//                       <View
//                         style={[
//                           styles.checkbox,
//                           selectedValues.includes(opt.value) && styles.checkboxChecked,
//                         ]}
//                       >
//                         {selectedValues.includes(opt.value) && (
//                           <Ionicons name="checkmark" size={14} color="#fff" />
//                         )}
//                       </View>
//                       <Text style={styles.modalItemText}>{opt.label}</Text>
//                     </View>
//                   </TouchableOpacity>
//                 ))}
//                 <TouchableOpacity
//                   style={styles.modalCancel}
//                   onPress={() => setModalVisible(false)}
//                 >
//                   <Text style={styles.modalCancelText}>Done</Text>
//                 </TouchableOpacity>
//               </View>
//             ) : (
//               <ScrollView style={{ maxHeight: 300 }} showsVerticalScrollIndicator>
//                 {options.map((opt) => (
//                   <TouchableOpacity
//                     key={opt.value}
//                     style={styles.modalItem}
//                     onPress={() => handleSelect(opt.value)}
//                   >
//                     <Text style={styles.modalItemText}>{opt.label}</Text>
//                     {opt.value === value && (
//                       <Ionicons name="checkmark" size={20} color="#0C1A22" />
//                     )}
//                   </TouchableOpacity>
//                 ))}
//               </ScrollView>
//             )}
//             {!multiSelect && (
//               <TouchableOpacity
//                 style={styles.modalCancel}
//                 onPress={() => setModalVisible(false)}
//               >
//                 <Text style={styles.modalCancelText}>Cancel</Text>
//               </TouchableOpacity>
//             )}
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// };

// // ─── Date Field ──────────────────────────────────────────
// const DateField = ({ label, value, onChange, required }) => {
//   const [showPicker, setShowPicker] = useState(false);
//   const [tempDate, setTempDate] = useState(value ? new Date(value) : new Date());

//   return (
//     <View style={styles.fieldContainer}>
//       <Text style={styles.fieldLabel}>
//         {label} {required && <Text style={styles.requiredStar}>*</Text>}
//       </Text>
//       <TouchableOpacity style={styles.dropdown} onPress={() => setShowPicker(true)}>
//         <Text style={value ? styles.dropdownText : styles.dropdownPlaceholder}>
//           {value || "dd/mm/yyyy"}
//         </Text>
//         <Ionicons name="calendar" size={20} color="#94A3B8" />
//       </TouchableOpacity>
//       {showPicker && (
//         <DateTimePicker
//           value={tempDate}
//           mode="date"
//           display="default"
//           onChange={(event, selectedDate) => {
//             setShowPicker(false);
//             if (selectedDate) {
//               const dateStr = selectedDate.toISOString().split("T")[0];
//               onChange(dateStr);
//             }
//           }}
//         />
//       )}
//     </View>
//   );
// };

// // ─── Main Component ──────────────────────────────────────
// export default function FacultyStaffScreen({ navigation, route }) {
//   const { userData } = useContext(AuthContext);
//   const currentUserId = userData?.user_id;
//   const currentRole = userData?.role || "ADMIN";
//   const canEdit = userData?.canEdit || false;
//   const canDelete = userData?.canDelete || false;
//   const isAdmin = currentRole === "ADMIN";
//   const isClerk = currentRole === "CLERK";

//   const schoolId = route.params?.schoolId || null;

//   // ─── State ──────────────────────────────────────────────
//   const [staff, setStaff] = useState([]);
//   const [filteredStaff, setFilteredStaff] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [search, setSearch] = useState("");
//   const [page, setPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);

//   // Modal states
//   const [deleteModalVisible, setDeleteModalVisible] = useState(false);
//   const [staffToDelete, setStaffToDelete] = useState(null);
//   const [statusModalVisible, setStatusModalVisible] = useState(false);
//   const [statusTarget, setStatusTarget] = useState(null);

//   // Edit modal
//   const [editModalVisible, setEditModalVisible] = useState(false);
//   const [editingStaffId, setEditingStaffId] = useState(null);
//   const [editLoading, setEditLoading] = useState(false);
//   const [editForm, setEditForm] = useState({});
//   const [editSubjects, setEditSubjects] = useState([]);
//   const [editNewSubjectName, setEditNewSubjectName] = useState("");
//   const [editAssignedSchools, setEditAssignedSchools] = useState([]);
//   const [editSubjectOptions, setEditSubjectOptions] = useState([]);
//   const [schools, setSchools] = useState([]);

//   // ─── Fetch Staff ─────────────────────────────────────────
//   const fetchStaff = useCallback(async () => {
//     setLoading(true);
//     try {
//       const url = schoolId ? `${API_URL}/staff?school_id=${schoolId}` : `${API_URL}/staff`;
//       const response = await fetch(url);
//       const data = await response.json();
//       setStaff(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load staff.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [schoolId]);

//   const fetchSchools = useCallback(async () => {
//     try {
//       const res = await fetch(`${API_URL}/schools`);
//       const data = await res.json();
//       setSchools(Array.isArray(data) ? data : []);
//     } catch (error) {
//       console.error("Failed to fetch schools:", error);
//     }
//   }, []);

//   const fetchSubjectOptions = useCallback(async () => {
//     try {
//       const res = await fetch(`${API_URL}/staff/subjects`);
//       const data = await res.json();
//       setEditSubjectOptions(Array.isArray(data) ? data : []);
//     } catch (error) {
//       console.error("Failed to fetch subjects:", error);
//     }
//   }, []);

//   useFocusEffect(
//     useCallback(() => {
//       fetchStaff();
//       fetchSchools();
//       fetchSubjectOptions();
//     }, [fetchStaff, fetchSchools, fetchSubjectOptions])
//   );

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchStaff();
//   };

//   // ─── Filter and Paginate ─────────────────────────────────
//   useEffect(() => {
//     let filtered = staff;
//     if (search.trim()) {
//       const q = search.toLowerCase().trim();
//       filtered = filtered.filter(
//         (s) =>
//           (s.full_name && s.full_name.toLowerCase().includes(q)) ||
//           (s.username && s.username.toLowerCase().includes(q)) ||
//           (s.email && s.email.toLowerCase().includes(q)) ||
//           (s.role && s.role.toLowerCase().includes(q))
//       );
//     }
//     const total = filtered.length;
//     const pages = Math.ceil(total / PAGE_SIZE);
//     setTotalPages(pages);
//     if (page > pages) setPage(1);
//     const start = (page - 1) * PAGE_SIZE;
//     const end = start + PAGE_SIZE;
//     setFilteredStaff(filtered.slice(start, end));
//   }, [staff, search, page]);

//   // ─── Edit Handlers ──────────────────────────────────────
//   const handleEdit = async (staffMember) => {
//     if (!canEdit && !isAdmin) {
//       Alert.alert("Permission", "You do not have permission to edit.");
//       return;
//     }

//     // Fetch full staff details (including subjects and schools)
//     setEditLoading(true);
//     try {
//       const response = await fetch(`${API_URL}/staff/${staffMember.user_id}`);
//       if (!response.ok) throw new Error("Failed to fetch staff details");
//       const fullData = await response.json();

//       // Populate form fields
//       setEditForm({
//         full_name: fullData.full_name || "",
//         email: fullData.email || "",
//         phone_number: fullData.phone_number || "",
//         role: fullData.role || "CLERK",
//         gender: fullData.gender || "",
//         designation: fullData.designation || "",
//         qualification: fullData.qualification || "",
//         appointment_date: fullData.appointment_date || "",
//         current_address: fullData.current_address || "",
//         permanent_address: fullData.permanent_address || "",
//         marital_status: fullData.marital_status || "",
//         aadhar_card: fullData.aadhar_card || "",
//         pan_number: fullData.pan_number || "",
//         alternate_number: fullData.alternate_number || "",
//         emergency_contacts: fullData.emergency_contacts || "",
//         teacher_type: fullData.teacher_type || "",
//       });

//       // Subjects (if teacher)
//       const subjects = fullData.subjects || [];
//       setEditSubjects(subjects.map(s => ({
//         subject_id: s.subject_id,
//         subject_name: s.subject_name,
//         isNew: false,
//       })));

//       // Assigned schools
//       const assigned = fullData.schools || [];
//       setEditAssignedSchools(assigned.map(s => s.school_id));

//       setEditingStaffId(staffMember.user_id);
//       setEditModalVisible(true);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load staff details for editing.");
//     } finally {
//       setEditLoading(false);
//     }
//   };

//   const handleEditSubjectAdd = () => {
//     const trimmed = editNewSubjectName.trim();
//     if (!trimmed) return;
//     const existing = editSubjectOptions.find(
//       (s) => s.subject_name.toLowerCase() === trimmed.toLowerCase()
//     );
//     setEditSubjects([
//       ...editSubjects,
//       existing ? { subject_id: existing.subject_id, subject_name: existing.subject_name, isNew: false }
//                : { subject_name: trimmed, isNew: true },
//     ]);
//     setEditNewSubjectName("");
//   };

//   const handleEditSubjectRemove = (index) => {
//     setEditSubjects(editSubjects.filter((_, i) => i !== index));
//   };

//   const handleEditSubjectUpdate = (index, value) => {
//     setEditSubjects(
//       editSubjects.map((item, i) =>
//         i === index ? { ...item, subject_name: value, isNew: true } : item
//       )
//     );
//   };

//   const saveEdit = async () => {
//     // Prepare payload (same as AddStaff step 1)
//     const payload = {
//       full_name: editForm.full_name,
//       email: editForm.email,
//       role: editForm.role,
//       phone_number: editForm.phone_number || null,
//       aadhar_card: editForm.aadhar_card || null,
//       pan_number: editForm.pan_number || null,
//       designation: editForm.designation || null,
//       marital_status: editForm.marital_status || null,
//       appointment_date: editForm.appointment_date || null,
//       current_address: editForm.current_address || null,
//       permanent_address: editForm.permanent_address || null,
//       alternate_number: editForm.alternate_number || null,
//       emergency_contacts: editForm.emergency_contacts || null,
//       gender: editForm.gender || null,
//       teacher_type: editForm.teacher_type || null,
//       qualification: editForm.qualification || null,
//       school_ids: editAssignedSchools,
//       subject_ids: editSubjects.filter((s) => s.subject_id && !s.isNew).map((s) => s.subject_id),
//       new_subjects: editSubjects.filter((s) => s.isNew).map((s) => s.subject_name),
//     };

//     setEditLoading(true);
//     try {
//       const response = await fetch(`${API_URL}/staff/${editingStaffId}`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });

//       const data = await response.json();
//       if (!response.ok) {
//         throw new Error(data.message || "Failed to update staff");
//       }

//       Alert.alert("Success", "Staff member updated.");
//       setEditModalVisible(false);
//       setEditingStaffId(null);
//       fetchStaff(); // refresh list
//     } catch (error) {
//       Alert.alert("Error", error.message || "Failed to update staff.");
//     } finally {
//       setEditLoading(false);
//     }
//   };

//   // ─── Other Handlers ──────────────────────────────────────
//   const handleView = (id) => {
//     navigation.navigate("ViewStaff", { staffId: id, schoolId });
//   };

//   const handleToggleStatus = (staffMember) => {
//     if (!isAdmin) {
//       Alert.alert("Permission", "Only admins can block/unblock.");
//       return;
//     }
//     if (staffMember.user_id === currentUserId) {
//       Alert.alert("Self‑action", "You cannot block yourself.");
//       return;
//     }
//     setStatusTarget(staffMember);
//     setStatusModalVisible(true);
//   };

//   const confirmToggleStatus = async () => {
//     if (!statusTarget) return;
//     const newStatus = !statusTarget.is_active;
//     try {
//       const response = await fetch(`${API_URL}/staff/${statusTarget.user_id}/status`, {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ is_active: newStatus }),
//       });
//       if (!response.ok) throw new Error("Failed to toggle status");
//       Alert.alert("Success", `Staff ${newStatus ? "unblocked" : "blocked"} successfully.`);
//       setStatusModalVisible(false);
//       setStatusTarget(null);
//       fetchStaff();
//     } catch (error) {
//       Alert.alert("Error", "Failed to update status.");
//     }
//   };

//   const handleDelete = (staffMember) => {
//     if (!canDelete && !isAdmin) {
//       Alert.alert("Permission", "You do not have permission to delete.");
//       return;
//     }
//     if (staffMember.user_id === currentUserId) {
//       Alert.alert("Self‑action", "You cannot delete yourself.");
//       return;
//     }
//     setStaffToDelete(staffMember);
//     setDeleteModalVisible(true);
//   };

//   const confirmDelete = async () => {
//     if (!staffToDelete) return;
//     try {
//       const response = await fetch(`${API_URL}/staff/${staffToDelete.user_id}`, {
//         method: "DELETE",
//       });
//       if (!response.ok) throw new Error("Delete failed");
//       Alert.alert("Success", "Staff deleted.");
//       setDeleteModalVisible(false);
//       setStaffToDelete(null);
//       fetchStaff();
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete staff.");
//     }
//   };

//   // ─── Render Item ─────────────────────────────────────────
//   const renderItem = ({ item }) => {
//     const rc = roleColor(item.role);
//     const isActive = item.is_active;
//     const isSelf = item.user_id === currentUserId;

//     const canEditThis = (canEdit || isAdmin);
//     const canDeleteThis = (canDelete || isAdmin) && !isSelf;
//     const canBlockThis = isAdmin && !isSelf;

//     return (
//       <View style={styles.card}>
//         <View style={styles.cardHeader}>
//           <View style={styles.avatarContainer}>
//             <View style={styles.avatar}>
//               <Text style={styles.avatarText}>{getInitials(item.full_name)}</Text>
//             </View>
//           </View>
//           <View style={styles.infoContainer}>
//             <Text style={styles.name}>{item.full_name}</Text>
//             <Text style={styles.username}>@{item.username || "N/A"}</Text>
//             <Text style={styles.email}>{item.email}</Text>
//           </View>
//           <View style={styles.chipContainer}>
//             <View style={[styles.roleChip, { backgroundColor: rc.bg }]}>
//               <Text style={[styles.roleChipText, { color: rc.text }]}>
//                 {roleLabel(item.role, item.gender)}
//               </Text>
//             </View>
//             <View style={[styles.statusChip, { backgroundColor: isActive ? "rgba(26,74,58,0.12)" : "rgba(12,26,34,0.07)" }]}>
//               <Text style={[styles.statusChipText, { color: isActive ? "#1A4A3A" : "#475569" }]}>
//                 {isActive ? "Active" : "Inactive"}
//               </Text>
//             </View>
//           </View>
//         </View>

//         <View style={styles.actionRow}>
//           <TouchableOpacity style={styles.actionButton} onPress={() => handleView(item.user_id)}>
//             <Ionicons name="eye-outline" size={18} color="#3A95AF" />
//             <Text style={[styles.actionText, { color: "#3A95AF" }]}>View</Text>
//           </TouchableOpacity>

//           {canEditThis && (
//             <TouchableOpacity style={styles.actionButton} onPress={() => handleEdit(item)}>
//               <Ionicons name="create-outline" size={18} color="#1B3A50" />
//               <Text style={[styles.actionText, { color: "#1B3A50" }]}>Edit</Text>
//             </TouchableOpacity>
//           )}

//           {canBlockThis && (
//             <TouchableOpacity style={styles.actionButton} onPress={() => handleToggleStatus(item)}>
//               <Ionicons
//                 name={isActive ? "ban-outline" : "checkmark-circle-outline"}
//                 size={18}
//                 color={isActive ? "#C0381A" : "#1A4A3A"}
//               />
//               <Text style={[styles.actionText, { color: isActive ? "#C0381A" : "#1A4A3A" }]}>
//                 {isActive ? "Block" : "Unblock"}
//               </Text>
//             </TouchableOpacity>
//           )}

//           {canDeleteThis && (
//             <TouchableOpacity style={styles.actionButton} onPress={() => handleDelete(item)}>
//               <Ionicons name="trash-outline" size={18} color="#C0381A" />
//               <Text style={[styles.actionText, { color: "#C0381A" }]}>Delete</Text>
//             </TouchableOpacity>
//           )}
//         </View>
//       </View>
//     );
//   };

//   // ─── Render ─────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0C1A22" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading staff...</Text>
//       </SafeAreaView>
//     );
//   }

//   // --- Options for dropdowns ---
//   const roleOptions = [
//     "ADMIN", "HEAD_MASTER", "VICE_PRINCIPAL", "SUPERVISOR",
//     "OFFICE_ADMIN", "CLERK", "ACCOUNTANT", "TEACHER",
//     "LIBRARIAN", "LAB_ASSISTANT", "GUARD", "PEON"
//   ].map(r => ({ value: r, label: getStaffRoleLabel(r) }));

//   const maritalStatusOptions = [
//     { value: "Single", label: "Single" },
//     { value: "Married", label: "Married" },
//     { value: "Divorced", label: "Divorced" },
//     { value: "Widowed", label: "Widowed" },
//   ];

//   const genderOptions = [
//     { value: "Male", label: "Male" },
//     { value: "Female", label: "Female" },
//     { value: "Other", label: "Other" },
//   ];

//   const teacherTypeOptions = [
//     { value: "teaching", label: "Teaching" },
//     { value: "non-teaching", label: "Non-Teaching" },
//   ];

//   const schoolOptions = schools.map((s) => ({
//     value: s.school_id,
//     label: s.name,
//   }));

//   const subjectOptionsForPicker = editSubjectOptions.map((s) => ({
//     value: s.subject_id,
//     label: s.subject_name,
//   }));

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         <View style={styles.headerLeft}>
//           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={26} color="#111827" />
//           </TouchableOpacity>
//           <View style={styles.headerIcon}>
//             <Ionicons name="people" size={22} color="#fff" />
//           </View>
//           <View>
//             <Text style={styles.headerTitle}>Staff Management</Text>
//             <Text style={styles.headerSub}>{filteredStaff.length} records found</Text>
//           </View>
//         </View>
//         {!isClerk && (
//           <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
//             <TouchableOpacity style={styles.importButton} onPress={() => navigation.navigate("BulkImportStaff", { schoolId })}>
//               <Ionicons name="cloud-upload-outline" size={20} color="#0C1A22" />
//             </TouchableOpacity>
//             <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate("AddStaff", { schoolId })}>
//               <Ionicons name="add" size={22} color="#fff" />
//             </TouchableOpacity>
//           </View>
//         )}
//       </View>

//       {/* Search */}
//       <View style={styles.searchContainer}>
//         <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
//         <TextInput
//           style={styles.searchInput}
//           placeholder="Search staff..."
//           value={search}
//           onChangeText={setSearch}
//           placeholderTextColor="#9ca3af"
//         />
//       </View>

//       {/* List */}
//       <FlatList
//         data={filteredStaff}
//         keyExtractor={(item) => String(item.user_id)}
//         renderItem={renderItem}
//         contentContainerStyle={styles.listContent}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         showsVerticalScrollIndicator={false}
//         ListEmptyComponent={
//           <View style={styles.emptyState}>
//             <Ionicons name="people-outline" size={48} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No staff found</Text>
//             <Text style={styles.emptySub}>Try adjusting your search.</Text>
//           </View>
//         }
//       />

//       {/* Pagination */}
//       {totalPages > 1 && (
//         <View style={styles.pagination}>
//           <TouchableOpacity
//             style={[styles.pageButton, page === 1 && styles.pageButtonDisabled]}
//             onPress={() => setPage(Math.max(1, page - 1))}
//             disabled={page === 1}
//           >
//             <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
//           </TouchableOpacity>
//           <Text style={styles.pageText}>{page} / {totalPages}</Text>
//           <TouchableOpacity
//             style={[styles.pageButton, page === totalPages && styles.pageButtonDisabled]}
//             onPress={() => setPage(Math.min(totalPages, page + 1))}
//             disabled={page === totalPages}
//           >
//             <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
//           </TouchableOpacity>
//         </View>
//       )}

//       {/* ─── Delete Confirmation ────────────────────── */}
//       <Modal visible={deleteModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Delete Staff</Text>
//             <Text style={styles.modalMessage}>
//               Are you sure you want to delete "{staffToDelete?.full_name}"? This cannot be undone.
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => { setDeleteModalVisible(false); setStaffToDelete(null); }}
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

//       {/* ─── Status Confirmation ────────────────────── */}
//       <Modal visible={statusModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>{statusTarget?.is_active ? "Block" : "Unblock"} Staff</Text>
//             <Text style={styles.modalMessage}>
//               Are you sure you want to {statusTarget?.is_active ? "block" : "unblock"} "{statusTarget?.full_name}"?
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => { setStatusModalVisible(false); setStatusTarget(null); }}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, statusTarget?.is_active ? styles.blockButton : styles.unblockButton]}
//                 onPress={confirmToggleStatus}
//               >
//                 <Text style={styles.deleteButtonText}>{statusTarget?.is_active ? "Block" : "Unblock"}</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Edit Staff Modal ────────────────────────────────────── */}
//       <Modal visible={editModalVisible} transparent animationType="slide">
//         <View style={styles.editModalOverlay}>
//           <View style={styles.editModalContainer}>
//             <View style={styles.editModalHeader}>
//               <Text style={styles.editModalTitle}>Edit Staff Member</Text>
//               <TouchableOpacity onPress={() => setEditModalVisible(false)}>
//                 <Ionicons name="close" size={24} color="#64748B" />
//               </TouchableOpacity>
//             </View>

//             {editLoading ? (
//               <ActivityIndicator size="large" color="#0C1A22" style={{ marginVertical: 40 }} />
//             ) : (
//               <ScrollView showsVerticalScrollIndicator={false}>
//                 {/* Role */}
//                 <DropdownField
//                   label="Role"
//                   value={editForm.role}
//                   options={roleOptions}
//                   onSelect={(v) => setEditForm({ ...editForm, role: v })}
//                   placeholder="Select role"
//                   required
//                 />

//                 {/* Assigned Schools (for applicable roles) */}
//                 {["HEAD_MASTER", "VICE_PRINCIPAL", "SUPERVISOR", "OFFICE_ADMIN", "CLERK", "LIBRARIAN", "ACCOUNTANT", "TEACHER", "LAB_ASSISTANT"].includes(editForm.role) && (
//                   <DropdownField
//                     label="Assigned Schools"
//                     value={editAssignedSchools}
//                     options={schoolOptions}
//                     onSelect={(v) => setEditAssignedSchools(v)}
//                     placeholder="Select schools"
//                     multiSelect
//                     required
//                   />
//                 )}

//                 {/* Teacher-specific fields */}
//                 {["TEACHER", "VICE_PRINCIPAL", "SUPERVISOR", "HEAD_MASTER", "ADMIN"].includes(editForm.role) && (
//                   <>
//                     <DropdownField
//                       label="Assistant Teacher Type"
//                       value={editForm.teacher_type}
//                       options={teacherTypeOptions}
//                       onSelect={(v) => setEditForm({ ...editForm, teacher_type: v })}
//                       placeholder="Select type"
//                       required
//                     />
//                     <View style={styles.fieldContainer}>
//                       <Text style={styles.fieldLabel}>Qualification</Text>
//                       <TextInput
//                         style={styles.input}
//                         value={editForm.qualification}
//                         onChangeText={(v) => setEditForm({ ...editForm, qualification: v })}
//                         placeholder="Enter qualification"
//                       />
//                     </View>

//                     <View style={styles.fieldContainer}>
//                       <Text style={styles.fieldLabel}>Subjects</Text>
//                       {editSubjects.map((s, i) => (
//                         <View key={i} style={styles.subjectRow}>
//                           <TextInput
//                             style={[styles.input, styles.subjectInput]}
//                             value={s.subject_name}
//                             onChangeText={(v) => handleEditSubjectUpdate(i, v)}
//                             placeholder={`Subject ${i + 1}`}
//                           />
//                           <TouchableOpacity
//                             style={styles.removeSubjectButton}
//                             onPress={() => handleEditSubjectRemove(i)}
//                           >
//                             <Ionicons name="close" size={20} color="#C0381A" />
//                           </TouchableOpacity>
//                         </View>
//                       ))}
//                       {editSubjects.length === 0 && (
//                         <View style={styles.subjectRow}>
//                           <TextInput
//                             style={[styles.input, styles.subjectInput]}
//                             value={editNewSubjectName}
//                             onChangeText={setEditNewSubjectName}
//                             placeholder="Subject 1"
//                             onSubmitEditing={handleEditSubjectAdd}
//                             returnKeyType="done"
//                           />
//                           <TouchableOpacity
//                             style={styles.addSubjectButton}
//                             onPress={handleEditSubjectAdd}
//                           >
//                             <Ionicons name="add" size={20} color="#fff" />
//                           </TouchableOpacity>
//                         </View>
//                       )}
//                       {editSubjects.length > 0 && (
//                         <TouchableOpacity
//                           style={styles.addAnotherSubject}
//                           onPress={() =>
//                             setEditSubjects([
//                               ...editSubjects,
//                               { subject_name: "", isNew: true },
//                             ])
//                           }
//                         >
//                           <Ionicons name="add" size={16} color="#5BB8D4" />
//                           <Text style={styles.addAnotherSubjectText}>Add another subject</Text>
//                         </TouchableOpacity>
//                       )}
//                     </View>
//                   </>
//                 )}

//                 {/* Personal details */}
//                 <View style={styles.fieldContainer}>
//                   <Text style={styles.fieldLabel}>Full Name *</Text>
//                   <TextInput
//                     style={styles.input}
//                     value={editForm.full_name}
//                     onChangeText={(v) => setEditForm({ ...editForm, full_name: v })}
//                     placeholder="Enter full name"
//                   />
//                 </View>

//                 <View style={styles.fieldContainer}>
//                   <Text style={styles.fieldLabel}>Email Address *</Text>
//                   <TextInput
//                     style={styles.input}
//                     value={editForm.email}
//                     onChangeText={(v) => setEditForm({ ...editForm, email: v })}
//                     placeholder="Enter email"
//                     keyboardType="email-address"
//                   />
//                 </View>

//                 <View style={styles.fieldContainer}>
//                   <Text style={styles.fieldLabel}>Phone Number</Text>
//                   <TextInput
//                     style={styles.input}
//                     value={editForm.phone_number}
//                     onChangeText={(v) => setEditForm({ ...editForm, phone_number: v })}
//                     placeholder="10-digit phone number"
//                     keyboardType="phone-pad"
//                     maxLength={10}
//                   />
//                 </View>

//                 <View style={styles.fieldContainer}>
//                   <Text style={styles.fieldLabel}>Aadhar Card Number</Text>
//                   <TextInput
//                     style={styles.input}
//                     value={editForm.aadhar_card}
//                     onChangeText={(v) => setEditForm({ ...editForm, aadhar_card: v.replace(/\D/g, '').slice(0, 12) })}
//                     placeholder="12-digit Aadhar number"
//                     keyboardType="numeric"
//                     maxLength={12}
//                   />
//                 </View>

//                 <View style={styles.fieldContainer}>
//                   <Text style={styles.fieldLabel}>PAN Number</Text>
//                   <TextInput
//                     style={styles.input}
//                     value={editForm.pan_number}
//                     onChangeText={(v) => setEditForm({ ...editForm, pan_number: v.toUpperCase() })}
//                     placeholder="e.g., ABCDE1234F"
//                     maxLength={10}
//                   />
//                 </View>

//                 <View style={styles.fieldContainer}>
//                   <Text style={styles.fieldLabel}>Designation</Text>
//                   <TextInput
//                     style={styles.input}
//                     value={editForm.designation}
//                     onChangeText={(v) => setEditForm({ ...editForm, designation: v })}
//                     placeholder="Enter designation"
//                   />
//                 </View>

//                 <DropdownField
//                   label="Marital Status"
//                   value={editForm.marital_status}
//                   options={maritalStatusOptions}
//                   onSelect={(v) => setEditForm({ ...editForm, marital_status: v })}
//                   placeholder="Select marital status"
//                 />

//                 <DateField
//                   label="Appointment Date"
//                   value={editForm.appointment_date}
//                   onChange={(v) => setEditForm({ ...editForm, appointment_date: v })}
//                 />

//                 <View style={styles.fieldContainer}>
//                   <Text style={styles.fieldLabel}>Current Address</Text>
//                   <TextInput
//                     style={[styles.input, styles.textArea]}
//                     value={editForm.current_address}
//                     onChangeText={(v) => setEditForm({ ...editForm, current_address: v })}
//                     placeholder="Enter current address"
//                     multiline
//                     numberOfLines={2}
//                   />
//                 </View>

//                 <View style={styles.fieldContainer}>
//                   <Text style={styles.fieldLabel}>Permanent Address</Text>
//                   <TextInput
//                     style={[styles.input, styles.textArea]}
//                     value={editForm.permanent_address}
//                     onChangeText={(v) => setEditForm({ ...editForm, permanent_address: v })}
//                     placeholder="Enter permanent address"
//                     multiline
//                     numberOfLines={2}
//                   />
//                 </View>

//                 <View style={styles.fieldContainer}>
//                   <Text style={styles.fieldLabel}>Alternate Number</Text>
//                   <TextInput
//                     style={styles.input}
//                     value={editForm.alternate_number}
//                     onChangeText={(v) => setEditForm({ ...editForm, alternate_number: v.replace(/\D/g, '').slice(0, 10) })}
//                     placeholder="10-digit alternate number"
//                     keyboardType="phone-pad"
//                     maxLength={10}
//                   />
//                 </View>

//                 <View style={styles.fieldContainer}>
//                   <Text style={styles.fieldLabel}>Emergency Contacts</Text>
//                   <TextInput
//                     style={styles.input}
//                     value={editForm.emergency_contacts}
//                     onChangeText={(v) => setEditForm({ ...editForm, emergency_contacts: v })}
//                     placeholder="Comma separated, e.g. 9876543210, 9876543211"
//                   />
//                 </View>

//                 <DropdownField
//                   label="Gender"
//                   value={editForm.gender}
//                   options={genderOptions}
//                   onSelect={(v) => setEditForm({ ...editForm, gender: v })}
//                   placeholder="Select gender"
//                 />

//                 <View style={styles.editModalActions}>
//                   <TouchableOpacity
//                     style={[styles.modalButton, styles.cancelButton]}
//                     onPress={() => setEditModalVisible(false)}
//                   >
//                     <Text style={styles.cancelButtonText}>Cancel</Text>
//                   </TouchableOpacity>
//                   <TouchableOpacity
//                     style={[styles.modalButton, styles.saveButton]}
//                     onPress={saveEdit}
//                     disabled={editLoading}
//                   >
//                     {editLoading ? (
//                       <ActivityIndicator size="small" color="#fff" />
//                     ) : (
//                       <Text style={styles.saveButtonText}>Save</Text>
//                     )}
//                   </TouchableOpacity>
//                 </View>
//               </ScrollView>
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
//     backgroundColor: "#f4f7fb",
//   },
//   center: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     paddingHorizontal: 20,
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
//   importButton: {
//     backgroundColor: "rgba(91,184,212,0.15)",
//     width: 40,
//     height: 40,
//     borderRadius: 10,
//     justifyContent: "center",
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#5BB8D4",
//   },
//   searchContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     marginHorizontal: 16,
//     marginTop: 14,
//     paddingHorizontal: 12,
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     height: 44,
//   },
//   searchIcon: {
//     marginRight: 8,
//   },
//   searchInput: {
//     flex: 1,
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
//     fontSize: 18,
//   },
//   infoContainer: {
//     flex: 1,
//   },
//   name: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   username: {
//     fontSize: 12,
//     color: "#64748B",
//     fontFamily: "monospace",
//   },
//   email: {
//     fontSize: 12,
//     color: "#64748B",
//     marginTop: 2,
//   },
//   chipContainer: {
//     alignItems: "flex-end",
//     gap: 4,
//   },
//   roleChip: {
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     borderRadius: 10,
//   },
//   roleChipText: {
//     fontSize: 10,
//     fontWeight: "700",
//   },
//   statusChip: {
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     borderRadius: 10,
//   },
//   statusChipText: {
//     fontSize: 10,
//     fontWeight: "700",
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
//     paddingHorizontal: 4,
//   },
//   actionText: {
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

//   // Modals (shared)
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
//   deleteButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   blockButton: {
//     backgroundColor: "#C0381A",
//   },
//   unblockButton: {
//     backgroundColor: "#1A4A3A",
//   },

//   // Edit Modal
//   editModalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 16,
//   },
//   editModalContainer: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 20,
//     width: width - 32,
//     maxHeight: "90%",
//   },
//   editModalHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 16,
//   },
//   editModalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   editModalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 12,
//     marginTop: 16,
//     paddingBottom: 10,
//   },
//   saveButton: {
//     backgroundColor: "#0C1A22",
//   },
//   saveButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },

//   // Form fields (reused from AddStaffScreen)
//   fieldContainer: {
//     marginBottom: 16,
//   },
//   fieldLabel: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#1e293b",
//     marginBottom: 4,
//   },
//   requiredStar: {
//     color: "#EF4444",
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
//     height: 60,
//     textAlignVertical: "top",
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
//   dropdownText: {
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   dropdownPlaceholder: {
//     fontSize: 14,
//     color: "#94A3B8",
//   },
//   modalContent: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 20,
//     width: width - 40,
//     maxHeight: "70%",
//   },
//   modalItem: {
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//   },
//   modalItemText: {
//     fontSize: 16,
//     color: "#0C1A22",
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
//   checkboxRow: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   checkbox: {
//     width: 22,
//     height: 22,
//     borderRadius: 4,
//     borderWidth: 2,
//     borderColor: "#CBD5E1",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 10,
//   },
//   checkboxChecked: {
//     backgroundColor: "#0C1A22",
//     borderColor: "#0C1A22",
//   },
//   subjectRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 8,
//   },
//   subjectInput: {
//     flex: 1,
//     marginRight: 8,
//   },
//   removeSubjectButton: {
//     padding: 8,
//   },
//   addSubjectButton: {
//     backgroundColor: "#0C1A22",
//     padding: 10,
//     borderRadius: 8,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   addAnotherSubject: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginTop: 4,
//   },
//   addAnotherSubjectText: {
//     color: "#5BB8D4",
//     fontSize: 14,
//     fontWeight: "600",
//     marginLeft: 4,
//   },
// });

// ============ ui fixed code excel point =============



// screens/FacultyStaff/FacultyStaffScreen.js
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
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";
import DateTimePicker from "@react-native-community/datetimepicker";

const { width } = Dimensions.get("window");
const PAGE_SIZE = 10;

// ─── Helpers ──────────────────────────────────────────────
const getInitials = (name) => {
  if (!name) return "?";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return parts[0][0].toUpperCase();
};

const roleLabel = (role, gender) => {
  if (role === "TEACHER") return gender === "Female" ? "Asst. Teacher (F)" : "Asst. Teacher";
  if (role === "ACCOUNTANT") return "Accountant";
  return role?.replace(/_/g, " ") || "";
};

const roleColor = (role) => {
  const map = {
    ADMIN: { bg: "rgba(12,26,34,0.10)", text: "#0C1A22" },
    HEAD_MASTER: { bg: "rgba(12,26,34,0.10)", text: "#0C1A22" },
    VICE_PRINCIPAL: { bg: "rgba(211,47,47,0.10)", text: "#D32F2F" },
    SUPERVISOR: { bg: "rgba(255,152,0,0.15)", text: "#E65100" },
    OFFICE_ADMIN: { bg: "rgba(25,118,210,0.12)", text: "#1976D2" },
    TEACHER: { bg: "rgba(91,184,212,0.15)", text: "#1B3A50" },
    CLERK: { bg: "rgba(26,74,58,0.12)", text: "#1A4A3A" },
    LIBRARIAN: { bg: "rgba(91,184,212,0.20)", text: "#3A95AF" },
    ACCOUNTANT: { bg: "rgba(214,96,23,0.12)", text: "#C65C12" },
    DEFAULT: { bg: "rgba(245,216,0,0.20)", text: "#7A6400" },
  };
  return map[role] || map.DEFAULT;
};

const getStaffRoleLabel = (role) => {
  const map = {
    ADMIN: "Admin",
    HEAD_MASTER: "Head Master",
    VICE_PRINCIPAL: "Vice Principal",
    SUPERVISOR: "Supervisor",
    OFFICE_ADMIN: "Office Admin",
    CLERK: "Clerk",
    ACCOUNTANT: "Accountant",
    TEACHER: "Assistant Teacher",
    LIBRARIAN: "Librarian",
    LAB_ASSISTANT: "Lab Assistant",
    GUARD: "Guard",
    PEON: "Peon",
  };
  return map[role] || role;
};

// ─── Dropdown Field (copied from AddStaffScreen) ──────────
const DropdownField = ({
  label,
  value,
  options,
  onSelect,
  placeholder,
  required,
  multiSelect = false,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedValues, setSelectedValues] = useState(value || []);

  // Sync internal state when value prop changes
  useEffect(() => {
    if (multiSelect) {
      setSelectedValues(value || []);
    }
  }, [value, multiSelect]);

  const handleSelect = (val) => {
    if (multiSelect) {
      const updated = selectedValues.includes(val)
        ? selectedValues.filter((v) => v !== val)
        : [...selectedValues, val];
      setSelectedValues(updated);
      onSelect(updated);
    } else {
      onSelect(val);
      setModalVisible(false);
    }
  };

  const displayValue = multiSelect
    ? selectedValues.length
      ? selectedValues.map((v) => options.find((o) => o.value === v)?.label || v).join(", ")
      : placeholder
    : options.find((o) => o.value === value)?.label || placeholder;

  return (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>
        {label} {required && <Text style={styles.requiredStar}>*</Text>}
      </Text>
      <TouchableOpacity style={styles.dropdown} onPress={() => setModalVisible(true)}>
        <Text
          style={
            value || (multiSelect && selectedValues.length)
              ? styles.dropdownText
              : styles.dropdownPlaceholder
          }
          numberOfLines={1}
        >
          {displayValue}
        </Text>
        <Ionicons name="chevron-down" size={20} color="#94A3B8" />
      </TouchableOpacity>
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{label}</Text>
            {multiSelect ? (
              <View>
                {options.map((opt) => (
                  <TouchableOpacity
                    key={opt.value}
                    style={styles.modalItem}
                    onPress={() => handleSelect(opt.value)}
                  >
                    <View style={styles.checkboxRow}>
                      <View
                        style={[
                          styles.checkbox,
                          selectedValues.includes(opt.value) && styles.checkboxChecked,
                        ]}
                      >
                        {selectedValues.includes(opt.value) && (
                          <Ionicons name="checkmark" size={14} color="#fff" />
                        )}
                      </View>
                      <Text style={styles.modalItemText}>{opt.label}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
                <TouchableOpacity
                  style={styles.modalCancel}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.modalCancelText}>Done</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <ScrollView style={{ maxHeight: 300 }} showsVerticalScrollIndicator>
                {options.map((opt) => (
                  <TouchableOpacity
                    key={opt.value}
                    style={styles.modalItem}
                    onPress={() => handleSelect(opt.value)}
                  >
                    <Text style={styles.modalItemText}>{opt.label}</Text>
                    {opt.value === value && (
                      <Ionicons name="checkmark" size={20} color="#0C1A22" />
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
            {!multiSelect && (
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

// ─── Date Field ──────────────────────────────────────────
const DateField = ({ label, value, onChange, required }) => {
  const [showPicker, setShowPicker] = useState(false);
  const [tempDate, setTempDate] = useState(value ? new Date(value) : new Date());

  return (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>
        {label} {required && <Text style={styles.requiredStar}>*</Text>}
      </Text>
      <TouchableOpacity style={styles.dropdown} onPress={() => setShowPicker(true)}>
        <Text style={value ? styles.dropdownText : styles.dropdownPlaceholder}>
          {value || "dd/mm/yyyy"}
        </Text>
        <Ionicons name="calendar" size={20} color="#94A3B8" />
      </TouchableOpacity>
      {showPicker && (
        <DateTimePicker
          value={tempDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowPicker(false);
            if (selectedDate) {
              const dateStr = selectedDate.toISOString().split("T")[0];
              onChange(dateStr);
            }
          }}
        />
      )}
    </View>
  );
};

// ─── Main Component ──────────────────────────────────────
export default function FacultyStaffScreen({ navigation, route }) {
  const { userData } = useContext(AuthContext);
  const currentUserId = userData?.user_id;
  const currentRole = userData?.role || "ADMIN";

  // ─── PERMISSION LOGIC (matching React version) ──────────
  // Admins have full rights
  const isAdmin = currentRole === "ADMIN";
  // For non‑admins, read permissions from userData.permissions (or fallback to legacy fields)
  const permissions = userData?.permissions || {};
  const canEdit = isAdmin || permissions.can_edit || userData?.canEdit || false;
  const canDelete = isAdmin || permissions.can_delete || userData?.canDelete || false;

  const isClerk = currentRole === "CLERK";

  const schoolId = route.params?.schoolId || null;

  // ─── State ──────────────────────────────────────────────
  const [staff, setStaff] = useState([]);
  const [filteredStaff, setFilteredStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modal states
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [staffToDelete, setStaffToDelete] = useState(null);
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [statusTarget, setStatusTarget] = useState(null);

  // Edit modal
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingStaffId, setEditingStaffId] = useState(null);
  const [editLoading, setEditLoading] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [editSubjects, setEditSubjects] = useState([]);
  const [editNewSubjectName, setEditNewSubjectName] = useState("");
  const [editAssignedSchools, setEditAssignedSchools] = useState([]);
  const [editSubjectOptions, setEditSubjectOptions] = useState([]);
  const [schools, setSchools] = useState([]);

  // ─── Fetch Staff ─────────────────────────────────────────
  const fetchStaff = useCallback(async () => {
    setLoading(true);
    try {
      const url = schoolId ? `${API_URL}/staff?school_id=${schoolId}` : `${API_URL}/staff`;
      const response = await fetch(url);
      const data = await response.json();
      setStaff(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("Error", "Failed to load staff.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [schoolId]);

  const fetchSchools = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/schools`);
      const data = await res.json();
      setSchools(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch schools:", error);
    }
  }, []);

  const fetchSubjectOptions = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/staff/subjects`);
      const data = await res.json();
      setEditSubjectOptions(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch subjects:", error);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchStaff();
      fetchSchools();
      fetchSubjectOptions();
    }, [fetchStaff, fetchSchools, fetchSubjectOptions])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchStaff();
  };

  // ─── Filter and Paginate ─────────────────────────────────
  useEffect(() => {
    let filtered = staff;
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      filtered = filtered.filter(
        (s) =>
          (s.full_name && s.full_name.toLowerCase().includes(q)) ||
          (s.username && s.username.toLowerCase().includes(q)) ||
          (s.email && s.email.toLowerCase().includes(q)) ||
          (s.role && s.role.toLowerCase().includes(q))
      );
    }
    const total = filtered.length;
    const pages = Math.ceil(total / PAGE_SIZE);
    setTotalPages(pages);
    if (page > pages) setPage(1);
    const start = (page - 1) * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    setFilteredStaff(filtered.slice(start, end));
  }, [staff, search, page]);

  // ─── Edit Handlers ──────────────────────────────────────
  const handleEdit = async (staffMember) => {
    if (!canEdit) {
      Alert.alert("Permission", "You do not have permission to edit.");
      return;
    }

    // Fetch full staff details (including subjects and schools)
    setEditLoading(true);
    try {
      const response = await fetch(`${API_URL}/staff/${staffMember.user_id}`);
      if (!response.ok) throw new Error("Failed to fetch staff details");
      const fullData = await response.json();

      // Populate form fields
      setEditForm({
        full_name: fullData.full_name || "",
        email: fullData.email || "",
        phone_number: fullData.phone_number || "",
        role: fullData.role || "CLERK",
        gender: fullData.gender || "",
        designation: fullData.designation || "",
        qualification: fullData.qualification || "",
        appointment_date: fullData.appointment_date || "",
        current_address: fullData.current_address || "",
        permanent_address: fullData.permanent_address || "",
        marital_status: fullData.marital_status || "",
        aadhar_card: fullData.aadhar_card || "",
        pan_number: fullData.pan_number || "",
        alternate_number: fullData.alternate_number || "",
        emergency_contacts: fullData.emergency_contacts || "",
        teacher_type: fullData.teacher_type || "",
      });

      // Subjects (if teacher)
      const subjects = fullData.subjects || [];
      setEditSubjects(subjects.map(s => ({
        subject_id: s.subject_id,
        subject_name: s.subject_name,
        isNew: false,
      })));

      // Assigned schools
      const assigned = fullData.schools || [];
      setEditAssignedSchools(assigned.map(s => s.school_id));

      setEditingStaffId(staffMember.user_id);
      setEditModalVisible(true);
    } catch (error) {
      Alert.alert("Error", "Failed to load staff details for editing.");
    } finally {
      setEditLoading(false);
    }
  };

  const handleEditSubjectAdd = () => {
    const trimmed = editNewSubjectName.trim();
    if (!trimmed) return;
    const existing = editSubjectOptions.find(
      (s) => s.subject_name.toLowerCase() === trimmed.toLowerCase()
    );
    setEditSubjects([
      ...editSubjects,
      existing ? { subject_id: existing.subject_id, subject_name: existing.subject_name, isNew: false }
               : { subject_name: trimmed, isNew: true },
    ]);
    setEditNewSubjectName("");
  };

  const handleEditSubjectRemove = (index) => {
    setEditSubjects(editSubjects.filter((_, i) => i !== index));
  };

  const handleEditSubjectUpdate = (index, value) => {
    setEditSubjects(
      editSubjects.map((item, i) =>
        i === index ? { ...item, subject_name: value, isNew: true } : item
      )
    );
  };

  const saveEdit = async () => {
    // Prepare payload (same as AddStaff step 1)
    const payload = {
      full_name: editForm.full_name,
      email: editForm.email,
      role: editForm.role,
      phone_number: editForm.phone_number || null,
      aadhar_card: editForm.aadhar_card || null,
      pan_number: editForm.pan_number || null,
      designation: editForm.designation || null,
      marital_status: editForm.marital_status || null,
      appointment_date: editForm.appointment_date || null,
      current_address: editForm.current_address || null,
      permanent_address: editForm.permanent_address || null,
      alternate_number: editForm.alternate_number || null,
      emergency_contacts: editForm.emergency_contacts || null,
      gender: editForm.gender || null,
      teacher_type: editForm.teacher_type || null,
      qualification: editForm.qualification || null,
      school_ids: editAssignedSchools,
      subject_ids: editSubjects.filter((s) => s.subject_id && !s.isNew).map((s) => s.subject_id),
      new_subjects: editSubjects.filter((s) => s.isNew).map((s) => s.subject_name),
    };

    setEditLoading(true);
    try {
      const response = await fetch(`${API_URL}/staff/${editingStaffId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to update staff");
      }

      Alert.alert("Success", "Staff member updated.");
      setEditModalVisible(false);
      setEditingStaffId(null);
      fetchStaff(); // refresh list
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to update staff.");
    } finally {
      setEditLoading(false);
    }
  };

  // ─── Other Handlers ──────────────────────────────────────
  const handleView = (id) => {
    navigation.navigate("ViewStaff", { staffId: id, schoolId });
  };

  const handleToggleStatus = (staffMember) => {
    if (!isAdmin) {
      Alert.alert("Permission", "Only admins can block/unblock.");
      return;
    }
    if (staffMember.user_id === currentUserId) {
      Alert.alert("Self‑action", "You cannot block yourself.");
      return;
    }
    setStatusTarget(staffMember);
    setStatusModalVisible(true);
  };

  const confirmToggleStatus = async () => {
    if (!statusTarget) return;
    const newStatus = !statusTarget.is_active;
    try {
      const response = await fetch(`${API_URL}/staff/${statusTarget.user_id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: newStatus }),
      });
      if (!response.ok) throw new Error("Failed to toggle status");
      Alert.alert("Success", `Staff ${newStatus ? "unblocked" : "blocked"} successfully.`);
      setStatusModalVisible(false);
      setStatusTarget(null);
      fetchStaff();
    } catch (error) {
      Alert.alert("Error", "Failed to update status.");
    }
  };

  const handleDelete = (staffMember) => {
    if (!canDelete) {
      Alert.alert("Permission", "You do not have permission to delete.");
      return;
    }
    if (staffMember.user_id === currentUserId) {
      Alert.alert("Self‑action", "You cannot delete yourself.");
      return;
    }
    setStaffToDelete(staffMember);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!staffToDelete) return;
    try {
      const response = await fetch(`${API_URL}/staff/${staffToDelete.user_id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Delete failed");
      Alert.alert("Success", "Staff deleted.");
      setDeleteModalVisible(false);
      setStaffToDelete(null);
      fetchStaff();
    } catch (error) {
      Alert.alert("Error", "Failed to delete staff.");
    }
  };

  // ─── Render Item ─────────────────────────────────────────
  const renderItem = ({ item }) => {
    const rc = roleColor(item.role);
    const isActive = item.is_active;
    const isSelf = item.user_id === currentUserId;

    // Use the same permission flags
    const canEditThis = canEdit && !isSelf; // you can edit others, not yourself
    const canDeleteThis = canDelete && !isSelf;
    const canBlockThis = isAdmin && !isSelf;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitials(item.full_name)}</Text>
            </View>
          </View>
          <View style={styles.infoContainer}>
            <Text style={styles.name}>{item.full_name}</Text>
            <Text style={styles.username}>@{item.username || "N/A"}</Text>
            <Text style={styles.email}>{item.email}</Text>
          </View>
          <View style={styles.chipContainer}>
            <View style={[styles.roleChip, { backgroundColor: rc.bg }]}>
              <Text style={[styles.roleChipText, { color: rc.text }]}>
                {roleLabel(item.role, item.gender)}
              </Text>
            </View>
            <View style={[styles.statusChip, { backgroundColor: isActive ? "rgba(26,74,58,0.12)" : "rgba(12,26,34,0.07)" }]}>
              <Text style={[styles.statusChipText, { color: isActive ? "#1A4A3A" : "#475569" }]}>
                {isActive ? "Active" : "Inactive"}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.actionButton} onPress={() => handleView(item.user_id)}>
            <Ionicons name="eye-outline" size={18} color="#3A95AF" />
            <Text style={[styles.actionText, { color: "#3A95AF" }]}>View</Text>
          </TouchableOpacity>

          {canEditThis && (
            <TouchableOpacity style={styles.actionButton} onPress={() => handleEdit(item)}>
              <Ionicons name="create-outline" size={18} color="#1B3A50" />
              <Text style={[styles.actionText, { color: "#1B3A50" }]}>Edit</Text>
            </TouchableOpacity>
          )}

          {canBlockThis && (
            <TouchableOpacity style={styles.actionButton} onPress={() => handleToggleStatus(item)}>
              <Ionicons
                name={isActive ? "ban-outline" : "checkmark-circle-outline"}
                size={18}
                color={isActive ? "#C0381A" : "#1A4A3A"}
              />
              <Text style={[styles.actionText, { color: isActive ? "#C0381A" : "#1A4A3A" }]}>
                {isActive ? "Block" : "Unblock"}
              </Text>
            </TouchableOpacity>
          )}

          {canDeleteThis && (
            <TouchableOpacity style={styles.actionButton} onPress={() => handleDelete(item)}>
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
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading staff...</Text>
      </SafeAreaView>
    );
  }

  // --- Options for dropdowns ---
  const roleOptions = [
    "ADMIN", "HEAD_MASTER", "VICE_PRINCIPAL", "SUPERVISOR",
    "OFFICE_ADMIN", "CLERK", "ACCOUNTANT", "TEACHER",
    "LIBRARIAN", "LAB_ASSISTANT", "GUARD", "PEON"
  ].map(r => ({ value: r, label: getStaffRoleLabel(r) }));

  const maritalStatusOptions = [
    { value: "Single", label: "Single" },
    { value: "Married", label: "Married" },
    { value: "Divorced", label: "Divorced" },
    { value: "Widowed", label: "Widowed" },
  ];

  const genderOptions = [
    { value: "Male", label: "Male" },
    { value: "Female", label: "Female" },
    { value: "Other", label: "Other" },
  ];

  const teacherTypeOptions = [
    { value: "teaching", label: "Teaching" },
    { value: "non-teaching", label: "Non-Teaching" },
  ];

  const schoolOptions = schools.map((s) => ({
    value: s.school_id,
    label: s.name,
  }));

  const subjectOptionsForPicker = editSubjectOptions.map((s) => ({
    value: s.subject_id,
    label: s.subject_name,
  }));

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </TouchableOpacity>
          <View style={styles.headerIcon}>
            <Ionicons name="people" size={22} color="#fff" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Staff Management</Text>
            <Text style={styles.headerSub}>{filteredStaff.length} records found</Text>
          </View>
        </View>
        {!isClerk && (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <TouchableOpacity style={styles.importButton} onPress={() => navigation.navigate("BulkImportStaff", { schoolId })}>
              <Ionicons name="cloud-upload-outline" size={20} color="#0C1A22" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate("AddStaff", { schoolId })}>
              <Ionicons name="add" size={22} color="#fff" />
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search staff..."
          value={search}
          onChangeText={setSearch}
          placeholderTextColor="#9ca3af"
        />
      </View>

      {/* List */}
      <FlatList
        data={filteredStaff}
        keyExtractor={(item) => String(item.user_id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No staff found</Text>
            <Text style={styles.emptySub}>Try adjusting your search.</Text>
          </View>
        }
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <View style={styles.pagination}>
          <TouchableOpacity
            style={[styles.pageButton, page === 1 && styles.pageButtonDisabled]}
            onPress={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
          >
            <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
          </TouchableOpacity>
          <Text style={styles.pageText}>{page} / {totalPages}</Text>
          <TouchableOpacity
            style={[styles.pageButton, page === totalPages && styles.pageButtonDisabled]}
            onPress={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
          >
            <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
          </TouchableOpacity>
        </View>
      )}

      {/* ─── Delete Confirmation ────────────────────── */}
      <Modal visible={deleteModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Delete Staff</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to delete "{staffToDelete?.full_name}"? This cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => { setDeleteModalVisible(false); setStaffToDelete(null); }}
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

      {/* ─── Status Confirmation ────────────────────── */}
      <Modal visible={statusModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>{statusTarget?.is_active ? "Block" : "Unblock"} Staff</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to {statusTarget?.is_active ? "block" : "unblock"} "{statusTarget?.full_name}"?
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => { setStatusModalVisible(false); setStatusTarget(null); }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, statusTarget?.is_active ? styles.blockButton : styles.unblockButton]}
                onPress={confirmToggleStatus}
              >
                <Text style={styles.deleteButtonText}>{statusTarget?.is_active ? "Block" : "Unblock"}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Edit Staff Modal ────────────────────────────────────── */}
      <Modal visible={editModalVisible} transparent animationType="slide">
        <View style={styles.editModalOverlay}>
          <View style={styles.editModalContainer}>
            <View style={styles.editModalHeader}>
              <Text style={styles.editModalTitle}>Edit Staff Member</Text>
              <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                <Ionicons name="close" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            {editLoading ? (
              <ActivityIndicator size="large" color="#0C1A22" style={{ marginVertical: 40 }} />
            ) : (
              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Role */}
                <DropdownField
                  label="Role"
                  value={editForm.role}
                  options={roleOptions}
                  onSelect={(v) => setEditForm({ ...editForm, role: v })}
                  placeholder="Select role"
                  required
                />

                {/* Assigned Schools (for applicable roles) */}
                {["HEAD_MASTER", "VICE_PRINCIPAL", "SUPERVISOR", "OFFICE_ADMIN", "CLERK", "LIBRARIAN", "ACCOUNTANT", "TEACHER", "LAB_ASSISTANT"].includes(editForm.role) && (
                  <DropdownField
                    label="Assigned Schools"
                    value={editAssignedSchools}
                    options={schoolOptions}
                    onSelect={(v) => setEditAssignedSchools(v)}
                    placeholder="Select schools"
                    multiSelect
                    required
                  />
                )}

                {/* Teacher-specific fields */}
                {["TEACHER", "VICE_PRINCIPAL", "SUPERVISOR", "HEAD_MASTER", "ADMIN"].includes(editForm.role) && (
                  <>
                    <DropdownField
                      label="Assistant Teacher Type"
                      value={editForm.teacher_type}
                      options={teacherTypeOptions}
                      onSelect={(v) => setEditForm({ ...editForm, teacher_type: v })}
                      placeholder="Select type"
                      required
                    />
                    <View style={styles.fieldContainer}>
                      <Text style={styles.fieldLabel}>Qualification</Text>
                      <TextInput
                        style={styles.input}
                        value={editForm.qualification}
                        onChangeText={(v) => setEditForm({ ...editForm, qualification: v })}
                        placeholder="Enter qualification"
                      />
                    </View>

                    <View style={styles.fieldContainer}>
                      <Text style={styles.fieldLabel}>Subjects</Text>
                      {editSubjects.map((s, i) => (
                        <View key={i} style={styles.subjectRow}>
                          <TextInput
                            style={[styles.input, styles.subjectInput]}
                            value={s.subject_name}
                            onChangeText={(v) => handleEditSubjectUpdate(i, v)}
                            placeholder={`Subject ${i + 1}`}
                          />
                          <TouchableOpacity
                            style={styles.removeSubjectButton}
                            onPress={() => handleEditSubjectRemove(i)}
                          >
                            <Ionicons name="close" size={20} color="#C0381A" />
                          </TouchableOpacity>
                        </View>
                      ))}
                      {editSubjects.length === 0 && (
                        <View style={styles.subjectRow}>
                          <TextInput
                            style={[styles.input, styles.subjectInput]}
                            value={editNewSubjectName}
                            onChangeText={setEditNewSubjectName}
                            placeholder="Subject 1"
                            onSubmitEditing={handleEditSubjectAdd}
                            returnKeyType="done"
                          />
                          <TouchableOpacity
                            style={styles.addSubjectButton}
                            onPress={handleEditSubjectAdd}
                          >
                            <Ionicons name="add" size={20} color="#fff" />
                          </TouchableOpacity>
                        </View>
                      )}
                      {editSubjects.length > 0 && (
                        <TouchableOpacity
                          style={styles.addAnotherSubject}
                          onPress={() =>
                            setEditSubjects([
                              ...editSubjects,
                              { subject_name: "", isNew: true },
                            ])
                          }
                        >
                          <Ionicons name="add" size={16} color="#5BB8D4" />
                          <Text style={styles.addAnotherSubjectText}>Add another subject</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </>
                )}

                {/* Personal details */}
                <View style={styles.fieldContainer}>
                  <Text style={styles.fieldLabel}>Full Name *</Text>
                  <TextInput
                    style={styles.input}
                    value={editForm.full_name}
                    onChangeText={(v) => setEditForm({ ...editForm, full_name: v })}
                    placeholder="Enter full name"
                  />
                </View>

                <View style={styles.fieldContainer}>
                  <Text style={styles.fieldLabel}>Email Address *</Text>
                  <TextInput
                    style={styles.input}
                    value={editForm.email}
                    onChangeText={(v) => setEditForm({ ...editForm, email: v })}
                    placeholder="Enter email"
                    keyboardType="email-address"
                  />
                </View>

                <View style={styles.fieldContainer}>
                  <Text style={styles.fieldLabel}>Phone Number</Text>
                  <TextInput
                    style={styles.input}
                    value={editForm.phone_number}
                    onChangeText={(v) => setEditForm({ ...editForm, phone_number: v })}
                    placeholder="10-digit phone number"
                    keyboardType="phone-pad"
                    maxLength={10}
                  />
                </View>

                <View style={styles.fieldContainer}>
                  <Text style={styles.fieldLabel}>Aadhar Card Number</Text>
                  <TextInput
                    style={styles.input}
                    value={editForm.aadhar_card}
                    onChangeText={(v) => setEditForm({ ...editForm, aadhar_card: v.replace(/\D/g, '').slice(0, 12) })}
                    placeholder="12-digit Aadhar number"
                    keyboardType="numeric"
                    maxLength={12}
                  />
                </View>

                <View style={styles.fieldContainer}>
                  <Text style={styles.fieldLabel}>PAN Number</Text>
                  <TextInput
                    style={styles.input}
                    value={editForm.pan_number}
                    onChangeText={(v) => setEditForm({ ...editForm, pan_number: v.toUpperCase() })}
                    placeholder="e.g., ABCDE1234F"
                    maxLength={10}
                  />
                </View>

                <View style={styles.fieldContainer}>
                  <Text style={styles.fieldLabel}>Designation</Text>
                  <TextInput
                    style={styles.input}
                    value={editForm.designation}
                    onChangeText={(v) => setEditForm({ ...editForm, designation: v })}
                    placeholder="Enter designation"
                  />
                </View>

                <DropdownField
                  label="Marital Status"
                  value={editForm.marital_status}
                  options={maritalStatusOptions}
                  onSelect={(v) => setEditForm({ ...editForm, marital_status: v })}
                  placeholder="Select marital status"
                />

                <DateField
                  label="Appointment Date"
                  value={editForm.appointment_date}
                  onChange={(v) => setEditForm({ ...editForm, appointment_date: v })}
                />

                <View style={styles.fieldContainer}>
                  <Text style={styles.fieldLabel}>Current Address</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={editForm.current_address}
                    onChangeText={(v) => setEditForm({ ...editForm, current_address: v })}
                    placeholder="Enter current address"
                    multiline
                    numberOfLines={2}
                  />
                </View>

                <View style={styles.fieldContainer}>
                  <Text style={styles.fieldLabel}>Permanent Address</Text>
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    value={editForm.permanent_address}
                    onChangeText={(v) => setEditForm({ ...editForm, permanent_address: v })}
                    placeholder="Enter permanent address"
                    multiline
                    numberOfLines={2}
                  />
                </View>

                <View style={styles.fieldContainer}>
                  <Text style={styles.fieldLabel}>Alternate Number</Text>
                  <TextInput
                    style={styles.input}
                    value={editForm.alternate_number}
                    onChangeText={(v) => setEditForm({ ...editForm, alternate_number: v.replace(/\D/g, '').slice(0, 10) })}
                    placeholder="10-digit alternate number"
                    keyboardType="phone-pad"
                    maxLength={10}
                  />
                </View>

                <View style={styles.fieldContainer}>
                  <Text style={styles.fieldLabel}>Emergency Contacts</Text>
                  <TextInput
                    style={styles.input}
                    value={editForm.emergency_contacts}
                    onChangeText={(v) => setEditForm({ ...editForm, emergency_contacts: v })}
                    placeholder="Comma separated, e.g. 9876543210, 9876543211"
                  />
                </View>

                <DropdownField
                  label="Gender"
                  value={editForm.gender}
                  options={genderOptions}
                  onSelect={(v) => setEditForm({ ...editForm, gender: v })}
                  placeholder="Select gender"
                />

                <View style={styles.editModalActions}>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.cancelButton]}
                    onPress={() => setEditModalVisible(false)}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.saveButton]}
                    onPress={saveEdit}
                    disabled={editLoading}
                  >
                    {editLoading ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <Text style={styles.saveButtonText}>Save</Text>
                    )}
                  </TouchableOpacity>
                </View>
              </ScrollView>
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
    backgroundColor: "#f4f7fb",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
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
  importButton: {
    backgroundColor: "rgba(91,184,212,0.15)",
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#5BB8D4",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 14,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    height: 44,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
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
    fontSize: 18,
  },
  infoContainer: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
  },
  username: {
    fontSize: 12,
    color: "#64748B",
    fontFamily: "monospace",
  },
  email: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  chipContainer: {
    alignItems: "flex-end",
    gap: 4,
  },
  roleChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  roleChipText: {
    fontSize: 10,
    fontWeight: "700",
  },
  statusChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  statusChipText: {
    fontSize: 10,
    fontWeight: "700",
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 10,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 4,
  },
  actionText: {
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

  // Modals (shared)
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
  deleteButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  blockButton: {
    backgroundColor: "#C0381A",
  },
  unblockButton: {
    backgroundColor: "#1A4A3A",
  },

  // Edit Modal
  editModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  editModalContainer: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 32,
    maxHeight: "90%",
  },
  editModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  editModalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
  },
  editModalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 16,
    paddingBottom: 10,
  },
  saveButton: {
    backgroundColor: "#0C1A22",
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "600",
  },

  // Form fields (reused from AddStaffScreen)
  fieldContainer: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 4,
  },
  requiredStar: {
    color: "#EF4444",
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
    height: 60,
    textAlignVertical: "top",
  },
  dropdown: {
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
  dropdownText: {
    fontSize: 14,
    color: "#0C1A22",
  },
  dropdownPlaceholder: {
    fontSize: 14,
    color: "#94A3B8",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 40,
    maxHeight: "70%",
  },
  modalItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalItemText: {
    fontSize: 16,
    color: "#0C1A22",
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
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#CBD5E1",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  checkboxChecked: {
    backgroundColor: "#0C1A22",
    borderColor: "#0C1A22",
  },
  subjectRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  subjectInput: {
    flex: 1,
    marginRight: 8,
  },
  removeSubjectButton: {
    padding: 8,
  },
  addSubjectButton: {
    backgroundColor: "#0C1A22",
    padding: 10,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  addAnotherSubject: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  addAnotherSubjectText: {
    color: "#5BB8D4",
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 4,
  },
});

