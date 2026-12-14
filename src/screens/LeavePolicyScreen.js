

// // ====================


// // screens/LeavePolicyScreen.js
// import React, { useState, useEffect, useCallback, useContext } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   StatusBar,
//   TouchableOpacity,
//   FlatList,
//   Modal,
//   TextInput,
//   ScrollView,
//   ActivityIndicator,
//   Alert,
//   Dimensions,
//   RefreshControl,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { AuthContext } from "../context/AuthContext";
// import { API_URL } from "@env";
// import { SafeAreaView } from "react-native-safe-area-context";


// const { width, height } = Dimensions.get("window");

// // ─── Constants ────────────────────────────────────────────
// const ALL_ROLES = [
//   { value: "TEACHER_TEACHING_MALE", label: "Assistant Teacher (Teaching — Male)" },
//   { value: "TEACHER_TEACHING_FEMALE", label: "Assistant Teacher (Teaching — Female)" },
//   { value: "TEACHER_NON_TEACHING_MALE", label: "Assistant Teacher (Non-Teaching — Male)" },
//   { value: "TEACHER_NON_TEACHING_FEMALE", label: "Assistant Teacher (Non-Teaching — Female)" },
//   { value: "CLERK", label: "Clerk" },
//   { value: "OFFICE_ADMIN", label: "Office Admin" },
//   { value: "LIBRARIAN", label: "Librarian" },
//   { value: "LAB_ASSISTANT", label: "Lab Assistant" },
//   { value: "GUARD", label: "Guard" },
//   { value: "ADMIN", label: "Admin" },
// ];

// const ROLE_COLOR = {
//   TEACHER_TEACHING_MALE: { bg: "rgba(91,184,212,0.15)", text: "#1B3A50" },
//   TEACHER_TEACHING_FEMALE: { bg: "rgba(192,56,26,0.10)", text: "#C0381A" },
//   TEACHER_NON_TEACHING_MALE: { bg: "rgba(245,216,0,0.20)", text: "#7A6400" },
//   TEACHER_NON_TEACHING_FEMALE: { bg: "rgba(124,58,237,0.10)", text: "#5B21B6" },
//   CLERK: { bg: "rgba(26,74,58,0.12)", text: "#1A4A3A" },
//   OFFICE_ADMIN: { bg: "rgba(25,118,210,0.12)", text: "#1976D2" },
//   LIBRARIAN: { bg: "rgba(91,184,212,0.20)", text: "#3A95AF" },
//   LAB_ASSISTANT: { bg: "rgba(124,58,237,0.10)", text: "#5B21B6" },
//   GUARD: { bg: "rgba(232,123,30,0.12)", text: "#92400E" },
//   ADMIN: { bg: "rgba(12,26,34,0.10)", text: "#0C1A22" },
// };

// const EMPTY_FORM = {
//   name: "",
//   abbreviation: "",
//   applicable_roles: {},
// };

// // ─── Main Component ──────────────────────────────────────
// export default function LeavePolicyScreen({ navigation }) {
//   const { userData } = useContext(AuthContext);
//   const role = userData?.role || "ADMIN";
//   const canManage = role === "ADMIN" || role === "HEAD_MASTER"; // adjust as needed

//   // ─── State ──────────────────────────────────────────────
//   const [policies, setPolicies] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);

//   // Modal states
//   const [modalVisible, setModalVisible] = useState(false);
//   const [editingId, setEditingId] = useState(null);
//   const [form, setForm] = useState(EMPTY_FORM);
//   const [saving, setSaving] = useState(false);
//   const [formError, setFormError] = useState("");

//   // Delete confirmation
//   const [deleteTarget, setDeleteTarget] = useState(null);

//   // ─── Fetch Policies ─────────────────────────────────────
//   const fetchPolicies = useCallback(async () => {
//     setLoading(true);
//     try {
//       const response = await fetch(`${API_URL}/leave-policy`);
//       const data = await response.json();
//       setPolicies(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load leave policies.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, []);

