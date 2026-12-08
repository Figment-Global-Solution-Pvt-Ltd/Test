// // screens/Examination/ExamScheduleScreen.js

// import React, { useState, useEffect, useCallback } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   ActivityIndicator,
//   Alert,
//   Modal,
//   TextInput,
//   Switch,
//   FlatList,
//   Dimensions,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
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
//   goldDark: "#C9A800",
//   success: "#1A4A3A",
//   danger: "#C0381A",
//   textPrimary: "#0C1A22",
//   textSecondary: "#64748B",
//   textMuted: "#94A3B8",
//   border: "#E2E8F0",
//   background: "#F8FAFC",
//   surface: "#FFFFFF",
//   chipBg: "rgba(245,216,0,0.25)",
//   chipText: "#4A3600",
//   componentBg: "rgba(91,184,212,0.04)",
// };

// // ─── Helper ──────────────────────────────────────────────
// const formatDate = (dateStr) => {
//   if (!dateStr) return "";
//   const d = new Date(dateStr);
//   return d.toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// };

// // ─── Main Component ──────────────────────────────────────

// export default function ExamScheduleScreen({ navigation, route }) {
//   const { classId, subjectId, section_id } = route.params || {};
//   const { userData } = React.useContext(AuthContext);

//   // ─── State ──────────────────────────────────────────────
//   const [terms, setTerms] = useState([]);
//   const [selectedTermId, setSelectedTermId] = useState("");
//   const [loadingTerms, setLoadingTerms] = useState(true);
//   const [loadingStructure, setLoadingStructure] = useState(false);
//   const [saving, setSaving] = useState(false);

//   const [availableClassExams, setAvailableClassExams] = useState([]);
//   const [examNames, setExamNames] = useState([]);
//   const [examNameInput, setExamNameInput] = useState("");

//   const [passingMarks, setPassingMarks] = useState("");
//   const [components, setComponents] = useState([
//     { exam_name: "", component_name: "", max_marks: "", is_internal: false },
//   ]);

//   // Dropdown modal state
//   const [dropdownVisible, setDropdownVisible] = useState(false);
//   const [dropdownOptions, setDropdownOptions] = useState([]);
//   const [dropdownTarget, setDropdownTarget] = useState(null); // { componentIndex, field }

//   // ─── Fetch Terms ──────────────────────────────────────────
//   useEffect(() => {
//     const fetchTerms = async () => {
//       try {
//         const response = await fetch(`${API_URL}/exams/terms`);
//         if (!response.ok) throw new Error("Failed to fetch terms");
//         const data = await response.json();
//         setTerms(data || []);
//         if (data && data.length > 0) {
//           setSelectedTermId(data[0].term_id);
//         }
//       } catch (error) {
//         Alert.alert("Error", "Failed to load exam terms.");
//       } finally {
//         setLoadingTerms(false);
//       }
//     };
//     fetchTerms();
//   }, []);

//   // ─── Fetch Available Class Exams ──────────────────────────
//   useEffect(() => {
//     if (!selectedTermId || !classId) return;
//     const fetchClassExams = async () => {
//       try {
//         const params = new URLSearchParams();
//         params.append("term_id", selectedTermId);
//         params.append("class_id", classId);
//         if (section_id) params.append("section_id", section_id);
//         const response = await fetch(`${API_URL}/exams/class-exams?${params.toString()}`);
//         if (!response.ok) throw new Error("Failed to fetch class exams");
//         const data = await response.json();
//         setAvailableClassExams(data || []);
//       } catch (error) {
//         console.error("Failed to fetch class exams:", error);
//       }
//     };
//     fetchClassExams();
//   }, [selectedTermId, classId, section_id]);

//   // ─── Load Existing Structure ──────────────────────────────
//   useEffect(() => {
//     if (!selectedTermId || !classId || !subjectId) return;

//     const fetchStructure = async () => {
//       setLoadingStructure(true);
//       try {
//         const params = new URLSearchParams();
//         params.append("term_id", selectedTermId);
//         params.append("class_id", classId);
//         params.append("subject_id", subjectId);
//         if (section_id) params.append("section_id", section_id);
//         const response = await fetch(`${API_URL}/exams/structure?${params.toString()}`);
//         if (!response.ok) throw new Error("Failed to fetch structure");
//         const data = await response.json();
//         if (data && data.components) {
//           setMaxMarks(data.max_marks ?? "");
//           setPassingMarks(data.passing_marks ?? "");
//           setExamNames(data.exam_names || []);
//           setComponents(data.components.length > 0 ? data.components : [{ exam_name: "", component_name: "", max_marks: "", is_internal: false }]);
//         } else {
//           // No structure yet
//           setMaxMarks("");
//           setPassingMarks("");
//           setExamNames([]);
//           setComponents([{ exam_name: "", component_name: "", max_marks: "", is_internal: false }]);
//         }
//       } catch (error) {
//         console.error("Error fetching structure:", error);
//       } finally {
//         setLoadingStructure(false);
//       }
//     };
//     fetchStructure();
//   }, [selectedTermId, classId, subjectId, section_id]);

//   // ─── Compute Total Max Marks ──────────────────────────────
//   const computedMaxMarks = components.reduce((sum, c) => sum + (Number(c.max_marks) || 0), 0);

