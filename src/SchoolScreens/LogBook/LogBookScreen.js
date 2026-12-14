// // screens/LogBookScreen.js

// import React, { useState, useEffect, useCallback, useMemo, useRef, useContext } from "react";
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
//   StatusBar,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { SafeAreaView } from "react-native-safe-area-context";
// import {API_URL} from "@env"
// import { AuthContext } from "../../context/AuthContext";
// const { width } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// console.log(API_URL)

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

// const formatTime = (dateStr) => {
//   if (!dateStr) return "—";
//   const d = new Date(dateStr);
//   return d
//     .toLocaleTimeString("en-IN", {
//       hour: "2-digit",
//       minute: "2-digit",
//       hour12: true,
//     })
//     .toLowerCase();
// };

// const getInitials = (name) => {
//   if (!name) return "V";
//   return name
//     .split(" ")
//     .map((n) => n[0])
//     .join("")
//     .toUpperCase()
//     .slice(0, 2);
// };

// const isToday = (dateStr) => {
//   if (!dateStr) return false;
//   const today = new Date().toISOString().split("T")[0];
//   const compare = new Date(dateStr).toISOString().split("T")[0];
//   return today === compare;
// };

// const STATUS_CONFIG = {
//   in: { label: "In", bg: "#ecfdf5", text: "#059669" },
//   out: { label: "Out", bg: "#f1f5f9", text: "#64748b" },
// };

// // ─── Components ───────────────────────────────────────────
// const StatCard = ({ icon, label, value, color, bg }) => (
//   <View style={[styles.statCard, { backgroundColor: bg, borderColor: color + "30" }]}>
//     <View style={[styles.statIcon, { backgroundColor: "#fff" }]}>
//       <Ionicons name={icon} size={24} color={color} />
//     </View>
//     <View>
//       <Text style={styles.statValue}>{value}</Text>
//       <Text style={styles.statLabel}>{label}</Text>
//     </View>
//   </View>
// );

// const NotebookCard = ({ date, count, onPress }) => {
//   const d = new Date(date);
//   const day = d.getDate().toString().padStart(2, "0");
//   const month = d.toLocaleString("default", { month: "short" });
//   const year = d.getFullYear();

//   return (
//     <TouchableOpacity style={styles.notebookCard} onPress={onPress} activeOpacity={0.8}>
//       <View style={styles.notebookSpine} />
//       <View style={styles.notebookContent}>
//         <View>
//           <Text style={styles.notebookDay}>{day}</Text>
//           <Text style={styles.notebookMonth}>{month} {year}</Text>
//         </View>
//         <View style={styles.notebookFooter}>
//           <View>
//             <Text style={styles.notebookEntriesLabel}>ENTRIES</Text>
//             <Text style={styles.notebookEntriesCount}>{count}</Text>
//           </View>
//           <View style={styles.notebookIcon}>
//             <Ionicons name="search" size={16} color="#0D1B4B" />
//           </View>
//         </View>
//       </View>
//     </TouchableOpacity>
//   );
// };

// // ─── Main Component ──────────────────────────────────────
// export default function LogBookScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || 1;
//   const highlightVisitorId = route.params?.visitorId || null;
//   const highlightRegisterId = route.params?.registerId || null;
//     const { userData } = useContext(AuthContext);

//   // ─── State ──────────────────────────────────────────────
//   const [visitors, setVisitors] = useState([]);
//   const [activeRegister, setActiveRegister] = useState(null);
//   const [registerHistory, setRegisterHistory] = useState([]);
//   const [viewMode, setViewMode] = useState("active"); // 'active' or 'history'
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [search, setSearch] = useState("");
//   const [page, setPage] = useState(0);
//   const [rowsPerPage, setRowsPerPage] = useState(10);
//   const [historyFilterDate, setHistoryFilterDate] = useState("");

//   // Modal states
//   const [modalVisible, setModalVisible] = useState(false);
//   const [editId, setEditId] = useState(null);
//   const [form, setForm] = useState({
//     visitor_name: "",
//     visitor_phone: "",
//     description: "",
//     whom_to_visit: "",
//   });
//   const [formErrors, setFormErrors] = useState({});

//   // Delete confirm
//   const [deleteModalVisible, setDeleteModalVisible] = useState(false);
//   const [deleteTargetId, setDeleteTargetId] = useState(null);

//   // Start register dialog
//   const [startDialogVisible, setStartDialogVisible] = useState(false);

//   // ─── API Calls ──────────────────────────────────────────
//   const fetchActiveRegister = useCallback(async () => {
//     try {
//       const response = await fetch(`${API_URL}/daily-registers/active`);
//       if (!response.ok) throw new Error("Failed to fetch active register");
//       const data = await response.json();
//       setActiveRegister(data);
//       if (data) {
//         await fetchVisitors(data.register_id);
//       } else {
//         setVisitors([]);
//       }
//     } catch (error) {
//       console.error("Fetch active register error:", error);
//     }
//   }, []);

//   const fetchVisitors = useCallback(async (registerId) => {
//     try {
//       const response = await fetch(
//         `${API_URL}/visitors?register_id=${registerId}`
//       );
//       if (!response.ok) throw new Error("Failed to fetch visitors");
//       const data = await response.json();
//       setVisitors(Array.isArray(data) ? data : []);
//     } catch (error) {
//       console.error("Fetch visitors error:", error);
//     }
//   }, []);

//   const fetchHistory = useCallback(async (date = "") => {
//     try {
//       const params = new URLSearchParams();
//       if (date) params.append("date", date);
//       const url = `${API_URL}/daily-registers/history?${params.toString()}`;
//       const response = await fetch(url);
//       if (!response.ok) throw new Error("Failed to fetch history");
//       const data = await response.json();
//       setRegisterHistory(Array.isArray(data) ? data : []);
//     } catch (error) {
//       console.error("Fetch history error:", error);
//     }
//   }, []);

//   const fetchAllData = useCallback(async () => {
//     setLoading(true);
//     await fetchActiveRegister();
//     await fetchHistory();
//     setLoading(false);
//   }, [fetchActiveRegister, fetchHistory]);

//   useEffect(() => {
//     fetchAllData();
//   }, [fetchAllData]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchAllData().then(() => setRefreshing(false));
//   };

//   // ─── Handle highlight from notification ──────────────────
//   useEffect(() => {
//     if (highlightRegisterId) {
//       // Load the specific register's visitors
//       const loadRegister = async () => {
//         try {
//           const response = await fetch(
//             `${API_URL}/visitors?register_id=${highlightRegisterId}`
//           );
//           if (!response.ok) throw new Error("Failed to fetch visitors");
//           const data = await response.json();
//           setVisitors(Array.isArray(data) ? data : []);
//           // Check if it's the active register
//           const activeRes = await fetch(`${API_URL}/daily-registers/active`);
//           const active = await activeRes.json();
//           if (active && active.register_id === highlightRegisterId) {
//             setActiveRegister(active);
//             setViewMode("active");
//           } else {
//             setViewMode("active");
//             // Fetch the register details to show in header
//             const historyRes = await fetch(`${API_URL}/daily-registers/history`);
//             const history = await historyRes.json();
//             const reg = history.find((r) => r.register_id === highlightRegisterId);
//             if (reg) setActiveRegister(reg);
//           }
//         } catch (error) {
//           console.error("Failed to load register from notification:", error);
//         }
//       };
//       loadRegister();
//     }
//   }, [highlightRegisterId]);

//   // ─── Handlers ─────────────────────────────────────────────
//   const handleStartRegister = async () => {
//     try {
//       const payload = {
//         guard_name: "Guard", // Replace with actual user name from context
//         school_id: schoolId,
//       };
//       const response = await fetch(`${API_URL}/daily-registers/start`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Failed to start register");
//       const data = await response.json();
//       setActiveRegister(data);
//       if (data) fetchVisitors(data.register_id);
//       Alert.alert("Success", "Daily register started.");
//       setStartDialogVisible(false);
//     } catch (error) {
//       Alert.alert("Error", "Failed to start register.");
//     }
//   };

//   const handleSubmit = async () => {
//     // Validate
//     const errors = {};
//     if (!form.visitor_name.trim()) errors.visitor_name = "Name is required";
//     if (!form.visitor_phone.trim()) errors.visitor_phone = "Phone is required";
//     else if (!/^\d{10}$/.test(form.visitor_phone.trim()))
//       errors.visitor_phone = "Phone must be 10 digits";
//     if (!form.description.trim()) errors.description = "Purpose is required";
//     if (!form.whom_to_visit.trim()) errors.whom_to_visit = "Person to visit is required";
//     setFormErrors(errors);
//     if (Object.keys(errors).length > 0) return;

//     try {
//       const payload = {
//         ...form,
//         register_id: activeRegister?.register_id,
//         checked_in_by: "Guard", // Replace with actual user name
//       };
//       const url = editId
//         ? `${API_URL}/visitors/${editId}`
//         : `${API_URL}/visitors`;
//       const method = editId ? "PUT" : "POST";
//       const response = await fetch(url, {
//         method,
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Operation failed");
//       const data = await response.json();
//       if (editId) {
//         setVisitors((prev) =>
//           prev.map((v) => (v.visitor_id === editId ? data : v))
//         );
//         Alert.alert("Success", "Visitor updated.");
//       } else {
//         setVisitors((prev) => [data, ...prev]);
//         Alert.alert("Success", "Visitor registered.");
//       }
//       setModalVisible(false);
//       setForm({ visitor_name: "", visitor_phone: "", description: "", whom_to_visit: "" });
//       setEditId(null);
//     } catch (error) {
//       Alert.alert("Error", "Operation failed.");
//     }
//   };

//   const updateStatus = async (id, status) => {
//     try {
//       const payload = { status, guardName: "Guard" };
//       const response = await fetch(`${API_URL}/visitors/${id}/status`, {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Failed to update status");
//       const data = await response.json();
//       setVisitors((prev) =>
//         prev.map((v) => (v.visitor_id === id ? data : v))
//       );
//       Alert.alert("Info", `Status updated to ${status}`);
//     } catch (error) {
//       Alert.alert("Error", "Failed to update status.");
//     }
//   };

//   const openEdit = (visitor) => {
//     setForm({
//       visitor_name: visitor.visitor_name || "",
//       visitor_phone: visitor.visitor_phone || "",
//       description: visitor.description || "",
//       whom_to_visit: visitor.whom_to_visit || "",
//     });
//     setEditId(visitor.visitor_id);
//     setFormErrors({});
//     setModalVisible(true);
//   };

//   const handleDelete = (id) => {
//     setDeleteTargetId(id);
//     setDeleteModalVisible(true);
//   };

//   const confirmDelete = async () => {
//     if (!deleteTargetId) return;
//     try {
//       const response = await fetch(`${API_URL}/visitors/${deleteTargetId}`, {
//         method: "DELETE",
//       });
//       if (!response.ok) throw new Error("Delete failed");
//       setVisitors((prev) => prev.filter((v) => v.visitor_id !== deleteTargetId));
//       Alert.alert("Success", "Record deleted.");
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete record.");
//     } finally {
//       setDeleteModalVisible(false);
//       setDeleteTargetId(null);
//     }
//   };

//   // ─── Filtered & Paginated ──────────────────────────────
//   const filteredVisitors = useMemo(() => {
//     const q = search.toLowerCase();
//     return visitors.filter(
//       (v) =>
//         (v.visitor_name || "").toLowerCase().includes(q) ||
//         (v.whom_to_visit || "").toLowerCase().includes(q) ||
//         (v.visitor_phone || "").includes(q)
//     );
//   }, [visitors, search]);

//   const paginatedVisitors = useMemo(() => {
//     const start = page * rowsPerPage;
//     const end = start + rowsPerPage;
//     return filteredVisitors.slice(start, end);
//   }, [filteredVisitors, page, rowsPerPage]);

//   const totalPages = Math.ceil(filteredVisitors.length / rowsPerPage);

//   // ─── Render Visitor Row ─────────────────────────────────
//   const renderVisitor = ({ item, index }) => {
//     const globalIndex = page * rowsPerPage + index + 1;
//     const isIn = item.status === "in";
//     const statusConfig = STATUS_CONFIG[item.status] || STATUS_CONFIG.out;
//     const isActiveRegisterToday = activeRegister && isToday(activeRegister.register_date);

//     return (
//       <View style={styles.visitorRow}>
//         <Text style={[styles.cell, styles.cellIndex]}>{globalIndex}</Text>
//         <View style={[styles.cell, styles.cellVisitor]}>
//           <View style={styles.visitorAvatar}>
//             <Text style={styles.visitorAvatarText}>{getInitials(item.visitor_name)}</Text>
//           </View>
//           <View>
//             <Text style={styles.visitorName}>{item.visitor_name}</Text>
//             <Text style={styles.visitorPhone}>{item.visitor_phone}</Text>
//           </View>
//         </View>
//         <Text style={[styles.cell, styles.cellPurpose]} numberOfLines={1}>
//           {item.description}
//         </Text>
//         <Text style={[styles.cell, styles.cellWhom]}>{item.whom_to_visit}</Text>
//         <View style={[styles.cell, styles.cellGuard]}>
//           <Text style={styles.guardName}>{item.checked_in_by || "—"}</Text>
//           <Text style={styles.guardTime}>{formatTime(item.check_in_time)}</Text>
//         </View>
//         <View style={[styles.cell, styles.cellGuard]}>
//           <Text style={styles.guardName}>{item.checked_out_by || "—"}</Text>
//           <Text style={styles.guardTime}>{formatTime(item.check_out_time)}</Text>
//         </View>
//         <View style={[styles.cell, styles.cellStatus]}>
//           <View style={[styles.statusChip, { backgroundColor: statusConfig.bg }]}>
//             <Text style={[styles.statusChipText, { color: statusConfig.text }]}>
//               {statusConfig.label}
//             </Text>
//           </View>
//         </View>
//         <View style={[styles.cell, styles.cellActions]}>
//           {isActiveRegisterToday && isIn && (
//             <TouchableOpacity
//               style={styles.actionBtn}
//               onPress={() => updateStatus(item.visitor_id, "out")}
//             >
//               <Ionicons name="exit-outline" size={18} color="#0284c7" />
//             </TouchableOpacity>
//           )}
//           {isActiveRegisterToday && (
//             <>
//               <TouchableOpacity style={styles.actionBtn} onPress={() => openEdit(item)}>
//                 <Ionicons name="create-outline" size={18} color="#0D1B4B" />
//               </TouchableOpacity>
//               <TouchableOpacity style={styles.actionBtn} onPress={() => handleDelete(item.visitor_id)}>
//                 <Ionicons name="trash-outline" size={18} color="#ef4444" />
//               </TouchableOpacity>
//             </>
//           )}
//         </View>
//       </View>
//     );
//   };

