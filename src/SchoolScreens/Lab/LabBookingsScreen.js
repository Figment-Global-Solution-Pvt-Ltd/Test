
// ==================



// // screens/LabBookingsScreen.js
// import React, { useState, useEffect, useCallback, useContext, useMemo } from "react";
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
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import DateTimePicker from "@react-native-community/datetimepicker";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { AuthContext } from "../../context/AuthContext";
// import { API_URL } from "@env";

// const { width } = Dimensions.get("window");

// // ─── Colors ──────────────────────────────────────────────
// const COLORS = {
//   primary: "#0C1A22",
//   primaryLight: "#1B3A50",
//   secondary: "#5BB8D4",
//   gold: "#F5D800",
//   success: "#1A4A3A",
//   successLight: "#2E7D60",
//   danger: "#C0381A",
//   warning: "#7A6400",
//   textPrimary: "#0C1A22",
//   textSecondary: "#64748B",
//   textMuted: "#94A3B8",
//   border: "#E2E8F0",
//   background: "#F8FAFC",
//   surface: "#FFFFFF",
//   pendingBg: "rgba(245,216,0,0.16)",
//   approvedBg: "rgba(26,74,58,0.12)",
//   rejectedBg: "rgba(192,56,26,0.12)",
//   completedBg: "rgba(91,184,212,0.14)",
// };

// const STATUS_STYLES = {
//   PENDING: { bg: COLORS.pendingBg, text: COLORS.warning },
//   APPROVED: { bg: COLORS.approvedBg, text: COLORS.success },
//   REJECTED: { bg: COLORS.rejectedBg, text: COLORS.danger },
//   COMPLETED: { bg: COLORS.completedBg, text: COLORS.secondary },
// };
// const STATUS_ORDER = ["PENDING", "APPROVED", "REJECTED", "COMPLETED"];

// // ─── Helpers ──────────────────────────────────────────────
// const formatDate = (dateStr) => {
//   if (!dateStr) return "";
//   const d = new Date(dateStr);
//   return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
// };
// const formatTime = (timeStr) => (timeStr ? timeStr.slice(0, 5) : "");
// const getStatusStyle = (status) => STATUS_STYLES[status] || { bg: COLORS.border, text: COLORS.textMuted };

// // ─── Status Chip ──────────────────────────────────────────
// const StatusChip = ({ status }) => {
//   const style = getStatusStyle(status);
//   return (
//     <View style={[styles.statusChip, { backgroundColor: style.bg }]}>
//       <Text style={[styles.statusChipText, { color: style.text }]}>{status}</Text>
//     </View>
//   );
// };

// // ─── Stat Card ────────────────────────────────────────────
// const StatCard = ({ icon, label, value, color, bg }) => (
//   <View style={[styles.statCard, { backgroundColor: bg }]}>
//     <View style={[styles.statIcon, { backgroundColor: "rgba(255,255,255,0.8)" }]}>
//       <Ionicons name={icon} size={22} color={color} />
//     </View>
//     <View>
//       <Text style={styles.statValue}>{value}</Text>
//       <Text style={styles.statLabel}>{label}</Text>
//     </View>
//   </View>
// );

// // ─── Main Component ──────────────────────────────────────
// export default function LabBookingsScreen({ navigation, route }) {
//   const { userData } = useContext(AuthContext);
//   const { labId: routeLabId, schoolId: routeSchoolId } = route.params || {};
//   const role = userData?.role || "ADMIN";
//   const isTeacher = role === "TEACHER";
//   const isAssistant = role === "LAB_ASSISTANT";
//   // canReview matches React: LAB_ASSISTANT, ADMIN
//   const canReview = ["LAB_ASSISTANT", "ADMIN"].includes(role);
//   // canCreate matches React: isTeacher && meta.can_create_booking
//   const canCreate = isTeacher; // we'll later combine with meta.can_create_booking

//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [error, setError] = useState("");

//   // ─── Meta ────────────────────────────────────────────────
//   const [meta, setMeta] = useState({
//     schools: [],
//     labs: [],
//     classes: [],
//     subjects: [],
//     equipment: [],
//     teacher_assignments: [],
//     time_slots: [],
//     can_create_booking: false,
//   });
//   const [dashboard, setDashboard] = useState({
//     upcoming_labs: 0,
//     pending_requests: 0,
//     equipment_shortages: 0,
//   });
//   const [bookings, setBookings] = useState([]);
//   const [selectedSchoolId, setSelectedSchoolId] = useState("");

//   // ─── Filters ──────────────────────────────────────────────
//   const [searchQuery, setSearchQuery] = useState("");
//   const [statusFilter, setStatusFilter] = useState("ALL");

//   // ─── Calendar ─────────────────────────────────────────────
//   const [monthDate, setMonthDate] = useState(new Date());
//   const [selectedDay, setSelectedDay] = useState(null);
//   const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
//   const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

//   // ─── Booking form ─────────────────────────────────────────
//   const [bookingModalVisible, setBookingModalVisible] = useState(false);
//   const [editingBooking, setEditingBooking] = useState(null);
//   const [form, setForm] = useState({
//     school_id: "",
//     lab_id: "",
//     class_id: "",
//     subject_id: "",
//     booking_date: "",
//     time_slot_key: "",
//     start_time: "",
//     end_time: "",
//     time_slot_label: "",
//     topic: "",
//     equipment_notes: "",
//     equipment: [],
//   });
//   const [submitting, setSubmitting] = useState(false);
//   const [showDatePicker, setShowDatePicker] = useState(false);

//   // ─── Details modal ────────────────────────────────────────
//   const [detailModalVisible, setDetailModalVisible] = useState(false);
//   const [detailBooking, setDetailBooking] = useState(null);
//   const [reviewRemark, setReviewRemark] = useState("");

//   // ─── Delete ────────────────────────────────────────────────
//   const [deleteTarget, setDeleteTarget] = useState(null);

//   // ─── API Calls ────────────────────────────────────────────
//   const fetchAll = useCallback(async (showLoader = true) => {
//     if (showLoader) setLoading(true);
//     else setRefreshing(true);
//     setError("");
//     try {
//       const params = new URLSearchParams();
//       if (selectedSchoolId) params.append("school_id", selectedSchoolId);
//       if (routeLabId) params.append("lab_id", routeLabId);

//       const [metaRes, dashRes, bookingsRes] = await Promise.all([
//         fetch(`${API_URL}/lab/bookings/meta?${params.toString()}`),
//         fetch(`${API_URL}/lab/bookings/dashboard?${params.toString()}`),
//         fetch(`${API_URL}/lab/bookings?${params.toString()}`),
//       ]);

//       const metaData = metaRes.ok ? await metaRes.json() : {};
//       const dashData = dashRes.ok ? await dashRes.json() : {};
//       const bookingsData = bookingsRes.ok ? await bookingsRes.json() : [];

//       setMeta(metaData);
//       setDashboard(dashData);
//       setBookings(Array.isArray(bookingsData) ? bookingsData : []);

//       if (!selectedSchoolId && metaData.school_id) {
//         setSelectedSchoolId(String(metaData.school_id));
//       }
//     } catch (err) {
//       setError("Failed to load lab bookings.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [selectedSchoolId, routeLabId]);

//   useEffect(() => { fetchAll(true); }, []);
//   useEffect(() => {
//     const interval = setInterval(() => fetchAll(false), 30000);
//     return () => clearInterval(interval);
//   }, [fetchAll]);

//   // ─── Computed ────────────────────────────────────────────
//   const availableSchools = meta.schools || [];
//   const visibleLabs = useMemo(() => {
//     if (routeLabId) return (meta.labs || []).filter((l) => String(l.lab_id) === String(routeLabId));
//     return (meta.labs || []).filter((l) => {
//       if (!selectedSchoolId) return true;
//       const schoolIds = Array.isArray(l.school_ids) ? l.school_ids.map(Number) : [];
//       return Number(l.school_id) === Number(selectedSchoolId) || schoolIds.includes(Number(selectedSchoolId));
//     });
//   }, [meta.labs, routeLabId, selectedSchoolId]);

//   const visibleClasses = useMemo(() => {
//     const raw = isTeacher
//       ? (meta.teacher_assignments || []).map((item) => ({ class_id: item.class_id, class_name: item.class_name }))
//       : meta.classes || [];
//     return Array.from(new Map(raw.map((item) => [String(item.class_id), item])).values());
//   }, [meta.classes, meta.teacher_assignments, isTeacher]);

//   const visibleSubjects = useMemo(() => {
//     const raw = isTeacher
//       ? (meta.teacher_assignments || []).map((item) => ({ subject_id: item.subject_id, subject_name: item.subject_name }))
//       : meta.subjects || [];
//     return Array.from(new Map(raw.map((item) => [String(item.subject_id), item])).values());
//   }, [meta.subjects, meta.teacher_assignments, isTeacher]);

//   const timeSlots = meta.time_slots || [];

  // const filteredBookings = useMemo(() => {
  //   const q = searchQuery.trim().toLowerCase();
  //   return bookings.filter((b) => {
  //     if (routeLabId && Number(b.lab_id) !== Number(routeLabId)) return false;
  //     if (statusFilter !== "ALL" && b.status !== statusFilter) return false;
  //     const text = [b.lab_name, b.requester_name, b.booking_class_name || b.class_name, b.subject_name, b.topic, b.booking_date]
  //       .join(" ").toLowerCase();
  //     return !q || text.includes(q);
  //   });
  // }, [bookings, searchQuery, statusFilter, routeLabId]);

//   // ─── Handlers ─────────────────────────────────────────────
//   const openBookingModal = () => {
//     const firstSchool = selectedSchoolId || meta.school_id || availableSchools[0]?.school_id || "";
//     const firstLab = routeLabId || visibleLabs.find((l) => String(l.school_id) === String(firstSchool) || (Array.isArray(l.school_ids) && l.school_ids.map(String).includes(String(firstSchool))))?.lab_id || "";
//     setForm({
//       school_id: String(firstSchool || ""),
//       lab_id: String(firstLab || ""),
//       class_id: "",
//       subject_id: "",
//       booking_date: "",
//       time_slot_key: "",
//       start_time: "",
//       end_time: "",
//       time_slot_label: "",
//       topic: "",
//       equipment_notes: "",
//       equipment: [],
//     });
//     setEditingBooking(null);
//     setBookingModalVisible(true);
//   };

//   const closeBookingModal = () => {
//     setBookingModalVisible(false);
//     setEditingBooking(null);
//   };

//   const handleSlotChange = (slotKey) => {
//     const slot = timeSlots[Number(slotKey)] || null;
//     setForm((prev) => ({
//       ...prev,
//       time_slot_key: slotKey,
//       start_time: slot?.start_time || "",
//       end_time: slot?.end_time || "",
//       time_slot_label: slot?.label || "",
//     }));
//   };

//   const handleSubmitBooking = async () => {
//     if (!form.school_id || !form.lab_id || !form.class_id || !form.subject_id || !form.booking_date || !form.start_time || !form.end_time || !form.topic.trim()) {
//       Alert.alert("Validation", "Please complete all required booking fields.");
//       return;
//     }
//     setSubmitting(true);
//     try {
//       const payload = {
//         school_id: form.school_id,
//         lab_id: form.lab_id,
//         class_id: form.class_id,
//         subject_id: form.subject_id,
//         topic: form.topic,
//         booking_date: form.booking_date,
//         start_time: form.start_time,
//         end_time: form.end_time,
//         time_slot_label: form.time_slot_label,
//         equipment_notes: form.equipment_notes || "",
//         equipment: (form.equipment || []).filter((item) => Number(item.requested_quantity) > 0),
//       };
//       const url = editingBooking ? `${API_URL}/lab/bookings/${editingBooking.booking_id}` : `${API_URL}/lab/bookings`;
//       const method = editingBooking ? "PUT" : "POST";
//       const response = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
//       if (!response.ok) throw new Error("Failed to save booking");
//       Alert.alert("Success", editingBooking ? "Booking updated." : "Booking created.");
//       closeBookingModal();
//       fetchAll(false);
//     } catch (err) {
//       Alert.alert("Error", "Failed to save booking.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleDeleteBooking = async () => {
//     if (!deleteTarget) return;
//     try {
//       const response = await fetch(`${API_URL}/lab/bookings/${deleteTarget.booking_id}`, { method: "DELETE" });
//       if (!response.ok) throw new Error("Delete failed");
//       Alert.alert("Success", "Booking deleted.");
//       setDeleteTarget(null);
//       fetchAll(false);
//     } catch (err) {
//       Alert.alert("Error", "Failed to delete booking.");
//     }
//   };