//   useEffect(() => {
//     fetchPolicies();
//   }, [fetchPolicies]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchPolicies();
//   };

//   // ─── Open Add / Edit Modal ─────────────────────────────
//   const openAdd = () => {
//     setEditingId(null);
//     setForm(EMPTY_FORM);
//     setFormError("");
//     setModalVisible(true);
//   };

//   const openEdit = (policy) => {
//     setEditingId(policy.leave_type_id);
//     setForm({
//       name: policy.name || "",
//       abbreviation: policy.abbreviation || "",
//       applicable_roles:
//         typeof policy.applicable_roles === "object" && !Array.isArray(policy.applicable_roles)
//           ? policy.applicable_roles
//           : {},
//     });
//     setFormError("");
//     setModalVisible(true);
//   };

//   // ─── Update role days ──────────────────────────────────
//   const setRoleDays = (role, value) => {
//     setForm((prev) => {
//       const updated = { ...prev.applicable_roles };
//       if (value === "" || value === null) {
//         delete updated[role];
//       } else {
//         updated[role] = Number(value);
//       }
//       return { ...prev, applicable_roles: updated };
//     });
//   };

//   // ─── Save (Create/Update) ──────────────────────────────
//   const handleSave = async () => {
//     setFormError("");
//     if (!form.name.trim()) {
//       setFormError("Leave name is required.");
//       return;
//     }
//     if (!form.abbreviation.trim()) {
//       setFormError("Abbreviation is required.");
//       return;
//     }
//     if (Object.keys(form.applicable_roles).length === 0) {
//       setFormError("Enter days for at least one role.");
//       return;
//     }

//     setSaving(true);
//     try {
//       const url = editingId
//         ? `${API_URL}/leave-policy/${editingId}`
//         : `${API_URL}/leave-policy`;
//       const method = editingId ? "PUT" : "POST";
//       const response = await fetch(url, {
//         method,
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(form),
//       });
//       if (!response.ok) throw new Error("Save failed");
//       Alert.alert("Success", editingId ? "Leave type updated." : "Leave type created.");
//       setModalVisible(false);
//       await fetchPolicies();
//     } catch (error) {
//       setFormError(error.message || "Failed to save.");
//     } finally {
//       setSaving(false);
//     }
//   };

//   // ─── Delete ─────────────────────────────────────────────
//   const handleDelete = async () => {
//     if (!deleteTarget) return;
//     try {
//       const response = await fetch(`${API_URL}/leave-policy/${deleteTarget.leave_type_id}`, {
//         method: "DELETE",
//       });
//       if (!response.ok) throw new Error("Delete failed");
//       Alert.alert("Success", "Leave type deleted.");
//       setDeleteTarget(null);
//       await fetchPolicies();
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete.");
//     }
//   };

//   // ─── Render Item ────────────────────────────────────────
//   const renderItem = ({ item }) => {
//     const roles =
//       typeof item.applicable_roles === "object" && !Array.isArray(item.applicable_roles)
//         ? Object.entries(item.applicable_roles)
//         : [];

//     return (
//       <View style={styles.card}>
//         <View style={styles.cardHeader}>
//           <View style={styles.leftHeader}>
//             <View style={styles.abbreviationBox}>
//               <Text style={styles.abbreviationText}>{item.abbreviation}</Text>
//             </View>
//             <Text style={styles.nameText}>{item.name}</Text>
//           </View>
//           {canManage && (
//             <View style={styles.actionButtons}>
//               <TouchableOpacity onPress={() => openEdit(item)} style={styles.actionButton}>
//                 <Ionicons name="create-outline" size={20} color="#1B3A50" />
//               </TouchableOpacity>
//               <TouchableOpacity onPress={() => setDeleteTarget(item)} style={styles.actionButton}>
//                 <Ionicons name="trash-outline" size={20} color="#C0381A" />
//               </TouchableOpacity>
//             </View>
//           )}
//         </View>

