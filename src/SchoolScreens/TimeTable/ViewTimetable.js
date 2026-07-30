
// // ======


// import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   ActivityIndicator,
//   Alert,
//   SafeAreaView,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { useFocusEffect } from "@react-navigation/native";
// import { API_URL } from "@env";

// // ─── Constants ────────────────────────────────────────────
// const DAY_LABELS = { 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri', 6: 'Sat' };
// const DAYS = [1, 2, 3, 4, 5, 6];

// const COLORS = [
//   { bg: '#E0F4FB', border: '#5BB8D4', text: '#0C1A22' },
//   { bg: '#e8f5e9', border: '#2E7D60', text: '#1A4A3A' },
//   { bg: 'rgba(245,216,0,0.15)', border: '#C9A800', text: '#7A6400' },
//   { bg: '#f3e5f5', border: '#6a1b9a', text: '#4a148c' },
//   { bg: '#fce4ec', border: '#880e4f', text: '#880e4f' },
//   { bg: '#e0f7fa', border: '#006064', text: '#004d40' },
//   { bg: '#f9fbe7', border: '#558b2f', text: '#33691e' },
//   { bg: '#fbe9e7', border: '#C0381A', text: '#C0381A' },
// ];

// const fmtTime = (t) => {
//   if (!t) return '';
//   const [h, m] = t.split(':');
//   const hr = parseInt(h);
//   const period = hr >= 12 ? 'pm' : 'am';
//   const displayHr = hr > 12 ? hr - 12 : hr === 0 ? 12 : hr;
//   return `${displayHr}:${m}${period}`;
// };

// const parseTimetableResponse = (data) => {
//   if (data && typeof data === 'object' && !Array.isArray(data) && 'entries' in data) {
//     return {
//       approved: data.approved !== false,
//       publish_status: data.publish_status || (data.approved ? 'approved' : 'not_approved'),
//       message: data.message || (data.approved === false ? 'Timetable is not available' : ''),
//       entries: Array.isArray(data.entries) ? data.entries : [],
//     };
//   }
//   const entries = Array.isArray(data) ? data : [];
//   return {
//     approved: entries.length > 0,
//     publish_status: entries.length > 0 ? 'approved' : 'not_approved',
//     message: '',
//     entries,
//   };
// };

// // ─── Main Component ──────────────────────────────────────
// export default function TimetableViewScreen({ navigation, route }) {
//   const { classId } = route.params || {};
//   // IMPROVED: Try to get schoolId from params, fallback to path params, fallback to 1
//   const schoolId = route.params?.schoolId || route.params?.params?.schoolId || 1;

//   const [timetable, setTimetable] = useState([]);
//   const [schedules, setSchedules] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [className, setClassName] = useState('');
//   const [notAvailable, setNotAvailable] = useState(false);
//   const [publishStatus, setPublishStatus] = useState('not_approved');

//   const colorMapRef = useRef({});
//   const colorIdxRef = useRef(0);

//   const getColor = (id) => {
//     const key = String(id);
//     if (!colorMapRef.current[key]) {
//       colorMapRef.current[key] = COLORS[colorIdxRef.current++ % COLORS.length];
//     }
//     return colorMapRef.current[key];
//   };

//   // ─── Fetch Data ──────────────────────────────────────────
//   const fetchTimetable = useCallback(async () => {
//     if (!classId) {
//       setLoading(false);
//       return;
//     }

//     colorMapRef.current = {};
//     colorIdxRef.current = 0;
//     setLoading(true);

//     try {
//       const rawClassId = classId?.includes('_') ? classId.split('_')[0] : classId;

//       const timetableUrl = `${API_URL}/timetable?class_id=${classId}`;
//       const scheduleUrl = `${API_URL}/timetable/day-schedule?school_id=${schoolId}&class_id=${rawClassId}`;

//       console.log(`🟡 Fetching Timetable from: ${timetableUrl}`);
//       console.log(`🟡 Fetching Schedule from: ${scheduleUrl}`);

//       const [ttRes, schedRes] = await Promise.all([
//         fetch(timetableUrl, { headers: { Accept: 'application/json' } }),
//         fetch(scheduleUrl, { headers: { Accept: 'application/json' } }),
//       ]);

