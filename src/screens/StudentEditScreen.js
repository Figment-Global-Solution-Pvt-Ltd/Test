// import React, { useState, useEffect, useCallback } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   FlatList,
//   TouchableOpacity,
//   Modal,
//   ScrollView,
//   ActivityIndicator,
//   Alert,
//   RefreshControl,
//   Dimensions,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { SafeAreaView } from "react-native-safe-area-context";
// import {API_URL} from "@env"

// const { width } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// // ─── Helpers ──────────────────────────────────────────────
// const formatDate = (dateStr) => {
//   if (!dateStr) return "";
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

// const getStatusColor = (status) => {
//   switch (status) {
//     case "APPROVED":
//       return { bg: "#E8F5E9", text: "#2E7D60" };
//     case "REJECTED":
//       return { bg: "#FEEBEA", text: "#C0381A" };
//     case "PENDING":
//     default:
//       return { bg: "#FFF3E0", text: "#E65100" };
//   }
// };

// const formatFieldName = (key) => {
//   return key
//     .replace(/_/g, " ")
//     .replace(/\b\w/g, (c) => c.toUpperCase());
// };

// // ─── Main Component ──────────────────────────────────────
// export default function StudentEditScreen({ navigation }) {
//   // ─── State ──────────────────────────────────────────────
//   const [requests, setRequests] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [selectedRequest, setSelectedRequest] = useState(null);
//   const [modalVisible, setModalVisible] = useState(false);
//   const [processingId, setProcessingId] = useState(null);

//   // ─── Fetch Requests ──────────────────────────────────────
//   const fetchRequests = useCallback(async () => {
//     setLoading(true);
//     try {
//       const url = `${API_URL}/student-edit-requests`;
//       const response = await fetch(url);
//       if (!response.ok) throw new Error("Failed to fetch");
//       const data = await response.json();
//       setRequests(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load edit requests.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, []);

//   useEffect(() => {
//     fetchRequests();
//   }, [fetchRequests]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchRequests();
//   };

//   // ─── Handlers ─────────────────────────────────────────────
//   const handleOpenModal = (req) => {
//     setSelectedRequest(req);
//     setModalVisible(true);
//   };

//   const handleCloseModal = () => {
//     setModalVisible(false);
//     setSelectedRequest(null);
//   };

//   const handleAction = async (id, action) => {
//     setProcessingId(id);
//     try {
//       const url = `${API_URL}/student-edit-requests/${id}/${action}`;
//       const response = await fetch(url, { method: "POST" });
//       if (!response.ok) throw new Error(`Failed to ${action}`);
//       Alert.alert("Success", `Request ${action}ed successfully.`);
//       setModalVisible(false);
//       fetchRequests();
//     } catch (error) {
//       Alert.alert("Error", `Failed to ${action} request.`);
//     } finally {
//       setProcessingId(null);
//     }
//   };

//   // ─── Render Item ──────────────────────────────────────────
//   const renderItem = ({ item }) => {
//     const statusColors = getStatusColor(item.status);

//     return (
//       <View style={styles.requestRow}>
//         <Text style={[styles.cell, styles.cellId]}>{item.request_id}</Text>
//         <Text style={[styles.cell, styles.cellStudent]}>
//           {item.student_id}
//         </Text>
//         <Text style={[styles.cell, styles.cellRequestedBy]}>
//           {item.requested_by_name || item.requested_by}
//         </Text>
//         <Text style={[styles.cell, styles.cellDate]}>
//           {formatDate(item.created_at)}
//         </Text>
//         <View style={[styles.cell, styles.cellStatus]}>
//           <View
//             style={[
//               styles.statusChip,
//               { backgroundColor: statusColors.bg },
//             ]}
//           >
//             <Text style={[styles.statusText, { color: statusColors.text }]}>
//               {item.status}
//             </Text>
//           </View>
//         </View>
//         <View style={[styles.cell, styles.cellActions]}>
//           <TouchableOpacity
//             style={styles.viewBtn}
//             onPress={() => handleOpenModal(item)}
//           >
//             <Text style={styles.viewBtnText}>View Details</Text>
//           </TouchableOpacity>
//         </View>
//       </View>
//     );
//   };

