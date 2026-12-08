

// =========


// screens/SettingScreen.js
// import React, { useState, useEffect, useCallback, useContext } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   StatusBar,
//   ScrollView,
//   TouchableOpacity,
//   TextInput,
//   ActivityIndicator,
//   RefreshControl,
//   Alert,
//   Switch,
//   FlatList,
//   Dimensions,
// } from "react-native";
// import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { AuthContext } from "../../context/AuthContext";
// import { API_URL } from "@env";

// const { width } = Dimensions.get("window");

// // ─── Constants ──────────────────────────────────────────────
// const SCHOOL_NAMES = {
//   1: "SFS Pre-Primary School",
//   2: "SFS Primary School",
//   3: "SFS Middle & High School",
//   4: "SFS Junior College",
// };

// const ROLE_COLORS = {
//   ADMIN: { bg: "#E8EAF6", text: "#0C1A22" },
//   OFFICE_ADMIN: { bg: "#E3F2FD", text: "#1565C0" },
//   HEAD_MASTER: { bg: "#E8EAF6", text: "#0C1A22" },
//   HEAD_MINISTER: { bg: "#E8EAF6", text: "#0C1A22" },
//   VICE_PRINCIPAL: { bg: "#FFEBEE", text: "#D32F2F" },
//   SUPERVISOR: { bg: "#FFF3E0", text: "#E65100" },
//   CLERK: { bg: "#E8F5E9", text: "#1A4A3A" },
//   ACCOUNTANT: { bg: "#FBE9E7", text: "#C65C12" },
//   LIBRARIAN: { bg: "#F3E5F5", text: "#7B1FA2" },
//   LAB_ASSISTANT: { bg: "#E0F7FA", text: "#1B3A50" },
//   GUARD: { bg: "#FFF3E0", text: "#92400E" },
//   TEACHER: { bg: "#E0F7FA", text: "#1B3A50" },
// };

// const ROLE_DISPLAY = {
//   ADMIN: "Admin",
//   OFFICE_ADMIN: "Office Admin",
//   HEAD_MASTER: "Head Master",
//   HEAD_MINISTER: "Head Minister",
//   VICE_PRINCIPAL: "Vice Principal",
//   SUPERVISOR: "Supervisor",
//   CLERK: "Clerk",
//   ACCOUNTANT: "Accountant",
//   LIBRARIAN: "Librarian",
//   LAB_ASSISTANT: "Lab Assistant",
//   GUARD: "Guard",
//   TEACHER: "Teacher",
// };

// const COLUMN_LABELS = {
//   can_edit: "Can Edit",
//   can_delete: "Can Delete",
//   can_grant_permissions: "Grant Perms",
// };

// // For Admin: which permissions can be toggled per role
// const ADMIN_CAN_MANAGE = {
//   OFFICE_ADMIN: ["can_edit", "can_delete", "can_grant_permissions"],
//   HEAD_MASTER: ["can_edit", "can_delete"],
//   HEAD_MINISTER: ["can_edit", "can_delete"],
//   VICE_PRINCIPAL: ["can_edit", "can_delete"],
//   SUPERVISOR: ["can_edit", "can_delete"],
//   CLERK: ["can_edit", "can_delete"],
//   ACCOUNTANT: ["can_edit", "can_delete"],
//   LIBRARIAN: ["can_edit", "can_delete"],
//   LAB_ASSISTANT: ["can_edit", "can_delete"],
//   GUARD: ["can_edit", "can_delete"],
//   TEACHER: ["can_edit", "can_delete"],
// };

// // Office Admin can manage only clerks
// const OFFICE_ADMIN_CAN_MANAGE = {
//   CLERK: ["can_edit", "can_delete"],
// };

// const PAGE_SIZE = 6;

// // ─── Main Component ──────────────────────────────────────────
// export default function SettingScreen({ navigation }) {
//   const { userData } = useContext(AuthContext);
//   const activeUser = userData;

//   // ─── State ──────────────────────────────────────────────
//   const [staffList, setStaffList] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [search, setSearch] = useState("");
//   const [page, setPage] = useState(1);
//   const [updatingId, setUpdatingId] = useState(null);
//   const [error, setError] = useState("");
//   const [globalSettings, setGlobalSettings] = useState({ student_edit_requires_approval: false });
//   const [loadingSettings, setLoadingSettings] = useState(false);

//   // ─── Permissions from logged‑in user ──────────────────
//   const isAdmin = activeUser?.role === "ADMIN";
//   const isOfficeAdmin = activeUser?.role === "OFFICE_ADMIN";
//   const oaCanEdit = activeUser?.permissions?.can_edit ?? false;
//   const oaCanDelete = activeUser?.permissions?.can_delete ?? false;
//   const oaCanGrant = activeUser?.permissions?.can_grant_permissions ?? false;

//   // Get the scope for fetching staff (Admin sees all, others see assigned schools)
//   const staffScope = isAdmin ? null : activeUser?.assigned_school_ids?.length ? activeUser.assigned_school_ids : activeUser?.school_id || null;

//   // ─── Fetch Staff ────────────────────────────────────────
//   const fetchStaff = useCallback(async () => {
//     setLoading(true);
//     setError("");
//     try {
//       let url = `${API_URL}/staff`;
//       if (staffScope) {
//         const scopeParam = Array.isArray(staffScope) ? staffScope.join(",") : staffScope;
//         url += `?school_ids=${scopeParam}`;
//       }
//       const response = await fetch(url);
//       const data = await response.json();
//       setStaffList(Array.isArray(data) ? data : []);
//     } catch (err) {
//       setError("Failed to load staff.");
//       console.error(err);
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [staffScope]);

//   // ─── Fetch Global Settings (Admin only) ──────────────────
//   const fetchGlobalSettings = useCallback(async () => {
//     if (!isAdmin) return;
//     setLoadingSettings(true);
//     try {
//       const response = await fetch(`${API_URL}/settings`);
//       const data = await response.json();
//       setGlobalSettings(data || { student_edit_requires_approval: false });
//     } catch (err) {
//       console.error("Failed to fetch settings", err);
//     } finally {
//       setLoadingSettings(false);
//     }
//   }, [isAdmin]);