//       if (!ttRes.ok) throw new Error(`Timetable API Error: ${ttRes.status}`);
//       const ttText = await ttRes.text();
//       console.log(`✅ Timetable Raw JSON received (${ttText.length} chars)`);
//       const ttData = JSON.parse(ttText);

//       let schedData = [];
//       if (schedRes.ok) {
//         const schedText = await schedRes.text();
//         console.log(`✅ Schedule Raw JSON received (${schedText.length} chars)`);
//         schedData = JSON.parse(schedText);
//       }

//       const parsed = parseTimetableResponse(ttData);
//       console.log(`📊 Parsed Timetable: ${parsed.entries.length} entries found. Status: ${parsed.publish_status}`);

//       // Fetch class name manually if missing from entries
//       if (!parsed.entries.length || !parsed.entries[0].class_name) {
//         try {
//           const classRes = await fetch(`${API_URL}/classes?school_id=${schoolId}`, { headers: { Accept: 'application/json' } });
//           const classData = await classRes.json();
//           const foundClass = classData.find(c => String(c.class_id) === String(rawClassId));
//           if (foundClass) {
//             setClassName(`${foundClass.class_name || ''}${foundClass.section ? ` — ${foundClass.section}` : ''}`);
//           }
//         } catch (e) { /* ignore */ }
//       } else {
//         const first = parsed.entries[0];
//         setClassName(`${first.class_name || ''}${first.section_name ? ` — ${first.section_name}` : ''}`);
//       }

//       setPublishStatus(parsed.publish_status || (parsed.approved ? 'approved' : 'not_approved'));
//       setNotAvailable(!parsed.approved);
//       setTimetable(parsed.entries);
//       setSchedules(Array.isArray(schedData) ? schedData : []);

//     } catch (error) {
//       console.error('Error fetching timetable:', error);
//       Alert.alert('Error', 'Failed to load timetable');
//     } finally {
//       setLoading(false);
//     }
//   }, [classId, schoolId]);

//   useFocusEffect(
//     useCallback(() => {
//       fetchTimetable();
//     }, [fetchTimetable])
//   );

//   // ─── BRIDGE: Fix the ID Mismatch Logic ──────────────────
//   const { ttMap, lectureSlotNumberMap, weekdayAllSlots } = useMemo(() => {
//     // 1. Create a lookup map: `DayType` -> `Array of Slot IDs`
//     const scheduleIdMap = {};
//     const allSlotsMap = {};

//     schedules.forEach(schedule => {
//       const dayType = schedule.day_type; // "mon_wed", "thu_fri", "saturday"
//       scheduleIdMap[dayType] = {};
//       allSlotsMap[dayType] = schedule.slots || [];
      
//       schedule.slots.forEach(slot => {
//         // Map: `day_type` -> `slot_order` -> `time_slot_id`
//         scheduleIdMap[dayType][slot.slot_order] = slot.time_slot_id;
//       });
//     });

//     // 2. Helper to determine which day_type a specific `day` belongs to
//     const getDayType = (day) => {
//       if (day === 6) return 'saturday';
//       if (day >= 4) return 'thu_fri';
//       return 'mon_wed';
//     };

//     // 3. Build the Final TT Map
//     const m = {};
//     let matchedCount = 0;
//     let unmatchedCount = 0;

//     timetable.forEach(entry => {
//       const day = entry.day_of_week;
//       const dbSlotId = entry.time_slot_id;
//       const dayType = getDayType(day);
//       const scheduleSlots = scheduleIdMap[dayType];

//       if (!scheduleSlots) {
//         unmatchedCount++;
//         return;
//       }

//       let matchedSlotOrder = null;
//       for (const [order, id] of Object.entries(scheduleSlots)) {
//         if (id === dbSlotId) {
//           matchedSlotOrder = parseInt(order, 10);
//           break;
//         }
//       }

//       if (matchedSlotOrder !== null) {
//         const finalKey = `${String(day)}-${matchedSlotOrder}`;
//         if (!m[finalKey]) m[finalKey] = [];
//         m[finalKey].push(entry);
//         matchedCount++;
//       } else {
//         unmatchedCount++;
//       }
//     });

