
// import React, { useState, useEffect, useCallback, useContext, useMemo } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   ActivityIndicator,
//   RefreshControl,
//   Dimensions,
//   StatusBar,
//   Modal,
//   TextInput,
//   Alert,
//   FlatList,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { AuthContext } from "../../context/AuthContext";
// import { API_URL } from "@env";
// import {SafeAreaView} from "react-native-safe-area-context"


// const { width } = Dimensions.get("window");
// const isTablet = width > 768;

// // ─── Helpers ──────────────────────────────────────────────
// const getInitials = (name) => {
//   if (!name) return "?";
//   return name
//     .split(" ")
//     .map((n) => n[0])
//     .join("")
//     .toUpperCase()
//     .slice(0, 2);
// };

// // ─── Progress Bar Component ──────────────────────────────
// const ProgressBar = ({ progress, color = "#5BB8D4" }) => {
//   const fillColor = progress === 100 ? "#2E7D60" : color;
//   return (
//     <View style={styles.progressBarContainer}>
//       <View style={[styles.progressBarFill, { width: `${Math.min(progress, 100)}%`, backgroundColor: fillColor }]} />
//     </View>
//   );
// };

// // ─── Main Component ──────────────────────────────────────
// export default function MySyllabusScreen({ navigation, route }) {
//   const { userData } = useContext(AuthContext);
//   const role = userData?.role;
//   const schoolId = route.params?.schoolId || userData?.school_id;
//   const isTeacher = role === "TEACHER" || route.params?.forceTeacherView;

//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [classes, setClasses] = useState([]);
//   const [selectedClass, setSelectedClass] = useState(null);
//   const [topics, setTopics] = useState([]);
//   const [topicsLoading, setTopicsLoading] = useState(false);
//   const [newTopicTitle, setNewTopicTitle] = useState("");
//   const [addingTopic, setAddingTopic] = useState(false);
//   const [editTarget, setEditTarget] = useState(null);
//   const [editTitle, setEditTitle] = useState("");
//   const [deleteTarget, setDeleteTarget] = useState(null);
//   const [toggleTarget, setToggleTarget] = useState(null);
//   const [modalVisible, setModalVisible] = useState(false);

//   // ─── Fetch Data ──────────────────────────────────────────
//   const fetchData = useCallback(async () => {
//     setLoading(true);
//     try {
//       let url;
//       if (isTeacher) {
//         url = `${API_URL}/syllabus/my-classes`;
//       } else {
//         url = schoolId ? `${API_URL}/syllabus/school-overview?school_id=${schoolId}` : `${API_URL}/syllabus/school-overview`;
//       }
//       const response = await fetch(url);
//       const data = await response.json();
//       setClasses(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load syllabus data.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [isTeacher, schoolId]);

//   useEffect(() => {
//     fetchData();
//   }, [fetchData]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchData();
//   };

//   // ─── Open Class ──────────────────────────────────────────
//   const openClass = async (cls) => {
//     setTopicsLoading(true);
//     try {
//       if (isTeacher) {
//         let syllabusId = cls.syllabus_id;
//         if (!syllabusId) {
//           const response = await fetch(`${API_URL}/syllabus`, {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify({
//               class_id: cls.class_id,
//               section_id: cls.section_id || null,
//               subject_id: cls.subject_id || null,
//             }),
//           });
//           const data = await response.json();
//           syllabusId = data.syllabus_id;
//         }
//         setSelectedClass({ ...cls, syllabus_id: syllabusId });
//         const topicsRes = await fetch(`${API_URL}/syllabus/${syllabusId}/topics`);
//         const topicsData = await topicsRes.json();
//         setTopics(Array.isArray(topicsData) ? topicsData : []);
//       } else {
//         // Admin view: fetch class syllabi
//         setSelectedClass(cls);
//         const params = new URLSearchParams({
//           school_id: schoolId,
//           class_id: cls.class_id,
//           section_id: cls.section_id || "",
//         });
//         const response = await fetch(`${API_URL}/syllabus/school-class?${params}`);
//         const data = await response.json();
//         setTopics(Array.isArray(data) ? data : []);
//       }
//     } catch (error) {
//       Alert.alert("Error", "Failed to open syllabus.");
//     } finally {
//       setTopicsLoading(false);
//     }
//   };

//   // ─── Topic CRUD ──────────────────────────────────────────
//   const handleAddTopic = async () => {
//     if (!newTopicTitle.trim()) {
//       Alert.alert("Validation", "Please enter a topic title.");
//       return;
//     }
//     setAddingTopic(true);
//     try {
//       const response = await fetch(`${API_URL}/syllabus/${selectedClass.syllabus_id}/topics`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ title: newTopicTitle.trim() }),
//       });
//       const data = await response.json();
//       setTopics((prev) => [...prev, data]);
//       setNewTopicTitle("");
//       // Update class progress
//       setClasses((prev) =>
//         prev.map((c) =>
//           c.class_id === selectedClass.class_id &&
//           String(c.section_id) === String(selectedClass.section_id) &&
//           String(c.subject_id) === String(selectedClass.subject_id)
//             ? { ...c, total_topics: (c.total_topics || 0) + 1 }
//             : c
//         )
//       );
//     } catch (error) {
//       Alert.alert("Error", "Failed to add topic.");
//     } finally {
//       setAddingTopic(false);
//     }
//   };

//   const handleToggleTopic = async (topic) => {
//     try {
//       const response = await fetch(`${API_URL}/syllabus/topics/${topic.topic_id}/toggle`, {
//         method: "PATCH",
//       });
//       const data = await response.json();
//       setTopics((prev) =>
//         prev.map((t) => (t.topic_id === topic.topic_id ? data : t))
//       );
//       const delta = data.is_completed ? 1 : -1;
//       setClasses((prev) =>
//         prev.map((c) =>
//           c.class_id === selectedClass.class_id &&
//           String(c.section_id) === String(selectedClass.section_id) &&
//           String(c.subject_id) === String(selectedClass.subject_id)
//             ? {
//                 ...c,
//                 completed_topics: Math.max(0, (c.completed_topics || 0) + delta),
//               }
//             : c
//         )
//       );
//     } catch (error) {
//       Alert.alert("Error", "Failed to update topic.");
//     }
//     setToggleTarget(null);
//   };