//   useEffect(() => {
//     fetchStaff();
//     fetchGlobalSettings();
//   }, [fetchStaff, fetchGlobalSettings]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchStaff();
//     fetchGlobalSettings();
//   };

//   // ─── Filter and Paginate ──────────────────────────────────
//   const filteredStaff = staffList
//     .filter((s) => {
//       // Role‑based filtering
//       if (isAdmin) {
//         // Admin sees everyone except other admins (we keep them hidden to avoid self-management)
//         return s.role !== "ADMIN";
//       } else if (isOfficeAdmin) {
//         // Office admin sees only clerks assigned to their schools
//         const userSchools = activeUser?.assigned_school_ids || [];
//         const assigned = s.assigned_school_ids || [];
//         return s.role === "CLERK" && assigned.some((id) => userSchools.includes(id));
//       } else {
//         // Fallback: show limited view
//         return ["CLERK", "LIBRARIAN", "GUARD", "TEACHER"].includes(s.role);
//       }
//     })
//     .filter((s) => {
//       const query = search.toLowerCase();
//       return (
//         (s.full_name || "").toLowerCase().includes(query) ||
//         (s.email || "").toLowerCase().includes(query) ||
//         (s.role || "").toLowerCase().includes(query)
//       );
//     })
//     .sort((a, b) => {
//       const order = {
//         OFFICE_ADMIN: 0,
//         HEAD_MASTER: 1,
//         HEAD_MINISTER: 2,
//         VICE_PRINCIPAL: 3,
//         SUPERVISOR: 4,
//         CLERK: 5,
//         ACCOUNTANT: 6,
//         LIBRARIAN: 7,
//         LAB_ASSISTANT: 8,
//         GUARD: 9,
//         TEACHER: 10,
//       };
//       return (order[a.role] ?? 99) - (order[b.role] ?? 99);
//     });

//   const totalPages = Math.ceil(filteredStaff.length / PAGE_SIZE);
//   const pagedStaff = filteredStaff.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

//   // ─── Stats ──────────────────────────────────────────────
//   const totalStaff = filteredStaff.length;
//   const enabledCount = filteredStaff.reduce(
//     (acc, u) =>
//       acc +
//       (u.can_edit ? 1 : 0) +
//       (u.can_delete ? 1 : 0) +
//       (u.can_grant_permissions ? 1 : 0),
//     0
//   );
//   const rolesCount = new Set(filteredStaff.map((u) => u.role)).size;

//   // ─── Handle Global Setting Toggle ─────────────────────────
//   const handleGlobalSettingChange = async (key, value) => {
//     try {
//       setGlobalSettings((prev) => ({ ...prev, [key]: value }));
//       const response = await fetch(`${API_URL}/settings/${key}`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ value }),
//       });
//       if (!response.ok) throw new Error("Update failed");
//       Alert.alert("Success", "Global setting updated successfully");
//     } catch (err) {
//       setGlobalSettings((prev) => ({ ...prev, [key]: !value })); // revert
//       Alert.alert("Error", "Failed to update global setting");
//     }
//   };

//   // ─── Toggle Permission ────────────────────────────────────
//   const handleToggle = async (targetUser, field) => {
//     if (!targetUser?.user_id) return;
//     const key = `${targetUser.user_id}-${field}`;
//     setUpdatingId(key);
//     try {
//       const updatedPerms = {
//         can_view: targetUser.can_view ?? true,
//         can_add: targetUser.can_add ?? false,
//         can_edit: targetUser.can_edit ?? false,
//         can_delete: targetUser.can_delete ?? false,
//         can_sign_documents: targetUser.can_sign_documents ?? false,
//         can_grant_permissions: targetUser.can_grant_permissions ?? false,
//         [field]: !targetUser[field],
//       };
//       const response = await fetch(`${API_URL}/staff/${targetUser.user_id}/permissions`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(updatedPerms),
//       });
//       if (!response.ok) throw new Error("Update failed");
//       Alert.alert("Success", "Permission updated.");
//       await fetchStaff();
//     } catch (err) {
//       Alert.alert("Error", "Failed to update permission.");
//     } finally {
//       setUpdatingId(null);
//     }
//   };

//   // ─── Get Column Config ────────────────────────────────────
//   const getColumnConfig = (targetUser) => {
//     if (isAdmin) {
//       const manageable = ADMIN_CAN_MANAGE[targetUser.role] || [];
//       return ["can_edit", "can_delete", "can_grant_permissions"].map((field) => ({
//         field,
//         visible: manageable.includes(field),
//         locked: false,
//       }));
//     }
//     if (isOfficeAdmin && targetUser.role === "CLERK") {
//       return [
//         { field: "can_edit", visible: oaCanEdit, locked: !oaCanGrant },
//         { field: "can_delete", visible: oaCanDelete, locked: !oaCanGrant },
//         { field: "can_grant_permissions", visible: false, locked: false },
//       ];
//     }
//     return [];
//   };

//   const headerColumns = isAdmin
//     ? [
//       "can_edit",
//       "can_delete",
//       ...(filteredStaff.some((u) =>
//         ADMIN_CAN_MANAGE[u.role]?.includes("can_grant_permissions")
//       )
//         ? ["can_grant_permissions"]
//         : []),
//     ]
//     : isOfficeAdmin
//       ? [
//         ...(oaCanEdit ? ["can_edit"] : []),
//         ...(oaCanDelete ? ["can_delete"] : []),
//       ]
//       : [];

//   // ─── Render Item ──────────────────────────────────────────
//   const renderItem = ({ item: member }) => {
//     const cols = getColumnConfig(member);
//     const assignedSchools = member.assigned_school_ids || [];
//     const roleStyle = ROLE_COLORS[member.role] || { bg: "#E2E8F0", text: "#475569" };