//   const handleReview = async (bookingId, decision) => {
//     try {
//       const response = await fetch(`${API_URL}/lab/bookings/${bookingId}/review`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ decision, reviewer_remark: reviewRemark || null }),
//       });
//       if (!response.ok) throw new Error("Review failed");
//       Alert.alert("Success", `Booking ${decision.toLowerCase()}.`);
//       setReviewRemark("");
//       setDetailModalVisible(false);
//       fetchAll(false);
//     } catch (err) {
//       Alert.alert("Error", `Failed to ${decision.toLowerCase()} booking.`);
//     }
//   };

//   const handleComplete = async (bookingId) => {
//     try {
//       const response = await fetch(`${API_URL}/lab/bookings/${bookingId}/complete`, { method: "PUT" });
//       if (!response.ok) throw new Error("Complete failed");
//       Alert.alert("Success", "Booking marked as completed.");
//       setDetailModalVisible(false);
//       fetchAll(false);
//     } catch (err) {
//       Alert.alert("Error", "Failed to complete booking.");
//     }
//   };

//   // ─── Render Table ─────────────────────────────────────────
//   const renderBookingRow = ({ item }) => {
//     const isPending = item.status === "PENDING";
//     const isApproved = item.status === "APPROVED";
//     const isTeacherCanEdit = isTeacher && isPending;

//     return (
//       <TouchableOpacity
//         style={styles.tableRow}
//         activeOpacity={0.7}
//         onPress={() => {
//           setDetailBooking(item);
//           setReviewRemark("");
//           setDetailModalVisible(true);
//         }}
//       >
//         <Text style={[styles.cell, styles.cellDate]}>{formatDate(item.booking_date)}</Text>
//         <Text style={[styles.cell, styles.cellTime]}>{formatTime(item.start_time)}</Text>
//         <Text style={[styles.cell, styles.cellTime]}>{formatTime(item.end_time)}</Text>
//         <Text style={[styles.cell, styles.cellLab]} numberOfLines={1}>{item.lab_name}</Text>
//         <Text style={[styles.cell, styles.cellClass]} numberOfLines={1}>{item.booking_class_name || item.class_name || "—"}</Text>
//         <Text style={[styles.cell, styles.cellSubject]} numberOfLines={1}>{item.subject_name}</Text>
//         <Text style={[styles.cell, styles.cellTopic]} numberOfLines={1}>{item.topic}</Text>
//         <Text style={[styles.cell, styles.cellRequester]} numberOfLines={1}>{item.requester_name}</Text>
//         <View style={[styles.cell, styles.cellStatus]}>
//           <StatusChip status={item.status} />
//         </View>
//         <View style={[styles.cell, styles.cellActions]}>
//           <View style={styles.actionGroup}>
//             {canReview && isPending && (
//               <>
//                 <TouchableOpacity style={styles.iconBtn} onPress={() => handleReview(item.booking_id, "APPROVED")}>
//                   <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
//                 </TouchableOpacity>
//                 <TouchableOpacity style={styles.iconBtn} onPress={() => handleReview(item.booking_id, "REJECTED")}>
//                   <Ionicons name="close-circle" size={20} color={COLORS.danger} />
//                 </TouchableOpacity>
//               </>
//             )}
//             {canReview && isApproved && (
//               <TouchableOpacity style={styles.iconBtn} onPress={() => handleComplete(item.booking_id)}>
//                 <Ionicons name="checkmark-done-circle" size={20} color={COLORS.primary} />
//               </TouchableOpacity>
//             )}
//             {isTeacherCanEdit && (
//               <>
//                 <TouchableOpacity style={styles.iconBtn} onPress={() => {
//                   setEditingBooking(item);
//                   setForm({
//                     school_id: String(item.school_id || ""),
//                     lab_id: String(item.lab_id || ""),
//                     class_id: String(item.class_id || ""),
//                     subject_id: String(item.subject_id || ""),
//                     booking_date: String(item.booking_date || "").slice(0, 10),
//                     time_slot_key: "",
//                     start_time: String(item.start_time || ""),
//                     end_time: String(item.end_time || ""),
//                     time_slot_label: String(item.time_slot_label || ""),
//                     topic: String(item.topic || ""),
//                     equipment_notes: String(item.equipment_notes || ""),
//                     equipment: Array.isArray(item.equipment_items) ? item.equipment_items.map((e) => ({ equipment_id: e.equipment_id, requested_quantity: e.requested_quantity })) : [],
//                   });
//                   setBookingModalVisible(true);
//                 }}>
//                   <Ionicons name="create" size={20} color={COLORS.secondary} />
//                 </TouchableOpacity>
//                 <TouchableOpacity style={styles.iconBtn} onPress={() => setDeleteTarget(item)}>
//                   <Ionicons name="trash" size={20} color={COLORS.danger} />
//                 </TouchableOpacity>
//               </>
//             )}
//           </View>
//         </View>
//       </TouchableOpacity>
//     );
//   };

//   // ─── Calendar Grid ────────────────────────────────────────
//   const renderCalendar = () => {
//     const start = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
//     const startDay = start.getDay() === 0 ? 6 : start.getDay() - 1; // Monday=0
//     const daysInMonth = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate();
//     const prevMonthDays = new Date(monthDate.getFullYear(), monthDate.getMonth(), 0).getDate();

//     const cells = [];
//     const totalCells = Math.ceil((startDay + daysInMonth) / 7) * 7;

//     for (let i = 0; i < totalCells; i++) {
//       let dayNum;
//       let isCurrentMonth = true;
//       let dateObj;
//       if (i < startDay) {
//         dayNum = prevMonthDays - startDay + i + 1;
//         isCurrentMonth = false;
//         dateObj = new Date(monthDate.getFullYear(), monthDate.getMonth() - 1, dayNum);
//       } else if (i >= startDay + daysInMonth) {
//         dayNum = i - (startDay + daysInMonth) + 1;
//         isCurrentMonth = false;
//         dateObj = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, dayNum);
//       } else {
//         dayNum = i - startDay + 1;
//         dateObj = new Date(monthDate.getFullYear(), monthDate.getMonth(), dayNum);
//       }
//       const dateKey = dateObj.toISOString().slice(0, 10);
//       const dayBookings = bookings.filter((b) => {
//         try { return new Date(b.booking_date).toISOString().slice(0, 10) === dateKey; } catch { return false; }
//       });
//       cells.push({ dayNum, isCurrentMonth, dateKey, dayBookings });
//     }

//     const rows = [];
//     for (let i = 0; i < cells.length; i += 7) {
//       rows.push(cells.slice(i, i + 7));
//     }

//     return (
//       <View style={styles.calendarContainer}>
//         <View style={styles.calendarHeader}>
//           <TouchableOpacity onPress={() => setMonthDate(new Date(monthDate.getFullYear(), monthDate.getMonth() - 1, 1))}>
//             <Ionicons name="chevron-back" size={24} color={COLORS.textPrimary} />
//           </TouchableOpacity>
//           <Text style={styles.calendarMonth}>{MONTHS[monthDate.getMonth()]} {monthDate.getFullYear()}</Text>
//           <TouchableOpacity onPress={() => setMonthDate(new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 1))}>
//             <Ionicons name="chevron-forward" size={24} color={COLORS.textPrimary} />
//           </TouchableOpacity>
//         </View>
//         <View style={styles.calendarWeekDays}>
//           {DAYS.map((d) => <Text key={d} style={styles.calendarWeekDay}>{d}</Text>)}
//         </View>
//         {rows.map((row, ri) => (
//           <View key={ri} style={styles.calendarRow}>
//             {row.map((cell, ci) => (
//               <TouchableOpacity
//                 key={ci}
//                 style={[styles.calendarCell, !cell.isCurrentMonth && styles.calendarCellOther]}
//                 onPress={() => {
//                   if (cell.isCurrentMonth) {
//                     const d = new Date(cell.dateKey);
//                     setSelectedDay(d);
//                   }
//                 }}
//               >
//                 <Text style={[styles.calendarDayNum, !cell.isCurrentMonth && styles.calendarDayNumOther]}>
//                   {cell.dayNum}
//                 </Text>
//                 {cell.dayBookings.slice(0, 2).map((b) => (
//                   <View key={b.booking_id} style={[styles.calendarChip, { backgroundColor: b.status === "APPROVED" ? COLORS.approvedBg : b.status === "PENDING" ? COLORS.pendingBg : COLORS.completedBg }]}>
//                     <Text style={styles.calendarChipText}>{formatTime(b.start_time)} {b.lab_name}</Text>
//                   </View>
//                 ))}
//                 {cell.dayBookings.length > 2 && (
//                   <Text style={styles.calendarMore}>+{cell.dayBookings.length - 2}</Text>
//                 )}
//               </TouchableOpacity>
//             ))}
//           </View>
//         ))}
//       </View>
//     );
//   };

//   // ─── Main Render ──────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color={COLORS.secondary} />
//         <Text style={styles.loadingText}>Loading lab bookings...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <ScrollView
//         contentContainerStyle={styles.scrollContent}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchAll(false)} />}
//         showsVerticalScrollIndicator={false}
//       >
//         {/* ─── Header ──────────────────────────────────────────── */}
//         <View style={styles.header}>
//           <View style={styles.headerLeft}>
//             <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
//               <Ionicons name="menu" size={28} color={COLORS.textPrimary} />
//             </TouchableOpacity>
//             <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//               <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
//             </TouchableOpacity>
//             <View style={styles.headerIcon}>
//               <Ionicons name="flask" size={22} color="#fff" />
//             </View>
//             <View>
//               <Text style={styles.headerTitle}>Lab Bookings</Text>
//               <Text style={styles.headerSub}>Booking requests, approvals, and inventory</Text>
//             </View>
//           </View>
//           {canCreate && (
//             <TouchableOpacity style={styles.addButton} onPress={openBookingModal}>
//               <Ionicons name="add" size={20} color="#fff" />
//               <Text style={styles.addButtonText}>Book Lab</Text>
//             </TouchableOpacity>
//           )}
//         </View>

//         {error && (
//           <View style={styles.errorContainer}>
//             <Text style={styles.errorText}>{error}</Text>
//           </View>
//         )}

//         {/* ─── Stats ───────────────────────────────────────────── */}
//         <View style={styles.statsRow}>
//           <StatCard icon="calendar-outline" label="Upcoming Labs" value={dashboard.upcoming_labs || 0} color={COLORS.success} bg={COLORS.successLight + "15"} />
//           <StatCard icon="time-outline" label="Pending Requests" value={dashboard.pending_requests || 0} color={COLORS.warning} bg={COLORS.gold + "15"} />
//           <StatCard icon="alert-circle-outline" label="Equipment Shortages" value={dashboard.equipment_shortages || 0} color={COLORS.danger} bg={COLORS.danger + "15"} />
//           <StatCard icon="refresh-outline" label="Live Refresh" value={refreshing ? "Syncing" : "Polling"} color={COLORS.secondary} bg={COLORS.secondary + "15"} />
//         </View>

//         {/* ─── Filters ──────────────────────────────────────────── */}
//         <View style={styles.filtersContainer}>
//           <View style={styles.searchContainer}>
//             <Ionicons name="search" size={18} color={COLORS.textMuted} />
//             <TextInput
//               style={styles.searchInput}
//               placeholder="Search bookings..."
//               value={searchQuery}
//               onChangeText={setSearchQuery}
//               placeholderTextColor={COLORS.textMuted}
//             />
//           </View>
//           <View style={styles.filterRow}>
//             {["ALL", ...STATUS_ORDER].map((status) => (
//               <TouchableOpacity
//                 key={status}
//                 style={[styles.filterChip, statusFilter === status && styles.filterChipActive]}
//                 onPress={() => setStatusFilter(status)}
//               >
//                 <Text style={[styles.filterChipText, statusFilter === status && styles.filterChipTextActive]}>
//                   {status === "ALL" ? "All" : status}
//                 </Text>
//               </TouchableOpacity>
//             ))}
//           </View>
//           <View style={styles.countRow}>
//             <Text style={styles.countText}>{filteredBookings.length} visible</Text>
//             <Text style={styles.countText}>{bookings.length} total</Text>
//           </View>
//         </View>

