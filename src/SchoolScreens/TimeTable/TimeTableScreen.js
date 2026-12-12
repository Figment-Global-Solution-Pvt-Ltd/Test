import React, { useState, useEffect, useCallback, useContext, useMemo, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Dimensions,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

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

// ─── Helpers ──────────────────────────────────────────────
const fmtTime = (t) => {
  if (!t) return "";
  const [h, m] = t.split(":");
  const hr = parseInt(h);
  return `${hr > 12 ? hr - 12 : hr}:${m}${hr >= 12 ? "pm" : "am"}`;
};

const getColor = (() => {
  const colorMap = {};
  let idx = 0;
  return (id) => {
    const key = String(id);
    if (!colorMap[key]) {
      colorMap[key] = COLORS[idx++ % COLORS.length];
    }
    return colorMap[key];
  };
})();

// ─── Main Component ──────────────────────────────────────
export default function TimetableScreen({ navigation, route }) {
  const { userData } = useContext(AuthContext);
  const classId = route?.params?.classId || userData?.class_id || null;
  const schoolId = route?.params?.schoolId || userData?.school_id || 1;

  const role = userData?.role || "ADMIN";
  const isStudent = role === "STUDENT";
  const canManagePublish = ["ADMIN", "OFFICE_ADMIN", "HEAD_MASTER", "HEAD_MINISTER", "VICE_PRINCIPAL", "SUPERVISOR"].includes(role);
  const hasCurrentSessionPayment = userData?.has_current_session_payment !== false;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [timetable, setTimetable] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [className, setClassName] = useState("");
  const [notAvailable, setNotAvailable] = useState(false);
  const [publishStatus, setPublishStatus] = useState("not_approved");
  const [togglingPublish, setTogglingPublish] = useState(false);

  const colorMapRef = useRef({});
  const colorIdxRef = useRef(0);

  const getColorForSubject = (id) => {
    const key = String(id);
    if (!colorMapRef.current[key]) {
      colorMapRef.current[key] = COLORS[colorIdxRef.current++ % COLORS.length];
    }
    return colorMapRef.current[key];
  };

  // ─── Fetch Data ──────────────────────────────────────────
  const fetchData = useCallback(async () => {
    if (!classId) {
      setLoading(false);
      return;
    }

    if (!hasCurrentSessionPayment) {
      setLoading(false);
      setTimetable([]);
      setSchedules([]);
      setNotAvailable(true);
      return;
    }

    colorMapRef.current = {};
    colorIdxRef.current = 0;
    setLoading(true);

    try {
      const rawClassId = classId?.includes("_") ? classId.split("_")[0] : classId;

      // Fetch timetable and day schedule
      const [ttRes, schedRes] = await Promise.all([
        fetch(`${API_URL}/timetable?class_id=${classId}`),
        fetch(`${API_URL}/timetable/day-schedule?school_id=${schoolId}&class_id=${rawClassId}`),
      ]);

      const ttData = ttRes.ok ? await ttRes.json() : {};
      const schedData = schedRes.ok ? await schedRes.json() : [];

      // Parse timetable response (matching React's parseTimetableResponse)
      const parsed = parseTimetable(ttData);
      setPublishStatus(parsed.publish_status || (parsed.approved ? "approved" : "not_approved"));
      setNotAvailable(!canManagePublish && !parsed.approved);
      setTimetable(parsed.entries || []);
      setSchedules(Array.isArray(schedData) ? schedData : []);

      if (parsed.entries?.length) {
        const first = parsed.entries[0];
        setClassName(`${first.class_name || ""}${first.section_name ? ` — ${first.section_name}` : ""}`);
      }
    } catch (error) {
      console.error("Error fetching timetable:", error);
      Alert.alert("Error", "Failed to load timetable.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [classId, schoolId, hasCurrentSessionPayment, canManagePublish]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  // ─── Parse Timetable (matches React logic) ──────────────
  const parseTimetable = (data) => {
    const entries = data.entries || [];
    const approved = data.approved || false;
    const publish_status = data.publish_status || (approved ? "approved" : "not_approved");
    return { entries, approved, publish_status };
  };

  // ─── Memoized Data ───────────────────────────────────────
  const ttMap = useMemo(() => {
    const m = {};
    timetable.forEach((e) => {
      const key = `${String(e.day_of_week)}-${String(e.time_slot_id)}`;
      if (!m[key]) m[key] = [];
      m[key].push(e);
    });
    return m;
  }, [timetable]);

  const weekdaySchedule = useMemo(() => {
    const slotIds = new Set(timetable.map((e) => String(e.time_slot_id)));
    return (
      schedules.find(
        (s) =>
          (s.day_type === "mon_wed" || s.day_type === "weekday") &&
          (slotIds.size === 0 || s.slots.some((sl) => slotIds.has(String(sl.time_slot_id))))
      ) ||
      schedules.find((s) => s.day_type === "mon_wed") ||
      schedules.find((s) => s.day_type === "weekday") ||
      null
    );
  }, [schedules, timetable]);

  const thuFriSchedule = useMemo(() => {
    const slotIds = new Set(timetable.map((e) => String(e.time_slot_id)));
    return (
      schedules.find(
        (s) =>
          s.day_type === "thu_fri" &&
          (slotIds.size === 0 || s.slots.some((sl) => slotIds.has(String(sl.time_slot_id))))
      ) ||
      schedules.find((s) => s.day_type === "thu_fri") ||
      null
    );
  }, [schedules, timetable]);

  const saturdaySchedule = useMemo(() => {
    const slotIds = new Set(timetable.map((e) => String(e.time_slot_id)));
    return (
      schedules.find(
        (s) =>
          s.day_type === "saturday" &&
          (slotIds.size === 0 || s.slots.some((sl) => slotIds.has(String(sl.time_slot_id))))
      ) ||
      schedules.find((s) => s.day_type === "saturday") ||
      null
    );
  }, [schedules, timetable]);

  const weekdayAllSlots = weekdaySchedule?.slots || [];
  const saturdayAllSlots = saturdaySchedule?.slots || [];
  const maxColumnCount = Math.max(weekdayAllSlots.length, saturdayAllSlots.length, 0);

  const getSlotsForDay = (day) => {
    if (day === 6) return saturdaySchedule?.slots || [];
    if (day >= 4) return thuFriSchedule?.slots || weekdaySchedule?.slots || [];
    return weekdaySchedule?.slots || [];
  };

  const weekdayLectureSlots = weekdayAllSlots.filter((s) => s.slot_type === "lecture");
  const lectureSlotNumberMap = useMemo(() => {
    return weekdayLectureSlots.reduce((acc, slot, index) => {
      acc[String(slot.time_slot_id)] = index + 1;
      return acc;
    }, {});
  }, [weekdayLectureSlots]);

  // ─── Handle Publish Toggle (Admin only) ─────────────────
  const handlePublishToggle = async () => {
    const next = publishStatus === "approved" ? "not_approved" : "approved";
    setTogglingPublish(true);
    try {
      const response = await fetch(`${API_URL}/timetable/publish-status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ class_id: classId, status: next }),
      });
      if (!response.ok) throw new Error("Update failed");
      setPublishStatus(next);
      Alert.alert("Success", next === "approved" ? "Timetable is now visible to students and Teachers" : "Timetable hidden from students and Teachers");
    } catch (error) {
      Alert.alert("Error", "Failed to update timetable visibility.");
    } finally {
      setTogglingPublish(false);
    }
  };

  // ─── Render Header ───────────────────────────────────────
  const renderHeader = () => {
    // Period header row
    return (
      <View style={styles.headerRow}>
        <View style={[styles.headerCell, styles.dayHeaderCell]}>
          <Text style={styles.headerText}>DAY</Text>
        </View>
        {weekdayAllSlots.map((slot) => {
          const periodNum = lectureSlotNumberMap[String(slot.time_slot_id)] || "";
          const isBreak = slot.slot_type === "break";
          return (
            <View
              key={slot.time_slot_id}
              style={[
                styles.headerCell,
                styles.periodHeaderCell,
                isBreak && styles.breakHeaderCell,
              ]}
            >
              <Text
                style={[
                  styles.headerText,
                  isBreak && styles.breakHeaderText,
                ]}
              >
                {isBreak ? "☕" : `P${periodNum}`}
              </Text>
            </View>
          );
        })}
      </View>
    );
  };

  // ─── Render Time Row ─────────────────────────────────────
  const renderTimeRow = (slots) => {
    return (
      <View style={[styles.headerRow, styles.timeRow]}>
        <View style={[styles.headerCell, styles.dayHeaderCell, styles.timeCell]}>
          <Text style={styles.timeText}>Time</Text>
        </View>
        {slots.map((slot) => {
          const isBreak = slot.slot_type === "break";
          return (
            <View
              key={slot.time_slot_id}
              style={[
                styles.headerCell,
                styles.periodHeaderCell,
                isBreak && styles.breakTimeCell,
              ]}
            >
              <Text
                style={[
                  styles.timeText,
                  isBreak && styles.breakTimeText,
                ]}
              >
                {fmtTime(slot.start_time)}–{fmtTime(slot.end_time)}
              </Text>
            </View>
          );
        })}
      </View>
    );
  };

  // ─── Render Day Row ──────────────────────────────────────
  const renderDayRow = (day, index) => {
    const isSaturday = day === 6;
    const daySlots = getSlotsForDay(day);
    const isPrimarySchool = String(schoolId) === "1";
    const fillerCount = Math.max(0, maxColumnCount - daySlots.length);

    return (
      <View key={day} style={[styles.dayRow, index % 2 === 0 ? styles.rowEven : styles.rowOdd]}>
        <View style={[styles.dayCell, isSaturday && styles.saturdayDayCell]}>
          <Text style={[styles.dayLabel, isSaturday && styles.saturdayDayLabel]}>
            {DAY_LABELS[day]}
          </Text>
        </View>

        {daySlots.map((slot) => {
          const isBreak = slot.slot_type === "break";
          const entries = ttMap[`${String(day)}-${String(slot.time_slot_id)}`] || [];
          const hasEntry = entries.length > 0;
          const color = hasEntry ? getColorForSubject(entries[0].subject_id) : null;

          if (isBreak) {
            return (
              <View
                key={slot.time_slot_id}
                style={[styles.periodCell, styles.breakPeriodCell]}
              >
                <View style={styles.breakContent}>
                  <Text style={styles.breakIcon}>☕</Text>
                  <Text style={styles.breakLabel}>BREAK</Text>
                </View>
              </View>
            );
          }

          return (
            <View
              key={slot.time_slot_id}
              style={[styles.periodCell, hasEntry && styles.entryCell]}
            >
              {hasEntry ? (
                <View
                  style={[
                    styles.entryContent,
                    { backgroundColor: color.bg, borderColor: color.border },
                  ]}
                >
                  {entries.map((entry, idx) => (
                    <View key={entry.time_table_id || idx} style={styles.entryItem}>
                      <Text
                        style={[
                          styles.subjectName,
                          { color: color.text },
                          entries.length > 1 && styles.subjectNameSmall,
                        ]}
                        numberOfLines={1}
                      >
                        {entry.subject_name}
                      </Text>
                      <Text
                        style={[
                          styles.teacherName,
                          { color: color.text, opacity: 0.7 },
                          entries.length > 1 && styles.teacherNameSmall,
                        ]}
                        numberOfLines={1}
                      >
                        {entry.teacher_name}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : (
                <View style={styles.emptyEntry}>
                  <Text style={styles.emptyText}>—</Text>
                </View>
              )}
            </View>
          );
        })}

        {/* Filler cells to maintain grid */}
        {Array.from({ length: fillerCount }).map((_, fi) => (
          <View key={`filler-${fi}`} style={styles.periodCell} />
        ))}
      </View>
    );
  };

  // ─── Render Saturday Time Row ────────────────────────────
  const renderSaturdayTimeRow = () => {
    if (!saturdaySchedule || saturdayAllSlots.length === 0) return null;
    return (
      <View style={[styles.headerRow, styles.saturdayTimeRow]}>
        <View style={[styles.headerCell, styles.dayHeaderCell, styles.timeCell]}>
          <Text style={[styles.timeText, styles.saturdayTimeText]}>Sat Time</Text>
        </View>
        {saturdayAllSlots.map((slot) => {
          const isBreak = slot.slot_type === "break";
          return (
            <View
              key={slot.time_slot_id}
              style={[
                styles.headerCell,
                styles.periodHeaderCell,
                isBreak && styles.saturdayBreakTimeCell,
              ]}
            >
              <Text
                style={[
                  styles.timeText,
                  isBreak ? styles.saturdayBreakTimeText : styles.saturdayTimeText,
                ]}
              >
                {fmtTime(slot.start_time)}–{fmtTime(slot.end_time)}
              </Text>
            </View>
          );
        })}
      </View>
    );
  };

  // ─── Get days to render ──────────────────────────────────
  const getDaysToRender = () => {
    const isPrimary = String(schoolId) === "1";
    return isPrimary ? DAYS.filter((d) => d !== 6) : DAYS;
  };

  // ─── Main Render ─────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#5BB8D4" />
        <Text style={styles.loadingText}>Loading timetable...</Text>
      </SafeAreaView>
    );
  }

  const hasSchedule = weekdayAllSlots.length > 0;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* ─── Header ──────────────────────────────────────────── */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#0C1A22" />
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Timetable</Text>
            {className && (
              <Text style={styles.headerSubtitle}>{className}</Text>
            )}
          </View>
          {canManagePublish && (
            <View style={styles.publishControls}>
              <View
                style={[
                  styles.statusChip,
                  publishStatus === "approved"
                    ? styles.statusChipVisible
                    : styles.statusChipHidden,
                ]}
              >
                <Text
                  style={[
                    styles.statusChipText,
                    publishStatus === "approved"
                      ? styles.statusChipTextVisible
                      : styles.statusChipTextHidden,
                  ]}
                >
                  {publishStatus === "approved" ? "Visible" : "Hidden"}
                </Text>
              </View>
              <TouchableOpacity
                style={[
                  styles.toggleButton,
                  publishStatus === "approved"
                    ? styles.toggleButtonHide
                    : styles.toggleButtonShow,
                ]}
                onPress={handlePublishToggle}
                disabled={togglingPublish}
              >
                <Text
                  style={[
                    styles.toggleButtonText,
                    publishStatus === "approved"
                      ? styles.toggleButtonTextHide
                      : styles.toggleButtonTextShow,
                  ]}
                >
                  {togglingPublish
                    ? "Updating..."
                    : publishStatus === "approved"
                    ? "Hide"
                    : "Show"}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* ─── Content ────────────────────────────────────────── */}
        {!hasCurrentSessionPayment ? (
          <View style={styles.lockedContainer}>
            <Text style={styles.lockedTitle}>Timetable is locked</Text>
            <Text style={styles.lockedSub}>
              The current-session timetable will appear after the student pays a fee
              installment.
            </Text>
          </View>
        ) : notAvailable ? (
          <View style={styles.notAvailableContainer}>
            <Text style={styles.notAvailableTitle}>Timetable is not available</Text>
            <Text style={styles.notAvailableSub}>
              Your class timetable has not been published yet. Please check back later.
            </Text>
          </View>
        ) : timetable.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No timetable entries found.</Text>
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.tableContainer}>
              {/* Header: Period numbers */}
              {renderHeader()}

              {/* Header: Time row */}
              {renderTimeRow(weekdayAllSlots)}

              {/* Saturday time row (if exists) */}
              {renderSaturdayTimeRow()}

              {/* Day rows */}
              {getDaysToRender().map((day, index) => renderDayRow(day, index))}
            </View>
          </ScrollView>
        )}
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
    marginTop: 12,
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
    flexWrap: "wrap",
  },
  backButton: {
    marginRight: 10,
    padding: 4,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0C1A22",
  },
  headerSubtitle: {
    fontSize: 13,
    color: "#3A6A80",
    marginTop: 2,
  },
  publishControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  statusChipVisible: {
    backgroundColor: "rgba(26,74,58,0.12)",
  },
  statusChipHidden: {
    backgroundColor: "rgba(192,56,26,0.10)",
  },
  statusChipText: {
    fontSize: 11,
    fontWeight: "700",
  },
  statusChipTextVisible: {
    color: "#1A4A3A",
  },
  statusChipTextHidden: {
    color: "#C0381A",
  },
  toggleButton: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 6,
    borderWidth: 1,
  },
  toggleButtonShow: {
    borderColor: "#1A4A3A",
  },
  toggleButtonHide: {
    borderColor: "#C0381A",
  },
  toggleButtonText: {
    fontSize: 12,
    fontWeight: "700",
  },
  toggleButtonTextShow: {
    color: "#1A4A3A",
  },
  toggleButtonTextHide: {
    color: "#C0381A",
  },

  // ─── Locked / Not Available / Empty ─────────────────────
  lockedContainer: {
    backgroundColor: "#EDF7FB",
    borderRadius: 12,
    padding: 24,
    alignItems: "center",
  },
  lockedTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1B3A50",
    marginBottom: 8,
  },
  lockedSub: {
    fontSize: 14,
    color: "#5A7A96",
    textAlign: "center",
  },
  notAvailableContainer: {
    backgroundColor: "#EDF7FB",
    borderRadius: 12,
    padding: 24,
    alignItems: "center",
  },
  notAvailableTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1B3A50",
    marginBottom: 8,
  },
  notAvailableSub: {
    fontSize: 14,
    color: "#5A7A96",
    textAlign: "center",
  },
  emptyContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 24,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    color: "#888",
  },

  // ─── Table ───────────────────────────────────────────────
  tableContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#C2E8F2",
    overflow: "hidden",
    minWidth: width - 32,
  },

  // ─── Header Row ──────────────────────────────────────────
  headerRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#C2E8F2",
  },
  timeRow: {
    backgroundColor: "#E6F5FB",
  },
  saturdayTimeRow: {
    backgroundColor: "rgba(245,216,0,0.06)",
  },
  headerCell: {
    paddingVertical: 6,
    paddingHorizontal: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  dayHeaderCell: {
    width: 70,
    flexShrink: 0,
    backgroundColor: "#0C1A22",
    borderRightWidth: 2,
    borderRightColor: "rgba(91,184,212,0.25)",
  },
  periodHeaderCell: {
    minWidth: 80,
    flex: 1,
    backgroundColor: "#0C1A22",
  },
  breakHeaderCell: {
    backgroundColor: "#F5D800",
  },
  headerText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#fff",
    textAlign: "center",
  },
  breakHeaderText: {
    color: "#0C1A22",
  },
  timeCell: {
    backgroundColor: "#E6F5FB",
    borderRightWidth: 2,
    borderRightColor: "#C2E8F2",
  },
  saturdayBreakTimeCell: {
    backgroundColor: "rgba(245,216,0,0.15)",
  },
  timeText: {
    fontSize: 9,
    fontWeight: "600",
    color: "#3A6A80",
    textAlign: "center",
  },
  breakTimeCell: {
    backgroundColor: "rgba(245,216,0,0.08)",
  },
  breakTimeText: {
    color: "#7A6400",
    fontWeight: "700",
  },
  saturdayTimeText: {
    color: "#7A6400",
  },
  saturdayBreakTimeText: {
    color: "#C9A800",
    fontWeight: "700",
  },

  // ─── Day Row ─────────────────────────────────────────────
  dayRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#C2E8F2",
  },
  rowEven: {
    backgroundColor: "#fff",
  },
  rowOdd: {
    backgroundColor: "#F2FAFD",
  },
  dayCell: {
    width: 70,
    flexShrink: 0,
    paddingVertical: 8,
    justifyContent: "center",
    alignItems: "center",
    borderRightWidth: 2,
    borderRightColor: "#C2E8F2",
  },
  saturdayDayCell: {
    backgroundColor: "rgba(245,216,0,0.06)",
  },
  dayLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0C1A22",
  },
  saturdayDayLabel: {
    color: "#C9A800",
  },

  // ─── Period Cell ─────────────────────────────────────────
  periodCell: {
    minWidth: 80,
    flex: 1,
    paddingVertical: 4,
    paddingHorizontal: 3,
    justifyContent: "center",
    alignItems: "center",
    borderRightWidth: 0.5,
    borderRightColor: "#E2E8F0",
  },
  entryCell: {
    paddingVertical: 2,
  },
  breakPeriodCell: {
    backgroundColor: "rgba(245,216,0,0.04)",
  },
  breakContent: {
    backgroundColor: "rgba(245,216,0,0.13)",
    borderWidth: 1.5,
    borderColor: "#C9A800",
    borderRadius: 6,
    paddingVertical: 4,
    paddingHorizontal: 6,
    alignItems: "center",
    minHeight: 54,
    justifyContent: "center",
    width: "100%",
  },
  breakIcon: {
    fontSize: 16,
  },
  breakLabel: {
    fontSize: 8,
    fontWeight: "800",
    color: "#C9A800",
  },

  // ─── Entry ──────────────────────────────────────────────
  entryContent: {
    borderRadius: 6,
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderWidth: 1.5,
    width: "100%",
    minHeight: 54,
    justifyContent: "center",
  },
  entryItem: {
    alignItems: "center",
  },
  subjectName: {
    fontSize: 11,
    fontWeight: "700",
    textAlign: "center",
  },
  subjectNameSmall: {
    fontSize: 9,
  },
  teacherName: {
    fontSize: 9,
    textAlign: "center",
    marginTop: 1,
  },
  teacherNameSmall: {
    fontSize: 8,
  },
  emptyEntry: {
    backgroundColor: "#f5f8fa",
    borderWidth: 1,
    borderColor: "#dde8ee",
    borderStyle: "dashed",
    borderRadius: 6,
    minHeight: 54,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  emptyText: {
    fontSize: 12,
    color: "#c5d8e3",
  },
});