//     return (
//       <View style={styles.card}>
//         <View style={styles.cardHeader}>
//           <View style={styles.avatar}>
//             <Text style={styles.avatarText}>{member.full_name?.[0] || "?"}</Text>
//           </View>
//           <View style={styles.cardInfo}>
//             <Text style={styles.cardName}>{member.full_name}</Text>
//             <Text style={styles.cardEmail}>{member.email}</Text>
//           </View>
//           <View style={[styles.rolePill, { backgroundColor: roleStyle.bg }]}>
//             <Text style={[styles.rolePillText, { color: roleStyle.text }]}>
//               {ROLE_DISPLAY[member.role] || member.role}
//             </Text>
//           </View>
//         </View>

//         {assignedSchools.length > 0 && (
//           <View style={styles.schoolsContainer}>
//             {assignedSchools.map((sid) => (
//               <View key={sid} style={styles.schoolChip}>
//                 <Text style={styles.schoolChipText}>
//                   {SCHOOL_NAMES[sid] || `School ${sid}`}
//                 </Text>
//               </View>
//             ))}
//           </View>
//         )}

//         <View style={styles.permissionsContainer}>
//           {headerColumns.map((hf) => {
//             const col = cols.find((x) => x.field === hf);
//             if (!col || !col.visible) return null;
//             const isUpdating = updatingId === `${member.user_id}-${hf}`;
//             return (
//               <View key={hf} style={styles.permissionRow}>
//                 <Text style={styles.permissionLabel}>{COLUMN_LABELS[hf]}</Text>
//                 {col.locked ? (
//                   <Ionicons name="lock-closed" size={18} color="#CBD5E1" />
//                 ) : isUpdating ? (
//                   <ActivityIndicator size="small" color="#5BB8D4" />
//                 ) : (
//                   <Switch
//                     value={member[hf] || false}
//                     onValueChange={() => handleToggle(member, hf)}
//                     trackColor={{ false: "#E2E8F0", true: "#5BB8D4" }}
//                     thumbColor={member[hf] ? "#fff" : "#f4f3f4"}
//                     ios_backgroundColor="#E2E8F0"
//                   />
//                 )}
//               </View>
//             );
//           })}
//         </View>
//       </View>
//     );
//   };

//   // ─── Main Render ──────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#5BB8D4" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading staff...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#fff" />

//       <ScrollView
//         style={styles.scrollView}
//         // refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         showsVerticalScrollIndicator={false}
//       >
//         {/* ─── Header ────────────────────────────────────────── */}
//         <View style={styles.header}>
//           <View style={styles.headerLeft}>
//             {isAdmin ?
//               <TouchableOpacity
//                 onPress={() => navigation.openDrawer()}
//                 style={{ marginRight: 12, padding: 4 }}
//               >
//                 <Ionicons name="menu" size={28} color="#0C1A22" />
//               </TouchableOpacity>
//               : <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//                 <Ionicons name="arrow-back" size={26} color="#111827" />
//               </TouchableOpacity>}
//             <View style={styles.headerIcon}>
//               <MaterialCommunityIcons name="security" size={22} color="#F5D800" />
//             </View>
//             <View>
//               <Text style={styles.headerTitle}>Permission Management</Text>
//               <Text style={styles.headerSub}>
//                 {filteredStaff.length} member{filteredStaff.length !== 1 ? "s" : ""} · Configure access
//               </Text>
//             </View>
//           </View>
//         </View>

//         {/* ─── Global Settings (Admin only) ────────────────── */}
//         {isAdmin && (
//           <View style={styles.globalSettingsCard}>
//             <View style={styles.globalSettingsHeader}>
//               <MaterialCommunityIcons name="cog" size={24} color="#5BB8D4" />
//               <View>
//                 <Text style={styles.globalSettingsTitle}>Global Settings</Text>
//                 <Text style={styles.globalSettingsSub}>School-wide configuration</Text>
//               </View>
//             </View>
//             <View style={styles.globalSettingsDivider} />
//             <View style={styles.globalSettingRow}>
//               <View style={styles.globalSettingInfo}>
//                 <Text style={styles.globalSettingLabel}>Require Approval for Student Edits</Text>
//                 <Text style={styles.globalSettingDesc}>
//                   When enabled, any staff (except Admins) editing a student record will generate an edit request.
//                 </Text>
//               </View>
//               <Switch
//                 value={!!globalSettings.student_edit_requires_approval}
//                 onValueChange={(val) => handleGlobalSettingChange("student_edit_requires_approval", val)}
//                 disabled={loadingSettings}
//                 trackColor={{ false: "#E2E8F0", true: "#5BB8D4" }}
//                 thumbColor={globalSettings.student_edit_requires_approval ? "#fff" : "#f4f3f4"}
//                 ios_backgroundColor="#E2E8F0"
//               />
//             </View>
//           </View>
//         )}

//         {/* ─── Search ────────────────────────────────────────── */}
//         <View style={styles.searchContainer}>
//           <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
//           <TextInput
//             style={styles.searchInput}
//             placeholder="Search staff..."
//             value={search}
//             onChangeText={setSearch}
//             placeholderTextColor="#9ca3af"
//           />
//         </View>

//         {/* ─── Stats ────────────────────────────────────────── */}
//         {filteredStaff.length > 0 && (
//           <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsRow}>
//             <View style={styles.statCard}>
//               <MaterialCommunityIcons name="account-group" size={24} color="#5BB8D4" />
//               <View>
//                 <Text style={styles.statValue}>{filteredStaff.length}</Text>
//                 <Text style={styles.statLabel}>Total Staff</Text>
//               </View>
//             </View>
//             <View style={styles.statCard}>
//               <MaterialCommunityIcons name="toggle-switch" size={24} color="#5BB8D4" />
//               <View>
//                 <Text style={styles.statValue}>{enabledCount}</Text>
//                 <Text style={styles.statLabel}>Active Permissions</Text>
//               </View>
//             </View>
//             <View style={styles.statCard}>
//               <MaterialCommunityIcons name="layers" size={24} color="#5BB8D4" />
//               <View>
//                 <Text style={styles.statValue}>{rolesCount}</Text>
//                 <Text style={styles.statLabel}>Roles Present</Text>
//               </View>
//             </View>
//           </ScrollView>
//         )}

