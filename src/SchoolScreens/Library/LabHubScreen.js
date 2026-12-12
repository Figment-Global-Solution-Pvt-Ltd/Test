;

// ============================================


// screens/LabHubScreen.js
import React, { useState, useEffect, useCallback, useContext } from "react";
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
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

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
export default function LabHubScreen({ navigation, route }) {
  const { userData } = useContext(AuthContext);
  const role = userData?.role || "ADMIN";
  const canAdd = ["ADMIN", "CLERK", "OFFICE_ADMIN", "HEAD_MASTER"].includes(role);
  const isAdmin = role === "ADMIN";

  const schoolId = route.params?.schoolId || userData?.assigned_school_ids?.[0] || userData?.school_id || null;

  // ─── State ──────────────────────────────────────────────
  const [labs, setLabs] = useState([]);
  const [schools, setSchools] = useState([]);
  const [labAssistants, setLabAssistants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Add/Edit Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [editingLab, setEditingLab] = useState(null);
  const [form, setForm] = useState({ lab_name: "", school_ids: [] });
  const [saving, setSaving] = useState(false);

  // Assign Modal
  const [assignModalVisible, setAssignModalVisible] = useState(false);
  const [assignLab, setAssignLab] = useState(null);
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [assigning, setAssigning] = useState(false);

  // Unassign Confirm
  const [unassignTarget, setUnassignTarget] = useState(null);

  // Delete Confirm
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // ─── Fetch Data ──────────────────────────────────────────
  const fetchLabs = useCallback(async () => {
    if (!schoolId) {
      setLabs([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const url = `${API_URL}/lab?school_id=${schoolId}`;
      const response = await fetch(url);
      const data = await response.json();
      setLabs(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("Error", "Failed to load labs.");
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

  const fetchLabAssistants = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const response = await fetch(`${API_URL}/staff/all/lab-assistants`);
      const data = await response.json();
      setLabAssistants(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch lab assistants:", error);
    }
  }, [isAdmin]);

  useEffect(() => {
    fetchLabs();
    fetchSchools();
    if (isAdmin) fetchLabAssistants();
  }, [fetchLabs, fetchSchools, fetchLabAssistants, isAdmin]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchLabs();
    fetchSchools();
    if (isAdmin) fetchLabAssistants();
  };

  // ─── Handlers ─────────────────────────────────────────────
  const openAddModal = () => {
    setEditingLab(null);
    setForm({
      lab_name: "",
      school_ids: schoolId ? [Number(schoolId)] : [],
    });
    setModalVisible(true);
  };

  const openEditModal = (lab) => {
    setEditingLab(lab);
    setForm({
      lab_name: lab.lab_name,
      school_ids: Array.isArray(lab.school_ids) ? lab.school_ids : (lab.school_id ? [lab.school_id] : []),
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
    if (!form.lab_name.trim()) {
      Alert.alert("Validation", "Lab name is required.");
      return;
    }
    if (form.school_ids.length === 0) {
      Alert.alert("Validation", "Select at least one school.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        lab_name: form.lab_name.trim(),
        school_ids: form.school_ids,
      };
      const url = editingLab
        ? `${API_URL}/lab/${editingLab.lab_id}`
        : `${API_URL}/lab`;
      const method = editingLab ? "PUT" : "POST";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Save failed");
      Alert.alert("Success", editingLab ? "Lab updated." : "Lab created.");
      setModalVisible(false);
      fetchLabs();
    } catch (error) {
      Alert.alert("Error", "Failed to save lab.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const response = await fetch(`${API_URL}/lab/${deleteTarget.lab_id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Delete failed");
      Alert.alert("Success", "Lab deleted.");
      setDeleteTarget(null);
      fetchLabs();
    } catch (error) {
      Alert.alert("Error", "Failed to delete lab.");
    } finally {
      setDeleting(false);
    }
  };

  const openAssignModal = (lab) => {
    setAssignLab(lab);
    setSelectedUserIds([]);
    setAssignModalVisible(true);
  };

  const toggleUser = (userId) => {
    setSelectedUserIds((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId]
    );
  };

  const handleAssign = async () => {
    if (selectedUserIds.length === 0) {
      Alert.alert("Validation", "Select at least one lab assistant.");
      return;
    }
    setAssigning(true);
    try {
      for (const uid of selectedUserIds) {
        const response = await fetch(`${API_URL}/lab/${assignLab.lab_id}/assign`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_id: uid }),
        });
        if (!response.ok) throw new Error("Assignment failed");
      }
      Alert.alert("Success", `${selectedUserIds.length} assistant(s) assigned.`);
      setAssignModalVisible(false);
      fetchLabs();
    } catch (error) {
      Alert.alert("Error", "Failed to assign lab assistant.");
    } finally {
      setAssigning(false);
    }
  };

  const handleUnassign = async () => {
    if (!unassignTarget) return;
    try {
      const response = await fetch(`${API_URL}/lab/${unassignTarget.lab_id}/unassign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: unassignTarget.userId }),
      });
      if (!response.ok) throw new Error("Unassign failed");
      Alert.alert("Success", "Assistant unassigned.");
      setUnassignTarget(null);
      fetchLabs();
    } catch (error) {
      Alert.alert("Error", "Failed to unassign assistant.");
    }
  };

  // ─── Render Lab Card ──────────────────────────────────────
  const renderLab = ({ item: lab }) => {
    const assignedUsers = Array.isArray(lab.assigned_users) ? lab.assigned_users : [];
    const labSchoolIds = Array.isArray(lab.school_ids) ? lab.school_ids : (lab.school_id ? [lab.school_id] : []);

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.cardIcon}>
            <Ionicons name="flask" size={24} color="#0D1B4B" />
          </View>
          {canAdd && (
            <View style={styles.cardActions}>
              <TouchableOpacity onPress={() => openEditModal(lab)}>
                <Ionicons name="create-outline" size={20} color="#64748B" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setDeleteTarget(lab)}>
                <Ionicons name="trash-outline" size={20} color="#ef4444" />
              </TouchableOpacity>
            </View>
          )}
        </View>

        <Text style={styles.labName}>{lab.lab_name}</Text>

        {/* Schools */}
        <View style={styles.detailRow}>
          <Ionicons name="school-outline" size={16} color="#64748B" />
          <View style={styles.schoolChipsInline}>
            {labSchoolIds.map((sid) => {
              const s = schools.find((sc) => sc.school_id === sid);
              return (
                <View key={sid} style={styles.schoolChipInline}>
                  <Text style={styles.schoolChipInlineText}>
                    {s ? s.name : `School ${sid}`}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Equipment count */}
        <View style={styles.detailRow}>
          <Ionicons name="cube-outline" size={16} color="#64748B" />
          <Text style={styles.detailText}>
            <Text style={styles.detailBold}>{lab.equipment_count ?? 0}</Text> item{lab.equipment_count !== 1 ? "s" : ""} in stock
          </Text>
        </View>

        {/* Assigned assistants */}
        <View style={styles.detailRow}>
          <Ionicons name="person-outline" size={16} color="#64748B" />
          <View style={styles.assistantList}>
            {assignedUsers.length > 0 ? (
              assignedUsers.map((u) => (
                <View key={u.user_id} style={styles.assistantItem}>
                  <Text style={styles.assistantName}>{u.full_name}</Text>
                  {isAdmin && (
                    <TouchableOpacity
                      onPress={() =>
                        setUnassignTarget({
                          lab_id: lab.lab_id,
                          lab_name: lab.lab_name,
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
              <Text style={styles.noAssistant}>No assistant assigned</Text>
            )}
          </View>
        </View>

        <View style={styles.cardFooter}>
          {isAdmin && (
            <TouchableOpacity style={styles.assignBtn} onPress={() => openAssignModal(lab)}>
              <Ionicons name="person-add" size={18} color="#1A4A3A" />
              <Text style={styles.assignBtnText}>Assign Lab Assistant</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.enterBtn}
            onPress={() => {
              const targetSchoolId = schoolId || labSchoolIds[0] || 1;
              navigation.navigate("LabDrawer", {
                labId: lab.lab_id,
                schoolId: targetSchoolId,
              });
            }}
          >
            <Text style={styles.enterBtnText}>Enter Lab</Text>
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
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading labs...</Text>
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
            <Text style={styles.headerTitle}>Lab Hub</Text>
            <Text style={styles.headerSub}>
              Manage your school's laboratories and their equipment inventory.
            </Text>
          </View>
          {canAdd && (
            <TouchableOpacity style={styles.addButton} onPress={openAddModal}>
              <Ionicons name="add" size={22} color="#fff" />
            </TouchableOpacity>
          )}
        </View>

        {/* ─── Lab Cards ──────────────────────────────────── */}
        {labs.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="flask-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No labs yet</Text>
            {canAdd && (
              <TouchableOpacity style={styles.emptyAddBtn} onPress={openAddModal}>
                <Text style={styles.emptyAddBtnText}>Create First Lab</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <FlatList
            data={labs}
            keyExtractor={(item) => String(item.lab_id)}
            renderItem={renderLab}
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
              {editingLab ? "Edit Lab" : "Add New Lab"}
            </Text>
            <View style={styles.field}>
              <Text style={styles.label}>Lab Name *</Text>
              <TextInput
                style={styles.input}
                value={form.lab_name}
                onChangeText={(v) => setForm({ ...form, lab_name: v })}
                placeholder="Enter lab name"
                placeholderTextColor="#94A3B8"
                autoFocus
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>Assigned Schools *</Text>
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
                {saving ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveButtonText}>{editingLab ? "Update Lab" : "Create Lab"}</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Assign Modal ───────────────────────────────────── */}
      <Modal visible={assignModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.assignModalContent}>
            <Text style={styles.modalTitle}>Assign Lab Assistant</Text>
            <Text style={styles.assignSub}>
              Assigning to: <Text style={styles.assignSubBold}>{assignLab?.lab_name}</Text>
            </Text>
            {(() => {
              const alreadyAssigned = assignLab
                ? (Array.isArray(assignLab.assigned_users) ? assignLab.assigned_users.map((u) => u.user_id) : [])
                : [];
              const available = labAssistants.filter((l) => !alreadyAssigned.includes(l.user_id));
              if (available.length === 0) {
                return (
                  <Text style={styles.noAssistantWarning}>All lab assistants are already assigned to this lab.</Text>
                );
              }
              return (
                <View style={styles.assistantListModal}>
                  {available.map((l) => {
                    const selected = selectedUserIds.includes(l.user_id);
                    return (
                      <TouchableOpacity
                        key={l.user_id}
                        style={[styles.assistantItemModal, selected && styles.assistantItemModalSelected]}
                        onPress={() => toggleUser(l.user_id)}
                      >
                        <View style={[styles.assistantCheckbox, selected && styles.assistantCheckboxChecked]}>
                          {selected && <Ionicons name="checkmark" size={14} color="#fff" />}
                        </View>
                        <View>
                          <Text style={styles.assistantNameModal}>{l.full_name}</Text>
                          <Text style={styles.assistantUsername}>@{l.username}</Text>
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
                style={[styles.modalButton, styles.assignButton, selectedUserIds.length === 0 && styles.assignButtonDisabled]}
                onPress={handleAssign}
                disabled={assigning || selectedUserIds.length === 0}
              >
                {assigning ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.assignButtonText}>
                    Assign{selectedUserIds.length > 1 ? ` (${selectedUserIds.length})` : ""}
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
            <Text style={styles.confirmTitle}>Unassign Assistant?</Text>
            <Text style={styles.confirmMessage}>
              Remove <Text style={{ fontWeight: "700" }}>{unassignTarget?.userName}</Text> from{" "}
              <Text style={{ fontWeight: "700" }}>{unassignTarget?.lab_name}</Text>?
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setUnassignTarget(null)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.deleteButton]} onPress={handleUnassign}>
                <Text style={styles.deleteButtonText}>Unassign</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Delete Confirmation Modal ──────────────────────── */}
      <Modal visible={!!deleteTarget} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.confirmModal}>
            <Text style={styles.confirmTitle}>Delete Lab</Text>
            <Text style={styles.confirmMessage}>
              Delete "<Text style={{ fontWeight: "700" }}>{deleteTarget?.lab_name}</Text>"? All equipment will also be deleted. This cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setDeleteTarget(null)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.deleteButton]} onPress={handleDelete} disabled={deleting}>
                {deleting ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.deleteButtonText}>Delete</Text>}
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
  labName: {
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
  schoolChipsInline: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  schoolChipInline: {
    backgroundColor: "#E2E8F0",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  schoolChipInlineText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#1e293b",
  },
  assistantList: {
    flex: 1,
  },
  assistantItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  assistantName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0C1A22",
  },
  noAssistant: {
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
  assistantListModal: {
    maxHeight: 200,
  },
  assistantItemModal: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    gap: 10,
  },
  assistantItemModalSelected: {
    backgroundColor: "rgba(13,27,75,0.04)",
  },
  assistantCheckbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#CBD5E1",
    justifyContent: "center",
    alignItems: "center",
  },
  assistantCheckboxChecked: {
    backgroundColor: "#0D1B4B",
    borderColor: "#0D1B4B",
  },
  assistantNameModal: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0C1A22",
  },
  assistantUsername: {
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
  noAssistantWarning: {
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
