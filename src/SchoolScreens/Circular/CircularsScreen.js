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
//   Dimensions,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { SafeAreaView } from "react-native-safe-area-context";
// import {API_URL} from "@env"

// const { width } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your IP
// const PAGE_SIZE = 9;

// // ─── Constants ──────────────────────────────────────────────
// const PRIORITY_META = {
//   High: { bg: "rgba(192,56,26,0.08)", color: "#C0381A", dot: "#C0381A" },
//   Medium: { bg: "rgba(201,168,0,0.10)", color: "#7A6400", dot: "#C9A800" },
//   Low: { bg: "rgba(26,74,58,0.08)", color: "#1A4A3A", dot: "#2D7A5A" },
// };

// const CATEGORY_META = {
//   Academic: { bg: "rgba(91,184,212,0.12)", color: "#1B3A50" },
//   Event: { bg: "rgba(59,130,246,0.10)", color: "#1D4ED8" },
//   Meeting: { bg: "rgba(26,74,58,0.10)", color: "#1A4A3A" },
//   Competition: { bg: "rgba(201,168,0,0.12)", color: "#7A6400" },
//   General: { bg: "rgba(12,26,34,0.07)", color: "#475569" },
// };

// // ─── Helpers ──────────────────────────────────────────────
// const formatDate = (dateStr) => {
//   if (!dateStr) return "";
//   const d = new Date(dateStr);
//   return d.toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// };

// // ─── Main Component ──────────────────────────────────────
// export default function CircularsScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || 1;
//   const [userRole, setUserRole] = useState("ADMIN"); // For demo; replace with AuthContext
//   const canAdd = ["ADMIN", "CLERK", "OFFICE_ADMIN"].includes(userRole);
//   const canEdit = canAdd;
//   const canDelete = canAdd;

//   // ─── State ──────────────────────────────────────────────
//   const [notices, setNotices] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [search, setSearch] = useState("");
//   const [page, setPage] = useState(1);

//   // Delete modal
//   const [deleteModalVisible, setDeleteModalVisible] = useState(false);
//   const [deleteTarget, setDeleteTarget] = useState(null);

//   // ─── Fetch Notices ──────────────────────────────────────
//   const fetchNotices = useCallback(async () => {
//     if (!schoolId) return;
//     setLoading(true);
//     try {
//       const url = `${API_URL}/notices?school_id=${schoolId}`;
//       const response = await fetch(url);
//       const data = await response.json();
//       setNotices(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load notices.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [schoolId]);

//   useEffect(() => {
//     fetchNotices();
//   }, [fetchNotices]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchNotices();
//   };

//   // ─── Filter & Pagination ────────────────────────────────
//   const filteredNotices = useMemo(() => {
//     const q = search.toLowerCase();
//     return notices.filter(
//       (n) =>
//         n.title.toLowerCase().includes(q) ||
//         n.content.toLowerCase().includes(q) ||
//         (n.category || "").toLowerCase().includes(q)
//     );
//   }, [notices, search]);

//   const totalPages = Math.max(1, Math.ceil(filteredNotices.length / PAGE_SIZE));
//   const paginatedNotices = filteredNotices.slice(
//     (page - 1) * PAGE_SIZE,
//     page * PAGE_SIZE
//   );

//   // Reset page when search changes
//   useEffect(() => {
//     setPage(1);
//   }, [search]);

//   // ─── Delete Handler ─────────────────────────────────────
//   const handleDelete = async () => {
//     if (!deleteTarget) return;
//     try {
//       const response = await fetch(`${API_URL}/notices/${deleteTarget.notice_id}`, {
//         method: "DELETE",
//       });
//       if (!response.ok) throw new Error("Delete failed");
//       setNotices((prev) => prev.filter((n) => n.notice_id !== deleteTarget.notice_id));
//       Alert.alert("Success", "Notice deleted.");
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete notice.");
//     } finally {
//       setDeleteModalVisible(false);
//       setDeleteTarget(null);
//     }
//   };

//   // ─── Render Notice Card ──────────────────────────────────
//   const renderNotice = ({ item: notice }) => {
//     const pm = PRIORITY_META[notice.priority] || PRIORITY_META.Medium;
//     const cm = CATEGORY_META[notice.category] || CATEGORY_META.General;
//     const classes = Array.isArray(notice.target_classes) ? notice.target_classes : [];
//     const maxClasses = 3;

