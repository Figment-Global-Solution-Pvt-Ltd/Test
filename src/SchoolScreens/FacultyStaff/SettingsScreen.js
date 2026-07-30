// // screens/SettingsScreen.js
// import React, { useState, useEffect, useCallback, useMemo } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   FlatList,
//   TouchableOpacity,
//   TextInput,
//   Switch,
//   ActivityIndicator,
//   RefreshControl,
//   Alert,
//   Dimensions,
//   ScrollView,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { SafeAreaView } from "react-native-safe-area-context";
// import {API_URL} from "@env"

// const { width } = Dimensions.get("window");
// const PAGE_SIZE = 6;

// // ─── Constants ──────────────────────────────────────────────
// const SCHOOL_NAMES = {
//   1: "SFS Pre-Primary School",
//   2: "SFS Primary School",
//   3: "SFS Middle & High School",
//   4: "SFS Junior College",
// };

// const ROLE_LABELS = {
//   ADMIN: "Admin",
//   OFFICE_ADMIN: "Office Admin",
//   CLERK: "Clerk",
//   TEACHER: "Assistant Teacher",
//   LIBRARIAN: "Librarian",
//   LAB_ASSISTANT: "Lab Assistant",
//   GUARD: "Guard",
// };

// const ROLE_COLORS = {
//   ADMIN: { bg: "rgba(12,26,34,0.12)", text: "#0C1A22" },
//   OFFICE_ADMIN: { bg: "rgba(25,118,210,0.10)", text: "#1565C0" },
//   CLERK: { bg: "rgba(26,74,58,0.10)", text: "#1A4A3A" },
//   TEACHER: { bg: "rgba(91,184,212,0.15)", text: "#1B3A50" },
//   LIBRARIAN: { bg: "rgba(156,39,176,0.10)", text: "#7B1FA2" },
//   LAB_ASSISTANT: { bg: "rgba(91,184,212,0.14)", text: "#1B3A50" },
//   GUARD: { bg: "rgba(232,123,30,0.12)", text: "#92400E" },
// };

// const COLUMN_LABELS = {
//   can_edit: "Can Edit",
//   can_delete: "Can Delete",
//   can_grant_permissions: "Grant Perms",
// };

// // ─── Permission Matrix ─────────────────────────────────────
// // Which permissions can each role manage (for admin)
// const PERMISSION_MATRIX = {
//   OFFICE_ADMIN: ["can_edit", "can_delete", "can_grant_permissions"],
//   CLERK: ["can_edit", "can_delete"],
//   LIBRARIAN: ["can_edit", "can_delete"],
//   GUARD: ["can_edit", "can_delete"],
//   TEACHER: ["can_edit", "can_delete"],
// };

// const getStaffRoleLabel = (role) => ROLE_LABELS[role] || role;
// const getPermissionFieldMatrix = (role) => {
//   if (role === "ADMIN") return PERMISSION_MATRIX;
//   return {};
// };

// // ─── Helpers ──────────────────────────────────────────────
// const getInitials = (name) => {
//   if (!name) return "?";
//   return name
//     .split(" ")
//     .map((n) => n[0])
//     .join("")
//     .toUpperCase()
//     .slice(0, 2);
// };

// const formatDate = (dateStr) => {
//   if (!dateStr) return "";
//   const d = new Date(dateStr);
//   return d.toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// };

// // ─── Components ────────────────────────────────────────────
// const RolePill = ({ role }) => {
//   const s = ROLE_COLORS[role] || { bg: "rgba(12,26,34,0.07)", text: "#475569" };
//   return (
//     <View style={[styles.rolePill, { backgroundColor: s.bg }]}>
//       <Text style={[styles.rolePillText, { color: s.text }]}>
//         {getStaffRoleLabel(role)}
//       </Text>
//     </View>
//   );
// };

// const StatCard = ({ icon, label, value }) => (
//   <View style={styles.statCard}>
//     <View style={[styles.statIcon, { backgroundColor: "rgba(91,184,212,0.12)" }]}>
//       <Ionicons name={icon} size={22} color="#5BB8D4" />
//     </View>
//     <View>
//       <Text style={styles.statValue}>{value}</Text>
//       <Text style={styles.statLabel}>{label}</Text>
//     </View>
//   </View>
// );

