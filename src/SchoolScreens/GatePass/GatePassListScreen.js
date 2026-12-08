// // screens/GatePass/GatePassScreen.js

// import React, { useState, useEffect, useCallback, useMemo, useContext } from "react";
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
// import { Ionicons } from "@expo/vector-icons";
// import DateTimePicker from "@react-native-community/datetimepicker";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { AuthContext } from "../../context/AuthContext";
// import { API_URL } from "@env";

// const { width } = Dimensions.get("window");
// const PAGE_SIZE = 6;

// // ─── Helpers ──────────────────────────────────────────────
// const getLocalDateString = () => {
//   const now = new Date();
//   const year = now.getFullYear();
//   const month = String(now.getMonth() + 1).padStart(2, "0");
//   const day = String(now.getDate()).padStart(2, "0");
//   return `${year}-${month}-${day}`;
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

// const formatTime = (dateStr) => {
//   if (!dateStr) return "";
//   const d = new Date(dateStr);
//   // IST offset
//   const istOffset = 5.5 * 60 * 60 * 1000;
//   const istDate = new Date(d.getTime() + istOffset);
//   return istDate.toLocaleTimeString("en-IN", {
//     hour: "2-digit",
//     minute: "2-digit",
//     hour12: true,
//   });
// };

// const getInitials = (firstName, lastName) => {
//   if (!firstName) return "?";
//   return (firstName[0] + (lastName ? lastName[0] : "")).toUpperCase();
// };

// const getStatusColor = (status) => {
//   if (status === "Verified") return "#2E7D60";
//   return "#E65100";
// };

// const getStatusBg = (status) => {
//   if (status === "Verified") return "#E8F5E9";
//   return "#FFF3E0";
// };

// // ─── Main Component ──────────────────────────────────────
// export default function GatePassListScreen({ navigation, route }) {
//   const { userData } = useContext(AuthContext);
//   const role = userData?.role || "ADMIN";
//   const isGuard = role === "GUARD";
//   const isStudent = role === "STUDENT";
//   const schoolId = route.params?.schoolId || userData?.school_id || 1;

//   // ─── State ──────────────────────────────────────────────
//   const [gatePasses, setGatePasses] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [selectedDate, setSelectedDate] = useState(getLocalDateString());
//   const [page, setPage] = useState(1);

//   // Modal states
//   const [viewModalVisible, setViewModalVisible] = useState(false);
//   const [selectedPass, setSelectedPass] = useState(null);
//   const [verifyModalVisible, setVerifyModalVisible] = useState(false);
//   const [verifyData, setVerifyData] = useState({ id: "", code: "", currentStatus: "" });
//   const [submitting, setSubmitting] = useState(false);

//   // Date picker
//   const [showDatePicker, setShowDatePicker] = useState(false);

//   // ─── Fetch Gate Passes ──────────────────────────────────
//   const fetchGatePasses = useCallback(async () => {
//     setLoading(true);
//     try {
//       const params = new URLSearchParams();
//       if (!isStudent) {
//         params.append("date", selectedDate);
//         if (!isGuard) {
//           params.append("school_id", schoolId);
//         }
//       }
//       const url = `${API_URL}/gate-passes?${params.toString()}`;
//       const response = await fetch(url);
//       const data = await response.json();
//       setGatePasses(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to fetch gate passes.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [isGuard, isStudent, schoolId, selectedDate]);

//   useEffect(() => {
//     fetchGatePasses();
//     const today = getLocalDateString();
//     if (selectedDate === today) {
//       const interval = setInterval(fetchGatePasses, 30000);
//       return () => clearInterval(interval);
//     }
//   }, [fetchGatePasses, selectedDate]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchGatePasses();
//   };

//   // ─── Filter and Paginate ────────────────────────────────
//   const filteredPasses = useMemo(() => {
//     const q = searchQuery.toLowerCase();
//     return gatePasses.filter(
//       (gp) =>
//         (gp.first_name || "").toLowerCase().includes(q) ||
//         (gp.last_name || "").toLowerCase().includes(q) ||
//         (gp.admission_number || "").toLowerCase().includes(q) ||
//         (gp.pass_number || "").toLowerCase().includes(q)
//     );
//   }, [gatePasses, searchQuery]);

//   const pageCount = Math.max(1, Math.ceil(filteredPasses.length / PAGE_SIZE));
//   const paginatedPasses = filteredPasses.slice(
//     (page - 1) * PAGE_SIZE,
//     page * PAGE_SIZE
//   );

//   useEffect(() => {
//     setPage(1);
//   }, [searchQuery, selectedDate]);

//   useEffect(() => {
//     if (page > pageCount) setPage(pageCount);
//   }, [page, pageCount]);

//   // ─── Handlers ─────────────────────────────────────────────
//   const handleView = (pass) => {
//     setSelectedPass(pass);
//     setViewModalVisible(true);
//   };

