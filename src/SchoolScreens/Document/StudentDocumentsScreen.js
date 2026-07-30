// // screens/DocumentListScreen.js

// import React, { useState, useEffect, useMemo, useCallback } from "react";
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
// import { SafeAreaView } from "react-native-safe-area-context";
// import {API_URL} from "@env"

// const { width } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your IP
// const PAGE_SIZE = 10;

// // ─── Helpers ──────────────────────────────────────────────
// const formatDate = (dateStr) => {
//   if (!dateStr) return "—";
//   const d = new Date(dateStr);
//   return d.toLocaleDateString("en-IN");
// };

// const getInitials = (firstName, lastName) => {
//   if (!firstName) return "?";
//   return (firstName[0] + (lastName ? lastName[0] : "")).toUpperCase();
// };

// const typeColors = {
//   "Leaving Certificate": { bg: "rgba(192,56,26,0.10)", color: "#C0381A" },
//   "Sample Leaving Certificate": { bg: "rgba(156,39,176,0.10)", color: "#9C27B0" },
//   "Bonafide Certificate": { bg: "rgba(91,184,212,0.15)", color: "#3A95AF" },
//   "Character Certificate": { bg: "rgba(26,74,58,0.12)", color: "#1A4A3A" },
// };

// const typeOptions = [
//   "",
//   "Leaving Certificate",
//   "Sample Leaving Certificate",
//   "Bonafide Certificate",
//   "Character Certificate",
// ];

// // ─── Main Component ──────────────────────────────────────
// export default function StudentDocumentsScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || 1;

//   // ─── State ──────────────────────────────────────────────
//   const [documents, setDocuments] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [search, setSearch] = useState("");
//   const [typeFilter, setTypeFilter] = useState("");
//   const [page, setPage] = useState(1);

//   // Delete modal
//   const [deleteModalVisible, setDeleteModalVisible] = useState(false);
//   const [docToDelete, setDocToDelete] = useState(null);

//   // ─── Fetch Documents ────────────────────────────────────
//   const fetchDocuments = useCallback(async () => {
//     setLoading(true);
//     try {
//       const url = `${API_URL}/documents/all?school_id=${schoolId}`;
//       const response = await fetch(url);
//       const data = await response.json();
//       setDocuments(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load documents.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [schoolId]);

//   useEffect(() => {
//     fetchDocuments();
//   }, [fetchDocuments]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchDocuments();
//   };

//   // ─── Filter and Paginate ─────────────────────────────────
//   const filtered = useMemo(() => {
//     const q = search.toLowerCase();
//     return documents.filter((doc) => {
//       const name = `${doc.first_name || ""} ${doc.last_name || ""}`.toLowerCase();
//       const matchSearch =
//         !q ||
//         name.includes(q) ||
//         (doc.admission_number || "").toLowerCase().includes(q);
//       const matchType = !typeFilter || doc.type === typeFilter;
//       return matchSearch && matchType;
//     });
//   }, [documents, search, typeFilter]);

//   const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
//   const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

//   // ─── Actions ──────────────────────────────────────────────
//   const handleView = (doc) => {
//     // Navigate to view screen based on doc type
//     let screen = "ViewDocument";
//     if (doc.type === "Leaving Certificate") screen = "ViewLeavingCertificate";
//     else if (doc.type === "Sample Leaving Certificate") screen = "ViewSampleLeavingCertificate";
//     else if (doc.type === "Bonafide Certificate") screen = "ViewBonafideCertificate";
//     else if (doc.type === "Character Certificate") screen = "ViewCharacterCertificate";
//     navigation.navigate(screen, { documentId: doc.id, type: doc.type });
//   };

//   const handleEdit = (doc) => {
//     let screen = "EditDocument";
//     if (doc.type === "Leaving Certificate") screen = "EditLeavingCertificate";
//     else if (doc.type === "Sample Leaving Certificate") screen = "EditSampleLeavingCertificate";
//     else if (doc.type === "Bonafide Certificate") screen = "EditBonafideCertificate";
//     else if (doc.type === "Character Certificate") screen = "EditCharacterCertificate";
//     navigation.navigate(screen, { documentId: doc.id, type: doc.type });
//   };

