// // UnassignedStaffScreen.js

// import React, { useState, useEffect, useCallback } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   StatusBar,
//   TouchableOpacity,
//   FlatList,
//   Modal,
//   ScrollView,
//   TextInput,
//   ActivityIndicator,
//   Alert,
// //   SafeAreaView,
//   Dimensions,
//   RefreshControl
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import {SafeAreaView} from "react-native-safe-area-context"
// import {API_URL} from "@env"

// const { width, height } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your server IP

// // ─── Constants ────────────────────────────────────────────
// const SCHOOL_NAMES = {
//   1: "SFS Pre-Primary School",
//   2: "SFS Primary School",
//   3: "SFS Middle & High School",
//   4: "SFS Junior College",
// };

// const ROLE_LABEL = {
//   CLERK: "Clerk",
//   TEACHER: "Assistant Teacher",
//   LIBRARIAN: "Librarian",
//   LAB_ASSISTANT: "Lab Assistant",
//   OFFICE_ADMIN: "Office Admin",
//   GUARD: "Guard",
// };

// const ROLE_COLOR = {
//   CLERK: { bg: "rgba(26,74,58,0.12)", text: "#1A4A3A" },
//   TEACHER: { bg: "rgba(91,184,212,0.15)", text: "#1B3A50" },
//   LIBRARIAN: { bg: "rgba(91,184,212,0.20)", text: "#3A95AF" },
//   LAB_ASSISTANT: { bg: "rgba(124,58,237,0.10)", text: "#5B21B6" },
//   OFFICE_ADMIN: { bg: "rgba(25,118,210,0.12)", text: "#1976D2" },
//   GUARD: { bg: "rgba(232,123,30,0.12)", text: "#92400E" },
// };

// const getInitials = (name) => {
//   if (!name) return "?";
//   const parts = name.trim().split(" ");
//   if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
//   return parts[0][0].toUpperCase();
// };

// // ─── Main Component ──────────────────────────────────────
// export default function UnassignedStaffScreen({ navigation }) {
//   // ─── State ──────────────────────────────────────────────
//   const [staff, setStaff] = useState([]);
//   const [filteredStaff, setFilteredStaff] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [search, setSearch] = useState("");

//   // For assign modal
//   const [assignTarget, setAssignTarget] = useState(null); // staff member
//   const [modalVisible, setModalVisible] = useState(false);
//   const [selectedSchoolIds, setSelectedSchoolIds] = useState([]);
//   const [selectedLabId, setSelectedLabId] = useState("");
//   const [selectedLibraryId, setSelectedLibraryId] = useState("");
//   const [assigning, setAssigning] = useState(false);

//   // Data for dropdowns
//   const [schools, setSchools] = useState([]);
//   const [labs, setLabs] = useState([]);
//   const [libraries, setLibraries] = useState([]);

//   // ─── Fetch Data ────────────────────────────────────────
//   const fetchUnassigned = useCallback(async () => {
//     setLoading(true);
//     try {
//       const response = await fetch(`${API_URL}/staff/all/unassigned`);
//       const data = await response.json();
//       setStaff(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load unassigned staff.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, []);

//   const fetchSchools = useCallback(async () => {
//     try {
//       const response = await fetch(`${API_URL}/schools`);
//       const data = await response.json();
//       setSchools(data);
//     } catch (error) {
//       console.error("Failed to fetch schools:", error);
//     }
//   }, []);

//   const fetchLibraries = useCallback(async () => {
//     try {
//       const response = await fetch(`${API_URL}/library/all`);
//       const data = await response.json();
//       setLibraries(Array.isArray(data) ? data : []);
//     } catch (error) {
//       console.error("Failed to fetch libraries:", error);
//     }
//   }, []);

//   const fetchLabs = useCallback(async () => {
//     try {
//       // The web uses /lab with school_id=1; we'll fetch all labs via a different endpoint or without filter.
//       const response = await fetch(`${API_URL}/lab`);
//       const data = await response.json();
//       setLabs(Array.isArray(data) ? data : []);
//     } catch (error) {
//       console.error("Failed to fetch labs:", error);
//     }
//   }, []);

//   useEffect(() => {
//     fetchUnassigned();
//     fetchSchools();
//     fetchLibraries();
//     fetchLabs();
//   }, [fetchUnassigned, fetchSchools, fetchLibraries, fetchLabs]);

//   // ─── Search ─────────────────────────────────────────────
//   useEffect(() => {
//     if (!search.trim()) {
//       setFilteredStaff(staff);
//     } else {
//       const q = search.toLowerCase();
//       const filtered = staff.filter((s) =>
//         `${s.full_name} ${s.username} ${s.email} ${s.role}`.toLowerCase().includes(q)
//       );
//       setFilteredStaff(filtered);
//     }
//   }, [search, staff]);

//   // ─── Pull to Refresh ────────────────────────────────────
//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchUnassigned();
//   };

//   // ─── Open Assign Modal ──────────────────────────────────
//   const openAssign = (member) => {
//     setAssignTarget(member);
//     setSelectedSchoolIds([]);
//     setSelectedLabId("");
//     setSelectedLibraryId("");
//     setModalVisible(true);
//     // If role is LAB_ASSISTANT, ensure labs are fetched
//     if (member.role === "LAB_ASSISTANT") {
//       fetchLabs();
//     }
//   };

//   // ─── Toggle School Selection ────────────────────────────
//   const toggleSchool = (schoolId) => {
//     setSelectedSchoolIds((prev) =>
//       prev.includes(schoolId) ? prev.filter((id) => id !== schoolId) : [...prev, schoolId]
//     );
//   };

//   // ─── Handle Assign ──────────────────────────────────────
//   const handleAssign = async () => {
//     if (!assignTarget) return;
//     setAssigning(true);
//     try {
//       const role = assignTarget.role;

//       if (role === "LAB_ASSISTANT") {
//         if (!selectedLabId) {
//           Alert.alert("Validation", "Select a lab.");
//           setAssigning(false);
//           return;
//         }
//         const response = await fetch(`${API_URL}/lab/${selectedLabId}/assign`, {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({ user_id: assignTarget.user_id }),
//         });
//         if (!response.ok) throw new Error("Assignment failed");
//       } else if (role === "LIBRARIAN") {
//         if (!selectedLibraryId) {
//           Alert.alert("Validation", "Select a library.");
//           setAssigning(false);
//           return;
//         }
//         // Get existing library data to send with update
//         const lib = libraries.find((l) => l.library_id === Number(selectedLibraryId));
//         if (!lib) throw new Error("Library not found");
//         const response = await fetch(`${API_URL}/library/${selectedLibraryId}`, {
//           method: "PUT",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             ...lib,
//             librarian_user_id: assignTarget.user_id,
//           }),
//         });
//         if (!response.ok) throw new Error("Assignment failed");
//       } else {
//         // CLERK, TEACHER, OFFICE_ADMIN, GUARD → assign to schools
//         if (selectedSchoolIds.length === 0) {
//           Alert.alert("Validation", "Select at least one school.");
//           setAssigning(false);
//           return;
//         }
//         const response = await fetch(`${API_URL}/staff/${assignTarget.user_id}`, {
//           method: "PUT",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             full_name: assignTarget.full_name,
//             email: assignTarget.email,
//             phone_number: assignTarget.phone_number,
//             role: assignTarget.role,
//             school_ids: selectedSchoolIds,
//             school_id: selectedSchoolIds[0], // primary school
//           }),
//         });
//         if (!response.ok) throw new Error("Assignment failed");
//       }

//       Alert.alert("Success", `${assignTarget.full_name} assigned successfully.`);
//       setModalVisible(false);
//       setAssignTarget(null);
//       fetchUnassigned(); // refresh list
//     } catch (error) {
//       Alert.alert("Error", "Failed to assign.");
//     } finally {
//       setAssigning(false);
//     }
//   };

//   // ─── Render Item ────────────────────────────────────────
//   const renderItem = ({ item }) => {
//     const rc = ROLE_COLOR[item.role] || { bg: "rgba(12,26,34,0.07)", text: "#475569" };
//     const fullName = item.full_name || item.username;

//     return (
//       <View style={styles.card}>
//         <View style={styles.cardContent}>
//           <View style={styles.leftContent}>
//             <View style={styles.avatar}>
//               <Text style={styles.avatarText}>{getInitials(fullName)}</Text>
//             </View>
//             <View style={styles.info}>
//               <Text style={styles.name}>{fullName}</Text>
//               <Text style={styles.details}>
//                 @{item.username} · {item.email}
//               </Text>
//             </View>
//           </View>
//           <View style={styles.rightContent}>
//             <View style={[styles.roleChip, { backgroundColor: rc.bg }]}>
//               <Text style={[styles.roleChipText, { color: rc.text }]}>
//                 {ROLE_LABEL[item.role] || item.role}
//               </Text>
//             </View>
//             <TouchableOpacity style={styles.assignButton} onPress={() => openAssign(item)}>
//               <Text style={styles.assignButtonText}>Assign</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </View>
//     );
//   };

//   // ─── Render ─────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#C0381A" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading unassigned staff...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#fff" />

//       {/* Header */}
//       <View style={styles.header}>
//         <View style={styles.headerLeft}>
//           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={26} color="#111827" />
//           </TouchableOpacity>
//           <View style={styles.headerIcon}>
//             <Ionicons name="person-remove" size={22} color="#fff" />
//           </View>
//           <View>
//             <Text style={styles.headerTitle}>Unassigned Staff</Text>
//             <Text style={styles.headerSub}>
//               {filteredStaff.length} member{filteredStaff.length !== 1 ? "s" : ""} not assigned
//             </Text>
//           </View>
//         </View>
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
//         ListEmptyComponent={
//           <View style={styles.emptyState}>
//             <Ionicons name="people-outline" size={48} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No unassigned staff</Text>
//             <Text style={styles.emptySub}>All staff members are assigned.</Text>
//           </View>
//         }
//       />

//       {/* ─── Assign Modal (Bottom Sheet) ─────────────────── */}
//       <Modal
//         visible={modalVisible}
//         transparent
//         animationType="slide"
//         onRequestClose={() => {
//           setModalVisible(false);
//           setAssignTarget(null);
//         }}
//       >
//         <TouchableOpacity
//           style={styles.modalOverlay}
//           activeOpacity={1}
//           onPress={() => {
//             setModalVisible(false);
//             setAssignTarget(null);
//           }}
//         >
//           <View style={styles.modalContent}>
//             <View style={styles.modalHandle} />
//             <Text style={styles.modalTitle}>
//               Assign {assignTarget?.full_name}
//             </Text>

//             <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
//               {/* Role chip */}
//               {assignTarget && (
//                 <View style={[styles.roleChipLarge, { backgroundColor: ROLE_COLOR[assignTarget.role]?.bg || "#E2E8F0" }]}>
//                   <Text style={[styles.roleChipLargeText, { color: ROLE_COLOR[assignTarget.role]?.text || "#475569" }]}>
//                     {ROLE_LABEL[assignTarget.role] || assignTarget.role}
//                   </Text>
//                 </View>
//               )}

//               {/* Role-specific selection */}
//               {assignTarget?.role === "LAB_ASSISTANT" && (
//                 <View style={styles.selectContainer}>
//                   <Text style={styles.selectLabel}>Select Lab</Text>
//                   {labs.map((lab) => (
//                     <TouchableOpacity
//                       key={lab.lab_id}
//                       style={[
//                         styles.selectItem,
//                         selectedLabId === lab.lab_id && styles.selectItemActive,
//                       ]}
//                       onPress={() => setSelectedLabId(lab.lab_id)}
//                     >
//                       <Text
//                         style={[
//                           styles.selectItemText,
//                           selectedLabId === lab.lab_id && styles.selectItemTextActive,
//                         ]}
//                       >
//                         {lab.lab_name}
//                       </Text>
//                       {selectedLabId === lab.lab_id && (
//                         <Ionicons name="checkmark-circle" size={20} color="#1A4A3A" />
//                       )}
//                     </TouchableOpacity>
//                   ))}
//                 </View>
//               )}