//     return (
//       <View style={styles.card}>
//         {/* Top accent bar */}
//         <View style={[styles.accentBar, { backgroundColor: pm.dot }]} />

//         <View style={styles.cardContent}>
//           {/* Title + actions */}
//           <View style={styles.cardHeader}>
//             <Text style={styles.cardTitle} numberOfLines={2}>
//               {notice.title}
//             </Text>
//             <View style={styles.cardActions}>
//               <TouchableOpacity
//                 onPress={() => navigation.navigate("ViewNotice", { noticeId: notice.notice_id })}
//               >
//                 <Ionicons name="eye-outline" size={18} color="#5BB8D4" />
//               </TouchableOpacity>
//               {canEdit && (
//                 <TouchableOpacity
//                   onPress={() => navigation.navigate("EditNotice", { noticeId: notice.notice_id })}
//                 >
//                   <Ionicons name="create-outline" size={18} color="#475569" />
//                 </TouchableOpacity>
//               )}
//               {canDelete && (
//                 <TouchableOpacity
//                   onPress={() => {
//                     setDeleteTarget(notice);
//                     setDeleteModalVisible(true);
//                   }}
//                 >
//                   <Ionicons name="trash-outline" size={18} color="#C0381A" />
//                 </TouchableOpacity>
//               )}
//             </View>
//           </View>

//           {/* Priority + Category chips */}
//           <View style={styles.chipRow}>
//             <View style={[styles.priorityChip, { backgroundColor: pm.bg }]}>
//               <View style={[styles.priorityDot, { backgroundColor: pm.dot }]} />
//               <Text style={[styles.priorityText, { color: pm.color }]}>
//                 {notice.priority}
//               </Text>
//             </View>
//             <View style={[styles.categoryChip, { backgroundColor: cm.bg }]}>
//               <Text style={[styles.categoryText, { color: cm.color }]}>
//                 {notice.category}
//               </Text>
//             </View>
//           </View>

//           {/* Content preview */}
//           <Text style={styles.contentPreview} numberOfLines={3}>
//             {notice.content}
//           </Text>

//           {/* Target classes */}
//           {classes.length > 0 && (
//             <View style={styles.classesRow}>
//               <Ionicons name="school-outline" size={14} color="#94A3B8" />
//               {classes.slice(0, maxClasses).map((cls) => (
//                 <View key={cls} style={styles.classChip}>
//                   <Text style={styles.classChipText}>{cls}</Text>
//                 </View>
//               ))}
//               {classes.length > maxClasses && (
//                 <Text style={styles.classMore}>+{classes.length - maxClasses}</Text>
//               )}
//             </View>
//           )}

//           {/* Footer: date, author, read more */}
//           <View style={styles.cardFooter}>
//             <View style={styles.footerLeft}>
//               <View style={styles.footerItem}>
//                 <Ionicons name="calendar-outline" size={12} color="#94A3B8" />
//                 <Text style={styles.footerText}>{formatDate(notice.created_at)}</Text>
//               </View>
//               {notice.created_by_name && (
//                 <View style={styles.footerItem}>
//                   <Ionicons name="person-outline" size={12} color="#94A3B8" />
//                   <Text style={styles.footerText} numberOfLines={1}>
//                     {notice.created_by_name}
//                   </Text>
//                 </View>
//               )}
//             </View>
//             <TouchableOpacity
//               onPress={() => navigation.navigate("ViewNotice", { noticeId: notice.notice_id })}
//             >
//               <Text style={styles.readMore}>Read more →</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </View>
//     );
//   };

//   // ─── Render ──────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#5BB8D4" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading notices...</Text>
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
//           <Ionicons name="megaphone" size={22} color="#fff" />
//         </View>
//         <View>
//           <Text style={styles.headerTitle}>Circulars & Notices</Text>
//           <Text style={styles.headerSub}>
//             {filteredNotices.length} notice{filteredNotices.length !== 1 ? "s" : ""} posted
//           </Text>
//         </View>
//         {canAdd && (
//           <TouchableOpacity
//             style={styles.addButton}
//             onPress={() => navigation.navigate("AddNotice")}
//           >
//             <Ionicons name="add" size={22} color="#fff" />
//           </TouchableOpacity>
//         )}
//       </View>

