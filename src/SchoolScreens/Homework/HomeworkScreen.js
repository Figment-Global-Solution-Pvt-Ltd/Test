

// screens/HomeworkScreen.js

// import React, { useState, useEffect, useCallback, useMemo } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   FlatList,
//   TouchableOpacity,
//   Modal,
//   Alert,
//   ActivityIndicator,
//   RefreshControl,
//   ScrollView,
//   Dimensions,
//   TextInput,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import DateTimePicker from "@react-native-community/datetimepicker";
// import {SafeAreaView} from "react-native-safe-area-context"
// import {API_URL} from "@env"

// const { width } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// // ─── Helpers ──────────────────────────────────────────────
// const formatDateLabel = (dateStr) => {
//   const date = new Date(dateStr);
//   const today = new Date();
//   const yesterday = new Date();
//   yesterday.setDate(today.getDate() - 1);
//   const normalize = (d) => d.toISOString().split("T")[0];
//   if (normalize(date) === normalize(today)) return "Today";
//   if (normalize(date) === normalize(yesterday)) return "Yesterday";
//   return date.toLocaleDateString("en-IN", {
//     weekday: "long",
//     day: "2-digit",
//     month: "long",
//     year: "numeric",
//   });
// };

// const formatDateShort = (dateStr) => {
//   const d = new Date(dateStr);
//   return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
// };

// const groupHomeworkByDate = (homeworkList) => {
//   const map = new Map();
//   homeworkList.forEach((hw) => {
//     const key = new Date(hw.created_at).toISOString().split("T")[0];
//     if (!map.has(key)) map.set(key, []);
//     map.get(key).push(hw);
//   });
//   return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
// };

// const getInitials = (name) => {
//   if (!name) return "?";
//   return name
//     .split(" ")
//     .map((n) => n[0])
//     .join("")
//     .slice(0, 2)
//     .toUpperCase();
// };

// // ─── Main Component ──────────────────────────────────────
// export default function HomeworkScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || 1;
//   const [isAdminMode, setIsAdminMode] = useState(true); // toggle based on role; for demo we'll keep admin mode

//   // ─── State ──────────────────────────────────────────────
//   const [homework, setHomework] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [classes, setClasses] = useState([]);
//   const [selectedClass, setSelectedClass] = useState(null);

//   // Modals
//   const [addModalVisible, setAddModalVisible] = useState(false);
//   const [editingHomework, setEditingHomework] = useState(null);
//   const [viewModalVisible, setViewModalVisible] = useState(false);
//   const [viewTarget, setViewTarget] = useState(null);
//   const [deleteModalVisible, setDeleteModalVisible] = useState(false);
//   const [deleteTargetId, setDeleteTargetId] = useState(null);

//   // Add/Edit form
//   const [form, setForm] = useState({
//     title: "",
//     description: "",
//     due_date: "",
//     subject_id: "",
//     class_id: "",
//     section_id: "",
//   });
//   const [subjects, setSubjects] = useState([]);
//   const [sections, setSections] = useState([]);
//   const [formLoading, setFormLoading] = useState(false);
//   const [showDatePicker, setShowDatePicker] = useState(false);

//   // ─── Fetch Homework ─────────────────────────────────────
//   const fetchHomework = useCallback(async () => {
//     setLoading(true);
//     try {
//       const url = `${API_URL}/homework?school_id=${schoolId}`;
//       const response = await fetch(url);
//       const data = await response.json();
//       setHomework(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load homework.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [schoolId]);

//   const fetchClasses = useCallback(async () => {
//     try {
//       const response = await fetch(`${API_URL}/classes?school_id=${schoolId}`);
//       const data = await response.json();
//       setClasses(Array.isArray(data) ? data : []);
//     } catch (error) {
//       console.error("Failed to fetch classes:", error);
//     }
//   }, [schoolId]);

//   useEffect(() => {
//     fetchHomework();
//     if (isAdminMode) fetchClasses();
//   }, [fetchHomework, fetchClasses, isAdminMode]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchHomework();
//     if (isAdminMode) fetchClasses();
//   };

//   // ─── Filter for selected class ──────────────────────────
//   const selectedHomework = useMemo(() => {
//     if (!isAdminMode || !selectedClass) return homework;
//     return homework.filter((hw) => {
//       if (String(hw.class_id) !== String(selectedClass.class_id)) return false;
//       if (!selectedClass.section_id) return !hw.section_id;
//       return !hw.section_id || String(hw.section_id) === String(selectedClass.section_id);
//     });
//   }, [homework, isAdminMode, selectedClass]);

//   // ─── Class Cards (Admin) ─────────────────────────────────
//   const classCards = useMemo(() => {
//     return classes.flatMap((cls) => {
//       const sections = cls.sections || [];
//       if (!sections.length) {
//         return [{
//           class_id: cls.class_id,
//           class_name: cls.class_name || cls.name,
//           section_id: null,
//           section_name: "",
//         }];
//       }
//       return sections.map((section) => ({
//         class_id: cls.class_id,
//         class_name: cls.class_name || cls.name,
//         section_id: section.section_id,
//         section_name: section.name,
//       }));
//     });
//   }, [classes]);

//   // ─── Render Class Cards ──────────────────────────────────
//   const renderClassCard = ({ item: cls }) => {
//     const count = homework.filter((hw) => {
//       if (String(hw.class_id) !== String(cls.class_id)) return false;
//       if (!cls.section_id) return !hw.section_id;
//       return !hw.section_id || String(hw.section_id) === String(cls.section_id);
//     }).length;
//     const hasHomework = count > 0;

//     return (
//       <TouchableOpacity
//         style={[styles.classCard, { borderLeftColor: hasHomework ? "#5BB8D4" : "#CBD5E0" }]}
//         onPress={() => setSelectedClass(cls)}
//         activeOpacity={0.8}
//       >
//         <View style={styles.classCardHeader}>
//           <View style={styles.classCardIcon}>
//             <Ionicons name="document-text" size={18} color="#5BB8D4" />
//           </View>
//           <View style={[styles.classCardBadge, { backgroundColor: hasHomework ? "#EDF7FB" : "#F1F5F9" }]}>
//             <Text style={[styles.classCardBadgeText, { color: hasHomework ? "#0C7DA8" : "#94A3B8" }]}>
//               {hasHomework ? `${count} assigned` : "None"}
//             </Text>
//           </View>
//         </View>
//         <Text style={styles.classCardTitle}>
//           Class {cls.class_name}{cls.section_name ? ` – ${cls.section_name}` : ""}
//         </Text>
//         <Text style={styles.classCardSub}>Class section</Text>
//         <View style={styles.classCardFooter}>
//           <Ionicons name="arrow-forward" size={14} color="#94A3B8" />
//           <Text style={styles.classCardFooterText}>Tap to view homework</Text>
//         </View>
//       </TouchableOpacity>
//     );
//   };

//   // ─── Render Date-Wise Homework (Admin) ──────────────────
//   const renderDateGroup = ({ item: [dateKey, items] }) => {
//     const [collapsed, setCollapsed] = useState(false);