//         {error && (
//           <View style={styles.errorContainer}>
//             <Text style={styles.errorText}>{error}</Text>
//           </View>
//         )}

//         {/* ─── List ────────────────────────────────────────── */}
//         {filteredStaff.length === 0 ? (
//           <View style={styles.emptyState}>
//             <MaterialCommunityIcons name="account-off" size={48} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No staff found</Text>
//             <Text style={styles.emptySub}>
//               {search ? "Try adjusting your search." : "You don't have anyone under your scope."}
//             </Text>
//           </View>
//         ) : (
//           <View style={styles.listContainer}>
//             {pagedStaff.map((member) => (
//               <View key={member.user_id}>{renderItem({ item: member })}</View>
//             ))}

//             {/* ─── Pagination ────────────────────────────────── */}
//             {totalPages > 1 && (
//               <View style={styles.pagination}>
//                 <TouchableOpacity
//                   style={[styles.pageButton, page === 1 && styles.pageButtonDisabled]}
//                   onPress={() => setPage(page - 1)}
//                   disabled={page === 1}
//                 >
//                   <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
//                 </TouchableOpacity>

//                 {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
//                   let p = i + 1;
//                   if (totalPages > 5) {
//                     if (page > 3 && i === 1) return { type: "ellipsis", key: "ellipsis1" };
//                     if (page < totalPages - 2 && i === 3) return { type: "ellipsis", key: "ellipsis2" };
//                     if (i === 0) p = 1;
//                     else if (i === 1) p = page > 3 ? page - 1 : 2;
//                     else if (i === 2) p = page > 3 ? (page < totalPages - 2 ? page : totalPages - 2) : 3;
//                     else if (i === 3) p = page < totalPages - 2 ? page + 1 : totalPages - 1;
//                     else if (i === 4) p = totalPages;
//                   }
//                   return { type: "number", key: String(p), value: p };
//                 }).map((item) => {
//                   if (item.type === "ellipsis") {
//                     return <Text key={item.key} style={styles.pageEllipsis}>…</Text>;
//                   }
//                   return (
//                     <TouchableOpacity
//                       key={item.key}
//                       style={[styles.pageNumber, page === item.value && styles.pageNumberActive]}
//                       onPress={() => setPage(item.value)}
//                     >
//                       <Text style={[styles.pageNumberText, page === item.value && styles.pageNumberTextActive]}>
//                         {item.value}
//                       </Text>
//                     </TouchableOpacity>
//                   );
//                 })}

//                 <TouchableOpacity
//                   style={[styles.pageButton, page === totalPages && styles.pageButtonDisabled]}
//                   onPress={() => setPage(page + 1)}
//                   disabled={page === totalPages}
//                 >
//                   <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
//                 </TouchableOpacity>
//               </View>
//             )}
//           </View>
//         )}

//         <View style={{ height: 40 }} />
//       </ScrollView>
//     </SafeAreaView>
//   );
// }

// // ─── Styles ──────────────────────────────────────────────
// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#f4f7fb" },
//   center: { justifyContent: "center", alignItems: "center" },
//   scrollView: { flex: 1 },

//   // Header
//   header: {
//     backgroundColor: "#fff",
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   headerLeft: { flexDirection: "row", alignItems: "center" },
//   backButton: { marginRight: 10 },
//   headerIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 10,
//     backgroundColor: "#0C1A22",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 12,
//   },
//   headerTitle: { fontSize: 20, fontWeight: "800", color: "#0C1A22" },
//   headerSub: { fontSize: 13, color: "#64748B", marginTop: 2 },

//   // Global Settings
//   globalSettingsCard: {
//     backgroundColor: "#fff",
//     marginHorizontal: 16,
//     marginTop: 14,
//     padding: 16,
//     borderRadius: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   globalSettingsHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
//   globalSettingsTitle: { fontSize: 16, fontWeight: "700", color: "#0C1A22" },
//   globalSettingsSub: { fontSize: 12, color: "#64748B" },
//   globalSettingsDivider: { height: 1, backgroundColor: "#E2E8F0", marginVertical: 12 },
//   globalSettingRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12 },
//   globalSettingInfo: { flex: 1 },
//   globalSettingLabel: { fontSize: 14, fontWeight: "600", color: "#0C1A22" },
//   globalSettingDesc: { fontSize: 12, color: "#64748B", marginTop: 2, lineHeight: 16 },

//   // Search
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
//   searchIcon: { marginRight: 8 },
//   searchInput: { flex: 1, fontSize: 14, color: "#111827" },

//   // Stats
//   statsRow: {
//     flexDirection: "row",
//     paddingHorizontal: 16,
//     marginTop: 14,
//     marginBottom: 10,
//   },
//   statCard: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     borderRadius: 14,
//     padding: 14,
//     marginRight: 12,
//     minWidth: 120,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   statValue: { fontSize: 20, fontWeight: "800", color: "#0C1A22", marginLeft: 10 },
//   statLabel: { fontSize: 12, color: "#64748B", marginLeft: 10 },

//   // Error
//   errorContainer: {
//     backgroundColor: "#FEF2F2",
//     marginHorizontal: 16,
//     padding: 12,
//     borderRadius: 8,
//     marginTop: 8,
//   },
//   errorText: { color: "#DC2626", fontSize: 14 },

//   // List
//   listContainer: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 20 },

