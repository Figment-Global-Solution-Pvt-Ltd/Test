// screens/Timetable/TimetableEditorScreen.js

// import React, { useState, useEffect, useCallback } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   SafeAreaView,
//   TouchableOpacity,
//   FlatList,
//   Modal,
//   TextInput,
//   Alert,
//   ActivityIndicator,
//   RefreshControl,
//   ScrollView,
//   Dimensions,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import {API_URL} from "@env"

// const { width } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
// const PERIOD_COLORS = ["#E8EAF6", "#E3F2FD", "#E8F5E9", "#FFF3E0", "#FCE4EC", "#F3E5F5", "#E0F7FA"];

// export default function TimetableEditorScreen({ navigation, route }) {
//   const { classId, editMode } = route.params || {};
//   const [timetable, setTimetable] = useState([]); // array of { day, periods: [{ period, subject, teacher }] }
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [addModalVisible, setAddModalVisible] = useState(false);
//   const [selectedDay, setSelectedDay] = useState(null);
//   const [selectedPeriod, setSelectedPeriod] = useState(null);
//   const [formData, setFormData] = useState({ subject: "", teacher: "" });
//   const [subjects, setSubjects] = useState([]);
//   const [teachers, setTeachers] = useState([]);

//   const fetchTimetable = useCallback(async () => {
//     if (!classId) { setLoading(false); return; }
//     setLoading(true);
//     try {
//       const url = `${API_URL}/timetable?class_id=${classId}`;
//       const response = await fetch(url);
//       const data = await response.json();
//       // Transform data to { day, periods: [{ period, subject, teacher }] }
//       const daysMap = {};
//       for (const entry of data) {
//         if (!daysMap[entry.day]) daysMap[entry.day] = [];
//         daysMap[entry.day].push({
//           period: entry.period,
//           subject: entry.subject_name,
//           teacher: entry.teacher_name,
//         });
//       }
//       const result = DAYS.map(day => ({
//         day,
//         periods: daysMap[day] || [],
//       }));
//       setTimetable(result);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load timetable.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [classId]);

//   const fetchSubjects = useCallback(async () => {
//     try {
//       const response = await fetch(`${API_URL}/subjects`);
//       const data = await response.json();
//       setSubjects(data);
//     } catch (error) {
//       console.error("Failed to fetch subjects:", error);
//     }
//   }, []);

//   const fetchTeachers = useCallback(async () => {
//     try {
//       const response = await fetch(`${API_URL}/teachers`);
//       const data = await response.json();
//       setTeachers(data);
//     } catch (error) {
//       console.error("Failed to fetch teachers:", error);
//     }
//   }, []);

//   useEffect(() => {
//     fetchTimetable();
//     fetchSubjects();
//     fetchTeachers();
//   }, [fetchTimetable, fetchSubjects, fetchTeachers]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchTimetable();
//   };

//   const handleAddSlot = (day, period) => {
//     setSelectedDay(day);
//     setSelectedPeriod(period);
//     setFormData({ subject: "", teacher: "" });
//     setAddModalVisible(true);
//   };

//   const saveSlot = async () => {
//     if (!formData.subject || !formData.teacher) {
//       Alert.alert("Validation", "Please select subject and teacher.");
//       return;
//     }
//     try {
//       const payload = {
//         class_id: classId,
//         day: selectedDay,
//         period: selectedPeriod,
//         subject_id: formData.subject,
//         teacher_id: formData.teacher,
//       };
//       const response = await fetch(`${API_URL}/timetable`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Failed to save slot");
//       Alert.alert("Success", "Timetable updated.");
//       setAddModalVisible(false);
//       fetchTimetable();
//     } catch (error) {
//       Alert.alert("Error", "Failed to save slot.");
//     }
//   };

//   const deleteSlot = async (day, period) => {
//     Alert.alert("Delete Slot", "Remove this slot?", [
//       { text: "Cancel", style: "cancel" },
//       {
//         text: "Delete",
//         style: "destructive",
//         onPress: async () => {
//           try {
//             const url = `${API_URL}/timetable?class_id=${classId}&day=${day}&period=${period}`;
//             const response = await fetch(url, { method: "DELETE" });
//             if (!response.ok) throw new Error("Delete failed");
//             Alert.alert("Success", "Slot removed.");
//             fetchTimetable();
//           } catch (error) {
//             Alert.alert("Error", "Failed to delete slot.");
//           }
//         },
//       },
//     ]);
//   };