//         {/* ─── Booking Table ───────────────────────────────────── */}
//         {filteredBookings.length === 0 ? (
//           <View style={styles.emptyState}>
//             <Ionicons name="flask-outline" size={48} color={COLORS.textMuted} />
//             <Text style={styles.emptyTitle}>No bookings found</Text>
//             <Text style={styles.emptySub}>Try adjusting your search or filters</Text>
//           </View>
//         ) : (
//           <View style={styles.tableContainer}>
//             <ScrollView horizontal showsHorizontalScrollIndicator={true}>
//               <View>
//                 {/* Header */}
//                 <View style={styles.tableHeader}>
//                   <Text style={[styles.headerCell, styles.cellDate]}>Date</Text>
//                   <Text style={[styles.headerCell, styles.cellTime]}>Start</Text>
//                   <Text style={[styles.headerCell, styles.cellTime]}>End</Text>
//                   <Text style={[styles.headerCell, styles.cellLab]}>Lab</Text>
//                   <Text style={[styles.headerCell, styles.cellClass]}>Class</Text>
//                   <Text style={[styles.headerCell, styles.cellSubject]}>Subject</Text>
//                   <Text style={[styles.headerCell, styles.cellTopic]}>Topic</Text>
//                   <Text style={[styles.headerCell, styles.cellRequester]}>Requested By</Text>
//                   <Text style={[styles.headerCell, styles.cellStatus]}>Status</Text>
//                   <Text style={[styles.headerCell, styles.cellActions]}>Actions</Text>
//                 </View>
//                 <FlatList
//                   data={filteredBookings}
//                   keyExtractor={(item) => String(item.booking_id)}
//                   renderItem={renderBookingRow}
//                   scrollEnabled={false}
//                 />
//               </View>
//             </ScrollView>
//           </View>
//         )}

//         {/* ─── Calendar ─────────────────────────────────────────── */}
//         {(isAssistant || role === "ADMIN" || role === "OFFICE_ADMIN" || role === "HEAD_MASTER") && (
//           <View style={styles.calendarWrapper}>
//             <Text style={styles.calendarTitle}>Assistant Calendar</Text>
//             <Text style={styles.calendarSub}>All lab schedules for the selected school scope</Text>
//             {renderCalendar()}
//           </View>
//         )}

//         {/* ─── Selected Day Bookings ───────────────────────────── */}
//         {selectedDay && (
//           <View style={styles.selectedDayContainer}>
//             <View style={styles.selectedDayHeader}>
//               <Text style={styles.selectedDayTitle}>{formatDate(selectedDay.toISOString().slice(0, 10))} schedules</Text>
//               <TouchableOpacity onPress={() => setSelectedDay(null)}>
//                 <Text style={styles.selectedDayClose}>Close</Text>
//               </TouchableOpacity>
//             </View>
//             {bookings.filter((b) => {
//               try { return new Date(b.booking_date).toISOString().slice(0, 10) === selectedDay.toISOString().slice(0, 10); } catch { return false; }
//             }).map((b) => (
//               <View key={b.booking_id} style={styles.selectedDayItem}>
//                 <View>
//                   <Text style={styles.selectedDayLab}>{b.lab_name}</Text>
//                   <Text style={styles.selectedDayMeta}>{formatTime(b.start_time)} - {formatTime(b.end_time)} · {b.subject_name}</Text>
//                 </View>
//                 <StatusChip status={b.status} />
//               </View>
//             ))}
//           </View>
//         )}

//         <View style={{ height: 20 }} />
//       </ScrollView>

//       {/* ─── Create/Edit Booking Modal ─────────────────────────── */}
//       <Modal visible={bookingModalVisible} transparent animationType="slide" onRequestClose={closeBookingModal}>
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>{editingBooking ? "Edit Lab Booking" : "Create Lab Booking"}</Text>
//             <ScrollView showsVerticalScrollIndicator={false}>
//               {/* School */}
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>School</Text>
//                 <TouchableOpacity
//                   style={[styles.dropdown, !availableSchools.length && styles.dropdownDisabled]}
//                   onPress={() => {
//                     if (!availableSchools.length) return;
//                     Alert.alert("Select School", "", availableSchools.map((s) => ({
//                       text: s.name,
//                       onPress: () => setForm((prev) => ({ ...prev, school_id: String(s.school_id), lab_id: "", class_id: "", subject_id: "" })),
//                     })));
//                   }}
//                 >
//                   <Text style={form.school_id ? styles.dropdownText : styles.dropdownPlaceholder}>
//                     {availableSchools.find((s) => String(s.school_id) === form.school_id)?.name || "Select school"}
//                   </Text>
//                   <Ionicons name="chevron-down" size={18} color={COLORS.textMuted} />
//                 </TouchableOpacity>
//               </View>

//               {/* Lab */}
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>Lab</Text>
//                 <TouchableOpacity
//                   style={[styles.dropdown, (!form.school_id || !visibleLabs.length) && styles.dropdownDisabled]}
//                   onPress={() => {
//                     if (!form.school_id || !visibleLabs.length) return;
//                     Alert.alert("Select Lab", "", visibleLabs.map((l) => ({
//                       text: l.lab_name,
//                       onPress: () => setForm((prev) => ({ ...prev, lab_id: String(l.lab_id) })),
//                     })));
//                   }}
//                 >
//                   <Text style={form.lab_id ? styles.dropdownText : styles.dropdownPlaceholder}>
//                     {visibleLabs.find((l) => String(l.lab_id) === form.lab_id)?.lab_name || "Select lab"}
//                   </Text>
//                   <Ionicons name="chevron-down" size={18} color={COLORS.textMuted} />
//                 </TouchableOpacity>
//               </View>

//               {/* Date */}
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>Booking Date</Text>
//                 <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
//                   <Text style={form.booking_date ? styles.dateText : styles.datePlaceholder}>
//                     {form.booking_date ? formatDate(form.booking_date) : "Select date"}
//                   </Text>
//                   <Ionicons name="calendar-outline" size={18} color={COLORS.textMuted} />
//                 </TouchableOpacity>
//                 {showDatePicker && (
//                   <DateTimePicker
//                     value={form.booking_date ? new Date(form.booking_date) : new Date()}
//                     mode="date"
//                     display="default"
//                     onChange={(event, date) => {
//                       setShowDatePicker(false);
//                       if (date) setForm((prev) => ({ ...prev, booking_date: date.toISOString().split("T")[0] }));
//                     }}
//                   />
//                 )}
//               </View>

//               {/* Time Slot */}
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>Time Slot</Text>
//                 <TouchableOpacity
//                   style={[styles.dropdown, !timeSlots.length && styles.dropdownDisabled]}
//                   onPress={() => {
//                     if (!timeSlots.length) return;
//                     Alert.alert("Select Time Slot", "", timeSlots.map((slot, idx) => ({
//                       text: slot.label,
//                       onPress: () => handleSlotChange(String(idx)),
//                     })));
//                   }}
//                 >
//                   <Text style={form.time_slot_key ? styles.dropdownText : styles.dropdownPlaceholder}>
//                     {timeSlots[Number(form.time_slot_key)]?.label || "Select time slot"}
//                   </Text>
//                   <Ionicons name="chevron-down" size={18} color={COLORS.textMuted} />
//                 </TouchableOpacity>
//               </View>

//               {/* Class */}
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>Class</Text>
//                 <TouchableOpacity
//                   style={[styles.dropdown, !visibleClasses.length && styles.dropdownDisabled]}
//                   onPress={() => {
//                     if (!visibleClasses.length) return;
//                     Alert.alert("Select Class", "", visibleClasses.map((c) => ({
//                       text: c.class_name,
//                       onPress: () => setForm((prev) => ({ ...prev, class_id: String(c.class_id) })),
//                     })));
//                   }}
//                 >
//                   <Text style={form.class_id ? styles.dropdownText : styles.dropdownPlaceholder}>
//                     {visibleClasses.find((c) => String(c.class_id) === form.class_id)?.class_name || "Select class"}
//                   </Text>
//                   <Ionicons name="chevron-down" size={18} color={COLORS.textMuted} />
//                 </TouchableOpacity>
//               </View>

//               {/* Subject */}
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>Subject</Text>
//                 <TouchableOpacity
//                   style={[styles.dropdown, !visibleSubjects.length && styles.dropdownDisabled]}
//                   onPress={() => {
//                     if (!visibleSubjects.length) return;
//                     Alert.alert("Select Subject", "", visibleSubjects.map((s) => ({
//                       text: s.subject_name,
//                       onPress: () => setForm((prev) => ({ ...prev, subject_id: String(s.subject_id) })),
//                     })));
//                   }}
//                 >
//                   <Text style={form.subject_id ? styles.dropdownText : styles.dropdownPlaceholder}>
//                     {visibleSubjects.find((s) => String(s.subject_id) === form.subject_id)?.subject_name || "Select subject"}
//                   </Text>
//                   <Ionicons name="chevron-down" size={18} color={COLORS.textMuted} />
//                 </TouchableOpacity>
//               </View>

//               {/* Topic */}
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>Topic</Text>
//                 <TextInput
//                   style={styles.input}
//                   placeholder="e.g. Acid-base titration"
//                   placeholderTextColor={COLORS.textMuted}
//                   value={form.topic}
//                   onChangeText={(text) => setForm((prev) => ({ ...prev, topic: text }))}
//                 />
//               </View>

//               {/* Equipment Notes */}
//               <View style={styles.field}>
//                 <Text style={styles.fieldLabel}>Required Equipment / Notes</Text>
//                 <TextInput
//                   style={[styles.input, styles.textArea]}
//                   placeholder="List the equipment or materials needed"
//                   placeholderTextColor={COLORS.textMuted}
//                   multiline
//                   numberOfLines={3}
//                   textAlignVertical="top"
//                   value={form.equipment_notes}
//                   onChangeText={(text) => setForm((prev) => ({ ...prev, equipment_notes: text }))}
//                 />
//               </View>
//             </ScrollView>

//             <View style={styles.modalActions}>
//               <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={closeBookingModal}>
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleSubmitBooking} disabled={submitting}>
//                 {submitting ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveButtonText}>{editingBooking ? "Update" : "Submit"}</Text>}
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Details Modal ────────────────────────────────────── */}
//       <Modal visible={detailModalVisible} transparent animationType="fade" onRequestClose={() => setDetailModalVisible(false)}>
//         <View style={styles.modalOverlay}>
//           <View style={styles.detailModalContent}>
//             <Text style={styles.modalTitle}>Booking Details</Text>
//             {detailBooking && (
//               <ScrollView showsVerticalScrollIndicator={false}>
//                 <View style={styles.detailHeader}>
//                   <View>
//                     <Text style={styles.detailLabName}>{detailBooking.lab_name}</Text>
//                     <Text style={styles.detailDate}>
//                       {formatDate(detailBooking.booking_date)} · {formatTime(detailBooking.start_time)} - {formatTime(detailBooking.end_time)}
//                     </Text>
//                   </View>
//                   <StatusChip status={detailBooking.status} />
//                 </View>
//                 <View style={styles.detailDivider} />
//                 <View style={styles.detailRow}>
//                   <Text style={styles.detailLabel}>Class:</Text>
//                   <Text style={styles.detailValue}>{detailBooking.booking_class_name || detailBooking.class_name || "—"}</Text>
//                 </View>
//                 <View style={styles.detailRow}>
//                   <Text style={styles.detailLabel}>Subject:</Text>
//                   <Text style={styles.detailValue}>{detailBooking.subject_name}</Text>
//                 </View>
//                 <View style={styles.detailRow}>
//                   <Text style={styles.detailLabel}>Topic:</Text>
//                   <Text style={styles.detailValue}>{detailBooking.topic}</Text>
//                 </View>
//                 <View style={styles.detailRow}>
//                   <Text style={styles.detailLabel}>Requested by:</Text>
//                   <Text style={styles.detailValue}>{detailBooking.requester_name}</Text>
//                 </View>
//                 <View style={styles.detailRow}>
//                   <Text style={styles.detailLabel}>Reviewer:</Text>
//                   <Text style={styles.detailValue}>{detailBooking.reviewer_name || "—"}</Text>
//                 </View>
//                 {detailBooking.reviewer_remark && (
//                   <View style={styles.detailRemark}>
//                     <Text style={styles.detailRemarkText}>{detailBooking.reviewer_remark}</Text>
//                   </View>
//                 )}
//                 <View style={styles.detailRow}>
//                   <Text style={styles.detailLabel}>Equipment:</Text>
//                   <View style={styles.detailEquipmentList}>
//                     {(detailBooking.equipment_items || []).map((item) => (
//                       <View key={item.equipment_id} style={styles.detailEquipmentChip}>
//                         <Text style={styles.detailEquipmentText}>
//                           {item.item_name} x {item.requested_quantity} ({item.unit})
//                         </Text>
//                       </View>
//                     ))}
//                     {(detailBooking.equipment_items || []).length === 0 && (
//                       <Text style={styles.detailValue}>None requested</Text>
//                     )}
//                   </View>
//                 </View>

