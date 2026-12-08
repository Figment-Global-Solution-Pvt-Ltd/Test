
// // screens/VisitorsScreen.js

// import React, { useState, useEffect, useCallback } from "react";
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
// import { SafeAreaView } from "react-native-safe-area-context";
// const { width } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// // ─── Helpers ──────────────────────────────────────────────
// const getLocalDateString = () => {
//   const now = new Date();
//   const year = now.getFullYear();
//   const month = String(now.getMonth() + 1).padStart(2, "0");
//   const day = String(now.getDate()).padStart(2, "0");
//   return `${year}-${month}-${day}`;
// };

// const formatDate = (dateStr) => {
//   if (!dateStr) return "-";
//   const d = new Date(dateStr);
//   return d.toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: true,
//   });
// };

// // ─── Main Component ──────────────────────────────────────
// export default function PeonVisitors({ navigation, route }) {
//   const [userRole, setUserRole] = useState("ADMIN"); // For demo; replace with AuthContext
//   const isPeon = userRole === "PEON";
//   const canDelete = ["ADMIN", "PEON"].includes(userRole);

//   // ─── State ──────────────────────────────────────────────
//   const [entries, setEntries] = useState([]);
//   const [filteredEntries, setFilteredEntries] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [search, setSearch] = useState("");
//   const [selectedDate, setSelectedDate] = useState(getLocalDateString());
//   const [showDatePicker, setShowDatePicker] = useState(false);

//   // Pagination
//   const [page, setPage] = useState(0);
//   const [rowsPerPage] = useState(10);
//   const [total, setTotal] = useState(0);

//   // Add Modal
//   const [modalVisible, setModalVisible] = useState(false);
//   const [form, setForm] = useState({ visitor_name: "", purpose: "" });
//   const [saving, setSaving] = useState(false);

//   // Delete
//   const [deletingId, setDeletingId] = useState(null);

//   // ─── Fetch Entries ──────────────────────────────────────
//   const fetchVisitors = useCallback(async () => {
//     setLoading(true);
//     try {
//       const url = `${API_BASE}/api/peon-visitors?date=${selectedDate}`;
//       const response = await fetch(url);
//       const data = await response.json();
//       setEntries(Array.isArray(data) ? data : []);
//       setTotal(Array.isArray(data) ? data.length : 0);
//     } catch (error) {
//       Alert.alert("Error", "Failed to fetch visitor entries.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [selectedDate]);

//   useEffect(() => {
//     fetchVisitors();
//   }, [fetchVisitors]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchVisitors();
//   };

//   // ─── Search & Pagination ────────────────────────────────
//   useEffect(() => {
//     const q = search.trim().toLowerCase();
//     let filtered = entries;
//     if (q) {
//       filtered = entries.filter(
//         (entry) =>
//           (entry.visitor_name || "").toLowerCase().includes(q) ||
//           (entry.purpose || "").toLowerCase().includes(q) ||
//           (entry.peon_name || "").toLowerCase().includes(q)
//       );
//     }
//     setFilteredEntries(filtered);
//     setTotal(filtered.length);
//     setPage(0);
//   }, [search, entries]);

//   const paginatedEntries = filteredEntries.slice(
//     page * rowsPerPage,
//     page * rowsPerPage + rowsPerPage
//   );

//   const totalPages = Math.ceil(filteredEntries.length / rowsPerPage);

//   // ─── Add Visitor ──────────────────────────────────────────
//   const handleAddVisitor = async () => {
//     if (!form.visitor_name.trim() || !form.purpose.trim()) {
//       Alert.alert("Validation", "Please enter the visitor name and purpose.");
//       return;
//     }
//     setSaving(true);
//     try {
//       const payload = {
//         visitor_name: form.visitor_name.trim(),
//         purpose: form.purpose.trim(),
//       };
//       const response = await fetch(`${API_BASE}/api/peon-visitors`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Failed to save");
//       Alert.alert("Success", "Visitor entry created.");
//       setModalVisible(false);
//       setForm({ visitor_name: "", purpose: "" });
//       fetchVisitors();
//     } catch (error) {
//       Alert.alert("Error", "Failed to save visitor entry.");
//     } finally {
//       setSaving(false);
//     }
//   };

//   // ─── Delete Visitor ──────────────────────────────────────
//   const handleDelete = async (id) => {
//     if (!canDelete) return;
//     Alert.alert("Confirm", "Delete this visitor entry?", [
//       { text: "Cancel", style: "cancel" },
//       {
//         text: "Delete",
//         style: "destructive",
//         onPress: async () => {
//           setDeletingId(id);
//           try {
//             const response = await fetch(`${API_BASE}/api/peon-visitors/${id}`, {
//               method: "DELETE",
//             });
//             if (!response.ok) throw new Error("Delete failed");
//             Alert.alert("Success", "Entry deleted.");
//             fetchVisitors();
//           } catch (error) {
//             Alert.alert("Error", "Failed to delete entry.");
//           } finally {
//             setDeletingId(null);
//           }
//         },
//       },
//     ]);
//   };