//     console.log(`🔗 Timetable Bridging: ${matchedCount} entries matched to slots. ${unmatchedCount} entries unmatched.`);
//     if(matchedCount > 0) console.log(`🎉 SUCCESS: Subjects will now appear on the screen!`);

//     // 4. Generate Schedule Slots for rendering
//     const wdSlots = allSlotsMap['mon_wed'] || allSlotsMap['weekday'] || [];
//     const sortedWdSlots = [...wdSlots].sort((a, b) => a.slot_order - b.slot_order);

//     const lecNumMap = sortedWdSlots.reduce((acc, slot) => {
//       if (slot.slot_type === 'lecture') {
//         acc[slot.time_slot_id] = slot.slot_order;
//       }
//       return acc;
//     }, {});

//     return { ttMap: m, lectureSlotNumberMap: lecNumMap, weekdayAllSlots: sortedWdSlots };
//   }, [schedules, timetable]);

//   // ─── Memoized Schedule Fetching ─────────────────────────
//   const weekdaySchedule = useMemo(() => schedules.find(s => s.day_type === 'mon_wed' || s.day_type === 'weekday') || null, [schedules]);
//   const thuFriSchedule = useMemo(() => schedules.find(s => s.day_type === 'thu_fri') || null, [schedules]);
//   const saturdaySchedule = useMemo(() => schedules.find(s => s.day_type === 'saturday') || null, [schedules]);

//   const getSlotsForDay = (day) => {
//     let sched;
//     if (day === 6) sched = saturdaySchedule;
//     else if (day >= 4) sched = thuFriSchedule || weekdaySchedule;
//     else sched = weekdaySchedule;
//     return (sched?.slots || []).sort((a, b) => a.slot_order - b.slot_order);
//   };

//   const isPrePrimary = String(schoolId) === "1";

//   // ─── Render ──────────────────────────────────────────────
//   if (loading) {
//     return (
//       <SafeAreaView style={styles.center}>
//         <ActivityIndicator size="large" color="#0C1A22" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading timetable...</Text>
//       </SafeAreaView>
//     );
//   }

//   const displayDays = isPrePrimary ? DAYS.filter(d => d !== 6) : DAYS;

//   return (
//     <SafeAreaView style={styles.container}>
//       <ScrollView contentContainerStyle={styles.scrollContainer}>
        
//         {/* ─── Header ────────────────────────────────────────── */}
//         <View style={styles.header}>
//           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={24} color="#111827" />
//           </TouchableOpacity>
//           <View style={styles.headerTextContainer}>
//             <Text style={styles.headerTitle}>Timetable</Text>
//             {className && <Text style={styles.headerSub}>{className}</Text>}
//           </View>
//           {publishStatus === 'approved' && (
//             <View style={styles.visibleBadge}>
//               <Ionicons name="eye" size={14} color="#1A4A3A" />
//               <Text style={styles.visibleBadgeText}>Visible</Text>
//             </View>
//           )}
//         </View>

//         {!className && timetable.length === 0 ? (
//           <View style={styles.emptyState}>
//             <Ionicons name="calendar-outline" size={56} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No timetable found</Text>
//             <Text style={styles.emptySub}>No timetable entries available for this class.</Text>
//           </View>
//         ) : notAvailable ? (
//           <View style={styles.notAvailableCard}>
//             <Ionicons name="lock-closed" size={40} color="#C9A800" />
//             <Text style={styles.notAvailableTitle}>Timetable is not available</Text>
//             <Text style={styles.notAvailableText}>
//               Your class timetable has not been published yet. Please check back later.
//             </Text>
//           </View>
//         ) : timetable.length === 0 ? (
//           <View style={styles.emptyState}>
//             <Ionicons name="calendar-outline" size={56} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No timetable entries</Text>
//             <Text style={styles.emptySub}>No timetable entries found for this class.</Text>
//           </View>
//         ) : (
//           <View style={styles.listContainer}>
//             {displayDays.map((day) => {
//               const isSaturday = day === 6;
//               const daySlots = getSlotsForDay(day);
//               const dayLabel = DAY_LABELS[day];

//               if (daySlots.length === 0) return null;

//               return (
//                 <View key={day} style={[styles.dayCard, isSaturday && styles.saturdayCard]}>
                  
