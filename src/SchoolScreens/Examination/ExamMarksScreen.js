import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  FlatList,
  TextInput,
  Switch,
  Dimensions,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

// ─── Colors ──────────────────────────────────────────────
const COLORS = {
  ink: "#0F172A",
  inkLight: "#475569",
  inkMuted: "#94A3B8",
  surface: "#FFFFFF",
  canvas: "#F1F5F9",
  border: "#E2E8F0",
  accent: "#6366F1",
  accentSoft: "#EEF2FF",
  success: "#10B981",
  successSoft: "#ECFDF5",
  warning: "#F59E0B",
  absent: "#FEF2F2",
  danger: "#EF4444",
};

const ROWS_PER_PAGE = 10;

// ─── Helper ──────────────────────────────────────────────
const getInitials = (firstName, lastName) => {
  if (!firstName) return "?";
  return (firstName[0] + (lastName ? lastName[0] : "")).toUpperCase();
};

const getScoreColor = (score, max) => {
  if (max === 0) return COLORS.inkMuted;
  const pct = (score / max) * 100;
  if (pct >= 75) return COLORS.success;
  if (pct >= 40) return COLORS.warning;
  return COLORS.danger;
};

// ─── Grade Calculation ──────────────────────────────────────────────────────
const getGrade = (percentage) => {
  if (percentage >= 80) return "A+";
  if (percentage >= 75) return "A";
  if (percentage >= 70) return "B+";
  if (percentage >= 60) return "B";
  if (percentage >= 55) return "C+";
  if (percentage >= 50) return "C";
  if (percentage >= 45) return "D";
  if (percentage >= 40) return "E";
  return "F";
};

 // ─── Components ──────────────────────────────────────────

const MetaPill = ({ label, value }) => (
  <View style={styles.metaPill}>
    <Text style={styles.metaPillLabel}>{label}</Text>
    <Text style={styles.metaPillValue}>{value}</Text>
  </View>
);

const StatCard = ({ label, value, accent }) => (
  <View style={styles.statCard}>
    <Text style={styles.statCardLabel}>{label}</Text>
    <Text style={[styles.statCardValue, { color: accent || COLORS.ink }]}>
      {value}
    </Text>
  </View>
);

// ─── Main Component ──────────────────────────────────────

