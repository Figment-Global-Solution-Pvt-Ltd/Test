// // screens/PeonVisitorsScreen.js
// import React, { useState, useEffect, useCallback, useContext } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   TextInput,
//   Modal,
//   Alert,
//   ActivityIndicator,
//   RefreshControl,
//   FlatList,
//   Dimensions,
//   StatusBar,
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
// export default function PeonVisitorsScreen({ navigation }) {
//   const { userData } = useContext(AuthContext);
//   const role = userData?.role || "ADMIN";
//   const isPeon = role === "PEON";
//   const canDelete = ["ADMIN", "PEON"].includes(role);

//   // ─── State ──────────────────────────────────────────────
//   const [entries, setEntries] = useState([]);
//   const [loading, setLoading] = useState(false);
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

//   // ─── Fetch Entries ──────────────────────────────────────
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
//       <View style={styles.entryCell}>
//         <Text style={styles.entryText}>{item.visitor_name}</Text>
//       </View>
//       <View style={styles.entryCell}>
//         <Text style={styles.entryText} numberOfLines={1}>{item.purpose}</Text>
//       </View>
//       <View style={styles.entryCell}>
//         <Text style={styles.entryText}>{item.peon_name || "-"}</Text>
//       </View>
//       <View style={[styles.entryCell, styles.entryCellTime]}>
//         <Ionicons name="time-outline" size={14} color="#64748B" />
//         <Text style={styles.timeText}>{item.visit_time ? formatDate(item.visit_time) : "-"}</Text>
//       </View>
//       {canDelete && (
//         <View style={[styles.entryCell, styles.entryCellActions]}>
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

//   // ─── Render Header ──────────────────────────────────────
//   const renderHeader = () => (
//     <>
//       {/* ─── Header ──────────────────────────────────────────── */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
//           <Ionicons name="menu" size={28} color="#111827" />
//         </TouchableOpacity>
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
//                 const ds = date.toISOString().split("T")[0];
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
//       <StatusBar barStyle="dark-content" backgroundColor="#fff" />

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
//         />
//       )}

//       {/* ─── Add Visitor Modal ───────────────────────────────── */}
//       <Modal visible={modalVisible} transparent animationType="fade">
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
//     padding: 16,
//     paddingBottom: 20,
//   },

//   // ─── Header ──────────────────────────────────────────────
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 12,
//   },
//   menuButton: {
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
//   entryCell: {
//     flex: 1,
//     paddingHorizontal: 2,
//   },
//   entryCellTime: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//   },
//   entryCellActions: {
//     alignItems: "center",
//   },
//   entryText: {
//     fontSize: 13,
//     color: "#0C1A22",
//   },
//   timeText: {
//     fontSize: 11,
//     color: "#64748B",
//   },
//   cellVisitor: { flex: 1 },
//   cellPurpose: { flex: 1 },
//   cellPeon: { flex: 0.8 },
//   cellTime: { flex: 1 },
//   cellActions: { flex: 0.5 },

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

// screens/PeonVisitorsScreen.js
import React, { useState, useEffect, useCallback, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
  RefreshControl,
  FlatList,
  Dimensions,
  StatusBar,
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

const formatDate = (dateStr) => {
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
export default function PeonVisitorsScreen({ navigation }) {
  const { userData } = useContext(AuthContext);
  const role = userData?.role || "ADMIN";
  const isPeon = role === "PEON";
  const canDelete = ["ADMIN", "PEON"].includes(role);

  // ─── State ──────────────────────────────────────────────
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(false);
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

  // ─── Fetch Entries ──────────────────────────────────────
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

  // ─── Render Visitor Card ─────────────────────────────────
  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.nameContainer}>
          <Text style={styles.visitorName}>{item.visitor_name}</Text>
          <Text style={styles.purposeText} numberOfLines={2}>{item.purpose}</Text>
        </View>
        {canDelete && (
          <TouchableOpacity
            onPress={() => handleDelete(item.peon_visitor_id)}
            disabled={deletingId === item.peon_visitor_id}
            style={styles.deleteBtn}
          >
            {deletingId === item.peon_visitor_id ? (
              <ActivityIndicator size="small" color="#C0381A" />
            ) : (
              <Ionicons name="trash-outline" size={20} color="#C0381A" />
            )}
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.cardBody}>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Ionicons name="person-outline" size={14} color="#64748B" />
            <Text style={styles.metaLabel}>Marked by</Text>
            <Text style={styles.metaValue}>{item.peon_name || "-"}</Text>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="time-outline" size={14} color="#64748B" />
            <Text style={styles.metaLabel}>Visit time</Text>
            <Text style={styles.metaValue}>
              {item.visit_time ? formatDate(item.visit_time) : "-"}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );

  // ─── Header Component ────────────────────────────────────
  const renderHeader = () => (
    <>
      {/* ─── Header ──────────────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
          <Ionicons name="menu" size={28} color="#111827" />
        </TouchableOpacity>
        <View>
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
        <View style={styles.filterRow}>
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
                  const ds = date.toISOString().split("T")[0];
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

  // ─── Render ──────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading visitors...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />

      {filteredEntries.length === 0 ? (
        <FlatList
          data={[]}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="people-outline" size={48} color="#CBD5E1" />
              <Text style={styles.emptyTitle}>No visitor entries found</Text>
              <Text style={styles.emptySub}>Try adjusting your search or date.</Text>
            </View>
          }
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={styles.listContent}
        />
      ) : (
        <FlatList
          data={paginatedEntries}
          keyExtractor={(item) => String(item.peon_visitor_id)}
          renderItem={renderItem}
          ListHeaderComponent={renderHeader}
          ListFooterComponent={
            totalPages > 1 ? (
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
            ) : null
          }
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* ─── Add Visitor Modal ───────────────────────────────── */}
      <Modal visible={modalVisible} transparent animationType="fade">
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
  listContent: {
    padding: 16,
    paddingBottom: 20,
  },

  // ─── Header ──────────────────────────────────────────────
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  menuButton: {
    marginRight: 12,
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
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 42,
    marginBottom: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#0C1A22",
    paddingHorizontal: 6,
    height: 42,
  },
  filterRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 38,
    gap: 4,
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
    paddingHorizontal: 12,
    height: 38,
    gap: 4,
  },
  refreshBtnText: {
    color: "#1B3A50",
    fontWeight: "600",
    fontSize: 13,
  },

  // ─── Card ──────────────────────────────────────────────────
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  nameContainer: {
    flex: 1,
    marginRight: 8,
  },
  visitorName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
  },
  purposeText: {
    fontSize: 14,
    color: "#475569",
    marginTop: 2,
    lineHeight: 20,
  },
  deleteBtn: {
    padding: 4,
  },

  cardBody: {
    marginTop: 4,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 6,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    flexWrap: "wrap",
  },
  metaLabel: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "500",
  },
  metaValue: {
    fontSize: 12,
    color: "#0C1A22",
    fontWeight: "600",
  },

  // ─── Empty ──────────────────────────────────────────────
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

  // ─── Pagination ──────────────────────────────────────────
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    paddingVertical: 12,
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