//                   <View style={[styles.dayHeader, isSaturday && styles.saturdayHeader]}>
//                     <Text style={[styles.dayLabel, isSaturday && styles.saturdayLabel]}>
//                       {dayLabel}
//                     </Text>
//                     {isSaturday && <Text style={styles.saturdaySubLabel}>Sat Schedule</Text>}
//                   </View>

//                   <View style={styles.slotsContainer}>
//                     {daySlots.map((slot) => {
//                       const isBreak = slot.slot_type === 'break';
//                       const key = `${String(day)}-${String(slot.slot_order)}`;
//                       const entries = ttMap[key] || [];
//                       const hasEntry = entries.length > 0;
//                       const color = hasEntry ? getColor(entries[0].subject_id) : null;

//                       return (
//                         <View key={slot.time_slot_id} style={styles.slotRow}>
//                           <View style={styles.timeColumn}>
//                             {!isBreak && (
//                               <Text style={styles.periodLabel}>
//                                 {`P${slot.slot_order}`}
//                               </Text>
//                             )}
//                             <Text style={styles.timeLabel}>
//                               {fmtTime(slot.start_time)}
//                             </Text>
//                           </View>

//                           <View style={styles.contentColumn}>
//                             {isBreak ? (
//                               <View style={styles.breakBox}>
//                                 <Text style={styles.breakEmoji}>☕</Text>
//                                 <Text style={styles.breakText}>BREAK</Text>
//                               </View>
//                             ) : hasEntry ? (
//                               <View style={[styles.subjectBox, { backgroundColor: color.bg, borderColor: color.border }]}>
//                                 {entries.map((entry, idx) => (
//                                   <View key={entry.time_table_id || idx} style={styles.subjectRow}>
//                                     <Text style={[styles.subjectName, { color: color.text }]}>
//                                       {entry.subject_name}
//                                     </Text>
//                                     <Text style={[styles.teacherName, { color: color.text }]}>
//                                       {entry.teacher_name}
//                                     </Text>
//                                     {idx < entries.length - 1 && (
//                                       <View style={[styles.divider, { borderColor: color.border }]} />
//                                     )}
//                                   </View>
//                                 ))}
//                               </View>
//                             ) : (
//                               <View style={styles.emptyBox}>
//                                 <Text style={styles.emptyBoxText}>—</Text>
//                               </View>
//                             )}
//                           </View>
//                         </View>
//                       );
//                     })}
//                   </View>
//                 </View>
//               );
//             })}
//           </View>
//         )}
//       </ScrollView>
//     </SafeAreaView>
//   );
// }

