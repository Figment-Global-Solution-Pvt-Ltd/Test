// import React, { useState, useEffect, useCallback } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   StatusBar,
//   TouchableOpacity,
//   FlatList,
//   Modal,
//   TextInput,
//   ScrollView,
//   ActivityIndicator,
//   Alert,
//   // SafeAreaView,
//   Dimensions,
//   RefreshControl
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { AuthContext } from "../context/AuthContext";
// import {SafeAreaView} from "react-native-safe-area-context"
// import {API_URL} from "@env"

// const { width } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your server IP

// export default function SessionManagementScreen({ navigation }) {
//   // ─── State ──────────────────────────────────────────────
//   const [sessions, setSessions] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);

//   // For create session
//   const [createModalVisible, setCreateModalVisible] = useState(false);
//   const [confirmText, setConfirmText] = useState("");
//   const [nextSession, setNextSession] = useState(null);

//   // For delete session
//   const [deleteModalVisible, setDeleteModalVisible] = useState(false);
//   const [deleteTarget, setDeleteTarget] = useState(null);

//   // ─── Fetch Sessions ─────────────────────────────────────
//   const fetchSessions = useCallback(async () => {
//     setLoading(true);
//     try {
//       const response = await fetch(`${API_URL}/sessions`);
//       const data = await response.json();
//       setSessions(data);
//       // Determine next session
//       if (data.length > 0) {
//         const latest = data[0]; // sorted DESC by start_year
//         setNextSession({
//           start_year: latest.end_year,
//           end_year: latest.end_year + 1,
//         });
//       } else {
//         const y = new Date().getFullYear();
//         setNextSession({ start_year: y, end_year: y + 1 });
//       }
//     } catch (error) {
//       Alert.alert("Error", "Failed to load sessions.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, []);

//   useEffect(() => {
//     fetchSessions();
//   }, [fetchSessions]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchSessions();
//   };

//   // ─── Create Session ─────────────────────────────────────
//   const handleCreate = async () => {
//     setCreateModalVisible(false);
//     setConfirmText("");
//     try {
//       const response = await fetch(`${API_URL}/sessions`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//       });
//       if (!response.ok) throw new Error("Create failed");
//       Alert.alert("Success", "New session created.");
//       await fetchSessions();
//     } catch (error) {
//       Alert.alert("Error", "Failed to create session.");
//     }
//   };

//   // ─── Delete Session ─────────────────────────────────────
//   const handleDelete = async () => {
//     if (!deleteTarget) return;
//     try {
//       const response = await fetch(`${API_URL}/sessions/${deleteTarget.session_id}`, {
//         method: "DELETE",
//       });
//       if (!response.ok) throw new Error("Delete failed");
//       Alert.alert("Success", "Session deleted.");
//       setDeleteModalVisible(false);
//       setDeleteTarget(null);
//       await fetchSessions();
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete session.");
//     }
//   };

//   // ─── Render Item ────────────────────────────────────────
//   const renderItem = ({ item, index }) => {
//     const isCurrent = index === 0;
//     const canDelete = isCurrent && sessions.length > 1;

//     return (
//       <View style={styles.card}>
//         <View style={styles.cardContent}>
//           <View>
//             <Text style={styles.sessionTitle}>
//               {item.start_year}-{item.end_year}
//             </Text>
//             {isCurrent && (
//               <View style={styles.currentBadge}>
//                 <Text style={styles.currentBadgeText}>Current</Text>
//               </View>
//             )}
//           </View>
//           {canDelete && (
//             <TouchableOpacity
//               onPress={() => {
//                 setDeleteTarget(item);
//                 setDeleteModalVisible(true);
//               }}
//             >
//               <Ionicons name="trash-outline" size={22} color="#DC2626" />
//             </TouchableOpacity>
//           )}
//         </View>
//       </View>
//     );
//   };

//   // ─── Render ─────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0C1A22" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading sessions...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#fff" />

