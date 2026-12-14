

// ====================÷÷



// screens/HouseDetailScreen.js
import React, { useState, useEffect, useCallback, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  Image,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
  RefreshControl,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";

const { width, height } = Dimensions.get("window");

// ─── House Theme Mapping ──────────────────────────────────
const HOUSE_THEMES = {
  Pelvat: {
    color: "#ff3b30",
    motto: "Through difficulties to the heights",
  },
  Coppel: {
    color: "#007aff",
    motto: "Faithful to the end",
  },
  Dufresne: {
    color: "#34c759",
    motto: "Duty before pleasure",
  },
  "S.F.S.": {
    color: "#ffcc00",
    motto: "Sacrifice before self",
  },
  "Don Bosco": {
    color: "#af52de",
    motto: "Rise and shine",
  },
};

const getHouseTheme = (houseName) => {
  if (!houseName) return { color: "#5BB8D4", motto: "" };
  return HOUSE_THEMES[houseName] || { color: "#5BB8D4", motto: "" };
};

// ─── Class ordering / labels ───────────────────────────────
// Mirrors the web's formatClassOptionLabel + natural class ordering, so
// "Class 2" no longer sorts after "Class 10" and Nursery/JR KG/SR KG show
// in the right place instead of wherever a plain string sort put them.
const CLASS_ORDER = ["Nursery", "JR KG", "SR KG", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
const NAMED_CLASSES = new Set(["Nursery", "JR KG", "SR KG", "NURSERY", "JR. KG", "SR. KG"]);

const formatClassLabel = (cls) => {
  if (cls == null || cls === "") return "";
  const str = String(cls).trim();
  if (NAMED_CLASSES.has(str)) return str;
  return `Class ${str}`;
};

const sortClasses = (classes) => {
  return [...classes].sort((a, b) => {
    const ia = CLASS_ORDER.indexOf(a);
    const ib = CLASS_ORDER.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    const na = Number(a);
    const nb = Number(b);
    if (!isNaN(na) && !isNaN(nb)) return na - nb;
    return String(a).localeCompare(String(b));
  });
};

const sortSections = (sections) => [...sections].sort((a, b) => String(a).localeCompare(String(b)));

// The API has returned class_eligibility as an array, a JSON-stringified
// array, or a comma-separated string depending on the endpoint — normalize
// all of those into a plain string array.
const parseClassEligibility = (value) => {
  if (value == null || value === "") return [];
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) return parsed.map(String);
      if (parsed != null && typeof parsed === "object") return Object.values(parsed).map(String);
      if (parsed != null) return [String(parsed)];
    } catch {
      return value.split(",").map((s) => s.trim()).filter(Boolean);
    }
    return [];
  }
  if (typeof value === "object") return Object.values(value).map(String);
  return [String(value)];
};

// ─── Tabs ──────────────────────────────────────────────────
const TABS = [
  { key: "body", label: "House Body" },
  { key: "roster", label: "Student Roster" },
  { key: "leadership", label: "Leadership & Positions" },
  { key: "scores", label: "Scores" },
];

