// // screens/ExaminationScreen.js

// import React, { useState, useEffect, useCallback } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   FlatList,
//   TouchableOpacity,
//   Modal,
//   TextInput,
//   Alert,
//   ActivityIndicator,
//   RefreshControl,
//   Dimensions,
//   ScrollView,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import {SafeAreaView} from "react-native-safe-area-context"
// import { API_URL } from "@env";


// const { width } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// // ─── Main Component ──────────────────────────────────────
// export default function ExaminationScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || 1;
//   const [userRole, setUserRole] = useState("ADMIN"); // For demo; you can pass from context

//   // ─── State ──────────────────────────────────────────────
//   const [classes, setClasses] = useState([]);
//   const [terms, setTerms] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [loadingTerms, setLoadingTerms] = useState(true);

//   // Add Term Modal
//   const [termModalVisible, setTermModalVisible] = useState(false);
//   const [newTerm, setNewTerm] = useState({ term_name: "", start_date: "", end_date: "" });
//   const [savingTerm, setSavingTerm] = useState(false);

//   const canManageTerms = ["ADMIN", "CLERK", "OFFICE_ADMIN"].includes(userRole);

//   // ─── Fetch Classes ─────────────────────────────────────
//   const fetchClasses = useCallback(async () => {
//     setLoading(true);
//     try {
//       const url = `${API_URL}/classes?school_id=${schoolId}`;
//       const response = await fetch(url);
//       const data = await response.json();
//       setClasses(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load classes.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [schoolId]);

//   // ─── Fetch Exam Terms ──────────────────────────────────
//   const fetchTerms = useCallback(async () => {
//     setLoadingTerms(true);
//     try {
//       const response = await fetch(`${API_URL}/exams/terms`);
//       const data = await response.json();
//       setTerms(Array.isArray(data) ? data : []);
//     } catch (error) {
//       console.error("Failed to load terms:", error);
//     } finally {
//       setLoadingTerms(false);
//     }
//   }, []);

//   useEffect(() => {
//     fetchClasses();
//     fetchTerms();
//   }, [fetchClasses, fetchTerms]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchClasses();
//     fetchTerms();
//   };

//   // ─── Create Exam Term ──────────────────────────────────
//   const handleSaveTerm = async () => {
//     if (!newTerm.term_name.trim()) {
//       Alert.alert("Validation", "Please enter a term name.");
//       return;
//     }
//     setSavingTerm(true);
//     try {
//       const payload = {
//         term_name: newTerm.term_name.trim(),
//         start_date: newTerm.start_date || null,
//         end_date: newTerm.end_date || null,
//         session_id: null,
//       };
//       const response = await fetch(`${API_URL}/exams/terms`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Failed to create term");
//       const data = await response.json();
//       setTerms((prev) => [...prev, data]);
//       Alert.alert("Success", `Exam term "${data.term_name}" created.`);
//       setTermModalVisible(false);
//       setNewTerm({ term_name: "", start_date: "", end_date: "" });
//     } catch (error) {
//       Alert.alert("Error", "Failed to create term.");
//     } finally {
//       setSavingTerm(false);
//     }
//   };

//   // ─── Render Class Card ──────────────────────────────────
//   const renderClassCard = ({ item: cls }) => {
//     const sections = cls.sections || [];
//     const sectionCount = sections.length;

//     return (
//       <TouchableOpacity
//         style={styles.classCard}
//         onPress={() => {
//           navigation.navigate("ExamClassDetail", {
//             classId: cls.class_id,
//             className: cls.class_name,
//           });
//         }}
//         activeOpacity={0.8}
//       >
//         <View style={styles.classCardHeader}>
//           <View style={styles.classCardIcon}>
//             <Ionicons name="school" size={24} color="#fff" />
//           </View>
//           <View>
//             <Text style={styles.classCardTitle}>Class {cls.class_name}</Text>
//             <Text style={styles.classCardSub}>
//               {sectionCount > 0
//                 ? `${sectionCount} Section${sectionCount > 1 ? "s" : ""}`
//                 : "No sections"}
//             </Text>
//           </View>
//         </View>

