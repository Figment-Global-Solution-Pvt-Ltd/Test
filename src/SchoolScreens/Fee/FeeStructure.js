
// screens/FeeStructureScreen.js

import React, { useState, useEffect, useCallback, useMemo } from "react";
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
  Dimensions,
  FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {SafeAreaView} from "react-native-safe-area-context"
import {API_URL} from "@env"

const { width } = Dimensions.get("window");
const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// ─── Helpers ──────────────────────────────────────────────
const formatCurrency = (amount) =>
  `₹${Number(amount).toLocaleString("en-IN", { minimumFractionDigits: 0 })}`;

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN");
};

// ─── Main Component ──────────────────────────────────────
export default function FeeStructure({ navigation, route }) {
  const schoolIdParam = route.params?.schoolId;
  const [isAdmin, setIsAdmin] = useState(true); // For demo; replace with AuthContext

  // ─── State ──────────────────────────────────────────────
  const [schools, setSchools] = useState([]);
  const [selectedSchool, setSelectedSchool] = useState(schoolIdParam || "");
  const [fees, setFees] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Create/Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFee, setEditingFee] = useState(null);
  const [selectedClasses, setSelectedClasses] = useState([]);
  const [feeTypes, setFeeTypes] = useState([
    { fee_type_name: "Incidental Fee", fee_amount: "" },
  ]);
  const [feeAdmissionType, setFeeAdmissionType] = useState("all");
  const [applyConfirm, setApplyConfirm] = useState(false);

  // Delete
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Installment Matrix
  const [installmentModal, setInstallmentModal] = useState(null);
  const [instColumns, setInstColumns] = useState([]);
  const [instCells, setInstCells] = useState({});
  const ADMISSION_TYPES = ["Fresh", "Regular", "Re-Admission"];
  const [instAdmissionType, setInstAdmissionType] = useState("Fresh");
  const [instCopyTo, setInstCopyTo] = useState([]);

  // UI flags for modals
  const [showClassPicker, setShowClassPicker] = useState(false);
  const [showAdmissionPicker, setShowAdmissionPicker] = useState(false);

  // ─── Fetch Data ──────────────────────────────────────────
  const fetchData = useCallback(async () => {
    if (!selectedSchool) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [feeRes, classRes] = await Promise.all([
        fetch(`${API_URL}/fee-structure?school_id=${selectedSchool}`),
        fetch(`${API_URL}/classes?school_id=${selectedSchool}`),
      ]);
      const feeData = await feeRes.json();
      const classData = await classRes.json();
      setFees(Array.isArray(feeData) ? feeData : []);
      setClasses(Array.isArray(classData) ? classData : []);
    } catch (error) {
      Alert.alert("Error", "Failed to load data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedSchool]);

  // Fetch schools if admin and no school context
  useEffect(() => {
    if (isAdmin && !schoolIdParam) {
      fetch(`${API_URL}/schools`)
        .then((res) => res.json())
        .then((data) => {
          setSchools(Array.isArray(data) ? data : []);
          if (data.length && !selectedSchool) {
            setSelectedSchool(String(data[0].school_id));
          }
        })
        .catch(() => {});
    } else if (schoolIdParam) {
      setSelectedSchool(schoolIdParam);
    }
  }, []);

  useEffect(() => {
    if (selectedSchool) fetchData();
  }, [selectedSchool, fetchData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  // ─── Create / Edit Handlers ─────────────────────────────
  const openCreateModal = () => {
    setEditingFee(null);
    setSelectedClasses([]);
    setFeeTypes([{ fee_type_name: "Incidental Fee", fee_amount: "" }]);
    setFeeAdmissionType("all");
    setModalOpen(true);
  };

  const openEditModal = (fee) => {
    setEditingFee(fee);
    setSelectedClasses([fee.class_id]);
    setFeeTypes(
      fee.fee_types.map((ft) => ({
        fee_type_name: ft.fee_type_name,
        fee_amount: String(ft.fee_amount),
      }))
    );
    setFeeAdmissionType(fee.admission_type || "all");
    setModalOpen(true);
  };

  const toggleClass = (classId) => {
    setSelectedClasses((prev) =>
      prev.includes(classId) ? prev.filter((id) => id !== classId) : [...prev, classId]
    );
  };

  const addFeeType = () => {
    setFeeTypes((prev) => [...prev, { fee_type_name: "", fee_amount: "" }]);
  };

  const removeFeeType = (idx) => {
    if (feeTypes.length <= 1) return;
    setFeeTypes((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateFeeType = (idx, field, value) => {
    setFeeTypes((prev) =>
      prev.map((ft, i) => (i === idx ? { ...ft, [field]: value } : ft))
    );
  };

  const totalFees = feeTypes.reduce(
    (sum, ft) => sum + parseFloat(ft.fee_amount || 0),
    0
  );

  const validateAndConfirm = () => {
    if (!selectedClasses.length) {
      Alert.alert("Validation", "Please select at least one class.");
      return;
    }
    if (feeTypes.some((ft) => !ft.fee_type_name.trim())) {
      Alert.alert("Validation", "All fee types must have a name.");
      return;
    }
    if (
      feeTypes.some(
        (ft) => ft.fee_amount === "" || parseFloat(ft.fee_amount) < 0
      )
    ) {
      Alert.alert("Validation", "All fee amounts must be 0 or greater.");
      return;
    }
    setApplyConfirm(true);
  };

  const handleSubmit = async () => {
    setApplyConfirm(false);
    try {
      const payload = {
        class_ids: selectedClasses,
        fee_types: feeTypes.map((ft) => ({
          fee_type_name: ft.fee_type_name,
          fee_amount: parseFloat(ft.fee_amount) || 0,
        })),
        admission_type: feeAdmissionType === "all" ? null : feeAdmissionType,
      };
      const url = editingFee
        ? `${API_URL}/fee-structure/${editingFee.fee_id}`
        : `${API_URL}/fee-structure`;
      const method = editingFee ? "PUT" : "POST";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Save failed");
      Alert.alert("Success", editingFee ? "Fee structure updated." : "Fee structure created.");
      setModalOpen(false);
      setSelectedClasses([]);
      setFeeTypes([{ fee_type_name: "Incidental Fee", fee_amount: "" }]);
      setFeeAdmissionType("all");
      fetchData();
    } catch (error) {
      Alert.alert("Error", "Failed to save fee structure.");
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    try {
      const response = await fetch(`${API_URL}fee-structure/${deleteConfirm.fee_id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Delete failed");
      Alert.alert("Success", "Fee structure deleted.");
      setDeleteConfirm(null);
      fetchData();
    } catch (error) {
      Alert.alert("Error", "Failed to delete.");
    }
  };

  // ─── Installment Handlers ──────────────────────────────
  const openInstallments = (fee) => {
    setInstallmentModal({
      fee_id: fee.fee_id,
      class_name: fee.class_name,
      fee_types: fee.fee_types || [],
      admission_type: fee.admission_type,
    });
    const defaultType = fee.admission_type || "Fresh";
    setInstAdmissionType(defaultType);
    setInstCopyTo([]);
    loadInstallmentForType(fee.fee_id, defaultType);
  };

  const loadInstallmentForType = async (feeId, admType) => {
    try {
      const response = await fetch(
        `${API_URL}/fee-structure/${feeId}/installments?admission_type=${admType}`
      );
      const data = await response.json();
      const typedColumns = (data.columns || []).filter(
        (c) => c.admission_type === admType
      );
      const cols = typedColumns.length > 0 ? typedColumns : [];
      const mappedCols = cols.map((c) => ({
        label: c.label,
        due_date: c.due_date || "",
      }));
      setInstColumns(
        mappedCols.length > 0
          ? mappedCols
          : [{ label: "First", due_date: "" }, { label: "Second", due_date: "" }]
      );
      const cellMap = {};
      (data.cells || []).forEach((cell) => {
        const colIdx = typedColumns.findIndex(
          (c) => c.column_id === cell.column_id
        );
        if (colIdx >= 0) {
          cellMap[`${colIdx}_${cell.fee_type_id}`] = String(cell.amount);
        }
      });
      setInstCells(cellMap);
    } catch {
      setInstColumns([{ label: "First", due_date: "" }, { label: "Second", due_date: "" }]);
      setInstCells({});
    }
  };

  const ordinalLabel = (n) => {
    const words = ["First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth", "Ninth", "Tenth"];
    return words[n - 1] || `${n}th`;
  };

  const addInstColumn = () => {
    setInstColumns((prev) => [
      ...prev,
      { label: ordinalLabel(prev.length + 1), due_date: "" },
    ]);
  };

  const removeInstColumn = (colIdx) => {
    setInstColumns((prev) => prev.filter((_, i) => i !== colIdx));
    // Remap cells
    setInstCells((prev) => {
      const next = {};
      Object.entries(prev).forEach(([key, val]) => {
        const [ci, ftId] = key.split("_");
        const c = parseInt(ci);
        if (c === colIdx) return;
        const newC = c > colIdx ? c - 1 : c;
        next[`${newC}_${ftId}`] = val;
      });
      return next;
    });
  };

  const updateInstColumn = (colIdx, field, value) => {
    setInstColumns((prev) =>
      prev.map((col, i) => (i === colIdx ? { ...col, [field]: value } : col))
    );
  };

  const updateInstCell = (colIdx, feeTypeId, value) => {
    setInstCells((prev) => ({
      ...prev,
      [`${colIdx}_${feeTypeId}`]: value,
    }));
  };

  const getCellAmount = (colIdx, feeTypeId) => {
    const v = instCells[`${colIdx}_${feeTypeId}`];
    return v !== undefined ? v : "";
  };

  const instColTotals = useMemo(() => {
    return instColumns.map((_, colIdx) =>
      (installmentModal?.fee_types || []).reduce((sum, ft) => {
        return sum + parseFloat(getCellAmount(colIdx, ft.fee_type_id) || 0);
      }, 0)
    );
  }, [instColumns, instCells, installmentModal]);

  const instRowTotals = useMemo(() => {
    if (!installmentModal) return {};
    const totals = {};
    (installmentModal.fee_types || []).forEach((ft) => {
      totals[ft.fee_type_id] = instColumns.reduce((sum, _, colIdx) => {
        return sum + parseFloat(getCellAmount(colIdx, ft.fee_type_id) || 0);
      }, 0);
    });
    return totals;
  }, [instColumns, instCells, installmentModal]);

  const instGrandTotal = instColTotals.reduce((s, t) => s + t, 0);

  const handleSaveInstallmentMatrix = async () => {
    if (instColumns.length === 0) {
      Alert.alert("Validation", "Add at least one installment column.");
      return;
    }
    if (instColumns.some((c) => !c.label.trim())) {
      Alert.alert("Validation", "All installment columns must have a label.");
      return;
    }
    const feeTypes = installmentModal?.fee_types || [];
    for (const ft of feeTypes) {
      const rowTotal = instRowTotals[ft.fee_type_id] || 0;
      const expected = parseFloat(ft.fee_amount || 0);
      if (Math.abs(rowTotal - expected) > 0.01) {
        Alert.alert(
          "Validation",
          `Row total for "${ft.fee_type_name}" must equal ₹${expected.toLocaleString()} (currently ₹${rowTotal.toLocaleString()}).`
        );
        return;
      }
    }

    const columns = instColumns.map((col, idx) => ({
      label: col.label,
      due_date: col.due_date || null,
      sort_order: idx,
    }));

    const cells = [];
    feeTypes.forEach((ft) => {
      instColumns.forEach((_, colIdx) => {
        const amt = parseFloat(getCellAmount(colIdx, ft.fee_type_id) || 0);
        cells.push({
          column_index: colIdx,
          fee_type_id: ft.fee_type_id,
          amount: amt,
        });
      });
    });

    try {
      const response = await fetch(
        `${API_URL}/fee-structure/${installmentModal.fee_id}/installments`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            columns,
            cells,
            admission_type: instAdmissionType,
            copy_to: instCopyTo,
          }),
        }
      );
      if (!response.ok) throw new Error("Save failed");
      Alert.alert("Success", `Installment matrix saved for ${[instAdmissionType, ...instCopyTo].join(", ")}.`);
      setInstCopyTo([]);
      fetchData();
      setTimeout(() => setInstallmentModal(null), 1200);
    } catch (error) {
      Alert.alert("Error", "Failed to save installment matrix.");
    }
  };

  // ─── Render Fee Card ────────────────────────────────────
  const renderFeeCard = ({ item: fee }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle}>
          {fee.class_name}
          {fee.admission_type ? ` — ${fee.admission_type}` : " — All"}
        </Text>
        <View style={styles.cardActions}>
          <TouchableOpacity onPress={() => openInstallments(fee)}>
            <Ionicons name="wallet-outline" size={20} color="#F5D800" />
          </TouchableOpacity>
          {isAdmin && (
            <TouchableOpacity onPress={() => openEditModal(fee)}>
              <Ionicons name="create-outline" size={20} color="#5BB8D4" />
            </TouchableOpacity>
          )}
          {isAdmin && (
            <TouchableOpacity onPress={() => setDeleteConfirm(fee)}>
              <Ionicons name="trash-outline" size={20} color="#C0381A" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.cardBody}>
        {fee.fee_types.map((ft) => (
          <View key={ft.fee_type_id} style={styles.feeRow}>
            <Text style={styles.feeName}>{ft.fee_type_name}</Text>
            <Text style={styles.feeAmount}>{formatCurrency(ft.fee_amount)}</Text>
          </View>
        ))}
        <View style={styles.divider} />
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatCurrency(fee.total_fees)}</Text>
        </View>

        {(fee.installment_columns || []).length > 0 && (
          <View style={styles.installmentBox}>
            <Text style={styles.installmentTitle}>
              Installments ({fee.installment_columns.length})
            </Text>
            {fee.installment_columns.map((col, i) => (
              <View key={i} style={styles.installmentRow}>
                <Text style={styles.installmentLabel}>{col.label}</Text>
                {col.due_date && (
                  <Text style={styles.installmentDue}>
                    Due: {formatDate(col.due_date)}
                  </Text>
                )}
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );

  // ─── Render ──────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading fee structures...</Text>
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
        {/* ─── Header ────────────────────────────────────────── */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </TouchableOpacity>
          <View style={styles.headerIcon}>
            <Ionicons name="cash" size={22} color="#fff" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Fee Structure</Text>
            <Text style={styles.headerSub}>
              {fees.length} structure{fees.length !== 1 ? "s" : ""} configured
            </Text>
          </View>
        </View>

        {/* ─── School Selector ───────────────────────────────── */}
        {/* {!schoolIdParam && isAdmin && schools.length > 0 && (
          <View style={styles.schoolSelector}>
            <Text style={styles.schoolLabel}>School:</Text>
            <TouchableOpacity
              style={styles.schoolDropdown}
              onPress={() => {
                // For simplicity, we'll use a simple alert to switch school
                // In production, use a modal with school list
                Alert.alert(
                  "Select School",
                  schools.map((s, i) => `${i + 1}. ${s.name}`).join("\n"),
                  schools.map((s) => ({
                    text: s.name,
                    onPress: () => setSelectedSchool(String(s.school_id)),
                  }))
                );
              }}
            >
              <Text style={styles.schoolDropdownText}>
                {schools.find((s) => String(s.school_id) === selectedSchool)?.name || "Select School"}
              </Text>
              <Ionicons name="chevron-down" size={18} color="#0C1A22" />
            </TouchableOpacity>
          </View>
        )} */}

        {/* ─── Create Button ────────────────────────────────── */}
        {/* {isAdmin && !schoolIdParam && (
          <TouchableOpacity style={styles.createButton} onPress={openCreateModal}>
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.createButtonText}>Create Fee Structure</Text>
          </TouchableOpacity>
        )} */}

        {/* ─── Fee Cards ────────────────────────────────────── */}
        {fees.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="cash-outline" size={48} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No fee structures created yet.</Text>
            <Text style={styles.emptySub}>Create a fee structure to get started.</Text>
          </View>
        ) : (
          <FlatList
            data={fees}
            keyExtractor={(item) => String(item.fee_id)}
            renderItem={renderFeeCard}
            scrollEnabled={false}
            contentContainerStyle={styles.cardList}
          />
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* ─── Create/Edit Modal ─────────────────────────────── */}
      <Modal visible={modalOpen} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              {editingFee ? "Edit Fee Structure" : "Create Fee Structure"}
            </Text>

            {/* Admission Type */}
            <View style={styles.field}>
              <Text style={styles.label}>Admission Type</Text>
              <TouchableOpacity
                style={styles.dropdown}
                onPress={() => setShowAdmissionPicker(true)}
              >
                <Text style={styles.dropdownText}>
                  {feeAdmissionType === "all" ? "All" : feeAdmissionType}
                </Text>
                <Ionicons name="chevron-down" size={18} color="#64748B" />
              </TouchableOpacity>
            </View>

            {/* Class Selection */}
            <View style={styles.field}>
              <Text style={styles.label}>Select Classes</Text>
              <View style={styles.classesContainer}>
                {classes.map((cls) => {
                  const isSelected = selectedClasses.includes(cls.class_id);
                  const hasFees = fees.some((f) => f.class_id === cls.class_id);
                  return (
                    <TouchableOpacity
                      key={cls.class_id}
                      style={[styles.classChip, isSelected && styles.classChipSelected]}
                      onPress={() => toggleClass(cls.class_id)}
                    >
                      <Text
                        style={[
                          styles.classChipText,
                          isSelected && styles.classChipTextSelected,
                        ]}
                      >
                        {cls.class_name}
                        {hasFees ? " ✓" : ""}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <View style={styles.classActions}>
                <TouchableOpacity
                  style={styles.classAction}
                  onPress={() => setSelectedClasses(classes.map((c) => c.class_id))}
                >
                  <Text style={styles.classActionText}>Select All</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.classAction}
                  onPress={() => setSelectedClasses([])}
                >
                  <Text style={styles.classActionText}>Clear</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Fee Types */}
            <View style={styles.field}>
              <Text style={styles.label}>Fee Types</Text>
              {feeTypes.map((ft, idx) => (
                <View key={idx} style={styles.feeTypeRow}>
                  <TextInput
                    style={[styles.input, styles.feeNameInput]}
                    placeholder="Fee Name"
                    value={ft.fee_type_name}
                    onChangeText={(v) => updateFeeType(idx, "fee_type_name", v)}
                  />
                  <TextInput
                    style={[styles.input, styles.feeAmountInput]}
                    placeholder="Amount"
                    keyboardType="numeric"
                    value={ft.fee_amount}
                    onChangeText={(v) => updateFeeType(idx, "fee_amount", v)}
                  />
                  {feeTypes.length > 1 && (
                    <TouchableOpacity onPress={() => removeFeeType(idx)}>
                      <Ionicons name="trash-outline" size={20} color="#C0381A" />
                    </TouchableOpacity>
                  )}
                </View>
              ))}
              <TouchableOpacity style={styles.addFeeButton} onPress={addFeeType}>
                <Ionicons name="add" size={18} color="#5BB8D4" />
                <Text style={styles.addFeeButtonText}>Add Fee Type</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.totalModalRow}>
              <Text style={styles.totalModalLabel}>Total</Text>
              <Text style={styles.totalModalValue}>{formatCurrency(totalFees)}</Text>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalOpen(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={validateAndConfirm}
              >
                <Text style={styles.saveButtonText}>
                  {editingFee ? "Update" : `Apply to ${selectedClasses.length} Class(es)`}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Admission Type Picker Modal ───────────────────── */}
      <Modal visible={showAdmissionPicker} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.pickerModal}>
            <Text style={styles.modalTitle}>Admission Type</Text>
            {["all", "Fresh", "Regular", "Re-Admission"].map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.pickerItem,
                  feeAdmissionType === type && styles.pickerItemSelected,
                ]}
                onPress={() => {
                  setFeeAdmissionType(type);
                  setShowAdmissionPicker(false);
                }}
              >
                <Text
                  style={[
                    styles.pickerItemText,
                    feeAdmissionType === type && styles.pickerItemTextSelected,
                  ]}
                >
                  {type === "all" ? "All" : type}
                </Text>
                {feeAdmissionType === type && (
                  <Ionicons name="checkmark" size={18} color="#0C1A22" />
                )}
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={styles.pickerCancel}
              onPress={() => setShowAdmissionPicker(false)}
            >
              <Text style={styles.pickerCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ─── Delete Confirmation ───────────────────────────── */}
      <Modal visible={!!deleteConfirm} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.confirmModal}>
            <Text style={styles.confirmTitle}>Confirm Deletion</Text>
            <Text style={styles.confirmMessage}>
              Are you sure you want to delete the fee structure for{" "}
              {deleteConfirm?.class_name}? This cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setDeleteConfirm(null)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.deleteButton]}
                onPress={handleDelete}
              >
                <Text style={styles.deleteButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Apply Confirmation ────────────────────────────── */}
      <Modal visible={applyConfirm} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.confirmModal}>
            <Text style={styles.confirmTitle}>Confirm Fee Structure</Text>
            <Text style={styles.confirmMessage}>
              Apply this fee structure ({formatCurrency(totalFees)}) to{" "}
              {selectedClasses.length} class(es)? This will overwrite any existing structure.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setApplyConfirm(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSubmit}
              >
                <Text style={styles.saveButtonText}>Confirm & Apply</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Installment Matrix Modal ──────────────────────── */}
      <Modal visible={!!installmentModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.installmentModalContainer}>
            <Text style={styles.modalTitle}>
              Installment Matrix — {installmentModal?.class_name}
              {installmentModal?.admission_type
                ? ` (${installmentModal.admission_type})`
                : " (All)"}
            </Text>
            <Text style={styles.installmentSub}>
              Each row total must equal the fee head's total amount.
            </Text>

            {/* Admission Type Tabs */}
            {!installmentModal?.admission_type && (
              <View style={styles.tabsContainer}>
                {ADMISSION_TYPES.map((type) => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.tab,
                      instAdmissionType === type && styles.tabActive,
                    ]}
                    onPress={() => {
                      setInstAdmissionType(type);
                      setInstCopyTo([]);
                      loadInstallmentForType(installmentModal.fee_id, type);
                    }}
                  >
                    <Text
                      style={[
                        styles.tabText,
                        instAdmissionType === type && styles.tabTextActive,
                      ]}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Copy to checkboxes */}
            {!installmentModal?.admission_type && (
              <View style={styles.copyContainer}>
                <Text style={styles.copyLabel}>Also apply to:</Text>
                {ADMISSION_TYPES.filter((t) => t !== instAdmissionType).map(
                  (type) => (
                    <TouchableOpacity
                      key={type}
                      style={styles.copyCheckboxRow}
                      onPress={() =>
                        setInstCopyTo((prev) =>
                          prev.includes(type)
                            ? prev.filter((x) => x !== type)
                            : [...prev, type]
                        )
                      }
                    >
                      <View
                        style={[
                          styles.copyCheckbox,
                          instCopyTo.includes(type) && styles.copyCheckboxChecked,
                        ]}
                      >
                        {instCopyTo.includes(type) && (
                          <Ionicons name="checkmark" size={12} color="#fff" />
                        )}
                      </View>
                      <Text style={styles.copyCheckboxText}>{type}</Text>
                    </TouchableOpacity>
                  )
                )}
              </View>
            )}

            {/* Installment Columns */}
            <View style={styles.instColumnsContainer}>
              <Text style={styles.instColumnsLabel}>Installment Columns:</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {instColumns.map((col, colIdx) => (
                  <View key={colIdx} style={styles.instColumn}>
                    <TextInput
                      style={styles.instColumnInput}
                      placeholder="Label"
                      value={col.label}
                      onChangeText={(v) => updateInstColumn(colIdx, "label", v)}
                    />
                    <TextInput
                      style={[styles.instColumnInput, styles.instDateInput]}
                      placeholder="Due date"
                      value={col.due_date}
                      onChangeText={(v) => updateInstColumn(colIdx, "due_date", v)}
                    />
                    {instColumns.length > 1 && (
                      <TouchableOpacity onPress={() => removeInstColumn(colIdx)}>
                        <Ionicons name="close-circle" size={20} color="#C0381A" />
                      </TouchableOpacity>
                    )}
                  </View>
                ))}
                {isAdmin && (
                  <TouchableOpacity style={styles.addInstColumn} onPress={addInstColumn}>
                    <Ionicons name="add" size={18} color="#5BB8D4" />
                    <Text style={styles.addInstColumnText}>Add</Text>
                  </TouchableOpacity>
                )}
              </ScrollView>
            </View>

            {/* Matrix Table */}
            <ScrollView horizontal showsHorizontalScrollIndicator={true}>
              <View style={styles.matrixTable}>
                <View style={styles.matrixHeaderRow}>
                  <Text style={[styles.matrixCell, styles.matrixHeader, { minWidth: 120 }]}>
                    Fee Head
                  </Text>
                  {instColumns.map((col, colIdx) => (
                    <Text
                      key={colIdx}
                      style={[styles.matrixCell, styles.matrixHeader, { minWidth: 80 }]}
                    >
                      {col.label || `Col ${colIdx + 1}`}
                    </Text>
                  ))}
                  <Text style={[styles.matrixCell, styles.matrixHeader, { minWidth: 80 }]}>
                    Total
                  </Text>
                </View>

                {(installmentModal?.fee_types || []).map((ft) => {
                  const rowTotal = instRowTotals[ft.fee_type_id] || 0;
                  const expected = parseFloat(ft.fee_amount || 0);
                  const rowOk = Math.abs(rowTotal - expected) < 0.01;
                  return (
                    <View key={ft.fee_type_id} style={styles.matrixRow}>
                      <Text style={[styles.matrixCell, { minWidth: 120 }]}>
                        {ft.fee_type_name}
                      </Text>
                      {instColumns.map((_, colIdx) => (
                        <TextInput
                          key={colIdx}
                          style={[styles.matrixCell, styles.matrixCellInput, { minWidth: 80 }]}
                          value={getCellAmount(colIdx, ft.fee_type_id)}
                          onChangeText={(v) =>
                            updateInstCell(colIdx, ft.fee_type_id, v)
                          }
                          keyboardType="numeric"
                          placeholder="0"
                        />
                      ))}
                      <Text
                        style={[
                          styles.matrixCell,
                          { minWidth: 80, fontWeight: "bold" },
                          rowOk ? { color: "#2E7D60" } : { color: "#C0381A" },
                        ]}
                      >
                        ₹{rowTotal.toLocaleString()}
                        {!rowOk && (
                          <Text style={styles.matrixError}>
                            {"\n"}need ₹{expected.toLocaleString()}
                          </Text>
                        )}
                      </Text>
                    </View>
                  );
                })}

                {/* Footer totals */}
                <View style={[styles.matrixRow, styles.matrixFooter]}>
                  <Text style={[styles.matrixCell, { fontWeight: "bold", minWidth: 120 }]}>
                    Total
                  </Text>
                  {instColTotals.map((colTotal, colIdx) => (
                    <Text
                      key={colIdx}
                      style={[styles.matrixCell, { minWidth: 80, fontWeight: "bold" }]}
                    >
                      ₹{colTotal.toLocaleString()}
                    </Text>
                  ))}
                  <Text
                    style={[styles.matrixCell, { minWidth: 80, fontWeight: "bold" }]}
                  >
                    ₹{instGrandTotal.toLocaleString()}
                  </Text>
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setInstallmentModal(null)}
              >
                <Text style={styles.cancelButtonText}>
                  {isAdmin ? "Cancel" : "Close"}
                </Text>
              </TouchableOpacity>
              {isAdmin && (
                <TouchableOpacity
                  style={[styles.modalButton, styles.saveButton]}
                  onPress={handleSaveInstallmentMatrix}
                >
                  <Text style={styles.saveButtonText}>Save Matrix</Text>
                </TouchableOpacity>
              )}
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
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  backButton: {
    marginRight: 12,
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
    fontWeight: "700",
    color: "#0C1A22",
  },
  headerSub: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },
  schoolSelector: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  schoolLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e293b",
    marginRight: 8,
  },
  schoolDropdown: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    justifyContent: "space-between",
  },
  schoolDropdownText: {
    fontSize: 14,
    color: "#0C1A22",
  },
  createButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0C1A22",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    marginBottom: 16,
    alignSelf: "flex-start",
  },
  createButtonText: {
    color: "#fff",
    fontWeight: "600",
    marginLeft: 6,
  },
  cardList: {
    paddingBottom: 8,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
  },
  cardHeader: {
    backgroundColor: "#0C1A22",
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fff",
  },
  cardActions: {
    flexDirection: "row",
    gap: 12,
  },
  cardBody: {
    padding: 16,
  },
  feeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
  },
  feeName: {
    fontSize: 14,
    color: "#1B3A50",
  },
  feeAmount: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C1A22",
  },
  divider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginVertical: 8,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
  },
  totalValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#2E7D60",
  },
  installmentBox: {
    backgroundColor: "rgba(91,184,212,0.06)",
    borderRadius: 8,
    padding: 10,
    marginTop: 8,
  },
  installmentTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#3A95AF",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  installmentRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 2,
  },
  installmentLabel: {
    fontSize: 13,
    color: "#1B3A50",
  },
  installmentDue: {
    fontSize: 12,
    color: "#64748B",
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

  // ── Modal Styles ────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalContainer: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 32,
    maxHeight: "90%",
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
  dropdown: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  dropdownText: {
    fontSize: 14,
    color: "#0C1A22",
  },
  classesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  classChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#fff",
  },
  classChipSelected: {
    backgroundColor: "#1B3A50",
    borderColor: "#1B3A50",
  },
  classChipText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0C1A22",
  },
  classChipTextSelected: {
    color: "#fff",
  },
  classActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 6,
  },
  classAction: {
    paddingVertical: 4,
  },
  classActionText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#5BB8D4",
  },
  feeTypeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: "#fff",
    color: "#0C1A22",
  },
  feeNameInput: {
    flex: 2,
  },
  feeAmountInput: {
    flex: 1,
  },
  addFeeButton: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  addFeeButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#5BB8D4",
    marginLeft: 4,
  },
  totalModalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    marginTop: 4,
  },
  totalModalLabel: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
  },
  totalModalValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#2E7D60",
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
  deleteButton: {
    backgroundColor: "#C0381A",
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  confirmModal: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: width - 48,
  },
  confirmTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    textAlign: "center",
    marginBottom: 8,
  },
  confirmMessage: {
    fontSize: 14,
    color: "#475569",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 16,
  },

  // ── Picker Modal ─────────────────────────────────────────
  pickerModal: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 48,
  },
  pickerItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  pickerItemSelected: {
    backgroundColor: "rgba(0,0,0,0.02)",
  },
  pickerItemText: {
    fontSize: 16,
    color: "#0C1A22",
  },
  pickerItemTextSelected: {
    fontWeight: "600",
  },
  pickerCancel: {
    paddingVertical: 12,
    marginTop: 8,
  },
  pickerCancelText: {
    fontSize: 16,
    color: "#EF4444",
    textAlign: "center",
    fontWeight: "600",
  },

  // ── Installment Modal ──────────────────────────────────
  installmentModalContainer: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 16,
    maxHeight: "90%",
  },
  installmentSub: {
    fontSize: 13,
    color: "#64748B",
    textAlign: "center",
    marginBottom: 12,
  },
  tabsContainer: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    marginBottom: 12,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 8,
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: "#0C1A22",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
  },
  tabTextActive: {
    color: "#0C1A22",
  },
  copyContainer: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    backgroundColor: "rgba(245,216,0,0.06)",
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(201,168,0,0.2)",
  },
  copyLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#7A6400",
    marginRight: 12,
  },
  copyCheckboxRow: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 12,
  },
  copyCheckbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#CBD5E1",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 4,
  },
  copyCheckboxChecked: {
    backgroundColor: "#C9A800",
    borderColor: "#C9A800",
  },
  copyCheckboxText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0C1A22",
  },
  instColumnsContainer: {
    marginBottom: 12,
  },
  instColumnsLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1B3A50",
    marginBottom: 4,
  },
  instColumn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(91,184,212,0.08)",
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 4,
    marginRight: 6,
  },
  instColumnInput: {
    fontSize: 13,
    paddingHorizontal: 6,
    paddingVertical: 4,
    minWidth: 70,
    backgroundColor: "#fff",
    borderRadius: 4,
    marginHorizontal: 2,
  },
  instDateInput: {
    minWidth: 90,
  },
  addInstColumn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(91,184,212,0.1)",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  addInstColumnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#5BB8D4",
  },
  matrixTable: {
    minWidth: "100%",
  },
  matrixHeaderRow: {
    flexDirection: "row",
    backgroundColor: "#F0F7FA",
    borderBottomWidth: 2,
    borderBottomColor: "#E2E8F0",
    paddingVertical: 6,
  },
  matrixRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    paddingVertical: 4,
  },
  matrixFooter: {
    backgroundColor: "#F8FAFC",
    borderTopWidth: 2,
    borderTopColor: "#E2E8F0",
    fontWeight: "bold",
  },
  matrixCell: {
    paddingHorizontal: 6,
    paddingVertical: 4,
    fontSize: 12,
    color: "#0C1A22",
    textAlign: "center",
    minWidth: 60,
  },
  matrixHeader: {
    fontWeight: "700",
    color: "#1B3A50",
    fontSize: 12,
  },
  matrixCellInput: {
    backgroundColor: "#fff",
    borderRadius: 4,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 4,
    paddingVertical: 2,
    fontSize: 12,
    textAlign: "center",
  },
  matrixError: {
    fontSize: 10,
    color: "#C0381A",
  },
});