//   // Card
//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 16,
//     marginBottom: 12,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   cardHeader: { flexDirection: "row", alignItems: "center" },
//   avatar: {
//     width: 44,
//     height: 44,
//     borderRadius: 22,
//     backgroundColor: "#5BB8D4",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 12,
//   },
//   avatarText: { color: "#fff", fontSize: 18, fontWeight: "700" },
//   cardInfo: { flex: 1 },
//   cardName: { fontSize: 16, fontWeight: "700", color: "#0C1A22" },
//   cardEmail: { fontSize: 13, color: "#64748B", marginTop: 2 },
//   rolePill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
//   rolePillText: { fontSize: 12, fontWeight: "700" },

//   // Schools
//   schoolsContainer: { flexDirection: "row", flexWrap: "wrap", marginTop: 10, marginBottom: 6 },
//   schoolChip: {
//     backgroundColor: "#F1F5F9",
//     paddingHorizontal: 10,
//     paddingVertical: 3,
//     borderRadius: 12,
//     marginRight: 6,
//     marginBottom: 4,
//   },
//   schoolChipText: { fontSize: 11, color: "#64748B" },

//   // Permissions
//   permissionsContainer: {
//     marginTop: 12,
//     borderTopWidth: 1,
//     borderTopColor: "#F1F5F9",
//     paddingTop: 12,
//   },
//   permissionRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingVertical: 6,
//   },
//   permissionLabel: { fontSize: 14, fontWeight: "600", color: "#475569" },

//   // Empty state
//   emptyState: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 40, paddingTop: 60 },
//   emptyTitle: { fontSize: 18, fontWeight: "700", color: "#0C1A22", marginTop: 12 },
//   emptySub: { fontSize: 14, color: "#64748B", textAlign: "center", marginTop: 4 },

//   // Pagination
//   pagination: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     paddingVertical: 16,
//     borderTopWidth: 1,
//     borderTopColor: "#E2E8F0",
//     marginTop: 4,
//   },
//   pageButton: {
//     width: 36,
//     height: 36,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     justifyContent: "center",
//     alignItems: "center",
//     marginHorizontal: 4,
//   },
//   pageButtonDisabled: { borderColor: "#F1F5F9" },
//   pageNumber: {
//     width: 36,
//     height: 36,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     justifyContent: "center",
//     alignItems: "center",
//     marginHorizontal: 4,
//   },
//   pageNumberActive: { backgroundColor: "#0C1A22", borderColor: "#0C1A22" },
//   pageNumberText: { fontSize: 14, fontWeight: "600", color: "#64748B" },
//   pageNumberTextActive: { color: "#fff" },
//   pageEllipsis: { fontSize: 16, color: "#64748B", marginHorizontal: 4, width: 36, textAlign: "center" },
// });


// ============ ui fixed code excel point =============