//   // ─── Handlers ──────────────────────────────────────────────
//   const handleAddComponent = () => {
//     setComponents([
//       ...components,
//       { exam_name: "", component_name: "", max_marks: "", is_internal: false },
//     ]);
//   };

//   const handleRemoveComponent = (idx) => {
//     if (components.length === 1) {
//       Alert.alert("Validation", "At least one component is required.");
//       return;
//     }
//     setComponents(components.filter((_, i) => i !== idx));
//   };

//   const handleChangeComponent = (idx, field, value) => {
//     const updated = [...components];
//     updated[idx] = { ...updated[idx], [field]: value };
//     setComponents(updated);
//   };

//   const handleAddExamName = () => {
//     const trimmed = examNameInput.trim();
//     if (trimmed && !examNames.includes(trimmed)) {
//       setExamNames([...examNames, trimmed]);
//       setExamNameInput("");
//     }
//   };

//   const handleRemoveExamName = (name) => {
//     setExamNames(examNames.filter((n) => n !== name));
//   };

//   const openDropdown = (idx, field) => {
//     const options = examNames.length > 0 ? examNames : ["No exams available"];
//     setDropdownOptions(options);
//     setDropdownTarget({ componentIndex: idx, field });
//     setDropdownVisible(true);
//   };

//   const handleDropdownSelect = (value) => {
//     if (dropdownTarget) {
//       handleChangeComponent(dropdownTarget.componentIndex, dropdownTarget.field, value);
//     }
//     setDropdownVisible(false);
//   };

//   const handleSave = async () => {
//     if (!selectedTermId) {
//       Alert.alert("Validation", "Please select an exam term.");
//       return;
//     }
//     if (!passingMarks || isNaN(passingMarks) || Number(passingMarks) <= 0) {
//       Alert.alert("Validation", "Please enter valid Passing Marks.");
//       return;
//     }
//     if (components.some((c) => !c.component_name.trim())) {
//       Alert.alert("Validation", "Each component must have a name.");
//       return;
//     }
//     if (computedMaxMarks === 0) {
//       Alert.alert("Validation", "Please enter Max Marks for at least one component.");
//       return;
//     }

//     setSaving(true);
//     try {
//       const payload = {
//         term_id: selectedTermId,
//         class_id: classId,
//         subject_id: subjectId,
//         section_id: section_id || undefined,
//         max_marks: computedMaxMarks,
//         passing_marks: Number(passingMarks),
//         exam_names: examNames,
//         components: components.map((c) => ({
//           component_id: c.component_id || undefined,
//           exam_name: c.exam_name,
//           component_name: c.component_name,
//           max_marks: Number(c.max_marks) || 0,
//           is_internal: Boolean(c.is_internal),
//         })),
//       };
//       const response = await fetch(`${API_URL}/exams/structure`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Failed to save");
//       Alert.alert("Success", "Exam structure saved successfully!");
//       // Refresh structure
//       const params = new URLSearchParams();
//       params.append("term_id", selectedTermId);
//       params.append("class_id", classId);
//       params.append("subject_id", subjectId);
//       if (section_id) params.append("section_id", section_id);
//       const refreshRes = await fetch(`${API_URL}/exams/structure?${params.toString()}`);
//       if (refreshRes.ok) {
//         const data = await refreshRes.json();
//         if (data) {
//           setMaxMarks(data.max_marks ?? "");
//           setPassingMarks(data.passing_marks ?? "");
//           setExamNames(data.exam_names || []);
//           setComponents(data.components?.length > 0 ? data.components : [{ exam_name: "", component_name: "", max_marks: "", is_internal: false }]);
//         }
//       }
//     } catch (error) {
//       Alert.alert("Error", "Failed to save exam structure.");
//     } finally {
//       setSaving(false);
//     }
//   };

//   // ─── Render Component Item ──────────────────────────────
//   const renderComponentItem = ({ item, index }) => {
//     const currentExamName = item.exam_name || "";
//     const isExamNameSelected = currentExamName !== "";
//     const examNameLabel = isExamNameSelected ? currentExamName : "Select Exam";

//     return (
//       <View style={styles.componentRow}>
//         {/* Exam Name Dropdown */}
//         <TouchableOpacity
//           style={styles.componentField}
//           onPress={() => openDropdown(index, "exam_name")}
//         >
//           <Text style={[styles.componentLabel, isExamNameSelected && styles.componentLabelSelected]}>
//             {examNameLabel}
//           </Text>
//           <Ionicons name="chevron-down" size={18} color={COLORS.textMuted} />
//         </TouchableOpacity>

//         {/* Component Name Input */}
//         <TextInput
//           style={[styles.componentField, styles.componentInput]}
//           placeholder="Component Name"
//           placeholderTextColor={COLORS.textMuted}
//           value={item.component_name}
//           onChangeText={(text) => handleChangeComponent(index, "component_name", text)}
//         />

//         {/* Max Marks Input */}
//         <TextInput
//           style={[styles.componentField, styles.componentInputSmall]}
//           placeholder="Max Marks"
//           placeholderTextColor={COLORS.textMuted}
//           keyboardType="numeric"
//           value={item.max_marks}
//           onChangeText={(text) => handleChangeComponent(index, "max_marks", text)}
//         />

