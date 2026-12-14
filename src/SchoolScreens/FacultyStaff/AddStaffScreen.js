
// ========== fixed code ============


// screens/FacultyStaff/AddStaffScreen.js
import React, { useState, useEffect, useContext } from "react";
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
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

// ─── Role helpers ──────────────────────────────────────────
const getAssignableStaffRoles = (userRole) => {
  // Allowed roles (excluding Head Minister)
  const allRoles = [
    "ADMIN",
    "HEAD_MASTER",
    "VICE_PRINCIPAL",
    "SUPERVISOR",
    "OFFICE_ADMIN",
    "CLERK",
    "ACCOUNTANT",
    "TEACHER",
    "LIBRARIAN",
    "LAB_ASSISTANT",
    "GUARD",
    "PEON",
  ];
  if (userRole === "ADMIN") return allRoles;
  // For other roles, return a subset (simplified)
  const roleMap = {
    HEAD_MASTER: ["TEACHER", "CLERK", "LIBRARIAN", "ACCOUNTANT", "LAB_ASSISTANT", "GUARD", "PEON", "OFFICE_ADMIN"],
    VICE_PRINCIPAL: ["TEACHER", "CLERK", "LIBRARIAN", "ACCOUNTANT", "LAB_ASSISTANT", "GUARD", "PEON"],
    SUPERVISOR: ["TEACHER", "CLERK", "LIBRARIAN", "ACCOUNTANT", "LAB_ASSISTANT", "GUARD", "PEON"],
    OFFICE_ADMIN: ["CLERK", "LIBRARIAN", "ACCOUNTANT", "LAB_ASSISTANT", "GUARD", "PEON"],
  };
  return roleMap[userRole] || allRoles;
};

const getDefaultAssignableRole = (userRole) => {
  const roles = getAssignableStaffRoles(userRole);
  return roles.includes("CLERK") ? "CLERK" : roles[0] || "CLERK";
};

const getStaffRoleLabel = (role) => {
  const map = {
    ADMIN: "Admin",
    HEAD_MASTER: "Head Master",
    VICE_PRINCIPAL: "Vice Principal",
    SUPERVISOR: "Supervisor",
    OFFICE_ADMIN: "Office Admin",
    CLERK: "Clerk",
    ACCOUNTANT: "Accountant",
    TEACHER: "Assistant Teacher",
    LIBRARIAN: "Librarian",
    LAB_ASSISTANT: "Lab Assistant",
    GUARD: "Guard",
    PEON: "Peon",
  };
  return map[role] || role;
};

// ─── Helper Components ────────────────────────────────────
const Field = ({
  label,
  value,
  onChange,
  placeholder,
  keyboardType,
  required,
  secureTextEntry,
  multiline,
  numberOfLines,
  maxLength,
  numericOnly = false,
}) => {
  const handleChange = (text) => {
    let newText = text;
    if (numericOnly) {
      newText = text.replace(/\D/g, "");
    }
    if (maxLength && newText.length > maxLength) {
      newText = newText.slice(0, maxLength);
    }
    onChange(newText);
  };

  return (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>
        {label} {required && <Text style={styles.requiredStar}>*</Text>}
      </Text>
      <TextInput
        style={[styles.input, multiline && styles.textArea]}
        value={value || ""}
        onChangeText={handleChange}
        placeholder={placeholder}
        placeholderTextColor="#94A3B8"
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        multiline={multiline}
        numberOfLines={numberOfLines}
        maxLength={maxLength}
      />
    </View>
  );
};