// // ─── Styles ──────────────────────────────────────────────
// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#F2FAFD" },
//   scrollContainer: { padding: 16, paddingBottom: 40 },
//   center: { flex: 1, justifyContent: "center", alignItems: "center" },
//   header: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
//   backButton: { padding: 4, marginRight: 8 },
//   headerTextContainer: { flex: 1 },
//   headerTitle: { fontSize: 22, fontWeight: "700", color: "#0C1A22" },
//   headerSub: { fontSize: 13, color: "#3A6A80", marginTop: 2 },
//   visibleBadge: { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(26,74,58,0.12)", paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, gap: 6 },
//   visibleBadgeText: { fontSize: 12, fontWeight: "700", color: "#1A4A3A" },
//   emptyState: { flex: 1, justifyContent: "center", alignItems: "center", paddingTop: 60 },
//   emptyTitle: { fontSize: 18, fontWeight: "700", color: "#0C1A22", marginTop: 12 },
//   emptySub: { fontSize: 14, color: "#64748B", textAlign: "center", marginTop: 4 },
//   notAvailableCard: { padding: 24, backgroundColor: "#EDF7FB", borderRadius: 16, alignItems: "center", borderWidth: 1, borderColor: "#C9A800", marginTop: 10 },
//   notAvailableTitle: { fontSize: 18, fontWeight: "700", color: "#1B3A50", marginTop: 12 },
//   notAvailableText: { fontSize: 14, color: "#5A7A96", textAlign: "center", marginTop: 8, lineHeight: 20 },
//   listContainer: { gap: 16 },
//   dayCard: { backgroundColor: "#FFFFFF", borderRadius: 16, overflow: "hidden", borderWidth: 1, borderColor: "#E2E8F0", shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2 },
//   saturdayCard: { borderColor: "rgba(245,216,0,0.5)" },
//   dayHeader: { backgroundColor: "#0C1A22", paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: "#E2E8F0" },
//   saturdayHeader: { backgroundColor: "rgba(245,216,0,0.15)" },
//   dayLabel: { fontSize: 16, fontWeight: "800", color: "#FFFFFF" },
//   saturdayLabel: { color: "#C9A800" },
//   saturdaySubLabel: { fontSize: 11, color: "#7A6400", fontWeight: "600", marginTop: 2 },
//   slotsContainer: { padding: 12, gap: 8 },
//   slotRow: { flexDirection: "row", alignItems: "stretch", gap: 12, minHeight: 56 },
//   timeColumn: { width: 60, justifyContent: "center", alignItems: "center", backgroundColor: "#F8FAFC", borderRadius: 8, paddingVertical: 4 },
//   periodLabel: { fontSize: 12, fontWeight: "800", color: "#0C1A22" },
//   timeLabel: { fontSize: 10, color: "#64748B", fontWeight: "500" },
//   contentColumn: { flex: 1 },
//   breakBox: { flex: 1, minHeight: 56, backgroundColor: "rgba(245,216,0,0.10)", borderWidth: 1.5, borderColor: "#C9A800", borderStyle: "dashed", borderRadius: 12, justifyContent: "center", alignItems: "center", flexDirection: "row", gap: 6 },
//   breakEmoji: { fontSize: 16 },
//   breakText: { fontWeight: "700", color: "#C9A800", fontSize: 12 },
//   subjectBox: { flex: 1, minHeight: 56, borderWidth: 1.5, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 12, justifyContent: "center" },
//   subjectRow: { alignItems: "center" },
//   subjectName: { fontWeight: "700", fontSize: 13, textAlign: "center" },
//   teacherName: { fontSize: 10, opacity: 0.7, textAlign: "center", marginTop: 1 },
//   divider: { height: 1, borderBottomWidth: 1, marginVertical: 4, opacity: 0.3, width: "100%" },
//   emptyBox: { flex: 1, minHeight: 56, backgroundColor: "#f5f8fa", borderWidth: 1, borderColor: "#dde8ee", borderStyle: "dashed", borderRadius: 12, justifyContent: "center", alignItems: "center" },
//   emptyBoxText: { fontSize: 16, color: "#c5d8e3" },
// });
// =========


// screens/Timetable/TimetableViewScreen.js
import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