//     return (
//       <View style={styles.dateGroup}>
//         <TouchableOpacity style={styles.dateHeader} onPress={() => setCollapsed(!collapsed)} activeOpacity={0.7}>
//           <View style={styles.dateHeaderLeft}>
//             <View style={styles.dateIcon}>
//               <Ionicons name="calendar" size={16} color="#5BB8D4" />
//             </View>
//             <View>
//               <Text style={styles.dateTitle}>{formatDateLabel(dateKey)}</Text>
//               <Text style={styles.dateSub}>{items.length} homework assignment{items.length !== 1 ? "s" : ""}</Text>
//             </View>
//           </View>
//           <View style={styles.dateHeaderRight}>
//             <View style={styles.dateChip}>
//               <Text style={styles.dateChipText}>{items.length}</Text>
//             </View>
//             <Ionicons name={collapsed ? "chevron-down" : "chevron-up"} size={18} color="#94A3B8" />
//           </View>
//         </TouchableOpacity>

//         {!collapsed && (
//           <View style={styles.homeworkGrid}>
//             {items.map((hw) => {
//               const dueDate = new Date(hw.due_date);
//               const isOverdue = dueDate < new Date();
//               const attachments = hw.attachments || [];
//               const assignmentCount = attachments.filter((a) => a.type === "assignment").length;
//               const correctionCount = attachments.filter((a) => a.type === "correction").length;

//               return (
//                 <TouchableOpacity
//                   key={hw.homework_id}
//                   style={[styles.homeworkCard, { borderColor: isOverdue ? "rgba(192,56,26,0.2)" : "#E8EFF5" }]}
//                   onPress={() => openView(hw)}
//                   activeOpacity={0.7}
//                 >
//                   <View style={styles.homeworkCardTop}>
//                     <View style={styles.homeworkSubjectChip}>
//                       <Text style={styles.homeworkSubjectText}>{hw.subject_name}</Text>
//                     </View>
//                     <View style={styles.homeworkClassChip}>
//                       <Text style={styles.homeworkClassText}>
//                         {hw.class_name}{hw.section_name ? ` – ${hw.section_name}` : ""}
//                       </Text>
//                     </View>
//                   </View>
//                   <Text style={styles.homeworkTitle}>{hw.title}</Text>
//                   {hw.description && (
//                     <Text style={styles.homeworkDescription} numberOfLines={2}>
//                       {hw.description}
//                     </Text>
//                   )}
//                   {(attachments.length > 0) && (
//                     <View style={styles.attachmentRow}>
//                       {assignmentCount > 0 && (
//                         <View style={styles.attachmentChip}>
//                           <Text style={styles.attachmentChipText}>{assignmentCount} file{assignmentCount > 1 ? "s" : ""}</Text>
//                         </View>
//                       )}
//                       {correctionCount > 0 && (
//                         <View style={[styles.attachmentChip, styles.attachmentChipGreen]}>
//                           <Text style={[styles.attachmentChipText, styles.attachmentChipTextGreen]}>
//                             {correctionCount} corrected
//                           </Text>
//                         </View>
//                       )}
//                     </View>
//                   )}
//                   <View style={styles.homeworkFooter}>
//                     <Text style={styles.homeworkTeacher}>{hw.teacher_name || "—"}</Text>
//                     <View style={[styles.dueChip, isOverdue && styles.dueChipOverdue]}>
//                       <Ionicons name="calendar" size={12} color={isOverdue ? "#DC2626" : "#64748B"} />
//                       <Text style={[styles.dueChipText, isOverdue && styles.dueChipTextOverdue]}>
//                         Due {formatDateShort(hw.due_date)}
//                       </Text>
//                     </View>
//                   </View>
//                 </TouchableOpacity>
//               );
//             })}
//           </View>
//         )}
//       </View>
//     );
//   };

//   // ─── Render Teacher Homework Cards ──────────────────────
//   const renderHomeworkCard = ({ item: hw }) => {
//     const attachments = hw.attachments || [];
//     const assignmentCount = attachments.filter((a) => a.type === "assignment").length;
//     const correctionCount = attachments.filter((a) => a.type === "correction").length;

//     return (
//       <View style={styles.teacherCard}>
//         <View style={styles.teacherCardHeader}>
//           <View style={styles.teacherCardChip}>
//             <Text style={styles.teacherCardChipText}>
//               {hw.class_name}{hw.section_name ? ` ${hw.section_name}` : ""}
//             </Text>
//           </View>
//           <View style={styles.teacherCardDue}>
//             <Ionicons name="calendar" size={14} color="#64748B" />
//             <Text style={styles.teacherCardDueText}>Due: {formatDateShort(hw.due_date)}</Text>
//           </View>
//         </View>
//         <Text style={styles.teacherCardTitle}>{hw.title}</Text>
//         {hw.description && (
//           <Text style={styles.teacherCardDescription} numberOfLines={2}>{hw.description}</Text>
//         )}
//         <View style={styles.attachmentRow}>
//           {assignmentCount > 0 && (
//             <View style={styles.attachmentChip}>
//               <Text style={styles.attachmentChipText}>{assignmentCount} assignment</Text>
//             </View>
//           )}
//           {correctionCount > 0 && (
//             <View style={[styles.attachmentChip, styles.attachmentChipGreen]}>
//               <Text style={[styles.attachmentChipText, styles.attachmentChipTextGreen]}>
//                 {correctionCount} corrected
//               </Text>
//             </View>
//           )}
//         </View>
//         <View style={styles.teacherCardActions}>
//           <Text style={styles.teacherCardSubject}>{hw.subject_name}</Text>
//           <View style={styles.teacherCardButtons}>
//             <TouchableOpacity style={styles.teacherCardBtn} onPress={() => openView(hw)}>
//               <Ionicons name="eye-outline" size={18} color="#5BB8D4" />
//             </TouchableOpacity>
//             <TouchableOpacity style={styles.teacherCardBtn} onPress={() => openStatus(hw)}>
//               <Ionicons name="checkmark-circle-outline" size={18} color="#1B3A50" />
//             </TouchableOpacity>
//             <TouchableOpacity style={styles.teacherCardBtn} onPress={() => openEdit(hw)}>
//               <Ionicons name="create-outline" size={18} color="#1B3A50" />
//             </TouchableOpacity>
//             <TouchableOpacity style={styles.teacherCardBtn} onPress={() => confirmDelete(hw.homework_id)}>
//               <Ionicons name="trash-outline" size={18} color="#C0381A" />
//             </TouchableOpacity>
//           </View>
//         </View>
//       </View>
//     );
//   };

//   // ─── Handlers ─────────────────────────────────────────────
//   const openView = async (hw) => {
//     try {
//       const response = await fetch(`${API_URL}/homework/${hw.homework_id}`);
//       const data = await response.json();
//       setViewTarget(data);
//     } catch {
//       setViewTarget(hw);
//     }
//     setViewModalVisible(true);
//   };

//   const openStatus = (hw) => {
//     navigation.navigate("HomeworkStatus", { homeworkId: hw.homework_id });
//   };

//   const openEdit = (hw) => {
//     setEditingHomework(hw);
//     setForm({
//       title: hw.title || "",
//       description: hw.description || "",
//       due_date: hw.due_date || "",
//       subject_id: hw.subject_id || "",
//       class_id: hw.class_id || "",
//       section_id: hw.section_id || "",
//     });
//     setAddModalVisible(true);
//   };

//   const confirmDelete = (id) => {
//     setDeleteTargetId(id);
//     setDeleteModalVisible(true);
//   };

//   const handleDelete = async () => {
//     if (!deleteTargetId) return;
//     try {
//       const response = await fetch(`${API_URL}/homework/${deleteTargetId}`, {
//         method: "DELETE",
//       });
//       if (!response.ok) throw new Error("Delete failed");
//       Alert.alert("Success", "Homework deleted.");
//       setDeleteModalVisible(false);
//       setDeleteTargetId(null);
//       fetchHomework();
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete homework.");
//     }
//   };