//   // ─── Render History Notebooks ───────────────────────────
//   const renderNotebook = ({ item }) => (
//     <NotebookCard
//       date={item.register_date}
//       count={item.visitor_count || 0}
//       onPress={() => {
//         fetchVisitors(item.register_id);
//         setActiveRegister(item);
//         setViewMode("active");
//       }}
//     />
//   );

//   // ─── Main Render ─────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0D1B4B" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading...</Text>
//       </SafeAreaView>
//     );
//   }

//   const isActiveRegisterToday = activeRegister && isToday(activeRegister.register_date);

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#fff" />

//       {/* ─── Header ──────────────────────────────────────────── */}
//       {/* <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity>
//         <View>
//           <Text style={styles.headerTitle}>Log Book / Visitors</Text>
//           <Text style={styles.headerSub}>
//             {viewMode === "active"
//               ? "Manage school visitor registration and check-in/out logs."
//               : "View history of all daily visitor registers."}
//           </Text>
//         </View>
//         <View style={styles.headerActions}>
//           {viewMode === "history" ? (
//             <TouchableOpacity
//               style={[styles.headerBtn, styles.headerBtnPrimary]}
//               onPress={() => {
//                 fetchActiveRegister();
//                 setViewMode("active");
//               }}
//             >
//               <Ionicons name="arrow-back" size={18} color="#fff" />
//               <Text style={styles.headerBtnText}>Back to Today</Text>
//             </TouchableOpacity>
//           ) : (
//             <TouchableOpacity
//               style={[styles.headerBtn, styles.headerBtnOutline]}
//               onPress={() => {
//                 fetchHistory();
//                 setViewMode("history");
//               }}
//             >
//               <Ionicons name="time" size={18} color="#0D1B4B" />
//               <Text style={[styles.headerBtnText, { color: "#0D1B4B" }]}>History</Text>
//             </TouchableOpacity>
//           )}
//         </View>
//       </View> */}
//         <View style={styles.header}>

//           {userData.role === "GUARD" ? 

//            <TouchableOpacity
//                     onPress={() => navigation.openDrawer()}
//                     style={{ marginRight: 12, padding: 4,}}
//                   >
//                     <Ionicons name="menu" size={28} color="#0C1A22" />
//                   </TouchableOpacity>
//                    : 
//          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity> 
//          }
       
//         <View style={styles.headerCenter}>
//           <Text style={styles.headerTitle}>Log Book / Visitors</Text>
//           <Text style={styles.headerSub}>
//             {viewMode === "active"
//               ? "Manage school visitor registration and check-in/out logs."
//               : "View history of all daily visitor registers."}
//           </Text>
//         </View>
//         <View style={styles.headerActions}>
//           {viewMode === "history" ? (
//             <TouchableOpacity
//               style={[styles.headerBtn, styles.headerBtnPrimary]}
//               onPress={() => {
//                 fetchActiveRegister();
//                 setViewMode("active");
//               }}
//             >
//               <Ionicons name="arrow-back" size={18} color="#fff" />
//               <Text style={styles.headerBtnText}>Back</Text>
//             </TouchableOpacity>
//           ) : (
//             <TouchableOpacity
//               style={[styles.headerBtn, styles.headerBtnOutline]}
//               onPress={() => {
//                 fetchHistory();
//                 setViewMode("history");
//               }}
//             >
//               <Ionicons name="time" size={18} color="#0D1B4B" />
//               <Text style={[styles.headerBtnText, { color: "#0D1B4B" }]}>History</Text>
//             </TouchableOpacity>
//           )}
//         </View>
//        </View>

//       {/* ─── Active Register View ──────────────────────────── */}
//       {viewMode === "active" ? (
//         activeRegister ? (
//           <ScrollView
//             style={styles.content}
//             refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//             showsVerticalScrollIndicator={false}
//           >
//             {/* Status Card */}
//             <View style={styles.statusCard}>
//               <View style={styles.statusLeft}>
//                 <View>
//                   <Text style={styles.statusLabel}>Current Date</Text>
//                   <Text style={styles.statusValue}>{formatDate(activeRegister.register_date)}</Text>
//                 </View>
//                 <View style={styles.statusDivider} />
//                 <View>
//                   <Text style={styles.statusLabel}>Register Status</Text>
//                   <View style={styles.statusDotRow}>
//                     <View style={[styles.statusDot, { backgroundColor: isActiveRegisterToday ? "#10b981" : "#94a3b8" }]} />
//                     <Text style={styles.statusValue}>
//                       {isActiveRegisterToday ? "Active" : "Archived"}
//                     </Text>
//                   </View>
//                 </View>
//               </View>
//               {!isActiveRegisterToday && (
//                 <Text style={styles.statusArchived}>Archived register — view only</Text>
//               )}
//             </View>

//             {/* Stats */}
//             <View style={styles.statsRow}>
//               <StatCard
//                 icon="people-outline"
//                 label="Today's Visitors"
//                 value={visitors.length}
//                 color="#0D1B4B"
//                 bg="#f1f5f9"
//               />
//               <StatCard
//                 icon="checkmark-circle-outline"
//                 label="Currently In"
//                 value={visitors.filter((v) => v.status === "in").length}
//                 color="#10b981"
//                 bg="#f0fdf4"
//               />
//               <StatCard
//                 icon="close-circle-outline"
//                 label="Checked Out"
//                 value={visitors.filter((v) => v.status === "out").length}
//                 color="#64748b"
//                 bg="#f8fafc"
//               />
//             </View>

//             {/* Visitor Table */}
//             <View style={styles.tableCard}>
//               <View style={styles.tableHeader}>
//                 <Text style={styles.tableTitle}>Current Visitors</Text>
//                 <View style={styles.searchContainer}>
//                   <Ionicons name="search" size={18} color="#94a3b8" />
//                   <TextInput
//                     style={styles.searchInput}
//                     placeholder="Search visitors..."
//                     value={search}
//                     onChangeText={(v) => {
//                       setSearch(v);
//                       setPage(0);
//                     }}
//                     placeholderTextColor="#94a3b8"
//                   />
//                 </View>
//                 {isActiveRegisterToday && (
//                   <TouchableOpacity
//                     style={styles.registerBtn}
//                     onPress={() => {
//                       setEditId(null);
//                       setForm({ visitor_name: "", visitor_phone: "", description: "", whom_to_visit: "" });
//                       setFormErrors({});
//                       setModalVisible(true);
//                     }}
//                   >
//                     <Ionicons name="add" size={20} color="#fff" />
//                     <Text style={styles.registerBtnText}>Register Visitor</Text>
//                   </TouchableOpacity>
//                 )}
//               </View>

//               {/* Table Headers */}
//               <View style={styles.tableHeaders}>
//                 <Text style={[styles.headerCell, styles.cellIndex]}>#</Text>
//                 <Text style={[styles.headerCell, styles.cellVisitor]}>Visitor</Text>
//                 <Text style={[styles.headerCell, styles.cellPurpose]}>Purpose</Text>
//                 <Text style={[styles.headerCell, styles.cellWhom]}>Whom to Visit</Text>
//                 <Text style={[styles.headerCell, styles.cellGuard]}>In Guard</Text>
//                 <Text style={[styles.headerCell, styles.cellGuard]}>Out Guard</Text>
//                 <Text style={[styles.headerCell, styles.cellStatus]}>Status</Text>
//                 <Text style={[styles.headerCell, styles.cellActions]}>Actions</Text>
//               </View>

//               {filteredVisitors.length === 0 ? (
//                 <View style={styles.emptyTable}>
//                   <Ionicons name="shield-outline" size={48} color="#e2e8f0" />
//                   <Text style={styles.emptyText}>No visitor logs found for this register.</Text>
//                 </View>
//               ) : (
//                 <FlatList
//                   data={paginatedVisitors}
//                   keyExtractor={(item) => String(item.visitor_id)}
//                   renderItem={renderVisitor}
//                   scrollEnabled={false}
//                   ListFooterComponent={
//                     totalPages > 1 ? (
//                       <View style={styles.pagination}>
//                         <TouchableOpacity
//                           style={[styles.pageBtn, page === 0 && styles.pageBtnDisabled]}
//                           onPress={() => setPage(page - 1)}
//                           disabled={page === 0}
//                         >
//                           <Ionicons name="chevron-back" size={20} color={page === 0 ? "#CBD5E1" : "#0C1A22"} />
//                         </TouchableOpacity>
//                         <Text style={styles.pageText}>
//                           {page + 1} of {totalPages}
//                         </Text>
//                         <TouchableOpacity
//                           style={[styles.pageBtn, page >= totalPages - 1 && styles.pageBtnDisabled]}
//                           onPress={() => setPage(page + 1)}
//                           disabled={page >= totalPages - 1}
//                         >
//                           <Ionicons name="chevron-forward" size={20} color={page >= totalPages - 1 ? "#CBD5E1" : "#0C1A22"} />
//                         </TouchableOpacity>
//                       </View>
//                     ) : null
//                   }
//                 />
//               )}
//             </View>
//           </ScrollView>
//         ) : (
//           /* No Active Register */
//           <View style={styles.emptyContainer}>
//             <View style={styles.emptyIconContainer}>
//               <Ionicons name="shield-outline" size={40} color="#0D1B4B" />
//             </View>
//             <Text style={styles.emptyTitle}>No Active Register</Text>
//             <Text style={styles.emptyDesc}>
//               A daily visitor register hasn't been started for today yet. Start a new notebook
//               to begin recording visitors at the gate.
//             </Text>
//             <TouchableOpacity
//               style={styles.startRegisterBtn}
//               onPress={() => setStartDialogVisible(true)}
//             >
//               <Ionicons name="play" size={20} color="#fff" />
//               <Text style={styles.startRegisterBtnText}>Start New Register</Text>
//             </TouchableOpacity>
//           </View>
//         )
//       ) : (
//         /* ─── History View ─────────────────────────────────── */
//         <View style={styles.content}>
//           <View style={styles.historyHeader}>
//             <Text style={styles.historyTitle}>Select a Notebook to View Records</Text>
//             <View style={styles.historyFilter}>
//               <TextInput
//                 style={styles.historyDateInput}
//                 placeholder="YYYY-MM-DD"
//                 value={historyFilterDate}
//                 onChangeText={(v) => {
//                   setHistoryFilterDate(v);
//                   fetchHistory(v);
//                 }}
//                 placeholderTextColor="#94a3b8"
//               />
//               {historyFilterDate ? (
//                 <TouchableOpacity
//                   style={styles.historyClear}
//                   onPress={() => {
//                     setHistoryFilterDate("");
//                     fetchHistory("");
//                   }}
//                 >
//                   <Text style={styles.historyClearText}>Clear</Text>
//                 </TouchableOpacity>
//               ) : null}
//             </View>
//           </View>

//           <FlatList
//             data={registerHistory}
//             keyExtractor={(item) => String(item.register_id)}
//             renderItem={renderNotebook}
//             numColumns={2}
//             columnWrapperStyle={styles.notebookGrid}
//             refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//             ListEmptyComponent={
//               <View style={styles.emptyHistory}>
//                 <Text style={styles.emptyHistoryText}>No notebooks found for this period.</Text>
//               </View>
//             }
//             showsVerticalScrollIndicator={false}
//           />
//         </View>
//       )}

//       {/* ─── Add/Edit Modal ────────────────────────────────── */}
//       <Modal visible={modalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <View style={styles.modalHeader}>
//               <View style={styles.modalAvatar}>
//                 <Ionicons name="shield" size={20} color="#fff" />
//               </View>
//               <View>
//                 <Text style={styles.modalTitle}>
//                   {editId ? "Modify Visitor Entry" : "New Visitor Registration"}
//                 </Text>
//                 <Text style={styles.modalSub}>
//                   {editId ? "Update details for this visitor log." : "Register a new visitor."}
//                 </Text>
//               </View>
//             </View>
//             <View style={styles.modalBody}>
//               <View style={styles.modalRow}>
//                 <View style={[styles.modalField, { flex: 1, marginRight: 6 }]}>
//                   <Text style={styles.fieldLabel}>Full Name *</Text>
//                   <TextInput
//                     style={[styles.fieldInput, formErrors.visitor_name && styles.fieldError]}
//                     value={form.visitor_name}
//                     onChangeText={(v) => setForm({ ...form, visitor_name: v })}
//                     placeholder="Enter name"
//                   />
//                   {formErrors.visitor_name && (
//                     <Text style={styles.fieldErrorText}>{formErrors.visitor_name}</Text>
//                   )}
//                 </View>
//                 <View style={[styles.modalField, { flex: 1, marginLeft: 6 }]}>
//                   <Text style={styles.fieldLabel}>Phone Number *</Text>
//                   <TextInput
//                     style={[styles.fieldInput, formErrors.visitor_phone && styles.fieldError]}
//                     value={form.visitor_phone}
//                     onChangeText={(v) => {
//                       const cleaned = v.replace(/\D/g, "").slice(0, 10);
//                       setForm({ ...form, visitor_phone: cleaned });
//                     }}
//                     keyboardType="phone-pad"
//                     placeholder="10-digit phone"
//                   />
//                   {formErrors.visitor_phone && (
//                     <Text style={styles.fieldErrorText}>{formErrors.visitor_phone}</Text>
//                   )}
//                 </View>
//               </View>
//               <View style={styles.modalField}>
//                 <Text style={styles.fieldLabel}>Purpose of Visit *</Text>
//                 <TextInput
//                   style={[styles.fieldInput, styles.textArea, formErrors.description && styles.fieldError]}
//                   value={form.description}
//                   onChangeText={(v) => setForm({ ...form, description: v })}
//                   placeholder="Reason for visit"
//                   multiline
//                   numberOfLines={3}
//                 />
//                 {formErrors.description && (
//                   <Text style={styles.fieldErrorText}>{formErrors.description}</Text>
//                 )}
//               </View>
//               <View style={styles.modalField}>
//                 <Text style={styles.fieldLabel}>Person to Visit (Name/Role) *</Text>
//                 <TextInput
//                   style={[styles.fieldInput, formErrors.whom_to_visit && styles.fieldError]}
//                   value={form.whom_to_visit}
//                   onChangeText={(v) => setForm({ ...form, whom_to_visit: v })}
//                   placeholder="Enter name or role"
//                 />
//                 {formErrors.whom_to_visit && (
//                   <Text style={styles.fieldErrorText}>{formErrors.whom_to_visit}</Text>
//                 )}
//               </View>
//             </View>
//             <View style={styles.modalFooter}>
//               <TouchableOpacity style={styles.modalCancel} onPress={() => setModalVisible(false)}>
//                 <Text style={styles.modalCancelText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={styles.modalSubmit} onPress={handleSubmit}>
//                 <Text style={styles.modalSubmitText}>{editId ? "Update Log" : "Complete Registration"}</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Delete Confirmation Modal ─────────────────────── */}
//       <Modal visible={deleteModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.deleteModal}>
//             <View style={styles.deleteIconContainer}>
//               <Ionicons name="trash" size={32} color="#ef4444" />
//             </View>
//             <Text style={styles.deleteTitle}>Confirm Deletion</Text>
//             <Text style={styles.deleteDesc}>
//               Are you sure you want to delete this visitor record? This action cannot be undone.
//             </Text>
//             <View style={styles.deleteActions}>
//               <TouchableOpacity
//                 style={[styles.deleteBtn, styles.deleteBtnCancel]}
//                 onPress={() => setDeleteModalVisible(false)}
//               >
//                 <Text style={styles.deleteBtnCancelText}>No, Keep it</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.deleteBtn, styles.deleteBtnConfirm]}
//                 onPress={confirmDelete}
//               >
//                 <Text style={styles.deleteBtnConfirmText}>Yes, Delete</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Start Register Dialog ─────────────────────────── */}
//       <Modal visible={startDialogVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.startModal}>
//             <Ionicons name="play-circle" size={48} color="#0D1B4B" style={{ alignSelf: "center" }} />
//             <Text style={styles.startTitle}>Start New Register</Text>
//             <Text style={styles.startDesc}>
//               A new daily register will be created for today's date. You can then start
//               recording visitors.
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.modalButtonCancel]}
//                 onPress={() => setStartDialogVisible(false)}
//               >
//                 <Text style={styles.modalButtonCancelText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.modalButtonConfirm]}
//                 onPress={handleStartRegister}
//               >
//                 <Text style={styles.modalButtonConfirmText}>Start Register</Text>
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
//     backgroundColor: "#f8fafc",
//   },
//   center: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   // header: {
//   //   flexDirection: "row",
//   //   alignItems: "center",
//   //   backgroundColor: "#fff",
//   //   paddingHorizontal: 16,
//   //   paddingVertical: 14,
//   //   borderBottomWidth: 1,
//   //   borderBottomColor: "#e2e8f0",
//   // },
//   // backButton: {
//   //   marginRight: 12,
//   // },
//   // headerTitle: {
//   //   fontSize: 20,
//   //   fontWeight: "800",
//   //   color: "#0D1B4B",
//   // },
//   // headerSub: {
//   //   fontSize: 12,
//   //   color: "#64748b",
//   //   marginTop: 2,
//   // },
//   // headerActions: {
//   //   marginLeft: "auto",
//   // },
//   // headerBtn: {
//   //   flexDirection: "row",
//   //   alignItems: "center",
//   //   paddingHorizontal: 12,
//   //   paddingVertical: 6,
//   //   borderRadius: 8,
//   //   gap: 4,
//   // },
//   // headerBtnPrimary: {
//   //   backgroundColor: "#0D1B4B",
//   // },
//   // headerBtnOutline: {
//   //   borderWidth: 1,
//   //   borderColor: "#0D1B4B",
//   // },
//   // headerBtnText: {
//   //   fontSize: 13,
//   //   fontWeight: "600",
//   //   color: "#fff",
//   // },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     borderBottomWidth: 1,
//     borderBottomColor: "#e2e8f0",
//   },
//   backButton: {
//     marginRight: 12,
//   },
//   headerCenter: {
//     flex: 1,
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: "800",
//     color: "#0D1B4B",
//   },
//   headerSub: {
//     fontSize: 12,
//     color: "#64748b",
//     marginTop: 2,
//   },
//   headerActions: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   headerBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 8,
//     gap: 4,
//   },
//   headerBtnPrimary: {
//     backgroundColor: "#0D1B4B",
//   },
//   headerBtnOutline: {
//     borderWidth: 1,
//     borderColor: "#0D1B4B",
//   },
//   headerBtnText: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#fff",
//   },