//   // ─── Render Item ──────────────────────────────────────────
//   const renderItem = ({ item }) => (
//     <View style={styles.entryRow}>
//       <Text style={[styles.cell, styles.cellVisitor]}>{item.visitor_name}</Text>
//       <Text style={[styles.cell, styles.cellPurpose]} numberOfLines={1}>{item.purpose}</Text>
//       <Text style={[styles.cell, styles.cellPeon]}>{item.peon_name || "-"}</Text>
//       <View style={[styles.cell, styles.cellTime]}>
//         <Ionicons name="time-outline" size={14} color="#64748B" />
//         <Text style={styles.timeText}>{item.visit_time ? formatDate(item.visit_time) : "-"}</Text>
//       </View>
//       {canDelete && (
//         <View style={[styles.cell, styles.cellActions]}>
//           <TouchableOpacity
//             onPress={() => handleDelete(item.peon_visitor_id)}
//             disabled={deletingId === item.peon_visitor_id}
//           >
//             {deletingId === item.peon_visitor_id ? (
//               <ActivityIndicator size="small" color="#C0381A" />
//             ) : (
//               <Ionicons name="trash-outline" size={20} color="#C0381A" />
//             )}
//           </TouchableOpacity>
//         </View>
//       )}
//     </View>
//   );

//   // ─── Render ──────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0C1A22" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading visitors...</Text>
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
//         {/* ─── Header ──────────────────────────────────────────── */}
//         <View style={styles.header}>
//           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={26} color="#111827" />
//           </TouchableOpacity>
//           <View>
//             <Text style={styles.headerTitle}>Visitors</Text>
//             <Text style={styles.headerSub}>Create and review visitor entries.</Text>
//           </View>
//           {isPeon && (
//             <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
//               <Ionicons name="add" size={22} color="#fff" />
//             </TouchableOpacity>
//           )}
//         </View>

//         {/* ─── Search & Filters ───────────────────────────────── */}
//         <View style={styles.filtersCard}>
//           <View style={styles.searchContainer}>
//             <Ionicons name="search" size={20} color="#64748B" />
//             <TextInput
//               style={styles.searchInput}
//               placeholder="Search visitors"
//               value={search}
//               onChangeText={setSearch}
//               placeholderTextColor="#94A3B8"
//             />
//           </View>
//           <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
//             <Ionicons name="calendar" size={18} color="#64748B" />
//             <Text style={styles.dateText}>{selectedDate}</Text>
//           </TouchableOpacity>
//           {showDatePicker && (
//             <DateTimePicker
//               value={new Date(selectedDate)}
//               mode="date"
//               display="default"
//               onChange={(e, date) => {
//                 setShowDatePicker(false);
//                 if (date) {
//                   const ds = date.toISOString().slice(0, 10);
//                   setSelectedDate(ds);
//                 }
//               }}
//             />
//           )}
//           <TouchableOpacity style={styles.refreshBtn} onPress={fetchVisitors}>
//             <Ionicons name="refresh" size={20} color="#1B3A50" />
//             <Text style={styles.refreshBtnText}>Refresh</Text>
//           </TouchableOpacity>
//         </View>

//         {/* ─── List ────────────────────────────────────────────── */}
//         {filteredEntries.length === 0 ? (
//           <View style={styles.emptyState}>
//             <Ionicons name="people-outline" size={48} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No visitor entries found</Text>
//             <Text style={styles.emptySub}>Try adjusting your search or date.</Text>
//           </View>
//         ) : (
//           <View style={styles.tableCard}>
//             {/* Header Row */}
//             <View style={styles.tableHeader}>
//               <Text style={[styles.headerCell, styles.cellVisitor]}>Visitor</Text>
//               <Text style={[styles.headerCell, styles.cellPurpose]}>Purpose</Text>
//               <Text style={[styles.headerCell, styles.cellPeon]}>Marked By</Text>
//               <Text style={[styles.headerCell, styles.cellTime]}>Visit Time</Text>
//               {canDelete && <Text style={[styles.headerCell, styles.cellActions]}>Actions</Text>}
//             </View>

//             <FlatList
//               data={paginatedEntries}
//               keyExtractor={(item) => String(item.peon_visitor_id)}
//               renderItem={renderItem}
//               scrollEnabled={false}
//             />

//             {/* Pagination */}
//             {totalPages > 1 && (
//               <View style={styles.pagination}>
//                 <TouchableOpacity
//                   style={[styles.pageBtn, page === 0 && styles.pageBtnDisabled]}
//                   onPress={() => setPage(page - 1)}
//                   disabled={page === 0}
//                 >
//                   <Ionicons name="chevron-back" size={20} color={page === 0 ? "#CBD5E1" : "#0C1A22"} />
//                 </TouchableOpacity>
//                 <Text style={styles.pageText}>{page + 1} / {totalPages}</Text>
//                 <TouchableOpacity
//                   style={[styles.pageBtn, page >= totalPages - 1 && styles.pageBtnDisabled]}
//                   onPress={() => setPage(page + 1)}
//                   disabled={page >= totalPages - 1}
//                 >
//                   <Ionicons name="chevron-forward" size={20} color={page >= totalPages - 1 ? "#CBD5E1" : "#0C1A22"} />
//                 </TouchableOpacity>
//               </View>
//             )}
//           </View>
//         )}
//       </ScrollView>