//   const handlePrint = (doc) => {
//     // Simulate print by showing alert or opening PDF
//     Alert.alert("Print", `Printing ${doc.type} for ${doc.first_name} ${doc.last_name}`);
//   };

//   const handleDelete = (doc) => {
//     setDocToDelete(doc);
//     setDeleteModalVisible(true);
//   };

//   const confirmDelete = async () => {
//     if (!docToDelete) return;
//     try {
//       const endpoint = getDeleteEndpoint(docToDelete);
//       if (!endpoint) {
//         Alert.alert("Error", "Unknown document type.");
//         return;
//       }
//       const response = await fetch(endpoint, { method: "DELETE" });
//       if (!response.ok) throw new Error("Delete failed");
//       setDocuments((prev) =>
//         prev.filter(
//           (d) => !(d.id === docToDelete.id && d.type === docToDelete.type)
//         )
//       );
//       Alert.alert("Success", "Document deleted.");
//       setDeleteModalVisible(false);
//       setDocToDelete(null);
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete document.");
//     }
//   };

//   const getDeleteEndpoint = (doc) => {
//     if (doc.type === "Leaving Certificate") return `${API_URL}/documents/leaving-certificate/${doc.id}`;
//     if (doc.type === "Bonafide Certificate") return `${API_URL}/documents/bonafide/${doc.id}`;
//     if (doc.type === "Character Certificate") return `${API_URL}/documents/character-certificate/${doc.id}`;
//     return null;
//   };

//   // ─── Render Item ──────────────────────────────────────────
//   const renderItem = ({ item: doc }) => {
//     const name = `${doc.first_name || ""} ${doc.last_name || ""}`.trim() || "Unknown";
//     const tc = typeColors[doc.type] || { bg: "#eee", color: "#333" };

//     return (
//       <View style={styles.card}>
//         <View style={styles.row}>
//           <View style={styles.info}>
//             <Text style={styles.name}>{name}</Text>
//             <Text style={styles.admission}>Adm: {doc.admission_number || "N/A"}</Text>
//           </View>
//           <View style={[styles.typeChip, { backgroundColor: tc.bg }]}>
//             <Text style={[styles.typeChipText, { color: tc.color }]}>{doc.type}</Text>
//           </View>
//         </View>
//         <View style={styles.metaRow}>
//           <Text style={styles.metaText}>Class: {doc.student_class || "—"}</Text>
//           <Text style={styles.metaText}>Date: {formatDate(doc.date)}</Text>
//         </View>
//         <View style={styles.actionRow}>
//           <TouchableOpacity style={styles.actionBtn} onPress={() => handleView(doc)}>
//             <Ionicons name="eye-outline" size={18} color="#3A95AF" />
//             <Text style={[styles.actionText, { color: "#3A95AF" }]}>View</Text>
//           </TouchableOpacity>
//           <TouchableOpacity style={styles.actionBtn} onPress={() => handleEdit(doc)}>
//             <Ionicons name="create-outline" size={18} color="#1A4A3A" />
//             <Text style={[styles.actionText, { color: "#1A4A3A" }]}>Edit</Text>
//           </TouchableOpacity>
//           <TouchableOpacity style={styles.actionBtn} onPress={() => handlePrint(doc)}>
//             <Ionicons name="print-outline" size={18} color="#1B3A50" />
//             <Text style={[styles.actionText, { color: "#1B3A50" }]}>Print</Text>
//           </TouchableOpacity>
//           <TouchableOpacity style={styles.actionBtn} onPress={() => handleDelete(doc)}>
//             <Ionicons name="trash-outline" size={18} color="#C0381A" />
//             <Text style={[styles.actionText, { color: "#C0381A" }]}>Delete</Text>
//           </TouchableOpacity>
//         </View>
//       </View>
//     );
//   };