// // ─── Main Component ──────────────────────────────────────
// export default function SettingsScreen({ navigation }) {
//   const [userRole, setUserRole] = useState("ADMIN"); // For demo; replace with AuthContext
//   const isAdmin = userRole === "ADMIN";
//   const isOfficeAdmin = userRole === "OFFICE_ADMIN";
//   const oaCanEdit = true; // For demo; replace with actual permissions
//   const oaCanDelete = true;
//   const oaCanGrant = true;

//   // ─── State ──────────────────────────────────────────────
//   const [staff, setStaff] = useState([]);
//   const [filteredStaff, setFilteredStaff] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [search, setSearch] = useState("");
//   const [page, setPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);
//   const [updatingId, setUpdatingId] = useState(null);

//   // Global settings (admin only)
//   const [globalSettings, setGlobalSettings] = useState({ student_edit_requires_approval: false });
//   const [loadingSettings, setLoadingSettings] = useState(false);

//   // ─── Fetch Staff ──────────────────────────────────────────
//   const fetchStaff = useCallback(async () => {
//     setLoading(true);
//     try {
//       const url = `${API_URL}/staff`;
//       const response = await fetch(url);
//       const data = await response.json();
//       setStaff(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load staff.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, []);

//   // ─── Fetch Global Settings (Admin only) ──────────────────
//   const fetchGlobalSettings = useCallback(async () => {
//     if (!isAdmin) return;
//     setLoadingSettings(true);
//     try {
//       const response = await fetch(`${API_URL}/settings`);
//       const data = await response.json();
//       setGlobalSettings(data || {});
//     } catch (error) {
//       console.error("Failed to fetch settings:", error);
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

//   // ─── Filter & Paginate ────────────────────────────────────
//   useEffect(() => {
//     const q = search.toLowerCase();
//     const manageableMatrix = getPermissionFieldMatrix(userRole);
//     const isPrivilegedManager = Object.keys(manageableMatrix).length > 0;

//     let filtered = staff
//       .filter((s) => {
//         // Role-based filtering
//         if (isPrivilegedManager) {
//           return !!manageableMatrix[s.role];
//         } else if (isOfficeAdmin) {
//           return s.role === "CLERK" && (s.assigned_school_ids || []).some((id) => true); // simplified
//         }
//         return false;
//       })
//       .filter((s) => {
//         const searchStr = `${s.full_name} ${s.email} ${s.role}`.toLowerCase();
//         return searchStr.includes(q);
//       })
//       .sort((a, b) => {
//         const order = { ADMIN: -2, OFFICE_ADMIN: 3, CLERK: 4, TEACHER: 6, LIBRARIAN: 7, LAB_ASSISTANT: 8, GUARD: 9 };
//         return (order[a.role] ?? 99) - (order[b.role] ?? 99);
//       });

//     setFilteredStaff(filtered);
//     setTotalPages(Math.ceil(filtered.length / PAGE_SIZE));
//     setPage(1);
//   }, [staff, search, userRole, isOfficeAdmin]);

//   const paginatedStaff = useMemo(() => {
//     const start = (page - 1) * PAGE_SIZE;
//     const end = start + PAGE_SIZE;
//     return filteredStaff.slice(start, end);
//   }, [filteredStaff, page]);

//   // ─── Toggle Permission ────────────────────────────────────
//   const handleToggle = async (targetUser, field) => {
//     if (!targetUser?.user_id) return;
//     setUpdatingId(`${targetUser.user_id}-${field}`);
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
//       fetchStaff();
//     } catch (error) {
//       Alert.alert("Error", "Failed to update permission.");
//     } finally {
//       setUpdatingId(null);
//     }
//   };

//   // ─── Global Setting Toggle ────────────────────────────────
//   const handleGlobalSettingChange = async (key, value) => {
//     setGlobalSettings((prev) => ({ ...prev, [key]: value }));
//     try {
//       const response = await fetch(`${API_URL}/settings/${key}`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ value }),
//       });
//       if (!response.ok) throw new Error("Update failed");
//       Alert.alert("Success", "Global setting updated.");
//     } catch (error) {
//       setGlobalSettings((prev) => ({ ...prev, [key]: !value }));
//       Alert.alert("Error", "Failed to update global setting.");
//     }
//   };