//   const handleEditTopic = async () => {
//     if (!editTitle.trim()) {
//       Alert.alert("Validation", "Topic title cannot be empty.");
//       return;
//     }
//     try {
//       const response = await fetch(`${API_URL}/syllabus/topics/${editTarget.topic_id}`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ title: editTitle.trim() }),
//       });
//       const data = await response.json();
//       setTopics((prev) =>
//         prev.map((t) => (t.topic_id === data.topic_id ? data : t))
//       );
//       setEditTarget(null);
//       setEditTitle("");
//       setModalVisible(false);
//     } catch (error) {
//       Alert.alert("Error", "Failed to update topic.");
//     }
//   };

//   const handleDeleteTopic = async () => {
//     if (!deleteTarget) return;
//     try {
//       await fetch(`${API_URL}/syllabus/topics/${deleteTarget.topic_id}`, {
//         method: "DELETE",
//       });
//       // Refresh topics
//       const topicsRes = await fetch(`${API_URL}/syllabus/${selectedClass.syllabus_id}/topics`);
//       const topicsData = await topicsRes.json();
//       const list = Array.isArray(topicsData) ? topicsData : [];
//       setTopics(list);
//       const done = list.filter((t) => t.is_completed).length;
//       setClasses((prev) =>
//         prev.map((c) =>
//           c.class_id === selectedClass.class_id &&
//           String(c.section_id) === String(selectedClass.section_id) &&
//           String(c.subject_id) === String(selectedClass.subject_id)
//             ? { ...c, total_topics: list.length, completed_topics: done }
//             : c
//         )
//       );
//       setDeleteTarget(null);
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete topic.");
//     }
//   };

//   // ─── Render Class Card ──────────────────────────────────
//   const renderClassCard = ({ item: cls }) => {
//     const total = cls.total_topics || 0;
//     const done = cls.completed_topics || 0;
//     const progress = total > 0 ? Math.round((done / total) * 100) : 0;

//     return (
//       <TouchableOpacity
//         style={styles.classCard}
//         onPress={() => openClass(cls)}
//         activeOpacity={0.8}
//       >
//         <View style={styles.classCardHeader}>
//           <View style={styles.classCardIcon}>
//             <Ionicons name="book-outline" size={22} color="#fff" />
//           </View>
//           <View style={styles.classCardInfo}>
//             <Text style={styles.classCardName}>
//               Class {cls.class_name}
//               {cls.section_name ? ` – ${cls.section_name}` : ""}
//             </Text>
//             {cls.subject_name && (
//               <Text style={styles.classCardSubject}>{cls.subject_name}</Text>
//             )}
//           </View>
//         </View>

//         <View style={styles.classCardProgress}>
//           <View style={styles.progressHeader}>
//             <Text style={styles.progressLabel}>
//               {done}/{total} topics
//             </Text>
//             <Text style={styles.progressPercent}>{progress}%</Text>
//           </View>
//           <ProgressBar progress={progress} />
//         </View>
//       </TouchableOpacity>
//     );
//   };

//   // ─── Render Topic Item ──────────────────────────────────
//   const renderTopicItem = ({ item: topic, index }) => {
//     const isCompleted = topic.is_completed;
//     return (
//       <View style={[styles.topicItem, isCompleted && styles.topicItemCompleted]}>
//         <TouchableOpacity
//           style={styles.topicToggle}
//           onPress={() => {
//             if (isCompleted) {
//               // If completed, toggle back (mark as incomplete)
//               handleToggleTopic(topic);
//             } else {
//               setToggleTarget(topic);
//             }
//           }}
//         >
//           <Ionicons
//             name={isCompleted ? "checkmark-circle" : "radio-button-off"}
//             size={22}
//             color={isCompleted ? "#2E7D60" : "#94A3B8"}
//           />
//         </TouchableOpacity>

//         <Text style={[styles.topicNumber, isCompleted && styles.topicCompleted]}>
//           {topic.topic_number}.
//         </Text>

//         <Text style={[styles.topicTitle, isCompleted && styles.topicCompleted]}>
//           {topic.title}
//         </Text>

//         <View style={styles.topicActions}>
//           <TouchableOpacity
//             style={styles.topicActionBtn}
//             onPress={() => {
//               setEditTarget(topic);
//               setEditTitle(topic.title);
//               setModalVisible(true);
//             }}
//           >
//             <Ionicons name="create-outline" size={18} color="#64748B" />
//           </TouchableOpacity>
//           <TouchableOpacity
//             style={styles.topicActionBtn}
//             onPress={() => setDeleteTarget(topic)}
//           >
//             <Ionicons name="trash-outline" size={18} color="#C0381A" />
//           </TouchableOpacity>
//         </View>
//       </View>
//     );
//   };

//   // ─── Loading ────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#5BB8D4" />
//         <Text style={styles.loadingText}>Loading syllabus...</Text>
//       </SafeAreaView>
//     );
//   }

//   // ─── If a class is selected, show topics view ───────────
//   if (selectedClass) {
//     const completedCount = topics.filter((t) => t.is_completed).length;
//     const totalCount = topics.length;
//     const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

//     // For admin, topics are actually syllabi (multiple subjects per class)
//     // But we'll treat them as topics for simplicity, or we can show them differently.
//     // The React code for admin uses classSyllabi, which is an array of teacher syllabi.
//     // For now, we'll just show the topics list (if teacher) or a list of syllabi (if admin).
//     // But to match the screenshot, we only need teacher view.
//     // We'll assume teacher view for now.

//     return (
//       <SafeAreaView style={styles.container}>
//         <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />

//         <ScrollView
//           contentContainerStyle={styles.scrollContent}
//           refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//           showsVerticalScrollIndicator={false}
//         >
//           {/* ─── Back Header ──────────────────────────────────── */}
//           <View style={styles.backHeader}>
//             <TouchableOpacity
//               style={styles.backButton}
//               onPress={() => {
//                 setSelectedClass(null);
//                 setTopics([]);
//               }}
//             >
//               <Ionicons name="arrow-back" size={24} color="#0C1A22" />
//             </TouchableOpacity>
//             <View style={styles.backHeaderText}>
//               <Text style={styles.backHeaderTitle}>
//                 Class {selectedClass.class_name}
//                 {selectedClass.section_name ? ` – ${selectedClass.section_name}` : ""}
//               </Text>
//               {selectedClass.subject_name && (
//                 <Text style={styles.backHeaderSub}>{selectedClass.subject_name}</Text>
//               )}
//             </View>
//           </View>