//   content: {
//     flex: 1,
//     padding: 16,
//   },

//   // Status Card
//   statusCard: {
//     backgroundColor: "#0D1B4B",
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 16,
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//   },
//   statusLeft: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 20,
//   },
//   statusLabel: {
//     fontSize: 11,
//     fontWeight: "700",
//     color: "rgba(255,255,255,0.6)",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   statusValue: {
//     fontSize: 18,
//     fontWeight: "800",
//     color: "#fff",
//   },
//   statusDivider: {
//     width: 1,
//     height: 30,
//     backgroundColor: "rgba(255,255,255,0.1)",
//   },
//   statusDotRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 6,
//   },
//   statusDot: {
//     width: 8,
//     height: 8,
//     borderRadius: 4,
//   },
//   statusArchived: {
//     fontSize: 12,
//     color: "rgba(255,255,255,0.6)",
//     fontStyle: "italic",
//   },

//   // Stats
//   statsRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginBottom: 16,
//     gap: 10,
//   },
//   statCard: {
//     flex: 1,
//     padding: 14,
//     borderRadius: 10,
//     borderWidth: 1,
//     flexDirection: "column",
//     alignItems: "center",
//     gap: 12,
//   },
//   statIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 8,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   statValue: {
//     fontSize: 20,
//     fontWeight: "800",
//     color: "#1e293b",
//   },
//   statLabel: {
//     fontSize: 10,
//     fontWeight: "600",
//     color: "#64748b",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },

//   // Table
//   tableCard: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: "#e2e8f0",
//     overflow: "hidden",
//     marginBottom: 16,
//   },
//   tableHeader: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     alignItems: "center",
//     paddingHorizontal: 14,
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#f1f5f9",
//     gap: 8,
//   },
//   tableTitle: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0D1B4B",
//     marginRight: "auto",
//   },
//   searchContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#f8fafc",
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     borderWidth: 1,
//     borderColor: "#e2e8f0",
//     height: 36,
//     flex: 1,
//     minWidth: 100,
//   },
//   searchInput: {
//     flex: 1,
//     fontSize: 14,
//     paddingHorizontal: 6,
//     color: "#1e293b",
//     height: 36,
//   },
//   registerBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#0D1B4B",
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 8,
//     gap: 4,
//   },
//   registerBtnText: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#fff",
//   },

//   tableHeaders: {
//     flexDirection: "row",
//     backgroundColor: "#f1f5f9",
//     paddingVertical: 8,
//     paddingHorizontal: 10,
//     borderBottomWidth: 1,
//     borderBottomColor: "#e2e8f0",
//   },
//   headerCell: {
//     fontSize: 12,
//     fontWeight: "700",
//     color: "#334155",
//   },
//   cell: {
//     fontSize: 13,
//     color: "#475569",
//     paddingVertical: 6,
//   },
//   cellIndex: { width: 30, textAlign: "center" },
//   cellVisitor: { width: 120 },
//   cellPurpose: { width: 100 },
//   cellWhom: { width: 90 },
//   cellGuard: { width: 70 },
//   cellStatus: { width: 60 },
//   cellActions: { width: 100, flexDirection: "row", justifyContent: "center" },

//   visitorRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     borderBottomWidth: 1,
//     borderBottomColor: "#f1f5f9",
//   },
//   visitorAvatar: {
//     width: 32,
//     height: 32,
//     borderRadius: 16,
//     backgroundColor: "#f1f5f9",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 8,
//   },
//   visitorAvatarText: {
//     fontSize: 12,
//     fontWeight: "700",
//     color: "#0D1B4B",
//   },
//   visitorName: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#1e293b",
//   },
//   visitorPhone: {
//     fontSize: 11,
//     color: "#64748b",
//   },
//   guardName: {
//     fontSize: 12,
//     fontWeight: "600",
//     color: "#1e293b",
//   },
//   guardTime: {
//     fontSize: 10,
//     color: "#64748b",
//   },
//   statusChip: {
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     borderRadius: 6,
//     alignSelf: "center",
//   },
//   statusChipText: {
//     fontSize: 11,
//     fontWeight: "700",
//   },
//   actionBtn: {
//     padding: 4,
//     marginHorizontal: 2,
//   },

//   emptyTable: {
//     paddingVertical: 40,
//     alignItems: "center",
//     gap: 8,
//   },
//   emptyText: {
//     fontSize: 14,
//     color: "#94a3b8",
//   },

//   pagination: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     paddingVertical: 12,
//     gap: 16,
//   },
//   pageBtn: {
//     width: 32,
//     height: 32,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#e2e8f0",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   pageBtnDisabled: {
//     borderColor: "#f1f5f9",
//   },
//   pageText: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0D1B4B",
//   },

//   // Empty state
//   emptyContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     paddingHorizontal: 40,
//   },
//   emptyIconContainer: {
//     width: 80,
//     height: 80,
//     borderRadius: 40,
//     backgroundColor: "rgba(13,27,75,0.05)",
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: 20,
//   },
//   emptyTitle: {
//     fontSize: 22,
//     fontWeight: "800",
//     color: "#0D1B4B",
//     marginBottom: 8,
//   },
//   emptyDesc: {
//     fontSize: 14,
//     color: "#64748b",
//     textAlign: "center",
//     lineHeight: 20,
//     marginBottom: 24,
//   },
//   startRegisterBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#0D1B4B",
//     paddingHorizontal: 24,
//     paddingVertical: 12,
//     borderRadius: 12,
//     gap: 8,
//   },
//   startRegisterBtnText: {
//     fontSize: 16,
//     fontWeight: "600",
//     color: "#fff",
//   },

//   // History view
//   historyHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 16,
//     flexWrap: "wrap",
//     gap: 8,
//   },
//   historyTitle: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0D1B4B",
//   },
//   historyFilter: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 8,
//   },
//   historyDateInput: {
//     borderWidth: 1,
//     borderColor: "#e2e8f0",
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     fontSize: 14,
//     width: 130,
//     backgroundColor: "#fff",
//   },
//   historyClear: {
//     padding: 6,
//   },
//   historyClearText: {
//     color: "#0D1B4B",
//     fontWeight: "600",
//     fontSize: 13,
//   },
//   notebookGrid: {
//     justifyContent: "space-between",
//     marginBottom: 12,
//   },
//   notebookCard: {
//     width: (width - 48) / 2,
//     height: 140,
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: "#e2e8f0",
//     overflow: "hidden",
//     position: "relative",
//     marginBottom: 12,
//   },
//   notebookSpine: {
//     position: "absolute",
//     left: 0,
//     top: 0,
//     bottom: 0,
//     width: 10,
//     backgroundColor: "#0D1B4B",
//     borderRightWidth: 2,
//     borderRightColor: "rgba(255,255,255,0.1)",
//   },
//   notebookContent: {
//     flex: 1,
//     paddingLeft: 14,
//     paddingRight: 12,
//     paddingVertical: 12,
//     justifyContent: "space-between",
//   },
//   notebookDay: {
//     fontSize: 24,
//     fontWeight: "900",
//     color: "#0D1B4B",
//   },
//   notebookMonth: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#64748b",
//     marginTop: -2,
//   },
//   notebookFooter: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderTopWidth: 1,
//     borderTopColor: "rgba(13,27,75,0.1)",
//     paddingTop: 8,
//   },
//   notebookEntriesLabel: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#94a3b8",
//     textTransform: "uppercase",
//   },
//   notebookEntriesCount: {
//     fontSize: 18,
//     fontWeight: "800",
//     color: "#0D1B4B",
//   },
//   notebookIcon: {
//     width: 28,
//     height: 28,
//     borderRadius: 14,
//     backgroundColor: "rgba(13,27,75,0.05)",
//     justifyContent: "center",
//     alignItems: "center",
//   },

//   emptyHistory: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     paddingVertical: 60,
//   },
//   emptyHistoryText: {
//     fontSize: 14,
//     color: "#94a3b8",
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
//     width: width - 40,
//     maxWidth: 500,
//     overflow: "hidden",
//   },
//   modalHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     padding: 16,
//     borderBottomWidth: 1,
//     borderBottomColor: "#e2e8f0",
//     gap: 12,
//   },
//   modalAvatar: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     backgroundColor: "#0D1B4B",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0D1B4B",
//   },
//   modalSub: {
//     fontSize: 12,
//     color: "#64748b",
//   },
//   modalBody: {
//     padding: 16,
//   },
//   modalRow: {
//     flexDirection: "row",
//     gap: 12,
//   },
//   modalField: {
//     marginBottom: 12,
//   },
//   fieldLabel: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#1e293b",
//     marginBottom: 4,
//   },
//   fieldInput: {
//     borderWidth: 1,
//     borderColor: "#e2e8f0",
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     paddingVertical: 8,
//     fontSize: 14,
//     backgroundColor: "#fff",
//     color: "#0C1A22",
//   },
//   fieldError: {
//     borderColor: "#ef4444",
//   },
//   fieldErrorText: {
//     fontSize: 11,
//     color: "#ef4444",
//     marginTop: 2,
//   },
//   textArea: {
//     height: 80,
//     textAlignVertical: "top",
//   },
//   modalFooter: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     padding: 16,
//     borderTopWidth: 1,
//     borderTopColor: "#e2e8f0",
//     gap: 8,
//   },
//   modalCancel: {
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     borderRadius: 8,
//   },
//   modalCancelText: {
//     color: "#64748b",
//     fontWeight: "600",
//   },
//   modalSubmit: {
//     backgroundColor: "#0D1B4B",
//     paddingHorizontal: 20,
//     paddingVertical: 8,
//     borderRadius: 8,
//   },
//   modalSubmitText: {
//     color: "#fff",
//     fontWeight: "600",
//   },

//   deleteModal: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 24,
//     width: width - 48,
//     alignItems: "center",
//   },
//   deleteIconContainer: {
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     backgroundColor: "rgba(239,68,68,0.1)",
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: 12,
//   },
//   deleteTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0D1B4B",
//     marginBottom: 4,
//   },
//   deleteDesc: {
//     fontSize: 14,
//     color: "#64748b",
//     textAlign: "center",
//     marginBottom: 20,
//     lineHeight: 20,
//   },
//   deleteActions: {
//     flexDirection: "row",
//     gap: 10,
//   },
//   deleteBtn: {
//     paddingHorizontal: 18,
//     paddingVertical: 8,
//     borderRadius: 8,
//     minWidth: 100,
//     alignItems: "center",
//   },
//   deleteBtnCancel: {
//     backgroundColor: "#f1f5f9",
//   },
//   deleteBtnCancelText: {
//     color: "#64748b",
//     fontWeight: "600",
//   },
//   deleteBtnConfirm: {
//     backgroundColor: "#ef4444",
//   },
//   deleteBtnConfirmText: {
//     color: "#fff",
//     fontWeight: "600",
//   },

//   startModal: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 24,
//     width: width - 48,
//     alignItems: "center",
//   },
//   startTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0D1B4B",
//     marginBottom: 8,
//   },
//   startDesc: {
//     fontSize: 14,
//     color: "#64748b",
//     textAlign: "center",
//     marginBottom: 20,
//     lineHeight: 20,
//   },
//   modalActions: {
//     flexDirection: "row",
//     gap: 10,
//   },
//   modalButton: {
//     paddingHorizontal: 20,
//     paddingVertical: 8,
//     borderRadius: 8,
//     minWidth: 100,
//     alignItems: "center",
//   },
//   modalButtonCancel: {
//     backgroundColor: "#f1f5f9",
//   },
//   modalButtonCancelText: {
//     color: "#64748b",
//     fontWeight: "600",
//   },
//   modalButtonConfirm: {
//     backgroundColor: "#0D1B4B",
//   },
//   modalButtonConfirmText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
// });


