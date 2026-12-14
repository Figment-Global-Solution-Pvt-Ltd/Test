
// // ======================



// // screens/AddTimeTableScreen.js
// import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   Modal,
//   Alert,
//   ActivityIndicator,
//   RefreshControl,
//   TextInput,
//   FlatList,
//   Dimensions,
//   SafeAreaView,
//   StatusBar,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import DateTimePicker from "@react-native-community/datetimepicker";
// import { API_URL } from "@env";

// const { width } = Dimensions.get("window");

// // ─── Constants ──────────────────────────────────────────────
// const DAY_LABELS = { 1: "Mon", 2: "Tue", 3: "Wed", 4: "Thu", 5: "Fri", 6: "Sat" };
// const SCHOOL_DAYS = [1, 2, 3, 4, 5, 6];
// const DAY_TYPES = [
//   { key: "mon_wed", label: "Mon–Wed" },
//   { key: "thu_fri", label: "Thu–Fri" },
//   { key: "saturday", label: "Saturday" },
// ];

// const DAY_COL_WIDTH = 54;
// const CELL_WIDTH = 92;
// const CELL_MIN_HEIGHT = 62;

// const fmtTime = (t) => {
//   if (!t) return "";
//   const [h, m] = t.split(":");
//   const hr = parseInt(h);
//   return `${hr > 12 ? hr - 12 : hr}:${m}${hr >= 12 ? "pm" : "am"}`;
// };

// const formatClassLabel = (cls) =>
//   `${cls.class_name}${cls.section ? ` — ${cls.section}` : ""}`;

// // ─── API Helpers ─────────────────────────────────────────────
// const api = {
//   get: (path) => fetch(`${API_URL}/timetable${path}`).then((r) => r.json()),
//   post: async (path, body) => {
//     const r = await fetch(`${API_URL}/timetable${path}`, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify(body),
//     });
//     if (!r.ok) throw new Error((await r.json()).error || "Request failed");
//     return r.json();
//   },
//   put: async (path, body) => {
//     const r = await fetch(`${API_URL}/timetable${path}`, {
//       method: "PUT",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify(body),
//     });
//     if (!r.ok) throw new Error((await r.json()).error || "Request failed");
//     return r.json();
//   },
//   delete: async (path) => {
//     const r = await fetch(`${API_URL}/timetable${path}`, { method: "DELETE" });
//     if (!r.ok) throw new Error((await r.json()).error || "Delete failed");
//     return r.json();
//   },
// };

// // ─── Subcomponents ──────────────────────────────────────────

// const BreakCell = ({ slot, fmtTime }) => (
//   <View style={styles.breakCell}>
//     <View style={styles.breakCellInner}>
//       <Text style={styles.breakEmoji}>☕</Text>
//       <Text style={styles.breakLabel}>BREAK</Text>
//       <Text style={styles.breakTime} numberOfLines={1} adjustsFontSizeToFit>
//         {fmtTime(slot.start_time)}–{fmtTime(slot.end_time)}
//       </Text>
//     </View>
//   </View>
// );

// const EmptyCell = () => (
//   <View style={styles.emptyCell}>
//     <Text style={styles.emptyText}>—</Text>
//   </View>
// );

// const LectureCell = ({ entries, onPress, onClear, getSubjectColor }) => {
//   const list = Array.isArray(entries) ? entries : entries ? [entries] : [];
//   const hasEntry = list.length > 0;
//   const color = hasEntry ? getSubjectColor(list[0].subject_id) : null;

//   return (
//     <TouchableOpacity
//       style={styles.lectureCell}
//       onPress={onPress}
//       activeOpacity={0.7}
//     >
//       {hasEntry ? (
//         <View
//           style={[
//             styles.lecturePill,
//             { backgroundColor: color.bg, borderColor: color.border },
//           ]}
//         >
//           <View style={styles.lecturePillContent}>
//             {list.map((entry, idx) => {
//               const eColor = getSubjectColor(entry.subject_id);
//               return (
//                 <View
//                   key={entry.time_table_id || idx}
//                   style={[
//                     styles.lectureEntry,
//                     idx > 0 && styles.lectureEntryDivider,
//                   ]}
//                 >
//                   <Text
//                     style={[styles.lectureSubject, { color: eColor.text }]}
//                     numberOfLines={1}
//                     adjustsFontSizeToFit
//                     minimumFontScale={0.75}
//                   >
//                     {entry.subject_name}
//                   </Text>
//                   <Text
//                     style={[styles.lectureTeacher, { color: eColor.text }]}
//                     numberOfLines={1}
//                   >
//                     {entry.teacher_name}
//                   </Text>
//                 </View>
//               );
//             })}
//           </View>
//           <TouchableOpacity
//             style={styles.clearBtn}
//             onPress={onClear}
//             hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
//           >
//             <Ionicons name="close-circle" size={16} color="#e53935" />
//           </TouchableOpacity>
//         </View>
//       ) : (
//         <View style={styles.emptyLecturePill}>
//           <Text style={styles.plusSign}>+</Text>
//         </View>
//       )}
//     </TouchableOpacity>
//   );
// };

// // ─── Class Selector Modal ──────────────────────────────────
// const ClassSelectorModal = ({ visible, classes, selectedId, onSelect, onClose }) => {
//   const [search, setSearch] = useState("");

//   const filtered = search.trim()
//     ? classes.filter(c => 
//         c.class_name.toLowerCase().includes(search.toLowerCase()) ||
//         (c.section && c.section.toLowerCase().includes(search.toLowerCase()))
//       )
//     : classes;

//   return (
//     <Modal visible={visible} transparent animationType="slide">
//       <View style={styles.modalOverlay}>
//         <View style={styles.classSelectorModal}>
//           <View style={styles.classSelectorHeader}>
//             <Text style={styles.classSelectorTitle}>Select Class</Text>
//             <TouchableOpacity onPress={onClose}>
//               <Ionicons name="close" size={24} color="#64748B" />
//             </TouchableOpacity>
//           </View>
//           <View style={styles.classSearchContainer}>
//             <Ionicons name="search" size={18} color="#94A3B8" />
//             <TextInput
//               style={styles.classSearchInput}
//               placeholder="Search classes..."
//               value={search}
//               onChangeText={setSearch}
//               placeholderTextColor="#94A3B8"
//             />
//           </View>
//           <FlatList
//             data={filtered}
//             keyExtractor={(item) => item.class_id}
//             renderItem={({ item }) => (
//               <TouchableOpacity
//                 style={[
//                   styles.classSelectorItem,
//                   selectedId === item.class_id && styles.classSelectorItemActive,
//                 ]}
//                 onPress={() => {
//                   onSelect(item.class_id);
//                   onClose();
//                 }}
//               >
//                 <View>
//                   <Text style={styles.classSelectorItemName}>{item.class_name}</Text>
//                   {item.section && (
//                     <Text style={styles.classSelectorItemSection}>Section {item.section}</Text>
//                   )}
//                 </View>
//                 {selectedId === item.class_id && (
//                   <Ionicons name="checkmark" size={20} color="#0C1A22" />
//                 )}
//               </TouchableOpacity>
//             )}
//             ListEmptyComponent={
//               <Text style={styles.classSelectorEmpty}>No classes found</Text>
//             }
//             style={styles.classSelectorList}
//           />
//         </View>
//       </View>
//     </Modal>
//   );
// };

// // ─── Weekly Summary ─────────────────────────────────────────
// const WeeklySummary = ({ timetable, requirementMap, getSubjectColor, selectedClass }) => {
//   const summary = useMemo(() => {
//     const counts = {};
//     timetable.forEach((e) => {
//       if (!e.subject_id) return;
//       if (!counts[e.subject_id]) {
//         counts[e.subject_id] = { subject_id: e.subject_id, subject_name: e.subject_name, placed: 0 };
//       }
//       counts[e.subject_id].placed += 1;
//     });
//     return Object.values(counts).sort((a, b) => a.subject_name.localeCompare(b.subject_name));
//   }, [timetable]);

//   if (!summary.length) return null;

//   const totalLectures = summary.reduce((s, r) => s + r.placed, 0);

//   return (
//     <View style={styles.summaryCard}>
//       <View style={styles.summaryHeaderRow}>
//         <View style={styles.summaryTitleBar} />
//         <Text style={styles.summaryTitle}>
//           Weekly Lecture Count{selectedClass ? ` — ${formatClassLabel(selectedClass)}` : ""}
//         </Text>
//       </View>
//       <Text style={styles.summarySubtitle}>
//         {totalLectures} lecture{totalLectures === 1 ? "" : "s"} scheduled
//         {selectedClass ? ` for ${formatClassLabel(selectedClass)}` : ""}
//       </Text>
//       <View style={styles.summaryChipsWrap}>
//         {summary.map((row) => {
//           const color = getSubjectColor(row.subject_id);
//           const required = requirementMap[row.subject_id]?.lectures_per_week;
//           return (
//             <View key={row.subject_id} style={styles.summaryChip}>
//               <View style={[styles.summaryChipIcon, { backgroundColor: color.bg, borderColor: color.border }]}>
//                 <Ionicons name="book" size={14} color={color.border} />
//               </View>
//               <Text style={styles.summaryChipLabel} numberOfLines={1}>
//                 {row.subject_name}
//               </Text>
//               <Text style={styles.summaryChipCount}>
//                 ({row.placed}{required ? `/${required}` : ""})
//               </Text>
//             </View>
//           );
//         })}
//       </View>
//     </View>
//   );
// };

// // ─── Main Component ────────────────────────────────────────
// export default function AddTimeTableScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || "1";

//   // ─── State ──────────────────────────────────────────────
//   const [activeTab, setActiveTab] = useState(0);
//   const [loading, setLoading] = useState(false);
//   const [refreshing, setRefreshing] = useState(false);
//   const [classModalVisible, setClassModalVisible] = useState(false);

//   // Classes
//   const [classes, setClasses] = useState([]);
//   const [selectedClassId, setSelectedClassId] = useState("");

//   // Subjects & Teachers
//   const [subjects, setSubjects] = useState([]);
//   const [teachers, setTeachers] = useState([]);

//   // Schedules
//   const [weekdaySchedule, setWeekdaySchedule] = useState(null);
//   const [thuFriSchedule, setThuFriSchedule] = useState(null);
//   const [saturdaySchedule, setSaturdaySchedule] = useState(null);

//   // Timetable entries
//   const [timetable, setTimetable] = useState([]);
//   const [tscList, setTscList] = useState([]);
//   const [requirements, setRequirements] = useState([]);
//   const [lectureLimits, setLectureLimits] = useState(0);

//   // Edit slot modal
//   const [editModalVisible, setEditModalVisible] = useState(false);
//   const [editDay, setEditDay] = useState(null);
//   const [editSlot, setEditSlot] = useState(null);
//   const [editAssignments, setEditAssignments] = useState([]);
//   const [editOriginalEntries, setEditOriginalEntries] = useState([]);

//   // Setup dialogs
//   const [dayType, setDayType] = useState("mon_wed");
//   const [slots, setSlots] = useState([]);
//   const [schoolStart, setSchoolStart] = useState("09:00");
//   const [schoolEnd, setSchoolEnd] = useState("14:50");
//   const [showStartPicker, setShowStartPicker] = useState(false);
//   const [showEndPicker, setShowEndPicker] = useState(false);
//   const [setupConfirmOpen, setSetupConfirmOpen] = useState(false);
//   const [setupExisting, setSetupExisting] = useState(null);

//   // Requirements dialog
//   const [reqEditOpen, setReqEditOpen] = useState(false);
//   const [editingReq, setEditingReq] = useState(null);
//   const [reqForm, setReqForm] = useState({ lectures_per_week: "", minimum_per_day: "" });

//   // Confirmation dialog
//   const [confirmOpen, setConfirmOpen] = useState(false);
//   const [confirmConfig, setConfirmConfig] = useState({ title: "", message: "", action: null });

//   // ─── Fetch Data ──────────────────────────────────────────
//   const fetchClasses = useCallback(async () => {
//     try {
//       const res = await fetch(`${API_URL}/classes?school_id=${schoolId}`);
//       const data = await res.json();
//       const flat = [];
//       for (const cls of data) {
//         const sections = cls.sections || [];
//         if (sections.length) {
//           for (const sec of sections) {
//             flat.push({
//               class_id: `${cls.class_id}_${sec.section_id}`,
//               raw_class_id: cls.class_id,
//               section_id: sec.section_id,
//               class_name: cls.class_name || cls.name,
//               section: sec.name,
//             });
//           }
//         } else {
//           flat.push({
//             class_id: cls.class_id,
//             raw_class_id: cls.class_id,
//             section_id: null,
//             class_name: cls.class_name || cls.name,
//             section: null,
//           });
//         }
//       }
//       setClasses(flat);
//       if (flat.length && !selectedClassId) {
//         setSelectedClassId(flat[0].class_id);
//       }
//       return flat;
//     } catch (e) {
//       Alert.alert("Error", "Failed to load classes.");
//       return [];
//     }
//   }, [schoolId]);

//   const fetchSubjects = useCallback(async () => {
//     try {
//       const data = await api.get("/subjects");
//       setSubjects(data);
//       return data;
//     } catch (e) {
//       Alert.alert("Error", "Failed to load subjects.");
//       return [];
//     }
//   }, []);

//   const fetchTeachers = useCallback(async () => {
//     try {
//       const data = await api.get(`/teachers${schoolId ? `?school_id=${schoolId}` : ""}`);
//       setTeachers(data);
//       return data;
//     } catch (e) {
//       Alert.alert("Error", "Failed to load teachers.");
//       return [];
//     }
//   }, [schoolId]);

//   const fetchSchedules = useCallback(async () => {
//     try {
//       const query = new URLSearchParams();
//       if (schoolId) query.append("school_id", schoolId);
//       const rawClassId = classes.find((c) => c.class_id === selectedClassId)?.raw_class_id;
//       if (rawClassId) query.append("class_id", rawClassId);
//       const data = await api.get(`/day-schedule?${query.toString()}`);
//       const all = Array.isArray(data) ? data : [];
//       const monWed = all.find((s) => s.day_type === "mon_wed") || null;
//       const thuFri = all.find((s) => s.day_type === "thu_fri") || null;
//       const sat = all.find((s) => s.day_type === "saturday") || null;
//       setWeekdaySchedule(monWed);
//       setThuFriSchedule(thuFri);
//       setSaturdaySchedule(sat);
//       return { monWed, thuFri, sat };
//     } catch (e) {
//       return { monWed: null, thuFri: null, sat: null };
//     }
//   }, [schoolId, selectedClassId, classes]);

//   const fetchTimetableEntries = useCallback(async () => {
//     if (!selectedClassId) { setTimetable([]); return []; }
//     try {
//       const data = await api.get(`?class_id=${selectedClassId}`);
//       const entries = data?.entries ?? (Array.isArray(data) ? data : []);
//       setTimetable(entries);
//       return entries;
//     } catch (e) {
//       return [];
//     }
//   }, [selectedClassId]);

//   const fetchTscList = useCallback(async () => {
//     if (!selectedClassId) { setTscList([]); return []; }
//     try {
//       const cls = classes.find((c) => c.class_id === selectedClassId);
//       let url = `/teacher-subject-class?class_id=${cls?.raw_class_id || selectedClassId}`;
//       if (cls?.section_id) url += `&section_id=${cls.section_id}`;
//       const data = await api.get(url);
//       setTscList(data || []);
//       return data || [];
//     } catch (e) {
//       return [];
//     }
//   }, [selectedClassId, classes]);

//   const fetchRequirements = useCallback(async () => {
//     if (!selectedClassId) { setRequirements([]); return []; }
//     try {
//       const cls = classes.find((c) => c.class_id === selectedClassId);
//       const url = `/requirements?class_id=${cls?.raw_class_id || selectedClassId}`;
//       const data = await api.get(url);
//       setRequirements(data || []);
//       return data || [];
//     } catch (e) {
//       return [];
//     }
//   }, [selectedClassId, classes]);

//   const loadAll = useCallback(async () => {
//     setLoading(true);
//     try {
//       await Promise.all([fetchClasses(), fetchSubjects(), fetchTeachers()]);
//     } catch (e) {
//       Alert.alert("Error", "Failed to load initial data");
//     } finally {
//       setLoading(false);
//     }
//   }, [fetchClasses, fetchSubjects, fetchTeachers]);

//   const loadTimetableData = useCallback(async () => {
//     if (!selectedClassId) return;
//     setLoading(true);
//     try {
//       await Promise.all([
//         fetchTimetableEntries(),
//         fetchTscList(),
//         fetchRequirements(),
//         fetchSchedules(),
//       ]);
//     } catch (e) {
//       Alert.alert("Error", "Failed to load timetable data");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [selectedClassId, fetchTimetableEntries, fetchTscList, fetchRequirements, fetchSchedules]);

//   useEffect(() => {
//     loadAll();
//   }, [loadAll]);

//   useEffect(() => {
//     if (selectedClassId) loadTimetableData();
//   }, [selectedClassId, loadTimetableData]);

//   // ─── Derived ──────────────────────────────────────────────
//   const selectedClass = useMemo(
//     () => classes.find((c) => c.class_id === selectedClassId),
//     [classes, selectedClassId]
//   );

//   const getSlotsForDay = useCallback(
//     (day) => {
//       let sched;
//       if (day === 6) sched = saturdaySchedule;
//       else if (day >= 4) sched = thuFriSchedule || weekdaySchedule;
//       else sched = weekdaySchedule;
//       return sched?.slots || [];
//     },
//     [weekdaySchedule, thuFriSchedule, saturdaySchedule]
//   );

//   const weekdayAllSlots = weekdaySchedule?.slots || [];
//   const saturdayAllSlots = saturdaySchedule?.slots || [];
//   const maxColumnCount = Math.max(weekdayAllSlots.length, saturdayAllSlots.length);

//   const lectureSlotNumberMap = useMemo(() => {
//     const map = {};
//     weekdayAllSlots
//       .filter((s) => s.slot_type === "lecture")
//       .forEach((slot, idx) => {
//         map[slot.time_slot_id] = idx + 1;
//       });
//     return map;
//   }, [weekdayAllSlots]);

//   const ttMap = useMemo(() => {
//     const m = {};
//     timetable.forEach((e) => {
//       const key = `${String(e.day_of_week).trim()}-${String(e.time_slot_id).trim()}`;
//       if (!m[key]) m[key] = [];
//       m[key].push(e);
//     });
//     return m;
//   }, [timetable]);

//   const requirementMap = useMemo(
//     () => requirements.reduce((acc, r) => ({ ...acc, [r.subject_id]: r }), {}),
//     [requirements]
//   );