//   const openAdd = () => {
//     setEditingHomework(null);
//     setForm({
//       title: "",
//       description: "",
//       due_date: "",
//       subject_id: "",
//       class_id: "",
//       section_id: "",
//     });
//     setAddModalVisible(true);
//   };

//   const handleSaveHomework = async () => {
//     if (!form.title.trim() || !form.due_date || !form.subject_id || !form.class_id) {
//       Alert.alert("Validation", "Please fill in all required fields.");
//       return;
//     }
//     setFormLoading(true);
//     try {
//       const payload = {
//         title: form.title,
//         description: form.description || "",
//         due_date: form.due_date,
//         subject_id: form.subject_id,
//         class_id: form.class_id,
//         section_id: form.section_id || null,
//       };
//       const url = editingHomework
//         ? `${API_URL}/homework/${editingHomework.homework_id}`
//         : `${API_URL}/homework`;
//       const method = editingHomework ? "PUT" : "POST";
//       const response = await fetch(url, {
//         method,
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Save failed");
//       Alert.alert("Success", editingHomework ? "Homework updated." : "Homework assigned.");
//       setAddModalVisible(false);
//       fetchHomework();
//     } catch (error) {
//       Alert.alert("Error", "Failed to save homework.");
//     } finally {
//       setFormLoading(false);
//     }
//   };

//   // ─── Render ──────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0C1A22" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading homework...</Text>
//       </SafeAreaView>
//     );
//   }

//   // ─── Admin View: Class Selection ────────────────────────
//   if (isAdminMode && !selectedClass) {
//     return (
//       <SafeAreaView style={styles.container}>
//         <View style={styles.header}>
//           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={26} color="#111827" />
//           </TouchableOpacity>
//           <View style={styles.headerIcon}>
//             <Ionicons name="document-text" size={22} color="#fff" />
//           </View>
//           <View>
//             <Text style={styles.headerTitle}>Homework Management</Text>
//             <Text style={styles.headerSub}>Select a class-section card to view homework.</Text>
//           </View>
//         </View>

//         {classCards.length === 0 ? (
//           <View style={styles.emptyState}>
//             <Ionicons name="document-text-outline" size={48} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No class sections available</Text>
//           </View>
//         ) : (
//           <FlatList
//             data={classCards}
//             keyExtractor={(item) => `${item.class_id}_${item.section_id || "all"}`}
//             renderItem={renderClassCard}
//             numColumns={2}
//             columnWrapperStyle={styles.classGrid}
//             contentContainerStyle={styles.listContent}
//             refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//             showsVerticalScrollIndicator={false}
//           />
//         )}
//       </SafeAreaView>
//     );
//   }

//   // ─── Admin View: Homework List (Date-wise) ──────────────
//   if (isAdminMode && selectedClass) {
//     const grouped = groupHomeworkByDate(selectedHomework);

//     return (
//       <SafeAreaView style={styles.container}>
//         <View style={styles.header}>
//           <TouchableOpacity onPress={() => setSelectedClass(null)} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={26} color="#111827" />
//           </TouchableOpacity>
//           <View>
//             <Text style={styles.headerTitle}>
//               Class {selectedClass.class_name}{selectedClass.section_name ? ` – ${selectedClass.section_name}` : ""}
//             </Text>
//             <Text style={styles.headerSub}>
//               {selectedHomework.length} assignment{selectedHomework.length !== 1 ? "s" : ""} · grouped by assigned date
//             </Text>
//           </View>
//         </View>

//         {selectedHomework.length === 0 ? (
//           <View style={styles.emptyState}>
//             <Ionicons name="document-text-outline" size={48} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No homework assigned yet</Text>
//           </View>
//         ) : (
//           <FlatList
//             data={grouped}
//             keyExtractor={(item) => item[0]}
//             renderItem={renderDateGroup}
//             contentContainerStyle={styles.listContent}
//             refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//             showsVerticalScrollIndicator={false}
//           />
//         )}
//       </SafeAreaView>
//     );
//   }

//   // ─── Teacher View ────────────────────────────────────────
//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity>
//         <View style={styles.headerIcon}>
//           <Ionicons name="document-text" size={22} color="#fff" />
//         </View>
//         <View>
//           <Text style={styles.headerTitle}>Homework Management</Text>
//           <Text style={styles.headerSub}>Manage assignments for your classes</Text>
//         </View>
//         <TouchableOpacity style={styles.addButton} onPress={openAdd}>
//           <Ionicons name="add" size={22} color="#fff" />
//         </TouchableOpacity>
//       </View>

//       {homework.length === 0 ? (
//         <View style={styles.emptyState}>
//           <Ionicons name="document-text-outline" size={48} color="#CBD5E1" />
//           <Text style={styles.emptyTitle}>No homework assigned</Text>
//         </View>
//       ) : (
//         <FlatList
//           data={homework}
//           keyExtractor={(item) => String(item.homework_id)}
//           renderItem={renderHomeworkCard}
//           contentContainerStyle={styles.listContent}
//           refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//           showsVerticalScrollIndicator={false}
//         />
//       )}

