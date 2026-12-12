import React, { useState, useEffect, useCallback, useContext, useMemo } from "react";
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
  Modal,
  FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";
import {SafeAreaView} from "react-native-safe-area-context"
console.log(API_URL)
const { width } = Dimensions.get("window");
const isTablet = width > 768;

// ─── Helper Functions ──────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const normalize = (date) => date.toISOString().split("T")[0];
  if (normalize(d) === normalize(today)) return "Today";
  if (normalize(d) === normalize(yesterday)) return "Yesterday";
  return d.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

// ─── Homework Card Component ──────────────────────────────
const HomeworkCard = ({ homework, onPress }) => {
  const dueDate = new Date(homework.due_date);
  const isOverdue = dueDate < new Date();
  const attachments = homework.attachments || [];

  return (
    <TouchableOpacity
      style={[styles.homeworkCard, isOverdue && styles.homeworkCardOverdue]}
      onPress={() => onPress(homework)}
      activeOpacity={0.7}
    >
      <View style={styles.homeworkCardHeader}>
        <View style={styles.homeworkChips}>
          <View style={styles.subjectChip}>
            <Text style={styles.subjectChipText}>{homework.subject_name}</Text>
          </View>
          <View style={styles.classChip}>
            <Text style={styles.classChipText}>
              {homework.class_name}
              {homework.section_name ? ` - ${homework.section_name}` : ""}
            </Text>
          </View>
        </View>
        {attachments.length > 0 && (
          <View style={styles.attachmentBadge}>
            <Ionicons name="attach" size={12} color="#5BB8D4" />
            <Text style={styles.attachmentBadgeText}>{attachments.length}</Text>
          </View>
        )}
      </View>

      <Text style={styles.homeworkTitle} numberOfLines={1}>
        {homework.title}
      </Text>

      {homework.description && (
        <Text style={styles.homeworkDescription} numberOfLines={2}>
          {homework.description}
        </Text>
      )}

      <View style={styles.homeworkFooter}>
        <Text style={styles.homeworkTeacher} numberOfLines={1}>
          {homework.teacher_name || "Teacher"}
        </Text>
        <View style={[styles.dueChip, isOverdue && styles.dueChipOverdue]}>
          <Ionicons
            name="calendar-outline"
            size={12}
            color={isOverdue ? "#C0381A" : "#64748B"}
          />
          <Text style={[styles.dueChipText, isOverdue && styles.dueChipTextOverdue]}>
            Due {dueDate.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

// ─── Class Card Component ──────────────────────────────────
const ClassCard = ({ cls, homeworkCount, onPress }) => {
  const hasHomework = homeworkCount > 0;

  return (
    <TouchableOpacity
      style={[styles.classCard, hasHomework && styles.classCardHasHomework]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={styles.classCardHeader}>
        <View style={styles.classCardIcon}>
          <Ionicons name="document-text-outline" size={18} color="#5BB8D4" />
        </View>
        <View style={[styles.homeworkCountChip, hasHomework && styles.homeworkCountChipHas]}>
          <Text style={[styles.homeworkCountText, hasHomework && styles.homeworkCountTextHas]}>
            {hasHomework ? `${homeworkCount} assigned` : "None"}
          </Text>
        </View>
      </View>

      <Text style={styles.classCardName}>
        Class {cls.class_name}
        {cls.section_name ? ` - ${cls.section_name}` : ""}
      </Text>
      <Text style={styles.classCardSub}>Class section</Text>

      <View style={styles.classCardFooter}>
        <Ionicons name="arrow-forward" size={14} color="#94A3B8" />
        <Text style={styles.classCardFooterText}>Tap to view homework</Text>
      </View>
    </TouchableOpacity>
  );
};

// ─── Main Component ────────────────────────────────────────
export default function MyHomeworkScreen({ navigation, route }) {
  const { userData } = useContext(AuthContext);
  const role = userData?.role;
  const userId = userData?.user_id || userData?.userId;
  const teacherId = userData?.teacher_id;
  const schoolId = route.params?.schoolId || userData?.school_id || 1;

  const isAdmin = ["ADMIN", "OFFICE_ADMIN", "HEAD_MASTER"].includes(role);
  const isTeacher = role === "TEACHER";

  // ─── State ──────────────────────────────────────────────
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [homework, setHomework] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedHomework, setSelectedHomework] = useState(null);
  const [viewModalVisible, setViewModalVisible] = useState(false);

  // ─── Show class cards for admin or teacher (teacher selects class) ──
  const showClassCards = isAdmin || isTeacher;

  // ─── Filter homework for selected class ──────────────────
  const filteredHomework = useMemo(() => {
    if (!selectedClass) return homework;
    return homework.filter((hw) => {
      if (String(hw.class_id) !== String(selectedClass.class_id)) return false;
      if (!selectedClass.section_id) return !hw.section_id;
      return !hw.section_id || String(hw.section_id) === String(selectedClass.section_id);
    });
  }, [homework, selectedClass]);

  // ─── Fetch Homework ──────────────────────────────────────
  const fetchHomework = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("school_id", schoolId);
      if (isTeacher && !isAdmin) {
        params.append("teacher_id", teacherId || userId);
      }
      const url = `${API_URL}/homework?${params.toString()}`;
      const response = await fetch(url);
      const data = await response.json();
      setHomework(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching homework:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [schoolId, isTeacher, teacherId, userId, isAdmin]);

  // ─── Fetch Classes ──────────────────────────────────────
  const fetchClasses = useCallback(async () => {
    try {
      let url = `${API_URL}/syllabus/my-classes`;
    //   if (isTeacher && !isAdmin) {
    //     // For teacher, get classes from syllabus/my-classes
    //     url = `${API_URL}/syllabus/my-classes`;
    //   } else {
    //     url = `${API_URL}/classes?school_id=${schoolId}`;
    //   }
      const response = await fetch(url);
      let data = await response.json();

      if (isTeacher && !isAdmin) {
        // Transform teacher data to class cards format
        const map = new Map();
        for (const r of data) {
          const key = `${r.class_id}_${r.section_id || ""}`;
          if (!map.has(key)) {
            map.set(key, {
              class_id: r.class_id,
              class_name: r.class_name,
              section_id: r.section_id || null,
              section_name: r.section_name || "",
            });
          }
        }
        data = Array.from(map.values());
      } else {
        // Admin: flatten classes with sections
        const flat = [];
        for (const cls of data) {
          const sections = cls.sections || [];
          if (!sections.length) {
            flat.push({
              class_id: cls.class_id,
              class_name: cls.class_name || cls.name,
              section_id: null,
              section_name: "",
            });
          } else {
            for (const sec of sections) {
              flat.push({
                class_id: cls.class_id,
                class_name: cls.class_name || cls.name,
                section_id: sec.section_id,
                section_name: sec.name,
              });
            }
          }
        }
        data = flat;
      }
      setClasses(data);
    } catch (error) {
      console.error("Error fetching classes:", error);
      setClasses([]);
    }
  }, [schoolId, isTeacher, isAdmin]);

  useEffect(() => {
    Promise.all([fetchHomework(), fetchClasses()]);
  }, [fetchHomework, fetchClasses]);

  const onRefresh = () => {
    setRefreshing(true);
    Promise.all([fetchHomework(), fetchClasses()]);
  };

  // ─── Navigation ──────────────────────────────────────────
  const handleClassPress = (cls) => {
    setSelectedClass(cls);
  };

  const handleBackToClasses = () => {
    setSelectedClass(null);
  };

  const handleHomeworkPress = (hw) => {
    setSelectedHomework(hw);
    setViewModalVisible(true);
  };

  // ─── Render: Loading ────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#5BB8D4" />
        <Text style={styles.loadingText}>Loading homework...</Text>
      </SafeAreaView>
    );
  }

  // ─── Render: Homework List for Selected Class ────────────
  if (selectedClass) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          showsVerticalScrollIndicator={false}
        >
          {/* ─── Header with Back ────────────────────────────── */}
          <View style={styles.header}>
            <TouchableOpacity style={styles.backButton} onPress={handleBackToClasses}>
              <Ionicons name="arrow-back" size={24} color="#0C1A22" />
            </TouchableOpacity>
            <View style={styles.headerText}>
              <Text style={styles.headerTitle}>
                Class {selectedClass.class_name}
                {selectedClass.section_name ? ` - ${selectedClass.section_name}` : ""}
              </Text>
              <Text style={styles.headerSub}>
                {filteredHomework.length} assignment{filteredHomework.length !== 1 ? "s" : ""}
              </Text>
            </View>
          </View>

          {/* ─── Homework Cards ───────────────────────────────── */}
          {filteredHomework.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="document-text-outline" size={48} color="#C2E8F2" />
              <Text style={styles.emptyTitle}>No homework assigned</Text>
              <Text style={styles.emptySub}>No homework for this class yet.</Text>
            </View>
          ) : (
            <View style={styles.homeworkGrid}>
              {filteredHomework.map((hw) => (
                <HomeworkCard key={hw.homework_id} homework={hw} onPress={handleHomeworkPress} />
              ))}
            </View>
          )}
        </ScrollView>

        {/* ─── View Homework Modal ───────────────────────────── */}
        <Modal visible={viewModalVisible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{selectedHomework?.title}</Text>
                <TouchableOpacity onPress={() => setViewModalVisible(false)}>
                  <Ionicons name="close" size={24} color="#64748B" />
                </TouchableOpacity>
              </View>
              {selectedHomework && (
                <View style={styles.modalBody}>
                  <Text style={styles.modalMeta}>
                    {selectedHomework.subject_name} · {selectedHomework.class_name}{selectedHomework.section_name ? ` - ${selectedHomework.section_name}` : ""}
                    {" · "}Due {new Date(selectedHomework.due_date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                  </Text>
                  {selectedHomework.description && (
                    <Text style={styles.modalDescription}>{selectedHomework.description}</Text>
                  )}
                  <View style={styles.modalAttachments}>
                    <Text style={styles.modalAttachmentsTitle}>Attachments</Text>
                    {(selectedHomework.attachments || []).length === 0 ? (
                      <Text style={styles.modalNoAttachments}>No attachments</Text>
                    ) : (
                      (selectedHomework.attachments || []).map((att, idx) => (
                        <View key={idx} style={styles.attachmentItem}>
                          <Ionicons name="document-outline" size={16} color="#5BB8D4" />
                          <Text style={styles.attachmentName} numberOfLines={1}>
                            {att.filename || `File ${idx + 1}`}
                          </Text>
                        </View>
                      ))
                    )}
                  </View>
                </View>
              )}
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setViewModalVisible(false)}
              >
                <Text style={styles.modalCloseText}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    );
  }

  // ─── Render: Class Cards ──────────────────────────────────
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
          <View style={styles.headerIcon}>
            <Ionicons name="document-text-outline" size={20} color="#fff" />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Homework Management</Text>
            <Text style={styles.headerSub}>Select a class-section card to view homework.</Text>
          </View>
        </View>

        {/* ─── Class Cards Grid ───────────────────────────────── */}
        {classes.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={48} color="#C2E8F2" />
            <Text style={styles.emptyTitle}>No class sections available</Text>
            <Text style={styles.emptySub}>You haven't been assigned to any classes yet.</Text>
          </View>
        ) : (
          <View style={styles.classGrid}>
            {classes.map((cls) => {
              const count = homework.filter((hw) => {
                if (String(hw.class_id) !== String(cls.class_id)) return false;
                if (!cls.section_id) return !hw.section_id;
                return !hw.section_id || String(hw.section_id) === String(cls.section_id);
              }).length;
              return (
                <ClassCard
                  key={`${cls.class_id}_${cls.section_id || "all"}`}
                  cls={cls}
                  homeworkCount={count}
                  onPress={() => handleClassPress(cls)}
                />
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

  // ─── Header ──────────────────────────────────────────────
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  backButton: {
    marginRight: 10,
    padding: 4,
  },
  headerIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: "#0C1A22",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
  },
  headerSub: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },

  // ─── Class Cards Grid ────────────────────────────────────
  classGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  classCard: {
    width: isTablet ? "30%" : "48%",
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderLeftWidth: 3,
    borderLeftColor: "#CBD5E0",
  },
  classCardHasHomework: {
    borderLeftColor: "#5BB8D4",
  },
  classCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  classCardIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#EDF7FB",
    justifyContent: "center",
    alignItems: "center",
  },
  homeworkCountChip: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  homeworkCountChipHas: {
    backgroundColor: "#EDF7FB",
  },
  homeworkCountText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#94A3B8",
  },
  homeworkCountTextHas: {
    color: "#0C7DA8",
  },
  classCardName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 2,
  },
  classCardSub: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 12,
  },
  classCardFooter: {
    flexDirection: "row",
    alignItems: "center",
    borderTopWidth: 0.5,
    borderTopColor: "#E2E8F0",
    paddingTop: 8,
    gap: 4,
  },
  classCardFooterText: {
    fontSize: 11,
    color: "#94A3B8",
  },

  // ─── Homework Cards ──────────────────────────────────────
  homeworkGrid: {
    gap: 12,
  },
  homeworkCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#E8EFF5",
    marginBottom: 12,
  },
  homeworkCardOverdue: {
    borderColor: "rgba(192,56,26,0.2)",
  },
  homeworkCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  homeworkChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  subjectChip: {
    backgroundColor: "#EDF7FB",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  subjectChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#1B3A50",
  },
  classChip: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  classChipText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#475569",
  },
  attachmentBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#EDF7FB",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    gap: 2,
  },
  attachmentBadgeText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#5BB8D4",
  },
  homeworkTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 2,
  },
  homeworkDescription: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 6,
    lineHeight: 16,
  },
  homeworkFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 0.5,
    borderTopColor: "#F0F4F8",
    paddingTop: 8,
  },
  homeworkTeacher: {
    fontSize: 11,
    color: "#5A7A96",
    fontWeight: "600",
    flex: 1,
    marginRight: 8,
  },
  dueChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    backgroundColor: "#F1F5F9",
  },
  dueChipOverdue: {
    backgroundColor: "rgba(192,56,26,0.08)",
  },
  dueChipText: {
    fontSize: 10,
    color: "#64748B",
    fontWeight: "500",
  },
  dueChipTextOverdue: {
    color: "#C0381A",
  },

  // ─── Empty State ──────────────────────────────────────────
  emptyState: {
    paddingVertical: 60,
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#0C1A22",
    marginTop: 12,
  },
  emptySub: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    marginTop: 4,
    paddingHorizontal: 30,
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
    maxWidth: 500,
    maxHeight: "80%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    flex: 1,
    marginRight: 8,
  },
  modalBody: {
    flex: 1,
  },
  modalMeta: {
    fontSize: 13,
    color: "#64748B",
    marginBottom: 8,
  },
  modalDescription: {
    fontSize: 14,
    color: "#0C1A22",
    lineHeight: 20,
    marginBottom: 12,
  },
  modalAttachments: {
    marginTop: 8,
  },
  modalAttachmentsTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C1A22",
    marginBottom: 6,
  },
  modalNoAttachments: {
    fontSize: 13,
    color: "#94A3B8",
    fontStyle: "italic",
  },
  attachmentItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    gap: 6,
  },
  attachmentName: {
    fontSize: 13,
    color: "#0C1A22",
    flex: 1,
  },
  modalCloseButton: {
    backgroundColor: "#0C1A22",
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 12,
  },
  modalCloseText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
});