//   const totalRequirementHours = useMemo(() => {
//     let total = 0;
//     const grouped = {};
//     requirements.forEach((r) => {
//       const name = r.subject_name?.toLowerCase() || "";
//       if (name.includes("science") || name.includes("computer")) {
//         grouped[name] = Math.max(grouped[name] || 0, Number(r.lectures_per_week || 0));
//       } else {
//         grouped[r.subject_id] = Number(r.lectures_per_week || 0);
//       }
//     });
//     return Object.values(grouped).reduce((s, v) => s + v, 0);
//   }, [requirements]);

//   const defaultLectureLimit = useMemo(() => {
//     const totalSlots = (weekdayAllSlots.filter((s) => s.slot_type === "lecture").length * 3) +
//       ((thuFriSchedule?.slots || []).filter((s) => s.slot_type === "lecture").length * 2) +
//       (saturdayAllSlots.filter((s) => s.slot_type === "lecture").length);
//     return totalSlots;
//   }, [weekdayAllSlots, thuFriSchedule, saturdayAllSlots]);

//   const currentLectureLimit = useMemo(() => {
//     if (!lectureLimits) return defaultLectureLimit;
//     return Math.min(lectureLimits, defaultLectureLimit);
//   }, [lectureLimits, defaultLectureLimit]);

//   const remainingLectureCapacity = Math.max(0, currentLectureLimit - totalRequirementHours);
//   const requirementSetupFulfillment = currentLectureLimit > 0
//     ? Math.min(100, Math.round((totalRequirementHours / currentLectureLimit) * 100))
//     : 0;

//   // ─── Subject Colors ──────────────────────────────────────
//   const subjectColorMap = useRef({});
//   const colorIdx = useRef(0);
//   const SUBJECT_COLORS = [
//     { bg: "#E0F4FB", border: "#5BB8D4", text: "#0C1A22" },
//     { bg: "#e8f5e9", border: "#2E7D60", text: "#1A4A3A" },
//     { bg: "rgba(245,216,0,0.12)", border: "#C9A800", text: "#7A6400" },
//     { bg: "#f3e5f5", border: "#6a1b9a", text: "#4a148c" },
//     { bg: "#fce4ec", border: "#880e4f", text: "#880e4f" },
//     { bg: "#e0f7fa", border: "#006064", text: "#004d40" },
//     { bg: "#f9fbe7", border: "#558b2f", text: "#33691e" },
//     { bg: "rgba(245,216,0,0.08)", border: "#F5D800", text: "#7A6400" },
//     { bg: "#fbe9e7", border: "#C0381A", text: "#C0381A" },
//     { bg: "#EDF7FB", border: "#1B3A50", text: "#0C1A22" },
//   ];
//   const getSubjectColor = useCallback((id) => {
//     if (!subjectColorMap.current[id]) {
//       subjectColorMap.current[id] = SUBJECT_COLORS[colorIdx.current++ % SUBJECT_COLORS.length];
//     }
//     return subjectColorMap.current[id];
//   }, []);

//   // ─── Handlers ─────────────────────────────────────────────
//   const openEditModal = (day, slot, entries) => {
//     setEditDay(day);
//     setEditSlot(slot);
//     const originalEntries = Array.isArray(entries) ? entries : entries ? [entries] : [];
//     setEditOriginalEntries(originalEntries);
//     const initialAssignments = originalEntries.length
//       ? originalEntries.map((e) => ({ subject_id: e.subject_id, teacher_id: e.teacher_id }))
//       : [{ subject_id: "", teacher_id: "" }];
//     setEditAssignments(initialAssignments);
//     setEditModalVisible(true);
//   };

//   const handleSaveSlot = async () => {
//     const valid = editAssignments.filter((a) => a.subject_id && a.teacher_id);
//     if (valid.length === 0) {
//       Alert.alert("Validation", "Select at least one subject and teacher");
//       return;
//     }
//     try {
//       await api.post("", {
//         class_id: selectedClassId,
//         day_of_week: editDay,
//         time_slot_id: editSlot.time_slot_id,
//         assignments: valid,
//       });
//       await loadTimetableData();
//       setEditModalVisible(false);
//       Alert.alert("Success", "Slot updated");
//     } catch (e) {
//       Alert.alert("Error", e.message || "Failed to save");
//     }
//   };

//   const handleClearCell = (entries) => {
//     const list = Array.isArray(entries) ? entries : entries ? [entries] : [];
//     if (!list.length) return;
//     Alert.alert("Clear Slot", "Clear this slot?", [
//       { text: "Cancel", style: "cancel" },
//       {
//         text: "Clear",
//         style: "destructive",
//         onPress: async () => {
//           try {
//             for (const e of list) {
//               await api.delete(`/${e.time_table_id}`);
//             }
//             await loadTimetableData();
//             Alert.alert("Success", "Slot cleared");
//           } catch (err) {
//             Alert.alert("Error", "Failed to clear");
//           }
//         },
//       },
//     ]);
//   };

//   const handleAutoGenerate = () => {
//     if (!selectedClassId) {
//       Alert.alert("Info", "Select a class first");
//       return;
//     }
//     if (tscList.length === 0) {
//       Alert.alert("Info", "Assign teachers first");
//       return;
//     }
//     if (requirementSetupFulfillment < 100) {
//       Alert.alert(
//         "Setup incomplete",
//         `Requirements are only ${requirementSetupFulfillment}% configured. Go to Setup tab.`
//       );
//       return;
//     }
//     Alert.alert("Auto Generate", "This will clear existing timetable and generate a new one.", [
//       { text: "Cancel", style: "cancel" },
//       {
//         text: "Generate",
//         onPress: async () => {
//           try {
//             const result = await api.post("/generate", { class_id: selectedClassId });
//             await loadTimetableData();
//             Alert.alert("Success", "Timetable generated");
//             if (result?.shortfalls?.length) {
//               Alert.alert(
//                 "Warnings",
//                 result.shortfalls.map((s) => `${s.subject_name}: ${s.placed}/${s.required}`).join("\n")
//               );
//             }
//           } catch (e) {
//             Alert.alert("Error", e.message || "Generation failed");
//           }
//         },
//       },
//     ]);
//   };

//   const handleClearTimetable = () => {
//     if (!selectedClassId || !timetable.length) return;
//     Alert.alert("Clear Timetable", "Remove all entries for this class?", [
//       { text: "Cancel", style: "cancel" },
//       {
//         text: "Clear",
//         style: "destructive",
//         onPress: async () => {
//           try {
//             await api.delete(`?class_id=${selectedClassId}`);
//             await loadTimetableData();
//             Alert.alert("Success", "Timetable cleared");
//           } catch (e) {
//             Alert.alert("Error", "Failed to clear");
//           }
//         },
//       },
//     ]);
//   };

//   // ─── Setup Handlers ──────────────────────────────────────
//   const loadSetupData = useCallback(async () => {
//     try {
//       const query = new URLSearchParams();
//       if (schoolId) query.append("school_id", schoolId);
//       const rawClassId = classes.find((c) => c.class_id === selectedClassId)?.raw_class_id;
//       if (rawClassId) query.append("class_id", rawClassId);
//       const data = await api.get(`/day-schedule?${query.toString()}`);
//       const all = Array.isArray(data) ? data : [];
//       const schedule = all.find((s) => s.day_type === dayType) || null;
//       if (schedule && schedule.slots?.length) {
//         setSetupExisting(schedule);
//         setSchoolStart(schedule.school_start_time?.slice(0, 5) || "09:00");
//         setSchoolEnd(schedule.school_end_time?.slice(0, 5) || "14:50");
//         setSlots(schedule.slots.map((s) => ({ ...s, start_time: s.start_time?.slice(0, 5), end_time: s.end_time?.slice(0, 5) })));
//       } else {
//         setSetupExisting(null);
//         setSlots([]);
//         setSchoolStart(dayType === "saturday" ? "09:00" : "09:00");
//         setSchoolEnd(dayType === "saturday" ? "12:30" : "14:50");
//       }
//     } catch (e) {
//       setSlots([]);
//     }
//   }, [schoolId, selectedClassId, classes, dayType]);

//   useEffect(() => {
//     if (activeTab === 1) loadSetupData();
//   }, [activeTab, loadSetupData]);

//   const updateSlot = (idx, key, val) => {
//     setSlots((prev) => {
//       const next = [...prev];
//       const cur = { ...next[idx] };
//       cur[key] = val;
//       if (key === "start_time" || key === "end_time") {
//         const dur = 45;
//         if (key === "start_time" && cur.end_time) {
//           const s = cur.start_time.split(":").map(Number);
//           const total = s[0] * 60 + s[1] + dur;
//           cur.end_time = `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
//         }
//       }
//       next[idx] = cur;
//       for (let i = idx + 1; i < next.length; i++) {
//         const prevSlot = next[i - 1];
//         const curSlot = next[i];
//         const dur = curSlot.slot_type === "break" ? 15 : 45;
//         const [h, m] = prevSlot.end_time.split(":").map(Number);
//         const total = h * 60 + m + dur;
//         const end = `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
//         curSlot.start_time = prevSlot.end_time;
//         curSlot.end_time = end;
//       }
//       return next;
//     });
//   };

//   const addSlot = (type) => {
//     const last = slots[slots.length - 1];
//     const start = last ? last.end_time : schoolStart;
//     const dur = type === "break" ? 15 : 45;
//     const [h, m] = start.split(":").map(Number);
//     const total = h * 60 + m + dur;
//     const end = `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
//     setSlots((prev) => [
//       ...prev,
//       { slot_order: prev.length + 1, start_time: start, end_time: end, slot_type: type },
//     ]);
//   };

//   const removeSlot = (idx) => {
//     setSlots((prev) => prev.filter((_, i) => i !== idx).map((s, i) => ({ ...s, slot_order: i + 1 })));
//   };

//   const saveDaySchedule = async () => {
//     setSetupConfirmOpen(false);
//     try {
//       const ss = schoolStart.split(":").map(Number);
//       const se = schoolEnd.split(":").map(Number);
//       if (ss[0] * 60 + ss[1] >= se[0] * 60 + se[1]) throw new Error("End must be after start");
//       for (const s of slots) {
//         const a = s.start_time.split(":").map(Number);
//         const b = s.end_time.split(":").map(Number);
//         if (a[0] * 60 + a[1] >= b[0] * 60 + b[1]) throw new Error("Invalid slot times");
//         if (a[0] * 60 + a[1] < ss[0] * 60 + ss[1]) throw new Error("Slot before school start");
//         if (b[0] * 60 + b[1] > se[0] * 60 + se[1]) throw new Error("Slot after school end");
//       }
//       const daysToSave = dayType === "mon_fri" ? ["mon_wed", "thu_fri"] : [dayType];
//       let classesToSave = [selectedClassId];
//       for (const dType of daysToSave) {
//         for (const cId of classesToSave) {
//           await api.post("/day-schedule", {
//             school_start_time: schoolStart,
//             school_end_time: schoolEnd,
//             day_type: dType,
//             school_id: schoolId || null,
//             class_id: cId,
//             slots: slots.map((s, i) => ({
//               slot_order: i + 1,
//               start_time: s.start_time,
//               end_time: s.end_time,
//               slot_type: s.slot_type,
//             })),
//           });
//         }
//       }
//       Alert.alert("Success", "Schedule saved");
//       loadSetupData();
//       loadTimetableData();
//     } catch (e) {
//       Alert.alert("Error", e.message || "Failed to save");
//     }
//   };

//   // ─── Render ──────────────────────────────────────────────
//   const renderTimetableTab = () => {
//     const gridSlots = SCHOOL_DAYS.reduce((acc, day) => acc + getSlotsForDay(day).filter((s) => s.slot_type === "lecture").length, 0);
//     const filled = timetable.length;
//     const fillPct = gridSlots > 0 ? Math.round((filled / gridSlots) * 100) : 0;
//     const gridWidth = DAY_COL_WIDTH + maxColumnCount * CELL_WIDTH;

//     const selectedClassLabel = selectedClass ? formatClassLabel(selectedClass) : "Select Class";

//     return (
//       <View style={styles.tabContainer}>
//         {/* Toolbar */}
//         <View style={styles.toolbar}>
//           <TouchableOpacity
//             style={styles.classSelector}
//             onPress={() => setClassModalVisible(true)}
//           >
//             <Text style={styles.classSelectorText} numberOfLines={1}>
//               {selectedClassLabel}
//             </Text>
//             <Ionicons name="chevron-down" size={18} color="#0C1A22" />
//           </TouchableOpacity>

//           <View style={styles.toolbarActions}>
//             <View style={styles.fillChip}>
//               <Text style={styles.fillChipText}>{fillPct}% Filled</Text>
//             </View>
//             <TouchableOpacity style={styles.autoGenBtn} onPress={handleAutoGenerate}>
//               <Ionicons name="flash" size={16} color="#fff" />
//               <Text style={styles.autoGenText}>Auto</Text>
//             </TouchableOpacity>
//             <TouchableOpacity style={styles.clearBtnToolbar} onPress={handleClearTimetable} disabled={!timetable.length}>
//               <Ionicons name="trash" size={17} color={timetable.length ? "#C0381A" : "#ccc"} />
//             </TouchableOpacity>
//           </View>
//         </View>

//         {/* Schedule info */}
//         <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scheduleChips} contentContainerStyle={{ paddingRight: 8 }}>
//           <View style={styles.chip}>
//             <Text style={styles.chipText}>
//               {weekdaySchedule ? `Mon–Wed · ${weekdayAllSlots.filter((s) => s.slot_type === "lecture").length} periods` : "Mon–Wed: not set"}
//             </Text>
//           </View>
//           <View style={styles.chip}>
//             <Text style={styles.chipText}>
//               {thuFriSchedule
//                 ? `Thu–Fri · ${(thuFriSchedule.slots || []).filter((s) => s.slot_type === "lecture").length} periods`
//                 : "Thu–Fri: not set"}
//             </Text>
//           </View>
//           <View style={[styles.chip, styles.goldChip]}>
//             <Text style={styles.chipText}>
//               {saturdaySchedule
//                 ? `Saturday · ${saturdayAllSlots.filter((s) => s.slot_type === "lecture").length} periods`
//                 : "Saturday: not set"}
//             </Text>
//           </View>
//         </ScrollView>

//         {/* Timetable grid */}
//         {weekdaySchedule && selectedClassId ? (
//           <>
//             <Text style={styles.scrollHint}>
//               <Ionicons name="swap-horizontal" size={12} color="#94A3B8" /> Swipe to see all periods
//             </Text>
//             <ScrollView
//               horizontal
//               showsHorizontalScrollIndicator
//               style={styles.gridScroll}
//               contentContainerStyle={styles.gridScrollContent}
//             >
//               <View style={[styles.gridContainer, { width: gridWidth }]}>
//                 {/* Header: Period numbers */}
//                 <View style={[styles.gridRow, styles.headerRow]}>
//                   <View style={[styles.gridCell, styles.dayHeader]}>
//                     <Text style={styles.headerText}>DAY</Text>
//                   </View>
//                   {weekdayAllSlots.map((slot) => {
//                     const isBreak = slot.slot_type === "break";
//                     return (
//                       <View
//                         key={slot.time_slot_id}
//                         style={[styles.gridCell, styles.periodHeader, isBreak && styles.periodHeaderBreak]}
//                       >
//                         <Text style={[styles.headerText, isBreak && styles.headerTextBreak]}>
//                           {isBreak ? "☕" : `P${lectureSlotNumberMap[slot.time_slot_id] || ""}`}
//                         </Text>
//                       </View>
//                     );
//                   })}
//                 </View>

//                 {/* Time row */}
//                 <View style={[styles.gridRow, styles.timeRow]}>
//                   <View style={[styles.gridCell, styles.dayHeader, styles.timeRowDayCell]}>
//                     <Text style={styles.timeRowLabel}>Time</Text>
//                   </View>
//                   {weekdayAllSlots.map((slot) => (
//                     <View key={slot.time_slot_id} style={[styles.gridCell, styles.timeCell]}>
//                       <Text style={styles.timeText} numberOfLines={1} adjustsFontSizeToFit>
//                         {fmtTime(slot.start_time)}–{fmtTime(slot.end_time)}
//                       </Text>
//                       {slot.slot_type === "break" && <Text style={styles.breakLabelSmall}>BREAK</Text>}
//                     </View>
//                   ))}
//                 </View>

//                 {/* Days */}
//                 {SCHOOL_DAYS.map((day, dayIdx) => {
//                   const isSat = day === 6;
//                   const daySlots = getSlotsForDay(day);
//                   const fillerCount = maxColumnCount - daySlots.length;
//                   return (
//                     <View key={day} style={[styles.gridRow, dayIdx % 2 === 0 ? styles.evenRow : styles.oddRow]}>
//                       <View style={[styles.gridCell, styles.dayCell, isSat && styles.satDay]}>
//                         <Text style={[styles.dayText, isSat && styles.satText]}>{DAY_LABELS[day]}</Text>
//                         {isSat && <Text style={styles.satShort}>short</Text>}
//                       </View>
//                       {daySlots.length === 0 ? (
//                         <View style={[styles.gridCell, styles.emptyCellLarge, { width: CELL_WIDTH * maxColumnCount }]}>
//                           <Text style={styles.emptyTextLarge}>No schedule</Text>
//                         </View>
//                       ) : (
//                         daySlots.map((slot) => {
//                           if (slot.slot_type === "break") {
//                             return <BreakCell key={slot.time_slot_id} slot={slot} fmtTime={fmtTime} />;
//                           }
//                           const key = `${String(day).trim()}-${String(slot.time_slot_id).trim()}`;
//                           const entries = ttMap[key] || [];
//                           return (
//                             <LectureCell
//                               key={slot.time_slot_id}
//                               entries={entries}
//                               onPress={() => openEditModal(day, slot, entries)}
//                               onClear={() => handleClearCell(entries)}
//                               getSubjectColor={getSubjectColor}
//                             />
//                           );
//                         })
//                       )}
//                       {Array.from({ length: fillerCount }).map((_, fi) => (
//                         <EmptyCell key={`filler-${fi}`} />
//                       ))}
//                     </View>
//                   );
//                 })}
//               </View>
//             </ScrollView>
//           </>
//         ) : (
//           <View style={styles.noSchedule}>
//             <Ionicons name="calendar-outline" size={28} color="#C2DCEA" />
//             <Text style={styles.noScheduleText}>No schedule configured. Go to Setup tab.</Text>
//           </View>
//         )}

//         <WeeklySummary
//           timetable={timetable}
//           requirementMap={requirementMap}
//           getSubjectColor={getSubjectColor}
//           selectedClass={selectedClass}
//         />