//       {/* ─── Search ──────────────────────────────────────────── */}
//       <View style={styles.searchContainer}>
//         <Ionicons name="search" size={20} color="#94A3B8" style={styles.searchIcon} />
//         <TextInput
//           style={styles.searchInput}
//           placeholder="Search by title, content or category..."
//           value={search}
//           onChangeText={setSearch}
//           placeholderTextColor="#94A3B8"
//         />
//         {/* {canAdd && (
//           <TouchableOpacity
//             style={styles.mobileAddButton}
//             onPress={() => navigation.navigate("AddNotice")}
//           >
//             <Ionicons name="add" size={20} color="#fff" />
//           </TouchableOpacity>
//         )} */}
//       </View>

//       {/* ─── Grid ────────────────────────────────────────────── */}
//       {filteredNotices.length === 0 ? (
//         <View style={styles.emptyState}>
//           <View style={styles.emptyIcon}>
//             <Ionicons name="megaphone-outline" size={32} color="#5BB8D4" opacity={0.6} />
//           </View>
//           <Text style={styles.emptyTitle}>No notices found</Text>
//           <Text style={styles.emptySub}>
//             {canAdd ? "Post a notice to get started." : "No notices have been posted yet."}
//           </Text>
//         </View>
//       ) : (
//         <FlatList
//           data={paginatedNotices}
//           keyExtractor={(item) => String(item.notice_id)}
//           renderItem={renderNotice}
//           numColumns={1}
//           contentContainerStyle={styles.listContent}
//           refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//           showsVerticalScrollIndicator={false}
//           ListFooterComponent={
//             totalPages > 1 ? (
//               <View style={styles.pagination}>
//                 <TouchableOpacity
//                   style={[styles.pageBtn, page === 1 && styles.pageBtnDisabled]}
//                   onPress={() => setPage(page - 1)}
//                   disabled={page === 1}
//                 >
//                   <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
//                 </TouchableOpacity>
//                 <Text style={styles.pageText}>{page} / {totalPages}</Text>
//                 <TouchableOpacity
//                   style={[styles.pageBtn, page === totalPages && styles.pageBtnDisabled]}
//                   onPress={() => setPage(page + 1)}
//                   disabled={page === totalPages}
//                 >
//                   <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
//                 </TouchableOpacity>
//               </View>
//             ) : null
//           }
//         />
//       )}

//       {/* ─── Delete Modal ────────────────────────────────────── */}
//       <Modal visible={deleteModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Delete Notice</Text>
//             <Text style={styles.modalMessage}>
//               Delete <Text style={{ fontWeight: "700" }}>"{deleteTarget?.title}"</Text>?
//               This will also remove it from the school calendar.
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => setDeleteModalVisible(false)}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.deleteButton]}
//                 onPress={handleDelete}
//               >
//                 <Text style={styles.deleteButtonText}>Delete</Text>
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
//     backgroundColor: "#F8FAFC",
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

//   searchContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     marginHorizontal: 16,
//     marginTop: 12,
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
//     height: 44,
//   },
//   mobileAddButton: {
//     backgroundColor: "#0C1A22",
//     width: 36,
//     height: 36,
//     borderRadius: 8,
//     justifyContent: "center",
//     alignItems: "center",
//     marginLeft: 8,
//   },

//   listContent: {
//     padding: 16,
//     paddingBottom: 40,
//   },

//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 14,
//     borderWidth: 1,
//     borderColor: "#E8EEF4",
//     marginBottom: 16,
//     overflow: "hidden",
//   },
//   accentBar: {
//     height: 4,
//     opacity: 0.85,
//   },
//   cardContent: {
//     padding: 16,
//   },
//   cardHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-start",
//     marginBottom: 8,
//   },
//   cardTitle: {
//     flex: 1,
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0C1A22",
//     lineHeight: 22,
//     marginRight: 8,
//   },
//   cardActions: {
//     flexDirection: "row",
//     gap: 10,
//   },

//   chipRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     flexWrap: "wrap",
//     gap: 6,
//     marginBottom: 8,
//   },
//   priorityChip: {
//     flexDirection: "row",
//     alignItems: "center",
//     borderRadius: 20,
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     gap: 4,
//   },
//   priorityDot: {
//     width: 5,
//     height: 5,
//     borderRadius: 2.5,
//   },
//   priorityText: {
//     fontSize: 11,
//     fontWeight: "700",
//   },
//   categoryChip: {
//     borderRadius: 6,
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//   },
//   categoryText: {
//     fontSize: 11,
//     fontWeight: "600",
//   },

//   contentPreview: {
//     fontSize: 14,
//     color: "#475569",
//     lineHeight: 22,
//     marginBottom: 10,
//   },