//   const handleVerify = async () => {
//     if (!verifyData.code || verifyData.code.length < 6) {
//       Alert.alert("Validation", "Please enter the 6-digit pass number.");
//       return;
//     }
//     setSubmitting(true);
//     try {
//       const payload = {
//         gate_pass_id: verifyData.id,
//         pass_number: verifyData.code.toUpperCase(),
//       };
//       const response = await fetch(`${API_URL}/gate-passes/verify`, {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Invalid pass number");
//       Alert.alert(
//         "Success",
//         verifyData.currentStatus === "Verified"
//           ? "Status reverted to Not Verified"
//           : "Gate pass verified successfully."
//       );
//       setVerifyModalVisible(false);
//       setVerifyData({ id: "", code: "", currentStatus: "" });
//       fetchGatePasses();
//     } catch (error) {
//       Alert.alert("Error", "Invalid gate pass number.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   // ─── Render Stats ─────────────────────────────────────────
//   const total = gatePasses.length;
//   const verified = gatePasses.filter((gp) => gp.status === "Verified").length;
//   const pending = gatePasses.filter((gp) => gp.status === "Not Verified").length;

//   // ─── Render Item ──────────────────────────────────────────
//   const renderItem = ({ item: gp }) => {
//     const isVerified = gp.status === "Verified";
//     const statusColor = getStatusColor(gp.status);
//     const statusBg = getStatusBg(gp.status);

//     return (
//       <TouchableOpacity
//         style={styles.card}
//         onPress={() => handleView(gp)}
//         activeOpacity={0.7}
//       >
//         <View style={styles.cardHeader}>
//           <View style={styles.studentInfo}>
//             <Text style={styles.studentName}>
//               {gp.first_name} {gp.last_name}
//             </Text>
//             <Text style={styles.studentAdm}>Adm: {gp.admission_number}</Text>
//           </View>
//           <View style={[styles.statusChip, { backgroundColor: statusBg }]}>
//             <Text style={[styles.statusChipText, { color: statusColor }]}>
//               {gp.status}
//             </Text>
//           </View>
//         </View>

//         <View style={styles.cardBody}>
//           <View style={styles.detailRow}>
//             <Text style={styles.detailLabel}>Class/Section</Text>
//             <Text style={styles.detailValue}>
//               {gp.class_name || "N/A"} - {gp.section_name || "N/A"}
//             </Text>
//           </View>
//           <View style={styles.detailRow}>
//             <Text style={styles.detailLabel}>Reason</Text>
//             <Text style={styles.detailValue} numberOfLines={2}>
//               {gp.reason}
//             </Text>
//           </View>
//           <View style={styles.detailRow}>
//             <Text style={styles.detailLabel}>Issued At</Text>
//             <Text style={styles.detailValue}>
//               {formatTime(gp.created_at)} by {gp.created_by_name}
//             </Text>
//           </View>
//         </View>

//         <View style={styles.cardActions}>
//           {isGuard && gp.status !== "Verified" && (
//             <TouchableOpacity
//               style={styles.verifyButton}
//               onPress={() => {
//                 setVerifyData({
//                   id: gp.gate_pass_id,
//                   code: "",
//                   currentStatus: gp.status,
//                 });
//                 setVerifyModalVisible(true);
//               }}
//             >
//               <Ionicons name="checkmark-circle-outline" size={16} color="#fff" />
//               <Text style={styles.verifyButtonText}>Verify</Text>
//             </TouchableOpacity>
//           )}
//           <TouchableOpacity
//             style={styles.viewButton}
//             onPress={() => handleView(gp)}
//           >
//             <Ionicons name="eye-outline" size={16} color="#1a237e" />
//             <Text style={styles.viewButtonText}>View</Text>
//           </TouchableOpacity>
//         </View>
//       </TouchableOpacity>
//     );
//   };

//   // ─── Render ──────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#1a237e" />
//         <Text style={styles.loadingText}>Loading gate passes...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />

//       <ScrollView
//         contentContainerStyle={styles.scrollContent}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         showsVerticalScrollIndicator={false}
//       >
//         {/* ─── Header ──────────────────────────────────────────── */}
//         <View style={styles.header}>
//           <View style={styles.headerLeft}>
//             <TouchableOpacity
//             //   onPress={() => navigation.openDrawer()}
//               onPress={() => navigation.goBack()}
//               style={styles.menuButton}
//             >
//               <Ionicons name="arrow-back-outline" size={28} color="#0C1A22" />
//             </TouchableOpacity>
//             <View>
//               <Text style={styles.headerTitle}>Gate Pass Module</Text>
//               <Text style={styles.headerSub}>
//                 {isGuard
//                   ? "Security Desk • Monitor and verify student entries/exits"
//                   : "Administrative Desk • Issue and manage student gate passes"}
//               </Text>
//             </View>
//           </View>
//           <TouchableOpacity style={styles.refreshButton} onPress={fetchGatePasses}>
//             <Ionicons name="refresh-outline" size={22} color="#0C1A22" />
//           </TouchableOpacity>
//         </View>