//   // ─── Render Type Filter Chips ────────────────────────────
  // const renderTypeChips = () => (
  //   <View style={styles.chipScroll}>
  //   <ScrollView horizontal showsHorizontalScrollIndicator={false} >
  //     {typeOptions.map((type) => (
  //       <TouchableOpacity
  //         key={type || "all"}
  //         style={[
  //           styles.chip,
  //           typeFilter === type && styles.chipActive,
  //         ]}
  //         onPress={() => {
  //           setTypeFilter(type);
  //           setPage(1);
  //         }}
  //       >
  //         <Text
  //           style={[
  //             styles.chipText,
  //             typeFilter === type && styles.chipTextActive,
  //           ]}
  //         >
  //           {type || "All"}
  //         </Text>
  //       </TouchableOpacity>
  //     ))}
  //   </ScrollView>
  //   </View>
  // );

//   // ─── Render ──────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0C1A22" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading documents...</Text>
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
//           <Ionicons name="document-text" size={22} color="#fff" />
//         </View>
//         <View>
//           <Text style={styles.headerTitle}>Student Documents</Text>
//           <Text style={styles.headerSub}>{filtered.length} document{filtered.length !== 1 ? "s" : ""}</Text>
//         </View>
//         <TouchableOpacity
//           style={styles.addButton}
//           onPress={() => navigation.navigate("IssueDocument", { schoolId })}
//         >
//           <Ionicons name="add" size={22} color="#fff" />
//         </TouchableOpacity>
//       </View>

//       {/* ─── Search ──────────────────────────────────────────── */}
//       <View style={styles.searchContainer}>
//         <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
//         <TextInput
//           style={styles.searchInput}
//           placeholder="Search students..."
//           value={search}
//           onChangeText={(v) => {
//             setSearch(v);
//             setPage(1);
//           }}
//           placeholderTextColor="#9ca3af"
//         />
//       </View>

//       {/* ─── Type Filters ───────────────────────────────────── */}
//       {renderTypeChips()}

//       {/* ─── Document List ──────────────────────────────────── */}
//       <FlatList
//         data={paginated}
//         keyExtractor={(item) => `${item.type}-${item.id}`}
//         renderItem={renderItem}
//         contentContainerStyle={styles.listContent}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         showsVerticalScrollIndicator={false}
//         ListEmptyComponent={
//           <View style={styles.emptyState}>
//             <Ionicons name="document-text-outline" size={48} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No documents found</Text>
//           </View>
//         }
//       />

//       {/* ─── Pagination ──────────────────────────────────────── */}
//       {totalPages > 1 && (
//         <View style={styles.pagination}>
//           <TouchableOpacity
//             style={[styles.pageButton, page === 1 && styles.pageButtonDisabled]}
//             onPress={() => setPage(page - 1)}
//             disabled={page === 1}
//           >
//             <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
//           </TouchableOpacity>
//           <Text style={styles.pageText}>
//             {page} / {totalPages}
//           </Text>
//           <TouchableOpacity
//             style={[styles.pageButton, page === totalPages && styles.pageButtonDisabled]}
//             onPress={() => setPage(page + 1)}
//             disabled={page === totalPages}
//           >
//             <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
//           </TouchableOpacity>
//         </View>
//       )}

