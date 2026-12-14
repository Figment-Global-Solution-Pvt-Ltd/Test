// // // screens/Examination/ExamScheduleScreen.js

// // import React, { useState, useEffect, useCallback } from "react";
// // import {
// //   View,
// //   Text,
// //   StyleSheet,
// //   ScrollView,
// //   TouchableOpacity,
// //   ActivityIndicator,
// //   Alert,
// //   Modal,
// //   TextInput,
// //   Switch,
// //   FlatList,
// //   Dimensions,
// // } from "react-native";
// // import { Ionicons } from "@expo/vector-icons";
// // import { SafeAreaView } from "react-native-safe-area-context";
// // import { AuthContext } from "../../context/AuthContext";
// // import { API_URL } from "@env";

// // const { width } = Dimensions.get("window");

// // // ─── Colors ──────────────────────────────────────────────
// // const COLORS = {
// //   primary: "#0C1A22",
// //   primaryLight: "#1B3A50",
// //   secondary: "#5BB8D4",
// //   gold: "#F5D800",
// //   goldDark: "#C9A800",
// //   success: "#1A4A3A",
// //   danger: "#C0381A",
// //   textPrimary: "#0C1A22",
// //   textSecondary: "#64748B",
// //   textMuted: "#94A3B8",
// //   border: "#E2E8F0",
// //   background: "#F8FAFC",
// //   surface: "#FFFFFF",
// //   chipBg: "rgba(245,216,0,0.25)",
// //   chipText: "#4A3600",
// //   componentBg: "rgba(91,184,212,0.04)",
// // };

// // // ─── Helper ──────────────────────────────────────────────
// // const formatDate = (dateStr) => {
// //   if (!dateStr) return "";
// //   const d = new Date(dateStr);
// //   return d.toLocaleDateString("en-IN", {
// //     day: "2-digit",
// //     month: "short",
// //     year: "numeric",
// //   });
// // };

// // // ─── Main Component ──────────────────────────────────────

// // export default function ExamScheduleScreen({ navigation, route }) {
// //   const { classId, subjectId, section_id } = route.params || {};
// //   const { userData } = React.useContext(AuthContext);

// //   // ─── State ──────────────────────────────────────────────
// //   const [terms, setTerms] = useState([]);
// //   const [selectedTermId, setSelectedTermId] = useState("");
// //   const [loadingTerms, setLoadingTerms] = useState(true);
// //   const [loadingStructure, setLoadingStructure] = useState(false);
// //   const [saving, setSaving] = useState(false);

// //   const [availableClassExams, setAvailableClassExams] = useState([]);
// //   const [examNames, setExamNames] = useState([]);
// //   const [examNameInput, setExamNameInput] = useState("");

// //   const [passingMarks, setPassingMarks] = useState("");
// //   const [components, setComponents] = useState([
// //     { exam_name: "", component_name: "", max_marks: "", is_internal: false },
// //   ]);

// //   // Dropdown modal state
// //   const [dropdownVisible, setDropdownVisible] = useState(false);
// //   const [dropdownOptions, setDropdownOptions] = useState([]);
// //   const [dropdownTarget, setDropdownTarget] = useState(null); // { componentIndex, field }

// //   // ─── Fetch Terms ──────────────────────────────────────────
// //   useEffect(() => {
// //     const fetchTerms = async () => {
// //       try {
// //         const response = await fetch(`${API_URL}/exams/terms`);
// //         if (!response.ok) throw new Error("Failed to fetch terms");
// //         const data = await response.json();
// //         setTerms(data || []);
// //         if (data && data.length > 0) {
// //           setSelectedTermId(data[0].term_id);
// //         }
// //       } catch (error) {
// //         Alert.alert("Error", "Failed to load exam terms.");
// //       } finally {
// //         setLoadingTerms(false);
// //       }
// //     };
// //     fetchTerms();
// //   }, []);

// //   // ─── Fetch Available Class Exams ──────────────────────────
// //   useEffect(() => {
// //     if (!selectedTermId || !classId) return;
// //     const fetchClassExams = async () => {
// //       try {
// //         const params = new URLSearchParams();
// //         params.append("term_id", selectedTermId);
// //         params.append("class_id", classId);
// //         if (section_id) params.append("section_id", section_id);
// //         const response = await fetch(`${API_URL}/exams/class-exams?${params.toString()}`);
// //         if (!response.ok) throw new Error("Failed to fetch class exams");
// //         const data = await response.json();
// //         setAvailableClassExams(data || []);
// //       } catch (error) {
// //         console.error("Failed to fetch class exams:", error);
// //       }
// //     };
// //     fetchClassExams();
// //   }, [selectedTermId, classId, section_id]);

// //   // ─── Load Existing Structure ──────────────────────────────
// //   useEffect(() => {
// //     if (!selectedTermId || !classId || !subjectId) return;

// //     const fetchStructure = async () => {
// //       setLoadingStructure(true);
// //       try {
// //         const params = new URLSearchParams();
// //         params.append("term_id", selectedTermId);
// //         params.append("class_id", classId);
// //         params.append("subject_id", subjectId);
// //         if (section_id) params.append("section_id", section_id);
// //         const response = await fetch(`${API_URL}/exams/structure?${params.toString()}`);
// //         if (!response.ok) throw new Error("Failed to fetch structure");
// //         const data = await response.json();
// //         if (data && data.components) {
// //           setMaxMarks(data.max_marks ?? "");
// //           setPassingMarks(data.passing_marks ?? "");
// //           setExamNames(data.exam_names || []);
// //           setComponents(data.components.length > 0 ? data.components : [{ exam_name: "", component_name: "", max_marks: "", is_internal: false }]);
// //         } else {
// //           // No structure yet
// //           setMaxMarks("");
// //           setPassingMarks("");
// //           setExamNames([]);
// //           setComponents([{ exam_name: "", component_name: "", max_marks: "", is_internal: false }]);
// //         }
// //       } catch (error) {
// //         console.error("Error fetching structure:", error);
// //       } finally {
// //         setLoadingStructure(false);
// //       }
// //     };
// //     fetchStructure();
// //   }, [selectedTermId, classId, subjectId, section_id]);

// //   // ─── Compute Total Max Marks ──────────────────────────────
// //   const computedMaxMarks = components.reduce((sum, c) => sum + (Number(c.max_marks) || 0), 0);

// //   // ─── Handlers ──────────────────────────────────────────────
// //   const handleAddComponent = () => {
// //     setComponents([
// //       ...components,
// //       { exam_name: "", component_name: "", max_marks: "", is_internal: false },
// //     ]);
// //   };

// //   const handleRemoveComponent = (idx) => {
// //     if (components.length === 1) {
// //       Alert.alert("Validation", "At least one component is required.");
// //       return;
// //     }
// //     setComponents(components.filter((_, i) => i !== idx));
// //   };

// //   const handleChangeComponent = (idx, field, value) => {
// //     const updated = [...components];
// //     updated[idx] = { ...updated[idx], [field]: value };
// //     setComponents(updated);
// //   };

// //   const handleAddExamName = () => {
// //     const trimmed = examNameInput.trim();
// //     if (trimmed && !examNames.includes(trimmed)) {
// //       setExamNames([...examNames, trimmed]);
// //       setExamNameInput("");
// //     }
// //   };

// //   const handleRemoveExamName = (name) => {
// //     setExamNames(examNames.filter((n) => n !== name));
// //   };

// //   const openDropdown = (idx, field) => {
// //     const options = examNames.length > 0 ? examNames : ["No exams available"];
// //     setDropdownOptions(options);
// //     setDropdownTarget({ componentIndex: idx, field });
// //     setDropdownVisible(true);
// //   };

// //   const handleDropdownSelect = (value) => {
// //     if (dropdownTarget) {
// //       handleChangeComponent(dropdownTarget.componentIndex, dropdownTarget.field, value);
// //     }
// //     setDropdownVisible(false);
// //   };

// //   const handleSave = async () => {
// //     if (!selectedTermId) {
// //       Alert.alert("Validation", "Please select an exam term.");
// //       return;
// //     }
// //     if (!passingMarks || isNaN(passingMarks) || Number(passingMarks) <= 0) {
// //       Alert.alert("Validation", "Please enter valid Passing Marks.");
// //       return;
// //     }
// //     if (components.some((c) => !c.component_name.trim())) {
// //       Alert.alert("Validation", "Each component must have a name.");
// //       return;
// //     }
// //     if (computedMaxMarks === 0) {
// //       Alert.alert("Validation", "Please enter Max Marks for at least one component.");
// //       return;
// //     }

// //     setSaving(true);
// //     try {
// //       const payload = {
// //         term_id: selectedTermId,
// //         class_id: classId,
// //         subject_id: subjectId,
// //         section_id: section_id || undefined,
// //         max_marks: computedMaxMarks,
// //         passing_marks: Number(passingMarks),
// //         exam_names: examNames,
// //         components: components.map((c) => ({
// //           component_id: c.component_id || undefined,
// //           exam_name: c.exam_name,
// //           component_name: c.component_name,
// //           max_marks: Number(c.max_marks) || 0,
// //           is_internal: Boolean(c.is_internal),
// //         })),
// //       };
// //       const response = await fetch(`${API_URL}/exams/structure`, {
// //         method: "POST",
// //         headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify(payload),
// //       });
// //       if (!response.ok) throw new Error("Failed to save");
// //       Alert.alert("Success", "Exam structure saved successfully!");
// //       // Refresh structure
// //       const params = new URLSearchParams();
// //       params.append("term_id", selectedTermId);
// //       params.append("class_id", classId);
// //       params.append("subject_id", subjectId);
// //       if (section_id) params.append("section_id", section_id);
// //       const refreshRes = await fetch(`${API_URL}/exams/structure?${params.toString()}`);
// //       if (refreshRes.ok) {
// //         const data = await refreshRes.json();
// //         if (data) {
// //           setMaxMarks(data.max_marks ?? "");
// //           setPassingMarks(data.passing_marks ?? "");
// //           setExamNames(data.exam_names || []);
// //           setComponents(data.components?.length > 0 ? data.components : [{ exam_name: "", component_name: "", max_marks: "", is_internal: false }]);
// //         }
// //       }
// //     } catch (error) {
// //       Alert.alert("Error", "Failed to save exam structure.");
// //     } finally {
// //       setSaving(false);
// //     }
// //   };

// //   // ─── Render Component Item ──────────────────────────────
// //   const renderComponentItem = ({ item, index }) => {
// //     const currentExamName = item.exam_name || "";
// //     const isExamNameSelected = currentExamName !== "";
// //     const examNameLabel = isExamNameSelected ? currentExamName : "Select Exam";

// //     return (
// //       <View style={styles.componentRow}>
// //         {/* Exam Name Dropdown */}
// //         <TouchableOpacity
// //           style={styles.componentField}
// //           onPress={() => openDropdown(index, "exam_name")}
// //         >
// //           <Text style={[styles.componentLabel, isExamNameSelected && styles.componentLabelSelected]}>
// //             {examNameLabel}
// //           </Text>
// //           <Ionicons name="chevron-down" size={18} color={COLORS.textMuted} />
// //         </TouchableOpacity>

// //         {/* Component Name Input */}
// //         <TextInput
// //           style={[styles.componentField, styles.componentInput]}
// //           placeholder="Component Name"
// //           placeholderTextColor={COLORS.textMuted}
// //           value={item.component_name}
// //           onChangeText={(text) => handleChangeComponent(index, "component_name", text)}
// //         />

// //         {/* Max Marks Input */}
// //         <TextInput
// //           style={[styles.componentField, styles.componentInputSmall]}
// //           placeholder="Max Marks"
// //           placeholderTextColor={COLORS.textMuted}
// //           keyboardType="numeric"
// //           value={item.max_marks}
// //           onChangeText={(text) => handleChangeComponent(index, "max_marks", text)}
// //         />

// //         {/* Internal Switch */}
// //         <View style={styles.componentSwitch}>
// //           <Switch
// //             value={Boolean(item.is_internal)}
// //             onValueChange={(val) => handleChangeComponent(index, "is_internal", val)}
// //             trackColor={{ false: "#E2E8F0", true: COLORS.secondary }}
// //             thumbColor={item.is_internal ? "#fff" : "#f4f3f4"}
// //           />
// //           <Text style={styles.componentSwitchLabel}>Internal</Text>
// //         </View>

// //         {/* Delete Button */}
// //         <TouchableOpacity
// //           style={styles.componentDelete}
// //           onPress={() => handleRemoveComponent(index)}
// //         >
// //           <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
// //         </TouchableOpacity>
// //       </View>
// //     );
// //   };

// //   // ─── Loading State ──────────────────────────────────────
// //   if (loadingTerms) {
// //     return (
// //       <SafeAreaView style={[styles.container, styles.center]}>
// //         <ActivityIndicator size="large" color={COLORS.secondary} />
// //         <Text style={styles.loadingText}>Loading...</Text>
// //       </SafeAreaView>
// //     );
// //   }

// //   // ─── Main Render ──────────────────────────────────────

// //   return (
// //     <SafeAreaView style={styles.container}>
// //       <ScrollView
// //         contentContainerStyle={styles.scrollContent}
// //         showsVerticalScrollIndicator={false}
// //       >
// //         {/* ─── Header ──────────────────────────────────────────── */}
// //         <View style={styles.header}>
// //           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
// //             <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
// //             <Text style={styles.backText}>Back</Text>
// //           </TouchableOpacity>
// //           <Text style={styles.headerTitle}>Exam Schedule Setup</Text>
// //           <Text style={styles.headerSub}>
// //             Class ID: {classId} / Subject ID: {subjectId}
// //           </Text>
// //         </View>

// //         {/* ─── General Settings ────────────────────────────────── */}
// //         <View style={styles.card}>
// //           <Text style={styles.cardTitle}>General Settings</Text>
// //           <View style={styles.settingsRow}>
// //             <View style={styles.settingsField}>
// //               <Text style={styles.settingsLabel}>Exam Term *</Text>
// //               <TouchableOpacity
// //                 style={styles.dropdown}
// //                 onPress={() => {
// //                   const options = terms.map((t) => t.term_name);
// //                   Alert.alert(
// //                     "Select Exam Term",
// //                     "",
// //                     terms.map((t) => ({
// //                       text: t.term_name,
// //                       onPress: () => setSelectedTermId(t.term_id),
// //                     }))
// //                   );
// //                 }}
// //               >
// //                 <Text style={selectedTermId ? styles.dropdownText : styles.dropdownPlaceholder}>
// //                   {terms.find((t) => t.term_id === selectedTermId)?.term_name || "Select term"}
// //                 </Text>
// //                 <Ionicons name="chevron-down" size={18} color={COLORS.textMuted} />
// //               </TouchableOpacity>
// //             </View>

// //             <View style={styles.settingsField}>
// //               <Text style={styles.settingsLabel}>Total Max Marks</Text>
// //               <TextInput
// //                 style={[styles.settingsInput, styles.settingsInputReadOnly]}
// //                 value={String(computedMaxMarks)}
// //                 editable={false}
// //                 placeholder="0"
// //               />
// //               <Text style={styles.settingsHelper}>Sum of all component marks</Text>
// //             </View>

// //             <View style={styles.settingsField}>
// //               <Text style={styles.settingsLabel}>Total Passing Marks *</Text>
// //               <TextInput
// //                 style={styles.settingsInput}
// //                 keyboardType="numeric"
// //                 value={passingMarks}
// //                 onChangeText={setPassingMarks}
// //                 placeholder="Enter passing marks"
// //               />
// //             </View>
// //           </View>

// //           {/* ─── Exam Names ────────────────────────────────────── */}
// //           <View style={styles.examNamesSection}>
// //             <Text style={styles.settingsLabel}>Exams in this Term</Text>
// //             <View style={styles.examNamesInputRow}>
// //               <TextInput
// //                 style={styles.examNamesInput}
// //                 placeholder="Type exam name & press Enter"
// //                 placeholderTextColor={COLORS.textMuted}
// //                 value={examNameInput}
// //                 onChangeText={setExamNameInput}
// //                 onSubmitEditing={handleAddExamName}
// //                 returnKeyType="done"
// //               />
// //               <TouchableOpacity style={styles.examNamesAddBtn} onPress={handleAddExamName}>
// //                 <Ionicons name="add" size={20} color="#fff" />
// //               </TouchableOpacity>
// //             </View>
// //             <Text style={styles.examNamesHelper}>Press Enter after each exam to add it.</Text>
// //             {examNames.length > 0 && (
// //               <View style={styles.examNamesChips}>
// //                 {examNames.map((name) => (
// //                   <View key={name} style={styles.examNameChip}>
// //                     <Text style={styles.examNameChipText}>{name}</Text>
// //                     <TouchableOpacity onPress={() => handleRemoveExamName(name)}>
// //                       <Ionicons name="close" size={14} color={COLORS.chipText} />
// //                     </TouchableOpacity>
// //                   </View>
// //                 ))}
// //               </View>
// //             )}
// //           </View>
// //         </View>

// //         {/* ─── Components ────────────────────────────────────── */}
// //         <View style={styles.card}>
// //           <Text style={styles.cardTitle}>Exams &amp; Mark Components</Text>
// //           <Text style={styles.cardSubtitle}>
// //             {terms.find((t) => t.term_id === selectedTermId)?.exam_names?.length > 0
// //               ? "These exams were pre-filled from the term definition. Set the Max Marks for each."
// //               : "Add each exam or component (e.g. Written, Oral, Practical, Attendance) and set Max Marks."}
// //           </Text>

// //           {loadingStructure ? (
// //             <ActivityIndicator size="large" color={COLORS.secondary} style={{ marginVertical: 20 }} />
// //           ) : (
// //             <>
// //               <FlatList
// //                 data={components}
// //                 keyExtractor={(_, index) => String(index)}
// //                 renderItem={renderComponentItem}
// //                 scrollEnabled={false}
// //                 contentContainerStyle={styles.componentsList}
// //               />