//         <View style={styles.rolesContainer}>
//           {roles.map(([role, days]) => {
//             const color = ROLE_COLOR[role] || { bg: "rgba(12,26,34,0.07)", text: "#475569" };
//             const label = ALL_ROLES.find((r) => r.value === role)?.label || role;
//             return (
//               <View key={role} style={[styles.roleChip, { backgroundColor: color.bg }]}>
//                 <Text style={[styles.roleChipText, { color: color.text }]}>
//                   {label} — {days} days
//                 </Text>
//               </View>
//             );
//           })}
//         </View>
//       </View>
//     );
//   };

//   // ─── Render ─────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#5BB8D4" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading policies...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#fff" />

//       {/* Header */}
//       <View style={styles.header}>
//         <View style={styles.headerLeft}>
//           <TouchableOpacity
//             onPress={() => navigation.openDrawer()}
//             style={{ marginRight: 12, padding: 4 }}
//           >
//             <Ionicons name="menu" size={28} color="#0C1A22" />
//           </TouchableOpacity>
//           <View style={styles.headerIcon}>
//             <Ionicons name="calendar" size={22} color="#fff" />
//           </View>
//           <View style={styles.headerTextContainer}>
//             <Text style={styles.headerTitle}>Leave Policy</Text>
//             <Text style={styles.headerSub}>Define leave types and allocate days per role</Text>
//           </View>
//         </View>
//         {canManage && (
//           <TouchableOpacity style={styles.addButton} onPress={openAdd}>
//             <Ionicons name="add" size={20} color="#fff" />
//             <Text style={styles.addButtonText}>Add Leave Type</Text>
//           </TouchableOpacity>
//         )}
//       </View>

//       {/* List */}
//       <FlatList
//         data={policies}
//         keyExtractor={(item) => String(item.leave_type_id)}
//         renderItem={renderItem}
//         contentContainerStyle={styles.listContent}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         ListEmptyComponent={
//           <View style={styles.emptyState}>
//             <Ionicons name="calendar-outline" size={48} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No leave types defined</Text>
//             <Text style={styles.emptySub}>Add leave types like CL, TL, SL and assign days per role.</Text>
//           </View>
//         }
//       />

//       {/* ─── Bottom Modal (Add/Edit) ─────────────────────── */}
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
//               {editingId ? "Edit Leave Type" : "Add Leave Type"}
//             </Text>

//             {formError ? (
//               <View style={styles.errorBox}>
//                 <Text style={styles.errorText}>{formError}</Text>
//               </View>
//             ) : null}

//             <View style={styles.formRow}>
//               <TextInput
//                 style={[styles.input, styles.flex1]}
//                 placeholder="Leave Name *"
//                 value={form.name}
//                 onChangeText={(text) => setForm((f) => ({ ...f, name: text }))}
//                 placeholderTextColor="#94A3B8"
//               />
//               <TextInput
//                 style={[styles.input, styles.shortCodeInput]}
//                 placeholder="Short Code *"
//                 value={form.abbreviation}
//                 onChangeText={(text) =>
//                   setForm((f) => ({ ...f, abbreviation: text.toUpperCase() }))
//                 }
//                 placeholderTextColor="#94A3B8"
//                 maxLength={10}
//                 autoCapitalize="characters"
//               />
//             </View>

//             <Text style={styles.sectionLabel}>Days Per Role</Text>
//             <Text style={styles.sectionSub}>
//               Leave the field empty if this leave type doesn't apply to that role.
//             </Text>

//             <ScrollView style={styles.rolesScroll} showsVerticalScrollIndicator={false}>
//               {ALL_ROLES.map((role) => {
//                 const color = ROLE_COLOR[role.value] || { bg: "rgba(12,26,34,0.07)", text: "#475569" };
//                 const currentVal = form.applicable_roles[role.value] ?? "";
//                 return (
//                   <View key={role.value} style={styles.roleRow}>
//                     <View style={[styles.roleChipSmall, { backgroundColor: color.bg }]}>
//                       <Text style={[styles.roleChipSmallText, { color: color.text }]}>
//                         {role.label}
//                       </Text>
//                     </View>
//                     <TextInput
//                       style={styles.daysInput}
//                       placeholder="—"
//                       keyboardType="numeric"
//                       value={String(currentVal)}
//                       onChangeText={(text) => setRoleDays(role.value, text)}
//                       placeholderTextColor="#94A3B8"
//                     />
//                   </View>
//                 );
//               })}
//             </ScrollView>