//   // ─── Render Day Row ──────────────────────────────────────
//   const renderDayRow = ({ item }) => {
//     const periods = item.periods || [];
//     // For simplicity, assume 7 periods; we'll show slots 1-7
//     const slots = Array.from({ length: 7 }, (_, i) => {
//       const period = i + 1;
//       const slot = periods.find(p => p.period === period);
//       return slot || null;
//     });

//     return (
//       <View style={styles.dayRow}>
//         <View style={styles.dayLabel}>
//           <Text style={styles.dayText}>{item.day}</Text>
//         </View>
//         {slots.map((slot, idx) => {
//           const period = idx + 1;
//           return (
//             <TouchableOpacity
//               key={period}
//               style={[styles.slotCell, { backgroundColor: PERIOD_COLORS[idx % PERIOD_COLORS.length] }]}
//               onPress={() => {
//                 if (slot) {
//                   // Show slot details or edit/delete
//                   Alert.alert(
//                     `${slot.subject}`,
//                     `Teacher: ${slot.teacher}`,
//                     [
//                       { text: "Close", style: "cancel" },
//                       {
//                         text: "Delete",
//                         style: "destructive",
//                         onPress: () => deleteSlot(item.day, period),
//                       },
//                     ]
//                   );
//                 } else {
//                   handleAddSlot(item.day, period);
//                 }
//               }}
//             >
//               {slot ? (
//                 <View style={styles.slotContent}>
//                   <Text style={styles.subjectText} numberOfLines={1}>{slot.subject}</Text>
//                   <Text style={styles.teacherText} numberOfLines={1}>{slot.teacher}</Text>
//                 </View>
//               ) : (
//                 <View style={styles.addSlot}>
//                   <Ionicons name="add" size={20} color="#94A3B8" />
//                 </View>
//               )}
//             </TouchableOpacity>
//           );
//         })}
//       </View>
//     );
//   };

//   // ─── Render ──────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0C1A22" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading timetable...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Timetable Manager</Text>
//       </View>

//       <FlatList
//         data={timetable}
//         keyExtractor={(item) => item.day}
//         renderItem={renderDayRow}
//         contentContainerStyle={styles.listContent}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         ListHeaderComponent={
//           <View style={styles.tableHeader}>
//             <View style={styles.dayLabel}><Text style={styles.headerText}>DAY</Text></View>
//             {Array.from({ length: 7 }, (_, i) => (
//               <View key={i} style={styles.periodLabel}><Text style={styles.headerText}>P{i+1}</Text></View>
//             ))}
//           </View>
//         }
//         showsVerticalScrollIndicator={false}
//       />