//         {sectionCount > 0 && (
//           <View style={styles.sectionChips}>
//             {sections.map((sec) => (
//               <View key={sec.section_id} style={styles.sectionChip}>
//                 <Text style={styles.sectionChipText}>Sec {sec.name}</Text>
//               </View>
//             ))}
//           </View>
//         )}
//       </TouchableOpacity>
//     );
//   };

//   // ─── Render ─────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0C1A22" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading classes...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* ─── Header ────────────────────────────────────────── */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity>
//         <View style={styles.headerIcon}>
//           <Ionicons name="trophy" size={22} color="#fff" />
//         </View>
//         <View style={styles.headerTextContainer}>
//           <Text style={styles.headerTitle}>Examination Management</Text>
//           <Text style={styles.headerSub}>Manage exam terms and view class-wise student marks</Text>
//         </View>
//         {canManageTerms && (
//           <TouchableOpacity style={styles.addButton} onPress={() => setTermModalVisible(true)}>
//             <Ionicons name="add" size={22} color="#fff" />
//           </TouchableOpacity>
//         )}
//       </View>

//       {/* ─── Exam Terms Strip ────────────────────────────── */}
//       <View style={styles.termsContainer}>
//         <Text style={styles.termsTitle}>Defined Exam Terms</Text>
//         {loadingTerms ? (
//           <ActivityIndicator size="small" color="#0C1A22" />
//         ) : terms.length === 0 ? (
//           <View style={styles.emptyTerms}>
//             <Ionicons name="calendar-outline" size={20} color="#94A3B8" />
//             <Text style={styles.emptyTermsText}>
//               No exam terms defined yet.
//               {canManageTerms ? " Tap '+' to create one." : " Please ask the admin."}
//             </Text>
//           </View>
//         ) : (
//           <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.termsScroll}>
//             {terms.map((t) => (
//               <View key={t.term_id} style={styles.termChip}>
//                 <Ionicons name="calendar" size={14} color="#1B3A50" />
//                 <Text style={styles.termChipText}>{t.term_name}</Text>
//               </View>
//             ))}
//           </ScrollView>
//         )}
//       </View>

//       <View style={styles.divider} />

//       {/* ─── Class Cards Grid ────────────────────────────── */}
//       <Text style={styles.sectionTitle}>Classes — Select to view & export marks</Text>

//       {classes.length === 0 ? (
//         <View style={styles.emptyState}>
//           <Ionicons name="school-outline" size={48} color="#CBD5E1" />
//           <Text style={styles.emptyTitle}>No classes found</Text>
//           <Text style={styles.emptySub}>Please ensure classes are configured.</Text>
//         </View>
//       ) : (
//         <FlatList
//           data={classes}
//           keyExtractor={(item) => String(item.class_id)}
//           renderItem={renderClassCard}
//           numColumns={2}
//           columnWrapperStyle={styles.classGrid}
//           contentContainerStyle={styles.listContent}
//           refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//           showsVerticalScrollIndicator={false}
//         />
//       )}

//       {/* ─── Add Term Modal ───────────────────────────────── */}
//       <Modal visible={termModalVisible} transparent animationType="slide">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>Add Exam Term</Text>
//             <Text style={styles.modalSub}>Create a new exam cycle (e.g. Unit Test 1, Semester 1)</Text>

//             <View style={styles.formGroup}>
//               <Text style={styles.formLabel}>Term Name *</Text>
//               <View style={styles.dropdownWrapper}>
//                 <TouchableOpacity
//                   style={styles.dropdown}
//                   onPress={() => {
//                     // Simple toggle between Term 1 and Term 2 for demo
//                     setNewTerm((p) => ({
//                       ...p,
//                       term_name: p.term_name === "Term 1" ? "Term 2" : "Term 1",
//                     }));
//                   }}
//                 >
//                   <Text style={newTerm.term_name ? styles.dropdownText : styles.dropdownPlaceholder}>
//                     {newTerm.term_name || "Select term"}
//                   </Text>
//                   <Ionicons name="chevron-down" size={20} color="#94A3B8" />
//                 </TouchableOpacity>
//               </View>
//             </View>