//       {/* ─── Add Visitor Modal ───────────────────────────────── */}
//       <Modal visible={modalVisible} transparent animationType="slide">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>Register Visitor</Text>
//             <View style={styles.field}>
//               <Text style={styles.label}>Visitor Name</Text>
//               <TextInput
//                 style={styles.input}
//                 value={form.visitor_name}
//                 onChangeText={(v) => setForm({ ...form, visitor_name: v })}
//                 placeholder="Enter name"
//                 placeholderTextColor="#94A3B8"
//                 autoFocus
//               />
//             </View>
//             <View style={styles.field}>
//               <Text style={styles.label}>Purpose of Visit</Text>
//               <TextInput
//                 style={[styles.input, styles.textArea]}
//                 value={form.purpose}
//                 onChangeText={(v) => setForm({ ...form, purpose: v })}
//                 placeholder="Enter purpose"
//                 placeholderTextColor="#94A3B8"
//                 multiline
//                 numberOfLines={3}
//                 textAlignVertical="top"
//               />
//             </View>
//             <Text style={styles.noteText}>
//               The time of visit will be recorded in Indian Standard Time (IST) when the entry is saved.
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setModalVisible(false)}>
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleAddVisitor} disabled={saving}>
//                 {saving ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveButtonText}>Save Visitor</Text>}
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
//   scrollContent: {
//     padding: 16,
//     paddingBottom: 40,
//   },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 16,
//   },
//   backButton: {
//     marginRight: 12,
//   },
//   headerTitle: {
//     fontSize: 22,
//     fontWeight: "700",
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
//     marginLeft: "auto",
//   },

//   filtersCard: {
//     backgroundColor: "#fff",
//     borderRadius: 10,
//     padding: 12,
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 10,
//     marginBottom: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     flexWrap: "wrap",
//   },
//   searchContainer: {
//     flex: 1,
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F8FAFC",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     height: 40,
//     minWidth: 120,
//   },
//   searchInput: {
//     flex: 1,
//     fontSize: 14,
//     color: "#0C1A22",
//     paddingHorizontal: 6,
//     height: 40,
//   },
//   dateButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F8FAFC",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     height: 40,
//     gap: 6,
//   },
//   dateText: {
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   refreshBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "transparent",
//     borderWidth: 1,
//     borderColor: "#1B3A50",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     height: 40,
//     gap: 4,
//   },
//   refreshBtnText: {
//     color: "#1B3A50",
//     fontWeight: "600",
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
//     textAlign: "center",
//     marginTop: 4,
//   },

