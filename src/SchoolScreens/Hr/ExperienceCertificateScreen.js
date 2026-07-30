// // screens/ExperienceCertificateScreen.js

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
//   ScrollView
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
//   return d.toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// };

// const getInitials = (name) => {
//   if (!name) return "?";
//   return name
//     .split(" ")
//     .map((n) => n[0])
//     .join("")
//     .toUpperCase()
//     .slice(0, 2);
// };

// // ─── Main Component ──────────────────────────────────────
// export default function ExperienceCertificateScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || 1;
//   const [userRole, setUserRole] = useState("ADMIN"); // For demo; replace with AuthContext
//   const canDelete = ["ADMIN", "CLERK", "OFFICE_ADMIN"].includes(userRole);
//   const canEdit = canDelete;

//   // ─── State ──────────────────────────────────────────────
//   const [certificates, setCertificates] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [search, setSearch] = useState("");
//   const [page, setPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);

//   // Delete modal
//   const [deleteModalVisible, setDeleteModalVisible] = useState(false);
//   const [deleteTarget, setDeleteTarget] = useState(null);

//   // ─── Fetch Certificates ──────────────────────────────────
//   const fetchCertificates = useCallback(async () => {
//     setLoading(true);
//     try {
//       const url = `${API_URL}/experience-certificates?school_id=${schoolId}`;
//       const response = await fetch(url);
//       const data = await response.json();
//       setCertificates(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load certificates.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [schoolId]);

//   useEffect(() => {
//     fetchCertificates();
//   }, [fetchCertificates]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchCertificates();
//   };

//   // ─── Filter & Pagination ─────────────────────────────────
//   const filteredCertificates = useMemo(() => {
//     const q = search.toLowerCase();
//     return certificates.filter((c) => {
//       const name = (c.full_name || "").toLowerCase();
//       const designation = (c.designation || "").toLowerCase();
//       return !q || name.includes(q) || designation.includes(q);
//     });
//   }, [certificates, search]);

//   const totalPagesCount = Math.ceil(filteredCertificates.length / PAGE_SIZE);
//   const paginated = filteredCertificates.slice(
//     (page - 1) * PAGE_SIZE,
//     page * PAGE_SIZE
//   );

//   useEffect(() => {
//     setPage(1);
//   }, [search]);

//   // ─── Delete ──────────────────────────────────────────────
//   const handleDelete = async () => {
//     if (!deleteTarget) return;
//     try {
//       const response = await fetch(`${API_URL}/experience-certificates/${deleteTarget.certificate_id}`, {
//         method: "DELETE",
//       });
//       if (!response.ok) throw new Error("Delete failed");
//       Alert.alert("Success", "Certificate deleted.");
//       setDeleteModalVisible(false);
//       setDeleteTarget(null);
//       fetchCertificates();
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete certificate.");
//     }
//   };

//   // ─── Render Item ──────────────────────────────────────────
//   const renderItem = ({ item: cert }) => (
//     <View style={styles.card}>
//       <View style={styles.cardRow}>
//         <View style={styles.cardCell}>
//           <Text style={styles.cardName}>{cert.full_name || "—"}</Text>
//         </View>
//         <View style={styles.cardCell}>
//           <Text style={styles.cardText}>{cert.designation || "—"}</Text>
//         </View>
//         <View style={styles.cardCell}>
//           <Text style={styles.cardText}>{cert.school_name || "—"}</Text>
//         </View>
//         <View style={styles.cardCell}>
//           <Text style={styles.cardText}>{formatDate(cert.issued_date)}</Text>
//         </View>
//         <View style={styles.cardActions}>
//           <TouchableOpacity
//             style={styles.actionBtn}
//             onPress={() => navigation.navigate("ViewExperienceCertificate", { certId: cert.certificate_id })}
//           >
//             <Ionicons name="eye-outline" size={18} color="#3A95AF" />
//           </TouchableOpacity>
//           <TouchableOpacity
//             style={styles.actionBtn}
//             onPress={() => {
//               // Print: open in browser or use expo-print
//               Alert.alert("Print", `Print certificate ${cert.certificate_id} (simulated).`);
//             }}
//           >
//             <Ionicons name="print-outline" size={18} color="#1B3A50" />
//           </TouchableOpacity>
//           <TouchableOpacity
//             style={styles.actionBtn}
//             onPress={() => navigation.navigate("EditExperienceCertificate", { certId: cert.certificate_id })}
//           >
//             <Ionicons name="create-outline" size={18} color="#8B6914" />
//           </TouchableOpacity>
//           {canDelete && (
//             <TouchableOpacity
//               style={styles.actionBtn}
//               onPress={() => {
//                 setDeleteTarget(cert);
//                 setDeleteModalVisible(true);
//               }}
//             >
//               <Ionicons name="trash-outline" size={18} color="#C0381A" />
//             </TouchableOpacity>
//           )}
//         </View>
//       </View>
//     </View>
//   );