//             <View style={styles.row}>
//               <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
//                 <Text style={styles.formLabel}>Start Date</Text>
//                 <TextInput
//                   style={styles.formInput}
//                   placeholder="YYYY-MM-DD"
//                   value={newTerm.start_date}
//                   onChangeText={(v) => setNewTerm({ ...newTerm, start_date: v })}
//                 />
//               </View>
//               <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
//                 <Text style={styles.formLabel}>End Date</Text>
//                 <TextInput
//                   style={styles.formInput}
//                   placeholder="YYYY-MM-DD"
//                   value={newTerm.end_date}
//                   onChangeText={(v) => setNewTerm({ ...newTerm, end_date: v })}
//                 />
//               </View>
//             </View>

//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => {
//                   setTermModalVisible(false);
//                   setNewTerm({ term_name: "", start_date: "", end_date: "" });
//                 }}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.saveButton, (!newTerm.term_name.trim() || savingTerm) && styles.saveButtonDisabled]}
//                 onPress={handleSaveTerm}
//                 disabled={!newTerm.term_name.trim() || savingTerm}
//               >
//                 {savingTerm ? (
//                   <ActivityIndicator size="small" color="#fff" />
//                 ) : (
//                   <Text style={styles.saveButtonText}>Create Term</Text>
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
//   headerTextContainer: {
//     flex: 1,
//   },
//   headerTitle: {
//     fontSize: 18,
//     fontWeight: "800",
//     color: "#0C1A22",
//   },
//   headerSub: {
//     fontSize: 12,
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
//   },