// //               <TouchableOpacity style={styles.addComponentBtn} onPress={handleAddComponent}>
// //                 <Ionicons name="add" size={20} color={COLORS.primary} />
// //                 <Text style={styles.addComponentBtnText}>Add Component</Text>
// //               </TouchableOpacity>

// //               <TouchableOpacity
// //                 style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
// //                 onPress={handleSave}
// //                 disabled={saving}
// //               >
// //                 {saving ? (
// //                   <ActivityIndicator size="small" color="#fff" />
// //                 ) : (
// //                   <>
// //                     <Ionicons name="save-outline" size={20} color="#fff" />
// //                     <Text style={styles.saveBtnText}>Save Structure</Text>
// //                   </>
// //                 )}
// //               </TouchableOpacity>
// //             </>
// //           )}
// //         </View>
// //       </ScrollView>

// //       {/* ─── Dropdown Modal ────────────────────────────────── */}
// //       <Modal visible={dropdownVisible} transparent animationType="fade">
// //         <TouchableOpacity
// //           style={styles.modalOverlay}
// //           activeOpacity={1}
// //           onPress={() => setDropdownVisible(false)}
// //         >
// //           <View style={styles.modalContent}>
// //             <Text style={styles.modalTitle}>Select Exam</Text>
// //             <FlatList
// //               data={dropdownOptions}
// //               keyExtractor={(item, index) => String(index)}
// //               renderItem={({ item }) => (
// //                 <TouchableOpacity
// //                   style={styles.modalOption}
// //                   onPress={() => handleDropdownSelect(item)}
// //                 >
// //                   <Text style={styles.modalOptionText}>{item}</Text>
// //                 </TouchableOpacity>
// //               )}
// //               ListEmptyComponent={
// //                 <Text style={styles.modalEmpty}>No exam names available. Add exam names above first.</Text>
// //               }
// //             />
// //             <TouchableOpacity style={styles.modalClose} onPress={() => setDropdownVisible(false)}>
// //               <Text style={styles.modalCloseText}>Close</Text>
// //             </TouchableOpacity>
// //           </View>
// //         </TouchableOpacity>
// //       </Modal>
// //     </SafeAreaView>
// //   );
// // }

// // // ─── Styles ──────────────────────────────────────────────
// // const styles = StyleSheet.create({
// //   container: {
// //     flex: 1,
// //     backgroundColor: COLORS.background,
// //   },
// //   center: {
// //     flex: 1,
// //     justifyContent: "center",
// //     alignItems: "center",
// //   },
// //   loadingText: {
// //     marginTop: 12,
// //     color: COLORS.textSecondary,
// //     fontSize: 14,
// //   },
// //   scrollContent: {
// //     padding: 16,
// //     paddingBottom: 40,
// //   },

// //   // ─── Header ──────────────────────────────────────────────
// //   header: {
// //     marginBottom: 20,
// //   },
// //   backButton: {
// //     flexDirection: "row",
// //     alignItems: "center",
// //     marginBottom: 8,
// //   },
// //   backText: {
// //     fontSize: 14,
// //     color: COLORS.textSecondary,
// //     marginLeft: 4,
// //   },
// //   headerTitle: {
// //     fontSize: 22,
// //     fontWeight: "700",
// //     color: COLORS.textPrimary,
// //   },
// //   headerSub: {
// //     fontSize: 14,
// //     color: COLORS.textSecondary,
// //     marginTop: 2,
// //   },

// //   // ─── Card ──────────────────────────────────────────────────
// //   card: {
// //     backgroundColor: COLORS.surface,
// //     borderRadius: 16,
// //     borderWidth: 1,
// //     borderColor: COLORS.border,
// //     padding: 16,
// //     marginBottom: 16,
// //   },
// //   cardTitle: {
// //     fontSize: 16,
// //     fontWeight: "700",
// //     color: COLORS.textPrimary,
// //     marginBottom: 4,
// //   },
// //   cardSubtitle: {
// //     fontSize: 13,
// //     color: COLORS.textSecondary,
// //     marginBottom: 12,
// //   },

// //   // ─── Settings ──────────────────────────────────────────────
// //   settingsRow: {
// //     gap: 12,
// //   },
// //   settingsField: {
// //     marginBottom: 8,
// //   },
// //   settingsLabel: {
// //     fontSize: 13,
// //     fontWeight: "600",
// //     color: COLORS.textSecondary,
// //     marginBottom: 4,
// //   },
// //   dropdown: {
// //     flexDirection: "row",
// //     justifyContent: "space-between",
// //     alignItems: "center",
// //     borderWidth: 1,
// //     borderColor: COLORS.border,
// //     borderRadius: 8,
// //     paddingHorizontal: 12,
// //     paddingVertical: 10,
// //     backgroundColor: "#fff",
// //   },
// //   dropdownText: {
// //     fontSize: 14,
// //     color: COLORS.textPrimary,
// //   },
// //   dropdownPlaceholder: {
// //     fontSize: 14,
// //     color: COLORS.textMuted,
// //   },
// //   settingsInput: {
// //     borderWidth: 1,
// //     borderColor: COLORS.border,
// //     borderRadius: 8,
// //     paddingHorizontal: 12,
// //     paddingVertical: 10,
// //     fontSize: 14,
// //     backgroundColor: "#fff",
// //     color: COLORS.textPrimary,
// //   },
// //   settingsInputReadOnly: {
// //     backgroundColor: "rgba(0,0,0,0.04)",
// //   },
// //   settingsHelper: {
// //     fontSize: 12,
// //     color: COLORS.textMuted,
// //     marginTop: 2,
// //   },

// //   // ─── Exam Names ──────────────────────────────────────────
// //   examNamesSection: {
// //     marginTop: 12,
// //   },
// //   examNamesInputRow: {
// //     flexDirection: "row",
// //     alignItems: "center",
// //     gap: 8,
// //   },
// //   examNamesInput: {
// //     flex: 1,
// //     borderWidth: 1,
// //     borderColor: COLORS.border,
// //     borderRadius: 8,
// //     paddingHorizontal: 12,
// //     paddingVertical: 10,
// //     fontSize: 14,
// //     backgroundColor: "#fff",
// //     color: COLORS.textPrimary,
// //   },
// //   examNamesAddBtn: {
// //     backgroundColor: COLORS.primary,
// //     padding: 8,
// //     borderRadius: 8,
// //     justifyContent: "center",
// //     alignItems: "center",
// //   },
// //   examNamesHelper: {
// //     fontSize: 12,
// //     color: COLORS.textMuted,
// //     marginTop: 4,
// //   },
// //   examNamesChips: {
// //     flexDirection: "row",
// //     flexWrap: "wrap",
// //     gap: 6,
// //     marginTop: 8,
// //   },
// //   examNameChip: {
// //     flexDirection: "row",
// //     alignItems: "center",
// //     backgroundColor: COLORS.chipBg,
// //     paddingHorizontal: 8,
// //     paddingVertical: 4,
// //     borderRadius: 12,
// //     gap: 4,
// //   },
// //   examNameChipText: {
// //     fontSize: 13,
// //     fontWeight: "600",
// //     color: COLORS.chipText,
// //   },

// //   // ─── Components ──────────────────────────────────────────
// //   componentsList: {
// //     gap: 8,
// //   },
// //   componentRow: {
// //     flexDirection: "row",
// //     alignItems: "center",
// //     backgroundColor: COLORS.componentBg,
// //     borderWidth: 1,
// //     borderColor: COLORS.border,
// //     borderRadius: 10,
// //     padding: 10,
// //     gap: 8,
// //     flexWrap: "wrap",
// //   },
// //   componentField: {
// //     flexDirection: "row",
// //     alignItems: "center",
// //     justifyContent: "space-between",
// //     borderWidth: 1,
// //     borderColor: COLORS.border,
// //     borderRadius: 6,
// //     paddingHorizontal: 8,
// //     paddingVertical: 6,
// //     backgroundColor: "#fff",
// //     flex: 1,
// //     minWidth: 100,
// //   },
// //   componentLabel: {
// //     fontSize: 13,
// //     color: COLORS.textMuted,
// //   },
// //   componentLabelSelected: {
// //     color: COLORS.textPrimary,
// //   },
// //   componentInput: {
// //     flex: 1,
// //     minWidth: 100,
// //     fontSize: 13,
// //     color: COLORS.textPrimary,
// //     padding: 0,
// //   },
// //   componentInputSmall: {
// //     flex: 0.7,
// //     minWidth: 70,
// //     fontSize: 13,
// //     color: COLORS.textPrimary,
// //     padding: 0,
// //   },
// //   componentSwitch: {
// //     flexDirection: "row",
// //     alignItems: "center",
// //     gap: 4,
// //   },
// //   componentSwitchLabel: {
// //     fontSize: 11,
// //     color: COLORS.textSecondary,
// //   },
// //   componentDelete: {
// //     padding: 4,
// //   },

// //   addComponentBtn: {
// //     flexDirection: "row",
// //     alignItems: "center",
// //     gap: 6,
// //     marginTop: 10,
// //     paddingVertical: 6,
// //   },
// //   addComponentBtnText: {
// //     fontSize: 14,
// //     fontWeight: "600",
// //     color: COLORS.primary,
// //   },

// //   saveBtn: {
// //     flexDirection: "row",
// //     alignItems: "center",
// //     justifyContent: "center",
// //     backgroundColor: COLORS.primary,
// //     borderRadius: 10,
// //     paddingVertical: 12,
// //     marginTop: 16,
// //     gap: 8,
// //   },
// //   saveBtnDisabled: {
// //     opacity: 0.6,
// //   },
// //   saveBtnText: {
// //     fontSize: 16,
// //     fontWeight: "700",
// //     color: "#fff",
// //   },

// //   // ─── Dropdown Modal ──────────────────────────────────────
// //   modalOverlay: {
// //     flex: 1,
// //     backgroundColor: "rgba(0,0,0,0.5)",
// //     justifyContent: "center",
// //     alignItems: "center",
// //     padding: 20,
// //   },
// //   modalContent: {
// //     backgroundColor: "#fff",
// //     borderRadius: 16,
// //     padding: 20,
// //     width: width - 40,
// //     maxHeight: 300,
// //   },
// //   modalTitle: {
// //     fontSize: 18,
// //     fontWeight: "700",
// //     color: COLORS.textPrimary,
// //     marginBottom: 12,
// //     textAlign: "center",
// //   },
// //   modalOption: {
// //     paddingVertical: 12,
// //     borderBottomWidth: 1,
// //     borderBottomColor: COLORS.border,
// //   },
// //   modalOptionText: {
// //     fontSize: 15,
// //     color: COLORS.textPrimary,
// //   },
// //   modalEmpty: {
// //     textAlign: "center",
// //     color: COLORS.textMuted,
// //     paddingVertical: 20,
// //   },
// //   modalClose: {
// //     marginTop: 12,
// //     alignItems: "center",
// //     paddingVertical: 8,
// //   },
// //   modalCloseText: {
// //     fontSize: 15,
// //     fontWeight: "600",
// //     color: COLORS.secondary,
// //   },
// // });

// // ============ ui fixed code excel point =============


// // screens/Examination/ExamScheduleScreen.js

// import React, { useState, useEffect, useCallback, useMemo } from "react";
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
//   Keyboard,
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
//   const { userData, userToken } = React.useContext(AuthContext);

//   // ─── State ──────────────────────────────────────────────
//   const [terms, setTerms] = useState([]);
//   const [selectedTermId, setSelectedTermId] = useState("");
//   const [loadingTerms, setLoadingTerms] = useState(true);
//   const [loadingStructure, setLoadingStructure] = useState(false);
//   const [saving, setSaving] = useState(false);

//   // Available exams defined by other teachers for this class/section
//   const [availableClassExams, setAvailableClassExams] = useState([]);

//   // User-added exam names (from the input field)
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

//   // ─── Computed ──────────────────────────────────────────
//   const computedMaxMarks = useMemo(() => {
//     return components.reduce((sum, c) => sum + (Number(c.max_marks) || 0), 0);
//   }, [components]);

//   // All exam names (union of user-added and term-defined)
//   const allExamNames = useMemo(() => {
//     const combined = [...examNames];
//     // Add availableClassExams (these are from term definition)
//     availableClassExams.forEach((exam) => {
//       if (!combined.includes(exam)) combined.push(exam);
//     });
//     return combined;
//   }, [examNames, availableClassExams]);

//   // ─── Fetch Terms ──────────────────────────────────────────
//   useEffect(() => {
//     const fetchTerms = async () => {
//       try {
//         const headers = userToken ? { 'Authorization': `Bearer ${userToken}` } : {};
//         const response = await fetch(`${API_URL}/exams/terms`, { headers });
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
//         const headers = userToken ? { 'Authorization': `Bearer ${userToken}` } : {};
//         const response = await fetch(`${API_URL}/exams/class-exams?${params.toString()}`, { headers });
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
//           setPassingMarks(data.passing_marks?.toString() ?? "");
//           setExamNames(data.exam_names || []);
//           setComponents(
//             data.components.length > 0
//               ? data.components
//               : [{ exam_name: "", component_name: "", max_marks: "", is_internal: false }]
//           );
//         } else {
//           // No structure yet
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
//     const options = allExamNames.length > 0 ? allExamNames : ["No exams available"];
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
//       if (!response.ok) {
//         const errData = await response.json();
//         throw new Error(errData.message || "Failed to save");
//       }
//       Alert.alert("Success", "Exam structure saved successfully!");
//       // Refresh structure to get updated component_ids
//       const params = new URLSearchParams();
//       params.append("term_id", selectedTermId);
//       params.append("class_id", classId);
//       params.append("subject_id", subjectId);
//       if (section_id) params.append("section_id", section_id);
//       const refreshRes = await fetch(`${API_URL}/exams/structure?${params.toString()}`);
//       if (refreshRes.ok) {
//         const data = await refreshRes.json();
//         if (data) {
//           setPassingMarks(data.passing_marks?.toString() ?? "");
//           setExamNames(data.exam_names || []);
//           setComponents(data.components?.length > 0 ? data.components : [{ exam_name: "", component_name: "", max_marks: "", is_internal: false }]);
//         }
//       }
//     } catch (error) {
//       Alert.alert("Error", error.message || "Failed to save exam structure.");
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
//           style={[styles.componentField, styles.componentDropdown]}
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
//             <Text style={styles.backText}>Back to Dashboard</Text>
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
//             {availableClassExams.length > 0 && (
//               <View style={styles.availableExamsNote}>
//                 <Text style={styles.availableExamsText}>
//                   Term-defined exams (auto-suggested): {availableClassExams.join(", ")}
//                 </Text>
//               </View>
//             )}
//           </View>
//         </View>

//         {/* ─── Components ────────────────────────────────────── */}
//         <View style={styles.card}>
//           <Text style={styles.cardTitle}>Exams &amp; Mark Components</Text>
//           <Text style={styles.cardSubtitle}>
//             {availableClassExams.length > 0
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
//   availableExamsNote: {
//     marginTop: 8,
//     backgroundColor: "rgba(91,184,212,0.08)",
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     borderRadius: 6,
//   },
//   availableExamsText: {
//     fontSize: 12,
//     color: COLORS.textSecondary,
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
//     borderWidth: 1,
//     borderColor: COLORS.border,
//     borderRadius: 6,
//     paddingHorizontal: 8,
//     paddingVertical: 6,
//     backgroundColor: "#fff",
//     minWidth: 80,
//   },
//   componentDropdown: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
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

import React, { useState, useEffect, useCallback, useMemo, useContext, useRef } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert,
  Modal, TextInput, Switch, FlatList, KeyboardAvoidingView, Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";
// Copy these two files from the web project as-is (they are pure JS):
import { isStandaloneComponentName, isExamWrittenComponent } from "../../utils/examComponentUtils";
import { primaryGradeRows } from "../../utils/primaryGrading";

/* ───────────────────────── Class-type detection (same as web) ───────────────────────── */
const isStandard5To8 = (n) => {
  if (!n) return false;
  const u = String(n).toUpperCase().trim();
  return /\b(5|6|7|8)(?:TH)?\b/.test(u) || /^(CLASS|STD|STANDARD)\s*(5|6|7|8)\b/.test(u) || /^(V|VI|VII|VIII)\b/.test(u);
};
const isStandard9Or10 = (n) => {
  if (!n) return false;
  const u = String(n).toUpperCase().trim();
  return /\b(9|10)(?:TH)?\b/.test(u) || /^(CLASS|STD|STANDARD)\s*(9|10)\b/.test(u) || /^(IX|X)\b/.test(u);
};
const isStandard11 = (n) => {
  if (!n) return false;
  const u = String(n).toUpperCase().trim();
  return /\b(11)(?:TH)?\b/.test(u) || /^(CLASS|STD|STANDARD)\s*(11)\b/.test(u) || /^(XI)\b/.test(u) || ["11", "XI"].includes(u);
};
const isStandard12 = (n) => {
  if (!n) return false;
  const u = String(n).toUpperCase().trim();
  return /\b(12)(?:TH)?\b/.test(u) || /^(CLASS|STD|STANDARD)\s*(12)\b/.test(u) || /^(XII)\b/.test(u) || ["12", "XII"].includes(u);
};
export const isPrePrimaryClass = (n) => {
  if (!n) return false;
  const u = String(n).toUpperCase().trim();
  return /\b(NUR|NURSERY|JR\.?\s*KG|SR\.?\s*KG|JUNIOR\s*KG|SENIOR\s*KG|KG\s*1|KG\s*2|KG-I|KG-II|LKG|UKG|KG\s*I|KG\s*II)\b/i.test(u);
};
const isStandard1To4 = (className) => {
  const s = String(className || "").trim();
  if (!s || /\b(kg|lkg|ukg|nursery|jr|sr)\b/i.test(s)) return false;
  const num = s.match(/(^|[^0-9])([1-9]|1[0-2])(?![0-9])/);
  if (num) return Number(num[2]) >= 1 && Number(num[2]) <= 4;
  return /\b(I|II|III|IV)\b/.test(s.toUpperCase());
};
const PRIMARY_PART_SEP = "::";