// ==========


// screens/LogBookScreen.js

// import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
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
//   StatusBar,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { API_URL } from "@env";
// import { SafeAreaView } from "react-native-safe-area-context";

// const { width } = Dimensions.get("window");

// // ─── Constants ──────────────────────────────────────────────
// const STATUS_CONFIG = {
//   in: { label: "In", bg: "#ecfdf5", text: "#059669" },
//   out: { label: "Out", bg: "#f1f5f9", text: "#64748b" },
// };

// // ─── Helper Functions ──────────────────────────────────────
// const formatDate = (dateStr) => {
//   if (!dateStr) return "—";
//   const d = new Date(dateStr);
//   return d.toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// };

// const formatTime = (dateStr) => {
//   if (!dateStr) return "—";
//   const d = new Date(dateStr);
//   return d
//     .toLocaleTimeString("en-IN", {
//       hour: "2-digit",
//       minute: "2-digit",
//       hour12: true,
//     })
//     .toLowerCase();
// };

// const getInitials = (name) => {
//   if (!name) return "V";
//   return name
//     .split(" ")
//     .map((n) => n[0])
//     .join("")
//     .toUpperCase()
//     .slice(0, 2);
// };

// const isToday = (dateStr) => {
//   if (!dateStr) return false;
//   const today = new Date().toISOString().split("T")[0];
//   const compare = new Date(dateStr).toISOString().split("T")[0];
//   return today === compare;
// };

// // ─── StatCard Component ────────────────────────────────────
// const StatCard = ({ icon, label, value, color, bg }) => (
//   <View style={[styles.statCard, { backgroundColor: bg, borderColor: color + "30" }]}>
//     <View style={[styles.statIcon, { backgroundColor: "#fff" }]}>
//       <Ionicons name={icon} size={24} color={color} />
//     </View>
//     <View>
//       <Text style={styles.statValue}>{value}</Text>
//       <Text style={styles.statLabel}>{label}</Text>
//     </View>
//   </View>
// );

// // ─── NotebookCard Component ───────────────────────────────
// const NotebookCard = ({ date, count, onPress }) => {
//   const d = new Date(date);
//   const day = d.getDate().toString().padStart(2, "0");
//   const month = d.toLocaleString("default", { month: "short" });
//   const year = d.getFullYear();

//   return (
//     <TouchableOpacity style={styles.notebookCard} onPress={onPress} activeOpacity={0.8}>
//       <View style={styles.notebookSpine} />
//       <View style={styles.notebookContent}>
//         <View>
//           <Text style={styles.notebookDay}>{day}</Text>
//           <Text style={styles.notebookMonth}>{month} {year}</Text>
//         </View>
//         <View style={styles.notebookFooter}>
//           <View>
//             <Text style={styles.notebookEntriesLabel}>ENTRIES</Text>
//             <Text style={styles.notebookEntriesCount}>{count}</Text>
//           </View>
//           <View style={styles.notebookIcon}>
//             <Ionicons name="search" size={16} color="#0D1B4B" />
//           </View>
//         </View>
//       </View>
//     </TouchableOpacity>
//   );
// };

// // ─── Main Component ────────────────────────────────────────
// export default function LogBookScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || 1;
//   const highlightVisitorId = route.params?.visitorId || null;
//   const highlightRegisterId = route.params?.registerId || null;
//   const highlightRowRef = useRef(null);

//   // ─── State ──────────────────────────────────────────────
//   const [visitors, setVisitors] = useState([]);
//   const [activeRegister, setActiveRegister] = useState(null);
//   const [registerHistory, setRegisterHistory] = useState([]);
//   const [viewMode, setViewMode] = useState("active");
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [search, setSearch] = useState("");
//   const [page, setPage] = useState(0);
//   const [rowsPerPage, setRowsPerPage] = useState(10);
//   const [historyFilterDate, setHistoryFilterDate] = useState("");

//   // Modal states
//   const [modalVisible, setModalVisible] = useState(false);
//   const [editId, setEditId] = useState(null);
//   const [form, setForm] = useState({
//     visitor_name: "",
//     visitor_phone: "",
//     description: "",
//     whom_to_visit: "",
//   });
//   const [formErrors, setFormErrors] = useState({});
//   const [deleteModalVisible, setDeleteModalVisible] = useState(false);
//   const [deleteTargetId, setDeleteTargetId] = useState(null);
//   const [startDialogVisible, setStartDialogVisible] = useState(false);

//   // ─── User Context (Replace with actual auth context) ──
//   const activeUser = {
//     full_name: "Guard", // Replace with actual user name from context
//     role: "GUARD", // Replace with actual role from context
//   };
//   const canEdit = true; // Replace with actual permission check
//   const canDelete = true; // Replace with actual permission check

//   // ─── API Calls ──────────────────────────────────────────
//   const fetchActiveRegister = useCallback(async (force = false) => {
//     try {
//       const response = await fetch(`${API_URL}/daily-registers/active`);
//       if (!response.ok) throw new Error("Failed to fetch active register");
//       const data = await response.json();
//       setActiveRegister(data);
//       if (data) {
//         await fetchVisitors(data.register_id);
//       } else {
//         setVisitors([]);
//       }
//     } catch (error) {
//       console.error("Fetch active register error:", error);
//     }
//   }, []);

//   const fetchVisitors = useCallback(async (registerId) => {
//     try {
//       const response = await fetch(
//         `${API_URL}/visitors?register_id=${registerId}`
//       );
//       if (!response.ok) throw new Error("Failed to fetch visitors");
//       const data = await response.json();
//       setVisitors(Array.isArray(data) ? data : []);
//     } catch (error) {
//       console.error("Fetch visitors error:", error);
//     }
//   }, []);

//   const fetchHistory = useCallback(async (date = "") => {
//     try {
//       const params = new URLSearchParams();
//       if (date) params.append("date", date);
//       const url = `${API_URL}/daily-registers/history?${params.toString()}`;
//       const response = await fetch(url);
//       if (!response.ok) throw new Error("Failed to fetch history");
//       const data = await response.json();
//       setRegisterHistory(Array.isArray(data) ? data : []);
//     } catch (error) {
//       console.error("Fetch history error:", error);
//     }
//   }, []);

//   const fetchAllData = useCallback(async () => {
//     setLoading(true);
//     await fetchActiveRegister();
//     await fetchHistory();
//     setLoading(false);
//   }, [fetchActiveRegister, fetchHistory]);

//   useEffect(() => {
//     fetchAllData();
//   }, [fetchAllData]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchAllData().then(() => setRefreshing(false));
//   };

//   // ─── Handle highlight from notification ──────────────────
//   useEffect(() => {
//     if (highlightRegisterId) {
//       const loadRegister = async () => {
//         try {
//           const response = await fetch(
//             `${API_URL}/visitors?register_id=${highlightRegisterId}`
//           );
//           if (!response.ok) throw new Error("Failed to fetch visitors");
//           const data = await response.json();
//           setVisitors(Array.isArray(data) ? data : []);
          
//           const activeRes = await fetch(`${API_URL}/daily-registers/active`);
//           const active = await activeRes.json();
//           if (active && active.register_id === highlightRegisterId) {
//             setActiveRegister(active);
//             setViewMode("active");
//           } else {
//             setViewMode("active");
//             const historyRes = await fetch(`${API_URL}/daily-registers/history`);
//             const history = await historyRes.json();
//             const reg = history.find((r) => r.register_id === highlightRegisterId);
//             if (reg) setActiveRegister(reg);
//           }
//         } catch (error) {
//           console.error("Failed to load register from notification:", error);
//         }
//       };
//       loadRegister();
//     }
//   }, [highlightRegisterId]);

//   // Scroll to highlighted visitor
//   useEffect(() => {
//     if (highlightVisitorId && highlightRowRef.current) {
//       setTimeout(() => {
//         highlightRowRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
//       }, 500);
//     }
//   }, [visitors, highlightVisitorId]);

//   // ─── Handlers ─────────────────────────────────────────────
//   const handleStartRegister = async () => {
//     try {
//       const payload = {
//         guard_name: activeUser.full_name,
//         school_id: schoolId,
//       };
//       const response = await fetch(`${API_URL}/daily-registers/start`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Failed to start register");
//       const data = await response.json();
//       setActiveRegister(data);
//       if (data) fetchVisitors(data.register_id);
//       Alert.alert("Success", "Daily register started.");
//       setStartDialogVisible(false);
//     } catch (error) {
//       Alert.alert("Error", "Failed to start register.");
//     }
//   };

//   const handleSubmit = async () => {
//     // Validate
//     const errors = {};
//     if (!form.visitor_name.trim()) errors.visitor_name = "Name is required";
//     if (!form.visitor_phone.trim()) errors.visitor_phone = "Phone is required";
//     else if (!/^\d{10}$/.test(form.visitor_phone.trim()))
//       errors.visitor_phone = "Phone must be 10 digits";
//     if (!form.description.trim()) errors.description = "Purpose is required";
//     if (!form.whom_to_visit.trim()) errors.whom_to_visit = "Person to visit is required";
//     setFormErrors(errors);
//     if (Object.keys(errors).length > 0) return;

//     try {
//       const payload = {
//         ...form,
//         register_id: activeRegister?.register_id,
//         checked_in_by: activeUser.full_name,
//       };
//       const url = editId
//         ? `${API_URL}/visitors/${editId}`
//         : `${API_URL}/visitors`;
//       const method = editId ? "PUT" : "POST";
//       const response = await fetch(url, {
//         method,
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Operation failed");
//       const data = await response.json();
//       if (editId) {
//         setVisitors((prev) =>
//           prev.map((v) => (v.visitor_id === editId ? data : v))
//         );
//         Alert.alert("Success", "Visitor updated.");
//       } else {
//         setVisitors((prev) => [data, ...prev]);
//         Alert.alert("Success", "Visitor registered.");
//       }
//       setModalVisible(false);
//       setForm({ visitor_name: "", visitor_phone: "", description: "", whom_to_visit: "" });
//       setEditId(null);
//     } catch (error) {
//       Alert.alert("Error", "Operation failed.");
//     }
//   };

//   const updateStatus = async (id, status) => {
//     try {
//       const payload = { status, guardName: activeUser.full_name };
//       const response = await fetch(`${API_URL}/visitors/${id}/status`, {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Failed to update status");
//       const data = await response.json();
//       setVisitors((prev) =>
//         prev.map((v) => (v.visitor_id === id ? data : v))
//       );
//       Alert.alert("Info", `Status updated to ${status}`);
//     } catch (error) {
//       Alert.alert("Error", "Failed to update status.");
//     }
//   };

//   const openEdit = (visitor) => {
//     setForm({
//       visitor_name: visitor.visitor_name || "",
//       visitor_phone: visitor.visitor_phone || "",
//       description: visitor.description || "",
//       whom_to_visit: visitor.whom_to_visit || "",
//     });
//     setEditId(visitor.visitor_id);
//     setFormErrors({});
//     setModalVisible(true);
//   };

//   const handleDelete = (id) => {
//     setDeleteTargetId(id);
//     setDeleteModalVisible(true);
//   };

//   const confirmDelete = async () => {
//     if (!deleteTargetId) return;
//     try {
//       const response = await fetch(`${API_URL}/visitors/${deleteTargetId}`, {
//         method: "DELETE",
//       });
//       if (!response.ok) throw new Error("Delete failed");
//       setVisitors((prev) => prev.filter((v) => v.visitor_id !== deleteTargetId));
//       Alert.alert("Success", "Record deleted.");
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete record.");
//     } finally {
//       setDeleteModalVisible(false);
//       setDeleteTargetId(null);
//     }
//   };

//   // ─── Filtered & Paginated ──────────────────────────────
//   const filteredVisitors = useMemo(() => {
//     const q = search.toLowerCase();
//     return visitors.filter(
//       (v) =>
//         (v.visitor_name || "").toLowerCase().includes(q) ||
//         (v.whom_to_visit || "").toLowerCase().includes(q) ||
//         (v.visitor_phone || "").includes(q)
//     );
//   }, [visitors, search]);

//   const paginatedVisitors = useMemo(() => {
//     const start = page * rowsPerPage;
//     const end = start + rowsPerPage;
//     return filteredVisitors.slice(start, end);
//   }, [filteredVisitors, page, rowsPerPage]);

//   const totalPages = Math.ceil(filteredVisitors.length / rowsPerPage);

//   // ─── Render Visitor Row ─────────────────────────────────
//   const renderVisitor = ({ item, index }) => {
//     const globalIndex = page * rowsPerPage + index + 1;
//     const isIn = item.status === "in";
//     const statusConfig = STATUS_CONFIG[item.status] || STATUS_CONFIG.out;
//     const isActiveRegisterToday = activeRegister && isToday(activeRegister.register_date);
//     const isHighlighted = item.visitor_id === highlightVisitorId;

//     return (
//       <View 
//         style={[styles.visitorRow, isHighlighted && styles.highlightedRow]}
//         ref={isHighlighted ? highlightRowRef : null}
//       >
//         <Text style={[styles.cell, styles.cellIndex]}>{globalIndex}</Text>
        
//         <View style={[styles.cell, styles.cellVisitor]}>
//           <View style={styles.visitorAvatar}>
//             <Text style={styles.visitorAvatarText}>{getInitials(item.visitor_name)}</Text>
//           </View>
//           <View>
//             <Text style={styles.visitorName}>{item.visitor_name}</Text>
//             <Text style={styles.visitorPhone}>{item.visitor_phone}</Text>
//           </View>
//         </View>
        
//         <Text style={[styles.cell, styles.cellPurpose]} numberOfLines={1}>
//           {item.description}
//         </Text>
        
//         <Text style={[styles.cell, styles.cellWhom]} numberOfLines={1}>
//           {item.whom_to_visit}
//         </Text>
        
//         <View style={[styles.cell, styles.cellGuard]}>
//           <Text style={styles.guardName}>{item.checked_in_by || "—"}</Text>
//           <Text style={styles.guardTime}>{formatTime(item.check_in_time)}</Text>
//         </View>
        
//         <View style={[styles.cell, styles.cellGuard]}>
//           <Text style={styles.guardName}>{item.checked_out_by || "—"}</Text>
//           <Text style={styles.guardTime}>{formatTime(item.check_out_time)}</Text>
//         </View>
        
//         <View style={[styles.cell, styles.cellStatus]}>
//           <View style={[styles.statusChip, { backgroundColor: statusConfig.bg }]}>
//             <Text style={[styles.statusChipText, { color: statusConfig.text }]}>
//               {statusConfig.label}
//             </Text>
//           </View>
//         </View>
        