//         {/* Edit Slot Modal */}
//         <Modal visible={editModalVisible} transparent animationType="slide">
//           <View style={styles.modalOverlay}>
//             <View style={styles.modalContent}>
//               <Text style={styles.modalTitle}>
//                 {DAY_LABELS[editDay]} — {editSlot && fmtTime(editSlot.start_time)}–{editSlot && fmtTime(editSlot.end_time)}
//               </Text>
//               <ScrollView>
//                 {editAssignments.map((assign, idx) => (
//                   <View key={idx} style={styles.assignBlock}>
//                     <View style={styles.assignRow}>
//                       <Text style={styles.assignLabel}>Subject</Text>
//                       <TouchableOpacity
//                         style={styles.dropdown}
//                         onPress={() => {
//                           const options = tscList
//                             .filter((t) => t.subject_id)
//                             .map((t) => ({ label: t.subject_name, value: t.subject_id }));
//                           const labels = options.map((o) => o.label);
//                           Alert.alert("Select Subject", "", [
//                             ...labels.map((label, i) => ({
//                               text: label,
//                               onPress: () => {
//                                 const newAssign = [...editAssignments];
//                                 newAssign[idx].subject_id = options[i].value;
//                                 const teachersForSubj = tscList
//                                   .filter((t) => t.subject_id === options[i].value)
//                                   .map((t) => t.teacher_id);
//                                 if (teachersForSubj.length === 1) {
//                                   newAssign[idx].teacher_id = teachersForSubj[0];
//                                 }
//                                 setEditAssignments(newAssign);
//                               },
//                             })),
//                             { text: "Cancel", style: "cancel" },
//                           ]);
//                         }}
//                       >
//                         <Text style={styles.dropdownText}>
//                           {tscList.find((t) => t.subject_id === assign.subject_id)?.subject_name || "Select"}
//                         </Text>
//                         <Ionicons name="chevron-down" size={18} color="#94A3B8" />
//                       </TouchableOpacity>
//                     </View>
//                     <View style={styles.assignRow}>
//                       <Text style={styles.assignLabel}>Teacher</Text>
//                       <TouchableOpacity
//                         style={[styles.dropdown, !assign.subject_id && styles.disabledDropdown]}
//                         disabled={!assign.subject_id}
//                         onPress={() => {
//                           const options = tscList
//                             .filter((t) => t.subject_id === assign.subject_id)
//                             .map((t) => ({ label: t.teacher_name, value: t.teacher_id }));
//                           const labels = options.map((o) => o.label);
//                           Alert.alert("Select Teacher", "", [
//                             ...labels.map((label, i) => ({
//                               text: label,
//                               onPress: () => {
//                                 const newAssign = [...editAssignments];
//                                 newAssign[idx].teacher_id = options[i].value;
//                                 setEditAssignments(newAssign);
//                               },
//                             })),
//                             { text: "Cancel", style: "cancel" },
//                           ]);
//                         }}
//                       >
//                         <Text style={styles.dropdownText}>
//                           {tscList.find((t) => t.teacher_id === assign.teacher_id)?.teacher_name || "Select"}
//                         </Text>
//                         <Ionicons name="chevron-down" size={18} color="#94A3B8" />
//                       </TouchableOpacity>
//                     </View>
//                     {editAssignments.length > 1 && (
//                       <TouchableOpacity
//                         style={styles.removeAssign}
//                         onPress={() => setEditAssignments(editAssignments.filter((_, i) => i !== idx))}
//                       >
//                         <Text style={styles.removeText}>Remove</Text>
//                       </TouchableOpacity>
//                     )}
//                   </View>
//                 ))}
//                 <TouchableOpacity
//                   style={styles.addAssign}
//                   onPress={() => setEditAssignments([...editAssignments, { subject_id: "", teacher_id: "" }])}
//                 >
//                   <Ionicons name="add" size={18} color="#5BB8D4" />
//                   <Text style={styles.addAssignText}>Add Another</Text>
//                 </TouchableOpacity>
//               </ScrollView>
//               <View style={styles.modalActions}>
//                 <TouchableOpacity style={styles.cancelBtn} onPress={() => setEditModalVisible(false)}>
//                   <Text style={styles.cancelBtnText}>Cancel</Text>
//                 </TouchableOpacity>
//                 <TouchableOpacity
//                   style={styles.saveBtn}
//                   onPress={handleSaveSlot}
//                   disabled={editAssignments.some((a) => !a.subject_id || !a.teacher_id)}
//                 >
//                   <Text style={styles.saveBtnText}>Save</Text>
//                 </TouchableOpacity>
//               </View>
//             </View>
//           </View>
//         </Modal>
//       </View>
//     );
//   };

//   // ─── Setup Tab (simplified) ────────────────────────────
//   const renderSetupTab = () => {
//     const lc = slots.filter((s) => s.slot_type === "lecture").length;
//     const bc = slots.filter((s) => s.slot_type === "break").length;

//     const renderSlotRow = ({ item, index }) => {
//       const isBreak = item.slot_type === "break";
//       const lectureNumber = index + 1 - slots.slice(0, index).filter((s) => s.slot_type === "break").length;
//       return (
//         <View style={[styles.setupSlotRow, isBreak && styles.breakSlotRow]}>
//           <View style={styles.slotBadge}>
//             <Text style={styles.slotBadgeText}>{isBreak ? "☕" : lectureNumber}</Text>
//           </View>
//           <Text style={styles.slotTypeChip}>{isBreak ? "Break" : "Lecture"}</Text>
//           <View style={styles.timePickers}>
//             <TouchableOpacity
//               style={styles.timePickerBtn}
//               onPress={() => {
//                 Alert.prompt("Start Time", "HH:MM (24h)", (val) => {
//                   if (val && /^\d{2}:\d{2}$/.test(val)) updateSlot(index, "start_time", val);
//                 });
//               }}
//             >
//               <Text style={styles.timePickerText}>{item.start_time}</Text>
//             </TouchableOpacity>
//             <Text style={styles.timeSeparator}>–</Text>
//             <TouchableOpacity
//               style={styles.timePickerBtn}
//               onPress={() => {
//                 Alert.prompt("End Time", "HH:MM (24h)", (val) => {
//                   if (val && /^\d{2}:\d{2}$/.test(val)) updateSlot(index, "end_time", val);
//                 });
//               }}
//             >
//               <Text style={styles.timePickerText}>{item.end_time}</Text>
//             </TouchableOpacity>
//           </View>
//           <TouchableOpacity
//             style={styles.toggleBtn}
//             onPress={() => updateSlot(index, "slot_type", isBreak ? "lecture" : "break")}
//           >
//             <Text style={styles.toggleText}>{isBreak ? "→ Lecture" : "→ Break"}</Text>
//           </TouchableOpacity>
//           <TouchableOpacity style={styles.removeSlotBtn} onPress={() => removeSlot(index)}>
//             <Ionicons name="trash" size={18} color="#C0381A" />
//           </TouchableOpacity>
//         </View>
//       );
//     };

//     return (
//       <ScrollView style={styles.setupContainer}>
//         <View style={styles.setupCard}>
//           <View style={styles.setupHeader}>
//             <Ionicons name="time" size={22} color="#0C1A22" />
//             <Text style={styles.setupTitle}>Day Schedule &amp; Time Slots</Text>
//             <View style={styles.setupCounts}>
//               <View style={styles.countChip}>
//                 <Text style={styles.countText}>{lc} lectures</Text>
//               </View>
//               <View style={[styles.countChip, styles.breakChip]}>
//                 <Text style={styles.countText}>{bc} breaks</Text>
//               </View>
//             </View>
//           </View>

//           <View style={styles.dayTypeTabs}>
//             {DAY_TYPES.map((dt) => (
//               <TouchableOpacity
//                 key={dt.key}
//                 style={[styles.dayTypeTab, dayType === dt.key && styles.dayTypeActive]}
//                 onPress={() => setDayType(dt.key)}
//               >
//                 <Text style={[styles.dayTypeText, dayType === dt.key && styles.dayTypeTextActive]}>
//                   {dt.label}
//                 </Text>
//               </TouchableOpacity>
//             ))}
//           </View>

//           {setupExisting && (
//             <View style={styles.setupAlert}>
//               <Text style={styles.setupAlertText}>
//                 A schedule exists. Saving will replace it.
//               </Text>
//             </View>
//           )}

//           <View style={styles.schoolTimes}>
//             <TouchableOpacity
//               style={styles.timeInput}
//               onPress={() => setShowStartPicker(true)}
//             >
//               <Text style={styles.timeInputLabel}>Start</Text>
//               <Text style={styles.timeInputValue}>{schoolStart}</Text>
//             </TouchableOpacity>
//             {showStartPicker && (
//               <DateTimePicker
//                 value={new Date(`2000-01-01T${schoolStart}:00`)}
//                 mode="time"
//                 display="default"
//                 onChange={(e, date) => {
//                   setShowStartPicker(false);
//                   if (date) {
//                     const h = String(date.getHours()).padStart(2, "0");
//                     const m = String(date.getMinutes()).padStart(2, "0");
//                     setSchoolStart(`${h}:${m}`);
//                   }
//                 }}
//               />
//             )}
//             <TouchableOpacity
//               style={styles.timeInput}
//               onPress={() => setShowEndPicker(true)}
//             >
//               <Text style={styles.timeInputLabel}>End</Text>
//               <Text style={styles.timeInputValue}>{schoolEnd}</Text>
//             </TouchableOpacity>
//             {showEndPicker && (
//               <DateTimePicker
//                 value={new Date(`2000-01-01T${schoolEnd}:00`)}
//                 mode="time"
//                 display="default"
//                 onChange={(e, date) => {
//                   setShowEndPicker(false);
//                   if (date) {
//                     const h = String(date.getHours()).padStart(2, "0");
//                     const m = String(date.getMinutes()).padStart(2, "0");
//                     setSchoolEnd(`${h}:${m}`);
//                   }
//                 }}
//               />
//             )}
//           </View>

//           <FlatList
//             data={slots}
//             renderItem={renderSlotRow}
//             keyExtractor={(item, idx) => item.time_slot_id || `${idx}`}
//             scrollEnabled={false}
//           />

//           {slots.length === 0 && (
//             <View style={styles.noSlots}>
//               <Text style={styles.noSlotsText}>No slots defined. Add lecture or break below.</Text>
//             </View>
//           )}

//           <View style={styles.addButtons}>
//             <TouchableOpacity style={styles.addLectureBtn} onPress={() => addSlot("lecture")}>
//               <Ionicons name="add" size={18} color="#fff" />
//               <Text style={styles.addBtnText}>Add Lecture</Text>
//             </TouchableOpacity>
//             <TouchableOpacity style={styles.addBreakBtn} onPress={() => addSlot("break")}>
//               <Ionicons name="cafe" size={18} color="#fff" />
//               <Text style={styles.addBtnText}>Add Break</Text>
//             </TouchableOpacity>
//           </View>

//           <TouchableOpacity
//             style={styles.saveSetupBtn}
//             onPress={() => {
//               if (setupExisting) setSetupConfirmOpen(true);
//               else saveDaySchedule();
//             }}
//           >
//             <Ionicons name="save" size={20} color="#fff" />
//             <Text style={styles.saveSetupText}>Save Schedule</Text>
//           </TouchableOpacity>
//         </View>

//         {/* Requirements Card */}
//         <View style={styles.requirementsCard}>
//           <View style={styles.reqHeader}>
//             <Ionicons name="settings" size={20} color="#0C1A22" />
//             <Text style={styles.reqTitle}>Weekly Requirements</Text>
//             <View style={styles.reqLimit}>
//               <Text style={styles.reqLimitLabel}>Weekly limit</Text>
//               <TextInput
//                 style={styles.reqLimitInput}
//                 value={String(lectureLimits || "")}
//                 onChangeText={(val) => {
//                   const num = parseInt(val, 10);
//                   if (val === "") setLectureLimits(0);
//                   else if (!isNaN(num)) setLectureLimits(Math.min(num, defaultLectureLimit || 999));
//                 }}
//                 keyboardType="numeric"
//                 placeholder={defaultLectureLimit ? `Max ${defaultLectureLimit}` : ""}
//               />
//             </View>
//           </View>

//           <View style={styles.usageBar}>
//             <Text style={styles.usageLabel}>Weekly lecture usage</Text>
//             <Text style={styles.usagePct}>
//               {currentLectureLimit > 0 ? `${Math.round((totalRequirementHours / currentLectureLimit) * 100)}%` : "0%"}
//             </Text>
//           </View>
//           <View style={styles.barTrack}>
//             <View
//               style={[
//                 styles.barFill,
//                 {
//                   width: `${currentLectureLimit > 0 ? Math.min(100, (totalRequirementHours / currentLectureLimit) * 100) : 0}%`,
//                   backgroundColor: totalRequirementHours > currentLectureLimit ? "#C0381A" : "#2E7D60",
//                 },
//               ]}
//             />
//           </View>

//           {requirements.map((req) => (
//             <View key={req.requirement_id} style={styles.reqItem}>
//               <View>
//                 <Text style={styles.reqSubject}>{req.subject_name}</Text>
//                 <Text style={styles.reqDetail}>
//                   {req.lectures_per_week} lectures/week · min {req.minimum_per_day}/day
//                 </Text>
//               </View>
//               <View style={styles.reqActions}>
//                 <TouchableOpacity
//                   style={styles.reqEdit}
//                   onPress={() => {
//                     setEditingReq(req);
//                     setReqForm({
//                       lectures_per_week: String(req.lectures_per_week || ""),
//                       minimum_per_day: String(req.minimum_per_day || ""),
//                     });
//                     setReqEditOpen(true);
//                   }}
//                 >
//                   <Ionicons name="create" size={18} color="#1B3A50" />
//                 </TouchableOpacity>
//                 <TouchableOpacity
//                   style={styles.reqDelete}
//                   onPress={() => {
//                     Alert.alert("Delete", "Delete this requirement?", [
//                       { text: "Cancel", style: "cancel" },
//                       {
//                         text: "Delete",
//                         style: "destructive",
//                         onPress: async () => {
//                           try {
//                             await api.delete(`/requirements/${req.requirement_id}`);
//                             await fetchRequirements();
//                             Alert.alert("Success", "Deleted");
//                           } catch (e) {
//                             Alert.alert("Error", "Failed to delete");
//                           }
//                         },
//                       },
//                     ]);
//                   }}
//                 >
//                   <Ionicons name="trash" size={18} color="#C0381A" />
//                 </TouchableOpacity>
//               </View>
//             </View>
//           ))}
//           {requirements.length === 0 && (
//             <Text style={styles.noReqs}>No requirements set yet</Text>
//           )}
//         </View>
//       </ScrollView>
//     );
//   };

//   // ─── Main Render ────────────────────────────────────────
//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#0C1A22" />
//       {/* Header */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
//           <Ionicons name="arrow-back" size={24} color="#fff" />
//         </TouchableOpacity>
//         <View style={styles.headerCenter}>
//           <Text style={styles.headerTitle}>Timetable Manager</Text>
//           <Text style={styles.headerSub}>Classes · Subjects · Teachers · Schedule</Text>
//         </View>
//         <View style={{ width: 40 }} />
//       </View>

//       {/* Tabs */}
//       <View style={styles.tabBar}>
//         <TouchableOpacity
//           style={[styles.tab, activeTab === 0 && styles.tabActive]}
//           onPress={() => setActiveTab(0)}
//         >
//           <Ionicons name="calendar" size={20} color={activeTab === 0 ? "#0C1A22" : "#94A3B8"} />
//           <Text style={[styles.tabText, activeTab === 0 && styles.tabTextActive]}>Timetable</Text>
//         </TouchableOpacity>
//         <TouchableOpacity
//           style={[styles.tab, activeTab === 1 && styles.tabActive]}
//           onPress={() => setActiveTab(1)}
//         >
//           <Ionicons name="settings" size={20} color={activeTab === 1 ? "#0C1A22" : "#94A3B8"} />
//           <Text style={[styles.tabText, activeTab === 1 && styles.tabTextActive]}>Setup</Text>
//         </TouchableOpacity>
//       </View>

//       {loading ? (
//         <View style={styles.center}>
//           <ActivityIndicator size="large" color="#0C1A22" />
//         </View>
//       ) : (
//         <ScrollView
//           refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadTimetableData(); }} />}
//           showsVerticalScrollIndicator={false}
//         >
//           {activeTab === 0 ? renderTimetableTab() : renderSetupTab()}
//         </ScrollView>
//       )}

//       {/* Class Selector Modal */}
//       <ClassSelectorModal
//         visible={classModalVisible}
//         classes={classes}
//         selectedId={selectedClassId}
//         onSelect={(id) => setSelectedClassId(id)}
//         onClose={() => setClassModalVisible(false)}
//       />

//       {/* Confirmation modal */}
//       <Modal visible={confirmOpen} transparent animationType="fade">
//         <View style={styles.confirmOverlay}>
//           <View style={styles.confirmBox}>
//             <Text style={styles.confirmTitle}>{confirmConfig.title}</Text>
//             <Text style={styles.confirmMessage}>{confirmConfig.message}</Text>
//             <View style={styles.confirmActions}>
//               <TouchableOpacity onPress={() => setConfirmOpen(false)}>
//                 <Text style={styles.confirmCancel}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 onPress={() => {
//                   setConfirmOpen(false);
//                   if (confirmConfig.action) confirmConfig.action();
//                 }}
//               >
//                 <Text style={styles.confirmConfirm}>Confirm</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* Setup confirm dialog */}
//       <Modal visible={setupConfirmOpen} transparent animationType="fade">
//         <View style={styles.confirmOverlay}>
//           <View style={styles.confirmBox}>
//             <Text style={styles.confirmTitle}>Replace existing schedule?</Text>
//             <Text style={styles.confirmMessage}>
//               This will delete the current schedule and all timetable entries. Cannot be undone.
//             </Text>
//             <View style={styles.confirmActions}>
//               <TouchableOpacity onPress={() => setSetupConfirmOpen(false)}>
//                 <Text style={styles.confirmCancel}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity onPress={saveDaySchedule}>
//                 <Text style={[styles.confirmConfirm, { color: "#C0381A" }]}>Yes, Replace</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* Edit requirement modal */}
//       <Modal visible={reqEditOpen} transparent animationType="slide">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>Edit Requirement</Text>
//             <Text style={styles.modalSubtitle}>{editingReq?.subject_name}</Text>
//             <View style={styles.reqEditField}>
//               <Text style={styles.reqEditLabel}>Lectures per week</Text>
//               <TextInput
//                 style={styles.reqEditInput}
//                 value={reqForm.lectures_per_week}
//                 onChangeText={(v) => setReqForm({ ...reqForm, lectures_per_week: v })}
//                 keyboardType="numeric"
//               />
//             </View>
//             <View style={styles.reqEditField}>
//               <Text style={styles.reqEditLabel}>Minimum per day</Text>
//               <TextInput
//                 style={styles.reqEditInput}
//                 value={reqForm.minimum_per_day}
//                 onChangeText={(v) => setReqForm({ ...reqForm, minimum_per_day: v })}
//                 keyboardType="numeric"
//               />
//             </View>
//             <View style={styles.modalActions}>
//               <TouchableOpacity style={styles.cancelBtn} onPress={() => setReqEditOpen(false)}>
//                 <Text style={styles.cancelBtnText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={styles.saveBtn}
//                 onPress={async () => {
//                   try {
//                     await api.post("/requirements", {
//                       class_id: selectedClassId,
//                       subject_id: editingReq.subject_id,
//                       lectures_per_week: parseInt(reqForm.lectures_per_week, 10) || 1,
//                       minimum_per_day: parseInt(reqForm.minimum_per_day, 10) || 0,
//                     });
//                     await fetchRequirements();
//                     setReqEditOpen(false);
//                     Alert.alert("Success", "Requirement updated");
//                   } catch (e) {
//                     Alert.alert("Error", e.message || "Failed");
//                   }
//                 }}
//               >
//                 <Text style={styles.saveBtnText}>Save</Text>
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
//   container: { flex: 1, backgroundColor: "#f4f7fb" },
//   center: { flex: 1, justifyContent: "center", alignItems: "center" },