//         {/* Internal Switch */}
//         <View style={styles.componentSwitch}>
//           <Switch
//             value={Boolean(item.is_internal)}
//             onValueChange={(val) => handleChangeComponent(index, "is_internal", val)}
//             trackColor={{ false: "#E2E8F0", true: COLORS.secondary }}
//             thumbColor={item.is_internal ? "#fff" : "#f4f3f4"}
//           />
//           <Text style={styles.componentSwitchLabel}>Internal</Text>
//         </View>

//         {/* Delete Button */}
//         <TouchableOpacity
//           style={styles.componentDelete}
//           onPress={() => handleRemoveComponent(index)}
//         >
//           <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
//         </TouchableOpacity>
//       </View>
//     );
//   };

//   // ─── Loading State ──────────────────────────────────────
//   if (loadingTerms) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color={COLORS.secondary} />
//         <Text style={styles.loadingText}>Loading...</Text>
//       </SafeAreaView>
//     );
//   }

//   // ─── Main Render ──────────────────────────────────────

//   return (
//     <SafeAreaView style={styles.container}>
//       <ScrollView
//         contentContainerStyle={styles.scrollContent}
//         showsVerticalScrollIndicator={false}
//       >
//         {/* ─── Header ──────────────────────────────────────────── */}
//         <View style={styles.header}>
//           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
//             <Text style={styles.backText}>Back</Text>
//           </TouchableOpacity>
//           <Text style={styles.headerTitle}>Exam Schedule Setup</Text>
//           <Text style={styles.headerSub}>
//             Class ID: {classId} / Subject ID: {subjectId}
//           </Text>
//         </View>

//         {/* ─── General Settings ────────────────────────────────── */}
//         <View style={styles.card}>
//           <Text style={styles.cardTitle}>General Settings</Text>
//           <View style={styles.settingsRow}>
//             <View style={styles.settingsField}>
//               <Text style={styles.settingsLabel}>Exam Term *</Text>
//               <TouchableOpacity
//                 style={styles.dropdown}
//                 onPress={() => {
//                   const options = terms.map((t) => t.term_name);
//                   Alert.alert(
//                     "Select Exam Term",
//                     "",
//                     terms.map((t) => ({
//                       text: t.term_name,
//                       onPress: () => setSelectedTermId(t.term_id),
//                     }))
//                   );
//                 }}
//               >
//                 <Text style={selectedTermId ? styles.dropdownText : styles.dropdownPlaceholder}>
//                   {terms.find((t) => t.term_id === selectedTermId)?.term_name || "Select term"}
//                 </Text>
//                 <Ionicons name="chevron-down" size={18} color={COLORS.textMuted} />
//               </TouchableOpacity>
//             </View>

//             <View style={styles.settingsField}>
//               <Text style={styles.settingsLabel}>Total Max Marks</Text>
//               <TextInput
//                 style={[styles.settingsInput, styles.settingsInputReadOnly]}
//                 value={String(computedMaxMarks)}
//                 editable={false}
//                 placeholder="0"
//               />
//               <Text style={styles.settingsHelper}>Sum of all component marks</Text>
//             </View>

//             <View style={styles.settingsField}>
//               <Text style={styles.settingsLabel}>Total Passing Marks *</Text>
//               <TextInput
//                 style={styles.settingsInput}
//                 keyboardType="numeric"
//                 value={passingMarks}
//                 onChangeText={setPassingMarks}
//                 placeholder="Enter passing marks"
//               />
//             </View>
//           </View>

//           {/* ─── Exam Names ────────────────────────────────────── */}
//           <View style={styles.examNamesSection}>
//             <Text style={styles.settingsLabel}>Exams in this Term</Text>
//             <View style={styles.examNamesInputRow}>
//               <TextInput
//                 style={styles.examNamesInput}
//                 placeholder="Type exam name & press Enter"
//                 placeholderTextColor={COLORS.textMuted}
//                 value={examNameInput}
//                 onChangeText={setExamNameInput}
//                 onSubmitEditing={handleAddExamName}
//                 returnKeyType="done"
//               />
//               <TouchableOpacity style={styles.examNamesAddBtn} onPress={handleAddExamName}>
//                 <Ionicons name="add" size={20} color="#fff" />
//               </TouchableOpacity>
//             </View>
//             <Text style={styles.examNamesHelper}>Press Enter after each exam to add it.</Text>
//             {examNames.length > 0 && (
//               <View style={styles.examNamesChips}>
//                 {examNames.map((name) => (
//                   <View key={name} style={styles.examNameChip}>
//                     <Text style={styles.examNameChipText}>{name}</Text>
//                     <TouchableOpacity onPress={() => handleRemoveExamName(name)}>
//                       <Ionicons name="close" size={14} color={COLORS.chipText} />
//                     </TouchableOpacity>
//                   </View>
//                 ))}
//               </View>
//             )}
//           </View>
//         </View>

//         {/* ─── Components ────────────────────────────────────── */}
//         <View style={styles.card}>
//           <Text style={styles.cardTitle}>Exams &amp; Mark Components</Text>
//           <Text style={styles.cardSubtitle}>
//             {terms.find((t) => t.term_id === selectedTermId)?.exam_names?.length > 0
//               ? "These exams were pre-filled from the term definition. Set the Max Marks for each."
//               : "Add each exam or component (e.g. Written, Oral, Practical, Attendance) and set Max Marks."}
//           </Text>