//         <View style={[styles.cell, styles.cellActions]}>
//           {isActiveRegisterToday && isIn && (
//             <TouchableOpacity
//               style={styles.actionBtn}
//               onPress={() => updateStatus(item.visitor_id, "out")}
//             >
//               <Ionicons name="exit-outline" size={18} color="#0284c7" />
//             </TouchableOpacity>
//           )}
//           {isActiveRegisterToday && (
//             <>
//               {canEdit && (
//                 <TouchableOpacity style={styles.actionBtn} onPress={() => openEdit(item)}>
//                   <Ionicons name="create-outline" size={18} color="#0D1B4B" />
//                 </TouchableOpacity>
//               )}
//               {canDelete && (
//                 <TouchableOpacity style={styles.actionBtn} onPress={() => handleDelete(item.visitor_id)}>
//                   <Ionicons name="trash-outline" size={18} color="#ef4444" />
//                 </TouchableOpacity>
//               )}
//             </>
//           )}
//         </View>
//       </View>
//     );
//   };

//   // ─── Render History Notebooks ───────────────────────────
//   const renderNotebook = ({ item }) => (
//     <NotebookCard
//       date={item.register_date}
//       count={item.visitor_count || 0}
//       onPress={() => {
//         fetchVisitors(item.register_id);
//         setActiveRegister(item);
//         setViewMode("active");
//       }}
//     />
//   );

//   // ─── Main Render ─────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0D1B4B" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading...</Text>
//       </SafeAreaView>
//     );
//   }

//   const isActiveRegisterToday = activeRegister && isToday(activeRegister.register_date);

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#fff" />

//       {/* ─── Header ──────────────────────────────────────────── */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity>
//         <View style={styles.headerCenter}>
//           <Text style={styles.headerTitle}>Log Book / Visitors</Text>
//           <Text style={styles.headerSub}>
//             {viewMode === "active"
//               ? "Manage school visitor registration and check-in/out logs."
//               : "View history of all daily visitor registers."}
//           </Text>
//         </View>
//         <View style={styles.headerActions}>
//           {viewMode === "history" ? (
//             <TouchableOpacity
//               style={[styles.headerBtn, styles.headerBtnPrimary]}
//               onPress={() => {
//                 fetchActiveRegister();
//                 setViewMode("active");
//               }}
//             >
//               <Ionicons name="arrow-back" size={18} color="#fff" />
//               <Text style={styles.headerBtnText}>Back</Text>
//             </TouchableOpacity>
//           ) : (
//             <TouchableOpacity
//               style={[styles.headerBtn, styles.headerBtnOutline]}
//               onPress={() => {
//                 fetchHistory();
//                 setViewMode("history");
//               }}
//             >
//               <Ionicons name="time" size={18} color="#0D1B4B" />
//               <Text style={[styles.headerBtnText, { color: "#0D1B4B" }]}>History</Text>
//             </TouchableOpacity>
//           )}
//         </View>
//        </View>

//       {/* ─── Active Register View ──────────────────────────── */}
//       {viewMode === "active" ? (
//         activeRegister ? (
//           <ScrollView
//             style={styles.content}
//             refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//             showsVerticalScrollIndicator={false}
//           >
//             {/* Status Card */}
//             <View style={styles.statusCard}>
//               <View style={styles.statusLeft}>
//                 <View>
//                   <Text style={styles.statusLabel}>Current Date</Text>
//                   <Text style={styles.statusValue}>{formatDate(activeRegister.register_date)}</Text>
//                 </View>
//                 <View style={styles.statusDivider} />
//                 <View>
//                   <Text style={styles.statusLabel}>Register Status</Text>
//                   <View style={styles.statusDotRow}>
//                     <View style={[styles.statusDot, { backgroundColor: isActiveRegisterToday ? "#10b981" : "#94a3b8" }]} />
//                     <Text style={styles.statusValue}>
//                       {isActiveRegisterToday ? "Active" : "Archived"}
//                     </Text>
//                   </View>
//                 </View>
//               </View>
//               {!isActiveRegisterToday && (
//                 <Text style={styles.statusArchived}>Archived register — view only</Text>
//               )}
//             </View>

//             {/* Stats */}
//             <View style={styles.statsRow}>
//               <StatCard
//                 icon="people-outline"
//                 label="Today's Visitors"
//                 value={visitors.length}
//                 color="#0D1B4B"
//                 bg="#f1f5f9"
//               />
//               <StatCard
//                 icon="checkmark-circle-outline"
//                 label="Currently In"
//                 value={visitors.filter((v) => v.status === "in").length}
//                 color="#10b981"
//                 bg="#f0fdf4"
//               />
//               <StatCard
//                 icon="close-circle-outline"
//                 label="Checked Out"
//                 value={visitors.filter((v) => v.status === "out").length}
//                 color="#64748b"
//                 bg="#f8fafc"
//               />
//             </View>

//             {/* Visitor Table */}
//             <View style={styles.tableCard}>
//               <View style={styles.tableHeader}>
//                 <Text style={styles.tableTitle}>Current Visitors</Text>
//                 <View style={styles.searchContainer}>
//                   <Ionicons name="search" size={18} color="#94a3b8" />
//                   <TextInput
//                     style={styles.searchInput}
//                     placeholder="Search visitors..."
//                     value={search}
//                     onChangeText={(v) => {
//                       setSearch(v);
//                       setPage(0);
//                     }}
//                     placeholderTextColor="#94a3b8"
//                   />
//                 </View>
//                 {isActiveRegisterToday && activeUser?.role === "GUARD" && (
//                   <TouchableOpacity
//                     style={styles.registerBtn}
//                     onPress={() => {
//                       setEditId(null);
//                       setForm({ visitor_name: "", visitor_phone: "", description: "", whom_to_visit: "" });
//                       setFormErrors({});
//                       setModalVisible(true);
//                     }}
//                   >
//                     <Ionicons name="add" size={20} color="#fff" />
//                     <Text style={styles.registerBtnText}>Register Visitor</Text>
//                   </TouchableOpacity>
//                 )}
//               </View>

//               {/* Table Headers */}
//               <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//                 <View style={styles.tableHeaders}>
//                   <Text style={[styles.headerCell, styles.cellIndex]}>#</Text>
//                   <Text style={[styles.headerCell, styles.cellVisitor]}>Visitor</Text>
//                   <Text style={[styles.headerCell, styles.cellPurpose]}>Purpose</Text>
//                   <Text style={[styles.headerCell, styles.cellWhom]}>Whom</Text>
//                   <Text style={[styles.headerCell, styles.cellGuard]}>In Guard</Text>
//                   <Text style={[styles.headerCell, styles.cellGuard]}>Out Guard</Text>
//                   <Text style={[styles.headerCell, styles.cellStatus]}>Status</Text>
//                   <Text style={[styles.headerCell, styles.cellActions]}>Actions</Text>
//                 </View>
//               </ScrollView>

//               {filteredVisitors.length === 0 ? (
//                 <View style={styles.emptyTable}>
//                   <Ionicons name="shield-outline" size={48} color="#e2e8f0" />
//                   <Text style={styles.emptyText}>No visitor logs found for this register.</Text>
//                 </View>
//               ) : (
//                 <FlatList
//                   data={paginatedVisitors}
//                   keyExtractor={(item) => String(item.visitor_id)}
//                   renderItem={renderVisitor}
//                   scrollEnabled={false}
//                   ListFooterComponent={
//                     totalPages > 1 ? (
//                       <View style={styles.pagination}>
//                         <TouchableOpacity
//                           style={[styles.pageBtn, page === 0 && styles.pageBtnDisabled]}
//                           onPress={() => setPage(page - 1)}
//                           disabled={page === 0}
//                         >
//                           <Ionicons name="chevron-back" size={20} color={page === 0 ? "#CBD5E1" : "#0C1A22"} />
//                         </TouchableOpacity>
//                         <Text style={styles.pageText}>
//                           {page + 1} of {totalPages}
//                         </Text>
//                         <TouchableOpacity
//                           style={[styles.pageBtn, page >= totalPages - 1 && styles.pageBtnDisabled]}
//                           onPress={() => setPage(page + 1)}
//                           disabled={page >= totalPages - 1}
//                         >
//                           <Ionicons name="chevron-forward" size={20} color={page >= totalPages - 1 ? "#CBD5E1" : "#0C1A22"} />
//                         </TouchableOpacity>
//                       </View>
//                     ) : null
//                   }
//                 />
//               )}
//             </View>
//           </ScrollView>
//         ) : (
//           /* No Active Register */
//           <View style={styles.emptyContainer}>
//             <View style={styles.emptyIconContainer}>
//               <Ionicons name="shield-outline" size={40} color="#0D1B4B" />
//             </View>
//             <Text style={styles.emptyTitle}>No Active Register</Text>
//             <Text style={styles.emptyDesc}>
//               A daily visitor register hasn't been started for today yet. Start a new notebook
//               to begin recording visitors at the gate.
//             </Text>
//             <TouchableOpacity
//               style={styles.startRegisterBtn}
//               onPress={() => setStartDialogVisible(true)}
//             >
//               <Ionicons name="play" size={20} color="#fff" />
//               <Text style={styles.startRegisterBtnText}>Start New Register</Text>
//             </TouchableOpacity>
//           </View>
//         )
//       ) : (
//         /* ─── History View ─────────────────────────────────── */
//         <View style={styles.content}>
//           <View style={styles.historyHeader}>
//             <Text style={styles.historyTitle}>Select a Notebook to View Records</Text>
//             <View style={styles.historyFilter}>
//               <TextInput
//                 style={styles.historyDateInput}
//                 placeholder="YYYY-MM-DD"
//                 value={historyFilterDate}
//                 onChangeText={(v) => {
//                   setHistoryFilterDate(v);
//                   fetchHistory(v);
//                 }}
//                 placeholderTextColor="#94a3b8"
//               />
//               {historyFilterDate ? (
//                 <TouchableOpacity
//                   style={styles.historyClear}
//                   onPress={() => {
//                     setHistoryFilterDate("");
//                     fetchHistory("");
//                   }}
//                 >
//                   <Text style={styles.historyClearText}>Clear</Text>
//                 </TouchableOpacity>
//               ) : null}
//             </View>
//           </View>

//           <FlatList
//             data={registerHistory}
//             keyExtractor={(item) => String(item.register_id)}
//             renderItem={renderNotebook}
//             numColumns={2}
//             columnWrapperStyle={styles.notebookGrid}
//             refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//             ListEmptyComponent={
//               <View style={styles.emptyHistory}>
//                 <Text style={styles.emptyHistoryText}>No notebooks found for this period.</Text>
//               </View>
//             }
//             showsVerticalScrollIndicator={false}
//           />
//         </View>
//       )}

//       {/* ─── Add/Edit Modal ────────────────────────────────── */}
//       <Modal visible={modalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <View style={styles.modalHeader}>
//               <View style={styles.modalAvatar}>
//                 <Ionicons name="shield" size={20} color="#fff" />
//               </View>
//               <View>
//                 <Text style={styles.modalTitle}>
//                   {editId ? "Modify Visitor Entry" : "New Visitor Registration"}
//                 </Text>
//                 <Text style={styles.modalSub}>
//                   {editId ? "Update details for this visitor log." : "Register a new visitor."}
//                 </Text>
//               </View>
//             </View>
//             <View style={styles.modalBody}>
//               <View style={styles.modalRow}>
//                 <View style={[styles.modalField, { flex: 1, marginRight: 6 }]}>
//                   <Text style={styles.fieldLabel}>Full Name *</Text>
//                   <TextInput
//                     style={[styles.fieldInput, formErrors.visitor_name && styles.fieldError]}
//                     value={form.visitor_name}
//                     onChangeText={(v) => setForm({ ...form, visitor_name: v })}
//                     placeholder="Enter name"
//                   />
//                   {formErrors.visitor_name && (
//                     <Text style={styles.fieldErrorText}>{formErrors.visitor_name}</Text>
//                   )}
//                 </View>
//                 <View style={[styles.modalField, { flex: 1, marginLeft: 6 }]}>
//                   <Text style={styles.fieldLabel}>Phone Number *</Text>
//                   <TextInput
//                     style={[styles.fieldInput, formErrors.visitor_phone && styles.fieldError]}
//                     value={form.visitor_phone}
//                     onChangeText={(v) => {
//                       const cleaned = v.replace(/\D/g, "").slice(0, 10);
//                       setForm({ ...form, visitor_phone: cleaned });
//                     }}
//                     keyboardType="phone-pad"
//                     placeholder="10-digit phone"
//                   />
//                   {formErrors.visitor_phone && (
//                     <Text style={styles.fieldErrorText}>{formErrors.visitor_phone}</Text>
//                   )}
//                 </View>
//               </View>
//               <View style={styles.modalField}>
//                 <Text style={styles.fieldLabel}>Purpose of Visit *</Text>
//                 <TextInput
//                   style={[styles.fieldInput, styles.textArea, formErrors.description && styles.fieldError]}
//                   value={form.description}
//                   onChangeText={(v) => setForm({ ...form, description: v })}
//                   placeholder="Reason for visit"
//                   multiline
//                   numberOfLines={3}
//                 />
//                 {formErrors.description && (
//                   <Text style={styles.fieldErrorText}>{formErrors.description}</Text>
//                 )}
//               </View>
//               <View style={styles.modalField}>
//                 <Text style={styles.fieldLabel}>Person to Visit (Name/Role) *</Text>
//                 <TextInput
//                   style={[styles.fieldInput, formErrors.whom_to_visit && styles.fieldError]}
//                   value={form.whom_to_visit}
//                   onChangeText={(v) => setForm({ ...form, whom_to_visit: v })}
//                   placeholder="Enter name or role"
//                 />
//                 {formErrors.whom_to_visit && (
//                   <Text style={styles.fieldErrorText}>{formErrors.whom_to_visit}</Text>
//                 )}
//               </View>
//             </View>
//             <View style={styles.modalFooter}>
//               <TouchableOpacity style={styles.modalCancel} onPress={() => setModalVisible(false)}>
//                 <Text style={styles.modalCancelText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={styles.modalSubmit} onPress={handleSubmit}>
//                 <Text style={styles.modalSubmitText}>{editId ? "Update Log" : "Complete Registration"}</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Delete Confirmation Modal ─────────────────────── */}
//       <Modal visible={deleteModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.deleteModal}>
//             <View style={styles.deleteIconContainer}>
//               <Ionicons name="trash" size={32} color="#ef4444" />
//             </View>
//             <Text style={styles.deleteTitle}>Confirm Deletion</Text>
//             <Text style={styles.deleteDesc}>
//               Are you sure you want to delete this visitor record? This action cannot be undone.
//             </Text>
//             <View style={styles.deleteActions}>
//               <TouchableOpacity
//                 style={[styles.deleteBtn, styles.deleteBtnCancel]}
//                 onPress={() => setDeleteModalVisible(false)}
//               >
//                 <Text style={styles.deleteBtnCancelText}>No, Keep it</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.deleteBtn, styles.deleteBtnConfirm]}
//                 onPress={confirmDelete}
//               >
//                 <Text style={styles.deleteBtnConfirmText}>Yes, Delete</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Start Register Dialog ─────────────────────────── */}
//       <Modal visible={startDialogVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.startModal}>
//             <Ionicons name="play-circle" size={48} color="#0D1B4B" style={{ alignSelf: "center" }} />
//             <Text style={styles.startTitle}>Start New Register</Text>
//             <Text style={styles.startDesc}>
//               A new daily register will be created for today's date. You can then start
//               recording visitors.
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.modalButtonCancel]}
//                 onPress={() => setStartDialogVisible(false)}
//               >
//                 <Text style={styles.modalButtonCancelText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.modalButtonConfirm]}
//                 onPress={handleStartRegister}
//               >
//                 <Text style={styles.modalButtonConfirmText}>Start Register</Text>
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
//     backgroundColor: "#f8fafc",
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
//     borderBottomColor: "#e2e8f0",
//   },
//   backButton: {
//     marginRight: 12,
//   },
//   headerCenter: {
//     flex: 1,
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: "800",
//     color: "#0D1B4B",
//   },
//   headerSub: {
//     fontSize: 12,
//     color: "#64748b",
//     marginTop: 2,
//   },
//   headerActions: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   headerBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 8,
//     gap: 4,
//   },
//   headerBtnPrimary: {
//     backgroundColor: "#0D1B4B",
//   },
//   headerBtnOutline: {
//     borderWidth: 1,
//     borderColor: "#0D1B4B",
//   },
//   headerBtnText: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#fff",
//   },