//               {assignTarget?.role === "LIBRARIAN" && (
//                 <View style={styles.selectContainer}>
//                   <Text style={styles.selectLabel}>Select Library</Text>
//                   {libraries.map((lib) => (
//                     <TouchableOpacity
//                       key={lib.library_id}
//                       style={[
//                         styles.selectItem,
//                         selectedLibraryId === lib.library_id && styles.selectItemActive,
//                       ]}
//                       onPress={() => setSelectedLibraryId(lib.library_id)}
//                     >
//                       <Text
//                         style={[
//                           styles.selectItemText,
//                           selectedLibraryId === lib.library_id && styles.selectItemTextActive,
//                         ]}
//                       >
//                         {lib.library_name}
//                       </Text>
//                       {selectedLibraryId === lib.library_id && (
//                         <Ionicons name="checkmark-circle" size={20} color="#1A4A3A" />
//                       )}
//                     </TouchableOpacity>
//                   ))}
//                 </View>
//               )}

//               {assignTarget?.role && !["LAB_ASSISTANT", "LIBRARIAN"].includes(assignTarget.role) && (
//                 <View style={styles.selectContainer}>
//                   <Text style={styles.selectLabel}>Assign to Schools</Text>
//                   {Object.entries(SCHOOL_NAMES).map(([id, name]) => {
//                     const schoolId = Number(id);
//                     const isSelected = selectedSchoolIds.includes(schoolId);
//                     return (
//                       <TouchableOpacity
//                         key={id}
//                         style={[styles.selectItem, isSelected && styles.selectItemActive]}
//                         onPress={() => toggleSchool(schoolId)}
//                       >
//                         <View style={styles.checkboxRow}>
//                           <View style={[styles.checkbox, isSelected && styles.checkboxChecked]}>
//                             {isSelected && <Ionicons name="checkmark" size={14} color="#fff" />}
//                           </View>
//                           <Text style={[styles.selectItemText, isSelected && styles.selectItemTextActive]}>
//                             {name}
//                           </Text>
//                         </View>
//                       </TouchableOpacity>
//                     );
//                   })}
//                 </View>
//               )}
//             </ScrollView>

//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => {
//                   setModalVisible(false);
//                   setAssignTarget(null);
//                 }}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.confirmButton]}
//                 onPress={handleAssign}
//                 disabled={assigning}
//               >
//                 {assigning ? (
//                   <ActivityIndicator size="small" color="#fff" />
//                 ) : (
//                   <Text style={styles.confirmButtonText}>Assign</Text>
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
//     marginRight: 12,
//   },
//   headerIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 10,
//     backgroundColor: "#C0381A",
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
//     paddingHorizontal: 16,
//     paddingTop: 14,
//     paddingBottom: 80,
//   },

//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 14,
//     marginBottom: 10,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   cardContent: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//   },
//   leftContent: {
//     flexDirection: "row",
//     alignItems: "center",
//     flex: 1,
//   },
//   avatar: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     backgroundColor: "#5BB8D4",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 12,
//   },
//   avatarText: {
//     color: "#fff",
//     fontSize: 16,
//     fontWeight: "700",
//   },
//   info: {
//     flex: 1,
//   },
//   name: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   details: {
//     fontSize: 12,
//     color: "#64748B",
//     marginTop: 2,
//   },
//   rightContent: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 8,
//   },
//   roleChip: {
//     paddingHorizontal: 10,
//     paddingVertical: 3,
//     borderRadius: 12,
//   },
//   roleChipText: {
//     fontSize: 12,
//     fontWeight: "700",
//   },
//   assignButton: {
//     paddingHorizontal: 12,
//     paddingVertical: 5,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#1A4A3A",
//   },
//   assignButtonText: {
//     color: "#1A4A3A",
//     fontWeight: "700",
//     fontSize: 13,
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
//     marginTop: 4,
//   },

//   // ── Modal Styles ────────────────────────────────────────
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
//     maxHeight: height * 0.85,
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
//     fontSize: 20,
//     fontWeight: "800",
//     color: "#0C1A22",
//     marginBottom: 12,
//   },
//   modalBody: {
//     maxHeight: height * 0.55,
//   },
//   roleChipLarge: {
//     alignSelf: "flex-start",
//     paddingHorizontal: 14,
//     paddingVertical: 6,
//     borderRadius: 12,
//     marginBottom: 16,
//   },
//   roleChipLargeText: {
//     fontSize: 14,
//     fontWeight: "700",
//   },

//   selectContainer: {
//     marginBottom: 16,
//   },
//   selectLabel: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0C1A22",
//     marginBottom: 8,
//   },
//   selectItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     paddingVertical: 10,
//     paddingHorizontal: 12,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     marginBottom: 6,
//   },
//   selectItemActive: {
//     borderColor: "#1A4A3A",
//     backgroundColor: "rgba(26,74,58,0.05)",
//   },
//   selectItemText: {
//     fontSize: 15,
//     color: "#0C1A22",
//   },
//   selectItemTextActive: {
//     fontWeight: "600",
//     color: "#1A4A3A",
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
//     backgroundColor: "#1A4A3A",
//     borderColor: "#1A4A3A",
//   },

//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 12,
//     marginTop: 12,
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
//   confirmButton: {
//     backgroundColor: "#1A4A3A",
//   },
//   confirmButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
// });

// =========


// // screens/UnassignedStaffScreen.js
// import React, { useState, useEffect, useCallback } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   StatusBar,
//   TouchableOpacity,
//   FlatList,
//   Modal,
//   ScrollView,
//   TextInput,
//   ActivityIndicator,
//   Alert,
//   SafeAreaView,
//   Dimensions,
//   RefreshControl,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { API_URL } from "@env";

// const { width, height } = Dimensions.get("window");

// // ─── Constants ────────────────────────────────────────────
// const SCHOOL_NAMES = {
//   1: "SFS Pre-Primary School",
//   2: "SFS Primary School",
//   3: "SFS Middle & High School",
//   4: "SFS Junior College",
// };

// const ROLE_LABEL = {
//   CLERK: "Clerk",
//   TEACHER: "Assistant Teacher",
//   LIBRARIAN: "Librarian",
//   LAB_ASSISTANT: "Lab Assistant",
//   OFFICE_ADMIN: "Office Admin",
//   GUARD: "Guard",
//   ACCOUNTANT: "Accountant",
//   VICE_PRINCIPAL: "Vice Principal",
//   SUPERVISOR: "Supervisor",
//   HEAD_MASTER: "Head Master",
// };

// const ROLE_COLOR = {
//   CLERK: { bg: "rgba(26,74,58,0.12)", text: "#1A4A3A" },
//   TEACHER: { bg: "rgba(91,184,212,0.15)", text: "#1B3A50" },
//   LIBRARIAN: { bg: "rgba(91,184,212,0.20)", text: "#3A95AF" },
//   LAB_ASSISTANT: { bg: "rgba(124,58,237,0.10)", text: "#5B21B6" },
//   OFFICE_ADMIN: { bg: "rgba(25,118,210,0.12)", text: "#1976D2" },
//   GUARD: { bg: "rgba(232,123,30,0.12)", text: "#92400E" },
//   ACCOUNTANT: { bg: "rgba(214,96,23,0.12)", text: "#C65C12" },
//   VICE_PRINCIPAL: { bg: "rgba(211,47,47,0.10)", text: "#D32F2F" },
//   SUPERVISOR: { bg: "rgba(255,152,0,0.15)", text: "#E65100" },
//   HEAD_MASTER: { bg: "rgba(12,26,34,0.10)", text: "#0C1A22" },
// };

// const getInitials = (name) => {
//   if (!name) return "?";
//   const parts = name.trim().split(" ");
//   if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
//   return parts[0][0].toUpperCase();
// };

// const formatDate = (dateStr) => {
//   if (!dateStr) return null;
//   const d = new Date(dateStr + "T00:00:00");
//   return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
// };

// // ─── Detail Row Component ──────────────────────────────────
// const DetailRow = ({ icon, label, value }) => {
//   if (!value) return null;
//   return (
//     <View style={styles.detailRow}>
//       <View style={styles.detailIcon}>
//         <Ionicons name={icon} size={16} color="#94A3B8" />
//       </View>
//       <View style={styles.detailContent}>
//         <Text style={styles.detailLabel}>{label}</Text>
//         <Text style={styles.detailValue}>{value}</Text>
//       </View>
//     </View>
//   );
// };

// // ─── Main Component ──────────────────────────────────────
// export default function UnassignedStaffScreen({ navigation }) {
//   // ─── State ──────────────────────────────────────────────
//   const [staff, setStaff] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [search, setSearch] = useState("");
//   const [page, setPage] = useState(1);
//   const PAGE_SIZE = 12;

//   // View modal
//   const [viewTarget, setViewTarget] = useState(null);

//   // Edit modal
//   const [editTarget, setEditTarget] = useState(null);
//   const [editForm, setEditForm] = useState({});
//   const [updating, setUpdating] = useState(false);

//   // Assign modal
//   const [assignTarget, setAssignTarget] = useState(null);
//   const [selectedSchoolIds, setSelectedSchoolIds] = useState([]);
//   const [selectedLabId, setSelectedLabId] = useState("");
//   const [selectedLibraryId, setSelectedLibraryId] = useState("");
//   const [assigning, setAssigning] = useState(false);

//   // Delete modal
//   const [deleteTarget, setDeleteTarget] = useState(null);
//   const [deleting, setDeleting] = useState(false);

//   // Data for dropdowns
//   const [schools, setSchools] = useState([]);
//   const [labs, setLabs] = useState([]);
//   const [libraries, setLibraries] = useState([]);

//   // ─── Fetch Data ────────────────────────────────────────
//   const fetchUnassigned = useCallback(async () => {
//     setLoading(true);
//     try {
//       const response = await fetch(`${API_URL}/staff/all/unassigned`);
//       const data = await response.json();
//       setStaff(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load unassigned staff.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, []);

//   const fetchSchools = useCallback(async () => {
//     try {
//       const response = await fetch(`${API_URL}/schools`);
//       const data = await response.json();
//       setSchools(data);
//     } catch (error) {
//       console.error("Failed to fetch schools:", error);
//     }
//   }, []);

//   const fetchLibraries = useCallback(async () => {
//     try {
//       const response = await fetch(`${API_URL}/library/all`);
//       const data = await response.json();
//       setLibraries(Array.isArray(data) ? data : []);
//     } catch (error) {
//       console.error("Failed to fetch libraries:", error);
//     }
//   }, []);

//   const fetchLabs = useCallback(async () => {
//     try {
//       const response = await fetch(`${API_URL}/lab`);
//       const data = await response.json();
//       setLabs(Array.isArray(data) ? data : []);
//     } catch (error) {
//       console.error("Failed to fetch labs:", error);
//     }
//   }, []);

//   useEffect(() => {
//     fetchUnassigned();
//     fetchSchools();
//     fetchLibraries();
//     fetchLabs();
//   }, [fetchUnassigned, fetchSchools, fetchLibraries, fetchLabs]);

