// screens/documents/EditDocumentScreen.js

import React, { useState, useEffect, useCallback } from "react";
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
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import {API_URL} from "@env"
const { width } = Dimensions.get("window");
const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// ─── Helper ──────────────────────────────────────────────
const formatDateForInput = (dateStr) => {
  if (!dateStr) return "";
  return dateStr.slice(0, 10);
};

// ─── Main Component ──────────────────────────────────────
export default function EditDocumentScreen({ navigation, route }) {
//   const {  id,docType } = route.params || {};
  // docType: 'lc' (Leaving Certificate), 'bf' (Bonafide), 'cc' (Character)
  // ─── State ──────────────────────────────────────────────
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Common fields
  const [issueDate, setIssueDate] = useState("");

  // LC fields
  const [serialNumber, setSerialNumber] = useState("");
  const [lastSchool, setLastSchool] = useState("");
  const [conduct, setConduct] = useState("");
  const [progress, setProgress] = useState("");
  const [dateOfLeaving, setDateOfLeaving] = useState("");
  const [reasonOfLeaving, setReasonOfLeaving] = useState("");
  const [remarks, setRemarks] = useState("");
  const [classId, setClassId] = useState("");

  // CC field
  const [ccRemark, setCcRemark] = useState("");

  // Confirm modal
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);


  const id = 8