//       {/* Header */}
//       <View style={styles.header}>
//         <View style={[styles.headerLeft]}>
//           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={26} color="#111827" />
//           </TouchableOpacity>
//           <Text style={styles.headerTitle}>Academic Sessions</Text>
//         </View>
         
//       </View>
// <View >
//      {nextSession && (
//           <TouchableOpacity
//             style={styles.createButton}
//             onPress={() => setCreateModalVisible(true)}
//           >
//             <Ionicons name="add" size={20} color="#fff" />
//             <Text style={styles.createButtonText}>
//               Create {nextSession.start_year}-{nextSession.end_year}
//             </Text>
//           </TouchableOpacity>
//         )}
// </View>
//       {/* List */}
//       <FlatList
//         data={sessions}
//         keyExtractor={(item) => String(item.session_id)}
//         renderItem={renderItem}
//         numColumns={width > 600 ? 2 : 1}
//         columnWrapperStyle={width > 600 ? styles.rowWrapper : null}
//         contentContainerStyle={styles.listContent}
//         refreshControl={
//           <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
//         }
//         ListEmptyComponent={
//           <View style={styles.emptyState}>
//             <Text style={styles.emptyText}>No sessions found.</Text>
//           </View>
//         }
//       />

//       {/* ─── Create Confirmation Modal ─────────────────────── */}
//       <Modal
//         visible={createModalVisible}
//         transparent
//         animationType="fade"
//         onRequestClose={() => {
//           setCreateModalVisible(false);
//           setConfirmText("");
//         }}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <View style={styles.modalHeader}>
//               <Ionicons name="warning" size={28} color="#C0381A" />
//               <Text style={styles.modalTitle}>
//                 Create New Session {nextSession?.start_year}-{nextSession?.end_year}
//               </Text>
//             </View>

//             <ScrollView style={styles.modalBody}>
//               {/* Warning box */}
//               <View style={styles.warningBox}>
//                 <Text style={styles.warningTitle}>
//                   The following data will be permanently deleted:
//                 </Text>
//                 {[
//                   "All fee receipts and payment records",
//                   "All student documents (Leaving, Bonafide, Character certificates)",
//                   "Student admission types will be reset to blank",
//                   "Student fees will be reset to 0",
//                   "Attendance register will be cleared",
//                 ].map((item, idx) => (
//                   <Text key={idx} style={styles.warningItem}>• {item}</Text>
//                 ))}
//               </View>

//               <Text style={styles.noteText}>
//                 Unpaid fee balances will be carried forward automatically. This action{" "}
//                 <Text style={{ fontWeight: "700" }}>cannot be undone</Text>.
//               </Text>

//               <Text style={styles.confirmLabel}>
//                 Type <Text style={{ fontWeight: "700" }}>CONFIRM</Text> to proceed:
//               </Text>

//               <TextInput
//                 style={styles.confirmInput}
//                 placeholder="Type CONFIRM"
//                 value={confirmText}
//                 onChangeText={setConfirmText}
//                 autoCapitalize="characters"
//                 autoCorrect={false}
//               />
//             </ScrollView>

