// screens/SyllabusTrackerScreen.js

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
//   ScrollView,
//   Dimensions,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import {SafeAreaView} from "react-native-safe-area-context"
// import {API_URL} from "@env"

// const { width } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// // ─── Helper Components ────────────────────────────────────
// const ProgressBar = ({ progress, height = 6, color = "#5BB8D4", bgColor = "rgba(91,184,212,0.15)" }) => (
//   <View style={[styles.progressBarContainer, { height, backgroundColor: bgColor }]}>
//     <View style={[styles.progressBarFill, { width: `${Math.min(progress, 100)}%`, backgroundColor: color }]} />
//   </View>
// );

// const EmptyState = ({ title, description, icon }) => (
//   <View style={styles.emptyState}>
//     {icon && <Ionicons name={icon} size={48} color="#CBD5E1" />}
//     <Text style={styles.emptyTitle}>{title}</Text>
//     <Text style={styles.emptySub}>{description}</Text>
//   </View>
// );

// // ─── Main Component ──────────────────────────────────────
// export default function SyllabusTrackerScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || null;
//   // Assume user role: we'll use a prop or context later; for now we'll use a state to toggle.
//   // In a real app, get from AuthContext.
//   const [isTeacher, setIsTeacher] = useState(true); // set to false for admin view
//   const [canEdit, setCanEdit] = useState(true);
//   const [canDelete, setCanDelete] = useState(true);

//   // ─── State ──────────────────────────────────────────────
//   const [classes, setClasses] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [selectedClass, setSelectedClass] = useState(null); // { class_id, section_id, subject_id, syllabus_id, ... }
//   const [topics, setTopics] = useState([]);
//   const [classSyllabi, setClassSyllabi] = useState([]);
//   const [topicsLoading, setTopicsLoading] = useState(false);
//   const [newTopicTitle, setNewTopicTitle] = useState("");
//   const [addingTopic, setAddingTopic] = useState(false);

//   // Modal states
//   const [editModalVisible, setEditModalVisible] = useState(false);
//   const [editTarget, setEditTarget] = useState(null);
//   const [editTitle, setEditTitle] = useState("");
//   const [deleteModalVisible, setDeleteModalVisible] = useState(false);
//   const [deleteTarget, setDeleteTarget] = useState(null);
//   const [toggleModalVisible, setToggleModalVisible] = useState(false);
//   const [toggleTarget, setToggleTarget] = useState(null);

//   // ─── Fetch Functions ────────────────────────────────────
//   const fetchClasses = useCallback(async () => {
//     setLoading(true);
//     try {
//       let url;
//       if (isTeacher) {
//         url = `${API_URL}/syllabus/my-classes`;
//       } else {
//         url = `${API_URL}/syllabus/school-overview?school_id=${schoolId}`;
//       }
//       const response = await fetch(url);
//       const data = await response.json();
//       setClasses(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load classes.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [isTeacher, schoolId]);

//   useEffect(() => {
//     fetchClasses();
//   }, [fetchClasses]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchClasses();
//   };

//   // ─── Open Class (Topics view) ──────────────────────────
//   const openClass = async (cls) => {
//     setTopicsLoading(true);
//     try {
//       if (isTeacher) {
//         let syllabusId = cls.syllabus_id;
//         if (!syllabusId) {
//           // Create syllabus if not exists
//           const payload = {
//             class_id: cls.class_id,
//             section_id: cls.section_id || null,
//             subject_id: cls.subject_id || null,
//           };
//           const response = await fetch(`${API_URL}/syllabus`, {
//             method: "POST",
//             headers: { "Content-Type": "application/json" },
//             body: JSON.stringify(payload),
//           });
//           const data = await response.json();
//           syllabusId = data.syllabus_id;
//           // Update the class list with new syllabus_id
//           setClasses(prev =>
//             prev.map(c =>
//               c.class_id === cls.class_id &&
//               String(c.section_id) === String(cls.section_id) &&
//               String(c.subject_id) === String(cls.subject_id)
//                 ? { ...c, syllabus_id: syllabusId }
//                 : c
//             )
//           );
//         }
//         setSelectedClass({ ...cls, syllabus_id: syllabusId });
//         const topicsRes = await fetch(`${API_URL}/syllabus/${syllabusId}/topics`);
//         const topicsData = await topicsRes.json();
//         setTopics(Array.isArray(topicsData) ? topicsData : []);
//       } else {
//         // Admin view: fetch class syllabi
//         setSelectedClass(cls);
//         const url = `${API_URL}/syllabus/school-class?school_id=${schoolId}&class_id=${cls.class_id}&section_id=${cls.section_id || ''}`;
//         const response = await fetch(url);
//         const data = await response.json();
//         setClassSyllabi(Array.isArray(data) ? data : []);
//       }
//     } catch (error) {
//       Alert.alert("Error", "Failed to open syllabus.");
//     } finally {
//       setTopicsLoading(false);
//     }
//   };

//   // ─── Add Topic ──────────────────────────────────────────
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
//       setTopics(prev => [...prev, data]);
//       setNewTopicTitle("");
//       // Update class list
//       setClasses(prev =>
//         prev.map(c =>
//           c.class_id === selectedClass.class_id &&
//           String(c.section_id) === String(selectedClass.section_id) &&
//           String(c.subject_id) === String(selectedClass.subject_id)
//             ? { ...c, total_topics: (c.total_topics || 0) + 1 }
//             : c
//         )
//       );
//       Alert.alert("Success", "Topic added.");
//     } catch (error) {
//       Alert.alert("Error", "Failed to add topic.");
//     } finally {
//       setAddingTopic(false);
//     }
//   };

//   // ─── Toggle Topic Completion ────────────────────────────
//   const performToggle = async (topic) => {
//     try {
//       const response = await fetch(`${API_URL}/syllabus/topics/${topic.topic_id}/toggle`, {
//         method: "PATCH",
//       });
//       const data = await response.json();
//       setTopics(prev =>
//         prev.map(t => (t.topic_id === topic.topic_id ? data : t))
//       );
//       // Update class progress
//       const delta = data.is_completed ? 1 : -1;
//       setClasses(prev =>
//         prev.map(c =>
//           c.class_id === selectedClass.class_id &&
//           String(c.section_id) === String(selectedClass.section_id) &&
//           String(c.subject_id) === String(selectedClass.subject_id)
//             ? { ...c, completed_topics: Math.max(0, (c.completed_topics || 0) + delta) }
//             : c
//         )
//       );
//     } catch (error) {
//       Alert.alert("Error", "Failed to update topic.");
//     }
//   };