const DropdownField = ({
  label,
  value,
  options,
  onSelect,
  placeholder,
  required,
  multiSelect = false,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedValues, setSelectedValues] = useState(value || []);

  const handleSelect = (val) => {
    if (multiSelect) {
      const updated = selectedValues.includes(val)
        ? selectedValues.filter((v) => v !== val)
        : [...selectedValues, val];
      setSelectedValues(updated);
      onSelect(updated);
    } else {
      onSelect(val);
      setModalVisible(false);
    }
  };

  const displayValue = multiSelect
    ? selectedValues.length
      ? selectedValues.map((v) => options.find((o) => o.value === v)?.label || v).join(", ")
      : placeholder
    : options.find((o) => o.value === value)?.label || placeholder;

  return (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>
        {label} {required && <Text style={styles.requiredStar}>*</Text>}
      </Text>
      <TouchableOpacity style={styles.dropdown} onPress={() => setModalVisible(true)}>
        <Text
          style={
            value || (multiSelect && selectedValues.length)
              ? styles.dropdownText
              : styles.dropdownPlaceholder
          }
          numberOfLines={1}
        >
          {displayValue}
        </Text>
        <Ionicons name="chevron-down" size={20} color="#94A3B8" />
      </TouchableOpacity>
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{label}</Text>
            {multiSelect ? (
              <View>
                {options.map((opt) => (
                  <TouchableOpacity
                    key={opt.value}
                    style={styles.modalItem}
                    onPress={() => handleSelect(opt.value)}
                  >
                    <View style={styles.checkboxRow}>
                      <View
                        style={[
                          styles.checkbox,
                          selectedValues.includes(opt.value) && styles.checkboxChecked,
                        ]}
                      >
                        {selectedValues.includes(opt.value) && (
                          <Ionicons name="checkmark" size={14} color="#fff" />
                        )}
                      </View>
                      <Text style={styles.modalItemText}>{opt.label}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
                <TouchableOpacity
                  style={styles.modalCancel}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.modalCancelText}>Done</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <ScrollView style={{ maxHeight: 300 }} showsVerticalScrollIndicator>
                {options.map((opt) => (
                  <TouchableOpacity
                    key={opt.value}
                    style={styles.modalItem}
                    onPress={() => handleSelect(opt.value)}
                  >
                    <Text style={styles.modalItemText}>{opt.label}</Text>
                    {opt.value === value && (
                      <Ionicons name="checkmark" size={20} color="#0C1A22" />
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
            {!multiSelect && (
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const DateField = ({ label, value, onChange, required }) => {
  const [showPicker, setShowPicker] = useState(false);
  const [tempDate, setTempDate] = useState(value ? new Date(value) : new Date());

  return (
    <View style={styles.fieldContainer}>
      <Text style={styles.fieldLabel}>
        {label} {required && <Text style={styles.requiredStar}>*</Text>}
      </Text>
      <TouchableOpacity style={styles.dropdown} onPress={() => setShowPicker(true)}>
        <Text style={value ? styles.dropdownText : styles.dropdownPlaceholder}>
          {value || "dd/mm/yyyy"}
        </Text>
        <Ionicons name="calendar" size={20} color="#94A3B8" />
      </TouchableOpacity>
      {showPicker && (
        <DateTimePicker
          value={tempDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowPicker(false);
            if (selectedDate) {
              const dateStr = selectedDate.toISOString().split("T")[0];
              onChange(dateStr);
            }
          }}
        />
      )}
    </View>
  );
};

// ─── Main Component ──────────────────────────────────────
export default function AddStaffScreen({ navigation }) {
  const { userData } = useContext(AuthContext);
  const currentRole = userData?.role || "ADMIN";

  const allowedRoles = getAssignableStaffRoles(currentRole);
  const defaultRole = getDefaultAssignableRole(currentRole);

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otpEmail, setOtpEmail] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [schools, setSchools] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [labs, setLabs] = useState([]);
  const [selectedSubjects, setSelectedSubjects] = useState([]);
  const [newSubjectName, setNewSubjectName] = useState("");
  const [selectedLabId, setSelectedLabId] = useState("");

  const [form, setForm] = useState({
    role: defaultRole,
    full_name: "",
    email: "",
    phone_number: "",
    aadhar_card: "",
    pan_number: "",
    designation: "",
    appointment_date: "",
    marital_status: "",
    current_address: "",
    permanent_address: "",
    alternate_number: "",
    emergency_contacts: "",
    gender: "",
    teacher_type: "",
    qualification: "",
    assignedSchoolIds: [],
  });

  // ─── Fetch Data ──────────────────────────────────────────
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [schoolsRes, subjectsRes] = await Promise.all([
          fetch(`${API_URL}/schools`),
          fetch(`${API_URL}/staff/subjects`),
        ]);
        const schoolsData = await schoolsRes.json();
        const subjectsData = await subjectsRes.json();
        setSchools(Array.isArray(schoolsData) ? schoolsData : []);
        setSubjects(Array.isArray(subjectsData) ? subjectsData : []);
      } catch (error) {
        console.error("Failed to fetch data:", error);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (form.role === "LAB_ASSISTANT") {
      const fetchLabs = async () => {
        try {
          const response = await fetch(`${API_URL}/lab`);
          const data = await response.json();
          setLabs(Array.isArray(data) ? data : []);
        } catch (error) {
          console.error("Failed to fetch labs:", error);
        }
      };
      fetchLabs();
    }
  }, [form.role]);

  // ─── Options ─────────────────────────────────────────────
  const roleOptions = allowedRoles.map((r) => ({
    value: r,
    label: getStaffRoleLabel(r),
  }));

  const maritalStatusOptions = [
    { value: "Single", label: "Single" },
    { value: "Married", label: "Married" },
    { value: "Divorced", label: "Divorced" },
    { value: "Widowed", label: "Widowed" },
  ];

  const genderOptions = [
    { value: "Male", label: "Male" },
    { value: "Female", label: "Female" },
    { value: "Other", label: "Other" },
  ];

  const teacherTypeOptions = [
    { value: "teaching", label: "Teaching" },
    { value: "non-teaching", label: "Non-Teaching" },
  ];

  const schoolOptions = schools.map((s) => ({
    value: s.school_id,
    label: s.name,
  }));

  const subjectOptions = subjects.map((s) => ({
    value: s.subject_id,
    label: s.subject_name,
  }));

  const labOptions = [
    { value: "", label: "None" },
    ...labs.map((l) => ({ value: String(l.lab_id), label: l.lab_name })),
  ];

  // ─── Step 1: Send OTP ────────────────────────────────────
  const handleStep1 = async () => {
    setError("");
    setSuccess("");

    if (!form.full_name.trim()) {
      Alert.alert("Validation", "Full name is required.");
      return;
    }
    if (!form.email.trim()) {
      Alert.alert("Validation", "Email address is required.");
      return;
    }
    if (!/\S+@\S+\.\S+/.test(form.email)) {
      Alert.alert("Validation", "Please enter a valid email address.");
      return;
    }
    if (form.phone_number && !/^\d{10}$/.test(form.phone_number)) {
      Alert.alert("Validation", "Phone number must be 10 digits.");
      return;
    }
    if (form.alternate_number && !/^\d{10}$/.test(form.alternate_number)) {
      Alert.alert("Validation", "Alternate number must be 10 digits.");
      return;
    }
    if (form.emergency_contacts) {
      const contacts = form.emergency_contacts.split(",").map(c => c.trim());
      for (const c of contacts) {
        if (!/^\d{10}$/.test(c)) {
          Alert.alert("Validation", "Each emergency contact must be exactly 10 digits.");
          return;
        }
      }
    }
    if (form.aadhar_card && !/^\d{12}$/.test(form.aadhar_card)) {
      Alert.alert("Validation", "Aadhar card number must be 12 digits.");
      return;
    }
    if (form.pan_number && !/^[A-Z0-9]{10}$/.test(form.pan_number.toUpperCase())) {
      Alert.alert("Validation", "PAN number must be 10 alphanumeric characters.");
      return;
    }

    if (["TEACHER", "VICE_PRINCIPAL", "SUPERVISOR", "HEAD_MASTER", "ADMIN"].includes(form.role) && !form.teacher_type) {
      Alert.alert("Validation", "Assistant Teacher Type is required.");
      return;
    }
    if (["HEAD_MASTER", "VICE_PRINCIPAL", "SUPERVISOR", "OFFICE_ADMIN", "CLERK", "LIBRARIAN", "ACCOUNTANT", "TEACHER", "LAB_ASSISTANT"].includes(form.role) && !form.assignedSchoolIds.length) {
      Alert.alert("Validation", "Please assign at least one school for this role.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        full_name: form.full_name,
        email: form.email,
        role: form.role || "CLERK",
        phone_number: form.phone_number || null,
        aadhar_card: form.aadhar_card || null,
        pan_number: form.pan_number || null,
        designation: form.designation || null,
        marital_status: form.marital_status || null,
        appointment_date: form.appointment_date || null,
        current_address: form.current_address || null,
        permanent_address: form.permanent_address || null,
        alternate_number: form.alternate_number || null,
        emergency_contacts: form.emergency_contacts || null,
        gender: form.gender || null,
        teacher_type: form.teacher_type || null,
        qualification: form.qualification || null,
        school_ids: form.assignedSchoolIds,
        subject_ids: selectedSubjects.filter((s) => s.subject_id).map((s) => s.subject_id),
        new_subjects: selectedSubjects.filter((s) => s.isNew).map((s) => s.subject_name),
      };

      const response = await fetch(`${API_URL}/staff/create-request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to create staff");
      }

      setOtpEmail(form.email);
      setStep(2);
      setSuccess(`OTP sent successfully to ${form.email}. Please check your inbox.`);
      Alert.alert("Success", `OTP sent to ${form.email}`);
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to create staff.");
    } finally {
      setLoading(false);
    }
  };

  // ─── Step 2: Verify OTP ──────────────────────────────────
  const handleStep2 = async () => {
    setError("");
    setSuccess("");

    if (!otp || otp.length !== 4) {
      Alert.alert("Validation", "Please enter the complete 4-digit OTP.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/staff/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: otpEmail, otp }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "OTP verification failed");
      }

      setStep(3);
      setSuccess("OTP verified successfully!");
      Alert.alert("Success", "OTP verified successfully!");
    } catch (error) {
      Alert.alert("Error", error.message || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  // ─── Step 3: Create Account ──────────────────────────────
  const handleStep3 = async () => {
    setError("");
    setSuccess("");

    if (!password || password.length < 3) {
      Alert.alert("Validation", "Password must be at least 3 characters.");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Validation", "Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/staff/complete-creation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: otpEmail, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to create staff");
      }

      if (form.role === "LAB_ASSISTANT" && selectedLabId && data.user_id) {
        try {
          await fetch(`${API_URL}/lab/${selectedLabId}/assign`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ user_id: data.user_id }),
          });
        } catch {
          Alert.alert("Warning", "Staff created but lab assignment failed. Assign from Lab Hub.");
        }
      }

      setStep(4);
      setSuccess("Staff member created successfully!");
      Alert.alert("Success", "Staff member created successfully!");
      setTimeout(() => navigation.goBack(), 2000);
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to create staff.");
    } finally {
      setLoading(false);
    }
  };

  // ─── Subject Management ──────────────────────────────────
  const addSubject = () => {
    const trimmed = newSubjectName.trim();
    if (!trimmed) return;
    const existing = subjects.find(
      (s) => s.subject_name.toLowerCase() === trimmed.toLowerCase()
    );
    setSelectedSubjects([
      ...selectedSubjects,
      existing || { subject_name: trimmed, isNew: true },
    ]);
    setNewSubjectName("");
  };

  const removeSubject = (index) => {
    setSelectedSubjects(selectedSubjects.filter((_, i) => i !== index));
  };

  const updateSubjectName = (index, value) => {
    setSelectedSubjects(
      selectedSubjects.map((item, i) =>
        i === index ? { ...item, subject_name: value, isNew: true } : item
      )
    );
  };

  // ─── Render Step Content ──────────────────────────────────
  const renderStepContent = () => {
    switch (step) {
      case 1:
        return renderStep1();
      case 2:
        return renderStep2();
      case 3:
        return renderStep3();
      case 4:
        return renderStep4();
      default:
        return null;
    }
  };

  const renderStep1 = () => (
    <View style={styles.card}>
      <Text style={styles.stepTitle}>Step 1: Create Staff Member</Text>

      <DropdownField
        label="Role"
        value={form.role}
        options={roleOptions}
        onSelect={(v) => setForm({ ...form, role: v })}
        placeholder="Select role"
        required
      />

      {["HEAD_MASTER", "VICE_PRINCIPAL", "SUPERVISOR", "OFFICE_ADMIN", "CLERK", "LIBRARIAN", "ACCOUNTANT", "TEACHER", "LAB_ASSISTANT"].includes(
        form.role
      ) && (
        <DropdownField
          label="Assigned Schools"
          value={form.assignedSchoolIds}
          options={schoolOptions}
          onSelect={(v) => setForm({ ...form, assignedSchoolIds: v })}
          placeholder="Select schools"
          multiSelect
          required
        />
      )}

      {form.role === "LAB_ASSISTANT" && (
        <DropdownField
          label="Assign to Lab (optional)"
          value={selectedLabId}
          options={labOptions}
          onSelect={(v) => setSelectedLabId(v)}
          placeholder="Select lab"
        />
      )}

      {["TEACHER", "VICE_PRINCIPAL", "SUPERVISOR", "HEAD_MASTER", "ADMIN"].includes(form.role) && (
        <>
          <DropdownField
            label="Assistant Teacher Type"
            value={form.teacher_type}
            options={teacherTypeOptions}
            onSelect={(v) => setForm({ ...form, teacher_type: v })}
            placeholder="Select type"
            required
          />
          <Field
            label="Qualification"
            value={form.qualification}
            onChange={(v) => setForm({ ...form, qualification: v })}
            placeholder="Enter qualification"
          />

          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Subjects</Text>

            {selectedSubjects.map((s, i) => (
              <View key={i} style={styles.subjectRow}>
                <TextInput
                  style={[styles.input, styles.subjectInput]}
                  value={s.subject_name}
                  onChangeText={(v) => updateSubjectName(i, v)}
                  placeholder={`Subject ${i + 1}`}
                />
                <TouchableOpacity
                  style={styles.removeSubjectButton}
                  onPress={() => removeSubject(i)}
                >
                  <Ionicons name="close" size={20} color="#C0381A" />
                </TouchableOpacity>
              </View>
            ))}

            {selectedSubjects.length === 0 && (
              <View style={styles.subjectRow}>
                <TextInput
                  style={[styles.input, styles.subjectInput]}
                  value={newSubjectName}
                  onChangeText={setNewSubjectName}
                  placeholder="Subject 1"
                  onSubmitEditing={addSubject}
                  returnKeyType="done"
                />
                <TouchableOpacity
                  style={styles.addSubjectButton}
                  onPress={addSubject}
                >
                  <Ionicons name="add" size={20} color="#fff" />
                </TouchableOpacity>
              </View>
            )}

            {selectedSubjects.length > 0 && (
              <TouchableOpacity
                style={styles.addAnotherSubject}
                onPress={() =>
                  setSelectedSubjects([
                    ...selectedSubjects,
                    { subject_name: "", isNew: true },
                  ])
                }
              >
                <Ionicons name="add" size={16} color="#5BB8D4" />
                <Text style={styles.addAnotherSubjectText}>Add another subject</Text>
              </TouchableOpacity>
            )}
          </View>
        </>
      )}

      <Field
        label="Full Name"
        value={form.full_name}
        onChange={(v) => setForm({ ...form, full_name: v })}
        placeholder="Enter full name"
        required
      />

      <Field
        label="Email Address"
        value={form.email}
        onChange={(v) => setForm({ ...form, email: v })}
        placeholder="Enter email"
        keyboardType="email-address"
        required
      />

      <Field
        label="Phone Number"
        value={form.phone_number}
        onChange={(v) => setForm({ ...form, phone_number: v })}
        placeholder="10-digit phone number"
        keyboardType="phone-pad"
        numericOnly
        maxLength={10}
      />

      <Field
        label="Aadhar Card Number"
        value={form.aadhar_card}
        onChange={(v) => setForm({ ...form, aadhar_card: v })}
        placeholder="12-digit Aadhar number"
        keyboardType="numeric"
        numericOnly
        maxLength={12}
      />

      <Field
        label="PAN Number"
        value={form.pan_number}
        onChange={(v) => setForm({ ...form, pan_number: v.toUpperCase() })}
        placeholder="e.g., ABCDE1234F"
        maxLength={10}
      />

      <Field
        label="Designation"
        value={form.designation}
        onChange={(v) => setForm({ ...form, designation: v })}
        placeholder="Enter designation"
      />

      <DropdownField
        label="Marital Status"
        value={form.marital_status}
        options={maritalStatusOptions}
        onSelect={(v) => setForm({ ...form, marital_status: v })}
        placeholder="Select marital status"
      />

      <DateField
        label="Appointment Date"
        value={form.appointment_date}
        onChange={(v) => setForm({ ...form, appointment_date: v })}
      />

      <Field
        label="Current Address"
        value={form.current_address}
        onChange={(v) => setForm({ ...form, current_address: v })}
        placeholder="Enter current address"
        multiline
        numberOfLines={2}
      />

      <Field
        label="Permanent Address"
        value={form.permanent_address}
        onChange={(v) => setForm({ ...form, permanent_address: v })}
        placeholder="Enter permanent address"
        multiline
        numberOfLines={2}
      />

      <Field
        label="Alternate Number"
        value={form.alternate_number}
        onChange={(v) => setForm({ ...form, alternate_number: v })}
        placeholder="10-digit alternate number"
        keyboardType="phone-pad"
        numericOnly
        maxLength={10}
      />

      <Field
        label="Emergency Contacts"
        value={form.emergency_contacts}
        onChange={(v) => setForm({ ...form, emergency_contacts: v })}
        placeholder="Comma separated, e.g. 9876543210, 9876543211"
      />

      <DropdownField
        label="Gender"
        value={form.gender}
        options={genderOptions}
        onSelect={(v) => setForm({ ...form, gender: v })}
        placeholder="Select gender"
      />
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.card}>
      <Text style={styles.stepTitle}>Step 2: Verify OTP</Text>
      <Text style={styles.otpDescription}>
        A 4-digit OTP has been sent to <Text style={styles.boldText}>{otpEmail}</Text>.
        Please enter it below to verify.
      </Text>
      <View style={styles.otpContainer}>
        <TextInput
          style={styles.otpInput}
          value={otp}
          onChangeText={(text) => setOtp(text.replace(/\D/g, "").slice(0, 4))}
          keyboardType="number-pad"
          maxLength={4}
          placeholder="0000"
          placeholderTextColor="#94A3B8"
          autoFocus
        />
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.card}>
      <Text style={styles.stepTitle}>Step 3: Set Password</Text>
      <Text style={styles.otpDescription}>
        OTP verified for <Text style={styles.boldText}>{otpEmail}</Text>. Set a password and confirm it.
      </Text>
      <Field
        label="Password"
        value={password}
        onChange={setPassword}
        placeholder="Enter password"
        secureTextEntry
        required
      />
      <Field
        label="Confirm Password"
        value={confirmPassword}
        onChange={setConfirmPassword}
        placeholder="Re-enter password"
        secureTextEntry
        required
      />
    </View>
  );

  const renderStep4 = () => (
    <View style={styles.card}>
      <View style={styles.successContainer}>
        <Ionicons name="checkmark-circle" size={64} color="#2E7D60" />
        <Text style={styles.successTitle}>Account Created!</Text>
        <Text style={styles.successText}>{success}</Text>
      </View>
    </View>
  );

  // ─── Render ──────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={26} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {step === 1
            ? "Create Staff Member"
            : step === 2
            ? "Verify OTP"
            : step === 3
            ? "Set Password"
            : "Account Created"}
        </Text>
      </View>

      <View style={styles.progressContainer}>
        {[1, 2, 3].map((s) => (
          <View key={s} style={styles.progressItem}>
            <View style={[styles.progressDot, step >= s && styles.progressDotActive]} />
            {s < 3 && <View style={[styles.progressLine, step > s && styles.progressLineActive]} />}
          </View>
        ))}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderStepContent()}

        {step !== 4 && (
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.saveButton]}
              onPress={step === 1 ? handleStep1 : step === 2 ? handleStep2 : handleStep3}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.saveButtonText}>
                  {step === 1 ? "Send OTP" : step === 2 ? "Verify OTP" : "Create Account"}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        )}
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
    flex: 1,
  },
  progressContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  progressItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  progressDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#E2E8F0",
  },
  progressDotActive: {
    backgroundColor: "#0C1A22",
  },
  progressLine: {
    width: 30,
    height: 2,
    backgroundColor: "#E2E8F0",
    marginHorizontal: 4,
  },
  progressLineActive: {
    backgroundColor: "#0C1A22",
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
  stepTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    paddingBottom: 8,
  },
  fieldContainer: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 4,
  },
  requiredStar: {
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
    height: 60,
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
    padding: 20,
    width: width - 40,
    maxHeight: "70%",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 12,
    textAlign: "center",
  },
  modalItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalItemText: {
    fontSize: 16,
    color: "#0C1A22",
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
  checkboxRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#CBD5E1",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  checkboxChecked: {
    backgroundColor: "#0C1A22",
    borderColor: "#0C1A22",
  },
  subjectRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  subjectInput: {
    flex: 1,
    marginRight: 8,
  },
  removeSubjectButton: {
    padding: 8,
  },
  addSubjectButton: {
    backgroundColor: "#0C1A22",
    padding: 10,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  addAnotherSubject: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  addAnotherSubjectText: {
    color: "#5BB8D4",
    fontSize: 14,
    fontWeight: "600",
    marginLeft: 4,
  },
  otpContainer: {
    alignItems: "center",
    marginVertical: 16,
  },
  otpInput: {
    width: 120,
    height: 60,
    borderWidth: 2,
    borderColor: "#CBD5E1",
    borderRadius: 12,
    fontSize: 28,
    fontWeight: "700",
    textAlign: "center",
    letterSpacing: 8,
    color: "#0C1A22",
    backgroundColor: "#fff",
  },
  otpDescription: {
    fontSize: 14,
    color: "#475569",
    lineHeight: 20,
    marginBottom: 8,
  },
  boldText: {
    fontWeight: "700",
    color: "#0C1A22",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 16,
  },
  button: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 100,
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
  successContainer: {
    alignItems: "center",
    paddingVertical: 32,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#0C1A22",
    marginTop: 12,
  },
  successText: {
    fontSize: 16,
    color: "#475569",
    textAlign: "center",
    marginTop: 8,
  },
});