//           {/* ─── Progress Card ────────────────────────────────── */}
//           <View style={styles.progressCard}>
//             <View style={styles.progressCardHeader}>
//               <Text style={styles.progressCardTitle}>Syllabus Progress</Text>
//               <View style={styles.progressCardStats}>
//                 <Text style={styles.progressCardCount}>
//                   {completedCount}/{totalCount}
//                 </Text>
//                 <View style={[styles.progressChip, progress === 100 && styles.progressChipComplete]}>
//                   <Text style={[styles.progressChipText, progress === 100 && styles.progressChipTextComplete]}>
//                     {progress}%
//                   </Text>
//                 </View>
//               </View>
//             </View>
//             <ProgressBar progress={progress} color="#5BB8D4" />
//           </View>

//           {/* ─── Topics List ──────────────────────────────────── */}
//           {topicsLoading ? (
//             <View style={styles.center}>
//               <ActivityIndicator size="large" color="#5BB8D4" />
//             </View>
//           ) : (
//             <View style={styles.topicsContainer}>
//               {topics.length === 0 ? (
//                 <View style={styles.emptyTopics}>
//                   <Text style={styles.emptyTopicsText}>No topics yet.</Text>
//                 </View>
//               ) : (
//                 <FlatList
//                   data={topics}
//                   keyExtractor={(item) => String(item.topic_id)}
//                   renderItem={renderTopicItem}
//                   scrollEnabled={false}
//                   ItemSeparatorComponent={() => <View style={styles.topicDivider} />}
//                 />
//               )}

//               {/* ─── Add Topic ────────────────────────────────── */}
//               <View style={styles.addTopicContainer}>
//                 <Text style={styles.addTopicNumber}>{topics.length + 1}.</Text>
//                 <TextInput
//                   style={styles.addTopicInput}
//                   placeholder="Add new topic…"
//                   placeholderTextColor="#94A3B8"
//                   value={newTopicTitle}
//                   onChangeText={setNewTopicTitle}
//                   returnKeyType="send"
//                   onSubmitEditing={handleAddTopic}
//                 />
//                 <TouchableOpacity
//                   style={[styles.addTopicButton, (!newTopicTitle.trim() || addingTopic) && styles.addTopicButtonDisabled]}
//                   onPress={handleAddTopic}
//                   disabled={!newTopicTitle.trim() || addingTopic}
//                 >
//                   {addingTopic ? (
//                     <ActivityIndicator size="small" color="#fff" />
//                   ) : (
//                     <Text style={styles.addTopicButtonText}>Add</Text>
//                   )}
//                 </TouchableOpacity>
//               </View>
//             </View>
//           )}

//           <View style={{ height: 20 }} />
//         </ScrollView>

//         {/* ─── Edit Modal ────────────────────────────────────── */}
//         <Modal visible={modalVisible} transparent animationType="fade">
//           <View style={styles.modalOverlay}>
//             <View style={styles.modalContent}>
//               <Text style={styles.modalTitle}>Edit Topic</Text>
//               <TextInput
//                 style={styles.modalInput}
//                 value={editTitle}
//                 onChangeText={setEditTitle}
//                 placeholder="Topic Title"
//                 placeholderTextColor="#94A3B8"
//                 returnKeyType="done"
//                 onSubmitEditing={handleEditTopic}
//               />
//               <View style={styles.modalActions}>
//                 <TouchableOpacity
//                   style={[styles.modalButton, styles.modalCancelButton]}
//                   onPress={() => {
//                     setModalVisible(false);
//                     setEditTarget(null);
//                     setEditTitle("");
//                   }}
//                 >
//                   <Text style={styles.modalCancelText}>Cancel</Text>
//                 </TouchableOpacity>
//                 <TouchableOpacity
//                   style={[styles.modalButton, styles.modalSaveButton]}
//                   onPress={handleEditTopic}
//                 >
//                   <Text style={styles.modalSaveText}>Save</Text>
//                 </TouchableOpacity>
//               </View>
//             </View>
//           </View>
//         </Modal>

//         {/* ─── Toggle Confirm Modal ──────────────────────────── */}
//         <Modal visible={!!toggleTarget} transparent animationType="fade">
//           <View style={styles.modalOverlay}>
//             <View style={styles.modalContent}>
//               <Text style={styles.modalTitle}>Confirm Completion</Text>
//               <Text style={styles.modalMessage}>
//                 Mark <Text style={{ fontWeight: "700" }}>"{toggleTarget?.title}"</Text> as completed?
//               </Text>
//               <View style={styles.modalActions}>
//                 <TouchableOpacity
//                   style={[styles.modalButton, styles.modalCancelButton]}
//                   onPress={() => setToggleTarget(null)}
//                 >
//                   <Text style={styles.modalCancelText}>Cancel</Text>
//                 </TouchableOpacity>
//                 <TouchableOpacity
//                   style={[styles.modalButton, styles.modalConfirmButton]}
//                   onPress={() => handleToggleTopic(toggleTarget)}
//                 >
//                   <Text style={styles.modalSaveText}>Confirm</Text>
//                 </TouchableOpacity>
//               </View>
//             </View>
//           </View>
//         </Modal>

//         {/* ─── Delete Confirm Modal ──────────────────────────── */}
//         <Modal visible={!!deleteTarget} transparent animationType="fade">
//           <View style={styles.modalOverlay}>
//             <View style={styles.modalContent}>
//               <Text style={styles.modalTitle}>Delete Topic</Text>
//               <Text style={styles.modalMessage}>
//                 Delete <Text style={{ fontWeight: "700" }}>"{deleteTarget?.title}"</Text>? This cannot be undone.
//               </Text>
//               <View style={styles.modalActions}>
//                 <TouchableOpacity
//                   style={[styles.modalButton, styles.modalCancelButton]}
//                   onPress={() => setDeleteTarget(null)}
//                 >
//                   <Text style={styles.modalCancelText}>Cancel</Text>
//                 </TouchableOpacity>
//                 <TouchableOpacity
//                   style={[styles.modalButton, styles.modalDeleteButton]}
//                   onPress={handleDeleteTopic}
//                 >
//                   <Text style={styles.modalDeleteText}>Delete</Text>
//                 </TouchableOpacity>
//               </View>
//             </View>
//           </View>
//         </Modal>
//       </SafeAreaView>
//     );
//   }

//   // ─── Main Class List ──────────────────────────────────────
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
//           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={24} color="#0C1A22" />
//           </TouchableOpacity>
//           <View style={styles.headerIcon}>
//             <Ionicons name="book-outline" size={20} color="#fff" />
//           </View>
//           <View style={styles.headerText}>
//             <Text style={styles.headerTitle}>Syllabus Tracker</Text>
//             <Text style={styles.headerSub}>
//               {isTeacher ? "Select a class to manage its syllabus" : "Select a class to view syllabus progress"}
//             </Text>
//           </View>
//         </View>