//   const handleToggle = (topic) => {
//     if (topic.is_completed && !canEdit) {
//       Alert.alert("Permission", "You do not have permission to unmark completed topics.");
//       return;
//     }
//     if (topic.is_completed) {
//       performToggle(topic);
//       return;
//     }
//     setToggleTarget(topic);
//     setToggleModalVisible(true);
//   };

//   const confirmToggle = async () => {
//     if (toggleTarget) {
//       await performToggle(toggleTarget);
//       setToggleTarget(null);
//       setToggleModalVisible(false);
//     }
//   };

//   // ─── Edit Topic ──────────────────────────────────────────
//   const openEditModal = (topic) => {
//     setEditTarget(topic);
//     setEditTitle(topic.title);
//     setEditModalVisible(true);
//   };

//   const saveEdit = async () => {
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
//       setTopics(prev =>
//         prev.map(t => (t.topic_id === data.topic_id ? data : t))
//       );
//       Alert.alert("Success", "Topic updated.");
//       setEditModalVisible(false);
//       setEditTarget(null);
//     } catch (error) {
//       Alert.alert("Error", "Failed to update topic.");
//     }
//   };

//   // ─── Delete Topic ────────────────────────────────────────
//   const confirmDelete = async () => {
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
//       const done = list.filter(t => t.is_completed).length;
//       setClasses(prev =>
//         prev.map(c =>
//           c.class_id === selectedClass.class_id &&
//           String(c.section_id) === String(selectedClass.section_id) &&
//           String(c.subject_id) === String(selectedClass.subject_id)
//             ? { ...c, total_topics: list.length, completed_topics: done }
//             : c
//         )
//       );
//       Alert.alert("Success", "Topic deleted.");
//       setDeleteModalVisible(false);
//       setDeleteTarget(null);
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete topic.");
//     }
//   };

//   // ─── Compute progress ───────────────────────────────────
//   const completedCount = topics.filter(t => t.is_completed).length;
//   const totalCount = topics.length;
//   const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

//   const getProgress = (done, total) => total > 0 ? Math.round((done / total) * 100) : 0;

//   // ─── Render Admin Overview ──────────────────────────────
//   const renderAdminOverview = () => {
//     if (loading) {
//       return (
//         <View style={styles.center}>
//           <ActivityIndicator size="large" color="#5BB8D4" />
//           <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading classes...</Text>
//         </View>
//       );
//     }

//     if (!schoolId) {
//       return (
//         <EmptyState
//           title="Open a school to view syllabus progress"
//           description="Select a school from the dashboard, then open Syllabus Tracker."
//           icon="book-outline"
//         />
//       );
//     }

//     if (classes.length === 0) {
//       return (
//         <EmptyState
//           title="No class data available"
//           description="Assistant Teachers must be assigned to classes in the timetable or subject assignments."
//           icon="people-outline"
//         />
//       );
//     }

//     return (
//       <FlatList
//         data={classes}
//         keyExtractor={(item, index) => `${item.class_id}_${item.section_id || ''}_${index}`}
//         renderItem={({ item: cls }) => {
//           const total = cls.total_topics || 0;
//           const done = cls.completed_topics || 0;
//           const progress = getProgress(done, total);
//           return (
//             <TouchableOpacity style={styles.card} onPress={() => openClass(cls)} activeOpacity={0.8}>
//               <View style={styles.cardIcon}>
//                 <Ionicons name="book" size={22} color="#fff" />
//               </View>
//               <Text style={styles.cardTitle}>
//                 Class {cls.class_name}{cls.section_name ? ` – ${cls.section_name}` : ""}
//               </Text>
//               <Text style={styles.cardSub}>
//                 {cls.teacher_count ? `${cls.teacher_count} Assistant Teacher${cls.teacher_count !== 1 ? 's' : ''}` : "No Assistant Teachers"}
//               </Text>
//               <Text style={styles.cardTap}>Tap to view progress</Text>
//             </TouchableOpacity>
//           );
//         }}
//         numColumns={2}
//         contentContainerStyle={styles.gridContent}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         columnWrapperStyle={styles.columnWrapper}
//         showsVerticalScrollIndicator={false}
//       />
//     );
//   };

//   // ─── Render Admin Detail View ───────────────────────────
//   const renderAdminDetail = () => {
//     const classTitle = `Class ${selectedClass.class_name}${selectedClass.section_name ? ` – ${selectedClass.section_name}` : ""}`;

//     if (topicsLoading) {
//       return (
//         <View style={styles.center}>
//           <ActivityIndicator size="large" color="#5BB8D4" />
//           <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading syllabus...</Text>
//         </View>
//       );
//     }

//     if (classSyllabi.length === 0) {
//       return (
//         <EmptyState
//           title="No Assistant Teacher syllabus found"
//           description="There are no assigned Assistant Teachers with a syllabus for this class yet."
//           icon="people-outline"
//         />
//       );
//     }

//     return (
//       <FlatList
//         data={classSyllabi}
//         keyExtractor={(item, index) => `${item.syllabus_id || index}`}
//         renderItem={({ item: syll }) => {
//           const done = syll.completed_topics || 0;
//           const total = syll.total_topics || 0;
//           const progress = getProgress(done, total);
//           return (
//             <View style={styles.syllabusCard}>
//               <View style={styles.syllabusHeader}>
//                 <Text style={styles.syllabusProgress}>{progress}%</Text>
//               </View>
//               <Text style={styles.syllabusTeacher}>{syll.teacher_name}</Text>
//               <Text style={styles.syllabusSubject}>{syll.subject_name || "Untitled subject"}</Text>
//               <ProgressBar progress={progress} />
//               <Text style={styles.syllabusCount}>{done} / {total} completed</Text>
//               <View style={styles.syllabusTopics}>
//                 {syll.topics && syll.topics.length > 0 ? (
//                   syll.topics.slice(0, 3).map((topic) => (
//                     <View key={topic.topic_id} style={styles.topicRow}>
//                       <Ionicons
//                         name={topic.is_completed ? "checkmark-circle" : "radio-button-off"}
//                         size={16}
//                         color={topic.is_completed ? "#5BB8D4" : "#94A3B8"}
//                       />
//                       <Text style={[styles.topicText, topic.is_completed && styles.topicCompleted]}>
//                         {topic.topic_number}. {topic.title}
//                       </Text>
//                     </View>
//                   ))
//                 ) : (
//                   <Text style={styles.noTopicsText}>No topics added yet.</Text>
//                 )}
//                 {syll.topics && syll.topics.length > 3 && (
//                   <Text style={styles.moreTopics}>+{syll.topics.length - 3} more</Text>
//                 )}
//               </View>
//             </View>
//           );
//         }}
//         numColumns={2}
//         contentContainerStyle={styles.gridContent}
//         columnWrapperStyle={styles.columnWrapper}
//         showsVerticalScrollIndicator={false}
//       />
//     );
//   };