//           {loadingStructure ? (
//             <ActivityIndicator size="large" color={COLORS.secondary} style={{ marginVertical: 20 }} />
//           ) : (
//             <>
//               <FlatList
//                 data={components}
//                 keyExtractor={(_, index) => String(index)}
//                 renderItem={renderComponentItem}
//                 scrollEnabled={false}
//                 contentContainerStyle={styles.componentsList}
//               />

//               <TouchableOpacity style={styles.addComponentBtn} onPress={handleAddComponent}>
//                 <Ionicons name="add" size={20} color={COLORS.primary} />
//                 <Text style={styles.addComponentBtnText}>Add Component</Text>
//               </TouchableOpacity>

//               <TouchableOpacity
//                 style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
//                 onPress={handleSave}
//                 disabled={saving}
//               >
//                 {saving ? (
//                   <ActivityIndicator size="small" color="#fff" />
//                 ) : (
//                   <>
//                     <Ionicons name="save-outline" size={20} color="#fff" />
//                     <Text style={styles.saveBtnText}>Save Structure</Text>
//                   </>
//                 )}
//               </TouchableOpacity>
//             </>
//           )}
//         </View>
//       </ScrollView>

//       {/* ─── Dropdown Modal ────────────────────────────────── */}
//       <Modal visible={dropdownVisible} transparent animationType="fade">
//         <TouchableOpacity
//           style={styles.modalOverlay}
//           activeOpacity={1}
//           onPress={() => setDropdownVisible(false)}
//         >
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>Select Exam</Text>
//             <FlatList
//               data={dropdownOptions}
//               keyExtractor={(item, index) => String(index)}
//               renderItem={({ item }) => (
//                 <TouchableOpacity
//                   style={styles.modalOption}
//                   onPress={() => handleDropdownSelect(item)}
//                 >
//                   <Text style={styles.modalOptionText}>{item}</Text>
//                 </TouchableOpacity>
//               )}
//               ListEmptyComponent={
//                 <Text style={styles.modalEmpty}>No exam names available. Add exam names above first.</Text>
//               }
//             />
//             <TouchableOpacity style={styles.modalClose} onPress={() => setDropdownVisible(false)}>
//               <Text style={styles.modalCloseText}>Close</Text>
//             </TouchableOpacity>
//           </View>
//         </TouchableOpacity>
//       </Modal>
//     </SafeAreaView>
//   );
// }

// // ─── Styles ──────────────────────────────────────────────
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: COLORS.background,
//   },
//   center: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   loadingText: {
//     marginTop: 12,
//     color: COLORS.textSecondary,
//     fontSize: 14,
//   },
//   scrollContent: {
//     padding: 16,
//     paddingBottom: 40,
//   },

//   // ─── Header ──────────────────────────────────────────────
//   header: {
//     marginBottom: 20,
//   },
//   backButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 8,
//   },
//   backText: {
//     fontSize: 14,
//     color: COLORS.textSecondary,
//     marginLeft: 4,
//   },
//   headerTitle: {
//     fontSize: 22,
//     fontWeight: "700",
//     color: COLORS.textPrimary,
//   },
//   headerSub: {
//     fontSize: 14,
//     color: COLORS.textSecondary,
//     marginTop: 2,
//   },

//   // ─── Card ──────────────────────────────────────────────────
//   card: {
//     backgroundColor: COLORS.surface,
//     borderRadius: 16,
//     borderWidth: 1,
//     borderColor: COLORS.border,
//     padding: 16,
//     marginBottom: 16,
//   },
//   cardTitle: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: COLORS.textPrimary,
//     marginBottom: 4,
//   },
//   cardSubtitle: {
//     fontSize: 13,
//     color: COLORS.textSecondary,
//     marginBottom: 12,
//   },

//   // ─── Settings ──────────────────────────────────────────────
//   settingsRow: {
//     gap: 12,
//   },
//   settingsField: {
//     marginBottom: 8,
//   },
//   settingsLabel: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: COLORS.textSecondary,
//     marginBottom: 4,
//   },
//   dropdown: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: COLORS.border,
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     backgroundColor: "#fff",
//   },
//   dropdownText: {
//     fontSize: 14,
//     color: COLORS.textPrimary,
//   },
//   dropdownPlaceholder: {
//     fontSize: 14,
//     color: COLORS.textMuted,
//   },
//   settingsInput: {
//     borderWidth: 1,
//     borderColor: COLORS.border,
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 14,
//     backgroundColor: "#fff",
//     color: COLORS.textPrimary,
//   },
//   settingsInputReadOnly: {
//     backgroundColor: "rgba(0,0,0,0.04)",
//   },
//   settingsHelper: {
//     fontSize: 12,
//     color: COLORS.textMuted,
//     marginTop: 2,
//   },

//   // ─── Exam Names ──────────────────────────────────────────
//   examNamesSection: {
//     marginTop: 12,
//   },
//   examNamesInputRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 8,
//   },
//   examNamesInput: {
//     flex: 1,
//     borderWidth: 1,
//     borderColor: COLORS.border,
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 14,
//     backgroundColor: "#fff",
//     color: COLORS.textPrimary,
//   },
//   examNamesAddBtn: {
//     backgroundColor: COLORS.primary,
//     padding: 8,
//     borderRadius: 8,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   examNamesHelper: {
//     fontSize: 12,
//     color: COLORS.textMuted,
//     marginTop: 4,
//   },
//   examNamesChips: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 6,
//     marginTop: 8,
//   },
//   examNameChip: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: COLORS.chipBg,
//     paddingHorizontal: 8,
//     paddingVertical: 4,
//     borderRadius: 12,
//     gap: 4,
//   },
//   examNameChipText: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: COLORS.chipText,
//   },