//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => setModalVisible(false)}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.saveButton]}
//                 onPress={handleSave}
//                 disabled={saving}
//               >
//                 {saving ? (
//                   <ActivityIndicator size="small" color="#fff" />
//                 ) : (
//                   <Text style={styles.saveButtonText}>
//                     {editingId ? "Save Changes" : "Create"}
//                   </Text>
//                 )}
//               </TouchableOpacity>
//             </View>
//           </View>
//         </TouchableOpacity>
//       </Modal>

//       {/* ─── Delete Confirmation Modal ────────────────────── */}
//       <Modal
//         visible={!!deleteTarget}
//         transparent
//         animationType="fade"
//         onRequestClose={() => setDeleteTarget(null)}
//       >
//         <View style={styles.deleteOverlay}>
//           <View style={styles.deleteModal}>
//             <Text style={styles.deleteTitle}>Delete Leave Type</Text>
//             <Text style={styles.deleteMessage}>
//               Delete <Text style={{ fontWeight: "700" }}>{deleteTarget?.name} ({deleteTarget?.abbreviation})</Text>?
//               This cannot be undone.
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => setDeleteTarget(null)}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.deleteConfirmButton]}
//                 onPress={handleDelete}
//               >
//                 <Text style={styles.deleteConfirmText}>Delete</Text>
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
//   container: { flex: 1, backgroundColor: "#f4f7fb" },
//   center: { justifyContent: "center", alignItems: "center" },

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
//   headerLeft: { flexDirection: "row", alignItems: "center", flex: 1, minWidth: 0 },
//   headerTextContainer: { flex: 1, minWidth: 0 },
//   headerIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 10,
//     backgroundColor: "#0C1A22",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 12,
//     flexShrink: 0,
//   },
//   headerTitle: { fontSize: 18, fontWeight: "800", color: "#0C1A22" },
//   headerSub: { fontSize: 12, color: "#64748B", marginTop: 1 },

//   addButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#0C1A22",
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderRadius: 8,
//     gap: 4,
//     flexShrink: 0,
//     marginLeft: 8,
//   },
//   addButtonText: { color: "#fff", fontWeight: "600", fontSize: 13 },