export const buildDefaultPrePrimaryGrades = (maxMarks = 50) => {
  const M = Number(maxMarks) > 0 ? Number(maxMarks) : 50;
  if (M === 25) return [
    { grade: "A+", min_marks: 23, max_marks: 25, remark: "Outstanding" },
    { grade: "A", min_marks: 20, max_marks: 22, remark: "Excellent" },
    { grade: "B+", min_marks: 18, max_marks: 19, remark: "Very Good" },
    { grade: "B", min_marks: 15, max_marks: 17, remark: "Good" },
    { grade: "C+", min_marks: 13, max_marks: 14, remark: "Satisfactory" },
    { grade: "C", min_marks: 0, max_marks: 12, remark: "Fair" },
  ];
  if (M === 50) return [
    { grade: "A+", min_marks: 45, max_marks: 50, remark: "Outstanding" },
    { grade: "A", min_marks: 40, max_marks: 44, remark: "Excellent" },
    { grade: "B+", min_marks: 35, max_marks: 39, remark: "Very Good" },
    { grade: "B", min_marks: 30, max_marks: 34, remark: "Good" },
    { grade: "C+", min_marks: 25, max_marks: 29, remark: "Satisfactory" },
    { grade: "C", min_marks: 0, max_marks: 24, remark: "Fair" },
  ];
  const a = Math.round(M * 0.9), b = Math.round(M * 0.8), c = Math.round(M * 0.7), d = Math.round(M * 0.6), e = Math.round(M * 0.5);
  return [
    { grade: "A+", min_marks: a, max_marks: M, remark: "Outstanding" },
    { grade: "A", min_marks: b, max_marks: Math.max(b, a - 1), remark: "Excellent" },
    { grade: "B+", min_marks: c, max_marks: Math.max(c, b - 1), remark: "Very Good" },
    { grade: "B", min_marks: d, max_marks: Math.max(d, c - 1), remark: "Good" },
    { grade: "C+", min_marks: e, max_marks: Math.max(e, d - 1), remark: "Satisfactory" },
    { grade: "C", min_marks: 0, max_marks: Math.max(0, e - 1), remark: "Fair" },
  ];
};

export const is50MarkSubSubject = (subjectName) => {
  if (!subjectName) return false;
  const c = String(subjectName).trim().toUpperCase();
  if (/^MATH(S|EMATICS)?\s*-?\s*([12]|I|II)$/i.test(c) || /^MATHS?\s*\d+$/i.test(c)) return true;
  if (/^(SCIENCE|SCI)\s*-?\s*([12]|I|II)$/i.test(c) || /^SCIENCE\s*\d+$/i.test(c)) return true;
  if (/^GEOGRAPHY/i.test(c) || /^HISTORY/i.test(c)) return true;
  if (/^(EVS|E\.V\.S\.?|ENVIRONMENTAL\s*STUDIES)\s*-?\s*([12]|I|II)$/i.test(c) || /^EVS\s*\d+$/i.test(c)) return true;
  return false;
};

/* ───────────────────────── Colors ───────────────────────── */
const C = {
  ink: "#0f172a", text: "#1e293b", sub: "#64748b", muted: "#94a3b8", border: "#e2e8f0", bg: "#F8FAFC",
  white: "#fff", blue: "#0284c7", green: "#16a34a", orange: "#ea580c", red: "#dc2626", chip: "rgba(245,216,0,0.25)", chipText: "#4A3600",
};
const GRADE_BADGE = {
  "A+": ["#15803d", "#dcfce7", "#86efac"], A: ["#16a34a", "#f0fdf4", "#bbf7d0"], "B+": ["#2563eb", "#eff6ff", "#bfdbfe"],
  B: ["#0284c7", "#f0f9ff", "#bae6fd"], "C+": ["#d97706", "#fef3c7", "#fde68a"], C: ["#c2410c", "#fff7ed", "#fed7aa"],
};
const PRIMARY_STYLE = [
  ["#15803d", "#dcfce7", "#86efac"], ["#1b7a43", "#e2f5ea", "#a7f3d0"], ["#2563eb", "#eff6ff", "#bfdbfe"],
  ["#0284c7", "#e0f2fe", "#bae6fd"], ["#d97706", "#fef3c7", "#fde68a"], ["#b45309", "#fff4e0", "#fcd34d"],
  ["#c2410c", "#ffedd5", "#fdba74"], ["#dc2626", "#fee2e2", "#fca5a5"], ["#b91c1c", "#fee2e2", "#f87171"],
];
const PRIMARY_PCT = ["91 – 100%", "81 – 90%", "71 – 80%", "61 – 70%", "51 – 60%", "41 – 50%", "33 – 40%", "21 – 32%", "0 – 20%"];
const DIRECT_GRADES = [
  ["A+", "Outstanding", 0], ["A", "Excellent", 1], ["B+", "Very Good", 2], ["B", "Good", 3],
  ["C+", "Above Average", 4], ["C", "Average", 5], ["D", "Pass", 6], ["E", "Needs Imp.", 7],
];
const DEFAULT_SUGGESTIONS = [
  "Unit Test", "Unit Test 1", "Unit Test 2", "Orals", "Activity", "Project", "HW/CW", "Assignment", "Practical",
  "Others", "Written", "Term Written", "Orals / Practical", "Terminal Exam", "Theory", "Term 1 Written", "Term 2 Written",
];

/* ───────────────────────── Small UI pieces ───────────────────────── */
const Btn = ({ label, onPress, icon, kind = "outline", color = C.ink, disabled, style, small }) => (
  <TouchableOpacity
    onPress={onPress} disabled={disabled} activeOpacity={0.8}
    style={[s.btn, small && { paddingVertical: 7, paddingHorizontal: 10 },
      kind === "solid" ? { backgroundColor: color, borderColor: color } : { borderColor: kind === "ghost" ? "transparent" : "#cbd5e1", backgroundColor: C.white },
      disabled && { opacity: 0.45 }, style]}
  >
    {icon ? <Ionicons name={icon} size={small ? 14 : 16} color={kind === "solid" ? "#fff" : color} /> : null}
    <Text style={[s.btnText, { color: kind === "solid" ? "#fff" : color }, small && { fontSize: 12 }]}>{label}</Text>
  </TouchableOpacity>
);
const Pill = ({ label, bg, color, border, style }) => (
  <View style={[s.pill, { backgroundColor: bg, borderColor: border || bg }, style]}>
    <Text style={{ color, fontWeight: "700", fontSize: 11 }}>{label}</Text>
  </View>
);
const Select = ({ label, value, onPress, disabled, style, placeholder }) => (
  <TouchableOpacity onPress={onPress} disabled={disabled} style={[{ flex: 1 }, style]}>
    {label ? <Text style={s.label}>{label}</Text> : null}
    <View style={[s.input, s.row, { justifyContent: "space-between" }, disabled && { backgroundColor: "#f1f5f9" }]}>
      <Text style={{ color: value ? C.text : C.muted, fontSize: 14, flexShrink: 1 }} numberOfLines={1}>{value || placeholder || "Select"}</Text>
      <Ionicons name="chevron-down" size={16} color={C.muted} />
    </View>
  </TouchableOpacity>
);
const Field = ({ label, style, readOnly, helper, ...p }) => (
  <View style={[{ flex: 1 }, style]}>
    {label ? <Text style={s.label}>{label}</Text> : null}
    <TextInput
      style={[s.input, readOnly && { backgroundColor: "rgba(0,0,0,0.04)", fontWeight: "800" }]}
      editable={!readOnly} placeholderTextColor={C.muted} {...p}
    />
    {helper ? <Text style={s.helper}>{helper}</Text> : null}
  </View>
);