// ─── Main Component ──────────────────────────────────────
export default function HouseDetailScreen({ navigation, route }) {
  const { userData } = useContext(AuthContext);
  const { houseId, houseName, schoolId } = route.params || {
    houseId: null,
    houseName: "",
    schoolId: schoolId||userData?.school_id || 1,
  };
  const theme = getHouseTheme(houseName);
  const isAdmin = ["ADMIN", "CLERK", "OFFICE_ADMIN", "HEAD_MASTER"].includes(userData?.role);

  // ─── State ──────────────────────────────────────────────
  const [activeTab, setActiveTab] = useState("body");
  const [positionsSubTab, setPositionsSubTab] = useState(0); // 0 = Define Roles, 1 = Assign Leaders
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Data
  const [houseBody, setHouseBody] = useState([]); // students with positions
  const [students, setStudents] = useState([]); // all students in house
  const [positions, setPositions] = useState([]);
  const [scores, setScores] = useState([]);
  const [scoreTotals, setScoreTotals] = useState(0);

  // Filters (Student Roster)
  const [searchQuery, setSearchQuery] = useState("");
  const [classFilter, setClassFilter] = useState("All");
  const [sectionFilter, setSectionFilter] = useState("All");
  const [rosterPage, setRosterPage] = useState(1);
  const ROSTER_PAGE_SIZE = 10;

  // Scores pagination
  const [scoresPage, setScoresPage] = useState(1);
  const SCORES_PAGE_SIZE = 10;

  // Selection (bulk)
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);

  // Modals
  const [addScoreModal, setAddScoreModal] = useState(false);
  const [editingScore, setEditingScore] = useState(null);
  const [scoreForm, setScoreForm] = useState({ event_name: "", score: "", awarded_at: "", note: "" });
  const [submittingScore, setSubmittingScore] = useState(false);

  const [addPositionModal, setAddPositionModal] = useState(false);
  const [editingPosition, setEditingPosition] = useState(null);
  const [positionForm, setPositionForm] = useState({ position_name: "", class_eligibility: [], gender_restriction: "None" });
  const [submittingPosition, setSubmittingPosition] = useState(false);

  const [assignModal, setAssignModal] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [eligibleStudents, setEligibleStudents] = useState([]);
  const [loadingEligible, setLoadingEligible] = useState(false);

  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteType, setDeleteType] = useState(""); // "score" or "position"

  // ─── Fetch Data ──────────────────────────────────────────
  const fetchHouseData = useCallback(async () => {
    if (!houseId) return;
    setLoading(true);
    try {
      // NOTE: these paths match the actual backend routes (confirmed working):
      //   /houses/{id}/assignment-students   (house body / assigned leaders)
      //   /houses/positions?house_id={id}    (NOT /houses/{id}/positions)
      //   /houses/scores?house_id={id}       (NOT /houses/{id}/scores — this was 404ing)
      const [bodyRes, rosterRes, positionsRes, scoresRes] = await Promise.all([
        fetch(`${API_URL}/houses/${houseId}/assignment-students`),
        fetch(`${API_URL}/houses/${houseId}/students?school_id=${schoolId}&page=1&limit=999`),
        fetch(`${API_URL}/houses/positions?house_id=${houseId}`),
        fetch(`${API_URL}/houses/scores?house_id=${houseId}`),
      ]);
      const bodyDataRaw = bodyRes.ok ? await bodyRes.json() : [];
      const rosterData = rosterRes.ok ? await rosterRes.json() : [];

      const positionsData = positionsRes.ok ? await positionsRes.json() : [];
      // /houses/scores returns { entries: [...], totals: [{house_id, total_score}, ...] },
      // not a flat array — pull out this house's entries and total.
      const scoresJson = scoresRes.ok ? await scoresRes.json() : { entries: [], totals: [] };

      // assignment-students returns every student in the house; House Body /
      // Assign Leaders only care about the ones that actually hold a position.
      const bodyData = (Array.isArray(bodyDataRaw) ? bodyDataRaw : []).filter(
        (s) => s.position_id != null && s.position_name
      );
      const entries = Array.isArray(scoresJson.entries)
        ? scoresJson.entries
        : Array.isArray(scoresJson)
          ? scoresJson
          : [];
      const totalsList = Array.isArray(scoresJson.totals) ? scoresJson.totals : [];
      const matchingTotal = totalsList.find((t) => Number(t.house_id) === Number(houseId));
      const total = matchingTotal
        ? Number(matchingTotal.total_score || 0)
        : entries.reduce((sum, s) => sum + Number(s.score || 0), 0);

      setHouseBody(bodyData);
      setStudents(Array.isArray(rosterData) ? rosterData : []);
      setPositions(Array.isArray(positionsData) ? positionsData : []);
      setScores(entries);
      setScoreTotals(total);
    } catch (error) {
      Alert.alert("Error", "Failed to load house data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [houseId]);

  useEffect(() => {
    fetchHouseData();
  }, [fetchHouseData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchHouseData();
  };

  // ─── Filtered Students ────────────────────────────────────
  const filteredStudents = students.filter((s) => {
    const q = searchQuery.toLowerCase();
    const matchSearch =
      `${s.first_name} ${s.last_name}`.toLowerCase().includes(q) ||
      (s.admission_number || "").toLowerCase().includes(q);
    const matchClass = classFilter === "All" || String(s.class_id) === classFilter;
    const matchSection = sectionFilter === "All" || String(s.section_id) === sectionFilter;
    return matchSearch && matchClass && matchSection;
  });

  // Sorted (not raw alphabetical-string-sorted) class/section lists, so "2"
  // shows before "10" and Nursery/JR KG/SR KG appear at the front.
  const uniqueClasses = sortClasses(
    [...new Set(students.map((s) => String(s.class_id)).filter(Boolean))]
  );
  const uniqueSections = sortSections(
    [...new Set(students.map((s) => String(s.section_id)).filter(Boolean))]
  );

  const pagedStudents = filteredStudents.slice(
    (rosterPage - 1) * ROSTER_PAGE_SIZE,
    rosterPage * ROSTER_PAGE_SIZE
  );
  const totalRosterPages = Math.ceil(filteredStudents.length / ROSTER_PAGE_SIZE);

  const pagedScores = scores.slice(
    (scoresPage - 1) * SCORES_PAGE_SIZE,
    scoresPage * SCORES_PAGE_SIZE
  );
  const totalScoresPages = Math.ceil(scores.length / SCORES_PAGE_SIZE);

  // ─── Handlers: Scores ──────────────────────────────────────
  const openAddScore = () => {
    setEditingScore(null);
    setScoreForm({ event_name: "", score: "", awarded_at: new Date().toISOString().slice(0, 10), note: "" });
    setAddScoreModal(true);
  };

  const openEditScore = (score) => {
    setEditingScore(score);
    setScoreForm({
      event_name: score.event_name || "",
      score: String(score.score || ""),
      awarded_at: score.awarded_at ? score.awarded_at.slice(0, 10) : new Date().toISOString().slice(0, 10),
      note: score.note || "",
    });
    setAddScoreModal(true);
  };

  const handleSaveScore = async () => {
    if (!scoreForm.event_name.trim() || !scoreForm.score) {
      Alert.alert("Validation", "Event name and score are required.");
      return;
    }
    setSubmittingScore(true);
    try {
      const payload = {
        house_id: houseId,
        event_name: scoreForm.event_name.trim(),
        score: parseInt(scoreForm.score, 10),
        awarded_at: scoreForm.awarded_at,
        note: scoreForm.note || "",
      };
      const url = editingScore
        ? `${API_URL}/houses/scores/${editingScore.score_id}`
        : `${API_URL}/houses/scores`;
      const method = editingScore ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to save score");
      Alert.alert("Success", editingScore ? "Score updated." : "Score added.");
      setAddScoreModal(false);
      fetchHouseData();
    } catch (error) {
      Alert.alert("Error", "Failed to save score.");
    } finally {
      setSubmittingScore(false);
    }
  };

  const handleDeleteScore = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`${API_URL}/houses/scores/${deleteTarget.score_id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      Alert.alert("Success", "Score deleted.");
      setDeleteModal(false);
      setDeleteTarget(null);
      fetchHouseData();
    } catch {
      Alert.alert("Error", "Failed to delete score.");
    }
  };

  // ─── Handlers: Positions ──────────────────────────────────
  const openAddPosition = () => {
    setEditingPosition(null);
    setPositionForm({ position_name: "", class_eligibility: [], gender_restriction: "None" });
    setAddPositionModal(true);
  };

  const openEditPosition = (pos) => {
    setEditingPosition(pos);
    setPositionForm({
      position_name: pos.position_name || "",
      class_eligibility: parseClassEligibility(pos.class_eligibility),
      gender_restriction: pos.gender_restriction || "None",
    });
    setAddPositionModal(true);
  };

  const handleSavePosition = async () => {
    if (!positionForm.position_name.trim()) {
      Alert.alert("Validation", "Position title is required.");
      return;
    }
    setSubmittingPosition(true);
    try {
      const payload = {
        house_id: houseId,
        position_name: positionForm.position_name.trim(),
        class_eligibility: positionForm.class_eligibility,
        gender_restriction: positionForm.gender_restriction,
      };
      const url = editingPosition
        ? `${API_URL}/houses/positions/${editingPosition.position_id}`
        : `${API_URL}/houses/positions`;
      const method = editingPosition ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to save position");
      Alert.alert("Success", editingPosition ? "Position updated." : "Position created.");
      setAddPositionModal(false);
      fetchHouseData();
    } catch (error) {
      Alert.alert("Error", "Failed to save position.");
    } finally {
      setSubmittingPosition(false);
    }
  };

  const handleDeletePosition = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(
        `${API_URL}/houses/positions/${deleteTarget.position_id}?house_id=${houseId}`,
        { method: "DELETE" }
      );
      if (!res.ok) throw new Error("Delete failed");
      Alert.alert("Success", "Position deleted.");
      setDeleteModal(false);
      setDeleteTarget(null);
      fetchHouseData();
    } catch {
      Alert.alert("Error", "Failed to delete position.");
    }
  };

  // ─── Handlers: Assign / Unassign ─────────────────────────
  const openAssignModal = async (pos) => {
    setSelectedPosition(pos);
    setLoadingEligible(true);
    try {
      const schoolParam = schoolId ? `school_id=${schoolId}&` : "";
      const res = await fetch(
        `${API_URL}/houses/${houseId}/eligible-students?${schoolParam}position_id=${pos.position_id}`
      );
      const data = res.ok ? await res.json() : [];
      setEligibleStudents(Array.isArray(data) ? data : []);
    } catch {
      setEligibleStudents([]);
    } finally {
      setLoadingEligible(false);
      setAssignModal(true);
    }
  };

  const handleAssignStudent = async (studentId) => {
    try {
      const res = await fetch(`${API_URL}/houses/positions/assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ student_id: studentId, position_id: selectedPosition.position_id }),
      });
      if (!res.ok) throw new Error("Assignment failed");
      Alert.alert("Success", "Student assigned.");
      setAssignModal(false);
      fetchHouseData();
    } catch {
      Alert.alert("Error", "Failed to assign student.");
    }
  };

  const handleUnassignStudent = async (student) => {
    Alert.alert(
      "Unassign",
      `Remove ${student.first_name} ${student.last_name} from their position?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              const res = await fetch(`${API_URL}/houses/positions/unassign`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ student_id: student.student_id }),
              });
              if (!res.ok) throw new Error("Unassign failed");
              Alert.alert("Success", "Student unassigned.");
              fetchHouseData();
            } catch {
              Alert.alert("Error", "Failed to unassign student.");
            }
          },
        },
      ]
    );
  };

  // ─── Bulk Actions ─────────────────────────────────────────
  const handleBulkAssign = async (targetHouseId) => {
    if (selectedStudentIds.length === 0) return;
    const action = targetHouseId ? "assign" : "unassign";
    Alert.alert(
      "Confirm",
      `${action === "assign" ? "Assign" : "Remove"} ${selectedStudentIds.length} students?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Confirm",
          onPress: async () => {
            try {
              const res = await fetch(`${API_URL}/houses/assign`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  student_ids: selectedStudentIds,
                  house_id: targetHouseId,
                  school_id: schoolId,
                }),
              });
              if (!res.ok) throw new Error("Bulk action failed");
              Alert.alert("Success", `${selectedStudentIds.length} students ${action === "assign" ? "assigned" : "removed"}.`);
              setSelectedStudentIds([]);
              fetchHouseData();
            } catch {
              Alert.alert("Error", "Bulk action failed.");
            }
          },
        },
      ]
    );
  };

  // ─── Render: House Body Tab ──────────────────────────────
  const renderBodyTab = () => {
    if (loading) return <ActivityIndicator style={styles.centerLoader} size="large" color={theme.color} />;
    if (houseBody.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="shield-outline" size={48} color="#CBD5E1" />
          <Text style={styles.emptyTitle}>No leadership roles assigned yet</Text>
          <Text style={styles.emptySub}>Go to Leadership & Positions tab to assign roles.</Text>
        </View>
      );
    }
    return (
      <View style={styles.cardGrid}>
        {houseBody.map((student) => (
          <View key={student.student_id} style={styles.bodyCard}>
            <View style={[styles.bodyCardAccent, { backgroundColor: theme.color }]} />
            <View style={styles.bodyCardContent}>
              <View style={styles.bodyAvatar}>
                {student.photo_url ? (
                  <Image source={{ uri: `${API_URL}/${student.photo_url}` }} style={styles.bodyAvatarImage} />
                ) : (
                  <Text style={styles.bodyAvatarText}>{student.first_name?.[0]}{student.last_name?.[0]}</Text>
                )}
              </View>
              <Text style={styles.bodyName}>{student.first_name} {student.last_name}</Text>
              <View style={styles.bodyPositionChip}>
                <Ionicons name="shield" size={12} color="#7A6400" />
                <Text style={styles.bodyPositionText}>{student.position_name}</Text>
              </View>
              <Text style={styles.bodyClass}>{formatClassLabel(student.class_id)}{student.section_id ? ` – ${student.section_id}` : ""}</Text>
              <Text style={styles.bodyGender}>{student.gender || "—"}</Text>
            </View>
          </View>
        ))}
      </View>
    );
  };

  // ─── Render: Student Roster Tab ──────────────────────────
  const renderRosterTab = () => {
    if (loading) return <ActivityIndicator style={styles.centerLoader} size="large" color={theme.color} />;

    return (
      <View>
        {/* Filters */}
        <View style={styles.filterBar}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={18} color="#94A3B8" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search name or admission..."
              placeholderTextColor="#94A3B8"
              value={searchQuery}
              onChangeText={(v) => { setSearchQuery(v); setRosterPage(1); }}
            />
          </View>
          <Text style={styles.filterGroupLabel}>Class</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
            <TouchableOpacity
              style={[styles.filterChip, classFilter === "All" && styles.filterChipActive]}
              onPress={() => { setClassFilter("All"); setRosterPage(1); }}
            >
              <Text style={[styles.filterChipText, classFilter === "All" && styles.filterChipTextActive]}>All Classes</Text>
            </TouchableOpacity>
            {uniqueClasses.map((cls) => (
              <TouchableOpacity
                key={cls}
                style={[styles.filterChip, classFilter === cls && styles.filterChipActive]}
                onPress={() => { setClassFilter(cls); setRosterPage(1); }}
              >
                <Text style={[styles.filterChipText, classFilter === cls && styles.filterChipTextActive]}>{formatClassLabel(cls)}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <Text style={styles.filterGroupLabel}>Section</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
            <TouchableOpacity
              style={[styles.filterChip, sectionFilter === "All" && styles.filterChipActive]}
              onPress={() => { setSectionFilter("All"); setRosterPage(1); }}
            >
              <Text style={[styles.filterChipText, sectionFilter === "All" && styles.filterChipTextActive]}>All Sections</Text>
            </TouchableOpacity>
            {uniqueSections.map((sec) => (
              <TouchableOpacity
                key={sec}
                style={[styles.filterChip, sectionFilter === sec && styles.filterChipActive]}
                onPress={() => { setSectionFilter(sec); setRosterPage(1); }}
              >
                <Text style={[styles.filterChipText, sectionFilter === sec && styles.filterChipTextActive]}>{sec}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Bulk actions */}
        {selectedStudentIds.length > 0 && (
          <View style={styles.bulkBar}>
            <Text style={styles.bulkText}>{selectedStudentIds.length} selected</Text>
            <TouchableOpacity style={styles.bulkBtn} onPress={() => handleBulkAssign(houseId)}>
              <Text style={styles.bulkBtnText}>Assign to {houseName}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.bulkBtn, styles.bulkBtnDanger]} onPress={() => handleBulkAssign(null)}>
              <Text style={styles.bulkBtnText}>Remove</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Table */}
        {filteredStudents.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No students found</Text>
          </View>
        ) : (
          <>
            <ScrollView horizontal showsHorizontalScrollIndicator style={styles.tableScroll}>
              <View style={{ minWidth: width - 32 }}>
                <View style={styles.tableHeader}>
                  <Text style={[styles.tableHeaderText, styles.colAdm]}>Admission No.</Text>
                  <Text style={[styles.tableHeaderText, styles.colName]}>Student Name</Text>
                  <Text style={[styles.tableHeaderText, styles.colGender]}>Gender</Text>
                  <Text style={[styles.tableHeaderText, styles.colClass]}>Class</Text>
                  <Text style={[styles.tableHeaderText, styles.colSection]}>Section</Text>
                  <Text style={[styles.tableHeaderText, styles.colRoll]}>Roll No.</Text>
                  <Text style={[styles.tableHeaderText, styles.colRole]}>Role</Text>
                </View>
                {pagedStudents.map((student) => {
                  const isSelected = selectedStudentIds.includes(student.student_id);
                  return (
                    <TouchableOpacity
                      key={student.student_id}
                      style={[styles.tableRow, isSelected && { backgroundColor: theme.color + "15" }]}
                      onPress={() => {
                        setSelectedStudentIds((prev) =>
                          prev.includes(student.student_id)
                            ? prev.filter((id) => id !== student.student_id)
                            : [...prev, student.student_id]
                        );
                      }}
                    >
                      <Text style={[styles.tableCell, styles.colAdm]}>{student.admission_number || "—"}</Text>
                      <Text style={[styles.tableCell, styles.colName, { fontWeight: "600" }]}>{student.first_name} {student.last_name}</Text>
                      <Text style={[styles.tableCell, styles.colGender]}>{student.gender || "—"}</Text>
                      <Text style={[styles.tableCell, styles.colClass]}>{formatClassLabel(student.class_id) || "—"}</Text>
                      <Text style={[styles.tableCell, styles.colSection]}>{student.section_id || "—"}</Text>
                      <Text style={[styles.tableCell, styles.colRoll]}>{student.roll_number || "—"}</Text>
                      <View style={styles.colRole}>
                        {student.position_name ? (
                          <Text style={styles.roleChip} numberOfLines={1}>{student.position_name}</Text>
                        ) : (
                          <Text style={styles.tableCell}>—</Text>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>
            {totalRosterPages > 1 && (
              <View style={styles.pagination}>
                <TouchableOpacity
                  style={[styles.pageBtn, rosterPage === 1 && styles.pageBtnDisabled]}
                  onPress={() => setRosterPage(rosterPage - 1)}
                  disabled={rosterPage === 1}
                >
                  <Ionicons name="chevron-back" size={20} color={rosterPage === 1 ? "#CBD5E1" : "#0C1A22"} />
                </TouchableOpacity>
                <Text style={styles.pageText}>{rosterPage} / {totalRosterPages}</Text>
                <TouchableOpacity
                  style={[styles.pageBtn, rosterPage === totalRosterPages && styles.pageBtnDisabled]}
                  onPress={() => setRosterPage(rosterPage + 1)}
                  disabled={rosterPage === totalRosterPages}
                >
                  <Ionicons name="chevron-forward" size={20} color={rosterPage === totalRosterPages ? "#CBD5E1" : "#0C1A22"} />
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
      </View>
    );
  };

  // ─── Render: Leadership Tab ──────────────────────────────
  // Matches the web app's two sub-tabs under "Leadership & Positions":
  //   0. Define Roles   — create/edit/delete positions
  //   1. Assign Leaders  — assign/unassign a student per position
  const renderLeadershipTab = () => {
    if (loading) return <ActivityIndicator style={styles.centerLoader} size="large" color={theme.color} />;

    return (
      <View>
        {/* Sub-tab toggle */}
        {/* <View style={styles.subTabBar}>
          <TouchableOpacity
            style={[
              styles.subTabBtn,
              positionsSubTab === 0 && [styles.subTabBtnActive, { backgroundColor: theme.color }],
            ]}
            onPress={() => setPositionsSubTab(0)}
          >
            <Text style={[styles.subTabText, positionsSubTab === 0 && styles.subTabTextActive]}>
              Define Roles
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.subTabBtn,
              positionsSubTab === 1 && [styles.subTabBtnActive, { backgroundColor: theme.color }],
            ]}
            onPress={() => setPositionsSubTab(1)}
          >
            <Text style={[styles.subTabText, positionsSubTab === 1 && styles.subTabTextActive]}>
              Assign Leaders
            </Text>
          </TouchableOpacity>
        </View> */}
        <View style={styles.subTabBar}>
          <TouchableOpacity
            style={[
              styles.subTabBtn,
              positionsSubTab === 0 && styles.subTabBtnActive,
            ]}
            onPress={() => setPositionsSubTab(0)}
            activeOpacity={0.85}
          >
            <Text
              style={[
                styles.subTabText,
                positionsSubTab === 0 && styles.subTabTextActive,
              ]}
            >
              Define Roles
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.subTabBtn,
              positionsSubTab === 1 && styles.subTabBtnActive,
            ]}
            onPress={() => setPositionsSubTab(1)}
            activeOpacity={0.85}
          >
            <Text
              style={[
                styles.subTabText,
                positionsSubTab === 1 && styles.subTabTextActive,
              ]}
            >
              Assign Leaders
            </Text>
          </TouchableOpacity>
        </View>

        {/* ── Sub-tab 0: Define Roles ── */}
        {positionsSubTab === 0 && (
          <View>
            <TouchableOpacity style={styles.addPositionBtn} onPress={openAddPosition}>
              <Ionicons name="add-circle" size={20} color="#fff" />
              <Text style={styles.addPositionBtnText}>Create Leadership Position</Text>
            </TouchableOpacity>

            {positions.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="shield-outline" size={48} color="#CBD5E1" />
                <Text style={styles.emptyTitle}>No positions created yet</Text>
                <Text style={styles.emptySub}>Create a position to assign leaders.</Text>
              </View>
            ) : (
              positions.map((pos) => (
                <View key={pos.position_id} style={styles.positionCard}>
                  <View style={styles.positionHeader}>
                    <Text style={styles.positionTitle}>{pos.position_name}</Text>
                    <View style={styles.positionActions}>
                      <TouchableOpacity onPress={() => openEditPosition(pos)} style={styles.positionActionBtn}>
                        <Ionicons name="create" size={18} color="#1B3A50" />
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => { setDeleteTarget(pos); setDeleteType("position"); setDeleteModal(true); }}
                        style={styles.positionActionBtn}
                      >
                        <Ionicons name="trash" size={18} color="#C0381A" />
                      </TouchableOpacity>
                    </View>
                  </View>
                  <View style={styles.positionChips}>
                    {parseClassEligibility(pos.class_eligibility).length === 0 ? (
                      <View style={[styles.positionChip, { backgroundColor: "rgba(34,197,94,0.12)" }]}>
                        <Text style={[styles.positionChipText, { color: "#15803D" }]}>All Classes</Text>
                      </View>
                    ) : (
                      sortClasses(parseClassEligibility(pos.class_eligibility)).map((cls) => (
                        <View key={cls} style={styles.positionChip}>
                          <Text style={styles.positionChipText}>{formatClassLabel(cls)}</Text>
                        </View>
                      ))
                    )}
                    <View style={[styles.positionChip, { backgroundColor: "rgba(245,216,0,0.12)" }]}>
                      <Text style={[styles.positionChipText, { color: "#7A6400" }]}>{pos.gender_restriction || "None"}</Text>
                    </View>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {/* ── Sub-tab 1: Assign Leaders ── */}
        {positionsSubTab === 1 && (
          positions.length === 0 ? (

            <View style={styles.emptyState}>
              <Ionicons name="trophy-outline" size={48} color="#CBD5E1" />
              <Text style={[styles.emptySub, { fontSize: 18, fontWeight: "700", color: "#0C1A22", }]}>Define positions first before making assignments.</Text>
            </View>
          ) : (
            positions.map((pos) => {
              const assignedStudents = houseBody.filter(
                (s) => s.position_id != null && Number(s.position_id) === Number(pos.position_id)
              );
              return (
                <View key={pos.position_id} style={styles.assignCard}>
                  <View style={styles.assignCardHeader}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={styles.positionTitle}>{pos.position_name}</Text>
                      <View style={[styles.positionChips, { marginTop: 4 }]}>
                        <View style={[styles.positionChip, { backgroundColor: "rgba(245,216,0,0.12)" }]}>
                          <Text style={[styles.positionChipText, { color: "#7A6400" }]}>{pos.gender_restriction || "None"}</Text>
                        </View>
                        <View style={styles.positionChip}>
                          <Text style={styles.positionChipText}>
                            Classes: {parseClassEligibility(pos.class_eligibility).length === 0
                              ? "All"
                              : sortClasses(parseClassEligibility(pos.class_eligibility)).join(", ")}
                          </Text>
                        </View>
                      </View>
                    </View>
                    <View style={[styles.assignCardIcon, { backgroundColor: theme.color + "18" }]}>
                      <Ionicons name="shield" size={18} color={theme.color} />
                    </View>
                  </View>

                  {assignedStudents.length > 0 ? (
                    assignedStudents.map((s) => (
                      <View key={s.student_id} style={styles.assignedStudent}>
                        <View style={{ flex: 1, minWidth: 0 }}>
                          <Text style={styles.assignedName}>{s.first_name} {s.last_name}</Text>
                          <Text style={styles.assignedDetail}>
                            {formatClassLabel(s.class_id)}{s.section_id ? ` ${s.section_id}` : ""} · {s.admission_number}
                          </Text>
                        </View>
                        <TouchableOpacity onPress={() => handleUnassignStudent(s)} style={styles.removeBtn}>
                          <Text style={styles.assignedRemove}>Remove</Text>
                        </TouchableOpacity>
                      </View>
                    ))
                  ) : (
                    <View style={styles.noAssignBox}>
                      <Text style={styles.noAssignText}>No student assigned</Text>
                      <TouchableOpacity
                        style={[styles.assignBtn, { borderColor: theme.color }]}
                        onPress={() => openAssignModal(pos)}
                      >
                        <Ionicons name="person-add" size={16} color={theme.color} />
                        <Text style={[styles.assignBtnText, { color: theme.color }]}>Assign Student</Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              );
            })
          )
        )}
      </View>
    );
  };

  // ─── Render: Scores Tab ──────────────────────────────────
  const renderScoresTab = () => {
    if (loading) return <ActivityIndicator style={styles.centerLoader} size="large" color={theme.color} />;

    return (
      <View>
        <View style={styles.scoresHeader}>
          <View style={styles.totalScorePill}>
            <Ionicons name="trophy" size={18} color={theme.color} />
            <Text style={[styles.totalScoreValue, { color: theme.color }]}>{scoreTotals}</Text>
            <Text style={styles.totalScoreLabel}>total pts</Text>
          </View>
          <TouchableOpacity style={[styles.addScoreBtn, { backgroundColor: theme.color }]} onPress={openAddScore}>
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.addScoreBtnText}>Add Score</Text>
          </TouchableOpacity>
        </View>

        {scores.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="trophy-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No scores recorded yet</Text>
            <Text style={styles.emptySub}>Click "Add Score" to record points.</Text>
          </View>
        ) : (
          <>
            {pagedScores.map((score) => (
              <View key={score.score_id} style={styles.scoreCard}>
                <View style={styles.scoreRow}>
                  <View style={styles.scoreInfo}>
                    <Text style={styles.scoreEvent}>{score.event_name}</Text>
                    <View style={styles.scoreMeta}>
                      <Text style={[styles.scorePoints, { color: score.score >= 0 ? theme.color : "#EF4444" }]}>
                        {score.score >= 0 ? "+" : ""}{score.score}
                      </Text>
                      <Text style={styles.scoreDate}>{score.awarded_at ? new Date(score.awarded_at).toLocaleDateString("en-IN") : "—"}</Text>
                    </View>
                    {score.note && <Text style={styles.scoreNote}>{score.note}</Text>}
                  </View>
                  <View style={styles.scoreActions}>
                    <TouchableOpacity onPress={() => openEditScore(score)} style={styles.scoreActionBtn}>
                      <Ionicons name="create" size={18} color="#1B3A50" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => { setDeleteTarget(score); setDeleteType("score"); setDeleteModal(true); }}
                      style={styles.scoreActionBtn}
                    >
                      <Ionicons name="trash" size={18} color="#C0381A" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}
            {totalScoresPages > 1 && (
              <View style={styles.pagination}>
                <TouchableOpacity
                  style={[styles.pageBtn, scoresPage === 1 && styles.pageBtnDisabled]}
                  onPress={() => setScoresPage(scoresPage - 1)}
                  disabled={scoresPage === 1}
                >
                  <Ionicons name="chevron-back" size={20} color={scoresPage === 1 ? "#CBD5E1" : "#0C1A22"} />
                </TouchableOpacity>
                <Text style={styles.pageText}>{scoresPage} / {totalScoresPages}</Text>
                <TouchableOpacity
                  style={[styles.pageBtn, scoresPage === totalScoresPages && styles.pageBtnDisabled]}
                  onPress={() => setScoresPage(scoresPage + 1)}
                  disabled={scoresPage === totalScoresPages}
                >
                  <Ionicons name="chevron-forward" size={20} color={scoresPage === totalScoresPages ? "#CBD5E1" : "#0C1A22"} />
                </TouchableOpacity>
              </View>
            )}
          </>
        )}
      </View>
    );
  };

  // ─── Main Render ──────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#0C1A22" />
          <Text style={styles.backText}>Back to Houses</Text>
        </TouchableOpacity>
      </View>

      {/* House Info */}
      <View style={[styles.houseInfo, { borderBottomColor: theme.color }]}>
        <View style={styles.houseInfoLeft}>
          <View style={[styles.houseCrestPlaceholder, { borderColor: theme.color }]}>
            <Ionicons name="shield" size={32} color={theme.color} />
          </View>
          <View>
            <Text style={[styles.houseName, { color: theme.color }]}>{houseName} House</Text>
            <Text style={styles.houseMotto}>{theme.motto}</Text>
          </View>
        </View>
        <View style={styles.houseStats}>
          <View style={styles.houseStat}>
            <Text style={styles.houseStatValue}>{students.length}</Text>
            <Text style={styles.houseStatLabel}>Students</Text>
          </View>
          <View style={styles.houseStatDivider} />
          <View style={styles.houseStat}>
            <Text style={styles.houseStatValue}>{scoreTotals}</Text>
            <Text style={styles.houseStatLabel}>Score</Text>
          </View>
        </View>
      </View>

      {/* Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsContainer}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, activeTab === tab.key && [styles.tabActive, { borderBottomColor: theme.color }]]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={[styles.tabText, activeTab === tab.key && [styles.tabTextActive, { color: theme.color }]]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Content */}
      <ScrollView
        style={styles.contentContainer}
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {activeTab === "body" && renderBodyTab()}
        {activeTab === "roster" && renderRosterTab()}
        {activeTab === "leadership" && renderLeadershipTab()}
        {activeTab === "scores" && renderScoresTab()}
      </ScrollView>

      {/* ─── Modals ────────────────────────────────────────── */}
      {/*
        NOTE ON THE "HANGING POPUP" FIX:
        Previously each modal's fields sat directly inside a plain <View>
        wrapped by <KeyboardAvoidingView>. With nothing scrollable inside,
        focusing a TextInput had nowhere for the avoiding-view to resize
        *into* — on Android especially this left the sheet stuck, shifted,
        and overlapping the tab bar exactly like the screenshots. Wrapping
        the fields in their own <ScrollView keyboardShouldPersistTaps="handled">
        with a bounded maxHeight fixes it: the field list scrolls to reveal
        the focused input instead of the whole modal getting stuck.
      */}

      {/* Add/Edit Score Modal */}
      <Modal visible={addScoreModal} transparent animationType="slide" onRequestClose={() => setAddScoreModal(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editingScore ? "Edit Score" : "Add Score"}</Text>
            <ScrollView
              style={styles.modalScrollBody}
              contentContainerStyle={{ paddingBottom: 4 }}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled
              showsVerticalScrollIndicator
            >
              <View style={styles.field}>
                <Text style={styles.label}>Event / Activity *</Text>
                <TextInput style={styles.input} value={scoreForm.event_name} onChangeText={(v) => setScoreForm({ ...scoreForm, event_name: v })} placeholder="e.g. Science Quiz" placeholderTextColor="#94A3B8" />
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>Score / Points *</Text>
                <TextInput style={styles.input} value={scoreForm.score} onChangeText={(v) => setScoreForm({ ...scoreForm, score: v })} keyboardType="numeric" placeholder="e.g. 50" placeholderTextColor="#94A3B8" />
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>Date</Text>
                <TextInput style={styles.input} value={scoreForm.awarded_at} onChangeText={(v) => setScoreForm({ ...scoreForm, awarded_at: v })} placeholder="YYYY-MM-DD" placeholderTextColor="#94A3B8" />
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>Note (optional)</Text>
                <TextInput style={[styles.input, styles.textArea]} value={scoreForm.note} onChangeText={(v) => setScoreForm({ ...scoreForm, note: v })} multiline numberOfLines={3} placeholder="e.g. 1st place" placeholderTextColor="#94A3B8" />
              </View>
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalBtn, styles.cancelBtn]} onPress={() => setAddScoreModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.saveBtn]} onPress={handleSaveScore} disabled={submittingScore}>
                {submittingScore ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveBtnText}>{editingScore ? "Update" : "Add"}</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Add/Edit Position Modal */}
      <Modal visible={addPositionModal} transparent animationType="slide" onRequestClose={() => setAddPositionModal(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editingPosition ? "Edit Position" : "Create Position"}</Text>
            <ScrollView
              style={styles.modalScrollBody}
              contentContainerStyle={{ paddingBottom: 4 }}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled
              showsVerticalScrollIndicator
            >
              <View style={styles.field}>
                <Text style={styles.label}>Position Title *</Text>
                <TextInput style={styles.input} value={positionForm.position_name} onChangeText={(v) => setPositionForm({ ...positionForm, position_name: v })} placeholder="e.g. House Captain" placeholderTextColor="#94A3B8" />
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>Class Eligibility</Text>
                <View style={styles.classWrap}>
                  {CLASS_ORDER.map((cls) => (
                    <TouchableOpacity
                      key={cls}
                      style={[styles.classChip, positionForm.class_eligibility.includes(cls) && styles.classChipActive]}
                      onPress={() => {
                        setPositionForm((prev) => ({
                          ...prev,
                          class_eligibility: prev.class_eligibility.includes(cls)
                            ? prev.class_eligibility.filter((c) => c !== cls)
                            : [...prev.class_eligibility, cls],
                        }));
                      }}
                    >
                      <Text style={[styles.classChipText, positionForm.class_eligibility.includes(cls) && styles.classChipTextActive]}>
                        {cls}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <Text style={styles.hintText}>Leave empty to allow all classes</Text>
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>Gender Restriction</Text>
                <View style={styles.genderRow}>
                  {["None", "Male", "Female"].map((g) => (
                    <TouchableOpacity
                      key={g}
                      style={[styles.genderChip, positionForm.gender_restriction === g && [styles.genderChipActive, { borderColor: theme.color }]]}
                      onPress={() => setPositionForm({ ...positionForm, gender_restriction: g })}
                    >
                      <Text style={[styles.genderChipText, positionForm.gender_restriction === g && { color: theme.color, fontWeight: "700" }]}>
                        {g === "None" ? "None" : g === "Male" ? "Boys Only" : "Girls Only"}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalBtn, styles.cancelBtn]} onPress={() => setAddPositionModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, styles.saveBtn]} onPress={handleSavePosition} disabled={submittingPosition}>
                {submittingPosition ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveBtnText}>{editingPosition ? "Update" : "Create"}</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Assign Student Modal */}
      <Modal visible={assignModal} transparent animationType="slide" onRequestClose={() => setAssignModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Assign Student</Text>
            <Text style={styles.assignSub}>Position: {selectedPosition?.position_name}</Text>
            {loadingEligible ? (
              <ActivityIndicator size="large" color={theme.color} style={{ marginVertical: 20 }} />
            ) : eligibleStudents.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptySub}>No eligible students found.</Text>
              </View>
            ) : (
              <FlatList
                data={eligibleStudents}
                keyExtractor={(item) => String(item.student_id)}
                renderItem={({ item }) => (
                  <View style={styles.assignItem}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={styles.assignName}>{item.first_name} {item.last_name}</Text>
                      <Text style={styles.assignDetail}>{formatClassLabel(item.class_id)} · {item.admission_number}</Text>
                    </View>
                    <TouchableOpacity style={[styles.assignSelectBtn, { backgroundColor: theme.color }]} onPress={() => handleAssignStudent(item.student_id)}>
                      <Text style={styles.assignSelectText}>Select</Text>
                    </TouchableOpacity>
                  </View>
                )}
                style={styles.assignList}
                nestedScrollEnabled
              />
            )}
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalBtn, styles.cancelBtn]} onPress={() => setAssignModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal visible={deleteModal} transparent animationType="fade" onRequestClose={() => setDeleteModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.confirmModal}>
            <Ionicons name="trash" size={32} color="#C0381A" />
            <Text style={styles.confirmTitle}>Confirm Deletion</Text>
            <Text style={styles.confirmMessage}>
              {deleteType === "score"
                ? `Delete score for "${deleteTarget?.event_name}"?`
                : `Delete position "${deleteTarget?.position_name}"? This will also unassign all students.`}
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalBtn, styles.cancelBtn]} onPress={() => setDeleteModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: "#C0381A" }]}
                onPress={deleteType === "score" ? handleDeleteScore : handleDeletePosition}
              >
                <Text style={styles.saveBtnText}>Delete</Text>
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
  container: { flex: 1, backgroundColor: "#f4f7fb" },
  centerLoader: { flex: 1, justifyContent: "center", alignItems: "center" },

  // Header
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingVertical: 12, backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#E2E8F0" },
  backButton: { flexDirection: "row", alignItems: "center", gap: 6 },
  backText: { fontSize: 15, fontWeight: "500", color: "#0C1A22" },

  // House Info
  houseInfo: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#fff", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 3 },
  houseInfoLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  houseCrestPlaceholder: { width: 48, height: 48, borderRadius: 24, borderWidth: 2, backgroundColor: "#F8FAFC", justifyContent: "center", alignItems: "center" },
  houseName: { fontSize: 20, fontWeight: "800", lineHeight: 24 },
  houseMotto: { fontSize: 13, color: "#64748B", fontStyle: "italic", marginTop: 2 },
  houseStats: { flexDirection: "row", alignItems: "center", gap: 12 },
  houseStat: { alignItems: "center" },
  houseStatValue: { fontSize: 20, fontWeight: "800", color: "#0C1A22" },
  houseStatLabel: { fontSize: 10, fontWeight: "600", color: "#94A3B8", textTransform: "uppercase", letterSpacing: 0.5 },
  houseStatDivider: { width: 1, height: 30, backgroundColor: "#E2E8F0" },

  // Tabs
  tabsContainer: { backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#E2E8F0", flexGrow: 0 },
  tab: { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 3, borderBottomColor: "transparent", marginHorizontal: 2 },
  tabActive: { borderBottomWidth: 3 },
  tabText: { fontSize: 14, fontWeight: "600", color: "#64748B" },
  tabTextActive: { fontWeight: "700" },

  contentContainer: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },

  // Empty State
  emptyState: { flex: 1, justifyContent: "center", alignItems: "center", paddingVertical: 60, backgroundColor: "#fff", borderRadius: 14, borderWidth: 1, borderColor: "#E2E8F0", minHeight: 250 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: "#0C1A22", marginTop: 12 },
  emptySub: { fontSize: 14, color: "#94A3B8", textAlign: "center", marginTop: 4, paddingHorizontal: 40 },

  // House Body Tab
  cardGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12, justifyContent: "flex-start" },
  bodyCard: { width: width > 600 ? (width - 44) / 2 : width - 32, backgroundColor: "#fff", borderRadius: 14, borderWidth: 1, borderColor: "#E2E8F0", overflow: "hidden", marginBottom: 4 },
  bodyCardAccent: { height: 4 },
  bodyCardContent: { padding: 14, alignItems: "center" },
  bodyAvatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: "#E2E8F0", justifyContent: "center", alignItems: "center" },
  bodyAvatarImage: { width: 52, height: 52, borderRadius: 26 },
  bodyAvatarText: { fontSize: 17, fontWeight: "700", color: "#0C1A22" },
  bodyName: { fontSize: 15, fontWeight: "700", color: "#0C1A22", marginTop: 6 },
  bodyPositionChip: { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(245,216,0,0.18)", paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, marginTop: 4, gap: 4 },
  bodyPositionText: { fontSize: 11, fontWeight: "700", color: "#7A6400" },
  bodyClass: { fontSize: 13, color: "#64748B", marginTop: 4 },
  bodyGender: { fontSize: 13, color: "#94A3B8", marginTop: 2 },

  // Student Roster
  filterBar: { gap: 6, marginBottom: 12 },
  searchContainer: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 10, borderWidth: 1, borderColor: "#E2E8F0", paddingHorizontal: 10, height: 40, marginBottom: 4 },
  searchInput: { flex: 1, fontSize: 14, color: "#0C1A22", paddingHorizontal: 6 },
  filterGroupLabel: { fontSize: 11, fontWeight: "700", color: "#94A3B8", textTransform: "uppercase", letterSpacing: 0.4, marginTop: 2 },
  filterScroll: { flexDirection: "row", paddingVertical: 4 },
  filterChip: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 16, backgroundColor: "#F1F5F9", marginRight: 8, borderWidth: 1, borderColor: "transparent" },
  filterChipActive: { backgroundColor: "#0C1A22", borderColor: "#0C1A22" },
  filterChipText: { fontSize: 12, fontWeight: "600", color: "#475569" },
  filterChipTextActive: { color: "#fff" },

  bulkBar: { flexDirection: "row", alignItems: "center", gap: 8, padding: 8, backgroundColor: "#fff", borderRadius: 10, marginBottom: 8, borderWidth: 1, borderColor: "#E2E8F0" },
  bulkText: { fontSize: 13, fontWeight: "600", color: "#0C1A22", flex: 1 },
  bulkBtn: { backgroundColor: "#0C1A22", paddingHorizontal: 12, paddingVertical: 4, borderRadius: 6 },
  bulkBtnDanger: { backgroundColor: "#C0381A" },
  bulkBtnText: { color: "#fff", fontWeight: "600", fontSize: 12 },

  tableScroll: { flexGrow: 0, alignSelf: "flex-start" },
  tableHeader: { flexDirection: "row", backgroundColor: "#F8FAFC", paddingVertical: 8, paddingHorizontal: 8, borderBottomWidth: 1, borderBottomColor: "#E2E8F0" },
  tableHeaderText: { fontSize: 11, fontWeight: "700", color: "#475569", textTransform: "uppercase" },
  tableRow: { flexDirection: "row", alignItems: "center", paddingVertical: 10, paddingHorizontal: 8, borderBottomWidth: 1, borderBottomColor: "#F1F5F9", backgroundColor: "#fff" },
  tableCell: { fontSize: 13, color: "#0C1A22" },
  colAdm: { width: 100 },
  colName: { width: 160 },
  colGender: { width: 70 },
  colClass: { width: 80 },
  colSection: { width: 70 },
  colRoll: { width: 70 },
  colRole: { width: 130 },
  roleChip: { backgroundColor: "rgba(245,216,0,0.18)", color: "#7A6400", paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, fontSize: 11, fontWeight: "700", alignSelf: "flex-start" },

  // Leadership
  subTabBar: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",

    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 4,

    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 14,

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.06,
    shadowRadius: 5,
    elevation: 2,
  },

  subTabBtn: {
    alignItems: "center",
    justifyContent: "center",

    paddingHorizontal: 16,
    paddingVertical: 9,

    borderRadius: 11,
  },

  subTabBtnActive: {
    backgroundColor: "#FF3B36",
  },

  subTabText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#35647D",
  },

  subTabTextActive: {
    color: "#FFFFFF",
  },
  addPositionBtn: { flexDirection: "row", alignItems: "center", backgroundColor: "#0C1A22", paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10, gap: 6, marginBottom: 12 },
  addPositionBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },

  positionCard: { backgroundColor: "#fff", borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: "#E2E8F0" },
  positionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  positionTitle: { fontSize: 16, fontWeight: "700", color: "#0C1A22" },
  positionActions: { flexDirection: "row", gap: 8 },
  positionActionBtn: { padding: 4 },
  positionMeta: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 8 },
  positionChips: { flexDirection: "row", flexWrap: "wrap", gap: 4, flex: 1 },
  positionChip: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, backgroundColor: "#F1F5F9", marginRight: 4 },
  positionChipText: { fontSize: 11, fontWeight: "600", color: "#475569" },
  assignBtn: { flexDirection: "row", alignItems: "center", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, borderWidth: 1, borderColor: "#5BB8D4", gap: 4 },
  assignBtnText: { fontSize: 12, fontWeight: "600" },

  assignedStudent: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: "#F1F5F9" },
  assignedName: { fontSize: 13, fontWeight: "500", color: "#0C1A22" },
  assignedRemove: { fontSize: 12, fontWeight: "600", color: "#C0381A" },

  // Scores
  scoresHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  totalScorePill: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: "#E2E8F0", gap: 4 },
  totalScoreValue: { fontSize: 18, fontWeight: "900" },
  totalScoreLabel: { fontSize: 12, fontWeight: "600", color: "#64748B" },
  addScoreBtn: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, gap: 4 },
  addScoreBtnText: { color: "#fff", fontWeight: "700", fontSize: 13 },

  scoreCard: { backgroundColor: "#fff", borderRadius: 10, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: "#E2E8F0" },
  scoreRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  scoreInfo: { flex: 1, marginRight: 8 },
  scoreEvent: { fontSize: 15, fontWeight: "700", color: "#0C1A22" },
  scoreMeta: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 4 },
  scorePoints: { fontSize: 15, fontWeight: "900" },
  scoreDate: { fontSize: 12, color: "#64748B" },
  scoreNote: { fontSize: 12, color: "#94A3B8", fontStyle: "italic", marginTop: 2 },
  scoreActions: { flexDirection: "row", gap: 8 },

  // Pagination
  pagination: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 16, paddingVertical: 12 },
  pageBtn: { width: 32, height: 32, borderRadius: 8, borderWidth: 1, borderColor: "#E2E8F0", justifyContent: "center", alignItems: "center" },
  pageBtnDisabled: { borderColor: "#F1F5F9" },
  pageText: { fontSize: 14, fontWeight: "600", color: "#0C1A22" },

  // Modals
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center", padding: 16 },
  modalContent: { backgroundColor: "#fff", borderRadius: 16, padding: 20, width: width - 32, maxHeight: height * 0.86 },
  modalTitle: { fontSize: 20, fontWeight: "700", color: "#0C1A22", textAlign: "center", marginBottom: 16 },
  // Bounded (not flex:1) so the field list always has a real size to scroll
  // within — this, plus keyboardShouldPersistTaps, is what stops the modal
  // from getting stuck/misaligned once a TextInput is focused.
  modalScrollBody: { maxHeight: height * 0.5 },
  field: { marginBottom: 12 },
  label: { fontSize: 14, fontWeight: "600", color: "#1e293b", marginBottom: 4 },
  input: { borderWidth: 1, borderColor: "#CBD5E1", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, backgroundColor: "#fff", color: "#0C1A22" },
  textArea: { height: 80, textAlignVertical: "top" },
  modalActions: { flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 12 },
  modalBtn: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 8, minWidth: 80, alignItems: "center" },
  cancelBtn: { backgroundColor: "#F1F5F9" },
  cancelBtnText: { color: "#475569", fontWeight: "600" },
  saveBtn: { backgroundColor: "#0C1A22" },
  saveBtnText: { color: "#fff", fontWeight: "600" },

  // Assign modal
  assignSub: { fontSize: 14, color: "#64748B", marginBottom: 12, textAlign: "center" },
  assignList: { maxHeight: height * 0.4 },
  assignItem: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: "#F1F5F9", flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  assignName: { fontSize: 15, fontWeight: "600", color: "#0C1A22" },
  assignDetail: { fontSize: 12, color: "#94A3B8", marginTop: 2 },
  assignSelectBtn: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 6, flexShrink: 0 },
  assignSelectText: { color: "#fff", fontWeight: "600", fontSize: 13 },

  // Confirm
  confirmModal: { backgroundColor: "#fff", borderRadius: 16, padding: 24, width: width - 48, alignItems: "center" },
  confirmTitle: { fontSize: 20, fontWeight: "700", color: "#0C1A22", marginTop: 8 },
  confirmMessage: { fontSize: 14, color: "#475569", textAlign: "center", marginTop: 4, marginBottom: 16 },

  // Position form
  classWrap: { flexDirection: "row", flexWrap: "wrap", gap: 6, paddingVertical: 4 },
  classChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: "#F1F5F9", borderWidth: 1, borderColor: "transparent" },
  classChipActive: { backgroundColor: "#0C1A22", borderColor: "#0C1A22" },
  classChipText: { fontSize: 12, fontWeight: "600", color: "#475569" },
  classChipTextActive: { color: "#fff" },
  hintText: { fontSize: 11, color: "#94A3B8", marginTop: 4 },
  genderRow: { flexDirection: "row", gap: 8 },
  genderChip: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8, borderWidth: 1.5, borderColor: "#E2E8F0" },
  genderChipActive: { backgroundColor: "transparent" },
  genderChipText: { fontSize: 13, color: "#475569" },
});