// ─── Constants ────────────────────────────────────────────
const DAY_LABELS = { 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri', 6: 'Sat' };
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

const parseTimetableResponse = (data) => {
  if (data && typeof data === 'object' && !Array.isArray(data) && 'entries' in data) {
    return {
      approved: data.approved !== false,
      publish_status: data.publish_status || (data.approved ? 'approved' : 'not_approved'),
      message: data.message || (data.approved === false ? 'Timetable is not available' : ''),
      entries: Array.isArray(data.entries) ? data.entries : [],
    };
  }
  const entries = Array.isArray(data) ? data : [];
  return {
    approved: entries.length > 0,
    publish_status: entries.length > 0 ? 'approved' : 'not_approved',
    message: '',
    entries,
  };
};

// ─── Main Component ──────────────────────────────────────
export default function TimetableViewScreen({ navigation, route }) {
  const { classId } = route.params || {};
  const schoolId = route.params?.schoolId || route.params?.params?.schoolId || 1;

  const [timetable, setTimetable] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [className, setClassName] = useState('');
  const [notAvailable, setNotAvailable] = useState(false);
  const [publishStatus, setPublishStatus] = useState('not_approved');

  const colorMapRef = useRef({});
  const colorIdxRef = useRef(0);

  const getColor = (id) => {
    const key = String(id);
    if (!colorMapRef.current[key]) {
      colorMapRef.current[key] = COLORS[colorIdxRef.current++ % COLORS.length];
    }
    return colorMapRef.current[key];
  };

  // ─── Fetch Data ──────────────────────────────────────────
  const fetchTimetable = useCallback(async () => {
    if (!classId) {
      setLoading(false);
      return;
    }

    colorMapRef.current = {};
    colorIdxRef.current = 0;
    setLoading(true);

    try {
      const rawClassId = classId?.includes('_') ? classId.split('_')[0] : classId;

      const timetableUrl = `${API_URL}/timetable?class_id=${classId}`;
      const scheduleUrl = `${API_URL}/timetable/day-schedule?school_id=${schoolId}&class_id=${rawClassId}`;

      console.log(`🟡 Fetching Timetable from: ${timetableUrl}`);
      console.log(`🟡 Fetching Schedule from: ${scheduleUrl}`);

      const [ttRes, schedRes] = await Promise.all([
        fetch(timetableUrl),
        fetch(scheduleUrl),
      ]);

      const ttData = await ttRes.json();
      const schedData = await schedRes.json();

      const parsed = parseTimetableResponse(ttData);
      console.log(`📊 Parsed Timetable: ${parsed.entries.length} entries found. Status: ${parsed.publish_status}`);

      if (parsed.entries?.length) {
        const first = parsed.entries[0];
        setClassName(`${first.class_name || ''}${first.section_name ? ` — ${first.section_name}` : ''}`);
      }

      setPublishStatus(parsed.publish_status || (parsed.approved ? 'approved' : 'not_approved'));
      setNotAvailable(!parsed.approved);
      setTimetable(parsed.entries);
      setSchedules(Array.isArray(schedData) ? schedData : []);

    } catch (error) {
      console.error('Error fetching timetable:', error);
      Alert.alert('Error', 'Failed to load timetable');
    } finally {
      setLoading(false);
    }
  }, [classId, schoolId]);

  useFocusEffect(
    useCallback(() => {
      fetchTimetable();
    }, [fetchTimetable])
  );

  // ─── Build TT Map ──────────────────────────────────────────
  const { ttMap, weekdayAllSlots, saturdayAllSlots } = useMemo(() => {
    // Build map: day_of_week_time_slot_id -> entries
    const m = {};
    timetable.forEach(entry => {
      const key = `${String(entry.day_of_week)}-${String(entry.time_slot_id)}`;
      if (!m[key]) m[key] = [];
      m[key].push(entry);
    });
    console.log(`🔗 Built TT Map with ${Object.keys(m).length} unique day-slot combinations`);

    // Find schedules
    const wdSchedule = schedules.find(s => s.day_type === 'mon_wed' || s.day_type === 'weekday');
    const thuFriSchedule = schedules.find(s => s.day_type === 'thu_fri');
    const satSchedule = schedules.find(s => s.day_type === 'saturday');

    // Use Thu/Fri if available, else Mon/Wed for Thu/Fri days
    const thuFriSlots = thuFriSchedule?.slots || wdSchedule?.slots || [];
    const wdSlots = wdSchedule?.slots || [];
    const satSlots = satSchedule?.slots || [];

    // For debugging
    console.log(`📋 Mon/Wed slots: ${wdSlots.length}, Thu/Fri slots: ${thuFriSlots.length}, Sat slots: ${satSlots.length}`);

    return {
      ttMap: m,
      weekdayAllSlots: wdSlots,
      thuFriAllSlots: thuFriSlots,
      saturdayAllSlots: satSlots,
    };
  }, [schedules, timetable]);

  // ─── Get Slots for Day ──────────────────────────────────
  const getSlotsForDay = (day) => {
    if (day === 6) {
      // Saturday
      return saturdayAllSlots.sort((a, b) => a.slot_order - b.slot_order);
    }
    if (day >= 4) {
      // Thursday/Friday - use thu_fri schedule, fallback to mon_wed
      const thuFriSlots = schedules.find(s => s.day_type === 'thu_fri')?.slots || [];
      if (thuFriSlots.length > 0) {
        return thuFriSlots.sort((a, b) => a.slot_order - b.slot_order);
      }
    }
    // Monday-Wednesday or fallback
    return weekdayAllSlots.sort((a, b) => a.slot_order - b.slot_order);
  };

  const isPrePrimary = String(schoolId) === "1";
  const displayDays = isPrePrimary ? DAYS.filter(d => d !== 6) : DAYS;

  // ─── Render ──────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading timetable...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        
        {/* ─── Header ────────────────────────────────────────── */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Timetable</Text>
            {className && <Text style={styles.headerSub}>{className}</Text>}
          </View>
          {publishStatus === 'approved' && (
            <View style={styles.visibleBadge}>
              <Ionicons name="eye" size={14} color="#1A4A3A" />
              <Text style={styles.visibleBadgeText}>Visible</Text>
            </View>
          )}
        </View>

        {!className && timetable.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={56} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No timetable found</Text>
            <Text style={styles.emptySub}>No timetable entries available for this class.</Text>
          </View>
        ) : notAvailable ? (
          <View style={styles.notAvailableCard}>
            <Ionicons name="lock-closed" size={40} color="#C9A800" />
            <Text style={styles.notAvailableTitle}>Timetable is not available</Text>
            <Text style={styles.notAvailableText}>
              Your class timetable has not been published yet. Please check back later.
            </Text>
          </View>
        ) : timetable.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={56} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No timetable entries</Text>
            <Text style={styles.emptySub}>No timetable entries found for this class.</Text>
          </View>
        ) : (
          <View style={styles.listContainer}>
            {displayDays.map((day) => {
              const isSaturday = day === 6;
              const daySlots = getSlotsForDay(day);
              const dayLabel = DAY_LABELS[day];

              // Skip if no slots for this day
              if (daySlots.length === 0) return null;

              return (
                <View key={day} style={[styles.dayCard, isSaturday && styles.saturdayCard]}>
                  
                  <View style={[styles.dayHeader, isSaturday && styles.saturdayHeader]}>
                    <Text style={[styles.dayLabel, isSaturday && styles.saturdayLabel]}>
                      {dayLabel}
                    </Text>
                    {isSaturday && <Text style={styles.saturdaySubLabel}>Saturday Schedule</Text>}
                  </View>

                  <View style={styles.slotsContainer}>
                    {daySlots.map((slot) => {
                      const isBreak = slot.slot_type === 'break';
                      // Key format: day_of_week-time_slot_id (matching the ttMap)
                      const key = `${String(day)}-${String(slot.time_slot_id)}`;
                      const entries = ttMap[key] || [];
                      const hasEntry = entries.length > 0;
                      const color = hasEntry ? getColor(entries[0].subject_id) : null;

                      return (
                        <View key={slot.time_slot_id} style={styles.slotRow}>
                          <View style={styles.timeColumn}>
                            {!isBreak && (
                              <Text style={styles.periodLabel}>
                                {`P${slot.slot_order}`}
                              </Text>
                            )}
                            <Text style={styles.timeLabel}>
                              {fmtTime(slot.start_time)}
                            </Text>
                            <Text style={[styles.timeLabel, { fontSize: 8, color: '#94A3B8' }]}>
                              {fmtTime(slot.end_time)}
                            </Text>
                          </View>

                          <View style={styles.contentColumn}>
                            {isBreak ? (
                              <View style={styles.breakBox}>
                                <Text style={styles.breakEmoji}>☕</Text>
                                <Text style={styles.breakText}>BREAK</Text>
                              </View>
                            ) : hasEntry ? (
                              <View style={[styles.subjectBox, { backgroundColor: color.bg, borderColor: color.border }]}>
                                {entries.map((entry, idx) => (
                                  <View key={entry.time_table_id || idx} style={styles.subjectRow}>
                                    <Text style={[styles.subjectName, { color: color.text }]}>
                                      {entry.subject_name}
                                    </Text>
                                    <Text style={[styles.teacherName, { color: color.text }]}>
                                      {entry.teacher_name}
                                    </Text>
                                    {idx < entries.length - 1 && (
                                      <View style={[styles.divider, { borderColor: color.border }]} />
                                    )}
                                  </View>
                                ))}
                              </View>
                            ) : (
                              <View style={styles.emptyBox}>
                                <Text style={styles.emptyBoxText}>—</Text>
                              </View>
                            )}
                          </View>
                        </View>
                      );
                    })}
                  </View>
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F2FAFD" },
  scrollContainer: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  
  header: { 
    flexDirection: "row", 
    alignItems: "center", 
    marginBottom: 20,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  backButton: { padding: 4, marginRight: 8 },
  headerTextContainer: { flex: 1 },
  headerTitle: { fontSize: 20, fontWeight: "700", color: "#0C1A22" },
  headerSub: { fontSize: 13, color: "#3A6A80", marginTop: 2 },
  visibleBadge: { 
    flexDirection: "row", 
    alignItems: "center", 
    backgroundColor: "rgba(26,74,58,0.12)", 
    paddingHorizontal: 10, 
    paddingVertical: 4, 
    borderRadius: 16, 
    gap: 4 
  },
  visibleBadgeText: { fontSize: 11, fontWeight: "700", color: "#1A4A3A" },
  
  emptyState: { 
    flex: 1, 
    justifyContent: "center", 
    alignItems: "center", 
    paddingTop: 60 
  },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: "#0C1A22", marginTop: 12 },
  emptySub: { fontSize: 14, color: "#64748B", textAlign: "center", marginTop: 4 },
  
  notAvailableCard: { 
    padding: 24, 
    backgroundColor: "#EDF7FB", 
    borderRadius: 16, 
    alignItems: "center", 
    borderWidth: 1, 
    borderColor: "#C9A800", 
    marginTop: 10 
  },
  notAvailableTitle: { fontSize: 18, fontWeight: "700", color: "#1B3A50", marginTop: 12 },
  notAvailableText: { fontSize: 14, color: "#5A7A96", textAlign: "center", marginTop: 8, lineHeight: 20 },
  
  listContainer: { gap: 16 },
  
  dayCard: { 
    backgroundColor: "#FFFFFF", 
    borderRadius: 12, 
    overflow: "hidden", 
    borderWidth: 1, 
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 2,
    elevation: 1,
  },
  saturdayCard: { borderColor: "rgba(245,216,0,0.4)" },
  
  dayHeader: { 
    backgroundColor: "#0C1A22", 
    paddingVertical: 10, 
    paddingHorizontal: 14,
  },
  saturdayHeader: { backgroundColor: "rgba(245,216,0,0.12)" },
  dayLabel: { fontSize: 15, fontWeight: "800", color: "#FFFFFF" },
  saturdayLabel: { color: "#C9A800" },
  saturdaySubLabel: { fontSize: 10, color: "#7A6400", fontWeight: "600", marginTop: 1 },
  
  slotsContainer: { padding: 10, gap: 6 },
  
  slotRow: { 
    flexDirection: "row", 
    alignItems: "stretch", 
    gap: 10, 
    minHeight: 50 
  },
  
  timeColumn: { 
    width: 55, 
    justifyContent: "center", 
    alignItems: "center", 
    backgroundColor: "#F8FAFC", 
    borderRadius: 8, 
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  periodLabel: { fontSize: 11, fontWeight: "800", color: "#0C1A22" },
  timeLabel: { fontSize: 9, color: "#64748B", fontWeight: "500" },
  
  contentColumn: { flex: 1 },
  
  breakBox: { 
    flex: 1, 
    minHeight: 50, 
    backgroundColor: "rgba(245,216,0,0.08)", 
    borderWidth: 1.5, 
    borderColor: "#C9A800", 
    borderStyle: "dashed", 
    borderRadius: 8, 
    justifyContent: "center", 
    alignItems: "center", 
    flexDirection: "row", 
    gap: 4 
  },
  breakEmoji: { fontSize: 16 },
  breakText: { fontWeight: "700", color: "#C9A800", fontSize: 11 },
  
  subjectBox: { 
    flex: 1, 
    minHeight: 50, 
    borderWidth: 1.5, 
    borderRadius: 8, 
    paddingVertical: 6, 
    paddingHorizontal: 10, 
    justifyContent: "center" 
  },
  subjectRow: { alignItems: "center" },
  subjectName: { fontWeight: "700", fontSize: 12, textAlign: "center" },
  teacherName: { fontSize: 9, opacity: 0.7, textAlign: "center", marginTop: 1 },
  divider: { height: 1, borderBottomWidth: 1, marginVertical: 3, opacity: 0.3, width: "100%" },
  
  emptyBox: { 
    flex: 1, 
    minHeight: 50, 
    backgroundColor: "#f5f8fa", 
    borderWidth: 1, 
    borderColor: "#dde8ee", 
    borderStyle: "dashed", 
    borderRadius: 8, 
    justifyContent: "center", 
    alignItems: "center" 
  },
  emptyBoxText: { fontSize: 14, color: "#c5d8e3" },
});