//         {/* ─── Class Grid ────────────────────────────────────── */}
//         {classes.length === 0 ? (
//           <View style={styles.emptyState}>
//             <Ionicons name="book-outline" size={48} color="#C2E8F2" />
//             <Text style={styles.emptyTitle}>
//               {isTeacher ? "No classes assigned" : "No class data available"}
//             </Text>
//             <Text style={styles.emptySub}>
//               {isTeacher
//                 ? "You haven't been assigned to any classes yet."
//                 : "Assistant Teachers must be assigned to classes in the timetable."}
//             </Text>
//           </View>
//         ) : (
//           <View style={styles.classGrid}>
//             {classes.map((cls, index) => {
//               const total = cls.total_topics || 0;
//               const done = cls.completed_topics || 0;
//               const progress = total > 0 ? Math.round((done / total) * 100) : 0;
//               const key = `${cls.class_id}_${cls.section_id || ""}_${cls.subject_id || ""}`;

//               return (
//                 <TouchableOpacity
//                   key={key}
//                   style={styles.classCard}
//                   onPress={() => openClass(cls)}
//                   activeOpacity={0.8}
//                 >
//                   <View style={styles.classCardHeader}>
//                     <View style={styles.classCardIcon}>
//                       <Ionicons name="book-outline" size={22} color="#fff" />
//                     </View>
//                     <View style={styles.classCardInfo}>
//                       <Text style={styles.classCardName}>
//                         Class {cls.class_name}
//                         {cls.section_name ? ` – ${cls.section_name}` : ""}
//                       </Text>
//                       {cls.subject_name && (
//                         <Text style={styles.classCardSubject}>{cls.subject_name}</Text>
//                       )}
//                     </View>
//                   </View>

//                   <View style={styles.classCardProgress}>
//                     <View style={styles.progressHeader}>
//                       <Text style={styles.progressLabel}>
//                         {done}/{total} topics
//                       </Text>
//                       <Text style={styles.progressPercent}>{progress}%</Text>
//                     </View>
//                     <ProgressBar progress={progress} />
//                   </View>
//                 </TouchableOpacity>
//               );
//             })}
//           </View>
//         )}

//         <View style={{ height: 40 }} />
//       </ScrollView>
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
//     paddingHorizontal: 16,
//     paddingTop: 12,
//     paddingBottom: 40,
//   },

//   // ─── Header ──────────────────────────────────────────────
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 16,
//   },
//   backButton: {
//     marginRight: 10,
//     padding: 4,
//   },
//   headerIcon: {
//     width: 38,
//     height: 38,
//     borderRadius: 10,
//     backgroundColor: "#0C1A22",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 10,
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
//     fontSize: 12,
//     color: "#64748B",
//     marginTop: 2,
//   },

//   // ─── Back Header (Topics View) ──────────────────────────
//   backHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 16,
//   },
//   backHeaderText: {
//     flex: 1,
//   },
//   backHeaderTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   backHeaderSub: {
//     fontSize: 13,
//     color: "#64748B",
//     marginTop: 2,
//   },

