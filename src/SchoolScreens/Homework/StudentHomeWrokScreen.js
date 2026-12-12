
// screens/StudentHomeworkScreen.js

import React, { useState, useEffect, useCallback, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  Alert,
  RefreshControl,
  FlatList,
  Dimensions,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

// ─── Colors ──────────────────────────────────────────────
const COLORS = {
  primary: "#0C1A22",
  primaryLight: "#1B3A50",
  secondary: "#5BB8D4",
  success: "#1A4A3A",
  danger: "#C0381A",
  warning: "#D97706",
  textPrimary: "#0C1A22",
  textSecondary: "#64748B",
  textMuted: "#94A3B8",
  border: "#E2E8F0",
  background: "#F4F7FB",
  surface: "#FFFFFF",
  chipBg: "#EDF7FB",
  chipText: "#1B3A50",
  overdueBg: "rgba(192,56,26,0.10)",
  overdueText: "#C0381A",
};

// ─── Helpers ──────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateShort = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
  });
};

const isOverdue = (dueDate) => {
  if (!dueDate) return false;
  const due = new Date(dueDate);
  due.setHours(23, 59, 59, 999);
  return due < new Date();
};

const getFileIcon = (fileName) => {
  if (!fileName) return "document-outline";
  const ext = fileName.split(".").pop()?.toLowerCase();
  if (["pdf"].includes(ext)) return "document-text-outline";
  if (["jpg", "jpeg", "png", "gif"].includes(ext)) return "image-outline";
  if (["doc", "docx"].includes(ext)) return "document-outline";
  if (["xls", "xlsx"].includes(ext)) return "grid-outline";
  if (["ppt", "pptx"].includes(ext)) return "presentation-outline";
  if (["zip", "rar"].includes(ext)) return "archive-outline";
  return "document-outline";
};

const groupAttachments = (attachments) => {
  const assignment = [];
  const correction = [];
  (attachments || []).forEach((a) => {
    if (a.type === "correction") {
      correction.push(a);
    } else {
      assignment.push(a);
    }
  });
  return { assignment, correction };
};

// ─── Components ────────────────────────────────────────────

const AttachmentItem = ({ attachment }) => {
  const iconName = getFileIcon(attachment.file_name);
  return (
    <View style={styles.attachmentItem}>
      <Ionicons name={iconName} size={20} color={COLORS.textSecondary} />
      <Text style={styles.attachmentName} numberOfLines={1}>
        {attachment.file_name || "File"}
      </Text>
    </View>
  );
};

const AttachmentCountChip = ({ attachments }) => {
  const total = (attachments || []).length;
  if (total === 0) return null;
  return (
    <View style={styles.attachmentChip}>
      <Ionicons name="attach-outline" size={14} color={COLORS.textSecondary} />
      <Text style={styles.attachmentChipText}>{total}</Text>
    </View>
  );
};