//   // ─── Render Teacher Classes ─────────────────────────────
//   const renderTeacherClasses = () => {
//     if (loading) {
//       return (
//         <View style={styles.center}>
//           <ActivityIndicator size="large" color="#5BB8D4" />
//           <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading classes...</Text>
//         </View>
//       );
//     }

//     if (classes.length === 0) {
//       return (
//         <EmptyState
//           title="No classes assigned"
//           description="You haven't been assigned to any classes yet."
//           icon="book-outline"
//         />
//       );
//     }

//     return (
//       <FlatList
//         data={classes}
//         keyExtractor={(item, index) => `${item.class_id}_${item.section_id}_${item.subject_id}_${index}`}
//         renderItem={({ item: cls }) => {
//           const total = cls.total_topics || 0;
//           const done = cls.completed_topics || 0;
//           const progress = getProgress(done, total);
//           return (
//             <TouchableOpacity style={styles.teacherClassCard} onPress={() => openClass(cls)} activeOpacity={0.8}>
//               <View style={styles.cardIcon}>
//                 <Ionicons name="book" size={22} color="#fff" />
//               </View>
//               <Text style={styles.cardTitle}>
//                 Class {cls.class_name}{cls.section_name ? ` – ${cls.section_name}` : ""}
//               </Text>
//               {cls.subject_name && (
//                 <Text style={styles.cardSub}>{cls.subject_name}</Text>
//               )}
//               <View style={styles.progressWrapper}>
//                 <Text style={styles.progressText}>{done}/{total} topics</Text>
//                 <Text style={styles.progressPercent}>{progress}%</Text>
//               </View>
//               <ProgressBar progress={progress} color={progress === 100 ? "#1A4A3A" : "#5BB8D4"} />
//             </TouchableOpacity>
//           );
//         }}
//         numColumns={2}
//         contentContainerStyle={styles.gridContent}
//         columnWrapperStyle={styles.columnWrapper}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         showsVerticalScrollIndicator={false}
//       />
//     );
//   };

//   // ─── Render Topics View ──────────────────────────────────
//   const renderTopicsView = () => {
//     return (
//       <View style={styles.topicsContainer}>
//         {/* Progress Card */}
//         <View style={styles.progressCard}>
//           <View style={styles.progressHeader}>
//             <Text style={styles.progressTitle}>Syllabus Progress</Text>
//             <View style={styles.progressStats}>
//               <Text style={styles.progressStatsText}>{completedCount}/{totalCount}</Text>
//               <View style={styles.progressChip}>
//                 <Text style={styles.progressChipText}>{progressPct}%</Text>
//               </View>
//             </View>
//           </View>
//           <ProgressBar progress={progressPct} height={10} color={progressPct === 100 ? "#1A4A3A" : "#5BB8D4"} />
//         </View>

//         {/* Topics List */}
//         <View style={styles.topicsList}>
//           {topicsLoading ? (
//             <View style={styles.center}>
//               <ActivityIndicator size="large" color="#5BB8D4" />
//             </View>
//           ) : topics.length === 0 ? (
//             <View style={styles.emptyTopics}>
//               <Text style={styles.emptyTopicsText}>No topics yet. Add your first topic below.</Text>
//             </View>
//           ) : (
//             topics.map((topic, idx) => (
//               <View key={topic.topic_id} style={[styles.topicItem, topic.is_completed && styles.topicItemCompleted]}>
//                 <TouchableOpacity
//                   style={styles.toggleButton}
//                   onPress={() => handleToggle(topic)}
//                   disabled={topic.is_completed && !canEdit}
//                 >
//                   <Ionicons
//                     name={topic.is_completed ? "checkmark-circle" : "radio-button-off"}
//                     size={22}
//                     color={topic.is_completed ? "#1A4A3A" : "#94A3B8"}
//                   />
//                 </TouchableOpacity>
//                 <Text style={styles.topicNumber}>{topic.topic_number}.</Text>
//                 <Text style={[styles.topicTitle, topic.is_completed && styles.topicCompleted]}>
//                   {topic.title}
//                 </Text>
//                 <View style={styles.topicActions}>
//                   {canEdit && (
//                     <TouchableOpacity style={styles.actionIcon} onPress={() => openEditModal(topic)}>
//                       <Ionicons name="create" size={18} color="#64748B" />
//                     </TouchableOpacity>
//                   )}
//                   {canDelete && (
//                     <TouchableOpacity style={styles.actionIcon} onPress={() => {
//                       setDeleteTarget(topic);
//                       setDeleteModalVisible(true);
//                     }}>
//                       <Ionicons name="trash" size={18} color="#C0381A" />
//                     </TouchableOpacity>
//                   )}
//                 </View>
//               </View>
//             ))
//           )}
//         </View>

//         {/* Add Topic */}
//         <View style={styles.addTopicContainer}>
//           <Text style={styles.addTopicNumber}>{topics.length + 1}.</Text>
//           <TextInput
//             style={styles.addTopicInput}
//             placeholder="Add new topic…"
//             value={newTopicTitle}
//             onChangeText={setNewTopicTitle}
//             onSubmitEditing={handleAddTopic}
//             placeholderTextColor="#94A3B8"
//           />
//           <TouchableOpacity
//             style={[styles.addButton, (!newTopicTitle.trim() || addingTopic) && styles.addButtonDisabled]}
//             onPress={handleAddTopic}
//             disabled={!newTopicTitle.trim() || addingTopic}
//           >
//             {addingTopic ? (
//               <ActivityIndicator size="small" color="#fff" />
//             ) : (
//               <Text style={styles.addButtonText}>Add</Text>
//             )}
//           </TouchableOpacity>
//         </View>
//       </View>
//     );
//   };