//   tableCard: {
//     backgroundColor: "#fff",
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     overflow: "hidden",
//   },
//   tableHeader: {
//     flexDirection: "row",
//     backgroundColor: "#F8FAFC",
//     paddingVertical: 10,
//     paddingHorizontal: 10,
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   headerCell: {
//     fontSize: 12,
//     fontWeight: "700",
//     color: "#475569",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   entryRow: {
//     flexDirection: "row",
//     paddingVertical: 8,
//     paddingHorizontal: 10,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//     alignItems: "center",
//   },
//   cell: {
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   cellVisitor: { width: 100 },
//   cellPurpose: { flex: 1, minWidth: 80 },
//   cellPeon: { width: 80 },
//   cellTime: { width: 110, flexDirection: "row", alignItems: "center", gap: 4 },
//   timeText: { fontSize: 12, color: "#64748B" },
//   cellActions: { width: 50, alignItems: "center" },

//   pagination: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     gap: 16,
//     paddingVertical: 12,
//     borderTopWidth: 1,
//     borderTopColor: "#E2E8F0",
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

//   // ── Modal ──────────────────────────────────────────────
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
//     padding: 24,
//     width: width - 32,
//     maxWidth: 500,
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//     textAlign: "center",
//     marginBottom: 16,
//   },
//   field: {
//     marginBottom: 14,
//   },
//   label: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#1e293b",
//     marginBottom: 4,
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
//     height: 80,
//     textAlignVertical: "top",
//   },
//   noteText: {
//     fontSize: 12,
//     color: "#64748B",
//     fontStyle: "italic",
//     textAlign: "center",
//     marginBottom: 8,
//   },
//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 10,
//     marginTop: 8,
//   },
//   modalButton: {
//     paddingHorizontal: 18,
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
// });

// ============

// // screens/VisitorsScreen.js
// import React, { useState, useEffect, useCallback, useContext } from "react";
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
//   Dimensions,
//   Image,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { Ionicons } from "@expo/vector-icons";
// import DateTimePicker from "@react-native-community/datetimepicker";
// import { AuthContext } from "../../context/AuthContext";
// import { API_URL } from "@env";

// const { width } = Dimensions.get("window");

// // ─── Helpers ──────────────────────────────────────────────
// const getLocalDateString = () => {
//   const now = new Date();
//   const year = now.getFullYear();
//   const month = String(now.getMonth() + 1).padStart(2, "0");
//   const day = String(now.getDate()).padStart(2, "0");
//   return `${year}-${month}-${day}`;
// };

// const formatVisitTime = (dateStr) => {
//   if (!dateStr) return "-";
//   const d = new Date(dateStr);
//   return d.toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: true,
//   });
// };

// // ─── Main Component ──────────────────────────────────────
// export default function PeonVisitors({ navigation }) {
//   const { userData } = useContext(AuthContext);
//   const role = userData?.role || "ADMIN";
//   const isPeon = role === "PEON";
//   const canDelete = ["ADMIN", "PEON"].includes(role);

//   // ─── State ──────────────────────────────────────────────
//   const [entries, setEntries] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [search, setSearch] = useState("");
//   const [selectedDate, setSelectedDate] = useState(getLocalDateString());
//   const [showDatePicker, setShowDatePicker] = useState(false);

//   // Pagination
//   const [page, setPage] = useState(0);
//   const rowsPerPage = 10;

//   // Add Modal
//   const [modalVisible, setModalVisible] = useState(false);
//   const [form, setForm] = useState({ visitor_name: "", purpose: "" });
//   const [saving, setSaving] = useState(false);

//   // Delete
//   const [deletingId, setDeletingId] = useState(null);

//   // ─── Fetch ──────────────────────────────────────────────
//   const fetchVisitors = useCallback(async () => {
//     setLoading(true);
//     try {
//       const url = `${API_URL}/peon-visitors?date=${selectedDate}`;
//       const response = await fetch(url);
//       if (!response.ok) throw new Error("Failed to fetch");
//       const data = await response.json();
//       setEntries(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load visitor entries.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [selectedDate]);

//   useEffect(() => {
//     fetchVisitors();
//   }, [fetchVisitors]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchVisitors();
//   };

//   // ─── Filter & Paginate ──────────────────────────────────
//   const filteredEntries = entries.filter((entry) => {
//     const q = search.trim().toLowerCase();
//     if (!q) return true;
//     return (
//       (entry.visitor_name || "").toLowerCase().includes(q) ||
//       (entry.purpose || "").toLowerCase().includes(q) ||
//       (entry.peon_name || "").toLowerCase().includes(q)
//     );
//   });

//   const totalPages = Math.ceil(filteredEntries.length / rowsPerPage);
//   const paginatedEntries = filteredEntries.slice(
//     page * rowsPerPage,
//     page * rowsPerPage + rowsPerPage
//   );

//   // Reset page when search or date changes
//   useEffect(() => {
//     setPage(0);
//   }, [search, selectedDate]);

//   // ─── Add Visitor ──────────────────────────────────────────
//   const handleAddVisitor = async () => {
//     if (!form.visitor_name.trim() || !form.purpose.trim()) {
//       Alert.alert("Validation", "Please enter the visitor name and purpose.");
//       return;
//     }
//     setSaving(true);
//     try {
//       const payload = {
//         visitor_name: form.visitor_name.trim(),
//         purpose: form.purpose.trim(),
//       };
//       const response = await fetch(`${API_URL}/peon-visitors`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Save failed");
//       Alert.alert("Success", "Visitor entry created.");
//       setModalVisible(false);
//       setForm({ visitor_name: "", purpose: "" });
//       fetchVisitors();
//     } catch (error) {
//       Alert.alert("Error", "Failed to save visitor entry.");
//     } finally {
//       setSaving(false);
//     }
//   };

//   // ─── Delete Visitor ──────────────────────────────────────
//   const handleDelete = async (id) => {
//     if (!canDelete) return;
//     Alert.alert("Confirm", "Delete this visitor entry?", [
//       { text: "Cancel", style: "cancel" },
//       {
//         text: "Delete",
//         style: "destructive",
//         onPress: async () => {
//           setDeletingId(id);
//           try {
//             const response = await fetch(`${API_URL}/peon-visitors/${id}`, {
//               method: "DELETE",
//             });
//             if (!response.ok) throw new Error("Delete failed");
//             Alert.alert("Success", "Entry deleted.");
//             fetchVisitors();
//           } catch (error) {
//             Alert.alert("Error", "Failed to delete entry.");
//           } finally {
//             setDeletingId(null);
//           }
//         },
//       },
//     ]);
//   };

//   // ─── Render Item ──────────────────────────────────────────
//   const renderItem = ({ item }) => (
//     <View style={styles.entryRow}>
//       <Text style={[styles.cell, styles.cellVisitor]} numberOfLines={1}>
//         {item.visitor_name}
//       </Text>
//       <Text style={[styles.cell, styles.cellPurpose]} numberOfLines={1}>
//         {item.purpose}
//       </Text>
//       <Text style={[styles.cell, styles.cellPeon]} numberOfLines={1}>
//         {item.peon_name || "-"}
//       </Text>
//       <View style={[styles.cell, styles.cellTime]}>
//         <Ionicons name="time-outline" size={14} color="#64748B" />
//         <Text style={styles.timeText} numberOfLines={1}>
//           {item.visit_time ? formatVisitTime(item.visit_time) : "-"}
//         </Text>
//       </View>
//       {canDelete && (
//         <View style={[styles.cell, styles.cellActions]}>
//           <TouchableOpacity
//             onPress={() => handleDelete(item.peon_visitor_id)}
//             disabled={deletingId === item.peon_visitor_id}
//           >
//             {deletingId === item.peon_visitor_id ? (
//               <ActivityIndicator size="small" color="#C0381A" />
//             ) : (
//               <Ionicons name="trash-outline" size={20} color="#C0381A" />
//             )}
//           </TouchableOpacity>
//         </View>
//       )}
//     </View>
//   );

//   // ─── Render Header (search, filters, table header) ─────
//   const renderHeader = () => (
//     <>
//       {/* ─── Header ──────────────────────────────────────────── */}
//       <View style={styles.header}>
//        {role ?  <TouchableOpacity
//                   onPress={() => navigation.openDrawer()}
//                   style={{ marginRight: 12, padding: 4 }}
//                 >
//                   <Ionicons name="menu" size={28} color="#0C1A22" />
//                 </TouchableOpacity> :
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity>}
//         <View>
//           <Text style={styles.headerTitle}>Visitors</Text>
//           <Text style={styles.headerSub}>Create and review visitor entries.</Text>
//         </View>
//         {isPeon && (
//           <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
//             <Ionicons name="add" size={22} color="#fff" />
//           </TouchableOpacity>
//         )}
//       </View>