import React, { useState, useEffect, useCallback, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Switch,
  Dimensions,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

// ─── Constants ──────────────────────────────────────────────
const SCHOOL_NAMES = {
  1: "SFS Pre-Primary School",
  2: "SFS Primary School",
  3: "SFS Middle & High School",
  4: "SFS Junior College",
};

const ROLE_COLORS = {
  ADMIN: { bg: "#E8EAF6", text: "#0C1A22" },
  OFFICE_ADMIN: { bg: "#E3F2FD", text: "#1565C0" },
  HEAD_MASTER: { bg: "#E8EAF6", text: "#0C1A22" },
  HEAD_MINISTER: { bg: "#E8EAF6", text: "#0C1A22" },
  VICE_PRINCIPAL: { bg: "#FFEBEE", text: "#D32F2F" },
  SUPERVISOR: { bg: "#FFF3E0", text: "#E65100" },
  CLERK: { bg: "#E8F5E9", text: "#1A4A3A" },
  ACCOUNTANT: { bg: "#FBE9E7", text: "#C65C12" },
  LIBRARIAN: { bg: "#F3E5F5", text: "#7B1FA2" },
  LAB_ASSISTANT: { bg: "#E0F7FA", text: "#1B3A50" },
  GUARD: { bg: "#FFF3E0", text: "#92400E" },
  TEACHER: { bg: "#E0F7FA", text: "#1B3A50" },
};

const ROLE_DISPLAY = {
  ADMIN: "Admin",
  OFFICE_ADMIN: "Office Admin",
  HEAD_MASTER: "Head Master",
  HEAD_MINISTER: "Head Minister",
  VICE_PRINCIPAL: "Vice Principal",
  SUPERVISOR: "Supervisor",
  CLERK: "Clerk",
  ACCOUNTANT: "Accountant",
  LIBRARIAN: "Librarian",
  LAB_ASSISTANT: "Lab Assistant",
  GUARD: "Guard",
  TEACHER: "Teacher",
};

const COLUMN_LABELS = {
  can_edit: "Can Edit",
  can_delete: "Can Delete",
  can_grant_permissions: "Grant Perms",
};

// Permission matrix – exactly as in React (web) version
const getPermissionFieldMatrix = (role) => {
  if (role === "ADMIN") {
    return {
      OFFICE_ADMIN: ["can_edit", "can_delete", "can_grant_permissions"],
      HEAD_MASTER: ["can_edit", "can_delete"],
      HEAD_MINISTER: ["can_edit", "can_delete"],
      VICE_PRINCIPAL: ["can_edit", "can_delete"],
      SUPERVISOR: ["can_edit", "can_delete"],
      CLERK: ["can_edit", "can_delete"],
      ACCOUNTANT: ["can_edit", "can_delete"],
      LIBRARIAN: ["can_edit", "can_delete"],
      LAB_ASSISTANT: ["can_edit", "can_delete"],
      GUARD: ["can_edit", "can_delete"],
      TEACHER: ["can_edit", "can_delete"],
    };
  }
  if (role === "OFFICE_ADMIN") {
    return {
      CLERK: ["can_edit", "can_delete"],
    };
  }
  return {};
};

const ROLE_ORDER = {
  ADMIN: -2,
  HEAD_MASTER: -1,
  HEAD_MINISTER: 0,
  VICE_PRINCIPAL: 1,
  SUPERVISOR: 2,
  OFFICE_ADMIN: 3,
  CLERK: 4,
  ACCOUNTANT: 5,
  TEACHER: 6,
  LIBRARIAN: 7,
  LAB_ASSISTANT: 8,
  GUARD: 9,
};

const PAGE_SIZE = 6;

// ─── Main Component ──────────────────────────────────────────
export default function SettingScreen({ navigation }) {
  const { userData } = useContext(AuthContext);
  const activeUser = userData;

  // ─── State ──────────────────────────────────────────────
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");
  const [globalSettings, setGlobalSettings] = useState({ student_edit_requires_approval: false });
  const [loadingSettings, setLoadingSettings] = useState(false);

  // ─── Permissions from logged‑in user ──────────────────
  const isAdmin = activeUser?.role === "ADMIN";
  const isOfficeAdmin = activeUser?.role === "OFFICE_ADMIN";
  const manageableMatrix = getPermissionFieldMatrix(activeUser?.role);
  const isPrivilegedManager = Object.keys(manageableMatrix).length > 0;

  const oaCanEdit = activeUser?.permissions?.can_edit ?? false;
  const oaCanDelete = activeUser?.permissions?.can_delete ?? false;
  const oaCanGrant = activeUser?.permissions?.can_grant_permissions ?? false;

  // ─── Fetch Staff ────────────────────────────────────────
  const fetchStaff = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      let url = `${API_URL}/staff`;
      // Admin sees all; others see only assigned schools
      if (!isAdmin && activeUser?.assigned_school_ids?.length) {
        const scope = activeUser.assigned_school_ids.join(",");
        url += `?school_ids=${scope}`;
      } else if (!isAdmin && activeUser?.school_id) {
        url += `?school_ids=${activeUser.school_id}`;
      }
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch staff");
      const data = await response.json();
      setStaffList(Array.isArray(data) ? data : []);
    } catch (err) {
      setError("Failed to load staff.");
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isAdmin, activeUser]);

  // ─── Fetch Global Settings (Admin only) ──────────────────
  const fetchGlobalSettings = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingSettings(true);
    try {
      const response = await fetch(`${API_URL}/settings`);
      if (!response.ok) throw new Error("Failed to fetch settings");
      const data = await response.json();
      setGlobalSettings(data || { student_edit_requires_approval: false });
    } catch (err) {
      console.error("Failed to fetch settings", err);
    } finally {
      setLoadingSettings(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    fetchStaff();
    fetchGlobalSettings();
  }, [fetchStaff, fetchGlobalSettings]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchStaff();
    fetchGlobalSettings();
  };

  // ─── Filter and Paginate ──────────────────────────────────
  const filteredStaff = staffList
    .filter((s) => {
      // Role‑based filtering (same logic as React web)
      if (isPrivilegedManager) {
        // Admin can manage all non-admin roles; office admin only clerk
        return !!manageableMatrix[s.role];
      }
      // Fallback (should not happen)
      return false;
    })
    .filter((s) => {
      const query = search.toLowerCase();
      return (
        (s.full_name || "").toLowerCase().includes(query) ||
        (s.email || "").toLowerCase().includes(query) ||
        (s.role || "").toLowerCase().includes(query)
      );
    })
    .sort((a, b) => (ROLE_ORDER[a.role] ?? 99) - (ROLE_ORDER[b.role] ?? 99));

  const totalPages = Math.ceil(filteredStaff.length / PAGE_SIZE);
  const pagedStaff = filteredStaff.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // ─── Stats ──────────────────────────────────────────────
  const totalStaff = filteredStaff.length;
  const enabledCount = filteredStaff.reduce(
    (acc, u) =>
      acc +
      (u.can_edit ? 1 : 0) +
      (u.can_delete ? 1 : 0) +
      (u.can_grant_permissions ? 1 : 0),
    0
  );
  const rolesCount = new Set(filteredStaff.map((u) => u.role)).size;

  // ─── Handle Global Setting Toggle ─────────────────────────
  const handleGlobalSettingChange = async (key, value) => {
    try {
      setGlobalSettings((prev) => ({ ...prev, [key]: value }));
      const response = await fetch(`${API_URL}/settings/${key}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value }),
      });
      if (!response.ok) throw new Error("Update failed");
      Alert.alert("Success", "Global setting updated successfully");
    } catch (err) {
      setGlobalSettings((prev) => ({ ...prev, [key]: !value })); // revert
      Alert.alert("Error", "Failed to update global setting");
    }
  };

  // ─── Toggle Permission ────────────────────────────────────
  const handleToggle = async (targetUser, field) => {
    if (!targetUser?.user_id) return;
    const key = `${targetUser.user_id}-${field}`;
    setUpdatingId(key);
    try {
      const updatedPerms = {
        can_view: targetUser.can_view ?? true,
        can_add: targetUser.can_add ?? false,
        can_edit: targetUser.can_edit ?? false,
        can_delete: targetUser.can_delete ?? false,
        can_sign_documents: targetUser.can_sign_documents ?? false,
        can_grant_permissions: targetUser.can_grant_permissions ?? false,
        [field]: !targetUser[field],
      };
      const response = await fetch(`${API_URL}/staff/${targetUser.user_id}/permissions`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedPerms),
      });
      if (!response.ok) throw new Error("Update failed");
      Alert.alert("Success", "Permission updated.");
      await fetchStaff(); // refresh list
    } catch (err) {
      Alert.alert("Error", "Failed to update permission.");
    } finally {
      setUpdatingId(null);
    }
  };

  // ─── Get Column Config ────────────────────────────────────
  const getColumnConfig = (targetUser) => {
    if (isPrivilegedManager) {
      const manageable = manageableMatrix[targetUser.role] || [];
      return ["can_edit", "can_delete", "can_grant_permissions"].map((field) => ({
        field,
        visible: manageable.includes(field),
        locked: false,
      }));
    }
    if (isOfficeAdmin && targetUser.role === "CLERK") {
      return [
        { field: "can_edit", visible: oaCanEdit, locked: !oaCanGrant },
        { field: "can_delete", visible: oaCanDelete, locked: !oaCanGrant },
        { field: "can_grant_permissions", visible: false, locked: false },
      ];
    }
    return [];
  };

  // Determine which permission columns to show in the header
  const headerColumns = isPrivilegedManager
    ? [
        "can_edit",
        "can_delete",
        ...(filteredStaff.some((u) =>
          manageableMatrix[u.role]?.includes("can_grant_permissions")
        )
          ? ["can_grant_permissions"]
          : []),
      ]
    : isOfficeAdmin
    ? [
        ...(oaCanEdit ? ["can_edit"] : []),
        ...(oaCanDelete ? ["can_delete"] : []),
      ]
    : [];

  // ─── Render Item ──────────────────────────────────────────
  const renderItem = ({ item: member }) => {
    const cols = getColumnConfig(member);
    const assignedSchools = member.assigned_school_ids || [];
    const roleStyle = ROLE_COLORS[member.role] || { bg: "#E2E8F0", text: "#475569" };

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{member.full_name?.[0] || "?"}</Text>
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardName}>{member.full_name}</Text>
            <Text style={styles.cardEmail}>{member.email}</Text>
          </View>
          <View style={[styles.rolePill, { backgroundColor: roleStyle.bg }]}>
            <Text style={[styles.rolePillText, { color: roleStyle.text }]}>
              {ROLE_DISPLAY[member.role] || member.role}
            </Text>
          </View>
        </View>

        {assignedSchools.length > 0 && (
          <View style={styles.schoolsContainer}>
            {assignedSchools.map((sid) => (
              <View key={sid} style={styles.schoolChip}>
                <Text style={styles.schoolChipText}>
                  {SCHOOL_NAMES[sid] || `School ${sid}`}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* ── Horizontal permission toggles (like React web) ── */}
        <View style={styles.permissionsContainer}>
          {headerColumns.map((hf) => {
            const col = cols.find((x) => x.field === hf);
            if (!col || !col.visible) return null;
            const isUpdating = updatingId === `${member.user_id}-${hf}`;
            return (
              <View key={hf} style={styles.permissionItem}>
                <Text style={styles.permissionLabel}>{COLUMN_LABELS[hf]}</Text>
                {col.locked ? (
                  <Ionicons name="lock-closed" size={18} color="#CBD5E1" />
                ) : isUpdating ? (
                  <ActivityIndicator size="small" color="#5BB8D4" />
                ) : (
                  <Switch
                    value={member[hf] || false}
                    onValueChange={() => handleToggle(member, hf)}
                    trackColor={{ false: "#E2E8F0", true: "#5BB8D4" }}
                    thumbColor={member[hf] ? "#fff" : "#f4f3f4"}
                    ios_backgroundColor="#E2E8F0"
                  />
                )}
              </View>
            );
          })}
        </View>
      </View>
    );
  };

  // ─── Main Render ──────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#5BB8D4" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading staff...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <ScrollView
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Header ────────────────────────────────────────── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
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
            <View style={styles.headerIcon}>
              <MaterialCommunityIcons name="security" size={22} color="#F5D800" />
            </View>
            <View>
              <Text style={styles.headerTitle}>Permission Management</Text>
              <Text style={styles.headerSub}>
                {filteredStaff.length} member{filteredStaff.length !== 1 ? "s" : ""} · Configure access
              </Text>
            </View>
          </View>
        </View>

        {/* ─── Global Settings (Admin only) ────────────────── */}
        {isAdmin && (
          <View style={styles.globalSettingsCard}>
            <View style={styles.globalSettingsHeader}>
              <MaterialCommunityIcons name="cog" size={24} color="#5BB8D4" />
              <View>
                <Text style={styles.globalSettingsTitle}>Global Settings</Text>
                <Text style={styles.globalSettingsSub}>School-wide configuration</Text>
              </View>
            </View>
            <View style={styles.globalSettingsDivider} />
            <View style={styles.globalSettingRow}>
              <View style={styles.globalSettingInfo}>
                <Text style={styles.globalSettingLabel}>Require Approval for Student Edits</Text>
                <Text style={styles.globalSettingDesc}>
                  When enabled, any staff (except Admins) editing a student record will generate an edit request.
                </Text>
              </View>
              <Switch
                value={!!globalSettings.student_edit_requires_approval}
                onValueChange={(val) => handleGlobalSettingChange("student_edit_requires_approval", val)}
                disabled={loadingSettings}
                trackColor={{ false: "#E2E8F0", true: "#5BB8D4" }}
                thumbColor={globalSettings.student_edit_requires_approval ? "#fff" : "#f4f3f4"}
                ios_backgroundColor="#E2E8F0"
              />
            </View>
          </View>
        )}

        {/* ─── Search ────────────────────────────────────────── */}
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

        {/* ─── Stats ────────────────────────────────────────── */}
        {filteredStaff.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.statsRow}>
            <View style={styles.statCard}>
              <MaterialCommunityIcons name="account-group" size={24} color="#5BB8D4" />
              <View>
                <Text style={styles.statValue}>{filteredStaff.length}</Text>
                <Text style={styles.statLabel}>Total Staff</Text>
              </View>
            </View>
            <View style={styles.statCard}>
              <MaterialCommunityIcons name="toggle-switch" size={24} color="#5BB8D4" />
              <View>
                <Text style={styles.statValue}>{enabledCount}</Text>
                <Text style={styles.statLabel}>Active Permissions</Text>
              </View>
            </View>
            <View style={styles.statCard}>
              <MaterialCommunityIcons name="layers" size={24} color="#5BB8D4" />
              <View>
                <Text style={styles.statValue}>{rolesCount}</Text>
                <Text style={styles.statLabel}>Roles Present</Text>
              </View>
            </View>
          </ScrollView>
        )}

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* ─── List ────────────────────────────────────────── */}
        {filteredStaff.length === 0 ? (
          <View style={styles.emptyState}>
            <MaterialCommunityIcons name="account-off" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No staff found</Text>
            <Text style={styles.emptySub}>
              {search ? "Try adjusting your search." : "You don't have anyone under your scope."}
            </Text>
          </View>
        ) : (
          <View style={styles.listContainer}>
            {pagedStaff.map((member) => (
              <View key={member.user_id}>{renderItem({ item: member })}</View>
            ))}

            {/* ─── Pagination ────────────────────────────────── */}
            {totalPages > 1 && (
              <View style={styles.pagination}>
                <TouchableOpacity
                  style={[styles.pageButton, page === 1 && styles.pageButtonDisabled]}
                  onPress={() => setPage(page - 1)}
                  disabled={page === 1}
                >
                  <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
                </TouchableOpacity>

                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  let p = i + 1;
                  if (totalPages > 5) {
                    if (page > 3 && i === 1) return { type: "ellipsis", key: "ellipsis1" };
                    if (page < totalPages - 2 && i === 3) return { type: "ellipsis", key: "ellipsis2" };
                    if (i === 0) p = 1;
                    else if (i === 1) p = page > 3 ? page - 1 : 2;
                    else if (i === 2) p = page > 3 ? (page < totalPages - 2 ? page : totalPages - 2) : 3;
                    else if (i === 3) p = page < totalPages - 2 ? page + 1 : totalPages - 1;
                    else if (i === 4) p = totalPages;
                  }
                  return { type: "number", key: String(p), value: p };
                }).map((item) => {
                  if (item.type === "ellipsis") {
                    return <Text key={item.key} style={styles.pageEllipsis}>…</Text>;
                  }
                  return (
                    <TouchableOpacity
                      key={item.key}
                      style={[styles.pageNumber, page === item.value && styles.pageNumberActive]}
                      onPress={() => setPage(item.value)}
                    >
                      <Text style={[styles.pageNumberText, page === item.value && styles.pageNumberTextActive]}>
                        {item.value}
                      </Text>
                    </TouchableOpacity>
                  );
                })}

                <TouchableOpacity
                  style={[styles.pageButton, page === totalPages && styles.pageButtonDisabled]}
                  onPress={() => setPage(page + 1)}
                  disabled={page === totalPages}
                >
                  <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f7fb" },
  center: { justifyContent: "center", alignItems: "center" },
  scrollView: { flex: 1 },

  // Header
  header: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  headerLeft: { flexDirection: "row", alignItems: "center" },
  backButton: { marginRight: 10 },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#0C1A22",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  headerTitle: { fontSize: 20, fontWeight: "800", color: "#0C1A22" },
  headerSub: { fontSize: 13, color: "#64748B", marginTop: 2 },

  // Global Settings
  globalSettingsCard: {
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 14,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  globalSettingsHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  globalSettingsTitle: { fontSize: 16, fontWeight: "700", color: "#0C1A22" },
  globalSettingsSub: { fontSize: 12, color: "#64748B" },
  globalSettingsDivider: { height: 1, backgroundColor: "#E2E8F0", marginVertical: 12 },
  globalSettingRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 12 },
  globalSettingInfo: { flex: 1 },
  globalSettingLabel: { fontSize: 14, fontWeight: "600", color: "#0C1A22" },
  globalSettingDesc: { fontSize: 12, color: "#64748B", marginTop: 2, lineHeight: 16 },

  // Search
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
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, color: "#111827" },

  // Stats
  statsRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    marginTop: 14,
    marginBottom: 10,
  },
  statCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginRight: 12,
    minWidth: 120,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  statValue: { fontSize: 20, fontWeight: "800", color: "#0C1A22", marginLeft: 10 },
  statLabel: { fontSize: 12, color: "#64748B", marginLeft: 10 },

  // Error
  errorContainer: {
    backgroundColor: "#FEF2F2",
    marginHorizontal: 16,
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  errorText: { color: "#DC2626", fontSize: 14 },

  // List
  listContainer: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 20 },

  // Card
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardHeader: { flexDirection: "row", alignItems: "center" },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#5BB8D4",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatarText: { color: "#fff", fontSize: 18, fontWeight: "700" },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 16, fontWeight: "700", color: "#0C1A22" },
  cardEmail: { fontSize: 13, color: "#64748B", marginTop: 2 },
  rolePill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  rolePillText: { fontSize: 12, fontWeight: "700" },

  // Schools
  schoolsContainer: { flexDirection: "row", flexWrap: "wrap", marginTop: 10, marginBottom: 6 },
  schoolChip: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 4,
  },
  schoolChipText: { fontSize: 11, color: "#64748B" },

  // ── Horizontal permission toggles ──
  permissionsContainer: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 12,
    flexDirection: "row",
    justifyContent: "space-around",
    flexWrap: "wrap",
  },
  permissionItem: {
    alignItems: "center",
    marginHorizontal: 4,
    minWidth: 80,
  },
  permissionLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 4,
    textAlign: "center",
  },

  // Empty state
  emptyState: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 40, paddingTop: 60 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: "#0C1A22", marginTop: 12 },
  emptySub: { fontSize: 14, color: "#64748B", textAlign: "center", marginTop: 4 },

  // Pagination
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    marginTop: 4,
  },
  pageButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 4,
  },
  pageButtonDisabled: { borderColor: "#F1F5F9" },
  pageNumber: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 4,
  },
  pageNumberActive: { backgroundColor: "#0C1A22", borderColor: "#0C1A22" },
  pageNumberText: { fontSize: 14, fontWeight: "600", color: "#64748B" },
  pageNumberTextActive: { color: "#fff" },
  pageEllipsis: { fontSize: 16, color: "#64748B", marginHorizontal: 4, width: 36, textAlign: "center" },
});