//   // ─── Search & Pagination ──────────────────────────────
//   const filteredStaff = staff
//     .filter((s) => {
//       const query = search.toLowerCase();
//       return (
//         (s.full_name || "").toLowerCase().includes(query) ||
//         (s.username || "").toLowerCase().includes(query) ||
//         (s.email || "").toLowerCase().includes(query) ||
//         (s.role || "").toLowerCase().includes(query)
//       );
//     })
//     .sort((a, b) => {
//       // Sort by role order
//       const order = {
//         CLERK: 0,
//         ACCOUNTANT: 1,
//         VICE_PRINCIPAL: 2,
//         SUPERVISOR: 3,
//         OFFICE_ADMIN: 4,
//         HEAD_MASTER: 5,
//         TEACHER: 6,
//         LIBRARIAN: 7,
//         LAB_ASSISTANT: 8,
//         GUARD: 9,
//       };
//       return (order[a.role] ?? 99) - (order[b.role] ?? 99);
//     });

//   const totalPages = Math.ceil(filteredStaff.length / PAGE_SIZE);
//   const paginatedStaff = filteredStaff.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

//   // ─── Pull to Refresh ────────────────────────────────────
//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchUnassigned();
//   };

//   // ─── View Staff ─────────────────────────────────────────
//   const openView = (member) => {
//     setViewTarget(member);
//   };

//   // ─── Edit Staff ──────────────────────────────────────────
//   const openEdit = (member) => {
//     setEditTarget(member);
//     setEditForm({
//       full_name: member.full_name || "",
//       username: member.username || "",
//       email: member.email || "",
//       phone_number: member.phone_number || "",
//       alternate_number: member.alternate_number || "",
//       gender: member.gender || "",
//       designation: member.designation || "",
//       qualification: member.qualification || "",
//       marital_status: member.marital_status || "",
//       current_address: member.current_address || "",
//       permanent_address: member.permanent_address || "",
//       aadhar_card: member.aadhar_card || "",
//       pan_number: member.pan_number || "",
//       appointment_date: member.appointment_date ? member.appointment_date.slice(0, 10) : "",
//       date_of_birth: member.date_of_birth ? member.date_of_birth.slice(0, 10) : "",
//       emergency_contacts: member.emergency_contacts || "",
//     });
//   };

//   const handleEditChange = (field, value) => {
//     setEditForm((prev) => ({ ...prev, [field]: value }));
//   };

//   const handleUpdate = async () => {
//     if (!editTarget) return;
//     setUpdating(true);
//     try {
//       const { role, ...personalFields } = editForm;
//       const response = await fetch(`${API_URL}/staff/${editTarget.user_id}`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           ...personalFields,
//           role: editTarget.role,
//         }),
//       });
//       if (!response.ok) throw new Error("Update failed");
//       Alert.alert("Success", `${editForm.full_name} updated successfully.`);
//       setEditTarget(null);
//       fetchUnassigned();
//     } catch (error) {
//       Alert.alert("Error", "Failed to update staff.");
//     } finally {
//       setUpdating(false);
//     }
//   };

//   // ─── Delete Staff ────────────────────────────────────────
//   const handleDelete = async () => {
//     if (!deleteTarget) return;
//     setDeleting(true);
//     try {
//       const response = await fetch(`${API_URL}/staff/${deleteTarget.user_id}`, {
//         method: "DELETE",
//       });
//       if (!response.ok) throw new Error("Delete failed");
//       Alert.alert("Success", `${deleteTarget.full_name} deleted successfully.`);
//       setDeleteTarget(null);
//       fetchUnassigned();
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete staff.");
//     } finally {
//       setDeleting(false);
//     }
//   };

//   // ─── Open Assign Modal ──────────────────────────────────
//   const openAssign = (member) => {
//     setAssignTarget(member);
//     setSelectedSchoolIds([]);
//     setSelectedLabId("");
//     setSelectedLibraryId("");
//     if (member.role === "LAB_ASSISTANT") {
//       fetchLabs();
//     }
//   };

//   // ─── Toggle School Selection ────────────────────────────
//   const toggleSchool = (schoolId) => {
//     setSelectedSchoolIds((prev) =>
//       prev.includes(schoolId) ? prev.filter((id) => id !== schoolId) : [...prev, schoolId]
//     );
//   };

//   // ─── Handle Assign ──────────────────────────────────────
//   const handleAssign = async () => {
//     if (!assignTarget) return;
//     setAssigning(true);
//     try {
//       const role = assignTarget.role;

//       if (role === "LAB_ASSISTANT") {
//         if (!selectedLabId) {
//           Alert.alert("Validation", "Select a lab.");
//           setAssigning(false);
//           return;
//         }
//         const response = await fetch(`${API_URL}/lab/${selectedLabId}/assign`, {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({ user_id: assignTarget.user_id }),
//         });
//         if (!response.ok) throw new Error("Assignment failed");
//       } else if (role === "LIBRARIAN") {
//         if (!selectedLibraryId) {
//           Alert.alert("Validation", "Select a library.");
//           setAssigning(false);
//           return;
//         }
//         const lib = libraries.find((l) => l.library_id === Number(selectedLibraryId));
//         if (!lib) throw new Error("Library not found");
//         const response = await fetch(`${API_URL}/library/${selectedLibraryId}`, {
//           method: "PUT",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             ...lib,
//             librarian_user_id: assignTarget.user_id,
//           }),
//         });
//         if (!response.ok) throw new Error("Assignment failed");
//       } else {
//         if (selectedSchoolIds.length === 0) {
//           Alert.alert("Validation", "Select at least one school.");
//           setAssigning(false);
//           return;
//         }
//         const response = await fetch(`${API_URL}/staff/${assignTarget.user_id}/assign-schools`, {
//           method: "PUT",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({ school_ids: selectedSchoolIds }),
//         });
//         if (!response.ok) throw new Error("Assignment failed");
//       }

//       Alert.alert("Success", `${assignTarget.full_name} assigned successfully.`);
//       setAssignTarget(null);
//       fetchUnassigned();
//     } catch (error) {
//       Alert.alert("Error", "Failed to assign.");
//     } finally {
//       setAssigning(false);
//     }
//   };

//   // ─── Render Item ────────────────────────────────────────
//   const renderItem = ({ item }) => {
//     const rc = ROLE_COLOR[item.role] || { bg: "rgba(12,26,34,0.07)", text: "#475569" };
//     const fullName = item.full_name || item.username;

//     return (
//       <View style={styles.card}>
//         <View style={styles.cardHeader}>
//           <View style={styles.avatar}>
//             <Text style={styles.avatarText}>{getInitials(fullName)}</Text>
//           </View>
//           <View style={styles.cardInfo}>
//             <Text style={styles.cardName}>{fullName}</Text>
//             <Text style={styles.cardUsername}>@{item.username}</Text>
//           </View>
//           <View style={styles.cardActions}>
//             <TouchableOpacity onPress={() => openView(item)} style={styles.actionIcon}>
//               <Ionicons name="eye-outline" size={18} color="#64748B" />
//             </TouchableOpacity>
//             <TouchableOpacity onPress={() => openEdit(item)} style={styles.actionIcon}>
//               <Ionicons name="create-outline" size={18} color="#64748B" />
//             </TouchableOpacity>
//             <TouchableOpacity onPress={() => setDeleteTarget(item)} style={styles.actionIcon}>
//               <Ionicons name="trash-outline" size={18} color="#64748B" />
//             </TouchableOpacity>
//           </View>
//         </View>

//         <View style={styles.cardBody}>
//           <View style={[styles.roleChip, { backgroundColor: rc.bg }]}>
//             <Text style={[styles.roleChipText, { color: rc.text }]}>
//               {ROLE_LABEL[item.role] || item.role}
//             </Text>
//           </View>

//           <View style={styles.cardDetails}>
//             <View style={styles.detailRowSmall}>
//               <Ionicons name="mail-outline" size={14} color="#94A3B8" />
//               <Text style={styles.detailText}>{item.email}</Text>
//             </View>
//             {item.phone_number && (
//               <View style={styles.detailRowSmall}>
//                 <Ionicons name="call-outline" size={14} color="#94A3B8" />
//                 <Text style={styles.detailText}>{item.phone_number}</Text>
//               </View>
//             )}
//             {item.designation && (
//               <View style={styles.detailRowSmall}>
//                 <Ionicons name="briefcase-outline" size={14} color="#94A3B8" />
//                 <Text style={styles.detailText}>{item.designation}</Text>
//               </View>
//             )}
//           </View>
//         </View>

//         <TouchableOpacity style={styles.assignButton} onPress={() => openAssign(item)}>
//           <Ionicons name="person-add-outline" size={16} color="#fff" />
//           <Text style={styles.assignButtonText}>Assign to School / Lab</Text>
//         </TouchableOpacity>
//       </View>
//     );
//   };

//   // ─── Render ─────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#C0381A" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading unassigned staff...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#fff" />

//       {/* Header */}
//       <View style={styles.header}>
//         <View style={styles.headerLeft}>
//           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={24} color="#111827" />
//           </TouchableOpacity>
//           <View style={styles.headerIcon}>
//             <Ionicons name="person-remove" size={22} color="#fff" />
//           </View>
//           <View>
//             <Text style={styles.headerTitle}>Unassigned Staff</Text>
//             <Text style={styles.headerSub}>
//               {filteredStaff.length} member{filteredStaff.length !== 1 ? "s" : ""} not assigned
//             </Text>
//           </View>
//         </View>
//       </View>

//       {/* Search */}
//       <View style={styles.searchContainer}>
//         <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
//         <TextInput
//           style={styles.searchInput}
//           placeholder="Search by name, email, role…"
//           value={search}
//           onChangeText={setSearch}
//           placeholderTextColor="#9ca3af"
//         />
//       </View>

//       {/* List */}
//       <FlatList
//         data={paginatedStaff}
//         keyExtractor={(item) => String(item.user_id)}
//         renderItem={renderItem}
//         contentContainerStyle={styles.listContent}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         ListEmptyComponent={
//           <View style={styles.emptyState}>
//             <Ionicons name="people-outline" size={48} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No unassigned staff</Text>
//             <Text style={styles.emptySub}>
//               {search ? "No results match your search." : "All staff members are already assigned."}
//             </Text>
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
//               <Text style={styles.pageText}>
//                 {page} / {totalPages}
//               </Text>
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

//       {/* ─── View Modal ─────────────────────────────────────── */}
//       <Modal visible={!!viewTarget} transparent animationType="fade">
//         <TouchableOpacity
//           style={styles.modalOverlay}
//           activeOpacity={1}
//           onPress={() => setViewTarget(null)}
//         >
//           <View style={styles.viewModalContent}>
//             <View style={styles.viewModalHeader}>
//               <TouchableOpacity onPress={() => setViewTarget(null)} style={styles.closeButton}>
//                 <Ionicons name="close" size={24} color="#fff" />
//               </TouchableOpacity>
//               <View style={styles.viewAvatarContainer}>
//                 <View style={styles.viewAvatar}>
//                   <Text style={styles.viewAvatarText}>
//                     {getInitials(viewTarget?.full_name || viewTarget?.username)}
//                   </Text>
//                 </View>
//                 <View>
//                   <Text style={styles.viewName}>{viewTarget?.full_name || viewTarget?.username}</Text>
//                   <Text style={styles.viewUsername}>@{viewTarget?.username}</Text>
//                   {viewTarget && (
//                     <View style={[styles.roleChip, { backgroundColor: ROLE_COLOR[viewTarget.role]?.bg || "#E2E8F0", marginTop: 6 }]}>
//                       <Text style={[styles.roleChipText, { color: ROLE_COLOR[viewTarget.role]?.text || "#475569" }]}>
//                         {ROLE_LABEL[viewTarget.role] || viewTarget.role}
//                       </Text>
//                     </View>
//                   )}
//                 </View>
//               </View>
//             </View>