//   classesRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     flexWrap: "wrap",
//     gap: 4,
//     marginBottom: 10,
//   },
//   classChip: {
//     backgroundColor: "rgba(91,184,212,0.10)",
//     borderRadius: 5,
//     paddingHorizontal: 6,
//     paddingVertical: 2,
//   },
//   classChipText: {
//     fontSize: 11,
//     fontWeight: "600",
//     color: "#1B3A50",
//   },
//   classMore: {
//     fontSize: 11,
//     color: "#64748B",
//   },

//   cardFooter: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderTopWidth: 1,
//     borderTopColor: "#F1F5F9",
//     paddingTop: 8,
//     marginTop: "auto",
//     flexWrap: "wrap",
//   },
//   footerLeft: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 10,
//     flexWrap: "wrap",
//   },
//   footerItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//   },
//   footerText: {
//     fontSize: 11,
//     color: "#64748B",
//   },
//   readMore: {
//     fontSize: 12,
//     color: "#5BB8D4",
//     fontWeight: "700",
//   },

//   emptyState: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     paddingHorizontal: 40,
//   },
//   emptyIcon: {
//     width: 64,
//     height: 64,
//     borderRadius: 18,
//     backgroundColor: "rgba(91,184,212,0.10)",
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: 12,
//   },
//   emptyTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 4,
//   },
//   emptySub: {
//     fontSize: 14,
//     color: "#64748B",
//     textAlign: "center",
//   },

//   pagination: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     gap: 16,
//     paddingVertical: 12,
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
//     textAlign: "center",
//     marginBottom: 8,
//   },
//   modalMessage: {
//     fontSize: 14,
//     color: "#475569",
//     textAlign: "center",
//     lineHeight: 22,
//     marginBottom: 20,
//   },
//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "center",
//     gap: 10,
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
//   deleteButton: {
//     backgroundColor: "#C0381A",
//   },
//   deleteButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
// });

// ===============================



// screens/CircularsScreen.js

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
  Dimensions,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");
const PAGE_SIZE = 9;

// ─── Constants ──────────────────────────────────────────────
const PRIORITY_META = {
  High: { bg: "rgba(192,56,26,0.08)", color: "#C0381A", dot: "#C0381A" },
  Medium: { bg: "rgba(201,168,0,0.10)", color: "#7A6400", dot: "#C9A800" },
  Low: { bg: "rgba(26,74,58,0.08)", color: "#1A4A3A", dot: "#2D7A5A" },
};

const CATEGORY_META = {
  Academic: { bg: "rgba(91,184,212,0.12)", color: "#1B3A50" },
  Event: { bg: "rgba(59,130,246,0.10)", color: "#1D4ED8" },
  Meeting: { bg: "rgba(26,74,58,0.10)", color: "#1A4A3A" },
  Competition: { bg: "rgba(201,168,0,0.12)", color: "#7A6400" },
  General: { bg: "rgba(12,26,34,0.07)", color: "#475569" },
};