//   // ─── Empty State ──────────────────────────────────────────
//   emptyState: {
//     paddingVertical: 60,
//     alignItems: "center",
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   emptyTitle: {
//     fontSize: 16,
//     fontWeight: "600",
//     color: "#0C1A22",
//     marginTop: 12,
//   },
//   emptySub: {
//     fontSize: 13,
//     color: "#64748B",
//     textAlign: "center",
//     marginTop: 4,
//     paddingHorizontal: 30,
//   },

//   // ─── Class Grid ──────────────────────────────────────────
//   classGrid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     justifyContent: "space-between",
//   },
//   classCard: {
//     width: isTablet ? "30%" : "48%",
//     backgroundColor: "#fff",
//     borderRadius: 14,
//     padding: 14,
//     marginBottom: 12,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     shadowColor: "#000",
//     shadowOpacity: 0.03,
//     shadowRadius: 4,
//     shadowOffset: { width: 0, height: 2 },
//     elevation: 1,
//   },
//   classCardHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 10,
//   },
//   classCardIcon: {
//     width: 36,
//     height: 36,
//     borderRadius: 8,
//     backgroundColor: "#0C1A22",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 8,
//   },
//   classCardInfo: {
//     flex: 1,
//   },
//   classCardName: {
//     fontSize: 13,
//     fontWeight: "700",
//     color: "#0C1A22",
//     lineHeight: 17,
//   },
//   classCardSubject: {
//     fontSize: 11,
//     color: "#64748B",
//     marginTop: 1,
//   },

//   classCardProgress: {
//     width: "100%",
//   },
//   progressHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginBottom: 4,
//   },
//   progressLabel: {
//     fontSize: 11,
//     color: "#64748B",
//   },
//   progressPercent: {
//     fontSize: 11,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   progressBarContainer: {
//     height: 5,
//     borderRadius: 3,
//     backgroundColor: "rgba(91,184,212,0.15)",
//     overflow: "hidden",
//   },
//   progressBarFill: {
//     height: "100%",
//     borderRadius: 3,
//   },

//   // ─── Progress Card (Topics View) ────────────────────────
//   progressCard: {
//     backgroundColor: "#fff",
//     borderRadius: 14,
//     padding: 14,
//     marginBottom: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   progressCardHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 6,
//   },
//   progressCardTitle: {
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   progressCardStats: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 8,
//   },
//   progressCardCount: {
//     fontSize: 12,
//     color: "#64748B",
//   },
//   progressChip: {
//     backgroundColor: "rgba(91,184,212,0.12)",
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     borderRadius: 10,
//   },
//   progressChipComplete: {
//     backgroundColor: "rgba(26,74,58,0.12)",
//   },
//   progressChipText: {
//     fontSize: 11,
//     fontWeight: "700",
//     color: "#1B3A50",
//   },
//   progressChipTextComplete: {
//     color: "#1A4A3A",
//   },

//   // ─── Topics Container ────────────────────────────────────
//   topicsContainer: {
//     backgroundColor: "#fff",
//     borderRadius: 14,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     paddingHorizontal: 4,
//     paddingVertical: 4,
//     marginBottom: 16,
//   },
//   topicItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 10,
//     paddingHorizontal: 8,
//   },
//   topicItemCompleted: {
//     backgroundColor: "rgba(26,74,58,0.03)",
//   },
//   topicDivider: {
//     height: 1,
//     backgroundColor: "#F1F5F9",
//     marginHorizontal: 8,
//   },
//   topicToggle: {
//     padding: 4,
//     marginRight: 4,
//   },
//   topicNumber: {
//     fontSize: 12,
//     fontWeight: "600",
//     color: "#94A3B8",
//     minWidth: 22,
//     textAlign: "right",
//     marginRight: 6,
//   },
//   topicTitle: {
//     flex: 1,
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   topicCompleted: {
//     textDecorationLine: "line-through",
//     opacity: 0.6,
//   },
//   topicActions: {
//     flexDirection: "row",
//     gap: 4,
//   },
//   topicActionBtn: {
//     padding: 4,
//   },

//   // ─── Add Topic ────────────────────────────────────────────
//   addTopicContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 10,
//     paddingHorizontal: 8,
//     borderTopWidth: 1,
//     borderTopColor: "#E2E8F0",
//     marginTop: 4,
//   },
//   addTopicNumber: {
//     fontSize: 12,
//     fontWeight: "600",
//     color: "#94A3B8",
//     minWidth: 22,
//     textAlign: "right",
//     marginRight: 6,
//   },
//   addTopicInput: {
//     flex: 1,
//     fontSize: 14,
//     color: "#0C1A22",
//     paddingVertical: 4,
//     paddingHorizontal: 0,
//   },
//   addTopicButton: {
//     backgroundColor: "#0C1A22",
//     paddingHorizontal: 14,
//     paddingVertical: 6,
//     borderRadius: 8,
//     marginLeft: 8,
//   },
//   addTopicButtonDisabled: {
//     opacity: 0.5,
//   },
//   addTopicButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//     fontSize: 13,
//   },

//   emptyTopics: {
//     paddingVertical: 24,
//     alignItems: "center",
//   },
//   emptyTopicsText: {
//     fontSize: 14,
//     color: "#94A3B8",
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
//     width: width - 40,
//     maxWidth: 400,
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 12,
//     textAlign: "center",
//   },
//   modalMessage: {
//     fontSize: 14,
//     color: "#475569",
//     textAlign: "center",
//     lineHeight: 22,
//     marginBottom: 16,
//   },
//   modalInput: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     fontSize: 14,
//     color: "#0C1A22",
//     marginBottom: 16,
//   },
//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "center",
//     gap: 10,
//   },
//   modalButton: {
//     paddingHorizontal: 18,
//     paddingVertical: 8,
//     borderRadius: 8,
//     minWidth: 80,
//     alignItems: "center",
//   },
//   modalCancelButton: {
//     backgroundColor: "#F1F5F9",
//   },
//   modalCancelText: {
//     color: "#475569",
//     fontWeight: "600",
//   },
//   modalSaveButton: {
//     backgroundColor: "#0C1A22",
//   },
//   modalSaveText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   modalConfirmButton: {
//     backgroundColor: "#0C1A22",
//   },
//   modalDeleteButton: {
//     backgroundColor: "#C0381A",
//   },
//   modalDeleteText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
// });


// screens/Dashboards/SyllabusTrackerScreen.js

import React, { useState, useEffect, useCallback, useContext, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
  StatusBar,
  Modal,
  TextInput,
  Alert,
  FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";
import {SafeAreaView} from "react-native-safe-area-context"


const { width } = Dimensions.get("window");
const isTablet = width > 768;

// ─── Helpers ──────────────────────────────────────────────
const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

// ─── Progress Bar Component ──────────────────────────────
const ProgressBar = ({ progress, color = "#5BB8D4" }) => {
  const fillColor = progress === 100 ? "#2E7D60" : color;
  return (
    <View style={styles.progressBarContainer}>
      <View style={[styles.progressBarFill, { width: `${Math.min(progress, 100)}%`, backgroundColor: fillColor }]} />
    </View>
  );
};

// ─── Main Component ──────────────────────────────────────
export default function MySyllabusScreen({ navigation, route }) {
  const { userData } = useContext(AuthContext);
  const role = userData?.role;
  const schoolId = route.params?.schoolId || userData?.school_id || 1;
  
  // ─── ROLE CHECK ──────────────────────────────────────────
  // Only TEACHER and SUBJECT_TEACHER should use the teacher API
  // ADMIN, OFFICE_ADMIN, HEAD_MASTER, SUPERVISOR, etc. use admin API
  const isTeacherRole = role === "TEACHER" || role === "SUBJECT_TEACHER";
  const isAdminRole = ["ADMIN", "OFFICE_ADMIN", "HEAD_MASTER", "HEAD_MINISTER", "VICE_PRINCIPAL", "SUPERVISOR"].includes(role);
  
  // Use teacher view only if explicitly forced OR user is a teacher
  const isTeacher = route.params?.forceTeacherView || isTeacherRole;
  
  // For admin roles (including SUPERVISOR), we use the school overview
  const useSchoolOverview = isAdminRole || (!isTeacher && !isTeacherRole);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [topics, setTopics] = useState([]);
  const [topicsLoading, setTopicsLoading] = useState(false);
  const [newTopicTitle, setNewTopicTitle] = useState("");
  const [addingTopic, setAddingTopic] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toggleTarget, setToggleTarget] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

// ─── Fetch Data ──────────────────────────────────────────
const fetchData = useCallback(async () => {
  setLoading(true);
  try {
    // ─── HARDCODED FIX: Always use school-overview for now ───
    // This will work for SUPERVISOR, ADMIN, OFFICE_ADMIN, etc.
    // Later we can make this dynamic based on role
    const url = `${API_URL}/syllabus/my-classes`;
    // console.log('📚 Fetching syllabus from:', url);
    
    const response = await fetch(url);
    const data = await response.json();
    // console.log('📚 Data received:', data);
    setClasses(Array.isArray(data) ? data : []);
  } catch (error) {
    console.error("Error fetching syllabus data:", error);
    Alert.alert("Error", "Failed to load syllabus data.");
  } finally {
    setLoading(false);
    setRefreshing(false);
  }
}, [schoolId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  // ─── Open Class ──────────────────────────────────────────
  const openClass = async (cls) => {
    setTopicsLoading(true);
    try {
      if (isTeacher) {
        // ── Teacher: Get or create syllabus ──
        let syllabusId = cls.syllabus_id;

        // Create syllabus if it doesn't exist
        if (!syllabusId) {
          const response = await fetch(`${API_URL}/syllabus`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              class_id: cls.class_id,
              section_id: cls.section_id || null,
              subject_id: cls.subject_id || null,
            }),
          });
          const data = await response.json();
          syllabusId = data.syllabus_id;

          // Update the class in state with the new syllabus_id
          setClasses((prev) =>
            prev.map((c) =>
              c.class_id === cls.class_id &&
              String(c.section_id) === String(cls.section_id) &&
              String(c.subject_id) === String(cls.subject_id)
                ? { ...c, syllabus_id: syllabusId }
                : c
            )
          );
        }

        setSelectedClass({ ...cls, syllabus_id: syllabusId });

        // Fetch topics for the syllabus
        const topicsRes = await fetch(`${API_URL}/syllabus/${syllabusId}/topics`);
        const topicsData = await topicsRes.json();
        setTopics(Array.isArray(topicsData) ? topicsData : []);
      } else {
        // ── Admin/Supervisor: View class syllabi ──
        setSelectedClass(cls);
        const params = new URLSearchParams({
          school_id: schoolId,
          class_id: cls.class_id,
          section_id: cls.section_id || "",
        });
        const response = await fetch(`${API_URL}/syllabus/${syllabusId}/topics`);
        const data = await response.json();
        setTopics(Array.isArray(data) ? data : []);
      }
    } catch (error) {
    //   console.error("Error opening syllabus:", error);
    //   Alert.alert("Error", "Failed to open syllabus.");
    } finally {
      setTopicsLoading(false);
    }
  };

  // ─── Topic CRUD ──────────────────────────────────────────
  const handleAddTopic = async () => {
    if (!newTopicTitle.trim()) {
      Alert.alert("Validation", "Please enter a topic title.");
      return;
    }
    setAddingTopic(true);
    try {
      const response = await fetch(`${API_URL}/syllabus/${selectedClass.syllabus_id}/topics`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTopicTitle.trim() }),
      });
      const data = await response.json();
      setTopics((prev) => [...prev, data]);
      setNewTopicTitle("");
      // Update class progress
      setClasses((prev) =>
        prev.map((c) =>
          c.class_id === selectedClass.class_id &&
          String(c.section_id) === String(selectedClass.section_id) &&
          String(c.subject_id) === String(selectedClass.subject_id)
            ? { ...c, total_topics: (c.total_topics || 0) + 1 }
            : c
        )
      );
    } catch (error) {
      Alert.alert("Error", "Failed to add topic.");
    } finally {
      setAddingTopic(false);
    }
  };

  const handleToggleTopic = async (topic) => {
    try {
      const response = await fetch(`${API_URL}/syllabus/topics/${topic.topic_id}/toggle`, {
        method: "PATCH",
      });
      const data = await response.json();
      setTopics((prev) =>
        prev.map((t) => (t.topic_id === topic.topic_id ? data : t))
      );
      const delta = data.is_completed ? 1 : -1;
      setClasses((prev) =>
        prev.map((c) =>
          c.class_id === selectedClass.class_id &&
          String(c.section_id) === String(selectedClass.section_id) &&
          String(c.subject_id) === String(selectedClass.subject_id)
            ? {
                ...c,
                completed_topics: Math.max(0, (c.completed_topics || 0) + delta),
              }
            : c
        )
      );
    } catch (error) {
      Alert.alert("Error", "Failed to update topic.");
    }
    setToggleTarget(null);
  };

  const handleEditTopic = async () => {
    if (!editTitle.trim()) {
      Alert.alert("Validation", "Topic title cannot be empty.");
      return;
    }
    try {
      const response = await fetch(`${API_URL}/syllabus/topics/${editTarget.topic_id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: editTitle.trim() }),
      });
      const data = await response.json();
      setTopics((prev) =>
        prev.map((t) => (t.topic_id === data.topic_id ? data : t))
      );
      setEditTarget(null);
      setEditTitle("");
      setModalVisible(false);
    } catch (error) {
      Alert.alert("Error", "Failed to update topic.");
    }
  };

  const handleDeleteTopic = async () => {
    if (!deleteTarget) return;
    try {
      await fetch(`${API_URL}/syllabus/topics/${deleteTarget.topic_id}`, {
        method: "DELETE",
      });
      // Refresh topics
      const topicsRes = await fetch(`${API_URL}/syllabus/${selectedClass.syllabus_id}/topics`);
      const topicsData = await topicsRes.json();
      const list = Array.isArray(topicsData) ? topicsData : [];
      setTopics(list);
      const done = list.filter((t) => t.is_completed).length;
      setClasses((prev) =>
        prev.map((c) =>
          c.class_id === selectedClass.class_id &&
          String(c.section_id) === String(selectedClass.section_id) &&
          String(c.subject_id) === String(selectedClass.subject_id)
            ? { ...c, total_topics: list.length, completed_topics: done }
            : c
        )
      );
      setDeleteTarget(null);
    } catch (error) {
      Alert.alert("Error", "Failed to delete topic.");
    }
  };

  // ─── Render Class Card ──────────────────────────────────
  const renderClassCard = ({ item: cls }) => {
    const total = cls.total_topics || 0;
    const done = cls.completed_topics || 0;
    const progress = total > 0 ? Math.round((done / total) * 100) : 0;

    return (
      <TouchableOpacity
        style={styles.classCard}
        onPress={() => openClass(cls)}
        activeOpacity={0.8}
      >
        <View style={styles.classCardHeader}>
          <View style={styles.classCardIcon}>
            <Ionicons name="book-outline" size={22} color="#fff" />
          </View>
          <View style={styles.classCardInfo}>
            <Text style={styles.classCardName}>
              Class {cls.class_name}
              {cls.section_name ? ` – ${cls.section_name}` : ""}
            </Text>
            {cls.subject_name && (
              <Text style={styles.classCardSubject}>{cls.subject_name}</Text>
            )}
          </View>
        </View>

        <View style={styles.classCardProgress}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>
              {done}/{total} topics
            </Text>
            <Text style={styles.progressPercent}>{progress}%</Text>
          </View>
          <ProgressBar progress={progress} />
        </View>
      </TouchableOpacity>
    );
  };

  // ─── Render Topic Item ──────────────────────────────────
  const renderTopicItem = ({ item: topic, index }) => {
    const isCompleted = topic.is_completed;
    return (
      <View style={[styles.topicItem, isCompleted && styles.topicItemCompleted]}>
        <TouchableOpacity
          style={styles.topicToggle}
          onPress={() => {
            if (isCompleted) {
              // If completed, toggle back (mark as incomplete)
              handleToggleTopic(topic);
            } else {
              setToggleTarget(topic);
            }
          }}
        >
          <Ionicons
            name={isCompleted ? "checkmark-circle" : "radio-button-off"}
            size={22}
            color={isCompleted ? "#2E7D60" : "#94A3B8"}
          />
        </TouchableOpacity>

        <Text style={[styles.topicNumber, isCompleted && styles.topicCompleted]}>
          {topic.topic_number}.
        </Text>

        <Text style={[styles.topicTitle, isCompleted && styles.topicCompleted]}>
          {topic.title}
        </Text>

        <View style={styles.topicActions}>
          <TouchableOpacity
            style={styles.topicActionBtn}
            onPress={() => {
              setEditTarget(topic);
              setEditTitle(topic.title);
              setModalVisible(true);
            }}
          >
            <Ionicons name="create-outline" size={18} color="#64748B" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.topicActionBtn}
            onPress={() => setDeleteTarget(topic)}
          >
            <Ionicons name="trash-outline" size={18} color="#C0381A" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ─── Loading ────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#5BB8D4" />
        <Text style={styles.loadingText}>Loading syllabus...</Text>
      </SafeAreaView>
    );
  }

  // ─── If a class is selected, show topics view ───────────
  if (selectedClass) {
    const completedCount = topics.filter((t) => t.is_completed).length;
    const totalCount = topics.length;
    const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          showsVerticalScrollIndicator={false}
        >
          {/* ─── Back Header ──────────────────────────────────── */}
          <View style={styles.backHeader}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => {
                setSelectedClass(null);
                setTopics([]);
              }}
            >
              <Ionicons name="arrow-back" size={24} color="#0C1A22" />
            </TouchableOpacity>
            <View style={styles.backHeaderText}>
              <Text style={styles.backHeaderTitle}>
                Class {selectedClass.class_name}
                {selectedClass.section_name ? ` – ${selectedClass.section_name}` : ""}
              </Text>
              {selectedClass.subject_name && (
                <Text style={styles.backHeaderSub}>{selectedClass.subject_name}</Text>
              )}
            </View>
          </View>

          {/* ─── Progress Card ────────────────────────────────── */}
          <View style={styles.progressCard}>
            <View style={styles.progressCardHeader}>
              <Text style={styles.progressCardTitle}>Syllabus Progress</Text>
              <View style={styles.progressCardStats}>
                <Text style={styles.progressCardCount}>
                  {completedCount}/{totalCount}
                </Text>
                <View style={[styles.progressChip, progress === 100 && styles.progressChipComplete]}>
                  <Text style={[styles.progressChipText, progress === 100 && styles.progressChipTextComplete]}>
                    {progress}%
                  </Text>
                </View>
              </View>
            </View>
            <ProgressBar progress={progress} color="#5BB8D4" />
          </View>

          {/* ─── Topics List ──────────────────────────────────── */}
          {topicsLoading ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" color="#5BB8D4" />
            </View>
          ) : (
            <View style={styles.topicsContainer}>
              {topics.length === 0 ? (
                <View style={styles.emptyTopics}>
                  <Text style={styles.emptyTopicsText}>No topics yet. Add your first topic below.</Text>
                </View>
              ) : (
                <FlatList
                  data={topics}
                  keyExtractor={(item) => String(item.topic_id)}
                  renderItem={renderTopicItem}
                  scrollEnabled={false}
                  ItemSeparatorComponent={() => <View style={styles.topicDivider} />}
                />
              )}

              {/* ─── Add Topic ────────────────────────────────── */}
              <View style={styles.addTopicContainer}>
                <Text style={styles.addTopicNumber}>{topics.length + 1}.</Text>
                <TextInput
                  style={styles.addTopicInput}
                  placeholder="Add new topic…"
                  placeholderTextColor="#94A3B8"
                  value={newTopicTitle}
                  onChangeText={setNewTopicTitle}
                  returnKeyType="send"
                  onSubmitEditing={handleAddTopic}
                />
                <TouchableOpacity
                  style={[styles.addTopicButton, (!newTopicTitle.trim() || addingTopic) && styles.addTopicButtonDisabled]}
                  onPress={handleAddTopic}
                  disabled={!newTopicTitle.trim() || addingTopic}
                >
                  {addingTopic ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.addTopicButtonText}>Add</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}

          <View style={{ height: 20 }} />
        </ScrollView>

        {/* ─── Edit Modal ────────────────────────────────────── */}
        <Modal visible={modalVisible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Edit Topic</Text>
              <TextInput
                style={styles.modalInput}
                value={editTitle}
                onChangeText={setEditTitle}
                placeholder="Topic Title"
                placeholderTextColor="#94A3B8"
                returnKeyType="done"
                onSubmitEditing={handleEditTopic}
              />
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalCancelButton]}
                  onPress={() => {
                    setModalVisible(false);
                    setEditTarget(null);
                    setEditTitle("");
                  }}
                >
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalSaveButton]}
                  onPress={handleEditTopic}
                >
                  <Text style={styles.modalSaveText}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* ─── Toggle Confirm Modal ──────────────────────────── */}
        <Modal visible={!!toggleTarget} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Confirm Completion</Text>
              <Text style={styles.modalMessage}>
                Mark <Text style={{ fontWeight: "700" }}>"{toggleTarget?.title}"</Text> as completed?
              </Text>
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalCancelButton]}
                  onPress={() => setToggleTarget(null)}
                >
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalConfirmButton]}
                  onPress={() => handleToggleTopic(toggleTarget)}
                >
                  <Text style={styles.modalSaveText}>Confirm</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* ─── Delete Confirm Modal ──────────────────────────── */}
        <Modal visible={!!deleteTarget} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Delete Topic</Text>
              <Text style={styles.modalMessage}>
                Delete <Text style={{ fontWeight: "700" }}>"{deleteTarget?.title}"</Text>? This cannot be undone.
              </Text>
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalCancelButton]}
                  onPress={() => setDeleteTarget(null)}
                >
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalDeleteButton]}
                  onPress={handleDeleteTopic}
                >
                  <Text style={styles.modalDeleteText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }

  // ─── Main Class List ──────────────────────────────────────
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
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#0C1A22" />
          </TouchableOpacity>
          <View style={styles.headerIcon}>
            <Ionicons name="book-outline" size={20} color="#fff" />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Syllabus Tracker</Text>
            <Text style={styles.headerSub}>
              {isTeacher ? "Select a class to manage its syllabus" : "Select a class to view syllabus progress"}
            </Text>
          </View>
        </View>

        {/* ─── Class Grid ────────────────────────────────────── */}
        {classes.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="book-outline" size={48} color="#C2E8F2" />
            <Text style={styles.emptyTitle}>
              {isTeacher ? "No classes assigned" : "No class data available"}
            </Text>
            <Text style={styles.emptySub}>
              {isTeacher
                ? "You haven't been assigned to any classes yet."
                : "Assistant Teachers must be assigned to classes in the timetable."}
            </Text>
          </View>
        ) : (
          <View style={styles.classGrid}>
            {classes.map((cls, index) => {
              const total = cls.total_topics || 0;
              const done = cls.completed_topics || 0;
              const progress = total > 0 ? Math.round((done / total) * 100) : 0;
              // Use a unique key: class_id + section_id + subject_id
              const key = `${cls.class_id}_${cls.section_id || ""}_${cls.subject_id || ""}`;

              return (
                <TouchableOpacity
                  key={key}
                  style={styles.classCard}
                  onPress={() => openClass(cls)}
                  activeOpacity={0.8}
                >
                  <View style={styles.classCardHeader}>
                    <View style={styles.classCardIcon}>
                      <Ionicons name="book-outline" size={22} color="#fff" />
                    </View>
                    <View style={styles.classCardInfo}>
                      <Text style={styles.classCardName}>
                        Class {cls.class_name}
                        {cls.section_name ? ` – ${cls.section_name}` : ""}
                      </Text>
                      {cls.subject_name && (
                        <Text style={styles.classCardSubject}>{cls.subject_name}</Text>
                      )}
                    </View>
                  </View>

                  <View style={styles.classCardProgress}>
                    <View style={styles.progressHeader}>
                      <Text style={styles.progressLabel}>
                        {done}/{total} topics
                      </Text>
                      <Text style={styles.progressPercent}>{progress}%</Text>
                    </View>
                    <ProgressBar progress={progress} />
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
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
    marginTop: 2,
  },

  // ─── Back Header (Topics View) ──────────────────────────
  backHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  backHeaderText: {
    flex: 1,
  },
  backHeaderTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
  },
  backHeaderSub: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },

  // ─── Empty State ──────────────────────────────────────────
  emptyState: {
    paddingVertical: 60,
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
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
    textAlign: "center",
    marginTop: 4,
    paddingHorizontal: 30,
  },

  // ─── Class Grid ──────────────────────────────────────────
  classGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  classCard: {
    width: isTablet ? "30%" : "48%",
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  classCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  classCardIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: "#0C1A22",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  classCardInfo: {
    flex: 1,
  },
  classCardName: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0C1A22",
    lineHeight: 17,
  },
  classCardSubject: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 1,
  },

  classCardProgress: {
    width: "100%",
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  progressLabel: {
    fontSize: 11,
    color: "#64748B",
  },
  progressPercent: {
    fontSize: 11,
    fontWeight: "700",
    color: "#0C1A22",
  },
  progressBarContainer: {
    height: 5,
    borderRadius: 3,
    backgroundColor: "rgba(91,184,212,0.15)",
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 3,
  },

  // ─── Progress Card (Topics View) ────────────────────────
  progressCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  progressCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  progressCardTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0C1A22",
  },
  progressCardStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  progressCardCount: {
    fontSize: 12,
    color: "#64748B",
  },
  progressChip: {
    backgroundColor: "rgba(91,184,212,0.12)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  progressChipComplete: {
    backgroundColor: "rgba(26,74,58,0.12)",
  },
  progressChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#1B3A50",
  },
  progressChipTextComplete: {
    color: "#1A4A3A",
  },

  // ─── Topics Container ────────────────────────────────────
  topicsContainer: {
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 4,
    paddingVertical: 4,
    marginBottom: 16,
  },
  topicItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  topicItemCompleted: {
    backgroundColor: "rgba(26,74,58,0.03)",
  },
  topicDivider: {
    height: 1,
    backgroundColor: "#F1F5F9",
    marginHorizontal: 8,
  },
  topicToggle: {
    padding: 4,
    marginRight: 4,
  },
  topicNumber: {
    fontSize: 12,
    fontWeight: "600",
    color: "#94A3B8",
    minWidth: 22,
    textAlign: "right",
    marginRight: 6,
  },
  topicTitle: {
    flex: 1,
    fontSize: 14,
    color: "#0C1A22",
  },
  topicCompleted: {
    textDecorationLine: "line-through",
    opacity: 0.6,
  },
  topicActions: {
    flexDirection: "row",
    gap: 4,
  },
  topicActionBtn: {
    padding: 4,
  },

  // ─── Add Topic ────────────────────────────────────────────
  addTopicContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    marginTop: 4,
  },
  addTopicNumber: {
    fontSize: 12,
    fontWeight: "600",
    color: "#94A3B8",
    minWidth: 22,
    textAlign: "right",
    marginRight: 6,
  },
  addTopicInput: {
    flex: 1,
    fontSize: 14,
    color: "#0C1A22",
    paddingVertical: 4,
    paddingHorizontal: 0,
  },
  addTopicButton: {
    backgroundColor: "#0C1A22",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    marginLeft: 8,
  },
  addTopicButtonDisabled: {
    opacity: 0.5,
  },
  addTopicButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 13,
  },

  emptyTopics: {
    paddingVertical: 24,
    alignItems: "center",
  },
  emptyTopicsText: {
    fontSize: 14,
    color: "#94A3B8",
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
    width: width - 40,
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 12,
    textAlign: "center",
  },
  modalMessage: {
    fontSize: 14,
    color: "#475569",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 16,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: "#0C1A22",
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  modalButton: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 8,
    minWidth: 80,
    alignItems: "center",
  },
  modalCancelButton: {
    backgroundColor: "#F1F5F9",
  },
  modalCancelText: {
    color: "#475569",
    fontWeight: "600",
  },
  modalSaveButton: {
    backgroundColor: "#0C1A22",
  },
  modalSaveText: {
    color: "#fff",
    fontWeight: "600",
  },
  modalConfirmButton: {
    backgroundColor: "#0C1A22",
  },
  modalDeleteButton: {
    backgroundColor: "#C0381A",
  },
  modalDeleteText: {
    color: "#fff",
    fontWeight: "600",
  },
});