//             <ScrollView style={styles.viewModalBody} showsVerticalScrollIndicator={false}>
//               <Text style={styles.sectionTitle}>Contact</Text>
//               <DetailRow icon="mail-outline" label="Email" value={viewTarget?.email} />
//               <DetailRow icon="call-outline" label="Phone" value={viewTarget?.phone_number} />
//               <DetailRow icon="call-outline" label="Alternate" value={viewTarget?.alternate_number} />

//               <Text style={styles.sectionTitle}>Professional</Text>
//               <DetailRow icon="briefcase-outline" label="Designation" value={viewTarget?.designation} />
//               <DetailRow icon="school-outline" label="Qualification" value={viewTarget?.qualification} />
//               <DetailRow icon="calendar-outline" label="Appointment Date" value={viewTarget?.appointment_date ? formatDate(viewTarget.appointment_date) : null} />

//               <Text style={styles.sectionTitle}>Personal</Text>
//               <DetailRow icon="person-outline" label="Gender" value={viewTarget?.gender} />
//               <DetailRow icon="card-outline" label="Marital Status" value={viewTarget?.marital_status} />
//               <DetailRow icon="calendar-outline" label="Date of Birth" value={viewTarget?.date_of_birth ? formatDate(viewTarget.date_of_birth) : null} />

//               <Text style={styles.sectionTitle}>Identity</Text>
//               <DetailRow icon="finger-print-outline" label="Aadhaar" value={viewTarget?.aadhar_card} />
//               <DetailRow icon="card-outline" label="PAN" value={viewTarget?.pan_number} />

//               <Text style={styles.sectionTitle}>Address & Emergency</Text>
//               <DetailRow icon="home-outline" label="Current Address" value={viewTarget?.current_address} />
//               <DetailRow icon="home-outline" label="Permanent Address" value={viewTarget?.permanent_address} />
//               <DetailRow icon="call-outline" label="Emergency Contacts" value={viewTarget?.emergency_contacts} />
//             </ScrollView>

//             <View style={styles.viewModalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.editButton]}
//                 onPress={() => {
//                   setViewTarget(null);
//                   openEdit(viewTarget);
//                 }}
//               >
//                 <Ionicons name="create-outline" size={18} color="#1A4A3A" />
//                 <Text style={styles.editButtonText}>Edit</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.assignButtonModal]}
//                 onPress={() => {
//                   setViewTarget(null);
//                   openAssign(viewTarget);
//                 }}
//               >
//                 <Ionicons name="person-add-outline" size={18} color="#fff" />
//                 <Text style={styles.assignButtonModalText}>Assign</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.closeModalButton]}
//                 onPress={() => setViewTarget(null)}
//               >
//                 <Text style={styles.closeModalButtonText}>Close</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </TouchableOpacity>
//       </Modal>

//       {/* ─── Edit Modal ────────────────────────────────────── */}
//       <Modal visible={!!editTarget} transparent animationType="slide">
//         <View style={styles.modalOverlay}>
//           <View style={styles.editModalContent}>
//             <View style={styles.modalHeaderBar}>
//               <Text style={styles.modalTitle}>Edit Staff Member</Text>
//               <TouchableOpacity onPress={() => setEditTarget(null)}>
//                 <Ionicons name="close" size={24} color="#94A3B8" />
//               </TouchableOpacity>
//             </View>

//             <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
//               <Text style={styles.sectionTitle}>Basic Information</Text>
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>Full Name</Text>
//                 <TextInput
//                   style={styles.fieldInput}
//                   value={editForm.full_name}
//                   onChangeText={(text) => handleEditChange("full_name", text)}
//                 />
//               </View>
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>Username</Text>
//                 <TextInput
//                   style={styles.fieldInput}
//                   value={editForm.username}
//                   onChangeText={(text) => handleEditChange("username", text)}
//                 />
//               </View>
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>Email</Text>
//                 <TextInput
//                   style={styles.fieldInput}
//                   value={editForm.email}
//                   onChangeText={(text) => handleEditChange("email", text)}
//                   keyboardType="email-address"
//                 />
//               </View>
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>Phone Number</Text>
//                 <TextInput
//                   style={styles.fieldInput}
//                   value={editForm.phone_number}
//                   onChangeText={(text) => handleEditChange("phone_number", text)}
//                   keyboardType="phone-pad"
//                 />
//               </View>
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>Alternate Number</Text>
//                 <TextInput
//                   style={styles.fieldInput}
//                   value={editForm.alternate_number}
//                   onChangeText={(text) => handleEditChange("alternate_number", text)}
//                   keyboardType="phone-pad"
//                 />
//               </View>
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>Gender</Text>
//                 <View style={styles.radioGroup}>
//                   {["Male", "Female", "Other"].map((option) => (
//                     <TouchableOpacity
//                       key={option}
//                       style={[styles.radioOption, editForm.gender === option && styles.radioOptionActive]}
//                       onPress={() => handleEditChange("gender", option)}
//                     >
//                       <Text style={[styles.radioText, editForm.gender === option && styles.radioTextActive]}>
//                         {option}
//                       </Text>
//                     </TouchableOpacity>
//                   ))}
//                 </View>
//               </View>

//               <Text style={styles.sectionTitle}>Professional</Text>
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>Designation</Text>
//                 <TextInput
//                   style={styles.fieldInput}
//                   value={editForm.designation}
//                   onChangeText={(text) => handleEditChange("designation", text)}
//                 />
//               </View>
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>Qualification</Text>
//                 <TextInput
//                   style={styles.fieldInput}
//                   value={editForm.qualification}
//                   onChangeText={(text) => handleEditChange("qualification", text)}
//                 />
//               </View>
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>Appointment Date</Text>
//                 <TextInput
//                   style={styles.fieldInput}
//                   value={editForm.appointment_date}
//                   onChangeText={(text) => handleEditChange("appointment_date", text)}
//                   placeholder="YYYY-MM-DD"
//                 />
//               </View>

//               <Text style={styles.sectionTitle}>Personal Details</Text>
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>Date of Birth</Text>
//                 <TextInput
//                   style={styles.fieldInput}
//                   value={editForm.date_of_birth}
//                   onChangeText={(text) => handleEditChange("date_of_birth", text)}
//                   placeholder="YYYY-MM-DD"
//                 />
//               </View>
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>Marital Status</Text>
//                 <View style={styles.radioGroup}>
//                   {["Single", "Married", "Divorced", "Widowed"].map((option) => (
//                     <TouchableOpacity
//                       key={option}
//                       style={[styles.radioOption, editForm.marital_status === option && styles.radioOptionActive]}
//                       onPress={() => handleEditChange("marital_status", option)}
//                     >
//                       <Text style={[styles.radioText, editForm.marital_status === option && styles.radioTextActive]}>
//                         {option}
//                       </Text>
//                     </TouchableOpacity>
//                   ))}
//                 </View>
//               </View>
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>Aadhaar Number</Text>
//                 <TextInput
//                   style={styles.fieldInput}
//                   value={editForm.aadhar_card}
//                   onChangeText={(text) => handleEditChange("aadhar_card", text)}
//                 />
//               </View>
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>PAN Number</Text>
//                 <TextInput
//                   style={styles.fieldInput}
//                   value={editForm.pan_number}
//                   onChangeText={(text) => handleEditChange("pan_number", text)}
//                 />
//               </View>

//               <Text style={styles.sectionTitle}>Address & Emergency</Text>
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>Current Address</Text>
//                 <TextInput
//                   style={[styles.fieldInput, styles.textArea]}
//                   value={editForm.current_address}
//                   onChangeText={(text) => handleEditChange("current_address", text)}
//                   multiline
//                   numberOfLines={2}
//                 />
//               </View>
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>Permanent Address</Text>
//                 <TextInput
//                   style={[styles.fieldInput, styles.textArea]}
//                   value={editForm.permanent_address}
//                   onChangeText={(text) => handleEditChange("permanent_address", text)}
//                   multiline
//                   numberOfLines={2}
//                 />
//               </View>
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>Emergency Contacts</Text>
//                 <TextInput
//                   style={[styles.fieldInput, styles.textArea]}
//                   value={editForm.emergency_contacts}
//                   onChangeText={(text) => handleEditChange("emergency_contacts", text)}
//                   multiline
//                   numberOfLines={2}
//                 />
//               </View>
//             </ScrollView>

//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => setEditTarget(null)}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.confirmButton]}
//                 onPress={handleUpdate}
//                 disabled={updating}
//               >
//                 {updating ? (
//                   <ActivityIndicator size="small" color="#fff" />
//                 ) : (
//                   <Text style={styles.confirmButtonText}>Save Changes</Text>
//                 )}
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Assign Modal ───────────────────────────────────── */}
//       <Modal visible={!!assignTarget} transparent animationType="slide">
//         <TouchableOpacity
//           style={styles.modalOverlay}
//           activeOpacity={1}
//           onPress={() => setAssignTarget(null)}
//         >
//           <View style={styles.assignModalContent}>
//             <View style={styles.modalHandle} />
//             <Text style={styles.modalTitle}>Assign {assignTarget?.full_name}</Text>

//             <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
//               {assignTarget && (
//                 <View style={[styles.roleChipLarge, { backgroundColor: ROLE_COLOR[assignTarget.role]?.bg || "#E2E8F0" }]}>
//                   <Text style={[styles.roleChipLargeText, { color: ROLE_COLOR[assignTarget.role]?.text || "#475569" }]}>
//                     {ROLE_LABEL[assignTarget.role] || assignTarget.role}
//                   </Text>
//                 </View>
//               )}

//               {assignTarget?.role === "LAB_ASSISTANT" && (
//                 <View style={styles.selectContainer}>
//                   <Text style={styles.selectLabel}>Select Lab</Text>
//                   {labs.map((lab) => (
//                     <TouchableOpacity
//                       key={lab.lab_id}
//                       style={[styles.selectItem, selectedLabId === lab.lab_id && styles.selectItemActive]}
//                       onPress={() => setSelectedLabId(lab.lab_id)}
//                     >
//                       <Text style={[styles.selectItemText, selectedLabId === lab.lab_id && styles.selectItemTextActive]}>
//                         {lab.lab_name}
//                       </Text>
//                       {selectedLabId === lab.lab_id && (
//                         <Ionicons name="checkmark-circle" size={20} color="#1A4A3A" />
//                       )}
//                     </TouchableOpacity>
//                   ))}
//                 </View>
//               )}

//               {assignTarget?.role === "LIBRARIAN" && (
//                 <View style={styles.selectContainer}>
//                   <Text style={styles.selectLabel}>Select Library</Text>
//                   {libraries.map((lib) => (
//                     <TouchableOpacity
//                       key={lib.library_id}
//                       style={[styles.selectItem, selectedLibraryId === lib.library_id && styles.selectItemActive]}
//                       onPress={() => setSelectedLibraryId(lib.library_id)}
//                     >
//                       <Text style={[styles.selectItemText, selectedLibraryId === lib.library_id && styles.selectItemTextActive]}>
//                         {lib.library_name}
//                       </Text>
//                       {selectedLibraryId === lib.library_id && (
//                         <Ionicons name="checkmark-circle" size={20} color="#1A4A3A" />
//                       )}
//                     </TouchableOpacity>
//                   ))}
//                 </View>
//               )}