//                 {canReview && (
//                   <View style={styles.field}>
//                     <Text style={styles.fieldLabel}>Reviewer Remark</Text>
//                     <TextInput
//                       style={styles.input}
//                       placeholder="Optional note to requester"
//                       placeholderTextColor={COLORS.textMuted}
//                       value={reviewRemark}
//                       onChangeText={setReviewRemark}
//                     />
//                   </View>
//                 )}
//               </ScrollView>
//             )}
//             <View style={styles.modalActions}>
//               <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setDetailModalVisible(false)}>
//                 <Text style={styles.cancelButtonText}>Close</Text>
//               </TouchableOpacity>
//               {detailBooking && canReview && detailBooking.status === "PENDING" && (
//                 <>
//                   <TouchableOpacity style={[styles.modalButton, styles.rejectBtn]} onPress={() => handleReview(detailBooking.booking_id, "REJECTED")}>
//                     <Text style={styles.saveButtonText}>Reject</Text>
//                   </TouchableOpacity>
//                   <TouchableOpacity style={[styles.modalButton, styles.approveBtn]} onPress={() => handleReview(detailBooking.booking_id, "APPROVED")}>
//                     <Text style={styles.saveButtonText}>Approve</Text>
//                   </TouchableOpacity>
//                 </>
//               )}
//               {detailBooking && canReview && detailBooking.status === "APPROVED" && (
//                 <TouchableOpacity style={[styles.modalButton, styles.completeBtn]} onPress={() => handleComplete(detailBooking.booking_id)}>
//                   <Text style={styles.saveButtonText}>Complete</Text>
//                 </TouchableOpacity>
//               )}
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Delete Confirmation Modal ─────────────────────────── */}
//       <Modal visible={!!deleteTarget} transparent animationType="fade" onRequestClose={() => setDeleteTarget(null)}>
//         <View style={styles.modalOverlay}>
//           <View style={styles.confirmModal}>
//             <Ionicons name="trash-outline" size={40} color={COLORS.danger} />
//             <Text style={styles.confirmTitle}>Delete Booking?</Text>
//             <Text style={styles.confirmMessage}>This will permanently remove the selected pending booking.</Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setDeleteTarget(null)}>
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={[styles.modalButton, styles.deleteBtn]} onPress={handleDeleteBooking}>
//                 <Text style={styles.saveButtonText}>Delete</Text>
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
//   container: { flex: 1, backgroundColor: COLORS.background },
//   center: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 20 },
//   loadingText: { marginTop: 12, color: COLORS.textSecondary, fontSize: 14 },
//   scrollContent: { padding: 16, paddingBottom: 40 },

//   // ─── Header ──────────────────────────────────────────────
//   header: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     flexWrap: "wrap",
//     marginBottom: 16,
//   },
//   headerLeft: { flexDirection: "row", alignItems: "center", flex: 1 },
//   menuButton: { marginRight: 8 },
//   backButton: { marginRight: 8, padding: 4 },
//   headerIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 12,
//     backgroundColor: COLORS.primary,
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 10,
//   },
//   headerTitle: { fontSize: 20, fontWeight: "700", color: COLORS.textPrimary },
//   headerSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
//   addButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: COLORS.primary,
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderRadius: 10,
//     gap: 4,
//   },
//   addButtonText: { color: "#fff", fontWeight: "600", fontSize: 13 },

//   // ─── Error ──────────────────────────────────────────────
//   errorContainer: { backgroundColor: COLORS.danger + "15", padding: 10, borderRadius: 8, marginBottom: 12 },
//   errorText: { color: COLORS.danger, fontSize: 14 },

//   // ─── Stats ──────────────────────────────────────────────
//   statsRow: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 8, marginBottom: 16 },
//   statCard: {
//     flex: 1, minWidth: "45%", padding: 12, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border,
//     flexDirection: "row", alignItems: "center", gap: 10,
//   },
//   statIcon: { width: 36, height: 36, borderRadius: 8, justifyContent: "center", alignItems: "center" },
//   statValue: { fontSize: 20, fontWeight: "800", color: COLORS.textPrimary },
//   statLabel: { fontSize: 10, fontWeight: "600", color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: 0.5 },

//   // ─── Filters ──────────────────────────────────────────────
//   filtersContainer: {
//     backgroundColor: COLORS.surface,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: COLORS.border,
//     padding: 12,
//     marginBottom: 16,
//     gap: 8,
//   },
//   searchContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: COLORS.background,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: COLORS.border,
//     paddingHorizontal: 10,
//     height: 40,
//   },
//   searchInput: { flex: 1, fontSize: 14, color: COLORS.textPrimary, paddingHorizontal: 6 },
//   filterRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
//   filterChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border },
//   filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
//   filterChipText: { fontSize: 12, fontWeight: "600", color: COLORS.textSecondary },
//   filterChipTextActive: { color: "#fff" },
//   countRow: { flexDirection: "row", justifyContent: "space-between" },
//   countText: { fontSize: 12, color: COLORS.textMuted },

//   // ─── Table ──────────────────────────────────────────────
//   tableContainer: { backgroundColor: COLORS.surface, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, overflow: "hidden" },
//   tableHeader: { flexDirection: "row", backgroundColor: "#F8FAFC", borderBottomWidth: 1, borderBottomColor: COLORS.border, paddingVertical: 8 },
//   headerCell: { fontSize: 11, fontWeight: "700", color: COLORS.textSecondary, textAlign: "center", paddingHorizontal: 4 },
//   tableRow: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: COLORS.border, paddingVertical: 6, alignItems: "center" },
//   cell: { fontSize: 12, color: COLORS.textPrimary, textAlign: "center", paddingHorizontal: 4 },

//   // Column widths
//   cellDate: { minWidth: 90, maxWidth: 90 },
//   cellTime: { minWidth: 60, maxWidth: 60 },
//   cellLab: { minWidth: 100, maxWidth: 100 },
//   cellClass: { minWidth: 80, maxWidth: 80 },
//   cellSubject: { minWidth: 100, maxWidth: 100 },
//   cellTopic: { minWidth: 120, maxWidth: 120 },
//   cellRequester: { minWidth: 100, maxWidth: 100 },
//   cellStatus: { minWidth: 90, maxWidth: 90 },
//   cellActions: { minWidth: 120, maxWidth: 120 },

//   statusChip: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 },
//   statusChipText: { fontSize: 10, fontWeight: "700" },

//   actionGroup: { flexDirection: "row", gap: 4, justifyContent: "center" },
//   iconBtn: { padding: 4 },

//   // ─── Empty ──────────────────────────────────────────────
//   emptyState: { alignItems: "center", paddingVertical: 60 },
//   emptyTitle: { fontSize: 16, fontWeight: "700", color: COLORS.textPrimary, marginTop: 8 },
//   emptySub: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },

//   // ─── Calendar ─────────────────────────────────────────────
//   calendarWrapper: { marginTop: 16, padding: 12, backgroundColor: COLORS.surface, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border },
//   calendarTitle: { fontWeight: "800", fontSize: 16, color: COLORS.textPrimary },
//   calendarSub: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 10 },
//   calendarContainer: { backgroundColor: "#fff", borderRadius: 8, overflow: "hidden" },
//   calendarHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 12, paddingVertical: 8 },
//   calendarMonth: { fontWeight: "700", fontSize: 16, color: COLORS.textPrimary },
//   calendarWeekDays: { flexDirection: "row", backgroundColor: "#F8FAFC", borderBottomWidth: 1, borderBottomColor: COLORS.border },
//   calendarWeekDay: { flex: 1, textAlign: "center", paddingVertical: 6, fontSize: 11, fontWeight: "700", color: "#5A7A96" },
//   calendarRow: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#F1F5F9" },
//   calendarCell: { flex: 1, minHeight: 70, padding: 4, borderRightWidth: 1, borderRightColor: "#F1F5F9" },
//   calendarCellOther: { backgroundColor: "rgba(248,250,252,0.7)" },
//   calendarDayNum: { fontSize: 12, fontWeight: "700", color: COLORS.textPrimary },
//   calendarDayNumOther: { color: "#94A3B8" },
//   calendarChip: { paddingHorizontal: 4, paddingVertical: 1, borderRadius: 4, marginTop: 2 },
//   calendarChipText: { fontSize: 9, color: COLORS.textPrimary, fontWeight: "500" },
//   calendarMore: { fontSize: 9, color: COLORS.textMuted, marginTop: 2 },

//   // ─── Selected Day ─────────────────────────────────────────
//   selectedDayContainer: { marginTop: 12, padding: 12, backgroundColor: COLORS.surface, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border },
//   selectedDayHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
//   selectedDayTitle: { fontSize: 14, fontWeight: "700", color: COLORS.textPrimary },
//   selectedDayClose: { fontSize: 13, color: COLORS.secondary, fontWeight: "600" },
//   selectedDayItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: "#F1F5F9" },
//   selectedDayLab: { fontWeight: "700", fontSize: 13, color: COLORS.textPrimary },
//   selectedDayMeta: { fontSize: 12, color: COLORS.textSecondary },

//   // ─── Modals ──────────────────────────────────────────────
//   modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center", padding: 16 },
//   modalContent: { backgroundColor: "#fff", borderRadius: 16, padding: 20, width: width - 32, maxHeight: "85%" },
//   modalTitle: { fontSize: 20, fontWeight: "700", color: COLORS.textPrimary, textAlign: "center", marginBottom: 16 },
//   field: { marginBottom: 12 },
//   fieldLabel: { fontSize: 13, fontWeight: "600", color: COLORS.textSecondary, marginBottom: 4 },
//   dropdown: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: "#fff" },
//   dropdownDisabled: { opacity: 0.5 },
//   dropdownText: { fontSize: 14, color: COLORS.textPrimary },
//   dropdownPlaceholder: { fontSize: 14, color: COLORS.textMuted },
//   dateButton: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: "#fff" },
//   dateText: { fontSize: 14, color: COLORS.textPrimary },
//   datePlaceholder: { fontSize: 14, color: COLORS.textMuted },
//   input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, backgroundColor: "#fff", color: COLORS.textPrimary },
//   textArea: { height: 80, textAlignVertical: "top" },
//   modalActions: { flexDirection: "row", justifyContent: "flex-end", gap: 8, marginTop: 16 },
//   modalButton: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, minWidth: 70, alignItems: "center" },
//   cancelButton: { backgroundColor: "#F1F5F9" },
//   cancelButtonText: { color: COLORS.textSecondary, fontWeight: "600" },
//   saveButton: { backgroundColor: COLORS.primary },
//   saveButtonText: { color: "#fff", fontWeight: "600" },
//   approveBtn: { backgroundColor: COLORS.success },
//   rejectBtn: { backgroundColor: COLORS.danger },
//   completeBtn: { backgroundColor: COLORS.primary },
//   deleteBtn: { backgroundColor: COLORS.danger },