// ─── Helpers ──────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// ─── Main Component ──────────────────────────────────────
export default function CircularsScreen({ navigation, route }) {
  const { userData } = useContext(AuthContext);
  const schoolId = route.params?.schoolId || userData?.school_id || 1;
  
  // Role-based permissions
  const userRole = userData?.role || "ADMIN";
  const canAdd = ["ADMIN", "CLERK", "OFFICE_ADMIN", "HEAD_MASTER"].includes(userRole);
  const canEdit = canAdd;
  const canDelete = canAdd;
  const isStudent = userRole === "STUDENT";

  // ─── State ──────────────────────────────────────────────
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Delete modal
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // ─── Fetch Notices ──────────────────────────────────────
  const fetchNotices = useCallback(async () => {
    if (!schoolId) return;
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("school_id", schoolId);
      // If student, filter by their class
      if (isStudent && userData?.class_id) {
        params.append("class_id", userData.class_id);
      }
      const url = `${API_URL}/notices?${params.toString()}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch");
      const data = await response.json();
      setNotices(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("Error", "Failed to load notices.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [schoolId, isStudent, userData?.class_id]);

  useEffect(() => {
    fetchNotices();
  }, [fetchNotices]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchNotices();
  };

  // ─── Filter & Pagination ────────────────────────────────
  const filteredNotices = useMemo(() => {
    const q = search.toLowerCase();
    return notices.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        (n.category || "").toLowerCase().includes(q)
    );
  }, [notices, search]);

  const totalPages = Math.max(1, Math.ceil(filteredNotices.length / PAGE_SIZE));
  const paginatedNotices = filteredNotices.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  // Reset page when search changes
  useEffect(() => {
    setPage(1);
  }, [search]);

  // ─── Delete Handler ─────────────────────────────────────
  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const response = await fetch(`${API_URL}/notices/${deleteTarget.notice_id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Delete failed");
      setNotices((prev) => prev.filter((n) => n.notice_id !== deleteTarget.notice_id));
      Alert.alert("Success", "Notice deleted successfully.");
    } catch (error) {
      Alert.alert("Error", "Failed to delete notice.");
    } finally {
      setDeleteModalVisible(false);
      setDeleteTarget(null);
    }
  };

  // ─── Render Notice Card ──────────────────────────────────
  const renderNotice = ({ item: notice }) => {
    const pm = PRIORITY_META[notice.priority] || PRIORITY_META.Medium;
    const cm = CATEGORY_META[notice.category] || CATEGORY_META.General;
    const classes = Array.isArray(notice.target_classes) ? notice.target_classes : [];
    const maxClasses = 3;

    return (
      <View style={styles.card}>
        {/* Top accent bar */}
        <View style={[styles.accentBar, { backgroundColor: pm.dot }]} />

        <View style={styles.cardContent}>
          {/* Title + actions */}
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle} numberOfLines={2}>
              {notice.title}
            </Text>
            <View style={styles.cardActions}>
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => navigation.navigate("ViewNotice", { noticeId: notice.notice_id })}
              >
                <Ionicons name="eye-outline" size={16} color="#5BB8D4" />
              </TouchableOpacity>
              {canEdit && (
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => navigation.navigate("EditNotice", { noticeId: notice.notice_id })}
                >
                  <Ionicons name="create-outline" size={16} color="#475569" />
                </TouchableOpacity>
              )}
              {canDelete && (
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() => {
                    setDeleteTarget(notice);
                    setDeleteModalVisible(true);
                  }}
                >
                  <Ionicons name="trash-outline" size={16} color="#C0381A" />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Priority + Category chips */}
          <View style={styles.chipRow}>
            <View style={[styles.priorityChip, { backgroundColor: pm.bg }]}>
              <View style={[styles.priorityDot, { backgroundColor: pm.dot }]} />
              <Text style={[styles.priorityText, { color: pm.color }]}>
                {notice.priority}
              </Text>
            </View>
            <View style={[styles.categoryChip, { backgroundColor: cm.bg }]}>
              <Text style={[styles.categoryText, { color: cm.color }]}>
                {notice.category}
              </Text>
            </View>
          </View>

          {/* Content preview */}
          <Text style={styles.contentPreview} numberOfLines={3}>
            {notice.content}
          </Text>

          {/* Target classes */}
          {classes.length > 0 && (
            <View style={styles.classesRow}>
              <Ionicons name="school-outline" size={14} color="#94A3B8" />
              {classes.slice(0, maxClasses).map((cls) => (
                <View key={cls} style={styles.classChip}>
                  <Text style={styles.classChipText}>{cls}</Text>
                </View>
              ))}
              {classes.length > maxClasses && (
                <Text style={styles.classMore}>+{classes.length - maxClasses}</Text>
              )}
            </View>
          )}

          {/* Footer: date, author, read more */}
          <View style={styles.cardFooter}>
            <View style={styles.footerLeft}>
              <View style={styles.footerItem}>
                <Ionicons name="calendar-outline" size={12} color="#94A3B8" />
                <Text style={styles.footerText}>{formatDate(notice.created_at)}</Text>
              </View>
              {notice.created_by_name && (
                <View style={styles.footerItem}>
                  <Ionicons name="person-outline" size={12} color="#94A3B8" />
                  <Text style={styles.footerText} numberOfLines={1}>
                    {notice.created_by_name}
                  </Text>
                </View>
              )}
            </View>
            <TouchableOpacity
              onPress={() => navigation.navigate("ViewNotice", { noticeId: notice.notice_id })}
            >
              <Text style={styles.readMore}>Read more →</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  // ─── Render ──────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#5BB8D4" />
        <Text style={styles.loadingText}>Loading notices...</Text>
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
        <View style={styles.headerIcon}>
          <Ionicons name="megaphone" size={22} color="#fff" />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>Circulars & Notices</Text>
          <Text style={styles.headerSub}>
            {filteredNotices.length} notice{filteredNotices.length !== 1 ? "s" : ""} posted
          </Text>
        </View>
        {canAdd && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation.navigate("AddNotice")}
          >
            <Ionicons name="add" size={22} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      {/* ─── Search ──────────────────────────────────────────── */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#94A3B8" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by title, content or category..."
          value={search}
          onChangeText={setSearch}
          placeholderTextColor="#94A3B8"
        />
        {/* {canAdd && (
          <TouchableOpacity
            style={styles.mobileAddButton}
            onPress={() => navigation.navigate("AddNotice")}
          >
            <Ionicons name="add" size={20} color="#fff" />
          </TouchableOpacity>
        )} */}
      </View>

      {/* ─── Grid ────────────────────────────────────────────── */}
      {filteredNotices.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIcon}>
            <Ionicons name="megaphone-outline" size={32} color="#5BB8D4" opacity={0.6} />
          </View>
          <Text style={styles.emptyTitle}>No notices found</Text>
          <Text style={styles.emptySub}>
            {canAdd ? "Post a notice to get started." : "No notices have been posted yet."}
          </Text>
        </View>
      ) : (
        <FlatList
          data={paginatedNotices}
          keyExtractor={(item) => String(item.notice_id)}
          renderItem={renderNotice}
          numColumns={1}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            totalPages > 1 ? (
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
            ) : null
          }
        />
      )}

      {/* ─── Delete Modal ────────────────────────────────────── */}
      <Modal visible={deleteModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Delete Notice</Text>
            <Text style={styles.modalMessage}>
              Delete <Text style={{ fontWeight: "700" }}>"{deleteTarget?.title}"</Text>?
              This will also remove it from the school calendar.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setDeleteModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.deleteButton]}
                onPress={handleDelete}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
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
    backgroundColor: "#F8FAFC",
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

  // ─── Header ──────────────────────────────────────────────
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
    borderRadius: 12,
    backgroundGradient: "linear-gradient(135deg, #0C1A22, #1B3A50)",
    backgroundColor: "#0C1A22",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  headerText: {
    flex: 1,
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
  addButton: {
    backgroundColor: "#0C1A22",
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: "auto",
  },

  // ─── Search ──────────────────────────────────────────────
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 12,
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
    height: 44,
    padding: 0,
  },
  mobileAddButton: {
    backgroundColor: "#0C1A22",
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },

  // ─── List ──────────────────────────────────────────────────
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },

  // ─── Card ──────────────────────────────────────────────────
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E8EEF4",
    marginBottom: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.02,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  accentBar: {
    height: 4,
    opacity: 0.85,
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  cardTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
    lineHeight: 22,
    marginRight: 8,
  },
  cardActions: {
    flexDirection: "row",
    gap: 6,
  },
  actionBtn: {
    padding: 4,
  },

  // ─── Chips ──────────────────────────────────────────────────
  chipRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 8,
  },
  priorityChip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 2,
    gap: 4,
  },
  priorityDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  priorityText: {
    fontSize: 11,
    fontWeight: "700",
  },
  categoryChip: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: "600",
  },

  // ─── Content ──────────────────────────────────────────────
  contentPreview: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 22,
    marginBottom: 10,
  },

  // ─── Classes ──────────────────────────────────────────────
  classesRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 4,
    marginBottom: 10,
  },
  classChip: {
    backgroundColor: "rgba(91,184,212,0.10)",
    borderRadius: 5,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  classChipText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#1B3A50",
  },
  classMore: {
    fontSize: 11,
    color: "#64748B",
  },

  // ─── Footer ──────────────────────────────────────────────
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 8,
    marginTop: "auto",
    flexWrap: "wrap",
  },
  footerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
  },
  footerItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  footerText: {
    fontSize: 11,
    color: "#64748B",
  },
  readMore: {
    fontSize: 12,
    color: "#5BB8D4",
    fontWeight: "700",
  },

  // ─── Empty State ──────────────────────────────────────────
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: "rgba(91,184,212,0.10)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 4,
  },
  emptySub: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
  },

  // ─── Pagination ──────────────────────────────────────────
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    paddingVertical: 12,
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

  // ─── Modals ──────────────────────────────────────────────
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
    textAlign: "center",
    marginBottom: 8,
  },
  modalMessage: {
    fontSize: 14,
    color: "#475569",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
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
  deleteButton: {
    backgroundColor: "#C0381A",
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
});