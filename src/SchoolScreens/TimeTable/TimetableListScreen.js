// // screens/Timetable/TimetableListScreen.js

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
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { useFocusEffect } from "@react-navigation/native";
// import {SafeAreaView} from "react-native-safe-area-context"
// import {API_URL} from "@env"

// const { width } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// export default function TimetableListScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || 3;

//   // ─── State ──────────────────────────────────────────────
//   const [rows, setRows] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [filteredRows, setFilteredRows] = useState([]);
//   const [deleteModalVisible, setDeleteModalVisible] = useState(false);
//   const [deleteTarget, setDeleteTarget] = useState(null);
//   const [publishModalVisible, setPublishModalVisible] = useState(false);
//   const [publishAction, setPublishAction] = useState(null); // 'show' or 'hide'
//   const [publishing, setPublishing] = useState(false);

//   // ─── Fetch Timetables ──────────────────────────────────
//   const fetchTimetables = useCallback(async () => {
//     if (!schoolId) { setLoading(false); return; }
//     setLoading(true);
//     try {
//       const url = `${API_URL}/timetable/classes-with-timetable?school_id=${schoolId}`;
//       const response = await fetch(url);
//       const data = await response.json();
//       // Deduplicate by class_id + section_id
//       const seen = new Set();
//       const flat = [];
//       for (const row of data) {
//         const key = `${row.class_id}_${row.section_id || 'none'}`;
//         if (seen.has(key)) continue;
//         seen.add(key);
//         flat.push({
//           id: row.section_id ? `${row.class_id}_${row.section_id}` : String(row.class_id),
//           class_id: row.class_id,
//           section_id: row.section_id,
//           grade: row.class_name,
//           section: row.section_name || '—',
//           publish_status: row.publish_status || 'not_approved',
//         });
//       }
//       setRows(flat);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load timetables.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [schoolId]);

//   useFocusEffect(
//     useCallback(() => {
//       fetchTimetables();
//     }, [fetchTimetables])
//   );

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchTimetables();
//   };

//   // ─── Search ─────────────────────────────────────────────
//   useEffect(() => {
//     const q = searchQuery.toLowerCase().trim();
//     if (!q) {
//       setFilteredRows(rows);
//     } else {
//       const filtered = rows.filter(r =>
//         (r.grade && r.grade.toLowerCase().includes(q)) ||
//         (r.section && r.section.toLowerCase().includes(q))
//       );
//       setFilteredRows(filtered);
//     }
//   }, [searchQuery, rows]);

//   // ─── Handlers ────────────────────────────────────────────
//   const handleView = (row) => {
//     const combinedId = row.section_id ? `${row.class_id}_${row.section_id}` : String(row.class_id);
//     navigation.navigate("TimetableView", { classId: combinedId });
//   };

//   const handleEdit = (row) => {
//     const combinedId = row.section_id ? `${row.class_id}_${row.section_id}` : String(row.class_id);
//     navigation.navigate("TimetableEditor", { classId: combinedId, editMode: true });
//   };

//   const handleDelete = (row) => {
//     setDeleteTarget(row);
//     setDeleteModalVisible(true);
//   };

//   const confirmDelete = async () => {
//     if (!deleteTarget) return;
//     try {
//       const classId = deleteTarget.section_id ? `${deleteTarget.class_id}_${deleteTarget.section_id}` : deleteTarget.class_id;
//       const response = await fetch(`${API_URL}/timetable?class_id=${classId}`, { method: "DELETE" });
//       if (!response.ok) throw new Error("Delete failed");
//       Alert.alert("Success", "Timetable deleted.");
//       setDeleteModalVisible(false);
//       setDeleteTarget(null);
//       fetchTimetables();
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete.");
//     }
//   };

//   const handlePublishToggle = () => {
//     const isApproved = rows.every(r => r.publish_status === 'approved');
//     setPublishAction(isApproved ? 'hide' : 'show');
//     setPublishModalVisible(true);
//   };