//   // ─── Detail Modal ──────────────────────────────────────
//   detailModalContent: { backgroundColor: "#fff", borderRadius: 16, padding: 20, width: width - 32, maxHeight: "85%" },
//   detailHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
//   detailLabName: { fontSize: 16, fontWeight: "700", color: COLORS.textPrimary },
//   detailDate: { fontSize: 13, color: COLORS.textSecondary },
//   detailDivider: { height: 1, backgroundColor: COLORS.border, marginVertical: 10 },
//   detailRow: { flexDirection: "row", marginBottom: 6 },
//   detailLabel: { fontSize: 14, fontWeight: "600", color: COLORS.textSecondary, width: 100 },
//   detailValue: { fontSize: 14, color: COLORS.textPrimary, flex: 1 },
//   detailRemark: { backgroundColor: COLORS.secondary + "15", padding: 8, borderRadius: 8, marginBottom: 8 },
//   detailRemarkText: { fontSize: 13, color: COLORS.textSecondary },
//   detailEquipmentList: { flexDirection: "row", flexWrap: "wrap", gap: 4, flex: 1 },
//   detailEquipmentChip: { backgroundColor: COLORS.background, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, borderWidth: 1, borderColor: COLORS.border },
//   detailEquipmentText: { fontSize: 12, color: COLORS.textSecondary },

//   // ─── Confirm ──────────────────────────────────────────────
//   confirmModal: { backgroundColor: "#fff", borderRadius: 16, padding: 24, width: width - 48, alignItems: "center" },
//   confirmTitle: { fontSize: 20, fontWeight: "700", color: COLORS.textPrimary, marginTop: 8 },
//   confirmMessage: { fontSize: 14, color: COLORS.textSecondary, textAlign: "center", marginTop: 4, marginBottom: 16 },
// });


// ============ ui fixed code excel point =============

// screens/LabBookingsScreen.js
import React, { useState, useEffect, useCallback, useContext, useMemo } from "react";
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
  Switch,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

// ─── Colors ──────────────────────────────────────────────
const COLORS = {
  primary: "#0C1A22",
  primaryLight: "#1B3A50",
  secondary: "#5BB8D4",
  gold: "#F5D800",
  success: "#1A4A3A",
  successLight: "#2E7D60",
  danger: "#C0381A",
  warning: "#7A6400",
  textPrimary: "#0C1A22",
  textSecondary: "#64748B",
  textMuted: "#94A3B8",
  border: "#E2E8F0",
  background: "#F8FAFC",
  surface: "#FFFFFF",
  pendingBg: "rgba(245,216,0,0.16)",
  approvedBg: "rgba(26,74,58,0.12)",
  rejectedBg: "rgba(192,56,26,0.12)",
  completedBg: "rgba(91,184,212,0.14)",
};

const STATUS_STYLES = {
  PENDING: { bg: COLORS.pendingBg, text: COLORS.warning },
  APPROVED: { bg: COLORS.approvedBg, text: COLORS.success },
  REJECTED: { bg: COLORS.rejectedBg, text: COLORS.danger },
  COMPLETED: { bg: COLORS.completedBg, text: COLORS.secondary },
};
const STATUS_ORDER = ["PENDING", "APPROVED", "REJECTED", "COMPLETED"];

// ─── Helpers ──────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
};
const formatTime = (timeStr) => (timeStr ? timeStr.slice(0, 5) : "");
const getStatusStyle = (status) => STATUS_STYLES[status] || { bg: COLORS.border, text: COLORS.textMuted };

// ─── Status Chip ──────────────────────────────────────────
const StatusChip = ({ status }) => {
  const style = getStatusStyle(status);
  return (
    <View style={[styles.statusChip, { backgroundColor: style.bg }]}>
      <Text style={[styles.statusChipText, { color: style.text }]}>{status}</Text>
    </View>
  );
};

// ─── Stat Card ────────────────────────────────────────────
const StatCard = ({ icon, label, value, color, bg }) => (
  <View style={[styles.statCard, { backgroundColor: bg }]}>
    <View style={[styles.statIcon, { backgroundColor: "rgba(255,255,255,0.8)" }]}>
      <Ionicons name={icon} size={22} color={color} />
    </View>
    <View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  </View>
);

// ─── Dropdown Field ──────────────────────────────────────
const DropdownField = ({
  label,
  value,
  options,
  onSelect,
  placeholder,
  required,
  disabled = false,
  valueKey = "value",
  labelKey = "label",
}) => {
  const [modalVisible, setModalVisible] = useState(false);

  const selectedLabel = options.find((opt) => String(opt[valueKey]) === String(value))?.[labelKey] || placeholder;

  return (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>
        {label} {required && <Text style={styles.requiredStar}>*</Text>}
      </Text>
      <TouchableOpacity
        style={[styles.dropdown, disabled && styles.dropdownDisabled]}
        onPress={() => !disabled && setModalVisible(true)}
        disabled={disabled}
      >
        <Text style={value ? styles.dropdownText : styles.dropdownPlaceholder}>
          {selectedLabel}
        </Text>
        <Ionicons name="chevron-down" size={20} color={COLORS.textMuted} />
      </TouchableOpacity>

      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{label}</Text>
            <FlatList
              data={options}
              keyExtractor={(item, index) => String(item[valueKey] || index)}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    onSelect(String(item[valueKey]));
                    setModalVisible(false);
                  }}
                >
                  <Text style={styles.modalItemText}>{item[labelKey]}</Text>
                  {String(item[valueKey]) === String(value) && (
                    <Ionicons name="checkmark" size={20} color={COLORS.primary} />
                  )}
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={styles.modalEmpty}>No options available</Text>
              }
            />
            <TouchableOpacity style={styles.modalCancel} onPress={() => setModalVisible(false)}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// ─── Equipment Field ─────────────────────────────────────
const EquipmentField = ({ equipment, selected, onToggle, onQuantityChange }) => {
  return (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>Equipment</Text>
      {equipment.length === 0 ? (
        <Text style={styles.noEquipmentText}>No equipment available for this lab.</Text>
      ) : (
        equipment.map((item) => {
          const isSelected = selected.some((s) => Number(s.equipment_id) === Number(item.equipment_id));
          const quantity = selected.find((s) => Number(s.equipment_id) === Number(item.equipment_id))?.requested_quantity || 0;

          return (
            <View key={item.equipment_id} style={styles.equipmentRow}>
              <TouchableOpacity
                style={styles.equipmentCheckbox}
                onPress={() => onToggle(item.equipment_id)}
              >
                <View style={[styles.checkbox, isSelected && styles.checkboxChecked]}>
                  {isSelected && <Ionicons name="checkmark" size={14} color="#fff" />}
                </View>
                <Text style={styles.equipmentName}>{item.item_name}</Text>
              </TouchableOpacity>
              {isSelected && (
                <View style={styles.quantityContainer}>
                  <Text style={styles.quantityLabel}>Qty:</Text>
                  <TextInput
                    style={styles.quantityInput}
                    keyboardType="numeric"
                    value={String(quantity)}
                    onChangeText={(text) => {
                      const num = parseInt(text) || 0;
                      onQuantityChange(item.equipment_id, num);
                    }}
                    placeholder="0"
                    placeholderTextColor={COLORS.textMuted}
                  />
                  <Text style={styles.quantityUnit}>{item.unit || ""}</Text>
                </View>
              )}
            </View>
          );
        })
      )}
    </View>
  );
};