//   // ─── Components ──────────────────────────────────────────
//   componentsList: {
//     gap: 8,
//   },
//   componentRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: COLORS.componentBg,
//     borderWidth: 1,
//     borderColor: COLORS.border,
//     borderRadius: 10,
//     padding: 10,
//     gap: 8,
//     flexWrap: "wrap",
//   },
//   componentField: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     borderWidth: 1,
//     borderColor: COLORS.border,
//     borderRadius: 6,
//     paddingHorizontal: 8,
//     paddingVertical: 6,
//     backgroundColor: "#fff",
//     flex: 1,
//     minWidth: 100,
//   },
//   componentLabel: {
//     fontSize: 13,
//     color: COLORS.textMuted,
//   },
//   componentLabelSelected: {
//     color: COLORS.textPrimary,
//   },
//   componentInput: {
//     flex: 1,
//     minWidth: 100,
//     fontSize: 13,
//     color: COLORS.textPrimary,
//     padding: 0,
//   },
//   componentInputSmall: {
//     flex: 0.7,
//     minWidth: 70,
//     fontSize: 13,
//     color: COLORS.textPrimary,
//     padding: 0,
//   },
//   componentSwitch: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//   },
//   componentSwitchLabel: {
//     fontSize: 11,
//     color: COLORS.textSecondary,
//   },
//   componentDelete: {
//     padding: 4,
//   },

//   addComponentBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 6,
//     marginTop: 10,
//     paddingVertical: 6,
//   },
//   addComponentBtnText: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: COLORS.primary,
//   },

//   saveBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     backgroundColor: COLORS.primary,
//     borderRadius: 10,
//     paddingVertical: 12,
//     marginTop: 16,
//     gap: 8,
//   },
//   saveBtnDisabled: {
//     opacity: 0.6,
//   },
//   saveBtnText: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#fff",
//   },

//   // ─── Dropdown Modal ──────────────────────────────────────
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
//     maxHeight: 300,
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: COLORS.textPrimary,
//     marginBottom: 12,
//     textAlign: "center",
//   },
//   modalOption: {
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: COLORS.border,
//   },
//   modalOptionText: {
//     fontSize: 15,
//     color: COLORS.textPrimary,
//   },
//   modalEmpty: {
//     textAlign: "center",
//     color: COLORS.textMuted,
//     paddingVertical: 20,
//   },
//   modalClose: {
//     marginTop: 12,
//     alignItems: "center",
//     paddingVertical: 8,
//   },
//   modalCloseText: {
//     fontSize: 15,
//     fontWeight: "600",
//     color: COLORS.secondary,
//   },
// });

// ============ ui fixed code excel point =============


// screens/Examination/ExamScheduleScreen.js

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
  Switch,
  FlatList,
  Dimensions,
  Keyboard,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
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
  goldDark: "#C9A800",
  success: "#1A4A3A",
  danger: "#C0381A",
  textPrimary: "#0C1A22",
  textSecondary: "#64748B",
  textMuted: "#94A3B8",
  border: "#E2E8F0",
  background: "#F8FAFC",
  surface: "#FFFFFF",
  chipBg: "rgba(245,216,0,0.25)",
  chipText: "#4A3600",
  componentBg: "rgba(91,184,212,0.04)",
};

// ─── Helper ──────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// ─── Main Component ──────────────────────────────────────