//         {/* ─── Search & Date ──────────────────────────────────── */}
//         <View style={styles.filtersContainer}>
//           <View style={styles.searchContainer}>
//             <Ionicons name="search" size={18} color="#94A3B8" />
//             <TextInput
//               style={styles.searchInput}
//               placeholder="Search by student name, admission number, or pass code..."
//               value={searchQuery}
//               onChangeText={setSearchQuery}
//               placeholderTextColor="#94A3B8"
//             />
//           </View>
//           <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
//             <Ionicons name="calendar-outline" size={18} color="#64748B" />
//             <Text style={styles.dateText}>{selectedDate}</Text>
//           </TouchableOpacity>
//           {showDatePicker && (
//             <DateTimePicker
//               value={new Date(selectedDate)}
//               mode="date"
//               display="default"
//               onChange={(event, date) => {
//                 setShowDatePicker(false);
//                 if (date) {
//                   const dateStr = date.toISOString().split("T")[0];
//                   setSelectedDate(dateStr);
//                 }
//               }}
//             />
//           )}
//         </View>

//         {/* ─── Stats ───────────────────────────────────────────── */}
//         <View style={styles.statsRow}>
//           <View style={styles.statItem}>
//             <Text style={styles.statLabel}>TOTAL</Text>
//             <Text style={styles.statValue}>{total}</Text>
//           </View>
//           <View style={styles.statItem}>
//             <Text style={styles.statLabel}>VERIFIED</Text>
//             <Text style={[styles.statValue, { color: "#2E7D60" }]}>{verified}</Text>
//           </View>
//           <View style={styles.statItem}>
//             <Text style={styles.statLabel}>PENDING</Text>
//             <Text style={[styles.statValue, { color: "#E65100" }]}>{pending}</Text>
//           </View>
//         </View>

//         {/* ─── List ────────────────────────────────────────────── */}
//         {filteredPasses.length === 0 ? (
//           <View style={styles.emptyState}>
//             <Ionicons name="time-outline" size={48} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No gate passes found for this date</Text>
//           </View>
//         ) : (
//           <FlatList
//             data={paginatedPasses}
//             keyExtractor={(item) => String(item.gate_pass_id)}
//             renderItem={renderItem}
//             scrollEnabled={false}
//             contentContainerStyle={styles.listContent}
//           />
//         )}

//         {/* ─── Pagination ──────────────────────────────────────── */}
//         {!loading && pageCount > 1 && (
//           <View style={styles.pagination}>
//             <TouchableOpacity
//               style={[styles.pageBtn, page === 1 && styles.pageBtnDisabled]}
//               onPress={() => setPage(page - 1)}
//               disabled={page === 1}
//             >
//               <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
//             </TouchableOpacity>
//             <Text style={styles.pageText}>{page} / {pageCount}</Text>
//             <TouchableOpacity
//               style={[styles.pageBtn, page === pageCount && styles.pageBtnDisabled]}
//               onPress={() => setPage(page + 1)}
//               disabled={page === pageCount}
//             >
//               <Ionicons name="chevron-forward" size={20} color={page === pageCount ? "#CBD5E1" : "#0C1A22"} />
//             </TouchableOpacity>
//           </View>
//         )}
//       </ScrollView>

//       {/* ─── View Details Modal ─────────────────────────────────── */}
//       <Modal
//         visible={viewModalVisible}
//         transparent
//         animationType="fade"
//         onRequestClose={() => setViewModalVisible(false)}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <View style={styles.modalHeader}>
//               <Text style={styles.modalTitle}>Gate Pass Details</Text>
//               <View style={[styles.statusChip, { backgroundColor: getStatusBg(selectedPass?.status) }]}>
//                 <Text style={[styles.statusChipText, { color: getStatusColor(selectedPass?.status) }]}>
//                   {selectedPass?.status}
//                 </Text>
//               </View>
//             </View>

//             {selectedPass && (
//               <ScrollView showsVerticalScrollIndicator={false}>
//                 <View style={styles.detailRow}>
//                   <Text style={styles.detailLabel}>Pass Number</Text>
//                   <Text style={styles.detailValue}>{selectedPass.pass_number}</Text>
//                 </View>
//                 <View style={styles.detailRow}>
//                   <Text style={styles.detailLabel}>Date</Text>
//                   <Text style={styles.detailValue}>{formatDate(selectedPass.gate_pass_date)}</Text>
//                 </View>
//                 <View style={styles.divider} />
//                 <View style={styles.detailRow}>
//                   <Text style={styles.detailLabel}>Student Name</Text>
//                   <Text style={styles.detailValue}>{selectedPass.first_name} {selectedPass.last_name}</Text>
//                 </View>
//                 <View style={styles.detailRow}>
//                   <Text style={styles.detailLabel}>Admission Number</Text>
//                   <Text style={styles.detailValue}>{selectedPass.admission_number}</Text>
//                 </View>
//                 <View style={styles.detailRow}>
//                   <Text style={styles.detailLabel}>Class & Section</Text>
//                   <Text style={styles.detailValue}>{selectedPass.class_name} - {selectedPass.section_name}</Text>
//                 </View>
//                 <View style={styles.divider} />
//                 <View style={styles.detailRow}>
//                   <Text style={styles.detailLabel}>Reason</Text>
//                   <Text style={[styles.detailValue, { fontStyle: "italic" }]}>{selectedPass.reason}</Text>
//                 </View>
//                 <View style={styles.divider} />
//                 <View style={styles.detailRow}>
//                   <Text style={styles.detailLabel}>Issued By</Text>
//                   <Text style={styles.detailValue}>{selectedPass.created_by_name}</Text>
//                 </View>
//                 <View style={styles.detailRow}>
//                   <Text style={styles.detailLabel}>Issued At</Text>
//                   <Text style={styles.detailValue}>{formatTime(selectedPass.created_at)}</Text>
//                 </View>
//               </ScrollView>
//             )}