//   // ─── Get Column Config ────────────────────────────────────
//   const getColumnConfig = (targetUser) => {
//     const manageableMatrix = getPermissionFieldMatrix(userRole);
//     const isPrivilegedManager = Object.keys(manageableMatrix).length > 0;
//     if (isPrivilegedManager) {
//       const manageable = manageableMatrix[targetUser.role] || [];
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

//   // ─── Header Columns ──────────────────────────────────────
//   const headerColumns = useMemo(() => {
//     const manageableMatrix = getPermissionFieldMatrix(userRole);
//     const isPrivilegedManager = Object.keys(manageableMatrix).length > 0;
//     if (isPrivilegedManager) {
//       const cols = ["can_edit", "can_delete"];
//       if (filteredStaff.some((u) => manageableMatrix[u.role]?.includes("can_grant_permissions"))) {
//         cols.push("can_grant_permissions");
//       }
//       return cols;
//     }
//     if (isOfficeAdmin) {
//       const cols = [];
//       if (oaCanEdit) cols.push("can_edit");
//       if (oaCanDelete) cols.push("can_delete");
//       return cols;
//     }
//     return [];
//   }, [userRole, filteredStaff, isOfficeAdmin, oaCanEdit, oaCanDelete]);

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

//   // ─── Render Staff Item ──────────────────────────────────
//   const renderStaffItem = ({ item: member }) => {
//     const cols = getColumnConfig(member);
//     const assignedSchools = member.assigned_school_ids || [];

//     return (
//       <View style={styles.staffCard}>
//         <View style={styles.cardHeader}>
//           <View style={styles.avatarContainer}>
//             <View style={styles.avatar}>
//               <Text style={styles.avatarText}>{getInitials(member.full_name)}</Text>
//             </View>
//           </View>
//           <View style={styles.cardInfo}>
//             <Text style={styles.name}>{member.full_name}</Text>
//             <Text style={styles.email}>{member.email}</Text>
//           </View>
//           <RolePill role={member.role} />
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
//             const isUpdating = updatingId === `${member.user_id}-${hf}`;
//             if (!col) return null;
//             return (
//               <View key={hf} style={styles.permissionRow}>
//                 <Text style={styles.permissionLabel}>{COLUMN_LABELS[hf]}</Text>
//                 {!col.visible ? (
//                   <Text style={styles.permissionDash}>—</Text>
//                 ) : col.locked ? (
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

//   // ─── Render ──────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#5BB8D4" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading...</Text>
//       </SafeAreaView>
//     );
//   }

//   // Teacher access restriction
//   if (userRole === "TEACHER") {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <Text style={styles.accessDenied}>You do not have access to this page.</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <ScrollView
//         contentContainerStyle={styles.scrollContent}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         showsVerticalScrollIndicator={false}
//       >
//         {/* ─── Global Settings (Admin Only) ──────────────────── */}
//         {isAdmin && (
//           <View style={styles.globalSettingsCard}>
//             <View style={styles.globalSettingsHeader}>
//               <View style={styles.globalSettingsIcon}>
//                 <Ionicons name="settings" size={22} color="#5BB8D4" />
//               </View>
//               <View>
//                 <Text style={styles.globalSettingsTitle}>Global Settings</Text>
//                 <Text style={styles.globalSettingsSub}>School-wide configuration and workflow toggles</Text>
//               </View>
//             </View>
//             <View style={styles.divider} />
//             <View style={styles.globalSettingRow}>
//               <View style={{ flex: 1 }}>
//                 <Text style={styles.globalSettingLabel}>Require Approval for Student Edits</Text>
//                 <Text style={styles.globalSettingDesc}>
//                   When enabled, any staff (except Admins) editing a student record will generate an edit request that must be approved by an Admin instead of immediately modifying the record.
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

//         {/* ─── Permission Management Header ────────────────── */}
//         <View style={styles.permissionHeader}>
//           <View style={styles.permissionHeaderLeft}>
//             <View style={styles.permissionIcon}>
//               <Ionicons name="shield-checkmark" size={22} color="#F5D800" />
//             </View>
//             <View>
//               <Text style={styles.permissionTitle}>Permission Management</Text>
//               <Text style={styles.permissionSub}>
//                 {totalStaff} member{totalStaff !== 1 ? "s" : ""} · Configure access levels for staff
//               </Text>
//             </View>
//           </View>
//           <View style={styles.searchContainer}>
//             <Ionicons name="search" size={18} color="#64748B" />
//             <TextInput
//               style={styles.searchInput}
//               placeholder="Search staff..."
//               value={search}
//               onChangeText={setSearch}
//               placeholderTextColor="#94A3B8"
//             />
//           </View>
//         </View>