//       {/* ─── Add/Edit Modal ────────────────────────────────── */}
//       <Modal visible={addModalVisible} transparent animationType="slide">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>
//               {editingHomework ? "Edit Homework" : "New Homework Assignment"}
//             </Text>
//             <ScrollView showsVerticalScrollIndicator={false}>
//               <View style={styles.formGroup}>
//                 <Text style={styles.formLabel}>Title *</Text>
//                 <TextInput style={styles.formInput} value={form.title} onChangeText={(v) => setForm({ ...form, title: v })} placeholder="Enter title" />
//               </View>
//               <View style={styles.formGroup}>
//                 <Text style={styles.formLabel}>Description</Text>
//                 <TextInput style={[styles.formInput, styles.textArea]} value={form.description} onChangeText={(v) => setForm({ ...form, description: v })} placeholder="Enter description" multiline numberOfLines={3} />
//               </View>
//               <View style={styles.formGroup}>
//                 <Text style={styles.formLabel}>Due Date *</Text>
//                 <TouchableOpacity style={styles.datePickerButton} onPress={() => setShowDatePicker(true)}>
//                   <Text style={form.due_date ? styles.formInputText : styles.placeholderText}>
//                     {form.due_date || "Select date"}
//                   </Text>
//                 </TouchableOpacity>
//                 {showDatePicker && (
//                   <DateTimePicker
//                     value={form.due_date ? new Date(form.due_date) : new Date()}
//                     mode="date"
//                     display="default"
//                     onChange={(event, selectedDate) => {
//                       setShowDatePicker(false);
//                       if (selectedDate) {
//                         const dateStr = selectedDate.toISOString().split("T")[0];
//                         setForm({ ...form, due_date: dateStr });
//                       }
//                     }}
//                   />
//                 )}
//               </View>
//               <View style={styles.formGroup}>
//                 <Text style={styles.formLabel}>Subject *</Text>
//                 <TextInput style={styles.formInput} value={form.subject_id} onChangeText={(v) => setForm({ ...form, subject_id: v })} placeholder="Enter subject ID" />
//               </View>
//               <View style={styles.formGroup}>
//                 <Text style={styles.formLabel}>Class *</Text>
//                 <TextInput style={styles.formInput} value={form.class_id} onChangeText={(v) => setForm({ ...form, class_id: v })} placeholder="Enter class ID" />
//               </View>
//               <View style={styles.formGroup}>
//                 <Text style={styles.formLabel}>Section (optional)</Text>
//                 <TextInput style={styles.formInput} value={form.section_id} onChangeText={(v) => setForm({ ...form, section_id: v })} placeholder="Enter section ID" />
//               </View>
//             </ScrollView>
//             <View style={styles.modalActions}>
//               <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setAddModalVisible(false)}>
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleSaveHomework} disabled={formLoading}>
//                 {formLoading ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveButtonText}>Save</Text>}
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── View Homework Modal ───────────────────────────── */}
//       <Modal visible={viewModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.viewModalContent}>
//             <Text style={styles.modalTitle}>{viewTarget?.title || "Homework Details"}</Text>
//             {viewTarget && (
//               <View>
//                 <Text style={styles.viewSub}>
//                   {viewTarget.subject_name} · {viewTarget.class_name}{viewTarget.section_name ? ` ${viewTarget.section_name}` : ""} · Due {formatDateShort(viewTarget.due_date)}
//                 </Text>
//                 {viewTarget.description && (
//                   <Text style={styles.viewDescription}>{viewTarget.description}</Text>
//                 )}
//                 <View style={styles.viewAttachments}>
//                   <Text style={styles.viewAttachmentsTitle}>Attachments</Text>
//                   {(viewTarget.attachments || []).length === 0 ? (
//                     <Text style={styles.viewNoAttachments}>No attachments</Text>
//                   ) : (
//                     (viewTarget.attachments || []).map((att, idx) => (
//                       <View key={idx} style={styles.viewAttachmentItem}>
//                         <Ionicons name="document-attach" size={16} color="#5BB8D4" />
//                         <Text style={styles.viewAttachmentName}>{att.file_name || `Attachment ${idx + 1}`}</Text>
//                       </View>
//                     ))
//                   )}
//                 </View>
//               </View>
//             )}
//             <TouchableOpacity style={[styles.modalButton, styles.closeViewButton]} onPress={() => setViewModalVisible(false)}>
//               <Text style={styles.closeViewButtonText}>Close</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Delete Confirmation Modal ─────────────────────── */}
//       <Modal visible={deleteModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.confirmModalContent}>
//             <Text style={styles.confirmTitle}>Confirm Deletion</Text>
//             <Text style={styles.confirmMessage}>Are you sure you want to delete this homework assignment? This cannot be undone.</Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setDeleteModalVisible(false)}>
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={[styles.modalButton, styles.deleteButton]} onPress={handleDelete}>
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
//     backgroundColor: "#F5FBFE",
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
//   addButton: {
//     backgroundColor: "#0C1A22",
//     width: 40,
//     height: 40,
//     borderRadius: 10,
//     justifyContent: "center",
//     alignItems: "center",
//     marginLeft: "auto",
//   },

//   listContent: {
//     padding: 16,
//     paddingBottom: 40,
//   },

//   // Class Cards (Admin)
//   classGrid: {
//     justifyContent: "space-between",
//   },
//   classCard: {
//     width: (width - 48) / 2,
//     backgroundColor: "#fff",
//     borderRadius: 14,
//     padding: 16,
//     marginBottom: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderLeftWidth: 3,
//     borderLeftColor: "#CBD5E0",
//   },
//   classCardHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-start",
//     marginBottom: 10,
//   },
//   classCardIcon: {
//     width: 34,
//     height: 34,
//     borderRadius: 9,
//     backgroundColor: "#EDF7FB",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   classCardBadge: {
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     borderRadius: 12,
//   },
//   classCardBadgeText: {
//     fontSize: 11,
//     fontWeight: "600",
//   },
//   classCardTitle: {
//     fontSize: 15,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 2,
//   },
//   classCardSub: {
//     fontSize: 12,
//     color: "#64748B",
//     marginBottom: 12,
//   },
//   classCardFooter: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingTop: 8,
//     borderTopWidth: 0.5,
//     borderTopColor: "#E2E8F0",
//   },
//   classCardFooterText: {
//     fontSize: 12,
//     color: "#94A3B8",
//     marginLeft: 4,
//   },

//   // Date Groups
//   dateGroup: {
//     marginBottom: 20,
//   },
//   dateHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingHorizontal: 4,
//     paddingVertical: 8,
//   },
//   dateHeaderLeft: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 8,
//   },
//   dateIcon: {
//     width: 32,
//     height: 32,
//     borderRadius: 9,
//     backgroundColor: "#EDF7FB",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   dateTitle: {
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#1B3A50",
//   },
//   dateSub: {
//     fontSize: 12,
//     color: "#64748B",
//   },
//   dateHeaderRight: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 6,
//   },
//   dateChip: {
//     backgroundColor: "#EDF7FB",
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     borderRadius: 12,
//   },
//   dateChipText: {
//     fontSize: 12,
//     fontWeight: "700",
//     color: "#0C7DA8",
//   },
//   homeworkGrid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     justifyContent: "space-between",
//   },
//   homeworkCard: {
//     width: (width - 48) / 2,
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 14,
//     marginBottom: 12,
//     borderWidth: 1,
//     borderColor: "#E8EFF5",
//   },
//   homeworkCardTop: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginBottom: 6,
//   },
//   homeworkSubjectChip: {
//     backgroundColor: "#EDF7FB",
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     borderRadius: 12,
//   },
//   homeworkSubjectText: {
//     fontSize: 11,
//     fontWeight: "700",
//     color: "#1B3A50",
//   },
//   homeworkClassChip: {
//     backgroundColor: "#F1F5F9",
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     borderRadius: 12,
//   },
//   homeworkClassText: {
//     fontSize: 11,
//     fontWeight: "600",
//     color: "#475569",
//   },
//   homeworkTitle: {
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 4,
//   },
//   homeworkDescription: {
//     fontSize: 12,
//     color: "#64748B",
//     marginBottom: 6,
//   },
//   attachmentRow: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 4,
//     marginBottom: 6,
//   },
//   attachmentChip: {
//     backgroundColor: "#F1F5F9",
//     paddingHorizontal: 6,
//     paddingVertical: 2,
//     borderRadius: 8,
//   },
//   attachmentChipGreen: {
//     backgroundColor: "#DCFCE7",
//   },
//   attachmentChipText: {
//     fontSize: 10,
//     color: "#475569",
//   },
//   attachmentChipTextGreen: {
//     color: "#166534",
//   },
//   homeworkFooter: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginTop: 4,
//   },
//   homeworkTeacher: {
//     fontSize: 11,
//     color: "#5A7A96",
//     fontWeight: "600",
//   },
//   dueChip: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 2,
//     paddingHorizontal: 6,
//     paddingVertical: 2,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   dueChipOverdue: {
//     borderColor: "#FCA5A5",
//   },
//   dueChipText: {
//     fontSize: 10,
//     color: "#64748B",
//   },
//   dueChipTextOverdue: {
//     color: "#DC2626",
//   },