//       {/* ─── Add Slot Modal ────────────────────────────────── */}
//       <Modal visible={addModalVisible} transparent animationType="slide">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Add Slot</Text>
//             <Text style={styles.modalSub}>Day: {selectedDay} | Period: {selectedPeriod}</Text>
//             <View style={styles.modalField}>
//               <Text style={styles.fieldLabel}>Subject</Text>
//               <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//                 {subjects.map((s) => (
//                   <TouchableOpacity
//                     key={s.subject_id}
//                     style={[styles.pickerChip, formData.subject === s.subject_id && styles.pickerChipActive]}
//                     onPress={() => setFormData({ ...formData, subject: s.subject_id })}
//                   >
//                     <Text style={[styles.pickerChipText, formData.subject === s.subject_id && styles.pickerChipTextActive]}>
//                       {s.subject_name}
//                     </Text>
//                   </TouchableOpacity>
//                 ))}
//               </ScrollView>
//             </View>
//             <View style={styles.modalField}>
//               <Text style={styles.fieldLabel}>Teacher</Text>
//               <ScrollView horizontal showsHorizontalScrollIndicator={false}>
//                 {teachers.map((t) => (
//                   <TouchableOpacity
//                     key={t.user_id}
//                     style={[styles.pickerChip, formData.teacher === t.user_id && styles.pickerChipActive]}
//                     onPress={() => setFormData({ ...formData, teacher: t.user_id })}
//                   >
//                     <Text style={[styles.pickerChipText, formData.teacher === t.user_id && styles.pickerChipTextActive]}>
//                       {t.full_name}
//                     </Text>
//                   </TouchableOpacity>
//                 ))}
//               </ScrollView>
//             </View>
//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => setAddModalVisible(false)}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.saveModalButton]}
//                 onPress={saveSlot}
//               >
//                 <Text style={styles.saveModalButtonText}>Save</Text>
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
//     marginRight: 12,
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   listContent: {
//     padding: 8,
//   },
//   tableHeader: {
//     flexDirection: "row",
//     backgroundColor: "#F1F5F9",
//     paddingVertical: 8,
//     borderRadius: 8,
//     marginBottom: 6,
//   },
//   headerText: {
//     fontSize: 11,
//     fontWeight: "700",
//     color: "#475569",
//     textAlign: "center",
//   },
//   dayRow: {
//     flexDirection: "row",
//     marginBottom: 4,
//     backgroundColor: "#fff",
//     borderRadius: 8,
//     paddingVertical: 2,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   dayLabel: {
//     width: 50,
//     justifyContent: "center",
//     alignItems: "center",
//     paddingVertical: 6,
//   },
//   dayText: {
//     fontSize: 13,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   periodLabel: {
//     flex: 1,
//     alignItems: "center",
//     justifyContent: "center",
//     minWidth: 40,
//   },
//   slotCell: {
//     flex: 1,
//     minWidth: 40,
//     height: 50,
//     marginHorizontal: 2,
//     borderRadius: 6,
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 2,
//   },
//   slotContent: {
//     justifyContent: "center",
//     alignItems: "center",
//     width: "100%",
//   },
//   subjectText: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#0C1A22",
//     textAlign: "center",
//   },
//   teacherText: {
//     fontSize: 8,
//     color: "#64748B",
//     textAlign: "center",
//   },
//   addSlot: {
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "flex-end",
//     padding: 20,
//   },
//   modalContainer: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 20,
//     minHeight: 300,
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//     textAlign: "center",
//     marginBottom: 4,
//   },
//   modalSub: {
//     fontSize: 14,
//     color: "#64748B",
//     textAlign: "center",
//     marginBottom: 16,
//   },
//   modalField: {
//     marginBottom: 16,
//   },
//   fieldLabel: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#1e293b",
//     marginBottom: 6,
//   },
//   pickerChip: {
//     backgroundColor: "#F1F5F9",
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 16,
//     marginRight: 8,
//     borderWidth: 1,
//     borderColor: "transparent",
//   },
//   pickerChipActive: {
//     backgroundColor: "#0C1A22",
//     borderColor: "#0C1A22",
//   },
//   pickerChipText: {
//     fontSize: 13,
//     color: "#475569",
//   },
//   pickerChipTextActive: {
//     color: "#fff",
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
//   saveModalButton: {
//     backgroundColor: "#0C1A22",
//   },
//   saveModalButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
// });

// ============

// screens/Timetable/TimetableEditorScreen.js
import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  FlatList,
  Modal,
  Alert,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

// ─── CONSTANTS & HELPERS ────────────────────────────────────────────────────
const DAY_LABELS = { 1: "Mon", 2: "Tue", 3: "Wed", 4: "Thu", 5: "Fri", 6: "Sat" };
const DAYS = [1, 2, 3, 4, 5, 6];

const COLORS = [
  { bg: '#E0F4FB', border: '#5BB8D4', text: '#0C1A22' },
  { bg: '#e8f5e9', border: '#2E7D60', text: '#1A4A3A' },
  { bg: 'rgba(245,216,0,0.15)', border: '#C9A800', text: '#7A6400' },
  { bg: '#f3e5f5', border: '#6a1b9a', text: '#4a148c' },
  { bg: '#fce4ec', border: '#880e4f', text: '#880e4f' },
  { bg: '#e0f7fa', border: '#006064', text: '#004d40' },
  { bg: '#f9fbe7', border: '#558b2f', text: '#33691e' },
  { bg: '#fbe9e7', border: '#C0381A', text: '#C0381A' },
];

const fmtTime = (t) => {
  if (!t) return '';
  const [h, m] = t.split(':');
  const hr = parseInt(h);
  const period = hr >= 12 ? 'pm' : 'am';
  const displayHr = hr > 12 ? hr - 12 : hr === 0 ? 12 : hr;
  return `${displayHr}:${m}${period}`;
};

// ─── MAIN COMPONENT ────────────────────────────────────────────────────────
export default function TimetableEditorScreen({ navigation, route }) {
  const { classId, schoolId: routeSchoolId } = route.params || {};
  const schoolId = routeSchoolId || 1;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // API Data State
  const [timetable, setTimetable] = useState([]);
  const [weekdaySchedule, setWeekdaySchedule] = useState(null);
  const [thuFriSchedule, setThuFriSchedule] = useState(null);
  const [saturdaySchedule, setSaturdaySchedule] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [tscList, setTscList] = useState([]);
  
  // UI State
  const [selectedDay, setSelectedDay] = useState(1);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [currentSlot, setCurrentSlot] = useState(null); // { day, slot, entries }
  const [dialogAssignments, setDialogAssignments] = useState([{ subject_id: "", teacher_id: "" }]);

  // Color Helper
  const colorMapRef = useRef({});
  const colorIdxRef = useRef(0);
  const getSubjectColor = (id) => {
    const key = String(id);
    if (!colorMapRef.current[key]) {
      colorMapRef.current[key] = COLORS[colorIdxRef.current++ % COLORS.length];
    }
    return colorMapRef.current[key];
  };

  // ─── API FETCHERS ─────────────────────────────────────────────────────────
  const fetchAllData = useCallback(async (showLoader = true) => {
    if (!classId) { setLoading(false); return; }
    if (showLoader) setLoading(true);

    colorMapRef.current = {};
    colorIdxRef.current = 0;

    try {
      const rawClassId = classId?.includes('_') ? classId.split('_')[0] : classId;

      const [ttRes, schedRes, subRes, teachRes, tscRes] = await Promise.all([
        fetch(`${API_URL}/timetable?class_id=${classId}`),
        fetch(`${API_URL}/timetable/day-schedule?school_id=${schoolId}&class_id=${rawClassId}`),
        fetch(`${API_URL}/subjects`),
        fetch(`${API_URL}/teachers`),
        fetch(`${API_URL}/teacher-subject-class?class_id=${classId}`),
      ]);

      const ttData = await ttRes.json();
      const schedData = await schedRes.json();
      const subData = await subRes.json();
      const teachData = await teachRes.json();
      const tscData = await tscRes.json();

      // Parse Timetable
      const entries = Array.isArray(ttData) ? ttData : (ttData.entries || []);
      setTimetable(entries);

      // Parse Schedules
      const allSched = Array.isArray(schedData) ? schedData : [];
      setWeekdaySchedule(allSched.find(s => s.day_type === 'mon_wed' || s.day_type === 'weekday') || null);
      setThuFriSchedule(allSched.find(s => s.day_type === 'thu_fri') || null);
      setSaturdaySchedule(allSched.find(s => s.day_type === 'saturday') || null);

      setSubjects(subData || []);
      setTeachers(teachData || []);
      setTscList(tscData || []);

    } catch (error) {
      console.error('Error fetching data:', error);
      Alert.alert("Error", "Failed to load data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [classId, schoolId]);

  useEffect(() => {
    fetchAllData(true);
  }, [fetchAllData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchAllData(false);
  };

  // ─── MEMOIZED HELPERS ─────────────────────────────────────────────────────
  const ttMap = useMemo(() => {
    const m = {};
    timetable.forEach(e => {
      const key = `${String(e.day_of_week)}-${String(e.time_slot_id)}`;
      if (!m[key]) m[key] = [];
      m[key].push(e);
    });
    return m;
  }, [timetable]);

  const getSlotsForDay = useCallback((day) => {
    let sched;
    if (day === 6) sched = saturdaySchedule;
    else if (day >= 4) sched = thuFriSchedule || weekdaySchedule;
    else sched = weekdaySchedule;
    return sched?.slots || [];
  }, [weekdaySchedule, thuFriSchedule, saturdaySchedule]);

  const weekdayAllSlots = useMemo(() => weekdaySchedule?.slots || [], [weekdaySchedule]);
  const weekdayLectureSlots = useMemo(() => weekdayAllSlots.filter(s => s.slot_type === "lecture"), [weekdayAllSlots]);
  
  const lectureSlotNumberMap = useMemo(() =>
    weekdayLectureSlots.reduce((acc, slot, index) => {
      acc[slot.time_slot_id] = index + 1;
      return acc;
    }, {}),
    [weekdayLectureSlots]
  );

  const getTeachersForSubject = useCallback((subjectId) => {
    return tscList
      .filter(t => t.subject_id === subjectId)
      .map(t => ({ teacher_id: t.teacher_id, teacher_name: t.teacher_name }));
  }, [tscList]);

  // ─── ACTIONS ──────────────────────────────────────────────────────────────
  const handleOpenEdit = (day, slot, entries) => {
    const entryList = Array.isArray(entries) ? entries : (entries ? [entries] : []);
    setCurrentSlot({ day, slot, entries: entryList });
    
    if (entryList.length > 0) {
      setDialogAssignments(entryList.map(e => ({ subject_id: e.subject_id, teacher_id: e.teacher_id })));
    } else {
      setDialogAssignments([{ subject_id: "", teacher_id: "" }]);
    }
    setEditModalVisible(true);
  };

  const handleSaveEdit = async () => {
    const validAssignments = dialogAssignments.filter(a => a.subject_id && a.teacher_id);
    if (validAssignments.length === 0) {
      Alert.alert("Validation", "Select at least one subject and teacher.");
      return;
    }

    try {
      const response = await fetch(`${API_URL}/timetable`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          class_id: classId,
          day_of_week: currentSlot.day,
          time_slot_id: currentSlot.slot.time_slot_id,
          assignments: validAssignments
        }),
      });
      if (!response.ok) throw new Error("Failed to save slot");
      
      Alert.alert("Success", "Slot updated.");
      setEditModalVisible(false);
      fetchAllData(false);
    } catch (error) {
      Alert.alert("Error", "Failed to save slot.");
    }
  };

  const handleClearCell = (entries) => {
    if (!entries || entries.length === 0) return;
    Alert.alert("Delete Slot", "Clear this slot?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear", style: "destructive",
        onPress: async () => {
          try {
            // Handle multi-entry clearing if needed (like split classes)
            for (const entry of entries) {
              await fetch(`${API_URL}/timetable/${entry.time_table_id}`, { method: "DELETE" });
            }
            Alert.alert("Success", "Slot cleared.");
            fetchAllData(false);
          } catch (error) {
            Alert.alert("Error", "Failed to clear slot.");
          }
        }
      }
    ]);
  };

  // ─── RENDER COMPONENTS ──────────────────────────────────────────────────
  const renderMobileSlot = (day, slot) => {
    const isBreak = slot.slot_type === 'break';
    const key = `${String(day)}-${String(slot.time_slot_id)}`;
    const entries = ttMap[key] || [];
    const hasEntry = entries.length > 0;
    const color = hasEntry ? getSubjectColor(entries[0].subject_id) : null;

    return (
      <TouchableOpacity 
        key={slot.time_slot_id} 
        style={[styles.slotRow, isBreak && styles.breakRow]}
        disabled={isBreak}
        onPress={() => handleOpenEdit(day, slot, entries)}
        activeOpacity={isBreak ? 1 : 0.7}
      >
        {/* Left: Time */}
        <View style={styles.timeColumn}>
          <Text style={[styles.periodLabel, isBreak && styles.breakText]}>
            {isBreak ? "☕" : `P${lectureSlotNumberMap[slot.time_slot_id] || ''}`}
          </Text>
          <Text style={[styles.timeLabel, isBreak && styles.breakText]}>
            {fmtTime(slot.start_time)}
          </Text>
        </View>

        {/* Right: Content */}
        <View style={styles.contentColumn}>
          {isBreak ? (
            <View style={styles.breakBox}>
              <Text style={styles.breakTitle}>BREAK</Text>
            </View>
          ) : hasEntry ? (
            <View style={[styles.subjectBox, { backgroundColor: color.bg, borderColor: color.border }]}>
              {entries.map((entry, idx) => (
                <View key={entry.time_table_id || idx} style={styles.entryRow}>
                  <Text style={[styles.subjectName, { color: color.text }]}>{entry.subject_name}</Text>
                  <Text style={[styles.teacherName, { color: color.text }]}>{entry.teacher_name}</Text>
                  {idx < entries.length - 1 && <View style={[styles.divider, { borderColor: color.border }]} />}
                </View>
              ))}
              
              {/* Inline delete button for mobile */}
              <TouchableOpacity 
                style={styles.clearBtn} 
                onPress={() => handleClearCell(entries)}
              >
                <Ionicons name="close-circle" size={20} color="#e53935" />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>Tap to add</Text>
              <Ionicons name="add-circle-outline" size={16} color="#3A6A80" />
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  // ─── RENDER MAIN ─────────────────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={styles.loadingText}>Loading schedule...</Text>
      </SafeAreaView>
    );
  }

  const scheduleForSelectedDay = getSlotsForDay(selectedDay);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={26} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Timetable</Text>
      </View>

      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Days Tab Switcher */}
        <View style={styles.tabContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabScroll}>
            {DAYS.map((day) => (
              <TouchableOpacity
                key={day}
                style={[styles.tabItem, selectedDay === day && styles.tabItemActive]}
                onPress={() => setSelectedDay(day)}
              >
                <Text style={[styles.tabText, selectedDay === day && styles.tabTextActive]}>
                  {DAY_LABELS[day]}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Timetable Content */}
        <View style={styles.timetableContent}>
          {scheduleForSelectedDay.length === 0 ? (
            <View style={styles.emptySchedule}>
              <Ionicons name="calendar-outline" size={48} color="#CBD5E1" />
              <Text style={styles.emptyScheduleTitle}>No slots configured</Text>
              <Text style={styles.emptyScheduleSub}>
                Go to the Setup tab to define period times for this day.
              </Text>
            </View>
          ) : (
            scheduleForSelectedDay.map(slot => renderMobileSlot(selectedDay, slot))
          )}
        </View>
      </ScrollView>

      {/* ─── EDIT SLOT MODAL ───────────────────────────────────────────────── */}
      <Modal visible={editModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Edit Slot</Text>
              <Text style={styles.modalSub}>
                {DAY_LABELS[currentSlot?.day]} • {currentSlot?.slot && fmtTime(currentSlot.slot.start_time)}
              </Text>
            </View>

            <ScrollView style={styles.modalBody}>
              {dialogAssignments.map((assignment, index) => {
                const teachersList = getTeachersForSubject(assignment.subject_id);
                return (
                  <View key={index} style={styles.assignmentCard}>
                    {dialogAssignments.length > 1 && (
                      <Text style={styles.assignmentSubHeader}>Assignment {index + 1}</Text>
                    )}
                    
                    {/* Subject Selector */}
                    <View style={styles.fieldContainer}>
                      <Text style={styles.fieldLabel}>Subject</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {subjects.map((s) => (
                          <TouchableOpacity
                            key={s.subject_id}
                            style={[styles.pickerChip, assignment.subject_id === s.subject_id && styles.pickerChipActive]}
                            onPress={() => {
                              const newAssign = [...dialogAssignments];
                              newAssign[index] = { subject_id: s.subject_id, teacher_id: "" };
                              setDialogAssignments(newAssign);
                            }}
                          >
                            <Text style={[styles.pickerChipText, assignment.subject_id === s.subject_id && styles.pickerChipTextActive]}>
                              {s.subject_name}
                            </Text>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                    </View>

                    {/* Teacher Selector */}
                    <View style={styles.fieldContainer}>
                      <Text style={styles.fieldLabel}>Teacher</Text>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {teachersList.length > 0 ? teachersList.map((t) => (
                          <TouchableOpacity
                            key={t.teacher_id}
                            style={[styles.pickerChip, assignment.teacher_id === t.teacher_id && styles.pickerChipActive]}
                            onPress={() => {
                              const newAssign = [...dialogAssignments];
                              newAssign[index].teacher_id = t.teacher_id;
                              setDialogAssignments(newAssign);
                            }}
                          >
                            <Text style={[styles.pickerChipText, assignment.teacher_id === t.teacher_id && styles.pickerChipTextActive]}>
                              {t.teacher_name}
                            </Text>
                          </TouchableOpacity>
                        )) : (
                          <Text style={styles.noTeacherText}>No teachers assigned to this subject for this class.</Text>
                        )}
                      </ScrollView>
                    </View>
                  </View>
                );
              })}
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalBtn, styles.cancelBtn]} onPress={() => setEditModalVisible(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.saveBtn]} onPress={handleSaveEdit}>
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ─── STYLES ─────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f7fb",
  },
  center: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 16, 
    color: "#6b7280",
    fontSize: 14,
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
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },

  // ─── Tabs ─────────────────────────────────────────────────────────────────
  tabContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
  },
  tabScroll: {
    padding: 4,
  },
  tabItem: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginRight: 4,
  },
  tabItemActive: {
    backgroundColor: "#0C1A22",
  },
  tabText: {
    fontWeight: "600",
    color: "#64748B",
    fontSize: 14,
  },
  tabTextActive: {
    color: "#fff",
  },

  // ─── Timetable Content ────────────────────────────────────────────────────
  timetableContent: {
    gap: 12,
  },
  emptySchedule: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
    backgroundColor: "#fff",
    borderRadius: 16,
  },
  emptyScheduleTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
    marginTop: 12,
  },
  emptyScheduleSub: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    marginTop: 4,
  },

  // ─── Slot Row ─────────────────────────────────────────────────────────────
  slotRow: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
    minHeight: 64,
    alignItems: "stretch",
  },
  breakRow: {
    backgroundColor: "rgba(245,216,0,0.05)",
    borderColor: "rgba(245,216,0,0.3)",
  },
  timeColumn: {
    width: 60,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRightWidth: 1,
    borderRightColor: "#E2E8F0",
    paddingVertical: 8,
  },
  periodLabel: {
    fontSize: 12,
    fontWeight: "800",
    color: "#0C1A22",
  },
  timeLabel: {
    fontSize: 10,
    color: "#64748B",
    marginTop: 2,
  },
  contentColumn: {
    flex: 1,
    padding: 10,
    justifyContent: "center",
  },

  // ─── Break Box ────────────────────────────────────────────────────────────
  breakBox: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  breakTitle: {
    fontWeight: "700",
    color: "#C9A800",
    fontSize: 16,
    letterSpacing: 1,
  },

  // ─── Subject Box ──────────────────────────────────────────────────────────
  subjectBox: {
    borderRadius: 8,
    borderWidth: 1.5,
    padding: 6,
    position: 'relative',
  },
  entryRow: {
    alignItems: "center",
    paddingVertical: 2,
  },
  subjectName: {
    fontWeight: "700",
    fontSize: 14,
    textAlign: "center",
  },
  teacherName: {
    fontSize: 11,
    opacity: 0.8,
    textAlign: "center",
  },
  divider: {
    height: 1,
    borderBottomWidth: 1,
    marginVertical: 4,
    opacity: 0.3,
    width: "100%",
  },
  clearBtn: {
    position: "absolute",
    top: -6,
    right: -6,
    backgroundColor: "#fff",
    borderRadius: 12,
  },

  // ─── Empty Box ─────────────────────────────────────────────────────────────
  emptyBox: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
    paddingVertical: 8,
  },
  emptyText: {
    fontSize: 14,
    color: "#94A3B8",
    fontWeight: "500",
  },

  // ─── Modal ─────────────────────────────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalContainer: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: "85%",
    minHeight: 400,
  },
  modalHeader: {
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    textAlign: "center",
  },
  modalSub: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    marginTop: 4,
  },
  modalBody: {
    flex: 1,
  },
  assignmentCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  assignmentSubHeader: {
    fontSize: 11,
    fontWeight: "700",
    color: "#5BB8D4",
    marginBottom: 8,
  },
  fieldContainer: {
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 6,
  },
  pickerChip: {
    backgroundColor: "#E2E8F0",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: "transparent",
  },
  pickerChipActive: {
    backgroundColor: "#0C1A22",
    borderColor: "#0C1A22",
  },
  pickerChipText: {
    fontSize: 13,
    color: "#475569",
  },
  pickerChipTextActive: {
    color: "#fff",
  },
  noTeacherText: {
    color: "#ef4444",
    fontSize: 12,
    fontStyle: "italic",
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 16,
  },
  modalBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelBtn: {
    backgroundColor: "#F1F5F9",
  },
  cancelBtnText: {
    color: "#475569",
    fontWeight: "600",
    fontSize: 15,
  },
  saveBtn: {
    backgroundColor: "#0C1A22",
  },
  saveBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 15,
  },
});