//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => setViewModalVisible(false)}
//               >
//                 <Text style={styles.cancelButtonText}>Close</Text>
//               </TouchableOpacity>
//               {isGuard && selectedPass?.status !== "Verified" && (
//                 <TouchableOpacity
//                   style={[styles.modalButton, styles.verifyButton]}
//                   onPress={() => {
//                     setViewModalVisible(false);
//                     setVerifyData({
//                       id: selectedPass.gate_pass_id,
//                       code: "",
//                       currentStatus: selectedPass.status,
//                     });
//                     setVerifyModalVisible(true);
//                   }}
//                 >
//                   <Text style={styles.verifyButtonText}>Verify Now</Text>
//                 </TouchableOpacity>
//               )}
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Verify Modal ───────────────────────────────────────── */}
//       <Modal
//         visible={verifyModalVisible}
//         transparent
//         animationType="fade"
//         onRequestClose={() => setVerifyModalVisible(false)}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={styles.verifyModal}>
//             <Text style={styles.modalTitle}>Pass Verification</Text>
//             <View style={styles.verifyIconContainer}>
//               <Ionicons name="ticket-outline" size={48} color="#1a237e" opacity={0.2} />
//             </View>
//             <Text style={styles.verifyDesc}>
//               Please enter the student's 6-digit gate pass number to verify their exit.
//             </Text>
//             <TextInput
//               style={styles.verifyInput}
//               placeholder="0 0 0 0 0 0"
//               value={verifyData.code}
//               onChangeText={(text) => setVerifyData({ ...verifyData, code: text.toUpperCase() })}
//               maxLength={6}
//               textAlign="center"
//               autoFocus
//             />
//             <TouchableOpacity
//               style={[
//                 styles.verifyConfirmBtn,
//                 (submitting || verifyData.code.length < 6) && styles.verifyConfirmBtnDisabled,
//               ]}
//               onPress={handleVerify}
//               disabled={submitting || verifyData.code.length < 6}
//             >
//               {submitting ? (
//                 <ActivityIndicator size="small" color="#fff" />
//               ) : (
//                 <Text style={styles.verifyConfirmText}>Confirm Verification</Text>
//               )}
//             </TouchableOpacity>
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
//     marginTop: 12,
//     color: "#64748B",
//     fontSize: 14,
//   },
//   scrollContent: {
//     paddingHorizontal: 16,
//     paddingTop: 12,
//     paddingBottom: 40,
//   },

//   // ─── Header ──────────────────────────────────────────────
//   header: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 16,
//   },
//   headerLeft: {
//     flexDirection: "row",
//     alignItems: "center",
//     flex: 1,
//   },
//   menuButton: {
//     marginRight: 12,
//     padding: 4,
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: "800",
//     color: "#1a237e",
//     letterSpacing: -0.5,
//   },
//   headerSub: {
//     fontSize: 12,
//     color: "#64748B",
//     marginTop: 2,
//   },
//   refreshButton: {
//     padding: 8,
//     backgroundColor: "#F1F5F9",
//     borderRadius: 8,
//   },

//   // ─── Filters ──────────────────────────────────────────────
//   filtersContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 8,
//     marginBottom: 14,
//     flexWrap: "wrap",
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
//     minWidth: 150,
//   },
//   searchInput: {
//     flex: 1,
//     fontSize: 14,
//     color: "#0C1A22",
//     paddingVertical: 4,
//     paddingHorizontal: 6,
//   },
//   dateButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     paddingHorizontal: 10,
//     height: 40,
//     gap: 6,
//   },
//   dateText: {
//     fontSize: 14,
//     color: "#0C1A22",
//   },

//   // ─── Stats ──────────────────────────────────────────────
//   statsRow: {
//     flexDirection: "row",
//     justifyContent: "space-around",
//     backgroundColor: "#fff",
//     paddingVertical: 12,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     marginBottom: 16,
//   },
//   statItem: {
//     alignItems: "center",
//   },
//   statLabel: {
//     fontSize: 11,
//     fontWeight: "700",
//     color: "#64748B",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   statValue: {
//     fontSize: 18,
//     fontWeight: "800",
//     color: "#0C1A22",
//   },