//               {assignTarget?.role && !["LAB_ASSISTANT", "LIBRARIAN"].includes(assignTarget.role) && (
//                 <View style={styles.selectContainer}>
//                   <Text style={styles.selectLabel}>Assign to Schools</Text>
//                   {Object.entries(SCHOOL_NAMES).map(([id, name]) => {
//                     const schoolId = Number(id);
//                     const isSelected = selectedSchoolIds.includes(schoolId);
//                     return (
//                       <TouchableOpacity
//                         key={id}
//                         style={[styles.selectItem, isSelected && styles.selectItemActive]}
//                         onPress={() => toggleSchool(schoolId)}
//                       >
//                         <View style={styles.checkboxRow}>
//                           <View style={[styles.checkbox, isSelected && styles.checkboxChecked]}>
//                             {isSelected && <Ionicons name="checkmark" size={14} color="#fff" />}
//                           </View>
//                           <Text style={[styles.selectItemText, isSelected && styles.selectItemTextActive]}>
//                             {name}
//                           </Text>
//                         </View>
//                       </TouchableOpacity>
//                     );
//                   })}
//                 </View>
//               )}
//             </ScrollView>

//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => setAssignTarget(null)}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.confirmButton]}
//                 onPress={handleAssign}
//                 disabled={assigning}
//               >
//                 {assigning ? (
//                   <ActivityIndicator size="small" color="#fff" />
//                 ) : (
//                   <Text style={styles.confirmButtonText}>Assign</Text>
//                 )}
//               </TouchableOpacity>
//             </View>
//           </View>
//         </TouchableOpacity>
//       </Modal>

//       {/* ─── Delete Confirmation Modal ────────────────────── */}
//       <Modal visible={!!deleteTarget} transparent animationType="fade">
//         <TouchableOpacity
//           style={styles.modalOverlay}
//           activeOpacity={1}
//           onPress={() => setDeleteTarget(null)}
//         >
//           <View style={styles.deleteModalContent}>
//             <View style={styles.deleteIconContainer}>
//               <Ionicons name="warning" size={32} color="#EF4444" />
//             </View>
//             <Text style={styles.deleteTitle}>Delete Staff Member?</Text>
//             <Text style={styles.deleteMessage}>
//               You're about to permanently delete{" "}
//               <Text style={{ fontWeight: "700" }}>{deleteTarget?.full_name}</Text>.
//               This action cannot be undone.
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => setDeleteTarget(null)}
//                 disabled={deleting}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.deleteConfirmButton]}
//                 onPress={handleDelete}
//                 disabled={deleting}
//               >
//                 {deleting ? (
//                   <ActivityIndicator size="small" color="#fff" />
//                 ) : (
//                   <Text style={styles.deleteConfirmText}>Delete</Text>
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

//   // Header
//   header: {
//     backgroundColor: "#fff",
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   headerLeft: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   backButton: { marginRight: 12 },
//   headerIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 10,
//     backgroundColor: "#C0381A",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 12,
//   },
//   headerTitle: { fontSize: 20, fontWeight: "800", color: "#0C1A22" },
//   headerSub: { fontSize: 13, color: "#64748B", marginTop: 2 },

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

//   // List
//   listContent: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 80 },

//   // Card
//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 16,
//     marginBottom: 12,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   cardHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   avatar: {
//     width: 44,
//     height: 44,
//     borderRadius: 22,
//     backgroundColor: "#5BB8D4",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 12,
//   },
//   avatarText: { color: "#fff", fontSize: 16, fontWeight: "700" },
//   cardInfo: { flex: 1 },
//   cardName: { fontSize: 16, fontWeight: "700", color: "#0C1A22" },
//   cardUsername: { fontSize: 13, color: "#64748B" },
//   cardActions: {
//     flexDirection: "row",
//     gap: 6,
//   },
//   actionIcon: {
//     padding: 6,
//   },

//   cardBody: { marginTop: 10 },
//   roleChip: {
//     paddingHorizontal: 10,
//     paddingVertical: 3,
//     borderRadius: 12,
//     alignSelf: "flex-start",
//   },
//   roleChipText: { fontSize: 12, fontWeight: "700" },

//   cardDetails: { marginTop: 8 },
//   detailRowSmall: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 6,
//     marginBottom: 4,
//   },
//   detailText: { fontSize: 13, color: "#64748B" },

//   assignButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     backgroundColor: "#1A4A3A",
//     paddingVertical: 10,
//     borderRadius: 10,
//     marginTop: 12,
//     gap: 8,
//   },
//   assignButtonText: { color: "#fff", fontWeight: "700", fontSize: 14 },

//   // Empty state
//   emptyState: {
//     alignItems: "center",
//     paddingVertical: 60,
//   },
//   emptyTitle: { fontSize: 18, fontWeight: "700", color: "#0C1A22", marginTop: 12 },
//   emptySub: { fontSize: 14, color: "#64748B", marginTop: 4 },

//   // Pagination
//   pagination: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     paddingVertical: 16,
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
//   pageButtonDisabled: { borderColor: "#F1F5F9" },
//   pageText: { fontSize: 14, fontWeight: "600", color: "#0C1A22" },

//   // ─── Modal Styles ────────────────────────────────────────
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 20,
//   },

//   // View Modal
//   viewModalContent: {
//     backgroundColor: "#fff",
//     borderRadius: 20,
//     width: width - 32,
//     maxWidth: 400,
//     maxHeight: height * 0.9,
//     overflow: "hidden",
//   },
//   viewModalHeader: {
//     backgroundColor: "#0C1A22",
//     paddingHorizontal: 20,
//     paddingTop: 16,
//     paddingBottom: 20,
//     position: "relative",
//   },
//   closeButton: {
//     position: "absolute",
//     top: 12,
//     right: 12,
//     zIndex: 1,
//   },
//   viewAvatarContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 14,
//   },
//   viewAvatar: {
//     width: 56,
//     height: 56,
//     borderRadius: 28,
//     backgroundColor: "rgba(255,255,255,0.15)",
//     justifyContent: "center",
//     alignItems: "center",
//     borderWidth: 2,
//     borderColor: "rgba(255,255,255,0.28)",
//   },
//   viewAvatarText: { color: "#fff", fontSize: 20, fontWeight: "800" },
//   viewName: { fontSize: 18, fontWeight: "800", color: "#fff" },
//   viewUsername: { fontSize: 13, color: "rgba(255,255,255,0.6)" },
//   viewModalBody: { paddingHorizontal: 20, paddingVertical: 16 },
//   sectionTitle: {
//     fontSize: 12,
//     fontWeight: "700",
//     color: "#94A3B8",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//     marginTop: 14,
//     marginBottom: 8,
//   },
//   detailRow: {
//     flexDirection: "row",
//     paddingVertical: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//   },
//   detailIcon: { width: 24, marginRight: 8 },
//   detailContent: { flex: 1 },
//   detailLabel: { fontSize: 11, fontWeight: "700", color: "#94A3B8", textTransform: "uppercase" },
//   detailValue: { fontSize: 14, color: "#0C1A22", marginTop: 2 },
//   viewModalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     paddingHorizontal: 20,
//     paddingVertical: 16,
//     gap: 8,
//     borderTopWidth: 1,
//     borderTopColor: "#E2E8F0",
//   },
//   editButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//     paddingHorizontal: 14,
//     paddingVertical: 8,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#1A4A3A",
//   },
//   editButtonText: { color: "#1A4A3A", fontWeight: "700", fontSize: 13 },
//   assignButtonModal: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//     paddingHorizontal: 14,
//     paddingVertical: 8,
//     borderRadius: 8,
//     backgroundColor: "#1A4A3A",
//   },
//   assignButtonModalText: { color: "#fff", fontWeight: "700", fontSize: 13 },
//   closeModalButton: {
//     paddingHorizontal: 14,
//     paddingVertical: 8,
//     borderRadius: 8,
//   },
//   closeModalButtonText: { color: "#64748B", fontWeight: "600", fontSize: 13 },

//   // Edit Modal
//   editModalContent: {
//     backgroundColor: "#fff",
//     borderRadius: 20,
//     width: width - 32,
//     maxWidth: 500,
//     maxHeight: height * 0.9,
//     padding: 20,
//   },
//   modalHeaderBar: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 16,
//   },
//   modalTitle: { fontSize: 20, fontWeight: "800", color: "#0C1A22" },
//   modalBody: { flex: 1 },
//   field: { marginBottom: 14 },
//   fieldLabel: { fontSize: 14, fontWeight: "600", color: "#0C1A22", marginBottom: 4 },
//   fieldInput: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     fontSize: 14,
//     backgroundColor: "#fff",
//     color: "#0C1A22",
//   },
//   textArea: { height: 60, textAlignVertical: "top" },
//   radioGroup: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
//   radioOption: {
//     paddingHorizontal: 14,
//     paddingVertical: 6,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//   },
//   radioOptionActive: { backgroundColor: "#1A4A3A", borderColor: "#1A4A3A" },
//   radioText: { fontSize: 13, color: "#0C1A22" },
//   radioTextActive: { color: "#fff" },

//   // Assign Modal
//   assignModalContent: {
//     backgroundColor: "#fff",
//     borderTopLeftRadius: 24,
//     borderTopRightRadius: 24,
//     paddingHorizontal: 20,
//     paddingTop: 12,
//     paddingBottom: 30,
//     maxHeight: height * 0.85,
//     width: width,
//     alignSelf: "center",
//   },
//   modalHandle: {
//     width: 40,
//     height: 4,
//     backgroundColor: "#D1D5DB",
//     borderRadius: 2,
//     alignSelf: "center",
//     marginBottom: 16,
//   },
//   roleChipLarge: {
//     alignSelf: "flex-start",
//     paddingHorizontal: 14,
//     paddingVertical: 6,
//     borderRadius: 12,
//     marginBottom: 16,
//   },
//   roleChipLargeText: { fontSize: 14, fontWeight: "700" },
//   selectContainer: { marginBottom: 16 },
//   selectLabel: { fontSize: 14, fontWeight: "600", color: "#0C1A22", marginBottom: 8 },
//   selectItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     paddingVertical: 10,
//     paddingHorizontal: 12,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     marginBottom: 6,
//   },
//   selectItemActive: { borderColor: "#1A4A3A", backgroundColor: "rgba(26,74,58,0.05)" },
//   selectItemText: { fontSize: 15, color: "#0C1A22" },
//   selectItemTextActive: { fontWeight: "600", color: "#1A4A3A" },
//   checkboxRow: { flexDirection: "row", alignItems: "center" },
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
//   checkboxChecked: { backgroundColor: "#1A4A3A", borderColor: "#1A4A3A" },

//   // Delete Modal
//   deleteModalContent: {
//     backgroundColor: "#fff",
//     borderRadius: 20,
//     padding: 24,
//     width: width - 32,
//     maxWidth: 400,
//     alignItems: "center",
//   },
//   deleteIconContainer: {
//     width: 56,
//     height: 56,
//     borderRadius: 28,
//     backgroundColor: "rgba(239,68,68,0.10)",
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: 16,
//   },
//   deleteTitle: { fontSize: 18, fontWeight: "800", color: "#0C1A22", marginBottom: 8 },
//   deleteMessage: { fontSize: 14, color: "#64748B", textAlign: "center", lineHeight: 20 },
//   deleteConfirmButton: { backgroundColor: "#EF4444" },
//   deleteConfirmText: { color: "#fff", fontWeight: "600" },