//   content: {
//     flex: 1,
//     padding: 16,
//   },

//   // Status Card
//   statusCard: {
//     backgroundColor: "#0D1B4B",
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 16,
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//   },
//   statusLeft: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 20,
//   },
//   statusLabel: {
//     fontSize: 11,
//     fontWeight: "700",
//     color: "rgba(255,255,255,0.6)",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   statusValue: {
//     fontSize: 18,
//     fontWeight: "800",
//     color: "#fff",
//   },
//   statusDivider: {
//     width: 1,
//     height: 30,
//     backgroundColor: "rgba(255,255,255,0.1)",
//   },
//   statusDotRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 6,
//   },
//   statusDot: {
//     width: 8,
//     height: 8,
//     borderRadius: 4,
//   },
//   statusArchived: {
//     fontSize: 12,
//     color: "rgba(255,255,255,0.6)",
//     fontStyle: "italic",
//   },

//   // Stats
//   statsRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginBottom: 16,
//     gap: 10,
//   },
//   statCard: {
//     flex: 1,
//     padding: 14,
//     borderRadius: 10,
//     borderWidth: 1,
//     flexDirection: "column",
//     alignItems: "center",
//     gap: 12,
//   },
//   statIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 8,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   statValue: {
//     fontSize: 20,
//     fontWeight: "800",
//     color: "#1e293b",
//   },
//   statLabel: {
//     fontSize: 10,
//     fontWeight: "600",
//     color: "#64748b",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },

//   // Table
//   tableCard: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: "#e2e8f0",
//     overflow: "hidden",
//     marginBottom: 16,
//   },
//   tableHeader: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     alignItems: "center",
//     paddingHorizontal: 14,
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#f1f5f9",
//     gap: 8,
//   },
//   tableTitle: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0D1B4B",
//     marginRight: "auto",
//   },
//   searchContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#f8fafc",
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     borderWidth: 1,
//     borderColor: "#e2e8f0",
//     height: 36,
//     flex: 1,
//     minWidth: 100,
//   },
//   searchInput: {
//     flex: 1,
//     fontSize: 14,
//     paddingHorizontal: 6,
//     color: "#1e293b",
//     height: 36,
//   },
//   registerBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#0D1B4B",
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 8,
//     gap: 4,
//   },
//   registerBtnText: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#fff",
//   },

//   tableHeaders: {
//     flexDirection: "row",
//     backgroundColor: "#f1f5f9",
//     paddingVertical: 8,
//     paddingHorizontal: 10,
//     borderBottomWidth: 1,
//     borderBottomColor: "#e2e8f0",
//     minWidth: 700,
//   },
//   headerCell: {
//     fontSize: 12,
//     fontWeight: "700",
//     color: "#334155",
//   },
//   cell: {
//     fontSize: 13,
//     color: "#475569",
//     paddingVertical: 6,
//   },
//   cellIndex: { width: 30, textAlign: "center" },
//   cellVisitor: { width: 120 },
//   cellPurpose: { width: 100 },
//   cellWhom: { width: 80 },
//   cellGuard: { width: 70 },
//   cellStatus: { width: 60 },
//   cellActions: { width: 100, flexDirection: "row", justifyContent: "center" },

//   visitorRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     borderBottomWidth: 1,
//     borderBottomColor: "#f1f5f9",
//     minWidth: 700,
//   },
//   highlightedRow: {
//     backgroundColor: "rgba(91,184,212,0.15)",
//     borderWidth: 2,
//     borderColor: "#5BB8D4",
//   },
//   visitorAvatar: {
//     width: 32,
//     height: 32,
//     borderRadius: 16,
//     backgroundColor: "#f1f5f9",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 8,
//   },
//   visitorAvatarText: {
//     fontSize: 12,
//     fontWeight: "700",
//     color: "#0D1B4B",
//   },
//   visitorName: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#1e293b",
//   },
//   visitorPhone: {
//     fontSize: 11,
//     color: "#64748b",
//   },
//   guardName: {
//     fontSize: 12,
//     fontWeight: "600",
//     color: "#1e293b",
//   },
//   guardTime: {
//     fontSize: 10,
//     color: "#64748b",
//   },
//   statusChip: {
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     borderRadius: 6,
//     alignSelf: "center",
//   },
//   statusChipText: {
//     fontSize: 11,
//     fontWeight: "700",
//   },
//   actionBtn: {
//     padding: 4,
//     marginHorizontal: 2,
//   },

//   emptyTable: {
//     paddingVertical: 40,
//     alignItems: "center",
//     gap: 8,
//   },
//   emptyText: {
//     fontSize: 14,
//     color: "#94a3b8",
//   },

//   pagination: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     paddingVertical: 12,
//     gap: 16,
//   },
//   pageBtn: {
//     width: 32,
//     height: 32,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#e2e8f0",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   pageBtnDisabled: {
//     borderColor: "#f1f5f9",
//   },
//   pageText: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0D1B4B",
//   },

//   // Empty state
//   emptyContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     paddingHorizontal: 40,
//   },
//   emptyIconContainer: {
//     width: 80,
//     height: 80,
//     borderRadius: 40,
//     backgroundColor: "rgba(13,27,75,0.05)",
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: 20,
//   },
//   emptyTitle: {
//     fontSize: 22,
//     fontWeight: "800",
//     color: "#0D1B4B",
//     marginBottom: 8,
//   },
//   emptyDesc: {
//     fontSize: 14,
//     color: "#64748b",
//     textAlign: "center",
//     lineHeight: 20,
//     marginBottom: 24,
//   },
//   startRegisterBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#0D1B4B",
//     paddingHorizontal: 24,
//     paddingVertical: 12,
//     borderRadius: 12,
//     gap: 8,
//   },
//   startRegisterBtnText: {
//     fontSize: 16,
//     fontWeight: "600",
//     color: "#fff",
//   },

//   // History view
//   historyHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 16,
//     flexWrap: "wrap",
//     gap: 8,
//   },
//   historyTitle: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0D1B4B",
//   },
//   historyFilter: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 8,
//   },
//   historyDateInput: {
//     borderWidth: 1,
//     borderColor: "#e2e8f0",
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     fontSize: 14,
//     width: 130,
//     backgroundColor: "#fff",
//   },
//   historyClear: {
//     padding: 6,
//   },
//   historyClearText: {
//     color: "#0D1B4B",
//     fontWeight: "600",
//     fontSize: 13,
//   },
//   notebookGrid: {
//     justifyContent: "space-between",
//     marginBottom: 12,
//   },
//   notebookCard: {
//     width: (width - 48) / 2,
//     height: 140,
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: "#e2e8f0",
//     overflow: "hidden",
//     position: "relative",
//     marginBottom: 12,
//   },
//   notebookSpine: {
//     position: "absolute",
//     left: 0,
//     top: 0,
//     bottom: 0,
//     width: 10,
//     backgroundColor: "#0D1B4B",
//     borderRightWidth: 2,
//     borderRightColor: "rgba(255,255,255,0.1)",
//   },
//   notebookContent: {
//     flex: 1,
//     paddingLeft: 14,
//     paddingRight: 12,
//     paddingVertical: 12,
//     justifyContent: "space-between",
//   },
//   notebookDay: {
//     fontSize: 24,
//     fontWeight: "900",
//     color: "#0D1B4B",
//   },
//   notebookMonth: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#64748b",
//     marginTop: -2,
//   },
//   notebookFooter: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderTopWidth: 1,
//     borderTopColor: "rgba(13,27,75,0.1)",
//     paddingTop: 8,
//   },
//   notebookEntriesLabel: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#94a3b8",
//     textTransform: "uppercase",
//   },
//   notebookEntriesCount: {
//     fontSize: 18,
//     fontWeight: "800",
//     color: "#0D1B4B",
//   },
//   notebookIcon: {
//     width: 28,
//     height: 28,
//     borderRadius: 14,
//     backgroundColor: "rgba(13,27,75,0.05)",
//     justifyContent: "center",
//     alignItems: "center",
//   },

//   emptyHistory: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     paddingVertical: 60,
//   },
//   emptyHistoryText: {
//     fontSize: 14,
//     color: "#94a3b8",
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
//     width: width - 40,
//     maxWidth: 500,
//     overflow: "hidden",
//   },
//   modalHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     padding: 16,
//     borderBottomWidth: 1,
//     borderBottomColor: "#e2e8f0",
//     gap: 12,
//   },
//   modalAvatar: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     backgroundColor: "#0D1B4B",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0D1B4B",
//   },
//   modalSub: {
//     fontSize: 12,
//     color: "#64748b",
//   },
//   modalBody: {
//     padding: 16,
//   },
//   modalRow: {
//     flexDirection: "row",
//     gap: 12,
//   },
//   modalField: {
//     marginBottom: 12,
//   },
//   fieldLabel: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#1e293b",
//     marginBottom: 4,
//   },
//   fieldInput: {
//     borderWidth: 1,
//     borderColor: "#e2e8f0",
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     paddingVertical: 8,
//     fontSize: 14,
//     backgroundColor: "#fff",
//     color: "#0C1A22",
//   },
//   fieldError: {
//     borderColor: "#ef4444",
//   },
//   fieldErrorText: {
//     fontSize: 11,
//     color: "#ef4444",
//     marginTop: 2,
//   },
//   textArea: {
//     height: 80,
//     textAlignVertical: "top",
//   },
//   modalFooter: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     padding: 16,
//     borderTopWidth: 1,
//     borderTopColor: "#e2e8f0",
//     gap: 8,
//   },
//   modalCancel: {
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     borderRadius: 8,
//   },
//   modalCancelText: {
//     color: "#64748b",
//     fontWeight: "600",
//   },
//   modalSubmit: {
//     backgroundColor: "#0D1B4B",
//     paddingHorizontal: 20,
//     paddingVertical: 8,
//     borderRadius: 8,
//   },
//   modalSubmitText: {
//     color: "#fff",
//     fontWeight: "600",
//   },

//   deleteModal: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 24,
//     width: width - 48,
//     alignItems: "center",
//   },
//   deleteIconContainer: {
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     backgroundColor: "rgba(239,68,68,0.1)",
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: 12,
//   },
//   deleteTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0D1B4B",
//     marginBottom: 4,
//   },
//   deleteDesc: {
//     fontSize: 14,
//     color: "#64748b",
//     textAlign: "center",
//     marginBottom: 20,
//     lineHeight: 20,
//   },
//   deleteActions: {
//     flexDirection: "row",
//     gap: 10,
//   },
//   deleteBtn: {
//     paddingHorizontal: 18,
//     paddingVertical: 8,
//     borderRadius: 8,
//     minWidth: 100,
//     alignItems: "center",
//   },
//   deleteBtnCancel: {
//     backgroundColor: "#f1f5f9",
//   },
//   deleteBtnCancelText: {
//     color: "#64748b",
//     fontWeight: "600",
//   },
//   deleteBtnConfirm: {
//     backgroundColor: "#ef4444",
//   },
//   deleteBtnConfirmText: {
//     color: "#fff",
//     fontWeight: "600",
//   },

//   startModal: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 24,
//     width: width - 48,
//     alignItems: "center",
//   },
//   startTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0D1B4B",
//     marginBottom: 8,
//   },
//   startDesc: {
//     fontSize: 14,
//     color: "#64748b",
//     textAlign: "center",
//     marginBottom: 20,
//     lineHeight: 20,
//   },
//   modalActions: {
//     flexDirection: "row",
//     gap: 10,
//   },
//   modalButton: {
//     paddingHorizontal: 20,
//     paddingVertical: 8,
//     borderRadius: 8,
//     minWidth: 100,
//     alignItems: "center",
//   },
//   modalButtonCancel: {
//     backgroundColor: "#f1f5f9",
//   },
//   modalButtonCancelText: {
//     color: "#64748b",
//     fontWeight: "600",
//   },
//   modalButtonConfirm: {
//     backgroundColor: "#0D1B4B",
//   },
//   modalButtonConfirmText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
// });
// ============ ui fixed code excel point =============

// screens/LogBookScreen.js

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
  ScrollView,
  Dimensions,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "@env";
import { AuthContext } from "../../context/AuthContext";

const { width } = Dimensions.get("window");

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

const formatTime = (dateStr) => {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return d
    .toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
    .toLowerCase();
};