//   // ─── Render ──────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0D1B4B" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>
//           Loading requests...
//         </Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* ─── Header ──────────────────────────────────────────── */}
//       <View style={styles.header}>
//         <TouchableOpacity
//           onPress={() => navigation.goBack()}
//           style={styles.backButton}
//         >
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Student Edit Requests</Text>
//       </View>

//       {/* ─── List ───────────────────────────────────────────── */}
//       <FlatList
//         data={requests}
//         keyExtractor={(item) => String(item.request_id)}
//         renderItem={renderItem}
//         contentContainerStyle={styles.listContent}
//         refreshControl={
//           <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
//         }
//         ListEmptyComponent={
//           <View style={styles.emptyState}>
//             <Ionicons name="document-text-outline" size={48} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No edit requests found</Text>
//           </View>
//         }
//         showsVerticalScrollIndicator={false}
//         stickyHeaderIndices={[0]}
//         ListHeaderComponent={
//           <View style={styles.tableHeader}>
//             <Text style={[styles.headerCell, styles.cellId]}>ID</Text>
//             <Text style={[styles.headerCell, styles.cellStudent]}>
//               Student ID
//             </Text>
//             <Text style={[styles.headerCell, styles.cellRequestedBy]}>
//               Requested By
//             </Text>
//             <Text style={[styles.headerCell, styles.cellDate]}>Date</Text>
//             <Text style={[styles.headerCell, styles.cellStatus]}>Status</Text>
//             <Text style={[styles.headerCell, styles.cellActions]}>Actions</Text>
//           </View>
//         }
//       />

//       {/* ─── Detail Modal ────────────────────────────────────── */}
//       <Modal
//         visible={modalVisible}
//         transparent
//         animationType="slide"
//         onRequestClose={handleCloseModal}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <View style={styles.modalHeader}>
//               <Text style={styles.modalTitle}>Review Edit Request</Text>
//               <TouchableOpacity onPress={handleCloseModal}>
//                 <Ionicons name="close" size={24} color="#64748B" />
//               </TouchableOpacity>
//             </View>

//             {selectedRequest && (
//               <ScrollView showsVerticalScrollIndicator={false}>
//                 <View style={styles.modalBody}>
//                   {/* Info */}
//                   <View style={styles.infoRow}>
//                     <Text style={styles.infoLabel}>Student ID:</Text>
//                     <Text style={styles.infoValue}>
//                       {selectedRequest.student_id}
//                     </Text>
//                   </View>
//                   <View style={styles.infoRow}>
//                     <Text style={styles.infoLabel}>Requested By:</Text>
//                     <Text style={styles.infoValue}>
//                       {selectedRequest.requested_by_name ||
//                         selectedRequest.requested_by}
//                     </Text>
//                   </View>
//                   <View style={styles.infoRow}>
//                     <Text style={styles.infoLabel}>Status:</Text>
//                     <View
//                       style={[
//                         styles.statusChip,
//                         {
//                           backgroundColor: getStatusColor(
//                             selectedRequest.status
//                           ).bg,
//                         },
//                       ]}
//                     >
//                       <Text
//                         style={[
//                           styles.statusText,
//                           {
//                             color: getStatusColor(selectedRequest.status)
//                               .text,
//                           },
//                         ]}
//                       >
//                         {selectedRequest.status}
//                       </Text>
//                     </View>
//                   </View>

//                   <Text style={styles.changesTitle}>Proposed Changes:</Text>

//                   {/* Proposed Data Table */}
//                   <View style={styles.changesTable}>
//                     <View style={styles.changeHeader}>
//                       <Text style={[styles.changeCell, styles.changeField]}>
//                         Field
//                       </Text>
//                       <Text style={[styles.changeCell, styles.changeValue]}>
//                         Proposed Value
//                       </Text>
//                     </View>
//                     {selectedRequest.proposed_data &&
//                     Object.keys(selectedRequest.proposed_data).length > 0 ? (
//                       Object.entries(selectedRequest.proposed_data).map(
//                         ([key, value]) => (
//                           <View key={key} style={styles.changeRow}>
//                             <Text style={[styles.changeCell, styles.changeField]}>
//                               {formatFieldName(key)}
//                             </Text>
//                             <Text style={[styles.changeCell, styles.changeValue]}>
//                               {value === null || value === ""
//                                 ? "—"
//                                 : String(value)}
//                             </Text>
//                           </View>
//                         )
//                       )
//                     ) : (
//                       <Text style={styles.noChanges}>
//                         No changes detected in request.
//                       </Text>
//                     )}
//                   </View>
//                 </View>