//   // Header
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#0C1A22",
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     borderBottomWidth: 3,
//     borderBottomColor: "#F5D800",
//   },
//   backBtn: { padding: 4 },
//   headerCenter: { flex: 1, marginLeft: 12 },
//   headerTitle: { color: "#fff", fontSize: 18, fontWeight: "700" },
//   headerSub: { color: "#A8DBEE", fontSize: 11, marginTop: 1 },

//   // Tabs
//   tabBar: {
//     flexDirection: "row",
//     backgroundColor: "#fff",
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   tab: {
//     flex: 1,
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     paddingVertical: 12,
//     gap: 6,
//   },
//   tabActive: { borderBottomWidth: 3, borderBottomColor: "#F5D800" },
//   tabText: { fontSize: 14, fontWeight: "600", color: "#94A3B8" },
//   tabTextActive: { color: "#0C1A22" },

//   tabContainer: { padding: 12 },

//   // Toolbar
//   toolbar: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     marginBottom: 10,
//     flexWrap: "wrap",
//     gap: 8,
//   },
//   classSelector: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     gap: 6,
//     maxWidth: width * 0.42,
//   },
//   classSelectorText: { fontSize: 14, fontWeight: "600", color: "#0C1A22", flexShrink: 1 },
//   toolbarActions: { flexDirection: "row", alignItems: "center", gap: 6 },
//   fillChip: {
//     backgroundColor: "#E0F4FB",
//     paddingHorizontal: 8,
//     paddingVertical: 5,
//     borderRadius: 12,
//   },
//   fillChipText: { fontSize: 11, fontWeight: "700", color: "#1B3A50" },
//   autoGenBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#0C1A22",
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     borderRadius: 6,
//     gap: 4,
//   },
//   autoGenText: { color: "#fff", fontWeight: "600", fontSize: 12 },
//   clearBtnToolbar: { padding: 4 },

//   scheduleChips: { flexDirection: "row", marginBottom: 8 },
//   chip: {
//     backgroundColor: "#E0F4FB",
//     paddingHorizontal: 10,
//     paddingVertical: 5,
//     borderRadius: 12,
//     marginRight: 6,
//   },
//   goldChip: { backgroundColor: "rgba(245,216,0,0.14)" },
//   chipText: { fontSize: 10.5, fontWeight: "600", color: "#0C1A22" },

//   scrollHint: {
//     fontSize: 10.5,
//     color: "#94A3B8",
//     marginBottom: 4,
//     fontStyle: "italic",
//   },

//   // Grid
//   gridScroll: { flexGrow: 0, flexShrink: 0, alignSelf: "flex-start" },
//   gridScrollContent: { alignItems: "flex-start" },
//   gridContainer: {
//     borderWidth: 1,
//     borderColor: "#C2E8F2",
//     borderRadius: 10,
//     overflow: "hidden",
//     backgroundColor: "#fff",
//     alignSelf: "flex-start",
//   },
//   gridRow: {
//     flexDirection: "row",
//     borderBottomWidth: 1,
//     borderBottomColor: "#E4F1F6",
//     alignItems: "stretch",
//     height: undefined,
//   },
//   headerRow: { backgroundColor: "#0C1A22" },
//   timeRow: { backgroundColor: "#E6F5FB", borderBottomColor: "#C2E8F2" },
//   evenRow: { backgroundColor: "#fff" },
//   oddRow: { backgroundColor: "#F7FBFD" },
//   gridCell: {
//     paddingVertical: 6,
//     paddingHorizontal: 3,
//     justifyContent: "center",
//     alignItems: "center",
//     width: CELL_WIDTH,
//     borderRightWidth: 1,
//     borderRightColor: "#E4F1F6",
//   },
//   dayHeader: { width: DAY_COL_WIDTH, backgroundColor: "#0C1A22", borderRightColor: "#1B3A50" },
//   headerText: { color: "#fff", fontSize: 12, fontWeight: "700" },
//   headerTextBreak: { color: "#F5D800" },
//   periodHeader: { backgroundColor: "#0C1A22", borderRightColor: "#1B3A50" },
//   periodHeaderBreak: { backgroundColor: "#1B3A50" },
//   timeRowDayCell: { backgroundColor: "#E6F5FB" },
//   timeRowLabel: { fontSize: 10, fontWeight: "700", color: "#3A6A80" },
//   timeCell: { backgroundColor: "#E6F5FB", borderRightColor: "#C2E8F2" },
//   timeText: { fontSize: 9.5, color: "#3A6A80", fontWeight: "600" },
//   breakLabelSmall: { fontSize: 7.5, fontWeight: "800", color: "#C9A800", marginTop: 1 },
//   dayCell: { width: DAY_COL_WIDTH },
//   satDay: { backgroundColor: "rgba(245,216,0,0.08)" },
//   dayText: { fontSize: 12.5, fontWeight: "700", color: "#0C1A22" },
//   satText: { color: "#C9A800" },
//   satShort: { fontSize: 8.5, fontWeight: "600", color: "#C9A800" },
//   emptyCellLarge: { height: CELL_MIN_HEIGHT, paddingVertical: 8, borderRightWidth: 0 },
//   emptyTextLarge: { fontSize: 12, color: "#94A3B8", fontStyle: "italic" },

//   // Break cell
//   breakCell: {
//     width: CELL_WIDTH,
//     height: CELL_MIN_HEIGHT,
//     paddingVertical: 6,
//     paddingHorizontal: 4,
//     justifyContent: "center",
//     alignItems: "center",
//     borderRightWidth: 1,
//     borderRightColor: "#E4F1F6",
//   },
//   breakCellInner: {
//     flex: 1,
//     backgroundColor: "rgba(245,216,0,0.14)",
//     borderWidth: 1.5,
//     borderColor: "#E0C200",
//     borderRadius: 10,
//     paddingVertical: 6,
//     paddingHorizontal: 4,
//     alignItems: "center",
//     justifyContent: "center",
//     width: "100%",
//   },
//   breakEmoji: { fontSize: 14 },
//   breakLabel: { fontSize: 9, fontWeight: "800", color: "#8A7300", marginTop: 1 },
//   breakTime: { fontSize: 7.5, color: "#8A7300", marginTop: 1 },

//   // Lecture cell
//   lectureCell: {
//     width: CELL_WIDTH,
//     height: CELL_MIN_HEIGHT,
//     paddingVertical: 5,
//     paddingHorizontal: 4,
//     justifyContent: "center",
//     alignItems: "center",
//     borderRightWidth: 1,
//     borderRightColor: "#E4F1F6",
//   },
//   lecturePill: {
//     flex: 1,
//     width: "100%",
//     borderRadius: 10,
//     borderWidth: 1.5,
//     paddingVertical: 5,
//     paddingHorizontal: 6,
//     justifyContent: "center",
//     position: "relative",
//   },
//   lecturePillContent: { width: "100%" },
//   lectureEntry: { alignItems: "center", paddingVertical: 1 },
//   lectureEntryDivider: {
//     borderTopWidth: 1,
//     borderTopColor: "rgba(12,26,34,0.12)",
//     marginTop: 2,
//     paddingTop: 3,
//   },
//   lectureSubject: { fontSize: 10.5, fontWeight: "700", textAlign: "center" },
//   lectureTeacher: { fontSize: 8, opacity: 0.75, textAlign: "center", marginTop: 1 },
//   clearBtn: {
//     position: "absolute",
//     top: -7,
//     right: -7,
//     backgroundColor: "#fff",
//     borderRadius: 9,
//   },
//   emptyLecturePill: {
//     flex: 1,
//     width: "100%",
//     borderRadius: 10,
//     borderWidth: 1.5,
//     borderStyle: "dashed",
//     borderColor: "#D7E6ED",
//     backgroundColor: "#F7FBFD",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   plusSign: { fontSize: 18, color: "#B9D4E0" },

//   emptyCell: {
//     width: CELL_WIDTH,
//     height: CELL_MIN_HEIGHT,
//     paddingVertical: 6,
//     paddingHorizontal: 4,
//     justifyContent: "center",
//     alignItems: "center",
//     borderRightWidth: 1,
//     borderRightColor: "#E4F1F6",
//     backgroundColor: "#FAFCFD",
//   },
//   emptyText: { fontSize: 14, color: "#d3e2ea" },

//   noSchedule: { padding: 30, alignItems: "center", gap: 8 },
//   noScheduleText: { fontSize: 14, color: "#94A3B8", fontStyle: "italic" },

//   // Weekly summary
//   summaryCard: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 14,
//     marginTop: 14,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   summaryHeaderRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 2 },
//   summaryTitleBar: { width: 4, height: 16, borderRadius: 2, backgroundColor: "#5BB8D4" },
//   summaryTitle: { fontSize: 14.5, fontWeight: "700", color: "#0C1A22", flexShrink: 1 },
//   summarySubtitle: { fontSize: 11.5, color: "#64748B", marginBottom: 10, marginLeft: 12 },
//   summaryChipsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
//   summaryChip: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F7FBFD",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 20,
//     paddingVertical: 4,
//     paddingHorizontal: 6,
//     gap: 5,
//     maxWidth: (width - 24 - 32) / 2 - 4,
//   },
//   summaryChipIcon: {
//     width: 22,
//     height: 22,
//     borderRadius: 11,
//     borderWidth: 1,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   summaryChipLabel: { fontSize: 11, fontWeight: "600", color: "#0C1A22", flexShrink: 1 },
//   summaryChipCount: { fontSize: 10.5, color: "#64748B" },

//   // Class Selector Modal
//   classSelectorModal: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 20,
//     width: width - 32,
//     maxHeight: "80%",
//   },
//   classSelectorHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 12,
//   },
//   classSelectorTitle: { fontSize: 18, fontWeight: "700", color: "#0C1A22" },
//   classSearchContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F1F5F9",
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     marginBottom: 12,
//   },
//   classSearchInput: {
//     flex: 1,
//     fontSize: 14,
//     paddingVertical: 8,
//     color: "#0C1A22",
//   },
//   classSelectorList: { maxHeight: 400 },
//   classSelectorItem: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingVertical: 10,
//     paddingHorizontal: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//   },
//   classSelectorItemActive: {
//     backgroundColor: "rgba(91,184,212,0.08)",
//   },
//   classSelectorItemName: { fontSize: 15, fontWeight: "600", color: "#0C1A22" },
//   classSelectorItemSection: { fontSize: 12, color: "#64748B", marginTop: 1 },
//   classSelectorEmpty: { textAlign: "center", paddingVertical: 20, color: "#94A3B8" },

//   // Modal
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
//     padding: 20,
//     width: width - 32,
//     maxHeight: "80%",
//   },
//   modalTitle: { fontSize: 18, fontWeight: "700", color: "#0C1A22", marginBottom: 12 },
//   modalSubtitle: { fontSize: 14, color: "#64748B", marginBottom: 8 },
//   assignBlock: {
//     marginBottom: 12,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 8,
//     padding: 10,
//   },
//   assignRow: { marginBottom: 6 },
//   assignLabel: { fontSize: 13, fontWeight: "600", color: "#1e293b", marginBottom: 2 },
//   dropdown: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 6,
//     paddingHorizontal: 10,
//     paddingVertical: 8,
//     backgroundColor: "#fff",
//   },
//   disabledDropdown: { opacity: 0.5 },
//   dropdownText: { fontSize: 14, color: "#0C1A22" },
//   removeAssign: { alignSelf: "flex-end", marginTop: 4 },
//   removeText: { color: "#C0381A", fontSize: 12, fontWeight: "600" },
//   addAssign: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     paddingVertical: 8,
//     gap: 4,
//   },
//   addAssignText: { color: "#5BB8D4", fontSize: 14, fontWeight: "600" },
//   modalActions: { flexDirection: "row", justifyContent: "flex-end", gap: 12, marginTop: 12 },
//   cancelBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 6, backgroundColor: "#F1F5F9" },
//   cancelBtnText: { color: "#475569", fontWeight: "600" },
//   saveBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 6, backgroundColor: "#0C1A22" },
//   saveBtnText: { color: "#fff", fontWeight: "600" },

//   // Setup
//   setupContainer: { padding: 12 },
//   setupCard: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   setupHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12, flexWrap: "wrap" },
//   setupTitle: { fontSize: 16, fontWeight: "700", color: "#0C1A22", flex: 1 },
//   setupCounts: { flexDirection: "row", gap: 6 },
//   countChip: { backgroundColor: "#E0F4FB", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 },
//   breakChip: { backgroundColor: "rgba(245,216,0,0.12)" },
//   countText: { fontSize: 10, fontWeight: "600" },

//   dayTypeTabs: { flexDirection: "row", gap: 6, marginBottom: 12 },
//   dayTypeTab: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: "#F1F5F9" },
//   dayTypeActive: { backgroundColor: "#0C1A22" },
//   dayTypeText: { fontSize: 12, fontWeight: "600", color: "#475569" },
//   dayTypeTextActive: { color: "#fff" },

//   setupAlert: { backgroundColor: "#FFF3CD", padding: 8, borderRadius: 6, marginBottom: 10 },
//   setupAlertText: { fontSize: 12, color: "#856404" },

//   schoolTimes: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
//   timeInput: { flex: 1, borderWidth: 1, borderColor: "#CBD5E1", borderRadius: 6, padding: 8 },
//   timeInputLabel: { fontSize: 10, color: "#64748B" },
//   timeInputValue: { fontSize: 14, fontWeight: "600", color: "#0C1A22" },

//   setupSlotRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 8,
//     paddingVertical: 6,
//     paddingHorizontal: 4,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//     flexWrap: "wrap",
//   },
//   breakSlotRow: { backgroundColor: "rgba(245,216,0,0.04)" },
//   slotBadge: {
//     width: 28,
//     height: 28,
//     borderRadius: 14,
//     backgroundColor: "#E0F4FB",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   slotBadgeText: { fontSize: 12, fontWeight: "700" },
//   slotTypeChip: { backgroundColor: "#E0F4FB", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, fontSize: 10 },
//   timePickers: { flexDirection: "row", alignItems: "center", gap: 4, flex: 1, minWidth: 120 },
//   timePickerBtn: { paddingHorizontal: 6, paddingVertical: 2, borderWidth: 1, borderColor: "#CBD5E1", borderRadius: 4 },
//   timePickerText: { fontSize: 12, color: "#0C1A22" },
//   timeSeparator: { fontSize: 12, color: "#94A3B8" },
//   toggleBtn: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, backgroundColor: "#F1F5F9" },
//   toggleText: { fontSize: 10, fontWeight: "600", color: "#1B3A50" },
//   removeSlotBtn: { padding: 4 },

//   noSlots: { paddingVertical: 16, alignItems: "center" },
//   noSlotsText: { fontSize: 12, color: "#94A3B8" },

//   addButtons: { flexDirection: "row", gap: 8, marginVertical: 10, flexWrap: "wrap" },
//   addLectureBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#0C1A22",
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 6,
//     gap: 4,
//   },
//   addBreakBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#C9A800",
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 6,
//     gap: 4,
//   },
//   addBtnText: { color: "#fff", fontWeight: "600", fontSize: 12 },

//   saveSetupBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     backgroundColor: "#0C1A22",
//     paddingVertical: 10,
//     borderRadius: 8,
//     gap: 6,
//     marginTop: 8,
//   },
//   saveSetupText: { color: "#fff", fontWeight: "700", fontSize: 14 },

//   requirementsCard: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     marginBottom: 16,
//   },
//   reqHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10, flexWrap: "wrap" },
//   reqTitle: { fontSize: 16, fontWeight: "700", color: "#0C1A22", flex: 1 },
//   reqLimit: { flexDirection: "row", alignItems: "center", gap: 4 },
//   reqLimitLabel: { fontSize: 12, color: "#64748B" },
//   reqLimitInput: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 4,
//     paddingHorizontal: 6,
//     paddingVertical: 2,
//     width: 60,
//     fontSize: 12,
//     textAlign: "center",
//   },

//   usageBar: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
//   usageLabel: { fontSize: 12, color: "#64748B" },
//   usagePct: { fontSize: 12, fontWeight: "600", color: "#0C1A22" },
//   barTrack: { height: 6, backgroundColor: "#E2E8F0", borderRadius: 3, overflow: "hidden", marginBottom: 8 },
//   barFill: { height: "100%", borderRadius: 3 },

//   reqItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     paddingVertical: 6,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//   },
//   reqSubject: { fontSize: 14, fontWeight: "600", color: "#0C1A22" },
//   reqDetail: { fontSize: 11, color: "#64748B" },
//   reqActions: { flexDirection: "row", gap: 8 },
//   reqEdit: { padding: 4 },
//   reqDelete: { padding: 4 },
//   noReqs: { textAlign: "center", fontSize: 12, color: "#94A3B8", paddingVertical: 12 },

//   // Confirm
//   confirmOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 20,
//   },
//   confirmBox: { backgroundColor: "#fff", borderRadius: 16, padding: 24, width: width - 40 },
//   confirmTitle: { fontSize: 18, fontWeight: "700", color: "#0C1A22", marginBottom: 8 },
//   confirmMessage: { fontSize: 14, color: "#475569", marginBottom: 16 },
//   confirmActions: { flexDirection: "row", justifyContent: "flex-end", gap: 16 },
//   confirmCancel: { fontSize: 16, color: "#64748B", fontWeight: "600" },
//   confirmConfirm: { fontSize: 16, color: "#0C1A22", fontWeight: "600" },

//   // Edit requirement modal fields
//   reqEditField: { marginBottom: 12 },
//   reqEditLabel: { fontSize: 14, fontWeight: "600", color: "#1e293b", marginBottom: 4 },
//   reqEditInput: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 6,
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     fontSize: 14,
//     backgroundColor: "#fff",
//     color: "#0C1A22",
//   },
// });


// =========================/new Test updated code /======


// screens/AddTimeTableScreen.js
import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  ActivityIndicator,
  RefreshControl,
  TextInput,
  FlatList,
  Dimensions,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { API_URL } from "@env";
import AddTeacherModal from "./AddTeacherModal";
import EditTeacherModal from "./EditTeacherModal";

const { width } = Dimensions.get("window");

// ─── Constants ──────────────────────────────────────────────
const DAY_LABELS = { 1: "Mon", 2: "Tue", 3: "Wed", 4: "Thu", 5: "Fri", 6: "Sat" };
const SCHOOL_DAYS = [1, 2, 3, 4, 5, 6];
const DAY_TYPES = [
  { key: "mon_wed", label: "Mon–Wed" },
  { key: "thu_fri", label: "Thu–Fri" },
  { key: "saturday", label: "Saturday" },
];

const DAY_COL_WIDTH = 54;
const CELL_WIDTH = 92;
const CELL_MIN_HEIGHT = 62;

const fmtTime = (t) => {
  if (!t) return "";
  const [h, m] = t.split(":");
  const hr = parseInt(h);
  return `${hr > 12 ? hr - 12 : hr}:${m}${hr >= 12 ? "pm" : "am"}`;
};

const formatClassLabel = (cls) =>
  `${cls.class_name}${cls.section ? ` — ${cls.section}` : ""}`;

// ─── API Helpers ─────────────────────────────────────────────
const api = {
  get: (path) => fetch(`${API_URL}/timetable${path}`).then((r) => r.json()),
  post: async (path, body) => {
    const r = await fetch(`${API_URL}/timetable${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!r.ok) throw new Error((await r.json()).error || "Request failed");
    return r.json();
  },
  put: async (path, body) => {
    const r = await fetch(`${API_URL}/timetable${path}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!r.ok) throw new Error((await r.json()).error || "Request failed");
    return r.json();
  },
  delete: async (path) => {
    const r = await fetch(`${API_URL}/timetable${path}`, { method: "DELETE" });
    if (!r.ok) throw new Error((await r.json()).error || "Delete failed");
    return r.json();
  },
};

// ─── Subcomponents ──────────────────────────────────────────

const BreakCell = ({ slot, fmtTime }) => (
  <View style={styles.breakCell}>
    <View style={styles.breakCellInner}>
      <Text style={styles.breakEmoji}>☕</Text>
      <Text style={styles.breakLabel}>BREAK</Text>
      <Text style={styles.breakTime} numberOfLines={1} adjustsFontSizeToFit>
        {fmtTime(slot.start_time)}–{fmtTime(slot.end_time)}
      </Text>
    </View>
  </View>
);

const EmptyCell = () => (
  <View style={styles.emptyCell}>
    <Text style={styles.emptyText}>—</Text>
  </View>
);

const LectureCell = ({ entries, onPress, onClear, getSubjectColor }) => {
  const list = Array.isArray(entries) ? entries : entries ? [entries] : [];
  const hasEntry = list.length > 0;
  const color = hasEntry ? getSubjectColor(list[0].subject_id) : null;

  return (
    <TouchableOpacity
      style={styles.lectureCell}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {hasEntry ? (
        <View
          style={[
            styles.lecturePill,
            { backgroundColor: color.bg, borderColor: color.border },
          ]}
        >
          <View style={styles.lecturePillContent}>
            {list.map((entry, idx) => {
              const eColor = getSubjectColor(entry.subject_id);
              return (
                <View
                  key={entry.time_table_id || idx}
                  style={[
                    styles.lectureEntry,
                    idx > 0 && styles.lectureEntryDivider,
                  ]}
                >
                  <Text
                    style={[styles.lectureSubject, { color: eColor.text }]}
                    numberOfLines={2}
                  >
                    {entry.subject_name}
                  </Text>
                  <Text
                    style={[styles.lectureTeacher, { color: eColor.text }]}
                    numberOfLines={1}
                  >
                    {entry.teacher_name}
                  </Text>
                </View>
              );
            })}
          </View>
          <TouchableOpacity
            style={styles.clearBtn}
            onPress={onClear}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Ionicons name="close-circle" size={16} color="#e53935" />
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.emptyLecturePill}>
          <Text style={styles.plusSign}>+</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

// ─── Class Selector Modal ──────────────────────────────────
const ClassSelectorModal = ({ visible, classes, selectedId, onSelect, onClose }) => {
  const [search, setSearch] = useState("");

  const filtered = search.trim()
    ? classes.filter(c =>
      c.class_name.toLowerCase().includes(search.toLowerCase()) ||
      (c.section && c.section.toLowerCase().includes(search.toLowerCase()))
    )
    : classes;

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.classSelectorModal}>
          <View style={styles.classSelectorHeader}>
            <Text style={styles.classSelectorTitle}>Select Class</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#64748B" />
            </TouchableOpacity>
          </View>
          <View style={styles.classSearchContainer}>
            <Ionicons name="search" size={18} color="#94A3B8" />
            <TextInput
              style={styles.classSearchInput}
              placeholder="Search classes..."
              value={search}
              onChangeText={setSearch}
              placeholderTextColor="#94A3B8"
            />
          </View>
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.class_id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.classSelectorItem,
                  selectedId === item.class_id && styles.classSelectorItemActive,
                ]}
                onPress={() => {
                  onSelect(item.class_id);
                  onClose();
                }}
              >
                <View>
                  <Text style={styles.classSelectorItemName}>{item.class_name}</Text>
                  {item.section && (
                    <Text style={styles.classSelectorItemSection}>Section {item.section}</Text>
                  )}
                </View>
                {selectedId === item.class_id && (
                  <Ionicons name="checkmark" size={20} color="#0C1A22" />
                )}
              </TouchableOpacity>
            )}
            ListEmptyComponent={
              <Text style={styles.classSelectorEmpty}>No classes found</Text>
            }
            style={styles.classSelectorList}
          />
        </View>
      </View>
    </Modal>
  );
};