//   // Teacher Cards
//   teacherCard: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   teacherCardHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 8,
//   },
//   teacherCardChip: {
//     backgroundColor: "#EDF7FB",
//     paddingHorizontal: 10,
//     paddingVertical: 2,
//     borderRadius: 12,
//   },
//   teacherCardChipText: {
//     fontSize: 12,
//     fontWeight: "700",
//     color: "#5BB8D4",
//   },
//   teacherCardDue: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//   },
//   teacherCardDueText: {
//     fontSize: 12,
//     color: "#64748B",
//   },
//   teacherCardTitle: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 4,
//   },
//   teacherCardDescription: {
//     fontSize: 14,
//     color: "#64748B",
//     marginBottom: 8,
//   },
//   teacherCardActions: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderTopWidth: 1,
//     borderTopColor: "#F1F5F9",
//     paddingTop: 10,
//   },
//   teacherCardSubject: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#1B3A50",
//   },
//   teacherCardButtons: {
//     flexDirection: "row",
//     gap: 8,
//   },
//   teacherCardBtn: {
//     padding: 4,
//   },

//   // Empty State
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

//   // Modals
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
//     maxHeight: "90%",
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 16,
//     textAlign: "center",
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
//   textArea: {
//     height: 80,
//     textAlignVertical: "top",
//   },
//   datePickerButton: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     backgroundColor: "#fff",
//   },
//   formInputText: {
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   placeholderText: {
//     fontSize: 14,
//     color: "#94A3B8",
//   },
//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 12,
//     marginTop: 16,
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
//   saveButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   deleteButton: {
//     backgroundColor: "#C0381A",
//   },
//   deleteButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   closeViewButton: {
//     backgroundColor: "#0C1A22",
//     marginTop: 12,
//   },
//   closeViewButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   viewModalContent: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 20,
//     width: width - 40,
//   },
//   viewSub: {
//     fontSize: 14,
//     color: "#64748B",
//     marginBottom: 8,
//   },
//   viewDescription: {
//     fontSize: 15,
//     color: "#0C1A22",
//     marginBottom: 12,
//     lineHeight: 22,
//   },
//   viewAttachments: {
//     marginTop: 8,
//   },
//   viewAttachmentsTitle: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0C1A22",
//     marginBottom: 6,
//   },
//   viewNoAttachments: {
//     fontSize: 13,
//     color: "#94A3B8",
//   },
//   viewAttachmentItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 6,
//     paddingVertical: 4,
//   },
//   viewAttachmentName: {
//     fontSize: 13,
//     color: "#0C1A22",
//   },
//   confirmModalContent: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 24,
//     width: width - 48,
//   },
//   confirmTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 12,
//     textAlign: "center",
//   },
//   confirmMessage: {
//     fontSize: 15,
//     color: "#475569",
//     marginBottom: 20,
//     lineHeight: 22,
//     textAlign: "center",
//   },
// });


// ===================



// screens/HomeworkScreen.js
import React, { useState, useEffect, useCallback, useMemo, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  Alert,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Dimensions,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "@env";
import { AuthContext } from "../../context/AuthContext";

const { width } = Dimensions.get("window");

// ─── Helpers ──────────────────────────────────────────────
const formatDateLabel = (dateStr) => {
  const date = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  const normalize = (d) => d.toISOString().split("T")[0];
  if (normalize(date) === normalize(today)) return "Today";
  if (normalize(date) === normalize(yesterday)) return "Yesterday";
  return date.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const formatDateShort = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
};

const groupHomeworkByDate = (homeworkList) => {
  const map = new Map();
  homeworkList.forEach((hw) => {
    const key = new Date(hw.created_at).toISOString().split("T")[0];
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(hw);
  });
  return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
};

const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
};

// ─── Helper: Check if homework matches class-section ─────
const homeworkMatchesClassSection = (hw, cls) => {
  if (String(hw.class_id) !== String(cls.class_id)) return false;
  if (!cls.section_id) return !hw.section_id;
  return !hw.section_id || String(hw.section_id) === String(cls.section_id);
};

// ─── Main Component ──────────────────────────────────────
export default function HomeworkScreen({ navigation, route }) {
  const { userData } = useContext(AuthContext);
  const schoolId = route.params?.schoolId || route.params?.params?.schoolId || 1;
  const forceTeacherView = route.params?.forceTeacherView || false;
  
  // ─── Role Detection ─────────────────────────────────────
  const isTeacher = userData?.role === "TEACHER";
  const isAdmin = userData?.role === "ADMIN" || userData?.role === "OFFICE_ADMIN";
  const isAdminMode = !forceTeacherView && isAdmin;

  // ─── State ──────────────────────────────────────────────
  const [homework, setHomework] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [subjects, setSubjects] = useState([]);

  // Modals
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editingHomework, setEditingHomework] = useState(null);
  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [viewTarget, setViewTarget] = useState(null);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);

  // Add/Edit form
  const [form, setForm] = useState({
    title: "",
    description: "",
    due_date: "",
    subject_id: "",
    class_id: "",
    section_id: "",
  });
  const [formLoading, setFormLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // ─── Fetch Homework ─────────────────────────────────────
  const fetchHomework = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ school_id: schoolId });
      if (isTeacher && !isAdminMode) {
        params.set('teacher_id', userData?.teacher_id || userData?.user_id);
      }
      const url = `${API_URL}/homework?${params.toString()}`;
      console.log('🟢 Fetching homework from:', url);
      const response = await fetch(url);
      const data = await response.json();
      setHomework(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('🔴 Error fetching homework:', error);
      Alert.alert("Error", "Failed to load homework.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [schoolId, isTeacher, isAdminMode, userData]);

  const fetchClasses = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/classes?school_id=${schoolId}`);
      const data = await response.json();
      setClasses(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch classes:", error);
    }
  }, [schoolId]);

  const fetchSubjects = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/staff/subjects?school_id=${schoolId}`);
      const data = await response.json();
      setSubjects(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch subjects:", error);
    }
  }, [schoolId]);

  useEffect(() => {
    fetchHomework();
    if (isAdminMode) {
      fetchClasses();
      fetchSubjects();
    }
  }, [fetchHomework, fetchClasses, fetchSubjects, isAdminMode]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchHomework();
    if (isAdminMode) {
      fetchClasses();
      fetchSubjects();
    }
  };

  // ─── Filter for selected class ──────────────────────────
  const selectedHomework = useMemo(() => {
    if (!isAdminMode || !selectedClass) return homework;
    return homework.filter((hw) => homeworkMatchesClassSection(hw, selectedClass));
  }, [homework, isAdminMode, selectedClass]);

  // ─── Class Cards (Admin) ─────────────────────────────────
  const classCards = useMemo(() => {
    return classes.flatMap((cls) => {
      const sections = cls.sections || [];
      if (!sections.length) {
        return [{
          class_id: cls.class_id,
          class_name: cls.class_name || cls.name,
          section_id: null,
          section_name: '',
        }];
      }
      return sections.map((section) => ({
        class_id: cls.class_id,
        class_name: cls.class_name || cls.name,
        section_id: section.section_id,
        section_name: section.name,
      }));
    });
  }, [classes]);

  // ─── Render Class Card ──────────────────────────────────
  const renderClassCard = ({ item: cls }) => {
    const count = homework.filter((hw) => homeworkMatchesClassSection(hw, cls)).length;
    const hasHomework = count > 0;

    return (
      <TouchableOpacity
        style={[styles.classCard, { borderLeftColor: hasHomework ? "#5BB8D4" : "#CBD5E0" }]}
        onPress={() => setSelectedClass(cls)}
        activeOpacity={0.8}
      >
        <View style={styles.classCardHeader}>
          <View style={styles.classCardIcon}>
            <Ionicons name="document-text" size={18} color="#5BB8D4" />
          </View>
          <View style={[styles.classCardBadge, { backgroundColor: hasHomework ? "#EDF7FB" : "#F1F5F9" }]}>
            <Text style={[styles.classCardBadgeText, { color: hasHomework ? "#0C7DA8" : "#94A3B8" }]}>
              {hasHomework ? `${count} assigned` : "None"}
            </Text>
          </View>
        </View>
        <Text style={styles.classCardTitle}>
          Class {cls.class_name}{cls.section_name ? ` – ${cls.section_name}` : ""}
        </Text>
        <Text style={styles.classCardSub}>Class section</Text>
        <View style={styles.classCardFooter}>
          <Ionicons name="arrow-forward" size={14} color="#94A3B8" />
          <Text style={styles.classCardFooterText}>Tap to view homework</Text>
        </View>
      </TouchableOpacity>
    );
  };

  // ─── Render Date Group (Admin) ──────────────────────────
  const renderDateGroup = ({ item: [dateKey, items] }) => {
    const [collapsed, setCollapsed] = useState(false);

    return (
      <View style={styles.dateGroup}>
        <TouchableOpacity style={styles.dateHeader} onPress={() => setCollapsed(!collapsed)} activeOpacity={0.7}>
          <View style={styles.dateHeaderLeft}>
            <View style={styles.dateIcon}>
              <Ionicons name="calendar" size={16} color="#5BB8D4" />
            </View>
            <View>
              <Text style={styles.dateTitle}>{formatDateLabel(dateKey)}</Text>
              <Text style={styles.dateSub}>{items.length} homework assignment{items.length !== 1 ? "s" : ""}</Text>
            </View>
          </View>
          <View style={styles.dateHeaderRight}>
            <View style={styles.dateChip}>
              <Text style={styles.dateChipText}>{items.length}</Text>
            </View>
            <Ionicons name={collapsed ? "chevron-down" : "chevron-up"} size={18} color="#94A3B8" />
          </View>
        </TouchableOpacity>

        {!collapsed && (
          <View style={styles.homeworkGrid}>
            {items.map((hw) => {
              const dueDate = new Date(hw.due_date);
              const isOverdue = dueDate < new Date();
              const attachments = hw.attachments || [];
              const assignmentCount = attachments.filter((a) => a.type === "assignment").length;
              const correctionCount = attachments.filter((a) => a.type === "correction").length;

              return (
                <TouchableOpacity
                  key={hw.homework_id}
                  style={[styles.homeworkCard, { borderColor: isOverdue ? "rgba(192,56,26,0.2)" : "#E8EFF5" }]}
                  onPress={() => openView(hw)}
                  activeOpacity={0.7}
                >
                  <View style={styles.homeworkCardTop}>
                    <View style={styles.homeworkSubjectChip}>
                      <Text style={styles.homeworkSubjectText}>{hw.subject_name}</Text>
                    </View>
                    <View style={styles.homeworkClassChip}>
                      <Text style={styles.homeworkClassText}>
                        {hw.class_name}{hw.section_name ? ` – ${hw.section_name}` : ""}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.homeworkTitle}>{hw.title}</Text>
                  {hw.description && (
                    <Text style={styles.homeworkDescription} numberOfLines={2}>
                      {hw.description}
                    </Text>
                  )}
                  {(attachments.length > 0) && (
                    <View style={styles.attachmentRow}>
                      {assignmentCount > 0 && (
                        <View style={styles.attachmentChip}>
                          <Text style={styles.attachmentChipText}>{assignmentCount} file{assignmentCount > 1 ? "s" : ""}</Text>
                        </View>
                      )}
                      {correctionCount > 0 && (
                        <View style={[styles.attachmentChip, styles.attachmentChipGreen]}>
                          <Text style={[styles.attachmentChipText, styles.attachmentChipTextGreen]}>
                            {correctionCount} corrected
                          </Text>
                        </View>
                      )}
                    </View>
                  )}
                  <View style={styles.homeworkFooter}>
                    <Text style={styles.homeworkTeacher}>{hw.teacher_name || "—"}</Text>
                    <View style={[styles.dueChip, isOverdue && styles.dueChipOverdue]}>
                      <Ionicons name="calendar" size={12} color={isOverdue ? "#DC2626" : "#64748B"} />
                      <Text style={[styles.dueChipText, isOverdue && styles.dueChipTextOverdue]}>
                        Due {formatDateShort(hw.due_date)}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>
    );
  };

  // ─── Render Teacher Homework Card ──────────────────────
  const renderHomeworkCard = ({ item: hw }) => {
    const attachments = hw.attachments || [];
    const assignmentCount = attachments.filter((a) => a.type === "assignment").length;
    const correctionCount = attachments.filter((a) => a.type === "correction").length;

    return (
      <View style={styles.teacherCard}>
        <View style={styles.teacherCardHeader}>
          <View style={styles.teacherCardChip}>
            <Text style={styles.teacherCardChipText}>
              {hw.class_name}{hw.section_name ? ` ${hw.section_name}` : ""}
            </Text>
          </View>
          <View style={styles.teacherCardDue}>
            <Ionicons name="calendar" size={14} color="#64748B" />
            <Text style={styles.teacherCardDueText}>Due: {formatDateShort(hw.due_date)}</Text>
          </View>
        </View>
        <Text style={styles.teacherCardTitle}>{hw.title}</Text>
        {hw.description && (
          <Text style={styles.teacherCardDescription} numberOfLines={2}>{hw.description}</Text>
        )}
        <View style={styles.attachmentRow}>
          {assignmentCount > 0 && (
            <View style={styles.attachmentChip}>
              <Text style={styles.attachmentChipText}>{assignmentCount} assignment</Text>
            </View>
          )}
          {correctionCount > 0 && (
            <View style={[styles.attachmentChip, styles.attachmentChipGreen]}>
              <Text style={[styles.attachmentChipText, styles.attachmentChipTextGreen]}>
                {correctionCount} corrected
              </Text>
            </View>
          )}
        </View>
        <View style={styles.teacherCardActions}>
          <Text style={styles.teacherCardSubject}>{hw.subject_name}</Text>
          <View style={styles.teacherCardButtons}>
            <TouchableOpacity style={styles.teacherCardBtn} onPress={() => openView(hw)}>
              <Ionicons name="eye-outline" size={18} color="#5BB8D4" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.teacherCardBtn} onPress={() => {
              navigation.navigate("HomeworkStatus", { homeworkId: hw.homework_id });
            }}>
              <Ionicons name="checkmark-circle-outline" size={18} color="#1B3A50" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.teacherCardBtn} onPress={() => openEdit(hw)}>
              <Ionicons name="create-outline" size={18} color="#1B3A50" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.teacherCardBtn} onPress={() => confirmDelete(hw.homework_id)}>
              <Ionicons name="trash-outline" size={18} color="#C0381A" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  // ─── Handlers ─────────────────────────────────────────────
  const openView = async (hw) => {
    try {
      const response = await fetch(`${API_URL}/homework/${hw.homework_id}`);
      const data = await response.json();
      setViewTarget(data);
    } catch {
      setViewTarget(hw);
    }
    setViewModalVisible(true);
  };

  const openEdit = (hw) => {
    setEditingHomework(hw);
    setForm({
      title: hw.title || "",
      description: hw.description || "",
      due_date: hw.due_date || "",
      subject_id: hw.subject_id || "",
      class_id: hw.class_id || "",
      section_id: hw.section_id || "",
    });
    setAddModalVisible(true);
  };

  const confirmDelete = (id) => {
    setDeleteTargetId(id);
    setDeleteModalVisible(true);
  };

  const handleDelete = async () => {
    if (!deleteTargetId) return;
    try {
      const response = await fetch(`${API_URL}/homework/${deleteTargetId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Delete failed");
      Alert.alert("Success", "Homework deleted.");
      setDeleteModalVisible(false);
      setDeleteTargetId(null);
      fetchHomework();
    } catch (error) {
      Alert.alert("Error", "Failed to delete homework.");
    }
  };

  const openAdd = () => {
    setEditingHomework(null);
    setForm({
      title: "",
      description: "",
      due_date: "",
      subject_id: "",
      class_id: "",
      section_id: "",
    });
    setAddModalVisible(true);
  };

  const handleSaveHomework = async () => {
    if (!form.title.trim() || !form.due_date || !form.subject_id || !form.class_id) {
      Alert.alert("Validation", "Please fill in all required fields.");
      return;
    }
    setFormLoading(true);
    try {
      const payload = {
        title: form.title,
        description: form.description || "",
        due_date: form.due_date,
        subject_id: form.subject_id,
        class_id: form.class_id,
        section_id: form.section_id || null,
      };
      const url = editingHomework
        ? `${API_URL}/homework/${editingHomework.homework_id}`
        : `${API_URL}/homework`;
      const method = editingHomework ? "PUT" : "POST";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Save failed");
      Alert.alert("Success", editingHomework ? "Homework updated." : "Homework assigned.");
      setAddModalVisible(false);
      fetchHomework();
    } catch (error) {
      Alert.alert("Error", "Failed to save homework.");
    } finally {
      setFormLoading(false);
    }
  };

  // ─── Render ──────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading homework...</Text>
      </SafeAreaView>
    );
  }

  // ─── Admin View: Class Selection ────────────────────────
  if (isAdminMode && !selectedClass) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </TouchableOpacity>
          <View style={styles.headerIcon}>
            <Ionicons name="document-text" size={22} color="#fff" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Homework Management</Text>
            <Text style={styles.headerSub}>Select a class-section card to view homework.</Text>
          </View>
        </View>

        {classCards.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No class sections available</Text>
          </View>
        ) : (
          <FlatList
            data={classCards}
            keyExtractor={(item) => `${item.class_id}_${item.section_id || "all"}`}
            renderItem={renderClassCard}
            numColumns={2}
            columnWrapperStyle={styles.classGrid}
            contentContainerStyle={styles.listContent}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            showsVerticalScrollIndicator={false}
          />
        )}
      </SafeAreaView>
    );
  }

  // ─── Admin View: Homework List (Date-wise) ──────────────
  if (isAdminMode && selectedClass) {
    const grouped = groupHomeworkByDate(selectedHomework);

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setSelectedClass(null)} style={styles.backButton}>
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>
              Class {selectedClass.class_name}{selectedClass.section_name ? ` – ${selectedClass.section_name}` : ""}
            </Text>
            <Text style={styles.headerSub}>
              {selectedHomework.length} assignment{selectedHomework.length !== 1 ? "s" : ""} · grouped by assigned date
            </Text>
          </View>
          <TouchableOpacity style={styles.addButton} onPress={openAdd}>
            <Ionicons name="add" size={22} color="#fff" />
          </TouchableOpacity>
        </View>

        {selectedHomework.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No homework assigned yet</Text>
          </View>
        ) : (
          <FlatList
            data={grouped}
            keyExtractor={(item) => item[0]}
            renderItem={renderDateGroup}
            contentContainerStyle={styles.listContent}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            showsVerticalScrollIndicator={false}
          />
        )}
      </SafeAreaView>
    );
  }

  // ─── Teacher View ────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={26} color="#111827" />
        </TouchableOpacity>
        <View style={styles.headerIcon}>
          <Ionicons name="document-text" size={22} color="#fff" />
        </View>
        <View>
          <Text style={styles.headerTitle}>Homework Management</Text>
          <Text style={styles.headerSub}>Manage assignments for your classes</Text>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={openAdd}>
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {homework.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="document-text-outline" size={48} color="#CBD5E1" />
          <Text style={styles.emptyTitle}>No homework assigned</Text>
        </View>
      ) : (
        <FlatList
          data={homework}
          keyExtractor={(item) => String(item.homework_id)}
          renderItem={renderHomeworkCard}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* ─── Add/Edit Modal ────────────────────────────────── */}
      <Modal visible={addModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingHomework ? "Edit Homework" : "New Homework Assignment"}
            </Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Title *</Text>
                <TextInput style={styles.formInput} value={form.title} onChangeText={(v) => setForm({ ...form, title: v })} placeholder="Enter title" />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Description</Text>
                <TextInput style={[styles.formInput, styles.textArea]} value={form.description} onChangeText={(v) => setForm({ ...form, description: v })} placeholder="Enter description" multiline numberOfLines={3} />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Due Date *</Text>
                <TouchableOpacity style={styles.datePickerButton} onPress={() => setShowDatePicker(true)}>
                  <Text style={form.due_date ? styles.formInputText : styles.placeholderText}>
                    {form.due_date || "Select date"}
                  </Text>
                </TouchableOpacity>
                {showDatePicker && (
                  <DateTimePicker
                    value={form.due_date ? new Date(form.due_date) : new Date()}
                    mode="date"
                    display="default"
                    onChange={(event, selectedDate) => {
                      setShowDatePicker(false);
                      if (selectedDate) {
                        const dateStr = selectedDate.toISOString().split("T")[0];
                        setForm({ ...form, due_date: dateStr });
                      }
                    }}
                  />
                )}
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Subject *</Text>
                <View style={styles.dropdownWrapper}>
                  <TouchableOpacity 
                    style={styles.dropdown}
                    onPress={() => {
                      Alert.alert(
                        "Select Subject",
                        "",
                        subjects.map((s) => ({
                          text: s.subject_name,
                          onPress: () => setForm({ ...form, subject_id: String(s.subject_id) }),
                        }))
                      );
                    }}
                  >
                    <Text style={form.subject_id ? styles.dropdownText : styles.dropdownPlaceholder}>
                      {subjects.find(s => String(s.subject_id) === form.subject_id)?.subject_name || "Select subject"}
                    </Text>
                    <Ionicons name="chevron-down" size={18} color="#94A3B8" />
                  </TouchableOpacity>
                </View>
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Class *</Text>
                <View style={styles.dropdownWrapper}>
                  <TouchableOpacity 
                    style={styles.dropdown}
                    onPress={() => {
                      Alert.alert(
                        "Select Class",
                        "",
                        classes.map((c) => ({
                          text: c.class_name,
                          onPress: () => setForm({ ...form, class_id: String(c.class_id) }),
                        }))
                      );
                    }}
                  >
                    <Text style={form.class_id ? styles.dropdownText : styles.dropdownPlaceholder}>
                      {classes.find(c => String(c.class_id) === form.class_id)?.class_name || "Select class"}
                    </Text>
                    <Ionicons name="chevron-down" size={18} color="#94A3B8" />
                  </TouchableOpacity>
                </View>
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>Section (optional)</Text>
                <View style={styles.dropdownWrapper}>
                  <TouchableOpacity 
                    style={styles.dropdown}
                    onPress={() => {
                      const selectedClass = classes.find(c => String(c.class_id) === form.class_id);
                      if (!selectedClass) {
                        Alert.alert("Info", "Please select a class first.");
                        return;
                      }
                      const sections = selectedClass.sections || [];
                      Alert.alert(
                        "Select Section",
                        "",
                        [{ text: "None", onPress: () => setForm({ ...form, section_id: "" }) }],
                        ...sections.map((s) => ({
                          text: s.name,
                          onPress: () => setForm({ ...form, section_id: String(s.section_id) }),
                        }))
                      );
                    }}
                  >
                    <Text style={form.section_id ? styles.dropdownText : styles.dropdownPlaceholder}>
                      {form.section_id 
                        ? classes.find(c => String(c.class_id) === form.class_id)?.sections?.find(s => String(s.section_id) === form.section_id)?.name || "Select section"
                        : "None"}
                    </Text>
                    <Ionicons name="chevron-down" size={18} color="#94A3B8" />
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setAddModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleSaveHomework} disabled={formLoading}>
                {formLoading ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveButtonText}>Save</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── View Homework Modal ───────────────────────────── */}
      <Modal visible={viewModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.viewModalContent}>
            <Text style={styles.modalTitle}>{viewTarget?.title || "Homework Details"}</Text>
            {viewTarget && (
              <View>
                <Text style={styles.viewSub}>
                  {viewTarget.subject_name} · {viewTarget.class_name}{viewTarget.section_name ? ` ${viewTarget.section_name}` : ""} · Due {formatDateShort(viewTarget.due_date)}
                </Text>
                {viewTarget.description && (
                  <Text style={styles.viewDescription}>{viewTarget.description}</Text>
                )}
                <View style={styles.viewAttachments}>
                  <Text style={styles.viewAttachmentsTitle}>Attachments</Text>
                  {(viewTarget.attachments || []).length === 0 ? (
                    <Text style={styles.viewNoAttachments}>No attachments</Text>
                  ) : (
                    (viewTarget.attachments || []).map((att, idx) => (
                      <View key={idx} style={styles.viewAttachmentItem}>
                        <Ionicons name="document-attach" size={16} color="#5BB8D4" />
                        <Text style={styles.viewAttachmentName}>{att.file_name || `Attachment ${idx + 1}`}</Text>
                      </View>
                    ))
                  )}
                </View>
              </View>
            )}
            <TouchableOpacity style={[styles.modalButton, styles.closeViewButton]} onPress={() => setViewModalVisible(false)}>
              <Text style={styles.closeViewButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ─── Delete Confirmation Modal ─────────────────────── */}
      <Modal visible={deleteModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.confirmModalContent}>
            <Text style={styles.confirmTitle}>Confirm Deletion</Text>
            <Text style={styles.confirmMessage}>Are you sure you want to delete this homework assignment? This cannot be undone.</Text>
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setDeleteModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.deleteButton]} onPress={handleDelete}>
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
    backgroundColor: "#F5FBFE",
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
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
  },
  headerSub: {
    fontSize: 13,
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
    marginLeft: "auto",
  },

  listContent: {
    padding: 16,
    paddingBottom: 40,
  },

  // ─── Class Cards (Admin) ──────────────────────────────────
  classGrid: {
    justifyContent: "space-between",
  },
  classCard: {
    width: (width - 48) / 2,
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderLeftWidth: 3,
    borderLeftColor: "#CBD5E0",
  },
  classCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  classCardIcon: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: "#EDF7FB",
    justifyContent: "center",
    alignItems: "center",
  },
  classCardBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  classCardBadgeText: {
    fontSize: 11,
    fontWeight: "600",
  },
  classCardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 2,
  },
  classCardSub: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 12,
  },
  classCardFooter: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 8,
    borderTopWidth: 0.5,
    borderTopColor: "#E2E8F0",
  },
  classCardFooterText: {
    fontSize: 12,
    color: "#94A3B8",
    marginLeft: 4,
  },

  // ─── Date Groups (Admin) ─────────────────────────────────
  dateGroup: {
    marginBottom: 20,
  },
  dateHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  dateHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  dateIcon: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: "#EDF7FB",
    justifyContent: "center",
    alignItems: "center",
  },
  dateTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1B3A50",
  },
  dateSub: {
    fontSize: 12,
    color: "#64748B",
  },
  dateHeaderRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dateChip: {
    backgroundColor: "#EDF7FB",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  dateChipText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0C7DA8",
  },
  homeworkGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  homeworkCard: {
    width: (width - 48) / 2,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E8EFF5",
  },
  homeworkCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  homeworkSubjectChip: {
    backgroundColor: "#EDF7FB",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  homeworkSubjectText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#1B3A50",
  },
  homeworkClassChip: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  homeworkClassText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#475569",
  },
  homeworkTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 4,
  },
  homeworkDescription: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 6,
  },
  attachmentRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    marginBottom: 6,
  },
  attachmentChip: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  attachmentChipGreen: {
    backgroundColor: "#DCFCE7",
  },
  attachmentChipText: {
    fontSize: 10,
    color: "#475569",
  },
  attachmentChipTextGreen: {
    color: "#166534",
  },
  homeworkFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  homeworkTeacher: {
    fontSize: 11,
    color: "#5A7A96",
    fontWeight: "600",
  },
  dueChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  dueChipOverdue: {
    borderColor: "#FCA5A5",
  },
  dueChipText: {
    fontSize: 10,
    color: "#64748B",
  },
  dueChipTextOverdue: {
    color: "#DC2626",
  },

  // ─── Teacher Cards ───────────────────────────────────────
  teacherCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  teacherCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  teacherCardChip: {
    backgroundColor: "#EDF7FB",
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 12,
  },
  teacherCardChipText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#5BB8D4",
  },
  teacherCardDue: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  teacherCardDueText: {
    fontSize: 12,
    color: "#64748B",
  },
  teacherCardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 4,
  },
  teacherCardDescription: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 8,
  },
  teacherCardActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 10,
  },
  teacherCardSubject: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1B3A50",
  },
  teacherCardButtons: {
    flexDirection: "row",
    gap: 8,
  },
  teacherCardBtn: {
    padding: 4,
  },

  // ─── Empty State ─────────────────────────────────────────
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

  // ─── Dropdown ────────────────────────────────────────────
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
    maxHeight: "90%",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 16,
    textAlign: "center",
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
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  datePickerButton: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  formInputText: {
    fontSize: 14,
    color: "#0C1A22",
  },
  placeholderText: {
    fontSize: 14,
    color: "#94A3B8",
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 16,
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
  saveButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  deleteButton: {
    backgroundColor: "#C0381A",
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  closeViewButton: {
    backgroundColor: "#0C1A22",
    marginTop: 12,
  },
  closeViewButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  viewModalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 40,
  },
  viewSub: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 8,
  },
  viewDescription: {
    fontSize: 15,
    color: "#0C1A22",
    marginBottom: 12,
    lineHeight: 22,
  },
  viewAttachments: {
    marginTop: 8,
  },
  viewAttachmentsTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C1A22",
    marginBottom: 6,
  },
  viewNoAttachments: {
    fontSize: 13,
    color: "#94A3B8",
  },
  viewAttachmentItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 4,
  },
  viewAttachmentName: {
    fontSize: 13,
    color: "#0C1A22",
  },
  confirmModalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: width - 48,
  },
  confirmTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 12,
    textAlign: "center",
  },
  confirmMessage: {
    fontSize: 15,
    color: "#475569",
    marginBottom: 20,
    lineHeight: 22,
    textAlign: "center",
  },
});