//   // ─── List ──────────────────────────────────────────────────
//   listContent: {
//     gap: 12,
//   },
//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 14,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     shadowColor: "#000",
//     shadowOpacity: 0.03,
//     shadowRadius: 4,
//     shadowOffset: { width: 0, height: 2 },
//     elevation: 1,
//   },
//   cardHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 6,
//   },
//   studentInfo: {
//     flex: 1,
//   },
//   studentName: {
//     fontSize: 15,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   studentAdm: {
//     fontSize: 12,
//     color: "#64748B",
//   },
//   statusChip: {
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     borderRadius: 12,
//   },
//   statusChipText: {
//     fontSize: 11,
//     fontWeight: "600",
//   },

//   cardBody: {
//     marginBottom: 8,
//   },
//   detailRow: {
//     flexDirection: "row",
//     marginBottom: 2,
//   },
//   detailLabel: {
//     width: 80,
//     fontSize: 13,
//     color: "#64748B",
//     fontWeight: "500",
//   },
//   detailValue: {
//     flex: 1,
//     fontSize: 13,
//     color: "#0C1A22",
//   },

//   cardActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     borderTopWidth: 1,
//     borderTopColor: "#F1F5F9",
//     paddingTop: 8,
//     gap: 8,
//   },
//   verifyButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#1a237e",
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 6,
//     gap: 4,
//   },
//   verifyButtonText: {
//     color: "#fff",
//     fontSize: 12,
//     fontWeight: "600",
//   },
//   viewButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "rgba(26,35,126,0.08)",
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 6,
//     gap: 4,
//   },
//   viewButtonText: {
//     color: "#1a237e",
//     fontSize: 12,
//     fontWeight: "600",
//   },

//   emptyState: {
//     alignItems: "center",
//     paddingVertical: 60,
//   },
//   emptyTitle: {
//     fontSize: 16,
//     fontWeight: "600",
//     color: "#64748B",
//     marginTop: 8,
//   },

//   // ─── Pagination ──────────────────────────────────────────
//   pagination: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     gap: 16,
//     paddingVertical: 12,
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

//   // ─── Modals ──────────────────────────────────────────────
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
//     padding: 20,
//     width: width - 32,
//     maxHeight: "85%",
//   },
//   modalHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 12,
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#1a237e",
//   },
//   divider: {
//     height: 1,
//     backgroundColor: "#E2E8F0",
//     marginVertical: 8,
//   },
//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 10,
//     marginTop: 16,
//   },
//   modalButton: {
//     paddingHorizontal: 16,
//     paddingVertical: 10,
//     borderRadius: 8,
//     minWidth: 70,
//     alignItems: "center",
//   },
//   cancelButton: {
//     backgroundColor: "#F1F5F9",
//   },
//   cancelButtonText: {
//     color: "#475569",
//     fontWeight: "600",
//   },

//   // ─── Verify Modal ─────────────────────────────────────────
//   verifyModal: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 24,
//     width: width - 48,
//     alignItems: "center",
//   },
//   verifyIconContainer: {
//     marginBottom: 12,
//   },
//   verifyDesc: {
//     fontSize: 14,
//     color: "#64748B",
//     textAlign: "center",
//     marginBottom: 16,
//     lineHeight: 20,
//   },
//   verifyInput: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 20,
//     letterSpacing: 4,
//     fontWeight: "bold",
//     textAlign: "center",
//     backgroundColor: "#fff",
//     color: "#0C1A22",
//     width: "100%",
//     marginBottom: 16,
//   },
//   verifyConfirmBtn: {
//     backgroundColor: "#1a237e",
//     paddingHorizontal: 20,
//     paddingVertical: 12,
//     borderRadius: 8,
//     width: "100%",
//     alignItems: "center",
//   },
//   verifyConfirmBtnDisabled: {
//     opacity: 0.5,
//   },
//   verifyConfirmText: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: 16,
//   },
// });

// ============ ui fixed code excel point =============


// screens/GatePass/GatePassScreen.js

import React, { useState, useEffect, useCallback, useMemo, useContext } from "react";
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
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");
const PAGE_SIZE = 6;

// ─── Helpers ──────────────────────────────────────────────
const getLocalDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// ─── FIX: Manual IST time formatting ──────────────────────
const formatTime = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return "";
  // IST offset: UTC + 5:30
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(d.getTime() + istOffset);
  const hours = istDate.getUTCHours();
  const minutes = istDate.getUTCMinutes();
  const ampm = hours >= 12 ? "pm" : "am";
  const hour12 = hours % 12 || 12;
  return `${hour12}:${String(minutes).padStart(2, "0")} ${ampm}`;
};

const getInitials = (firstName, lastName) => {
  if (!firstName) return "?";
  return (firstName[0] + (lastName ? lastName[0] : "")).toUpperCase();
};