//       {/* ─── Delete Confirmation Modal ──────────────────────── */}
//       <Modal visible={deleteModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Delete Document</Text>
//             <Text style={styles.modalMessage}>
//               Delete this {docToDelete?.type}? This cannot be undone.
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => {
//                   setDeleteModalVisible(false);
//                   setDocToDelete(null);
//                 }}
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
//     marginLeft: "auto",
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

  // chipScroll: {
  //   paddingHorizontal: 16,
  //   paddingVertical: 10,
  // },
//   chip: {
//     paddingHorizontal: 14,
//     paddingVertical: 6,
//     borderRadius: 16,
//     backgroundColor: "rgba(12,26,34,0.06)",
//     marginRight: 8,
//     borderWidth: 1,
//     borderColor: "transparent",
//   },
//   chipActive: {
//     backgroundColor: "rgba(91,184,212,0.20)",
//     borderColor: "#5BB8D4",
//   },
//   chipText: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#64748B",
//   },
//   chipTextActive: {
//     color: "#1B3A50",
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
//   row: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 6,
//   },
//   info: {
//     flex: 1,
//   },
//   name: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   admission: {
//     fontSize: 12,
//     color: "#64748B",
//     fontFamily: "monospace",
//   },
//   typeChip: {
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 12,
//   },
//   typeChipText: {
//     fontSize: 12,
//     fontWeight: "700",
//   },

//   metaRow: {
//     flexDirection: "row",
//     gap: 16,
//     marginBottom: 10,
//   },
//   metaText: {
//     fontSize: 13,
//     color: "#64748B",
//   },

//   actionRow: {
//     flexDirection: "row",
//     justifyContent: "space-around",
//     borderTopWidth: 1,
//     borderTopColor: "#F1F5F9",
//     paddingTop: 10,
//   },
//   actionBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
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

//   // ── Modals ──────────────────────────────────────────────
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
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 12,
//     textAlign: "center",
//   },
//   modalMessage: {
//     fontSize: 15,
//     color: "#475569",
//     marginBottom: 20,
//     textAlign: "center",
//   },
//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "center",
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
// });

// ==============

// screens/DocumentListScreen.js

import React, { useState, useEffect, useMemo, useCallback } from "react";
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
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");
const PAGE_SIZE = 10;

// ─── Constants ──────────────────────────────────────────────
const typeColors = {
  "Leaving Certificate": { bg: "rgba(192,56,26,0.10)", color: "#C0381A" },
  "Sample Leaving Certificate": { bg: "rgba(156,39,176,0.10)", color: "#9C27B0" },
  "Bonafide Certificate": { bg: "rgba(91,184,212,0.15)", color: "#3A95AF" },
  "Character Certificate": { bg: "rgba(26,74,58,0.12)", color: "#1A4A3A" },
};

const typeOptions = [
  { label: "All", value: "" },
  { label: "Leaving Certificate", value: "Leaving Certificate" },
  { label: "Sample Leaving Certificate", value: "Sample Leaving Certificate" },
  { label: "Bonafide Certificate", value: "Bonafide Certificate" },
  { label: "Character Certificate", value: "Character Certificate" },
];

// ─── Helper Functions ──────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getFullName = (firstName, lastName) => {
  return `${firstName || ""} ${lastName || ""}`.trim() || "Unknown";
};