//   termsContainer: {
//     backgroundColor: "#fff",
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   termsTitle: {
//     fontSize: 12,
//     fontWeight: "700",
//     color: "#64748B",
//     textTransform: "uppercase",
//     letterSpacing: 0.8,
//     marginBottom: 8,
//   },
//   termsScroll: {
//     flexDirection: "row",
//   },
//   termChip: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "rgba(91,184,212,0.12)",
//     borderWidth: 1,
//     borderColor: "rgba(91,184,212,0.3)",
//     borderRadius: 16,
//     paddingHorizontal: 12,
//     paddingVertical: 4,
//     marginRight: 8,
//     gap: 4,
//   },
//   termChipText: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#1B3A50",
//   },
//   emptyTerms: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 8,
//     gap: 8,
//   },
//   emptyTermsText: {
//     fontSize: 14,
//     color: "#64748B",
//     flex: 1,
//   },

//   divider: {
//     height: 1,
//     backgroundColor: "#E2E8F0",
//     marginHorizontal: 16,
//     marginVertical: 12,
//   },

//   sectionTitle: {
//     fontSize: 12,
//     fontWeight: "700",
//     color: "#64748B",
//     textTransform: "uppercase",
//     letterSpacing: 0.8,
//     paddingHorizontal: 16,
//     marginBottom: 12,
//   },

//   listContent: {
//     paddingHorizontal: 16,
//     paddingBottom: 40,
//   },
//   classGrid: {
//     justifyContent: "space-between",
//   },
//   classCard: {
//     width: (width - 48) / 2,
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 16,
//     marginBottom: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     shadowColor: "#000",
//     shadowOpacity: 0.04,
//     shadowRadius: 4,
//     shadowOffset: { width: 0, height: 2 },
//     elevation: 2,
//   },
//   classCardHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 12,
//     marginBottom: 12,
//   },
//   classCardIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 10,
//     backgroundColor: "#0C1A22",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   classCardTitle: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   classCardSub: {
//     fontSize: 12,
//     color: "#64748B",
//   },
//   sectionChips: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 4,
//   },
//   sectionChip: {
//     backgroundColor: "rgba(91,184,212,0.10)",
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     borderRadius: 12,
//   },
//   sectionChipText: {
//     fontSize: 11,
//     fontWeight: "600",
//     color: "#3A95AF",
//   },

//   emptyState: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     paddingHorizontal: 40,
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

//   // ── Modal ──────────────────────────────────────────────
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
//     width: width - 40,
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 4,
//     textAlign: "center",
//   },
//   modalSub: {
//     fontSize: 14,
//     color: "#64748B",
//     textAlign: "center",
//     marginBottom: 16,
//   },
//   formGroup: {
//     marginBottom: 14,
//   },
//   formLabel: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#1e293b",
//     marginBottom: 4,
//   },
//   formInput: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 14,
//     backgroundColor: "#fff",
//     color: "#0C1A22",
//   },
//   row: {
//     flexDirection: "row",
//   },
//   dropdownWrapper: {
//     position: "relative",
//   },
//   dropdown: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     backgroundColor: "#fff",
//   },
//   dropdownText: {
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   dropdownPlaceholder: {
//     fontSize: 14,
//     color: "#94A3B8",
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
//   saveButton: {
//     backgroundColor: "#0C1A22",
//   },
//   saveButtonDisabled: {
//     opacity: 0.5,
//   },
//   saveButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
// });




// =========

// screens/ExaminationScreen.js

import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");
const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// ─── Main Component ──────────────────────────────────────
export default function ExaminationScreen({ navigation, route }) {
  const schoolId = route.params?.schoolId || 1;
  const [userRole, setUserRole] = useState("ADMIN"); // For demo; you can pass from context

  // ─── State ──────────────────────────────────────────────
  const [classes, setClasses] = useState([]);
  const [terms, setTerms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingTerms, setLoadingTerms] = useState(true);

  // Add Term Modal
  const [termModalVisible, setTermModalVisible] = useState(false);
  const [newTerm, setNewTerm] = useState({ term_name: "", start_date: "", end_date: "" });
  const [savingTerm, setSavingTerm] = useState(false);

  // Updated roles based on the web code
  const canManageTerms = [
    "ADMIN", "CLERK", "OFFICE_ADMIN", "HEAD_MASTER", 
    "HEAD_MINISTER", "VICE_PRINCIPAL", "SUPERVISOR"
  ].includes(userRole);

  // ─── Fetch Classes ─────────────────────────────────────
  const fetchClasses = useCallback(async () => {
    setLoading(true);
    try {
      const url = `${API_URL}/classes?school_id=${schoolId}`;
      const response = await fetch(url);
      const data = await response.json();
      setClasses(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("Error", "Failed to load classes.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [schoolId]);

  // ─── Fetch Exam Terms ──────────────────────────────────
  const fetchTerms = useCallback(async () => {
    setLoadingTerms(true);
    try {
      const response = await fetch(`${API_URL}/exams/terms`);
      const data = await response.json();
      setTerms(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load terms:", error);
    } finally {
      setLoadingTerms(false);
    }
  }, []);

  useEffect(() => {
    fetchClasses();
    fetchTerms();
  }, [fetchClasses, fetchTerms]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchClasses();
    fetchTerms();
  };

  // ─── Create Exam Term ──────────────────────────────────
  const handleSaveTerm = async () => {
    if (!newTerm.term_name.trim()) {
      Alert.alert("Validation", "Please enter a term name.");
      return;
    }
    setSavingTerm(true);
    try {
      const payload = {
        term_name: newTerm.term_name.trim(),
        start_date: newTerm.start_date || null,
        end_date: newTerm.end_date || null,
        session_id: null,
      };
      const response = await fetch(`${API_URL}/exams/terms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Failed to create term");
      const data = await response.json();
      setTerms((prev) => [...prev, data]);
      Alert.alert("Success", `Exam term "${data.term_name}" created.`);
      setTermModalVisible(false);
      setNewTerm({ term_name: "", start_date: "", end_date: "" });
    } catch (error) {
      Alert.alert("Error", "Failed to create term.");
    } finally {
      setSavingTerm(false);
    }
  };

  // ─── Flatten Classes & Sections ───────────────────────
  // This logic separates each section into its own card, like the web code.
  const flattenedClasses = classes.flatMap((cls) => {
    if (!cls.sections || cls.sections.length === 0) {
      return [{
        id: `class-${cls.class_id}`,
        classId: cls.class_id,
        className: cls.class_name,
        sectionId: null,
        sectionName: null,
      }];
    }
    return cls.sections.map((sec) => ({
      id: `sec-${sec.section_id}`,
      classId: cls.class_id,
      className: cls.class_name,
      sectionId: sec.section_id,
      sectionName: sec.name,
    }));
  });

  // ─── Render Class/Section Card ──────────────────────────
  const renderClassCard = ({ item }) => {
    return (
      <TouchableOpacity
        style={styles.classCard}
        onPress={() => {
          navigation.navigate("ExamClassDetail", {
            classId: item.classId,
            className: item.className,
            sectionId: item.sectionId,
            sectionName: item.sectionName,
          });
        }}
        activeOpacity={0.8}
      >
        <View style={styles.classCardHeader}>
          <View style={styles.classCardIcon}>
            <Ionicons name="document-text" size={24} color="#fff" />
          </View>
          <View style={styles.classCardTextContainer}>
            <Text style={styles.classCardTitle} numberOfLines={1}>
              Class {item.className}
            </Text>
            {item.sectionName ? (
              <View style={styles.sectionChip}>
                <Text style={styles.sectionChipText}>Sec {item.sectionName}</Text>
              </View>
            ) : (
              <Text style={styles.classCardSub}>No sections</Text>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // ─── Render ─────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading classes...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* ─── Header ────────────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={26} color="#111827" />
        </TouchableOpacity>
        <View style={styles.headerIcon}>
          <Ionicons name="trophy" size={22} color="#fff" />
        </View>
        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>Examination Management</Text>
          <Text style={styles.headerSub}>Manage exam terms and view class-wise student marks</Text>
        </View>
        {canManageTerms && (
          <TouchableOpacity style={styles.addButton} onPress={() => setTermModalVisible(true)}>
            <Ionicons name="add" size={22} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      {/* ─── Exam Terms Strip ────────────────────────────── */}
      <View style={styles.termsContainer}>
        <View style={styles.termsHeaderRow}>
          <Text style={styles.termsTitle}>DEFINED EXAM TERMS</Text>
        </View>
        
        <View style={styles.infoPill}>
          <Text style={styles.infoPillText}>
            🌐 Shared across all schools — Exam structures (marks & components) are configured per school
          </Text>
        </View>

        {loadingTerms ? (
          <ActivityIndicator size="small" color="#0C1A22" style={{ marginTop: 10 }} />
        ) : terms.length === 0 ? (
          <View style={styles.emptyTerms}>
            <Ionicons name="calendar-outline" size={20} color="#94A3B8" />
            <Text style={styles.emptyTermsText}>
              No exam terms defined yet. Tap '+' to create one.
            </Text>
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.termsScroll}>
            {terms.map((t) => (
              <View key={t.term_id} style={styles.termChip}>
                <Ionicons name="calendar-outline" size={14} color="#1B3A50" style={{ marginRight: 4 }} />
                <Text style={styles.termChipText}>{t.term_name}</Text>
              </View>
            ))}
          </ScrollView>
        )}
      </View>

      <View style={styles.divider} />

      {/* ─── Class Cards Grid ────────────────────────────── */}
      <Text style={styles.sectionTitle}>CLASSES — SELECT TO VIEW & EXPORT MARKS</Text>

      {flattenedClasses.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="school-outline" size={48} color="#CBD5E1" />
          <Text style={styles.emptyTitle}>No classes found</Text>
          <Text style={styles.emptySub}>Please ensure classes are configured.</Text>
        </View>
      ) : (
        <FlatList
          data={flattenedClasses}
          keyExtractor={(item) => item.id}
          renderItem={renderClassCard}
          numColumns={2}
          columnWrapperStyle={styles.classGrid}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* ─── Add Term Modal ───────────────────────────────── */}
      <Modal visible={termModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Exam Term</Text>
            <Text style={styles.modalSub}>Create a new exam cycle (e.g. Unit Test 1, Semester 1)</Text>

            <View style={styles.formGroup}>
              <Text style={styles.formLabel}>Term Name *</Text>
              <View style={styles.dropdownWrapper}>
                <TouchableOpacity
                  style={styles.dropdown}
                  onPress={() => {
                    // Simple toggle between Term 1 and Term 2 for demo
                    setNewTerm((p) => ({
                      ...p,
                      term_name: p.term_name === "Term 1" ? "Term 2" : "Term 1",
                    }));
                  }}
                >
                  <Text style={newTerm.term_name ? styles.dropdownText : styles.dropdownPlaceholder}>
                    {newTerm.term_name || "Select term"}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color="#94A3B8" />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.formGroup, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.formLabel}>Start Date</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="YYYY-MM-DD"
                  value={newTerm.start_date}
                  onChangeText={(v) => setNewTerm({ ...newTerm, start_date: v })}
                />
              </View>
              <View style={[styles.formGroup, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.formLabel}>End Date</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="YYYY-MM-DD"
                  value={newTerm.end_date}
                  onChangeText={(v) => setNewTerm({ ...newTerm, end_date: v })}
                />
              </View>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setTermModalVisible(false);
                  setNewTerm({ term_name: "", start_date: "", end_date: "" });
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton, (!newTerm.term_name.trim() || savingTerm) && styles.saveButtonDisabled]}
                onPress={handleSaveTerm}
                disabled={!newTerm.term_name.trim() || savingTerm}
              >
                {savingTerm ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.saveButtonText}>Create Term</Text>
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
    marginRight: 10,
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#1E3A5F", // Matched to screenshot style
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  headerTextContainer: {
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
    marginTop: 2,
  },
  addButton: {
    backgroundColor: "#0C1A22",
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  termsContainer: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  termsHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  termsTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  infoPill: {
    backgroundColor: "rgba(91,184,212,0.08)",
    borderWidth: 1,
    borderColor: "rgba(91,184,212,0.25)",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 10,
    alignSelf: "flex-start",
  },
  infoPillText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#1B3A50",
  },
  termsScroll: {
    flexDirection: "row",
    marginTop: 4,
  },
  termChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(91,184,212,0.12)",
    borderWidth: 1,
    borderColor: "rgba(91,184,212,0.3)",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
  },
  termChipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1B3A50",
  },
  emptyTerms: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    gap: 8,
  },
  emptyTermsText: {
    fontSize: 14,
    color: "#64748B",
    flex: 1,
  },

  divider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginHorizontal: 16,
    marginVertical: 12,
  },

  sectionTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    paddingHorizontal: 16,
    marginBottom: 12,
  },

  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  classGrid: {
    justifyContent: "space-between",
  },
  classCard: {
    width: (width - 48) / 2,
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  classCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  classCardIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#1E3A5F", // Matched to screenshot style
    justifyContent: "center",
    alignItems: "center",
  },
  classCardTextContainer: {
    flex: 1,
    justifyContent: "center",
  },
  classCardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 4,
  },
  classCardSub: {
    fontSize: 12,
    color: "#64748B",
  },
  sectionChip: {
    backgroundColor: "rgba(91,184,212,0.12)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  sectionChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#3A95AF",
  },

  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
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

  // ── Modal ──────────────────────────────────────────────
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
    width: width - 40,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 4,
    textAlign: "center",
  },
  modalSub: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    marginBottom: 16,
  },
  formGroup: {
    marginBottom: 14,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 4,
  },
  formInput: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: "#fff",
    color: "#0C1A22",
  },
  row: {
    flexDirection: "row",
  },
  dropdownWrapper: {
    position: "relative",
  },
  dropdown: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  dropdownText: {
    fontSize: 14,
    color: "#0C1A22",
  },
  dropdownPlaceholder: {
    fontSize: 14,
    color: "#94A3B8",
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 8,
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
  saveButton: {
    backgroundColor: "#0C1A22",
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
});