const docType = 'lc'
  // ─── Fetch Data ──────────────────────────────────────────
  useEffect(() => {
    if (!id) {
      Alert.alert("Error", "Missing document ID or type.");
      navigation.goBack();
      return;
    }

    const endpoint =
      docType === "lc"
        ? `/documents/leaving-certificate/${id}`
        : docType === "bf"
        ? `/documents/bonafide/${id}`
        : `/documents/character-certificate/${id}`;

    const fetchData = async () => {
      try {
        const response = await fetch(`${API_URL}${endpoint}`);
        if (!response.ok) throw new Error("Failed to fetch");
        const d = await response.json();
        setData(d);
        setIssueDate(d.date ? d.date.slice(0, 10) : "");
        if (docType === "lc") {
          setSerialNumber(d.serial_number || "");
          setLastSchool(d.last_school_attended || "");
          setConduct(d.conduct || "");
          setProgress(d.progress_in_studies || "");
          setDateOfLeaving(d.date_of_leaving ? d.date_of_leaving.slice(0, 10) : "");
          setReasonOfLeaving(d.reason_of_leaving || "");
          setRemarks(d.remarks || "");
          setClassId(d.class_id || "");
        }
        if (docType === "cc") {
          setCcRemark(d.remark || "");
        }
      } catch (error) {
        Alert.alert("Error", "Failed to load document.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, docType]);

  // ─── Save ──────────────────────────────────────────────
  const handleSave = async () => {
    setConfirmModalVisible(false);
    setSaving(true);
    try {
      const endpoint =
        docType === "lc"
          ? `/documents/leaving-certificate/${id}`
          : docType === "bf"
          ? `/documents/bonafide/${id}`
          : `/documents/character-certificate/${id}`;

      let body;
      if (docType === "lc") {
        body = {
          serial_number: serialNumber || null,
          last_school_attended: lastSchool,
          conduct,
          progress_in_studies: progress,
          class_id: classId,
          date_of_leaving: dateOfLeaving || null,
          reason_of_leaving: reasonOfLeaving,
          remarks,
          date: issueDate,
        };
      } else if (docType === "bf") {
        body = { date: issueDate };
      } else {
        // cc
        body = { remark: ccRemark, date: issueDate };
      }

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!response.ok) throw new Error("Save failed");
      Alert.alert("Success", "Document updated.");
      // Navigate back to document list
      navigation.goBack();
    } catch (error) {
      Alert.alert("Error", "Failed to update document.");
    } finally {
      setSaving(false);
    }
  };

  // ─── Render ──────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading...</Text>
      </SafeAreaView>
    );
  }

  if (!data) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>Document not found.</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const studentName = `${data.first_name || ""} ${data.last_name || ""}`.trim();
  const title =
    docType === "lc"
      ? "Leaving Certificate"
      : docType === "bf"
      ? "Bonafide Certificate"
      : "Character Certificate";

  // ─── Render Fields ──────────────────────────────────────
  const renderField = (label, value, onChange, placeholder, multiline = false, keyboardType = "default") => (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={[styles.fieldInput, multiline && styles.multilineInput]}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor="#94A3B8"
        multiline={multiline}
        numberOfLines={multiline ? 3 : 1}
        keyboardType={keyboardType}
      />
    </View>
  );

  const renderDateField = (label, value, onChange) => (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={styles.fieldInput}
        value={value}
        onChangeText={onChange}
        placeholder="YYYY-MM-DD"
        placeholderTextColor="#94A3B8"
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* ─── Header ──────────────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={26} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit {title}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          {/* Student Info Box */}
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              Student: <Text style={styles.infoValue}>{studentName}</Text>
            </Text>
            <Text style={styles.infoText}>
              Adm No: <Text style={styles.infoValue}>{data.admission_number}</Text>
            </Text>
            <Text style={styles.infoText}>
              Class: <Text style={styles.infoValue}>{data.student_class} {data.section_id || ""}</Text>
            </Text>
          </View>

          {/* Issue Date */}
          {renderDateField("Issue Date", issueDate, setIssueDate)}

          {/* LC Fields */}
          {docType === "lc" && (
            <>
              {renderField("Serial Number", serialNumber, setSerialNumber, "e.g. 42")}
              {data.type !== "Sample Leaving Certificate" && (
                <>
                  {renderField("Last School Attended", lastSchool, setLastSchool, "Enter last school")}
                  {renderField("Class", classId, setClassId, "Enter class")}
                  <View style={styles.row}>
                    <View style={[styles.fieldContainer, { flex: 1, marginRight: 6 }]}>
                      <Text style={styles.fieldLabel}>Conduct</Text>
                      <TextInput
                        style={styles.fieldInput}
                        value={conduct}
                        onChangeText={setConduct}
                        placeholder="Conduct"
                        placeholderTextColor="#94A3B8"
                      />
                    </View>
                    <View style={[styles.fieldContainer, { flex: 1, marginLeft: 6 }]}>
                      <Text style={styles.fieldLabel}>Progress in Studies</Text>
                      <TextInput
                        style={styles.fieldInput}
                        value={progress}
                        onChangeText={setProgress}
                        placeholder="Progress"
                        placeholderTextColor="#94A3B8"
                      />
                    </View>
                  </View>
                  {renderDateField("Date of Leaving", dateOfLeaving, setDateOfLeaving)}
                  {renderField("Reason for Leaving", reasonOfLeaving, setReasonOfLeaving, "Enter reason")}
                  {renderField("Remarks", remarks, setRemarks, "Enter remarks", true)}
                </>
              )}
            </>
          )}

          {/* CC Fields */}
          {docType === "cc" && (
            renderField("Remark", ccRemark, setCcRemark, "Enter remark", true)
          )}

          {/* Actions */}
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.cancelBtn]}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.saveBtn]}
              onPress={() => setConfirmModalVisible(true)}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.saveBtnText}>Save Changes</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* ─── Confirmation Modal ────────────────────────────── */}
      <Modal visible={confirmModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Confirm Edit</Text>
            <Text style={styles.modalMessage}>Save changes to this {title}?</Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalCancel]}
                onPress={() => setConfirmModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalSave]}
                onPress={handleSave}
              >
                <Text style={styles.modalSaveText}>Save</Text>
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
  errorText: {
    fontSize: 16,
    color: "#6b7280",
    marginBottom: 16,
  },
  backBtn: {
    backgroundColor: "#0C1A22",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backBtnText: {
    color: "#fff",
    fontWeight: "600",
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
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  infoBox: {
    backgroundColor: "rgba(91,184,212,0.06)",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  infoText: {
    fontSize: 14,
    color: "#0C1A22",
  },
  infoValue: {
    fontWeight: "600",
  },
  fieldContainer: {
    marginBottom: 14,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 4,
  },
  fieldInput: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: "#fff",
    color: "#0C1A22",
  },
  multilineInput: {
    height: 80,
    textAlignVertical: "top",
  },
  row: {
    flexDirection: "row",
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 8,
  },
  actionBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 100,
    alignItems: "center",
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
  modalCancel: {
    backgroundColor: "#F1F5F9",
  },
  modalCancelText: {
    color: "#475569",
    fontWeight: "600",
  },
  modalSave: {
    backgroundColor: "#0C1A22",
  },
  modalSaveText: {
    color: "#fff",
    fontWeight: "600",
  },
});