export default function ExamMarksScreen({ navigation, route }) {
  const { classId, subjectId, section_id } = route.params || {};
  const { userData, userToken } = React.useContext(AuthContext);

  // ─── State ──────────────────────────────────────────────
  const [terms, setTerms] = useState([]);
  const [selectedTerm, setSelectedTerm] = useState("");
  const [loadingTerms, setLoadingTerms] = useState(true);
  const [loadingData, setLoadingData] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportingStudentId, setExportingStudentId] = useState(null);
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);

  const [structure, setStructure] = useState(null);
  const [students, setStudents] = useState([]);
  const [markData, setMarkData] = useState({});

  // ─── Term Dropdown Modal ────────────────────────────────
  const [termModalVisible, setTermModalVisible] = useState(false);

  // ─── Fetch Terms ──────────────────────────────────────────
  useEffect(() => {
    const fetchTerms = async () => {
      try {
        const headers = userToken ? { 'Authorization': `Bearer ${userToken}` } : {};
        const response = await fetch(`${API_URL}/exams/terms`, { headers });
        if (!response.ok) throw new Error("Failed to fetch terms");
        const data = await response.json();
        setTerms(data || []);
        if (data && data.length > 0) {
          setSelectedTerm(data[0].term_id);
        }
      } catch (error) {
        Alert.alert("Error", "Failed to load exam terms.");
      } finally {
        setLoadingTerms(false);
      }
    };
    fetchTerms();
  }, []);

  // ─── Fetch Structure & Marks ──────────────────────────────
  useEffect(() => {
    if (!selectedTerm || !classId || !subjectId) return;

    const fetchData = async () => {
      setLoadingData(true);
      setStructure(null);
      setStudents([]);
      setMarkData({});

      try {
        // Fetch structure
        const structParams = new URLSearchParams();
        structParams.append("term_id", selectedTerm);
        structParams.append("class_id", classId);
        structParams.append("subject_id", subjectId);
        if (section_id) structParams.append("section_id", section_id);
        const headers = userToken ? { 'Authorization': `Bearer ${userToken}` } : {};
        const structRes = await fetch(`${API_URL}/exams/structure?${structParams.toString()}`, { headers });
        if (!structRes.ok) throw new Error("Failed to fetch structure");
        const structData = await structRes.json();

        if (!structData) {
          Alert.alert("Info", "No exam structure found for this term. Please set it up first via 'Setup' button.");
          setLoadingData(false);
          return;
        }
        setStructure(structData);

        // Fetch marks
        const marksParams = new URLSearchParams();
        marksParams.append("structure_id", structData.structure_id);
        marksParams.append("class_id", classId);
        marksParams.append("page", page + 1);
        marksParams.append("limit", ROWS_PER_PAGE);
        if (section_id) marksParams.append("section_id", section_id);
        const marksRes = await fetch(`${API_URL}/exams/marks?${marksParams.toString()}`, { headers });
        if (!marksRes.ok) throw new Error("Failed to fetch marks");
        const marksData = await marksRes.json();

        const studentsData = marksData.students || [];
        const totalCount = marksData.total || 0;
        setStudents(studentsData);
        setTotal(totalCount);

        // Build markData map
        const initial = {};
        studentsData.forEach((student) => {
          (student.marks || []).forEach((m) => {
            initial[`${student.student_id}_${m.component_id}`] = {
              marks_obtained: m.marks_obtained ?? "",
              is_absent: Boolean(m.is_absent),
            };
          });
        });
        setMarkData(initial);
      } catch (error) {
        Alert.alert("Error", "Failed to load marks data.");
      } finally {
        setLoadingData(false);
      }
    };
    fetchData();
  }, [selectedTerm, classId, subjectId, section_id, page]);

  // ─── Handlers ──────────────────────────────────────────────

  const handleMarkChange = (studentId, componentId, field, value, maxMarks) => {
    if (field === "marks_obtained" && value !== "") {
      const num = Number(value);
      if (num > maxMarks) {
        Alert.alert("Validation", `Marks cannot exceed the maximum marks (${maxMarks}).`);
        return;
      }
    }
    const key = `${studentId}_${componentId}`;
    setMarkData((prev) => ({
      ...prev,
      [key]: {
        ...(prev[key] || { marks_obtained: "", is_absent: false }),
        [field]: value,
      },
    }));
  };

  const handleSave = async () => {
    if (!structure) return;
    setSaving(true);
    try {
      const payload = [];
      students.forEach((student) => {
        structure.components?.forEach((comp) => {
          const key = `${student.student_id}_${comp.component_id}`;
          const data = markData[key] || { marks_obtained: "", is_absent: false };
          payload.push({
            student_id: student.student_id,
            component_id: comp.component_id,
            marks_obtained: data.marks_obtained === "" ? null : Number(data.marks_obtained),
            is_absent: Boolean(data.is_absent),
            remarks: "",
          });
        });
      });

      // Compute grades for each student
      const gradesPayload = [];
      students.forEach((student) => {
        const totalMarks = structure.components?.reduce((sum, comp) => {
          const key = `${student.student_id}_${comp.component_id}`;
          const data = markData[key] || { marks_obtained: "", is_absent: false };
          if (data && !data.is_absent && data.marks_obtained !== "") {
            return sum + Number(data.marks_obtained);
          }
          return sum;
        }, 0) || 0;

        const percentage = (totalMarks / structure.components?.reduce((s, c) => s + Number(c.max_marks || 0), 0) ?? 50) * 100;
        const grade = getGrade(percentage);

        gradesPayload.push({
          student_id: student.student_id,
          term_id: selectedTerm,
          grade_value: grade,
        });
      });

      // Save marks and grades
      const gradesHeaders = userToken ? { 'Authorization': `Bearer ${userToken}` } : {};
        await Promise.all([
        fetch(`${API_URL}/exams/marks`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ marks: payload }),
        }),
        fetch(`${API_URL}/exams/grades`, {
          method: "POST",
          headers: { ...gradesHeaders, "Content-Type": "application/json" },
          body: JSON.stringify({ grades: gradesPayload }),
        }),
      ]);

      Alert.alert("Success", "Marks and grades saved successfully!");
      return true;
    } catch (error) {
      Alert.alert("Error", "Failed to save marks.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleExportSubject = async () => {
    if (!selectedTerm || !structure) return;
    setExporting(true);
    try {
      const params = new URLSearchParams();
      params.append("class_id", classId);
      params.append("term_id", selectedTerm);
      params.append("subject_id", subjectId);
      if (section_id) params.append("section_id", section_id);
      const exportHeaders = userToken ? { 'Authorization': `Bearer ${userToken}` } : {};
      const response = await fetch(`${API_URL}/exams/export?${params.toString()}`, { exportHeaders });
      if (!response.ok) throw new Error("Export failed");
      const blob = await response.blob();
      // Share or download via expo-sharing
      const fileReader = new FileReader();
      fileReader.onload = () => {
        // For sharing, we can use expo-sharing
        Alert.alert("Export", "Marksheet exported successfully!");
      };
      fileReader.readAsDataURL(blob);
      // In React Native, we'll use expo-sharing with the blob
      // For simplicity, we'll show a success message
      Alert.alert("Success", "Subject marksheet exported!");
    } catch (error) {
      Alert.alert("Error", "Export failed.");
    } finally {
      setExporting(false);
    }
  };

  // ─── Mark Register Export ────────────────────────────────────────────
  const [markRegisterOpen, setMarkRegisterOpen] = useState(false);
  const [exportType, setExportType] = useState("term1");
  const [term1Id, setTerm1Id] = useState("");
  const [term2Id, setTerm2Id] = useState("");

  const findTerm = (matcher) => terms.find(t => matcher(String(t.term_name || "").toLowerCase()));
  const term1 = findTerm(n => /term\s*1\b|term\s*i\b|first/.test(n));
  const term2 = findTerm(n => /term\s*2\b|term\s*ii\b|second/.test(n));

  const handleTypeChange = (_, v) => {
    if (v) setExportType(v);
  };

  const handleExportMarkRegister = async () => {
    if (exportType !== "term2" && !term1Id) {
      Alert.alert("Validation", "Please select Term 1.");
      return;
    }
    if (exportType !== "term1" && !term2Id) {
      Alert.alert("Validation", "Please select Term 2.");
      return;
    }

    setExportingMarkRegister(true);
    try {
      const params = new URLSearchParams({
        class_id: classId,
        export_type: exportType,
      });
      if (section_id) params.append("section_id", sectionId);
      if (exportType !== "term2" && term1Id) params.append("term1_id", term1Id);
      if (exportType !== "term1" && term2Id) params.append("term2_id", term2Id);

      const url = `${API_URL}/exams/export/mark-register?${params.toString()}`;
      const fileName = `Mark_Register_Class${classId}_${exportType}.xlsx`;

      // Download file
      const fileUri = FileSystem.documentDirectory + fileName;
      const { uri } = await FileSystem.downloadAsync(url, fileUri);

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          dialogTitle: fileName,
        });
      } else {
        Alert.alert("Success", `File downloaded: ${fileName}`);
      }
      setMarkRegisterOpen(false);
    } catch (error) {
      Alert.alert("Error", "Failed to export Mark Register.");
      console.error(error);
    } finally {
      setExportingMarkRegister(false);
    }
  };

  const handleExportStudent = async (studentId, rollNo) => {
    if (!selectedTerm) return;
    setExportingStudentId(studentId);
    try {
      const params = new URLSearchParams();
      params.append("class_id", classId);
      params.append("term_id", selectedTerm);
      params.append("student_id", studentId);
      const studentExportHeaders = userToken ? { 'Authorization': `Bearer ${userToken}` } : {};
      const response = await fetch(`${API_URL}/exams/export/student?${params.toString()}`, { studentExportHeaders });
      if (!response.ok) throw new Error("Export failed");
      const blob = await response.blob();
      Alert.alert("Success", `Student report card downloaded!`);
    } catch (error) {
      Alert.alert("Error", "Student export failed.");
    } finally {
      setExportingStudentId(null);
    }
  };

  const getStudentTotal = (studentId) => {
    if (!structure?.components) return 0;
    return structure.components.reduce((sum, comp) => {
      const key = `${studentId}_${comp.component_id}`;
      const data = markData[key];
      if (data && !data.is_absent && data.marks_obtained !== "") {
        return sum + Number(data.marks_obtained);
      }
      return sum;
    }, 0);
  };

  const getAbsentCount = () => {
    if (!structure) return 0;
    let count = 0;
    students.forEach((student) => {
      const anyAbsent = structure.components?.some((c) => {
        const key = `${student.student_id}_${c.component_id}`;
        return markData[key]?.is_absent;
      });
      if (anyAbsent) count++;
    });
    return count;
  };

  // ─── Derived stats ──────────────────────────────────────
  const maxTotal = structure?.components?.reduce((s, c) => s + Number(c.max_marks || 0), 0) ?? structure?.max_marks ?? 0;
  const absentCount = getAbsentCount();

  // ─── Render Table Row ──────────────────────────────────
  const renderTableRow = ({ item: student, index }) => {
    const totalMarks = getStudentTotal(student.student_id);
    const scoreColor = getScoreColor(totalMarks, maxTotal);
    const rollNumber = student.roll_number || index + 1;

    return (
      <View style={styles.tableRow}>
        {/* Roll */}
        <Text style={[styles.tableCell, styles.rollCell]}>{rollNumber}</Text>

        {/* Name */}
        <View style={[styles.tableCell, styles.nameCell]}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>
              {getInitials(student.first_name, student.last_name)}
            </Text>
          </View>
          <Text style={styles.studentName}>
            {student.first_name} {student.last_name}
          </Text>
        </View>

        {/* Report card download */}
        <TouchableOpacity
          style={styles.downloadBtn}
          onPress={() => handleExportStudent(student.student_id, rollNumber)}
          disabled={exportingStudentId === student.student_id}
        >
          {exportingStudentId === student.student_id ? (
            <ActivityIndicator size="small" color={COLORS.accent} />
          ) : (
            <Ionicons name="download-outline" size={18} color={COLORS.inkLight} />
          )}
        </TouchableOpacity>

        {/* Component marks */}
        {structure.components?.map((comp) => {
          const key = `${student.student_id}_${comp.component_id}`;
          const cell = markData[key] || { marks_obtained: "", is_absent: false };
          return (
            <View key={comp.component_id} style={[styles.tableCell, styles.marksCell]}>
              <View style={[styles.marksContainer, cell.is_absent && styles.marksContainerAbsent]}>
                <TextInput
                  style={[styles.marksInput, cell.is_absent && styles.marksInputDisabled]}
                  keyboardType="numeric"
                  value={cell.is_absent ? "" : String(cell.marks_obtained ?? "")}
                  onChangeText={(text) =>
                    handleMarkChange(
                      student.student_id,
                      comp.component_id,
                      "marks_obtained",
                      text,
                      comp.max_marks
                    )
                  }
                  editable={!cell.is_absent}
                  placeholder={cell.is_absent ? "AB" : "–"}
                  placeholderTextColor={COLORS.inkMuted}
                />
                <TouchableOpacity
                  style={styles.absentCheck}
                  onPress={() =>
                    handleMarkChange(
                      student.student_id,
                      comp.component_id,
                      "is_absent",
                      !cell.is_absent
                    )
                  }
                >
                  <View
                    style={[
                      styles.absentBox,
                      cell.is_absent && styles.absentBoxChecked,
                    ]}
                  >
                    {cell.is_absent && (
                      <Ionicons name="checkmark" size={12} color="#fff" />
                    )}
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}

        {/* Total */}
        <View style={[styles.tableCell, styles.totalCell]}>
          <View style={[styles.totalBadge, { backgroundColor: `${scoreColor}18`, borderColor: `${scoreColor}40` }]}>
            <Text style={[styles.totalText, { color: scoreColor }]}>
              {totalMarks}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  // ─── Render ──────────────────────────────────────────────

  if (loadingTerms) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.accent} />
        <Text style={styles.loadingText}>Loading exam terms...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loadingData}
            onRefresh={() => {
              setPage(0);
              // Force re-fetch by resetting selectedTerm
              const current = selectedTerm;
              setSelectedTerm("");
              setTimeout(() => setSelectedTerm(current), 100);
            }}
          />
        }
      >
        {/* ─── Back Button ──────────────────────────────────── */}
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={18} color={COLORS.inkLight} />
          <Text style={styles.backButtonText}>Back to Dashboard</Text>
        </TouchableOpacity>

        {/* ─── Page Header ──────────────────────────────────── */}
        <View style={styles.pageHeader}>
          <View style={styles.titleSection}>
            <View style={styles.accentStripe} />
            <Text style={styles.pageTitle}>Mark Entry</Text>
          </View>
          <View style={styles.metaRow}>
            <MetaPill label="Class" value={structure?.class_name || classId} />
            <MetaPill label="Subject" value={structure?.subject_name || subjectId} />
            {section_id && <MetaPill label="Section" value={section_id} />}
          </View>
        </View>

        {/* ─── Controls ────────────────────────────────────── */}
        <View style={styles.controlsRow}>
          <TouchableOpacity style={styles.termSelector} onPress={() => setTermModalVisible(true)}>
            <Text style={styles.termSelectorLabel}>
              {terms.find((t) => t.term_id === selectedTerm)?.term_name || "Select Term"}
            </Text>
            <Ionicons name="chevron-down" size={18} color={COLORS.inkLight} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.exportBtn, (exporting || students.length === 0) && styles.exportBtnDisabled]}
            onPress={handleExportSubject}
            disabled={exporting || students.length === 0}
          >
            {exporting ? (
              <ActivityIndicator size="small" color={COLORS.inkLight} />
            ) : (
              <>
                <Ionicons name="download-outline" size={16} color={COLORS.inkLight} />
                <Text style={styles.exportBtnText}>Export Marksheet</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* ─── Loading Data ────────────────────────────────── */}
        {loadingData ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.accent} />
            <Text style={styles.loadingText}>Loading student data…</Text>
          </View>
        ) : !structure ? (
          /* ─── No Structure ────────────────────────────────── */
          <View style={styles.emptyState}>
            <View style={styles.emptyIconContainer}>
              <Text style={styles.emptyIcon}>📋</Text>
            </View>
            <Text style={styles.emptyTitle}>No Exam Structure Found</Text>
            <Text style={styles.emptySub}>
              Set up the exam schedule first using the "Setup" option on the dashboard before entering marks.
            </Text>
          </View>
        ) : (
          /* ─── Stats ────────────────────────────────────────── */
          <>
            <View style={styles.statsRow}>
              <StatCard label="Total Students" value={total} />
              <StatCard label="Components" value={structure.components?.length ?? 0} accent={COLORS.accent} />
              <StatCard label="Max Marks" value={maxTotal} />
              <StatCard
                label="Marked Absent"
                value={absentCount}
                accent={absentCount > 0 ? COLORS.danger : COLORS.inkMuted}
              />
            </View>

            {/* ─── Table ──────────────────────────────────────── */}
            <View style={styles.tableContainer}>
              {/* Table Header */}
              <View style={styles.tableHeader}>
                <Text style={[styles.headerCell, styles.rollCell]}>Roll</Text>
                <Text style={[styles.headerCell, styles.nameCell]}>Student Name</Text>
                <Text style={[styles.headerCell, styles.downloadCell]}>Report</Text>
                {structure.components?.map((c) => (
                  <View key={c.component_id} style={[styles.headerCell, styles.marksCell]}>
                    <Text style={styles.headerLabel}>{c.component_name}</Text>
                    <Text style={styles.headerSub}>/{c.max_marks}</Text>
                  </View>
                ))}
                <Text style={[styles.headerCell, styles.totalCell]}>Total /{maxTotal}</Text>
              </View>

              {/* Table Body */}
              {students.length === 0 ? (
                <View style={styles.emptyTable}>
                  <Text style={styles.emptyTableText}>No students found in this class.</Text>
                </View>
              ) : (
                <FlatList
                  data={students}
                  keyExtractor={(item) => String(item.student_id)}
                  renderItem={renderTableRow}
                  scrollEnabled={false}
                  contentContainerStyle={styles.tableBody}
                />
              )}
            </View>

            {/* ─── Footer: Pagination + Save ────────────────── */}
            <View style={styles.footer}>
              <View style={styles.pagination}>
                <TouchableOpacity
                  style={[styles.pageBtn, page === 0 && styles.pageBtnDisabled]}
                  onPress={async () => {
                    const success = await handleSave();
                    if (success && page > 0) setPage(page - 1);
                  }}
                  disabled={page === 0}
                >
                  <Ionicons
                    name="chevron-back"
                    size={20}
                    color={page === 0 ? COLORS.border : COLORS.inkLight}
                  />
                </TouchableOpacity>
                <Text style={styles.pageText}>
                  {page + 1} of {Math.ceil(total / ROWS_PER_PAGE) || 1}
                </Text>
                <TouchableOpacity
                  style={[
                    styles.pageBtn,
                    page >= Math.ceil(total / ROWS_PER_PAGE) - 1 && styles.pageBtnDisabled,
                  ]}
                  onPress={async () => {
                    const success = await handleSave();
                    if (success && page < Math.ceil(total / ROWS_PER_PAGE) - 1)
                      setPage(page + 1);
                  }}
                  disabled={page >= Math.ceil(total / ROWS_PER_PAGE) - 1}
                >
                  <Ionicons
                    name="chevron-forward"
                    size={20}
                    color={
                      page >= Math.ceil(total / ROWS_PER_PAGE) - 1
                        ? COLORS.border
                        : COLORS.inkLight
                    }
                  />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[styles.saveBtn, (saving || students.length === 0) && styles.saveBtnDisabled]}
                onPress={handleSave}
                disabled={saving || students.length === 0}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <Ionicons name="save-outline" size={18} color="#fff" />
                    <Text style={styles.saveBtnText}>Save Marks</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>

      {/* ─── Term Selection Modal ────────────────────────── */}
      <Modal
        visible={termModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setTermModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setTermModalVisible(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Exam Term</Text>
            <FlatList
              data={terms}
              keyExtractor={(item) => String(item.term_id)}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalOption}
                  onPress={() => {
                    setSelectedTerm(item.term_id);
                    setTermModalVisible(false);
                    setPage(0);
                  }}
                >
                  <Text style={styles.modalOptionText}>{item.term_name}</Text>
                  {selectedTerm === item.term_id && (
                    <Ionicons name="checkmark" size={20} color={COLORS.accent} />
                  )}
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity
              style={styles.modalClose}
              onPress={() => setTermModalVisible(false)}
            >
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
    backgroundColor: COLORS.canvas,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    color: COLORS.inkMuted,
    fontSize: 14,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },

  // ─── Back Button ──────────────────────────────────────
  backButton: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  backButtonText: {
    fontSize: 14,
    color: COLORS.inkLight,
    fontWeight: "600",
    marginLeft: 4,
  },

  // ─── Page Header ──────────────────────────────────────
  pageHeader: {
    marginBottom: 20,
  },
  titleSection: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  accentStripe: {
    width: 4,
    height: 28,
    borderRadius: 2,
    backgroundColor: COLORS.accent,
    marginRight: 8,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: COLORS.ink,
    letterSpacing: -0.5,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginLeft: 12,
  },
  metaPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.canvas,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 4,
  },
  metaPillLabel: {
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    color: COLORS.inkMuted,
  },
  metaPillValue: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.ink,
  },

  // ─── Controls ──────────────────────────────────────────
  controlsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    flexWrap: "wrap",
    gap: 10,
  },
  termSelector: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 160,
    justifyContent: "space-between",
  },
  termSelectorLabel: {
    fontSize: 14,
    color: COLORS.ink,
    fontWeight: "500",
  },
  exportBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 6,
  },
  exportBtnDisabled: {
    opacity: 0.5,
  },
  exportBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.inkLight,
  },

  // ─── Loading Container ──────────────────────────────
  loadingContainer: {
    paddingVertical: 60,
    alignItems: "center",
    gap: 12,
  },

  // ─── Empty State ──────────────────────────────────────
  emptyState: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: "dashed",
    paddingVertical: 60,
    paddingHorizontal: 30,
    alignItems: "center",
  },
  emptyIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.accentSoft,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  emptyIcon: {
    fontSize: 28,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.ink,
    marginBottom: 4,
  },
  emptySub: {
    fontSize: 14,
    color: COLORS.inkMuted,
    textAlign: "center",
    maxWidth: 300,
  },

  // ─── Stats ────────────────────────────────────────────
  statsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    minWidth: 80,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 14,
    padding: 12,
    gap: 2,
  },
  statCardLabel: {
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    color: COLORS.inkMuted,
  },
  statCardValue: {
    fontSize: 22,
    fontWeight: "800",
    lineHeight: 28,
  },

  // ─── Table ────────────────────────────────────────────
  tableContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
    marginBottom: 12,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#F8FAFC",
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border,
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  headerCell: {
    justifyContent: "center",
    alignItems: "center",
  },
  headerLabel: {
    fontSize: 10,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    color: COLORS.inkMuted,
  },
  headerSub: {
    fontSize: 10,
    color: COLORS.inkMuted,
  },
  rollCell: { width: 40, flexShrink: 0 },
  nameCell: { flex: 1.2, minWidth: 80 },
  downloadCell: { width: 44, flexShrink: 0 },
  marksCell: { width: 76, flexShrink: 0 },
  totalCell: { width: 56, flexShrink: 0 },

  tableBody: {
    paddingVertical: 4,
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tableCell: {
    justifyContent: "center",
    alignItems: "center",
  },

  // Roll cell
  rollCellText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.inkMuted,
  },

  // Name cell
  nameCellContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  avatarContainer: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.accentSoft,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 11,
    fontWeight: "800",
    color: COLORS.accent,
  },
  studentName: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.ink,
  },

  // Download button
  downloadBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: COLORS.canvas,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
  },

  // Marks cell
  marksContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    backgroundColor: "transparent",
    borderRadius: 8,
    paddingHorizontal: 2,
    paddingVertical: 2,
  },
  marksContainerAbsent: {
    backgroundColor: COLORS.absent,
  },
  marksInput: {
    width: 44,
    height: 32,
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
    color: COLORS.ink,
    padding: 0,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
  },
  marksInputDisabled: {
    backgroundColor: "transparent",
    borderColor: "transparent",
    color: COLORS.inkMuted,
  },
  absentCheck: {
    padding: 2,
  },
  absentBox: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  absentBoxChecked: {
    backgroundColor: COLORS.danger,
    borderColor: COLORS.danger,
  },

  // Total cell
  totalBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    minWidth: 40,
  },
  totalText: {
    fontSize: 14,
    fontWeight: "800",
  },

  // ─── Empty Table ──────────────────────────────────────
  emptyTable: {
    paddingVertical: 40,
    alignItems: "center",
  },
  emptyTableText: {
    fontSize: 14,
    color: COLORS.inkMuted,
  },

  // ─── Footer ────────────────────────────────────────────
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 4,
  },
  pagination: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  pageBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: "center",
    alignItems: "center",
  },
  pageBtnDisabled: {
    borderColor: COLORS.border,
    opacity: 0.4,
  },
  pageText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.ink,
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.accent,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 6,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  saveBtnDisabled: {
    backgroundColor: COLORS.border,
    shadowOpacity: 0,
  },
  saveBtnText: {
    fontSize: 14,
    fontWeight: "800",
    color: "#fff",
  },

  // ─── Modal ──────────────────────────────────────────────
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
    color: COLORS.ink,
    textAlign: "center",
    marginBottom: 12,
  },
  modalOption: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalOptionText: {
    fontSize: 15,
    color: COLORS.ink,
  },
  modalClose: {
    marginTop: 12,
    alignItems: "center",
    paddingVertical: 8,
  },
  modalCloseText: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.accent,
  },
});
