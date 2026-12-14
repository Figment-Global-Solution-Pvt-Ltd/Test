// screens/InactiveStaffScreen.js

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
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import {API_URL } from "@env"

const { width } = Dimensions.get("window");
const PAGE_SIZE = 10;

// ─── Constants ──────────────────────────────────────────────
const ROLE_LABELS = {
  TEACHER: "Teacher",
  CLERK: "Clerk",
  ACCOUNTANT: "Accountant",
  LIBRARIAN: "Librarian",
  LAB_ASSISTANT: "Lab Assistant",
  OFFICE_ADMIN: "Office Administrator",
  HEAD_MASTER: "Head Master",
  HEAD_MINISTER: "Head Minister",
  VICE_PRINCIPAL: "Vice Principal",
  SUPERVISOR: "Supervisor",
  GUARD: "Security Guard",
  PEON: "Peon",
  ADMIN: "Principal",
};

const getRoleLabel = (role) => ROLE_LABELS[role] || role || "Staff";

const fmtDate = (dt) => {
  if (!dt) return "—";
  return new Date(dt).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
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

// ─── Main Component ──────────────────────────────────────
export default function InactiveStaffScreen({ navigation, route }) {
  const schoolId = route.params?.schoolId || 1;

  // ─── State ──────────────────────────────────────────────
  const [staff, setStaff] = useState([]);
  const [filteredStaff, setFilteredStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Reactivate modal
  const [reactivateModalVisible, setReactivateModalVisible] = useState(false);
  const [reactivateTarget, setReactivateTarget] = useState(null);
  const [reactivating, setReactivating] = useState(false);

  // Role filter modal
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  // ─── Fetch Staff ──────────────────────────────────────────
  const fetchStaff = useCallback(async () => {
    setLoading(true);
    try {
      const url = `${API_URL}/staff/inactive?school_id=${schoolId}`;
      const response = await fetch(url);
      const data = await response.json();
      setStaff(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("Error", "Failed to load inactive staff.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [schoolId]);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchStaff();
  };

  // ─── Filter & Paginate ────────────────────────────────────
  useEffect(() => {
    let filtered = staff;
    if (roleFilter) {
      filtered = filtered.filter((s) => s.role === roleFilter);
    }
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      filtered = filtered.filter(
        (s) =>
          (s.full_name || "").toLowerCase().includes(q) ||
          (s.designation || "").toLowerCase().includes(q) ||
          (s.email || "").toLowerCase().includes(q) ||
          getRoleLabel(s.role).toLowerCase().includes(q)
      );
    }
    setFilteredStaff(filtered);
    setTotalPages(Math.ceil(filtered.length / PAGE_SIZE));
    setPage(1);
  }, [search, roleFilter, staff]);

  const paginatedStaff = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    return filteredStaff.slice(start, end);
  }, [filteredStaff, page]);

  // ─── Reactivate ──────────────────────────────────────────
  const handleReactivate = (staffMember) => {
    setReactivateTarget(staffMember);
    setReactivateModalVisible(true);
  };

  const confirmReactivate = async () => {
    if (!reactivateTarget) return;
    setReactivating(true);
    try {
      const response = await fetch(`${API_URL}/staff/${reactivateTarget.user_id}/reactivate`, {
        method: "PUT",
      });
      if (!response.ok) throw new Error("Reactivate failed");
      Alert.alert("Success", `${reactivateTarget.full_name} has been reactivated.`);
      setReactivateModalVisible(false);
      setReactivateTarget(null);
      fetchStaff();
    } catch (error) {
      Alert.alert("Error", "Failed to reactivate staff.");
    } finally {
      setReactivating(false);
    }
  };

  // ─── View Profile ──────────────────────────────────────────
  const handleView = (userId) => {
    navigation.navigate("ViewStaff", { staffId: userId });
  };

  // ─── Render Item ──────────────────────────────────────────
  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(item.full_name)}</Text>
          </View>
        </View>
        <View style={styles.cardInfo}>
          <Text style={styles.name}>{item.full_name}</Text>
          <Text style={styles.role}>
            {getRoleLabel(item.role)}
            {item.designation ? ` · ${item.designation}` : ""}
          </Text>
        </View>
        <View style={styles.inactiveChip}>
          <Text style={styles.inactiveChipText}>Inactive</Text>
        </View>
      </View>

      <View style={styles.detailsRow}>
        {item.phone_number && (
          <View style={styles.detailItem}>
            <Ionicons name="call-outline" size={14} color="#64748B" />
            <Text style={styles.detailText}>{item.phone_number}</Text>
          </View>
        )}
        {item.appointment_date && (
          <View style={styles.detailItem}>
            <Ionicons name="calendar-outline" size={14} color="#64748B" />
            <Text style={styles.detailText}>Joined: {fmtDate(item.appointment_date)}</Text>
          </View>
        )}
      </View>

      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.actionButton} onPress={() => handleView(item.user_id)}>
          <Ionicons name="eye-outline" size={18} color="#3A95AF" />
          <Text style={[styles.actionText, { color: "#3A95AF" }]}>View</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={() => handleReactivate(item)}>
          <Ionicons name="person-add-outline" size={18} color="#228B22" />
          <Text style={[styles.actionText, { color: "#228B22" }]}>Reactivate</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  // ─── Render ──────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#C0381A" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading inactive staff...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* ─── Header ──────────────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={26} color="#111827" />
        </TouchableOpacity>
        <View style={styles.headerIcon}>
          <Ionicons name="person-remove" size={22} color="#fff" />
        </View>
        <View>
          <Text style={styles.headerTitle}>Inactive Staff</Text>
          <Text style={styles.headerSub}>
            {filteredStaff.length} inactive staff member{filteredStaff.length !== 1 ? "s" : ""}
          </Text>
        </View>
      </View>

      {/* ─── Search & Filter ─────────────────────────────────── */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search staff..."
            value={search}
            onChangeText={setSearch}
            placeholderTextColor="#9ca3af"
          />
        </View>
        <TouchableOpacity style={styles.filterButton} onPress={() => setFilterModalVisible(true)}>
          <Ionicons name="options" size={20} color="#0C1A22" />
          <Text style={styles.filterButtonText}>{roleFilter ? ROLE_LABELS[roleFilter] : "Role"}</Text>
        </TouchableOpacity>
      </View>

      {/* ─── List ────────────────────────────────────────────── */}
      <FlatList
        data={paginatedStaff}
        keyExtractor={(item) => String(item.user_id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No inactive staff</Text>
            <Text style={styles.emptySub}>Try adjusting your search or filters.</Text>
          </View>
        }
      />

      {/* ─── Pagination ──────────────────────────────────────── */}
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

      {/* ─── Reactivate Confirmation Modal ───────────────────── */}
      <Modal visible={reactivateModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Reactivate Staff Member?</Text>
            <Text style={styles.modalMessage}>
              <Text style={{ fontWeight: "700" }}>{reactivateTarget?.full_name}</Text>
              {" "}will be moved back to the active staff list and will be able to log in again.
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
                  <Text style={styles.reactivateButtonText}>Reactivate</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Role Filter Modal ───────────────────────────────── */}
      <Modal visible={filterModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Filter by Role</Text>
            <TouchableOpacity
              style={[styles.modalItem, !roleFilter && styles.modalItemActive]}
              onPress={() => {
                setRoleFilter("");
                setFilterModalVisible(false);
              }}
            >
              <Text style={[styles.modalItemText, !roleFilter && styles.modalItemTextActive]}>All Roles</Text>
              {!roleFilter && <Ionicons name="checkmark" size={20} color="#0C1A22" />}
            </TouchableOpacity>
            {Object.entries(ROLE_LABELS).map(([role, label]) => (
              <TouchableOpacity
                key={role}
                style={[styles.modalItem, roleFilter === role && styles.modalItemActive]}
                onPress={() => {
                  setRoleFilter(role);
                  setFilterModalVisible(false);
                }}
              >
                <Text style={[styles.modalItemText, roleFilter === role && styles.modalItemTextActive]}>
                  {label}
                </Text>
                {roleFilter === role && <Ionicons name="checkmark" size={20} color="#0C1A22" />}
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.modalCancel} onPress={() => setFilterModalVisible(false)}>
              <Text style={styles.modalCancelText}>Cancel</Text>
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
  center: {
    flex: 1,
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
  cardInfo: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
  },
  role: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  inactiveChip: {
    backgroundColor: "rgba(192,56,26,0.10)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  inactiveChipText: {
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

  // ── Modals ──────────────────────────────────────────────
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
    textAlign: "center",
    marginBottom: 8,
  },
  modalMessage: {
    fontSize: 15,
    color: "#475569",
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 22,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "center",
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
});