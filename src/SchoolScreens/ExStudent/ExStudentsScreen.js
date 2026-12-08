// screens/ExStudentsScreen.js

import React, { useState, useEffect, useCallback } from "react";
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
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import {SafeAreaView} from "react-native-safe-area-context"
import {API_URL} from "@env"

const { width } = Dimensions.get("window");
const API_BASE = "http://10.254.24.169:5001"; // change to your IP
const PAGE_SIZE = 10;

// ─── Helpers ──────────────────────────────────────────────
const getInitials = (firstName, lastName) => {
  if (!firstName) return "?";
  return (firstName[0] + (lastName ? lastName[0] : "")).toUpperCase();
};

const formatSession = (startYear, endYear) => {
  if (!startYear || !endYear) return "—";
  return `${startYear}–${String(endYear).slice(-2)}`;
};

// ─── Main Component ──────────────────────────────────────
export default function ExStudentsScreen({ navigation, route }) {
  const schoolId = route.params?.schoolId || 3;

  // ─── State ──────────────────────────────────────────────
  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [allClasses, setAllClasses] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Reactivate modal
  const [reactivateModalVisible, setReactivateModalVisible] = useState(false);
  const [reactivateTarget, setReactivateTarget] = useState(null);
  const [reactivating, setReactivating] = useState(false);

  // Filter dropdown modal
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  // ─── Fetch ex-students ──────────────────────────────────
  const fetchStudents = useCallback(async (pg = page, searchTerm = search, cls = classFilter) => {
    setLoading(true);
    try {
      const url = `${API_URL}/students/ex-students?school_id=${schoolId}&page=${pg}&page_size=${PAGE_SIZE}&search=${encodeURIComponent(searchTerm)}&class_id=${cls}`;
      const response = await fetch(url);
      const data = await response.json();
      setStudents(data.data || []);
      setTotal(data.total || 0);
      setTotalPages(Math.ceil((data.total || 0) / PAGE_SIZE));
    } catch (error) {
      Alert.alert("Error", "Failed to load ex-students.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [schoolId, page, search, classFilter]);

  // ─── Fetch classes for filter ───────────────────────────
  const fetchClasses = useCallback(async () => {
    try {
      const url = `${API_URL}/students/ex-students?school_id=${schoolId}&page=1&page_size=1000`;
      const response = await fetch(url);
      const data = await response.json();
      const classes = [...new Set((data.data || []).map((s) => s.class_id).filter(Boolean))].sort();
      setAllClasses(classes);
    } catch (error) {
      console.error("Failed to fetch classes for filter:", error);
    }
  }, [schoolId]);

  useFocusEffect(
    useCallback(() => {
      fetchStudents();
      fetchClasses();
    }, [fetchStudents, fetchClasses])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchStudents();
  };

  // ─── Debounced search ────────────────────────────────────
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // ─── Refetch when page/search/class changes ─────────────
  useEffect(() => {
    fetchStudents(page, search, classFilter);
  }, [page, search, classFilter]);

  // ─── Actions ─────────────────────────────────────────────
  const handleView = (id) => {
    navigation.navigate("ViewStudent", { studentId: id });
  };

  const handleEdit = (id) => {
    navigation.navigate("EditStudent", { studentId: id });
  };

  const handleReactivate = (student) => {
    setReactivateTarget(student);
    setReactivateModalVisible(true);
  };

  const confirmReactivate = async () => {
    if (!reactivateTarget) return;
    setReactivating(true);
    try {
      const response = await fetch(`${API_URL}/students/${reactivateTarget.student_id}/reactivate`, {
        method: "PUT",
      });
      if (!response.ok) throw new Error("Reactivate failed");
      Alert.alert("Success", `${reactivateTarget.first_name} ${reactivateTarget.last_name} has been marked as active.`);
      setReactivateModalVisible(false);
      setReactivateTarget(null);
      fetchStudents();
    } catch (error) {
      Alert.alert("Error", "Failed to reactivate student.");
    } finally {
      setReactivating(false);
    }
  };

  // ─── Render Item ─────────────────────────────────────────
  const renderItem = ({ item }) => {
    const fullName = `${item.first_name || ""} ${item.last_name || ""}`.trim() || "Unknown";
    const sessionLabel = formatSession(item.start_year, item.end_year);

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitials(item.first_name, item.last_name)}</Text>
            </View>
          </View>
          <View style={styles.infoContainer}>
            <Text style={styles.name}>{fullName}</Text>
            <Text style={styles.admissionNo}>Adm: {item.admission_number || "N/A"}</Text>
          </View>
          {sessionLabel !== "—" && (
            <View style={styles.sessionChip}>
              <Text style={styles.sessionChipText}>{sessionLabel}</Text>
            </View>
          )}
        </View>

        <View style={styles.detailsRow}>
          {item.class_id && (
            <View style={styles.detailItem}>
              <Ionicons name="school-outline" size={14} color="#64748B" />
              <Text style={styles.detailText}>
                Class {item.class_id}{item.section_id ? ` – ${item.section_id}` : ""}
              </Text>
            </View>
          )}
          {item.phone_number && (
            <View style={styles.detailItem}>
              <Ionicons name="call-outline" size={14} color="#64748B" />
              <Text style={styles.detailText}>{item.phone_number}</Text>
            </View>
          )}
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.actionButton} onPress={() => handleView(item.student_id)}>
            <Ionicons name="eye-outline" size={18} color="#3A95AF" />
            <Text style={[styles.actionText, { color: "#3A95AF" }]}>View</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={() => handleEdit(item.student_id)}>
            <Ionicons name="create-outline" size={18} color="#1A4A3A" />
            <Text style={[styles.actionText, { color: "#1A4A3A" }]}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={() => handleReactivate(item)}>
            <Ionicons name="person-add-outline" size={18} color="#228B22" />
            <Text style={[styles.actionText, { color: "#228B22" }]}>Reactivate</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ─── Render ─────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading ex-students...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={26} color="#111827" />
        </TouchableOpacity>
        <View style={styles.headerIcon}>
          <Ionicons name="person-remove" size={22} color="#fff" />
        </View>
        <View>
          <Text style={styles.headerTitle}>Ex-Students</Text>
          <Text style={styles.headerSub}>Historical records of {total} inactive students</Text>
        </View>
      </View>

      {/* Search & Filter */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search ex-students..."
            value={searchInput}
            onChangeText={setSearchInput}
            placeholderTextColor="#9ca3af"
          />
        </View>
        <TouchableOpacity style={styles.filterButton} onPress={() => setFilterModalVisible(true)}>
          <Ionicons name="options" size={20} color="#0C1A22" />
          <Text style={styles.filterButtonText}>{classFilter || "Class"}</Text>
        </TouchableOpacity>
      </View>

      {/* List */}
      <FlatList
        data={students}
        keyExtractor={(item) => String(item.student_id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>Nothing here yet</Text>
            <Text style={styles.emptySub}>Try adjusting your search or filters.</Text>
          </View>
        }
      />

      {/* Pagination */}
      {totalPages > 1 && (
        <View style={styles.pagination}>
          <TouchableOpacity
            style={[styles.pageButton, page === 1 && styles.pageButtonDisabled]}
            onPress={() => setPage(page - 1)}
            disabled={page === 1}
          >
            <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
          </TouchableOpacity>
          <Text style={styles.pageText}>{page} / {totalPages}</Text>
          <TouchableOpacity
            style={[styles.pageButton, page === totalPages && styles.pageButtonDisabled]}
            onPress={() => setPage(page + 1)}
            disabled={page === totalPages}
          >
            <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
          </TouchableOpacity>
        </View>
      )}

      {/* ─── Filter Modal ──────────────────────────────────── */}
      <Modal visible={filterModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Filter by Class</Text>
            <TouchableOpacity
              style={[styles.modalItem, !classFilter && styles.modalItemActive]}
              onPress={() => {
                setClassFilter("");
                setPage(1);
                setFilterModalVisible(false);
              }}
            >
              <Text style={[styles.modalItemText, !classFilter && styles.modalItemTextActive]}>All Classes</Text>
              {!classFilter && <Ionicons name="checkmark" size={20} color="#0C1A22" />}
            </TouchableOpacity>
            {allClasses.map((cls) => (
              <TouchableOpacity
                key={cls}
                style={[styles.modalItem, classFilter === cls && styles.modalItemActive]}
                onPress={() => {
                  setClassFilter(cls);
                  setPage(1);
                  setFilterModalVisible(false);
                }}
              >
                <Text style={[styles.modalItemText, classFilter === cls && styles.modalItemTextActive]}>
                  Class {cls}
                </Text>
                {classFilter === cls && <Ionicons name="checkmark" size={20} color="#0C1A22" />}
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.modalCancel} onPress={() => setFilterModalVisible(false)}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ─── Reactivate Confirmation Modal ────────────────── */}
      <Modal visible={reactivateModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Mark as Active?</Text>
            <Text style={styles.modalMessage}>
              <Text style={{ fontWeight: "700" }}>{reactivateTarget?.first_name} {reactivateTarget?.last_name}</Text>
              {" "}will be moved back to the active students list in{" "}
              <Text style={{ fontWeight: "700" }}>
                Class {reactivateTarget?.class_id}{reactivateTarget?.section_id ? ` - ${reactivateTarget.section_id}` : ""}
              </Text>
              . Their leaving certificate will no longer be valid.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setReactivateModalVisible(false);
                  setReactivateTarget(null);
                }}
                disabled={reactivating}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.reactivateButton]}
                onPress={confirmReactivate}
                disabled={reactivating}
              >
                {reactivating ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.reactivateButtonText}>Mark as Active</Text>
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
    backgroundColor: "#f4f7fb",
  },
  center: {
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  backButton: {
    marginRight: 10,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#C0381A",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0C1A22",
  },
  headerSub: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    height: 40,
    marginRight: 8,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#111827",
  },
  filterButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    height: 40,
    gap: 4,
  },
  filterButtonText: {
    fontSize: 13,
    color: "#0C1A22",
    fontWeight: "500",
  },

  listContent: {
    padding: 16,
    paddingBottom: 80,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatarContainer: {
    marginRight: 10,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#C0381A",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  infoContainer: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
  },
  admissionNo: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  sessionChip: {
    backgroundColor: "rgba(192,56,26,0.10)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  sessionChipText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#C0381A",
  },

  detailsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 8,
    gap: 12,
  },
  detailItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  detailText: {
    fontSize: 12,
    color: "#64748B",
  },

  actionRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 10,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  actionText: {
    fontSize: 12,
    fontWeight: "600",
  },

  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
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

  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    gap: 16,
  },
  pageButton: {
    width: 36,
    height: 36,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
  },
  pageButtonDisabled: {
    borderColor: "#F1F5F9",
  },
  pageText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C1A22",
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
    padding: 24,
    width: width - 48,
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 12,
    textAlign: "center",
  },
  modalItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  modalItemActive: {
    backgroundColor: "rgba(0,0,0,0.02)",
  },
  modalItemText: {
    fontSize: 16,
    color: "#0C1A22",
  },
  modalItemTextActive: {
    fontWeight: "600",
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
  modalMessage: {
    fontSize: 15,
    color: "#475569",
    marginBottom: 20,
    lineHeight: 22,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
  },
  modalButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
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
  reactivateButton: {
    backgroundColor: "#228B22",
  },
  reactivateButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
});