/* ───────────────────────── Screen ───────────────────────── */
export default function ExamScheduleScreen({ navigation, route }) {
  const { classId, section_id: sectionId } = route.params || {};
  const { userData } = useContext(AuthContext);
  const scrollRef = useRef(null);

  /* API helper (axios-like). Adjust the token field to match your AuthContext. */
  const api = useMemo(() => {
    const token = userData?.token || userData?.accessToken;
    const call = async (method, path, { params, body } = {}) => {
      const qs = params
        ? "?" + Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== "")
            .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join("&")
        : "";
      const res = await fetch(`${API_URL}${path}${qs}`, {
        method,
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) { const e = new Error(data?.message || "Request failed"); e.response = { data }; throw e; }
      return { data };
    };
    return { get: (p, o) => call("GET", p, o), post: (p, body) => call("POST", p, { body }), del: (p, o) => call("DELETE", p, o) };
  }, [userData]);

  /* Toast */
  const [toastMsg, setToastMsg] = useState(null);
  const toastTimer = useRef(null);
  const showToast = (type, msg) => {
    setToastMsg({ type, msg });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 3000);
  };
  const toast = {
    success: (m) => showToast("success", m), error: (m) => showToast("error", m),
    warning: (m) => showToast("warning", m), info: (m) => showToast("info", m),
  };
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  /* State */
  const [terms, setTerms] = useState([]);
  const [selectedTerm, setSelectedTerm] = useState("");
  const [loadingTerms, setLoadingTerms] = useState(true);
  const [loadingStructure, setLoadingStructure] = useState(false);
  const [saving, setSaving] = useState(false);
  const [classInfo, setClassInfo] = useState(null);
  const [includeUnitTestInTerm, setIncludeUnitTestInTerm] = useState(true);

  const [bulkCopyOpen, setBulkCopyOpen] = useState(false);
  const [sourceTermForBulkCopy, setSourceTermForBulkCopy] = useState("");
  const [bulkCopyLoading, setBulkCopyLoading] = useState(false);
  const [priorTermStructures, setPriorTermStructures] = useState({});
  const [loadingPriorStructures, setLoadingPriorStructures] = useState(false);
  const [copyMenuOpen, setCopyMenuOpen] = useState(false);

  const [classSubjects, setClassSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [configuredStructures, setConfiguredStructures] = useState([]);
  const [examNames, setExamNames] = useState([]);
  const [componentNameSuggestions, setComponentNameSuggestions] = useState(DEFAULT_SUGGESTIONS);

  const [maxMarks, setMaxMarks] = useState("");
  const [passingMarks, setPassingMarks] = useState("");
  const [assessmentType, setAssessmentType] = useState(null); // 'non_graded' | 'graded' | null
  const isGraded = assessmentType === "graded";
  const [prePrimaryGrades, setPrePrimaryGrades] = useState(() => buildDefaultPrePrimaryGrades(50));
  const [applyGradesOpen, setApplyGradesOpen] = useState(false);
  const [targetSubjectsForGrades, setTargetSubjectsForGrades] = useState([]);
  const [alsoCopyMarksConfig, setAlsoCopyMarksConfig] = useState(true);
  const [applyingGradesBulk, setApplyingGradesBulk] = useState(false);
  const [components, setComponents] = useState([
    { exam_name: "Unit Test 1", component_name: "Unit Test", max_marks: "20", assessment_category: "formative", is_internal: true },
    { exam_name: "Mid Term", component_name: "Term 1 Written", max_marks: "50", assessment_category: "summative", is_internal: false },
  ]);

  /* Generic picker modal */
  const [picker, setPicker] = useState(null); // { title, options:[{label,value,disabled,right}], onSelect }
  const openPicker = (title, options, onSelect) => setPicker({ title, options, onSelect });

  /* ───────── Derived ───────── */
  const getTermRank = useCallback((term) => {
    if (!term) return 999;
    const name = String(term?.term_name || "").toLowerCase();
    const m = name.match(/term\s*(\d+)/i) || name.match(/(\d+)(?:st|nd|rd|th)?\s*term/i);
    if (m) return parseInt(m[1], 10);
    if (name.includes("first") || name.includes("1st")) return 1;
    if (name.includes("second") || name.includes("2nd")) return 2;
    if (name.includes("third") || name.includes("3rd")) return 3;
    if (name.includes("final") || name.includes("end")) return 4;
    const idx = terms.findIndex((t) => String(t.term_id) === String(term?.term_id));
    return idx >= 0 ? idx + 1 : 999;
  }, [terms]);

  const selectedTermObj = useMemo(() => terms.find((t) => String(t.term_id) === String(selectedTerm)), [terms, selectedTerm]);
  const currentTermRank = getTermRank(selectedTermObj);
  const isTerm1 = currentTermRank === 1;

  const cn = classInfo?.className;
  const isClass5To8 = isStandard5To8(cn);
  const isClass9Or10 = isStandard9Or10(cn);
  const isClass11 = isStandard11(cn);
  const isClass12 = isStandard12(cn);
  const isClass11Or12 = isClass11 || isClass12;
  const isClass5To10 = isClass5To8 || isClass9Or10;
  const isPrePrimary = isPrePrimaryClass(cn);
  const isClass1To4 = isStandard1To4(cn);
  const primaryStd = (() => {
    if (!isClass1To4) return null;
    const str = String(cn || "");
    const m = str.match(/(^|[^0-9])([1-4])(?![0-9])/);
    if (m) return Number(m[2]);
    const r = str.toUpperCase().match(/\b(IV|III|II|I)\b/);
    return r ? { I: 1, II: 2, III: 3, IV: 4 }[r[1]] : null;
  })();
  const primaryActLabel = isClass1To4 ? (primaryStd >= 3 ? "Summative" : "Activities") : null;
  const isPrimaryActRow = (c) =>
    Boolean(isClass1To4) && !c?.exam_name &&
    (c?.is_internal === true || ["internal", "formative", "internals"].includes(String(c?.assessment_category || "").toLowerCase()));

  const priorTerms = useMemo(() => {
    const rank = getTermRank(selectedTermObj);
    return terms.filter((t) => String(t.term_id) !== String(selectedTerm) && getTermRank(t) < rank)
      .sort((a, b) => getTermRank(a) - getTermRank(b));
  }, [terms, selectedTerm, selectedTermObj, getTermRank]);
  const term1Obj = useMemo(() => priorTerms.find((t) => getTermRank(t) === 1) || priorTerms[0] || null, [priorTerms, getTermRank]);

  const isSplitSubject = is50MarkSubSubject(selectedSubject?.subject_name);

  const effectiveExamNames = useMemo(() => {
    const notExtra = (e) => !/^(internals|practical)$/i.test(String(e).trim());
    if (isClass12 && !isTerm1) return ["Prelims", "Practical"];
    if (isClass11 && !isTerm1) {
      const ut = examNames.find((e) => /unit/i.test(e)) || "Unit Test 2";
      const term = examNames.find((e) => !/unit/i.test(e) && notExtra(e)) || "Final Exam";
      return [ut, term, "Practical"];
    }
    if (isClass11Or12 && isTerm1) {
      const ut = examNames.find((e) => /unit/i.test(e)) || "Unit Test 1";
      const term = examNames.find((e) => !/unit/i.test(e) && notExtra(e)) || "First Term Written";
      return [ut, term, "Practical"];
    }
    if (isClass9Or10 && !examNames.some((e) => /^internals$/i.test(String(e).trim()))) return [...examNames, "Internals"];
    if (primaryActLabel) {
      const others = examNames.filter((e) => !/^(activities|summative)$/i.test(String(e).trim()));
      return [...others, primaryActLabel];
    }
    return examNames;
  }, [isClass12, isClass11, isClass11Or12, isClass9Or10, isTerm1, examNames, primaryActLabel]);

  const supportsInternals = isClass9Or10;

  /* ───────── Default components ───────── */
  const buildDefaultComponents = (defaultExams = [], isStd5To8 = true, isStd11 = false, isStd12 = false, termRank = 1) => {
    const unitTestExam = defaultExams.find((e) => /unit/i.test(e)) || defaultExams[0] || (termRank === 2 ? "Unit Test 2" : "Unit Test 1");
    const writtenExam = defaultExams.find((e) => /mid|term|final|annual|sem|prelim/i.test(e) && !/unit/i.test(e)) || defaultExams[1] || defaultExams[0] ||
      (termRank === 2 ? (isStd12 ? "Prelims" : "Final Exam") : "Mid Term");
    if (isStd11) {
      if (termRank === 1) return [
        { exam_name: unitTestExam || "Unit Test 1", component_name: "First Unit Test", max_marks: "25", assessment_category: "general", is_internal: false },
        { exam_name: writtenExam || "Mid Term", component_name: "First Term Written", max_marks: "50", assessment_category: "general", is_internal: false },
      ];
      return [
        { exam_name: unitTestExam || "Unit Test 2", component_name: "Second Unit Test", max_marks: "25", assessment_category: "general", is_internal: false },
        { exam_name: writtenExam || "Final Exam", component_name: "Second Term Final Exam Written", max_marks: "80", assessment_category: "general", is_internal: false },
        { exam_name: "", component_name: "Practical", max_marks: "20", assessment_category: "general", is_internal: true },
      ];
    }
    if (isStd12) {
      if (termRank === 1) return [
        { exam_name: unitTestExam || "Unit Test 1", component_name: "First Unit Test", max_marks: "25", assessment_category: "general", is_internal: false },
        { exam_name: writtenExam || "Mid Term", component_name: "First Term Written", max_marks: "50", assessment_category: "general", is_internal: false },
      ];
      return [
        { exam_name: "Prelims", component_name: "Prelims Written", max_marks: "80", assessment_category: "general", is_internal: false },
        { exam_name: "", component_name: "Practical", max_marks: "20", assessment_category: "general", is_internal: true },
      ];
    }
    if (isStd5To8) return [
      { exam_name: unitTestExam, component_name: "Unit Test Written", max_marks: "20", assessment_category: "formative", is_internal: true },
      { exam_name: writtenExam, component_name: "Mid Term Written", max_marks: "50", assessment_category: "summative", is_internal: false },
    ];
    return [
      { exam_name: unitTestExam, component_name: "Unit Test Written", max_marks: "20", assessment_category: "general", is_internal: true },
      { exam_name: writtenExam, component_name: "Mid Term Written", max_marks: "80", assessment_category: "general", is_internal: false },
    ];
  };

  /* ───────── Fetching ───────── */
  const fetchConfiguredStructures = useCallback(async () => {
    if (!selectedTerm || !classId) return;
    try {
      const res = await api.get("/exams/class-structures", { params: { term_id: selectedTerm, class_id: classId, section_id: sectionId, _t: Date.now() } });
      setConfiguredStructures(res.data || []);
    } catch (e) { console.error("configured structures:", e); }
  }, [api, selectedTerm, classId, sectionId]);

  const fetchPriorTermStructures = useCallback(async () => {
    if (!classId || priorTerms.length === 0) { setPriorTermStructures({}); return; }
    setLoadingPriorStructures(true);
    const results = {};
    try {
      await Promise.all(priorTerms.map(async (pt) => {
        const res = await api.get("/exams/class-structures", { params: { term_id: pt.term_id, class_id: classId, section_id: sectionId, _t: Date.now() } });
        results[pt.term_id] = res.data || [];
      }));
      setPriorTermStructures(results);
    } catch (e) { console.error("prior structures:", e); }
    finally { setLoadingPriorStructures(false); }
  }, [api, classId, sectionId, priorTerms]);

  useEffect(() => { fetchPriorTermStructures(); }, [fetchPriorTermStructures]);

  // Class info
  useEffect(() => {
    if (!classId) return;
    (async () => {
      try {
        const res = await api.get("/classes");
        const found = (res.data || []).find((c) => String(c.class_id) === String(classId));
        if (found) {
          let secName = "";
          if (sectionId && found.sections) {
            const sec = found.sections.find((x) => String(x.section_id) === String(sectionId));
            if (sec) secName = sec.name;
          }
          setClassInfo({ className: found.class_name, sectionName: secName });
        }
      } catch (e) { console.error("class info:", e); }
    })();
  }, [api, classId, sectionId]);

  // Terms + suggestions
  useEffect(() => {
    (async () => {
      try {
        const [termsRes, sugRes] = await Promise.all([
          api.get("/exams/terms"),
          api.get("/exams/component-names").catch(() => ({ data: [] })),
        ]);
        setTerms(termsRes.data || []);
        if (termsRes.data?.length > 0) setSelectedTerm(termsRes.data[0].term_id);
        setComponentNameSuggestions(Array.from(new Set([...DEFAULT_SUGGESTIONS, ...(sugRes.data || [])])).sort());
      } catch (e) { toast.error("Failed to load initial data."); console.error(e); }
      finally { setLoadingTerms(false); }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api]);

  // Class term settings
  useEffect(() => {
    if (!selectedTerm || !classId) return;
    (async () => {
      try {
        if (isClass12 && !isTerm1) { setIncludeUnitTestInTerm(false); return; }
        const res = await api.get("/exams/class-term-settings", { params: { class_id: classId, section_id: sectionId, term_id: selectedTerm } });
        setIncludeUnitTestInTerm(res.data.include_unit_test_in_term !== undefined ? Boolean(res.data.include_unit_test_in_term) : true);
      } catch (e) { console.error("term settings:", e); }
    })();
  }, [api, selectedTerm, classId, sectionId, isClass12, isTerm1]);

  const handleToggleIncludeUnitTest = async (val) => {
    setIncludeUnitTestInTerm(val);
    if (!selectedTerm || !classId) return;
    try {
      await api.post("/exams/class-term-settings", { class_id: classId, section_id: sectionId || undefined, term_id: selectedTerm, include_unit_test_in_term: val });
      toast.success(val ? "Unit Test marks included in report cards." : "Unit Test marks excluded from report cards.");
    } catch (e) { toast.error("Failed to update class term setting."); }
  };

  // Class subjects
  useEffect(() => {
    if (!classId) return;
    (async () => {
      try {
        const res = await api.get("/exams/class-subjects", { params: { class_id: classId, section_id: sectionId, term_id: selectedTerm || undefined } });
        setClassSubjects(res.data || []);
      } catch (e) { console.error("class subjects:", e); }
    })();
  }, [api, classId, sectionId, selectedTerm]);

  useEffect(() => { fetchConfiguredStructures(); }, [fetchConfiguredStructures]);

  // Load structure for selected subject (waits for classInfo so class-type logic is correct)
  useEffect(() => {
    if (!selectedTerm || !classId || !classInfo) return;
    (async () => {
      setLoadingStructure(true);
      try {
        const res = await api.get("/exams/structure", {
          params: { term_id: selectedTerm, class_id: classId, section_id: sectionId, subject_id: selectedSubject ? selectedSubject.subject_id : undefined },
        });
        const currentTerm = terms.find((t) => String(t.term_id) === String(selectedTerm));
        let termExams = currentTerm?.exam_names || [];
        if (isClass12 && !isTerm1) termExams = ["Prelims"];
        else if (isClass11 && !isTerm1) termExams = ["Unit Test 2", "Final Exam"];
        else if (isClass11Or12 && isTerm1) termExams = ["Unit Test 1", "First Term Written"];

        if (res.data && res.data.structure_id) {
          if (isPrePrimary) {
            const loadedMax = res.data.max_marks ?? 50;
            const loadedPass = res.data.passing_marks ?? Math.round(Number(loadedMax) * 0.35);
            setMaxMarks(String(loadedMax)); setPassingMarks(String(loadedPass));
            setExamNames(termExams.length > 0 ? termExams : ["Term Exam"]);
            setAssessmentType("non_graded");
            setComponents([{ exam_name: termExams[0] || "Term Exam", component_name: selectedSubject?.subject_name || "Term Exam", max_marks: String(loadedMax), assessment_category: "exam", is_internal: false }]);
            setPrePrimaryGrades(Array.isArray(res.data.grading_scale) && res.data.grading_scale.length > 0 ? res.data.grading_scale : buildDefaultPrePrimaryGrades(loadedMax));
          } else if (res.data.is_graded) {
            setMaxMarks(String(isClass11Or12 ? 0 : 50));
            setPassingMarks(String(isClass11Or12 ? 0 : (res.data.passing_marks ?? 18)));
            setExamNames(termExams);
            setAssessmentType("graded");
            setComponents(res.data.components?.length > 0 ? res.data.components : [
              { exam_name: termExams[0] || "Grade Exam", component_name: "Grade Assessment", max_marks: isClass11Or12 ? "0" : "50", assessment_category: "graded", is_internal: false },
            ]);
          } else {
            let merged = Array.from(new Set([...(res.data.exam_names || []), ...termExams]));
            if (isClass12 && !isTerm1) merged = ["Prelims"];
            setMaxMarks(String(res.data.max_marks ?? "")); setPassingMarks(String(res.data.passing_marks ?? ""));
            setExamNames(merged);
            setAssessmentType("non_graded");
            const src = res.data.components?.length > 0 ? res.data.components : buildDefaultComponents(merged, isClass5To8, isClass11, isClass12, currentTermRank);
            setComponents(src.map((c) => {
              const cat = c.assessment_category || (c.is_internal ? "formative" : "summative");
              return {
                ...c,
                max_marks: String(c.max_marks ?? ""),
                exam_name: isClass12 && !isTerm1 && !c.is_internal ? "Prelims" : c.exam_name,
                assessment_category: cat,
                is_internal: cat === "formative" || Boolean(c.is_internal),
              };
            }));
          }
        } else {
          const expected = isClass5To10 ? (is50MarkSubSubject(selectedSubject?.subject_name) ? 50 : 100)
            : (isClass11 ? (isTerm1 ? 75 : 125) : (isClass12 ? (isTerm1 ? 75 : 100) : ""));
          setMaxMarks(String(expected));
          setPassingMarks(isClass5To10 ? (is50MarkSubSubject(selectedSubject?.subject_name) ? "18" : "35")
            : (isClass11 ? (isTerm1 ? "27" : "44") : (isClass12 ? (isTerm1 ? "27" : "35") : "")));
          setExamNames(termExams);
          if (isPrePrimary) {
            setMaxMarks("50"); setPassingMarks("18");
            setExamNames(termExams.length > 0 ? termExams : ["Term Exam"]);
            setAssessmentType("non_graded");
            setComponents([{ exam_name: termExams[0] || "Term Exam", component_name: selectedSubject?.subject_name || "Term Exam", max_marks: "50", assessment_category: "exam", is_internal: false }]);
            setPrePrimaryGrades(buildDefaultPrePrimaryGrades(50));
          } else {
            setAssessmentType(null);
            setComponents(buildDefaultComponents(termExams, isClass5To8, isClass11, isClass12, currentTermRank));
          }
        }
        fetchConfiguredStructures();
      } catch (e) { console.error("fetch structure:", e); }
      finally { setLoadingStructure(false); }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTerm, classId, terms, selectedSubject, classInfo, currentTermRank]);

  /* ───────── Internals (Std 9/10) grouping ───────── */
  const groupInternals = (comps) => {
    const list = comps || [];
    const pending = list.filter((c) => c.assessment_category === "internals" && !Array.isArray(c.parts));
    if (pending.length === 0) return list;
    const firstIdx = list.findIndex((c) => c.assessment_category === "internals" && !Array.isArray(c.parts));
    const loneTotal = pending.length === 1 && String(pending[0].component_name || "").trim().toLowerCase() === "internals";
    const group = loneTotal
      ? { ...pending[0], exam_name: "Internals", component_name: "Internals", is_internal: true, parts: [] }
      : {
          component_id: undefined, exam_name: "Internals", component_name: "Internals",
          max_marks: String(pending.reduce((sum, c) => sum + (Number(c.max_marks) || 0), 0)),
          assessment_category: "internals", is_internal: true,
          parts: pending.map((c) => ({ component_id: c.component_id, name: c.component_name || "", marks: String(c.max_marks ?? "") })),
        };
    const out = [];
    list.forEach((c, i) => { if (i === firstIdx) out.push(group); else if (!pending.includes(c)) out.push(c); });
    return out;
  };
  useEffect(() => {
    if (components.some((c) => c.assessment_category === "internals" && !Array.isArray(c.parts))) setComponents((p) => groupInternals(p));
  }, [components]);

  /* ───────── Std 1–4 parts grouping ───────── */
  const groupPrimaryParts = (comps) => {
    const list = comps || [];
    if (!list.some((c) => !Array.isArray(c.parts) && String(c.component_name || "").includes(PRIMARY_PART_SEP))) return list;
    const result = []; const created = new Set();
    list.forEach((c) => {
      const name = String(c.component_name || "");
      const sepIdx = name.indexOf(PRIMARY_PART_SEP);
      if (Array.isArray(c.parts) || sepIdx < 0) { result.push(c); return; }
      const groupName = name.slice(0, sepIdx).trim();
      const partName = name.slice(sepIdx + PRIMARY_PART_SEP.length).trim();
      const last = result[result.length - 1];
      const part = { component_id: c.component_id, name: partName, marks: String(c.max_marks ?? "") };
      if (last && created.has(last) && last.component_name === groupName && (last.exam_name || "") === (c.exam_name || "")) {
        last.parts.push(part);
        last.max_marks = String((Number(last.max_marks) || 0) + (Number(c.max_marks) || 0));
      } else {
        const row = { ...c, component_id: undefined, component_name: groupName, max_marks: String(Number(c.max_marks) || 0), parts: [part] };
        created.add(row); result.push(row);
      }
    });
    return result;
  };
  useEffect(() => {
    if (isClass1To4 && components.some((c) => !Array.isArray(c.parts) && String(c.component_name || "").includes(PRIMARY_PART_SEP))) setComponents((p) => groupPrimaryParts(p));
  }, [components, isClass1To4]);

  const updateParts = (idx, updater) =>
    setComponents((prev) => prev.map((c, i) => (i === idx ? { ...c, parts: updater(Array.isArray(c.parts) ? c.parts : []) } : c)));
  const partsBifurcate = (idx) => updateParts(idx, () => [{ name: "", marks: "" }, { name: "", marks: "" }]);
  const partsAdd = (idx) => updateParts(idx, (p) => [...p, { name: "", marks: "" }]);
  const partsRemove = (idx, pIdx) => updateParts(idx, (p) => p.filter((_, i) => i !== pIdx));
  const partsChange = (idx, pIdx, f, v) => updateParts(idx, (p) => p.map((x, i) => (i === pIdx ? { ...x, [f]: v } : x)));
  const primaryClearParts = (idx) =>
    setComponents((prev) => prev.map((c, i) => { if (i !== idx) return c; const { parts, ...rest } = c; return rest; }));
  const internalsClearParts = (idx) => updateParts(idx, () => []);

  /* ───────── Component handlers ───────── */
  const practicalComponent = (base = {}) => ({ ...base, exam_name: "", component_name: "Practical", assessment_category: "general", is_internal: true });
  const handleAddPracticalComponent = () => setComponents((p) => [...p, practicalComponent({ max_marks: "" })]);

  const handleAddFormativeComponent = (name = "") => {
    const unitTestExam = examNames.filter((e) => /unit/i.test(e))[0] || examNames[0] || "Unit Test 1";
    setComponents((p) => [...p, { exam_name: isExamWrittenComponent(name) ? unitTestExam : "", component_name: name, max_marks: "", assessment_category: "formative", is_internal: true }]);
  };
  const handleAddSummativeComponent = (name = "") => {
    const writtenExam = examNames.filter((e) => !/unit/i.test(e))[0] || examNames[1] || examNames[0] || "Mid Term";
    setComponents((p) => [...p, { exam_name: isExamWrittenComponent(name) ? writtenExam : "", component_name: name, max_marks: "", assessment_category: "summative", is_internal: false }]);
  };
  const handleAddExamComponent = (name = "Written", marks = "") => {
    const unitTestExam = examNames.find((e) => /unit/i.test(e)) || examNames[0] || "Unit Test 1";
    const writtenExam = examNames.find((e) => /mid|term|final|annual|sem/i.test(e) && !/unit/i.test(e)) || examNames[1] || examNames[0] || "Mid Term";
    setComponents((p) => [...p, { exam_name: /unit/i.test(name) ? unitTestExam : writtenExam, component_name: name, max_marks: marks, assessment_category: "general", is_internal: false }]);
  };
  const handleAddContinuousAssessmentComponent = (name = "", marks = "") =>
    setComponents((p) => [...p, isClass1To4
      ? { exam_name: "", component_name: name || primaryActLabel, max_marks: marks, assessment_category: "internal", is_internal: true }
      : { exam_name: "", component_name: name, max_marks: marks, assessment_category: "general", is_internal: true }]);

  const handleRemoveComponent = (idx) => {
    if (components.length === 1) { toast.warning("At least one component is required."); return; }
    setComponents(components.filter((_, i) => i !== idx));
  };

  const handleChangeComponent = (idx, field, value) => {
    const updated = [...components];
    if (field === "exam_name" && isClass11Or12 && value === "Practical") {
      const { parts, ...rest } = updated[idx];
      updated[idx] = practicalComponent({ ...rest, max_marks: rest.max_marks });
      setComponents(updated); return;
    }
    if (field === "exam_name" && primaryActLabel) {
      if (value === primaryActLabel) {
        const current = String(updated[idx].component_name || "").trim();
        updated[idx] = { ...updated[idx], exam_name: "", component_name: current || primaryActLabel, assessment_category: "internal", is_internal: true };
        setComponents(updated); return;
      }
      if (isPrimaryActRow(updated[idx])) {
        updated[idx] = { ...updated[idx], exam_name: value, assessment_category: "written", is_internal: false };
        setComponents(updated); return;
      }
    }
    if (field === "exam_name" && supportsInternals) {
      const wasInternals = updated[idx].assessment_category === "internals";
      if (value === "Internals") {
        updated[idx] = { ...updated[idx], exam_name: "Internals", component_name: "Internals", assessment_category: "internals", is_internal: true, parts: updated[idx].parts || [] };
        setComponents(updated); return;
      }
      if (wasInternals) {
        const { parts, ...rest } = updated[idx];
        updated[idx] = { ...rest, exam_name: value, component_name: "", assessment_category: "general", is_internal: false };
        setComponents(updated); return;
      }
    }
    updated[idx] = { ...updated[idx], [field]: value };
    if (field === "assessment_category") updated[idx].is_internal = value === "formative";
    if (field === "exam_name") updated[idx].is_internal = !value;
    if (field === "component_name" && isExamWrittenComponent(value) && !updated[idx].exam_name) {
      if (updated[idx].assessment_category === "formative") {
        updated[idx].exam_name = examNames.filter((e) => /unit/i.test(e))[0] || examNames[0] || "Unit Test 1";
        updated[idx].is_internal = true;
      } else {
        updated[idx].exam_name = examNames.filter((e) => !/unit/i.test(e))[0] || examNames[1] || examNames[0] || "Mid Term";
        updated[idx].is_internal = false;
      }
    }
    setComponents(updated);
  };

  /* ───────── Assessment type switching ───────── */
  const chooseAssessmentType = (val) => {
    if (assessmentType === val) return;
    setAssessmentType(val);
    if (val === "graded") {
      setMaxMarks(isClass11Or12 ? "0" : "50");
      setPassingMarks(isClass11Or12 ? "0" : "18");
      const currentTerm = terms.find((t) => String(t.term_id) === String(selectedTerm));
      const examName = (currentTerm?.exam_names || [])[0] || examNames[0] || "Grade Exam";
      setComponents([{ exam_name: examName, component_name: "Grade Assessment", max_marks: isClass11Or12 ? "0" : "50", assessment_category: "graded", is_internal: false }]);
    } else {
      const currentTerm = terms.find((t) => String(t.term_id) === String(selectedTerm));
      const merged = Array.from(new Set([...(examNames || []), ...(currentTerm?.exam_names || [])]));
      const defComps = buildDefaultComponents(merged, isClass5To8, isClass11, isClass12, currentTermRank);
      const defSum = defComps.reduce((sum, c) => sum + (Number(c.max_marks) || 0), 0);
      setMaxMarks(String(isClass5To10 ? (isSplitSubject ? 50 : 100) : (isClass11Or12 ? defSum : "")));
      if (isClass11Or12 && !passingMarks) setPassingMarks(isTerm1 ? "27" : "35");
      setComponents(defComps);
    }
  };

  /* ───────── Copy handlers ───────── */
  const normaliseLoadedComps = (comps) => (comps || []).map((c) => ({
    ...c, max_marks: String(c.max_marks ?? ""),
    assessment_category: c.assessment_category || (c.is_internal ? "formative" : "summative"),
  }));

  const handleCopyFromTerm = async (sourceTermId) => {
    setCopyMenuOpen(false);
    if (!selectedSubject) { toast.error("Please select a subject to copy its structure."); return; }
    setLoadingStructure(true);
    try {
      const res = await api.get("/exams/structure", { params: { term_id: sourceTermId, class_id: classId, section_id: sectionId, subject_id: selectedSubject.subject_id } });
      const srcTerm = terms.find((t) => String(t.term_id) === String(sourceTermId));
      if (res.data && res.data.structure_id) {
        if (res.data.is_graded) {
          setAssessmentType("graded"); setMaxMarks("50"); setPassingMarks(String(res.data.passing_marks ?? 18));
          setComponents(res.data.components?.length > 0 ? res.data.components : [{ exam_name: "Grade Exam", component_name: "Grade Assessment", max_marks: "50", assessment_category: "graded", is_internal: false }]);
          toast.success(`Copied graded setup from ${srcTerm?.term_name || "term"}`); return;
        }
        const currentTermExams = selectedTermObj?.exam_names || [];
        const targetExpected = isClass5To10 ? (is50MarkSubSubject(selectedSubject.subject_name) ? 50 : 100) : (res.data.max_marks ?? "");
        setMaxMarks(String(targetExpected)); setPassingMarks(String(res.data.passing_marks ?? "")); setAssessmentType("non_graded");
        const copied = (res.data.components || []).map((c, idx) => {
          let ex = c.exam_name;
          if (currentTermExams.length > 0 && !currentTermExams.includes(ex)) ex = currentTermExams[idx] || currentTermExams[0] || ex;
          const cat = c.assessment_category || (c.is_internal ? "formative" : "summative");
          return { exam_name: ex, component_name: c.component_name, max_marks: String(c.max_marks ?? ""), assessment_category: cat, is_internal: cat === "formative" || Boolean(c.is_internal) };
        });
        setComponents(copied.length > 0 ? copied : buildDefaultComponents(currentTermExams, isClass5To8, isClass11, isClass12, currentTermRank));
        toast.success(`Copied bifurcation from ${srcTerm?.term_name || "term"}`);
      } else toast.warning(`No structure found in ${srcTerm?.term_name || "term"} for ${selectedSubject.subject_name}`);
    } catch (e) { console.error(e); toast.error("Failed to copy structure."); }
    finally { setLoadingStructure(false); }
  };

  const handleCopyFromSubject = (src) => {
    setCopyMenuOpen(false);
    if (!selectedSubject) { toast.error("Please select a subject to copy structure to."); return; }
    if (src?.is_graded) {
      setAssessmentType("graded"); setMaxMarks("50"); setPassingMarks(String(src.passing_marks ?? 18));
      setComponents(src.components?.length > 0 ? src.components : [{ exam_name: "Grade Exam", component_name: "Grade Assessment", max_marks: "50", assessment_category: "graded", is_internal: false }]);
      toast.success(`Copied graded structure from ${src.subject_name}`); return;
    }
    if (src?.components?.length > 0) {
      const targetExpected = isClass5To10 ? (isSplitSubject ? 50 : 100) : (src.max_marks ?? "");
      setMaxMarks(String(targetExpected)); setPassingMarks(String(src.passing_marks ?? "")); setAssessmentType("non_graded");
      setComponents(src.components.map((c) => {
        const cat = c.assessment_category || (c.is_internal ? "formative" : "summative");
        return { exam_name: c.exam_name, component_name: c.component_name, max_marks: String(c.max_marks ?? ""), assessment_category: cat, is_internal: cat === "formative" || Boolean(c.is_internal) };
      }));
      toast.success(`Copied structure from ${src.subject_name}`); return;
    }
    toast.error(`No valid structure found for ${src?.subject_name}`);
  };

  const handleBulkCopyStructures = async (sourceTermId) => {
    if (!sourceTermId || !selectedTerm) return;
    setBulkCopyLoading(true);
    try {
      const res = await api.post("/exams/copy-term-structures", { source_term_id: sourceTermId, target_term_id: selectedTerm, class_id: classId, section_id: sectionId || undefined });
      toast.success(res.data?.message || "Structures copied successfully!");
      setBulkCopyOpen(false);
      fetchConfiguredStructures();
      if (selectedSubject) {
        const r = await api.get("/exams/structure", { params: { term_id: selectedTerm, class_id: classId, section_id: sectionId, subject_id: selectedSubject.subject_id } });
        if (r.data && r.data.structure_id) {
          if (r.data.is_graded) {
            setMaxMarks("50"); setPassingMarks(String(r.data.passing_marks ?? 18)); setAssessmentType("graded");
            setComponents(r.data.components?.length > 0 ? r.data.components : [{ exam_name: "Grade Exam", component_name: "Grade Assessment", max_marks: "50", assessment_category: "graded", is_internal: false }]);
          } else {
            setMaxMarks(String(r.data.max_marks ?? "")); setPassingMarks(String(r.data.passing_marks ?? "")); setAssessmentType("non_graded");
            setComponents(normaliseLoadedComps(r.data.components));
          }
        }
      }
    } catch (e) { console.error(e); toast.error(e.response?.data?.message || "Failed to copy structures."); }
    finally { setBulkCopyLoading(false); }
  };

  /* ───────── Pre-primary grade handlers ───────── */
  const handlePrePrimaryGradeChange = (i, f, v) => setPrePrimaryGrades((prev) => { const c = [...prev]; c[i] = { ...c[i], [f]: v }; return c; });
  const handleResetPrePrimaryGrades = () => {
    const m = Number(maxMarks) > 0 ? Number(maxMarks) : 50;
    setPrePrimaryGrades(buildDefaultPrePrimaryGrades(m));
    toast.info(`Reset grades to standard scale for ${m} Marks`);
  };
  const scaleGrades = (scale, from, to) => scale.map((t, idx) => {
    const ratio = to / from;
    let mn = Math.round(Number(t.min_marks) * ratio), mx = Math.round(Number(t.max_marks) * ratio);
    if (idx === 0) mx = to; if (idx === scale.length - 1) mn = 0;
    return { ...t, min_marks: mn, max_marks: mx };
  });
  const handleCopyGradesFromSubject = (src) => {
    if (!src) return;
    const scale = src.grading_scale, srcMax = Number(src.max_marks) || 50, curMax = Number(maxMarks) || 50;
    if (Array.isArray(scale) && scale.length > 0) {
      if (srcMax === curMax) { setPrePrimaryGrades(JSON.parse(JSON.stringify(scale))); toast.success(`Copied grading scale from ${src.subject_name}`); }
      else { setPrePrimaryGrades(scaleGrades(scale, srcMax, curMax)); toast.success(`Copied from ${src.subject_name} (scaled ${srcMax}M → ${curMax}M)`); }
    } else { setPrePrimaryGrades(buildDefaultPrePrimaryGrades(curMax)); toast.info(`Copied standard scale (${curMax} Marks)`); }
  };
  const otherSubjects = classSubjects.filter((x) => x.subject_id !== selectedSubject?.subject_id);
  const openApplyGrades = () => { setTargetSubjectsForGrades(otherSubjects.map((x) => x.subject_id)); setApplyGradesOpen(true); };

  const handleApplyGradesBulk = async () => {
    if (targetSubjectsForGrades.length === 0) { toast.warning("Please select at least one target subject."); return; }
    setApplyingGradesBulk(true);
    try {
      const examFallback = selectedTermObj?.term_name || "Term Exam";
      const totalM = Number(maxMarks) > 0 ? Number(maxMarks) : 50;
      const pm = Number(passingMarks) > 0 ? Number(passingMarks) : Math.round(totalM * 0.35);
      let ok = 0;
      for (const id of targetSubjectsForGrades) {
        const sub = classSubjects.find((x) => x.subject_id === id);
        const existing = configuredStructures.find((x) => x.subject_id === id);
        const subMax = alsoCopyMarksConfig ? totalM : (Number(existing?.max_marks) > 0 ? Number(existing.max_marks) : totalM);
        const subPass = alsoCopyMarksConfig ? pm : (Number(existing?.passing_marks) > 0 ? Number(existing.passing_marks) : pm);
        const grades = subMax !== totalM ? scaleGrades(prePrimaryGrades, totalM, subMax) : prePrimaryGrades;
        await api.post("/exams/structure", {
          term_id: selectedTerm, class_id: classId, section_id: sectionId || undefined, apply_to_all_subjects: false,
          subject_ids: [id], max_marks: subMax, passing_marks: subPass,
          exam_names: examNames.length > 0 ? examNames : [examFallback], include_unit_test_in_term: false, is_graded: false, grading_scale: grades,
          components: [{ component_name: sub?.subject_name || "Subject Marks", max_marks: subMax, assessment_category: "exam", is_internal: false, exam_name: examFallback }],
        });
        ok++;
      }
      toast.success(`Applied grading scale to ${ok} subjects!`);
      setApplyGradesOpen(false); fetchConfiguredStructures();
    } catch (e) { console.error(e); toast.error("Failed to apply grades to other subjects."); }
    finally { setApplyingGradesBulk(false); }
  };

  /* ───────── Delete ───────── */
  const handleDeleteStructure = (structureId) => {
    Alert.alert("Delete Exam Structure?", "All marks associated with these components will be permanently deleted. This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Yes, Delete", style: "destructive", onPress: async () => {
        try { await api.del("/exams/structure", { params: { structure_id: structureId } }); toast.success("Structure deleted successfully"); fetchConfiguredStructures(); }
        catch (e) { toast.error(e.response?.data?.message || "Failed to delete structure"); }
      } },
    ]);
  };

  /* ───────── Save ───────── */
  const reloadAfterSave = async () => {
    const res = await api.get("/exams/structure", { params: { term_id: selectedTerm, class_id: classId, section_id: sectionId, subject_id: selectedSubject.subject_id } });
    if (!(res.data && res.data.structure_id)) return;
    if (res.data.is_graded) {
      const lm = Number(res.data.max_marks) > 0 ? Number(res.data.max_marks) : 50;
      setMaxMarks(String(lm)); setPassingMarks(String(res.data.passing_marks ?? Math.round(lm * 0.36))); setAssessmentType("graded");
      setComponents(res.data.components?.length > 0 ? res.data.components : [{ exam_name: "Grade Exam", component_name: "Grade Assessment", max_marks: String(lm), assessment_category: "graded", is_internal: false }]);
    } else {
      const merged = Array.from(new Set([...(res.data.exam_names || []), ...(selectedTermObj?.exam_names || [])]));
      setMaxMarks(String(res.data.max_marks ?? "")); setPassingMarks(String(res.data.passing_marks ?? "")); setExamNames(merged);
      setAssessmentType("non_graded");
      setIncludeUnitTestInTerm(res.data.include_unit_test_in_term !== undefined ? Boolean(res.data.include_unit_test_in_term) : true);
      const src = res.data.components?.length > 0 ? res.data.components : buildDefaultComponents(merged, isClass5To8, isClass11, isClass12, currentTermRank);
      setComponents(src.map((c) => {
        const cat = c.assessment_category || (c.is_internal ? "formative" : "summative");
        return { ...c, max_marks: String(c.max_marks ?? ""), assessment_category: cat, is_internal: cat === "formative" };
      }));
    }
  };

  const handleSave = async () => {
    if (!selectedTerm) { toast.warning("Please select an exam term."); return; }
    if (!selectedSubject) { toast.warning("Please select a subject."); return; }
    const basePayload = { term_id: selectedTerm, class_id: classId, section_id: sectionId || undefined, apply_to_all_subjects: false, subject_ids: [selectedSubject.subject_id] };

    if (isPrePrimary) {
      const totalM = Number(maxMarks) > 0 ? Number(maxMarks) : 50;
      const pm = Number(passingMarks) > 0 ? Number(passingMarks) : Math.round(totalM * 0.35);
      setSaving(true);
      try {
        const examFallback = selectedTermObj?.term_name || "Term Exam";
        await api.post("/exams/structure", {
          ...basePayload, max_marks: totalM, passing_marks: pm, exam_names: examNames.length > 0 ? examNames : [examFallback],
          include_unit_test_in_term: false, is_graded: false, grading_scale: prePrimaryGrades,
          components: [{ component_name: selectedSubject.subject_name || "Subject Marks", max_marks: totalM, assessment_category: "exam", is_internal: false, exam_name: examFallback }],
        });
        toast.success(`Saved with ${totalM} Max Marks & dynamic grades!`);
        fetchConfiguredStructures();
        setMaxMarks(String(totalM)); setPassingMarks(String(pm)); setAssessmentType("non_graded");
        setComponents([{ exam_name: examFallback, component_name: selectedSubject.subject_name || "Subject Marks", max_marks: String(totalM), assessment_category: "exam", is_internal: false }]);
      } catch (e) { console.error(e); toast.error("Failed to save structure."); }
      finally { setSaving(false); }
      return;
    }

    if (!assessmentType) { toast.warning("Please select an Assessment Type (Non-Graded or Graded)."); return; }

    if (isGraded) {
      const totalM = isClass11Or12 ? 0 : (Number(maxMarks) > 0 ? Number(maxMarks) : 50);
      const pm = isClass11Or12 ? 0 : (Number(passingMarks) > 0 ? Number(passingMarks) : Math.round(totalM * 0.36));
      setSaving(true);
      try {
        const examFallback = selectedTermObj?.term_name || "Term 1";
        await api.post("/exams/structure", {
          ...basePayload, max_marks: totalM, passing_marks: pm, exam_names: examNames, include_unit_test_in_term: false, is_graded: true,
          components: [{ component_name: "Grade Assessment", max_marks: totalM, assessment_category: "graded", is_internal: false, exam_name: examFallback }],
        });
        toast.success(isClass11Or12 ? "Graded subject saved (Direct Grade Entry)!" : `Graded subject saved: ${totalM} Max, ${pm} Passing`);
        fetchConfiguredStructures();
        setMaxMarks(String(totalM)); setPassingMarks(String(pm)); setAssessmentType("graded");
        setComponents([{ exam_name: examFallback, component_name: "Grade Assessment", max_marks: String(totalM), assessment_category: "graded", is_internal: false }]);
      } catch (e) { console.error(e); toast.error("Failed to save graded structure."); }
      finally { setSaving(false); }
      return;
    }

    if (!passingMarks || isNaN(Number(passingMarks)) || Number(passingMarks) <= 0) { toast.warning("Please enter Passing Marks."); return; }

    for (const c of components) {
      if (c.assessment_category === "internals" && Array.isArray(c.parts) && c.parts.length > 0) {
        if (c.parts.some((p) => !String(p.name || "").trim() || !(Number(p.marks) > 0))) { toast.warning("Each Internals bifurcation needs a name and marks > 0."); return; }
        const sum = c.parts.reduce((a, p) => a + (Number(p.marks) || 0), 0);
        if (sum !== (Number(c.max_marks) || 0)) { toast.warning(`Internals bifurcation adds up to ${sum} but Internals marks are ${Number(c.max_marks) || 0}.`); return; }
      }
    }
    if (isClass1To4) {
      for (const c of components) {
        if (!Array.isArray(c.parts) || c.parts.length === 0) continue;
        const label = String(c.component_name || "").trim() || "this component";
        if (!String(c.component_name || "").trim()) { toast.warning("Give the split component a name before saving."); return; }
        if (c.parts.some((p) => !String(p.name || "").trim() || !(Number(p.marks) > 0))) { toast.warning(`Each part of ${label} needs a name and marks > 0.`); return; }
        if (c.parts.some((p) => String(p.name).includes(PRIMARY_PART_SEP))) { toast.warning(`Part names cannot contain "${PRIMARY_PART_SEP}".`); return; }
        const sum = c.parts.reduce((a, p) => a + (Number(p.marks) || 0), 0);
        if (sum !== (Number(c.max_marks) || 0)) { toast.warning(`${label}: parts add up to ${sum} but component is ${Number(c.max_marks) || 0}.`); return; }
      }
    }

    const savedComponents = components.flatMap((c) => {
      if (isClass1To4 && Array.isArray(c.parts) && c.parts.length > 0) {
        const { parts, component_id, ...rest } = c;
        const groupName = String(c.component_name).trim();
        return parts.map((p) => ({ ...rest, component_id: p.component_id, component_name: `${groupName}${PRIMARY_PART_SEP}${String(p.name).trim()}`, max_marks: p.marks, __groupName: groupName }));
      }
      if (isClass1To4 && Array.isArray(c.parts)) { const { parts, ...rest } = c; return [rest]; }
      if (c.assessment_category === "internals" && Array.isArray(c.parts) && c.parts.length > 0) {
        return c.parts.map((p) => ({ component_id: p.component_id, exam_name: "", component_name: String(p.name).trim(), max_marks: p.marks, assessment_category: "internals", is_internal: true }));
      }
      if (c.assessment_category === "internals") { const { parts, ...rest } = c; return [{ ...rest, exam_name: "" }]; }
      return [c];
    });

    if (savedComponents.some((c) => !String(c.component_name || "").trim())) { toast.warning("Each component must have a name."); return; }
    const computedMax = savedComponents.reduce((a, c) => a + (Number(c.max_marks) || 0), 0);
    if (computedMax === 0) { toast.warning("Please enter Max Marks for at least one component."); return; }
    if (isClass5To10 && !isSplitSubject && computedMax !== 100) {
      toast.warning(`Total component marks for ${isClass9Or10 ? "Standard 9–10" : "Standard 5–8"} must equal 100 (current: ${computedMax}).`); return;
    }

    setSaving(true);
    try {
      await api.post("/exams/structure", {
        ...basePayload, max_marks: computedMax, passing_marks: Number(passingMarks),
        exam_names: primaryActLabel ? effectiveExamNames.filter((e) => e !== primaryActLabel) : effectiveExamNames,
        include_unit_test_in_term: includeUnitTestInTerm, is_graded: false,
        components: savedComponents.map((c) => {
          let cat = isClass5To8 ? (c.assessment_category || (c.is_internal ? "formative" : "summative")) : (c.assessment_category || (c.is_internal ? "internal" : "written"));
          let assignedExam = c.exam_name ? String(c.exam_name).trim() : null;
          if (isClass12 && !isTerm1 && !c.is_internal) assignedExam = "Prelims";
          if (assignedExam && /^term\s*\d+$/i.test(assignedExam)) assignedExam = null;
          const ruleName = c.__groupName || c.component_name;
          if (isClass1To4) {
            if (isPrimaryActRow(c) || cat === "internal") { assignedExam = null; cat = "internal"; }
          } else if (cat === "internals" || !isExamWrittenComponent(ruleName) || isStandaloneComponentName(ruleName)) {
            assignedExam = null;
          } else if (!assignedExam) {
            if (cat === "formative") assignedExam = effectiveExamNames.filter((e) => /unit/i.test(e))[0] || effectiveExamNames[0] || "Unit Test 1";
            else assignedExam = effectiveExamNames.filter((e) => !/unit/i.test(e))[0] || effectiveExamNames[1] || effectiveExamNames[0] || (isClass12 && !isTerm1 ? "Prelims" : "Mid Term");
          }
          return {
            component_id: c.component_id || undefined, exam_name: assignedExam, component_name: String(c.component_name).trim(),
            max_marks: Number(c.max_marks) || 0, assessment_category: cat, is_internal: cat === "formative" || Boolean(c.is_internal),
          };
        }),
      });
      toast.success("Exam structure saved successfully!");
      setComponentNameSuggestions((prev) => Array.from(new Set([...prev, ...savedComponents.map((c) => c.component_name).filter(Boolean)])).sort());
      fetchConfiguredStructures();
      await reloadAfterSave();
    } catch (e) { toast.error("Failed to save exam structure."); console.error(e); }
    finally { setSaving(false); }
  };

  /* ───────── Computed totals ───────── */
  if (loadingTerms) {
    return <SafeAreaView style={[s.container, { justifyContent: "center", alignItems: "center" }]}><ActivityIndicator size="large" color={C.ink} /></SafeAreaView>;
  }

  const catOf = (c) => c.assessment_category || (c.is_internal ? "formative" : "summative");
  const formativeComps = components.map((c, i) => ({ ...c, __i: i })).filter((c) => catOf(c) === "formative");
  const summativeComps = components.map((c, i) => ({ ...c, __i: i })).filter((c) => catOf(c) === "summative");
  const formativeSubtotal = formativeComps.reduce((a, c) => a + (Number(c.max_marks) || 0), 0);
  const summativeSubtotal = summativeComps.reduce((a, c) => a + (Number(c.max_marks) || 0), 0);
  const computedTotalMaxMarks = isClass5To8 ? formativeSubtotal + summativeSubtotal : components.reduce((a, c) => a + (Number(c.max_marks) || 0), 0);
  const isUnitTestComponent = (c) => c.assessment_category !== "internals" && /unit/i.test(`${c.exam_name || ""} ${c.component_name || ""}`);
  const excludeUnitTestMarks = isClass9Or10 && !includeUnitTestInTerm;
  const reportTotalMaxMarks = excludeUnitTestMarks
    ? components.filter((c) => !isUnitTestComponent(c)).reduce((a, c) => a + (Number(c.max_marks) || 0), 0) : computedTotalMaxMarks;

  const baseAvailable = classSubjects.filter((subj) =>
    !configuredStructures.some((cs) => String(cs.subject_id) === String(subj.subject_id)) || String(selectedSubject?.subject_id) === String(subj.subject_id));
  const availableSubjects = selectedSubject && !baseAvailable.some((x) => String(x.subject_id) === String(selectedSubject.subject_id)) ? [selectedSubject, ...baseAvailable] : baseAvailable;
  const visibleConfigured = configuredStructures.filter((cs) => classSubjects.some((x) => String(x.subject_id) === String(cs.subject_id)));

  /* ───────── Render helpers ───────── */
  const ContinuousChip = () => (
    <View style={s.contChip}><Text style={{ color: C.sub, fontSize: 12, fontWeight: "600" }}>Continuous Assessment</Text></View>
  );

  const renderPlainRow = (comp, idx, { examOptions, showExam, placeholder, children }) => (
    <View key={comp.component_id || idx} style={s.compRow}>
      {showExam ? (
        <Select label="Exam" value={comp.exam_name || (isPrimaryActRow(comp) ? primaryActLabel : examOptions[0]) || ""}
          onPress={() => openPicker("Select Exam", examOptions.map((n) => ({ label: n, value: n })), (v) => handleChangeComponent(idx, "exam_name", v))} />
      ) : <View style={{ flex: 1 }}><Text style={s.label}>Exam</Text><ContinuousChip /></View>}
      <View style={{ flex: 1 }}>
        <Text style={s.label}>Component Name *</Text>
        <View style={[s.input, s.row]}>
          <TextInput style={{ flex: 1, fontSize: 14, color: C.text, padding: 0 }} value={comp.component_name || ""} placeholder={placeholder} placeholderTextColor={C.muted}
            onChangeText={(t) => handleChangeComponent(idx, "component_name", t)} />
          <TouchableOpacity onPress={() => openPicker("Suggestions", componentNameSuggestions.map((n) => ({ label: n, value: n })), (v) => handleChangeComponent(idx, "component_name", v))}>
            <Ionicons name="chevron-down" size={16} color={C.muted} />
          </TouchableOpacity>
        </View>
      </View>
      <View style={[s.row, { gap: 8, alignItems: "flex-end" }]}>
        <Field label="Max Marks *" style={{ flex: 1 }} keyboardType="numeric" value={String(comp.max_marks ?? "")} onChangeText={(t) => handleChangeComponent(idx, "max_marks", t)} />
        {children}
        <TouchableOpacity style={s.delBtn} onPress={() => handleRemoveComponent(idx)}><Ionicons name="trash-outline" size={18} color={C.red} /></TouchableOpacity>
      </View>
    </View>
  );

  const PartsEditor = ({ idx, parts, total, nameLabel, namePh, hint, onAdd, onRemove, onChange, addLabel }) => {
    const sum = parts.reduce((a, p) => a + (Number(p.marks) || 0), 0);
    const ok = sum === total;
    return (
      <View style={s.parts}>
        {hint ? <Text style={[s.helper, { marginBottom: 8, fontWeight: "700" }]}>{hint}</Text> : null}
        {parts.map((p, pi) => (
          <View key={pi} style={[s.row, { gap: 8, marginBottom: 8, alignItems: "flex-end" }]}>
            <Field label={nameLabel} style={{ flex: 2 }} placeholder={namePh} value={p.name} onChangeText={(t) => onChange(idx, pi, "name", t)} />
            <Field label="Marks *" style={{ flex: 1 }} keyboardType="numeric" value={String(p.marks ?? "")} onChangeText={(t) => onChange(idx, pi, "marks", t)} />
            <TouchableOpacity style={[s.delBtn, parts.length <= 1 && { opacity: 0.3 }]} disabled={parts.length <= 1} onPress={() => onRemove(idx, pi)}>
              <Ionicons name="trash-outline" size={18} color={C.red} />
            </TouchableOpacity>
          </View>
        ))}
        <View style={[s.row, { gap: 10 }]}>
          <Btn small kind="ghost" icon="add" label={addLabel} color={C.blue} onPress={() => onAdd(idx)} />
          <Pill label={`Allocated ${sum} / ${total}`} bg={ok ? "#dcfce7" : "#fef3c7"} color={ok ? "#15803d" : "#b45309"} />
        </View>
      </View>
    );
  };

  const renderFormativeSummativeBlock = (title, comps, subtotal, accent, bg, addLabel, onAdd, examFilter, ph) => (
    <View style={[s.block, { borderColor: accent + "55", backgroundColor: bg }]}>
      <View style={[s.row, { justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 10 }]}>
        <View style={[s.row, { gap: 8, flexWrap: "wrap" }]}>
          <View style={{ backgroundColor: accent, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6 }}><Text style={{ color: "#fff", fontWeight: "800", fontSize: 12 }}>{title}</Text></View>
          <Pill label={`Subtotal: ${subtotal} marks (${comps.length})`} bg={accent + "22"} color={accent} />
        </View>
        <Btn small icon="add" label={addLabel} color={accent} onPress={onAdd} />
      </View>
      {comps.length === 0 ? (
        <Text style={[s.helper, { textAlign: "center", padding: 14 }]}>No components yet. Tap "{addLabel}".</Text>
      ) : comps.map((comp) => {
        const exOpts = examNames.filter(examFilter);
        const options = exOpts.length > 0 ? exOpts : [examNames[examFilter(examNames[0] || "") ? 0 : 1] || examNames[0] || (title.includes("Formative") ? "Unit Test 1" : "Mid Term")];
        const showExam = isExamWrittenComponent(comp.component_name);
        return renderPlainRow({ ...comp, exam_name: comp.exam_name || options[0] }, comp.__i, { examOptions: options, showExam, placeholder: ph });
      })}
    </View>
  );

  /* ───────── JSX ───────── */
  const showAssessmentRadios = selectedSubject && !isPrePrimary;
  const hasSourceStructures = (priorTermStructures[(term1Obj || priorTerms[0])?.term_id] || []).length > 0;
  const defaultSource = term1Obj || priorTerms[0];

  return (
    <SafeAreaView style={s.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView ref={scrollRef} contentContainerStyle={{ padding: 16, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
          {/* Header */}
          <TouchableOpacity onPress={() => navigation.goBack()} style={[s.row, { marginBottom: 6 }]}>
            <Ionicons name="arrow-back" size={22} color={C.ink} /><Text style={{ marginLeft: 6, color: C.sub, fontSize: 14 }}>Back to Dashboard</Text>
          </TouchableOpacity>
          <Text style={s.h1}>Subject-Wise Exam Schedule Setup</Text>
          <Text style={{ color: C.sub, fontSize: 14, marginTop: 2 }}>
            {classInfo?.className ? `Class: ${classInfo.className}${classInfo.sectionName ? ` - ${classInfo.sectionName}` : ""}` : `Class ID: ${classId}`}
          </Text>
          {isClass5To8 && <Pill style={{ alignSelf: "flex-start", marginTop: 6 }} label="Standard 5–8 (100 Marks / Dynamic for Split Subjects)" bg="rgba(14,165,233,0.12)" color="#0284c7" />}

          {priorTerms.length > 0 && (
            <Btn style={{ marginTop: 12 }} icon="copy-outline" label={`Copy Subjects from ${defaultSource?.term_name || "Another Term"}`}
              disabled={!hasSourceStructures || loadingPriorStructures}
              onPress={() => { setSourceTermForBulkCopy(defaultSource?.term_id); setBulkCopyOpen(true); }} />
          )}

          <View style={[s.card, s.row, { justifyContent: "space-between", marginTop: 12, padding: 12, opacity: isClass12 && !isTerm1 ? 0.7 : 1 }]}>
            <Text style={{ flex: 1, fontWeight: "600", color: "#334155", fontSize: 13, paddingRight: 8 }}>
              {isClass12 && !isTerm1 ? "Unit Test in Report: Off (Std 12 Term 2 - Prelims Only)" : "Show Unit Test Marks in Student Performance Report"}
            </Text>
            <Switch value={isClass12 && !isTerm1 ? false : includeUnitTestInTerm} onValueChange={handleToggleIncludeUnitTest} disabled={isClass12 && !isTerm1} />
          </View>

          {/* General settings */}
          <View style={s.card}>
            <Text style={s.h2}>General Settings</Text>
            <View style={{ gap: 12 }}>
              <Select label="Exam Term *" value={selectedTermObj?.term_name} placeholder="Select term"
                onPress={() => openPicker("Select Exam Term", terms.map((t) => ({ label: t.term_name, value: t.term_id })), (v) => setSelectedTerm(v))} />
              <Select label="Select Subject *" value={selectedSubject?.subject_name} placeholder="Subject"
                onPress={() => openPicker("Select Subject", availableSubjects.map((x) => ({ label: x.subject_name, value: x })), (v) => setSelectedSubject(v))} />
            </View>

            {/* Assessment type */}
            {showAssessmentRadios && (
              <View style={[s.assessBox, { borderColor: !assessmentType ? "#cbd5e1" : assessmentType === "graded" ? "rgba(234,88,12,0.4)" : "rgba(2,132,199,0.4)", borderStyle: !assessmentType ? "dashed" : "solid" }]}>
                <Text style={{ fontWeight: "700", color: C.text, marginBottom: 8 }}>
                  Assessment Type <Text style={{ color: C.red }}>*</Text>
                  {!assessmentType ? <Text style={{ color: C.red, fontSize: 11 }}>  (Compulsory)</Text> : null}
                </Text>
                {[
                  ["non_graded", "Non-Graded (Numeric Marks)", "Configure numeric components with passing marks.", C.blue, "#f0f9ff"],
                  ["graded", isClass11Or12 ? "Graded Subject (Direct Grade Entry)" : "Graded Subject (Total 50 Marks)",
                    isClass11Or12 ? "Direct letter grade entry (A+ … E) without numeric marks." : "Fixed 50 Max Marks, Passing 18. Auto grade calculation.", C.orange, "#fff7ed"],
                ].map(([val, title, desc, col, bg]) => {
                  const on = assessmentType === val;
                  return (
                    <TouchableOpacity key={val} onPress={() => chooseAssessmentType(val)} activeOpacity={0.8}
                      style={[s.radioCard, { borderColor: on ? col : "#cbd5e1", backgroundColor: on ? bg : "#fff" }]}>
                      <Ionicons name={on ? "radio-button-on" : "radio-button-off"} size={20} color={col} />
                      <View style={{ flex: 1, marginLeft: 8 }}>
                        <Text style={{ fontWeight: "700", color: on ? col : C.text, fontSize: 14 }}>{title}</Text>
                        <Text style={{ color: C.sub, fontSize: 12, marginTop: 2 }}>{desc}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {selectedSubject && !assessmentType && !isPrePrimary && (
              <View style={s.hintBox}><Text style={{ color: "#475569", fontWeight: "600", textAlign: "center" }}>👉 Please select an Assessment Type above to continue.</Text></View>
            )}

            {/* PRE-PRIMARY */}
            {selectedSubject && isPrePrimary && (
              <View style={s.ppBox}>
                <View style={[s.row, { gap: 8, flexWrap: "wrap" }]}>
                  <View style={{ backgroundColor: "#166534", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 }}><Text style={{ color: "#fff", fontWeight: "800", fontSize: 11 }}>PRE-PRIMARY</Text></View>
                  <Text style={{ fontWeight: "800", color: "#166534", flexShrink: 1 }}>{selectedSubject.subject_name} — Marks & Dynamic Grading Setup</Text>
                </View>
                <Text style={{ color: "#15803d", fontSize: 12, marginVertical: 8 }}>
                  Enter total marks directly (e.g. 50 or 25). Customize the dynamic grade scale (A+ to C only) or copy grades from another subject.
                </Text>
                <View style={[s.row, { gap: 10, alignItems: "flex-start" }]}>
                  <Field label="Total Subject Max Marks *" keyboardType="numeric" value={String(maxMarks ?? "")} helper="50 or 25 (Editable)"
                    onChangeText={(v) => {
                      setMaxMarks(v);
                      if (v && !isNaN(Number(v)) && Number(v) > 0) { setPassingMarks(String(Math.round(Number(v) * 0.35))); setPrePrimaryGrades(buildDefaultPrePrimaryGrades(Number(v))); }
                    }} />
                  <Field label="Passing Marks *" keyboardType="numeric" value={String(passingMarks ?? "")} onChangeText={setPassingMarks} helper="35% of Max Marks (Editable)" />
                </View>

                <View style={s.ppInner}>
                  <View style={[s.row, { gap: 6 }]}><Ionicons name="options-outline" size={18} color="#166534" />
                    <Text style={{ fontWeight: "800", color: "#166534", flexShrink: 1 }}>Subject-Wise Grading Scale (A+ to C Only)</Text></View>
                  <Text style={[s.helper, { marginVertical: 6 }]}>Dynamic thresholds for {selectedSubject.subject_name} (Total: {Number(maxMarks) || 50} Marks). Grading terminates at "C".</Text>
                  <View style={{ gap: 8, marginBottom: 12 }}>
                    <Btn icon="copy-outline" label="Copy Grades From..." disabled={configuredStructures.filter((x) => x.subject_id !== selectedSubject?.subject_id).length === 0}
                      onPress={() => openPicker("Copy Grades From",
                        configuredStructures.filter((x) => x.subject_id !== selectedSubject?.subject_id).map((cs) => ({ label: cs.subject_name, right: `${Number(cs.max_marks) || 50}M`, value: cs })),
                        handleCopyGradesFromSubject)} />
                    <Btn icon="refresh" label="Reset Defaults" color="#15803d" onPress={handleResetPrePrimaryGrades} />
                    <Btn icon="checkmark-done" label="Apply to Other Subjects" color={C.blue} onPress={openApplyGrades} />
                  </View>

                  {prePrimaryGrades.map((tier, idx) => {
                    const [col, bg, br] = GRADE_BADGE[tier.grade] || ["#475569", "#f1f5f9", "#cbd5e1"];
                    return (
                      <View key={tier.grade} style={s.gradeRow}>
                        <View style={[s.row, { justifyContent: "space-between", marginBottom: 6 }]}>
                          <Pill label={tier.grade} bg={bg} color={col} border={br} />
                          <Pill label={`${tier.min_marks} – ${tier.max_marks} M`} bg={bg} color={col} border={br} />
                        </View>
                        <View style={[s.row, { gap: 8 }]}>
                          <Field label="Min" keyboardType="numeric" value={String(tier.min_marks ?? "")} onChangeText={(v) => handlePrePrimaryGradeChange(idx, "min_marks", Number(v))} />
                          <Field label="Max" keyboardType="numeric" value={String(tier.max_marks ?? "")} onChangeText={(v) => handlePrePrimaryGradeChange(idx, "max_marks", Number(v))} />
                          <Field label="Remark" style={{ flex: 1.6 }} value={tier.remark ?? ""} onChangeText={(v) => handlePrePrimaryGradeChange(idx, "remark", v)} />
                        </View>
                      </View>
                    );
                  })}
                </View>

                <Btn kind="solid" color="#166534" icon="save-outline" disabled={saving || !maxMarks || Number(maxMarks) <= 0} onPress={handleSave}
                  label={saving ? "Saving…" : `Save ${selectedSubject.subject_name} Structure & Grades (${Number(maxMarks) || 50} Marks)`} />
              </View>
            )}

            {/* NON-GRADED totals */}
            {assessmentType === "non_graded" && !isPrePrimary && (
              <View style={{ marginTop: 14, gap: 10 }}>
                <Field readOnly label={
                  isClass11Or12 ? (isClass11 ? `Total Max Marks (Std 11 Term ${isTerm1 ? "1 = 75" : "2 = 125"})` : `Total Max Marks (Std 12 ${isTerm1 ? "Term 1 = 75" : "Term 2 Prelims = 100"})`)
                    : isClass5To10 ? (isSplitSubject ? "Total Max Marks (Split Subject - Dynamic)" : `Total Max Marks (Fixed 100 for ${isClass9Or10 ? "Std 9-10" : "Std 5-8"})`)
                    : "Total Max Marks (Auto)"}
                  value={String(isClass5To10 ? (isSplitSubject || excludeUnitTestMarks ? reportTotalMaxMarks : 100) : computedTotalMaxMarks)}
                  helper={
                    isClass11Or12 ? (isClass11 ? (isTerm1 ? "Unit Test 1 (25) + Term 1 Written (50) = 75" : "Unit Test 2 (25) + Final Exam (80) + Practical (20) = 125")
                        : (isTerm1 ? "Unit Test 1 (25) + Term 1 Written (50) = 75" : "Prelims Written (80/70) + Practical (20/30) = 100"))
                      : isClass5To8 ? `Formative: ${formativeSubtotal} + Summative: ${summativeSubtotal} = ${computedTotalMaxMarks}${isSplitSubject ? "" : " / 100"}`
                      : isClass9Or10 ? `Sum of components: ${reportTotalMaxMarks}${excludeUnitTestMarks ? " (Unit Test excluded)" : isSplitSubject ? "" : " / 100"}`
                      : `Total of mark components: ${computedTotalMaxMarks} Marks`} />
                <Field label="Total Passing Marks *" keyboardType="numeric" value={String(passingMarks ?? "")} onChangeText={setPassingMarks}
                  placeholder={isClass11Or12 ? (isTerm1 ? "27" : (isClass11 ? "45" : "35")) : "35"} />
              </View>
            )}

            {/* GRADED */}
            {assessmentType === "graded" && !isPrePrimary && (() => {
              if (isClass11Or12) {
                return (
                  <View style={{ marginTop: 14 }}>
                    <View style={s.gradedBox}>
                      <View style={{ backgroundColor: C.orange, alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginBottom: 6 }}>
                        <Text style={{ color: "#fff", fontWeight: "800", fontSize: 11 }}>DIRECT GRADE SYSTEM ({isClass11 ? "STD 11" : "STD 12"})</Text></View>
                      <Text style={{ fontWeight: "800", color: "#9a3412" }}>Direct Letter Grade Subject (No Numeric Marks Entry)</Text>
                      <Text style={{ color: "#7c2d12", marginVertical: 8, fontSize: 13 }}>
                        Teachers assign letter grades directly (A+, A, B+, B, C+, C, D, E). No numeric marks are required.</Text>
                      <View style={s.gridWrap}>
                        {DIRECT_GRADES.map(([g, d, si]) => (
                          <View key={g} style={[s.gradeCell, { backgroundColor: PRIMARY_STYLE[si][1], borderColor: PRIMARY_STYLE[si][2] }]}>
                            <Text style={{ fontWeight: "800", color: PRIMARY_STYLE[si][0], fontSize: 15 }}>{g}</Text>
                            <Text style={{ color: PRIMARY_STYLE[si][0], fontSize: 11 }}>{d}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                    <Btn style={{ marginTop: 14 }} kind="solid" color={C.orange} icon="save-outline" disabled={saving} onPress={handleSave}
                      label={saving ? "Saving…" : "Save Graded Subject (Direct Grade Entry)"} />
                  </View>
                );
              }
              const totalM = Number(maxMarks) > 0 ? Number(maxMarks) : 50;
              const passM = passingMarks !== "" && !isNaN(Number(passingMarks)) && Number(passingMarks) > 0 ? Number(passingMarks) : Math.round(totalM * 0.36);
              const aP = Math.floor(totalM * 0.9) + 1, a = Math.floor(totalM * 0.8) + 1, bP = Math.floor(totalM * 0.7) + 1, b = Math.floor(totalM * 0.6) + 1;
              const cP = Math.floor(totalM * 0.5) + 1, c = Math.floor(totalM * 0.4) + 1, d = passM;
              const rules = isClass1To4
                ? primaryGradeRows(totalM).map((row, i) => ({ ...row, desc: PRIMARY_PCT[i], st: PRIMARY_STYLE[i] }))
                : [
                  { marks: `${aP} – ${totalM}`, grade: "A+", desc: "Outstanding (90%+)", st: PRIMARY_STYLE[0] },
                  { marks: `${a} – ${Math.max(a, aP - 1)}`, grade: "A", desc: "Excellent (80%+)", st: PRIMARY_STYLE[1] },
                  { marks: `${bP} – ${Math.max(bP, a - 1)}`, grade: "B+", desc: "Very Good (70%+)", st: PRIMARY_STYLE[2] },
                  { marks: `${b} – ${Math.max(b, bP - 1)}`, grade: "B", desc: "Good (60%+)", st: PRIMARY_STYLE[3] },
                  { marks: `${cP} – ${Math.max(cP, b - 1)}`, grade: "C+", desc: "Above Average (50%+)", st: PRIMARY_STYLE[4] },
                  { marks: `${c} – ${Math.max(c, cP - 1)}`, grade: "C", desc: "Average (40%+)", st: PRIMARY_STYLE[5] },
                  { marks: `${d} – ${Math.max(d, c - 1)}`, grade: "D", desc: "Pass (Passing Threshold)", st: PRIMARY_STYLE[6] },
                  { marks: `< ${d}`, grade: "E", desc: "Needs Improvement / Fail", st: PRIMARY_STYLE[7] },
                ];
              return (
                <View style={{ marginTop: 14, gap: 10 }}>
                  <Field label="Total Max Marks (Default: 50) *" keyboardType="numeric" value={String(maxMarks ?? "")} style={{ flex: 0 }}
                    onChangeText={(v) => {
                      setMaxMarks(v);
                      if (Number(v) > 0) { setPassingMarks(String(Math.round(Number(v) * 0.36))); setComponents((prev) => prev.map((x) => ({ ...x, max_marks: v }))); }
                    }} />
                  <Field label="Total Passing Marks *" keyboardType="numeric" value={String(passingMarks ?? "")} onChangeText={setPassingMarks} style={{ flex: 0 }}
                    helper={`Passing threshold for ${totalM} marks (Default: ${Math.round(totalM * 0.36)})`} />
                  <View style={s.gradedBox}>
                    <View style={{ backgroundColor: C.orange, alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, marginBottom: 6 }}>
                      <Text style={{ color: "#fff", fontWeight: "800", fontSize: 11 }}>AUTO GRADE RULES</Text></View>
                    <Text style={{ fontWeight: "800", color: "#9a3412" }}>
                      {isClass1To4 ? `Graded Marks Conversion (Total: ${totalM} | Grading System)` : `Graded Marks Conversion (Total: ${totalM} | Passing: ${passM})`}</Text>
                    <Text style={{ color: "#7c2d12", fontSize: 12, marginVertical: 8 }}>
                      {isClass1To4 ? `Marks out of ${totalM} are graded by the report card Grading System:` : `Marks out of ${totalM} automatically calculate the grade:`}</Text>
                    <View style={s.gridWrap}>
                      {rules.map((r, i) => (
                        <View key={i} style={[s.gradeCell, { backgroundColor: r.st[1], borderColor: r.st[2] }]}>
                          <Text style={{ fontWeight: "800", color: r.st[0], fontSize: 15 }}>{r.grade} <Text style={{ fontSize: 11 }}>({r.marks})</Text></Text>
                          <Text style={{ color: r.st[0], fontSize: 10, opacity: 0.85 }}>{r.desc}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                  <Btn kind="solid" color={C.orange} icon="save-outline" disabled={saving} onPress={handleSave}
                    label={saving ? "Saving…" : `Save Graded Subject (${Number(maxMarks) || 50} Marks)`} />
                </View>
              );
            })()}

            {/* Exams in this term */}
            <Text style={[s.label, { marginTop: 16 }]}>Exams in this Term</Text>
            <View style={s.examBox}>
              {effectiveExamNames.length > 0
                ? effectiveExamNames.map((n, i) => <Pill key={i} label={n} bg={C.chip} color={C.chipText} />)
                : <Text style={s.helper}>No exams defined for this term.</Text>}
            </View>
          </View>

          {/* Mark components (non-graded, not pre-primary) */}
          {selectedTerm && assessmentType === "non_graded" && !isPrePrimary && (
            <View style={s.card}>
              <View style={[s.row, { justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 10 }]}>
                <View style={{ flexShrink: 1 }}>
                  <Text style={s.h2}>{isClass5To8 ? "Exams & Mark Components Bifurcation" : "Subject Mark Components Setup"}</Text>
                  <Text style={{ fontWeight: "700", fontSize: 12, color: isClass5To10 && !isSplitSubject ? (computedTotalMaxMarks === 100 ? "#059669" : "#d97706") : "#059669" }}>
                    {isClass5To8 ? `Formative (A): ${formativeSubtotal} | Summative (B): ${summativeSubtotal} | Total: ${computedTotalMaxMarks}${isSplitSubject ? " (Split)" : " / 100"}`
                      : `Total Component Marks: ${reportTotalMaxMarks}${excludeUnitTestMarks ? " (Unit Test excluded)" : ""} | Components: ${components.length}`}
                  </Text>
                </View>
                <Btn small icon="copy-outline" label="Copy Structure..." disabled={!selectedSubject || (priorTerms.length === 0 && visibleConfigured.filter((x) => x.subject_id !== selectedSubject?.subject_id).length === 0)}
                  onPress={() => setCopyMenuOpen(true)} />
              </View>

              {loadingStructure ? <ActivityIndicator style={{ margin: 24 }} color={C.ink} /> : isClass5To8 ? (
                <View style={{ gap: 14 }}>
                  <View style={s.summary}>
                    <Pill label={`Formative ${formativeSubtotal}`} bg="#e0f2fe" color="#0369a1" /><Text style={s.op}>+</Text>
                    <Pill label={`Summative ${summativeSubtotal}`} bg="#dcfce7" color="#15803d" /><Text style={s.op}>=</Text>
                    <Pill label={`${computedTotalMaxMarks}${isSplitSubject ? " Marks" : " / 100"}`} bg="#f1f5f9" color={C.ink} />
                    <Pill
                      label={isSplitSubject ? `Split Subject (${computedTotalMaxMarks})` : computedTotalMaxMarks === 100 ? "✓ 100 Verified" : `⚠ Needs ${100 - computedTotalMaxMarks > 0 ? "+" : ""}${100 - computedTotalMaxMarks}`}
                      bg={(isSplitSubject ? computedTotalMaxMarks > 0 : computedTotalMaxMarks === 100) ? "#dcfce7" : "#fef3c7"}
                      color={(isSplitSubject ? computedTotalMaxMarks > 0 : computedTotalMaxMarks === 100) ? "#15803d" : "#b45309"} />
                  </View>
                  {renderFormativeSummativeBlock("(A) Formative Assessment", formativeComps, formativeSubtotal, "#0284c7", "#fafcfd", "Add Formative", () => handleAddFormativeComponent(), (n) => /unit/i.test(n), "e.g. Unit Test, Project, HW/CW")}
                  {renderFormativeSummativeBlock("(B) Summative Assessment", summativeComps, summativeSubtotal, "#16a34a", "#fafdfa", "Add Summative", () => handleAddSummativeComponent(), (n) => !/unit/i.test(n), "e.g. Term Written, Orals, Theory")}
                  <Btn kind="solid" color={C.ink} icon="save-outline" disabled={saving} onPress={handleSave} label={saving ? "Saving…" : "Save Structure"} />
                </View>
              ) : (
                <View style={{ gap: 14 }}>
                  <View style={s.summary}>
                    <Pill label={`${isClass11Or12 ? (isTerm1 ? "Term 1 Total" : "Term 2 Total") : "Total"}: ${reportTotalMaxMarks}${isClass5To10 && !isSplitSubject && !excludeUnitTestMarks ? " / 100" : ""}`} bg="#f1f5f9" color={C.ink} />
                    {excludeUnitTestMarks && <Pill label="Unit Test excluded" bg="#e0f2fe" color="#0369a1" />}
                    {isClass5To10 && !isSplitSubject && !excludeUnitTestMarks && (computedTotalMaxMarks === 100
                      ? <Pill label="✓ 100 Verified" bg="#dcfce7" color="#15803d" />
                      : <Pill label={`Needs ${100 - computedTotalMaxMarks > 0 ? "+" : ""}${100 - computedTotalMaxMarks}`} bg="#fef3c7" color="#b45309" />)}
                    <Pill label={`${components.length} Items`} bg="#f8fafc" color="#334155" border={C.border} />
                    <Pill label={`Passing: ${passingMarks || "—"}`} bg="#f8fafc" color="#334155" border={C.border} />
                  </View>

                  <View style={[s.block, { backgroundColor: "#fafafa", borderColor: C.border }]}>
                    <View style={[s.row, { gap: 8, flexWrap: "wrap", marginBottom: 10 }]}>
                      {isClass11Or12 ? (
                        <Btn small icon="add" label="Add Practical" disabled={components.some((x) => /^practical$/i.test(String(x.component_name || "").trim()))} onPress={handleAddPracticalComponent} />
                      ) : (
                        <>
                          <Btn small kind="solid" color={C.ink} icon="add" label="Add Exam Component" onPress={() => handleAddExamComponent("Written")} />
                          <Btn small icon="add" label="Add Continuous Assessment" onPress={() => handleAddContinuousAssessmentComponent()} />
                        </>
                      )}
                    </View>

                    {components.length === 0 ? <Text style={[s.helper, { textAlign: "center", padding: 14 }]}>No mark components added yet.</Text> : components.map((comp, idx) => {
                      if (comp.assessment_category === "internals" && supportsInternals) {
                        const parts = Array.isArray(comp.parts) ? comp.parts : [];
                        return (
                          <View key={`internals-${idx}`} style={[s.compRow, { borderColor: "#c7d2fe" }]}>
                            <Select label="Exam" value="Internals" onPress={() => openPicker("Select Exam", effectiveExamNames.map((n) => ({ label: n, value: n })), (v) => handleChangeComponent(idx, "exam_name", v))} />
                            <Field readOnly label="Component Name" value="Internals" style={{ flex: 0 }} />
                            <View style={[s.row, { gap: 8, alignItems: "flex-end" }]}>
                              <Field label="Max Marks *" keyboardType="numeric" value={String(comp.max_marks ?? "")} onChangeText={(t) => handleChangeComponent(idx, "max_marks", t)} />
                              <Btn small label={parts.length > 0 ? "Remove Split" : "Bifurcate"} onPress={() => (parts.length > 0 ? internalsClearParts(idx) : partsBifurcate(idx))} />
                              <TouchableOpacity style={s.delBtn} onPress={() => handleRemoveComponent(idx)}><Ionicons name="trash-outline" size={18} color={C.red} /></TouchableOpacity>
                            </View>
                            {parts.length > 0 && (
                              <PartsEditor idx={idx} parts={parts} total={Number(comp.max_marks) || 0} nameLabel="Bifurcation Name *" namePh="e.g. Dictation, Orals"
                                onAdd={partsAdd} onRemove={partsRemove} onChange={partsChange} addLabel="Add Bifurcation" />
                            )}
                          </View>
                        );
                      }
                      const showExam = Boolean(comp.exam_name) || isExamWrittenComponent(comp.component_name) || isPrimaryActRow(comp);
                      const hasParts = isClass1To4 && Array.isArray(comp.parts) && comp.parts.length > 0;
                      return (
                        <View key={comp.component_id || idx}>
                          {renderPlainRow(comp, idx, {
                            examOptions: effectiveExamNames, showExam, placeholder: "e.g. Theory / Written, Practical",
                            children: isClass1To4 ? (
                              <Btn small label={hasParts ? "Remove Split" : "Bifurcate"} onPress={() => (hasParts ? primaryClearParts(idx) : partsBifurcate(idx))} />
                            ) : null,
                          })}
                          {hasParts && (
                            <PartsEditor idx={idx} parts={comp.parts} total={Number(comp.max_marks) || 0} nameLabel="Part Name *" namePh="e.g. Dict + Writing, Orals"
                              hint={`Parts appear only in the subject marksheet. The register and report card show the ${String(comp.component_name || "component").trim() || "component"} total.`}
                              onAdd={partsAdd} onRemove={partsRemove} onChange={partsChange} addLabel="Add Part" />
                          )}
                        </View>
                      );
                    })}
                  </View>
                  <Btn kind="solid" color={C.ink} icon="save-outline" disabled={saving} onPress={handleSave} label={saving ? "Saving…" : "Save Structure"} />
                </View>
              )}
            </View>
          )}

          {/* Previously configured */}
          {visibleConfigured.length > 0 && (
            <View style={s.card}>
              <Text style={s.h2}>Previously Configured Subjects</Text>
              <View style={{ gap: 10 }}>
                {visibleConfigured.map((st) => (
                  <View key={st.structure_id} style={s.cfgCard}>
                    <View style={[s.row, { justifyContent: "space-between", marginBottom: 6 }]}>
                      <View style={[s.row, { flex: 1, gap: 6 }]}>
                        <Text style={{ fontWeight: "700", color: C.text, flexShrink: 1 }} numberOfLines={1}>{st.subject_name}</Text>
                        {st.is_graded && !isPrePrimary && <Pill label="Graded" bg="rgba(234,88,12,0.12)" color="#c2410c" />}
                      </View>
                      <View style={[s.row, { gap: 6 }]}>
                        <TouchableOpacity style={[s.iconSq, { backgroundColor: "#f1f5f9" }]} onPress={() => {
                          const subj = classSubjects.find((x) => String(x.subject_id) === String(st.subject_id)) || { subject_id: st.subject_id, subject_name: st.subject_name };
                          setSelectedSubject(subj); scrollRef.current?.scrollTo({ y: 0, animated: true });
                        }}><Ionicons name="pencil" size={15} color="#475569" /></TouchableOpacity>
                        <TouchableOpacity style={[s.iconSq, { backgroundColor: "#fef2f2" }]} onPress={() => handleDeleteStructure(st.structure_id)}>
                          <Ionicons name="trash-outline" size={15} color="#ef4444" /></TouchableOpacity>
                      </View>
                    </View>

                    {isPrePrimary && (
                      <View style={[s.row, { gap: 8, marginBottom: 6, flexWrap: "wrap" }]}>
                        <Pill label={`Grades: A+ to C (${st.grading_scale?.length || 6} tiers)`} bg="#dcfce7" color="#166534" />
                        <Btn small icon="copy-outline" label="Copy Grades" color="#15803d" onPress={() => handleCopyGradesFromSubject(st)} />
                      </View>
                    )}

                    <View style={[s.row, { gap: 24, marginBottom: 6 }]}>
                      <View><Text style={s.tiny}>MAX MARKS</Text><Text style={{ fontWeight: "700", color: st.is_graded ? C.orange : C.ink }}>{Number(st.max_marks) || (st.is_graded ? 50 : 0)}</Text></View>
                      <View><Text style={s.tiny}>PASSING</Text><Text style={{ fontWeight: "700", color: C.ink }}>
                        {st.passing_marks !== null && st.passing_marks !== undefined ? Number(st.passing_marks) : Math.round((Number(st.max_marks) || 50) * 0.36)}</Text></View>
                    </View>

                    {st.is_graded ? (
                      <Pill label={`Graded (${Number(st.max_marks) || 50} Marks → A+ to E)`} bg="rgba(234,88,12,0.1)" color="#c2410c" />
                    ) : st.components && (
                      isClass5To8 ? (
                        ["Formative (A)", "Summative (B)"].map((g) => {
                          const list = st.components.filter((x) => ((x.assessment_category === "formative" || x.is_internal) ? "Formative (A)" : "Summative (B)") === g);
                          if (!list.length) return null;
                          const col = g.includes("Formative") ? "#0284c7" : "#16a34a";
                          return (
                            <View key={g} style={{ marginTop: 4 }}>
                              <Text style={{ color: col, fontWeight: "700", fontSize: 11 }}>{g}</Text>
                              <View style={s.chipWrap}>{list.map((x, i) => <Pill key={x.component_id || i} label={`${x.component_name}: ${Number(x.max_marks)}`} bg={col + "14"} color={col} border={col + "33"} />)}</View>
                            </View>
                          );
                        })
                      ) : (
                        <View style={s.chipWrap}>{st.components.map((x, i) => <Pill key={x.component_id || i} label={`${x.component_name}: ${Number(x.max_marks)}`} bg="rgba(59,130,246,0.08)" color="#2563eb" border="rgba(59,130,246,0.2)" />)}</View>
                      )
                    )}
                  </View>
                ))}
              </View>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Toast */}
      {toastMsg && (
        <View pointerEvents="none" style={[s.toast, { backgroundColor: { success: "#166534", error: "#b91c1c", warning: "#b45309", info: "#0369a1" }[toastMsg.type] }]}>
          <Text style={{ color: "#fff", fontWeight: "600" }}>{toastMsg.msg}</Text>
        </View>
      )}

      {/* Generic picker */}
      <Modal visible={!!picker} transparent animationType="fade" onRequestClose={() => setPicker(null)}>
        <TouchableOpacity style={s.overlay} activeOpacity={1} onPress={() => setPicker(null)}>
          <View style={s.sheet} onStartShouldSetResponder={() => true}>
            <Text style={s.sheetTitle}>{picker?.title}</Text>
            <FlatList data={picker?.options || []} keyExtractor={(_, i) => String(i)}
              ListEmptyComponent={<Text style={[s.helper, { textAlign: "center", padding: 16 }]}>Nothing to choose from.</Text>}
              renderItem={({ item }) => (
                <TouchableOpacity style={s.option} disabled={item.disabled} onPress={() => { const cb = picker.onSelect; setPicker(null); cb(item.value); }}>
                  <Text style={{ fontSize: 15, color: item.disabled ? C.muted : C.text, flex: 1 }}>{item.label}</Text>
                  {item.right ? <Pill label={item.right} bg="#dcfce7" color="#15803d" /> : null}
                </TouchableOpacity>
              )} />
            <Btn kind="ghost" label="Close" color={C.blue} onPress={() => setPicker(null)} />
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Copy structure menu */}
      <Modal visible={copyMenuOpen} transparent animationType="fade" onRequestClose={() => setCopyMenuOpen(false)}>
        <TouchableOpacity style={s.overlay} activeOpacity={1} onPress={() => setCopyMenuOpen(false)}>
          <View style={s.sheet} onStartShouldSetResponder={() => true}>
            <Text style={s.sheetTitle}>Copy Structure</Text>
            <ScrollView>
              <Text style={s.overline}>FROM ANOTHER SUBJECT</Text>
              {visibleConfigured.filter((x) => x.subject_id !== selectedSubject?.subject_id).length > 0
                ? visibleConfigured.filter((x) => x.subject_id !== selectedSubject?.subject_id).map((cs) => (
                  <TouchableOpacity key={cs.subject_id} style={s.option} onPress={() => handleCopyFromSubject(cs)}><Text style={{ fontSize: 14 }}>Copy from {cs.subject_name}</Text></TouchableOpacity>))
                : <Text style={[s.helper, { padding: 10, fontStyle: "italic" }]}>No other subjects configured</Text>}
              {priorTerms.length > 0 && <Text style={s.overline}>FROM PRIOR TERMS</Text>}
              {priorTerms.map((t) => {
                const has = (priorTermStructures[t.term_id] || []).some((x) => String(x.subject_id) === String(selectedSubject?.subject_id));
                return (
                  <TouchableOpacity key={t.term_id} style={[s.option, !has && { opacity: 0.4 }]} disabled={!has} onPress={() => handleCopyFromTerm(t.term_id)}>
                    <Text style={{ fontSize: 14 }}>Copy from {t.term_name} {!has ? "(No marks in this term)" : ""}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <Btn kind="ghost" label="Close" color={C.blue} onPress={() => setCopyMenuOpen(false)} />
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Bulk copy */}
      <Modal visible={bulkCopyOpen} transparent animationType="fade" onRequestClose={() => !bulkCopyLoading && setBulkCopyOpen(false)}>
        <View style={s.overlay}>
          <View style={s.sheet}>
            <Text style={s.sheetTitle}>Copy Structures to {selectedTermObj?.term_name || "Current Term"}</Text>
            <Text style={{ color: "#475569", marginBottom: 12 }}>
              Copies subject configurations, mark components and grading types from the source term into {selectedTermObj?.term_name} for this class.</Text>
            {priorTerms.map((t) => {
              const count = (priorTermStructures[t.term_id] || []).length;
              const on = String(sourceTermForBulkCopy) === String(t.term_id);
              return (
                <TouchableOpacity key={t.term_id} disabled={count === 0} onPress={() => setSourceTermForBulkCopy(t.term_id)}
                  style={[s.radioCard, { borderColor: on ? C.green : C.border, backgroundColor: on ? "#f0fdf4" : "#fff", opacity: count === 0 ? 0.4 : 1 }]}>
                  <Ionicons name={on ? "radio-button-on" : "radio-button-off"} size={20} color={C.green} />
                  <Text style={{ marginLeft: 8, flex: 1 }}>{t.term_name} {count === 0 ? "(No structures configured)" : `(${count} subjects configured)`}</Text>
                </TouchableOpacity>
              );
            })}
            <View style={[s.row, { justifyContent: "flex-end", gap: 8, marginTop: 10 }]}>
              <Btn kind="ghost" label="Cancel" color={C.sub} disabled={bulkCopyLoading} onPress={() => setBulkCopyOpen(false)} />
              <Btn kind="solid" color={C.blue} icon="copy-outline" label={bulkCopyLoading ? "Copying..." : "Copy Structures"}
                disabled={bulkCopyLoading || !sourceTermForBulkCopy || (priorTermStructures[sourceTermForBulkCopy] || []).length === 0}
                onPress={() => handleBulkCopyStructures(sourceTermForBulkCopy)} />
            </View>
          </View>
        </View>
      </Modal>

      {/* Apply grades to other subjects */}
      <Modal visible={applyGradesOpen} transparent animationType="fade" onRequestClose={() => !applyingGradesBulk && setApplyGradesOpen(false)}>
        <View style={s.overlay}>
          <View style={[s.sheet, { maxHeight: "88%" }]}>
            <Text style={s.sheetTitle}>Apply Grading Scale to Other Subjects</Text>
            <Text style={{ color: "#475569", marginBottom: 10 }}>
              Copy the grading scale of {selectedSubject?.subject_name} ({Number(maxMarks) || 50} Marks, A+ to C) to other subjects in this class.</Text>
            <TouchableOpacity style={[s.row, { marginBottom: 10 }]} onPress={() => setAlsoCopyMarksConfig(!alsoCopyMarksConfig)}>
              <Ionicons name={alsoCopyMarksConfig ? "checkbox" : "square-outline"} size={22} color={C.green} />
              <Text style={{ flex: 1, marginLeft: 8, fontSize: 13 }}>
                Also set Total Max Marks ({Number(maxMarks) || 50}) and Passing Marks ({passingMarks || Math.round((Number(maxMarks) || 50) * 0.35)}) on target subjects</Text>
            </TouchableOpacity>
            <View style={[s.row, { justifyContent: "space-between", marginBottom: 6 }]}>
              <Text style={{ fontWeight: "700", color: C.text, flexShrink: 1 }}>Targets ({targetSubjectsForGrades.length} of {otherSubjects.length})</Text>
              <Btn small kind="ghost" color={C.blue}
                label={targetSubjectsForGrades.length === otherSubjects.length ? "Deselect All" : "Select All"}
                onPress={() => setTargetSubjectsForGrades(targetSubjectsForGrades.length === otherSubjects.length ? [] : otherSubjects.map((x) => x.subject_id))} />
            </View>
            <ScrollView style={{ maxHeight: 280 }}>
              {otherSubjects.map((sub) => {
                const checked = targetSubjectsForGrades.includes(sub.subject_id);
                const configured = configuredStructures.some((cs) => cs.subject_id === sub.subject_id);
                return (
                  <TouchableOpacity key={sub.subject_id} style={[s.radioCard, { borderColor: checked ? C.green : C.border, backgroundColor: checked ? "#f0fdf4" : "#fff" }]}
                    onPress={() => setTargetSubjectsForGrades((prev) => checked ? prev.filter((id) => id !== sub.subject_id) : [...prev, sub.subject_id])}>
                    <Ionicons name={checked ? "checkbox" : "square-outline"} size={22} color={C.green} />
                    <Text style={{ flex: 1, marginLeft: 8, fontWeight: "700", color: C.text }}>{sub.subject_name}</Text>
                    <Pill label={configured ? "Configured" : "Not Configured"} bg={configured ? "#e0f2fe" : "#f1f5f9"} color={configured ? "#0369a1" : C.sub} />
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <View style={[s.row, { justifyContent: "flex-end", gap: 8, marginTop: 10 }]}>
              <Btn kind="ghost" color={C.sub} label="Cancel" disabled={applyingGradesBulk} onPress={() => setApplyGradesOpen(false)} />
              <Btn kind="solid" color="#166534" icon="checkmark-done" disabled={applyingGradesBulk || targetSubjectsForGrades.length === 0}
                label={applyingGradesBulk ? "Applying…" : `Apply to ${targetSubjectsForGrades.length}`} onPress={handleApplyGradesBulk} />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

/* ───────────────────────── Styles ───────────────────────── */
const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  row: { flexDirection: "row", alignItems: "center" },
  h1: { fontSize: 22, fontWeight: "800", color: C.ink },
  h2: { fontSize: 16, fontWeight: "700", color: C.ink, marginBottom: 12 },
  card: { backgroundColor: "#fff", borderRadius: 14, borderWidth: 1, borderColor: C.border, padding: 16, marginTop: 16 },
  label: { fontSize: 12, fontWeight: "600", color: C.sub, marginBottom: 4 },
  helper: { fontSize: 12, color: C.muted, marginTop: 3 },
  tiny: { fontSize: 10, fontWeight: "600", color: C.muted },
  input: { borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 9, backgroundColor: "#fff", fontSize: 14, color: C.text, minHeight: 40 },
  btn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderWidth: 1, borderRadius: 8, paddingVertical: 10, paddingHorizontal: 14 },
  btnText: { fontWeight: "700", fontSize: 13 },
  pill: { borderWidth: 1, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  contChip: { borderWidth: 1, borderStyle: "dashed", borderColor: "#cbd5e1", borderRadius: 6, backgroundColor: "#f8fafc", height: 40, alignItems: "center", justifyContent: "center" },
  compRow: { gap: 10, padding: 12, borderRadius: 10, backgroundColor: "#fff", borderWidth: 1, borderColor: C.border, marginBottom: 10 },
  delBtn: { padding: 8, borderRadius: 8, backgroundColor: "#fef2f2", marginBottom: 1 },
  block: { padding: 12, borderRadius: 14, borderWidth: 1.5 },
  summary: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8, padding: 10, borderRadius: 12, backgroundColor: C.bg, borderWidth: 1, borderColor: C.border },
  op: { fontWeight: "800", color: C.muted },
  parts: { marginTop: 10, marginLeft: 6, paddingLeft: 12, borderLeftWidth: 3, borderLeftColor: "#c7d2fe" },
  assessBox: { marginTop: 14, padding: 12, borderRadius: 12, borderWidth: 1.5 },
  radioCard: { flexDirection: "row", alignItems: "center", padding: 12, borderRadius: 10, borderWidth: 1.5, marginBottom: 8 },
  hintBox: { marginTop: 14, padding: 12, backgroundColor: "#f1f5f9", borderRadius: 8, borderWidth: 1, borderColor: C.border },
  ppBox: { marginTop: 14, padding: 12, backgroundColor: "#f0fdf4", borderRadius: 14, borderWidth: 1.5, borderColor: "#86efac" },
  ppInner: { marginVertical: 12, padding: 12, borderRadius: 12, backgroundColor: "#fff", borderWidth: 1.5, borderColor: "#bbf7d0" },
  gradeRow: { padding: 10, marginBottom: 8, borderRadius: 10, borderWidth: 1, borderColor: C.border },
  gradedBox: { padding: 12, borderRadius: 12, backgroundColor: "#fff7ed", borderWidth: 1.5, borderColor: "#fed7aa" },
  gridWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  gradeCell: { width: "48%", padding: 10, borderRadius: 8, borderWidth: 1, alignItems: "center" },
  examBox: { flexDirection: "row", flexWrap: "wrap", gap: 8, padding: 10, backgroundColor: C.bg, borderRadius: 8, borderWidth: 1, borderColor: C.border },
  cfgCard: { padding: 12, borderRadius: 10, borderWidth: 1, borderColor: C.border },
  iconSq: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 4 },
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", padding: 20 },
  sheet: { backgroundColor: "#fff", borderRadius: 16, padding: 16, maxHeight: "80%" },
  sheetTitle: { fontSize: 17, fontWeight: "800", color: C.ink, marginBottom: 10 },
  option: { flexDirection: "row", alignItems: "center", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: C.border },
  overline: { fontSize: 11, fontWeight: "700", color: C.sub, marginTop: 8, marginBottom: 2 },
  toast: { position: "absolute", left: 16, right: 16, bottom: 28, padding: 12, borderRadius: 10, elevation: 6 },
});