//       {/* ─── Search & Filters ───────────────────────────────── */}
//       <View style={styles.filtersCard}>
//         <View style={styles.searchContainer}>
//           <Ionicons name="search" size={20} color="#64748B" />
//           <TextInput
//             style={styles.searchInput}
//             placeholder="Search visitors"
//             value={search}
//             onChangeText={setSearch}
//             placeholderTextColor="#94A3B8"
//           />
//         </View>
//         <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
//           <Ionicons name="calendar" size={18} color="#64748B" />
//           <Text style={styles.dateText}>{selectedDate}</Text>
//         </TouchableOpacity>
//         {showDatePicker && (
//           <DateTimePicker
//             value={new Date(selectedDate)}
//             mode="date"
//             display="default"
//             onChange={(e, date) => {
//               setShowDatePicker(false);
//               if (date) {
//                 const ds = date.toISOString().slice(0, 10);
//                 setSelectedDate(ds);
//               }
//             }}
//           />
//         )}
//         <TouchableOpacity style={styles.refreshBtn} onPress={fetchVisitors}>
//           <Ionicons name="refresh" size={20} color="#1B3A50" />
//           <Text style={styles.refreshBtnText}>Refresh</Text>
//         </TouchableOpacity>
//       </View>

//       {/* ─── Table Header ───────────────────────────────────── */}
//       <View style={styles.tableHeader}>
//         <Text style={[styles.headerCell, styles.cellVisitor]}>Visitor</Text>
//         <Text style={[styles.headerCell, styles.cellPurpose]}>Purpose</Text>
//         <Text style={[styles.headerCell, styles.cellPeon]}>Marked By</Text>
//         <Text style={[styles.headerCell, styles.cellTime]}>Visit Time</Text>
//         {canDelete && <Text style={[styles.headerCell, styles.cellActions]}>Actions</Text>}
//       </View>
//     </>
//   );

//   // ─── Loading State with Logo ─────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <Image
//           source={require("../../../assets/logo.png")}
//           style={{ width: 84, height: 84, borderRadius: 22 }}
//           resizeMode="contain"
//         />
//         <Text style={{ marginTop: 20, color: "#6b7280", fontSize: 14 }}>
//           Loading visitors...
//         </Text>
//       </SafeAreaView>
//     );
//   }

//   // ─── Main Render ──────────────────────────────────────────
//   return (
//     <SafeAreaView style={styles.container}>
//       {filteredEntries.length === 0 ? (
//         <FlatList
//           data={[]}
//           ListHeaderComponent={renderHeader}
//           ListEmptyComponent={
//             <View style={styles.emptyState}>
//               <Ionicons name="people-outline" size={48} color="#CBD5E1" />
//               <Text style={styles.emptyTitle}>No visitor entries found</Text>
//               <Text style={styles.emptySub}>Try adjusting your search or date.</Text>
//             </View>
//           }
//           refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//           contentContainerStyle={styles.listContent}
//         />
//       ) : (
//         <FlatList
//           data={paginatedEntries}
//           keyExtractor={(item) => String(item.peon_visitor_id)}
//           renderItem={renderItem}
//           ListHeaderComponent={renderHeader}
//           ListFooterComponent={
//             totalPages > 1 ? (
//               <View style={styles.pagination}>
//                 <TouchableOpacity
//                   style={[styles.pageBtn, page === 0 && styles.pageBtnDisabled]}
//                   onPress={() => setPage(page - 1)}
//                   disabled={page === 0}
//                 >
//                   <Ionicons name="chevron-back" size={20} color={page === 0 ? "#CBD5E1" : "#0C1A22"} />
//                 </TouchableOpacity>
//                 <Text style={styles.pageText}>
//                   {page + 1} / {totalPages}
//                 </Text>
//                 <TouchableOpacity
//                   style={[styles.pageBtn, page >= totalPages - 1 && styles.pageBtnDisabled]}
//                   onPress={() => setPage(page + 1)}
//                   disabled={page >= totalPages - 1}
//                 >
//                   <Ionicons name="chevron-forward" size={20} color={page >= totalPages - 1 ? "#CBD5E1" : "#0C1A22"} />
//                 </TouchableOpacity>
//               </View>
//             ) : null
//           }
//           refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//           contentContainerStyle={styles.listContent}
//           showsVerticalScrollIndicator={false}
//         />
//       )}

