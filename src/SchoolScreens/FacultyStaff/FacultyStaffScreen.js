import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  // SafeAreaView,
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
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import {API_URL} from "@env"

const { width } = Dimensions.get("window");
const API_BASE = "http://10.254.24.169:5001"; // change to your IP
const PAGE_SIZE = 10;

// ─── Helpers ──────────────────────────────────────────────
const getInitials = (name) => {
  if (!name) return "?";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return parts[0][0].toUpperCase();
};

const roleLabel = (role) => {
  if (role === "TEACHER") return "Assistant Teacher";
  return role?.replace(/_/g, " ") || "";
};

const roleColor = (role) => {
  const map = {
    ADMIN: { bg: "rgba(12,26,34,0.10)", text: "#0C1A22" },
    OFFICE_ADMIN: { bg: "rgba(25,118,210,0.12)", text: "#1976D2" },
    TEACHER: { bg: "rgba(91,184,212,0.15)", text: "#1B3A50" },
    CLERK: { bg: "rgba(26,74,58,0.12)", text: "#1A4A3A" },
    LIBRARIAN: { bg: "rgba(91,184,212,0.20)", text: "#3A95AF" },
  };
  return map[role] || { bg: "rgba(245,216,0,0.20)", text: "#7A6400" };
};

// ─── Main Component ──────────────────────────────────────
export default function FacultyStaffScreen({ navigation, route }) {
  const schoolId = route.params?.schoolId || null;

  // ─── State ──────────────────────────────────────────────
  const [staff, setStaff] = useState([]);
  const [filteredStaff, setFilteredStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modal states
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [staffToDelete, setStaffToDelete] = useState(null);
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [statusTarget, setStatusTarget] = useState(null);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [editForm, setEditForm] = useState({});

  // ─── Fetch Staff ─────────────────────────────────────────
  const fetchStaff = useCallback(async () => {
    setLoading(true);
    try {
      const url = schoolId ? `${API_URL}/staff?school_id=${schoolId}` : `${API_URL}/staff`;
      const response = await fetch(url);
      const data = await response.json();
      setStaff(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("Error", "Failed to load staff.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [schoolId]);

  useFocusEffect(
    useCallback(() => {
      fetchStaff();
    }, [fetchStaff])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchStaff();
  };

  // ─── Filter and Paginate ─────────────────────────────────
  useEffect(() => {
    let filtered = staff;
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      filtered = filtered.filter(
        (s) =>
          (s.full_name && s.full_name.toLowerCase().includes(q)) ||
          (s.username && s.username.toLowerCase().includes(q)) ||
          (s.email && s.email.toLowerCase().includes(q)) ||
          (s.role && s.role.toLowerCase().includes(q))
      );
    }
    const total = filtered.length;
    const pages = Math.ceil(total / PAGE_SIZE);
    setTotalPages(pages);
    if (page > pages) setPage(1);
    const start = (page - 1) * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    setFilteredStaff(filtered.slice(start, end));
  }, [staff, search, page]);

  // ─── Actions ─────────────────────────────────────────────
  const handleView = (id) => {
    // navigation.navigate("ViewStaff", { staffId: id });
    navigation.navigate("ViewStaff", { staffId: id, schoolId:schoolId });

  };

  const handleEdit = (staffMember) => {
    setEditingStaff(staffMember);
    setEditForm({
      full_name: staffMember.full_name || "",
      email: staffMember.email || "",
      phone_number: staffMember.phone_number || "",
      role: staffMember.role || "CLERK",
      gender: staffMember.gender || "",
      designation: staffMember.designation || "",
      qualification: staffMember.qualification || "",
      appointment_date: staffMember.appointment_date || "",
      current_address: staffMember.current_address || "",
      permanent_address: staffMember.permanent_address || "",
    });
    setEditModalVisible(true);
  };

  const handleToggleStatus = (staffMember) => {
    setStatusTarget(staffMember);
    setStatusModalVisible(true);
  };

  const confirmToggleStatus = async () => {
    if (!statusTarget) return;
    const newStatus = !statusTarget.is_active;
    try {
      const response = await fetch(`${API_URL}/staff/${statusTarget.user_id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_active: newStatus }),
      });
      if (!response.ok) throw new Error("Failed to toggle status");
      Alert.alert("Success", `Staff ${newStatus ? "unblocked" : "blocked"} successfully.`);
      setStatusModalVisible(false);
      setStatusTarget(null);
      fetchStaff();
    } catch (error) {
      Alert.alert("Error", "Failed to update status.");
    }
  };

  const handleDelete = (staffMember) => {
    setStaffToDelete(staffMember);
    setDeleteModalVisible(true);
  };

  const confirmDelete = async () => {
    if (!staffToDelete) return;
    try {
      const response = await fetch(`${API_URL}/staff/${staffToDelete.user_id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Delete failed");
      Alert.alert("Success", "Staff deleted.");
      setDeleteModalVisible(false);
      setStaffToDelete(null);
      fetchStaff();
    } catch (error) {
      Alert.alert("Error", "Failed to delete staff.");
    }
  };

  const saveEdit = async () => {
    if (!editingStaff) return;
    try {
      const response = await fetch(`${API_URL}/staff/${editingStaff.user_id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      if (!response.ok) throw new Error("Update failed");
      Alert.alert("Success", "Staff updated.");
      setEditModalVisible(false);
      setEditingStaff(null);
      fetchStaff();
    } catch (error) {
      Alert.alert("Error", "Failed to update staff.");
    }
  };

  // ─── Render Item ─────────────────────────────────────────
  const renderItem = ({ item }) => {
    const rc = roleColor(item.role);
    const isActive = item.is_active;

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitials(item.full_name)}</Text>
            </View>
          </View>
          <View style={styles.infoContainer}>
            <Text style={styles.name}>{item.full_name}</Text>
            <Text style={styles.username}>@{item.username || "N/A"}</Text>
            <Text style={styles.email}>{item.email}</Text>
          </View>
          <View style={styles.chipContainer}>
            <View style={[styles.roleChip, { backgroundColor: rc.bg }]}>
              <Text style={[styles.roleChipText, { color: rc.text }]}>{roleLabel(item.role)}</Text>
            </View>
            <View style={[styles.statusChip, { backgroundColor: isActive ? "rgba(26,74,58,0.12)" : "rgba(12,26,34,0.07)" }]}>
              <Text style={[styles.statusChipText, { color: isActive ? "#1A4A3A" : "#475569" }]}>
                {isActive ? "Active" : "Inactive"}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity style={styles.actionButton} onPress={() => handleView(item.user_id)}>
            <Ionicons name="eye-outline" size={18} color="#3A95AF" />
            <Text style={[styles.actionText, { color: "#3A95AF" }]}>View</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={() => handleEdit(item)}>
            <Ionicons name="create-outline" size={18} color="#1B3A50" />
            <Text style={[styles.actionText, { color: "#1B3A50" }]}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={() => handleToggleStatus(item)}>
            <Ionicons name={isActive ? "ban-outline" : "checkmark-circle-outline"} size={18} color={isActive ? "#C0381A" : "#1A4A3A"} />
            <Text style={[styles.actionText, { color: isActive ? "#C0381A" : "#1A4A3A" }]}>
              {isActive ? "Block" : "Unblock"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton} onPress={() => handleDelete(item)}>
            <Ionicons name="trash-outline" size={18} color="#C0381A" />
            <Text style={[styles.actionText, { color: "#C0381A" }]}>Delete</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ─── Main Render ─────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading staff...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </TouchableOpacity>
          <View style={styles.headerIcon}>
            <Ionicons name="people" size={22} color="#fff" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Staff Management</Text>
            <Text style={styles.headerSub}>{filteredStaff.length} records found</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate("AddStaff")}>
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search staff..."
          value={search}
          onChangeText={setSearch}
          placeholderTextColor="#9ca3af"
        />
      </View>

      {/* List */}
      <FlatList
        data={filteredStaff}
        keyExtractor={(item) => String(item.user_id)}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="people-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No staff found</Text>
            <Text style={styles.emptySub}>Try adjusting your search.</Text>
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

      {/* ─── Delete Confirmation Modal ────────────────────── */}
      <Modal visible={deleteModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Delete Staff</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to delete "{staffToDelete?.full_name}"? This cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => { setDeleteModalVisible(false); setStaffToDelete(null); }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.deleteButton]}
                onPress={confirmDelete}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Status Confirmation Modal ────────────────────── */}
      <Modal visible={statusModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>{statusTarget?.is_active ? "Block" : "Unblock"} Staff</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to {statusTarget?.is_active ? "block" : "unblock"} "{statusTarget?.full_name}"?
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => { setStatusModalVisible(false); setStatusTarget(null); }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, statusTarget?.is_active ? styles.blockButton : styles.unblockButton]}
                onPress={confirmToggleStatus}
              >
                <Text style={styles.deleteButtonText}>{statusTarget?.is_active ? "Block" : "Unblock"}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Edit Modal ────────────────────────────────────── */}
      <Modal visible={editModalVisible} transparent animationType="slide">
        <View style={styles.editModalOverlay}>
          <View style={styles.editModalContainer}>
            <Text style={styles.editModalTitle}>Edit Staff Member</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <TextInput
                style={styles.editInput}
                placeholder="Full Name"
                value={editForm.full_name}
                onChangeText={(v) => setEditForm({ ...editForm, full_name: v })}
              />
              <TextInput
                style={styles.editInput}
                placeholder="Email"
                value={editForm.email}
                onChangeText={(v) => setEditForm({ ...editForm, email: v })}
                keyboardType="email-address"
              />
              <TextInput
                style={styles.editInput}
                placeholder="Phone Number"
                value={editForm.phone_number}
                onChangeText={(v) => setEditForm({ ...editForm, phone_number: v })}
                keyboardType="phone-pad"
              />
              <TextInput
                style={styles.editInput}
                placeholder="Designation"
                value={editForm.designation}
                onChangeText={(v) => setEditForm({ ...editForm, designation: v })}
              />
              <TextInput
                style={styles.editInput}
                placeholder="Qualification"
                value={editForm.qualification}
                onChangeText={(v) => setEditForm({ ...editForm, qualification: v })}
              />
              <TextInput
                style={styles.editInput}
                placeholder="Gender"
                value={editForm.gender}
                onChangeText={(v) => setEditForm({ ...editForm, gender: v })}
              />
              <TextInput
                style={styles.editInput}
                placeholder="Appointment Date (YYYY-MM-DD)"
                value={editForm.appointment_date}
                onChangeText={(v) => setEditForm({ ...editForm, appointment_date: v })}
              />
              <TextInput
                style={[styles.editInput, styles.textArea]}
                placeholder="Current Address"
                value={editForm.current_address}
                onChangeText={(v) => setEditForm({ ...editForm, current_address: v })}
                multiline
                numberOfLines={3}
              />
              <TextInput
                style={[styles.editInput, styles.textArea]}
                placeholder="Permanent Address"
                value={editForm.permanent_address}
                onChangeText={(v) => setEditForm({ ...editForm, permanent_address: v })}
                multiline
                numberOfLines={3}
              />
            </ScrollView>
            <View style={styles.editModalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => { setEditModalVisible(false); setEditingStaff(null); }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={saveEdit}
              >
                <Text style={styles.saveButtonText}>Save</Text>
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
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  backButton: {
    marginRight: 10,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#0C1A22",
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
  addButton: {
    backgroundColor: "#0C1A22",
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },

  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 14,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    height: 44,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#111827",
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
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#5BB8D4",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 18,
  },
  infoContainer: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
  },
  username: {
    fontSize: 12,
    color: "#64748B",
    fontFamily: "monospace",
  },
  email: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  chipContainer: {
    alignItems: "flex-end",
    gap: 4,
  },
  roleChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  roleChipText: {
    fontSize: 10,
    fontWeight: "700",
  },
  statusChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  statusChipText: {
    fontSize: 10,
    fontWeight: "700",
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
  deleteButton: {
    backgroundColor: "#C0381A",
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  blockButton: {
    backgroundColor: "#C0381A",
  },
  unblockButton: {
    backgroundColor: "#1A4A3A",
  },

  // Edit Modal
  editModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  editModalContainer: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 32,
    maxHeight: "80%",
  },
  editModalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 16,
    textAlign: "center",
  },
  editInput: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 12,
    backgroundColor: "#F8FAFC",
    color: "#0C1A22",
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  editModalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 8,
  },
  saveButton: {
    backgroundColor: "#0C1A22",
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
});