//                 {/* Actions */}
//                 {selectedRequest.status === "PENDING" && (
//                   <View style={styles.modalActions}>
//                     <TouchableOpacity
//                       style={[styles.actionBtn, styles.rejectBtn]}
//                       onPress={() =>
//                         handleAction(selectedRequest.request_id, "reject")
//                       }
//                       disabled={processingId === selectedRequest.request_id}
//                     >
//                       {processingId === selectedRequest.request_id ? (
//                         <ActivityIndicator size="small" color="#C0381A" />
//                       ) : (
//                         <Text style={styles.rejectBtnText}>Reject</Text>
//                       )}
//                     </TouchableOpacity>
//                     <TouchableOpacity
//                       style={[styles.actionBtn, styles.approveBtn]}
//                       onPress={() =>
//                         handleAction(selectedRequest.request_id, "approve")
//                       }
//                       disabled={processingId === selectedRequest.request_id}
//                     >
//                       {processingId === selectedRequest.request_id ? (
//                         <ActivityIndicator size="small" color="#fff" />
//                       ) : (
//                         <Text style={styles.approveBtnText}>Approve</Text>
//                       )}
//                     </TouchableOpacity>
//                   </View>
//                 )}
//               </ScrollView>
//             )}

//             {!selectedRequest && (
//               <View style={styles.modalBody}>
//                 <Text style={styles.emptyText}>No request selected.</Text>
//               </View>
//             )}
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
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0D1B4B",
//   },
//   listContent: {
//     paddingHorizontal: 8,
//     paddingBottom: 40,
//   },
//   tableHeader: {
//     flexDirection: "row",
//     backgroundColor: "#f8fafc",
//     paddingVertical: 10,
//     paddingHorizontal: 8,
//     borderBottomWidth: 2,
//     borderBottomColor: "#E2E8F0",
//     marginBottom: 4,
//   },
//   headerCell: {
//     fontSize: 13,
//     fontWeight: "700",
//     color: "#334155",
//   },
//   requestRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 10,
//     paddingHorizontal: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//     backgroundColor: "#fff",
//     borderRadius: 6,
//     marginBottom: 2,
//   },
//   cell: {
//     fontSize: 13,
//     color: "#0C1A22",
//   },
//   cellId: {
//     width: 40,
//     fontWeight: "600",
//   },
//   cellStudent: {
//     width: 80,
//   },
//   cellRequestedBy: {
//     flex: 1,
//     minWidth: 80,
//   },
//   cellDate: {
//     width: 110,
//     fontSize: 12,
//   },
//   cellStatus: {
//     width: 80,
//     alignItems: "center",
//   },
//   cellActions: {
//     width: 90,
//     alignItems: "center",
//   },
//   statusChip: {
//     paddingHorizontal: 8,
//     paddingVertical: 3,
//     borderRadius: 12,
//   },
//   statusText: {
//     fontSize: 11,
//     fontWeight: "700",
//   },
//   viewBtn: {
//     backgroundColor: "#0D1B4B",
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 6,
//   },
//   viewBtnText: {
//     color: "#fff",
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
//     marginTop: 12,
//   },

