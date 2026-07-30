// screens/IssueDocumentScreen.js

import React, { useState, useEffect, useCallback, useRef } from "react";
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
import DateTimePicker from "@react-native-community/datetimepicker";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// ─── Helper ──────────────────────────────────────────────
const formatDateForDisplay = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN");
};

// ─── Main Component ──────────────────────────────────────
export default function IssueDocumentScreen({ navigation, route }) {
  const schoolId = route.params?.schoolId || 1;

  // ─── State ──────────────────────────────────────────────
  const [docType, setDocType] = useState("Leaving Certificate");
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState("");
  const [studentCategory, setStudentCategory] = useState("current");
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split("T")[0]);
  const [loading, setLoading] = useState(false);

  // LC fields
  const [serialNumber, setSerialNumber] = useState("");
  const [lastSchool, setLastSchool] = useState("");
  const [conduct, setConduct] = useState("Good");
  const [progress, setProgress] = useState("");
  const [dateOfLeaving, setDateOfLeaving] = useState("");
  const [reasonOfLeaving, setReasonOfLeaving] = useState("");
  const [remarks, setRemarks] = useState("");

  // CC field
  const [ccRemark, setCcRemark] = useState("");

  // Empty certificate manual fields
  const [manual, setManual] = useState({
    manual_first_name: "",
    manual_last_name: "",
    manual_father_name: "",
    manual_mother_name: "",
    manual_mother_tongue: "",
    manual_religion: "",
    manual_caste: "",
    manual_sub_caste: "",
    manual_place_of_birth: "",
    manual_gender: "",
    manual_nationality: "Indian",
    manual_state: "",
    manual_country: "India",
    manual_date_of_birth: "",
    manual_admission_date: "",
    manual_uid_number: "",
    manual_pen_number: "",
    manual_apaar_id: "",
    manual_register_number: "",
    manual_admission_number: "",
    manual_class_joined: "",
    manual_aadhar_card: "",
  });
  const [manualClass, setManualClass] = useState("");

  // UI flags
  const [docTypeModalVisible, setDocTypeModalVisible] = useState(false);
  const [sessionModalVisible, setSessionModalVisible] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [genderModalVisible, setGenderModalVisible] = useState(false);
  const [showLeavingDatePicker, setShowLeavingDatePicker] = useState(false);
  const [searchTimerRef, setSearchTimerRef] = useState(null);

  // ─── Fetch Sessions ─────────────────────────────────────
  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/sessions`);
        const data = await response.json();
        setSessions(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to fetch sessions:", error);
      }
    };
    fetchSessions();
  }, []);

  // ─── Student Search ─────────────────────────────────────
  const handleStudentSearch = useCallback(
    (query) => {
      clearTimeout(searchTimerRef);
      if (!query || query.length < 3 || studentCategory === "empty") {
        setStudents([]);
        return;
      }
      const timer = setTimeout(async () => {
        const endpoint =
          studentCategory === "ex"
            ? "/api/students/ex-students"
            : "/api/students";
        try {
          const url = `${API_BASE}${endpoint}?school_id=${schoolId}&search=${encodeURIComponent(
            query.trim()
          )}&limit=25`;
          const response = await fetch(url);
          const data = await response.json();
          setStudents(Array.isArray(data) ? data : []);
        } catch {
          setStudents([]);
        }
      }, 300);
      setSearchTimerRef(timer);
    },
    [schoolId, studentCategory, searchTimerRef]
  );

  useEffect(() => {
    setSelectedStudent(null);
    setStudents([]);
  }, [studentCategory, schoolId]);

  // ─── Submit ──────────────────────────────────────────────
  const handleSubmit = async () => {
    setLoading(true);
    try {
      let res;

      if (studentCategory === "empty") {
        // Empty certificate
        const payload = {
          school_id: parseInt(schoolId),
          serial_number: serialNumber || null,
          last_school_attended: lastSchool,
          conduct,
          progress_in_studies: progress,
          class_id: manualClass,
          date_of_leaving: dateOfLeaving || null,
          reason_of_leaving: reasonOfLeaving,
          remarks,
          date: issueDate,
          ...manual,
          manual_date_of_birth: manual.manual_date_of_birth || null,
          manual_admission_date: manual.manual_admission_date || null,
        };
        const response = await fetch(
          `${API_BASE}/api/documents/leaving-certificate/empty`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }
        );
        if (!response.ok) throw new Error("Failed to create");
        const data = await response.json();
        Alert.alert("Success", "Empty Leaving Certificate created.");
        navigation.goBack();
        return;
      }

      if (!selectedStudent) {
        Alert.alert("Validation", "Please select a student.");
        setLoading(false);
        return;
      }

      if (docType === "Leaving Certificate" || docType === "Sample Leaving Certificate") {
        if (!selectedSession) {
          Alert.alert("Validation", "Please select Academic Session.");
          setLoading(false);
          return;
        }
        const payload = {
          student_id: selectedStudent.student_id,
          school_id: parseInt(schoolId),
          serial_number: serialNumber || null,
          last_school_attended: lastSchool,
          conduct,
          progress_in_studies: progress,
          class_id: selectedStudent.class_id,
          date_of_leaving: dateOfLeaving || null,
          reason_of_leaving: reasonOfLeaving,
          remarks,
          date: issueDate,
          type: docType,
          session_id: selectedSession,
        };
        const response = await fetch(
          `${API_BASE}/api/documents/leaving-certificate`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }
        );
        if (!response.ok) throw new Error("Failed to create");
        const data = await response.json();
        Alert.alert("Success", `${docType} created.`);
        navigation.goBack();
      } else if (docType === "Bonafide Certificate") {
        const payload = {
          student_id: selectedStudent.student_id,
          school_id: parseInt(schoolId),
          date: issueDate,
        };
        const response = await fetch(
          `${API_BASE}/api/documents/bonafide`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }
        );
        if (!response.ok) throw new Error("Failed to create");
        Alert.alert("Success", "Bonafide Certificate created.");
        navigation.goBack();
      } else if (docType === "Character Certificate") {
        const payload = {
          student_id: selectedStudent.student_id,
          school_id: parseInt(schoolId),
          remark: ccRemark,
          date: issueDate,
        };
        const response = await fetch(
          `${API_BASE}/api/documents/character-certificate`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }
        );
        if (!response.ok) throw new Error("Failed to create");
        Alert.alert("Success", "Character Certificate created.");
        navigation.goBack();
      }
    } catch (error) {
      Alert.alert("Error", "Failed to create document.");
    } finally {
      setLoading(false);
    }
  };

  // ─── Render Doc Type Modal ──────────────────────────────
  const docTypeOptions = [
    "Leaving Certificate",
    "Sample Leaving Certificate",
    "Bonafide Certificate",
    "Character Certificate",
  ];

  // ─── Render ──────────────────────────────────────────────
  const isLC = docType === "Leaving Certificate" || docType === "Sample Leaving Certificate";
  const showSession = isLC && studentCategory !== "empty";
  const showStudentSearch = studentCategory !== "empty";
  const showLCFields =
    (docType === "Leaving Certificate" || docType === "Sample Leaving Certificate") &&
    studentCategory !== "empty";
  const showEmptyFields = studentCategory === "empty";

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={26} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Issue Document</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          {/* ─── Document Type ─────────────────────────────────── */}
          <View style={styles.field}>
            <Text style={styles.label}>Document Type</Text>
            <TouchableOpacity style={styles.dropdown} onPress={() => setDocTypeModalVisible(true)}>
              <Text style={styles.dropdownText}>{docType}</Text>
              <Ionicons name="chevron-down" size={18} color="#64748B" />
            </TouchableOpacity>
          </View>

          {/* ─── Academic Session (LC only) ──────────────────── */}
          {showSession && (
            <View style={styles.field}>
              <Text style={[styles.label, styles.required]}>Academic Session *</Text>
              <TouchableOpacity style={styles.dropdown} onPress={() => setSessionModalVisible(true)}>
                <Text style={selectedSession ? styles.dropdownText : styles.dropdownPlaceholder}>
                  {selectedSession
                    ? sessions.find((s) => s.session_id === selectedSession)
                        ?.start_year + " - " + sessions.find((s) => s.session_id === selectedSession)
                        ?.end_year
                    : "Select session"}
                </Text>
                <Ionicons name="chevron-down" size={18} color="#64748B" />
              </TouchableOpacity>
            </View>
          )}

          {/* ─── Student Category ─────────────────────────────── */}
          <View style={styles.field}>
            <Text style={styles.label}>Student Category</Text>
            <View style={styles.radioGroup}>
              <TouchableOpacity
                style={[styles.radioOption, studentCategory === "current" && styles.radioOptionSelected]}
                onPress={() => setStudentCategory("current")}
              >
                <View style={[styles.radioCircle, studentCategory === "current" && styles.radioCircleSelected]} />
                <Text style={styles.radioLabel}>Current Students</Text>
              </TouchableOpacity>
              {docType !== "Sample Leaving Certificate" && (
                <TouchableOpacity
                  style={[styles.radioOption, studentCategory === "ex" && styles.radioOptionSelected]}
                  onPress={() => setStudentCategory("ex")}
                >
                  <View style={[styles.radioCircle, studentCategory === "ex" && styles.radioCircleSelected]} />
                  <Text style={styles.radioLabel}>Ex-Students</Text>
                </TouchableOpacity>
              )}
              {docType === "Leaving Certificate" && (
                <TouchableOpacity
                  style={[styles.radioOption, studentCategory === "empty" && styles.radioOptionSelected]}
                  onPress={() => setStudentCategory("empty")}
                >
                  <View style={[styles.radioCircle, studentCategory === "empty" && styles.radioCircleSelected]} />
                  <Text style={styles.radioLabel}>Empty Certificate</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* ─── Student Search ────────────────────────────────── */}
          {showStudentSearch && (
            <View style={styles.field}>
              <Text style={[styles.label, styles.required]}>Search Student (name, admission no, phone) *</Text>
              <TextInput
                style={styles.input}
                placeholder="Type at least 3 characters..."
                value={searchQuery}
                onChangeText={(text) => {
                  setSearchQuery(text);
                  handleStudentSearch(text);
                }}
                placeholderTextColor="#94A3B8"
              />
              {students.length > 0 && searchQuery.length >= 3 && (
                <View style={styles.suggestionsContainer}>
                  {students.map((s) => (
                    <TouchableOpacity
                      key={s.student_id}
                      style={styles.suggestionItem}
                      onPress={() => {
                        setSelectedStudent(s);
                        setSearchQuery(
                          `${s.first_name} ${s.last_name} (${s.admission_number})`
                        );
                        setStudents([]);
                      }}
                    >
                      <Text style={styles.suggestionName}>
                        {s.first_name} {s.last_name}
                      </Text>
                      <Text style={styles.suggestionDetail}>
                        Adm: {s.admission_number} · Class: {s.class_id || "—"}{" "}
                        {s.section_id || ""}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>
          )}

          {/* ─── Empty Certificate Fields ────────────────────── */}
          {showEmptyFields && (
            <View style={styles.emptyFields}>
              <Text style={styles.sectionTitle}>Student Details</Text>
              <View style={styles.row}>
                <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
                  <Text style={styles.label}>Sr. No.</Text>
                  <TextInput style={styles.input} value={serialNumber} onChangeText={setSerialNumber} />
                </View>
                <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
                  <Text style={styles.label}>General Register No.</Text>
                  <TextInput
                    style={styles.input}
                    value={manual.manual_register_number}
                    onChangeText={(v) => setManual({ ...manual, manual_register_number: v })}
                  />
                </View>
              </View>
              <View style={styles.row}>
                <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
                  <Text style={styles.label}>Student ID (UID)</Text>
                  <TextInput
                    style={styles.input}
                    value={manual.manual_uid_number}
                    onChangeText={(v) => setManual({ ...manual, manual_uid_number: v })}
                  />
                </View>
                <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
                  <Text style={styles.label}>PEN No.</Text>
                  <TextInput
                    style={styles.input}
                    value={manual.manual_pen_number}
                    onChangeText={(v) => setManual({ ...manual, manual_pen_number: v })}
                  />
                </View>
              </View>
              <View style={styles.row}>
                <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
                  <Text style={styles.label}>Aadhar Card No.</Text>
                  <TextInput
                    style={styles.input}
                    value={manual.manual_aadhar_card}
                    onChangeText={(v) => setManual({ ...manual, manual_aadhar_card: v })}
                  />
                </View>
                <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
                  <Text style={styles.label}>Apaar ID</Text>
                  <TextInput
                    style={styles.input}
                    value={manual.manual_apaar_id}
                    onChangeText={(v) => setManual({ ...manual, manual_apaar_id: v })}
                  />
                </View>
              </View>
              <View style={styles.row}>
                <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
                  <Text style={styles.label}>First Name</Text>
                  <TextInput
                    style={styles.input}
                    value={manual.manual_first_name}
                    onChangeText={(v) => setManual({ ...manual, manual_first_name: v })}
                  />
                </View>
                <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
                  <Text style={styles.label}>Father's Name</Text>
                  <TextInput
                    style={styles.input}
                    value={manual.manual_father_name}
                    onChangeText={(v) => setManual({ ...manual, manual_father_name: v })}
                  />
                </View>
              </View>
              <View style={styles.row}>
                <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
                  <Text style={styles.label}>Surname</Text>
                  <TextInput
                    style={styles.input}
                    value={manual.manual_last_name}
                    onChangeText={(v) => setManual({ ...manual, manual_last_name: v })}
                  />
                </View>
                <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
                  <Text style={styles.label}>Mother's Name</Text>
                  <TextInput
                    style={styles.input}
                    value={manual.manual_mother_name}
                    onChangeText={(v) => setManual({ ...manual, manual_mother_name: v })}
                  />
                </View>
              </View>
              <View style={styles.row}>
                <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
                  <Text style={styles.label}>Mother Tongue</Text>
                  <TextInput
                    style={styles.input}
                    value={manual.manual_mother_tongue}
                    onChangeText={(v) => setManual({ ...manual, manual_mother_tongue: v })}
                  />
                </View>
                <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
                  <Text style={styles.label}>Religion</Text>
                  <TextInput
                    style={styles.input}
                    value={manual.manual_religion}
                    onChangeText={(v) => setManual({ ...manual, manual_religion: v })}
                  />
                </View>
              </View>
              <View style={styles.row}>
                <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
                  <Text style={styles.label}>Caste</Text>
                  <TextInput
                    style={styles.input}
                    value={manual.manual_caste}
                    onChangeText={(v) => setManual({ ...manual, manual_caste: v })}
                  />
                </View>
                <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
                  <Text style={styles.label}>Sub Caste</Text>
                  <TextInput
                    style={styles.input}
                    value={manual.manual_sub_caste}
                    onChangeText={(v) => setManual({ ...manual, manual_sub_caste: v })}
                  />
                </View>
              </View>
              <View style={styles.row}>
                <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
                  <Text style={styles.label}>Place of Birth</Text>
                  <TextInput
                    style={styles.input}
                    value={manual.manual_place_of_birth}
                    onChangeText={(v) => setManual({ ...manual, manual_place_of_birth: v })}
                  />
                </View>
                <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
                  <Text style={styles.label}>Gender</Text>
                  <TouchableOpacity style={styles.dropdown} onPress={() => setGenderModalVisible(true)}>
                    <Text style={manual.manual_gender ? styles.dropdownText : styles.dropdownPlaceholder}>
                      {manual.manual_gender || "Select gender"}
                    </Text>
                    <Ionicons name="chevron-down" size={18} color="#64748B" />
                  </TouchableOpacity>
                </View>
              </View>
              <View style={styles.row}>
                <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
                  <Text style={styles.label}>Nationality</Text>
                  <TextInput
                    style={styles.input}
                    value={manual.manual_nationality}
                    onChangeText={(v) => setManual({ ...manual, manual_nationality: v })}
                  />
                </View>
                <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
                  <Text style={styles.label}>State</Text>
                  <TextInput
                    style={styles.input}
                    value={manual.manual_state}
                    onChangeText={(v) => setManual({ ...manual, manual_state: v })}
                  />
                </View>
              </View>
              <View style={styles.row}>
                <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
                  <Text style={styles.label}>Country</Text>
                  <TextInput
                    style={styles.input}
                    value={manual.manual_country}
                    onChangeText={(v) => setManual({ ...manual, manual_country: v })}
                  />
                </View>
                <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
                  <Text style={styles.label}>Date of Birth</Text>
                  <TouchableOpacity
                    style={styles.dropdown}
                    onPress={() => {
                      // For simplicity, we'll use a text input for DOB in empty cert
                      // but we can add a date picker if needed
                    }}
                  >
                    <TextInput
                      style={[styles.input, { flex: 1 }]}
                      placeholder="YYYY-MM-DD"
                      value={manual.manual_date_of_birth}
                      onChangeText={(v) => setManual({ ...manual, manual_date_of_birth: v })}
                    />
                  </TouchableOpacity>
                </View>
              </View>
              <View style={styles.row}>
                <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
                  <Text style={styles.label}>Date of Admission</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="YYYY-MM-DD"
                    value={manual.manual_admission_date}
                    onChangeText={(v) => setManual({ ...manual, manual_admission_date: v })}
                  />
                </View>
                <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
                  <Text style={styles.label}>Class at Admission</Text>
                  <TextInput
                    style={styles.input}
                    value={manual.manual_class_joined}
                    onChangeText={(v) => setManual({ ...manual, manual_class_joined: v })}
                  />
                </View>
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>Current Class (Standard studying)</Text>
                <TextInput style={styles.input} value={manualClass} onChangeText={setManualClass} />
              </View>

              <Text style={[styles.sectionTitle, { marginTop: 16 }]}>Certificate Details</Text>
              <View style={styles.row}>
                <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
                  <Text style={styles.label}>Conduct</Text>
                  <TextInput style={styles.input} value={conduct} onChangeText={setConduct} />
                </View>
                <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
                  <Text style={styles.label}>Progress in Studies</Text>
                  <TextInput style={styles.input} value={progress} onChangeText={setProgress} />
                </View>
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>Date of Leaving</Text>
                <TextInput
                  style={styles.input}
                  placeholder="YYYY-MM-DD"
                  value={dateOfLeaving}
                  onChangeText={setDateOfLeaving}
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>Reason for Leaving</Text>
                <TextInput style={styles.input} value={reasonOfLeaving} onChangeText={setReasonOfLeaving} />
              </View>
              <View style={styles.field}>
                <Text style={styles.label}>Remarks</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={remarks}
                  onChangeText={setRemarks}
                  multiline
                  numberOfLines={2}
                />
              </View>
            </View>
          )}

          {/* ─── Issue Date ───────────────────────────────────── */}
          <View style={styles.field}>
            <Text style={styles.label}>Issue Date</Text>
            <TouchableOpacity style={styles.dropdown} onPress={() => setShowDatePicker(true)}>
              <Text style={styles.dropdownText}>{formatDateForDisplay(issueDate)}</Text>
              <Ionicons name="calendar" size={18} color="#64748B" />
            </TouchableOpacity>
          </View>

          {/* ─── LC Fields (for non-empty) ───────────────────── */}
          {showLCFields && (
            <View style={styles.lcFields}>
              <Text style={styles.sectionTitle}>Leaving Certificate Details</Text>
              <View style={styles.field}>
                <Text style={styles.label}>Serial Number</Text>
                <TextInput style={styles.input} value={serialNumber} onChangeText={setSerialNumber} placeholder="e.g. 42" />
              </View>
              {docType === "Leaving Certificate" && (
                <>
                  <View style={styles.row}>
                    <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
                      <Text style={styles.label}>Conduct</Text>
                      <TextInput style={styles.input} value={conduct} onChangeText={setConduct} />
                    </View>
                    <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
                      <Text style={styles.label}>Progress in Studies</Text>
                      <TextInput style={styles.input} value={progress} onChangeText={setProgress} />
                    </View>
                  </View>
                  <View style={styles.field}>
                    <Text style={styles.label}>Date of Leaving</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="YYYY-MM-DD"
                      value={dateOfLeaving}
                      onChangeText={setDateOfLeaving}
                    />
                  </View>
                  <View style={styles.field}>
                    <Text style={styles.label}>Reason for Leaving</Text>
                    <TextInput style={styles.input} value={reasonOfLeaving} onChangeText={setReasonOfLeaving} />
                  </View>
                  <View style={styles.field}>
                    <Text style={styles.label}>Remarks</Text>
                    <TextInput
                      style={[styles.input, styles.textArea]}
                      value={remarks}
                      onChangeText={setRemarks}
                      multiline
                      numberOfLines={2}
                    />
                  </View>
                </>
              )}
            </View>
          )}

          {/* ─── Character Certificate Fields ────────────────── */}
          {docType === "Character Certificate" && studentCategory !== "empty" && (
            <View style={styles.field}>
              <Text style={styles.label}>Remark</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={ccRemark}
                onChangeText={setCcRemark}
                multiline
                numberOfLines={2}
              />
            </View>
          )}

          {/* ─── Actions ───────────────────────────────────────── */}
          <View style={styles.actions}>
            <TouchableOpacity style={[styles.actionBtn, styles.cancelBtn]} onPress={() => navigation.goBack()}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, styles.submitBtn]} onPress={handleSubmit} disabled={loading}>
              {loading ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.submitBtnText}>Issue Document</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* ─── Document Type Modal ────────────────────────────── */}
      <Modal visible={docTypeModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Document Type</Text>
            {docTypeOptions.map((type) => (
              <TouchableOpacity
                key={type}
                style={[styles.modalItem, docType === type && styles.modalItemActive]}
                onPress={() => {
                  setDocType(type);
                  setDocTypeModalVisible(false);
                }}
              >
                <Text style={[styles.modalItemText, docType === type && styles.modalItemTextActive]}>
                  {type}
                </Text>
                {docType === type && <Ionicons name="checkmark" size={18} color="#0C1A22" />}
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.modalCancel} onPress={() => setDocTypeModalVisible(false)}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ─── Session Modal ──────────────────────────────────── */}
      <Modal visible={sessionModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Academic Session</Text>
            {sessions.map((s) => (
              <TouchableOpacity
                key={s.session_id}
                style={[styles.modalItem, selectedSession === s.session_id && styles.modalItemActive]}
                onPress={() => {
                  setSelectedSession(s.session_id);
                  setSessionModalVisible(false);
                }}
              >
                <Text style={[styles.modalItemText, selectedSession === s.session_id && styles.modalItemTextActive]}>
                  {s.start_year} - {s.end_year}
                </Text>
                {selectedSession === s.session_id && <Ionicons name="checkmark" size={18} color="#0C1A22" />}
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.modalCancel} onPress={() => setSessionModalVisible(false)}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ─── Gender Modal ───────────────────────────────────── */}
      <Modal visible={genderModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Gender</Text>
            {["Male", "Female", "Other"].map((g) => (
              <TouchableOpacity
                key={g}
                style={[styles.modalItem, manual.manual_gender === g && styles.modalItemActive]}
                onPress={() => {
                  setManual({ ...manual, manual_gender: g });
                  setGenderModalVisible(false);
                }}
              >
                <Text style={[styles.modalItemText, manual.manual_gender === g && styles.modalItemTextActive]}>
                  {g}
                </Text>
                {manual.manual_gender === g && <Ionicons name="checkmark" size={18} color="#0C1A22" />}
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.modalCancel} onPress={() => setGenderModalVisible(false)}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ─── Date Picker ────────────────────────────────────── */}
      {showDatePicker && (
        <DateTimePicker
          value={new Date(issueDate)}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) {
              setIssueDate(selectedDate.toISOString().split("T")[0]);
            }
          }}
        />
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
    color: "#1e293b",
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
  dropdownPlaceholder: {
    fontSize: 14,
    color: "#94A3B8",
  },
  radioGroup: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  radioOption: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  radioOptionSelected: {},
  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "#CBD5E1",
    justifyContent: "center",
    alignItems: "center",
  },
  radioCircleSelected: {
    borderColor: "#0C1A22",
    backgroundColor: "#0C1A22",
  },
  radioLabel: {
    fontSize: 14,
    color: "#0C1A22",
  },
  suggestionsContainer: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    marginTop: 4,
    maxHeight: 200,
  },
  suggestionItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  suggestionName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C1A22",
  },
  suggestionDetail: {
    fontSize: 12,
    color: "#64748B",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
    marginVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    paddingBottom: 4,
  },
  row: {
    flexDirection: "row",
  },
  emptyFields: {
    marginTop: 4,
  },
  lcFields: {
    marginTop: 4,
  },
  actions: {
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
  submitBtn: {
    backgroundColor: "#0C1A22",
  },
  submitBtnText: {
    color: "#fff",
    fontWeight: "600",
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
    padding: 20,
    width: width - 40,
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