const getInitials = (name) => {
  if (!name) return "V";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

const isToday = (dateStr) => {
  if (!dateStr) return false;
  const today = new Date().toISOString().split("T")[0];
  const compare = new Date(dateStr).toISOString().split("T")[0];
  return today === compare;
};

const STATUS_CONFIG = {
  in: { label: "In", bg: "#ecfdf5", text: "#059669" },
  out: { label: "Out", bg: "#f1f5f9", text: "#64748b" },
};

// ─── Components ───────────────────────────────────────────
const StatCard = ({ icon, label, value, color, bg }) => (
  <View style={[styles.statCard, { backgroundColor: bg, borderColor: color + "30" }]}>
    <View style={[styles.statIcon, { backgroundColor: "#fff" }]}>
      <Ionicons name={icon} size={24} color={color} />
    </View>
    <View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  </View>
);

const NotebookCard = ({ date, count, onPress }) => {
  const d = new Date(date);
  const day = d.getDate().toString().padStart(2, "0");
  const month = d.toLocaleString("default", { month: "short" });
  const year = d.getFullYear();

  return (
    <TouchableOpacity style={styles.notebookCard} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.notebookSpine} />
      <View style={styles.notebookContent}>
        <View>
          <Text style={styles.notebookDay}>{day}</Text>
          <Text style={styles.notebookMonth}>{month} {year}</Text>
        </View>
        <View style={styles.notebookFooter}>
          <View>
            <Text style={styles.notebookEntriesLabel}>ENTRIES</Text>
            <Text style={styles.notebookEntriesCount}>{count}</Text>
          </View>
          <View style={styles.notebookIcon}>
            <Ionicons name="search" size={16} color="#0D1B4B" />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

// ─── Main Component ──────────────────────────────────────
export default function LogBookScreen({ navigation, route }) {
  const schoolId = route.params?.schoolId || 1;
  const highlightVisitorId = route.params?.visitorId || null;
  const highlightRegisterId = route.params?.registerId || null;
  const { userData } = useContext(AuthContext);

  // ─── State ──────────────────────────────────────────────
  const [visitors, setVisitors] = useState([]);
  const [activeRegister, setActiveRegister] = useState(null);
  const [registerHistory, setRegisterHistory] = useState([]);
  const [viewMode, setViewMode] = useState("active"); // 'active' or 'history'
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [historyFilterDate, setHistoryFilterDate] = useState("");

  // Modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({
    visitor_name: "",
    visitor_phone: "",
    description: "",
    whom_to_visit: "",
  });
  const [formErrors, setFormErrors] = useState({});

  // Delete confirm
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  // Start register dialog
  const [startDialogVisible, setStartDialogVisible] = useState(false);

  // ─── API Calls ──────────────────────────────────────────
  const fetchActiveRegister = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/daily-registers/active`);
      if (!response.ok) throw new Error("Failed to fetch active register");
      const data = await response.json();
      setActiveRegister(data);
      if (data) {
        await fetchVisitors(data.register_id);
      } else {
        setVisitors([]);
      }
    } catch (error) {
      console.error("Fetch active register error:", error);
    }
  }, []);

  const fetchVisitors = useCallback(async (registerId) => {
    try {
      const response = await fetch(
        `${API_URL}/visitors?register_id=${registerId}`
      );
      if (!response.ok) throw new Error("Failed to fetch visitors");
      const data = await response.json();
      setVisitors(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch visitors error:", error);
    }
  }, []);

  const fetchHistory = useCallback(async (date = "") => {
    try {
      const params = new URLSearchParams();
      if (date) params.append("date", date);
      const url = `${API_URL}/daily-registers/history?${params.toString()}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch history");
      const data = await response.json();
      setRegisterHistory(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch history error:", error);
    }
  }, []);

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    await fetchActiveRegister();
    await fetchHistory();
    setLoading(false);
  }, [fetchActiveRegister, fetchHistory]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchAllData().then(() => setRefreshing(false));
  };

  // ─── Handle highlight from notification ──────────────────
  useEffect(() => {
    if (highlightRegisterId) {
      const loadRegister = async () => {
        try {
          const response = await fetch(
            `${API_URL}/visitors?register_id=${highlightRegisterId}`
          );
          if (!response.ok) throw new Error("Failed to fetch visitors");
          const data = await response.json();
          setVisitors(Array.isArray(data) ? data : []);
          // Check if it's the active register
          const activeRes = await fetch(`${API_URL}/daily-registers/active`);
          const active = await activeRes.json();
          if (active && active.register_id === highlightRegisterId) {
            setActiveRegister(active);
            setViewMode("active");
          } else {
            setViewMode("active");
            const historyRes = await fetch(`${API_URL}/daily-registers/history`);
            const history = await historyRes.json();
            const reg = history.find((r) => r.register_id === highlightRegisterId);
            if (reg) setActiveRegister(reg);
          }
        } catch (error) {
          console.error("Failed to load register from notification:", error);
        }
      };
      loadRegister();
    }
  }, [highlightRegisterId]);

  // ─── Handlers ─────────────────────────────────────────────
  const handleStartRegister = async () => {
    try {
      const payload = {
        guard_name: userData?.full_name || "Guard",
        school_id: schoolId,
      };
      const response = await fetch(`${API_URL}/daily-registers/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Failed to start register");
      const data = await response.json();
      setActiveRegister(data);
      if (data) fetchVisitors(data.register_id);
      Alert.alert("Success", "Daily register started.");
      setStartDialogVisible(false);
    } catch (error) {
      Alert.alert("Error", "Failed to start register.");
    }
  };

  const handleSubmit = async () => {
    // Validate
    const errors = {};
    if (!form.visitor_name.trim()) errors.visitor_name = "Name is required";
    if (!form.visitor_phone.trim()) errors.visitor_phone = "Phone is required";
    else if (!/^\d{10}$/.test(form.visitor_phone.trim()))
      errors.visitor_phone = "Phone must be 10 digits";
    if (!form.description.trim()) errors.description = "Purpose is required";
    if (!form.whom_to_visit.trim()) errors.whom_to_visit = "Person to visit is required";
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      let url, method, payload;

      if (editId) {
        // Update – send only the form fields (like React version)
        url = `${API_URL}/visitors/${editId}`;
        method = "PUT";
        payload = { ...form };
      } else {
        // Create – include register_id and checked_in_by
        url = `${API_URL}/visitors`;
        method = "POST";
        payload = {
          ...form,
          register_id: activeRegister?.register_id,
          checked_in_by: userData?.full_name || "Guard",
        };
      }

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const responseData = await response.json();

      if (!response.ok) {
        // Show the actual error from the server if available
        const errorMsg = responseData?.message || responseData?.error || "Operation failed.";
        throw new Error(errorMsg);
      }

      if (editId) {
        setVisitors((prev) =>
          prev.map((v) => (v.visitor_id === editId ? responseData : v))
        );
        Alert.alert("Success", "Visitor updated.");
      } else {
        setVisitors((prev) => [responseData, ...prev]);
        Alert.alert("Success", "Visitor registered.");
      }
      setModalVisible(false);
      setForm({ visitor_name: "", visitor_phone: "", description: "", whom_to_visit: "" });
      setEditId(null);
      setFormErrors({});
    } catch (error) {
      Alert.alert("Error", error.message || "Operation failed.");
    }
  };

  const updateStatus = async (id, status) => {
    try {
      const payload = { status, guardName: userData?.full_name || "Guard" };
      const response = await fetch(`${API_URL}/visitors/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Failed to update status");
      const data = await response.json();
      setVisitors((prev) =>
        prev.map((v) => (v.visitor_id === id ? data : v))
      );
      Alert.alert("Info", `Status updated to ${status}`);
    } catch (error) {
      Alert.alert("Error", "Failed to update status.");
    }
  };

  const openEdit = (visitor) => {
    setForm({
      visitor_name: visitor.visitor_name || "",
      visitor_phone: visitor.visitor_phone || "",
      description: visitor.description || "",
      whom_to_visit: visitor.whom_to_visit || "",
    });
    setEditId(visitor.visitor_id);
    setFormErrors({});
    setModalVisible(true);
  };

  const handleDelete = (id) => {
    setDeleteTargetId(id);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!deleteTargetId) return;
    try {
      const response = await fetch(`${API_URL}/visitors/${deleteTargetId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Delete failed");
      setVisitors((prev) => prev.filter((v) => v.visitor_id !== deleteTargetId));
      Alert.alert("Success", "Record deleted.");
    } catch (error) {
      Alert.alert("Error", "Failed to delete record.");
    } finally {
      setDeleteModalVisible(false);
      setDeleteTargetId(null);
    }
  };

  // ─── Filtered & Paginated ──────────────────────────────
  const filteredVisitors = useMemo(() => {
    const q = search.toLowerCase();
    return visitors.filter(
      (v) =>
        (v.visitor_name || "").toLowerCase().includes(q) ||
        (v.whom_to_visit || "").toLowerCase().includes(q) ||
        (v.visitor_phone || "").includes(q)
    );
  }, [visitors, search]);

  const paginatedVisitors = useMemo(() => {
    const start = page * rowsPerPage;
    const end = start + rowsPerPage;
    return filteredVisitors.slice(start, end);
  }, [filteredVisitors, page, rowsPerPage]);

  const totalPages = Math.ceil(filteredVisitors.length / rowsPerPage);

  // ─── Render Visitor Row ─────────────────────────────────
  const renderVisitor = ({ item, index }) => {
    const globalIndex = page * rowsPerPage + index + 1;
    const isIn = item.status === "in";
    const statusConfig = STATUS_CONFIG[item.status] || STATUS_CONFIG.out;
    const isActiveRegisterToday = activeRegister && isToday(activeRegister.register_date);

    return (
      <View style={styles.visitorRow}>
        <Text style={[styles.cell, styles.cellIndex]}>{globalIndex}</Text>
        <View style={[styles.cell, styles.cellVisitor]}>
          <View style={styles.visitorAvatar}>
            <Text style={styles.visitorAvatarText}>{getInitials(item.visitor_name)}</Text>
          </View>
          <View>
            <Text style={styles.visitorName}>{item.visitor_name}</Text>
            <Text style={styles.visitorPhone}>{item.visitor_phone}</Text>
          </View>
        </View>
        <Text style={[styles.cell, styles.cellPurpose]} numberOfLines={1}>
          {item.description}
        </Text>
        <Text style={[styles.cell, styles.cellWhom]}>{item.whom_to_visit}</Text>
        <View style={[styles.cell, styles.cellGuard]}>
          <Text style={styles.guardName}>{item.checked_in_by || "—"}</Text>
          <Text style={styles.guardTime}>{formatTime(item.check_in_time)}</Text>
        </View>
        <View style={[styles.cell, styles.cellGuard]}>
          <Text style={styles.guardName}>{item.checked_out_by || "—"}</Text>
          <Text style={styles.guardTime}>{formatTime(item.check_out_time)}</Text>
        </View>
        <View style={[styles.cell, styles.cellStatus]}>
          <View style={[styles.statusChip, { backgroundColor: statusConfig.bg }]}>
            <Text style={[styles.statusChipText, { color: statusConfig.text }]}>
              {statusConfig.label}
            </Text>
          </View>
        </View>
        <View style={[styles.cell, styles.cellActions]}>
          {isActiveRegisterToday && isIn && (
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => updateStatus(item.visitor_id, "out")}
            >
              <Ionicons name="exit-outline" size={18} color="#0284c7" />
            </TouchableOpacity>
          )}
          {isActiveRegisterToday && (
            <>
              <TouchableOpacity style={styles.actionBtn} onPress={() => openEdit(item)}>
                <Ionicons name="create-outline" size={18} color="#0D1B4B" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionBtn} onPress={() => handleDelete(item.visitor_id)}>
                <Ionicons name="trash-outline" size={18} color="#ef4444" />
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    );
  };

  // ─── Render History Notebooks ───────────────────────────
  const renderNotebook = ({ item }) => (
    <NotebookCard
      date={item.register_date}
      count={item.visitor_count || 0}
      onPress={() => {
        fetchVisitors(item.register_id);
        setActiveRegister(item);
        setViewMode("active");
      }}
    />
  );

  // ─── Main Render ─────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0D1B4B" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading...</Text>
      </SafeAreaView>
    );
  }

  const isActiveRegisterToday = activeRegister && isToday(activeRegister.register_date);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* ─── Header ──────────────────────────────────────────── */}
      <View style={styles.header}>
        {userData?.role === "GUARD" ? (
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

        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Log Book / Visitors</Text>
          <Text style={styles.headerSub}>
            {viewMode === "active"
              ? "Manage school visitor registration and check-in/out logs."
              : "View history of all daily visitor registers."}
          </Text>
        </View>
        <View style={styles.headerActions}>
          {viewMode === "history" ? (
            <TouchableOpacity
              style={[styles.headerBtn, styles.headerBtnPrimary]}
              onPress={() => {
                fetchActiveRegister();
                setViewMode("active");
              }}
            >
              <Ionicons name="arrow-back" size={18} color="#fff" />
              <Text style={styles.headerBtnText}>Back</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={[styles.headerBtn, styles.headerBtnOutline]}
              onPress={() => {
                fetchHistory();
                setViewMode("history");
              }}
            >
              <Ionicons name="time" size={18} color="#0D1B4B" />
              <Text style={[styles.headerBtnText, { color: "#0D1B4B" }]}>History</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ─── Active Register View ──────────────────────────── */}
      {viewMode === "active" ? (
        activeRegister ? (
          <ScrollView
            style={styles.content}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            showsVerticalScrollIndicator={false}
          >
            {/* Status Card */}
            <View style={styles.statusCard}>
              <View style={styles.statusLeft}>
                <View>
                  <Text style={styles.statusLabel}>Current Date</Text>
                  <Text style={styles.statusValue}>{formatDate(activeRegister.register_date)}</Text>
                </View>
                <View style={styles.statusDivider} />
                <View>
                  <Text style={styles.statusLabel}>Register Status</Text>
                  <View style={styles.statusDotRow}>
                    <View style={[styles.statusDot, { backgroundColor: isActiveRegisterToday ? "#10b981" : "#94a3b8" }]} />
                    <Text style={styles.statusValue}>
                      {isActiveRegisterToday ? "Active" : "Archived"}
                    </Text>
                  </View>
                </View>
              </View>
              {!isActiveRegisterToday && (
                <Text style={styles.statusArchived}>Archived register — view only</Text>
              )}
            </View>

            {/* Stats */}
            <View style={styles.statsRow}>
              <StatCard
                icon="people-outline"
                label="Today's Visitors"
                value={visitors.length}
                color="#0D1B4B"
                bg="#f1f5f9"
              />
              <StatCard
                icon="checkmark-circle-outline"
                label="Currently In"
                value={visitors.filter((v) => v.status === "in").length}
                color="#10b981"
                bg="#f0fdf4"
              />
              <StatCard
                icon="close-circle-outline"
                label="Checked Out"
                value={visitors.filter((v) => v.status === "out").length}
                color="#64748b"
                bg="#f8fafc"
              />
            </View>

            {/* Visitor Table */}
            <View style={styles.tableCard}>
              <View style={styles.tableHeader}>
                <Text style={styles.tableTitle}>Current Visitors</Text>
                <View style={styles.searchContainer}>
                  <Ionicons name="search" size={18} color="#94a3b8" />
                  <TextInput
                    style={styles.searchInput}
                    placeholder="Search visitors..."
                    value={search}
                    onChangeText={(v) => {
                      setSearch(v);
                      setPage(0);
                    }}
                    placeholderTextColor="#94a3b8"
                  />
                </View>
                {isActiveRegisterToday && (
                  <TouchableOpacity
                    style={styles.registerBtn}
                    onPress={() => {
                      setEditId(null);
                      setForm({ visitor_name: "", visitor_phone: "", description: "", whom_to_visit: "" });
                      setFormErrors({});
                      setModalVisible(true);
                    }}
                  >
                    <Ionicons name="add" size={20} color="#fff" />
                    <Text style={styles.registerBtnText}>Register Visitor</Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Table Headers */}
              <View style={styles.tableHeaders}>
                <Text style={[styles.headerCell, styles.cellIndex]}>#</Text>
                <Text style={[styles.headerCell, styles.cellVisitor]}>Visitor</Text>
                <Text style={[styles.headerCell, styles.cellPurpose]}>Purpose</Text>
                <Text style={[styles.headerCell, styles.cellWhom]}>Whom to Visit</Text>
                <Text style={[styles.headerCell, styles.cellGuard]}>In Guard</Text>
                <Text style={[styles.headerCell, styles.cellGuard]}>Out Guard</Text>
                <Text style={[styles.headerCell, styles.cellStatus]}>Status</Text>
                <Text style={[styles.headerCell, styles.cellActions]}>Actions</Text>
              </View>

              {filteredVisitors.length === 0 ? (
                <View style={styles.emptyTable}>
                  <Ionicons name="shield-outline" size={48} color="#e2e8f0" />
                  <Text style={styles.emptyText}>No visitor logs found for this register.</Text>
                </View>
              ) : (
                <FlatList
                  data={paginatedVisitors}
                  keyExtractor={(item) => String(item.visitor_id)}
                  renderItem={renderVisitor}
                  scrollEnabled={false}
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
                          {page + 1} of {totalPages}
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
                />
              )}
            </View>
          </ScrollView>
        ) : (
          /* No Active Register */
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
              <Ionicons name="shield-outline" size={40} color="#0D1B4B" />
            </View>
            <Text style={styles.emptyTitle}>No Active Register</Text>
            <Text style={styles.emptyDesc}>
              A daily visitor register hasn't been started for today yet. Start a new notebook
              to begin recording visitors at the gate.
            </Text>
            <TouchableOpacity
              style={styles.startRegisterBtn}
              onPress={() => setStartDialogVisible(true)}
            >
              <Ionicons name="play" size={20} color="#fff" />
              <Text style={styles.startRegisterBtnText}>Start New Register</Text>
            </TouchableOpacity>
          </View>
        )
      ) : (
        /* ─── History View ─────────────────────────────────── */
        <View style={styles.content}>
          <View style={styles.historyHeader}>
            <Text style={styles.historyTitle}>Select a Notebook to View Records</Text>
            <View style={styles.historyFilter}>
              <TextInput
                style={styles.historyDateInput}
                placeholder="YYYY-MM-DD"
                value={historyFilterDate}
                onChangeText={(v) => {
                  setHistoryFilterDate(v);
                  fetchHistory(v);
                }}
                placeholderTextColor="#94a3b8"
              />
              {historyFilterDate ? (
                <TouchableOpacity
                  style={styles.historyClear}
                  onPress={() => {
                    setHistoryFilterDate("");
                    fetchHistory("");
                  }}
                >
                  <Text style={styles.historyClearText}>Clear</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>

          <FlatList
            data={registerHistory}
            keyExtractor={(item) => String(item.register_id)}
            renderItem={renderNotebook}
            numColumns={2}
            columnWrapperStyle={styles.notebookGrid}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            ListEmptyComponent={
              <View style={styles.emptyHistory}>
                <Text style={styles.emptyHistoryText}>No notebooks found for this period.</Text>
              </View>
            }
            showsVerticalScrollIndicator={false}
          />
        </View>
      )}

      {/* ─── Add/Edit Modal ────────────────────────────────── */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <View style={styles.modalAvatar}>
                <Ionicons name="shield" size={20} color="#fff" />
              </View>
              <View>
                <Text style={styles.modalTitle}>
                  {editId ? "Modify Visitor Entry" : "New Visitor Registration"}
                </Text>
                <Text style={styles.modalSub}>
                  {editId ? "Update details for this visitor log." : "Register a new visitor."}
                </Text>
              </View>
            </View>
            <View style={styles.modalBody}>
              <View style={styles.modalRow}>
                <View style={[styles.modalField, { flex: 1, marginRight: 6 }]}>
                  <Text style={styles.fieldLabel}>Full Name *</Text>
                  <TextInput
                    style={[styles.fieldInput, formErrors.visitor_name && styles.fieldError]}
                    value={form.visitor_name}
                    onChangeText={(v) => setForm({ ...form, visitor_name: v })}
                    placeholder="Enter name"
                  />
                  {formErrors.visitor_name && (
                    <Text style={styles.fieldErrorText}>{formErrors.visitor_name}</Text>
                  )}
                </View>
                <View style={[styles.modalField, { flex: 1, marginLeft: 6 }]}>
                  <Text style={styles.fieldLabel}>Phone Number *</Text>
                  <TextInput
                    style={[styles.fieldInput, formErrors.visitor_phone && styles.fieldError]}
                    value={form.visitor_phone}
                    onChangeText={(v) => {
                      const cleaned = v.replace(/\D/g, "").slice(0, 10);
                      setForm({ ...form, visitor_phone: cleaned });
                    }}
                    keyboardType="phone-pad"
                    placeholder="10-digit phone"
                  />
                  {formErrors.visitor_phone && (
                    <Text style={styles.fieldErrorText}>{formErrors.visitor_phone}</Text>
                  )}
                </View>
              </View>
              <View style={styles.modalField}>
                <Text style={styles.fieldLabel}>Purpose of Visit *</Text>
                <TextInput
                  style={[styles.fieldInput, styles.textArea, formErrors.description && styles.fieldError]}
                  value={form.description}
                  onChangeText={(v) => setForm({ ...form, description: v })}
                  placeholder="Reason for visit"
                  multiline
                  numberOfLines={3}
                />
                {formErrors.description && (
                  <Text style={styles.fieldErrorText}>{formErrors.description}</Text>
                )}
              </View>
              <View style={styles.modalField}>
                <Text style={styles.fieldLabel}>Person to Visit (Name/Role) *</Text>
                <TextInput
                  style={[styles.fieldInput, formErrors.whom_to_visit && styles.fieldError]}
                  value={form.whom_to_visit}
                  onChangeText={(v) => setForm({ ...form, whom_to_visit: v })}
                  placeholder="Enter name or role"
                />
                {formErrors.whom_to_visit && (
                  <Text style={styles.fieldErrorText}>{formErrors.whom_to_visit}</Text>
                )}
              </View>
            </View>
            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setModalVisible(false)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSubmit} onPress={handleSubmit}>
                <Text style={styles.modalSubmitText}>{editId ? "Update Log" : "Complete Registration"}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Delete Confirmation Modal ─────────────────────── */}
      <Modal visible={deleteModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.deleteModal}>
            <View style={styles.deleteIconContainer}>
              <Ionicons name="trash" size={32} color="#ef4444" />
            </View>
            <Text style={styles.deleteTitle}>Confirm Deletion</Text>
            <Text style={styles.deleteDesc}>
              Are you sure you want to delete this visitor record? This action cannot be undone.
            </Text>
            <View style={styles.deleteActions}>
              <TouchableOpacity
                style={[styles.deleteBtn, styles.deleteBtnCancel]}
                onPress={() => setDeleteModalVisible(false)}
              >
                <Text style={styles.deleteBtnCancelText}>No, Keep it</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.deleteBtn, styles.deleteBtnConfirm]}
                onPress={confirmDelete}
              >
                <Text style={styles.deleteBtnConfirmText}>Yes, Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Start Register Dialog ─────────────────────────── */}
      <Modal visible={startDialogVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.startModal}>
            <Ionicons name="play-circle" size={48} color="#0D1B4B" style={{ alignSelf: "center" }} />
            <Text style={styles.startTitle}>Start New Register</Text>
            <Text style={styles.startDesc}>
              A new daily register will be created for today's date. You can then start
              recording visitors.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => setStartDialogVisible(false)}
              >
                <Text style={styles.modalButtonCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={handleStartRegister}
              >
                <Text style={styles.modalButtonConfirmText}>Start Register</Text>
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  backButton: {
    marginRight: 12,
  },
  headerCenter: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0D1B4B",
  },
  headerSub: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 2,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  headerBtnPrimary: {
    backgroundColor: "#0D1B4B",
  },
  headerBtnOutline: {
    borderWidth: 1,
    borderColor: "#0D1B4B",
  },
  headerBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#fff",
  },

  content: {
    flex: 1,
    padding: 16,
  },

  // Status Card
  statusCard: {
    backgroundColor: "#0D1B4B",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 20,
  },
  statusLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "rgba(255,255,255,0.6)",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  statusValue: {
    fontSize: 18,
    fontWeight: "800",
    color: "#fff",
  },
  statusDivider: {
    width: 1,
    height: 30,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  statusDotRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusArchived: {
    fontSize: 12,
    color: "rgba(255,255,255,0.6)",
    fontStyle: "italic",
  },

  // Stats
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 10,
  },
  statCard: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    flexDirection: "column",
    alignItems: "center",
    gap: 12,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "800",
    color: "#1e293b",
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  // Table
  tableCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    overflow: "hidden",
    marginBottom: 16,
  },
  tableHeader: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    gap: 8,
  },
  tableTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0D1B4B",
    marginRight: "auto",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderRadius: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    height: 36,
    flex: 1,
    minWidth: 100,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingHorizontal: 6,
    color: "#1e293b",
    height: 36,
  },
  registerBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0D1B4B",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  registerBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#fff",
  },

  tableHeaders: {
    flexDirection: "row",
    backgroundColor: "#f1f5f9",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  headerCell: {
    fontSize: 12,
    fontWeight: "700",
    color: "#334155",
  },
  cell: {
    fontSize: 13,
    color: "#475569",
    paddingVertical: 6,
  },
  cellIndex: { width: 30, textAlign: "center" },
  cellVisitor: { width: 120 },
  cellPurpose: { width: 100 },
  cellWhom: { width: 90 },
  cellGuard: { width: 70 },
  cellStatus: { width: 60 },
  cellActions: { width: 100, flexDirection: "row", justifyContent: "center" },

  visitorRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  visitorAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#f1f5f9",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  visitorAvatarText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0D1B4B",
  },
  visitorName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1e293b",
  },
  visitorPhone: {
    fontSize: 11,
    color: "#64748b",
  },
  guardName: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1e293b",
  },
  guardTime: {
    fontSize: 10,
    color: "#64748b",
  },
  statusChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: "center",
  },
  statusChipText: {
    fontSize: 11,
    fontWeight: "700",
  },
  actionBtn: {
    padding: 4,
    marginHorizontal: 2,
  },

  emptyTable: {
    paddingVertical: 40,
    alignItems: "center",
    gap: 8,
  },
  emptyText: {
    fontSize: 14,
    color: "#94a3b8",
  },

  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 12,
    gap: 16,
  },
  pageBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    justifyContent: "center",
    alignItems: "center",
  },
  pageBtnDisabled: {
    borderColor: "#f1f5f9",
  },
  pageText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0D1B4B",
  },

  // Empty state
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(13,27,75,0.05)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0D1B4B",
    marginBottom: 8,
  },
  emptyDesc: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 24,
  },
  startRegisterBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0D1B4B",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  startRegisterBtnText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },

  // History view
  historyHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    flexWrap: "wrap",
    gap: 8,
  },
  historyTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0D1B4B",
  },
  historyFilter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  historyDateInput: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 14,
    width: 130,
    backgroundColor: "#fff",
  },
  historyClear: {
    padding: 6,
  },
  historyClearText: {
    color: "#0D1B4B",
    fontWeight: "600",
    fontSize: 13,
  },
  notebookGrid: {
    justifyContent: "space-between",
    marginBottom: 12,
  },
  notebookCard: {
    width: (width - 48) / 2,
    height: 140,
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    overflow: "hidden",
    position: "relative",
    marginBottom: 12,
  },
  notebookSpine: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 10,
    backgroundColor: "#0D1B4B",
    borderRightWidth: 2,
    borderRightColor: "rgba(255,255,255,0.1)",
  },
  notebookContent: {
    flex: 1,
    paddingLeft: 14,
    paddingRight: 12,
    paddingVertical: 12,
    justifyContent: "space-between",
  },
  notebookDay: {
    fontSize: 24,
    fontWeight: "900",
    color: "#0D1B4B",
  },
  notebookMonth: {
    fontSize: 16,
    fontWeight: "700",
    color: "#64748b",
    marginTop: -2,
  },
  notebookFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "rgba(13,27,75,0.1)",
    paddingTop: 8,
  },
  notebookEntriesLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#94a3b8",
    textTransform: "uppercase",
  },
  notebookEntriesCount: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0D1B4B",
  },
  notebookIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(13,27,75,0.05)",
    justifyContent: "center",
    alignItems: "center",
  },

  emptyHistory: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyHistoryText: {
    fontSize: 14,
    color: "#94a3b8",
  },

  // ── Modals ──────────────────────────────────────────────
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
    width: width - 40,
    maxWidth: 500,
    overflow: "hidden",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    gap: 12,
  },
  modalAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#0D1B4B",
    justifyContent: "center",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0D1B4B",
  },
  modalSub: {
    fontSize: 12,
    color: "#64748b",
  },
  modalBody: {
    padding: 16,
  },
  modalRow: {
    flexDirection: "row",
    gap: 12,
  },
  modalField: {
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 4,
  },
  fieldInput: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: "#fff",
    color: "#0C1A22",
  },
  fieldError: {
    borderColor: "#ef4444",
  },
  fieldErrorText: {
    fontSize: 11,
    color: "#ef4444",
    marginTop: 2,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  modalFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    gap: 8,
  },
  modalCancel: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  modalCancelText: {
    color: "#64748b",
    fontWeight: "600",
  },
  modalSubmit: {
    backgroundColor: "#0D1B4B",
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
  },
  modalSubmitText: {
    color: "#fff",
    fontWeight: "600",
  },

  deleteModal: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: width - 48,
    alignItems: "center",
  },
  deleteIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(239,68,68,0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  deleteTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0D1B4B",
    marginBottom: 4,
  },
  deleteDesc: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 20,
  },
  deleteActions: {
    flexDirection: "row",
    gap: 10,
  },
  deleteBtn: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 100,
    alignItems: "center",
  },
  deleteBtnCancel: {
    backgroundColor: "#f1f5f9",
  },
  deleteBtnCancelText: {
    color: "#64748b",
    fontWeight: "600",
  },
  deleteBtnConfirm: {
    backgroundColor: "#ef4444",
  },
  deleteBtnConfirmText: {
    color: "#fff",
    fontWeight: "600",
  },

  startModal: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: width - 48,
    alignItems: "center",
  },
  startTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0D1B4B",
    marginBottom: 8,
  },
  startDesc: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 20,
  },
  modalActions: {
    flexDirection: "row",
    gap: 10,
  },
  modalButton: {
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 100,
    alignItems: "center",
  },
  modalButtonCancel: {
    backgroundColor: "#f1f5f9",
  },
  modalButtonCancelText: {
    color: "#64748b",
    fontWeight: "600",
  },
  modalButtonConfirm: {
    backgroundColor: "#0D1B4B",
  },
  modalButtonConfirmText: {
    color: "#fff",
    fontWeight: "600",
  },
});