//   const confirmPublish = async () => {
//     if (!publishAction) return;
//     setPublishing(true);
//     try {
//       const status = publishAction === 'show' ? 'approved' : 'not_approved';
//       const response = await fetch(`${API_URL}/timetable/publish-status/school`, {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ school_id: schoolId, status }),
//       });
//       if (!response.ok) throw new Error("Failed");
//       Alert.alert("Success", publishAction === 'show' ? "Timetable is now visible." : "Timetable is now hidden.");
//       setPublishModalVisible(false);
//       setPublishAction(null);
//       fetchTimetables();
//     } catch (error) {
//       Alert.alert("Error", "Failed to update visibility.");
//     } finally {
//       setPublishing(false);
//     }
//   };

//   const isApproved = rows.every(r => r.publish_status === 'approved');

//   // ─── Render Row ─────────────────────────────────────────
//   const renderItem = ({ item }) => {
//     const isVisible = item.publish_status === 'approved';

//     return (
//       <View style={styles.row}>
//         <View style={styles.rowContent}>
//           <View style={styles.rowInfo}>
//             <Text style={styles.rowGrade}>{item.grade}</Text>
//             <Text style={styles.rowSection}>{item.section}</Text>
//           </View>
//           <View style={[styles.statusChip, { backgroundColor: isVisible ? "rgba(26,74,58,0.12)" : "rgba(192,56,26,0.10)" }]}>
//             <Text style={[styles.statusText, { color: isVisible ? "#1A4A3A" : "#C0381A" }]}>
//               {isVisible ? "Visible" : "Hidden"}
//             </Text>
//           </View>
//           <View style={styles.rowActions}>
//             <TouchableOpacity onPress={() => handleView(item)} style={styles.actionButton}>
//               <Ionicons name="eye-outline" size={20} color="#3A95AF" />
//             </TouchableOpacity>
//             <TouchableOpacity onPress={() => handleEdit(item)} style={styles.actionButton}>
//               <Ionicons name="create-outline" size={20} color="#1A4A3A" />
//             </TouchableOpacity>
//             <TouchableOpacity onPress={() => handleDelete(item)} style={styles.actionButton}>
//               <Ionicons name="trash-outline" size={20} color="#C0381A" />
//             </TouchableOpacity>
//           </View>
//         </View>
//       </View>
//     );
//   };

//   // ─── Main Render ────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0C1A22" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading timetables...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Timetable Management</Text>
//       </View>

//       {/* Search & Actions */}
//       <View style={styles.toolbar}>
//         <View style={styles.searchContainer}>
//           <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
//           <TextInput
//             style={styles.searchInput}
//             placeholder="Search classes..."
//             value={searchQuery}
//             onChangeText={setSearchQuery}
//             placeholderTextColor="#9ca3af"
//           />
//         </View>
//         <View style={styles.actionButtons}>
//           {rows.length > 0 && (
//             <TouchableOpacity
//               style={[styles.publishButton, { borderColor: isApproved ? "#C0381A" : "#1A4A3A" }]}
//               onPress={handlePublishToggle}
//             >
//               <Ionicons name={isApproved ? "eye-off-outline" : "eye-outline"} size={18} color={isApproved ? "#C0381A" : "#1A4A3A"} />
//               <Text style={[styles.publishButtonText, { color: isApproved ? "#C0381A" : "#1A4A3A" }]}>
//                 {isApproved ? "Hide" : "Show"}
//               </Text>
//             </TouchableOpacity>
//           )}
//           <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate("TimetableEditor")}>
//             <Ionicons name="add" size={22} color="#fff" />
//           </TouchableOpacity>
//         </View>
//       </View>

//       {/* List */}
//       <FlatList
//         data={filteredRows}
//         keyExtractor={(item) => item.id}
//         renderItem={renderItem}
//         contentContainerStyle={styles.listContent}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         showsVerticalScrollIndicator={false}
//         ListEmptyComponent={
//           <View style={styles.emptyState}>
//             <Ionicons name="calendar-outline" size={48} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No timetables found</Text>
//             <Text style={styles.emptySub}>Tap + to create one.</Text>
//           </View>
//         }
//       />

