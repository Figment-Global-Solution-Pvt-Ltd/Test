

import React, { useState, useEffect, useCallback, useContext, useMemo, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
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
const isTablet = width > 768;

// ─── Constants ──────────────────────────────────────────────
const CATEGORIES = ["Equipment", "Consumables", "Books", "Stationery", "Chemicals", "Models", "Charts", "Tools", "Other"];
const CONDITIONS = ["New", "Excellent", "Good", "Fair", "Needs Repair"];
const UNITS = ["pcs", "sets", "boxes", "bottles", "kg", "litres", "rolls", "pairs"];

const CONDITION_COLOR = {
  New: { bg: "rgba(91,184,212,0.13)", text: "#1B3A50" },
  Excellent: { bg: "rgba(26,74,58,0.10)", text: "#1A4A3A" },
  Good: { bg: "rgba(201,168,0,0.12)", text: "#7A6400" },
  Fair: { bg: "rgba(232,123,30,0.12)", text: "#92400E" },
  "Needs Repair": { bg: "rgba(192,56,26,0.10)", text: "#C0381A" },
};

const EMPTY_FORM = {
  item_name: "",
  category: "Equipment",
  quantity: "",
  unit: "pcs",
  condition: "Good",
  notes: "",
};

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

const fmtNumber = (num) => {
  if (num === undefined || num === null) return "0";
  return num.toString();
};

// ─── Main Component ──────────────────────────────────────
export default function LabInventoryScreen({ navigation, route }) {
  const { userData } = useContext(AuthContext);
  const labId = route?.params?.labId || null;

  const role = userData?.role || "ADMIN";
  const canAdd = ["ADMIN", "CLERK", "OFFICE_ADMIN", "HEAD_MASTER", "LAB_ASSISTANT"].includes(role);
  const canEdit = canAdd;
  const canDelete = canAdd;

  const isLabAssistant = role === "LAB_ASSISTANT";

  // ─── Refs to prevent infinite loops ──────────────────────
  const dataFetchedRef = useRef(false);
  const labsFetchedRef = useRef(false);

  // ─── State ──────────────────────────────────────────────
  const [labs, setLabs] = useState([]);
  const [equipment, setEquipment] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Lab detail (only when labId is present)
  const [currentLab, setCurrentLab] = useState(null);

  // Add/Edit Modal
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  // Delete confirm
  const [deleteTarget, setDeleteTarget] = useState(null);

  // ─── Fetch Labs ──────────────────────────────────────────
  const fetchLabs = useCallback(async () => {
    if (labsFetchedRef.current && !refreshing) return;
    
    try {
      const schoolId = userData?.lab_assistant_school_ids?.[0] ||
                       userData?.assigned_school_ids?.[0] ||
                       userData?.school_id ||
                       null;
      if (!schoolId) {
        setLabs([]);
        return [];
      }
      const response = await fetch(`${API_URL}/lab?school_id=${schoolId}`);
      const data = await response.json();
      const rows = Array.isArray(data) ? data : [];
      setLabs(rows);
      labsFetchedRef.current = true;

      // If lab assistant, filter to only assigned labs
      if (isLabAssistant && userData?.user_id) {
        const assignedLabs = rows.filter((item) => {
          const assignedUsers = Array.isArray(item.assigned_user_ids)
            ? item.assigned_user_ids.map(Number)
            : [];
          return assignedUsers.includes(Number(userData.user_id));
        });
        return assignedLabs;
      }
      return rows;
    } catch (error) {
      console.error("Fetch labs error:", error);
      setLabs([]);
      return [];
    }
  }, [userData, isLabAssistant, refreshing]);

  // ─── Fetch Equipment ────────────────────────────────────
  const fetchEquipment = useCallback(async (id) => {
    if (!id) return;
    try {
      const response = await fetch(`${API_URL}/lab/equipment?lab_id=${id}`);
      const data = await response.json();
      setEquipment(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch equipment error:", error);
      setEquipment([]);
    }
  }, []);

  // ─── Load Data ──────────────────────────────────────────
  const loadData = useCallback(async () => {
    // Prevent multiple simultaneous calls
    if (dataFetchedRef.current && !refreshing) {
      return;
    }

    setLoading(true);
    try {
      if (labId) {
        // Load specific lab equipment
        await fetchEquipment(labId);
        // Find lab details from labs list (if already fetched)
        const labDetail = labs.find((l) => String(l.lab_id) === String(labId));
        setCurrentLab(labDetail || null);
      } else {
        await fetchLabs();
      }
      dataFetchedRef.current = true;
    } catch (error) {
      Alert.alert("Error", "Failed to load data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [labId, fetchLabs, fetchEquipment, labs, refreshing]);

  // ─── Update current lab when labs or labId changes ──────
  useEffect(() => {
    if (labId && labs.length > 0) {
      const labDetail = labs.find((l) => String(l.lab_id) === String(labId));
      setCurrentLab(labDetail || null);
    }
  }, [labId, labs]);

  // ─── Initial load ──────────────────────────────────────
  useEffect(() => {
    dataFetchedRef.current = false;
    labsFetchedRef.current = false;
    loadData();
  }, [labId]); // Only re-run when labId changes

  const onRefresh = () => {
    dataFetchedRef.current = false;
    labsFetchedRef.current = false;
    setRefreshing(true);
    loadData();
  };

  // ─── Filter Equipment ──────────────────────────────────
  const filteredEquipment = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return equipment.filter((e) =>
      e.item_name.toLowerCase().includes(q) ||
      (e.category || "").toLowerCase().includes(q) ||
      (e.condition || "").toLowerCase().includes(q)
    );
  }, [equipment, searchQuery]);

  // ─── Stats ──────────────────────────────────────────────
  const totalItems = equipment.reduce((s, e) => s + (Number(e.quantity) || 0), 0);
  const categoriesCount = new Set(equipment.map((e) => e.category)).size;

  // ─── Handlers ──────────────────────────────────────────
  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setModalVisible(true);
  };

  const openEdit = (item) => {
    setEditingId(item.equipment_id);
    setForm({
      item_name: item.item_name || "",
      category: item.category || "Equipment",
      quantity: item.quantity ? String(item.quantity) : "",
      unit: item.unit || "pcs",
      condition: item.condition || "Good",
      notes: item.notes || "",
    });
    setFormError("");
    setModalVisible(true);
  };

  const handleSave = async () => {
    setFormError("");
    if (!form.item_name.trim()) {
      setFormError("Item name is required.");
      return;
    }
    if (form.quantity === "" || isNaN(Number(form.quantity))) {
      setFormError("Valid quantity is required.");
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, quantity: Number(form.quantity) };
      let url, method;
      if (editingId) {
        url = `${API_URL}/lab/equipment/${editingId}`;
        method = "PUT";
      } else {
        url = `${API_URL}/lab/equipment`;
        method = "POST";
        payload.lab_id = labId;
      }
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.message || "Save failed");
      }
      Alert.alert("Success", editingId ? "Item updated." : "Item added.");
      setModalVisible(false);
      dataFetchedRef.current = false;
      fetchEquipment(labId);
    } catch (err) {
      setFormError(err.message || "Failed to save.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const response = await fetch(`${API_URL}/lab/equipment/${deleteTarget.equipment_id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Delete failed");
      Alert.alert("Success", "Item deleted.");
      setDeleteTarget(null);
      dataFetchedRef.current = false;
      fetchEquipment(labId);
    } catch (error) {
      Alert.alert("Error", "Failed to delete item.");
    }
  };

  const navigateToLab = (lab) => {
    // Reset refs when navigating to a lab
    dataFetchedRef.current = false;
    labsFetchedRef.current = false;
    navigation.push("LabInventory", { labId: lab.lab_id });
  };

  const goBack = () => {
    navigation.goBack();
  };

  // ─── Render Lab Cards ──────────────────────────────────
  const renderLabCard = ({ item }) => (
    <TouchableOpacity
      style={styles.labCard}
      onPress={() => navigateToLab(item)}
      activeOpacity={0.8}
    >
      <View style={styles.labCardHeader}>
        <View style={styles.labIcon}>
          <Ionicons name="flask" size={24} color="#1B3A50" />
        </View>
        <Text style={styles.labName}>{item.lab_name}</Text>
      </View>
      <View style={styles.labMeta}>
        <Text style={styles.labMetaText}>
          {item.equipment_count || 0} items · {item.lab_type || "General"}
        </Text>
      </View>
      <TouchableOpacity style={styles.enterLabBtn} onPress={() => navigateToLab(item)}>
        <Text style={styles.enterLabBtnText}>Enter Lab</Text>
        <Ionicons name="arrow-forward" size={16} color="#fff" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  // ─── Render Equipment Item (Mobile Card) ──────────────
  const renderEquipmentItem = ({ item }) => {
    const cc = CONDITION_COLOR[item.condition] || CONDITION_COLOR.Good;
    return (
      <View style={styles.equipmentCard}>
        <View style={styles.equipmentRow}>
          <View style={styles.equipmentInfo}>
            <Text style={styles.equipmentName}>{item.item_name}</Text>
            {item.notes ? (
              <Text style={styles.equipmentNotes}>{item.notes}</Text>
            ) : null}
            <View style={styles.equipmentChips}>
              <View style={[styles.chip, { backgroundColor: "rgba(91,184,212,0.10)" }]}>
                <Text style={[styles.chipText, { color: "#1B3A50" }]}>{item.category}</Text>
              </View>
              <View style={[styles.chip, { backgroundColor: cc.bg }]}>
                <Text style={[styles.chipText, { color: cc.text }]}>{item.condition}</Text>
              </View>
              <Text style={styles.equipmentQty}>
                {item.quantity} <Text style={styles.equipmentUnit}>{item.unit}</Text>
              </Text>
            </View>
          </View>
          {(canEdit || canDelete) && (
            <View style={styles.equipmentActions}>
              {canEdit && (
                <TouchableOpacity onPress={() => openEdit(item)} style={styles.actionBtn}>
                  <Ionicons name="create-outline" size={18} color="#1B3A50" />
                </TouchableOpacity>
              )}
              {canDelete && (
                <TouchableOpacity onPress={() => setDeleteTarget(item)} style={styles.actionBtn}>
                  <Ionicons name="trash-outline" size={18} color="#C0381A" />
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </View>
    );
  };

  // ─── Loading State ──────────────────────────────────────
  if (loading && !refreshing && !dataFetchedRef.current) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#5BB8D4" />
        <Text style={styles.loadingText}>Loading...</Text>
      </SafeAreaView>
    );
  }

  // ─── No labs assigned (for lab assistant) ──────────────
  if (!labId && isLabAssistant && !loading && labs.length === 0) {
    return (
  <>
       <SafeAreaView style={styles.header}>
        <TouchableOpacity onPress={goBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#0C1A22" />
        </TouchableOpacity>
        <View style={styles.headerIcon}>
          <Ionicons name="flask" size={22} color="#fff" />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>
            {labId ? currentLab?.lab_name || "Lab Inventory" : "My Labs"}
          </Text>
          {labId && (
            <Text style={styles.headerSub}>
              {equipment.length} item type{equipment.length !== 1 ? "s" : ""} · {totalItems} total units
            </Text>
          )}
        </View>
        {labId && canAdd && (
          <TouchableOpacity style={styles.addButton} onPress={openAdd}>
            <Ionicons name="add" size={22} color="#fff" />
          </TouchableOpacity>
        )}
      </SafeAreaView>
          <View style={styles.container}>
        <View style={styles.emptyContainer}>
          <Ionicons name="flask-outline" size={60} color="#CBD5E1" />
          <Text style={styles.emptyTitle}>No labs assigned to you</Text>
        </View>
      </View>
      </>
    );
  }

  // ─── Main Render ────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />

      {/* ─── Header ──────────────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={goBack} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#0C1A22" />
        </TouchableOpacity>
        <View style={styles.headerIcon}>
          <Ionicons name="flask" size={22} color="#fff" />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>
            {labId ? currentLab?.lab_name || "Lab Inventory" : "My Labs"}
          </Text>
          {labId && (
            <Text style={styles.headerSub}>
              {equipment.length} item type{equipment.length !== 1 ? "s" : ""} · {totalItems} total units
            </Text>
          )}
        </View>
        {labId && canAdd && (
          <TouchableOpacity style={styles.addButton} onPress={openAdd}>
            <Ionicons name="add" size={22} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {!labId ? (
          /* ─── Labs List (My Labs) ───────────────────────────── */
          <>
            {labs.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="flask-outline" size={48} color="#CBD5E1" />
                <Text style={styles.emptyTitle}>No labs found</Text>
              </View>
            ) : (
              <FlatList
                data={labs}
                keyExtractor={(item) => String(item.lab_id)}
                renderItem={renderLabCard}
                numColumns={isTablet ? 2 : 1}
                columnWrapperStyle={isTablet ? styles.columnWrapper : null}
                scrollEnabled={false}
                contentContainerStyle={styles.labList}
              />
            )}
          </>
        ) : (
          /* ─── Lab Inventory View ───────────────────────────── */
          <>
            {/* Stats */}
            <View style={styles.statsRow}>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{equipment.length}</Text>
                <Text style={styles.statLabel}>Item Types</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{totalItems}</Text>
                <Text style={styles.statLabel}>Total Units</Text>
              </View>
              <View style={styles.statCard}>
                <Text style={styles.statValue}>{categoriesCount}</Text>
                <Text style={styles.statLabel}>Categories</Text>
              </View>
            </View>

            {/* Search */}
            <View style={styles.searchContainer}>
              <Ionicons name="search" size={18} color="#94A3B8" />
              <TextInput
                style={styles.searchInput}
                placeholder="Search items..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholderTextColor="#94A3B8"
              />
            </View>

            {/* Equipment List */}
            {filteredEquipment.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Ionicons name="cube-outline" size={48} color="#CBD5E1" />
                <Text style={styles.emptyTitle}>No items found</Text>
                <Text style={styles.emptySub}>
                  {canAdd ? "Add the first item to this lab." : "No items have been stocked yet."}
                </Text>
              </View>
            ) : (
              <FlatList
                data={filteredEquipment}
                keyExtractor={(item) => String(item.equipment_id)}
                renderItem={renderEquipmentItem}
                scrollEnabled={false}
                contentContainerStyle={styles.equipmentList}
              />
            )}
          </>
        )}
      </ScrollView>

      {/* ─── Add/Edit Modal ─────────────────────────────────── */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {editingId ? "Edit Item" : "Add Item to Lab"}
            </Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {formError ? (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>{formError}</Text>
                </View>
              ) : null}

              <View style={styles.field}>
                <Text style={styles.label}>Item Name *</Text>
                <TextInput
                  style={styles.input}
                  value={form.item_name}
                  onChangeText={(v) => setForm({ ...form, item_name: v })}
                  placeholder="e.g. Microscope, Bunsen Burner"
                />
              </View>

              <View style={styles.row}>
                <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
                  <Text style={styles.label}>Category</Text>
                  <TouchableOpacity
                    style={styles.dropdown}
                    onPress={() => {
                      Alert.alert(
                        "Select Category",
                        "",
                        CATEGORIES.map((cat) => ({
                          text: cat,
                          onPress: () => setForm({ ...form, category: cat }),
                        }))
                      );
                    }}
                  >
                    <Text style={styles.dropdownText}>{form.category}</Text>
                    <Ionicons name="chevron-down" size={18} color="#64748B" />
                  </TouchableOpacity>
                </View>
                <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
                  <Text style={styles.label}>Condition</Text>
                  <TouchableOpacity
                    style={styles.dropdown}
                    onPress={() => {
                      Alert.alert(
                        "Select Condition",
                        "",
                        CONDITIONS.map((cond) => ({
                          text: cond,
                          onPress: () => setForm({ ...form, condition: cond }),
                        }))
                      );
                    }}
                  >
                    <Text style={styles.dropdownText}>{form.condition}</Text>
                    <Ionicons name="chevron-down" size={18} color="#64748B" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.row}>
                <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
                  <Text style={styles.label}>Quantity *</Text>
                  <TextInput
                    style={styles.input}
                    keyboardType="numeric"
                    value={form.quantity}
                    onChangeText={(v) => setForm({ ...form, quantity: v })}
                    placeholder="0"
                  />
                </View>
                <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
                  <Text style={styles.label}>Unit</Text>
                  <TouchableOpacity
                    style={styles.dropdown}
                    onPress={() => {
                      Alert.alert(
                        "Select Unit",
                        "",
                        UNITS.map((u) => ({
                          text: u,
                          onPress: () => setForm({ ...form, unit: u }),
                        }))
                      );
                    }}
                  >
                    <Text style={styles.dropdownText}>{form.unit}</Text>
                    <Ionicons name="chevron-down" size={18} color="#64748B" />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Notes (optional)</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  multiline
                  numberOfLines={3}
                  value={form.notes}
                  onChangeText={(v) => setForm({ ...form, notes: v })}
                  placeholder="Any additional notes…"
                  textAlignVertical="top"
                />
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.saveButtonText}>
                    {editingId ? "Save Changes" : "Add Item"}
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Delete Confirmation ────────────────────────────── */}
      <Modal visible={!!deleteTarget} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.confirmModal}>
            <Text style={styles.confirmTitle}>Delete Item</Text>
            <Text style={styles.confirmMessage}>
              Delete <Text style={{ fontWeight: "700" }}>"{deleteTarget?.item_name}"</Text>? This cannot be undone.
            </Text>
            <View style={styles.confirmActions}>
              <TouchableOpacity
                style={[styles.confirmButton, styles.cancelButton]}
                onPress={() => setDeleteTarget(null)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmButton, styles.deleteButton]}
                onPress={handleDelete}
              >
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
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 12,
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
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  backButton: {
    marginRight: 10,
    padding: 4,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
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
    marginTop: 1,
  },
  addButton: {
    backgroundColor: "#0C1A22",
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: "auto",
  },

  // ─── Lab Cards ────────────────────────────────────────────
  labList: {
    gap: 12,
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
  labCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOpacity: 0.03,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
    width: isTablet ? (width - 48) / 2 : width - 32,
  },
  labCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  labIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: "rgba(91,184,212,0.12)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  labName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
    flex: 1,
  },
  labMeta: {
    marginBottom: 12,
  },
  labMetaText: {
    fontSize: 13,
    color: "#64748B",
  },
  enterLabBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0C1A22",
    borderRadius: 8,
    paddingVertical: 8,
    gap: 4,
  },
  enterLabBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },

  // ─── Stats ──────────────────────────────────────────────
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 14,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0C1A22",
  },
  statLabel: {
    fontSize: 11,
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  // ─── Search ──────────────────────────────────────────────
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 10,
    height: 40,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#0C1A22",
    paddingVertical: 4,
    paddingHorizontal: 6,
  },

  // ─── Equipment Cards ─────────────────────────────────────
  equipmentList: {
    gap: 10,
  },
  equipmentCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  equipmentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  equipmentInfo: {
    flex: 1,
    marginRight: 8,
  },
  equipmentName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0C1A22",
  },
  equipmentNotes: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  equipmentChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
    marginTop: 4,
    alignItems: "center",
  },
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  chipText: {
    fontSize: 11,
    fontWeight: "600",
  },
  equipmentQty: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0C1A22",
  },
  equipmentUnit: {
    fontWeight: "400",
    color: "#64748B",
  },
  equipmentActions: {
    flexDirection: "row",
    gap: 6,
  },
  actionBtn: {
    padding: 4,
  },

  // ─── Empty State ─────────────────────────────────────────
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    marginTop: 8,
  },
  emptySub: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 4,
  },

  // ─── Modals ──────────────────────────────────────────────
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
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    textAlign: "center",
    marginBottom: 16,
  },
  field: {
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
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
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  dropdown: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#fff",
  },
  dropdownText: {
    fontSize: 14,
    color: "#0C1A22",
  },
  errorBox: {
    backgroundColor: "#FEF2F2",
    padding: 8,
    borderRadius: 6,
    marginBottom: 8,
  },
  errorText: {
    color: "#C0381A",
    fontSize: 13,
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
    color: "#475569",
    fontWeight: "600",
  },
  saveButton: {
    backgroundColor: "#0C1A22",
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "600",
  },

  // Confirm Delete
  confirmModal: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: width - 48,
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
    lineHeight: 20,
  },
  confirmActions: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  confirmButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  deleteButton: {
    backgroundColor: "#C0381A",
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
});