export default function ExamScheduleScreen({ navigation, route }) {
  const { classId, subjectId, section_id } = route.params || {};
  const { userData } = React.useContext(AuthContext);

  // ─── State ──────────────────────────────────────────────
  const [terms, setTerms] = useState([]);
  const [selectedTermId, setSelectedTermId] = useState("");
  const [loadingTerms, setLoadingTerms] = useState(true);
  const [loadingStructure, setLoadingStructure] = useState(false);
  const [saving, setSaving] = useState(false);

  // Available exams defined by other teachers for this class/section
  const [availableClassExams, setAvailableClassExams] = useState([]);

  // User-added exam names (from the input field)
  const [examNames, setExamNames] = useState([]);
  const [examNameInput, setExamNameInput] = useState("");

  const [passingMarks, setPassingMarks] = useState("");
  const [components, setComponents] = useState([
    { exam_name: "", component_name: "", max_marks: "", is_internal: false },
  ]);

  // Dropdown modal state
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [dropdownOptions, setDropdownOptions] = useState([]);
  const [dropdownTarget, setDropdownTarget] = useState(null); // { componentIndex, field }

  // ─── Computed ──────────────────────────────────────────
  const computedMaxMarks = useMemo(() => {
    return components.reduce((sum, c) => sum + (Number(c.max_marks) || 0), 0);
  }, [components]);

  // All exam names (union of user-added and term-defined)
  const allExamNames = useMemo(() => {
    const combined = [...examNames];
    // Add availableClassExams (these are from term definition)
    availableClassExams.forEach((exam) => {
      if (!combined.includes(exam)) combined.push(exam);
    });
    return combined;
  }, [examNames, availableClassExams]);

  // ─── Fetch Terms ──────────────────────────────────────────
  useEffect(() => {
    const fetchTerms = async () => {
      try {
        const response = await fetch(`${API_URL}/exams/terms`);
        if (!response.ok) throw new Error("Failed to fetch terms");
        const data = await response.json();
        setTerms(data || []);
        if (data && data.length > 0) {
          setSelectedTermId(data[0].term_id);
        }
      } catch (error) {
        Alert.alert("Error", "Failed to load exam terms.");
      } finally {
        setLoadingTerms(false);
      }
    };
    fetchTerms();
  }, []);

  // ─── Fetch Available Class Exams ──────────────────────────
  useEffect(() => {
    if (!selectedTermId || !classId) return;
    const fetchClassExams = async () => {
      try {
        const params = new URLSearchParams();
        params.append("term_id", selectedTermId);
        params.append("class_id", classId);
        if (section_id) params.append("section_id", section_id);
        const response = await fetch(`${API_URL}/exams/class-exams?${params.toString()}`);
        if (!response.ok) throw new Error("Failed to fetch class exams");
        const data = await response.json();
        setAvailableClassExams(data || []);
      } catch (error) {
        console.error("Failed to fetch class exams:", error);
      }
    };
    fetchClassExams();
  }, [selectedTermId, classId, section_id]);

  // ─── Load Existing Structure ──────────────────────────────
  useEffect(() => {
    if (!selectedTermId || !classId || !subjectId) return;

    const fetchStructure = async () => {
      setLoadingStructure(true);
      try {
        const params = new URLSearchParams();
        params.append("term_id", selectedTermId);
        params.append("class_id", classId);
        params.append("subject_id", subjectId);
        if (section_id) params.append("section_id", section_id);
        const response = await fetch(`${API_URL}/exams/structure?${params.toString()}`);
        if (!response.ok) throw new Error("Failed to fetch structure");
        const data = await response.json();
        if (data && data.components) {
          setPassingMarks(data.passing_marks?.toString() ?? "");
          setExamNames(data.exam_names || []);
          setComponents(
            data.components.length > 0
              ? data.components
              : [{ exam_name: "", component_name: "", max_marks: "", is_internal: false }]
          );
        } else {
          // No structure yet
          setPassingMarks("");
          setExamNames([]);
          setComponents([{ exam_name: "", component_name: "", max_marks: "", is_internal: false }]);
        }
      } catch (error) {
        console.error("Error fetching structure:", error);
      } finally {
        setLoadingStructure(false);
      }
    };
    fetchStructure();
  }, [selectedTermId, classId, subjectId, section_id]);

  // ─── Handlers ──────────────────────────────────────────────
  const handleAddComponent = () => {
    setComponents([
      ...components,
      { exam_name: "", component_name: "", max_marks: "", is_internal: false },
    ]);
  };

  const handleRemoveComponent = (idx) => {
    if (components.length === 1) {
      Alert.alert("Validation", "At least one component is required.");
      return;
    }
    setComponents(components.filter((_, i) => i !== idx));
  };

  const handleChangeComponent = (idx, field, value) => {
    const updated = [...components];
    updated[idx] = { ...updated[idx], [field]: value };
    setComponents(updated);
  };

  const handleAddExamName = () => {
    const trimmed = examNameInput.trim();
    if (trimmed && !examNames.includes(trimmed)) {
      setExamNames([...examNames, trimmed]);
      setExamNameInput("");
    }
  };

  const handleRemoveExamName = (name) => {
    setExamNames(examNames.filter((n) => n !== name));
  };

  const openDropdown = (idx, field) => {
    const options = allExamNames.length > 0 ? allExamNames : ["No exams available"];
    setDropdownOptions(options);
    setDropdownTarget({ componentIndex: idx, field });
    setDropdownVisible(true);
  };

  const handleDropdownSelect = (value) => {
    if (dropdownTarget) {
      handleChangeComponent(dropdownTarget.componentIndex, dropdownTarget.field, value);
    }
    setDropdownVisible(false);
  };

  const handleSave = async () => {
    if (!selectedTermId) {
      Alert.alert("Validation", "Please select an exam term.");
      return;
    }
    if (!passingMarks || isNaN(passingMarks) || Number(passingMarks) <= 0) {
      Alert.alert("Validation", "Please enter valid Passing Marks.");
      return;
    }
    if (components.some((c) => !c.component_name.trim())) {
      Alert.alert("Validation", "Each component must have a name.");
      return;
    }
    if (computedMaxMarks === 0) {
      Alert.alert("Validation", "Please enter Max Marks for at least one component.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        term_id: selectedTermId,
        class_id: classId,
        subject_id: subjectId,
        section_id: section_id || undefined,
        max_marks: computedMaxMarks,
        passing_marks: Number(passingMarks),
        exam_names: examNames,
        components: components.map((c) => ({
          component_id: c.component_id || undefined,
          exam_name: c.exam_name,
          component_name: c.component_name,
          max_marks: Number(c.max_marks) || 0,
          is_internal: Boolean(c.is_internal),
        })),
      };
      const response = await fetch(`${API_URL}/exams/structure`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || "Failed to save");
      }
      Alert.alert("Success", "Exam structure saved successfully!");
      // Refresh structure to get updated component_ids
      const params = new URLSearchParams();
      params.append("term_id", selectedTermId);
      params.append("class_id", classId);
      params.append("subject_id", subjectId);
      if (section_id) params.append("section_id", section_id);
      const refreshRes = await fetch(`${API_URL}/exams/structure?${params.toString()}`);
      if (refreshRes.ok) {
        const data = await refreshRes.json();
        if (data) {
          setPassingMarks(data.passing_marks?.toString() ?? "");
          setExamNames(data.exam_names || []);
          setComponents(data.components?.length > 0 ? data.components : [{ exam_name: "", component_name: "", max_marks: "", is_internal: false }]);
        }
      }
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to save exam structure.");
    } finally {
      setSaving(false);
    }
  };

  // ─── Render Component Item ──────────────────────────────
  const renderComponentItem = ({ item, index }) => {
    const currentExamName = item.exam_name || "";
    const isExamNameSelected = currentExamName !== "";
    const examNameLabel = isExamNameSelected ? currentExamName : "Select Exam";

    return (
      <View style={styles.componentRow}>
        {/* Exam Name Dropdown */}
        <TouchableOpacity
          style={[styles.componentField, styles.componentDropdown]}
          onPress={() => openDropdown(index, "exam_name")}
        >
          <Text style={[styles.componentLabel, isExamNameSelected && styles.componentLabelSelected]}>
            {examNameLabel}
          </Text>
          <Ionicons name="chevron-down" size={18} color={COLORS.textMuted} />
        </TouchableOpacity>

        {/* Component Name Input */}
        <TextInput
          style={[styles.componentField, styles.componentInput]}
          placeholder="Component Name"
          placeholderTextColor={COLORS.textMuted}
          value={item.component_name}
          onChangeText={(text) => handleChangeComponent(index, "component_name", text)}
        />

        {/* Max Marks Input */}
        <TextInput
          style={[styles.componentField, styles.componentInputSmall]}
          placeholder="Max Marks"
          placeholderTextColor={COLORS.textMuted}
          keyboardType="numeric"
          value={item.max_marks}
          onChangeText={(text) => handleChangeComponent(index, "max_marks", text)}
        />

        {/* Internal Switch */}
        <View style={styles.componentSwitch}>
          <Switch
            value={Boolean(item.is_internal)}
            onValueChange={(val) => handleChangeComponent(index, "is_internal", val)}
            trackColor={{ false: "#E2E8F0", true: COLORS.secondary }}
            thumbColor={item.is_internal ? "#fff" : "#f4f3f4"}
          />
          <Text style={styles.componentSwitchLabel}>Internal</Text>
        </View>

        {/* Delete Button */}
        <TouchableOpacity
          style={styles.componentDelete}
          onPress={() => handleRemoveComponent(index)}
        >
          <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
        </TouchableOpacity>
      </View>
    );
  };

  // ─── Loading State ──────────────────────────────────────
  if (loadingTerms) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.secondary} />
        <Text style={styles.loadingText}>Loading...</Text>
      </SafeAreaView>
    );
  }

  // ─── Main Render ──────────────────────────────────────

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Header ──────────────────────────────────────────── */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
            <Text style={styles.backText}>Back to Dashboard</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Exam Schedule Setup</Text>
          <Text style={styles.headerSub}>
            Class ID: {classId} / Subject ID: {subjectId}
          </Text>
        </View>

        {/* ─── General Settings ────────────────────────────────── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>General Settings</Text>
          <View style={styles.settingsRow}>
            <View style={styles.settingsField}>
              <Text style={styles.settingsLabel}>Exam Term *</Text>
              <TouchableOpacity
                style={styles.dropdown}
                onPress={() => {
                  const options = terms.map((t) => t.term_name);
                  Alert.alert(
                    "Select Exam Term",
                    "",
                    terms.map((t) => ({
                      text: t.term_name,
                      onPress: () => setSelectedTermId(t.term_id),
                    }))
                  );
                }}
              >
                <Text style={selectedTermId ? styles.dropdownText : styles.dropdownPlaceholder}>
                  {terms.find((t) => t.term_id === selectedTermId)?.term_name || "Select term"}
                </Text>
                <Ionicons name="chevron-down" size={18} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>

            <View style={styles.settingsField}>
              <Text style={styles.settingsLabel}>Total Max Marks</Text>
              <TextInput
                style={[styles.settingsInput, styles.settingsInputReadOnly]}
                value={String(computedMaxMarks)}
                editable={false}
                placeholder="0"
              />
              <Text style={styles.settingsHelper}>Sum of all component marks</Text>
            </View>

            <View style={styles.settingsField}>
              <Text style={styles.settingsLabel}>Total Passing Marks *</Text>
              <TextInput
                style={styles.settingsInput}
                keyboardType="numeric"
                value={passingMarks}
                onChangeText={setPassingMarks}
                placeholder="Enter passing marks"
              />
            </View>
          </View>

          {/* ─── Exam Names ────────────────────────────────────── */}
          <View style={styles.examNamesSection}>
            <Text style={styles.settingsLabel}>Exams in this Term</Text>
            <View style={styles.examNamesInputRow}>
              <TextInput
                style={styles.examNamesInput}
                placeholder="Type exam name & press Enter"
                placeholderTextColor={COLORS.textMuted}
                value={examNameInput}
                onChangeText={setExamNameInput}
                onSubmitEditing={handleAddExamName}
                returnKeyType="done"
              />
              <TouchableOpacity style={styles.examNamesAddBtn} onPress={handleAddExamName}>
                <Ionicons name="add" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
            <Text style={styles.examNamesHelper}>Press Enter after each exam to add it.</Text>
            {examNames.length > 0 && (
              <View style={styles.examNamesChips}>
                {examNames.map((name) => (
                  <View key={name} style={styles.examNameChip}>
                    <Text style={styles.examNameChipText}>{name}</Text>
                    <TouchableOpacity onPress={() => handleRemoveExamName(name)}>
                      <Ionicons name="close" size={14} color={COLORS.chipText} />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
            {availableClassExams.length > 0 && (
              <View style={styles.availableExamsNote}>
                <Text style={styles.availableExamsText}>
                  Term-defined exams (auto-suggested): {availableClassExams.join(", ")}
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* ─── Components ────────────────────────────────────── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Exams &amp; Mark Components</Text>
          <Text style={styles.cardSubtitle}>
            {availableClassExams.length > 0
              ? "These exams were pre-filled from the term definition. Set the Max Marks for each."
              : "Add each exam or component (e.g. Written, Oral, Practical, Attendance) and set Max Marks."}
          </Text>

          {loadingStructure ? (
            <ActivityIndicator size="large" color={COLORS.secondary} style={{ marginVertical: 20 }} />
          ) : (
            <>
              <FlatList
                data={components}
                keyExtractor={(_, index) => String(index)}
                renderItem={renderComponentItem}
                scrollEnabled={false}
                contentContainerStyle={styles.componentsList}
              />

              <TouchableOpacity style={styles.addComponentBtn} onPress={handleAddComponent}>
                <Ionicons name="add" size={20} color={COLORS.primary} />
                <Text style={styles.addComponentBtnText}>Add Component</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Ionicons name="save-outline" size={20} color="#fff" />
                    <Text style={styles.saveBtnText}>Save Structure</Text>
                  </>
                )}
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>

      {/* ─── Dropdown Modal ────────────────────────────────── */}
      <Modal visible={dropdownVisible} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setDropdownVisible(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Exam</Text>
            <FlatList
              data={dropdownOptions}
              keyExtractor={(item, index) => String(index)}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalOption}
                  onPress={() => handleDropdownSelect(item)}
                >
                  <Text style={styles.modalOptionText}>{item}</Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={styles.modalEmpty}>No exam names available. Add exam names above first.</Text>
              }
            />
            <TouchableOpacity style={styles.modalClose} onPress={() => setDropdownVisible(false)}>
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },

  // ─── Header ──────────────────────────────────────────────
  header: {
    marginBottom: 20,
  },
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  backText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginLeft: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  headerSub: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 2,
  },

  // ─── Card ──────────────────────────────────────────────────
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 12,
  },

  // ─── Settings ──────────────────────────────────────────────
  settingsRow: {
    gap: 12,
  },
  settingsField: {
    marginBottom: 8,
  },
  settingsLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  dropdown: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  dropdownText: {
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  dropdownPlaceholder: {
    fontSize: 14,
    color: COLORS.textMuted,
  },
  settingsInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: "#fff",
    color: COLORS.textPrimary,
  },
  settingsInputReadOnly: {
    backgroundColor: "rgba(0,0,0,0.04)",
  },
  settingsHelper: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },

  // ─── Exam Names ──────────────────────────────────────────
  examNamesSection: {
    marginTop: 12,
  },
  examNamesInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  examNamesInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: "#fff",
    color: COLORS.textPrimary,
  },
  examNamesAddBtn: {
    backgroundColor: COLORS.primary,
    padding: 8,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  examNamesHelper: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  examNamesChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 8,
  },
  examNameChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.chipBg,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  examNameChipText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.chipText,
  },
  availableExamsNote: {
    marginTop: 8,
    backgroundColor: "rgba(91,184,212,0.08)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  availableExamsText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  // ─── Components ──────────────────────────────────────────
  componentsList: {
    gap: 8,
  },
  componentRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.componentBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 10,
    gap: 8,
    flexWrap: "wrap",
  },
  componentField: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    backgroundColor: "#fff",
    minWidth: 80,
  },
  componentDropdown: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flex: 1,
    minWidth: 100,
  },
  componentLabel: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  componentLabelSelected: {
    color: COLORS.textPrimary,
  },
  componentInput: {
    flex: 1,
    minWidth: 100,
    fontSize: 13,
    color: COLORS.textPrimary,
    padding: 0,
  },
  componentInputSmall: {
    flex: 0.7,
    minWidth: 70,
    fontSize: 13,
    color: COLORS.textPrimary,
    padding: 0,
  },
  componentSwitch: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  componentSwitchLabel: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
  componentDelete: {
    padding: 4,
  },

  addComponentBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    paddingVertical: 6,
  },
  addComponentBtnText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.primary,
  },

  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 12,
    marginTop: 16,
    gap: 8,
  },
  saveBtnDisabled: {
    opacity: 0.6,
  },
  saveBtnText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fff",
  },

  // ─── Dropdown Modal ──────────────────────────────────────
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
    maxHeight: 300,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: 12,
    textAlign: "center",
  },
  modalOption: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalOptionText: {
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  modalEmpty: {
    textAlign: "center",
    color: COLORS.textMuted,
    paddingVertical: 20,
  },
  modalClose: {
    marginTop: 12,
    alignItems: "center",
    paddingVertical: 8,
  },
  modalCloseText: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.secondary,
  },
});