//         {/* ─── Stats ────────────────────────────────────────── */}
//         {totalStaff > 0 && (
//           <View style={styles.statsRow}>
//             <StatCard icon="people-outline" label="Total Staff" value={totalStaff} />
//             <StatCard icon="toggle-outline" label="Active Permissions" value={enabledCount} />
//             <StatCard icon="layers-outline" label="Roles Present" value={rolesCount} />
//           </View>
//         )}

//         {/* ─── Staff List ───────────────────────────────────── */}
//         {totalStaff === 0 ? (
//           <View style={styles.emptyState}>
//             <Ionicons name="people-outline" size={48} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No staff found</Text>
//             <Text style={styles.emptySub}>
//               {search ? "Try adjusting your search." : "You don't have anyone under your scope to manage permissions for."}
//             </Text>
//           </View>
//         ) : (
//           <FlatList
//             data={paginatedStaff}
//             keyExtractor={(item) => String(item.user_id)}
//             renderItem={renderStaffItem}
//             scrollEnabled={false}
//             contentContainerStyle={styles.listContent}
//             showsVerticalScrollIndicator={false}
//           />
//         )}

//         {/* ─── Pagination ───────────────────────────────────── */}
//         {totalPages > 1 && (
//           <View style={styles.pagination}>
//             <TouchableOpacity
//               style={[styles.pageBtn, page === 1 && styles.pageBtnDisabled]}
//               onPress={() => setPage(page - 1)}
//               disabled={page === 1}
//             >
//               <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
//             </TouchableOpacity>
//             <Text style={styles.pageText}>{page} / {totalPages}</Text>
//             <TouchableOpacity
//               style={[styles.pageBtn, page === totalPages && styles.pageBtnDisabled]}
//               onPress={() => setPage(page + 1)}
//               disabled={page === totalPages}
//             >
//               <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
//             </TouchableOpacity>
//           </View>
//         )}
//       </ScrollView>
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
//   accessDenied: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#C0381A",
//     textAlign: "center",
//   },
//   scrollContent: {
//     padding: 16,
//     paddingBottom: 40,
//   },

//   // ── Global Settings ─────────────────────────────────────
//   globalSettingsCard: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 16,
//     marginBottom: 20,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   globalSettingsHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 12,
//     gap: 12,
//   },
//   globalSettingsIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 10,
//     backgroundColor: "rgba(91,184,212,0.12)",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   globalSettingsTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   globalSettingsSub: {
//     fontSize: 13,
//     color: "#64748B",
//   },
//   divider: {
//     height: 1,
//     backgroundColor: "#E2E8F0",
//     marginBottom: 12,
//   },
//   globalSettingRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     gap: 12,
//   },
//   globalSettingLabel: {
//     fontSize: 15,
//     fontWeight: "600",
//     color: "#0C1A22",
//     marginBottom: 4,
//   },
//   globalSettingDesc: {
//     fontSize: 13,
//     color: "#64748B",
//     lineHeight: 18,
//   },

//   // ── Permission Header ───────────────────────────────────
//   permissionHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 16,
//     flexWrap: "wrap",
//     gap: 10,
//   },
//   permissionHeaderLeft: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 12,
//   },
//   permissionIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 10,
//     backgroundColor: "#0C1A22",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   permissionTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   permissionSub: {
//     fontSize: 13,
//     color: "#64748B",
//   },
//   searchContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     paddingHorizontal: 10,
//     height: 40,
//     flex: 1,
//     minWidth: 150,
//   },
//   searchInput: {
//     flex: 1,
//     fontSize: 14,
//     color: "#0C1A22",
//     paddingVertical: 4,
//     paddingHorizontal: 6,
//   },

//   // ── Stats ────────────────────────────────────────────────
//   statsRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginBottom: 16,
//     gap: 10,
//   },
//   statCard: {
//     flex: 1,
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 12,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 10,
//   },
//   statIcon: {
//     width: 36,
//     height: 36,
//     borderRadius: 8,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   statValue: {
//     fontSize: 20,
//     fontWeight: "800",
//     color: "#0C1A22",
//   },
//   statLabel: {
//     fontSize: 11,
//     color: "#64748B",
//     fontWeight: "600",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },

//   // ── Staff List ──────────────────────────────────────────
//   listContent: {
//     paddingBottom: 16,
//   },
//   staffCard: {
//     backgroundColor: "#fff",
//     borderRadius: 14,
//     padding: 14,
//     marginBottom: 12,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   cardHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 8,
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
//   cardInfo: {
//     flex: 1,
//   },
//   name: {
//     fontSize: 15,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   email: {
//     fontSize: 12,
//     color: "#64748B",
//   },
//   rolePill: {
//     paddingHorizontal: 8,
//     paddingVertical: 3,
//     borderRadius: 12,
//   },
//   rolePillText: {
//     fontSize: 11,
//     fontWeight: "700",
//   },
//   schoolsContainer: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 4,
//     marginBottom: 10,
//   },
//   schoolChip: {
//     backgroundColor: "#F1F5F9",
//     paddingHorizontal: 6,
//     paddingVertical: 2,
//     borderRadius: 10,
//   },
//   schoolChipText: {
//     fontSize: 10,
//     color: "#64748B",
//     fontWeight: "500",
//   },
//   permissionsContainer: {
//     borderTopWidth: 1,
//     borderTopColor: "#F1F5F9",
//     paddingTop: 10,
//   },
//   permissionRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingVertical: 4,
//   },
//   permissionLabel: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#475569",
//   },
//   permissionDash: {
//     fontSize: 16,
//     color: "#D1D5DB",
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

//   // ── Pagination ──────────────────────────────────────────
//   pagination: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     gap: 16,
//     paddingVertical: 12,
//     backgroundColor: "#fff",
//     borderRadius: 12,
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
// });

// ===========


// screens/SettingsScreen.js

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Switch,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Dimensions,
  ScrollView,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { API_URL } from "@env";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const isMobile = width < 768;
const PAGE_SIZE = 6;

// ─── Constants ──────────────────────────────────────────────
const SCHOOL_NAMES = {
  1: "SFS Pre-Primary School",
  2: "SFS Primary School",
  3: "SFS Middle & High School",
  4: "SFS Junior College",
};

const ROLE_LABELS = {
  ADMIN: "Admin",
  OFFICE_ADMIN: "Office Admin",
  CLERK: "Clerk",
  TEACHER: "Teacher",
  SUBJECT_TEACHER: "Subject Teacher",
  LIBRARIAN: "Librarian",
  LAB_ASSISTANT: "Lab Assistant",
  GUARD: "Guard",
  HEAD_MASTER: "Head Master",
  HEAD_MINISTER: "Head Minister",
  VICE_PRINCIPAL: "Vice Principal",
  SUPERVISOR: "Supervisor",
  ACCOUNTANT: "Accountant",
};

const ROLE_COLORS = {
  ADMIN: { bg: "rgba(12,26,34,0.12)", text: "#0C1A22" },
  VICE_PRINCIPAL: { bg: "rgba(211,47,47,0.10)", text: "#D32F2F" },
  SUPERVISOR: { bg: "rgba(255,152,0,0.15)", text: "#E65100" },
  OFFICE_ADMIN: { bg: "rgba(25,118,210,0.10)", text: "#1565C0" },
  HEAD_MASTER: { bg: "rgba(12,26,34,0.10)", text: "#0C1A22" },
  HEAD_MINISTER: { bg: "rgba(12,26,34,0.10)", text: "#0C1A22" },
  CLERK: { bg: "rgba(26,74,58,0.10)", text: "#1A4A3A" },
  ACCOUNTANT: { bg: "rgba(214,96,23,0.10)", text: "#C65C12" },
  LIBRARIAN: { bg: "rgba(156,39,176,0.10)", text: "#7B1FA2" },
  LAB_ASSISTANT: { bg: "rgba(91,184,212,0.14)", text: "#1B3A50" },
  GUARD: { bg: "rgba(232,123,30,0.12)", text: "#92400E" },
  TEACHER: { bg: "rgba(91,184,212,0.15)", text: "#1B3A50" },
  SUBJECT_TEACHER: { bg: "rgba(91,184,212,0.12)", text: "#1B3A50" },
};