// ─── Main Component ──────────────────────────────────────
export default function LabBookingsScreen({ navigation, route }) {
  const { userData } = useContext(AuthContext);
  const { labId: routeLabId, schoolId: routeSchoolId } = route.params || {};
  const role = userData?.role || "ADMIN";
  const isTeacher = role === "TEACHER";
  const isAssistant = role === "LAB_ASSISTANT";
  const canReview = ["LAB_ASSISTANT", "ADMIN"].includes(role);
  const canCreate = isTeacher; // will combine with meta.can_create_booking later

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // ─── Meta ────────────────────────────────────────────────
  const [meta, setMeta] = useState({
    schools: [],
    labs: [],
    classes: [],
    subjects: [],
    equipment: [],
    teacher_assignments: [],
    time_slots: [],
    can_create_booking: false,
  });
  const [dashboard, setDashboard] = useState({
    upcoming_labs: 0,
    pending_requests: 0,
    equipment_shortages: 0,
  });
  const [bookings, setBookings] = useState([]);
  const [selectedSchoolId, setSelectedSchoolId] = useState("");

  // ─── Filters ──────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // ─── Calendar ─────────────────────────────────────────────
  const [monthDate, setMonthDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // ─── Booking form ─────────────────────────────────────────
  const [bookingModalVisible, setBookingModalVisible] = useState(false);
  const [editingBooking, setEditingBooking] = useState(null);
  const [form, setForm] = useState({
    school_id: "",
    lab_id: "",
    class_id: "",
    subject_id: "",
    booking_date: "",
    time_slot_key: "",
    start_time: "",
    end_time: "",
    time_slot_label: "",
    topic: "",
    equipment_notes: "",
    equipment: [],
  });
  const [submitting, setSubmitting] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // ─── Details modal ────────────────────────────────────────
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [detailBooking, setDetailBooking] = useState(null);
  const [reviewRemark, setReviewRemark] = useState("");

  // ─── Delete ────────────────────────────────────────────────
  const [deleteTarget, setDeleteTarget] = useState(null);

  // ─── Derived data ─────────────────────────────────────────
  const availableSchools = meta.schools || [];
  const visibleLabs = useMemo(() => {
    if (routeLabId) return (meta.labs || []).filter((l) => String(l.lab_id) === String(routeLabId));
    return (meta.labs || []).filter((l) => {
      if (!selectedSchoolId) return true;
      const schoolIds = Array.isArray(l.school_ids) ? l.school_ids.map(Number) : [];
      return Number(l.school_id) === Number(selectedSchoolId) || schoolIds.includes(Number(selectedSchoolId));
    });
  }, [meta.labs, routeLabId, selectedSchoolId]);

  const visibleClasses = useMemo(() => {
    const raw = isTeacher
      ? (meta.teacher_assignments || []).map((item) => ({ class_id: item.class_id, class_name: item.class_name }))
      : meta.classes || [];
    return Array.from(new Map(raw.map((item) => [String(item.class_id), item])).values());
  }, [meta.classes, meta.teacher_assignments, isTeacher]);

  const visibleSubjects = useMemo(() => {
    const raw = isTeacher
      ? (meta.teacher_assignments || []).map((item) => ({ subject_id: item.subject_id, subject_name: item.subject_name }))
      : meta.subjects || [];
    return Array.from(new Map(raw.map((item) => [String(item.subject_id), item])).values());
  }, [meta.subjects, meta.teacher_assignments, isTeacher]);

  const timeSlots = meta.time_slots || [];

  // Equipment for selected lab
  const visibleEquipment = useMemo(() => {
    if (!form.lab_id) return [];
    return (meta.equipment || []).filter((item) => Number(item.lab_id) === Number(form.lab_id));
  }, [meta.equipment, form.lab_id]);

  // ─── API Calls ────────────────────────────────────────────
  const fetchAll = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);
    else setRefreshing(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (selectedSchoolId) params.append("school_id", selectedSchoolId);
      if (routeLabId) params.append("lab_id", routeLabId);

      const [metaRes, dashRes, bookingsRes] = await Promise.all([
        fetch(`${API_URL}/lab/bookings/meta?${params.toString()}`),
        fetch(`${API_URL}/lab/bookings/dashboard?${params.toString()}`),
        fetch(`${API_URL}/lab/bookings?${params.toString()}`),
      ]);

      const metaData = metaRes.ok ? await metaRes.json() : {};
      const dashData = dashRes.ok ? await dashRes.json() : {};
      const bookingsData = bookingsRes.ok ? await bookingsRes.json() : [];

      setMeta(metaData);
      setDashboard(dashData);
      setBookings(Array.isArray(bookingsData) ? bookingsData : []);

      if (!selectedSchoolId && metaData.school_id) {
        setSelectedSchoolId(String(metaData.school_id));
      }
    } catch (err) {
      setError("Failed to load lab bookings.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedSchoolId, routeLabId]);

  useEffect(() => { fetchAll(true); }, []);
  useEffect(() => {
    const interval = setInterval(() => fetchAll(false), 30000);
    return () => clearInterval(interval);
  }, [fetchAll]);

  // ─── Handlers ─────────────────────────────────────────────
  const openBookingModal = () => {
    const firstSchool = selectedSchoolId || meta.school_id || availableSchools[0]?.school_id || "";
    const firstLab = routeLabId || visibleLabs.find((l) => String(l.school_id) === String(firstSchool) || (Array.isArray(l.school_ids) && l.school_ids.map(String).includes(String(firstSchool))))?.lab_id || "";
    setForm({
      school_id: String(firstSchool || ""),
      lab_id: String(firstLab || ""),
      class_id: "",
      subject_id: "",
      booking_date: "",
      time_slot_key: "",
      start_time: "",
      end_time: "",
      time_slot_label: "",
      topic: "",
      equipment_notes: "",
      equipment: [],
    });
    setEditingBooking(null);
    setBookingModalVisible(true);
  };

  const closeBookingModal = () => {
    setBookingModalVisible(false);
    setEditingBooking(null);
  };

  const handleSlotChange = (slotKey) => {
    const slot = timeSlots[Number(slotKey)] || null;
    setForm((prev) => ({
      ...prev,
      time_slot_key: slotKey,
      start_time: slot?.start_time || "",
      end_time: slot?.end_time || "",
      time_slot_label: slot?.label || "",
    }));
  };

  const handleEquipmentToggle = (equipmentId) => {
    setForm((prev) => {
      const current = Array.isArray(prev.equipment) ? [...prev.equipment] : [];
      const exists = current.some((item) => Number(item.equipment_id) === Number(equipmentId));
      if (exists) {
        return { ...prev, equipment: current.filter((item) => Number(item.equipment_id) !== Number(equipmentId)) };
      } else {
        return { ...prev, equipment: [...current, { equipment_id: equipmentId, requested_quantity: 1 }] };
      }
    });
  };

  const handleEquipmentQuantity = (equipmentId, value) => {
    setForm((prev) => ({
      ...prev,
      equipment: (prev.equipment || []).map((item) =>
        Number(item.equipment_id) === Number(equipmentId)
          ? { ...item, requested_quantity: value }
          : item
      ),
    }));
  };

  const handleSubmitBooking = async () => {
    if (!form.school_id || !form.lab_id || !form.class_id || !form.subject_id || !form.booking_date || !form.start_time || !form.end_time || !form.topic.trim()) {
      Alert.alert("Validation", "Please complete all required booking fields.");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        school_id: form.school_id,
        lab_id: form.lab_id,
        class_id: form.class_id,
        subject_id: form.subject_id,
        topic: form.topic,
        booking_date: form.booking_date,
        start_time: form.start_time,
        end_time: form.end_time,
        time_slot_label: form.time_slot_label,
        equipment_notes: form.equipment_notes || "",
        equipment: (form.equipment || []).filter((item) => Number(item.requested_quantity) > 0),
      };
      const url = editingBooking ? `${API_URL}/lab/bookings/${editingBooking.booking_id}` : `${API_URL}/lab/bookings`;
      const method = editingBooking ? "PUT" : "POST";
      const response = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!response.ok) throw new Error("Failed to save booking");
      Alert.alert("Success", editingBooking ? "Booking updated." : "Booking created.");
      closeBookingModal();
      fetchAll(false);
    } catch (err) {
      Alert.alert("Error", "Failed to save booking.");
    } finally {
      setSubmitting(false);
    }
  };
    const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (routeLabId && Number(b.lab_id) !== Number(routeLabId)) return false;
      if (statusFilter !== "ALL" && b.status !== statusFilter) return false;
      const text = [b.lab_name, b.requester_name, b.booking_class_name || b.class_name, b.subject_name, b.topic, b.booking_date]
        .join(" ").toLowerCase();
      return !q || text.includes(q);
    });
  }, [bookings, searchQuery, statusFilter, routeLabId]);


  const openEditBooking = (booking) => {
    setEditingBooking(booking);
    setForm({
      school_id: String(booking.school_id || ""),
      lab_id: String(booking.lab_id || ""),
      class_id: String(booking.class_id || ""),
      subject_id: String(booking.subject_id || ""),
      booking_date: String(booking.booking_date || "").slice(0, 10),
      time_slot_key: "",
      start_time: String(booking.start_time || ""),
      end_time: String(booking.end_time || ""),
      time_slot_label: String(booking.time_slot_label || ""),
      topic: String(booking.topic || ""),
      equipment_notes: String(booking.equipment_notes || ""),
      equipment: Array.isArray(booking.equipment_items)
        ? booking.equipment_items.map((item) => ({ equipment_id: item.equipment_id, requested_quantity: item.requested_quantity }))
        : [],
    });
    setBookingModalVisible(true);
  };

  const handleDeleteBooking = async () => {
    if (!deleteTarget) return;
    try {
      const response = await fetch(`${API_URL}/lab/bookings/${deleteTarget.booking_id}`, { method: "DELETE" });
      if (!response.ok) throw new Error("Delete failed");
      Alert.alert("Success", "Booking deleted.");
      setDeleteTarget(null);
      fetchAll(false);
    } catch (err) {
      Alert.alert("Error", "Failed to delete booking.");
    }
  };

  const handleReview = async (bookingId, decision) => {
    try {
      const response = await fetch(`${API_URL}/lab/bookings/${bookingId}/review`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, reviewer_remark: reviewRemark || null }),
      });
      if (!response.ok) throw new Error("Review failed");
      Alert.alert("Success", `Booking ${decision.toLowerCase()}.`);
      setReviewRemark("");
      setDetailModalVisible(false);
      fetchAll(false);
    } catch (err) {
      Alert.alert("Error", `Failed to ${decision.toLowerCase()} booking.`);
    }
  };

  const handleComplete = async (bookingId) => {
    try {
      const response = await fetch(`${API_URL}/lab/bookings/${bookingId}/complete`, { method: "PUT" });
      if (!response.ok) throw new Error("Complete failed");
      Alert.alert("Success", "Booking marked as completed.");
      setDetailModalVisible(false);
      fetchAll(false);
    } catch (err) {
      Alert.alert("Error", "Failed to complete booking.");
    }
  };

  // ─── Render Table ─────────────────────────────────────────
  const renderBookingRow = ({ item }) => {
    const isPending = item.status === "PENDING";
    const isApproved = item.status === "APPROVED";
    const isTeacherCanEdit = isTeacher && isPending;

    return (
      <TouchableOpacity
        style={styles.tableRow}
        activeOpacity={0.7}
        onPress={() => {
          setDetailBooking(item);
          setReviewRemark("");
          setDetailModalVisible(true);
        }}
      >
        <Text style={[styles.cell, styles.cellDate]}>{formatDate(item.booking_date)}</Text>
        <Text style={[styles.cell, styles.cellTime]}>{formatTime(item.start_time)}</Text>
        <Text style={[styles.cell, styles.cellTime]}>{formatTime(item.end_time)}</Text>
        <Text style={[styles.cell, styles.cellLab]} numberOfLines={1}>{item.lab_name}</Text>
        <Text style={[styles.cell, styles.cellClass]} numberOfLines={1}>{item.booking_class_name || item.class_name || "—"}</Text>
        <Text style={[styles.cell, styles.cellSubject]} numberOfLines={1}>{item.subject_name}</Text>
        <Text style={[styles.cell, styles.cellTopic]} numberOfLines={1}>{item.topic}</Text>
        <Text style={[styles.cell, styles.cellRequester]} numberOfLines={1}>{item.requester_name}</Text>
        <View style={[styles.cell, styles.cellStatus]}>
          <StatusChip status={item.status} />
        </View>
        <View style={[styles.cell, styles.cellActions]}>
          <View style={styles.actionGroup}>
            {canReview && isPending && (
              <>
                <TouchableOpacity style={styles.iconBtn} onPress={() => handleReview(item.booking_id, "APPROVED")}>
                  <Ionicons name="checkmark-circle" size={20} color={COLORS.success} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconBtn} onPress={() => handleReview(item.booking_id, "REJECTED")}>
                  <Ionicons name="close-circle" size={20} color={COLORS.danger} />
                </TouchableOpacity>
              </>
            )}
            {canReview && isApproved && (
              <TouchableOpacity style={styles.iconBtn} onPress={() => handleComplete(item.booking_id)}>
                <Ionicons name="checkmark-done-circle" size={20} color={COLORS.primary} />
              </TouchableOpacity>
            )}
            {isTeacherCanEdit && (
              <>
                <TouchableOpacity style={styles.iconBtn} onPress={() => openEditBooking(item)}>
                  <Ionicons name="create" size={20} color={COLORS.secondary} />
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconBtn} onPress={() => setDeleteTarget(item)}>
                  <Ionicons name="trash" size={20} color={COLORS.danger} />
                </TouchableOpacity>
              </>
            )}
             <TouchableOpacity style={styles.iconBtn} onPress={() => setDetailModalVisible(true)}>
                  <Ionicons name="eye" size={20} color={COLORS.secondary} />
                </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // ─── Calendar Grid ────────────────────────────────────────
  const renderCalendar = () => {
    const start = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
    const startDay = start.getDay() === 0 ? 6 : start.getDay() - 1; // Monday=0
    const daysInMonth = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0).getDate();
    const prevMonthDays = new Date(monthDate.getFullYear(), monthDate.getMonth(), 0).getDate();

    const cells = [];
    const totalCells = Math.ceil((startDay + daysInMonth) / 7) * 7;

    for (let i = 0; i < totalCells; i++) {
      let dayNum;
      let isCurrentMonth = true;
      let dateObj;
      if (i < startDay) {
        dayNum = prevMonthDays - startDay + i + 1;
        isCurrentMonth = false;
        dateObj = new Date(monthDate.getFullYear(), monthDate.getMonth() - 1, dayNum);
      } else if (i >= startDay + daysInMonth) {
        dayNum = i - (startDay + daysInMonth) + 1;
        isCurrentMonth = false;
        dateObj = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, dayNum);
      } else {
        dayNum = i - startDay + 1;
        dateObj = new Date(monthDate.getFullYear(), monthDate.getMonth(), dayNum);
      }
      const dateKey = dateObj.toISOString().slice(0, 10);
      const dayBookings = bookings.filter((b) => {
        try { return new Date(b.booking_date).toISOString().slice(0, 10) === dateKey; } catch { return false; }
      });
      cells.push({ dayNum, isCurrentMonth, dateKey, dayBookings });
    }

    const rows = [];
    for (let i = 0; i < cells.length; i += 7) {
      rows.push(cells.slice(i, i + 7));
    }

    return (
      <View style={styles.calendarContainer}>
        <View style={styles.calendarHeader}>
          <TouchableOpacity onPress={() => setMonthDate(new Date(monthDate.getFullYear(), monthDate.getMonth() - 1, 1))}>
            <Ionicons name="chevron-back" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.calendarMonth}>{MONTHS[monthDate.getMonth()]} {monthDate.getFullYear()}</Text>
          <TouchableOpacity onPress={() => setMonthDate(new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 1))}>
            <Ionicons name="chevron-forward" size={24} color={COLORS.textPrimary} />
          </TouchableOpacity>
        </View>
        <View style={styles.calendarWeekDays}>
          {DAYS.map((d) => <Text key={d} style={styles.calendarWeekDay}>{d}</Text>)}
        </View>
        {rows.map((row, ri) => (
          <View key={ri} style={styles.calendarRow}>
            {row.map((cell, ci) => (
              <TouchableOpacity
                key={ci}
                style={[styles.calendarCell, !cell.isCurrentMonth && styles.calendarCellOther]}
                onPress={() => {
                  if (cell.isCurrentMonth) {
                    const d = new Date(cell.dateKey);
                    setSelectedDay(d);
                  }
                }}
              >
                <Text style={[styles.calendarDayNum, !cell.isCurrentMonth && styles.calendarDayNumOther]}>
                  {cell.dayNum}
                </Text>
                {cell.dayBookings.slice(0, 2).map((b) => (
                  <View key={b.booking_id} style={[styles.calendarChip, { backgroundColor: b.status === "APPROVED" ? COLORS.approvedBg : b.status === "PENDING" ? COLORS.pendingBg : COLORS.completedBg }]}>
                    <Text style={styles.calendarChipText}>{formatTime(b.start_time)} {b.lab_name}</Text>
                  </View>
                ))}
                {cell.dayBookings.length > 2 && (
                  <Text style={styles.calendarMore}>+{cell.dayBookings.length - 2}</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </View>
    );
  };

  // ─── Main Render ──────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.secondary} />
        <Text style={styles.loadingText}>Loading lab bookings...</Text>
      </SafeAreaView>
    );
  }

  // Prepare dropdown options
  const schoolOptions = availableSchools.map((s) => ({ value: String(s.school_id), label: s.name }));
  const labOptions = visibleLabs.map((l) => ({ value: String(l.lab_id), label: l.lab_name }));
  const classOptions = visibleClasses.map((c) => ({ value: String(c.class_id), label: c.class_name }));
  const subjectOptions = visibleSubjects.map((s) => ({ value: String(s.subject_id), label: s.subject_name }));
  const timeSlotOptions = timeSlots.map((slot, idx) => ({ value: String(idx), label: slot.label }));

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => fetchAll(false)} />}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Header ──────────────────────────────────────────── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
              <Ionicons name="menu" size={28} color={COLORS.textPrimary} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
            </TouchableOpacity>
            <View style={styles.headerIcon}>
              <Ionicons name="flask" size={22} color="#fff" />
            </View>
            <View>
              <Text style={styles.headerTitle}>Lab Bookings</Text>
              <Text style={styles.headerSub}>Booking requests, approvals, and inventory</Text>
            </View>
          </View>
          {canCreate && (
            <TouchableOpacity style={styles.addButton} onPress={openBookingModal}>
              <Ionicons name="add" size={20} color="#fff" />
              <Text style={styles.addButtonText}>Book Lab</Text>
            </TouchableOpacity>
          )}
        </View>

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* ─── Stats ───────────────────────────────────────────── */}
        <View style={styles.statsRow}>
          <StatCard icon="calendar-outline" label="Upcoming Labs" value={dashboard.upcoming_labs || 0} color={COLORS.success} bg={COLORS.successLight + "15"} />
          <StatCard icon="time-outline" label="Pending Requests" value={dashboard.pending_requests || 0} color={COLORS.warning} bg={COLORS.gold + "15"} />
          <StatCard icon="alert-circle-outline" label="Equipment Shortages" value={dashboard.equipment_shortages || 0} color={COLORS.danger} bg={COLORS.danger + "15"} />
          <StatCard icon="refresh-outline" label="Live Refresh" value={refreshing ? "Syncing" : "Polling"} color={COLORS.secondary} bg={COLORS.secondary + "15"} />
        </View>

        {/* ─── Filters ──────────────────────────────────────────── */}
        <View style={styles.filtersContainer}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={18} color={COLORS.textMuted} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search bookings..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor={COLORS.textMuted}
            />
          </View>
          <View style={styles.filterRow}>
            {["ALL", ...STATUS_ORDER].map((status) => (
              <TouchableOpacity
                key={status}
                style={[styles.filterChip, statusFilter === status && styles.filterChipActive]}
                onPress={() => setStatusFilter(status)}
              >
                <Text style={[styles.filterChipText, statusFilter === status && styles.filterChipTextActive]}>
                  {status === "ALL" ? "All" : status}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.countRow}>
            <Text style={styles.countText}>{filteredBookings.length} visible</Text>
            <Text style={styles.countText}>{bookings.length} total</Text>
          </View>
        </View>

        {/* ─── Booking Table ───────────────────────────────────── */}
        {filteredBookings.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="flask-outline" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>No bookings found</Text>
            <Text style={styles.emptySub}>Try adjusting your search or filters</Text>
          </View>
        ) : (
          <View style={styles.tableContainer}>
            <ScrollView horizontal showsHorizontalScrollIndicator={true}>
              <View>
                {/* Header */}
                <View style={styles.tableHeader}>
                  <Text style={[styles.headerCell, styles.cellDate]}>Date</Text>
                  <Text style={[styles.headerCell, styles.cellTime]}>Start</Text>
                  <Text style={[styles.headerCell, styles.cellTime]}>End</Text>
                  <Text style={[styles.headerCell, styles.cellLab]}>Lab</Text>
                  <Text style={[styles.headerCell, styles.cellClass]}>Class</Text>
                  <Text style={[styles.headerCell, styles.cellSubject]}>Subject</Text>
                  <Text style={[styles.headerCell, styles.cellTopic]}>Topic</Text>
                  <Text style={[styles.headerCell, styles.cellRequester]}>Requested By</Text>
                  <Text style={[styles.headerCell, styles.cellStatus]}>Status</Text>
                  <Text style={[styles.headerCell, styles.cellActions]}>Actions</Text>
                </View>
                <FlatList
                  data={filteredBookings}
                  keyExtractor={(item) => String(item.booking_id)}
                  renderItem={renderBookingRow}
                  scrollEnabled={false}
                />
              </View>
            </ScrollView>
          </View>
        )}

        {/* ─── Calendar ─────────────────────────────────────────── */}
        {(isAssistant || role === "ADMIN" || role === "OFFICE_ADMIN" || role === "HEAD_MASTER") && (
          <View style={styles.calendarWrapper}>
            <Text style={styles.calendarTitle}>Assistant Calendar</Text>
            <Text style={styles.calendarSub}>All lab schedules for the selected school scope</Text>
            {renderCalendar()}
          </View>
        )}

        {/* ─── Selected Day Bookings ───────────────────────────── */}
        {selectedDay && (
          <View style={styles.selectedDayContainer}>
            <View style={styles.selectedDayHeader}>
              <Text style={styles.selectedDayTitle}>{formatDate(selectedDay.toISOString().slice(0, 10))} schedules</Text>
              <TouchableOpacity onPress={() => setSelectedDay(null)}>
                <Text style={styles.selectedDayClose}>Close</Text>
              </TouchableOpacity>
            </View>
            {bookings.filter((b) => {
              try { return new Date(b.booking_date).toISOString().slice(0, 10) === selectedDay.toISOString().slice(0, 10); } catch { return false; }
            }).map((b) => (
              <View key={b.booking_id} style={styles.selectedDayItem}>
                <View>
                  <Text style={styles.selectedDayLab}>{b.lab_name}</Text>
                  <Text style={styles.selectedDayMeta}>{formatTime(b.start_time)} - {formatTime(b.end_time)} · {b.subject_name}</Text>
                </View>
                <StatusChip status={b.status} />
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* ─── Create/Edit Booking Modal ─────────────────────────── */}
      <Modal visible={bookingModalVisible} transparent animationType="slide" onRequestClose={closeBookingModal}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editingBooking ? "Edit Lab Booking" : "Create Lab Booking"}</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* School */}
              <DropdownField
                label="School"
                value={form.school_id}
                options={schoolOptions}
                onSelect={(val) => setForm((prev) => ({ ...prev, school_id: val, lab_id: "", class_id: "", subject_id: "", equipment: [] }))}
                placeholder="Select school"
                required
                disabled={!!routeLabId}
              />

              {/* Lab */}
              <DropdownField
                label="Lab"
                value={form.lab_id}
                options={labOptions}
                onSelect={(val) => setForm((prev) => ({ ...prev, lab_id: val, equipment: [] }))}
                placeholder="Select lab"
                required
                disabled={!!routeLabId}
              />

              {/* Booking Date */}
              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>Booking Date *</Text>
                <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
                  <Text style={form.booking_date ? styles.dateText : styles.datePlaceholder}>
                    {form.booking_date ? formatDate(form.booking_date) : "Select date"}
                  </Text>
                  <Ionicons name="calendar-outline" size={18} color={COLORS.textMuted} />
                </TouchableOpacity>
                {showDatePicker && (
                  <DateTimePicker
                    value={form.booking_date ? new Date(form.booking_date) : new Date()}
                    mode="date"
                    display="default"
                    onChange={(event, date) => {
                      setShowDatePicker(false);
                      if (date) setForm((prev) => ({ ...prev, booking_date: date.toISOString().split("T")[0] }));
                    }}
                  />
                )}
              </View>

              {/* Time Slot */}
              <DropdownField
                label="Time Slot"
                value={form.time_slot_key}
                options={timeSlotOptions}
                onSelect={handleSlotChange}
                placeholder="Select time slot"
                required
              />

              {/* Class */}
              <DropdownField
                label="Class"
                value={form.class_id}
                options={classOptions}
                onSelect={(val) => setForm((prev) => ({ ...prev, class_id: val }))}
                placeholder="Select class"
                required
              />

              {/* Subject */}
              <DropdownField
                label="Subject"
                value={form.subject_id}
                options={subjectOptions}
                onSelect={(val) => setForm((prev) => ({ ...prev, subject_id: val }))}
                placeholder="Select subject"
                required
              />

              {/* Topic */}
              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>Topic *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="e.g. Acid-base titration"
                  placeholderTextColor={COLORS.textMuted}
                  value={form.topic}
                  onChangeText={(text) => setForm((prev) => ({ ...prev, topic: text }))}
                />
              </View>

              {/* Equipment */}
              <EquipmentField
                equipment={visibleEquipment}
                selected={form.equipment}
                onToggle={handleEquipmentToggle}
                onQuantityChange={handleEquipmentQuantity}
              />

              {/* Equipment Notes */}
              <View style={styles.fieldContainer}>
                <Text style={styles.fieldLabel}>Required Equipment / Notes</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="List the equipment or materials needed"
                  placeholderTextColor={COLORS.textMuted}
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                  value={form.equipment_notes}
                  onChangeText={(text) => setForm((prev) => ({ ...prev, equipment_notes: text }))}
                />
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={closeBookingModal}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleSubmitBooking} disabled={submitting}>
                {submitting ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveButtonText}>{editingBooking ? "Update" : "Submit"}</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Details Modal ────────────────────────────────────── */}
      <Modal visible={detailModalVisible} transparent animationType="fade" onRequestClose={() => setDetailModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.detailModalContent}>
            <Text style={styles.modalTitle}>Booking Details</Text>
            {detailBooking && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.detailHeader}>
                  <View>
                    <Text style={styles.detailLabName}>{detailBooking.lab_name}</Text>
                    <Text style={styles.detailDate}>
                      {formatDate(detailBooking.booking_date)} · {formatTime(detailBooking.start_time)} - {formatTime(detailBooking.end_time)}
                    </Text>
                  </View>
                  <StatusChip status={detailBooking.status} />
                </View>
                <View style={styles.detailDivider} />
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Class:</Text>
                  <Text style={styles.detailValue}>{detailBooking.booking_class_name || detailBooking.class_name || "—"}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Subject:</Text>
                  <Text style={styles.detailValue}>{detailBooking.subject_name}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Topic:</Text>
                  <Text style={styles.detailValue}>{detailBooking.topic}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Requested by:</Text>
                  <Text style={styles.detailValue}>{detailBooking.requester_name}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Reviewer:</Text>
                  <Text style={styles.detailValue}>{detailBooking.reviewer_name || "—"}</Text>
                </View>
                {detailBooking.reviewer_remark && (
                  <View style={styles.detailRemark}>
                    <Text style={styles.detailRemarkText}>{detailBooking.reviewer_remark}</Text>
                  </View>
                )}
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Equipment:</Text>
                  <View style={styles.detailEquipmentList}>
                    {(detailBooking.equipment_items || []).map((item) => (
                      <View key={item.equipment_id} style={styles.detailEquipmentChip}>
                        <Text style={styles.detailEquipmentText}>
                          {item.item_name} x {item.requested_quantity} ({item.unit})
                        </Text>
                      </View>
                    ))}
                    {(detailBooking.equipment_items || []).length === 0 && (
                      <Text style={styles.detailValue}>None requested</Text>
                    )}
                  </View>
                </View>

                {canReview && (
                  <View style={styles.fieldContainer}>
                    <Text style={styles.fieldLabel}>Reviewer Remark</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="Optional note to requester"
                      placeholderTextColor={COLORS.textMuted}
                      value={reviewRemark}
                      onChangeText={setReviewRemark}
                    />
                  </View>
                )}
              </ScrollView>
            )}
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setDetailModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Close</Text>
              </TouchableOpacity>
              {detailBooking && canReview && detailBooking.status === "PENDING" && (
                <>
                  <TouchableOpacity style={[styles.modalButton, styles.rejectBtn]} onPress={() => handleReview(detailBooking.booking_id, "REJECTED")}>
                    <Text style={styles.saveButtonText}>Reject</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.modalButton, styles.approveBtn]} onPress={() => handleReview(detailBooking.booking_id, "APPROVED")}>
                    <Text style={styles.saveButtonText}>Approve</Text>
                  </TouchableOpacity>
                </>
              )}
              {detailBooking && canReview && detailBooking.status === "APPROVED" && (
                <TouchableOpacity style={[styles.modalButton, styles.completeBtn]} onPress={() => handleComplete(detailBooking.booking_id)}>
                  <Text style={styles.saveButtonText}>Complete</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Delete Confirmation Modal ─────────────────────────── */}
      <Modal visible={!!deleteTarget} transparent animationType="fade" onRequestClose={() => setDeleteTarget(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.confirmModal}>
            <Ionicons name="trash-outline" size={40} color={COLORS.danger} />
            <Text style={styles.confirmTitle}>Delete Booking?</Text>
            <Text style={styles.confirmMessage}>This will permanently remove the selected pending booking.</Text>
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setDeleteTarget(null)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.deleteBtn]} onPress={handleDeleteBooking}>
                <Text style={styles.saveButtonText}>Delete</Text>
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
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 20 },
  loadingText: { marginTop: 12, color: COLORS.textSecondary, fontSize: 14 },
  scrollContent: { padding: 16, paddingBottom: 40 },

  // ─── Header ──────────────────────────────────────────────
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    marginBottom: 16,
  },
  headerLeft: { flexDirection: "row", alignItems: "center", flex: 1 },
  menuButton: { marginRight: 8 },
  backButton: { marginRight: 8, padding: 4 },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  headerTitle: { fontSize: 20, fontWeight: "700", color: COLORS.textPrimary },
  headerSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 4,
  },
  addButtonText: { color: "#fff", fontWeight: "600", fontSize: 13 },

  // ─── Error ──────────────────────────────────────────────
  errorContainer: { backgroundColor: COLORS.danger + "15", padding: 10, borderRadius: 8, marginBottom: 12 },
  errorText: { color: COLORS.danger, fontSize: 14 },

  // ─── Stats ──────────────────────────────────────────────
  statsRow: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 8, marginBottom: 16 },
  statCard: {
    flex: 1, minWidth: "45%", padding: 12, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border,
    flexDirection: "row", alignItems: "center", gap: 10,
  },
  statIcon: { width: 36, height: 36, borderRadius: 8, justifyContent: "center", alignItems: "center" },
  statValue: { fontSize: 20, fontWeight: "800", color: COLORS.textPrimary },
  statLabel: { fontSize: 10, fontWeight: "600", color: COLORS.textSecondary, textTransform: "uppercase", letterSpacing: 0.5 },

  // ─── Filters ──────────────────────────────────────────────
  filtersContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    marginBottom: 16,
    gap: 8,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    height: 40,
  },
  searchInput: { flex: 1, fontSize: 14, color: COLORS.textPrimary, paddingHorizontal: 6 },
  filterRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  filterChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border },
  filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterChipText: { fontSize: 12, fontWeight: "600", color: COLORS.textSecondary },
  filterChipTextActive: { color: "#fff" },
  countRow: { flexDirection: "row", justifyContent: "space-between" },
  countText: { fontSize: 12, color: COLORS.textMuted },

  // ─── Table ──────────────────────────────────────────────
  tableContainer: { backgroundColor: COLORS.surface, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, overflow: "hidden" },
  tableHeader: { flexDirection: "row", backgroundColor: "#F8FAFC", borderBottomWidth: 1, borderBottomColor: COLORS.border, paddingVertical: 8 },
  headerCell: { fontSize: 11, fontWeight: "700", color: COLORS.textSecondary, textAlign: "center", paddingHorizontal: 4 },
  tableRow: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: COLORS.border, paddingVertical: 6, alignItems: "center" },
  cell: { fontSize: 12, color: COLORS.textPrimary, textAlign: "center", paddingHorizontal: 4 },

  // Column widths
  cellDate: { minWidth: 90, maxWidth: 90 },
  cellTime: { minWidth: 60, maxWidth: 60 },
  cellLab: { minWidth: 100, maxWidth: 100 },
  cellClass: { minWidth: 80, maxWidth: 80 },
  cellSubject: { minWidth: 100, maxWidth: 100 },
  cellTopic: { minWidth: 120, maxWidth: 120 },
  cellRequester: { minWidth: 100, maxWidth: 100 },
  cellStatus: { minWidth: 90, maxWidth: 90 },
  cellActions: { minWidth: 120, maxWidth: 120 },

  statusChip: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 },
  statusChipText: { fontSize: 10, fontWeight: "700" },

  actionGroup: { flexDirection: "row", gap: 4, justifyContent: "center" },
  iconBtn: { padding: 4 },

  // ─── Empty ──────────────────────────────────────────────
  emptyState: { alignItems: "center", paddingVertical: 60 },
  emptyTitle: { fontSize: 16, fontWeight: "700", color: COLORS.textPrimary, marginTop: 8 },
  emptySub: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },

  // ─── Calendar ─────────────────────────────────────────────
  calendarWrapper: { marginTop: 16, padding: 12, backgroundColor: COLORS.surface, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border },
  calendarTitle: { fontWeight: "800", fontSize: 16, color: COLORS.textPrimary },
  calendarSub: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 10 },
  calendarContainer: { backgroundColor: "#fff", borderRadius: 8, overflow: "hidden" },
  calendarHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 12, paddingVertical: 8 },
  calendarMonth: { fontWeight: "700", fontSize: 16, color: COLORS.textPrimary },
  calendarWeekDays: { flexDirection: "row", backgroundColor: "#F8FAFC", borderBottomWidth: 1, borderBottomColor: COLORS.border },
  calendarWeekDay: { flex: 1, textAlign: "center", paddingVertical: 6, fontSize: 11, fontWeight: "700", color: "#5A7A96" },
  calendarRow: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#F1F5F9" },
  calendarCell: { flex: 1, minHeight: 70, padding: 4, borderRightWidth: 1, borderRightColor: "#F1F5F9" },
  calendarCellOther: { backgroundColor: "rgba(248,250,252,0.7)" },
  calendarDayNum: { fontSize: 12, fontWeight: "700", color: COLORS.textPrimary },
  calendarDayNumOther: { color: "#94A3B8" },
  calendarChip: { paddingHorizontal: 4, paddingVertical: 1, borderRadius: 4, marginTop: 2 },
  calendarChipText: { fontSize: 9, color: COLORS.textPrimary, fontWeight: "500" },
  calendarMore: { fontSize: 9, color: COLORS.textMuted, marginTop: 2 },

  // ─── Selected Day ─────────────────────────────────────────
  selectedDayContainer: { marginTop: 12, padding: 12, backgroundColor: COLORS.surface, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border },
  selectedDayHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  selectedDayTitle: { fontSize: 14, fontWeight: "700", color: COLORS.textPrimary },
  selectedDayClose: { fontSize: 13, color: COLORS.secondary, fontWeight: "600" },
  selectedDayItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: "#F1F5F9" },
  selectedDayLab: { fontWeight: "700", fontSize: 13, color: COLORS.textPrimary },
  selectedDayMeta: { fontSize: 12, color: COLORS.textSecondary },

  // ─── Modals ──────────────────────────────────────────────
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center", padding: 16 },
  modalContent: { backgroundColor: "#fff", borderRadius: 16, padding: 20, width: width - 32, maxHeight: "85%" },
  modalTitle: { fontSize: 20, fontWeight: "700", color: COLORS.textPrimary, textAlign: "center", marginBottom: 16 },

  modalActions: { flexDirection: "row", justifyContent: "flex-end", gap: 8, marginTop: 16 },
  modalButton: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, minWidth: 70, alignItems: "center" },
  cancelButton: { backgroundColor: "#F1F5F9" },
  cancelButtonText: { color: COLORS.textSecondary, fontWeight: "600" },
  saveButton: { backgroundColor: COLORS.primary },
  saveButtonText: { color: "#fff", fontWeight: "600" },
  approveBtn: { backgroundColor: COLORS.success },
  rejectBtn: { backgroundColor: COLORS.danger },
  completeBtn: { backgroundColor: COLORS.primary },
  deleteBtn: { backgroundColor: COLORS.danger },

  // ─── Dropdown ─────────────────────────────────────────────
  fieldContainer: { marginBottom: 12 },
  fieldLabel: { fontSize: 13, fontWeight: "600", color: COLORS.textSecondary, marginBottom: 4 },
  requiredStar: { color: COLORS.danger },
  dropdown: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: "#fff" },
  dropdownDisabled: { opacity: 0.5 },
  dropdownText: { fontSize: 14, color: COLORS.textPrimary },
  dropdownPlaceholder: { fontSize: 14, color: COLORS.textMuted },

  // ─── Modal dropdown ──────────────────────────────────────
  modalItem: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 12, borderBottomWidth: 0.5, borderBottomColor: COLORS.border },
  modalItemText: { fontSize: 16, color: COLORS.textPrimary },
  modalCancel: { marginTop: 8, alignItems: "center", paddingVertical: 8 },
  modalCancelText: { fontSize: 16, color: COLORS.danger, fontWeight: "600" },
  modalEmpty: { textAlign: "center", color: COLORS.textMuted, paddingVertical: 16 },

  // ─── Equipment ────────────────────────────────────────────
  equipmentRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 6, borderBottomWidth: 0.5, borderBottomColor: COLORS.border },
  equipmentCheckbox: { flexDirection: "row", alignItems: "center", flex: 1 },
  checkbox: { width: 22, height: 22, borderRadius: 4, borderWidth: 2, borderColor: COLORS.border, justifyContent: "center", alignItems: "center", marginRight: 8 },
  checkboxChecked: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  equipmentName: { fontSize: 14, color: COLORS.textPrimary, flex: 1 },
  quantityContainer: { flexDirection: "row", alignItems: "center", gap: 4 },
  quantityLabel: { fontSize: 12, color: COLORS.textSecondary },
  quantityInput: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2, width: 40, fontSize: 14, textAlign: "center" },
  quantityUnit: { fontSize: 12, color: COLORS.textSecondary, marginLeft: 2 },
  noEquipmentText: { fontSize: 14, color: COLORS.textMuted, fontStyle: "italic", paddingVertical: 8 },

  // ─── Date Input ──────────────────────────────────────────
  dateButton: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: "#fff" },
  dateText: { fontSize: 14, color: COLORS.textPrimary },
  datePlaceholder: { fontSize: 14, color: COLORS.textMuted },

  // ─── Form Inputs ──────────────────────────────────────────
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, backgroundColor: "#fff", color: COLORS.textPrimary },
  textArea: { height: 80, textAlignVertical: "top" },

  // ─── Detail Modal ──────────────────────────────────────
  detailModalContent: { backgroundColor: "#fff", borderRadius: 16, padding: 20, width: width - 32, maxHeight: "85%" },
  detailHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  detailLabName: { fontSize: 16, fontWeight: "700", color: COLORS.textPrimary },
  detailDate: { fontSize: 13, color: COLORS.textSecondary },
  detailDivider: { height: 1, backgroundColor: COLORS.border, marginVertical: 10 },
  detailRow: { flexDirection: "row", marginBottom: 6 },
  detailLabel: { fontSize: 14, fontWeight: "600", color: COLORS.textSecondary, width: 100 },
  detailValue: { fontSize: 14, color: COLORS.textPrimary, flex: 1 },
  detailRemark: { backgroundColor: COLORS.secondary + "15", padding: 8, borderRadius: 8, marginBottom: 8 },
  detailRemarkText: { fontSize: 13, color: COLORS.textSecondary },
  detailEquipmentList: { flexDirection: "row", flexWrap: "wrap", gap: 4, flex: 1 },
  detailEquipmentChip: { backgroundColor: COLORS.background, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, borderWidth: 1, borderColor: COLORS.border },
  detailEquipmentText: { fontSize: 12, color: COLORS.textSecondary },

  // ─── Confirm ──────────────────────────────────────────────
  confirmModal: { backgroundColor: "#fff", borderRadius: 16, padding: 24, width: width - 48, alignItems: "center" },
  confirmTitle: { fontSize: 20, fontWeight: "700", color: COLORS.textPrimary, marginTop: 8 },
  confirmMessage: { fontSize: 14, color: COLORS.textSecondary, textAlign: "center", marginTop: 4, marginBottom: 16 },
});