//   // ─── Render ──────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0C1A22" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading certificates...</Text>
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
//           <View style={styles.headerIcon}>
//             <Ionicons name="briefcase" size={22} color="#fff" />
//           </View>
//           <View>
//             <Text style={styles.headerTitle}>Experience Certificates</Text>
//             <Text style={styles.headerSub}>
//               {filteredCertificates.length} certificate{filteredCertificates.length !== 1 ? "s" : ""}
//             </Text>
//           </View>
//         </View>

//         {/* ─── Search & Add ───────────────────────────────────── */}
//         <View style={styles.toolbar}>
//           <View style={styles.searchContainer}>
//             <Ionicons name="search" size={18} color="#94A3B8" />
//             <TextInput
//               style={styles.searchInput}
//               placeholder="Search..."
//               value={search}
//               onChangeText={setSearch}
//               placeholderTextColor="#94A3B8"
//             />
//           </View>
//           <TouchableOpacity
//             style={styles.addButton}
//             onPress={() => navigation.navigate("CreateExperienceCertificate")}
//           >
//             <Ionicons name="add" size={20} color="#fff" />
//             <Text style={styles.addButtonText}>Create</Text>
//           </TouchableOpacity>
//         </View>

//         {/* ─── Table Headers ──────────────────────────────────── */}
//         <View style={styles.tableHeader}>
//           <Text style={[styles.headerCell, styles.headerName]}>Staff Name</Text>
//           <Text style={[styles.headerCell, styles.headerDesignation]}>Designation</Text>
//           <Text style={[styles.headerCell, styles.headerSchool]}>School</Text>
//           <Text style={[styles.headerCell, styles.headerDate]}>Issued Date</Text>
//           <Text style={[styles.headerCell, styles.headerActions]}>Actions</Text>
//         </View>

//         {/* ─── List ───────────────────────────────────────────── */}
//         {filteredCertificates.length === 0 ? (
//           <View style={styles.emptyState}>
//             <Ionicons name="document-text-outline" size={48} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No experience certificates found</Text>
//           </View>
//         ) : (
//           <FlatList
//             data={paginated}
//             keyExtractor={(item) => String(item.certificate_id)}
//             renderItem={renderItem}
//             scrollEnabled={false}
//             showsVerticalScrollIndicator={false}
//           />
//         )}

//         {/* ─── Pagination ────────────────────────────────────── */}
//         {totalPagesCount > 1 && (
//           <View style={styles.pagination}>
//             <TouchableOpacity
//               style={[styles.pageBtn, page === 1 && styles.pageBtnDisabled]}
//               onPress={() => setPage(page - 1)}
//               disabled={page === 1}
//             >
//               <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
//             </TouchableOpacity>
//             <Text style={styles.pageText}>{page} / {totalPagesCount}</Text>
//             <TouchableOpacity
//               style={[styles.pageBtn, page === totalPagesCount && styles.pageBtnDisabled]}
//               onPress={() => setPage(page + 1)}
//               disabled={page === totalPagesCount}
//             >
//               <Ionicons name="chevron-forward" size={20} color={page === totalPagesCount ? "#CBD5E1" : "#0C1A22"} />
//             </TouchableOpacity>
//           </View>
//         )}
//       </ScrollView>