//   // Common Modal Actions
//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 10,
//     marginTop: 16,
//   },
//   modalButton: {
//     paddingHorizontal: 18,
//     paddingVertical: 10,
//     borderRadius: 8,
//     minWidth: 80,
//     alignItems: "center",
//   },
//   cancelButton: { backgroundColor: "#F1F5F9" },
//   cancelButtonText: { color: "#475569", fontWeight: "600" },
//   confirmButton: { backgroundColor: "#1A4A3A" },
//   confirmButtonText: { color: "#fff", fontWeight: "600" },
// });


// =========================



// screens/UnassignedStaffScreen.js
import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  FlatList,
  Modal,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Alert,
  Dimensions,
  RefreshControl,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { API_URL } from "@env";
import { SafeAreaView } from "react-native-safe-area-context";
const { width, height } = Dimensions.get("window");

// ─── Constants ────────────────────────────────────────────
const SCHOOL_NAMES = {
  1: "SFS Pre-Primary School",
  2: "SFS Primary School",
  3: "SFS Middle & High School",
  4: "SFS Junior College",
};

const ROLE_LABEL = {
  CLERK: "Clerk",
  TEACHER: "Assistant Teacher",
  LIBRARIAN: "Librarian",
  LAB_ASSISTANT: "Lab Assistant",
  OFFICE_ADMIN: "Office Admin",
  GUARD: "Guard",
  ACCOUNTANT: "Accountant",
  VICE_PRINCIPAL: "Vice Principal",
  SUPERVISOR: "Supervisor",
  HEAD_MASTER: "Head Master",
};

const ROLE_COLOR = {
  CLERK: { bg: "rgba(26,74,58,0.12)", text: "#1A4A3A" },
  TEACHER: { bg: "rgba(91,184,212,0.15)", text: "#1B3A50" },
  LIBRARIAN: { bg: "rgba(91,184,212,0.20)", text: "#3A95AF" },
  LAB_ASSISTANT: { bg: "rgba(124,58,237,0.10)", text: "#5B21B6" },
  OFFICE_ADMIN: { bg: "rgba(25,118,210,0.12)", text: "#1976D2" },
  GUARD: { bg: "rgba(232,123,30,0.12)", text: "#92400E" },
  ACCOUNTANT: { bg: "rgba(214,96,23,0.12)", text: "#C65C12" },
  VICE_PRINCIPAL: { bg: "rgba(211,47,47,0.10)", text: "#D32F2F" },
  SUPERVISOR: { bg: "rgba(255,152,0,0.15)", text: "#E65100" },
  HEAD_MASTER: { bg: "rgba(12,26,34,0.10)", text: "#0C1A22" },
};

const getInitials = (name) => {
  if (!name) return "?";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return parts[0][0].toUpperCase();
};

const formatDate = (dateStr) => {
  if (!dateStr) return null;
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};

// ─── Detail Row Component ──────────────────────────────────
const DetailRow = ({ icon, label, value }) => {
  if (!value) return null;
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIcon}>
        <Ionicons name={icon} size={16} color="#94A3B8" />
      </View>
      <View style={styles.detailContent}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value}</Text>
      </View>
    </View>
  );
};