//   // ─── Main Render ─────────────────────────────────────────
//   const renderContent = () => {
//     if (selectedClass) {
//       if (!isTeacher) {
//         // Admin detail view
//         return renderAdminDetail();
//       } else {
//         // Teacher topics view
//         return renderTopicsView();
//       }
//     }

//     if (!isTeacher) {
//       return renderAdminOverview();
//     } else {
//       return renderTeacherClasses();
//     }
//   };

//   const getHeaderTitle = () => {
//     if (selectedClass) {
//       return `Class ${selectedClass.class_name}${selectedClass.section_name ? ` – ${selectedClass.section_name}` : ""}`;
//     }
//     return "Syllabus Tracker";
//   };

//   const getHeaderSub = () => {
//     if (selectedClass) {
//       return selectedClass.subject_name ? selectedClass.subject_name : "Manage topics";
//     }
//     return isTeacher ? "Select a class to manage its syllabus" : "Select a class to view Assistant Teacher syllabus progress";
//   };

//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.header}>
//         <TouchableOpacity
//           onPress={() => {
//             if (selectedClass) {
//               setSelectedClass(null);
//               setTopics([]);
//               setClassSyllabi([]);
//             } else {
//               navigation.goBack();
//             }
//           }}
//           style={styles.backButton}
//         >
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity>
//         <View style={styles.headerIcon}>
//           <Ionicons name="book" size={22} color="#fff" />
//         </View>
//         <View>
//           <Text style={styles.headerTitle}>{getHeaderTitle()}</Text>
//           <Text style={styles.headerSub}>{getHeaderSub()}</Text>
//         </View>
//       </View>

//       <View style={styles.content}>
//         {renderContent()}
//       </View>

