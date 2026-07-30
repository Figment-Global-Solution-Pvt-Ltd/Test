// screens/TeacherAttendanceScreen.js

import React, { useState, useEffect, useCallback, useMemo } from "react";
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
import DateTimePicker from "@react-native-community/datetimepicker";
import {SafeAreaView} from "react-native-safe-area-context"
import {API_URL} from "@env"
const { width } = Dimensions.get("window");
const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// ─── Constants ────────────────────────────────────────────
const STATUS_OPTIONS = [
  { value: "Present", color: "#1A4A3A", bg: "rgba(26,74,58,0.10)" },
  { value: "Absent", color: "#C0381A", bg: "rgba(192,56,26,0.10)" },
  { value: "Half Day", color: "#7A6400", bg: "rgba(245,216,0,0.18)" },
  { value: "Late", color: "#1565C0", bg: "rgba(21,101,192,0.10)" },
  { value: "Leave", color: "#5B21B6", bg: "rgba(91,33,182,0.10)" },
];

const SUMMARY_META = {
  Present: { icon: "checkmark-circle", color: "#1A4A3A", bg: "rgba(26,74,58,0.10)" },
  Absent: { icon: "close-circle", color: "#C0381A", bg: "rgba(192,56,26,0.10)" },
  "Half Day": { icon: "time", color: "#7A6400", bg: "rgba(245,216,0,0.18)" },
  Late: { icon: "time", color: "#1565C0", bg: "rgba(21,101,192,0.10)" },
  Leave: { icon: "remove-circle", color: "#5B21B6", bg: "rgba(91,33,182,0.10)" },
};

const SCHOOL_NAMES = {
  1: "SFS Pre-Primary School",
  2: "SFS Primary School",
  3: "SFS Middle & High School",
  4: "SFS Junior College",
};

const getDesignationLabel = (teacherType) => {
  if (!teacherType) return "Assistant Teacher";
  return teacherType.toLowerCase() === "teaching" ? "Assistant Teacher" : teacherType;
};