// ─── Main Component ──────────────────────────────────────
export default function UnassignedStaffScreen({ navigation }) {
  // ─── State ──────────────────────────────────────────────
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 12;

  // View modal
  const [viewTarget, setViewTarget] = useState(null);

  // Edit modal
  const [editTarget, setEditTarget] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [updating, setUpdating] = useState(false);

  // Assign modal
  const [assignTarget, setAssignTarget] = useState(null);
  const [selectedSchoolIds, setSelectedSchoolIds] = useState([]);
  const [selectedLabId, setSelectedLabId] = useState("");
  const [selectedLibraryId, setSelectedLibraryId] = useState("");
  const [assigning, setAssigning] = useState(false);

  // Delete modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Data for dropdowns
  const [schools, setSchools] = useState([]);
  const [labs, setLabs] = useState([]);
  const [libraries, setLibraries] = useState([]);

  // ─── Fetch Data ────────────────────────────────────────
  const fetchUnassigned = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/staff/all/unassigned`);
      const data = await response.json();
      setStaff(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("Error", "Failed to load unassigned staff.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const fetchSchools = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/schools`);
      const data = await response.json();
      setSchools(data);
    } catch (error) {
      console.error("Failed to fetch schools:", error);
    }
  }, []);

  const fetchLibraries = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/library/all`);
      const data = await response.json();
      setLibraries(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch libraries:", error);
    }
  }, []);

  const fetchLabs = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/lab`);
      const data = await response.json();
      setLabs(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch labs:", error);
    }
  }, []);

  useEffect(() => {
    fetchUnassigned();
    fetchSchools();
    fetchLibraries();
    fetchLabs();
  }, [fetchUnassigned, fetchSchools, fetchLibraries, fetchLabs]);

  // ─── Search & Pagination ──────────────────────────────
  const filteredStaff = staff
    .filter((s) => {
      const query = search.toLowerCase();
      return (
        (s.full_name || "").toLowerCase().includes(query) ||
        (s.username || "").toLowerCase().includes(query) ||
        (s.email || "").toLowerCase().includes(query) ||
        (s.role || "").toLowerCase().includes(query)
      );
    })
    .sort((a, b) => {
      // Sort by role order
      const order = {
        CLERK: 0,
        ACCOUNTANT: 1,
        VICE_PRINCIPAL: 2,
        SUPERVISOR: 3,
        OFFICE_ADMIN: 4,
        HEAD_MASTER: 5,
        TEACHER: 6,
        LIBRARIAN: 7,
        LAB_ASSISTANT: 8,
        GUARD: 9,
      };
      return (order[a.role] ?? 99) - (order[b.role] ?? 99);
    });

  const totalPages = Math.ceil(filteredStaff.length / PAGE_SIZE);
  const paginatedStaff = filteredStaff.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // ─── Pull to Refresh ────────────────────────────────────
  const onRefresh = () => {
    setRefreshing(true);
    fetchUnassigned();
  };

  // ─── View Staff ─────────────────────────────────────────
  const openView = (member) => {
    setViewTarget(member);
  };

  // ─── Edit Staff ──────────────────────────────────────────
  const openEdit = (member) => {
    if (!member) return;
    setEditTarget(member);
    setEditForm({
      full_name: member.full_name || "",
      username: member.username || "",
      email: member.email || "",
      phone_number: member.phone_number || "",
      alternate_number: member.alternate_number || "",
      gender: member.gender || "",
      designation: member.designation || "",
      qualification: member.qualification || "",
      marital_status: member.marital_status || "",
      current_address: member.current_address || "",
      permanent_address: member.permanent_address || "",
      aadhar_card: member.aadhar_card || "",
      pan_number: member.pan_number || "",
      appointment_date: member.appointment_date ? member.appointment_date.slice(0, 10) : "",
      date_of_birth: member.date_of_birth ? member.date_of_birth.slice(0, 10) : "",
      emergency_contacts: member.emergency_contacts || "",
    });
  };

  const handleEditChange = (field, value) => {
    setEditForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleUpdate = async () => {
    if (!editTarget) return;
    setUpdating(true);
    try {
      const { role, ...personalFields } = editForm;
      const response = await fetch(`${API_URL}/staff/${editTarget.user_id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...personalFields,
          role: editTarget.role,
        }),
      });
      if (!response.ok) throw new Error("Update failed");
      Alert.alert("Success", `${editForm.full_name} updated successfully.`);
      setEditTarget(null);
      fetchUnassigned();
    } catch (error) {
      Alert.alert("Error", "Failed to update staff.");
    } finally {
      setUpdating(false);
    }
  };

  // ─── Delete Staff ────────────────────────────────────────
  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const response = await fetch(`${API_URL}/staff/${deleteTarget.user_id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Delete failed");
      Alert.alert("Success", `${deleteTarget.full_name} deleted successfully.`);
      setDeleteTarget(null);
      fetchUnassigned();
    } catch (error) {
      Alert.alert("Error", "Failed to delete staff.");
    } finally {
      setDeleting(false);
    }
  };

  // ─── Open Assign Modal ──────────────────────────────────
  const openAssign = (member) => {
    if (!member) return;
    setAssignTarget(member);
    setSelectedSchoolIds([]);
    setSelectedLabId("");
    setSelectedLibraryId("");
    if (member.role === "LAB_ASSISTANT") {
      fetchLabs();
    }
  };

  // ─── Toggle School Selection ────────────────────────────
  const toggleSchool = (schoolId) => {
    setSelectedSchoolIds((prev) =>
      prev.includes(schoolId) ? prev.filter((id) => id !== schoolId) : [...prev, schoolId]
    );
  };

  // ─── Handle Assign ──────────────────────────────────────
  const handleAssign = async () => {
    if (!assignTarget) return;
    setAssigning(true);
    try {
      const role = assignTarget.role;

      if (role === "LAB_ASSISTANT") {
        if (!selectedLabId) {
          Alert.alert("Validation", "Select a lab.");
          setAssigning(false);
          return;
        }
        const response = await fetch(`${API_URL}/lab/${selectedLabId}/assign`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_id: assignTarget.user_id }),
        });
        if (!response.ok) throw new Error("Assignment failed");
      } else if (role === "LIBRARIAN") {
        if (!selectedLibraryId) {
          Alert.alert("Validation", "Select a library.");
          setAssigning(false);
          return;
        }
        const lib = libraries.find((l) => l.library_id === Number(selectedLibraryId));
        if (!lib) throw new Error("Library not found");
        const response = await fetch(`${API_URL}/library/${selectedLibraryId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...lib,
            librarian_user_id: assignTarget.user_id,
          }),
        });
        if (!response.ok) throw new Error("Assignment failed");
      } else {
        if (selectedSchoolIds.length === 0) {
          Alert.alert("Validation", "Select at least one school.");
          setAssigning(false);
          return;
        }
        const response = await fetch(`${API_URL}/staff/${assignTarget.user_id}/assign-schools`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ school_ids: selectedSchoolIds }),
        });
        if (!response.ok) throw new Error("Assignment failed");
      }

      Alert.alert("Success", `${assignTarget.full_name} assigned successfully.`);
      setAssignTarget(null);
      fetchUnassigned();
    } catch (error) {
      Alert.alert("Error", "Failed to assign.");
    } finally {
      setAssigning(false);
    }
  };

  // ─── Render Item ────────────────────────────────────────
  const renderItem = ({ item }) => {
    const rc = ROLE_COLOR[item.role] || { bg: "rgba(12,26,34,0.07)", text: "#475569" };
    const fullName = item.full_name || item.username;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(fullName)}</Text>
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardName}>{fullName}</Text>
            <Text style={styles.cardUsername}>@{item.username}</Text>
          </View>
          <View style={styles.cardActions}>
            <TouchableOpacity onPress={() => openView(item)} style={styles.actionIcon}>
              <Ionicons name="eye-outline" size={18} color="#64748B" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => openEdit(item)} style={styles.actionIcon}>
              <Ionicons name="create-outline" size={18} color="#64748B" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setDeleteTarget(item)} style={styles.actionIcon}>
              <Ionicons name="trash-outline" size={18} color="#64748B" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.cardBody}>
          <View style={[styles.roleChip, { backgroundColor: rc.bg }]}>
            <Text style={[styles.roleChipText, { color: rc.text }]}>
              {ROLE_LABEL[item.role] || item.role}
            </Text>
          </View>

          <View style={styles.cardDetails}>
            <View style={styles.detailRowSmall}>
              <Ionicons name="mail-outline" size={14} color="#94A3B8" />
              <Text style={styles.detailText}>{item.email}</Text>
            </View>
            {item.phone_number && (
              <View style={styles.detailRowSmall}>
                <Ionicons name="call-outline" size={14} color="#94A3B8" />
                <Text style={styles.detailText}>{item.phone_number}</Text>
              </View>
            )}
            {item.designation && (
              <View style={styles.detailRowSmall}>
                <Ionicons name="briefcase-outline" size={14} color="#94A3B8" />
                <Text style={styles.detailText}>{item.designation}</Text>
              </View>
            )}
          </View>
        </View>

        <TouchableOpacity style={styles.assignButton} onPress={() => openAssign(item)}>
          <Ionicons name="person-add-outline" size={16} color="#fff" />
          <Text style={styles.assignButtonText}>Assign to School / Lab</Text>
        </TouchableOpacity>
      </View>
    );
  };

  // ─── Render ─────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#C0381A" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading unassigned staff...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {/* <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </TouchableOpacity> */}
                  <TouchableOpacity
                    onPress={() => navigation.openDrawer()}
                    style={{ marginRight: 12, padding: 4 }}
                  >
                    <Ionicons name="menu" size={28} color="#0C1A22" />
                  </TouchableOpacity>
          <View style={styles.headerIcon}>
            <Ionicons name="person-remove" size={22} color="#fff" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Unassigned Staff</Text>
            <Text style={styles.headerSub}>
              {filteredStaff.length} member{filteredStaff.length !== 1 ? "s" : ""} not assigned
            </Text>
          </View>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name, email, role…"
          value={search}
          onChangeText={setSearch}
          placeholderTextColor="#9ca3af"
        />
      </View>

      {/* List */}
      <FlatList
        data={paginatedStaff}
        keyExtractor={(item) => String(item.user_id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No unassigned staff</Text>
            <Text style={styles.emptySub}>
              {search ? "No results match your search." : "All staff members are already assigned."}
            </Text>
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
          ) : null
        }
      />

      {/* ─── View Modal ─────────────────────────────────────── */}
      <Modal visible={!!viewTarget} transparent animationType="fade" onRequestClose={() => setViewTarget(null)}>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setViewTarget(null)}
        >
          <TouchableOpacity activeOpacity={1} style={styles.viewModalContent} onPress={() => {}}>
            <View style={styles.viewModalHeader}>
              <TouchableOpacity onPress={() => setViewTarget(null)} style={styles.closeButton}>
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
              <View style={styles.viewAvatarContainer}>
                <View style={styles.viewAvatar}>
                  <Text style={styles.viewAvatarText}>
                    {getInitials(viewTarget?.full_name || viewTarget?.username)}
                  </Text>
                </View>
                <View>
                  <Text style={styles.viewName}>{viewTarget?.full_name || viewTarget?.username}</Text>
                  <Text style={styles.viewUsername}>@{viewTarget?.username}</Text>
                  {viewTarget && (
                    <View style={[styles.roleChip, { backgroundColor: ROLE_COLOR[viewTarget.role]?.bg || "#E2E8F0", marginTop: 6 }]}>
                      <Text style={[styles.roleChipText, { color: ROLE_COLOR[viewTarget.role]?.text || "#475569" }]}>
                        {ROLE_LABEL[viewTarget.role] || viewTarget.role}
                      </Text>
                    </View>
                  )}
                </View>
              </View>
            </View>

            <ScrollView style={styles.viewModalBody} showsVerticalScrollIndicator={false} nestedScrollEnabled>
              <Text style={styles.sectionTitle}>Contact</Text>
              <DetailRow icon="mail-outline" label="Email" value={viewTarget?.email} />
              <DetailRow icon="call-outline" label="Phone" value={viewTarget?.phone_number} />
              <DetailRow icon="call-outline" label="Alternate" value={viewTarget?.alternate_number} />

              <Text style={styles.sectionTitle}>Professional</Text>
              <DetailRow icon="briefcase-outline" label="Designation" value={viewTarget?.designation} />
              <DetailRow icon="school-outline" label="Qualification" value={viewTarget?.qualification} />
              <DetailRow icon="calendar-outline" label="Appointment Date" value={viewTarget?.appointment_date ? formatDate(viewTarget.appointment_date) : null} />

              <Text style={styles.sectionTitle}>Personal</Text>
              <DetailRow icon="person-outline" label="Gender" value={viewTarget?.gender} />
              <DetailRow icon="card-outline" label="Marital Status" value={viewTarget?.marital_status} />
              <DetailRow icon="calendar-outline" label="Date of Birth" value={viewTarget?.date_of_birth ? formatDate(viewTarget.date_of_birth) : null} />

              <Text style={styles.sectionTitle}>Identity</Text>
              <DetailRow icon="finger-print-outline" label="Aadhaar" value={viewTarget?.aadhar_card} />
              <DetailRow icon="card-outline" label="PAN" value={viewTarget?.pan_number} />

              <Text style={styles.sectionTitle}>Address & Emergency</Text>
              <DetailRow icon="home-outline" label="Current Address" value={viewTarget?.current_address} />
              <DetailRow icon="home-outline" label="Permanent Address" value={viewTarget?.permanent_address} />
              <DetailRow icon="call-outline" label="Emergency Contacts" value={viewTarget?.emergency_contacts} />
              <View style={{ height: 12 }} />
            </ScrollView>

            <View style={styles.viewModalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.editButton]}
                onPress={() => {
                  const target = viewTarget;
                  setViewTarget(null);
                  openEdit(target);
                }}
              >
                <Ionicons name="create-outline" size={18} color="#1A4A3A" />
                <Text style={styles.editButtonText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.assignButtonModal]}
                onPress={() => {
                  const target = viewTarget;
                  setViewTarget(null);
                  openAssign(target);
                }}
              >
                <Ionicons name="person-add-outline" size={18} color="#fff" />
                <Text style={styles.assignButtonModalText}>Assign</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.closeModalButton]}
                onPress={() => setViewTarget(null)}
              >
                <Text style={styles.closeModalButtonText}>Close</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      {/* ─── Edit Modal ────────────────────────────────────── */}
      <Modal visible={!!editTarget} transparent animationType="slide" onRequestClose={() => setEditTarget(null)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.editModalContent}>
            <View style={styles.modalHeaderBar}>
              <Text style={styles.modalTitle}>Edit Staff Member</Text>
              <TouchableOpacity onPress={() => setEditTarget(null)}>
                <Ionicons name="close" size={24} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.modalBody}
              contentContainerStyle={styles.modalBodyContent}
              showsVerticalScrollIndicator
              nestedScrollEnabled
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.sectionTitle}>Basic Information</Text>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Full Name</Text>
                <TextInput
                  style={styles.fieldInput}
                  value={editForm.full_name}
                  onChangeText={(text) => handleEditChange("full_name", text)}
                  placeholder="Full name"
                  placeholderTextColor="#94A3B8"
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Username</Text>
                <TextInput
                  style={styles.fieldInput}
                  value={editForm.username}
                  onChangeText={(text) => handleEditChange("username", text)}
                  placeholder="Username"
                  placeholderTextColor="#94A3B8"
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Email</Text>
                <TextInput
                  style={styles.fieldInput}
                  value={editForm.email}
                  onChangeText={(text) => handleEditChange("email", text)}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholder="Email"
                  placeholderTextColor="#94A3B8"
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Phone Number</Text>
                <TextInput
                  style={styles.fieldInput}
                  value={editForm.phone_number}
                  onChangeText={(text) => handleEditChange("phone_number", text)}
                  keyboardType="phone-pad"
                  placeholder="Phone number"
                  placeholderTextColor="#94A3B8"
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Alternate Number</Text>
                <TextInput
                  style={styles.fieldInput}
                  value={editForm.alternate_number}
                  onChangeText={(text) => handleEditChange("alternate_number", text)}
                  keyboardType="phone-pad"
                  placeholder="Alternate number"
                  placeholderTextColor="#94A3B8"
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Gender</Text>
                <View style={styles.radioGroup}>
                  {["Male", "Female", "Other"].map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={[styles.radioOption, editForm.gender === option && styles.radioOptionActive]}
                      onPress={() => handleEditChange("gender", option)}
                    >
                      <Text style={[styles.radioText, editForm.gender === option && styles.radioTextActive]}>
                        {option}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              <Text style={styles.sectionTitle}>Professional</Text>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Designation</Text>
                <TextInput
                  style={styles.fieldInput}
                  value={editForm.designation}
                  onChangeText={(text) => handleEditChange("designation", text)}
                  placeholder="Designation"
                  placeholderTextColor="#94A3B8"
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Qualification</Text>
                <TextInput
                  style={styles.fieldInput}
                  value={editForm.qualification}
                  onChangeText={(text) => handleEditChange("qualification", text)}
                  placeholder="Qualification"
                  placeholderTextColor="#94A3B8"
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Appointment Date</Text>
                <TextInput
                  style={styles.fieldInput}
                  value={editForm.appointment_date}
                  onChangeText={(text) => handleEditChange("appointment_date", text)}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#94A3B8"
                />
              </View>

              <Text style={styles.sectionTitle}>Personal Details</Text>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Date of Birth</Text>
                <TextInput
                  style={styles.fieldInput}
                  value={editForm.date_of_birth}
                  onChangeText={(text) => handleEditChange("date_of_birth", text)}
                  placeholder="YYYY-MM-DD"
                  placeholderTextColor="#94A3B8"
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Marital Status</Text>
                <View style={styles.radioGroup}>
                  {["Single", "Married", "Divorced", "Widowed"].map((option) => (
                    <TouchableOpacity
                      key={option}
                      style={[styles.radioOption, editForm.marital_status === option && styles.radioOptionActive]}
                      onPress={() => handleEditChange("marital_status", option)}
                    >
                      <Text style={[styles.radioText, editForm.marital_status === option && styles.radioTextActive]}>
                        {option}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Aadhaar Number</Text>
                <TextInput
                  style={styles.fieldInput}
                  value={editForm.aadhar_card}
                  onChangeText={(text) => handleEditChange("aadhar_card", text)}
                  placeholder="Aadhaar number"
                  placeholderTextColor="#94A3B8"
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>PAN Number</Text>
                <TextInput
                  style={styles.fieldInput}
                  value={editForm.pan_number}
                  onChangeText={(text) => handleEditChange("pan_number", text)}
                  placeholder="PAN number"
                  placeholderTextColor="#94A3B8"
                  autoCapitalize="characters"
                />
              </View>

              <Text style={styles.sectionTitle}>Address & Emergency</Text>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Current Address</Text>
                <TextInput
                  style={[styles.fieldInput, styles.textArea]}
                  value={editForm.current_address}
                  onChangeText={(text) => handleEditChange("current_address", text)}
                  multiline
                  numberOfLines={2}
                  placeholder="Current address"
                  placeholderTextColor="#94A3B8"
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Permanent Address</Text>
                <TextInput
                  style={[styles.fieldInput, styles.textArea]}
                  value={editForm.permanent_address}
                  onChangeText={(text) => handleEditChange("permanent_address", text)}
                  multiline
                  numberOfLines={2}
                  placeholder="Permanent address"
                  placeholderTextColor="#94A3B8"
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Emergency Contacts</Text>
                <TextInput
                  style={[styles.fieldInput, styles.textArea]}
                  value={editForm.emergency_contacts}
                  onChangeText={(text) => handleEditChange("emergency_contacts", text)}
                  multiline
                  numberOfLines={2}
                  placeholder="Emergency contacts"
                  placeholderTextColor="#94A3B8"
                />
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setEditTarget(null)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleUpdate}
                disabled={updating}
              >
                {updating ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.confirmButtonText}>Save Changes</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ─── Assign Modal ───────────────────────────────────── */}
      <Modal visible={!!assignTarget} transparent animationType="slide" onRequestClose={() => setAssignTarget(null)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalOverlayBottom}
        >
          <TouchableOpacity
            style={StyleSheet.absoluteFill}
            activeOpacity={1}
            onPress={() => setAssignTarget(null)}
          />
          <View style={styles.assignModalContent}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeaderBar}>
              <Text style={styles.modalTitle}>Assign {assignTarget?.full_name}</Text>
              <TouchableOpacity onPress={() => setAssignTarget(null)}>
                <Ionicons name="close" size={24} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.modalBody}
              contentContainerStyle={styles.modalBodyContent}
              showsVerticalScrollIndicator
              nestedScrollEnabled
            >
              {assignTarget && (
                <View style={[styles.roleChipLarge, { backgroundColor: ROLE_COLOR[assignTarget.role]?.bg || "#E2E8F0" }]}>
                  <Text style={[styles.roleChipLargeText, { color: ROLE_COLOR[assignTarget.role]?.text || "#475569" }]}>
                    {ROLE_LABEL[assignTarget.role] || assignTarget.role}
                  </Text>
                </View>
              )}

              {assignTarget?.role === "LAB_ASSISTANT" && (
                <View style={styles.selectContainer}>
                  <Text style={styles.selectLabel}>Select Lab</Text>
                  {labs.length === 0 ? (
                    <Text style={styles.emptySelectText}>No labs found.</Text>
                  ) : (
                    labs.map((lab) => (
                      <TouchableOpacity
                        key={lab.lab_id}
                        style={[styles.selectItem, selectedLabId === lab.lab_id && styles.selectItemActive]}
                        onPress={() => setSelectedLabId(lab.lab_id)}
                      >
                        <Text style={[styles.selectItemText, selectedLabId === lab.lab_id && styles.selectItemTextActive]}>
                          {lab.lab_name}
                        </Text>
                        {selectedLabId === lab.lab_id && (
                          <Ionicons name="checkmark-circle" size={20} color="#1A4A3A" />
                        )}
                      </TouchableOpacity>
                    ))
                  )}
                </View>
              )}

              {assignTarget?.role === "LIBRARIAN" && (
                <View style={styles.selectContainer}>
                  <Text style={styles.selectLabel}>Select Library</Text>
                  {libraries.length === 0 ? (
                    <Text style={styles.emptySelectText}>No libraries found.</Text>
                  ) : (
                    libraries.map((lib) => (
                      <TouchableOpacity
                        key={lib.library_id}
                        style={[styles.selectItem, selectedLibraryId === lib.library_id && styles.selectItemActive]}
                        onPress={() => setSelectedLibraryId(lib.library_id)}
                      >
                        <Text style={[styles.selectItemText, selectedLibraryId === lib.library_id && styles.selectItemTextActive]}>
                          {lib.library_name}
                        </Text>
                        {selectedLibraryId === lib.library_id && (
                          <Ionicons name="checkmark-circle" size={20} color="#1A4A3A" />
                        )}
                      </TouchableOpacity>
                    ))
                  )}
                </View>
              )}

              {assignTarget?.role && !["LAB_ASSISTANT", "LIBRARIAN"].includes(assignTarget.role) && (
                <View style={styles.selectContainer}>
                  <Text style={styles.selectLabel}>Assign to Schools</Text>
                  {Object.entries(SCHOOL_NAMES).map(([id, name]) => {
                    const schoolId = Number(id);
                    const isSelected = selectedSchoolIds.includes(schoolId);
                    return (
                      <TouchableOpacity
                        key={id}
                        style={[styles.selectItem, isSelected && styles.selectItemActive]}
                        onPress={() => toggleSchool(schoolId)}
                      >
                        <View style={styles.checkboxRow}>
                          <View style={[styles.checkbox, isSelected && styles.checkboxChecked]}>
                            {isSelected && <Ionicons name="checkmark" size={14} color="#fff" />}
                          </View>
                          <Text style={[styles.selectItemText, isSelected && styles.selectItemTextActive]}>
                            {name}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
              <View style={{ height: 12 }} />
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setAssignTarget(null)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleAssign}
                disabled={assigning}
              >
                {assigning ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.confirmButtonText}>Assign</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* ─── Delete Confirmation Modal ────────────────────── */}
      <Modal visible={!!deleteTarget} transparent animationType="fade" onRequestClose={() => setDeleteTarget(null)}>
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setDeleteTarget(null)}
        >
          <TouchableOpacity activeOpacity={1} style={styles.deleteModalContent} onPress={() => {}}>
            <View style={styles.deleteIconContainer}>
              <Ionicons name="warning" size={32} color="#EF4444" />
            </View>
            <Text style={styles.deleteTitle}>Delete Staff Member?</Text>
            <Text style={styles.deleteMessage}>
              You're about to permanently delete{" "}
              <Text style={{ fontWeight: "700" }}>{deleteTarget?.full_name}</Text>.
              This action cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.deleteConfirmButton]}
                onPress={handleDelete}
                disabled={deleting}
              >
                {deleting ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.deleteConfirmText}>Delete</Text>
                )}
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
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

  // Header
  header: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: { marginRight: 12 },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#C0381A",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  headerTitle: { fontSize: 20, fontWeight: "800", color: "#0C1A22" },
  headerSub: { fontSize: 13, color: "#64748B", marginTop: 2 },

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

  // List
  listContent: { paddingHorizontal: 16, paddingTop: 14, paddingBottom: 80 },

  // Card
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#5BB8D4",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatarText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 16, fontWeight: "700", color: "#0C1A22" },
  cardUsername: { fontSize: 13, color: "#64748B" },
  cardActions: {
    flexDirection: "row",
    gap: 6,
  },
  actionIcon: {
    padding: 6,
  },

  cardBody: { marginTop: 10 },
  roleChip: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  roleChipText: { fontSize: 12, fontWeight: "700" },

  cardDetails: { marginTop: 8 },
  detailRowSmall: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  detailText: { fontSize: 13, color: "#64748B" },

  assignButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1A4A3A",
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 12,
    gap: 8,
  },
  assignButtonText: { color: "#fff", fontWeight: "700", fontSize: 14 },

  // Empty state
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: "#0C1A22", marginTop: 12 },
  emptySub: { fontSize: 14, color: "#64748B", marginTop: 4 },

  // Pagination
  pagination: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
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
  pageButtonDisabled: { borderColor: "#F1F5F9" },
  pageText: { fontSize: 14, fontWeight: "600", color: "#0C1A22" },

  // ─── Modal Styles ────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalOverlayBottom: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },

  // View Modal
  viewModalContent: {
    backgroundColor: "#fff",
    borderRadius: 20,
    width: width - 32,
    maxWidth: 400,
    maxHeight: height * 0.86,
    overflow: "hidden",
  },
  viewModalHeader: {
    backgroundColor: "#0C1A22",
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    position: "relative",
  },
  closeButton: {
    position: "absolute",
    top: 12,
    right: 12,
    zIndex: 1,
  },
  viewAvatarContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  viewAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.28)",
  },
  viewAvatarText: { color: "#fff", fontSize: 20, fontWeight: "800" },
  viewName: { fontSize: 18, fontWeight: "800", color: "#fff" },
  viewUsername: { fontSize: 13, color: "rgba(255,255,255,0.6)" },
  viewModalBody: { paddingHorizontal: 20, paddingVertical: 16, maxHeight: height * 0.5 },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: 14,
    marginBottom: 8,
  },
  detailRow: {
    flexDirection: "row",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  detailIcon: { width: 24, marginRight: 8 },
  detailContent: { flex: 1 },
  detailLabel: { fontSize: 11, fontWeight: "700", color: "#94A3B8", textTransform: "uppercase" },
  detailValue: { fontSize: 14, color: "#0C1A22", marginTop: 2 },
  viewModalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#1A4A3A",
  },
  editButtonText: { color: "#1A4A3A", fontWeight: "700", fontSize: 13 },
  assignButtonModal: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#1A4A3A",
  },
  assignButtonModalText: { color: "#fff", fontWeight: "700", fontSize: 13 },
  closeModalButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  closeModalButtonText: { color: "#64748B", fontWeight: "600", fontSize: 13 },

  // Edit Modal
  editModalContent: {
    backgroundColor: "#fff",
    borderRadius: 20,
    width: width - 32,
    maxWidth: 500,
    maxHeight: height * 0.86,
    padding: 20,
    alignSelf: "center",
  },
  modalHeaderBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  modalTitle: { fontSize: 20, fontWeight: "800", color: "#0C1A22", flexShrink: 1 },
  // NOTE: the old `flex: 1` here is what collapsed the Edit/Assign bodies to
  // zero height (a flex child can't resolve against a parent sized only by
  // `maxHeight`). Giving the ScrollView its own explicit `maxHeight` fixes it.
  modalBody: { maxHeight: height * 0.56, flexGrow: 0, flexShrink: 1 },
  modalBodyContent: { paddingBottom: 8 },
  field: { marginBottom: 14 },
  fieldLabel: { fontSize: 14, fontWeight: "600", color: "#0C1A22", marginBottom: 4 },
  fieldInput: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: "#fff",
    color: "#0C1A22",
  },
  textArea: { height: 60, textAlignVertical: "top" },
  radioGroup: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  radioOption: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  radioOptionActive: { backgroundColor: "#1A4A3A", borderColor: "#1A4A3A" },
  radioText: { fontSize: 13, color: "#0C1A22" },
  radioTextActive: { color: "#fff" },

  // Assign Modal (bottom sheet)
  assignModalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 24,
    maxHeight: height * 0.85,
    width: width,
    alignSelf: "center",
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: "#D1D5DB",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 12,
  },
  roleChipLarge: {
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 12,
    marginBottom: 16,
  },
  roleChipLargeText: { fontSize: 14, fontWeight: "700" },
  selectContainer: { marginBottom: 16 },
  selectLabel: { fontSize: 14, fontWeight: "600", color: "#0C1A22", marginBottom: 8 },
  emptySelectText: { fontSize: 13, color: "#94A3B8", fontStyle: "italic", paddingVertical: 6 },
  selectItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 6,
  },
  selectItemActive: { borderColor: "#1A4A3A", backgroundColor: "rgba(26,74,58,0.05)" },
  selectItemText: { fontSize: 15, color: "#0C1A22" },
  selectItemTextActive: { fontWeight: "600", color: "#1A4A3A" },
  checkboxRow: { flexDirection: "row", alignItems: "center" },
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
  checkboxChecked: { backgroundColor: "#1A4A3A", borderColor: "#1A4A3A" },

  // Delete Modal
  deleteModalContent: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 24,
    width: width - 32,
    maxWidth: 400,
    alignItems: "center",
  },
  deleteIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(239,68,68,0.10)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  deleteTitle: { fontSize: 18, fontWeight: "800", color: "#0C1A22", marginBottom: 8 },
  deleteMessage: { fontSize: 14, color: "#64748B", textAlign: "center", lineHeight: 20 },
  deleteConfirmButton: { backgroundColor: "#EF4444" },
  deleteConfirmText: { color: "#fff", fontWeight: "600" },

  // Common Modal Actions
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 16,
  },
  modalButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 80,
    alignItems: "center",
  },
  cancelButton: { backgroundColor: "#F1F5F9" },
  cancelButtonText: { color: "#475569", fontWeight: "600" },
  confirmButton: { backgroundColor: "#1A4A3A" },
  confirmButtonText: { color: "#fff", fontWeight: "600" },
});

