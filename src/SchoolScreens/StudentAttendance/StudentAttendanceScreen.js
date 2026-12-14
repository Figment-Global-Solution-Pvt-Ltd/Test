


// screens/StudentAttendance/StudentAttendanceScreen.js
import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  Modal,
  Alert,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Sharing from "expo-sharing";
import XLSX from "xlsx";
import { API_URL } from "@env";
import * as FileSystem from "expo-file-system/legacy";

const { width } = Dimensions.get("window");

// ─── Constants ──────────────────────────────────────────────
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const getISTNow = () => {
  const now = new Date();
  return new Date(now.getTime() + 330 * 60000);
};

const formatDateKey = (date) => {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const shiftDateKey = (dateKey, offsetDays) => {
  const d = new Date(dateKey);
  d.setDate(d.getDate() + offsetDays);
  return formatDateKey(d);
};

const getWeekRangeForDate = (dateValue) => {
  const current = new Date(dateValue);
  const day = current.getDay();
  const diffToMonday = day === 0 ? 6 : day - 1;
  const start = new Date(current);
  start.setDate(start.getDate() - diffToMonday);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  return {
    startDate: formatDateKey(start),
    endDate: formatDateKey(end),
  };
};

const getMonthAnchorWeekRange = (month, year, today = getISTNow()) => {
  if (today.getMonth() + 1 === Number(month) && today.getFullYear() === Number(year)) {
    return getWeekRangeForDate(today);
  }
  const firstDay = new Date(year, month - 1, 1);
  return getWeekRangeForDate(firstDay);
};

const formatRangeLabel = (startDate, endDate) => {
  if (!startDate || !endDate) return "";
  const start = new Date(startDate);
  const end = new Date(endDate);
  const startStr = start.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  const endStr = end.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  return `${startStr} - ${endStr}`;
};

// ─── Main Component ──────────────────────────────────────
export default function StudentAttendanceScreen({ navigation, route }) {
  const schoolId = route.params?.schoolId || route.params?.params?.schoolId || 1;

  // ─── State ──────────────────────────────────────────────
  const [viewMode, setViewMode] = useState("classes");
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const [filters, setFilters] = useState({
    school_id: schoolId,
    class_id: "",
    section_id: "",
    month: getISTNow().getMonth() + 1,
    year: getISTNow().getFullYear(),
    weekStart: getWeekRangeForDate(getISTNow()).startDate,
    weekEnd: getWeekRangeForDate(getISTNow()).endDate,
  });

  const [periodLoading, setPeriodLoading] = useState(true);
  const [periodConfigured, setPeriodConfigured] = useState(false);
  const [customRange, setCustomRange] = useState({
    startDate: "",
    endDate: "",
    active: false,
  });

  const [monthlyData, setMonthlyData] = useState({
    students: [],
    attendance: {},
    holidays: [],
    classTeachers: [],
    stats: null,
    lastMonthPresent: {},
    grandTotalPresent: {},
    thisMonthPresent: {},
    dates: [],
    range: { start_date: "", end_date: "", label: "" },
  });
  const [editedRecords, setEditedRecords] = useState({});

  // Pagination
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalStudents, setTotalStudents] = useState(0);

  // Absentees modal
  const [absenteesOpen, setAbsenteesOpen] = useState(false);
  const [absenteesDate, setAbsenteesDate] = useState(formatDateKey(getISTNow()));
  const [absenteesData, setAbsenteesData] = useState(null);
  const [absenteesLoading, setAbsenteesLoading] = useState(false);

  // Status picker modal
  const [statusPickerVisible, setStatusPickerVisible] = useState(false);
  const [pickerTarget, setPickerTarget] = useState({ studentId: null, dateKey: null });

  // Student name modal
  const [nameModalVisible, setNameModalVisible] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  // ─── Fetch Functions ────────────────────────────────────
  const fetchClasses = useCallback(async () => {
    setLoading(true);
    try {
      const url = `${API_URL}/classes?school_id=${schoolId}`;
      const response = await fetch(url);
      const data = await response.json();
      setClasses(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("Error", "Failed to load classes.");
    } finally {
      setLoading(false);
    }
  }, [schoolId]);

  const fetchAttendancePeriod = useCallback(async () => {
    setPeriodLoading(true);
    try {
      const url = `${API_URL}/attendance-periods/${schoolId}`;
      const response = await fetch(url);
      const data = await response.json();
      if (data?.start_date && data?.end_date) {
        setCustomRange({
          startDate: data.start_date,
          endDate: data.end_date,
          active: true,
        });
        setPeriodConfigured(true);
      } else {
        setCustomRange({ startDate: "", endDate: "", active: false });
        setPeriodConfigured(false);
      }
    } catch (error) {
      setCustomRange({ startDate: "", endDate: "", active: false });
      setPeriodConfigured(false);
    } finally {
      setPeriodLoading(false);
    }
  }, [schoolId]);

  // ─── Initialize Default P ──────────────────────────────────
  const initializeDefaults = (data, activeFilters) => {
    const weekStart = activeFilters.weekStart;
    const weekEnd = activeFilters.weekEnd;

    // Get all dates in the week
    const dateKeys = [];
    let cur = new Date(weekStart);
    const end = new Date(weekEnd);
    while (cur <= end) {
      dateKeys.push(formatDateKey(cur));
      cur.setDate(cur.getDate() + 1);
    }

    // Check which dates are holidays
    const holidaySet = new Set();
    for (const h of data.holidays || []) {
      if (h.event_type === 'Report Showing') continue;
      const dStart = new Date(h.start_date);
      const start = formatDateKey(dStart);
      const dEnd = new Date(h.end_date);
      const endDate = formatDateKey(dEnd);
      let c = new Date(start);
      while (c <= new Date(endDate)) {
        holidaySet.add(formatDateKey(c));
        c.setDate(c.getDate() + 1);
      }
    }

    const reportDaySet = new Set();
    for (const h of data.holidays || []) {
      if (h.event_type !== 'Report Showing') continue;
      const dStart = new Date(h.start_date);
      const start = formatDateKey(dStart);
      const dEnd = new Date(h.end_date);
      const endDate = formatDateKey(dEnd);
      let c = new Date(start);
      while (c <= new Date(endDate)) {
        reportDaySet.add(formatDateKey(c));
        c.setDate(c.getDate() + 1);
      }
    }

    const newEdits = {};
    const studentIds = (data.students || []).map(s => s.student_id);
    for (const dateKey of dateKeys) {
      const d = new Date(dateKey);
      const dayOfWeek = d.getDay(); // 0=Sun, 6=Sat
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const isHoliday = holidaySet.has(dateKey) || reportDaySet.has(dateKey);
      if (!isWeekend && !isHoliday) {
        for (const studentId of studentIds) {
          // Check if this student already has a saved status for this date
          if (data.attendance?.[studentId]?.[dateKey] !== undefined) continue;
          newEdits[`${studentId}_${dateKey}`] = "P";
        }
      }
    }
    return newEdits;
  };

  const fetchMonthlyAttendance = useCallback(async (overrideFilters, options = {}) => {
    const activeFilters = overrideFilters || filters;
    if (!activeFilters.class_id || !activeFilters.school_id) return;
    setLoading(true);
    try {
      const pageValue = options.page ?? page;
      const rowsValue = options.rowsPerPage ?? rowsPerPage;
      const url = `${API_URL}/attendance/monthly?school_id=${activeFilters.school_id}&class_id=${activeFilters.class_id}&section_id=${activeFilters.section_id || ""}&month=${activeFilters.month}&year=${activeFilters.year}&view=week&start_date=${activeFilters.weekStart}&end_date=${activeFilters.weekEnd}&page=${pageValue}&limit=${rowsValue}`;
      const response = await fetch(url);
      const data = await response.json();
      setMonthlyData(data);
      setTotalStudents(data.stats?.totalStudents || data.students?.length || 0);

      // Initialize defaults for P
      const defaults = initializeDefaults(data, activeFilters);
      setEditedRecords(defaults);

      setViewMode("register");
    } catch (error) {
      Alert.alert("Error", "Failed to load attendance.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filters, page, rowsPerPage]);

  // ─── Initial Load ──────────────────────────────────────
  useEffect(() => {
    fetchClasses();
    fetchAttendancePeriod();
  }, []);

  // ─── Refresh ─────────────────────────────────────────────
  const onRefresh = () => {
    setRefreshing(true);
    if (viewMode === "classes") {
      fetchClasses();
    } else {
      fetchMonthlyAttendance();
    }
  };

  // ─── Handlers ────────────────────────────────────────────
  const handleClassSelect = (classId, sectionId) => {
    if (!periodConfigured) {
      Alert.alert("Info", "Attendance period is not configured. Please contact admin.");
      return;
    }
    const newFilters = { ...filters, class_id: classId, section_id: sectionId || "" };
    setFilters(newFilters);
    setPage(1);
    fetchMonthlyAttendance(newFilters, { page: 1, rowsPerPage });
  };

  const handleWeekChange = (direction) => {
    const day = direction === "prev" ? filters.weekStart : filters.weekEnd;
    const offset = direction === "prev" ? -1 : 1;
    const newDay = shiftDateKey(day, offset);
    const newRange = getWeekRangeForDate(newDay);
    const shiftedMonth = new Date(newRange.startDate);
    const nextFilters = {
      ...filters,
      weekStart: newRange.startDate,
      weekEnd: newRange.endDate,
      month: shiftedMonth.getMonth() + 1,
      year: shiftedMonth.getFullYear(),
    };
    setFilters(nextFilters);
    setPage(1);
    fetchMonthlyAttendance(nextFilters, { page: 1, rowsPerPage });
  };

  const handleMonthChange = (month) => {
    const anchor = getMonthAnchorWeekRange(month, filters.year);
    const nextFilters = {
      ...filters,
      month,
      weekStart: anchor.startDate,
      weekEnd: anchor.endDate,
    };
    setFilters(nextFilters);
    setPage(1);
    fetchMonthlyAttendance(nextFilters, { page: 1, rowsPerPage });
  };

  const handleStatusChange = (studentId, dateKey, value) => {
    const upperValue = value.toUpperCase();
    if (["P", "A", "H", ""].includes(upperValue)) {
      setEditedRecords(prev => ({
        ...prev,
        [`${studentId}_${dateKey}`]: upperValue,
      }));
    }
  };

  const openStatusPicker = (studentId, dateKey) => {
    setPickerTarget({ studentId, dateKey });
    setStatusPickerVisible(true);
  };

  const selectStatus = (value) => {
    if (pickerTarget.studentId && pickerTarget.dateKey) {
      handleStatusChange(pickerTarget.studentId, pickerTarget.dateKey, value);
    }
    setStatusPickerVisible(false);
    setPickerTarget({ studentId: null, dateKey: null });
  };

  const handleSave = async () => {
    if (Object.keys(editedRecords).length === 0) {
      Alert.alert("Info", "No changes to save.");
      return;
    }
    setSaving(true);
    try {
      const editsByDate = {};
      Object.keys(editedRecords).forEach(key => {
        const [studentId, date] = key.split("_");
        const statusMap = { P: "Present", A: "Absent", H: "Half Day" };
        const status = statusMap[editedRecords[key]];
        if (status) {
          if (!editsByDate[date]) editsByDate[date] = [];
          editsByDate[date].push({ student_id: studentId, status });
        }
      });
      const promises = Object.keys(editsByDate).map(date => {
        const payload = {
          school_id: filters.school_id,
          class_id: filters.class_id,
          section_id: filters.section_id || "",
          attendance_date: date,
          attendance_records: editsByDate[date],
        };
        return fetch(`${API_URL}/attendance/daily`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      });
      await Promise.all(promises);
      Alert.alert("Success", "Attendance saved successfully.");
      setEditedRecords({});
      fetchMonthlyAttendance();
    } catch (error) {
      Alert.alert("Error", "Failed to save attendance.");
    } finally {
      setSaving(false);
    }
  };

  // ─── Excel Export using XLSX ──────────────────────────────
  // const handleExportExcel = async () => {
  //   try {
  //     // Fetch full month data
  //     const monthStart = `${filters.year}-${String(filters.month).padStart(2, "0")}-01`;
  //     const monthEndObj = new Date(filters.year, filters.month, 0);
  //     const monthEnd = `${monthEndObj.getFullYear()}-${String(monthEndObj.getMonth() + 1).padStart(2, "0")}-${String(monthEndObj.getDate()).padStart(2, "0")}`;
  //     const url = `${API_URL}/attendance/monthly?school_id=${filters.school_id}&class_id=${filters.class_id}&section_id=${filters.section_id || ""}&month=${filters.month}&year=${filters.year}&view=month&start_date=${monthStart}&end_date=${monthEnd}&page=1&limit=0`;
  //     const response = await fetch(url);
  //     const exportData = await response.json();

  //     const className = classes.find(c => String(c.class_id) === String(filters.class_id))?.class_name || "";
  //     const stats = exportData.stats || {};
  //     const datesArr = exportData.dates || [];
  //     const rangeLabel = exportData.range?.label || formatRangeLabel(filters.weekStart, filters.weekEnd);

  //     // Build rows
  //     const rows = [];

  //     // Header row
  //     const headerRow = ["Student Name", "Roll No."];
  //     datesArr.forEach(d => {
  //       const dateKey = d.dateKey || d.date;
  //       const dayNum = dateKey.split("-")[2];
  //       const dayName = d.dayName || DAY_NAMES[new Date(dateKey).getDay()];
  //       headerRow.push(`${dayNum} ${dayName.slice(0, 3)}`);
  //     });
  //     headerRow.push("Month Present", "Last Month", "Grand Total");
  //     rows.push(headerRow);

  //     // Student data rows
  //     exportData.students.forEach(student => {
  //       const row = [];
  //       row.push(`${student.first_name} ${student.last_name}`.trim());
  //       row.push(student.roll_number || "-");

  //       datesArr.forEach(d => {
  //         const dateKey = d.dateKey || d.date;
  //         const isOffDay = d.offDay === true;
  //         const holiday = holidaySet.has(dateKey) || reportDaySet.has(dateKey);
  //         const status = exportData.attendance?.[student.student_id]?.[dateKey];
  //         const statusMap = { Present: "P", Absent: "A", "Half Day": "H" };
  //         let displayValue = "-";
  //         if (isOffDay) {
  //           displayValue = d.dayName?.slice(0, 3).toUpperCase() || "OFF";
  //         } else if (holiday) {
  //           displayValue = "H";
  //         } else if (status) {
  //           displayValue = statusMap[status] || "-";
  //         }
  //         row.push(displayValue);
  //       });

  //       row.push(exportData.thisMonthPresent?.[student.student_id] ?? 0);
  //       row.push(exportData.lastMonthPresent?.[student.student_id] ?? 0);
  //       row.push(exportData.grandTotalPresent?.[student.student_id] ?? 0);
  //       rows.push(row);
  //     });

  //     // Add summary rows
  //     rows.push([]);
  //     rows.push(["Working Days", stats.workingDays || 0]);
  //     rows.push(["Total Students", stats.totalStudents || 0]);
  //     rows.push(["% Attendance", (stats.percentageAttendance || 0) + "%"]);

  //     // Create Excel file
  //     const ws = XLSX.utils.aoa_to_sheet(rows);
  //     const wb = XLSX.utils.book_new();
  //     XLSX.utils.book_append_sheet(wb, ws, "Attendance");
  //     const wbout = XLSX.write(wb, { type: "base64", bookType: "xlsx" });

  //     // Save and share
  //     const fileName = `Attendance_${className}_${rangeLabel.replace(/\s+/g, "_")}.xlsx`;
  //     const fileUri = FileSystem.documentDirectory + fileName;
  //     await FileSystem.writeAsStringAsync(fileUri, wbout, {
  //       encoding: 'base64', // ✅ Fix: use string literal
  //     });
  //     await Sharing.shareAsync(fileUri, {
  //       mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  //       dialogTitle: fileName,
  //     });
  //   } catch (error) {
  //     Alert.alert("Error", "Failed to export Excel. Please try again.");
  //     console.error(error);
  //   }
  // };

const handleExportExcel = async () => {
  try {
    // Fetch full month data
    const monthStart = `${filters.year}-${String(filters.month).padStart(2, "0")}-01`;
    const monthEndObj = new Date(filters.year, filters.month, 0);
    const monthEnd = `${monthEndObj.getFullYear()}-${String(monthEndObj.getMonth() + 1).padStart(2, "0")}-${String(monthEndObj.getDate()).padStart(2, "0")}`;
    const url = `${API_URL}/attendance/monthly?school_id=${filters.school_id}&class_id=${filters.class_id}&section_id=${filters.section_id || ""}&month=${filters.month}&year=${filters.year}&view=month&start_date=${monthStart}&end_date=${monthEnd}&page=1&limit=0`;
    const response = await fetch(url);
    const exportData = await response.json();

    const className = classes.find(c => String(c.class_id) === String(filters.class_id))?.class_name || "";
    const stats = exportData.stats || {};
    const datesArr = exportData.dates || [];
    const rangeLabel = exportData.range?.label || formatRangeLabel(filters.weekStart, filters.weekEnd);

    // Build rows
    const rows = [];

    // Header row
    const headerRow = ["Student Name", "Roll No."];
    datesArr.forEach(d => {
      const dateKey = d.dateKey || d.date;
      const dayNum = dateKey.split("-")[2];
      const dayName = d.dayName || DAY_NAMES[new Date(dateKey).getDay()];
      headerRow.push(`${dayNum} ${dayName.slice(0, 3)}`);
    });
    headerRow.push("Month Present", "Last Month", "Grand Total");
    rows.push(headerRow);

    // Student data rows
    exportData.students.forEach(student => {
      const row = [];
      row.push(`${student.first_name} ${student.last_name}`.trim());
      row.push(student.roll_number || "-");

      datesArr.forEach(d => {
        const dateKey = d.dateKey || d.date;
        const isOffDay = d.offDay === true;
        const holiday = holidaySet.has(dateKey) || reportDaySet.has(dateKey);
        const status = exportData.attendance?.[student.student_id]?.[dateKey];
        const statusMap = { Present: "P", Absent: "A", "Half Day": "H" };
        let displayValue = "-";
        if (isOffDay) {
          displayValue = d.dayName?.slice(0, 3).toUpperCase() || "OFF";
        } else if (holiday) {
          displayValue = "H";
        } else if (status) {
          displayValue = statusMap[status] || "-";
        }
        row.push(displayValue);
      });

      row.push(exportData.thisMonthPresent?.[student.student_id] ?? 0);
      row.push(exportData.lastMonthPresent?.[student.student_id] ?? 0);
      row.push(exportData.grandTotalPresent?.[student.student_id] ?? 0);
      rows.push(row);
    });

    // Add summary rows
    rows.push([]);
    rows.push(["Working Days", stats.workingDays || 0]);
    rows.push(["Total Students", stats.totalStudents || 0]);
    rows.push(["% Attendance", (stats.percentageAttendance || 0) + "%"]);

    // Create Excel file
    const ws = XLSX.utils.aoa_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Attendance");
    const wbout = XLSX.write(wb, { type: "base64", bookType: "xlsx" });

    // Save and share
    const fileName = `Attendance_${className}_${rangeLabel.replace(/\s+/g, "_")}.xlsx`;
    const fileUri = FileSystem.documentDirectory + fileName;
    await FileSystem.writeAsStringAsync(fileUri, wbout, {
      encoding: FileSystem.EncodingType.Base64,
    });
    await Sharing.shareAsync(fileUri, {
      mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      dialogTitle: fileName,
    });
  } catch (error) {
    Alert.alert("Error", "Failed to export Excel. Please try again.");
    console.error(error);
  }
};

  // ─── Memoized Values ─────────────────────────────────────
  const dates = useMemo(() => monthlyData.dates || [], [monthlyData.dates]);

  const holidaySet = useMemo(() => {
    const set = new Set();
    for (const h of monthlyData.holidays || []) {
      if (h.event_type === 'Report Showing') continue;
      const dStart = new Date(h.start_date);
      const start = formatDateKey(dStart);
      const dEnd = new Date(h.end_date);
      const end = formatDateKey(dEnd);
      let cur = new Date(start);
      while (cur <= new Date(end)) {
        set.add(formatDateKey(cur));
        cur.setDate(cur.getDate() + 1);
      }
    }
    return set;
  }, [monthlyData.holidays]);

  const reportDaySet = useMemo(() => {
    const set = new Set();
    for (const h of monthlyData.holidays || []) {
      if (h.event_type !== 'Report Showing') continue;
      const dStart = new Date(h.start_date);
      const start = formatDateKey(dStart);
      const dEnd = new Date(h.end_date);
      const end = formatDateKey(dEnd);
      let cur = new Date(start);
      while (cur <= new Date(end)) {
        set.add(formatDateKey(cur));
        cur.setDate(cur.getDate() + 1);
      }
    }
    return set;
  }, [monthlyData.holidays]);

  const isHoliday = (dateKey) => holidaySet.has(dateKey) || reportDaySet.has(dateKey);
  const isReportDay = (dateKey) => reportDaySet.has(dateKey);

  const getStatus = (studentId, dateKey) => {
    const key = `${studentId}_${dateKey}`;
    if (editedRecords[key] !== undefined) return editedRecords[key];
    const statusMap = { Present: "P", Absent: "A", "Half Day": "H" };
    const saved = monthlyData.attendance?.[studentId]?.[dateKey];
    return statusMap[saved] || "";
  };

  const totalPages = Math.max(1, Math.ceil(totalStudents / rowsPerPage));

  // ─── Render Classes View (from old code – cleaner) ────
  const renderClassesView = () => {
    if ((loading || periodLoading) && !refreshing) {
      return (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#0C1A22" />
          <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading...</Text>
        </View>
      );
    }

    return (
      <View style={{ flex: 1 }}>
        {!periodConfigured && !periodLoading && (
          <View style={styles.warningBanner}>
            <Ionicons name="warning" size={24} color="#D97706" />
            <Text style={styles.warningText}>
              Attendance period is not configured for this school. An admin must set the start and end dates under Admin → Attendance Period before the register can be used.
            </Text>
          </View>
        )}

        <FlatList
          data={classes}
          keyExtractor={(item) => String(item.class_id)}
          renderItem={({ item: cls }) => {
            const sections = cls.sections || [];
            return (
              <View style={styles.classCard}>
                <View style={styles.classCardHeader}>
                  <View style={styles.cardIcon}>
                    <Ionicons name="calendar" size={22} color="#3f51b5" />
                  </View>
                  <Text style={styles.classCardTitle}>{cls.class_name}</Text>
                </View>

                <Text style={styles.classCardSub}>
                  {sections.length} Sections Available
                </Text>

                <View style={styles.sectionList}>
                  {sections.map((sec) => (
                    <TouchableOpacity
                      key={sec.section_id}
                      style={[
                        styles.sectionChip,
                        !periodConfigured && styles.sectionChipDisabled,
                      ]}
                      onPress={() => handleClassSelect(cls.class_id, sec.section_id)}
                      disabled={!periodConfigured}
                    >
                      <Text
                        style={[
                          styles.sectionChipText,
                          !periodConfigured && styles.sectionChipTextDisabled,
                        ]}
                      >
                        Section {sec.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            );
          }}
          contentContainerStyle={styles.classListContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>No classes found.</Text>
            </View>
          }
          showsVerticalScrollIndicator={false}
        />
      </View>
    );
  };

  // ─── Render Register View (from new code – improved) ──
  const renderRegisterView = () => {
    const className = classes.find(c => String(c.class_id) === String(filters.class_id))?.class_name || "";
    const sectionName = monthlyData.students[0]?.section_name || "";
    const stats = monthlyData.stats || {};
    const rangeLabel = monthlyData.range?.label || formatRangeLabel(filters.weekStart, filters.weekEnd);

    return (
      <View style={styles.registerContainer}>
        {/* Register Header */}
        <View style={styles.registerHeader}>
          <TouchableOpacity onPress={() => setViewMode("classes")} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#1b5e20" />
          </TouchableOpacity>
          <Text style={styles.registerTitle}>
            WEEKLY ATTENDANCE REGISTER – {className}
            {sectionName ? ` (SECTION ${sectionName})` : ""}
          </Text>
        </View>

        {/* Info Bar */}
        <View style={styles.registerInfoBar}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.infoRow}>
              <Text style={styles.infoText}>Class Teacher: {monthlyData.classTeachers?.join(", ") || "Not Assigned"}</Text>
              <Text style={styles.infoText}>Session: {filters.year} – {filters.year + 1}</Text>
              {customRange.active && (
                <Text style={styles.infoText}>Period: {customRange.startDate} → {customRange.endDate}</Text>
              )}
              <Text style={styles.infoText}>Week: {rangeLabel}</Text>
              <Text style={styles.infoText}>
                Today: {getISTNow().toLocaleDateString("en-IN", { weekday: "short", day: "2-digit", month: "short", year: "numeric" })}
              </Text>
            </View>
          </ScrollView>
        </View>

        {/* Week Navigation */}
        <View style={styles.weekNavContainer}>
          <TouchableOpacity
            style={styles.weekNavButton}
            onPress={() => handleWeekChange("prev")}
            disabled={loading}
          >
            <Ionicons name="chevron-back" size={24} color={loading ? "#CBD5E1" : "#0C1A22"} />
          </TouchableOpacity>

          <View style={styles.weekLabel}>
            <Text style={styles.weekLabelText}>{rangeLabel}</Text>
          </View>

          <TouchableOpacity
            style={styles.weekNavButton}
            onPress={() => handleWeekChange("next")}
            disabled={loading}
          >
            <Ionicons name="chevron-forward" size={24} color={loading ? "#CBD5E1" : "#0C1A22"} />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => fetchMonthlyAttendance()} disabled={loading} style={styles.refreshButton}>
            <Ionicons name="refresh" size={24} color={loading ? "#CBD5E1" : "#0C1A22"} />
          </TouchableOpacity>
        </View>

        {/* Month Picker */}
        <View style={styles.monthPickerContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {MONTHS.map((m, i) => {
              const monthNum = i + 1;
              return (
                <TouchableOpacity
                  key={monthNum}
                  style={[
                    styles.monthChip,
                    filters.month === monthNum && styles.monthChipActive,
                  ]}
                  onPress={() => handleMonthChange(monthNum)}
                  disabled={loading}
                >
                  <Text
                    style={[
                      styles.monthChipText,
                      filters.month === monthNum && styles.monthChipTextActive,
                    ]}
                  >
                    {m.slice(0, 3)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Stats Bar */}
        {stats && (
          <View style={styles.statsBar}>
            {[
              { label: "Working Days", value: stats.workingDays || 0 },
              { label: "Total Students", value: stats.totalStudents || 0 },
              { label: "% Attendance", value: `${stats.percentageAttendance || 0}%` },
            ].map(s => (
              <View key={s.label} style={styles.statItem}>
                <Text style={styles.statLabel}>{s.label}</Text>
                <Text style={styles.statValue}>{s.value}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Table */}
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#2e7d32" />
          </View>
        ) : (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.tableScroll}>
              <View style={styles.tableContainer}>
                {/* Header Row */}
                <View style={[styles.tableRow, styles.headerRow]}>
                  <View style={[styles.cell, styles.nameCell]}>
                    <Text style={styles.headerText}>Student</Text>
                  </View>
                  <View style={[styles.cell, styles.rollCell]}>
                    <Text style={styles.headerText}>Roll</Text>
                  </View>
                  {dates.map((d, idx) => {
                    const dateKey = d.dateKey || d.date;
                    const dayNum = dateKey.split("-")[2];
                    const dayName = d.dayName || DAY_NAMES[new Date(dateKey).getDay()];
                    const isOffDay = d.offDay === true;
                    return (
                      <View key={dateKey || idx} style={[styles.cell, styles.dateCell]}>
                        <Text style={[styles.headerText, isOffDay && styles.weekendText]}>
                          {dayNum}
                        </Text>
                        <Text style={[styles.subHeaderText, isOffDay && styles.weekendText]}>
                          {dayName?.slice(0, 3) || ""}
                        </Text>
                      </View>
                    );
                  })}
                  <View style={[styles.cell, styles.totalCell]}>
                    <Text style={styles.headerText}>Month</Text>
                  </View>
                  <View style={[styles.cell, styles.totalCell]}>
                    <Text style={styles.headerText}>Last</Text>
                  </View>
                  <View style={[styles.cell, styles.totalCell]}>
                    <Text style={styles.headerText}>Grand</Text>
                  </View>
                </View>

                {/* Data Rows */}
                {monthlyData.students?.map((student) => {
                  const fullName = `${student.first_name} ${student.last_name}`.trim();
                  return (
                    <View key={student.student_id} style={styles.tableRow}>
                      <TouchableOpacity
                        style={[styles.cell, styles.nameCell]}
                        onPress={() => {
                          setSelectedStudent(student);
                          setNameModalVisible(true);
                        }}
                      >
                        <Text style={styles.rowText} numberOfLines={1} ellipsizeMode="tail">
                          {fullName}
                        </Text>
                      </TouchableOpacity>
                      <View style={[styles.cell, styles.rollCell]}>
                        <Text style={styles.rowText}>{student.roll_number || "-"}</Text>
                      </View>
                      {dates.map((d, idx) => {
                        const dateKey = d.dateKey || d.date;
                        const holiday = isHoliday(dateKey);
                        const reportDay = isReportDay(dateKey);
                        const status = getStatus(student.student_id, dateKey);
                        const isOffDay = d.offDay === true;

                        let displayValue = "-";
                        let statusColor = "#0C1A22";
                        let bgColor = "transparent";

                        if (isOffDay) {
                          displayValue = d.dayName?.slice(0, 3).toUpperCase() || "";
                          bgColor = "#FCE4D6";
                          statusColor = "#b45309";
                        } else if (holiday) {
                          displayValue = reportDay ? "RD" : "H";
                          bgColor = "#FEF3C7";
                          statusColor = reportDay ? "#D97706" : "#92400E";
                        } else if (status) {
                          displayValue = status;
                          if (status === "P") {
                            statusColor = "#1A4A3A";
                            bgColor = "#C6EFCE";
                          } else if (status === "A") {
                            statusColor = "#C0381A";
                            bgColor = "rgba(220,38,38,0.08)";
                          } else if (status === "H") {
                            statusColor = "#D97706";
                          }
                        }

                        const isEditable = !isOffDay && !holiday && !reportDay;

                        return (
                          <TouchableOpacity
                            key={dateKey || idx}
                            style={[styles.cell, styles.dateCell, { backgroundColor: bgColor }]}
                            onPress={() => {
                              if (isEditable) {
                                openStatusPicker(student.student_id, dateKey);
                              }
                            }}
                            disabled={!isEditable}
                          >
                            <Text style={[styles.rowText, { color: statusColor, fontWeight: status ? "700" : "400" }]}>
                              {displayValue}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                      <View style={[styles.cell, styles.totalCell, { backgroundColor: "#E8F5E9" }]}>
                        <Text style={[styles.rowText, { fontWeight: "700", color: "#1b5e20" }]}>
                          {monthlyData.thisMonthPresent?.[student.student_id] ?? 0}
                        </Text>
                      </View>
                      <View style={[styles.cell, styles.totalCell, { backgroundColor: "#E8F5E9" }]}>
                        <Text style={styles.rowText}>
                          {monthlyData.lastMonthPresent?.[student.student_id] ?? 0}
                        </Text>
                      </View>
                      <View style={[styles.cell, styles.totalCell, { backgroundColor: "#C8E6C9" }]}>
                        <Text style={[styles.rowText, { fontWeight: "700", color: "#1b5e20" }]}>
                          {monthlyData.grandTotalPresent?.[student.student_id] ?? 0}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            </ScrollView>

            {/* Pagination */}
            {totalPages > 1 && (
              <View style={styles.pagination}>
                <TouchableOpacity
                  style={[styles.pageButton, page === 1 && styles.pageButtonDisabled]}
                  onPress={() => {
                    if (page > 1) {
                      const newPage = page - 1;
                      setPage(newPage);
                      fetchMonthlyAttendance(undefined, { page: newPage, rowsPerPage });
                    }
                  }}
                  disabled={page === 1}
                >
                  <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
                </TouchableOpacity>
                <Text style={styles.pageText}>{page} / {totalPages}</Text>
                <TouchableOpacity
                  style={[styles.pageButton, page === totalPages && styles.pageButtonDisabled]}
                  onPress={() => {
                    if (page < totalPages) {
                      const newPage = page + 1;
                      setPage(newPage);
                      fetchMonthlyAttendance(undefined, { page: newPage, rowsPerPage });
                    }
                  }}
                  disabled={page === totalPages}
                >
                  <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
                </TouchableOpacity>
              </View>
            )}
          </>
        )}

        {/* Controls */}
        <View style={styles.registerControls}>
          <View style={styles.legend}>
            <Text style={styles.legendText}>P = Present, A = Absent, H = Half-day</Text>
          </View>
          {Object.keys(editedRecords).length > 0 && (
            <View style={styles.pendingBadge}>
              <Text style={styles.pendingText}>{Object.keys(editedRecords).length} changes pending</Text>
            </View>
          )}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.saveButton, (saving || Object.keys(editedRecords).length === 0) && styles.saveButtonDisabled]}
              onPress={handleSave}
              disabled={saving || Object.keys(editedRecords).length === 0}
            >
              {saving ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveButtonText}>Save</Text>}
            </TouchableOpacity>
            <TouchableOpacity style={styles.exportButton} onPress={handleExportExcel}>
              <Ionicons name="download" size={18} color="#1A4A3A" />
              <Text style={styles.exportButtonText}>Export</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.absenteesButton} onPress={() => {
              const today = formatDateKey(getISTNow());
              setAbsenteesDate(today);
              setAbsenteesOpen(true);
              setAbsenteesLoading(true);
              fetch(`${API_URL}/attendance/monthly?school_id=${filters.school_id}&class_id=${filters.class_id}&section_id=${filters.section_id || ""}&start_date=${today}&end_date=${today}&view=week&page=1&limit=0`)
                .then(res => res.json())
                .then(data => {
                  setAbsenteesData(data);
                  setAbsenteesLoading(false);
                })
                .catch(() => setAbsenteesLoading(false));
            }}>
              <Ionicons name="people" size={18} color="#c62828" />
              <Text style={styles.absenteesButtonText}>Absentees</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  // ─── Main Render ────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>

      {/* <View style={styles.header}>

  <TouchableOpacity onPress={() => navigation.goBack()} >
          <Ionicons name="arrow-back" size={26} color="#111827" />
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>
          {viewMode === "classes" ? "Attendance Hub" : "Weekly Register"}
        </Text>
        <Text style={styles.headerSub}>
          {viewMode === "classes"
            ? "Select a class to mark attendance"
            : "Class Register Management"}
        </Text>
      </View> */}

      <View style={styles.header}>
  <View style={styles.headerTop}>
    <TouchableOpacity onPress={() => navigation.goBack()}>
      <Ionicons name="arrow-back" size={26} color="#111827" />
    </TouchableOpacity>

    <Text style={styles.headerTitle}>
      {viewMode === "classes" ? "Attendance Hub" : "Weekly Register"}
    </Text>
  </View>

  <Text style={styles.headerSub}>
    {viewMode === "classes"
      ? "Select a class to mark attendance"
      : "Class Register Management"}
  </Text>
</View>

      {viewMode === "classes" ? renderClassesView() : renderRegisterView()}

      {/* Status Picker Modal */}
      <Modal visible={statusPickerVisible} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setStatusPickerVisible(false)}
        >
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Select Status</Text>
            {["P", "A", "H", ""].map(opt => (
              <TouchableOpacity
                key={opt || "clear"}
                style={styles.modalItem}
                onPress={() => selectStatus(opt)}
              >
                <Text style={[styles.modalItemText, !opt && styles.modalItemClear]}>
                  {opt || "Clear"}
                </Text>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.modalCancel} onPress={() => setStatusPickerVisible(false)}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Student Name Modal */}
      <Modal visible={nameModalVisible} transparent animationType="fade">
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setNameModalVisible(false)}
        >
          <View style={styles.nameModalContainer}>
            <Text style={styles.nameModalTitle}>Student</Text>
            {selectedStudent && (
              <Text style={styles.nameModalFull}>
                {selectedStudent.first_name} {selectedStudent.last_name}
              </Text>
            )}
            {selectedStudent?.roll_number && (
              <Text style={styles.nameModalRoll}>Roll: {selectedStudent.roll_number}</Text>
            )}
            <TouchableOpacity style={styles.modalCancel} onPress={() => setNameModalVisible(false)}>
              <Text style={styles.modalCancelText}>Close</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Absentees Modal */}
      <Modal visible={absenteesOpen} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.absenteesModalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Absentees</Text>
              <TouchableOpacity onPress={() => setAbsenteesOpen(false)}>
                <Ionicons name="close" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            <View style={styles.absenteesDatePicker}>
              <Text style={styles.datePickerLabel}>Select Date</Text>
              <TextInput
                style={styles.datePickerInput}
                value={absenteesDate}
                onChangeText={setAbsenteesDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor="#94A3B8"
              />
              <TouchableOpacity
                style={styles.fetchAbsenteesButton}
                onPress={() => {
                  setAbsenteesLoading(true);
                  fetch(`${API_URL}/attendance/monthly?school_id=${filters.school_id}&class_id=${filters.class_id}&section_id=${filters.section_id || ""}&start_date=${absenteesDate}&end_date=${absenteesDate}&view=week&page=1&limit=0`)
                    .then(res => res.json())
                    .then(data => {
                      setAbsenteesData(data);
                      setAbsenteesLoading(false);
                    })
                    .catch(() => setAbsenteesLoading(false));
                }}
              >
                <Text style={styles.fetchAbsenteesButtonText}>Fetch</Text>
              </TouchableOpacity>
            </View>

            {absenteesLoading ? (
              <View style={styles.center}>
                <ActivityIndicator size="large" color="#2e7d32" />
              </View>
            ) : (() => {
              const students = absenteesData?.students || [];
              const attendance = absenteesData?.attendance || {};
              const absentStudents = students.filter((s) => {
                const serverStatus = attendance[s.student_id]?.[absenteesDate];
                return serverStatus === "Absent";
              });

              if (absentStudents.length === 0) {
                return (
                  <Text style={styles.noAbsenteesText}>No absentees on this date.</Text>
                );
              }

              return (
                <View style={styles.absenteesList}>
                  <Text style={styles.absenteesCount}>
                    {absentStudents.length} absent
                  </Text>
                  {absentStudents.map((s, i) => (
                    <View key={s.student_id} style={styles.absenteeItem}>
                      <Text style={styles.absenteeNumber}>{i + 1}.</Text>
                      <Text style={styles.absenteeName}>
                        {s.roll_number ? `(${s.roll_number}) ` : ""}{s.first_name} {s.last_name}
                      </Text>
                    </View>
                  ))}
                </View>
              );
            })()}

            <TouchableOpacity style={styles.modalCancel} onPress={() => setAbsenteesOpen(false)}>
              <Text style={styles.modalCancelText}>Close</Text>
            </TouchableOpacity>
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
  // header: {
  //   paddingHorizontal: 16,
  //   paddingVertical: 14,
  //   backgroundColor: "#fff",
  //   borderBottomWidth: 1,
  //   borderBottomColor: "#E2E8F0",
  // },
  // headerTitle: {
  //   fontSize: 24,
  //   fontWeight: "900",
  //   color: "#1a237e",
  //   letterSpacing: -0.5,
  // },
  // headerSub: {
  //   fontSize: 14,
  //   color: "#64748B",
  //   marginTop: 2,
  // },
  header: {
  paddingHorizontal: 16,
  paddingVertical: 14,
  backgroundColor: "#fff",
  borderBottomWidth: 1,
  borderBottomColor: "#E2E8F0",
},

headerTop: {
  flexDirection: "row",
  alignItems: "center",
},

headerTitle: {
  fontSize: 22,
  fontWeight: "900",
  color: "#1a237e",
  marginLeft: 12, // 👈 spacing from icon
},

headerSub: {
  fontSize: 14,
  color: "#64748B",
  marginTop: 4,
  marginLeft: 38, // 👈 align under title (icon width + spacing)
},
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  // ─── Warning Banner ──────────────────────────────────────
  warningBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: "#FEF3C7",
    borderWidth: 1,
    borderColor: "#FCD34D",
    borderRadius: 8,
    padding: 12,
    margin: 16,
    gap: 10,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    color: "#92400E",
    lineHeight: 20,
  },

  // ─── Classes View ────────────────────────────────────────
  classListContent: {
    padding: 16,
    paddingBottom: 40,
  },
  classCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  classCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 6,
  },
  cardIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#E8EAF6",
    justifyContent: "center",
    alignItems: "center",
  },
  classCardTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
  },
  classCardSub: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 12,
  },
  sectionList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  sectionChip: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  sectionChipDisabled: {
    opacity: 0.45,
  },
  sectionChipText: {
    fontSize: 13,
    fontWeight: "500",
    color: "#1e293b",
  },
  sectionChipTextDisabled: {
    color: "#94A3B8",
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: "#94A3B8",
  },

  // ─── Register View ──────────────────────────────────────
  registerContainer: {
    flex: 1,
    padding: 8,
    backgroundColor: "#e8f5e9",
  },
  registerHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  backButton: {
    marginRight: 8,
    padding: 4,
  },
  registerTitle: {
    flex: 1,
    fontSize: 13,
    fontWeight: "700",
    color: "#1b5e20",
    textTransform: "uppercase",
  },
  registerInfoBar: {
    backgroundColor: "#f1f8e9",
    padding: 6,
    borderRadius: 6,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: "#a5d6a7",
  },
  infoRow: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  infoText: {
    fontSize: 10,
    color: "#2e7d32",
    fontStyle: "italic",
    marginRight: 10,
    marginVertical: 1,
  },
  weekNavContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
    backgroundColor: "#fff",
    borderRadius: 6,
    padding: 4,
    borderWidth: 1,
    borderColor: "#a5d6a7",
  },
  weekNavButton: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: "#f5f5f5",
  },
  weekLabel: {
    flex: 1,
    paddingHorizontal: 6,
    alignItems: "center",
  },
  weekLabelText: {
    fontWeight: "700",
    color: "#1b5e20",
    fontSize: 11,
    textAlign: "center",
  },
  refreshButton: {
    padding: 6,
  },
  monthPickerContainer: {
    marginBottom: 6,
  },
  monthChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    backgroundColor: "#e0e0e0",
    marginRight: 6,
  },
  monthChipActive: {
    backgroundColor: "#1b5e20",
  },
  monthChipText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#475569",
  },
  monthChipTextActive: {
    color: "#fff",
  },
  statsBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    backgroundColor: "#f1f8e9",
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: "#a5d6a7",
  },
  statItem: {
    alignItems: "center",
  },
  statLabel: {
    fontSize: 8,
    fontWeight: "700",
    color: "#2e7d32",
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  statValue: {
    fontSize: 13,
    fontWeight: "800",
    color: "#1b5e20",
  },
  tableScroll: {
    flex: 1,
    marginBottom: 4,
  },
  tableContainer: {
    minWidth: "100%",
    backgroundColor: "#f1f8e9",
    borderWidth: 1,
    borderColor: "#a5d6a7",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#a5d6a7",
  },
  headerRow: {
    backgroundColor: "#c8e6c9",
    borderBottomWidth: 2,
    borderBottomColor: "#2e7d32",
  },
  cell: {
    paddingVertical: 3,
    paddingHorizontal: 2,
    justifyContent: "center",
    alignItems: "center",
    minHeight: 26,
    borderRightWidth: 1,
    borderRightColor: "#a5d6a7",
  },
  nameCell: {
    minWidth: 80,
    maxWidth: 80,
    alignItems: "flex-start",
    paddingLeft: 4,
    backgroundColor: "#f1f8e9",
  },
  rollCell: {
    minWidth: 30,
    backgroundColor: "#f1f8e9",
  },
  dateCell: {
    minWidth: 34,
  },
  totalCell: {
    minWidth: 38,
  },
  headerText: {
    fontSize: 8,
    fontWeight: "700",
    color: "#1b5e20",
    textAlign: "center",
  },
  subHeaderText: {
    fontSize: 6,
    color: "#1b5e20",
    textAlign: "center",
    opacity: 0.7,
  },
  weekendText: {
    color: "#b45309",
  },
  rowText: {
    fontSize: 9,
    color: "#0C1A22",
    textAlign: "center",
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 4,
    gap: 10,
    backgroundColor: "#fff",
    borderRadius: 6,
    marginTop: 4,
  },
  pageButton: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#a5d6a7",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  pageButtonDisabled: {
    borderColor: "#e0e0e0",
  },
  pageText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#0C1A22",
  },
  registerControls: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
    paddingVertical: 4,
    borderTopWidth: 1,
    borderTopColor: "#a5d6a7",
  },
  legend: {
    flex: 1,
  },
  legendText: {
    fontSize: 9,
    color: "#1b5e20",
    fontWeight: "600",
  },
  pendingBadge: {
    backgroundColor: "#E8F0FE",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  pendingText: {
    fontSize: 9,
    fontWeight: "600",
    color: "#1a237e",
  },
  actionButtons: {
    flexDirection: "row",
    gap: 4,
    flexWrap: "wrap",
  },
  saveButton: {
    backgroundColor: "#2e7d32",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 10,
  },
  exportButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#1A4A3A",
    paddingHorizontal: 6,
    paddingVertical: 5,
    borderRadius: 6,
    gap: 2,
  },
  exportButtonText: {
    color: "#1A4A3A",
    fontWeight: "600",
    fontSize: 9,
  },
  absenteesButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#c62828",
    paddingHorizontal: 6,
    paddingVertical: 5,
    borderRadius: 6,
    gap: 2,
  },
  absenteesButtonText: {
    color: "#c62828",
    fontWeight: "600",
    fontSize: 9,
  },

  // ─── Modals ──────────────────────────────────────────────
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
    width: width - 40,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    textAlign: "center",
    marginBottom: 12,
  },
  modalItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    alignItems: "center",
  },
  modalItemText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#0C1A22",
  },
  modalItemClear: {
    color: "#EF4444",
  },
  modalCancel: {
    paddingVertical: 12,
    marginTop: 8,
  },
  modalCancelText: {
    fontSize: 16,
    color: "#EF4444",
    textAlign: "center",
    fontWeight: "600",
  },

  // ─── Name Modal ──────────────────────────────────────────
  nameModalContainer: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: width - 40,
    alignItems: "center",
  },
  nameModalTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1b5e20",
    marginBottom: 8,
  },
  nameModalFull: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    textAlign: "center",
    marginBottom: 4,
  },
  nameModalRoll: {
    fontSize: 14,
    color: "#475569",
    marginBottom: 12,
  },

  // ─── Absentees Modal ─────────────────────────────────────
  absenteesModalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 32,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  absenteesDatePicker: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 12,
  },
  datePickerLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C1A22",
  },
  datePickerInput: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    padding: 6,
    flex: 1,
    fontSize: 14,
    backgroundColor: "#fff",
    color: "#0C1A22",
  },
  fetchAbsenteesButton: {
    backgroundColor: "#0C1A22",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  fetchAbsenteesButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 12,
  },
  absenteesList: {
    flex: 1,
  },
  absenteesCount: {
    fontSize: 14,
    fontWeight: "700",
    color: "#c62828",
    marginBottom: 8,
  },
  absenteeItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: "#fff3f3",
    borderWidth: 1,
    borderColor: "#ffcdd2",
    borderRadius: 6,
    marginBottom: 4,
  },
  absenteeNumber: {
    fontWeight: "800",
    fontSize: 12,
    color: "#c62828",
    width: 24,
  },
  absenteeName: {
    fontSize: 12,
    fontWeight: "500",
    color: "#0C1A22",
  },
  noAbsenteesText: {
    textAlign: "center",
    paddingVertical: 20,
    color: "#64748B",
    fontSize: 14,
  },
});
