import React, { useState, useEffect, useCallback, useContext, useMemo, useRef } from "react";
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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";
import {SafeAreaView} from "react-native-safe-area-context"

console.log(API_URL)

const { width } = Dimensions.get("window");
const isTablet = width > 768;

// ─── Constants ──────────────────────────────────────────────
const DAY_LABELS = { 1: "Mon", 2: "Tue", 3: "Wed", 4: "Thu", 5: "Fri", 6: "Sat" };
const DAYS = [1, 2, 3, 4, 5, 6];

const COLORS = [
  { bg: "#E0F4FB", border: "#5BB8D4", text: "#0C1A22" },
  { bg: "#e8f5e9", border: "#2E7D60", text: "#1A4A3A" },
  { bg: "rgba(245,216,0,0.15)", border: "#C9A800", text: "#7A6400" },
  { bg: "#f3e5f5", border: "#6a1b9a", text: "#4a148c" },
  { bg: "#fce4ec", border: "#880e4f", text: "#880e4f" },
  { bg: "#e0f7fa", border: "#006064", text: "#004d40" },
  { bg: "#f9fbe7", border: "#558b2f", text: "#33691e" },
  { bg: "#fbe9e7", border: "#C0381A", text: "#C0381A" },
];

const SCHOOL_NAMES = {
  1: "SFS Pre-Primary School",
  2: "SFS Primary School",
  3: "SFS Middle & High School",
  4: "SFS Junior College",
};

// ─── Helpers ──────────────────────────────────────────────
const fmtTime = (t) => {
  if (!t) return "";
  const [h, m] = t.split(":");
  const hr = parseInt(h);
  return `${hr > 12 ? hr - 12 : hr}:${m}${hr >= 12 ? "pm" : "am"}`;
};

const normalizeTime = (t) => {
  if (!t) return "";
  const parts = t.split(":");
  if (parts.length < 2) return t;
  return `${parts[0].padStart(2, "0")}:${parts[1].padStart(2, "0")}`;
};

// ─── Mobile Lecture Card ──────────────────────────────────
const MobileLectureCard = ({ slot, entries, getSubjectColor, lectureSlotNumberMap }) => {
  const entryList = Array.isArray(entries) ? entries : entries ? [entries] : [];
  const hasEntry = entryList.length > 0;

  if (slot.slot_type === "break") {
    return (
      <View style={styles.breakCard}>
        <View style={styles.breakAccent} />
        <View style={styles.breakContent}>
          <View style={styles.breakTime}>
            <Text style={styles.breakTimeText}>
              {fmtTime(slot.start_time)}
              {"\n"}
              {fmtTime(slot.end_time)}
            </Text>
          </View>
          <View style={styles.breakInfo}>
            <Text style={styles.breakLabel}>BREAK</Text>
          </View>
          <Text style={styles.breakEmoji}>☕</Text>
        </View>
      </View>
    );
  }

  const mainColor = hasEntry
    ? getSubjectColor(entryList[0].subject_id)
    : { bg: "#F8FBFC", border: "#C2E8F2", text: "#3A6A80" };

  const periodKey = `${normalizeTime(slot.start_time)}-${normalizeTime(slot.end_time)}`;
  const periodNumber = lectureSlotNumberMap[periodKey] || "";

  return (
    <View style={[styles.lectureCard, { borderColor: mainColor.border }]}>
      <View style={[styles.lectureAccent, { backgroundColor: mainColor.border }]} />
      <View style={styles.lectureContent}>
        <View style={styles.lectureTime}>
          <Text style={styles.lectureTimeText}>
            {fmtTime(slot.start_time)}
            {"\n"}
            {fmtTime(slot.end_time)}
          </Text>
        </View>
        <View style={styles.lectureInfo}>
          {hasEntry ? (
            entryList.map((entry, idx) => {
              const eColor = getSubjectColor(entry.subject_id);
              return (
                <View key={idx} style={[styles.lectureEntry, idx < entryList.length - 1 && styles.lectureEntryGap]}>
                  <Text style={[styles.lectureSubject, { color: eColor.text }]}>
                    {entry.subject_name}
                  </Text>
                  <Text style={[styles.lectureClass, { color: eColor.text, opacity: 0.85 }]}>
                    {entry.class_name} {entry.section_name}
                  </Text>
                </View>
              );
            })
          ) : (
            <Text style={styles.lectureEmpty}>—</Text>
          )}
        </View>
        <View style={styles.lecturePeriod}>
          <Text style={[styles.lecturePeriodText, { color: mainColor.text }]}>
            P{periodNumber}
          </Text>
        </View>
      </View>
    </View>
  );
};