// ─── Homework Card ──────────────────────────────────────────
const HomeworkCard = ({ homework, onPress }) => {
  const overdue = isOverdue(homework.due_date);
  const attachments = homework.attachments || [];
  const { assignment, correction } = groupAttachments(attachments);

  return (
    <TouchableOpacity
      style={[
        styles.card,
        overdue && styles.cardOverdue,
      ]}
      onPress={() => onPress(homework)}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <View style={styles.subjectChip}>
          <Text style={styles.subjectChipText}>{homework.subject_name}</Text>
        </View>
        {overdue ? (
          <View style={styles.overdueChip}>
            <Text style={styles.overdueChipText}>Overdue</Text>
          </View>
        ) : (
          <View style={styles.dueChip}>
            <Ionicons name="calendar-outline" size={12} color={COLORS.textSecondary} />
            <Text style={styles.dueChipText}>{formatDateShort(homework.due_date)}</Text>
          </View>
        )}
      </View>

      <Text style={styles.cardTitle} numberOfLines={2}>
        {homework.title}
      </Text>

      <Text style={styles.cardDescription} numberOfLines={2}>
        {homework.description || "No description"}
      </Text>

      <View style={styles.cardFooter}>
        <View style={styles.cardFooterLeft}>
          <AttachmentCountChip attachments={attachments} />
          {assignment.length > 0 && (
            <View style={styles.fileChip}>
              <Text style={styles.fileChipText}>{assignment.length} file{assignment.length > 1 ? "s" : ""}</Text>
            </View>
          )}
          {correction.length > 0 && (
            <View style={[styles.fileChip, styles.correctionChip]}>
              <Text style={[styles.fileChipText, styles.correctionChipText]}>{correction.length} corrected</Text>
            </View>
          )}
        </View>
        {homework.teacher_name && (
          <View style={styles.teacherContainer}>
            <Ionicons name="school-outline" size={12} color={COLORS.textMuted} />
            <Text style={styles.teacherText} numberOfLines={1}>
              {homework.teacher_name}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

// ─── Main Component ──────────────────────────────────────
export default function StudentHomeWrokScreen({ navigation }) {
  const { userData } = useContext(AuthContext);
  const activeUser = userData;
  const hasCurrentSessionPayment = activeUser?.has_current_session_payment !== false;

  const [homework, setHomework] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  // Detail modal
  const [selectedHomework, setSelectedHomework] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // ─── Fetch Homework ──────────────────────────────────────
  const fetchHomework = useCallback(async () => {
    if (!activeUser?.school_id) {
      setLoading(false);
      return;
    }

    if (!hasCurrentSessionPayment) {
      setHomework([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.append("school_id", activeUser.school_id);
      params.append("student_view", "true");

      const response = await fetch(`${API_URL}/homework?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch homework");
      const data = await response.json();
      setHomework(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load homework");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [activeUser?.school_id, hasCurrentSessionPayment]);

  useEffect(() => {
    fetchHomework();
  }, [fetchHomework]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchHomework();
  };

  // ─── Open Detail ──────────────────────────────────────────
  const openDetail = async (hw) => {
    setDetailLoading(true);
    setSelectedHomework(null);
    try {
      const response = await fetch(`${API_URL}/homework/${hw.homework_id}`);
      if (!response.ok) throw new Error("Failed to fetch detail");
      const data = await response.json();
      setSelectedHomework(data);
    } catch (error) {
      // Fallback: use the card data
      setSelectedHomework(hw);
    } finally {
      setDetailLoading(false);
    }
  };

  // ─── Render Item ──────────────────────────────────────────
  const renderItem = ({ item }) => (
    <HomeworkCard homework={item} onPress={openDetail} />
  );

  // ─── Render ──────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.secondary} />
        <Text style={styles.loadingText}>Loading homework...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Header ──────────────────────────────────────────── */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity
              onPress={() => navigation.openDrawer()}
              style={styles.menuButton}
            >
              <Ionicons name="menu" size={28} color={COLORS.primary} />
            </TouchableOpacity>
            <View>
              <Text style={styles.headerTitle}>Homework</Text>
              <Text style={styles.headerSub}>
                Class {activeUser?.class_id}{activeUser?.section_id ? ` – ${activeUser.section_id}` : ""} · View assignments and corrected files from your Teachers
              </Text>
            </View>
          </View>
        </View>

        {/* ─── Payment Status Warning ────────────────────────── */}
        {!hasCurrentSessionPayment && (
          <View style={styles.warningContainer}>
            <Ionicons name="information-circle" size={20} color="#7A6400" />
            <Text style={styles.warningText}>
              Homework will appear here after the student pays a fee installment in the current session.
            </Text>
          </View>
        )}

        {/* ─── Error ──────────────────────────────────────────── */}
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* ─── Homework List ──────────────────────────────────── */}
        {homework.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="document-text-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>
              {hasCurrentSessionPayment ? "No homework assigned for your class yet." : "No current-session homework available."}
            </Text>
          </View>
        ) : (
          <FlatList
            data={homework}
            keyExtractor={(item) => String(item.homework_id)}
            renderItem={renderItem}
            numColumns={2}
            columnWrapperStyle={styles.gridRow}
            scrollEnabled={false}
            contentContainerStyle={styles.listContent}
          />
        )}
      </ScrollView>

      {/* ─── Detail Modal ────────────────────────────────────── */}
      <Modal
        visible={!!selectedHomework}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedHomework(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {detailLoading ? (
              <View style={styles.modalLoading}>
                <ActivityIndicator size="large" color={COLORS.secondary} />
              </View>
            ) : selectedHomework ? (
              <>
                {/* Modal Header */}
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle} numberOfLines={2}>
                    {selectedHomework.title}
                  </Text>
                  <TouchableOpacity
                    onPress={() => setSelectedHomework(null)}
                    style={styles.modalClose}
                  >
                    <Ionicons name="close" size={24} color={COLORS.textPrimary} />
                  </TouchableOpacity>
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                  {/* Chips */}
                  <View style={styles.modalChips}>
                    <View style={styles.modalChip}>
                      <Text style={styles.modalChipText}>{selectedHomework.subject_name}</Text>
                    </View>
                    <View
                      style={[
                        styles.modalChip,
                        isOverdue(selectedHomework.due_date)
                          ? styles.modalChipOverdue
                          : styles.modalChipDue,
                      ]}
                    >
                      <Text
                        style={[
                          styles.modalChipText,
                          isOverdue(selectedHomework.due_date)
                            ? styles.modalChipTextOverdue
                            : styles.modalChipTextDue,
                        ]}
                      >
                        Due: {formatDate(selectedHomework.due_date)}
                      </Text>
                    </View>
                    {selectedHomework.teacher_name && (
                      <View style={[styles.modalChip, styles.modalChipTeacher]}>
                        <Text style={styles.modalChipText}>{selectedHomework.teacher_name}</Text>
                      </View>
                    )}
                  </View>

                  {/* Description */}
                  {selectedHomework.description && (
                    <>
                      <Text style={styles.modalSectionLabel}>Instructions</Text>
                      <Text style={styles.modalDescription}>
                        {selectedHomework.description}
                      </Text>
                      <View style={styles.modalDivider} />
                    </>
                  )}

                  {/* Attachments */}
                  <Text style={styles.modalSectionLabel}>Files & Attachments</Text>
                  {selectedHomework.attachments && selectedHomework.attachments.length > 0 ? (
                    <View style={styles.modalAttachments}>
                      {selectedHomework.attachments.map((att, index) => (
                        <AttachmentItem key={att.attachment_id || index} attachment={att} />
                      ))}
                    </View>
                  ) : (
                    <Text style={styles.modalNoAttachments}>No attachments</Text>
                  )}
                </ScrollView>

                <TouchableOpacity
                  style={styles.modalCloseButton}
                  onPress={() => setSelectedHomework(null)}
                >
                  <Text style={styles.modalCloseButtonText}>Close</Text>
                </TouchableOpacity>
              </>
            ) : null}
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
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  menuButton: {
    marginRight: 12,
    padding: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  headerSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },

  // ─── Warning ──────────────────────────────────────────────
  warningContainer: {
    flexDirection: "row",
    backgroundColor: "#FEFCE8",
    borderWidth: 1,
    borderColor: "#FDE68A",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    gap: 8,
    alignItems: "flex-start",
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    color: "#92400E",
    lineHeight: 18,
  },

  // ─── Error ──────────────────────────────────────────────
  errorContainer: {
    backgroundColor: "#FEF2F2",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 14,
  },

  // ─── Empty State ──────────────────────────────────────────
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.textSecondary,
    marginTop: 8,
    textAlign: "center",
  },

  // ─── Grid ──────────────────────────────────────────────
  listContent: {
    paddingBottom: 8,
  },
  gridRow: {
    justifyContent: "space-between",
    gap: 12,
  },

  // ─── Card ──────────────────────────────────────────────
  card: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: "#000",
    shadowOpacity: 0.02,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
    marginBottom: 12,
    minWidth: (width - 48) / 2,
    maxWidth: (width - 48) / 2,
  },
  cardOverdue: {
    borderColor: "rgba(192,56,26,0.35)",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  subjectChip: {
    backgroundColor: COLORS.chipBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  subjectChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.chipText,
  },
  overdueChip: {
    backgroundColor: COLORS.overdueBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  overdueChipText: {
    fontSize: 10,
    fontWeight: "700",
    color: COLORS.overdueText,
  },
  dueChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "transparent",
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  dueChipText: {
    fontSize: 10,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: 4,
    lineHeight: 20,
  },
  cardDescription: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginBottom: 10,
    lineHeight: 18,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
  },
  cardFooterLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    flexWrap: "wrap",
  },
  attachmentChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    gap: 2,
  },
  attachmentChipText: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  fileChip: {
    backgroundColor: "transparent",
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  fileChipText: {
    fontSize: 10,
    fontWeight: "500",
    color: COLORS.textSecondary,
  },
  correctionChip: {
    borderColor: COLORS.success,
  },
  correctionChipText: {
    color: COLORS.success,
  },
  teacherContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  teacherText: {
    fontSize: 10,
    color: COLORS.textMuted,
    maxWidth: 70,
  },

  // ─── Modal ──────────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 32,
    maxHeight: "85%",
  },
  modalLoading: {
    paddingVertical: 40,
    alignItems: "center",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  modalTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginRight: 12,
  },
  modalClose: {
    padding: 4,
  },
  modalChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 14,
  },
  modalChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: COLORS.chipBg,
  },
  modalChipOverdue: {
    backgroundColor: COLORS.overdueBg,
  },
  modalChipDue: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modalChipTeacher: {
    backgroundColor: "#F1F5F9",
  },
  modalChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.chipText,
  },
  modalChipTextOverdue: {
    color: COLORS.overdueText,
  },
  modalChipTextDue: {
    color: COLORS.textSecondary,
  },
  modalSectionLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  modalDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 22,
    marginBottom: 12,
  },
  modalDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 12,
  },
  modalAttachments: {
    gap: 6,
    marginTop: 4,
  },
  attachmentItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  attachmentName: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textPrimary,
  },
  modalNoAttachments: {
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  modalCloseButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 16,
  },
  modalCloseButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
});