//       {/* ─── Delete Confirmation Modal ──────────────────────── */}
//       <Modal visible={deleteModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.confirmModal}>
//             <Ionicons name="trash" size={32} color="#C0381A" style={{ alignSelf: "center", marginBottom: 8 }} />
//             <Text style={styles.confirmTitle}>Delete Certificate</Text>
//             <Text style={styles.confirmMessage}>
//               Delete this experience certificate for{" "}
//               <Text style={{ fontWeight: "700" }}>{deleteTarget?.full_name}</Text>? This cannot be undone.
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
//   toolbar: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 12,
//     gap: 8,
//   },
//   searchContainer: {
//     flex: 1,
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     paddingHorizontal: 10,
//     height: 40,
//   },
//   searchInput: {
//     flex: 1,
//     fontSize: 14,
//     color: "#0C1A22",
//     paddingVertical: 4,
//     paddingHorizontal: 6,
//   },
//   addButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#0C1A22",
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderRadius: 8,
//     gap: 4,
//   },
//   addButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//     fontSize: 14,
//   },
//   tableHeader: {
//     flexDirection: "row",
//     backgroundColor: "#F8FAFC",
//     paddingVertical: 10,
//     paddingHorizontal: 10,
//     borderBottomWidth: 2,
//     borderBottomColor: "#E2E8F0",
//     marginBottom: 8,
//   },
//   headerCell: {
//     fontSize: 11,
//     fontWeight: "700",
//     color: "#64748B",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   headerName: { flex: 1.2 },
//   headerDesignation: { flex: 1 },
//   headerSchool: { flex: 1 },
//   headerDate: { flex: 0.7 },
//   headerActions: { flex: 0.9, textAlign: "right" },
//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     paddingVertical: 8,
//     marginBottom: 6,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   cardRow: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   cardCell: {
//     flex: 1.2,
//     paddingHorizontal: 2,
//   },
//   cardName: {
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   cardText: {
//     fontSize: 13,
//     color: "#475569",
//   },
//   cardActions: {
//     flex: 0.9,
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 6,
//   },
//   actionBtn: {
//     padding: 4,
//   },
//   emptyState: {
//     alignItems: "center",
//     paddingVertical: 60,
//   },
//   emptyTitle: {
//     fontSize: 16,
//     fontWeight: "600",
//     color: "#64748B",
//     marginTop: 12,
//   },
//   pagination: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     gap: 16,
//     paddingVertical: 12,
//     backgroundColor: "#fff",
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     marginTop: 12,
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
//   confirmModal: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 24,
//     width: width - 48,
//     alignItems: "center",
//   },
//   confirmTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 8,
//   },
//   confirmMessage: {
//     fontSize: 14,
//     color: "#475569",
//     textAlign: "center",
//     lineHeight: 22,
//     marginBottom: 16,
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

// ==============


// // screens/ExperienceCertificateScreen.js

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
//   StatusBar,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { API_URL } from "@env";
// import { SafeAreaView } from "react-native-safe-area-context";

// const { width } = Dimensions.get("window");
// const PAGE_SIZE = 10;

// // ─── Helpers ──────────────────────────────────────────────
// const formatDate = (dateStr) => {
//   if (!dateStr) return "—";
//   const d = new Date(dateStr);
//   return d.toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// };

// const getInitials = (name) => {
//   if (!name) return "?";
//   return name
//     .split(" ")
//     .map((n) => n[0])
//     .join("")
//     .toUpperCase()
//     .slice(0, 2);
// };

// // ─── Main Component ──────────────────────────────────────
// export default function ExperienceCertificateScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || 1;
  
//   // ─── State ──────────────────────────────────────────────
//   const [certificates, setCertificates] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [search, setSearch] = useState("");
//   const [page, setPage] = useState(1);

//   // Delete modal
//   const [deleteModalVisible, setDeleteModalVisible] = useState(false);
//   const [deleteTarget, setDeleteTarget] = useState(null);

//   // ─── Permissions ──────────────────────────────────────────
//   const [userRole, setUserRole] = useState("ADMIN");
//   const canDelete = ["ADMIN", "CLERK", "OFFICE_ADMIN"].includes(userRole);
//   const canEdit = canDelete;

//   // ─── Fetch Certificates ──────────────────────────────────
//   const fetchCertificates = useCallback(async () => {
//     setLoading(true);
//     try {
//       const url = `${API_URL}/experience-certificates?school_id=${schoolId}`;
//       const response = await fetch(url);
//       if (!response.ok) throw new Error("Failed to fetch");
//       const data = await response.json();
//       setCertificates(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load certificates.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [schoolId]);

//   useEffect(() => {
//     fetchCertificates();
//   }, [fetchCertificates]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchCertificates();
//   };

//   // ─── Filter & Pagination ─────────────────────────────────
//   const filteredCertificates = useMemo(() => {
//     const q = search.toLowerCase();
//     return certificates.filter((c) => {
//       const name = (c.full_name || "").toLowerCase();
//       const designation = (c.designation || "").toLowerCase();
//       return !q || name.includes(q) || designation.includes(q);
//     });
//   }, [certificates, search]);

//   const totalPages = Math.ceil(filteredCertificates.length / PAGE_SIZE);
//   const paginated = filteredCertificates.slice(
//     (page - 1) * PAGE_SIZE,
//     page * PAGE_SIZE
//   );

//   useEffect(() => {
//     setPage(1);
//   }, [search]);

//   // ─── Delete ──────────────────────────────────────────────
//   const handleDelete = async () => {
//     if (!deleteTarget) return;
//     try {
//       const response = await fetch(`${API_URL}/experience-certificates/${deleteTarget.certificate_id}`, {
//         method: "DELETE",
//       });
//       if (!response.ok) throw new Error("Delete failed");
//       Alert.alert("Success", "Certificate deleted successfully.");
//       setDeleteModalVisible(false);
//       setDeleteTarget(null);
//       fetchCertificates();
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete certificate.");
//     }
//   };

//   // ─── Print Handler ──────────────────────────────────────
//   const handlePrint = (certId) => {
//     Alert.alert(
//       "Print Certificate",
//       `Print certificate for ${certId}`,
//       [
//         { text: "Cancel", style: "cancel" },
//         { 
//           text: "Print", 
//           onPress: () => {
//             navigation.navigate("ViewExperienceCertificate", { 
//               certId, 
//               print: true 
//             });
//           }
//         }
//       ]
//     );
//   };

//   // ─── Render Item ──────────────────────────────────────────
//   const renderItem = ({ item: cert, index }) => {
//     const isLast = index === paginated.length - 1;
    
//     return (
//       <View style={[styles.card, isLast && styles.cardLast]}>
//         <View style={styles.cardRow}>
//           <View style={[styles.cardCell, styles.cellName]}>
//             <Text style={styles.cardName} numberOfLines={1}>
//               {cert.full_name || "—"}
//             </Text>
//           </View>
//           <View style={[styles.cardCell, styles.cellDesignation]}>
//             <Text style={styles.cardText} numberOfLines={1}>
//               {cert.designation || "—"}
//             </Text>
//           </View>
//           <View style={[styles.cardCell, styles.cellSchool]}>
//             <Text style={styles.cardText} numberOfLines={1}>
//               {cert.school_name || "—"}
//             </Text>
//           </View>
//           <View style={[styles.cardCell, styles.cellDate]}>
//             <Text style={styles.cardText}>
//               {formatDate(cert.issued_date)}
//             </Text>
//           </View>
//           <View style={[styles.cardCell, styles.cellActions]}>
//             <TouchableOpacity
//               style={[styles.actionBtn, styles.actionView]}
//               onPress={() => navigation.navigate("ViewExperienceCertificate", { 
//                 certId: cert.certificate_id 
//               })}
//             >
//               <Ionicons name="eye-outline" size={16} color="#3A95AF" />
//             </TouchableOpacity>
//             <TouchableOpacity
//               style={[styles.actionBtn, styles.actionPrint]}
//               onPress={() => handlePrint(cert.certificate_id)}
//             >
//               <Ionicons name="print-outline" size={16} color="#1B3A50" />
//             </TouchableOpacity>
//             <TouchableOpacity
//               style={[styles.actionBtn, styles.actionEdit]}
//               onPress={() => navigation.navigate("EditExperienceCertificate", { 
//                 certId: cert.certificate_id 
//               })}
//             >
//               <Ionicons name="create-outline" size={16} color="#8B6914" />
//             </TouchableOpacity>
//             {canDelete && (
//               <TouchableOpacity
//                 style={[styles.actionBtn, styles.actionDelete]}
//                 onPress={() => {
//                   setDeleteTarget(cert);
//                   setDeleteModalVisible(true);
//                 }}
//               >
//                 <Ionicons name="trash-outline" size={16} color="#C0381A" />
//               </TouchableOpacity>
//             )}
//           </View>
//         </View>
//       </View>
//     );
//   };

//   // ─── Render ──────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0C1A22" />
//         <Text style={styles.loadingText}>Loading certificates...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />

//       <FlatList
//         contentContainerStyle={styles.scrollContent}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         showsVerticalScrollIndicator={false}
//         ListHeaderComponent={
//           <>
//             {/* ─── Header ──────────────────────────────────────────── */}
//             <View style={styles.header}>
//               <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//                 <Ionicons name="arrow-back" size={26} color="#111827" />
//               </TouchableOpacity>
//               <View style={styles.headerIcon}>
//                 <Ionicons name="briefcase" size={22} color="#fff" />
//               </View>
//               <View style={styles.headerText}>
//                 <Text style={styles.headerTitle}>Experience Certificates</Text>
//                 <Text style={styles.headerSub}>
//                   {filteredCertificates.length} certificate{filteredCertificates.length !== 1 ? "s" : ""}
//                 </Text>
//               </View>
//             </View>

//             {/* ─── Search & Add ───────────────────────────────────── */}
//             <View style={styles.toolbar}>
//               <View style={styles.searchContainer}>
//                 <Ionicons name="search" size={18} color="#94A3B8" />
//                 <TextInput
//                   style={styles.searchInput}
//                   placeholder="Search…"
//                   value={search}
//                   onChangeText={setSearch}
//                   placeholderTextColor="#94A3B8"
//                 />
//               </View>
//               <TouchableOpacity
//                 style={styles.addButton}
//                 onPress={() => navigation.navigate("CreateExperienceCertificate")}
//               >
//                 <Ionicons name="add" size={20} color="#fff" />
//                 <Text style={styles.addButtonText}>Create</Text>
//               </TouchableOpacity>
//             </View>

//             {/* ─── Table Headers ──────────────────────────────────── */}
//             <View style={styles.tableHeader}>
//               <Text style={[styles.headerCell, styles.headerName]}>Staff Name</Text>
//               <Text style={[styles.headerCell, styles.headerDesignation]}>Designation</Text>
//               <Text style={[styles.headerCell, styles.headerSchool]}>School</Text>
//               <Text style={[styles.headerCell, styles.headerDate]}>Issued Date</Text>
//               <Text style={[styles.headerCell, styles.headerActions]}>Actions</Text>
//             </View>
//           </>
//         }
//         data={paginated}
//         keyExtractor={(item) => String(item.certificate_id)}
//         renderItem={renderItem}
//         ListEmptyComponent={
//           <View style={styles.emptyState}>
//             <Ionicons name="document-text-outline" size={48} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No experience certificates found</Text>
//           </View>
//         }
//         ListFooterComponent={
//           totalPages > 1 ? (
//             <View style={styles.pagination}>
//               <TouchableOpacity
//                 style={[styles.pageBtn, page === 1 && styles.pageBtnDisabled]}
//                 onPress={() => setPage(page - 1)}
//                 disabled={page === 1}
//               >
//                 <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
//               </TouchableOpacity>
//               <Text style={styles.pageText}>{page} / {totalPages}</Text>
//               <TouchableOpacity
//                 style={[styles.pageBtn, page === totalPages && styles.pageBtnDisabled]}
//                 onPress={() => setPage(page + 1)}
//                 disabled={page === totalPages}
//               >
//                 <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
//               </TouchableOpacity>
//             </View>
//           ) : null
//         }
//       />

//       {/* ─── Delete Confirmation Modal ──────────────────────── */}
//       <Modal visible={deleteModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.confirmModal}>
//             <Ionicons name="trash" size={32} color="#C0381A" style={{ alignSelf: "center", marginBottom: 8 }} />
//             <Text style={styles.confirmTitle}>Delete Certificate</Text>
//             <Text style={styles.confirmMessage}>
//               Delete this experience certificate for{" "}
//               <Text style={{ fontWeight: "700" }}>{deleteTarget?.full_name}</Text>? This cannot be undone.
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
//     backgroundColor: "#f4f7fb",
//   },
//   center: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     paddingHorizontal: 20,
//   },
//   loadingText: {
//     marginTop: 16,
//     color: "#6b7280",
//     fontSize: 14,
//   },
//   scrollContent: {
//     padding: 16,
//     paddingBottom: 40,
//   },

//   // ─── Header ──────────────────────────────────────────────
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 16,
//   },
//   backButton: {
//     marginRight: 12,
//     padding: 4,
//   },
//   headerIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 12,
//     backgroundColor: "#0C1A22",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 12,
//   },
//   headerText: {
//     flex: 1,
//   },
//   headerTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   headerSub: {
//     fontSize: 13,
//     color: "#64748B",
//     marginTop: 2,
//   },

//   // ─── Toolbar ──────────────────────────────────────────────
//   toolbar: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 12,
//     gap: 8,
//   },
//   searchContainer: {
//     flex: 1,
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     paddingHorizontal: 10,
//     height: 40,
//   },
//   searchInput: {
//     flex: 1,
//     fontSize: 14,
//     color: "#0C1A22",
//     paddingVertical: 4,
//     paddingHorizontal: 6,
//   },
//   addButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#0C1A22",
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderRadius: 8,
//     gap: 4,
//   },
//   addButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//     fontSize: 13,
//   },

//   // ─── Table Header ─────────────────────────────────────────
//   tableHeader: {
//     flexDirection: "row",
//     backgroundColor: "#F8FAFC",
//     paddingVertical: 10,
//     paddingHorizontal: 10,
//     borderBottomWidth: 2,
//     borderBottomColor: "#E2E8F0",
//     marginBottom: 8,
//     borderRadius: 8,
//     borderTopWidth: 1,
//     borderTopColor: "#E2E8F0",
//   },
//   headerCell: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#64748B",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   headerName: { flex: 1.2 },
//   headerDesignation: { flex: 1 },
//   headerSchool: { flex: 1 },
//   headerDate: { flex: 0.7 },
//   headerActions: { flex: 0.9, textAlign: "right" },

//   // ─── Card ──────────────────────────────────────────────────
//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     paddingVertical: 8,
//     marginBottom: 6,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   cardLast: {
//     marginBottom: 0,
//   },
//   cardRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     minHeight: 40,
//   },
//   cardCell: {
//     paddingHorizontal: 2,
//     justifyContent: "center",
//   },
//   cellName: { flex: 1.2 },
//   cellDesignation: { flex: 1 },
//   cellSchool: { flex: 1 },
//   cellDate: { flex: 0.7 },
//   cellActions: { 
//     flex: 0.9, 
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     alignItems: "center",
//     gap: 4,
//   },
//   cardName: {
//     fontSize: 13,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   cardText: {
//     fontSize: 12,
//     color: "#475569",
//   },

//   // ─── Action Buttons ──────────────────────────────────────
//   actionBtn: {
//     width: 28,
//     height: 28,
//     borderRadius: 6,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   actionView: {
//     backgroundColor: "rgba(91,184,212,0.12)",
//   },
//   actionPrint: {
//     backgroundColor: "rgba(27,58,80,0.08)",
//   },
//   actionEdit: {
//     backgroundColor: "rgba(201,168,76,0.12)",
//   },
//   actionDelete: {
//     backgroundColor: "rgba(192,56,26,0.09)",
//   },

//   // ─── Empty State ──────────────────────────────────────────
//   emptyState: {
//     alignItems: "center",
//     paddingVertical: 60,
//   },
//   emptyTitle: {
//     fontSize: 16,
//     fontWeight: "600",
//     color: "#64748B",
//     marginTop: 12,
//   },

//   // ─── Pagination ──────────────────────────────────────────
//   pagination: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     gap: 16,
//     paddingVertical: 12,
//     backgroundColor: "#fff",
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     marginTop: 12,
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
//   confirmModal: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 24,
//     width: width - 48,
//     alignItems: "center",
//   },
//   confirmTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 8,
//   },
//   confirmMessage: {
//     fontSize: 14,
//     color: "#475569",
//     textAlign: "center",
//     lineHeight: 22,
//     marginBottom: 16,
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


// =============


// screens/ExperienceCertificateScreen.js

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
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { API_URL } from "@env";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const PAGE_SIZE = 10;

// ─── Helpers ──────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

// ─── Main Component ──────────────────────────────────────
export default function ExperienceCertificateScreen({ navigation, route }) {
  const schoolId = route.params?.schoolId || 1;

  // ─── State ──────────────────────────────────────────────
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  // Delete modal
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // ─── Permissions ──────────────────────────────────────────
  const [userRole, setUserRole] = useState("ADMIN");
  const canDelete = ["ADMIN", "CLERK", "OFFICE_ADMIN"].includes(userRole);
  const canEdit = canDelete;

  // ─── Fetch Certificates ──────────────────────────────────
  const fetchCertificates = useCallback(async () => {
    setLoading(true);
    try {
      const url = `${API_URL}/experience-certificates?school_id=${schoolId}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch");
      const data = await response.json();
      setCertificates(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("Error", "Failed to load certificates.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [schoolId]);

  useEffect(() => {
    fetchCertificates();
  }, [fetchCertificates]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchCertificates();
  };

  // ─── Filter & Pagination ─────────────────────────────────
  const filteredCertificates = useMemo(() => {
    const q = search.toLowerCase();
    return certificates.filter((c) => {
      const name = (c.full_name || "").toLowerCase();
      const designation = (c.designation || "").toLowerCase();
      return !q || name.includes(q) || designation.includes(q);
    });
  }, [certificates, search]);

  const totalPages = Math.ceil(filteredCertificates.length / PAGE_SIZE);
  const paginated = filteredCertificates.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  useEffect(() => {
    setPage(1);
  }, [search]);

  // ─── Delete ──────────────────────────────────────────────
  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const response = await fetch(`${API_URL}/experience-certificates/${deleteTarget.certificate_id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Delete failed");
      Alert.alert("Success", "Certificate deleted successfully.");
      setDeleteModalVisible(false);
      setDeleteTarget(null);
      fetchCertificates();
    } catch (error) {
      Alert.alert("Error", "Failed to delete certificate.");
    }
  };

  // ─── Print Handler ──────────────────────────────────────
  const handlePrint = (certId) => {
    Alert.alert(
      "Print Certificate",
      "Generate PDF for printing?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Print",
          onPress: () => {
            navigation.navigate("ViewExperienceCertificate", {
              certId,
              print: true,
            });
          },
        },
      ]
    );
  };

  // ─── Render Item ──────────────────────────────────────────
  const renderItem = ({ item: cert }) => {
    return (
      <View style={styles.card}>
        {/* Top Row: Name and Designation */}
        <View style={styles.cardTopRow}>
          <View style={styles.cardAvatar}>
            <Text style={styles.cardAvatarText}>{getInitials(cert.full_name)}</Text>
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardName} numberOfLines={1}>
              {cert.full_name || "—"}
            </Text>
            <Text style={styles.cardDesignation} numberOfLines={1}>
              {cert.designation || "—"}
            </Text>
          </View>
          <View style={styles.cardDate}>
            <Text style={styles.cardDateLabel}>Issued</Text>
            <Text style={styles.cardDateValue}>{formatDate(cert.issued_date)}</Text>
          </View>
        </View>

        {/* Bottom Row: School and Actions */}
        <View style={styles.cardBottomRow}>
          <View style={styles.cardSchool}>
            <Ionicons name="school-outline" size={14} color="#64748B" />
            <Text style={styles.cardSchoolText} numberOfLines={1}>
              {cert.school_name || "—"}
            </Text>
          </View>
          <View style={styles.cardActions}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.actionView]}
              onPress={() =>
                navigation.navigate("ViewExperienceCertificate", {
                  certId: cert.certificate_id,
                })
              }
            >
              <Ionicons name="eye-outline" size={16} color="#3A95AF" />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.actionPrint]}
              onPress={() => handlePrint(cert.certificate_id)}
            >
              <Ionicons name="print-outline" size={16} color="#1B3A50" />
            </TouchableOpacity>
            {canEdit && (
              <TouchableOpacity
                style={[styles.actionBtn, styles.actionEdit]}
                onPress={() =>
                  navigation.navigate("EditExperienceCertificate", {
                    certId: cert.certificate_id,
                  })
                }
              >
                <Ionicons name="create-outline" size={16} color="#8B6914" />
              </TouchableOpacity>
            )}
            {canDelete && (
              <TouchableOpacity
                style={[styles.actionBtn, styles.actionDelete]}
                onPress={() => {
                  setDeleteTarget(cert);
                  setDeleteModalVisible(true);
                }}
              >
                <Ionicons name="trash-outline" size={16} color="#C0381A" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  };

  // ─── Render ──────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={styles.loadingText}>Loading certificates...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />

      <FlatList
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* ─── Header ──────────────────────────────────────────── */}
            <View style={styles.header}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                <Ionicons name="arrow-back" size={24} color="#111827" />
              </TouchableOpacity>
              <View style={styles.headerIcon}>
                <Ionicons name="briefcase" size={20} color="#fff" />
              </View>
              <View style={styles.headerText}>
                <Text style={styles.headerTitle}>Experience Certificates</Text>
                <Text style={styles.headerSub}>
                  {filteredCertificates.length} certificate{filteredCertificates.length !== 1 ? "s" : ""}
                </Text>
              </View>
            </View>

            {/* ─── Search & Add ───────────────────────────────────── */}
            <View style={styles.toolbar}>
              <View style={styles.searchContainer}>
                <Ionicons name="search" size={18} color="#94A3B8" />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search by name or designation..."
                  value={search}
                  onChangeText={setSearch}
                  placeholderTextColor="#94A3B8"
                />
              </View>
              <TouchableOpacity
                style={styles.addButton}
                onPress={() => navigation.navigate("CreateExperienceCertificate")}
              >
                <Ionicons name="add" size={18} color="#fff" />
                <Text style={styles.addButtonText}>Create</Text>
              </TouchableOpacity>
            </View>
          </>
        }
        data={paginated}
        keyExtractor={(item) => String(item.certificate_id)}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No experience certificates found</Text>
            <Text style={styles.emptySub}>
              {search ? "Try adjusting your search" : "Create your first certificate"}
            </Text>
          </View>
        }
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

      {/* ─── Delete Confirmation Modal ──────────────────────── */}
      <Modal visible={deleteModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.confirmModal}>
            <View style={styles.deleteIconContainer}>
              <Ionicons name="trash" size={32} color="#C0381A" />
            </View>
            <Text style={styles.confirmTitle}>Delete Certificate</Text>
            <Text style={styles.confirmMessage}>
              Delete this experience certificate for{" "}
              <Text style={{ fontWeight: "700" }}>{deleteTarget?.full_name}</Text>? This cannot be undone.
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
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 40,
  },

  // ─── Header ──────────────────────────────────────────────
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  backButton: {
    marginRight: 10,
    padding: 4,
  },
  headerIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#0C1A22",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
  },
  headerSub: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 1,
  },

  // ─── Toolbar ──────────────────────────────────────────────
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
    gap: 8,
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 10,
    height: 38,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: "#0C1A22",
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0C1A22",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    gap: 4,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 12,
  },

  // ─── Card ──────────────────────────────────────────────────
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOpacity: 0.02,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  cardTopRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  cardAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#5BB8D4",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  cardAvatarText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  cardInfo: {
    flex: 1,
  },
  cardName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0C1A22",
  },
  cardDesignation: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 1,
  },
  cardDate: {
    alignItems: "flex-end",
    flexShrink: 0,
  },
  cardDateLabel: {
    fontSize: 9,
    color: "#94A3B8",
    textTransform: "uppercase",
    fontWeight: "600",
  },
  cardDateValue: {
    fontSize: 12,
    fontWeight: "600",
    color: "#0C1A22",
  },

  cardBottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 8,
  },
  cardSchool: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 6,
    gap: 4,
  },
  cardSchoolText: {
    fontSize: 11,
    color: "#64748B",
    flex: 1,
  },
  cardActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },

  // ─── Action Buttons ──────────────────────────────────────
  actionBtn: {
    width: 30,
    height: 30,
    borderRadius: 7,
    justifyContent: "center",
    alignItems: "center",
  },
  actionView: {
    backgroundColor: "rgba(91,184,212,0.12)",
  },
  actionPrint: {
    backgroundColor: "rgba(27,58,80,0.08)",
  },
  actionEdit: {
    backgroundColor: "rgba(201,168,76,0.12)",
  },
  actionDelete: {
    backgroundColor: "rgba(192,56,26,0.09)",
  },

  // ─── Empty State ──────────────────────────────────────────
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0C1A22",
    marginTop: 12,
  },
  emptySub: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 4,
  },

  // ─── Pagination ──────────────────────────────────────────
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginTop: 12,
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
  deleteIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(192,56,26,0.10)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  confirmModal: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: width - 48,
    alignItems: "center",
  },
  confirmTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 8,
  },
  confirmMessage: {
    fontSize: 14,
    color: "#475569",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 16,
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