// ─── Main Component ────────────────────────────────────────
export default function DocumentListScreen({ navigation, route }) {
  const schoolId = route.params?.schoolId || 1;

  // ─── State ──────────────────────────────────────────────
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [page, setPage] = useState(1);

  // Delete modal
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [docToDelete, setDocToDelete] = useState(null);

  // ─── Permissions (Replace with actual auth context) ────
  // In a real app, get these from AuthContext
  const canEdit = true;
  const canDelete = true;

  // ─── Fetch Documents ────────────────────────────────────
  const fetchDocuments = useCallback(async () => {
    setLoading(true);
    try {
      const url = `${API_URL}/documents/all?school_id=${schoolId}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch documents");
      const data = await response.json();
      setDocuments(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch documents error:", error);
      Alert.alert("Error", "Failed to load documents.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [schoolId]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDocuments();
  };

  // ─── Filter and Paginate ─────────────────────────────────
  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return documents.filter((doc) => {
      const name = getFullName(doc.first_name, doc.last_name).toLowerCase();
      const matchSearch =
        !q ||
        name.includes(q) ||
        (doc.admission_number || "").toLowerCase().includes(q);
      const matchType = !typeFilter || doc.type === typeFilter;
      return matchSearch && matchType;
    });
  }, [documents, searchQuery, typeFilter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = useMemo(() => 
    filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [filtered, page]
  );

  // ─── Navigation Paths ──────────────────────────────────
  const getViewPath = useCallback((doc) => {
    const basePath = `DocumentView`;
    if (doc.type === "Leaving Certificate") return `${basePath}/leaving-certificate/${doc.id}`;
    if (doc.type === "Sample Leaving Certificate") return `${basePath}/sample-leaving-certificate/${doc.id}`;
    if (doc.type === "Bonafide Certificate") return `${basePath}/bonafide/${doc.id}`;
    if (doc.type === "Character Certificate") return `${basePath}/character-certificate/${doc.id}`;
    return basePath;
  }, []);

  const getEditPath = useCallback((doc) => {
    const basePath = `DocumentEdit`;
    if (doc.type === "Leaving Certificate") return `${basePath}/leaving-certificate/${doc.id}`;
    if (doc.type === "Sample Leaving Certificate") return `${basePath}/leaving-certificate/${doc.id}`;
    if (doc.type === "Bonafide Certificate") return `${basePath}/bonafide/${doc.id}`;
    if (doc.type === "Character Certificate") return `${basePath}/character-certificate/${doc.id}`;
    return basePath;
  }, []);

  const getDeleteEndpoint = useCallback((doc) => {
    if (doc.type === "Leaving Certificate") return `/documents/leaving-certificate/${doc.id}`;
    if (doc.type === "Bonafide Certificate") return `/documents/bonafide/${doc.id}`;
    if (doc.type === "Character Certificate") return `/documents/character-certificate/${doc.id}`;
    return null;
  }, []);

  // ─── Actions ──────────────────────────────────────────────
  const handleView = (doc) => {
    // Navigate to view screen based on doc type
    let screen = "ViewDocument";
    if (doc.type === "Leaving Certificate") screen = "ViewLeavingCertificate";
    else if (doc.type === "Sample Leaving Certificate") screen = "ViewSampleLeavingCertificate";
    else if (doc.type === "Bonafide Certificate") screen = "ViewBonafideCertificate";
    else if (doc.type === "Character Certificate") screen = "ViewCharacterCertificate";
    
    const documentId = doc.id 

    console.log(documentId)

    navigation.navigate(screen, { 
      documentId: doc.id, 
      type: doc.type,
      schoolId: schoolId,
      id: documentId,
    });
  };

  const handleEdit = (doc) => {
    let screen = "EditDocument";
    if (doc.type === "Leaving Certificate") screen = "EditLeavingCertificate";
    else if (doc.type === "Sample Leaving Certificate") screen = "EditSampleLeavingCertificate";
    else if (doc.type === "Bonafide Certificate") screen = "EditBonafideCertificate";
    else if (doc.type === "Character Certificate") screen = "EditCharacterCertificate";
    
    navigation.navigate(screen, { 
      documentId: doc.id, 
      type: doc.type,
      schoolId: schoolId,
    });
  };

  const handlePrint = (doc) => {
    // Navigate to print view or open PDF
    Alert.alert(
      "Print Document",
      `Printing ${doc.type} for ${getFullName(doc.first_name, doc.last_name)}`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Print", onPress: () => {
          // Navigate to print screen with print param
          let screen = "ViewDocument";
          if (doc.type === "Leaving Certificate") screen = "ViewLeavingCertificate";
          else if (doc.type === "Sample Leaving Certificate") screen = "ViewSampleLeavingCertificate";
          else if (doc.type === "Bonafide Certificate") screen = "ViewBonafideCertificate";
          else if (doc.type === "Character Certificate") screen = "ViewCharacterCertificate";
          
          navigation.navigate(screen, { 
            documentId: doc.id, 
            type: doc.type,
            print: true,
            schoolId: schoolId,
          });
        }}
      ]
    );
  };

  const handleDelete = (doc) => {
    setDocToDelete(doc);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!docToDelete) return;
    const endpoint = getDeleteEndpoint(docToDelete);
    if (!endpoint) {
      Alert.alert("Error", "Unknown document type.");
      return;
    }

    try {
      const response = await fetch(`${API_URL}${endpoint}`, { 
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Delete failed");
      }
      
      // Update local state
      setDocuments((prev) =>
        prev.filter(
          (d) => !(d.id === docToDelete.id && d.type === docToDelete.type)
        )
      );
      Alert.alert("Success", "Document deleted successfully.");
      setDeleteModalVisible(false);
      setDocToDelete(null);
    } catch (error) {
      console.error("Delete error:", error);
      Alert.alert("Error", error.message || "Failed to delete document.");
    }
  };

  // ─── Render Type Filter Chips ────────────────────────────
  const renderTypeChips = () => (
    <View style={styles.chipScroll}>
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      style={styles.chipScrollView}
      contentContainerStyle={styles.chipContainer}
    >
      {typeOptions.map((option) => (
        <TouchableOpacity
          key={option.value || "all"}
          style={[
            styles.chip,
            typeFilter === option.value && styles.chipActive,
          ]}
          onPress={() => {
            setTypeFilter(option.value);
            setPage(1);
          }}
        >
          <Text
            style={[
              styles.chipText,
              typeFilter === option.value && styles.chipTextActive,
            ]}
          >
            {option.label}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
    </View>
  );

  // ─── Render Document Item ─────────────────────────────────
  const renderItem = ({ item: doc, index }) => {
    const name = getFullName(doc.first_name, doc.last_name);
    const tc = typeColors[doc.type] || { bg: "#f1f5f9", color: "#64748b" };
    const isLast = index === paginated.length - 1;

    return (
      <View style={[styles.card, isLast && styles.cardLast]}>
        <View style={styles.row}>
          <View style={styles.info}>
            <Text style={styles.name}>{name}</Text>
            <Text style={styles.admission}>Adm: {doc.admission_number || "N/A"}</Text>
          </View>
          <View style={[styles.typeChip, { backgroundColor: tc.bg }]}>
            <Text style={[styles.typeChipText, { color: tc.color }]}>{doc.type}</Text>
          </View>
        </View>
        
        <View style={styles.metaRow}>
          <Text style={styles.metaText}>Class: {doc.student_class || "—"}</Text>
          <Text style={styles.metaText}>Date: {formatDate(doc.date)}</Text>
        </View>
        
        <View style={styles.actionRow}>
          <TouchableOpacity 
            style={styles.actionBtn} 
            onPress={() => handleView(doc)}
          >
            <View style={[styles.actionIcon, { backgroundColor: "rgba(91,184,212,0.12)" }]}>
              <Ionicons name="eye-outline" size={16} color="#3A95AF" />
            </View>
            <Text style={[styles.actionText, { color: "#3A95AF" }]}>View</Text>
          </TouchableOpacity>

          {canEdit && (
            <TouchableOpacity 
              style={styles.actionBtn} 
              onPress={() => handleEdit(doc)}
            >
              <View style={[styles.actionIcon, { backgroundColor: "rgba(26,74,58,0.10)" }]}>
                <Ionicons name="create-outline" size={16} color="#1A4A3A" />
              </View>
              <Text style={[styles.actionText, { color: "#1A4A3A" }]}>Edit</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity 
            style={styles.actionBtn} 
            onPress={() => handlePrint(doc)}
          >
            <View style={[styles.actionIcon, { backgroundColor: "rgba(91,184,212,0.08)" }]}>
              <Ionicons name="print-outline" size={16} color="#1B3A50" />
            </View>
            <Text style={[styles.actionText, { color: "#1B3A50" }]}>Print</Text>
          </TouchableOpacity>

          {canDelete && (
            <TouchableOpacity 
              style={styles.actionBtn} 
              onPress={() => handleDelete(doc)}
            >
              <View style={[styles.actionIcon, { backgroundColor: "rgba(192,56,26,0.09)" }]}>
                <Ionicons name="trash-outline" size={16} color="#C0381A" />
              </View>
              <Text style={[styles.actionText, { color: "#C0381A" }]}>Delete</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  // ─── Main Render ──────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={styles.loadingText}>Loading documents...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* ─── Header ──────────────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => navigation.goBack()} 
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={26} color="#111827" />
        </TouchableOpacity>
        
        <View style={styles.headerIcon}>
          <Ionicons name="document-text" size={22} color="#fff" />
        </View>
        
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Student Documents</Text>
          <Text style={styles.headerSub}>{filtered.length} document{filtered.length !== 1 ? "s" : ""}</Text>
        </View>
        
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate("IssueDocument", { schoolId })}
        >
          <Ionicons name="add" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* ─── Search ──────────────────────────────────────────── */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search students..."
          value={searchQuery}
          onChangeText={(v) => {
            setSearchQuery(v);
            setPage(1);
          }}
          placeholderTextColor="#9ca3af"
        />
      </View>

      {/* ─── Type Filters ───────────────────────────────────── */}
      {renderTypeChips()}

      {/* ─── Document List ──────────────────────────────────── */}
      <FlatList
        data={paginated}
        keyExtractor={(item) => `${item.type}-${item.id}`}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={64} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No documents found</Text>
            <Text style={styles.emptySub}>Try adjusting your search or filters</Text>
          </View>
        }
      />

      {/* ─── Pagination ──────────────────────────────────────── */}
      {filtered.length > 0 && (
        <View style={styles.pagination}>
          <Text style={styles.paginationInfo}>
            Showing {((page - 1) * PAGE_SIZE) + 1}–{Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length}
          </Text>
          {totalPages > 1 && (
            <View style={styles.paginationControls}>
              <TouchableOpacity
                style={[styles.pageButton, page === 1 && styles.pageButtonDisabled]}
                onPress={() => setPage(page - 1)}
                disabled={page === 1}
              >
                <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
              </TouchableOpacity>
              
              <View style={styles.pageIndicator}>
                <Text style={styles.pageText}>{page} / {totalPages}</Text>
              </View>
              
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

      {/* ─── Delete Confirmation Modal ──────────────────────── */}
      <Modal 
        visible={deleteModalVisible} 
        transparent 
        animationType="fade"
        onRequestClose={() => {
          setDeleteModalVisible(false);
          setDocToDelete(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalIconContainer}>
              <Ionicons name="trash-outline" size={40} color="#C0381A" />
            </View>
            <Text style={styles.modalTitle}>Delete Document</Text>
            <Text style={styles.modalMessage}>
              Delete this {docToDelete?.type}? This cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setDeleteModalVisible(false);
                  setDocToDelete(null);
                }}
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
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16,
    color: "#6b7280",
    fontSize: 14,
  },

  // ─── Header ────────────────────────────────────────────────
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
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#0C1A22",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  headerCenter: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0C1A22",
  },
  headerSub: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 1,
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

  // ─── Search ────────────────────────────────────────────────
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
    padding: 0,
  },
    chipScroll: {
    // paddingHorizontal: 6,
    // paddingVertical: 0,
  },

  // ─── Chips ─────────────────────────────────────────────────
  chipScrollView: {
    paddingVertical: 10,
  },
  chipContainer: {
    paddingHorizontal: 16,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "rgba(12,26,34,0.06)",
    borderWidth: 1,
    borderColor: "transparent",
    marginRight: 8,
  },
  chipActive: {
    backgroundColor: "rgba(91,184,212,0.20)",
    borderColor: "#5BB8D4",
  },
  chipText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
  },
  chipTextActive: {
    color: "#1B3A50",
  },

  // ─── List ──────────────────────────────────────────────────
  listContent: {
    padding: 16,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardLast: {
    marginBottom: 0,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 6,
  },
  info: {
    flex: 1,
    marginRight: 8,
  },
  name: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0C1A22",
  },
  admission: {
    fontSize: 12,
    color: "#64748B",
    fontFamily: "monospace",
    marginTop: 1,
  },
  typeChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  typeChipText: {
    fontSize: 11,
    fontWeight: "700",
  },
  metaRow: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 10,
  },
  metaText: {
    fontSize: 12,
    color: "#64748B",
  },

  // ─── Actions ──────────────────────────────────────────────
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 10,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  actionIcon: {
    width: 28,
    height: 28,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
  },
  actionText: {
    fontSize: 12,
    fontWeight: "600",
  },

  // ─── Empty State ──────────────────────────────────────────
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    marginTop: 16,
  },
  emptySub: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 4,
  },

  // ─── Pagination ──────────────────────────────────────────
  pagination: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    gap: 8,
  },
  paginationInfo: {
    fontSize: 12,
    color: "#64748B",
  },
  paginationControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  pageButton: {
    width: 32,
    height: 32,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
  },
  pageButtonDisabled: {
    borderColor: "#F1F5F9",
  },
  pageIndicator: {
    paddingHorizontal: 8,
  },
  pageText: {
    fontSize: 13,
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
    alignItems: "center",
  },
  modalIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(192,56,26,0.10)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 8,
    textAlign: "center",
  },
  modalMessage: {
    fontSize: 14,
    color: "#475569",
    marginBottom: 20,
    textAlign: "center",
    lineHeight: 20,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    width: "100%",
  },
  modalButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 100,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#F1F5F9",
  },
  cancelButtonText: {
    color: "#475569",
    fontWeight: "600",
    fontSize: 14,
  },
  deleteButton: {
    backgroundColor: "#C0381A",
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
});