//       {/* ─── Add Visitor Modal ───────────────────────────────── */}
//       <Modal visible={modalVisible} transparent animationType="slide">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>Register Visitor</Text>
//             <View style={styles.field}>
//               <Text style={styles.label}>Visitor Name</Text>
//               <TextInput
//                 style={styles.input}
//                 value={form.visitor_name}
//                 onChangeText={(v) => setForm({ ...form, visitor_name: v })}
//                 placeholder="Enter name"
//                 placeholderTextColor="#94A3B8"
//                 autoFocus
//               />
//             </View>
//             <View style={styles.field}>
//               <Text style={styles.label}>Purpose of Visit</Text>
//               <TextInput
//                 style={[styles.input, styles.textArea]}
//                 value={form.purpose}
//                 onChangeText={(v) => setForm({ ...form, purpose: v })}
//                 placeholder="Enter purpose"
//                 placeholderTextColor="#94A3B8"
//                 multiline
//                 numberOfLines={3}
//                 textAlignVertical="top"
//               />
//             </View>
//             <Text style={styles.noteText}>
//               The time of visit will be recorded in Indian Standard Time (IST) when the entry is saved.
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => setModalVisible(false)}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.saveButton]}
//                 onPress={handleAddVisitor}
//                 disabled={saving}
//               >
//                 {saving ? (
//                   <ActivityIndicator size="small" color="#fff" />
//                 ) : (
//                   <Text style={styles.saveButtonText}>Save Visitor</Text>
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
//     paddingHorizontal: 20,
//   },
//   listContent: {
//     padding: 12,
//     paddingBottom: 20,
//   },

//   // ─── Header ──────────────────────────────────────────────
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 12,
//   },
//   backButton: {
//     marginRight: 12,
//   },
//   headerTitle: {
//     fontSize: 22,
//     fontWeight: "700",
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
//     marginLeft: "auto",
//   },

//   // ─── Filters ──────────────────────────────────────────────
//   filtersCard: {
//     backgroundColor: "#fff",
//     borderRadius: 10,
//     padding: 10,
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 8,
//     marginBottom: 12,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     flexWrap: "wrap",
//   },
//   searchContainer: {
//     flex: 1,
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F8FAFC",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     height: 38,
//     minWidth: 100,
//   },
//   searchInput: {
//     flex: 1,
//     fontSize: 14,
//     color: "#0C1A22",
//     paddingHorizontal: 6,
//     height: 38,
//   },
//   dateButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F8FAFC",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     height: 38,
//     gap: 4,
//   },
//   dateText: {
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   refreshBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "transparent",
//     borderWidth: 1,
//     borderColor: "#1B3A50",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     height: 38,
//     gap: 4,
//   },
//   refreshBtnText: {
//     color: "#1B3A50",
//     fontWeight: "600",
//     fontSize: 13,
//   },

//   // ─── Table ──────────────────────────────────────────────
//   tableHeader: {
//     flexDirection: "row",
//     backgroundColor: "#F8FAFC",
//     paddingVertical: 8,
//     paddingHorizontal: 6,
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//     marginBottom: 4,
//   },
//   headerCell: {
//     fontSize: 11,
//     fontWeight: "700",
//     color: "#475569",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   entryRow: {
//     flexDirection: "row",
//     paddingVertical: 6,
//     paddingHorizontal: 6,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//     alignItems: "center",
//   },
//   cell: {
//     fontSize: 13,
//     color: "#0C1A22",
//   },
//   cellVisitor: { width: 90 },
//   cellPurpose: { flex: 1, minWidth: 70 },
//   cellPeon: { width: 70 },
//   cellTime: { width: 100, flexDirection: "row", alignItems: "center", gap: 4 },
//   timeText: { fontSize: 11, color: "#64748B" },
//   cellActions: { width: 44, alignItems: "center" },

//   // ─── Empty ──────────────────────────────────────────────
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

//   // ─── Pagination ──────────────────────────────────────────
//   pagination: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     gap: 16,
//     paddingVertical: 12,
//     borderTopWidth: 1,
//     borderTopColor: "#E2E8F0",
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

//   // ─── Modal ──────────────────────────────────────────────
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
//     padding: 24,
//     width: width - 32,
//     maxWidth: 500,
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//     textAlign: "center",
//     marginBottom: 16,
//   },
//   field: {
//     marginBottom: 14,
//   },
//   label: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#1e293b",
//     marginBottom: 4,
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
//     height: 80,
//     textAlignVertical: "top",
//   },
//   noteText: {
//     fontSize: 12,
//     color: "#64748B",
//     fontStyle: "italic",
//     textAlign: "center",
//     marginBottom: 8,
//   },
//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 10,
//     marginTop: 8,
//   },
//   modalButton: {
//     paddingHorizontal: 18,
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
// });



// ============ ui fixed code excel point =============
 