//       {/* ─── Delete Confirmation Modal ────────────────────── */}
//       <Modal visible={deleteModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Delete Timetable?</Text>
//             <Text style={styles.modalMessage}>
//               This will permanently delete all timetable entries for {deleteTarget?.grade}{deleteTarget?.section !== '—' ? ` — ${deleteTarget?.section}` : ''}. This cannot be undone.
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => { setDeleteModalVisible(false); setDeleteTarget(null); }}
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

//       {/* ─── Publish Confirmation Modal ────────────────────── */}
//       <Modal visible={publishModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>{publishAction === 'show' ? 'Show timetable?' : 'Hide timetable?'}</Text>
//             <Text style={styles.modalMessage}>
//               {publishAction === 'show'
//                 ? 'This will make the timetable visible to all students and teachers.'
//                 : 'This will hide the timetable from all students and teachers.'}
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => { setPublishModalVisible(false); setPublishAction(null); }}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.confirmButton]}
//                 onPress={confirmPublish}
//                 disabled={publishing}
//               >
//                 {publishing ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.deleteButtonText}>Yes, {publishAction === 'show' ? 'Show' : 'Hide'}</Text>}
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
//     marginRight: 12,
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   toolbar: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: "#fff",
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   searchContainer: {
//     flex: 1,
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F8FAFC",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     height: 40,
//     marginRight: 8,
//   },
//   searchIcon: {
//     marginRight: 8,
//   },
//   searchInput: {
//     flex: 1,
//     fontSize: 14,
//     color: "#111827",
//   },
//   actionButtons: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 8,
//   },
//   publishButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     borderWidth: 1,
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     gap: 4,
//     height: 40,
//   },
//   publishButtonText: {
//     fontSize: 13,
//     fontWeight: "600",
//   },
//   addButton: {
//     backgroundColor: "#0C1A22",
//     width: 40,
//     height: 40,
//     borderRadius: 8,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   listContent: {
//     padding: 16,
//     paddingBottom: 80,
//   },
//   row: {
//     backgroundColor: "#fff",
//     borderRadius: 8,
//     paddingVertical: 10,
//     paddingHorizontal: 12,
//     marginBottom: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   rowContent: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//   },
//   rowInfo: {
//     flex: 1,
//   },
//   rowGrade: {
//     fontSize: 16,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   rowSection: {
//     fontSize: 14,
//     color: "#64748B",
//   },
//   statusChip: {
//     paddingHorizontal: 10,
//     paddingVertical: 3,
//     borderRadius: 12,
//     marginHorizontal: 8,
//   },
//   statusText: {
//     fontSize: 12,
//     fontWeight: "700",
//   },
//   rowActions: {
//     flexDirection: "row",
//     gap: 6,
//   },
//   actionButton: {
//     padding: 4,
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
//   confirmButton: {
//     backgroundColor: "#1A4A3A",
//   },
//   deleteButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
// });
// =============


// screens/Timetable/TimetableListScreen.js
import React, { useState, useEffect, useCallback, useMemo } from "react";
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
  Dimensions,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

// ─── Main Component ──────────────────────────────────────
export default function TimetableListScreen({ navigation, route }) {
  const schoolId = route.params?.schoolId || route.params?.params?.schoolId || 1;

  // ─── State ──────────────────────────────────────────────
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredRows, setFilteredRows] = useState([]);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [publishModalVisible, setPublishModalVisible] = useState(false);
  const [publishAction, setPublishAction] = useState(null); // 'show' or 'hide'
  const [publishing, setPublishing] = useState(false);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // ─── Fetch Timetables ──────────────────────────────────
  const fetchTimetables = useCallback(async () => {
    if (!schoolId) { setLoading(false); return; }
    setLoading(true);
    try {
      const url = `${API_URL}/timetable/classes-with-timetable?school_id=${schoolId}`;
      console.log('🟢 Fetching timetables from:', url);
      const response = await fetch(url);
      const data = await response.json();
      console.log('🟢 Timetables fetched:', data.length);
      
      // Deduplicate by class_id + section_id
      const seen = new Set();
      const flat = [];
      for (const row of data) {
        const key = `${row.class_id}_${row.section_id || 'none'}`;
        if (seen.has(key)) continue;
        seen.add(key);
        flat.push({
          id: row.section_id ? `${row.class_id}_${row.section_id}` : String(row.class_id),
          class_id: row.class_id,
          section_id: row.section_id,
          grade: row.class_name,
          section: row.section_name || '—',
          publish_status: row.publish_status || 'not_approved',
        });
      }
      setRows(flat);
    } catch (error) {
      console.error('🔴 Error fetching timetables:', error);
      Alert.alert("Error", "Failed to load timetables.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [schoolId]);

  useFocusEffect(
    useCallback(() => {
      fetchTimetables();
    }, [fetchTimetables])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchTimetables();
  };

  // ─── Search & Filter ─────────────────────────────────────
  useEffect(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) {
      setFilteredRows(rows);
    } else {
      const filtered = rows.filter(r =>
        (r.grade && r.grade.toLowerCase().includes(q)) ||
        (r.section && r.section.toLowerCase().includes(q))
      );
      setFilteredRows(filtered);
    }
  }, [searchQuery, rows]);

  // ─── Pagination ──────────────────────────────────────────
  const totalPages = Math.ceil(filteredRows.length / rowsPerPage);
  const paginatedRows = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filteredRows.slice(start, start + rowsPerPage);
  }, [filteredRows, page, rowsPerPage]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [searchQuery]);

  // ─── Handlers ────────────────────────────────────────────
  const handleView = (row) => {
    const combinedId = row.section_id ? `${row.class_id}_${row.section_id}` : String(row.class_id);
    navigation.navigate("TimetableView", { classId: combinedId });
  };

  const handleEdit = (row) => {
    const combinedId = row.section_id ? `${row.class_id}_${row.section_id}` : String(row.class_id);
    navigation.navigate("TimetableEditor", { classId: combinedId, editMode: true });
  };

  const handleDelete = (row) => {
    setDeleteTarget(row);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const classId = deleteTarget.section_id ? `${deleteTarget.class_id}_${deleteTarget.section_id}` : deleteTarget.class_id;
      const response = await fetch(`${API_URL}/timetable?class_id=${classId}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Delete failed");
      Alert.alert("Success", "Timetable deleted successfully.");
      setDeleteModalVisible(false);
      setDeleteTarget(null);
      fetchTimetables();
    } catch (error) {
      Alert.alert("Error", "Failed to delete timetable.");
    }
  };

  const handlePublishToggle = () => {
    const isApproved = rows.every(r => r.publish_status === 'approved');
    setPublishAction(isApproved ? 'hide' : 'show');
    setPublishModalVisible(true);
  };

  const confirmPublish = async () => {
    if (!publishAction) return;
    setPublishing(true);
    try {
      const status = publishAction === 'show' ? 'approved' : 'not_approved';
      const response = await fetch(`${API_URL}/timetable/publish-status/school`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ school_id: schoolId, status }),
      });
      if (!response.ok) throw new Error("Failed");
      Alert.alert("Success", publishAction === 'show' 
        ? "Timetable is now visible to all students and Teachers" 
        : "Timetable is now hidden from all students and Teachers");
      setPublishModalVisible(false);
      setPublishAction(null);
      fetchTimetables();
    } catch (error) {
      Alert.alert("Error", "Failed to update timetable visibility.");
    } finally {
      setPublishing(false);
    }
  };

  const isApproved = rows.every(r => r.publish_status === 'approved');

  // ─── Render Row ──────────────────────────────────────────
  const renderItem = ({ item }) => {
    const isVisible = item.publish_status === 'approved';

    return (
      <View style={styles.row}>
        <View style={styles.rowContent}>
          <View style={styles.rowInfo}>
            <Text style={styles.rowGrade}>{item.grade}</Text>
            <Text style={styles.rowSection}>{item.section}</Text>
          </View>
          <View style={[styles.statusChip, { backgroundColor: isVisible ? "rgba(26,74,58,0.12)" : "rgba(192,56,26,0.10)" }]}>
            <Text style={[styles.statusText, { color: isVisible ? "#1A4A3A" : "#C0381A" }]}>
              {isVisible ? "Visible" : "Hidden"}
            </Text>
          </View>
          <View style={styles.rowActions}>
            <TouchableOpacity onPress={() => handleView(item)} style={styles.actionButton}>
              <Ionicons name="eye-outline" size={20} color="#3A95AF" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleEdit(item)} style={styles.actionButton}>
              <Ionicons name="create-outline" size={20} color="#1A4A3A" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleDelete(item)} style={styles.actionButton}>
              <Ionicons name="trash-outline" size={20} color="#C0381A" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  // ─── Main Render ────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading timetables...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* ─── Header ──────────────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={26} color="#111827" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Timetable Management</Text>
          <Text style={styles.headerSub}>{filteredRows.length} timetable{filteredRows.length !== 1 ? 's' : ''} found</Text>
        </View>
      </View>

      {/* ─── Toolbar ────────────────────────────────────────── */}
      <View style={styles.toolbar}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search classes..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#9ca3af"
          />
        </View>
        <View style={styles.actionButtons}>
          {rows.length > 0 && (
            <TouchableOpacity
              style={[styles.publishButton, { borderColor: isApproved ? "#C0381A" : "#1A4A3A" }]}
              onPress={handlePublishToggle}
            >
              <Ionicons name={isApproved ? "eye-off-outline" : "eye-outline"} size={18} color={isApproved ? "#C0381A" : "#1A4A3A"} />
              <Text style={[styles.publishButtonText, { color: isApproved ? "#C0381A" : "#1A4A3A" }]}>
                {isApproved ? "Hide" : "Show"}
              </Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate("TimetableEditor")}>
            <Ionicons name="add" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      {/* ─── List ───────────────────────────────────────────── */}
      <FlatList
        data={paginatedRows}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No timetables found</Text>
            <Text style={styles.emptySub}>Tap + to create one.</Text>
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

      {/* ─── Delete Confirmation Modal ────────────────────── */}
      <Modal visible={deleteModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Delete Timetable?</Text>
            <Text style={styles.modalMessage}>
              This will permanently delete all timetable entries for {deleteTarget?.grade}{deleteTarget?.section !== '—' ? ` — ${deleteTarget?.section}` : ''}. This cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => { setDeleteModalVisible(false); setDeleteTarget(null); }}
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

      {/* ─── Publish Confirmation Modal ────────────────────── */}
      <Modal visible={publishModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>{publishAction === 'show' ? 'Show timetable?' : 'Hide timetable?'}</Text>
            <Text style={styles.modalMessage}>
              {publishAction === 'show'
                ? 'This will make the timetable visible to all students and Teachers across every class and section.'
                : 'This will hide the timetable from all students and Teachers across every class and section.'}
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => { setPublishModalVisible(false); setPublishAction(null); }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={confirmPublish}
                disabled={publishing}
              >
                {publishing ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.deleteButtonText}>
                    Yes, {publishAction === 'show' ? 'Show' : 'Hide'}
                  </Text>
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
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    height: 40,
    marginRight: 8,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#111827",
  },
  actionButtons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  publishButton: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 4,
    height: 40,
  },
  publishButtonText: {
    fontSize: 13,
    fontWeight: "600",
  },
  addButton: {
    backgroundColor: "#0C1A22",
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  listContent: {
    padding: 16,
    paddingBottom: 80,
  },
  row: {
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  rowContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowInfo: {
    flex: 1,
  },
  rowGrade: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0C1A22",
  },
  rowSection: {
    fontSize: 14,
    color: "#64748B",
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
    marginHorizontal: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "700",
  },
  rowActions: {
    flexDirection: "row",
    gap: 6,
  },
  actionButton: {
    padding: 4,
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
    backgroundColor: "#fff",
  },
  pageButtonDisabled: {
    borderColor: "#F1F5F9",
  },
  pageText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C1A22",
  },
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
  confirmButton: {
    backgroundColor: "#1A4A3A",
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
});