// ─── Main Component ──────────────────────────────────────
export default function TeacherAttendanceScreen({ navigation, route }) {
  const schoolId = route.params?.schoolId || 1;

  // ─── State ──────────────────────────────────────────────
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [teachers, setTeachers] = useState([]);
  const [loadedTeachers, setLoadedTeachers] = useState([]);
  const [summary, setSummary] = useState({});
  const [attendanceDate, setAttendanceDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  // Modal states
  const [remarkModalVisible, setRemarkModalVisible] = useState(false);
  const [remarkTarget, setRemarkTarget] = useState(null);
  const [remarkDraft, setRemarkDraft] = useState("");

  const [viewModalVisible, setViewModalVisible] = useState(false);
  const [viewTarget, setViewTarget] = useState(null);

  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [exportStartDate, setExportStartDate] = useState("");
  const [exportEndDate, setExportEndDate] = useState("");
  const [exporting, setExporting] = useState(false);

  // Date picker
  const [showDatePicker, setShowDatePicker] = useState(false);

  // ─── Fetch Attendance ──────────────────────────────────
  const fetchAttendance = useCallback(async () => {
    if (!schoolId) return;
    setLoading(true);
    setError("");
    try {
      const url = `${API_URL}/teacher-attendance?school_id=${schoolId}&attendance_date=${attendanceDate}`;
      const response = await fetch(url);
      const data = await response.json();
      setTeachers(data.teachers || []);
      setLoadedTeachers(data.teachers || []);
      setSummary(data.summary || {});
    } catch (err) {
      setError("Failed to load teacher attendance.");
      Alert.alert("Error", "Failed to load teacher attendance.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [schoolId, attendanceDate]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchAttendance();
  };

  // ─── Record Map ──────────────────────────────────────────
  const recordMap = useMemo(() => {
    const map = new Map();
    teachers.forEach((teacher) => {
      map.set(String(teacher.user_id), {
        status: teacher.status || "Present",
        remarks: teacher.remarks || "",
      });
    });
    return map;
  }, [teachers]);

  const hasChanges = useMemo(() => {
    const hasAnyAttendance = loadedTeachers.some((t) => t.attendance_id);
    if (!hasAnyAttendance && loadedTeachers.length > 0) return true;

    return loadedTeachers.some((loaded) => {
      const current = teachers.find((t) => String(t.user_id) === String(loaded.user_id));
      if (!current) return false;
      const loadedStatus = loaded.status || "Present";
      const currentStatus = current.status || "Present";
      const loadedRemarks = loaded.remarks || "";
      const currentRemarks = current.remarks || "";
      return loadedStatus !== currentStatus || loadedRemarks !== currentRemarks;
    });
  }, [teachers, loadedTeachers]);

  // ─── Filtered Teachers ──────────────────────────────────
  const filteredTeachers = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return teachers;
    return teachers.filter((t) => {
      const haystack = [
        t.full_name,
        t.username,
        t.email,
        t.phone_number,
        t.teacher_type,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(term);
    });
  }, [teachers, search]);

  // ─── Update Record ──────────────────────────────────────
  const updateRecord = (userId, patch) => {
    setTeachers((current) =>
      current.map((t) => {
        if (String(t.user_id) !== String(userId)) return t;
        return { ...t, ...patch };
      })
    );
  };

  const setStatus = (userId, status) => {
    updateRecord(userId, { status });
  };

  const setRemarks = (userId, remarks) => {
    updateRecord(userId, { remarks });
  };

  const markAllVisible = (status) => {
    setTeachers((current) =>
      current.map((t) =>
        filteredTeachers.some((ft) => String(ft.user_id) === String(t.user_id))
          ? { ...t, status }
          : t
      )
    );
  };

  // ─── Save Attendance ────────────────────────────────────
  const handleSave = async () => {
    if (!hasChanges) {
      Alert.alert("Info", "No changes to save.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        school_id: schoolId,
        attendance_date: attendanceDate,
        records: teachers.map((t) => ({
          user_id: t.user_id,
          status: t.status || "Present",
          remarks: t.remarks || "",
        })),
      };
      const response = await fetch(`${API_URL}/teacher-attendance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Save failed");
      Alert.alert("Success", "Teacher attendance saved.");
      fetchAttendance();
    } catch (err) {
      Alert.alert("Error", "Failed to save attendance.");
    } finally {
      setSaving(false);
    }
  };

  // ─── Export ─────────────────────────────────────────────
  const handleExport = async () => {
    if (!exportStartDate) {
      Alert.alert("Validation", "Please select a start date.");
      return;
    }
    setExporting(true);
    try {
      const start = new Date(exportStartDate);
      const end = exportEndDate ? new Date(exportEndDate) : new Date(exportStartDate);
      if (end < start) {
        Alert.alert("Validation", "End date cannot be before start date.");
        setExporting(false);
        return;
      }
      const dates = [];
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        dates.push(new Date(d).toISOString().split("T")[0]);
      }
      let allRows = [];
      for (const date of dates) {
        const response = await fetch(
          `${API_URL}/teacher-attendance?school_id=${schoolId}&attendance_date=${date}`
        );
        const data = await response.json();
        const teachersData = data.teachers || [];
        for (const t of teachersData) {
          allRows.push([
            t.full_name || "",
            t.email || t.username || "",
            getDesignationLabel(t.teacher_type),
            t.qualification || "",
            t.status || "Not Marked",
            date,
          ]);
        }
      }
      // Build CSV
      const headers = ["Name", "Email", "Designation", "Qualification", "Status", "Date"];
      const escape = (val) => {
        const str = String(val);
        if (str.includes(",") || str.includes('"') || str.includes("\n")) {
          return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
      };
      const csvContent = [headers, ...allRows]
        .map((row) => row.map(escape).join(","))
        .join("\n");
      // For RN, we can share via share API or save to file. For now, alert with count.
      Alert.alert(
        "Export",
        `Exported ${allRows.length} records. CSV data can be saved.`
      );
      setExportModalVisible(false);
      setExportStartDate("");
      setExportEndDate("");
    } catch (err) {
      Alert.alert("Error", "Export failed.");
    } finally {
      setExporting(false);
    }
  };

  // ─── Render Teacher Item ─────────────────────────────────
  const renderTeacher = ({ item: teacher }) => {
    const current = recordMap.get(String(teacher.user_id)) || { status: "Present", remarks: "" };

    return (
      <View style={styles.teacherCard}>
        <View style={styles.teacherHeader}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {(teacher.full_name || "T")
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </Text>
            </View>
          </View>
          <View style={styles.teacherInfo}>
            <Text style={styles.teacherName}>{teacher.full_name}</Text>
            <Text style={styles.teacherEmail}>{teacher.email || teacher.username || `ID ${teacher.user_id}`}</Text>
          </View>
        </View>

        <View style={styles.teacherDetails}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Designation</Text>
            <Text style={styles.detailValue}>{getDesignationLabel(teacher.teacher_type)}</Text>
            <Text style={styles.detailSub}>{teacher.qualification || "No qualification"}</Text>
          </View>
        </View>

        <View style={styles.statusRow}>
          {STATUS_OPTIONS.map((option) => {
            const active = current.status === option.value;
            return (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.statusChip,
                  { backgroundColor: active ? option.bg : "transparent", borderColor: active ? option.color : "#CBD5E1" },
                ]}
                onPress={() => setStatus(teacher.user_id, option.value)}
              >
                <Text style={[styles.statusChipText, { color: option.color }]}>{option.value}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              setRemarkTarget(teacher);
              setRemarkDraft(current.remarks || "");
              setRemarkModalVisible(true);
            }}
          >
            <Ionicons name="create-outline" size={18} color="#5B21B6" />
            <Text style={[styles.actionText, { color: "#5B21B6" }]}>Remark</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => {
              setViewTarget(teacher);
              setViewModalVisible(true);
            }}
          >
            <Ionicons name="eye-outline" size={18} color="#0B1E2D" />
            <Text style={[styles.actionText, { color: "#0B1E2D" }]}>View</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ─── Render ──────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading attendance...</Text>
      </SafeAreaView>
    );
  }

  const schoolName = SCHOOL_NAMES[schoolId] || "Teacher Attendance";

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Header ────────────────────────────────────────── */}
        <View style={styles.headerCard}>
          <View style={styles.headerTop}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <View style={styles.headerTextContainer}>
              <Text style={styles.headerSub}>School Attendance</Text>
              <Text style={styles.headerTitle}>Teacher Attendance</Text>
              <Text style={styles.headerDescription}>
                {schoolName} · Mark daily attendance for teachers and save in one click.
              </Text>
            </View>
          </View>

          {/* Action buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.actionBtn} onPress={fetchAttendance}>
              <Ionicons name="refresh" size={18} color="#fff" />
              <Text style={styles.actionBtnText}>Refresh</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => setExportModalVisible(true)}
              disabled={loading || teachers.length === 0}
            >
              <Ionicons name="download" size={18} color="#fff" />
              <Text style={styles.actionBtnText}>Export</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.saveBtn, (!hasChanges || saving) && styles.saveBtnDisabled]}
              onPress={handleSave}
              disabled={saving || !hasChanges}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#0B1E2D" />
              ) : (
                <>
                  <Ionicons name="save" size={18} color="#0B1E2D" />
                  <Text style={[styles.actionBtnText, styles.saveBtnText]}>
                    {hasChanges ? "Save Attendance" : "No Changes"}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* ─── Controls ──────────────────────────────────────── */}
        <View style={styles.controlsCard}>
          <View style={styles.controlsRow}>
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search teachers..."
                value={search}
                onChangeText={setSearch}
                placeholderTextColor="#9ca3af"
              />
            </View>
            <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
              <Ionicons name="calendar" size={20} color="#0C1A22" />
              <Text style={styles.dateButtonText}>{attendanceDate}</Text>
            </TouchableOpacity>
          </View>

          {showDatePicker && (
            <DateTimePicker
              value={new Date(attendanceDate)}
              mode="date"
              display="default"
              onChange={(event, selectedDate) => {
                setShowDatePicker(false);
                if (selectedDate) {
                  const dateStr = selectedDate.toISOString().split("T")[0];
                  setAttendanceDate(dateStr);
                }
              }}
            />
          )}

          <View style={styles.bulkActions}>
            <TouchableOpacity style={styles.bulkBtn} onPress={() => markAllVisible("Present")}>
              <Text style={styles.bulkBtnText}>All Present</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.bulkBtn, styles.bulkBtnDanger]} onPress={() => markAllVisible("Absent")}>
              <Text style={[styles.bulkBtnText, styles.bulkBtnDangerText]}>All Absent</Text>
            </TouchableOpacity>
          </View>

          {/* Summary chips */}
          <View style={styles.summaryChips}>
            <View style={styles.chip}>
              <Ionicons name="calendar" size={14} color="#64748B" />
              <Text style={styles.chipText}>Date: {attendanceDate}</Text>
            </View>
            <View style={styles.chip}>
              <Ionicons name="people" size={14} color="#64748B" />
              <Text style={styles.chipText}>{teachers.length} teachers</Text>
            </View>
            {Object.entries(SUMMARY_META).map(([key, meta]) => {
              const count = summary[key === "Half Day" ? "halfDay" : key.toLowerCase()] || 0;
              return (
                <View key={key} style={[styles.chip, { backgroundColor: meta.bg }]}>
                  <Text style={[styles.chipText, { color: meta.color, fontWeight: "700" }]}>
                    {key}: {count}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* ─── Teacher List ─────────────────────────────────── */}
        <View style={styles.listCard}>
          {filteredTeachers.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="people-outline" size={48} color="#CBD5E1" />
              <Text style={styles.emptyTitle}>No teachers found</Text>
              <Text style={styles.emptySub}>Try adjusting your search.</Text>
            </View>
          ) : (
            <FlatList
              data={filteredTeachers}
              keyExtractor={(item) => String(item.user_id)}
              renderItem={renderTeacher}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>

        {/* ─── Remark Modal ────────────────────────────────── */}
        <Modal visible={remarkModalVisible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>Teacher Remark</Text>
              <Text style={styles.modalSub}>{remarkTarget?.full_name}</Text>
              <TextInput
                style={styles.remarkInput}
                placeholder="Add or update the remark here"
                value={remarkDraft}
                onChangeText={setRemarkDraft}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => {
                    setRemarkModalVisible(false);
                    setRemarkTarget(null);
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.saveModalButton]}
                  onPress={() => {
                    if (remarkTarget) {
                      setRemarks(remarkTarget.user_id, remarkDraft);
                    }
                    setRemarkModalVisible(false);
                    setRemarkTarget(null);
                  }}
                >
                  <Text style={styles.saveModalButtonText}>Save Remark</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* ─── View Modal ───────────────────────────────────── */}
        <Modal visible={viewModalVisible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>Attendance Details</Text>
              {viewTarget && (
                <View style={styles.viewDetails}>
                  <View style={styles.viewRow}>
                    <Text style={styles.viewLabel}>Teacher</Text>
                    <Text style={styles.viewValue}>{viewTarget.full_name}</Text>
                  </View>
                  <View style={styles.viewRow}>
                    <Text style={styles.viewLabel}>Designation</Text>
                    <Text style={styles.viewValue}>{getDesignationLabel(viewTarget.teacher_type)}</Text>
                  </View>
                  <View style={styles.viewRow}>
                    <Text style={styles.viewLabel}>Status</Text>
                    <Text style={styles.viewValue}>{viewTarget.status || "Present"}</Text>
                  </View>
                  <View style={styles.viewRow}>
                    <Text style={styles.viewLabel}>Remark</Text>
                    <Text style={styles.viewValue}>{viewTarget.remarks || "No remark added."}</Text>
                  </View>
                </View>
              )}
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.closeModalButton]}
                  onPress={() => {
                    setViewModalVisible(false);
                    setViewTarget(null);
                  }}
                >
                  <Text style={styles.closeModalButtonText}>Close</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* ─── Export Modal ─────────────────────────────────── */}
        <Modal visible={exportModalVisible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle}>Export Report</Text>
              <View style={styles.exportFields}>
                <Text style={styles.exportLabel}>Start Date *</Text>
                <TouchableOpacity
                  style={styles.exportDateButton}
                  onPress={() => {
                    // Simple date picker for export - we'll use a text input with date format
                    // For simplicity, we'll use a text input with placeholder
                  }}
                >
                  <TextInput
                    style={styles.exportInput}
                    placeholder="YYYY-MM-DD"
                    value={exportStartDate}
                    onChangeText={setExportStartDate}
                  />
                </TouchableOpacity>
                <Text style={styles.exportLabel}>End Date (Optional)</Text>
                <TextInput
                  style={styles.exportInput}
                  placeholder="YYYY-MM-DD"
                  value={exportEndDate}
                  onChangeText={setExportEndDate}
                />
              </View>
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => {
                    setExportModalVisible(false);
                    setExportStartDate("");
                    setExportEndDate("");
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.exportModalButton]}
                  onPress={handleExport}
                  disabled={exporting || !exportStartDate}
                >
                  {exporting ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.exportModalButtonText}>Export</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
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
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  // Header
  headerCard: {
    backgroundColor: "#0B1E2D",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  backButton: {
    marginRight: 12,
    marginTop: 2,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerSub: {
    fontSize: 12,
    color: "rgba(255,255,255,0.7)",
    fontWeight: "600",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#fff",
    lineHeight: 28,
  },
  headerDescription: {
    fontSize: 13,
    color: "rgba(255,255,255,0.8)",
    marginTop: 4,
    lineHeight: 18,
  },
  actionButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.1)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  actionBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },
  saveBtn: {
    backgroundColor: "#F5D800",
    borderWidth: 2,
    borderColor: "#E8C800",
  },
  saveBtnDisabled: {
    backgroundColor: "#111827",
    borderColor: "#111827",
  },
  saveBtnText: {
    color: "#0B1E2D",
  },

  // Controls
  controlsCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    height: 40,
  },
  searchIcon: {
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#111827",
    height: 40,
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    gap: 4,
    height: 40,
  },
  dateButtonText: {
    fontSize: 13,
    color: "#0C1A22",
  },
  bulkActions: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
  },
  bulkBtn: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  bulkBtnDanger: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FCA5A5",
  },
  bulkBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0C1A22",
  },
  bulkBtnDangerText: {
    color: "#C0381A",
  },
  summaryChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 10,
    gap: 6,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    gap: 4,
  },
  chipText: {
    fontSize: 12,
    color: "#475569",
    fontWeight: "500",
  },

  // List
  listCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  teacherCard: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  teacherHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  avatarContainer: {
    marginRight: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#0B1E2D",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  teacherInfo: {
    flex: 1,
  },
  teacherName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
  },
  teacherEmail: {
    fontSize: 12,
    color: "#64748B",
  },
  teacherDetails: {
    marginBottom: 8,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },
  detailLabel: {
    fontSize: 12,
    color: "#64748B",
    marginRight: 4,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0C1A22",
  },
  detailSub: {
    fontSize: 11,
    color: "#94A3B8",
    marginLeft: 4,
  },
  statusRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 8,
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusChipText: {
    fontSize: 12,
    fontWeight: "600",
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 8,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  actionText: {
    fontSize: 13,
    fontWeight: "600",
  },

  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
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
    marginBottom: 4,
  },
  modalSub: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    marginBottom: 12,
  },
  remarkInput: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    height: 100,
    backgroundColor: "#F8FAFC",
    color: "#0C1A22",
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 16,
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
  saveModalButton: {
    backgroundColor: "#0C1A22",
  },
  saveModalButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  closeModalButton: {
    backgroundColor: "#0C1A22",
  },
  closeModalButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  exportModalButton: {
    backgroundColor: "#0C1A22",
  },
  exportModalButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  viewDetails: {
    marginTop: 8,
  },
  viewRow: {
    marginBottom: 10,
  },
  viewLabel: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "500",
  },
  viewValue: {
    fontSize: 14,
    color: "#0C1A22",
    fontWeight: "600",
  },
  exportFields: {
    marginTop: 8,
  },
  exportLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0C1A22",
    marginBottom: 4,
  },
  exportInput: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: "#F8FAFC",
    color: "#0C1A22",
    marginBottom: 10,
  },
  exportDateButton: {
    marginBottom: 8,
  },
});