//   // ── Modal ──────────────────────────────────────────────
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 16,
//   },
//   modalContent: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 16,
//     width: width - 32,
//     maxHeight: "90%",
//   },
//   modalHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//     paddingBottom: 12,
//     marginBottom: 12,
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0D1B4B",
//   },
//   modalBody: {
//     paddingVertical: 4,
//   },
//   infoRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 6,
//   },
//   infoLabel: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#64748B",
//     width: 100,
//   },
//   infoValue: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0C1A22",
//     flex: 1,
//   },
//   changesTitle: {
//     fontSize: 15,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginTop: 12,
//     marginBottom: 8,
//   },
//   changesTable: {
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 8,
//     overflow: "hidden",
//   },
//   changeHeader: {
//     flexDirection: "row",
//     backgroundColor: "#f1f5f9",
//     paddingVertical: 6,
//     paddingHorizontal: 10,
//   },
//   changeRow: {
//     flexDirection: "row",
//     paddingVertical: 5,
//     paddingHorizontal: 10,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//   },
//   changeCell: {
//     fontSize: 13,
//     color: "#0C1A22",
//   },
//   changeField: {
//     flex: 1,
//     fontWeight: "500",
//   },
//   changeValue: {
//     flex: 1,
//   },
//   noChanges: {
//     textAlign: "center",
//     color: "#94A3B8",
//     paddingVertical: 12,
//   },
//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 10,
//     marginTop: 16,
//     paddingTop: 12,
//     borderTopWidth: 1,
//     borderTopColor: "#E2E8F0",
//   },
//   actionBtn: {
//     paddingHorizontal: 18,
//     paddingVertical: 8,
//     borderRadius: 8,
//     minWidth: 80,
//     alignItems: "center",
//   },
//   rejectBtn: {
//     backgroundColor: "#FEEBEA",
//     borderWidth: 1,
//     borderColor: "#C0381A",
//   },
//   rejectBtnText: {
//     color: "#C0381A",
//     fontWeight: "600",
//   },
//   approveBtn: {
//     backgroundColor: "#0D1B4B",
//   },
//   approveBtnText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   emptyText: {
//     textAlign: "center",
//     color: "#94A3B8",
//     paddingVertical: 20,
//   },
// });

// ===================


// screens/StudentEditScreen.js
import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  ScrollView,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

// ─── Helpers ──────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return "";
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

const getStatusColor = (status) => {
  switch (status) {
    case "APPROVED":
      return { bg: "#E8F5E9", text: "#2E7D60", icon: "checkmark-circle" };
    case "REJECTED":
      return { bg: "#FEEBEA", text: "#C0381A", icon: "close-circle" };
    case "PENDING":
    default:
      return { bg: "#FFF3E0", text: "#E65100", icon: "time" };
  }
};

const formatFieldName = (key) => {
  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
};

// ─── Status Chip Component ──────────────────────────────
const StatusChip = ({ status }) => {
  const colors = getStatusColor(status);

  return (
    <View style={[styles.statusChip, { backgroundColor: colors.bg }]}>
      <Ionicons name={colors.icon} size={14} color={colors.text} />
      <Text style={[styles.statusText, { color: colors.text }]}>
        {status}
      </Text>
    </View>
  );
};