const getStatusColor = (status) => {
  if (status === "Verified") return "#2E7D60";
  return "#E65100";
};

const getStatusBg = (status) => {
  if (status === "Verified") return "#E8F5E9";
  return "#FFF3E0";
};

// ─── Main Component ──────────────────────────────────────
export default function GatePassListScreen({ navigation, route }) {
  const { userData } = useContext(AuthContext);
  const role = userData?.role || "ADMIN";
  const isGuard = role === "GUARD";
  const isStudent = role === "STUDENT";
  const schoolId = route.params?.schoolId || userData?.school_id || 1;

  // ─── State ──────────────────────────────────────────────
  const [gatePasses, setGatePasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDate, setSelectedDate] = useState(getLocalDateString());
  const [page, setPage] = useState(1);

  // Modal states
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [selectedPass, setSelectedPass] = useState(null);
  const [verifyModalVisible, setVerifyModalVisible] = useState(false);
  const [verifyData, setVerifyData] = useState({ id: "", code: "", currentStatus: "" });
  const [submitting, setSubmitting] = useState(false);

  // Date picker
  const [showDatePicker, setShowDatePicker] = useState(false);

  // ─── Fetch Gate Passes ──────────────────────────────────
  const fetchGatePasses = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (!isStudent) {
        params.append("date", selectedDate);
        if (!isGuard) {
          params.append("school_id", schoolId);
        }
      }
      const url = `${API_URL}/gate-passes?${params.toString()}`;
      const response = await fetch(url);
      const data = await response.json();
      setGatePasses(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("Error", "Failed to fetch gate passes.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isGuard, isStudent, schoolId, selectedDate]);

  useEffect(() => {
    fetchGatePasses();
    const today = getLocalDateString();
    if (selectedDate === today) {
      const interval = setInterval(fetchGatePasses, 30000);
      return () => clearInterval(interval);
    }
  }, [fetchGatePasses, selectedDate]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchGatePasses();
  };

  // ─── Filter and Paginate ────────────────────────────────
  const filteredPasses = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return gatePasses.filter(
      (gp) =>
        (gp.first_name || "").toLowerCase().includes(q) ||
        (gp.last_name || "").toLowerCase().includes(q) ||
        (gp.admission_number || "").toLowerCase().includes(q) ||
        (gp.pass_number || "").toLowerCase().includes(q)
    );
  }, [gatePasses, searchQuery]);

  const pageCount = Math.max(1, Math.ceil(filteredPasses.length / PAGE_SIZE));
  const paginatedPasses = filteredPasses.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  useEffect(() => {
    setPage(1);
  }, [searchQuery, selectedDate]);

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  // ─── Handlers ─────────────────────────────────────────────
  const handleView = (pass) => {
    setSelectedPass(pass);
    setViewModalVisible(true);
  };

  const handleVerify = async () => {
    if (!verifyData.code || verifyData.code.length < 6) {
      Alert.alert("Validation", "Please enter the 6-digit pass number.");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        gate_pass_id: verifyData.id,
        pass_number: verifyData.code.toUpperCase(),
      };
      const response = await fetch(`${API_URL}/gate-passes/verify`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Invalid pass number");
      Alert.alert(
        "Success",
        verifyData.currentStatus === "Verified"
          ? "Status reverted to Not Verified"
          : "Gate pass verified successfully."
      );
      setVerifyModalVisible(false);
      setVerifyData({ id: "", code: "", currentStatus: "" });
      fetchGatePasses();
    } catch (error) {
      Alert.alert("Error", "Invalid gate pass number.");
    } finally {
      setSubmitting(false);
    }
  };

  // ─── Render Stats ─────────────────────────────────────────
  const total = gatePasses.length;
  const verified = gatePasses.filter((gp) => gp.status === "Verified").length;
  const pending = gatePasses.filter((gp) => gp.status === "Not Verified").length;

  // ─── Render Item ──────────────────────────────────────────
  const renderItem = ({ item: gp }) => {
    const isVerified = gp.status === "Verified";
    const statusColor = getStatusColor(gp.status);
    const statusBg = getStatusBg(gp.status);

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => handleView(gp)}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <View style={styles.studentInfo}>
            <Text style={styles.studentName}>
              {gp.first_name} {gp.last_name}
            </Text>
            <Text style={styles.studentAdm}>Adm: {gp.admission_number}</Text>
          </View>
          <View style={[styles.statusChip, { backgroundColor: statusBg }]}>
            <Text style={[styles.statusChipText, { color: statusColor }]}>
              {gp.status}
            </Text>
          </View>
        </View>

        <View style={styles.cardBody}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Class/Section</Text>
            <Text style={styles.detailValue}>
              {gp.class_name || "N/A"} - {gp.section_name || "N/A"}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Reason</Text>
            <Text style={styles.detailValue} numberOfLines={2}>
              {gp.reason}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Issued At</Text>
            <Text style={styles.detailValue}>
              {formatTime(gp.created_at)} by {gp.created_by_name}
            </Text>
          </View>
        </View>

        <View style={styles.cardActions}>
          {isGuard && gp.status !== "Verified" && (
            <TouchableOpacity
              style={styles.verifyButton}
              onPress={() => {
                setVerifyData({
                  id: gp.gate_pass_id,
                  code: "",
                  currentStatus: gp.status,
                });
                setVerifyModalVisible(true);
              }}
            >
              <Ionicons name="checkmark-circle-outline" size={16} color="#fff" />
              <Text style={styles.verifyButtonText}>Verify</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.viewButton}
            onPress={() => handleView(gp)}
          >
            <Ionicons name="eye-outline" size={16} color="#1a237e" />
            <Text style={styles.viewButtonText}>View</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  // ─── Render ──────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#1a237e" />
        <Text style={styles.loadingText}>Loading gate passes...</Text>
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
        {/* ─── Header ──────────────────────────────────────────── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.menuButton}
            >
              <Ionicons name="arrow-back-outline" size={28} color="#0C1A22" />
            </TouchableOpacity>
            <View>
              <Text style={styles.headerTitle}>Gate Pass Module</Text>
              <Text style={styles.headerSub}>
                {isGuard
                  ? "Security Desk • Monitor and verify student entries/exits"
                  : "Administrative Desk • Issue and manage student gate passes"}
              </Text>
            </View>
          </View>
          <TouchableOpacity style={styles.refreshButton} onPress={fetchGatePasses}>
            <Ionicons name="refresh-outline" size={22} color="#0C1A22" />
          </TouchableOpacity>
        </View>

        {/* ─── Search & Date ──────────────────────────────────── */}
        <View style={styles.filtersContainer}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={18} color="#94A3B8" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by student name, admission number, or pass code..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#94A3B8"
            />
          </View>
          <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
            <Ionicons name="calendar-outline" size={18} color="#64748B" />
            <Text style={styles.dateText}>{selectedDate}</Text>
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={new Date(selectedDate)}
              mode="date"
              display="default"
              onChange={(event, date) => {
                setShowDatePicker(false);
                if (date) {
                  const dateStr = date.toISOString().split("T")[0];
                  setSelectedDate(dateStr);
                }
              }}
            />
          )}
        </View>

        {/* ─── Stats ───────────────────────────────────────────── */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>TOTAL</Text>
            <Text style={styles.statValue}>{total}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>VERIFIED</Text>
            <Text style={[styles.statValue, { color: "#2E7D60" }]}>{verified}</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>PENDING</Text>
            <Text style={[styles.statValue, { color: "#E65100" }]}>{pending}</Text>
          </View>
        </View>

        {/* ─── List ────────────────────────────────────────────── */}
        {filteredPasses.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="time-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No gate passes found for this date</Text>
          </View>
        ) : (
          <FlatList
            data={paginatedPasses}
            keyExtractor={(item) => String(item.gate_pass_id)}
            renderItem={renderItem}
            scrollEnabled={false}
            contentContainerStyle={styles.listContent}
          />
        )}

        {/* ─── Pagination ──────────────────────────────────────── */}
        {!loading && pageCount > 1 && (
          <View style={styles.pagination}>
            <TouchableOpacity
              style={[styles.pageBtn, page === 1 && styles.pageBtnDisabled]}
              onPress={() => setPage(page - 1)}
              disabled={page === 1}
            >
              <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
            </TouchableOpacity>
            <Text style={styles.pageText}>{page} / {pageCount}</Text>
            <TouchableOpacity
              style={[styles.pageBtn, page === pageCount && styles.pageBtnDisabled]}
              onPress={() => setPage(page + 1)}
              disabled={page === pageCount}
            >
              <Ionicons name="chevron-forward" size={20} color={page === pageCount ? "#CBD5E1" : "#0C1A22"} />
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* ─── View Details Modal ─────────────────────────────────── */}
      <Modal
        visible={viewModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setViewModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Gate Pass Details</Text>
              <View style={[styles.statusChip, { backgroundColor: getStatusBg(selectedPass?.status) }]}>
                <Text style={[styles.statusChipText, { color: getStatusColor(selectedPass?.status) }]}>
                  {selectedPass?.status}
                </Text>
              </View>
            </View>

            {selectedPass && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Pass Number</Text>
                  <Text style={styles.detailValue}>{selectedPass.pass_number}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Date</Text>
                  <Text style={styles.detailValue}>{formatDate(selectedPass.gate_pass_date)}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Student Name</Text>
                  <Text style={styles.detailValue}>{selectedPass.first_name} {selectedPass.last_name}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Admission Number</Text>
                  <Text style={styles.detailValue}>{selectedPass.admission_number}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Class & Section</Text>
                  <Text style={styles.detailValue}>{selectedPass.class_name} - {selectedPass.section_name}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Reason</Text>
                  <Text style={[styles.detailValue, { fontStyle: "italic" }]}>{selectedPass.reason}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Issued By</Text>
                  <Text style={styles.detailValue}>{selectedPass.created_by_name}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Issued At</Text>
                  <Text style={styles.detailValue}>{formatTime(selectedPass.created_at)}</Text>
                </View>
              </ScrollView>
            )}

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setViewModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Close</Text>
              </TouchableOpacity>
              {isGuard && selectedPass?.status !== "Verified" && (
                <TouchableOpacity
                  style={[styles.modalButton, styles.verifyButton]}
                  onPress={() => {
                    setViewModalVisible(false);
                    setVerifyData({
                      id: selectedPass.gate_pass_id,
                      code: "",
                      currentStatus: selectedPass.status,
                    });
                    setVerifyModalVisible(true);
                  }}
                >
                  <Text style={styles.verifyButtonText}>Verify Now</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Verify Modal ───────────────────────────────────────── */}
      <Modal
        visible={verifyModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setVerifyModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.verifyModal}>
            <Text style={styles.modalTitle}>Pass Verification</Text>
            <View style={styles.verifyIconContainer}>
              <Ionicons name="ticket-outline" size={48} color="#1a237e" opacity={0.2} />
            </View>
            <Text style={styles.verifyDesc}>
              Please enter the student's 6-digit gate pass number to verify their exit.
            </Text>
            <TextInput
              style={styles.verifyInput}
              placeholder="0 0 0 0 0 0"
              value={verifyData.code}
              onChangeText={(text) => setVerifyData({ ...verifyData, code: text.toUpperCase() })}
              maxLength={6}
              textAlign="center"
              autoFocus
            />
            <TouchableOpacity
              style={[
                styles.verifyConfirmBtn,
                (submitting || verifyData.code.length < 6) && styles.verifyConfirmBtnDisabled,
              ]}
              onPress={handleVerify}
              disabled={submitting || verifyData.code.length < 6}
            >
              {submitting ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.verifyConfirmText}>Confirm Verification</Text>
              )}
            </TouchableOpacity>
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
    marginTop: 12,
    color: "#64748B",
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
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  menuButton: {
    marginRight: 12,
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#1a237e",
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  refreshButton: {
    padding: 8,
    backgroundColor: "#F1F5F9",
    borderRadius: 8,
  },

  // ─── Filters ──────────────────────────────────────────────
  filtersContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
    flexWrap: "wrap",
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
    height: 40,
    minWidth: 150,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#0C1A22",
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 10,
    height: 40,
    gap: 6,
  },
  dateText: {
    fontSize: 14,
    color: "#0C1A22",
  },

  // ─── Stats ──────────────────────────────────────────────
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#fff",
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 16,
  },
  statItem: {
    alignItems: "center",
  },
  statLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0C1A22",
  },

  // ─── List ──────────────────────────────────────────────────
  listContent: {
    gap: 12,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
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
    alignItems: "center",
    marginBottom: 6,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0C1A22",
  },
  studentAdm: {
    fontSize: 12,
    color: "#64748B",
  },
  statusChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  statusChipText: {
    fontSize: 11,
    fontWeight: "600",
  },

  cardBody: {
    marginBottom: 8,
  },
  detailRow: {
    flexDirection: "row",
    marginBottom: 2,
  },
  detailLabel: {
    width: 80,
    fontSize: 13,
    color: "#64748B",
    fontWeight: "500",
  },
  detailValue: {
    flex: 1,
    fontSize: 13,
    color: "#0C1A22",
  },

  cardActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 8,
    gap: 8,
  },
  verifyButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a237e",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  verifyButtonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  viewButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(26,35,126,0.08)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  viewButtonText: {
    color: "#1a237e",
    fontSize: 12,
    fontWeight: "600",
  },

  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#64748B",
    marginTop: 8,
  },

  // ─── Pagination ──────────────────────────────────────────
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    paddingVertical: 12,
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

  // ─── Modals ──────────────────────────────────────────────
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
    padding: 20,
    width: width - 32,
    maxHeight: "85%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1a237e",
  },
  divider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginVertical: 8,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 16,
  },
  modalButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 70,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#F1F5F9",
  },
  cancelButtonText: {
    color: "#475569",
    fontWeight: "600",
  },

  // ─── Verify Modal ─────────────────────────────────────────
  verifyModal: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: width - 48,
    alignItems: "center",
  },
  verifyIconContainer: {
    marginBottom: 12,
  },
  verifyDesc: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 20,
  },
  verifyInput: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 20,
    letterSpacing: 4,
    fontWeight: "bold",
    textAlign: "center",
    backgroundColor: "#fff",
    color: "#0C1A22",
    width: "100%",
    marginBottom: 16,
  },
  verifyConfirmBtn: {
    backgroundColor: "#1a237e",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    width: "100%",
    alignItems: "center",
  },
  verifyConfirmBtnDisabled: {
    opacity: 0.5,
  },
  verifyConfirmText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});