//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => {
//                   setCreateModalVisible(false);
//                   setConfirmText("");
//                 }}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[
//                   styles.modalButton,
//                   styles.createButtonModal,
//                   confirmText !== "CONFIRM" && styles.createButtonDisabled,
//                 ]}
//                 onPress={handleCreate}
//                 disabled={confirmText !== "CONFIRM"}
//               >
//                 <Text style={styles.createButtonTextModal}>Create Session</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Delete Confirmation Modal ─────────────────────── */}
//       <Modal
//         visible={deleteModalVisible}
//         transparent
//         animationType="fade"
//         onRequestClose={() => {
//           setDeleteModalVisible(false);
//           setDeleteTarget(null);
//         }}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Delete Session</Text>
//             <Text style={styles.deleteMessage}>
//               Are you sure you want to delete session {deleteTarget?.start_year}-{deleteTarget?.end_year}?
//               The previous session will become active.
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => {
//                   setDeleteModalVisible(false);
//                   setDeleteTarget(null);
//                 }}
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
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   header: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   headerLeft: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   backButton: {
//     marginRight: 12,
//   },
//   headerTitle: {
//     fontSize: 22,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   createButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#0A1A3A",
//     paddingHorizontal: 14,
//     paddingVertical: 8,
//     borderRadius: 8,
//     gap: 6,
//   },
//   createButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//     fontSize: 14,
//   },

//   listContent: {
//     padding: 16,
//   },
//   rowWrapper: {
//     justifyContent: "space-between",
//   },
//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 12,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     flex: 1,
//     marginHorizontal: width > 600 ? 6 : 0,
//   },
//   cardContent: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//   },
//   sessionTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   currentBadge: {
//     backgroundColor: "#E8F5E9",
//     paddingHorizontal: 10,
//     paddingVertical: 2,
//     borderRadius: 12,
//     marginTop: 4,
//     alignSelf: "flex-start",
//   },
//   currentBadgeText: {
//     color: "#2E7D60",
//     fontSize: 12,
//     fontWeight: "600",
//   },

//   emptyState: {
//     alignItems: "center",
//     paddingVertical: 60,
//   },
//   emptyText: {
//     color: "#94A3B8",
//     fontSize: 16,
//   },

//   // ── Modal Styles ────────────────────────────────────────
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
//     maxHeight: "90%",
//     padding: 20,
//   },
//   modalHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 10,
//     marginBottom: 16,
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#C0381A",
//     flex: 1,
//   },
//   modalBody: {
//     maxHeight: 400,
//   },
//   warningBox: {
//     backgroundColor: "rgba(192,56,26,0.06)",
//     borderWidth: 1,
//     borderColor: "rgba(192,56,26,0.25)",
//     borderRadius: 10,
//     padding: 14,
//     marginBottom: 16,
//   },
//   warningTitle: {
//     fontWeight: "700",
//     fontSize: 14,
//     color: "#C0381A",
//     marginBottom: 8,
//   },
//   warningItem: {
//     fontSize: 13,
//     color: "#7A2010",
//     marginBottom: 4,
//   },
//   noteText: {
//     fontSize: 14,
//     color: "#0C1A22",
//     marginBottom: 16,
//     lineHeight: 20,
//   },
//   confirmLabel: {
//     fontSize: 14,
//     color: "#0C1A22",
//     marginBottom: 8,
//   },
//   confirmInput: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 16,
//     marginBottom: 16,
//     backgroundColor: "#F8FAFC",
//   },
//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 12,
//     marginTop: 8,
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
//   createButtonModal: {
//     backgroundColor: "#C0381A",
//   },
//   createButtonTextModal: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   createButtonDisabled: {
//     backgroundColor: "#CBD5E1",
//   },
//   deleteButton: {
//     backgroundColor: "#DC2626",
//   },
//   deleteButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   deleteMessage: {
//     fontSize: 15,
//     color: "#0C1A22",
//     marginBottom: 20,
//     lineHeight: 22,
//   },
// });

// ==========


// screens/SessionManagementScreen.js
import React, { useState, useEffect, useCallback, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  FlatList,
  Modal,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Alert,
  Dimensions,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { API_URL } from "@env";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function SessionManagementScreen({ navigation }) {
  // ─── State ──────────────────────────────────────────────
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // For create session
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [nextSession, setNextSession] = useState(null);

  // For delete session
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // ─── Fetch Sessions ─────────────────────────────────────
  const fetchSessions = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/sessions`);
      const data = await response.json();
      setSessions(data);
      // Determine next session
      if (data.length > 0) {
        const latest = data[0]; // sorted DESC by start_year
        setNextSession({
          start_year: latest.end_year,
          end_year: latest.end_year + 1,
        });
      } else {
        const y = new Date().getFullYear();
        setNextSession({ start_year: y, end_year: y + 1 });
      }
    } catch (error) {
      Alert.alert("Error", "Failed to load sessions.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchSessions();
  };

  // ─── Create Session ─────────────────────────────────────
  const handleCreate = async () => {
    setCreateModalVisible(false);
    setConfirmText("");
    try {
      const response = await fetch(`${API_URL}/sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Create failed");
      }
      Alert.alert("Success", "New session created successfully.");
      await fetchSessions();
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to create session.");
    }
  };

  // ─── Delete Session ─────────────────────────────────────
  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const response = await fetch(`${API_URL}/sessions/${deleteTarget.session_id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Delete failed");
      }
      Alert.alert("Success", "Session deleted successfully.");
      setDeleteModalVisible(false);
      setDeleteTarget(null);
      await fetchSessions();
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to delete session.");
    }
  };

  // ─── Render Item ────────────────────────────────────────
  const renderItem = ({ item, index }) => {
    const isCurrent = index === 0;
    const canDelete = isCurrent && sessions.length > 1;

    return (
      <View style={[styles.card, index % 2 !== 0 && styles.cardEven]}>
        <View style={styles.cardContent}>
          <View>
            <Text style={styles.sessionTitle}>
              {item.start_year}–{item.end_year}
            </Text>
            {isCurrent && (
              <View style={styles.currentBadge}>
                <Text style={styles.currentBadgeText}>Current</Text>
              </View>
            )}
          </View>
          {canDelete && (
            <TouchableOpacity
              onPress={() => {
                setDeleteTarget(item);
                setDeleteModalVisible(true);
              }}
              style={styles.deleteIcon}
            >
              <Ionicons name="trash-outline" size={22} color="#DC2626" />
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  // ─── Render ─────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading sessions...</Text>
      </SafeAreaView>
    );
  }

  const isTablet = width > 600;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* ─── Header with Create Button ────────────────────── */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {/* <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </TouchableOpacity> */}
           <TouchableOpacity
                          onPress={() => navigation.openDrawer()}
                          style={{ marginRight: 12, padding: 4 }}
                        >
                          <Ionicons name="menu" size={28} color="#0C1A22" />
                        </TouchableOpacity>
          <Text style={styles.headerTitle}>Academic Sessions</Text>
        </View>
        {nextSession && (
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => setCreateModalVisible(true)}
          >
            <Ionicons name="add" size={18} color="#fff" />
            <Text style={styles.createButtonText}>
              Create {nextSession.start_year}–{nextSession.end_year}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* ─── List ──────────────────────────────────────────── */}
      <FlatList
        data={sessions}
        keyExtractor={(item) => String(item.session_id)}
        renderItem={renderItem}
        numColumns={isTablet ? 2 : 1}
        columnWrapperStyle={isTablet ? styles.rowWrapper : null}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>No sessions found.</Text>
          </View>
        }
      />

      {/* ─── Create Confirmation Modal ─────────────────────── */}
      <Modal
        visible={createModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setCreateModalVisible(false);
          setConfirmText("");
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Ionicons name="warning" size={24} color="#C0381A" />
              <Text style={styles.modalTitle}>
                Create New Session {nextSession?.start_year}–{nextSession?.end_year}
              </Text>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {/* Warning box */}
              <View style={styles.warningBox}>
                <Text style={styles.warningTitle}>
                  The following data will be permanently deleted:
                </Text>
                {[
                  "All fee receipts and payment records",
                  "All student documents (Leaving, Bonafide, Character certificates)",
                  "Student admission types will be reset to blank",
                  "Student fees will be reset to 0",
                  "Attendance register will be cleared",
                ].map((item, idx) => (
                  <Text key={idx} style={styles.warningItem}>• {item}</Text>
                ))}
              </View>

              <Text style={styles.noteText}>
                Unpaid fee balances will be carried forward automatically. This action{" "}
                <Text style={{ fontWeight: "700" }}>cannot be undone</Text>.
              </Text>

              <Text style={styles.confirmLabel}>
                Type <Text style={{ fontWeight: "700" }}>CONFIRM</Text> to proceed:
              </Text>

              <TextInput
                style={[
                  styles.confirmInput,
                  confirmText === "CONFIRM" && styles.confirmInputValid,
                ]}
                placeholder="Type CONFIRM"
                value={confirmText}
                onChangeText={setConfirmText}
                autoCapitalize="characters"
                autoCorrect={false}
                placeholderTextColor="#94A3B8"
              />
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setCreateModalVisible(false);
                  setConfirmText("");
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalButton,
                  styles.createButtonModal,
                  confirmText !== "CONFIRM" && styles.createButtonDisabled,
                ]}
                onPress={handleCreate}
                disabled={confirmText !== "CONFIRM"}
              >
                <Text style={styles.createButtonTextModal}>Create Session</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Delete Confirmation Modal ─────────────────────── */}
      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setDeleteModalVisible(false);
          setDeleteTarget(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContainer, styles.deleteModalContainer]}>
            <Text style={styles.deleteModalTitle}>Delete Session</Text>
            <Text style={styles.deleteMessage}>
              Are you sure you want to delete session {deleteTarget?.start_year}–{deleteTarget?.end_year}?
              The previous session will become active.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setDeleteModalVisible(false);
                  setDeleteTarget(null);
                }}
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
    justifyContent: "center",
    alignItems: "center",
  },

  // ─── Header ─────────────────────────────────────────────
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    flex: 1,
  },
  createButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0A1A3A",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    flexShrink: 0,
  },
  createButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 13,
  },

  // ─── List ───────────────────────────────────────────────
  listContent: {
    padding: 16,
  },
  rowWrapper: {
    justifyContent: "space-between",
  },

  // ─── Card ───────────────────────────────────────────────
  card: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    marginHorizontal: 0,
  },
  cardEven: {
    marginLeft: 6,
  },
  cardContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sessionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
  },
  currentBadge: {
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 12,
    marginTop: 4,
    alignSelf: "flex-start",
  },
  currentBadgeText: {
    color: "#2E7D60",
    fontSize: 11,
    fontWeight: "600",
  },
  deleteIcon: {
    padding: 4,
  },

  // ─── Empty state ────────────────────────────────────────
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyText: {
    color: "#94A3B8",
    fontSize: 16,
    fontWeight: "500",
  },

  // ─── Modal Styles ────────────────────────────────────────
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
    width: width - 32,
    maxWidth: 500,
    maxHeight: "90%",
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#C0381A",
    flex: 1,
  },
  modalBody: {
    maxHeight: 400,
  },
  warningBox: {
    backgroundColor: "rgba(192,56,26,0.06)",
    borderWidth: 1,
    borderColor: "rgba(192,56,26,0.25)",
    borderRadius: 10,
    padding: 14,
    marginBottom: 16,
  },
  warningTitle: {
    fontWeight: "700",
    fontSize: 13,
    color: "#C0381A",
    marginBottom: 8,
  },
  warningItem: {
    fontSize: 13,
    color: "#7A2010",
    marginBottom: 4,
    lineHeight: 20,
  },
  noteText: {
    fontSize: 14,
    color: "#0C1A22",
    marginBottom: 16,
    lineHeight: 20,
  },
  confirmLabel: {
    fontSize: 14,
    color: "#0C1A22",
    marginBottom: 8,
    fontWeight: "500",
  },
  confirmInput: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    marginBottom: 12,
    backgroundColor: "#F8FAFC",
    fontWeight: "600",
    letterSpacing: 1,
  },
  confirmInputValid: {
    borderColor: "#C0381A",
    backgroundColor: "#FFF5F5",
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 4,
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
    fontSize: 14,
  },
  createButtonModal: {
    backgroundColor: "#C0381A",
  },
  createButtonTextModal: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  createButtonDisabled: {
    backgroundColor: "#CBD5E1",
  },

  // Delete modal
  deleteModalContainer: {
    maxHeight: 300,
  },
  deleteModalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 12,
  },
  deleteMessage: {
    fontSize: 15,
    color: "#0C1A22",
    marginBottom: 20,
    lineHeight: 22,
  },
  deleteButton: {
    backgroundColor: "#DC2626",
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
});