const COLUMN_LABELS = {
  can_edit: "Can Edit",
  can_delete: "Can Delete",
  can_grant_permissions: "Grant Perms",
};

// ─── Permission Matrix ─────────────────────────────────────
const PERMISSION_MATRIX = {
  OFFICE_ADMIN: ["can_edit", "can_delete", "can_grant_permissions"],
  CLERK: ["can_edit", "can_delete"],
  LIBRARIAN: ["can_edit", "can_delete"],
  GUARD: ["can_edit", "can_delete"],
  TEACHER: ["can_edit", "can_delete"],
  SUBJECT_TEACHER: ["can_edit", "can_delete"],
  LAB_ASSISTANT: ["can_edit", "can_delete"],
};

const getStaffRoleLabel = (role) => ROLE_LABELS[role] || role;

const getPermissionFieldMatrix = (role) => {
  if (role === "ADMIN") return PERMISSION_MATRIX;
  return {};
};

// ─── Helpers ──────────────────────────────────────────────
const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

// ─── Components ────────────────────────────────────────────
const RolePill = ({ role }) => {
  const s = ROLE_COLORS[role] || { bg: "rgba(12,26,34,0.07)", text: "#475569" };
  return (
    <View style={[styles.rolePill, { backgroundColor: s.bg }]}>
      <Text style={[styles.rolePillText, { color: s.text }]}>
        {getStaffRoleLabel(role)}
      </Text>
    </View>
  );
};

const StatCard = ({ icon, label, value }) => (
  <View style={styles.statCard}>
    <View style={[styles.statIcon, { backgroundColor: "rgba(91,184,212,0.12)" }]}>
      <Ionicons name={icon} size={22} color="#5BB8D4" />
    </View>
    <View style={styles.statContent}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  </View>
);