// ─── Weekly Summary ─────────────────────────────────────────
const WeeklySummary = ({ timetable, requirementMap, getSubjectColor, selectedClass }) => {
  const summary = useMemo(() => {
    const counts = {};
    timetable.forEach((e) => {
      if (!e.subject_id) return;
      if (!counts[e.subject_id]) {
        counts[e.subject_id] = { subject_id: e.subject_id, subject_name: e.subject_name, placed: 0 };
      }
      counts[e.subject_id].placed += 1;
    });
    return Object.values(counts).sort((a, b) => a.subject_name.localeCompare(b.subject_name));
  }, [timetable]);

  if (!summary.length) return null;

  const totalLectures = summary.reduce((s, r) => s + r.placed, 0);

  return (
    <View style={styles.summaryCard}>
      <View style={styles.summaryHeaderRow}>
        <View style={styles.summaryTitleBar} />
        <Text style={styles.summaryTitle}>
          Weekly Lecture Count{selectedClass ? ` — ${formatClassLabel(selectedClass)}` : ""}
        </Text>
      </View>
      <Text style={styles.summarySubtitle}>
        {totalLectures} lecture{totalLectures === 1 ? "" : "s"} scheduled
        {selectedClass ? ` for ${formatClassLabel(selectedClass)}` : ""}
      </Text>
      <View style={styles.summaryChipsWrap}>
        {summary.map((row) => {
          const color = getSubjectColor(row.subject_id);
          const required = requirementMap[row.subject_id]?.lectures_per_week;
          return (
            <View key={row.subject_id} style={styles.summaryChip}>
              <View style={[styles.summaryChipIcon, { backgroundColor: color.bg, borderColor: color.border }]}>
                <Ionicons name="book" size={14} color={color.border} />
              </View>
              <Text style={styles.summaryChipLabel} numberOfLines={1}>
                {row.subject_name}
              </Text>
              <Text style={styles.summaryChipCount}>
                ({row.placed}{required ? `/${required}` : ""})
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

// ─── Main Component ────────────────────────────────────────
export default function AddTimeTableScreen({ navigation, route }) {
  const schoolId = route.params?.schoolId || "1";
  const activeSchoolDays = schoolId == "1" ? [1, 2, 3, 4, 5] : SCHOOL_DAYS;
  const activeDayTypes = schoolId == "1" ? [{ key: "mon_fri", label: "Mon–Fri" }] : DAY_TYPES;

  // ─── State ──────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [classModalVisible, setClassModalVisible] = useState(false);

  // Classes
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState("");

  // Subjects & Teachers
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);

  // Schedules
  const [weekdaySchedule, setWeekdaySchedule] = useState(null);
  const [thuFriSchedule, setThuFriSchedule] = useState(null);
  const [saturdaySchedule, setSaturdaySchedule] = useState(null);

  // Timetable entries
  const [timetable, setTimetable] = useState([]);
  const [tscList, setTscList] = useState([]);
  const [requirements, setRequirements] = useState([]);
  const [lectureLimits, setLectureLimits] = useState(0);

  // Edit slot modal
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editDay, setEditDay] = useState(null);
  const [editSlot, setEditSlot] = useState(null);
  const [editAssignments, setEditAssignments] = useState([]);
  const [editOriginalEntries, setEditOriginalEntries] = useState([]);

  // Setup dialogs
  const [dayType, setDayType] = useState(schoolId == "1" ? "mon_fri" : "mon_wed");
  const [slots, setSlots] = useState([]);
  const [schoolStart, setSchoolStart] = useState("09:00");
  const [schoolEnd, setSchoolEnd] = useState("14:50");
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [setupConfirmOpen, setSetupConfirmOpen] = useState(false);
  const [setupExisting, setSetupExisting] = useState(null);

  // Requirements dialog
  const [reqEditOpen, setReqEditOpen] = useState(false);
  const [editingReq, setEditingReq] = useState(null);
  const [reqForm, setReqForm] = useState({ lectures_per_week: "", minimum_per_day: "" });

  // Confirmation dialog
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState({ title: "", message: "", action: null });

  // Add Teacher dialog
  const [isAddTeacherModalVisible, setIsAddTeacherModalVisible] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState(null);

  // ─── Fetch Data ──────────────────────────────────────────
  const fetchClasses = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/classes?school_id=${schoolId}`);
      const data = await res.json();
      const flat = [];
      for (const cls of data) {
        const sections = cls.sections || [];
        if (sections.length) {
          for (const sec of sections) {
            flat.push({
              class_id: `${cls.class_id}_${sec.section_id}`,
              raw_class_id: cls.class_id,
              section_id: sec.section_id,
              class_name: cls.class_name || cls.name,
              section: sec.name,
            });
          }
        } else {
          flat.push({
            class_id: cls.class_id,
            raw_class_id: cls.class_id,
            section_id: null,
            class_name: cls.class_name || cls.name,
            section: null,
          });
        }
      }
      setClasses(flat);
      if (flat.length && !selectedClassId) {
        setSelectedClassId(flat[0].class_id);
      }
      return flat;
    } catch (e) {
      Alert.alert("Error", "Failed to load classes.");
      return [];
    }
  }, [schoolId]);

  const fetchSubjects = useCallback(async () => {
    try {
      const data = await api.get("/subjects");
      setSubjects(data);
      return data;
    } catch (e) {
      Alert.alert("Error", "Failed to load subjects.");
      return [];
    }
  }, []);

  const fetchTeachers = useCallback(async () => {
    try {
      const data = await api.get(`/teachers${schoolId ? `?school_id=${schoolId}` : ""}`);
      setTeachers(data);
      return data;
    } catch (e) {
      Alert.alert("Error", "Failed to load teachers.");
      return [];
    }
  }, [schoolId]);

  const fetchSchedules = useCallback(async () => {
    try {
      const query = new URLSearchParams();
      if (schoolId) query.append("school_id", schoolId);
      const rawClassId = classes.find((c) => c.class_id === selectedClassId)?.raw_class_id;
      if (rawClassId) query.append("class_id", rawClassId);
      const data = await api.get(`/day-schedule?${query.toString()}`);
      const all = Array.isArray(data) ? data : [];
      const monWed = all.find((s) => s.day_type === "mon_wed") || null;
      const thuFri = all.find((s) => s.day_type === "thu_fri") || null;
      const sat = all.find((s) => s.day_type === "saturday") || null;
      setWeekdaySchedule(monWed);
      setThuFriSchedule(thuFri);
      setSaturdaySchedule(sat);
      return { monWed, thuFri, sat };
    } catch (e) {
      return { monWed: null, thuFri: null, sat: null };
    }
  }, [schoolId, selectedClassId, classes]);

  const fetchTimetableEntries = useCallback(async () => {
    if (!selectedClassId) { setTimetable([]); return []; }
    try {
      const data = await api.get(`?class_id=${selectedClassId}`);
      const entries = data?.entries ?? (Array.isArray(data) ? data : []);
      setTimetable(entries);
      return entries;
    } catch (e) {
      return [];
    }
  }, [selectedClassId]);

  const fetchTscList = useCallback(async () => {
    if (!selectedClassId) { setTscList([]); return []; }
    try {
      const cls = classes.find((c) => c.class_id === selectedClassId);
      let url = `/teacher-subject-class?class_id=${cls?.raw_class_id || selectedClassId}`;
      if (cls?.section_id) url += `&section_id=${cls.section_id}`;
      const data = await api.get(url);
      setTscList(data || []);
      return data || [];
    } catch (e) {
      return [];
    }
  }, [selectedClassId, classes]);

  const fetchRequirements = useCallback(async () => {
    if (!selectedClassId) { setRequirements([]); return []; }
    try {
      const cls = classes.find((c) => c.class_id === selectedClassId);
      let url = `/requirements?class_id=${cls?.raw_class_id || selectedClassId}`;
      if (cls?.section_id) url += `&section_id=${cls.section_id}`;

      const data = await api.get(url);
      setRequirements(data || []);
      return data || [];
    } catch (e) {
      return [];
    }
  }, [selectedClassId, classes]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      await Promise.all([fetchClasses(), fetchSubjects(), fetchTeachers()]);
    } catch (e) {
      Alert.alert("Error", "Failed to load initial data");
    } finally {
      setLoading(false);
    }
  }, [fetchClasses, fetchSubjects, fetchTeachers]);

  const loadTimetableData = useCallback(async () => {
    if (!selectedClassId) return;
    setLoading(true);
    try {
      await Promise.all([
        fetchTimetableEntries(),
        fetchTscList(),
        fetchRequirements(),
        fetchSchedules(),
      ]);
    } catch (e) {
      Alert.alert("Error", "Failed to load timetable data");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedClassId, fetchTimetableEntries, fetchTscList, fetchRequirements, fetchSchedules]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (selectedClassId) loadTimetableData();
  }, [selectedClassId, loadTimetableData]);

  // ─── Derived ──────────────────────────────────────────────
  const selectedClass = useMemo(
    () => classes.find((c) => c.class_id === selectedClassId),
    [classes, selectedClassId]
  );

  const getSlotsForDay = useCallback(
    (day) => {
      let sched;
      if (day === 6) sched = saturdaySchedule;
      else if (day >= 4) sched = thuFriSchedule || weekdaySchedule;
      else sched = weekdaySchedule;
      return sched?.slots || [];
    },
    [weekdaySchedule, thuFriSchedule, saturdaySchedule]
  );

  const weekdayAllSlots = weekdaySchedule?.slots || [];
  const saturdayAllSlots = saturdaySchedule?.slots || [];
  const maxColumnCount = Math.max(weekdayAllSlots.length, saturdayAllSlots.length);

  const lectureSlotNumberMap = useMemo(() => {
    const map = {};
    weekdayAllSlots
      .filter((s) => s.slot_type === "lecture")
      .forEach((slot, idx) => {
        map[slot.time_slot_id] = idx + 1;
      });
    return map;
  }, [weekdayAllSlots]);

  const ttMap = useMemo(() => {
    const m = {};
    timetable.forEach((e) => {
      const key = `${String(e.day_of_week).trim()}-${String(e.time_slot_id).trim()}`;
      if (!m[key]) m[key] = [];
      m[key].push(e);
    });
    return m;
  }, [timetable]);

  const requirementMap = useMemo(
    () => requirements.reduce((acc, r) => ({ ...acc, [r.subject_id]: r }), {}),
    [requirements]
  );

  const totalRequirementHours = useMemo(() => {
    let total = 0;
    const grouped = {};
    requirements.forEach((r) => {
      const name = r.subject_name?.toLowerCase() || "";
      if (name.includes("science") || name.includes("computer")) {
        grouped[name] = Math.max(grouped[name] || 0, Number(r.lectures_per_week || 0));
      } else {
        grouped[r.subject_id] = Number(r.lectures_per_week || 0);
      }
    });
    return Object.values(grouped).reduce((s, v) => s + v, 0);
  }, [requirements]);

  const defaultLectureLimit = useMemo(() => {
    return activeSchoolDays.reduce((acc, day) => acc + getSlotsForDay(day).filter((s) => s.slot_type === "lecture").length, 0);
  }, [activeSchoolDays, getSlotsForDay]);

  const currentLectureLimit = useMemo(() => {
    if (!lectureLimits) return defaultLectureLimit;
    return Math.min(lectureLimits, defaultLectureLimit);
  }, [lectureLimits, defaultLectureLimit]);

  useEffect(() => {
    if (lectureLimits === 0 && defaultLectureLimit > 0) {
      setLectureLimits(defaultLectureLimit);
    }
  }, [defaultLectureLimit]);

  const remainingLectureCapacity = Math.max(0, currentLectureLimit - totalRequirementHours);
  const requirementSetupFulfillment = currentLectureLimit > 0
    ? Math.min(100, Math.round((totalRequirementHours / currentLectureLimit) * 100))
    : 0;

  // ─── Subject Colors ──────────────────────────────────────
  const subjectColorMap = useRef({});
  const colorIdx = useRef(0);
  const SUBJECT_COLORS = [
    { bg: "#E0F4FB", border: "#5BB8D4", text: "#0C1A22" },
    { bg: "#e8f5e9", border: "#2E7D60", text: "#1A4A3A" },
    { bg: "rgba(245,216,0,0.12)", border: "#C9A800", text: "#7A6400" },
    { bg: "#f3e5f5", border: "#6a1b9a", text: "#4a148c" },
    { bg: "#fce4ec", border: "#880e4f", text: "#880e4f" },
    { bg: "#e0f7fa", border: "#006064", text: "#004d40" },
    { bg: "#f9fbe7", border: "#558b2f", text: "#33691e" },
    { bg: "rgba(245,216,0,0.08)", border: "#F5D800", text: "#7A6400" },
    { bg: "#fbe9e7", border: "#C0381A", text: "#C0381A" },
    { bg: "#EDF7FB", border: "#1B3A50", text: "#0C1A22" },
  ];
  const getSubjectColor = useCallback((id) => {
    if (!subjectColorMap.current[id]) {
      subjectColorMap.current[id] = SUBJECT_COLORS[colorIdx.current++ % SUBJECT_COLORS.length];
    }
    return subjectColorMap.current[id];
  }, []);

  // ─── Handlers ─────────────────────────────────────────────
  const openEditModal = (day, slot, entries) => {
    setEditDay(day);
    setEditSlot(slot);
    const originalEntries = Array.isArray(entries) ? entries : entries ? [entries] : [];
    setEditOriginalEntries(originalEntries);
    const initialAssignments = originalEntries.length
      ? originalEntries.map((e) => ({ subject_id: e.subject_id, teacher_id: e.teacher_id }))
      : [{ subject_id: "", teacher_id: "" }];
    setEditAssignments(initialAssignments);
    setEditModalVisible(true);
  };

  const handleSaveSlot = async () => {
    const valid = editAssignments.filter((a) => a.subject_id && a.teacher_id);
    if (valid.length === 0) {
      Alert.alert("Validation", "Select at least one subject and teacher");
      return;
    }
    try {
      await api.post("", {
        class_id: selectedClassId,
        day_of_week: editDay,
        time_slot_id: editSlot.time_slot_id,
        assignments: valid,
      });
      await loadTimetableData();
      setEditModalVisible(false);
      Alert.alert("Success", "Slot updated");
    } catch (e) {
      Alert.alert("Error", e.message || "Failed to save");
    }
  };

  const handleClearCell = (entries) => {
    const list = Array.isArray(entries) ? entries : entries ? [entries] : [];
    if (!list.length) return;
    Alert.alert("Clear Slot", "Clear this slot?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear",
        style: "destructive",
        onPress: async () => {
          try {
            for (const e of list) {
              await api.delete(`/${e.time_table_id}`);
            }
            await loadTimetableData();
            Alert.alert("Success", "Slot cleared");
          } catch (err) {
            Alert.alert("Error", "Failed to clear");
          }
        },
      },
    ]);
  };

  const handleAutoGenerate = () => {
    if (!selectedClassId) {
      Alert.alert("Info", "Select a class first");
      return;
    }
    if (tscList.length === 0) {
      Alert.alert("Info", "Assign teachers first");
      return;
    }
    if (requirementSetupFulfillment < 100) {
      Alert.alert(
        "Setup incomplete",
        `Requirements are only ${requirementSetupFulfillment}% configured. Go to Setup tab.`
      );
      return;
    }
    Alert.alert("Auto Generate", "This will clear existing timetable and generate a new one.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Generate",
        onPress: async () => {
          try {
            const result = await api.post("/generate", { class_id: selectedClassId });
            await loadTimetableData();
            Alert.alert("Success", "Timetable generated");
            if (result?.shortfalls?.length) {
              Alert.alert(
                "Warnings",
                result.shortfalls.map((s) => `${s.subject_name}: ${s.placed}/${s.required}`).join("\n")
              );
            }
          } catch (e) {
            Alert.alert("Error", e.message || "Generation failed");
          }
        },
      },
    ]);
  };

  const handleClearTimetable = () => {
    if (!selectedClassId || !timetable.length) return;
    Alert.alert("Clear Timetable", "Remove all entries for this class?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear",
        style: "destructive",
        onPress: async () => {
          try {
            await api.delete(`?class_id=${selectedClassId}`);
            await loadTimetableData();
            Alert.alert("Success", "Timetable cleared");
          } catch (e) {
            Alert.alert("Error", "Failed to clear");
          }
        },
      },
    ]);
  };

  // ─── Setup Handlers ──────────────────────────────────────
  const loadSetupData = useCallback(async () => {
    try {
      const query = new URLSearchParams();
      if (schoolId) query.append("school_id", schoolId);
      const rawClassId = classes.find((c) => c.class_id === selectedClassId)?.raw_class_id;
      if (rawClassId) query.append("class_id", rawClassId);
      const data = await api.get(`/day-schedule?${query.toString()}`);
      const all = Array.isArray(data) ? data : [];
      let schedule = all.find((s) => s.day_type === dayType) || null;
      if (!schedule && dayType === "mon_fri") {
        schedule = all.find((s) => s.day_type === "mon_wed") || null;
      }
      if (schedule && schedule.slots?.length) {
        setSetupExisting(schedule);
        setSchoolStart(schedule.school_start_time?.slice(0, 5) || "09:00");
        setSchoolEnd(schedule.school_end_time?.slice(0, 5) || "14:50");
        setSlots(schedule.slots.map((s) => ({ ...s, start_time: s.start_time?.slice(0, 5), end_time: s.end_time?.slice(0, 5) })));
      } else {
        setSetupExisting(null);
        setSlots([]);
        setSchoolStart(dayType === "saturday" ? "09:00" : "09:00");
        setSchoolEnd(dayType === "saturday" ? "12:30" : "14:50");
      }
    } catch (e) {
      setSlots([]);
    }
  }, [schoolId, selectedClassId, classes, dayType]);

  useEffect(() => {
    if (activeTab === 1) loadSetupData();
  }, [activeTab, loadSetupData]);

  const updateSlot = (idx, key, val) => {
    setSlots((prev) => {
      const next = [...prev];
      const cur = { ...next[idx] };
      cur[key] = val;
      if (key === "start_time" || key === "end_time") {
        const dur = 45;
        if (key === "start_time" && cur.end_time) {
          const s = cur.start_time.split(":").map(Number);
          const total = s[0] * 60 + s[1] + dur;
          cur.end_time = `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
        }
      }
      next[idx] = cur;
      for (let i = idx + 1; i < next.length; i++) {
        const prevSlot = next[i - 1];
        const curSlot = next[i];
        const dur = curSlot.slot_type === "break" ? 15 : 45;
        const [h, m] = prevSlot.end_time.split(":").map(Number);
        const total = h * 60 + m + dur;
        const end = `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
        curSlot.start_time = prevSlot.end_time;
        curSlot.end_time = end;
      }
      return next;
    });
  };

  const addSlot = (type) => {
    const last = slots[slots.length - 1];
    const start = last ? last.end_time : schoolStart;
    const dur = type === "break" ? 15 : 45;
    const [h, m] = start.split(":").map(Number);
    const total = h * 60 + m + dur;
    const end = `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
    setSlots((prev) => [
      ...prev,
      { slot_order: prev.length + 1, start_time: start, end_time: end, slot_type: type },
    ]);
  };

  const removeSlot = (idx) => {
    setSlots((prev) => prev.filter((_, i) => i !== idx).map((s, i) => ({ ...s, slot_order: i + 1 })));
  };

  const saveDaySchedule = async () => {
    setSetupConfirmOpen(false);
    try {
      const ss = schoolStart.split(":").map(Number);
      const se = schoolEnd.split(":").map(Number);
      if (ss[0] * 60 + ss[1] >= se[0] * 60 + se[1]) throw new Error("End must be after start");
      for (const s of slots) {
        const a = s.start_time.split(":").map(Number);
        const b = s.end_time.split(":").map(Number);
        if (a[0] * 60 + a[1] >= b[0] * 60 + b[1]) throw new Error("Invalid slot times");
        if (a[0] * 60 + a[1] < ss[0] * 60 + ss[1]) throw new Error("Slot before school start");
        if (b[0] * 60 + b[1] > se[0] * 60 + se[1]) throw new Error("Slot after school end");
      }
      const daysToSave = dayType === "mon_fri" ? ["mon_wed", "thu_fri"] : [dayType];
      let classesToSave = [selectedClassId];
      for (const dType of daysToSave) {
        for (const cId of classesToSave) {
          await api.post("/day-schedule", {
            school_start_time: schoolStart,
            school_end_time: schoolEnd,
            day_type: dType,
            school_id: schoolId || null,
            class_id: cId,
            slots: slots.map((s, i) => ({
              slot_order: i + 1,
              start_time: s.start_time,
              end_time: s.end_time,
              slot_type: s.slot_type,
            })),
          });
        }
      }
      Alert.alert("Success", "Schedule saved");
      loadSetupData();
      loadTimetableData();
    } catch (e) {
      Alert.alert("Error", e.message || "Failed to save");
    }
  };

  const handleTeacherAdd = async (assignments) => {
    try {
      const cls = classes.find((c) => c.class_id === selectedClassId);
      const rawClassId = cls?.raw_class_id || selectedClassId;
      const secId = cls?.section_id || null;

      const teacherMap = {};
      for (const entry of assignments) {
        if (!teacherMap[entry.teacher_id]) teacherMap[entry.teacher_id] = [];
        const tObj = teachers.find((t) => t.teacher_id === entry.teacher_id);
        const existingBase = tObj?.assignments || [];
        teacherMap[entry.teacher_id] = [
          ...existingBase.filter(a => !(a.class_id === selectedClassId && a.section_id === secId)),
          {
            class_id: selectedClassId,
            section_id: secId,
            role: entry.role,
            subject_ids: entry.subjects.map(s => s.subject_id)
          },
        ];
      }
      for (const [teacherId, assignmentsList] of Object.entries(teacherMap)) {
        await api.put(`/teachers/${teacherId}`, { assignments: assignmentsList });
      }
      for (const entry of assignments) {
        for (const subj of entry.subjects) {
          const reqPayload = {
            class_id: selectedClassId,
            section_id: secId,
            subject_id: subj.subject_id,
            lectures_per_week: subj.lectures_per_week,
            minimum_per_day: subj.minimum_per_day,
          };
          console.log("[handleTeacherAdd] POST /requirements Payload:", reqPayload);
          try {
            await api.post("/requirements", reqPayload);
            console.log("[handleTeacherAdd] POST /requirements Success");
          } catch (reqErr) {
            console.error("[handleTeacherAdd] POST /requirements Error:", reqErr);
          }
        }
      }
      await fetchTeachers();
      await fetchTscList();
      await fetchRequirements();
      setIsAddTeacherModalVisible(false);
      Alert.alert("Success", `${assignments.length} Assistant Teacher(s) assigned`);
    } catch (e) {
      Alert.alert("Error", e.message || "Failed to assign assistant teachers");
    }
  };

  // ─── Render ──────────────────────────────────────────────
  const handleTeacherEdit = (teacherId) => {
    const fullTeacher = teachers.find(ft => Number(ft.teacher_id) === Number(teacherId)) || { teacher_id: teacherId, teacher_name: "" };
    setEditingTeacher(fullTeacher);
  };

  const handleTeacherEditSave = async (form) => {
    try {
      const cls = classes.find((c) => c.class_id === selectedClassId);
      const rawClassId = cls?.raw_class_id || selectedClassId;
      const secId = cls?.section_id || null;

      const fullTeacher = teachers.find((ft) => Number(ft.teacher_id) === Number(form.teacher_id));
      const existingBase = fullTeacher?.assignments || [];
      const updatedAssignments = [
        ...existingBase.filter(a => !(a.class_id === selectedClassId && a.section_id === secId)),
        {
          class_id: selectedClassId,
          section_id: secId,
          role: form.role,
          subject_ids: form.subjects.map((s) => s.subject_id),
        }
      ];

      await api.put(`/teachers/${form.teacher_id}`, { assignments: updatedAssignments });

      for (const subj of form.subjects) {
        await api.post("/requirements", {
          class_id: selectedClassId,
          section_id: secId,
          subject_id: subj.subject_id,
          lectures_per_week: subj.lectures_per_week,
          minimum_per_day: subj.minimum_per_day,
        });
      }

      await fetchTeachers();
      await fetchTscList();
      await fetchRequirements();
      setEditingTeacher(null);
      Alert.alert("Success", "Assistant Teacher assignment updated");
    } catch (e) {
      Alert.alert("Error", e.message || "Failed to update assignment");
    }
  };

  const handleTeacherDelete = (teacherId) => {
    Alert.alert("Remove Assistant Teacher from this class?", "This will remove the Assistant Teacher's assignment from this class/section only.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Remove",
        style: "destructive",
        onPress: async () => {
          try {
            const cls = classes.find((c) => c.class_id === selectedClassId);
            const rawClassId = cls?.raw_class_id || selectedClassId;
            const secId = cls?.section_id;

            // Delete using compound ID
            let delUrl = `/teacher-subject-class?teacher_id=${teacherId}&class_id=${selectedClassId}`;
            if (secId) delUrl += `&section_id=${secId}`;
            await api.delete(delUrl);

            // Also try deleting with rawClassId to clean up any records saved before the fix
            if (rawClassId !== selectedClassId) {
              let delRawUrl = `/teacher-subject-class?teacher_id=${teacherId}&class_id=${rawClassId}`;
              if (secId) delRawUrl += `&section_id=${secId}`;
              await api.delete(delRawUrl).catch(() => { });
            }

            // Delete associated requirements, but only if no other teacher is teaching the same subject
            const teacherSubjects = tscList
              .filter((tsc) => tsc.teacher_id === teacherId)
              .map((tsc) => tsc.subject_id);
            
            const otherTeachersSubjects = new Set(
              tscList
                .filter((tsc) => tsc.teacher_id !== teacherId)
                .map((tsc) => tsc.subject_id)
            );

            const subjectsToDeleteReqsFor = teacherSubjects.filter(subId => !otherTeachersSubjects.has(subId));
            
            const reqsToDelete = requirements.filter(req => subjectsToDeleteReqsFor.includes(req.subject_id));
            for (const req of reqsToDelete) {
              await api.delete(`/requirements/${req.requirement_id}`).catch(() => {});
            }

            // Robust cleanup: manually remove from teacher's JSON array just in case
            const tObj = teachers.find(t => t.teacher_id === teacherId);
            if (tObj) {
              const existingBase = tObj.assignments || [];
              const filtered = existingBase.filter(a => !((a.class_id === selectedClassId || a.class_id === rawClassId) && a.section_id === secId));
              await api.put(`/teachers/${teacherId}`, { assignments: filtered });
            }

            await fetchTeachers();
            await fetchTscList();
            await fetchRequirements();
            Alert.alert("Success", "Assistant Teacher removed from this class");
          } catch (e) {
            console.error("Delete Assistant Teacher Error:", e);
            Alert.alert("Error", `Failed to remove assistant teacher: ${e.message || JSON.stringify(e)}`);
          }
        },
      },
    ]);
  };

  const renderTimetableTab = () => {
    const gridSlots = activeSchoolDays.reduce((acc, day) => acc + getSlotsForDay(day).filter((s) => s.slot_type === "lecture").length, 0);
    const filled = timetable.length;
    const fillPct = gridSlots > 0 ? Math.round((filled / gridSlots) * 100) : 0;
    const gridWidth = DAY_COL_WIDTH + maxColumnCount * CELL_WIDTH;

    const selectedClassLabel = selectedClass ? formatClassLabel(selectedClass) : "Select Class";

    return (
      <View style={styles.tabContainer}>
        {/* Toolbar */}
        <View style={styles.toolbar}>
          <TouchableOpacity
            style={styles.classSelector}
            onPress={() => setClassModalVisible(true)}
          >
            <Text style={styles.classSelectorText} numberOfLines={1}>
              {selectedClassLabel}
            </Text>
            <Ionicons name="chevron-down" size={18} color="#0C1A22" />
          </TouchableOpacity>

          <View style={styles.toolbarActions}>
            <View style={styles.fillChip}>
              <Text style={styles.fillChipText}>{fillPct}% Filled</Text>
            </View>
            <TouchableOpacity
              style={[styles.autoGenBtn, requirementSetupFulfillment !== 100 && { opacity: 0.5 }]}
              onPress={() => {
                if (requirementSetupFulfillment !== 100) {
                  Alert.alert("Auto Generate Disabled", "Weekly requirements must be exactly 100% to auto-generate timetable.");
                  return;
                }
                handleAutoGenerate();
              }}
            >
              <Ionicons name="flash" size={16} color="#fff" />
              <Text style={styles.autoGenText}>Auto</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.clearBtnToolbar} onPress={handleClearTimetable} disabled={!timetable.length}>
              <Ionicons name="trash" size={17} color={timetable.length ? "#C0381A" : "#ccc"} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Schedule info */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scheduleChips} contentContainerStyle={{ paddingRight: 8 }}>
          <View style={styles.chip}>
            <Text style={styles.chipText}>
              {schoolId == "1"
                ? (weekdaySchedule ? `Mon–Fri · ${weekdayAllSlots.filter((s) => s.slot_type === "lecture").length} periods` : "Mon–Fri: not set")
                : (weekdaySchedule ? `Mon–Wed · ${weekdayAllSlots.filter((s) => s.slot_type === "lecture").length} periods` : "Mon–Wed: not set")}
            </Text>
          </View>
          {schoolId != "1" && (
            <View style={styles.chip}>
              <Text style={styles.chipText}>
                {thuFriSchedule
                  ? `Thu–Fri · ${(thuFriSchedule.slots || []).filter((s) => s.slot_type === "lecture").length} periods`
                  : "Thu–Fri: not set"}
              </Text>
            </View>
          )}
          {schoolId != "1" && (
            <View style={[styles.chip, styles.goldChip]}>
              <Text style={styles.chipText}>
                {saturdaySchedule
                  ? `Saturday · ${saturdayAllSlots.filter((s) => s.slot_type === "lecture").length} periods`
                  : "Saturday: not set"}
              </Text>
            </View>
          )}
        </ScrollView>

        {/* Timetable grid */}
        {weekdaySchedule && selectedClassId ? (
          <>
            <Text style={styles.scrollHint}>
              <Ionicons name="swap-horizontal" size={12} color="#94A3B8" /> Swipe to see all periods
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator
              style={styles.gridScroll}
              contentContainerStyle={styles.gridScrollContent}
            >
              <View style={[styles.gridContainer, { width: gridWidth }]}>
                {/* Header: Period numbers */}
                <View style={[styles.gridRow, styles.headerRow]}>
                  <View style={[styles.gridCell, styles.dayHeader]}>
                    <Text style={styles.headerText}>DAY</Text>
                  </View>
                  {weekdayAllSlots.map((slot) => {
                    const isBreak = slot.slot_type === "break";
                    return (
                      <View
                        key={slot.time_slot_id}
                        style={[styles.gridCell, styles.periodHeader, isBreak && styles.periodHeaderBreak]}
                      >
                        <Text style={[styles.headerText, isBreak && styles.headerTextBreak]}>
                          {isBreak ? "☕" : `P${lectureSlotNumberMap[slot.time_slot_id] || ""}`}
                        </Text>
                      </View>
                    );
                  })}
                </View>

                {/* Time row */}
                <View style={[styles.gridRow, styles.timeRow]}>
                  <View style={[styles.gridCell, styles.dayHeader, styles.timeRowDayCell]}>
                    <Text style={styles.timeRowLabel}>Time</Text>
                  </View>
                  {weekdayAllSlots.map((slot) => (
                    <View key={slot.time_slot_id} style={[styles.gridCell, styles.timeCell]}>
                      <Text style={styles.timeText} numberOfLines={1} adjustsFontSizeToFit>
                        {fmtTime(slot.start_time)}–{fmtTime(slot.end_time)}
                      </Text>
                      {slot.slot_type === "break" && <Text style={styles.breakLabelSmall}>BREAK</Text>}
                    </View>
                  ))}
                </View>

                {/* Days */}
                {activeSchoolDays.map((day, dayIdx) => {
                  const isSat = day === 6;
                  const daySlots = getSlotsForDay(day);
                  const fillerCount = maxColumnCount - daySlots.length;
                  return (
                    <View key={day} style={[styles.gridRow, dayIdx % 2 === 0 ? styles.evenRow : styles.oddRow]}>
                      <View style={[styles.gridCell, styles.dayCell, isSat && styles.satDay]}>
                        <Text style={[styles.dayText, isSat && styles.satText]}>{DAY_LABELS[day]}</Text>
                        {isSat && <Text style={styles.satShort}>short</Text>}
                      </View>
                      {daySlots.length === 0 ? (
                        <View style={[styles.gridCell, styles.emptyCellLarge, { width: CELL_WIDTH * maxColumnCount }]}>
                          <Text style={styles.emptyTextLarge}>No schedule</Text>
                        </View>
                      ) : (
                        daySlots.map((slot) => {
                          if (slot.slot_type === "break") {
                            return <BreakCell key={slot.time_slot_id} slot={slot} fmtTime={fmtTime} />;
                          }
                          const key = `${String(day).trim()}-${String(slot.time_slot_id).trim()}`;
                          const entries = ttMap[key] || [];
                          return (
                            <LectureCell
                              key={slot.time_slot_id}
                              entries={entries}
                              onPress={() => openEditModal(day, slot, entries)}
                              onClear={() => handleClearCell(entries)}
                              getSubjectColor={getSubjectColor}
                            />
                          );
                        })
                      )}
                      {Array.from({ length: fillerCount }).map((_, fi) => (
                        <EmptyCell key={`filler-${fi}`} />
                      ))}
                    </View>
                  );
                })}
              </View>
            </ScrollView>
          </>
        ) : (
          <View style={styles.noSchedule}>
            <Ionicons name="calendar-outline" size={28} color="#C2DCEA" />
            <Text style={styles.noScheduleText}>No schedule configured. Go to Setup tab.</Text>
          </View>
        )}

        <WeeklySummary
          timetable={timetable}
          requirementMap={requirementMap}
          getSubjectColor={getSubjectColor}
          selectedClass={selectedClass}
        />

        {/* Edit Slot Modal */}
        <Modal visible={editModalVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>
                {DAY_LABELS[editDay]} — {editSlot && fmtTime(editSlot.start_time)}–{editSlot && fmtTime(editSlot.end_time)}
              </Text>
              <ScrollView>
                {editAssignments.map((assign, idx) => (
                  <View key={idx} style={styles.assignBlock}>
                    <View style={styles.assignRow}>
                      <Text style={styles.assignLabel}>Subject</Text>
                      <TouchableOpacity
                        style={styles.dropdown}
                        onPress={() => {
                          const options = tscList
                            .filter((t) => t.subject_id)
                            .map((t) => ({ label: t.subject_name, value: t.subject_id }));
                          const labels = options.map((o) => o.label);
                          Alert.alert("Select Subject", "", [
                            ...labels.map((label, i) => ({
                              text: label,
                              onPress: () => {
                                const newAssign = [...editAssignments];
                                newAssign[idx].subject_id = options[i].value;
                                const teachersForSubj = tscList
                                  .filter((t) => t.subject_id === options[i].value)
                                  .map((t) => t.teacher_id);
                                if (teachersForSubj.length === 1) {
                                  newAssign[idx].teacher_id = teachersForSubj[0];
                                }
                                setEditAssignments(newAssign);
                              },
                            })),
                            { text: "Cancel", style: "cancel" },
                          ]);
                        }}
                      >
                        <Text style={styles.dropdownText}>
                          {tscList.find((t) => t.subject_id === assign.subject_id)?.subject_name || "Select"}
                        </Text>
                        <Ionicons name="chevron-down" size={18} color="#94A3B8" />
                      </TouchableOpacity>
                    </View>
                    <View style={styles.assignRow}>
                      <Text style={styles.assignLabel}>Teacher</Text>
                      <TouchableOpacity
                        style={[styles.dropdown, !assign.subject_id && styles.disabledDropdown]}
                        disabled={!assign.subject_id}
                        onPress={() => {
                          const options = tscList
                            .filter((t) => t.subject_id === assign.subject_id)
                            .map((t) => ({ label: t.teacher_name, value: t.teacher_id }));
                          const labels = options.map((o) => o.label);
                          Alert.alert("Select Teacher", "", [
                            ...labels.map((label, i) => ({
                              text: label,
                              onPress: () => {
                                const newAssign = [...editAssignments];
                                newAssign[idx].teacher_id = options[i].value;
                                setEditAssignments(newAssign);
                              },
                            })),
                            { text: "Cancel", style: "cancel" },
                          ]);
                        }}
                      >
                        <Text style={styles.dropdownText}>
                          {tscList.find((t) => t.teacher_id === assign.teacher_id)?.teacher_name || "Select"}
                        </Text>
                        <Ionicons name="chevron-down" size={18} color="#94A3B8" />
                      </TouchableOpacity>
                    </View>
                    {editAssignments.length > 1 && (
                      <TouchableOpacity
                        style={styles.removeAssign}
                        onPress={() => setEditAssignments(editAssignments.filter((_, i) => i !== idx))}
                      >
                        <Text style={styles.removeText}>Remove</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
                <TouchableOpacity
                  style={styles.addAssign}
                  onPress={() => setEditAssignments([...editAssignments, { subject_id: "", teacher_id: "" }])}
                >
                  <Ionicons name="add" size={18} color="#5BB8D4" />
                  <Text style={styles.addAssignText}>Add Another</Text>
                </TouchableOpacity>
              </ScrollView>
              <View style={styles.modalActions}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setEditModalVisible(false)}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.saveBtn}
                  onPress={handleSaveSlot}
                  disabled={editAssignments.some((a) => !a.subject_id || !a.teacher_id)}
                >
                  <Text style={styles.saveBtnText}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    );
  };

  // ─── Setup Tab (simplified) ────────────────────────────
  const renderSetupTab = () => {
    const lc = slots.filter((s) => s.slot_type === "lecture").length;
    const bc = slots.filter((s) => s.slot_type === "break").length;

    const renderSlotRow = ({ item, index }) => {
      const isBreak = item.slot_type === "break";
      const lectureNumber = index + 1 - slots.slice(0, index).filter((s) => s.slot_type === "break").length;
      return (
        <View style={[styles.setupSlotRow, isBreak && styles.breakSlotRow]}>
          <View style={styles.slotBadge}>
            <Text style={styles.slotBadgeText}>{isBreak ? "☕" : lectureNumber}</Text>
          </View>
          <Text style={styles.slotTypeChip}>{isBreak ? "Break" : "Lecture"}</Text>
          <View style={styles.timePickers}>
            <TouchableOpacity
              style={styles.timePickerBtn}
              onPress={() => {
                Alert.prompt("Start Time", "HH:MM (24h)", (val) => {
                  if (val && /^\d{2}:\d{2}$/.test(val)) updateSlot(index, "start_time", val);
                });
              }}
            >
              <Text style={styles.timePickerText}>{item.start_time}</Text>
            </TouchableOpacity>
            <Text style={styles.timeSeparator}>–</Text>
            <TouchableOpacity
              style={styles.timePickerBtn}
              onPress={() => {
                Alert.prompt("End Time", "HH:MM (24h)", (val) => {
                  if (val && /^\d{2}:\d{2}$/.test(val)) updateSlot(index, "end_time", val);
                });
              }}
            >
              <Text style={styles.timePickerText}>{item.end_time}</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={styles.toggleBtn}
            onPress={() => updateSlot(index, "slot_type", isBreak ? "lecture" : "break")}
          >
            <Text style={styles.toggleText}>{isBreak ? "→ Lecture" : "→ Break"}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.removeSlotBtn} onPress={() => removeSlot(index)}>
            <Ionicons name="trash" size={18} color="#C0381A" />
          </TouchableOpacity>
        </View>
      );
    };

    return (
      <ScrollView style={styles.setupContainer}>
        <View style={styles.setupCard}>
          <View style={styles.setupHeader}>
            <Ionicons name="time" size={22} color="#0C1A22" />
            <Text style={styles.setupTitle}>Day Schedule &amp; Time Slots</Text>
            <View style={styles.setupCounts}>
              <View style={styles.countChip}>
                <Text style={styles.countText}>{lc} lectures</Text>
              </View>
              <View style={[styles.countChip, styles.breakChip]}>
                <Text style={styles.countText}>{bc} breaks</Text>
              </View>
            </View>
          </View>

          <View style={styles.dayTypeTabs}>
            {activeDayTypes.map((dt) => (
              <TouchableOpacity
                key={dt.key}
                style={[styles.dayTypeTab, dayType === dt.key && styles.dayTypeActive]}
                onPress={() => setDayType(dt.key)}
              >
                <Text style={[styles.dayTypeText, dayType === dt.key && styles.dayTypeTextActive]}>
                  {dt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {setupExisting && (
            <View style={styles.setupAlert}>
              <Text style={styles.setupAlertText}>
                A schedule exists. Saving will replace it.
              </Text>
            </View>
          )}

          <View style={styles.schoolTimes}>
            <TouchableOpacity
              style={styles.timeInput}
              onPress={() => setShowStartPicker(true)}
            >
              <Text style={styles.timeInputLabel}>Start</Text>
              <Text style={styles.timeInputValue}>{schoolStart}</Text>
            </TouchableOpacity>
            {showStartPicker && (
              <DateTimePicker
                value={new Date(`2000-01-01T${schoolStart}:00`)}
                mode="time"
                display="default"
                onChange={(e, date) => {
                  setShowStartPicker(false);
                  if (date) {
                    const h = String(date.getHours()).padStart(2, "0");
                    const m = String(date.getMinutes()).padStart(2, "0");
                    setSchoolStart(`${h}:${m}`);
                  }
                }}
              />
            )}
            <TouchableOpacity
              style={styles.timeInput}
              onPress={() => setShowEndPicker(true)}
            >
              <Text style={styles.timeInputLabel}>End</Text>
              <Text style={styles.timeInputValue}>{schoolEnd}</Text>
            </TouchableOpacity>
            {showEndPicker && (
              <DateTimePicker
                value={new Date(`2000-01-01T${schoolEnd}:00`)}
                mode="time"
                display="default"
                onChange={(e, date) => {
                  setShowEndPicker(false);
                  if (date) {
                    const h = String(date.getHours()).padStart(2, "0");
                    const m = String(date.getMinutes()).padStart(2, "0");
                    setSchoolEnd(`${h}:${m}`);
                  }
                }}
              />
            )}
          </View>

          <FlatList
            data={slots}
            renderItem={renderSlotRow}
            keyExtractor={(item, idx) => item.time_slot_id || `${idx}`}
            scrollEnabled={false}
          />

          {slots.length === 0 && (
            <View style={styles.noSlots}>
              <Text style={styles.noSlotsText}>No slots defined. Add lecture or break below.</Text>
            </View>
          )}

          <View style={styles.addButtons}>
            <TouchableOpacity style={styles.addLectureBtn} onPress={() => addSlot("lecture")}>
              <Ionicons name="add" size={18} color="#fff" />
              <Text style={styles.addBtnText}>Add Lecture</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.addBreakBtn} onPress={() => addSlot("break")}>
              <Ionicons name="cafe" size={18} color="#fff" />
              <Text style={styles.addBtnText}>Add Break</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.saveSetupBtn}
            onPress={() => {
              if (setupExisting) setSetupConfirmOpen(true);
              else saveDaySchedule();
            }}
          >
            <Ionicons name="save" size={20} color="#fff" />
            <Text style={styles.saveSetupText}>Save Schedule</Text>
          </TouchableOpacity>
        </View>

        {/* Assistant Teachers Card */}
        <View style={styles.requirementsCard}>
          <View style={[styles.reqHeader, { justifyContent: "space-between" }]}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Ionicons name="people" size={20} color="#0C1A22" />
              <Text style={styles.reqTitle}>Assistant Teachers</Text>
            </View>
            <TouchableOpacity
              style={{ flexDirection: "row", alignItems: "center", gap: 4, borderWidth: 1, borderColor: "#5BB8D4", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 }}
              onPress={() => setIsAddTeacherModalVisible(true)}
            >
              <Ionicons name="add" size={14} color="#0C1A22" />
              <Text style={{ fontSize: 12, color: "#0C1A22", fontWeight: "600" }}>Add</Text>
            </TouchableOpacity>
          </View>

          {selectedClassId ? (
            tscList.length > 0 ? (
              [...new Map(tscList.map(t => [t.teacher_id, { teacher_id: t.teacher_id, teacher_name: t.teacher_name }])).values()].map((t) => (
                <View key={t.teacher_id} style={styles.reqItem}>
                  <View>
                    <Text style={styles.reqSubject}>{t.teacher_name}</Text>
                    <Text style={styles.reqDetail}>
                      {tscList.filter(x => x.teacher_id === t.teacher_id).map(x => x.subject_name).join(', ')}
                    </Text>
                  </View>
                  <View style={[styles.reqActions, { flexDirection: "row", gap: 8 }]}>
                    <TouchableOpacity
                      style={styles.reqEdit}
                      onPress={() => handleTeacherEdit(t.teacher_id)}
                    >
                      <Ionicons name="pencil" size={18} color="#0369A1" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.reqDelete}
                      onPress={() => handleTeacherDelete(t.teacher_id)}
                    >
                      <Ionicons name="trash" size={18} color="#C0381A" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            ) : (
              <Text style={styles.noReqs}>No Assistant Teachers assigned to this class yet</Text>
            )
          ) : (
            <Text style={styles.noReqs}>Select a class to see assigned Assistant Teachers</Text>
          )}
        </View>

        {/* Requirements Card */}
        <View style={styles.requirementsCard}>
          <View style={styles.reqHeader}>
            <Ionicons name="settings" size={20} color="#0C1A22" />
            <Text style={styles.reqTitle}>Weekly Requirements</Text>
            <View style={styles.reqLimit}>
              <Text style={styles.reqLimitLabel}>Weekly limit</Text>
              <TextInput
                style={styles.reqLimitInput}
                value={String(lectureLimits || "")}
                onChangeText={(val) => {
                  const num = parseInt(val, 10);
                  if (val === "") setLectureLimits(0);
                  else if (!isNaN(num)) setLectureLimits(Math.min(num, defaultLectureLimit || 999));
                }}
                keyboardType="numeric"
                placeholder={defaultLectureLimit ? `Max ${defaultLectureLimit}` : ""}
              />
            </View>
          </View>

          <View style={styles.usageBar}>
            <Text style={styles.usageLabel}>Weekly lecture usage</Text>
            <Text style={styles.usagePct}>
              {currentLectureLimit > 0 ? `${Math.round((totalRequirementHours / currentLectureLimit) * 100)}%` : "0%"}
            </Text>
          </View>
          <View style={styles.barTrack}>
            <View
              style={[
                styles.barFill,
                {
                  width: `${currentLectureLimit > 0 ? Math.min(100, (totalRequirementHours / currentLectureLimit) * 100) : 0}%`,
                  backgroundColor: totalRequirementHours > currentLectureLimit ? "#C0381A" : "#2E7D60",
                },
              ]}
            />
          </View>

          {requirements.map((req) => (
            <View key={req.requirement_id} style={styles.reqItem}>
              <View>
                <Text style={styles.reqSubject}>{req.subject_name}</Text>
                <Text style={styles.reqDetail}>
                  {req.lectures_per_week} lectures/week · min {req.minimum_per_day}/day
                </Text>
              </View>
              <View style={styles.reqActions}>
                <TouchableOpacity
                  style={styles.reqEdit}
                  onPress={() => {
                    setEditingReq(req);
                    setReqForm({
                      lectures_per_week: String(req.lectures_per_week || ""),
                      minimum_per_day: String(req.minimum_per_day || ""),
                    });
                    setReqEditOpen(true);
                  }}
                >
                  <Ionicons name="create" size={18} color="#1B3A50" />
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.reqDelete}
                  onPress={() => {
                    Alert.alert("Delete", "Delete this requirement?", [
                      { text: "Cancel", style: "cancel" },
                      {
                        text: "Delete",
                        style: "destructive",
                        onPress: async () => {
                          try {
                            await api.delete(`/requirements/${req.requirement_id}`);
                            await fetchRequirements();
                            Alert.alert("Success", "Deleted");
                          } catch (e) {
                            Alert.alert("Error", "Failed to delete");
                          }
                        },
                      },
                    ]);
                  }}
                >
                  <Ionicons name="trash" size={18} color="#C0381A" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
          {requirements.length === 0 && (
            <Text style={styles.noReqs}>No requirements set yet</Text>
          )}
        </View>
      </ScrollView>
    );
  };

  // ─── Main Render ────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#0C1A22" />
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Timetable Manager</Text>
          <Text style={styles.headerSub}>Classes · Subjects · Teachers · Schedule</Text>
        </View>
        <View style={{ width: 40 }} />
      </View>

      {/* Tabs */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 0 && styles.tabActive]}
          onPress={() => setActiveTab(0)}
        >
          <Ionicons name="calendar" size={20} color={activeTab === 0 ? "#0C1A22" : "#94A3B8"} />
          <Text style={[styles.tabText, activeTab === 0 && styles.tabTextActive]}>Timetable</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 1 && styles.tabActive]}
          onPress={() => setActiveTab(1)}
        >
          <Ionicons name="settings" size={20} color={activeTab === 1 ? "#0C1A22" : "#94A3B8"} />
          <Text style={[styles.tabText, activeTab === 1 && styles.tabTextActive]}>Setup</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#0C1A22" />
        </View>
      ) : (
        <ScrollView
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadTimetableData(); }} />}
          showsVerticalScrollIndicator={false}
        >
          {activeTab === 0 ? renderTimetableTab() : renderSetupTab()}
        </ScrollView>
      )}

      {/* Class Selector Modal */}
      <ClassSelectorModal
        visible={classModalVisible}
        classes={classes}
        selectedId={selectedClassId}
        onSelect={(id) => setSelectedClassId(id)}
        onClose={() => setClassModalVisible(false)}
      />

      {/* Confirmation modal */}
      <Modal visible={confirmOpen} transparent animationType="fade">
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmBox}>
            <Text style={styles.confirmTitle}>{confirmConfig.title}</Text>
            <Text style={styles.confirmMessage}>{confirmConfig.message}</Text>
            <View style={styles.confirmActions}>
              <TouchableOpacity onPress={() => setConfirmOpen(false)}>
                <Text style={styles.confirmCancel}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setConfirmOpen(false);
                  if (confirmConfig.action) confirmConfig.action();
                }}
              >
                <Text style={styles.confirmConfirm}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Setup confirm dialog */}
      <Modal visible={setupConfirmOpen} transparent animationType="fade">
        <View style={styles.confirmOverlay}>
          <View style={styles.confirmBox}>
            <Text style={styles.confirmTitle}>Replace existing schedule?</Text>
            <Text style={styles.confirmMessage}>
              This will delete the current schedule and all timetable entries. Cannot be undone.
            </Text>
            <View style={styles.confirmActions}>
              <TouchableOpacity onPress={() => setSetupConfirmOpen(false)}>
                <Text style={styles.confirmCancel}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={saveDaySchedule}>
                <Text style={[styles.confirmConfirm, { color: "#C0381A" }]}>Yes, Replace</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Edit requirement modal */}
      <Modal visible={reqEditOpen} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Requirement</Text>
            <Text style={styles.modalSubtitle}>{editingReq?.subject_name}</Text>
            <View style={styles.reqEditField}>
              <Text style={styles.reqEditLabel}>Lectures per week</Text>
              <TextInput
                style={styles.reqEditInput}
                value={reqForm.lectures_per_week}
                onChangeText={(v) => setReqForm({ ...reqForm, lectures_per_week: v })}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.reqEditField}>
              <Text style={styles.reqEditLabel}>Minimum per day</Text>
              <TextInput
                style={styles.reqEditInput}
                value={reqForm.minimum_per_day}
                onChangeText={(v) => setReqForm({ ...reqForm, minimum_per_day: v })}
                keyboardType="numeric"
              />
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setReqEditOpen(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveBtn}
                onPress={async () => {
                  try {
                    await api.post("/requirements", {
                      class_id: selectedClassId,
                      subject_id: editingReq.subject_id,
                      lectures_per_week: parseInt(reqForm.lectures_per_week, 10) || 1,
                      minimum_per_day: parseInt(reqForm.minimum_per_day, 10) || 0,
                    });
                    await fetchRequirements();
                    setReqEditOpen(false);
                    Alert.alert("Success", "Requirement updated");
                  } catch (e) {
                    Alert.alert("Error", e.message || "Failed");
                  }
                }}
              >
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <AddTeacherModal
        visible={isAddTeacherModalVisible}
        onClose={() => setIsAddTeacherModalVisible(false)}
        onSave={handleTeacherAdd}
        tscList={tscList}
        selectedClassName={selectedClass ? formatClassLabel(selectedClass) : ""}
        teachers={teachers}
        totalRequirementHours={totalRequirementHours}
        currentLectureLimit={currentLectureLimit}
        schoolId={schoolId}
      />

      <EditTeacherModal
        visible={!!editingTeacher}
        onClose={() => setEditingTeacher(null)}
        onSave={handleTeacherEditSave}
        teacher={editingTeacher}
        tscList={tscList}
        requirements={requirements}
        selectedClassName={selectedClass ? formatClassLabel(selectedClass) : ""}
        teachers={teachers}
        totalRequirementHours={totalRequirementHours}
        currentLectureLimit={currentLectureLimit}
        schoolId={schoolId}
      />

    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f7fb" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0C1A22",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 3,
    borderBottomColor: "#F5D800",
  },
  backBtn: { padding: 4 },
  headerCenter: { flex: 1, marginLeft: 12 },
  headerTitle: { color: "#fff", fontSize: 18, fontWeight: "700" },
  headerSub: { color: "#A8DBEE", fontSize: 11, marginTop: 1 },

  // Tabs
  tabBar: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    gap: 6,
  },
  tabActive: { borderBottomWidth: 3, borderBottomColor: "#F5D800" },
  tabText: { fontSize: 14, fontWeight: "600", color: "#94A3B8" },
  tabTextActive: { color: "#0C1A22" },

  tabContainer: { padding: 12 },

  // Toolbar
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
    flexWrap: "wrap",
    gap: 8,
  },
  classSelector: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 6,
    maxWidth: width * 0.42,
  },
  classSelectorText: { fontSize: 14, fontWeight: "600", color: "#0C1A22", flexShrink: 1 },
  toolbarActions: { flexDirection: "row", alignItems: "center", gap: 6 },
  fillChip: {
    backgroundColor: "#E0F4FB",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 12,
  },
  fillChipText: { fontSize: 11, fontWeight: "700", color: "#1B3A50" },
  autoGenBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0C1A22",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  autoGenText: { color: "#fff", fontWeight: "600", fontSize: 12 },
  clearBtnToolbar: { padding: 4 },

  scheduleChips: { flexDirection: "row", marginBottom: 8 },
  chip: {
    backgroundColor: "#E0F4FB",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    marginRight: 6,
  },
  goldChip: { backgroundColor: "rgba(245,216,0,0.14)" },
  chipText: { fontSize: 10.5, fontWeight: "600", color: "#0C1A22" },

  scrollHint: {
    fontSize: 10.5,
    color: "#94A3B8",
    marginBottom: 4,
    fontStyle: "italic",
  },

  // Grid
  gridScroll: { flexGrow: 0, flexShrink: 0, alignSelf: "flex-start" },
  gridScrollContent: { alignItems: "flex-start" },
  gridContainer: {
    borderWidth: 1,
    borderColor: "#C2E8F2",
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: "#fff",
    alignSelf: "flex-start",
  },
  gridRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#E4F1F6",
    alignItems: "stretch",
    height: undefined,
  },
  headerRow: { backgroundColor: "#0C1A22" },
  timeRow: { backgroundColor: "#E6F5FB", borderBottomColor: "#C2E8F2" },
  evenRow: { backgroundColor: "#fff" },
  oddRow: { backgroundColor: "#F7FBFD" },
  gridCell: {
    paddingVertical: 6,
    paddingHorizontal: 3,
    justifyContent: "center",
    alignItems: "center",
    width: CELL_WIDTH,
    borderRightWidth: 1,
    borderRightColor: "#E4F1F6",
  },
  dayHeader: { width: DAY_COL_WIDTH, backgroundColor: "#0C1A22", borderRightColor: "#1B3A50" },
  headerText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  headerTextBreak: { color: "#F5D800" },
  periodHeader: { backgroundColor: "#0C1A22", borderRightColor: "#1B3A50" },
  periodHeaderBreak: { backgroundColor: "#1B3A50" },
  timeRowDayCell: { backgroundColor: "#E6F5FB" },
  timeRowLabel: { fontSize: 10, fontWeight: "700", color: "#3A6A80" },
  timeCell: { backgroundColor: "#E6F5FB", borderRightColor: "#C2E8F2" },
  timeText: { fontSize: 9.5, color: "#3A6A80", fontWeight: "600" },
  breakLabelSmall: { fontSize: 7.5, fontWeight: "800", color: "#C9A800", marginTop: 1 },
  dayCell: { width: DAY_COL_WIDTH },
  satDay: { backgroundColor: "rgba(245,216,0,0.08)" },
  dayText: { fontSize: 12.5, fontWeight: "700", color: "#0C1A22" },
  satText: { color: "#C9A800" },
  satShort: { fontSize: 8.5, fontWeight: "600", color: "#C9A800" },
  emptyCellLarge: { height: CELL_MIN_HEIGHT, paddingVertical: 8, borderRightWidth: 0 },
  emptyTextLarge: { fontSize: 12, color: "#94A3B8", fontStyle: "italic" },

  // Break cell
  breakCell: {
    width: CELL_WIDTH,
    height: CELL_MIN_HEIGHT,
    paddingVertical: 6,
    paddingHorizontal: 4,
    justifyContent: "center",
    alignItems: "center",
    borderRightWidth: 1,
    borderRightColor: "#E4F1F6",
  },
  breakCellInner: {
    flex: 1,
    backgroundColor: "rgba(245,216,0,0.14)",
    borderWidth: 1.5,
    borderColor: "#E0C200",
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 4,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  breakEmoji: { fontSize: 14 },
  breakLabel: { fontSize: 9, fontWeight: "800", color: "#8A7300", marginTop: 1 },
  breakTime: { fontSize: 7.5, color: "#8A7300", marginTop: 1 },

  // Lecture cell
  lectureCell: {
    width: CELL_WIDTH,
    height: CELL_MIN_HEIGHT,
    paddingVertical: 5,
    paddingHorizontal: 4,
    justifyContent: "center",
    alignItems: "center",
    borderRightWidth: 1,
    borderRightColor: "#E4F1F6",
  },
  lecturePill: {
    flex: 1,
    width: "100%",
    borderRadius: 10,
    borderWidth: 1.5,
    paddingVertical: 5,
    paddingHorizontal: 6,
    justifyContent: "center",
    position: "relative",
  },
  lecturePillContent: { width: "100%" },
  lectureEntry: { alignItems: "center", paddingVertical: 1 },
  lectureEntryDivider: {
    borderTopWidth: 1,
    borderTopColor: "rgba(12,26,34,0.12)",
    marginTop: 2,
    paddingTop: 3,
  },
  lectureSubject: { fontSize: 10.5, fontWeight: "700", textAlign: "center" },
  lectureTeacher: { fontSize: 8, opacity: 0.75, textAlign: "center", marginTop: 1 },
  clearBtn: {
    position: "absolute",
    top: -7,
    right: -7,
    backgroundColor: "#fff",
    borderRadius: 9,
  },
  emptyLecturePill: {
    flex: 1,
    width: "100%",
    borderRadius: 10,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#D7E6ED",
    backgroundColor: "#F7FBFD",
    justifyContent: "center",
    alignItems: "center",
  },
  plusSign: { fontSize: 18, color: "#B9D4E0" },

  emptyCell: {
    width: CELL_WIDTH,
    height: CELL_MIN_HEIGHT,
    paddingVertical: 6,
    paddingHorizontal: 4,
    justifyContent: "center",
    alignItems: "center",
    borderRightWidth: 1,
    borderRightColor: "#E4F1F6",
    backgroundColor: "#FAFCFD",
  },
  emptyText: { fontSize: 14, color: "#d3e2ea" },

  noSchedule: { padding: 30, alignItems: "center", gap: 8 },
  noScheduleText: { fontSize: 14, color: "#94A3B8", fontStyle: "italic" },

  // Weekly summary
  summaryCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  summaryHeaderRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 2 },
  summaryTitleBar: { width: 4, height: 16, borderRadius: 2, backgroundColor: "#5BB8D4" },
  summaryTitle: { fontSize: 14.5, fontWeight: "700", color: "#0C1A22", flexShrink: 1 },
  summarySubtitle: { fontSize: 11.5, color: "#64748B", marginBottom: 10, marginLeft: 12 },
  summaryChipsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  summaryChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F7FBFD",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: 6,
    gap: 5,
    maxWidth: (width - 24 - 32) / 2 - 4,
  },
  summaryChipIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  summaryChipLabel: { fontSize: 11, fontWeight: "600", color: "#0C1A22", flexShrink: 1 },
  summaryChipCount: { fontSize: 10.5, color: "#64748B" },

  // Class Selector Modal
  classSelectorModal: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 32,
    maxHeight: "80%",
  },
  classSelectorHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  classSelectorTitle: { fontSize: 18, fontWeight: "700", color: "#0C1A22" },
  classSearchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 12,
  },
  classSearchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 8,
    color: "#0C1A22",
  },
  classSelectorList: { maxHeight: 400 },
  classSelectorItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  classSelectorItemActive: {
    backgroundColor: "rgba(91,184,212,0.08)",
  },
  classSelectorItemName: { fontSize: 15, fontWeight: "600", color: "#0C1A22" },
  classSelectorItemSection: { fontSize: 12, color: "#64748B", marginTop: 1 },
  classSelectorEmpty: { textAlign: "center", paddingVertical: 20, color: "#94A3B8" },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 32,
    maxHeight: "80%",
  },
  modalTitle: { fontSize: 18, fontWeight: "700", color: "#0C1A22", marginBottom: 12 },
  modalSubtitle: { fontSize: 14, color: "#64748B", marginBottom: 8 },
  assignBlock: {
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    padding: 10,
  },
  assignRow: { marginBottom: 6 },
  assignLabel: { fontSize: 13, fontWeight: "600", color: "#1e293b", marginBottom: 2 },
  dropdown: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#fff",
  },
  disabledDropdown: { opacity: 0.5 },
  dropdownText: { fontSize: 14, color: "#0C1A22" },
  removeAssign: { alignSelf: "flex-end", marginTop: 4 },
  removeText: { color: "#C0381A", fontSize: 12, fontWeight: "600" },
  addAssign: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    gap: 4,
  },
  addAssignText: { color: "#5BB8D4", fontSize: 14, fontWeight: "600" },
  modalActions: { flexDirection: "row", justifyContent: "flex-end", gap: 12, marginTop: 12 },
  cancelBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 6, backgroundColor: "#F1F5F9" },
  cancelBtnText: { color: "#475569", fontWeight: "600" },
  saveBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 6, backgroundColor: "#0C1A22" },
  saveBtnText: { color: "#fff", fontWeight: "600" },

  // Setup
  setupContainer: { padding: 12 },
  setupCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  setupHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12, flexWrap: "wrap" },
  setupTitle: { fontSize: 16, fontWeight: "700", color: "#0C1A22", flex: 1 },
  setupCounts: { flexDirection: "row", gap: 6 },
  countChip: { backgroundColor: "#E0F4FB", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 },
  breakChip: { backgroundColor: "rgba(245,216,0,0.12)" },
  countText: { fontSize: 10, fontWeight: "600" },

  dayTypeTabs: { flexDirection: "row", gap: 6, marginBottom: 12 },
  dayTypeTab: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: "#F1F5F9" },
  dayTypeActive: { backgroundColor: "#0C1A22" },
  dayTypeText: { fontSize: 12, fontWeight: "600", color: "#475569" },
  dayTypeTextActive: { color: "#fff" },

  setupAlert: { backgroundColor: "#FFF3CD", padding: 8, borderRadius: 6, marginBottom: 10 },
  setupAlertText: { fontSize: 12, color: "#856404" },

  schoolTimes: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
  timeInput: { flex: 1, borderWidth: 1, borderColor: "#CBD5E1", borderRadius: 6, padding: 8 },
  timeInputLabel: { fontSize: 10, color: "#64748B" },
  timeInputValue: { fontSize: 14, fontWeight: "600", color: "#0C1A22" },

  setupSlotRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    flexWrap: "wrap",
  },
  breakSlotRow: { backgroundColor: "rgba(245,216,0,0.04)" },
  slotBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#E0F4FB",
    justifyContent: "center",
    alignItems: "center",
  },
  slotBadgeText: { fontSize: 12, fontWeight: "700" },
  slotTypeChip: { backgroundColor: "#E0F4FB", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, fontSize: 10 },
  timePickers: { flexDirection: "row", alignItems: "center", gap: 4, flex: 1, minWidth: 120 },
  timePickerBtn: { paddingHorizontal: 6, paddingVertical: 2, borderWidth: 1, borderColor: "#CBD5E1", borderRadius: 4 },
  timePickerText: { fontSize: 12, color: "#0C1A22" },
  timeSeparator: { fontSize: 12, color: "#94A3B8" },
  toggleBtn: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, backgroundColor: "#F1F5F9" },
  toggleText: { fontSize: 10, fontWeight: "600", color: "#1B3A50" },
  removeSlotBtn: { padding: 4 },

  noSlots: { paddingVertical: 16, alignItems: "center" },
  noSlotsText: { fontSize: 12, color: "#94A3B8" },

  addButtons: { flexDirection: "row", gap: 8, marginVertical: 10, flexWrap: "wrap" },
  addLectureBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0C1A22",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  addBreakBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#C9A800",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  addBtnText: { color: "#fff", fontWeight: "600", fontSize: 12 },

  saveSetupBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0C1A22",
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
    marginTop: 8,
  },
  saveSetupText: { color: "#fff", fontWeight: "700", fontSize: 14 },

  requirementsCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 16,
  },
  reqHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 10, flexWrap: "wrap" },
  reqTitle: { fontSize: 16, fontWeight: "700", color: "#0C1A22", flex: 1 },
  reqLimit: { flexDirection: "row", alignItems: "center", gap: 4 },
  reqLimitLabel: { fontSize: 12, color: "#64748B" },
  reqLimitInput: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    width: 60,
    fontSize: 12,
    textAlign: "center",
  },

  usageBar: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  usageLabel: { fontSize: 12, color: "#64748B" },
  usagePct: { fontSize: 12, fontWeight: "600", color: "#0C1A22" },
  barTrack: { height: 6, backgroundColor: "#E2E8F0", borderRadius: 3, overflow: "hidden", marginBottom: 8 },
  barFill: { height: "100%", borderRadius: 3 },

  reqItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  reqSubject: { fontSize: 14, fontWeight: "600", color: "#0C1A22" },
  reqDetail: { fontSize: 11, color: "#64748B" },
  reqActions: { flexDirection: "row", gap: 8 },
  reqEdit: { padding: 4 },
  reqDelete: { padding: 4 },
  noReqs: { textAlign: "center", fontSize: 12, color: "#94A3B8", paddingVertical: 12 },
  addTeacherBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
    backgroundColor: "#F1F5F9",
    borderRadius: 8,
    marginTop: 12,
    gap: 8,
  },
  addTeacherBtnText: { color: "#0C1A22", fontSize: 14, fontWeight: "600" },

  // Confirm
  confirmOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  confirmBox: { backgroundColor: "#fff", borderRadius: 16, padding: 24, width: width - 40 },
  confirmTitle: { fontSize: 18, fontWeight: "700", color: "#0C1A22", marginBottom: 8 },
  confirmMessage: { fontSize: 14, color: "#475569", marginBottom: 16 },
  confirmActions: { flexDirection: "row", justifyContent: "flex-end", gap: 16 },
  confirmCancel: { fontSize: 16, color: "#64748B", fontWeight: "600" },
  confirmConfirm: { fontSize: 16, color: "#0C1A22", fontWeight: "600" },

  // Edit requirement modal fields
  reqEditField: { marginBottom: 12 },
  reqEditLabel: { fontSize: 14, fontWeight: "600", color: "#1e293b", marginBottom: 4 },
  reqEditInput: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: "#fff",
    color: "#0C1A22",
  },
});
