
import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import {API_URL} from "@env"

const { width } = Dimensions.get("window");
const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// ─── Helper ──────────────────────────────────────────────
const toInputDate = (val) => {
  if (!val) return "";
  const d = new Date(val);
  return d.toISOString().split("T")[0];
};

// ─── Main Component ──────────────────────────────────────
export default function EditExperienceCertificateScreen({ navigation, route }) {
  const { certId } = route.params || {};
  const schoolId = route.params?.schoolId || 1;

  // ─── State ──────────────────────────────────────────────
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    full_name: "",
    designation: "",
    role: "",
    appointment_date: "",
    leaving_date: "",
    issued_date: "",
  });

  // Date picker states
  const [showAppointmentPicker, setShowAppointmentPicker] = useState(false);
  const [showLeavingPicker, setShowLeavingPicker] = useState(false);
  const [showIssuedPicker, setShowIssuedPicker] = useState(false);

  // ─── Fetch Certificate ──────────────────────────────────
  const fetchCertificate = useCallback(async () => {
    if (!certId) {
      Alert.alert("Error", "No certificate ID provided.");
      navigation.goBack();
      return;
    }
    setLoading(true);
    try {
      const url = `${API_URL}/experience-certificates/${certId}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch");
      const data = await response.json();
      setForm({
        full_name: data.full_name || "",
        designation: data.designation || "",
        role: data.role || "",
        appointment_date: toInputDate(data.appointment_date),
        leaving_date: toInputDate(data.leaving_date),
        issued_date: toInputDate(data.issued_date),
      });
    } catch (error) {
      Alert.alert("Error", "Failed to load certificate.");
    } finally {
      setLoading(false);
    }
  }, [certId]);

  useEffect(() => {
    fetchCertificate();
  }, [fetchCertificate]);

  // ─── Save ──────────────────────────────────────────────────
  const handleSave = async () => {
    if (!form.full_name.trim() || !form.designation.trim()) {
      Alert.alert("Validation", "Full Name and Designation are required.");
      return;
    }
    setSaving(true);
    try {
      const url = `${API_URL}/experience-certificates/${certId}`;
      const response = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!response.ok) throw new Error("Save failed");
      Alert.alert("Success", "Certificate updated.");
      navigation.goBack();
    } catch (error) {
      Alert.alert("Error", "Failed to update certificate.");
    } finally {
      setSaving(false);
    }
  };

  // ─── Render ──────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#5BB8D4" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* ─── Header ──────────────────────────────────────────── */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Experience Certificate</Text>
        </View>

        {/* ─── Form ───────────────────────────────────────────── */}
        <View style={styles.card}>
          <View style={styles.field}>
            <Text style={styles.label}>Full Name <Text style={styles.required}>*</Text></Text>
            <TextInput
              style={styles.input}
              value={form.full_name}
              onChangeText={(v) => setForm({ ...form, full_name: v })}
              placeholder="Enter full name"
              placeholderTextColor="#94A3B8"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Designation <Text style={styles.required}>*</Text></Text>
            <TextInput
              style={styles.input}
              value={form.designation}
              onChangeText={(v) => setForm({ ...form, designation: v })}
              placeholder="Enter designation"
              placeholderTextColor="#94A3B8"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Role</Text>
            <TextInput
              style={styles.input}
              value={form.role}
              onChangeText={(v) => setForm({ ...form, role: v })}
              placeholder="Enter role (optional)"
              placeholderTextColor="#94A3B8"
            />
            <Text style={styles.helperText}>Optional</Text>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Appointment Date</Text>
            <TouchableOpacity style={styles.dateButton} onPress={() => setShowAppointmentPicker(true)}>
              <Text style={form.appointment_date ? styles.dateText : styles.placeholderText}>
                {form.appointment_date || "dd/mm/yyyy"}
              </Text>
              <Ionicons name="calendar" size={18} color="#64748B" />
            </TouchableOpacity>
            {showAppointmentPicker && (
              <DateTimePicker
                value={form.appointment_date ? new Date(form.appointment_date) : new Date()}
                mode="date"
                display="default"
                onChange={(event, date) => {
                  setShowAppointmentPicker(false);
                  if (date) {
                    const dateStr = date.toISOString().split("T")[0];
                    setForm({ ...form, appointment_date: dateStr });
                  }
                }}
              />
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Leaving Date</Text>
            <TouchableOpacity style={styles.dateButton} onPress={() => setShowLeavingPicker(true)}>
              <Text style={form.leaving_date ? styles.dateText : styles.placeholderText}>
                {form.leaving_date || "dd/mm/yyyy"}
              </Text>
              <Ionicons name="calendar" size={18} color="#64748B" />
            </TouchableOpacity>
            {showLeavingPicker && (
              <DateTimePicker
                value={form.leaving_date ? new Date(form.leaving_date) : new Date()}
                mode="date"
                display="default"
                onChange={(event, date) => {
                  setShowLeavingPicker(false);
                  if (date) {
                    const dateStr = date.toISOString().split("T")[0];
                    setForm({ ...form, leaving_date: dateStr });
                  }
                }}
              />
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Issued Date</Text>
            <TouchableOpacity style={styles.dateButton} onPress={() => setShowIssuedPicker(true)}>
              <Text style={form.issued_date ? styles.dateText : styles.placeholderText}>
                {form.issued_date || "dd/mm/yyyy"}
              </Text>
              <Ionicons name="calendar" size={18} color="#64748B" />
            </TouchableOpacity>
            {showIssuedPicker && (
              <DateTimePicker
                value={form.issued_date ? new Date(form.issued_date) : new Date()}
                mode="date"
                display="default"
                onChange={(event, date) => {
                  setShowIssuedPicker(false);
                  if (date) {
                    const dateStr = date.toISOString().split("T")[0];
                    setForm({ ...form, issued_date: dateStr });
                  }
                }}
              />
            )}
          </View>

          {/* ─── Actions ──────────────────────────────────────── */}
          <View style={styles.actionRow}>
            <TouchableOpacity style={[styles.actionBtn, styles.cancelBtn]} onPress={() => navigation.goBack()}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, styles.saveBtn]} onPress={handleSave} disabled={saving}>
              {saving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Ionicons name="save" size={18} color="#fff" />
                  <Text style={styles.saveBtnText}>Save Changes</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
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
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0C1A22",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  field: {
    marginBottom: 16,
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
  helperText: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  dateButton: {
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
  dateText: {
    fontSize: 14,
    color: "#0C1A22",
  },
  placeholderText: {
    fontSize: 14,
    color: "#94A3B8",
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 8,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 80,
    justifyContent: "center",
    gap: 4,
  },
  cancelBtn: {
    backgroundColor: "#F1F5F9",
  },
  cancelBtnText: {
    color: "#475569",
    fontWeight: "600",
  },
  saveBtn: {
    backgroundColor: "#0C1A22",
  },
  saveBtnText: {
    color: "#fff",
    fontWeight: "600",
  },
});


// ==============