// ─── Main Component ──────────────────────────────────────
export default function StudentEditScreen({ navigation }) {
  // ─── State ──────────────────────────────────────────────
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [processingId, setProcessingId] = useState(null);

  // ─── Fetch Requests ──────────────────────────────────────
  const fetchRequests = useCallback(async () => {
    setLoading(true);
    try {
      const url = `${API_URL}/student-edit-requests`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch");
      const data = await response.json();
      setRequests(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("Error", "Failed to load edit requests.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchRequests();
  };

  // ─── Handlers ─────────────────────────────────────────────
  const handleOpenModal = (req) => {
    setSelectedRequest(req);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedRequest(null);
  };

  const handleAction = async (id, action) => {
    setProcessingId(id);
    try {
      const url = `${API_URL}/student-edit-requests/${id}/${action}`;
      const response = await fetch(url, { method: "POST" });
      if (!response.ok) throw new Error(`Failed to ${action}`);
      Alert.alert("Success", `Request ${action}ed successfully.`);
      setModalVisible(false);
      fetchRequests();
    } catch (error) {
      Alert.alert("Error", `Failed to ${action} request.`);
    } finally {
      setProcessingId(null);
    }
  };

  // ─── Render Item (Card) ──────────────────────────────────
  const renderItem = ({ item }) => {
    const colors = getStatusColor(item.status);

    return (
      <View style={styles.card}>
        {/* Header with ID and Status */}
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <Text style={styles.requestId}># {item.request_id}</Text>
            <View style={styles.idDivider} />
            <Text style={styles.studentIdLabel}>Student: {item.student_id}</Text>
          </View>
          <StatusChip status={item.status} />
        </View>

        {/* Body */}
        <View style={styles.cardBody}>
          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Ionicons name="person-outline" size={16} color="#64748B" />
              <Text style={styles.infoLabel}>Requested By</Text>
            </View>
            <Text style={styles.infoValue}>
              {item.requested_by_name || item.requested_by}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoItem}>
              <Ionicons name="calendar-outline" size={16} color="#64748B" />
              <Text style={styles.infoLabel}>Date</Text>
            </View>
            <Text style={styles.infoValue}>{formatDate(item.created_at)}</Text>
          </View>

          {item.proposed_data && Object.keys(item.proposed_data).length > 0 && (
            <View style={styles.changesPreview}>
              <Ionicons name="document-text-outline" size={14} color="#5BB8D4" />
              <Text style={styles.changesPreviewText}>
                {Object.keys(item.proposed_data).length} field(s) changed
              </Text>
            </View>
          )}
        </View>

        {/* Footer with Action Button */}
        <View style={styles.cardFooter}>
          <TouchableOpacity
            style={styles.viewDetailsBtn}
            onPress={() => handleOpenModal(item)}
          >
            <Text style={styles.viewDetailsText}>View Details</Text>
            <Ionicons name="arrow-forward" size={16} color="#0D1B4B" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ─── Render ──────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0D1B4B" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>
          Loading requests...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* ─── Header ──────────────────────────────────────────── */}
      <View style={styles.header}>
        {/* <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity> */}
        <TouchableOpacity
          onPress={() => navigation.openDrawer()}
          style={{ marginRight: 12, padding: 4 }}
        >
          <Ionicons name="menu" size={28} color="#0C1A22" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Student Edit Requests</Text>
          <Text style={styles.headerSub}>
            {requests.length} request{requests.length !== 1 ? "s" : ""} found
          </Text>
        </View>
      </View>

      {/* ─── List ───────────────────────────────────────────── */}
      <FlatList
        data={requests}
        keyExtractor={(item) => String(item.request_id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={56} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No edit requests found</Text>
            <Text style={styles.emptySub}>
              All student edit requests will appear here
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      {/* ─── Detail Modal ────────────────────────────────────── */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Review Edit Request</Text>
              <TouchableOpacity onPress={handleCloseModal} style={styles.closeBtn}>
                <Ionicons name="close" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            {selectedRequest && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.modalBody}>
                  {/* Request Info */}
                  <View style={styles.modalInfoCard}>
                    <View style={styles.modalInfoRow}>
                      <Text style={styles.modalInfoLabel}>Request ID</Text>
                      <Text style={styles.modalInfoValue}>#{selectedRequest.request_id}</Text>
                    </View>
                    <View style={styles.modalInfoRow}>
                      <Text style={styles.modalInfoLabel}>Student ID</Text>
                      <Text style={styles.modalInfoValue}>{selectedRequest.student_id}</Text>
                    </View>
                    <View style={styles.modalInfoRow}>
                      <Text style={styles.modalInfoLabel}>Requested By</Text>
                      <Text style={styles.modalInfoValue}>
                        {selectedRequest.requested_by_name || selectedRequest.requested_by}
                      </Text>
                    </View>
                    <View style={styles.modalInfoRow}>
                      <Text style={styles.modalInfoLabel}>Date</Text>
                      <Text style={styles.modalInfoValue}>{formatDate(selectedRequest.created_at)}</Text>
                    </View>
                    <View style={styles.modalInfoRow}>
                      <Text style={styles.modalInfoLabel}>Status</Text>
                      <StatusChip status={selectedRequest.status} />
                    </View>
                  </View>

                  {/* Proposed Changes */}
                  <Text style={styles.changesTitle}>Proposed Changes</Text>

                  {selectedRequest.proposed_data &&
                    Object.keys(selectedRequest.proposed_data).length > 0 ? (
                    <View style={styles.changesContainer}>
                      {Object.entries(selectedRequest.proposed_data).map(
                        ([key, value]) => (
                          <View key={key} style={styles.changeItem}>
                            <Text style={styles.changeField}>
                              {formatFieldName(key)}
                            </Text>
                            <View style={styles.changeValueContainer}>
                              <Text style={styles.changeValue}>
                                {value === null || value === ""
                                  ? "—"
                                  : String(value)}
                              </Text>
                            </View>
                          </View>
                        )
                      )}
                    </View>
                  ) : (
                    <View style={styles.noChangesContainer}>
                      <Ionicons name="information-circle-outline" size={24} color="#94A3B8" />
                      <Text style={styles.noChangesText}>
                        No changes detected in this request.
                      </Text>
                    </View>
                  )}
                </View>

                {/* Actions */}
                {selectedRequest.status === "PENDING" && (
                  <View style={styles.modalActions}>
                    <TouchableOpacity
                      style={[styles.actionBtn, styles.rejectBtn]}
                      onPress={() =>
                        handleAction(selectedRequest.request_id, "reject")
                      }
                      disabled={processingId === selectedRequest.request_id}
                    >
                      {processingId === selectedRequest.request_id ? (
                        <ActivityIndicator size="small" color="#C0381A" />
                      ) : (
                        <>
                          <Ionicons name="close" size={18} color="#C0381A" />
                          <Text style={styles.rejectBtnText}>Reject</Text>
                        </>
                      )}
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.actionBtn, styles.approveBtn]}
                      onPress={() =>
                        handleAction(selectedRequest.request_id, "approve")
                      }
                      disabled={processingId === selectedRequest.request_id}
                    >
                      {processingId === selectedRequest.request_id ? (
                        <ActivityIndicator size="small" color="#fff" />
                      ) : (
                        <>
                          <Ionicons name="checkmark" size={18} color="#fff" />
                          <Text style={styles.approveBtnText}>Approve</Text>
                        </>
                      )}
                    </TouchableOpacity>
                  </View>
                )}
              </ScrollView>
            )}

            {!selectedRequest && (
              <View style={styles.modalBody}>
                <Text style={styles.emptyText}>No request selected.</Text>
              </View>
            )}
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
    marginRight: 12,
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0D1B4B",
  },
  headerSub: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },

  // ─── List ────────────────────────────────────────────────
  listContent: {
    padding: 16,
    paddingBottom: 20,
  },

  // ─── Card ─────────────────────────────────────────────────
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 2,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#F8FAFC",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  cardHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  requestId: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0D1B4B",
  },
  idDivider: {
    width: 1,
    height: 16,
    backgroundColor: "#CBD5E1",
    marginHorizontal: 10,
  },
  studentIdLabel: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "500",
  },

  cardBody: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  infoLabel: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "500",
  },
  infoValue: {
    fontSize: 13,
    color: "#0C1A22",
    fontWeight: "500",
    flex: 1,
    textAlign: "right",
  },

  changesPreview: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  changesPreviewText: {
    fontSize: 12,
    color: "#5BB8D4",
    fontWeight: "600",
  },

  cardFooter: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  viewDetailsBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 6,
  },
  viewDetailsText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0D1B4B",
  },

  // ─── Status Chip ──────────────────────────────────────────
  statusChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: "700",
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

  // ─── Modal ──────────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 0,
    width: width - 32,
    maxHeight: "90%",
    overflow: "hidden",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    backgroundColor: "#FAFBFC",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0D1B4B",
  },
  closeBtn: {
    padding: 4,
  },

  modalBody: {
    padding: 20,
  },

  modalInfoCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  modalInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
  modalInfoLabel: {
    fontSize: 13,
    color: "#64748B",
    fontWeight: "500",
  },
  modalInfoValue: {
    fontSize: 13,
    color: "#0C1A22",
    fontWeight: "600",
  },

  changesTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 12,
  },

  changesContainer: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    overflow: "hidden",
  },
  changeItem: {
    flexDirection: "row",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  changeField: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
  },
  changeValueContainer: {
    flex: 1,
    alignItems: "flex-end",
  },
  changeValue: {
    fontSize: 13,
    color: "#0C1A22",
    fontWeight: "500",
  },

  noChangesContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 20,
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
  },
  noChangesText: {
    fontSize: 14,
    color: "#94A3B8",
    fontWeight: "500",
  },

  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    backgroundColor: "#FAFBFC",
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    minWidth: 100,
  },
  rejectBtn: {
    backgroundColor: "#FEEBEA",
    borderWidth: 1,
    borderColor: "#C0381A",
  },
  rejectBtnText: {
    color: "#C0381A",
    fontWeight: "600",
    fontSize: 14,
  },
  approveBtn: {
    backgroundColor: "#0D1B4B",
  },
  approveBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  emptyText: {
    textAlign: "center",
    color: "#94A3B8",
    paddingVertical: 20,
  },
});