// ─── Main Component ──────────────────────────────────────
export default function MyTimetableScreen({ navigation }) {
  const { userData } = useContext(AuthContext);
  const userId = userData?.user_id || userData?.userId;
  const schoolId = userData?.school_id || 1;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [timetable, setTimetable] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [selectedDay, setSelectedDay] = useState(1);

  const colorMapRef = useRef({});
  const colorIdxRef = useRef(0);

  const getSubjectColor = useCallback((subjectId) => {
    const key = String(subjectId);
    if (!colorMapRef.current[key]) {
      colorMapRef.current[key] = COLORS[colorIdxRef.current++ % COLORS.length];
    }
    return colorMapRef.current[key];
  }, []);

  // ─── Fetch Data ──────────────────────────────────────────
  const fetchData = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      // 1. Fetch teacher's timetable
      const ttRes = await fetch(`${API_URL}/timetable/teacher/${userId}`);
      let entries = await ttRes.json();
      if (schoolId) {
        entries = entries.filter(e => String(e.school_id) === String(schoolId));
      }
      setTimetable(entries);

      // 2. Fetch day schedules for all relevant schools
      const schoolIds = [...new Set([
        ...entries.map(e => e.school_id).filter(Boolean),
        parseInt(schoolId),
      ])];

      const schedulePromises = schoolIds.map(sid =>
        fetch(`${API_URL}/timetable/day-schedule?school_id=${sid}&all_classes=true`)
      );
      const scheduleResponses = await Promise.all(schedulePromises);
      const allSchedules = [];
      for (const res of scheduleResponses) {
        const data = await res.json();
        if (Array.isArray(data)) allSchedules.push(...data);
      }
      setSchedules(allSchedules);
    } catch (error) {
      console.error("Error fetching timetable:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [userId, schoolId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  // ─── Grouping Logic ──────────────────────────────────────
  const groupedTimetable = useMemo(() => {
    const groups = {};

    timetable.forEach(e => {
      const schoolId = e.school_id || "unknown";
      const className = (e.class_name || "").toLowerCase();
      const cleanClassName = className.replace(/\./g, "").replace(/\s+/g, " ").trim();

      const isNursery = e.class_id === 1 || cleanClassName === "nursery";
      const isKG = [2, 3].includes(e.class_id) ||
        cleanClassName.includes("jr kg") ||
        cleanClassName.includes("sr kg") ||
        cleanClassName.includes("lkg") ||
        cleanClassName.includes("ukg");

      let groupType = "other";
      let title = "Other Classes";
      if (isNursery) {
        groupType = "nursery";
        title = "Nursery Timetable";
      } else if (isKG) {
        groupType = "kg";
        title = "JR KG & SR KG Timetable";
      }

      const key = `${schoolId}_${groupType}`;
      if (!groups[key]) {
        groups[key] = {
          title,
          entries: [],
          classIds: [],
        };
      }

      groups[key].entries.push(e);
      if (!groups[key].classIds.includes(e.class_id)) {
        groups[key].classIds.push(e.class_id);
      }
    });

    return Object.values(groups).filter(g => g.entries.length > 0);
  }, [timetable]);

  // ─── Get slots for a day ─────────────────────────────────
  const getSlotsForDay = useCallback((group, day) => {
    const groupSchoolIds = [...new Set(group.entries.map(e => e.school_id).filter(Boolean))];
    const relevantSchedules = schedules.filter(s =>
      groupSchoolIds.includes(s.school_id) && (
        group.classIds.includes(s.class_id) ||
        (s.class_id === null && !schedules.some(os => os.school_id === s.school_id && group.classIds.includes(os.class_id) && os.day_type === s.day_type))
      )
    );

    const getSlots = (dayType) => {
      const s = relevantSchedules.find(rs => rs.day_type === dayType);
      return s?.slots || [];
    };

    const isSat = day === 6;
    const daySlots = isSat ? getSlots("saturday") : (getSlots("mon_wed") || getSlots("weekday") || []);
    return daySlots;
  }, [schedules]);

  // ─── Build lecture slot map ─────────────────────────────
  const buildLectureMap = useCallback((weekdaySlots) => {
    const map = {};
    let count = 0;
    weekdaySlots.forEach(s => {
      if (s.slot_type === "lecture") {
        count++;
        map[`${normalizeTime(s.start_time)}-${normalizeTime(s.end_time)}`] = count;
      }
    });
    return map;
  }, []);

  // ─── Render Group ─────────────────────────────────────────
  const renderGroup = (group, groupIndex) => {
    const schoolNames = [...new Set(group.entries.map(e => e.school_id).filter(Boolean))]
      .map(id => SCHOOL_NAMES[id] || `School ${id}`)
      .join(", ");

    const weekdaySlots = getSlotsForDay(group, 1); // use Monday as reference
    const lectureMap = buildLectureMap(weekdaySlots);

    // Get slots for selected day
    const daySlots = getSlotsForDay(group, selectedDay);

    return (
      <View key={groupIndex} style={styles.groupContainer}>
        {/* Group Header */}
        <View style={styles.groupHeader}>
          <Text style={styles.groupSchoolName}>{schoolNames || "School Timetable"}</Text>
          <View style={styles.groupTypeBadge}>
            <Text style={styles.groupTypeBadgeText}>{group.title}</Text>
          </View>
        </View>

        {/* Day Tabs */}
        <View style={styles.dayTabsContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dayTabsContent}>
            {DAYS.map(day => {
              const daySlotsForTab = getSlotsForDay(group, day);
              if (daySlotsForTab.length === 0) return null;
              const isActive = selectedDay === day;
              return (
                <TouchableOpacity
                  key={day}
                  style={[styles.dayTab, isActive && styles.dayTabActive]}
                  onPress={() => setSelectedDay(day)}
                >
                  <Text style={[styles.dayTabText, isActive && styles.dayTabTextActive]}>
                    {DAY_LABELS[day].substring(0, 3)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Lecture Cards */}
        <View style={styles.cardsContainer}>
          {daySlots.length === 0 ? (
            <View style={styles.emptySlots}>
              <Text style={styles.emptySlotsText}>
                {selectedDay === 6 ? "Saturday schedule not configured" : "No schedule configured"}
              </Text>
            </View>
          ) : (
            daySlots.map((slot, idx) => {
              const entries = group.entries.filter(e =>
                String(e.day_of_week) === String(selectedDay) &&
                normalizeTime(e.start_time) === normalizeTime(slot.start_time)
              );
              return (
                <MobileLectureCard
                  key={idx}
                  slot={slot}
                  entries={entries}
                  getSubjectColor={getSubjectColor}
                  lectureSlotNumberMap={lectureMap}
                />
              );
            })
          )}
        </View>
      </View>
    );
  };

  // ─── Loading State ──────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#5BB8D4" />
        <Text style={styles.loadingText}>Loading timetable...</Text>
      </SafeAreaView>
    );
  }

  // ─── Main Render ────────────────────────────────────────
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
          <View>
            <Text style={styles.headerTitle}>My Timetable</Text>
            <Text style={styles.headerSub}>
              Weekly schedule for {userData?.full_name || "Teacher"}
            </Text>
          </View>
        </View>

        {/* ─── Groups ──────────────────────────────────────────── */}
        {groupedTimetable.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="calendar-outline" size={48} color="#C2E8F2" />
            <Text style={styles.emptyTitle}>Timetable is not available</Text>
            <Text style={styles.emptySub}>
              Your teaching timetable has not been published yet.
            </Text>
          </View>
        ) : (
          groupedTimetable.map((group, index) => renderGroup(group, index))
        )}

        <View style={styles.footerSpacer} />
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
  footerSpacer: {
    height: 20,
  },

  // ─── Header ──────────────────────────────────────────────
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0C1A22",
  },
  headerSub: {
    fontSize: 13,
    color: "#3A6A80",
    marginTop: 2,
  },

  // ─── Group ──────────────────────────────────────────────
  groupContainer: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#C2E8F2",
    marginBottom: 16,
    overflow: "hidden",
  },
  groupHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#F2FAFD",
    borderBottomWidth: 1,
    borderBottomColor: "#C2E8F2",
    flexWrap: "wrap",
    gap: 4,
  },
  groupSchoolName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0C1A22",
    flex: 1,
  },
  groupTypeBadge: {
    backgroundColor: "#E0F4FB",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  groupTypeBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#3A6A80",
  },

  // ─── Day Tabs ────────────────────────────────────────────
  dayTabsContainer: {
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  dayTabsContent: {
    gap: 6,
    paddingHorizontal: 4,
  },
  dayTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#F1F5F9",
  },
  dayTabActive: {
    backgroundColor: "#0C1A22",
  },
  dayTabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
  },
  dayTabTextActive: {
    color: "#fff",
  },

  // ─── Cards ──────────────────────────────────────────────
  cardsContainer: {
    paddingHorizontal: 12,
    paddingVertical: 12,
  },

  // ─── Break Card ──────────────────────────────────────────
  breakCard: {
    flexDirection: "row",
    alignItems: "stretch",
    backgroundColor: "#FFFDF0",
    borderWidth: 1,
    borderColor: "rgba(245,216,0,0.4)",
    borderRadius: 12,
    marginBottom: 10,
    overflow: "hidden",
  },
  breakAccent: {
    width: 6,
    backgroundColor: "#C9A800",
  },
  breakContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  breakTime: {
    minWidth: 70,
    paddingRight: 10,
    borderRightWidth: 1,
    borderRightColor: "rgba(245,216,0,0.3)",
  },
  breakTimeText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#7A6400",
    lineHeight: 17,
  },
  breakInfo: {
    flex: 1,
    paddingLeft: 14,
  },
  breakLabel: {
    fontSize: 16,
    fontWeight: "800",
    color: "#C9A800",
    letterSpacing: 0.5,
  },
  breakEmoji: {
    fontSize: 22,
    paddingRight: 4,
  },

  // ─── Lecture Card ──────────────────────────────────────
  lectureCard: {
    flexDirection: "row",
    alignItems: "stretch",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 10,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 3,
    elevation: 1,
  },
  lectureAccent: {
    width: 6,
  },
  lectureContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  lectureTime: {
    minWidth: 70,
    paddingRight: 10,
    borderRightWidth: 1,
    borderRightColor: "rgba(0,0,0,0.05)",
  },
  lectureTimeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#3A6A80",
    lineHeight: 16,
  },
  lectureInfo: {
    flex: 1,
    paddingHorizontal: 10,
  },
  lectureEntry: {
    marginBottom: 2,
  },
  lectureEntryGap: {
    marginBottom: 4,
  },
  lectureSubject: {
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 18,
  },
  lectureClass: {
    fontSize: 12,
    fontWeight: "500",
  },
  lectureEmpty: {
    fontSize: 14,
    color: "#A8DBEE",
    fontStyle: "italic",
  },
  lecturePeriod: {
    paddingLeft: 6,
    paddingRight: 4,
  },
  lecturePeriodText: {
    fontSize: 14,
    fontWeight: "800",
  },

  // ─── Empty State ──────────────────────────────────────────
  emptyState: {
    paddingVertical: 60,
    alignItems: "center",
    backgroundColor: "#EDF7FB",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#C2E8F2",
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1B3A50",
    marginTop: 12,
  },
  emptySub: {
    fontSize: 14,
    color: "#5A7A96",
    textAlign: "center",
    marginTop: 4,
    paddingHorizontal: 30,
  },
  emptySlots: {
    paddingVertical: 20,
    alignItems: "center",
  },
  emptySlotsText: {
    fontSize: 13,
    color: "#9eaeb7",
    fontStyle: "italic",
  },
});