// ─── Main Component ──────────────────────────────────────
export default function SettingsScreen({ navigation }) {
  // ─── State ──────────────────────────────────────────────
  const [staff, setStaff] = useState([]);
  const [filteredStaff, setFilteredStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [updatingId, setUpdatingId] = useState(null);

  // User context - replace with actual AuthContext
  const [userRole, setUserRole] = useState("ADMIN");
  const isAdmin = userRole === "ADMIN";
  const isOfficeAdmin = userRole === "OFFICE_ADMIN";
  const oaCanEdit = true;
  const oaCanDelete = true;
  const oaCanGrant = true;

  // Global settings (admin only)
  const [globalSettings, setGlobalSettings] = useState({ 
    student_edit_requires_approval: false 
  });
  const [loadingSettings, setLoadingSettings] = useState(false);

  // ─── Fetch Staff ──────────────────────────────────────────
  const fetchStaff = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/staff`);
      const data = await response.json();
      setStaff(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("Error", "Failed to load staff.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const fetchGlobalSettings = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingSettings(true);
    try {
      const response = await fetch(`${API_URL}/settings`);
      const data = await response.json();
      setGlobalSettings(data || {});
    } catch (error) {
      console.error("Failed to fetch settings:", error);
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

  // ─── Filter & Paginate ────────────────────────────────────
  useEffect(() => {
    const q = search.toLowerCase();
    const manageableMatrix = getPermissionFieldMatrix(userRole);
    const isPrivilegedManager = Object.keys(manageableMatrix).length > 0;

    let filtered = staff
      .filter((s) => {
        if (isPrivilegedManager) {
          return !!manageableMatrix[s.role];
        } else if (isOfficeAdmin) {
          return s.role === "CLERK";
        }
        return false;
      })
      .filter((s) => {
        const searchStr = `${s.full_name} ${s.email} ${s.role}`.toLowerCase();
        return searchStr.includes(q);
      })
      .sort((a, b) => {
        const order = {
          ADMIN: -2,
          HEAD_MASTER: -1,
          HEAD_MINISTER: 0,
          VICE_PRINCIPAL: 1,
          SUPERVISOR: 2,
          OFFICE_ADMIN: 3,
          CLERK: 4,
          ACCOUNTANT: 5,
          TEACHER: 6,
          SUBJECT_TEACHER: 7,
          LIBRARIAN: 8,
          LAB_ASSISTANT: 9,
          GUARD: 10,
        };
        return (order[a.role] ?? 99) - (order[b.role] ?? 99);
      });

    setFilteredStaff(filtered);
    setTotalPages(Math.ceil(filtered.length / PAGE_SIZE));
    setPage(1);
  }, [staff, search, userRole, isOfficeAdmin]);

  const paginatedStaff = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    return filteredStaff.slice(start, end);
  }, [filteredStaff, page]);

  // ─── Toggle Permission ────────────────────────────────────
  const handleToggle = async (targetUser, field) => {
    if (!targetUser?.user_id) return;
    setUpdatingId(`${targetUser.user_id}-${field}`);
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
      Alert.alert("Success", "Permission updated successfully.");
      fetchStaff();
    } catch (error) {
      Alert.alert("Error", "Failed to update permission.");
    } finally {
      setUpdatingId(null);
    }
  };

  // ─── Global Setting Toggle ────────────────────────────────
  const handleGlobalSettingChange = async (key, value) => {
    setGlobalSettings((prev) => ({ ...prev, [key]: value }));
    try {
      const response = await fetch(`${API_URL}/settings/${key}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value }),
      });
      if (!response.ok) throw new Error("Update failed");
      Alert.alert("Success", "Global setting updated.");
    } catch (error) {
      setGlobalSettings((prev) => ({ ...prev, [key]: !value }));
      Alert.alert("Error", "Failed to update global setting.");
    }
  };

  // ─── Get Column Config ────────────────────────────────────
  const getColumnConfig = (targetUser) => {
    const manageableMatrix = getPermissionFieldMatrix(userRole);
    const isPrivilegedManager = Object.keys(manageableMatrix).length > 0;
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

  // ─── Header Columns ──────────────────────────────────────
  const headerColumns = useMemo(() => {
    const manageableMatrix = getPermissionFieldMatrix(userRole);
    const isPrivilegedManager = Object.keys(manageableMatrix).length > 0;
    if (isPrivilegedManager) {
      const cols = ["can_edit", "can_delete"];
      if (filteredStaff.some((u) => manageableMatrix[u.role]?.includes("can_grant_permissions"))) {
        cols.push("can_grant_permissions");
      }
      return cols;
    }
    if (isOfficeAdmin) {
      const cols = [];
      if (oaCanEdit) cols.push("can_edit");
      if (oaCanDelete) cols.push("can_delete");
      return cols;
    }
    return [];
  }, [userRole, filteredStaff, isOfficeAdmin, oaCanEdit, oaCanDelete]);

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

  // ─── Render Staff Item ──────────────────────────────────
  const renderStaffItem = ({ item: member }) => {
    const cols = getColumnConfig(member);
    const assignedSchools = member.assigned_school_ids || [];

    return (
      <View style={styles.staffCard}>
        <View style={styles.cardHeader}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitials(member.full_name)}</Text>
            </View>
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.name}>{member.full_name}</Text>
            <Text style={styles.email}>{member.email}</Text>
          </View>
          <RolePill role={member.role} />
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

        <View style={styles.permissionsContainer}>
          {headerColumns.map((hf) => {
            const col = cols.find((x) => x.field === hf);
            const isUpdating = updatingId === `${member.user_id}-${hf}`;
            if (!col) return null;
            return (
              <View key={hf} style={styles.permissionRow}>
                <Text style={styles.permissionLabel}>{COLUMN_LABELS[hf]}</Text>
                {!col.visible ? (
                  <Text style={styles.permissionDash}>—</Text>
                ) : col.locked ? (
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

  // ─── Render ──────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#5BB8D4" />
        <Text style={styles.loadingText}>Loading staff...</Text>
      </SafeAreaView>
    );
  }

  // Teacher access restriction
  if (userRole === "TEACHER") {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <Text style={styles.accessDenied}>You do not have access to this page.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Global Settings (Admin Only) ──────────────────── */}
        {isAdmin && (
          <View style={styles.globalSettingsCard}>
            <View style={styles.globalSettingsHeader}>
              <View style={styles.globalSettingsIcon}>
                <Ionicons name="settings" size={22} color="#5BB8D4" />
              </View>
              <View>
                <Text style={styles.globalSettingsTitle}>Global Settings</Text>
                <Text style={styles.globalSettingsSub}>School-wide configuration and workflow toggles</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.globalSettingRow}>
              <View style={styles.globalSettingText}>
                <Text style={styles.globalSettingLabel}>Require Approval for Student Edits</Text>
                <Text style={styles.globalSettingDesc}>
                  When enabled, any staff (except Admins) editing a student record will generate an edit request that must be approved by an Admin instead of immediately modifying the record.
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

        {/* ─── Permission Management Header ────────────────── */}
        <View style={styles.permissionHeader}>
          <View style={styles.permissionHeaderLeft}>
            <View style={styles.permissionIcon}>
              <Ionicons name="shield-checkmark" size={22} color="#F5D800" />
            </View>
            <View>
              <Text style={styles.permissionTitle}>Permission Management</Text>
              <Text style={styles.permissionSub}>
                {totalStaff} member{totalStaff !== 1 ? "s" : ""} · Configure access levels for staff
              </Text>
            </View>
          </View>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={18} color="#64748B" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search staff..."
              value={search}
              onChangeText={setSearch}
              placeholderTextColor="#94A3B8"
            />
          </View>
        </View>

        {/* ─── Stats ────────────────────────────────────────── */}
        {totalStaff > 0 && (
          <View style={styles.statsRow}>
            <StatCard icon="people-outline" label="Total Staff" value={totalStaff} />
            <StatCard icon="toggle-outline" label="Active Permissions" value={enabledCount} />
            <StatCard icon="layers-outline" label="Roles Present" value={rolesCount} />
          </View>
        )}

        {/* ─── Staff List ───────────────────────────────────── */}
        {totalStaff === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No staff found</Text>
            <Text style={styles.emptySub}>
              {search ? "Try adjusting your search." : "You don't have anyone under your scope to manage permissions for."}
            </Text>
          </View>
        ) : (
          <FlatList
            data={paginatedStaff}
            keyExtractor={(item) => String(item.user_id)}
            renderItem={renderStaffItem}
            scrollEnabled={false}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          />
        )}

        {/* ─── Pagination ───────────────────────────────────── */}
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
      </ScrollView>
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
  loadingText: {
    marginTop: 16,
    color: "#6b7280",
    fontSize: 14,
  },
  accessDenied: {
    fontSize: 18,
    fontWeight: "700",
    color: "#C0381A",
    textAlign: "center",
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },

  // ── Global Settings ─────────────────────────────────────
  globalSettingsCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  globalSettingsHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 12,
  },
  globalSettingsIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "rgba(91,184,212,0.12)",
    justifyContent: "center",
    alignItems: "center",
  },
  globalSettingsTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
  },
  globalSettingsSub: {
    fontSize: 13,
    color: "#64748B",
  },
  divider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginBottom: 12,
  },
  globalSettingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  globalSettingText: {
    flex: 1,
  },
  globalSettingLabel: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0C1A22",
    marginBottom: 4,
  },
  globalSettingDesc: {
    fontSize: 13,
    color: "#64748B",
    lineHeight: 18,
    flex: 1,
  },

  // ── Permission Header ───────────────────────────────────
  permissionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    flexWrap: "wrap",
    gap: 10,
  },
  permissionHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  permissionIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#0C1A22",
    justifyContent: "center",
    alignItems: "center",
  },
  permissionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
  },
  permissionSub: {
    fontSize: 13,
    color: "#64748B",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 10,
    height: 40,
    flex: 1,
    minWidth: 150,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#0C1A22",
    paddingVertical: 4,
    paddingHorizontal: 6,
  },

  // ── Stats ────────────────────────────────────────────────
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
  },
  statContent: {
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0C1A22",
  },
  statLabel: {
    fontSize: 10,
    color: "#64748B",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  // ── Staff List ──────────────────────────────────────────
  listContent: {
    paddingBottom: 16,
  },
  staffCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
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
  cardInfo: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0C1A22",
  },
  email: {
    fontSize: 12,
    color: "#64748B",
  },
  rolePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  rolePillText: {
    fontSize: 11,
    fontWeight: "700",
  },
  schoolsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    marginBottom: 10,
  },
  schoolChip: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  schoolChipText: {
    fontSize: 10,
    color: "#64748B",
    fontWeight: "500",
  },
  permissionsContainer: {
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 10,
  },
  permissionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  permissionLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
  },
  permissionDash: {
    fontSize: 16,
    color: "#D1D5DB",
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

  // ── Pagination ──────────────────────────────────────────
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderRadius: 12,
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
});