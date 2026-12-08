
// screens/EditNoticeScreen.js
import React, { useState, useEffect, useCallback, useContext } from "react";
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
  Dimensions,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

// ─── Constants ──────────────────────────────────────────────
const CATEGORIES = ["Academic", "Event", "Meeting", "Competition", "General"];
const PRIORITIES = ["High", "Medium", "Low"];

// ─── House filtering ──────────────────────────────────────
const JUNIOR_HOUSES = ["Pelvat", "Coppel", "Dufresne"];
const SENIOR_HOUSES = ["S.F.S.", "Don Bosco"];

const getHouseTheme = (houseName) => {
  const themes = {
    Pelvat: { bg: "rgba(255,59,48,0.12)", color: "#ff3b30" },
    Coppel: { bg: "rgba(0,122,255,0.12)", color: "#007aff" },
    Dufresne: { bg: "rgba(52,199,89,0.12)", color: "#34c759" },
    "S.F.S.": { bg: "rgba(255,204,0,0.16)", color: "#ffcc00" },
    "Don Bosco": { bg: "rgba(175,82,222,0.12)", color: "#af52de" },
  };
  return themes[houseName] || { bg: "rgba(12,26,34,0.07)", color: "#475569" };
};

const filterHousesForClasses = (allHouses, classNames) => {
  if (!allHouses || allHouses.length === 0) return [];
  const hasSenior = classNames.some((cls) => cls === "11" || cls === "12");
  const hasJunior = classNames.some((cls) => cls !== "11" && cls !== "12");
  if (hasSenior && hasJunior) return allHouses;
  const allowedNames = hasSenior ? SENIOR_HOUSES : JUNIOR_HOUSES;
  return allHouses.filter((h) => allowedNames.includes(h.name));
};