// screens/VisitorsScreen.js
import React, { useState, useEffect, useCallback, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
  Image,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

// ─── Helpers ──────────────────────────────────────────────
const getLocalDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatVisitTime = (dateStr) => {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

// ─── Main Component ──────────────────────────────────────
export default function PeonVisitors({ navigation }) {
  const { userData } = useContext(AuthContext);
  const role = userData?.role || "ADMIN";
  const isPeon = role === "PEON";
  const canDelete = ["ADMIN", "PEON"].includes(role);

  // ─── State ──────────────────────────────────────────────
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState(getLocalDateString());
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Pagination
  const [page, setPage] = useState(0);
  const rowsPerPage = 10;

  // Add Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [form, setForm] = useState({ visitor_name: "", purpose: "" });
  const [saving, setSaving] = useState(false);

  // Delete
  const [deletingId, setDeletingId] = useState(null);

  // ─── Fetch ──────────────────────────────────────────────
  const fetchVisitors = useCallback(async () => {
    setLoading(true);
    try {
      const url = `${API_URL}/peon-visitors?date=${selectedDate}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch");
      const data = await response.json();
      setEntries(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("Error", "Failed to load visitor entries.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    fetchVisitors();
  }, [fetchVisitors]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchVisitors();
  };

  // ─── Filter & Paginate ──────────────────────────────────
  const filteredEntries = entries.filter((entry) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      (entry.visitor_name || "").toLowerCase().includes(q) ||
      (entry.purpose || "").toLowerCase().includes(q) ||
      (entry.peon_name || "").toLowerCase().includes(q)
    );
  });

  const totalPages = Math.ceil(filteredEntries.length / rowsPerPage);
  const paginatedEntries = filteredEntries.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  // Reset page when search or date changes
  useEffect(() => {
    setPage(0);
  }, [search, selectedDate]);

  // ─── Add Visitor ──────────────────────────────────────────
  const handleAddVisitor = async () => {
    if (!form.visitor_name.trim() || !form.purpose.trim()) {
      Alert.alert("Validation", "Please enter the visitor name and purpose.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        visitor_name: form.visitor_name.trim(),
        purpose: form.purpose.trim(),
      };
      const response = await fetch(`${API_URL}/peon-visitors`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Save failed");
      Alert.alert("Success", "Visitor entry created.");
      setModalVisible(false);
      setForm({ visitor_name: "", purpose: "" });
      fetchVisitors();
    } catch (error) {
      Alert.alert("Error", "Failed to save visitor entry.");
    } finally {
      setSaving(false);
    }
  };

  // ─── Delete Visitor ──────────────────────────────────────
  const handleDelete = async (id) => {
    if (!canDelete) return;
    Alert.alert("Confirm", "Delete this visitor entry?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setDeletingId(id);
          try {
            const response = await fetch(`${API_URL}/peon-visitors/${id}`, {
              method: "DELETE",
            });
            if (!response.ok) throw new Error("Delete failed");
            Alert.alert("Success", "Entry deleted.");
            fetchVisitors();
          } catch (error) {
            Alert.alert("Error", "Failed to delete entry.");
          } finally {
            setDeletingId(null);
          }
        },
      },
    ]);
  };

  // ─── Column widths ──────────────────────────────────────
  const COL_WIDTHS = {
    visitor: 100,
    purpose: 120,
    peon: 90,
    time: 120,
    actions: 50,
  };
  const totalTableWidth = COL_WIDTHS.visitor + COL_WIDTHS.purpose + COL_WIDTHS.peon + COL_WIDTHS.time + (canDelete ? COL_WIDTHS.actions : 0);

  // ─── Render Header ───────────────────────────────────────
  const renderHeader = () => (
    <>
      {/* ─── Header ──────────────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
          <Ionicons name="menu" size={28} color="#0C1A22" />
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Visitors</Text>
          <Text style={styles.headerSub}>Create and review visitor entries.</Text>
        </View>
        {isPeon && (
          <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
            <Ionicons name="add" size={22} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      {/* ─── Search & Filters ───────────────────────────────── */}
      <View style={styles.filtersCard}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#64748B" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search visitors"
            value={search}
            onChangeText={setSearch}
            placeholderTextColor="#94A3B8"
          />
        </View>
        <View style={styles.filterActions}>
          <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
            <Ionicons name="calendar" size={18} color="#64748B" />
            <Text style={styles.dateText}>{selectedDate}</Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={new Date(selectedDate)}
              mode="date"
              display="default"
              onChange={(e, date) => {
                setShowDatePicker(false);
                if (date) {
                  const ds = date.toISOString().slice(0, 10);
                  setSelectedDate(ds);
                }
              }}
            />
          )}
          <TouchableOpacity style={styles.refreshBtn} onPress={fetchVisitors}>
            <Ionicons name="refresh" size={20} color="#1B3A50" />
            <Text style={styles.refreshBtnText}>Refresh</Text>
          </TouchableOpacity>
        </View>
      </View>
    </>
  );

  // ─── Loading State ─────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <Image
          source={require("../../../assets/logo.png")}
          style={{ width: 84, height: 84, borderRadius: 22 }}
          resizeMode="contain"
        />
        <Text style={{ marginTop: 20, color: "#6b7280", fontSize: 14 }}>
          Loading visitors...
        </Text>
      </SafeAreaView>
    );
  }

  // ─── Main Render ──────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator
      >
        {renderHeader()}

        {filteredEntries.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={56} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No visitor entries found</Text>
            <Text style={styles.emptySub}>Try adjusting your search or date.</Text>
          </View>
        ) : (
          <>
            {/* ─── Horizontally Scrollable Table ────────────── */}
            <ScrollView horizontal showsHorizontalScrollIndicator style={styles.horizontalScroll}>
              <View style={[styles.tableContainer, { minWidth: totalTableWidth }]}>
                {/* Table Header */}
                <View style={styles.tableHeader}>
                  <Text style={[styles.headerCell, { width: COL_WIDTHS.visitor }]}>Visitor</Text>
                  <Text style={[styles.headerCell, { width: COL_WIDTHS.purpose }]}>Purpose</Text>
                  <Text style={[styles.headerCell, { width: COL_WIDTHS.peon }]}>Marked By</Text>
                  <Text style={[styles.headerCell, { width: COL_WIDTHS.time }]}>Visit Time</Text>
                  {canDelete && <Text style={[styles.headerCell, { width: COL_WIDTHS.actions }]}>Actions</Text>}
                </View>

                {/* Data Rows */}
                {paginatedEntries.map((item) => (
                  <View key={item.peon_visitor_id} style={styles.entryRow}>
                    <Text style={[styles.cell, { width: COL_WIDTHS.visitor }]} numberOfLines={1}>
                      {item.visitor_name}
                    </Text>
                    <Text style={[styles.cell, { width: COL_WIDTHS.purpose }]} numberOfLines={1}>
                      {item.purpose}
                    </Text>
                    <Text style={[styles.cell, { width: COL_WIDTHS.peon }]} numberOfLines={1}>
                      {item.peon_name || "-"}
                    </Text>
                    <View style={[styles.cell, { width: COL_WIDTHS.time, flexDirection: "row", alignItems: "center", gap: 4 }]}>
                      <Ionicons name="time-outline" size={14} color="#64748B" />
                      <Text style={styles.timeText} numberOfLines={1}>
                        {item.visit_time ? formatVisitTime(item.visit_time) : "-"}
                      </Text>
                    </View>
                    {canDelete && (
                      <View style={[styles.cell, { width: COL_WIDTHS.actions, alignItems: "center" }]}>
                        <TouchableOpacity
                          onPress={() => handleDelete(item.peon_visitor_id)}
                          disabled={deletingId === item.peon_visitor_id}
                        >
                          {deletingId === item.peon_visitor_id ? (
                            <ActivityIndicator size="small" color="#C0381A" />
                          ) : (
                            <Ionicons name="trash-outline" size={20} color="#C0381A" />
                          )}
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                ))}
              </View>
            </ScrollView>

            {/* ─── Pagination ────────────────────────────────── */}
            {totalPages > 1 && (
              <View style={styles.pagination}>
                <TouchableOpacity
                  style={[styles.pageBtn, page === 0 && styles.pageBtnDisabled]}
                  onPress={() => setPage(page - 1)}
                  disabled={page === 0}
                >
                  <Ionicons name="chevron-back" size={20} color={page === 0 ? "#CBD5E1" : "#0C1A22"} />
                </TouchableOpacity>
                <Text style={styles.pageText}>
                  {page + 1} / {totalPages}
                </Text>
                <TouchableOpacity
                  style={[styles.pageBtn, page >= totalPages - 1 && styles.pageBtnDisabled]}
                  onPress={() => setPage(page + 1)}
                  disabled={page >= totalPages - 1}
                >
                  <Ionicons name="chevron-forward" size={20} color={page >= totalPages - 1 ? "#CBD5E1" : "#0C1A22"} />
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* ─── Add Visitor Modal ───────────────────────────────── */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Register Visitor</Text>
            <View style={styles.field}>
              <Text style={styles.label}>Visitor Name</Text>
              <TextInput
                style={styles.input}
                value={form.visitor_name}
                onChangeText={(v) => setForm({ ...form, visitor_name: v })}
                placeholder="Enter name"
                placeholderTextColor="#94A3B8"
                autoFocus
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>Purpose of Visit</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={form.purpose}
                onChangeText={(v) => setForm({ ...form, purpose: v })}
                placeholder="Enter purpose"
                placeholderTextColor="#94A3B8"
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>
            <Text style={styles.noteText}>
              The time of visit will be recorded in Indian Standard Time (IST) when the entry is saved.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleAddVisitor}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.saveButtonText}>Save Visitor</Text>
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
    paddingHorizontal: 20,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 20,
  },

  // ─── Header ──────────────────────────────────────────────
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  menuButton: {
    marginRight: 12,
    padding: 4,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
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
    marginLeft: "auto",
  },

  // ─── Filters ──────────────────────────────────────────────
  filtersCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOpacity: 0.02,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 42,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#0C1A22",
    paddingHorizontal: 6,
    height: 42,
  },
  filterActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 38,
    gap: 6,
    flex: 1,
  },
  dateText: {
    fontSize: 14,
    color: "#0C1A22",
  },
  refreshBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#1B3A50",
    borderRadius: 8,
    paddingHorizontal: 14,
    height: 38,
    gap: 4,
  },
  refreshBtnText: {
    color: "#1B3A50",
    fontWeight: "600",
    fontSize: 13,
  },

  // ─── Table ──────────────────────────────────────────────
  horizontalScroll: {
    marginHorizontal: -4,
  },
  tableContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
    paddingHorizontal: 4,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  headerCell: {
    fontSize: 11,
    fontWeight: "700",
    color: "#475569",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    paddingHorizontal: 4,
  },
  entryRow: {
    flexDirection: "row",
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    alignItems: "center",
  },
  cell: {
    fontSize: 13,
    color: "#0C1A22",
    paddingHorizontal: 4,
  },
  timeText: {
    fontSize: 11,
    color: "#64748B",
    marginLeft: 2,
  },

  // ─── Empty ──────────────────────────────────────────────
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginTop: 8,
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

  // ─── Pagination ──────────────────────────────────────────
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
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
    backgroundColor: "#fff",
  },
  pageBtnDisabled: {
    borderColor: "#F1F5F9",
  },
  pageText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C1A22",
  },

  // ─── Modal ──────────────────────────────────────────────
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
    padding: 24,
    width: width - 32,
    maxWidth: 500,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    textAlign: "center",
    marginBottom: 16,
  },
  field: {
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 4,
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
    height: 80,
    textAlignVertical: "top",
  },
  noteText: {
    fontSize: 12,
    color: "#64748B",
    fontStyle: "italic",
    textAlign: "center",
    marginBottom: 8,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 8,
  },
  modalButton: {
    paddingHorizontal: 18,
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
});

