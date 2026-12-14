
// ==========



// screens/Examination/TeacherExamDashboardScreen.js

import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Modal,
  TextInput,
  Alert,
  FlatList,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import DateTimePicker from "@react-native-community/datetimepicker";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";

console.log(API_URL)

// const API_URL = "https://sfs.hmitsolutions.cloud/api"

const { width } = Dimensions.get("window");

// ─── Colors ──────────────────────────────────────────────
const COLORS = {
  primary: "#0C1A22",
  primaryLight: "#1B3A50",
  secondary: "#5BB8D4",
  gold: "#F5D800",
  goldDark: "#C9A800",
  success: "#1A4A3A",
  successLight: "#2E7D60",
  danger: "#C0381A",
  textPrimary: "#0C1A22",
  textSecondary: "#64748B",
  textMuted: "#94A3B8",
  border: "#E2E8F0",
  background: "#F8FAFC",
  surface: "#FFFFFF",
  chipBg: "rgba(91,184,212,0.12)",
  chipText: "#3A95AF",
  classTeacherBg: "rgba(26,74,58,0.12)",
  classTeacherText: "#1A4A3A",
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

const formatDateForInput = (date) => {
  if (!date) return "";
  const d = new Date(date);
  return d.toISOString().split("T")[0];
};

// ─── Components ──────────────────────────────────────────

const TermChip = ({ term }) => (
  <View style={styles.termChip}>
    <View style={styles.termChipHeader}>
      <Ionicons name="calendar-outline" size={16} color="#3A95AF" />
      <Text style={styles.termChipTitle}>{term.term_name}</Text>
    </View>
    {term.exam_names && term.exam_names.length > 0 ? (
      <View style={styles.termExamList}>
        {term.exam_names.map((name, idx) => (
          <View key={idx} style={styles.termExamChip}>
            <Text style={styles.termExamChipText}>{name}</Text>
          </View>
        ))}
      </View>
    ) : (
      <Text style={styles.termNoExams}>No exams added yet</Text>
    )}
  </View>
);

const SubjectCard = ({ subject, onSetup, onFillMarks, onClassDashboard }) => {
  const isClassTeacher = subject.role === "class_teacher";

  return (
    <View style={styles.subjectCard}>
      <View style={styles.subjectRow}>
        <View style={styles.subjectIcon}>
          <Ionicons name="document-text-outline" size={22} color="#7A6400" />
        </View>
        <View style={styles.subjectInfo}>
          <Text style={styles.subjectName}>{subject.subject_name}</Text>
          <Text style={styles.subjectClass}>
            Class {subject.class_name}
            {subject.section_name ? ` – Section ${subject.section_name}` : ""}
          </Text>
        </View>
        <View style={styles.subjectRoleChip}>
          <Text style={[
            styles.subjectRoleText,
            isClassTeacher ? styles.classTeacherText : styles.subjectTeacherText,
          ]}>
            {isClassTeacher ? "Class Teacher" : "Subject Teacher"}
          </Text>
        </View>
      </View>

      {isClassTeacher && (
        <TouchableOpacity
          style={styles.classDashboardBtn}
          onPress={() => onClassDashboard(subject)}
        >
          <Ionicons name="school-outline" size={16} color="#fff" />
          <Text style={styles.classDashboardBtnText}>Class Dashboard</Text>
        </TouchableOpacity>
      )}

      <View style={styles.subjectActions}>
        <TouchableOpacity
          style={[styles.actionBtn, styles.setupBtn]}
          onPress={() => onSetup(subject)}
        >
          <Text style={styles.setupBtnText}>Set Up</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, styles.fillMarksBtn]}
          onPress={() => onFillMarks(subject)}
        >
          <Text style={styles.fillMarksBtnText}>Fill Marks</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

// ─── Main Component ──────────────────────────────────────

export default function TeacherExamDashboardScreen({ navigation }) {
  const { userData } = React.useContext(AuthContext);

  const [subjects, setSubjects] = useState([]);
  const [terms, setTerms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Add Term Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [termName, setTermName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  // ─── Fetch Data ──────────────────────────────────────────
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [subjectsRes, termsRes] = await Promise.all([
        fetch(`${API_URL}/exams/teacher/subjects`),
        fetch(`${API_URL}/exams/terms`),
      ]);

      const subjectsData = subjectsRes.ok ? await subjectsRes.json() : [];
      const termsData = termsRes.ok ? await termsRes.json() : [];

      setSubjects(Array.isArray(subjectsData) ? subjectsData : []);
      setTerms(Array.isArray(termsData) ? termsData : []);
    } catch (error) {
      Alert.alert("Error", "Failed to load data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  // ─── Create Term ──────────────────────────────────────────
  const handleCreateTerm = async () => {
    if (!termName.trim()) {
      Alert.alert("Validation", "Please enter a term name.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        term_name: termName.trim(),
        start_date: startDate || null,
        end_date: endDate || null,
        session_id: null,
      };
      const response = await fetch(`${API_URL}/exams/terms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Failed to create term");
      const data = await response.json();
      setTerms((prev) => [...prev, data]);
      Alert.alert("Success", `Exam term "${data.term_name}" created!`);
      setModalVisible(false);
      resetTermForm();
    } catch (error) {
      Alert.alert("Error", "Failed to create term.");
    } finally {
      setSaving(false);
    }
  };

  const resetTermForm = () => {
    setTermName("");
    setStartDate("");
    setEndDate("");
  };

  // ─── Navigation Handlers ────────────────────────────────
  const handleSetup = (subject) => {
    const params = {
      classId: subject.class_id,
      subjectId: subject.subject_id,
    };
    if (subject.section_id) {
      params.section_id = subject.section_id;
    }
    navigation.navigate("ExamScheduleScreen", params);
  };

  const handleFillMarks = (subject) => {
    const params = {
      classId: subject.class_id,
      subjectId: subject.subject_id,
    };
    if (subject.section_id) {
      params.section_id = subject.section_id;
    }
    navigation.navigate("ExamMarksScreen", params);
  };

  const handleClassDashboard = (subject) => {
    const params = {
      classId: subject.class_id,
    };
    if (subject.section_id) {
      params.section_id = subject.section_id;
    }
    navigation.navigate("ExamClassDashboardScreen", params);
  };

  // ─── Render ──────────────────────────────────────────────

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.secondary} />
        <Text style={styles.loadingText}>Loading examination data...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Header ──────────────────────────────────────────── */}
        {/* <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity
              onPress={() => navigation.openDrawer()}
              style={styles.menuButton}
            >
              <Ionicons name="menu" size={28} color="#fff" />
            </TouchableOpacity>
            <View style={styles.headerIcon}>
              <Ionicons name="document-text" size={22} color="#fff" />
            </View>
            <View>
              <Text style={styles.headerTitle}>My Examinations</Text>
              <Text style={styles.headerSub}>
                Manage exam schedules and enter marks for your assigned subjects
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => {
              resetTermForm();
              setModalVisible(true);
            }}
          >
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.addButtonText}>Add Exam Term</Text>
          </TouchableOpacity>
        </View> */}

<View style={styles.header}>
  <View style={styles.headerLeft}>
    <TouchableOpacity
      onPress={() => navigation.openDrawer()}
      style={styles.menuButton}
    >
      <Ionicons name="menu" size={28} color="#141414" />
    </TouchableOpacity>
    <View style={styles.headerIcon}>
      <Ionicons name="document-text" size={22} color="#fff" />
    </View>
    <View style={styles.headerTextContainer}>
      <Text style={styles.headerTitle} numberOfLines={1}>My Examinations</Text>
      <Text style={styles.headerSub} numberOfLines={1}>
        Manage exam schedules and enter marks for your assigned subjects
      </Text>
    </View>
  </View>
  <TouchableOpacity
    style={styles.addButton}
    onPress={() => {
      resetTermForm();
      setModalVisible(true);
    }}
  >
    <Ionicons name="add" size={20} color="#fff" />
    <Text style={styles.addButtonText}>Add Exam Term</Text>
  </TouchableOpacity>
</View>

        {/* ─── Exam Terms ────────────────────────────────────── */}
        <View style={styles.termsSection}>
          <Text style={styles.sectionLabel}>Available Exam Terms</Text>
          {terms.length === 0 ? (
            <View style={styles.termsEmpty}>
              <Ionicons name="calendar-outline" size={24} color={COLORS.textMuted} />
              <Text style={styles.termsEmptyText}>
                No exam terms defined yet. Click "Add Exam Term" to create one.
              </Text>
            </View>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.termsScroll}>
              {terms.map((term) => (
                <TermChip key={term.term_id} term={term} />
              ))}
            </ScrollView>
          )}
        </View>

        <View style={styles.divider} />

        {/* ─── Assigned Subjects ────────────────────────────── */}
        <View style={styles.subjectsSection}>
          <Text style={styles.sectionLabel}>Assigned Subjects</Text>
          {subjects.length === 0 ? (
            <View style={styles.subjectsEmpty}>
              <Ionicons name="document-text-outline" size={48} color={COLORS.textMuted} />
              <Text style={styles.subjectsEmptyTitle}>No subjects assigned</Text>
              <Text style={styles.subjectsEmptySub}>
                You have no class-subject assignments yet. Contact admin.
              </Text>
            </View>
          ) : (
            <View style={styles.subjectsList}>
              {subjects.map((subject, index) => (
                <SubjectCard
                  key={index}
                  subject={subject}
                  onSetup={handleSetup}
                  onFillMarks={handleFillMarks}
                  onClassDashboard={handleClassDashboard}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      {/* ─── Add Exam Term Modal ────────────────────────────── */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Exam Term</Text>
            <Text style={styles.modalSub}>
              Select a term and define the exams for your subject.
            </Text>

            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Term *</Text>
              <View style={styles.termSelect}>
                <TouchableOpacity
                  style={styles.termSelectButton}
                  onPress={() => {
                    Alert.alert(
                      "Select Term",
                      "",
                      [
                        { text: "Term 1", onPress: () => setTermName("Term 1") },
                        { text: "Term 2", onPress: () => setTermName("Term 2") },
                        { text: "Cancel", style: "cancel" },
                      ]
                    );
                  }}
                >
                  <Text style={termName ? styles.termSelectText : styles.termSelectPlaceholder}>
                    {termName || "Select term"}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color={COLORS.textMuted} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.dateRow}>
              <View style={[styles.field, { flex: 1, marginRight: 8 }]}>
                <Text style={styles.fieldLabel}>Start Date</Text>
                <TouchableOpacity
                  style={styles.dateButton}
                  onPress={() => setShowStartPicker(true)}
                >
                  <Text style={startDate ? styles.dateText : styles.datePlaceholder}>
                    {startDate ? formatDate(startDate) : "Select date"}
                  </Text>
                </TouchableOpacity>
                {showStartPicker && (
                  <DateTimePicker
                    value={startDate ? new Date(startDate) : new Date()}
                    mode="date"
                    display="default"
                    onChange={(event, date) => {
                      setShowStartPicker(false);
                      if (date) {
                        setStartDate(formatDateForInput(date));
                      }
                    }}
                  />
                )}
              </View>
              <View style={[styles.field, { flex: 1, marginLeft: 8 }]}>
                <Text style={styles.fieldLabel}>End Date</Text>
                <TouchableOpacity
                  style={styles.dateButton}
                  onPress={() => setShowEndPicker(true)}
                >
                  <Text style={endDate ? styles.dateText : styles.datePlaceholder}>
                    {endDate ? formatDate(endDate) : "Select date"}
                  </Text>
                </TouchableOpacity>
                {showEndPicker && (
                  <DateTimePicker
                    value={endDate ? new Date(endDate) : new Date()}
                    mode="date"
                    display="default"
                    onChange={(event, date) => {
                      setShowEndPicker(false);
                      if (date) {
                        setEndDate(formatDateForInput(date));
                      }
                    }}
                  />
                )}
              </View>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setModalVisible(false);
                  resetTermForm();
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton, (!termName.trim() || saving) && styles.saveButtonDisabled]}
                onPress={handleCreateTerm}
                disabled={!termName.trim() || saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.saveButtonText}>Create Term</Text>
                )}
              </TouchableOpacity>
            </View>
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
    backgroundColor: COLORS.background,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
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
  // header: {
  //   flexDirection: "row",
  //   justifyContent: "space-between",
  //   alignItems: "flex-start",
  //   marginBottom: 20,
  //   flexWrap: "wrap",
  // },
  // headerLeft: {
  //   flexDirection: "row",
  //   alignItems: "center",
  //   flex: 1,
  // },
  // menuButton: {
  //   marginRight: 12,
  //   padding: 4,
  // },
  // headerIcon: {
  //   width: 40,
  //   height: 40,
  //   borderRadius: 12,
  //   backgroundColor: COLORS.primary,
  //   justifyContent: "center",
  //   alignItems: "center",
  //   marginRight: 12,
  // },
  // headerTitle: {
  //   fontSize: 20,
  //   fontWeight: "700",
  //   color: COLORS.textPrimary,
  // },
  // headerSub: {
  //   fontSize: 12,
  //   color: COLORS.textSecondary,
  //   marginTop: 2,
  // },
  // addButton: {
  //   flexDirection: "row",
  //   alignItems: "center",
  //   backgroundColor: COLORS.primary,
  //   paddingHorizontal: 14,
  //   paddingVertical: 8,
  //   borderRadius: 10,
  //   gap: 4,
  //   marginTop: 4,
  // },
  // addButtonText: {
  //   color: "#fff",
  //   fontWeight: "600",
  //   fontSize: 13,
  // },

  header: {
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center", // changed from flex-start to center
  marginBottom: 16,
  // removed flexWrap
},
headerLeft: {
  flexDirection: "row",
  alignItems: "center",
  flex: 1,
  minWidth: 0, // allow shrinking
},
menuButton: {
  marginRight: 12,
  padding: 4,
  flexShrink: 0,
},
headerIcon: {
  width: 40,
  height: 40,
  borderRadius: 12,
  backgroundColor: COLORS.primary,
  justifyContent: "center",
  alignItems: "center",
  marginRight: 12,
  flexShrink: 0,
},
headerTextContainer: {
  flex: 1,
  minWidth: 0, // allow text to shrink
},
headerTitle: {
  fontSize: 18,
  fontWeight: "700",
  color: COLORS.textPrimary,
},
headerSub: {
  fontSize: 11,
  color: COLORS.textSecondary,
  marginTop: 1,
},
addButton: {
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: COLORS.primary,
  paddingHorizontal: 14,
  paddingVertical: 8,
  borderRadius: 10,
  gap: 4,
  flexShrink: 0, // prevent shrinking
  marginLeft: 8,
},
addButtonText: {
  color: "#fff",
  fontWeight: "600",
  fontSize: 13,
},

  // ─── Terms ──────────────────────────────────────────────
  termsSection: {
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.textSecondary,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  termsEmpty: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderStyle: "dashed",
    padding: 12,
    gap: 10,
  },
  termsEmptyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    flex: 1,
  },
  termsScroll: {
    flexDirection: "row",
  },
  termChip: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(91,184,212,0.3)",
    padding: 12,
    minWidth: 160,
    marginRight: 12,
  },
  termChipHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  termChipTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1B3A50",
  },
  termExamList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    marginTop: 4,
  },
  termExamChip: {
    backgroundColor: "rgba(245,216,0,0.18)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  termExamChipText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#5A4200",
  },
  termNoExams: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
  },

  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 16,
  },

  // ─── Subjects ──────────────────────────────────────────────
  subjectsSection: {
    marginTop: 4,
  },
  subjectsEmpty: {
    alignItems: "center",
    paddingVertical: 40,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  subjectsEmptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.textSecondary,
    marginTop: 12,
  },
  subjectsEmptySub: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  subjectsList: {
    gap: 12,
  },

  subjectCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    shadowColor: "#000",
    shadowOpacity: 0.02,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  subjectRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  subjectIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: "rgba(245,216,0,0.15)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  subjectInfo: {
    flex: 1,
  },
  subjectName: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  subjectClass: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  subjectRoleChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: COLORS.chipBg,
    alignSelf: "flex-start",
  },
  subjectRoleText: {
    fontSize: 10,
    fontWeight: "700",
  },
  subjectTeacherText: {
    color: COLORS.chipText,
  },
  classTeacherText: {
    color: COLORS.classTeacherText,
  },

  classDashboardBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.success,
    borderRadius: 6,
    paddingVertical: 6,
    gap: 4,
    marginBottom: 10,
  },
  classDashboardBtnText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },

  subjectActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 7,
    borderRadius: 6,
  },
  setupBtn: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  setupBtnText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "600",
  },
  fillMarksBtn: {
    backgroundColor: COLORS.primary,
  },
  fillMarksBtnText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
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
    width: width - 32,
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.textPrimary,
    textAlign: "center",
  },
  modalSub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: "center",
    marginTop: 4,
    marginBottom: 16,
  },
  field: {
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  termSelect: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    backgroundColor: "#fff",
  },
  termSelectButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  termSelectText: {
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  termSelectPlaceholder: {
    fontSize: 14,
    color: COLORS.textMuted,
  },
  dateRow: {
    flexDirection: "row",
    gap: 12,
  },
  dateButton: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  dateText: {
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  datePlaceholder: {
    fontSize: 14,
    color: COLORS.textMuted,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 16,
  },
  modalButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 80,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#F1F5F9",
  },
  cancelButtonText: {
    color: COLORS.textSecondary,
    fontWeight: "600",
  },
  saveButton: {
    backgroundColor: COLORS.primary,
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
});