// ─── Main Component ──────────────────────────────────────
export default function EditNoticeScreen({ navigation, route }) {
  const { userData } = useContext(AuthContext);
  const { noticeId, schoolId } = route.params || {};

  // ─── State ──────────────────────────────────────────────
  const [form, setForm] = useState({
    title: "",
    content: "",
    category: "General",
    priority: "Medium",
  });
  const [classes, setClasses] = useState([]);
  const [selectedClasses, setSelectedClasses] = useState([]);
  const [allHouses, setAllHouses] = useState([]);
  const [eligibleHouses, setEligibleHouses] = useState([]);
  const [selectedHouses, setSelectedHouses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingNotice, setFetchingNotice] = useState(true);
  const [fetchingClasses, setFetchingClasses] = useState(true);

  // Dropdown modals
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [priorityModalVisible, setPriorityModalVisible] = useState(false);

  // ─── Fetch Notice Data ──────────────────────────────────
  useEffect(() => {
    if (!noticeId) {
      Alert.alert("Error", "No notice ID provided.");
      navigation.goBack();
      return;
    }

    const fetchNotice = async () => {
      try {
        const response = await fetch(`${API_URL}/notices/${noticeId}`);
        if (!response.ok) throw new Error("Failed to fetch");
        const data = await response.json();
        setForm({
          title: data.title || "",
          content: data.content || "",
          category: data.category || "General",
          priority: data.priority || "Medium",
        });
        setSelectedClasses(Array.isArray(data.target_classes) ? data.target_classes : []);
        setSelectedHouses(Array.isArray(data.target_houses) ? data.target_houses : []);
      } catch (error) {
        Alert.alert("Error", "Failed to load notice.");
      } finally {
        setFetchingNotice(false);
      }
    };

    fetchNotice();
  }, [noticeId]);


  // ─── Fetch Classes & Houses ──────────────────────────────
  useEffect(() => {
    const fetchData = async () => {
      if (!schoolId) {
        setFetchingClasses(false);
        return;
      }
      try {
        const [classesRes, housesRes] = await Promise.all([
          fetch(`${API_URL}/classes?school_id=${schoolId}`),
          fetch(`${API_URL}/houses`),
        ]);
        const classesData = await classesRes.json();
        const housesData = await housesRes.json();

        // Extract and sort class names
        const classNames = [...new Set(classesData.map((c) => c.class_name))];
        const order = { Nursery: 1, "JR KG": 2, "SR KG": 3 };
        const sorted = classNames.sort((a, b) => {
          if (order[a] && order[b]) return order[a] - order[b];
          if (order[a]) return -1;
          if (order[b]) return 1;
          const na = parseInt(a),
            nb = parseInt(b);
          if (!isNaN(na) && !isNaN(nb)) return na - nb;
          return a.localeCompare(b);
        });
        setClasses(sorted);

        // Filter houses based on classes
        const houseList = Array.isArray(housesData) ? housesData : [];
        setAllHouses(houseList);
        const eligible = filterHousesForClasses(houseList, sorted);
        setEligibleHouses(eligible);
      } catch (error) {
        Alert.alert("Error", "Failed to load data.");
      } finally {
        setFetchingClasses(false);
      }
    };
    fetchData();
  }, [schoolId]);

  // ─── Handlers ─────────────────────────────────────────────
  const allClassesSelected = classes.length > 0 && selectedClasses.length === classes.length;
  const someClassesSelected = selectedClasses.length > 0 && !allClassesSelected;

  const handleSelectAllClasses = () => {
    setSelectedClasses(allClassesSelected ? [] : [...classes]);
  };

  const toggleClass = (cls) => {
    setSelectedClasses((prev) =>
      prev.includes(cls) ? prev.filter((c) => c !== cls) : [...prev, cls]
    );
  };

  const allHousesSelected = eligibleHouses.length > 0 && selectedHouses.length === eligibleHouses.length;
  const someHousesSelected = selectedHouses.length > 0 && !allHousesSelected;

  const handleSelectAllHouses = () => {
    setSelectedHouses(
      allHousesSelected ? [] : eligibleHouses.map((h) => h.name)
    );
  };

  const toggleHouse = (houseName) => {
    setSelectedHouses((prev) =>
      prev.includes(houseName) ? prev.filter((h) => h !== houseName) : [...prev, houseName]
    );
  };

  const handleSubmit = async () => {
    if (!form.title.trim()) {
      Alert.alert("Validation", "Notice title is required.");
      return;
    }
    if (!form.content.trim()) {
      Alert.alert("Validation", "Notice content is required.");
      return;
    }
    if (selectedClasses.length === 0) {
      Alert.alert("Validation", "Select at least one class.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        title: form.title.trim(),
        content: form.content.trim(),
        category: form.category,
        priority: form.priority,
        target_classes: selectedClasses,
        target_houses: selectedHouses,
      };
      const response = await fetch(`${API_URL}/notices/${noticeId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Failed to update");
      Alert.alert("Success", "Notice updated successfully.");
      navigation.goBack();
    } catch (error) {
      Alert.alert("Error", "Failed to update notice.");
    } finally {
      setLoading(false);
    }
  };

  // ─── Render Dropdown Modal ─────────────────────────────
  const renderDropdownModal = (visible, setVisible, options, selected, onSelect, title) => (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>{title}</Text>
          {options.map((opt) => (
            <TouchableOpacity
              key={opt}
              style={[styles.modalItem, selected === opt && styles.modalItemActive]}
              onPress={() => {
                onSelect(opt);
                setVisible(false);
              }}
            >
              <Text style={[styles.modalItemText, selected === opt && styles.modalItemTextActive]}>
                {opt}
              </Text>
              {selected === opt && <Ionicons name="checkmark" size={18} color="#0C1A22" />}
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.modalCancel} onPress={() => setVisible(false)}>
            <Text style={styles.modalCancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  // ─── Loading State ──────────────────────────────────────
  if (fetchingNotice) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#5BB8D4" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading notice...</Text>
      </SafeAreaView>
    );
  }

  // ─── Render ──────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* ─── Header ──────────────────────────────────────────── */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </TouchableOpacity>
          <View style={styles.headerIcon}>
            <Ionicons name="megaphone" size={20} color="#fff" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Edit Notice</Text>
            <Text style={styles.headerSub}>Update notice details</Text>
          </View>
        </View>

        {/* ─── Form Card ───────────────────────────────────────── */}
        <View style={styles.card}>
          {/* Title */}
          <View style={styles.field}>
            <Text style={styles.label}>Notice Title <Text style={styles.required}>*</Text></Text>
            <TextInput
              style={styles.input}
              value={form.title}
              onChangeText={(v) => setForm({ ...form, title: v })}
              placeholder="Enter title"
              placeholderTextColor="#94A3B8"
            />
          </View>

          {/* Content */}
          <View style={styles.field}>
            <Text style={styles.label}>Notice Content <Text style={styles.required}>*</Text></Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={form.content}
              onChangeText={(v) => setForm({ ...form, content: v })}
              placeholder="Enter content"
              placeholderTextColor="#94A3B8"
              multiline
              numberOfLines={5}
              textAlignVertical="top"
            />
          </View>

          {/* Category + Priority */}
          <View style={styles.row}>
            <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
              <Text style={styles.label}>Category</Text>
              <TouchableOpacity style={styles.dropdown} onPress={() => setCategoryModalVisible(true)}>
                <Text style={styles.dropdownText}>{form.category}</Text>
                <Ionicons name="chevron-down" size={18} color="#64748B" />
              </TouchableOpacity>
            </View>
            <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
              <Text style={styles.label}>Priority</Text>
              <TouchableOpacity style={styles.dropdown} onPress={() => setPriorityModalVisible(true)}>
                <Text style={styles.dropdownText}>{form.priority}</Text>
                <Ionicons name="chevron-down" size={18} color="#64748B" />
              </TouchableOpacity>
            </View>
          </View>

          {/* ─── Class Selection ───────────────────────────────── */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="school-outline" size={18} color="#5BB8D4" />
              <Text style={styles.sectionTitle}>
                Target Classes <Text style={styles.required}>*</Text>
              </Text>
              {selectedClasses.length > 0 && (
                <View style={styles.selectionChip}>
                  <Text style={styles.selectionChipText}>{selectedClasses.length} selected</Text>
                </View>
              )}
            </View>

            <View style={styles.checkboxContainer}>
              {/* Select All */}
              <TouchableOpacity
                style={styles.checkboxRow}
                onPress={handleSelectAllClasses}
              >
                <View style={[styles.checkbox, (allClassesSelected || someClassesSelected) && styles.checkboxChecked]}>
                  {allClassesSelected && <Ionicons name="checkmark" size={14} color="#fff" />}
                  {someClassesSelected && <Ionicons name="remove" size={14} color="#fff" />}
                </View>
                <Text style={styles.checkboxLabel}>
                  {allClassesSelected ? "Deselect All" : "Select All Classes"}
                </Text>
              </TouchableOpacity>

              {fetchingClasses ? (
                <ActivityIndicator size="small" color="#5BB8D4" style={{ marginVertical: 12 }} />
              ) : classes.length === 0 ? (
                <Text style={styles.noDataText}>No classes found for this school.</Text>
              ) : (
                <View style={styles.classGrid}>
                  {classes.map((cls) => (
                    <TouchableOpacity
                      key={cls}
                      style={styles.checkboxRow}
                      onPress={() => toggleClass(cls)}
                    >
                      <View style={[styles.checkbox, selectedClasses.includes(cls) && styles.checkboxChecked]}>
                        {selectedClasses.includes(cls) && <Ionicons name="checkmark" size={14} color="#fff" />}
                      </View>
                      <Text style={styles.checkboxLabel}>{cls}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            {/* Selected classes chips */}
            {selectedClasses.length > 0 && (
              <View style={styles.chipRow}>
                {selectedClasses.map((cls) => (
                  <View key={cls} style={styles.chip}>
                    <Text style={styles.chipText}>{cls}</Text>
                    <TouchableOpacity onPress={() => toggleClass(cls)}>
                      <Ionicons name="close-circle" size={16} color="#1B3A50" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* ─── House Selection ───────────────────────────────── */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name="home-outline" size={18} color="#5BB8D4" />
              <Text style={styles.sectionTitle}>Target Houses</Text>
              <Text style={styles.sectionSub}>(optional — leave blank to target all houses)</Text>
              {selectedHouses.length > 0 && (
                <View style={styles.selectionChip}>
                  <Text style={styles.selectionChipText}>{selectedHouses.length} selected</Text>
                </View>
              )}
            </View>

            <View style={styles.checkboxContainer}>
              {/* Select All Houses */}
              <TouchableOpacity
                style={styles.checkboxRow}
                onPress={handleSelectAllHouses}
              >
                <View style={[styles.checkbox, (allHousesSelected || someHousesSelected) && styles.checkboxChecked]}>
                  {allHousesSelected && <Ionicons name="checkmark" size={14} color="#fff" />}
                  {someHousesSelected && <Ionicons name="remove" size={14} color="#fff" />}
                </View>
                <Text style={styles.checkboxLabel}>
                  {allHousesSelected ? "Deselect All Houses" : "Select All Houses"}
                </Text>
              </TouchableOpacity>

              {eligibleHouses.length === 0 ? (
                <Text style={styles.noDataText}>No houses available for this school's classes.</Text>
              ) : (
                <View style={styles.houseGrid}>
                  {eligibleHouses.map((house) => {
                    const houseName = house.name;
                    const theme = getHouseTheme(houseName);
                    const isChecked = selectedHouses.includes(houseName);
                    return (
                      <TouchableOpacity
                        key={house.house_id || houseName}
                        style={[
                          styles.houseItem,
                          isChecked && { backgroundColor: theme.bg, borderColor: theme.color },
                        ]}
                        onPress={() => toggleHouse(houseName)}
                      >
                        <View style={[styles.checkbox, isChecked && styles.checkboxChecked]}>
                          {isChecked && <Ionicons name="checkmark" size={14} color="#fff" />}
                        </View>
                        {house.crest_path ? (
                          <Image
                            source={{ uri: `${API_URL}${house.crest_path}` }}
                            style={styles.houseCrest}
                          />
                        ) : (
                          <View style={[styles.houseBadge, { backgroundColor: theme.bg }]}>
                            <Ionicons name="shield-outline" size={14} color={theme.color} />
                          </View>
                        )}
                        <Text style={[styles.houseName, isChecked && { color: theme.color, fontWeight: "700" }]}>
                          {houseName} House
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>

            {/* Selected houses chips */}
            {selectedHouses.length > 0 && (
              <View style={styles.chipRow}>
                {selectedHouses.map((name) => {
                  const theme = getHouseTheme(name);
                  return (
                    <View key={name} style={[styles.chip, { borderColor: theme.color + "30", backgroundColor: theme.bg }]}>
                      <Text style={[styles.chipText, { color: theme.color }]}>{name} House</Text>
                      <TouchableOpacity onPress={() => toggleHouse(name)}>
                        <Ionicons name="close-circle" size={16} color={theme.color} />
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </View>
            )}
          </View>

          {/* ─── Actions ────────────────────────────────────────── */}
          <View style={styles.actionRow}>
            <TouchableOpacity style={[styles.actionBtn, styles.cancelBtn]} onPress={() => navigation.goBack()}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, styles.submitBtn]} onPress={handleSubmit} disabled={loading}>
              {loading ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.submitBtnText}>Save Changes</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* ─── Category Modal ──────────────────────────────────── */}
      {renderDropdownModal(
        categoryModalVisible,
        setCategoryModalVisible,
        CATEGORIES,
        form.category,
        (val) => setForm({ ...form, category: val }),
        "Select Category"
      )}

      {/* ─── Priority Modal ──────────────────────────────────── */}
      {renderDropdownModal(
        priorityModalVisible,
        setPriorityModalVisible,
        PRIORITIES,
        form.priority,
        (val) => setForm({ ...form, priority: val }),
        "Select Priority"
      )}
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
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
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
  required: {
    color: "#EF4444",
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
    height: 100,
    textAlignVertical: "top",
  },
  row: {
    flexDirection: "row",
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
  section: {
    marginTop: 8,
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0C1A22",
  },
  sectionSub: {
    fontSize: 12,
    color: "#64748B",
  },
  selectionChip: {
    backgroundColor: "rgba(91,184,212,0.15)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  selectionChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#1B3A50",
  },
  checkboxContainer: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    overflow: "hidden",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    gap: 10,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#CBD5E1",
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxChecked: {
    backgroundColor: "#0C1A22",
    borderColor: "#0C1A22",
  },
  checkboxLabel: {
    fontSize: 14,
    color: "#0C1A22",
  },
  classGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  noDataText: {
    fontSize: 13,
    color: "#64748B",
    paddingVertical: 8,
  },
  houseGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingVertical: 8,
  },
  houseItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "transparent",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#f8fafc",
  },
  houseCrest: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  houseBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  houseName: {
    fontSize: 13,
    color: "#0C1A22",
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(91,184,212,0.12)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(91,184,212,0.3)",
    gap: 4,
  },
  chipText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1B3A50",
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 16,
  },
  actionBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 80,
    alignItems: "center",
  },
  cancelBtn: {
    backgroundColor: "#F1F5F9",
  },
  cancelBtnText: {
    color: "#475569",
    fontWeight: "600",
  },
  submitBtn: {
    backgroundColor: "#0C1A22",
  },
  submitBtnText: {
    color: "#fff",
    fontWeight: "600",
  },
  // ── Modal ──────────────────────────────────────────────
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
    padding: 20,
    width: width - 48,
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    textAlign: "center",
    marginBottom: 12,
  },
  modalItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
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