//       {/* ─── Edit Modal ────────────────────────────────────── */}
//       <Modal visible={editModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Edit Topic</Text>
//             <TextInput
//               style={styles.modalInput}
//               placeholder="Topic Title"
//               value={editTitle}
//               onChangeText={setEditTitle}
//               onSubmitEditing={saveEdit}
//               placeholderTextColor="#94A3B8"
//             />
//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => {
//                   setEditModalVisible(false);
//                   setEditTarget(null);
//                 }}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.saveButton]}
//                 onPress={saveEdit}
//               >
//                 <Text style={styles.saveButtonText}>Save</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Toggle Confirm Modal ────────────────────────── */}
//       <Modal visible={toggleModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Confirm Completion</Text>
//             <Text style={styles.modalMessage}>
//               Mark <Text style={{ fontWeight: "700" }}>"{toggleTarget?.title}"</Text> as completed?
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => {
//                   setToggleModalVisible(false);
//                   setToggleTarget(null);
//                 }}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.confirmButton]}
//                 onPress={confirmToggle}
//               >
//                 <Text style={styles.saveButtonText}>Confirm</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Delete Confirm Modal ────────────────────────── */}
//       <Modal visible={deleteModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Delete Topic</Text>
//             <Text style={styles.modalMessage}>
//               Delete <Text style={{ fontWeight: "700" }}>"{deleteTarget?.title}"</Text>? This cannot be undone.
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
//     fontSize: 18,
//     fontWeight: "800",
//     color: "#0C1A22",
//   },
//   headerSub: {
//     fontSize: 12,
//     color: "#64748B",
//     marginTop: 2,
//   },
//   content: {
//     flex: 1,
//     padding: 16,
//   },
//   center: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   // Grid
//   gridContent: {
//     paddingBottom: 20,
//   },
//   columnWrapper: {
//     justifyContent: "space-between",
//   },
//   // Cards
//   card: {
//     width: (width - 48) / 2,
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     alignItems: "flex-start",
//   },
//   cardIcon: {
//     width: 36,
//     height: 36,
//     borderRadius: 10,
//     backgroundColor: "#0C1A22",
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: 10,
//   },
//   cardTitle: {
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 2,
//   },
//   cardSub: {
//     fontSize: 12,
//     color: "#64748B",
//     marginBottom: 6,
//   },
//   cardTap: {
//     fontSize: 11,
//     color: "#94A3B8",
//     marginTop: 4,
//   },
//   teacherClassCard: {
//     width: (width - 48) / 2,
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     alignItems: "flex-start",
//   },
//   // Syllabus cards (admin detail)
//   syllabusCard: {
//     width: (width - 48) / 2,
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   syllabusHeader: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     marginBottom: 4,
//   },
//   syllabusProgress: {
//     fontSize: 14,
//     fontWeight: "800",
//     color: "#0C1A22",
//   },
//   syllabusTeacher: {
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   syllabusSubject: {
//     fontSize: 12,
//     color: "#64748B",
//     marginBottom: 6,
//   },
//   syllabusCount: {
//     fontSize: 11,
//     color: "#64748B",
//     marginTop: 4,
//   },
//   syllabusTopics: {
//     marginTop: 8,
//   },
//   topicRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 6,
//     paddingVertical: 4,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//   },
//   topicText: {
//     fontSize: 12,
//     color: "#0C1A22",
//     flex: 1,
//   },
//   topicCompleted: {
//     textDecorationLine: "line-through",
//     color: "#94A3B8",
//   },
//   noTopicsText: {
//     fontSize: 12,
//     color: "#94A3B8",
//   },
//   moreTopics: {
//     fontSize: 11,
//     color: "#94A3B8",
//     marginTop: 4,
//   },
//   // Progress
//   progressWrapper: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     width: "100%",
//     marginTop: 4,
//     marginBottom: 4,
//   },
//   progressText: {
//     fontSize: 11,
//     color: "#64748B",
//   },
//   progressPercent: {
//     fontSize: 11,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   progressBarContainer: {
//     borderRadius: 4,
//     overflow: "hidden",
//     width: "100%",
//   },
//   progressBarFill: {
//     height: "100%",
//     borderRadius: 4,
//   },
//   // Topics view
//   topicsContainer: {
//     flex: 1,
//   },
//   progressCard: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   progressHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 8,
//   },
//   progressTitle: {
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   progressStats: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 8,
//   },
//   progressStatsText: {
//     fontSize: 12,
//     color: "#64748B",
//   },
//   progressChip: {
//     backgroundColor: "rgba(91,184,212,0.12)",
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     borderRadius: 12,
//   },
//   progressChipText: {
//     fontSize: 12,
//     fontWeight: "700",
//     color: "#1B3A50",
//   },
//   topicsList: {
//     flex: 1,
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     marginBottom: 16,
//   },
//   emptyTopics: {
//     padding: 20,
//     alignItems: "center",
//   },
//   emptyTopicsText: {
//     color: "#94A3B8",
//     fontSize: 14,
//   },
//   topicItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//   },
//   topicItemCompleted: {
//     backgroundColor: "rgba(26,74,58,0.03)",
//   },
//   toggleButton: {
//     marginRight: 8,
//   },
//   topicNumber: {
//     fontSize: 12,
//     fontWeight: "700",
//     color: "#94A3B8",
//     minWidth: 24,
//     textAlign: "right",
//     marginRight: 8,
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
//   actionIcon: {
//     padding: 4,
//   },
//   addTopicContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     marginBottom: 16,
//   },
//   addTopicNumber: {
//     fontSize: 12,
//     fontWeight: "700",
//     color: "#94A3B8",
//     minWidth: 24,
//     textAlign: "right",
//     marginRight: 8,
//   },
//   addTopicInput: {
//     flex: 1,
//     fontSize: 14,
//     color: "#0C1A22",
//     paddingVertical: 4,
//   },
//   addButton: {
//     backgroundColor: "#0C1A22",
//     paddingHorizontal: 16,
//     paddingVertical: 6,
//     borderRadius: 8,
//   },
//   addButtonDisabled: {
//     opacity: 0.5,
//   },
//   addButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//     fontSize: 14,
//   },
//   // Empty state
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
//   // Modals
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
//     padding: 20,
//     width: width - 48,
//     maxWidth: 400,
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//     textAlign: "center",
//     marginBottom: 12,
//   },
//   modalMessage: {
//     fontSize: 15,
//     color: "#475569",
//     textAlign: "center",
//     marginBottom: 16,
//     lineHeight: 22,
//   },
//   modalInput: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 14,
//     backgroundColor: "#F8FAFC",
//     color: "#0C1A22",
//     marginBottom: 16,
//   },
//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 10,
//   },
//   modalButton: {
//     paddingHorizontal: 18,
//     paddingVertical: 8,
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
//   saveButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   confirmButton: {
//     backgroundColor: "#0C1A22",
//   },
//   deleteButton: {
//     backgroundColor: "#C0381A",
//   },
//   deleteButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
// });


// ===============


// screens/SyllabusTrackerScreen.js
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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "@env";
import { AuthContext } from "../../context/AuthContext";

const { width } = Dimensions.get("window");

// ─── Helper Components ────────────────────────────────────
const ProgressBar = ({ progress, height = 6, color = "#5BB8D4", bgColor = "rgba(91,184,212,0.15)" }) => (
  <View style={[styles.progressBarContainer, { height, backgroundColor: bgColor }]}>
    <View style={[styles.progressBarFill, { width: `${Math.min(progress, 100)}%`, backgroundColor: color }]} />
  </View>
);

const EmptyState = ({ title, description, icon }) => (
  <View style={styles.emptyState}>
    {icon && <Ionicons name={icon} size={48} color="#CBD5E1" />}
    <Text style={styles.emptyTitle}>{title}</Text>
    <Text style={styles.emptySub}>{description}</Text>
  </View>
);

// ─── Main Component ──────────────────────────────────────
export default function SyllabusTrackerScreen({ navigation, route }) {
  const { userData } = useContext(AuthContext);
  const schoolId = route.params?.schoolId || route.params?.params?.schoolId || null;
  
  // ─── Role Detection ─────────────────────────────────────
  const isTeacher = userData?.role === "TEACHER";
  const canEdit = true; // Based on permissions
  const canDelete = true;

  // ─── State ──────────────────────────────────────────────
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);
  const [topics, setTopics] = useState([]);
  const [classSyllabi, setClassSyllabi] = useState([]);
  const [topicsLoading, setTopicsLoading] = useState(false);
  const [newTopicTitle, setNewTopicTitle] = useState("");
  const [addingTopic, setAddingTopic] = useState(false);

  // Modal states
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toggleModalVisible, setToggleModalVisible] = useState(false);
  const [toggleTarget, setToggleTarget] = useState(null);

  // ─── Fetch Functions ────────────────────────────────────
  const fetchClasses = useCallback(async () => {
    setLoading(true);
    try {
      let url;
      if (isTeacher) {
        url = `${API_URL}/syllabus/my-classes`;
      } else {
        url = `${API_URL}/syllabus/school-overview?school_id=${schoolId}`;
      }
      console.log('🟢 Fetching classes from:', url);
      const response = await fetch(url);
      const data = await response.json();
      console.log('🟢 Classes fetched:', data.length);
      setClasses(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('🔴 Error fetching classes:', error);
      Alert.alert("Error", "Failed to load classes.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isTeacher, schoolId]);

  useEffect(() => {
    fetchClasses();
  }, [fetchClasses]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchClasses();
  };

  // ─── Open Class ──────────────────────────────────────────
  const openClass = async (cls) => {
    setTopicsLoading(true);
    try {
      if (isTeacher) {
        let syllabusId = cls.syllabus_id;
        if (!syllabusId) {
          const payload = {
            class_id: cls.class_id,
            section_id: cls.section_id || null,
            subject_id: cls.subject_id || null,
          };
          const response = await fetch(`${API_URL}/syllabus`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          const data = await response.json();
          syllabusId = data.syllabus_id;
          setClasses(prev =>
            prev.map(c =>
              c.class_id === cls.class_id &&
              String(c.section_id) === String(cls.section_id) &&
              String(c.subject_id) === String(cls.subject_id)
                ? { ...c, syllabus_id: syllabusId }
                : c
            )
          );
        }
        setSelectedClass({ ...cls, syllabus_id: syllabusId });
        const topicsRes = await fetch(`${API_URL}/syllabus/${syllabusId}/topics`);
        const topicsData = await topicsRes.json();
        setTopics(Array.isArray(topicsData) ? topicsData : []);
      } else {
        setSelectedClass(cls);
        const url = `${API_URL}/syllabus/school-class?school_id=${schoolId}&class_id=${cls.class_id}&section_id=${cls.section_id || ''}`;
        const response = await fetch(url);
        const data = await response.json();
        setClassSyllabi(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('🔴 Error opening class:', error);
      Alert.alert("Error", "Failed to open syllabus.");
    } finally {
      setTopicsLoading(false);
    }
  };

  // ─── Add Topic ──────────────────────────────────────────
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
      setTopics(prev => [...prev, data]);
      setNewTopicTitle("");
      setClasses(prev =>
        prev.map(c =>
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

  // ─── Toggle Topic ──────────────────────────────────────
  const performToggle = async (topic) => {
    try {
      const response = await fetch(`${API_URL}/syllabus/topics/${topic.topic_id}/toggle`, {
        method: "PATCH",
      });
      const data = await response.json();
      setTopics(prev =>
        prev.map(t => (t.topic_id === topic.topic_id ? data : t))
      );
      const delta = data.is_completed ? 1 : -1;
      setClasses(prev =>
        prev.map(c =>
          c.class_id === selectedClass.class_id &&
          String(c.section_id) === String(selectedClass.section_id) &&
          String(c.subject_id) === String(selectedClass.subject_id)
            ? { ...c, completed_topics: Math.max(0, (c.completed_topics || 0) + delta) }
            : c
        )
      );
    } catch (error) {
      Alert.alert("Error", "Failed to update topic.");
    }
  };

  const handleToggle = (topic) => {
    if (topic.is_completed && !canEdit) {
      Alert.alert("Permission", "You do not have permission to unmark completed topics.");
      return;
    }
    if (topic.is_completed) {
      performToggle(topic);
      return;
    }
    setToggleTarget(topic);
    setToggleModalVisible(true);
  };

  const confirmToggle = async () => {
    if (toggleTarget) {
      await performToggle(toggleTarget);
      setToggleTarget(null);
      setToggleModalVisible(false);
    }
  };

  // ─── Edit Topic ──────────────────────────────────────────
  const openEditModal = (topic) => {
    setEditTarget(topic);
    setEditTitle(topic.title);
    setEditModalVisible(true);
  };

  const saveEdit = async () => {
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
      setTopics(prev =>
        prev.map(t => (t.topic_id === data.topic_id ? data : t))
      );
      Alert.alert("Success", "Topic updated.");
      setEditModalVisible(false);
      setEditTarget(null);
    } catch (error) {
      Alert.alert("Error", "Failed to update topic.");
    }
  };

  // ─── Delete Topic ──────────────────────────────────────
  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await fetch(`${API_URL}/syllabus/topics/${deleteTarget.topic_id}`, {
        method: "DELETE",
      });
      const topicsRes = await fetch(`${API_URL}/syllabus/${selectedClass.syllabus_id}/topics`);
      const topicsData = await topicsRes.json();
      const list = Array.isArray(topicsData) ? topicsData : [];
      setTopics(list);
      const done = list.filter(t => t.is_completed).length;
      setClasses(prev =>
        prev.map(c =>
          c.class_id === selectedClass.class_id &&
          String(c.section_id) === String(selectedClass.section_id) &&
          String(c.subject_id) === String(selectedClass.subject_id)
            ? { ...c, total_topics: list.length, completed_topics: done }
            : c
        )
      );
      Alert.alert("Success", "Topic deleted.");
      setDeleteModalVisible(false);
      setDeleteTarget(null);
    } catch (error) {
      Alert.alert("Error", "Failed to delete topic.");
    }
  };

  // ─── Compute Progress ──────────────────────────────────
  const completedCount = topics.filter(t => t.is_completed).length;
  const totalCount = topics.length;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const getProgress = (done, total) => total > 0 ? Math.round((done / total) * 100) : 0;

  // ─── Render Admin Overview ──────────────────────────────
  const renderAdminOverview = () => {
    if (loading) {
      return (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#5BB8D4" />
          <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading classes...</Text>
        </View>
      );
    }

    if (!schoolId) {
      return (
        <EmptyState
          title="Open a school to view syllabus progress"
          description="Select a school from the dashboard, then open Syllabus Tracker."
          icon="school-outline"
        />
      );
    }

    if (classes.length === 0) {
      return (
        <EmptyState
          title="No class data available"
          description="Assistant Teachers must be assigned to classes in the timetable or subject assignments."
          icon="people-outline"
        />
      );
    }

    return (
      <FlatList
        data={classes}
        keyExtractor={(item, index) => `${item.class_id}_${item.section_id || ''}_${index}`}
        renderItem={({ item: cls }) => {
          const total = cls.total_topics || 0;
          const done = cls.completed_topics || 0;
          const progress = getProgress(done, total);
          return (
            <TouchableOpacity style={styles.card} onPress={() => openClass(cls)} activeOpacity={0.8}>
              <View style={styles.cardIcon}>
                <Ionicons name="book" size={22} color="#fff" />
              </View>
              <Text style={styles.cardTitle}>
                Class {cls.class_name}{cls.section_name ? ` – ${cls.section_name}` : ""}
              </Text>
              <Text style={styles.cardSub}>
                {cls.teacher_count ? `${cls.teacher_count} Teacher${cls.teacher_count !== 1 ? 's' : ''}` : "No Teachers"}
              </Text>
              <Text style={styles.cardTap}>Tap to view progress</Text>
            </TouchableOpacity>
          );
        }}
        numColumns={2}
        contentContainerStyle={styles.gridContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
      />
    );
  };

  // ─── Render Admin Detail View ──────────────────────────
  const renderAdminDetail = () => {
    if (topicsLoading) {
      return (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#5BB8D4" />
          <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading syllabus...</Text>
        </View>
      );
    }

    if (classSyllabi.length === 0) {
      return (
        <EmptyState
          title="No Teacher syllabus found"
          description="There are no assigned Teachers with a syllabus for this class yet."
          icon="people-outline"
        />
      );
    }

    return (
      <FlatList
        data={classSyllabi}
        keyExtractor={(item, index) => `${item.syllabus_id || index}`}
        renderItem={({ item: syll }) => {
          const done = syll.completed_topics || 0;
          const total = syll.total_topics || 0;
          const progress = getProgress(done, total);
          return (
            <View style={styles.syllabusCard}>
              <View style={styles.syllabusHeader}>
                <View style={styles.syllabusProgressChip}>
                  <Text style={styles.syllabusProgress}>{progress}%</Text>
                </View>
              </View>
              <Text style={styles.syllabusTeacher}>{syll.teacher_name}</Text>
              <Text style={styles.syllabusSubject}>{syll.subject_name || "Untitled subject"}</Text>
              <ProgressBar progress={progress} />
              <Text style={styles.syllabusCount}>{done} / {total} completed</Text>
              <View style={styles.syllabusTopics}>
                {syll.topics && syll.topics.length > 0 ? (
                  syll.topics.slice(0, 3).map((topic) => (
                    <View key={topic.topic_id} style={styles.topicRow}>
                      <Ionicons
                        name={topic.is_completed ? "checkmark-circle" : "radio-button-off"}
                        size={14}
                        color={topic.is_completed ? "#5BB8D4" : "#94A3B8"}
                      />
                      <Text style={[styles.topicText, topic.is_completed && styles.topicCompleted]}>
                        {topic.topic_number}. {topic.title}
                      </Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.noTopicsText}>No topics added yet.</Text>
                )}
                {syll.topics && syll.topics.length > 3 && (
                  <Text style={styles.moreTopics}>+{syll.topics.length - 3} more</Text>
                )}
              </View>
            </View>
          );
        }}
        numColumns={2}
        contentContainerStyle={styles.gridContent}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
      />
    );
  };

  // ─── Render Teacher Classes ─────────────────────────────
  const renderTeacherClasses = () => {
    if (loading) {
      return (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#5BB8D4" />
          <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading classes...</Text>
        </View>
      );
    }

    if (classes.length === 0) {
      return (
        <EmptyState
          title="No classes assigned"
          description="You haven't been assigned to any classes yet."
          icon="book-outline"
        />
      );
    }

    return (
      <FlatList
        data={classes}
        keyExtractor={(item, index) => `${item.class_id}_${item.section_id}_${item.subject_id}_${index}`}
        renderItem={({ item: cls }) => {
          const total = cls.total_topics || 0;
          const done = cls.completed_topics || 0;
          const progress = getProgress(done, total);
          const isComplete = progress === 100;
          return (
            <TouchableOpacity style={styles.teacherClassCard} onPress={() => openClass(cls)} activeOpacity={0.8}>
              <View style={styles.cardIcon}>
                <Ionicons name="book" size={22} color="#fff" />
              </View>
              <Text style={styles.cardTitle}>
                Class {cls.class_name}{cls.section_name ? ` – ${cls.section_name}` : ""}
              </Text>
              {cls.subject_name && (
                <Text style={styles.cardSub}>{cls.subject_name}</Text>
              )}
              <View style={styles.progressWrapper}>
                <Text style={styles.progressText}>{done}/{total} topics</Text>
                <Text style={[styles.progressPercent, isComplete && styles.progressComplete]}>
                  {progress}%
                </Text>
              </View>
              <ProgressBar 
                progress={progress} 
                color={isComplete ? "#1A4A3A" : "#5BB8D4"} 
                bgColor={isComplete ? "rgba(26,74,58,0.12)" : "rgba(91,184,212,0.15)"}
              />
            </TouchableOpacity>
          );
        }}
        numColumns={2}
        contentContainerStyle={styles.gridContent}
        columnWrapperStyle={styles.columnWrapper}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      />
    );
  };

  // ─── Render Topics View ──────────────────────────────────
  const renderTopicsView = () => {
    const isComplete = progressPct === 100;
    
    return (
      <View style={styles.topicsContainer}>
        {/* Progress Card */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressTitle}>Syllabus Progress</Text>
            <View style={styles.progressStats}>
              <Text style={styles.progressStatsText}>{completedCount}/{totalCount}</Text>
              <View style={[styles.progressChip, isComplete && styles.progressChipComplete]}>
                <Text style={[styles.progressChipText, isComplete && styles.progressChipTextComplete]}>
                  {progressPct}%
                </Text>
              </View>
            </View>
          </View>
          <ProgressBar 
            progress={progressPct} 
            height={10} 
            color={isComplete ? "#1A4A3A" : "#5BB8D4"} 
            bgColor={isComplete ? "rgba(26,74,58,0.12)" : "rgba(91,184,212,0.15)"}
          />
        </View>

        {/* Topics List */}
        <View style={styles.topicsList}>
          {topicsLoading ? (
            <View style={styles.center}>
              <ActivityIndicator size="large" color="#5BB8D4" />
            </View>
          ) : topics.length === 0 ? (
            <View style={styles.emptyTopics}>
              <Text style={styles.emptyTopicsText}>No topics yet. Add your first topic below.</Text>
            </View>
          ) : (
            topics.map((topic, idx) => (
              <View key={topic.topic_id} style={[styles.topicItem, topic.is_completed && styles.topicItemCompleted]}>
                <TouchableOpacity
                  style={styles.toggleButton}
                  onPress={() => handleToggle(topic)}
                  disabled={topic.is_completed && !canEdit}
                >
                  <Ionicons
                    name={topic.is_completed ? "checkmark-circle" : "radio-button-off"}
                    size={22}
                    color={topic.is_completed ? "#1A4A3A" : "#94A3B8"}
                  />
                </TouchableOpacity>
                <Text style={styles.topicNumber}>{topic.topic_number}.</Text>
                <Text style={[styles.topicTitle, topic.is_completed && styles.topicCompleted]}>
                  {topic.title}
                </Text>
                <View style={styles.topicActions}>
                  {canEdit && (
                    <TouchableOpacity style={styles.actionIcon} onPress={() => openEditModal(topic)}>
                      <Ionicons name="create" size={18} color="#64748B" />
                    </TouchableOpacity>
                  )}
                  {canDelete && (
                    <TouchableOpacity style={styles.actionIcon} onPress={() => {
                      setDeleteTarget(topic);
                      setDeleteModalVisible(true);
                    }}>
                      <Ionicons name="trash" size={18} color="#C0381A" />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))
          )}
        </View>

        {/* Add Topic */}
        <View style={styles.addTopicContainer}>
          <Text style={styles.addTopicNumber}>{topics.length + 1}.</Text>
          <TextInput
            style={styles.addTopicInput}
            placeholder="Add new topic…"
            value={newTopicTitle}
            onChangeText={setNewTopicTitle}
            onSubmitEditing={handleAddTopic}
            placeholderTextColor="#94A3B8"
          />
          <TouchableOpacity
            style={[styles.addButton, (!newTopicTitle.trim() || addingTopic) && styles.addButtonDisabled]}
            onPress={handleAddTopic}
            disabled={!newTopicTitle.trim() || addingTopic}
          >
            {addingTopic ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.addButtonText}>Add</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ─── Main Render ─────────────────────────────────────────
  const renderContent = () => {
    if (selectedClass) {
      if (!isTeacher) {
        return renderAdminDetail();
      } else {
        return renderTopicsView();
      }
    }

    if (!isTeacher) {
      return renderAdminOverview();
    } else {
      return renderTeacherClasses();
    }
  };

  const getHeaderTitle = () => {
    if (selectedClass) {
      return `Class ${selectedClass.class_name}${selectedClass.section_name ? ` – ${selectedClass.section_name}` : ""}`;
    }
    return "Syllabus Tracker";
  };

  const getHeaderSub = () => {
    if (selectedClass) {
      return selectedClass.subject_name ? selectedClass.subject_name : "Manage topics";
    }
    return isTeacher ? "Select a class to manage its syllabus" : "Select a class to view Teacher syllabus progress";
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => {
            if (selectedClass) {
              setSelectedClass(null);
              setTopics([]);
              setClassSyllabi([]);
            } else {
              navigation.goBack();
            }
          }}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={26} color="#111827" />
        </TouchableOpacity>
        <View style={styles.headerIcon}>
          <Ionicons name="book" size={22} color="#fff" />
        </View>
        <View>
          <Text style={styles.headerTitle}>{getHeaderTitle()}</Text>
          <Text style={styles.headerSub}>{getHeaderSub()}</Text>
        </View>
      </View>

      <View style={styles.content}>
        {renderContent()}
      </View>

      {/* ─── Edit Modal ────────────────────────────────────── */}
      <Modal visible={editModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Edit Topic</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Topic Title"
              value={editTitle}
              onChangeText={setEditTitle}
              onSubmitEditing={saveEdit}
              placeholderTextColor="#94A3B8"
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setEditModalVisible(false);
                  setEditTarget(null);
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={saveEdit}
              >
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Toggle Confirm Modal ────────────────────────── */}
      <Modal visible={toggleModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Confirm Completion</Text>
            <Text style={styles.modalMessage}>
              Mark <Text style={{ fontWeight: "700" }}>"{toggleTarget?.title}"</Text> as completed?
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setToggleModalVisible(false);
                  setToggleTarget(null);
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={confirmToggle}
              >
                <Text style={styles.saveButtonText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Delete Confirm Modal ────────────────────────── */}
      <Modal visible={deleteModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Delete Topic</Text>
            <Text style={styles.modalMessage}>
              Delete <Text style={{ fontWeight: "700" }}>"{deleteTarget?.title}"</Text>? This cannot be undone.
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
    backgroundColor: "#f4f7fb",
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
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#0C1A22",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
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
  content: {
    flex: 1,
    padding: 16,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  gridContent: {
    paddingBottom: 20,
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
  // Cards
  card: {
    width: (width - 48) / 2,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "flex-start",
  },
  cardIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#0C1A22",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 2,
  },
  cardSub: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 6,
  },
  cardTap: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 4,
  },
  teacherClassCard: {
    width: (width - 48) / 2,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "flex-start",
  },
  syllabusCard: {
    width: (width - 48) / 2,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  syllabusHeader: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginBottom: 4,
  },
  syllabusProgressChip: {
    backgroundColor: "rgba(91,184,212,0.12)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  syllabusProgress: {
    fontSize: 14,
    fontWeight: "800",
    color: "#1B3A50",
  },
  syllabusTeacher: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0C1A22",
  },
  syllabusSubject: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 6,
  },
  syllabusCount: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 4,
  },
  syllabusTopics: {
    marginTop: 8,
  },
  topicRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  topicText: {
    fontSize: 12,
    color: "#0C1A22",
    flex: 1,
  },
  topicCompleted: {
    textDecorationLine: "line-through",
    color: "#94A3B8",
  },
  noTopicsText: {
    fontSize: 12,
    color: "#94A3B8",
  },
  moreTopics: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 4,
  },
  progressWrapper: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 4,
    marginBottom: 4,
  },
  progressText: {
    fontSize: 11,
    color: "#64748B",
  },
  progressPercent: {
    fontSize: 11,
    fontWeight: "700",
    color: "#0C1A22",
  },
  progressComplete: {
    color: "#1A4A3A",
  },
  progressBarContainer: {
    borderRadius: 4,
    overflow: "hidden",
    width: "100%",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 4,
  },
  topicsContainer: {
    flex: 1,
  },
  progressCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  progressTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0C1A22",
  },
  progressStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  progressStatsText: {
    fontSize: 12,
    color: "#64748B",
  },
  progressChip: {
    backgroundColor: "rgba(91,184,212,0.12)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  progressChipComplete: {
    backgroundColor: "rgba(26,74,58,0.12)",
  },
  progressChipText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1B3A50",
  },
  progressChipTextComplete: {
    color: "#1A4A3A",
  },
  topicsList: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 16,
  },
  emptyTopics: {
    padding: 20,
    alignItems: "center",
  },
  emptyTopicsText: {
    color: "#94A3B8",
    fontSize: 14,
  },
  topicItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  topicItemCompleted: {
    backgroundColor: "rgba(26,74,58,0.03)",
  },
  toggleButton: {
    marginRight: 8,
  },
  topicNumber: {
    fontSize: 12,
    fontWeight: "700",
    color: "#94A3B8",
    minWidth: 24,
    textAlign: "right",
    marginRight: 8,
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
  actionIcon: {
    padding: 4,
  },
  addTopicContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 16,
  },
  addTopicNumber: {
    fontSize: 12,
    fontWeight: "700",
    color: "#94A3B8",
    minWidth: 24,
    textAlign: "right",
    marginRight: 8,
  },
  addTopicInput: {
    flex: 1,
    fontSize: 14,
    color: "#0C1A22",
    paddingVertical: 4,
  },
  addButton: {
    backgroundColor: "#0C1A22",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addButtonDisabled: {
    opacity: 0.5,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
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
  // Modals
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
    padding: 20,
    width: width - 48,
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    textAlign: "center",
    marginBottom: 12,
  },
  modalMessage: {
    fontSize: 15,
    color: "#475569",
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 22,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: "#F8FAFC",
    color: "#0C1A22",
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
  },
  modalButton: {
    paddingHorizontal: 18,
    paddingVertical: 8,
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
  saveButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  confirmButton: {
    backgroundColor: "#0C1A22",
  },
  deleteButton: {
    backgroundColor: "#C0381A",
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
});
