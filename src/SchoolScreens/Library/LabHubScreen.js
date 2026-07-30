// screens/LibraryHubScreen.js

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {API_URL } from "@env"
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// ─── Helpers ──────────────────────────────────────────────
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
export default function LibraryHubScreen({ navigation, route }) {
  const schoolId = route.params?.schoolId || null;
  const [userRole, setUserRole] = useState("ADMIN"); // For demo; replace with AuthContext
  const isAdmin = ["ADMIN"].includes(userRole);

  // ─── State ──────────────────────────────────────────────
  const [libraries, setLibraries] = useState([]);
  const [schools, setSchools] = useState([]);
  const [allLibrarians, setAllLibrarians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Add/Edit Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [editingLib, setEditingLib] = useState(null);
  const [form, setForm] = useState({ library_name: "", fine_per_day: "", school_ids: [] });
  const [saving, setSaving] = useState(false);

  // Assign Modal
  const [assignModalVisible, setAssignModalVisible] = useState(false);
  const [assignLib, setAssignLib] = useState(null);
  const [selectedLibrarianIds, setSelectedLibrarianIds] = useState([]);
  const [assigning, setAssigning] = useState(false);

  // Unassign Modal
  const [unassignTarget, setUnassignTarget] = useState(null);
  const [unassigning, setUnassigning] = useState(false);

  // Delete Modal
  const [deleteTarget, setDeleteTarget] = useState(null);

  // ─── Fetch Data ──────────────────────────────────────────
  const fetchLibraries = useCallback(async () => {
    setLoading(true);
    try {
      const url = schoolId
        ? `${API_URL}/library/all?school_id=${schoolId}`
        : `${API_URL}/library/all`;
      const response = await fetch(url);
      const data = await response.json();
      setLibraries(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("Error", "Failed to load libraries.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [schoolId]);

  const fetchSchools = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/schools`);
      const data = await response.json();
      setSchools(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch schools:", error);
    }
  }, []);

  const fetchLibrarians = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/staff/all/librarians`);
      const data = await response.json();
      setAllLibrarians(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch librarians:", error);
    }
  }, []);

  useEffect(() => {
    fetchLibraries();
    fetchSchools();
    if (isAdmin) fetchLibrarians();
  }, [fetchLibraries, fetchSchools, fetchLibrarians, isAdmin]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchLibraries();
    fetchSchools();
    if (isAdmin) fetchLibrarians();
  };

  // ─── Handlers ─────────────────────────────────────────────
  const openAddModal = () => {
    setEditingLib(null);
    setForm({
      library_name: "",
      fine_per_day: "",
      school_ids: schoolId ? [Number(schoolId)] : [],
    });
    setModalVisible(true);
  };

  const openEditModal = (lib) => {
    setEditingLib(lib);
    setForm({
      library_name: lib.library_name || "",
      fine_per_day: String(lib.fine_per_day || ""),
      school_ids: lib.school_ids || [],
    });
    setModalVisible(true);
  };

  const toggleSchool = (schoolId) => {
    setForm((prev) => ({
      ...prev,
      school_ids: prev.school_ids.includes(schoolId)
        ? prev.school_ids.filter((id) => id !== schoolId)
        : [...prev.school_ids, schoolId],
    }));
  };

  const handleSave = async () => {
    if (!form.library_name.trim()) {
      Alert.alert("Validation", "Library name is required.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        library_name: form.library_name.trim(),
        fine_per_day: parseFloat(form.fine_per_day) || 0,
        school_ids: form.school_ids,
      };
      const url = editingLib
        ? `${API_URL}/library/${editingLib.library_id}`
        : `${API_URL}/library/create`;
      const method = editingLib ? "PUT" : "POST";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Save failed");
      Alert.alert("Success", editingLib ? "Library updated." : "Library created.");
      setModalVisible(false);
      fetchLibraries();
    } catch (error) {
      Alert.alert("Error", "Failed to save library.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const response = await fetch(`${API_URL}/library/${deleteTarget.library_id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Delete failed");
      Alert.alert("Success", "Library deleted.");
      setDeleteTarget(null);
      fetchLibraries();
    } catch (error) {
      Alert.alert("Error", "Failed to delete library.");
    }
  };

  const openAssignModal = (lib) => {
    setAssignLib(lib);
    setSelectedLibrarianIds([]);
    setAssignModalVisible(true);
  };

  const toggleLibrarian = (userId) => {
    setSelectedLibrarianIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const handleAssign = async () => {
    if (selectedLibrarianIds.length === 0) {
      Alert.alert("Validation", "Select at least one librarian.");
      return;
    }
    setAssigning(true);
    try {
      for (const uid of selectedLibrarianIds) {
        const response = await fetch(`${API_URL}/library/${assignLib.library_id}/assign`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_id: uid }),
        });
        if (!response.ok) throw new Error("Assignment failed");
      }
      Alert.alert("Success", `${selectedLibrarianIds.length} librarian(s) assigned.`);
      setAssignModalVisible(false);
      fetchLibraries();
    } catch (error) {
      Alert.alert("Error", "Failed to assign librarian.");
    } finally {
      setAssigning(false);
    }
  };

  const handleUnassign = async () => {
    if (!unassignTarget) return;
    setUnassigning(true);
    try {
      const response = await fetch(`${API_URL}/library/${unassignTarget.library_id}/unassign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: unassignTarget.userId }),
      });
      if (!response.ok) throw new Error("Unassign failed");
      Alert.alert("Success", "Librarian unassigned.");
      setUnassignTarget(null);
      fetchLibraries();
    } catch (error) {
      Alert.alert("Error", "Failed to unassign librarian.");
    } finally {
      setUnassigning(false);
    }
  };

  // ─── Render Library Card ──────────────────────────────────
  const renderLibrary = ({ item: lib }) => {
    const assignedUsers = Array.isArray(lib.assigned_users) ? lib.assigned_users : [];
    const schoolNames = (lib.school_ids || [])
      .map((sid) => schools.find((s) => s.school_id === sid)?.name || `School ${sid}`)
      .join(", ");

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardIcon}>
            <Ionicons name="library" size={24} color="#0D1B4B" />
          </View>
          {isAdmin && (
            <View style={styles.cardActions}>
              <TouchableOpacity onPress={() => openEditModal(lib)}>
                <Ionicons name="create-outline" size={20} color="#64748B" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setDeleteTarget(lib)}>
                <Ionicons name="trash-outline" size={20} color="#ef4444" />
              </TouchableOpacity>
            </View>
          )}
        </View>

        <Text style={styles.libName}>{lib.library_name}</Text>

        <View style={styles.detailRow}>
          <Ionicons name="cash-outline" size={16} color="#64748B" />
          <Text style={styles.detailText}>
            Fine: <Text style={styles.detailBold}>₹{lib.fine_per_day}/day</Text>
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="school-outline" size={16} color="#64748B" />
          <Text style={styles.detailText} numberOfLines={1}>
            {schoolNames || "No schools linked"}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="person-outline" size={16} color="#64748B" />
          <View style={styles.librarianList}>
            {assignedUsers.length > 0 ? (
              assignedUsers.map((u) => (
                <View key={u.user_id} style={styles.librarianItem}>
                  <Text style={styles.librarianName}>{u.full_name}</Text>
                  {isAdmin && (
                    <TouchableOpacity
                      onPress={() =>
                        setUnassignTarget({
                          library_id: lib.library_id,
                          library_name: lib.library_name,
                          userId: u.user_id,
                          userName: u.full_name,
                        })
                      }
                    >
                      <Ionicons name="close-circle" size={16} color="#C0381A" />
                    </TouchableOpacity>
                  )}
                </View>
              ))
            ) : (
              <Text style={styles.noLibrarian}>No librarian assigned</Text>
            )}
          </View>
        </View>

        <View style={styles.cardFooter}>
          {isAdmin && (
            <TouchableOpacity style={styles.assignBtn} onPress={() => openAssignModal(lib)}>
              <Ionicons name="person-add" size={18} color="#1A4A3A" />
              <Text style={styles.assignBtnText}>Assign Librarian</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.enterBtn}
            // onPress={() =>
            //   navigation.navigate("LibraryDashboard", {
            //     libraryId: lib.library_id,
            //     schoolId: schoolId || lib.school_ids?.[0] || 1,
            //   })
            // }
            onPress={() =>
    navigation.navigate("LibraryDrawer", {
      libraryId: lib.library_id,
      schoolId: schoolId || lib.school_ids?.[0] || 1,
    })}
          >
            <Text style={styles.enterBtnText}>Enter Library</Text>
            <Ionicons name="chevron-forward" size={18} color="#0D1B4B" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ─── Render ──────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0D1B4B" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading libraries...</Text>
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
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Library Hub</Text>
            <Text style={styles.headerSub}>
              Manage your schools' libraries and their settings from one central location.
            </Text>
          </View>
          {isAdmin && (
            <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
              <Ionicons name="add" size={22} color="#fff" />
            </TouchableOpacity>
          )}
        </View>

        {/* ─── Library Cards ──────────────────────────────────── */}
        {libraries.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="library-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No libraries found</Text>
            {isAdmin && (
              <TouchableOpacity style={styles.emptyAddBtn} onPress={openAddModal}>
                <Text style={styles.emptyAddBtnText}>Create First Library</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <FlatList
            data={libraries}
            keyExtractor={(item) => String(item.library_id)}
            renderItem={renderLibrary}
            numColumns={width > 600 ? 2 : 1}
            columnWrapperStyle={width > 600 ? styles.gridWrapper : null}
            scrollEnabled={false}
            contentContainerStyle={styles.listContent}
          />
        )}
      </ScrollView>

      {/* ─── Add/Edit Modal ─────────────────────────────────── */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingLib ? "Edit Library" : "Add New Library"}
            </Text>
            <View style={styles.field}>
              <Text style={styles.label}>Library Name</Text>
              <TextInput
                style={styles.input}
                value={form.library_name}
                onChangeText={(v) => setForm({ ...form, library_name: v })}
                placeholder="Enter library name"
                placeholderTextColor="#94A3B8"
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>Fine Per Day (₹)</Text>
              <TextInput
                style={styles.input}
                value={form.fine_per_day}
                onChangeText={(v) => setForm({ ...form, fine_per_day: v })}
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor="#94A3B8"
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>Assigned Schools</Text>
              <View style={styles.schoolChips}>
                {schools.map((s) => {
                  const selected = form.school_ids.includes(s.school_id);
                  return (
                    <TouchableOpacity
                      key={s.school_id}
                      style={[styles.schoolChip, selected && styles.schoolChipSelected]}
                      onPress={() => toggleSchool(s.school_id)}
                    >
                      <Text style={[styles.schoolChipText, selected && styles.schoolChipTextSelected]}>
                        {s.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleSave} disabled={saving}>
                {saving ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveButtonText}>{editingLib ? "Update Library" : "Create Library"}</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Assign Modal ───────────────────────────────────── */}
      <Modal visible={assignModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.assignModalContent}>
            <Text style={styles.modalTitle}>Assign Librarian</Text>
            <Text style={styles.assignSub}>
              Assigning to: <Text style={styles.assignSubBold}>{assignLib?.library_name}</Text>
            </Text>
            {(() => {
              const alreadyAssigned = assignLib
                ? (Array.isArray(assignLib.assigned_users) ? assignLib.assigned_users.map((u) => u.user_id) : [])
                : [];
              const available = allLibrarians.filter((l) => !alreadyAssigned.includes(l.user_id));
              if (available.length === 0) {
                return (
                  <Text style={styles.noLibrarianWarning}>All librarians are already assigned to this library.</Text>
                );
              }
              return (
                <View style={styles.librarianListModal}>
                  {available.map((l) => {
                    const selected = selectedLibrarianIds.includes(l.user_id);
                    return (
                      <TouchableOpacity
                        key={l.user_id}
                        style={[styles.librarianItemModal, selected && styles.librarianItemModalSelected]}
                        onPress={() => toggleLibrarian(l.user_id)}
                      >
                        <View style={styles.librarianCheckbox}>
                          {selected && <Ionicons name="checkmark" size={14} color="#fff" />}
                        </View>
                        <View>
                          <Text style={styles.librarianNameModal}>{l.full_name}</Text>
                          <Text style={styles.librarianUsername}>@{l.username}</Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              );
            })()}
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setAssignModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.assignButton, selectedLibrarianIds.length === 0 && styles.assignButtonDisabled]}
                onPress={handleAssign}
                disabled={assigning || selectedLibrarianIds.length === 0}
              >
                {assigning ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.assignButtonText}>
                    Assign{selectedLibrarianIds.length > 1 ? ` (${selectedLibrarianIds.length})` : ""}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Unassign Confirmation Modal ───────────────────── */}
      <Modal visible={!!unassignTarget} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.confirmModal}>
            <Text style={styles.confirmTitle}>Unassign librarian?</Text>
            <Text style={styles.confirmMessage}>
              Remove <Text style={{ fontWeight: "700" }}>{unassignTarget?.userName}</Text> from{" "}
              <Text style={{ fontWeight: "700" }}>{unassignTarget?.library_name}</Text>? They will no longer manage this library.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setUnassignTarget(null)} disabled={unassigning}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.deleteButton]} onPress={handleUnassign} disabled={unassigning}>
                {unassigning ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.deleteButtonText}>Unassign</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Delete Confirmation Modal ──────────────────────── */}
      <Modal visible={!!deleteTarget} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.confirmModal}>
            <Text style={styles.confirmTitle}>Delete Library</Text>
            <Text style={styles.confirmMessage}>
              Delete "{deleteTarget?.library_name}"? All books and data will also be deleted. This cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setDeleteTarget(null)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.deleteButton]} onPress={handleDelete}>
                <Text style={styles.deleteButtonText}>Delete</Text>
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
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  backButton: {
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#0C1A22",
  },
  headerSub: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },
  addButton: {
    backgroundColor: "#0D1B4B",
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: "auto",
  },

  listContent: {
    paddingBottom: 16,
  },
  gridWrapper: {
    justifyContent: "space-between",
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.05)",
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
    width: width > 600 ? (width - 48) / 2 : width - 32,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "rgba(13,27,75,0.05)",
    justifyContent: "center",
    alignItems: "center",
  },
  cardActions: {
    flexDirection: "row",
    gap: 8,
  },
  libName: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0C1A22",
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 6,
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: "#64748B",
    flex: 1,
  },
  detailBold: {
    fontWeight: "700",
    color: "#0C1A22",
  },
  librarianList: {
    flex: 1,
  },
  librarianItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  librarianName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0C1A22",
  },
  noLibrarian: {
    fontSize: 13,
    color: "#64748B",
  },

  cardFooter: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.05)",
    paddingTop: 12,
    gap: 8,
  },
  assignBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#1A4A3A",
    borderRadius: 10,
    paddingVertical: 8,
    gap: 4,
  },
  assignBtnText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1A4A3A",
  },
  enterBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#0D1B4B",
    borderRadius: 10,
    paddingVertical: 8,
    gap: 4,
  },
  enterBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0D1B4B",
  },

  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    marginTop: 12,
  },
  emptyAddBtn: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: "#0D1B4B",
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
  },
  emptyAddBtnText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0D1B4B",
  },

  // ── Modals ──────────────────────────────────────────────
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
    padding: 24,
    width: width - 32,
    maxWidth: 500,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    textAlign: "center",
    marginBottom: 16,
  },
  field: {
    marginBottom: 14,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: "#fff",
    color: "#0C1A22",
  },
  schoolChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  schoolChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    backgroundColor: "#fff",
  },
  schoolChipSelected: {
    backgroundColor: "#0D1B4B",
    borderColor: "#0D1B4B",
  },
  schoolChipText: {
    fontSize: 13,
    color: "#0C1A22",
  },
  schoolChipTextSelected: {
    color: "#fff",
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 12,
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
    color: "#475569",
    fontWeight: "600",
  },
  saveButton: {
    backgroundColor: "#0D1B4B",
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  deleteButton: {
    backgroundColor: "#C0381A",
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "600",
  },

  // Assign modal
  assignModalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: width - 32,
    maxWidth: 400,
  },
  assignSub: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 12,
  },
  assignSubBold: {
    fontWeight: "700",
    color: "#0C1A22",
  },
  librarianListModal: {
    maxHeight: 200,
  },
  librarianItemModal: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    gap: 10,
  },
  librarianItemModalSelected: {
    backgroundColor: "rgba(13,27,75,0.04)",
  },
  librarianCheckbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#CBD5E1",
    justifyContent: "center",
    alignItems: "center",
  },
  librarianNameModal: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0C1A22",
  },
  librarianUsername: {
    fontSize: 12,
    color: "#64748B",
  },
  assignButton: {
    backgroundColor: "#1A4A3A",
  },
  assignButtonDisabled: {
    opacity: 0.5,
  },
  assignButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  noLibrarianWarning: {
    fontSize: 14,
    color: "#C0381A",
    marginBottom: 12,
  },

  // Confirm modal
  confirmModal: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: width - 48,
    maxWidth: 400,
    alignItems: "center",
  },
  confirmTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 8,
  },
  confirmMessage: {
    fontSize: 14,
    color: "#475569",
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 22,
  },
});


// ================



// // screens/LibraryHubScreen.js

// import React, { useState, useEffect, useCallback, useContext } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   FlatList,
//   TouchableOpacity,
//   Modal,
//   TextInput,
//   Alert,
//   ActivityIndicator,
//   RefreshControl,
//   ScrollView,
//   Dimensions,
//   StatusBar,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { AuthContext } from "../../context/AuthContext";
// import { API_URL } from "@env";
// import { SafeAreaView } from "react-native-safe-area-context";
// const { width } = Dimensions.get("window");

// // ─── Helper ──────────────────────────────────────────────
// const getInitials = (name) => {
//   if (!name) return "?";
//   return name
//     .split(" ")
//     .map((n) => n[0])
//     .join("")
//     .toUpperCase()
//     .slice(0, 2);
// };

// // ─── Main Component ──────────────────────────────────────
// export default function LibraryHubScreen({ navigation, route }) {
//   const { userData } = useContext(AuthContext);
//   const schoolId = route.params?.schoolId || null;
//   // console.log(schoolId)
  
//   // Role-based permissions
//   const userRole = userData?.role || "ADMIN";
//   const isAdmin = ["ADMIN", "CLERK", "OFFICE_ADMIN", "HEAD_MASTER"].includes(userRole);
//   const canAdd = isAdmin;
//   const canEdit = isAdmin;
//   const canDelete = isAdmin;

//   // ─── State ──────────────────────────────────────────────
//   const [libraries, setLibraries] = useState([]);
//   const [schools, setSchools] = useState([]);
//   const [allLibrarians, setAllLibrarians] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);

//   // Add/Edit Modal
//   const [modalVisible, setModalVisible] = useState(false);
//   const [editingLib, setEditingLib] = useState(null);
//   const [form, setForm] = useState({ library_name: "", fine_per_day: "", school_ids: [] });
//   const [saving, setSaving] = useState(false);

//   // Assign Modal
//   const [assignModalVisible, setAssignModalVisible] = useState(false);
//   const [assignLib, setAssignLib] = useState(null);
//   const [selectedLibrarianIds, setSelectedLibrarianIds] = useState([]);
//   const [assigning, setAssigning] = useState(false);

//   // Unassign Modal
//   const [unassignTarget, setUnassignTarget] = useState(null);
//   const [unassigning, setUnassigning] = useState(false);

//   // Delete Modal
//   const [deleteTarget, setDeleteTarget] = useState(null);
//   const [deleting, setDeleting] = useState(false);

//   // ─── Fetch Data ──────────────────────────────────────────
//   const fetchLibraries = useCallback(async () => {
//     setLoading(true);
//     try {
//       const params = new URLSearchParams();
//       if (schoolId) params.append("school_id", schoolId);
//       const url = `${API_URL}/library/all${params.toString() ? `?${params.toString()}` : ''}`;
//       const response = await fetch(url);
//       if (!response.ok) throw new Error("Failed to fetch");
//       const data = await response.json();
//       setLibraries(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load libraries.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [schoolId]);

//   const fetchSchools = useCallback(async () => {
//     try {
//       const response = await fetch(`${API_URL}/schools`);
//       const data = await response.json();
//       setSchools(Array.isArray(data) ? data : []);
//     } catch (error) {
//       console.error("Failed to fetch schools:", error);
//     }
//   }, []);

//   const fetchLibrarians = useCallback(async () => {
//     try {
//       const response = await fetch(`${API_URL}/staff/all/librarians`);
//       const data = await response.json();
//       setAllLibrarians(Array.isArray(data) ? data : []);
//     } catch (error) {
//       console.error("Failed to fetch librarians:", error);
//     }
//   }, []);

//   useEffect(() => {
//     fetchLibraries();
//     fetchSchools();
//     if (isAdmin) fetchLibrarians();
//   }, [fetchLibraries, fetchSchools, fetchLibrarians, isAdmin]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchLibraries();
//     fetchSchools();
//     if (isAdmin) fetchLibrarians();
//   };

//   // ─── Handlers ─────────────────────────────────────────────
//   const openAddModal = () => {
//     setEditingLib(null);
//     setForm({
//       library_name: "",
//       fine_per_day: "",
//       school_ids: schoolId ? [Number(schoolId)] : [],
//     });
//     setModalVisible(true);
//   };

//   const openEditModal = (lib) => {
//     setEditingLib(lib);
//     setForm({
//       library_name: lib.library_name || "",
//       fine_per_day: String(lib.fine_per_day || ""),
//       school_ids: lib.school_ids || [],
//     });
//     setModalVisible(true);
//   };

//   const toggleSchool = (schoolId) => {
//     setForm((prev) => ({
//       ...prev,
//       school_ids: prev.school_ids.includes(schoolId)
//         ? prev.school_ids.filter((id) => id !== schoolId)
//         : [...prev.school_ids, schoolId],
//     }));
//   };

//   const handleSave = async () => {
//     if (!form.library_name.trim()) {
//       Alert.alert("Validation", "Library name is required.");
//       return;
//     }
//     if (form.school_ids.length === 0) {
//       Alert.alert("Validation", "Select at least one school.");
//       return;
//     }
//     setSaving(true);
//     try {
//       const payload = {
//         library_name: form.library_name.trim(),
//         fine_per_day: parseFloat(form.fine_per_day) || 0,
//         school_ids: form.school_ids,
//       };
      
//       let url, method;
//       if (editingLib) {
//         url = `${API_URL}/library/${editingLib.library_id}`;
//         method = "PUT";
//       } else {
//         url = `${API_URL}/library/create`;
//         method = "POST";
//       }
      
//       const response = await fetch(url, {
//         method,
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Save failed");
//       Alert.alert("Success", editingLib ? "Library updated successfully." : "Library created successfully.");
//       setModalVisible(false);
//       fetchLibraries();
//     } catch (error) {
//       Alert.alert("Error", "Failed to save library.");
//     } finally {
//       setSaving(false);
//     }
//   };

//   const handleDelete = async () => {
//     if (!deleteTarget) return;
//     setDeleting(true);
//     try {
//       const response = await fetch(`${API_URL}/library/${deleteTarget.library_id}`, {
//         method: "DELETE",
//       });
//       if (!response.ok) throw new Error("Delete failed");
//       Alert.alert("Success", "Library deleted successfully.");
//       setDeleteTarget(null);
//       fetchLibraries();
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete library.");
//     } finally {
//       setDeleting(false);
//     }
//   };

//   const openAssignModal = (lib) => {
//     setAssignLib(lib);
//     setSelectedLibrarianIds([]);
//     setAssignModalVisible(true);
//   };

//   const toggleLibrarian = (userId) => {
//     setSelectedLibrarianIds((prev) =>
//       prev.includes(userId)
//         ? prev.filter((id) => id !== userId)
//         : [...prev, userId]
//     );
//   };

//   const handleAssign = async () => {
//     if (selectedLibrarianIds.length === 0) {
//       Alert.alert("Validation", "Select at least one librarian.");
//       return;
//     }
//     setAssigning(true);
//     try {
//       for (const uid of selectedLibrarianIds) {
//         const response = await fetch(`${API_URL}/library/${assignLib.library_id}/assign`, {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({ user_id: uid }),
//         });
//         if (!response.ok) throw new Error("Assignment failed");
//       }
//       Alert.alert("Success", `${selectedLibrarianIds.length} librarian(s) assigned successfully.`);
//       setAssignModalVisible(false);
//       fetchLibraries();
//     } catch (error) {
//       Alert.alert("Error", "Failed to assign librarian.");
//     } finally {
//       setAssigning(false);
//     }
//   };

//   const handleUnassign = async () => {
//     if (!unassignTarget) return;
//     setUnassigning(true);
//     try {
//       const response = await fetch(`${API_URL}/library/${unassignTarget.library_id}/unassign`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ user_id: unassignTarget.userId }),
//       });
//       if (!response.ok) throw new Error("Unassign failed");
//       Alert.alert("Success", "Librarian unassigned successfully.");
//       setUnassignTarget(null);
//       fetchLibraries();
//     } catch (error) {
//       Alert.alert("Error", "Failed to unassign librarian.");
//     } finally {
//       setUnassigning(false);
//     }
//   };

//   const navigateToLab = (lib) => {
//     const effectiveSchoolId = schoolId || lib.school_ids?.[0] || 1;
//     if (["ADMIN", "OFFICE_ADMIN", "HEAD_MASTER"].includes(userRole)) {
//       // Navigate to library dashboard with booking management
//       navigation.navigate("LibraryDashboard", {
//         libraryId: lib.library_id,
//         schoolId: effectiveSchoolId,
//       });
//     } else {
//       navigation.navigate("LibraryDashboard", {
//         libraryId: lib.library_id,
//         schoolId: effectiveSchoolId,
//       });
//     }
//   };

//   // ─── Render Library Card ──────────────────────────────────
//   const renderLibrary = ({ item: lib }) => {
//     const assignedUsers = Array.isArray(lib.assigned_users) ? lib.assigned_users : [];
//     const labSchoolIds = Array.isArray(lib.school_ids) ? lib.school_ids : (lib.school_id ? [lib.school_id] : []);
//     const schoolNames = labSchoolIds
//       .map((sid) => schools.find((s) => s.school_id === sid)?.name || `School ${sid}`)
//       .join(", ");

//     return (
//       <View style={styles.card}>
//         <View style={styles.cardHeader}>
//           <View style={styles.cardIcon}>
//             <Ionicons name="library" size={24} color="#0D1B4B" />
//           </View>
//           {canEdit && (
//             <View style={styles.cardActions}>
//               <TouchableOpacity onPress={() => openEditModal(lib)} style={styles.actionBtn}>
//                 <Ionicons name="create-outline" size={20} color="#64748B" />
//               </TouchableOpacity>
//               {canDelete && (
//                 <TouchableOpacity onPress={() => setDeleteTarget(lib)} style={styles.actionBtn}>
//                   <Ionicons name="trash-outline" size={20} color="#ef4444" />
//                 </TouchableOpacity>
//               )}
//             </View>
//           )}
//         </View>

//         <Text style={styles.libName}>{lib.library_name}</Text>

//         {labSchoolIds.length > 0 && (
//           <View style={styles.detailRow}>
//             <Ionicons name="school-outline" size={16} color="#64748B" />
//             <Text style={styles.detailText} numberOfLines={1}>
//               {schoolNames || "No schools linked"}
//             </Text>
//           </View>
//         )}

//         <View style={styles.detailRow}>
//           <Ionicons name="cash-outline" size={16} color="#64748B" />
//           <Text style={styles.detailText}>
//             Fine: <Text style={styles.detailBold}>₹{lib.fine_per_day || 0}/day</Text>
//           </Text>
//         </View>

//         <View style={styles.detailRow}>
//           <Ionicons name="book-outline" size={16} color="#64748B" />
//           <Text style={styles.detailText}>
//             <Text style={styles.detailBold}>{lib.book_count || 0}</Text> book{lib.book_count !== 1 ? "s" : ""} in stock
//           </Text>
//         </View>

//         <View style={styles.detailRow}>
//           <Ionicons name="person-outline" size={16} color="#64748B" />
//           <View style={styles.librarianList}>
//             {assignedUsers.length > 0 ? (
//               assignedUsers.map((u) => (
//                 <View key={u.user_id} style={styles.librarianItem}>
//                   <Text style={styles.librarianName}>{u.full_name}</Text>
//                   {isAdmin && (
//                     <TouchableOpacity
//                       onPress={() =>
//                         setUnassignTarget({
//                           library_id: lib.library_id,
//                           library_name: lib.library_name,
//                           userId: u.user_id,
//                           userName: u.full_name,
//                         })
//                       }
//                     >
//                       <Ionicons name="close-circle" size={16} color="#C0381A" />
//                     </TouchableOpacity>
//                   )}
//                 </View>
//               ))
//             ) : (
//               <Text style={styles.noLibrarian}>No librarian assigned</Text>
//             )}
//           </View>
//         </View>

//         <View style={styles.cardFooter}>
//           {isAdmin && (
//             <TouchableOpacity style={styles.assignBtn} onPress={() => openAssignModal(lib)}>
//               <Ionicons name="person-add" size={18} color="#1A4A3A" />
//               <Text style={styles.assignBtnText}>Assign Librarian</Text>
//             </TouchableOpacity>
//           )}
//           <TouchableOpacity
//             style={styles.enterBtn}
//             onPress={() => navigateToLab(lib)}
//           >
//             <Text style={styles.enterBtnText}>Enter Library</Text>
//             <Ionicons name="chevron-forward" size={18} color="#0D1B4B" />
//           </TouchableOpacity>
//         </View>
//       </View>
//     );
//   };

//   // ─── Render ──────────────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0D1B4B" />
//         <Text style={styles.loadingText}>Loading libraries...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />

//       <ScrollView
//         contentContainerStyle={styles.scrollContent}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         showsVerticalScrollIndicator={false}
//       >
//         {/* ─── Header ──────────────────────────────────────────── */}
//         <View style={styles.header}>
//           <View style={styles.headerLeft}>
//             <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//               <Ionicons name="arrow-back" size={26} color="#111827" />
//             </TouchableOpacity>
//             <View style={styles.headerText}>
//               <Text style={styles.headerTitle}>Library Hub</Text>
//               <Text style={styles.headerSub}>
//                 Manage your school's libraries and their book inventory.
//               </Text>
//             </View>
//           </View>
//           {canAdd && (
//             <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
//               <Ionicons name="add" size={22} color="#fff" />
//               <Text style={styles.addButtonText}>Add Library</Text>
//             </TouchableOpacity>
//           )}
//         </View>

//         {/* ─── Library Cards ──────────────────────────────────── */}
//         {libraries.length === 0 ? (
//           <View style={styles.emptyState}>
//             <Ionicons name="library-outline" size={48} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No libraries found</Text>
//             {canAdd && (
//               <TouchableOpacity style={styles.emptyAddBtn} onPress={openAddModal}>
//                 <Text style={styles.emptyAddBtnText}>Create First Library</Text>
//               </TouchableOpacity>
//             )}
//           </View>
//         ) : (
//           <View style={styles.grid}>
//             {libraries.map((lib) => (
//               <View key={lib.library_id} style={styles.gridItem}>
//                 {renderLibrary({ item: lib })}
//               </View>
//             ))}
//           </View>
//         )}
//       </ScrollView>

//       {/* ─── Add/Edit Modal ─────────────────────────────────── */}
//       <Modal visible={modalVisible} transparent animationType="slide">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>
//               {editingLib ? "Edit Library" : "Add New Library"}
//             </Text>
//             <ScrollView showsVerticalScrollIndicator={false}>
//               <View style={styles.field}>
//                 <Text style={styles.label}>Library Name *</Text>
//                 <TextInput
//                   style={styles.input}
//                   value={form.library_name}
//                   onChangeText={(v) => setForm({ ...form, library_name: v })}
//                   placeholder="Enter library name"
//                   placeholderTextColor="#94A3B8"
//                 />
//               </View>

//               <View style={styles.field}>
//                 <Text style={styles.label}>Fine Per Day (₹)</Text>
//                 <TextInput
//                   style={styles.input}
//                   value={form.fine_per_day}
//                   onChangeText={(v) => setForm({ ...form, fine_per_day: v })}
//                   keyboardType="numeric"
//                   placeholder="0"
//                   placeholderTextColor="#94A3B8"
//                 />
//               </View>

//               <View style={styles.field}>
//                 <Text style={styles.label}>Schools *</Text>
//                 <View style={styles.schoolChips}>
//                   {schools.map((s) => {
//                     const selected = form.school_ids.includes(s.school_id);
//                     return (
//                       <TouchableOpacity
//                         key={s.school_id}
//                         style={[styles.schoolChip, selected && styles.schoolChipSelected]}
//                         onPress={() => toggleSchool(s.school_id)}
//                       >
//                         <Text style={[styles.schoolChipText, selected && styles.schoolChipTextSelected]}>
//                           {s.name}
//                         </Text>
//                         {selected && (
//                           <Ionicons name="checkmark" size={14} color="#fff" style={styles.chipCheck} />
//                         )}
//                       </TouchableOpacity>
//                     );
//                   })}
//                 </View>
//               </View>
//             </ScrollView>

//             <View style={styles.modalActions}>
//               <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setModalVisible(false)}>
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleSave} disabled={saving}>
//                 {saving ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveButtonText}>{editingLib ? "Update Library" : "Create Library"}</Text>}
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Assign Modal ───────────────────────────────────── */}
//       <Modal visible={assignModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.assignModalContent}>
//             <Text style={styles.modalTitle}>Assign Librarian</Text>
//             <Text style={styles.assignSub}>
//               Assigning to: <Text style={styles.assignSubBold}>{assignLib?.library_name}</Text>
//             </Text>
//             {(() => {
//               const alreadyAssigned = assignLib
//                 ? (Array.isArray(assignLib.assigned_users) ? assignLib.assigned_users.map((u) => u.user_id) : [])
//                 : [];
//               const available = allLibrarians.filter((l) => !alreadyAssigned.includes(l.user_id));
//               if (available.length === 0) {
//                 return (
//                   <Text style={styles.noLibrarianWarning}>
//                     No available librarians. All are already assigned to this library, or none exist yet.
//                   </Text>
//                 );
//               }
//               return (
//                 <ScrollView style={styles.librarianListModal} showsVerticalScrollIndicator={true}>
//                   {available.map((l) => {
//                     const selected = selectedLibrarianIds.includes(l.user_id);
//                     return (
//                       <TouchableOpacity
//                         key={l.user_id}
//                         style={[styles.librarianItemModal, selected && styles.librarianItemModalSelected]}
//                         onPress={() => toggleLibrarian(l.user_id)}
//                       >
//                         <View style={[styles.librarianCheckbox, selected && styles.librarianCheckboxSelected]}>
//                           {selected && <Ionicons name="checkmark" size={14} color="#fff" />}
//                         </View>
//                         <View>
//                           <Text style={styles.librarianNameModal}>{l.full_name}</Text>
//                           <Text style={styles.librarianUsername}>@{l.username}</Text>
//                         </View>
//                       </TouchableOpacity>
//                     );
//                   })}
//                 </ScrollView>
//               );
//             })()}
//             <View style={styles.modalActions}>
//               <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setAssignModalVisible(false)}>
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.assignButton, selectedLibrarianIds.length === 0 && styles.assignButtonDisabled]}
//                 onPress={handleAssign}
//                 disabled={assigning || selectedLibrarianIds.length === 0}
//               >
//                 {assigning ? (
//                   <ActivityIndicator size="small" color="#fff" />
//                 ) : (
//                   <Text style={styles.assignButtonText}>
//                     Assign{selectedLibrarianIds.length > 1 ? ` (${selectedLibrarianIds.length})` : ""}
//                   </Text>
//                 )}
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Unassign Confirmation Modal ───────────────────── */}
//       <Modal visible={!!unassignTarget} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.confirmModal}>
//             <Text style={styles.confirmTitle}>Unassign Librarian</Text>
//             <Text style={styles.confirmMessage}>
//               Remove <Text style={{ fontWeight: "700" }}>{unassignTarget?.userName}</Text> from{' '}
//               <Text style={{ fontWeight: "700" }}>{unassignTarget?.library_name}</Text>?
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setUnassignTarget(null)} disabled={unassigning}>
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={[styles.modalButton, styles.deleteButton]} onPress={handleUnassign} disabled={unassigning}>
//                 {unassigning ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.deleteButtonText}>Unassign</Text>}
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Delete Confirmation Modal ──────────────────────── */}
//       <Modal visible={!!deleteTarget} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.confirmModal}>
//             <Text style={styles.confirmTitle}>Delete Library</Text>
//             <Text style={styles.confirmMessage}>
//               Delete "{deleteTarget?.library_name}"? All books and data will also be deleted. This cannot be undone.
//             </Text>
//             <View style={styles.modalActions}>
//               <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setDeleteTarget(null)} disabled={deleting}>
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={[styles.modalButton, styles.deleteButton]} onPress={handleDelete} disabled={deleting}>
//                 {deleting ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.deleteButtonText}>Delete</Text>}
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </SafeAreaView>
//   );
// }

// // ─── Styles ──────────────────────────────────────────────
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#f4f7fb",
//   },
//   center: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     paddingHorizontal: 20,
//   },
//   loadingText: {
//     marginTop: 16,
//     color: "#6b7280",
//     fontSize: 14,
//   },
//   scrollContent: {
//     padding: 16,
//     paddingBottom: 40,
//   },

//   // ─── Header ──────────────────────────────────────────────
//   header: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 16,
//     flexWrap: "wrap",
//   },
//   headerLeft: {
//     flexDirection: "row",
//     alignItems: "center",
//     flex: 1,
//   },
//   backButton: {
//     marginRight: 12,
//   },
//   headerText: {
//     flex: 1,
//   },
//   headerTitle: {
//     fontSize: 22,
//     fontWeight: "900",
//     color: "#0C1A22",
//   },
//   headerSub: {
//     fontSize: 13,
//     color: "#64748B",
//     marginTop: 2,
//   },
//   addButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#0D1B4B",
//     paddingHorizontal: 14,
//     paddingVertical: 8,
//     borderRadius: 10,
//     gap: 4,
//   },
//   addButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//     fontSize: 13,
//   },

//   // ─── Grid ──────────────────────────────────────────────────
//   grid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     justifyContent: "space-between",
//   },
//   gridItem: {
//     width: width > 600 ? (width - 48) / 2 : width - 32,
//   },

//   // ─── Card ──────────────────────────────────────────────────
//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 16,
//     marginBottom: 16,
//     borderWidth: 1,
//     borderColor: "rgba(0,0,0,0.05)",
//     shadowColor: "#000",
//     shadowOpacity: 0.03,
//     shadowRadius: 4,
//     shadowOffset: { width: 0, height: 2 },
//     elevation: 1,
//   },
//   cardHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-start",
//     marginBottom: 12,
//   },
//   cardIcon: {
//     width: 48,
//     height: 48,
//     borderRadius: 12,
//     backgroundColor: "rgba(13,27,75,0.05)",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   cardActions: {
//     flexDirection: "row",
//     gap: 8,
//   },
//   actionBtn: {
//     padding: 4,
//   },
//   libName: {
//     fontSize: 18,
//     fontWeight: "800",
//     color: "#0C1A22",
//     marginBottom: 12,
//   },
//   detailRow: {
//     flexDirection: "row",
//     alignItems: "flex-start",
//     marginBottom: 6,
//     gap: 8,
//   },
//   detailText: {
//     fontSize: 14,
//     color: "#64748B",
//     flex: 1,
//   },
//   detailBold: {
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   librarianList: {
//     flex: 1,
//   },
//   librarianItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//   },
//   librarianName: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   noLibrarian: {
//     fontSize: 13,
//     color: "#64748B",
//   },

//   cardFooter: {
//     marginTop: 12,
//     borderTopWidth: 1,
//     borderTopColor: "rgba(0,0,0,0.05)",
//     paddingTop: 12,
//     gap: 8,
//   },
//   assignBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     borderWidth: 1,
//     borderColor: "#1A4A3A",
//     borderRadius: 10,
//     paddingVertical: 8,
//     gap: 4,
//   },
//   assignBtnText: {
//     fontSize: 13,
//     fontWeight: "700",
//     color: "#1A4A3A",
//   },
//   enterBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     borderWidth: 1,
//     borderColor: "#0D1B4B",
//     borderRadius: 10,
//     paddingVertical: 8,
//     gap: 4,
//   },
//   enterBtnText: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#0D1B4B",
//   },

//   // ─── Empty State ──────────────────────────────────────────
//   emptyState: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     paddingVertical: 60,
//   },
//   emptyTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginTop: 12,
//   },
//   emptyAddBtn: {
//     marginTop: 12,
//     borderWidth: 1,
//     borderColor: "#0D1B4B",
//     paddingHorizontal: 20,
//     paddingVertical: 8,
//     borderRadius: 8,
//   },
//   emptyAddBtnText: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0D1B4B",
//   },

//   // ─── Modals ──────────────────────────────────────────────
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 20,
//   },
//   modalContent: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 24,
//     width: width - 32,
//     maxWidth: 500,
//     maxHeight: "85%",
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//     textAlign: "center",
//     marginBottom: 16,
//   },
//   field: {
//     marginBottom: 14,
//   },
//   label: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#1e293b",
//     marginBottom: 4,
//   },
//   input: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 14,
//     backgroundColor: "#fff",
//     color: "#0C1A22",
//   },
//   schoolChips: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 6,
//   },
//   schoolChip: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     backgroundColor: "#fff",
//     gap: 4,
//   },
//   schoolChipSelected: {
//     backgroundColor: "#0D1B4B",
//     borderColor: "#0D1B4B",
//   },
//   schoolChipText: {
//     fontSize: 13,
//     color: "#0C1A22",
//   },
//   schoolChipTextSelected: {
//     color: "#fff",
//   },
//   chipCheck: {
//     marginLeft: 4,
//   },

//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 10,
//     marginTop: 16,
//     borderTopWidth: 1,
//     borderTopColor: "#F1F5F9",
//     paddingTop: 16,
//   },
//   modalButton: {
//     paddingHorizontal: 18,
//     paddingVertical: 10,
//     borderRadius: 8,
//     minWidth: 80,
//     alignItems: "center",
//   },
//   cancelButton: {
//     backgroundColor: "#F1F5F9",
//   },
//   cancelButtonText: {
//     color: "#475569",
//     fontWeight: "600",
//   },
//   saveButton: {
//     backgroundColor: "#0D1B4B",
//   },
//   saveButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   deleteButton: {
//     backgroundColor: "#C0381A",
//   },
//   deleteButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },

//   // ─── Assign Modal ─────────────────────────────────────────
//   assignModalContent: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 24,
//     width: width - 32,
//     maxWidth: 400,
//     maxHeight: "80%",
//   },
//   assignSub: {
//     fontSize: 14,
//     color: "#64748B",
//     marginBottom: 12,
//   },
//   assignSubBold: {
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   librarianListModal: {
//     maxHeight: 200,
//   },
//   librarianItemModal: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//     gap: 10,
//   },
//   librarianItemModalSelected: {
//     backgroundColor: "rgba(13,27,75,0.04)",
//   },
//   librarianCheckbox: {
//     width: 22,
//     height: 22,
//     borderRadius: 4,
//     borderWidth: 2,
//     borderColor: "#CBD5E1",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   librarianCheckboxSelected: {
//     backgroundColor: "#0D1B4B",
//     borderColor: "#0D1B4B",
//   },
//   librarianNameModal: {
//     fontSize: 15,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   librarianUsername: {
//     fontSize: 12,
//     color: "#64748B",
//   },
//   assignButton: {
//     backgroundColor: "#1A4A3A",
//   },
//   assignButtonDisabled: {
//     opacity: 0.5,
//   },
//   assignButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   noLibrarianWarning: {
//     fontSize: 14,
//     color: "#C0381A",
//     marginBottom: 12,
//   },

//   // ─── Confirm Modal ──────────────────────────────────────
//   confirmModal: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 24,
//     width: width - 48,
//     maxWidth: 400,
//     alignItems: "center",
//   },
//   confirmTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 8,
//   },
//   confirmMessage: {
//     fontSize: 14,
//     color: "#475569",
//     textAlign: "center",
//     marginBottom: 16,
//     lineHeight: 22,
//   },
// });