//   listContent: { padding: 16, paddingBottom: 80 },
//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 12,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   cardHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//   },
//   leftHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     flex: 1,
//     minWidth: 0,
//   },
//   abbreviationBox: {
//     backgroundColor: "rgba(12,26,34,0.08)",
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 6,
//     marginRight: 10,
//     flexShrink: 0,
//   },
//   abbreviationText: {
//     fontWeight: "900",
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   nameText: {
//     fontWeight: "700",
//     fontSize: 16,
//     color: "#0C1A22",
//     flex: 1,
//   },
//   actionButtons: {
//     flexDirection: "row",
//     gap: 8,
//     flexShrink: 0,
//   },
//   actionButton: {
//     padding: 4,
//   },

//   rolesContainer: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     marginTop: 12,
//     gap: 6,
//   },
//   roleChip: {
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 8,
//   },
//   roleChipText: {
//     fontSize: 12,
//     fontWeight: "600",
//   },

//   emptyState: {
//     alignItems: "center",
//     paddingVertical: 60,
//   },
//   emptyTitle: { fontSize: 18, fontWeight: "700", color: "#0C1A22", marginTop: 12 },
//   emptySub: { fontSize: 14, color: "#64748B", textAlign: "center", marginTop: 4 },

//   // ── Bottom Modal ────────────────────────────────────────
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
//     paddingBottom: 30,
//     maxHeight: height * 0.9,
//   },
//   modalHandle: {
//     width: 40,
//     height: 4,
//     backgroundColor: "#D1D5DB",
//     borderRadius: 2,
//     alignSelf: "center",
//     marginBottom: 16,
//   },
//   modalTitle: {
//     fontSize: 22,
//     fontWeight: "800",
//     color: "#0C1A22",
//     marginBottom: 12,
//   },
//   errorBox: {
//     backgroundColor: "#FEF2F2",
//     padding: 10,
//     borderRadius: 8,
//     marginBottom: 12,
//   },
//   errorText: { color: "#DC2626", fontSize: 14 },
//   formRow: {
//     flexDirection: "row",
//     gap: 12,
//     marginBottom: 16,
//   },
//   input: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 16,
//     backgroundColor: "#F8FAFC",
//     color: "#0C1A22",
//   },
//   flex1: { flex: 1 },
//   shortCodeInput: { width: 110 },

//   sectionLabel: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginTop: 8,
//   },
//   sectionSub: {
//     fontSize: 13,
//     color: "#64748B",
//     marginBottom: 12,
//   },

//   rolesScroll: { maxHeight: 300, marginBottom: 16 },
//   roleRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     paddingVertical: 6,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//   },
//   roleChipSmall: {
//     paddingHorizontal: 10,
//     paddingVertical: 3,
//     borderRadius: 6,
//     flex: 1,
//   },
//   roleChipSmallText: {
//     fontSize: 12,
//     fontWeight: "600",
//   },
//   daysInput: {
//     width: 80,
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 6,
//     paddingHorizontal: 8,
//     paddingVertical: 4,
//     fontSize: 14,
//     textAlign: "center",
//     backgroundColor: "#F8FAFC",
//     color: "#0C1A22",
//   },

//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 12,
//     marginTop: 8,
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
//     backgroundColor: "#0C1A22",
//   },
//   saveButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },

//   // ── Delete Modal ────────────────────────────────────────
//   deleteOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 20,
//   },
//   deleteModal: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 24,
//     width: width - 48,
//     maxWidth: 400,
//   },
//   deleteTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 12,
//   },
//   deleteMessage: {
//     fontSize: 15,
//     color: "#475569",
//     marginBottom: 20,
//     lineHeight: 22,
//   },
//   deleteConfirmButton: {
//     backgroundColor: "#C0381A",
//   },
//   deleteConfirmText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
// });



// =========================/new Test updated code /======


// screens/LeavePolicyScreen.js
import React, { useState, useEffect, useCallback, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  FlatList,
  Modal,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Alert,
  Dimensions,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../context/AuthContext";
import { API_URL } from "@env";
import { SafeAreaView } from "react-native-safe-area-context";


const { width, height } = Dimensions.get("window");

// ─── Constants ────────────────────────────────────────────
const ALL_ROLES = [
  { value: "TEACHER_TEACHING_MALE", label: "Assistant Teacher (Teaching — Male)" },
  { value: "TEACHER_TEACHING_FEMALE", label: "Assistant Teacher (Teaching — Female)" },
  { value: "TEACHER_NON_TEACHING_MALE", label: "Assistant Teacher (Non-Teaching — Male)" },
  { value: "TEACHER_NON_TEACHING_FEMALE", label: "Assistant Teacher (Non-Teaching — Female)" },
  { value: "CLERK", label: "Clerk" },
  { value: "OFFICE_ADMIN", label: "Office Admin" },
  { value: "LIBRARIAN", label: "Librarian" },
  { value: "LAB_ASSISTANT", label: "Lab Assistant" },
  { value: "GUARD", label: "Guard" },
  { value: "ADMIN", label: "Admin" },
];

const ROLE_COLOR = {
  TEACHER_TEACHING_MALE: { bg: "rgba(91,184,212,0.15)", text: "#1B3A50" },
  TEACHER_TEACHING_FEMALE: { bg: "rgba(192,56,26,0.10)", text: "#C0381A" },
  TEACHER_NON_TEACHING_MALE: { bg: "rgba(245,216,0,0.20)", text: "#7A6400" },
  TEACHER_NON_TEACHING_FEMALE: { bg: "rgba(124,58,237,0.10)", text: "#5B21B6" },
  CLERK: { bg: "rgba(26,74,58,0.12)", text: "#1A4A3A" },
  OFFICE_ADMIN: { bg: "rgba(25,118,210,0.12)", text: "#1976D2" },
  LIBRARIAN: { bg: "rgba(91,184,212,0.20)", text: "#3A95AF" },
  LAB_ASSISTANT: { bg: "rgba(124,58,237,0.10)", text: "#5B21B6" },
  GUARD: { bg: "rgba(232,123,30,0.12)", text: "#92400E" },
  ADMIN: { bg: "rgba(12,26,34,0.10)", text: "#0C1A22" },
};

const EMPTY_FORM = {
  name: "",
  abbreviation: "",
  applicable_roles: {},
};

// ─── Main Component ──────────────────────────────────────
export default function LeavePolicyScreen({ navigation }) {
  const { userData } = useContext(AuthContext);
  const role = userData?.role || "ADMIN";
  const canManage = role === "ADMIN" || role === "HEAD_MASTER"; // adjust as needed

  // ─── State ──────────────────────────────────────────────
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState(null);

  // ─── Fetch Policies ─────────────────────────────────────
  const fetchPolicies = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/leave-policy`);
      const data = await response.json();
      setPolicies(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("Error", "Failed to load leave policies.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchPolicies();
  }, [fetchPolicies]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPolicies();
  };

  // ─── Open Add / Edit Modal ─────────────────────────────
  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalVisible(true);
  };

  const openEdit = (policy) => {
    setEditingId(policy.leave_type_id);
    setForm({
      name: policy.name || "",
      abbreviation: policy.abbreviation || "",
      applicable_roles:
        typeof policy.applicable_roles === "object" && !Array.isArray(policy.applicable_roles)
          ? policy.applicable_roles
          : {},
    });
    setFormError("");
    setModalVisible(true);
  };

  // ─── Update role days ──────────────────────────────────
  const setRoleDays = (role, value) => {
    setForm((prev) => {
      const updated = { ...prev.applicable_roles };
      if (value === "" || value === null) {
        delete updated[role];
      } else {
        updated[role] = Number(value);
      }
      return { ...prev, applicable_roles: updated };
    });
  };

  // ─── Save (Create/Update) ──────────────────────────────
  const handleSave = async () => {
    setFormError("");
    if (!form.name.trim()) {
      setFormError("Leave name is required.");
      return;
    }
    if (!form.abbreviation.trim()) {
      setFormError("Abbreviation is required.");
      return;
    }
    if (Object.keys(form.applicable_roles).length === 0) {
      setFormError("Enter days for at least one role.");
      return;
    }

    setSaving(true);
    try {
      const url = editingId
        ? `${API_URL}/leave-policy/${editingId}`
        : `${API_URL}/leave-policy`;
      const method = editingId ? "PUT" : "POST";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!response.ok) {
        const errorText = await response.text();
        console.error("Server Error Response:", errorText);
        throw new Error(errorText || "Save failed");
      }
      Alert.alert("Success", editingId ? "Leave type updated." : "Leave type created.");
      setModalVisible(false);
      await fetchPolicies();
    } catch (error) {
      console.error("Save Error:", error);
      setFormError(error.message || "Failed to save.");
    } finally {
      setSaving(false);
    }
  };

  // ─── Delete ─────────────────────────────────────────────
  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const response = await fetch(`${API_URL}/leave-policy/${deleteTarget.leave_type_id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Delete failed");
      Alert.alert("Success", "Leave type deleted.");
      setDeleteTarget(null);
      await fetchPolicies();
    } catch (error) {
      Alert.alert("Error", "Failed to delete.");
    }
  };

  // ─── Render Item ────────────────────────────────────────
  const renderItem = ({ item }) => {
    const roles =
      typeof item.applicable_roles === "object" && !Array.isArray(item.applicable_roles)
        ? Object.entries(item.applicable_roles)
        : [];

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.leftHeader}>
            <View style={styles.abbreviationBox}>
              <Text style={styles.abbreviationText}>{item.abbreviation}</Text>
            </View>
            <Text style={styles.nameText}>{item.name}</Text>
          </View>
          {canManage && (
            <View style={styles.actionButtons}>
              <TouchableOpacity onPress={() => openEdit(item)} style={styles.actionButton}>
                <Ionicons name="create-outline" size={20} color="#1B3A50" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setDeleteTarget(item)} style={styles.actionButton}>
                <Ionicons name="trash-outline" size={20} color="#C0381A" />
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.rolesContainer}>
          {roles.map(([role, days]) => {
            const color = ROLE_COLOR[role] || { bg: "rgba(12,26,34,0.07)", text: "#475569" };
            const label = ALL_ROLES.find((r) => r.value === role)?.label || role;
            return (
              <View key={role} style={[styles.roleChip, { backgroundColor: color.bg }]}>
                <Text style={[styles.roleChipText, { color: color.text }]}>
                  {label} — {days} days
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  // ─── Render ─────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#5BB8D4" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading policies...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            onPress={() => navigation.openDrawer()}
            style={{ marginRight: 12, padding: 4 }}
          >
            <Ionicons name="menu" size={28} color="#0C1A22" />
          </TouchableOpacity>
          <View style={styles.headerIcon}>
            <Ionicons name="calendar" size={22} color="#fff" />
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Leave Policy</Text>
            <Text style={styles.headerSub}>Define leave types and allocate days per role</Text>
          </View>
        </View>
        {canManage && (
          <TouchableOpacity style={styles.addButton} onPress={openAdd}>
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.addButtonText}>Add Leave Type</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* List */}
      <FlatList
        data={policies}
        keyExtractor={(item) => String(item.leave_type_id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No leave types defined</Text>
            <Text style={styles.emptySub}>Add leave types like CL, TL, SL and assign days per role.</Text>
          </View>
        }
      />

      {/* ─── Bottom Modal (Add/Edit) ─────────────────────── */}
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
              {editingId ? "Edit Leave Type" : "Add Leave Type"}
            </Text>

            {formError ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{formError}</Text>
              </View>
            ) : null}

            <View style={styles.formRow}>
              <TextInput
                style={[styles.input, styles.flex1]}
                placeholder="Leave Name *"
                value={form.name}
                onChangeText={(text) => setForm((f) => ({ ...f, name: text }))}
                placeholderTextColor="#94A3B8"
              />
              <TextInput
                style={[styles.input, styles.shortCodeInput]}
                placeholder="Short Code *"
                value={form.abbreviation}
                onChangeText={(text) =>
                  setForm((f) => ({ ...f, abbreviation: text.toUpperCase() }))
                }
                placeholderTextColor="#94A3B8"
                maxLength={10}
                autoCapitalize="characters"
              />
            </View>

            <Text style={styles.sectionLabel}>Days Per Role</Text>
            <Text style={styles.sectionSub}>
              Leave the field empty if this leave type doesn't apply to that role.
            </Text>

            <ScrollView style={styles.rolesScroll} showsVerticalScrollIndicator={false}>
              {ALL_ROLES.map((role) => {
                const color = ROLE_COLOR[role.value] || { bg: "rgba(12,26,34,0.07)", text: "#475569" };
                const currentVal = form.applicable_roles[role.value] ?? "";
                return (
                  <View key={role.value} style={styles.roleRow}>
                    <View style={[styles.roleChipSmall, { backgroundColor: color.bg }]}>
                      <Text style={[styles.roleChipSmallText, { color: color.text }]}>
                        {role.label}
                      </Text>
                    </View>
                    <TextInput
                      style={styles.daysInput}
                      placeholder="—"
                      keyboardType="numeric"
                      value={String(currentVal)}
                      onChangeText={(text) => setRoleDays(role.value, text)}
                      placeholderTextColor="#94A3B8"
                    />
                  </View>
                );
              })}
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.saveButtonText}>
                    {editingId ? "Save Changes" : "Create"}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* ─── Delete Confirmation Modal ────────────────────── */}
      <Modal
        visible={!!deleteTarget}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteTarget(null)}
      >
        <View style={styles.deleteOverlay}>
          <View style={styles.deleteModal}>
            <Text style={styles.deleteTitle}>Delete Leave Type</Text>
            <Text style={styles.deleteMessage}>
              Delete <Text style={{ fontWeight: "700" }}>{deleteTarget?.name} ({deleteTarget?.abbreviation})</Text>?
              This cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setDeleteTarget(null)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.deleteConfirmButton]}
                onPress={handleDelete}
              >
                <Text style={styles.deleteConfirmText}>Delete</Text>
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
  container: { flex: 1, backgroundColor: "#f4f7fb" },
  center: { justifyContent: "center", alignItems: "center" },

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
  headerLeft: { flexDirection: "row", alignItems: "center", flex: 1, minWidth: 0 },
  headerTextContainer: { flex: 1, minWidth: 0 },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#0C1A22",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    flexShrink: 0,
  },
  headerTitle: { fontSize: 18, fontWeight: "800", color: "#0C1A22" },
  headerSub: { fontSize: 12, color: "#64748B", marginTop: 1 },

  addButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0C1A22",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
    flexShrink: 0,
    marginLeft: 8,
  },
  addButtonText: { color: "#fff", fontWeight: "600", fontSize: 13 },

  listContent: { padding: 16, paddingBottom: 80 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  leftHeader: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    minWidth: 0,
  },
  abbreviationBox: {
    backgroundColor: "rgba(12,26,34,0.08)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 10,
    flexShrink: 0,
  },
  abbreviationText: {
    fontWeight: "900",
    fontSize: 14,
    color: "#0C1A22",
  },
  nameText: {
    fontWeight: "700",
    fontSize: 16,
    color: "#0C1A22",
    flex: 1,
  },
  actionButtons: {
    flexDirection: "row",
    gap: 8,
    flexShrink: 0,
  },
  actionButton: {
    padding: 4,
  },

  rolesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 12,
    gap: 6,
  },
  roleChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  roleChipText: {
    fontSize: 12,
    fontWeight: "600",
  },

  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: "#0C1A22", marginTop: 12 },
  emptySub: { fontSize: 14, color: "#64748B", textAlign: "center", marginTop: 4 },

  // ── Bottom Modal ────────────────────────────────────────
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
    paddingBottom: 30,
    maxHeight: height * 0.9,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: "#D1D5DB",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0C1A22",
    marginBottom: 12,
  },
  errorBox: {
    backgroundColor: "#FEF2F2",
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
  },
  errorText: { color: "#DC2626", fontSize: 14 },
  formRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    backgroundColor: "#F8FAFC",
    color: "#0C1A22",
  },
  flex1: { flex: 1 },
  shortCodeInput: { width: 110 },

  sectionLabel: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
    marginTop: 8,
  },
  sectionSub: {
    fontSize: 13,
    color: "#64748B",
    marginBottom: 12,
  },

  rolesScroll: { maxHeight: 300, marginBottom: 16 },
  roleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  roleChipSmall: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 6,
    flex: 1,
  },
  roleChipSmallText: {
    fontSize: 12,
    fontWeight: "600",
  },
  daysInput: {
    width: 80,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 14,
    textAlign: "center",
    backgroundColor: "#F8FAFC",
    color: "#0C1A22",
  },

  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 8,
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
    backgroundColor: "#0C1A22",
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "600",
  },

  // ── Delete Modal ────────────────────────────────────────
  deleteOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  deleteModal: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: width - 48,
    maxWidth: 400,
  },
  deleteTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 12,
  },
  deleteMessage: {
    fontSize: 15,
    color: "#475569",
    marginBottom: 20,
    lineHeight: 22,
  },
  deleteConfirmButton: {
    backgroundColor: "#C0381A",
  },
  deleteConfirmText: {
    color: "#fff",
    fontWeight: "600",
  },
});






