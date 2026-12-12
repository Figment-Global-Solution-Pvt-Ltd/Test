import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";

const CT_MIN_LPW = 1;
const isSplitClassSubject = (name) => {
  if (!name) return false;
  const n = name.toLowerCase();
  if (n.includes("computer theory") || n.includes("computer practical")) return false;
  return n.includes("science") || n.includes("computer");
};

export default function EditTeacherModal({
  visible,
  onClose,
  onSave,
  teacher,
  tscList,
  requirements,
  selectedClassName,
  teachers,
  totalRequirementHours = 0,
  currentLectureLimit = 0,
  schoolId,
}) {
  const [block, setBlock] = useState(null);

  useEffect(() => {
    if (!visible || !teacher) return;
    const myTsc = tscList.filter((t) => t.teacher_id === teacher.teacher_id);
    const role = myTsc.find((t) => t.role === "class_teacher") ? "class_teacher" : "teacher";
    const subjs = myTsc.map((t) => {
      const req = requirements.find((r) => r.subject_id === t.subject_id);
      return {
        subject_id: t.subject_id,
        subject_name: t.subject_name,
        lectures_per_week: req?.lectures_per_week ?? (role === "class_teacher" ? CT_MIN_LPW : 1),
        minimum_per_day: req?.minimum_per_day ?? 0,
      };
    });
    setBlock({ role, subjects: subjs });
  }, [visible, teacher, tscList, requirements]);

  const isClassTeacher = block?.role === "class_teacher";

  const classTeacherTakenBy = useMemo(() => {
    const existingCT = (tscList || []).find(
      (t) => t.role === "class_teacher" && t.teacher_id !== teacher?.teacher_id
    );
    return existingCT?.teacher_name ?? null;
  }, [tscList, teacher]);

  const teacherIsCtElsewhere = useMemo(() => {
    if (!teacher) return false;
    return (teachers || []).some(
      (t) =>
        t.teacher_id === teacher.teacher_id &&
        (t.assignments || []).some((a) => a.role === "class_teacher")
    );
  }, [teachers, teacher]);

  const updateReq = useCallback((subjectIdx, field, rawValue) => {
    setBlock((prev) => {
      const subs = [...prev.subjects];
      const s = { ...subs[subjectIdx] };
      const val = rawValue === "" ? "" : Math.max(0, parseInt(rawValue, 10) || 0);
      s[field] = val;
      const lpw = field === "lectures_per_week" ? val : s.lectures_per_week;
      const minLpw = prev.role === "class_teacher" ? CT_MIN_LPW : 1;
      if (field === "lectures_per_week" && typeof val === "number" && val < minLpw) s.lectures_per_week = minLpw;
      if (typeof lpw === "number" && lpw < CT_MIN_LPW) s.minimum_per_day = 0;
      if (typeof s.minimum_per_day === "number" && typeof s.lectures_per_week === "number" && s.minimum_per_day >= s.lectures_per_week) {
        s.minimum_per_day = Math.max(0, s.lectures_per_week - 1);
      }
      subs[subjectIdx] = s;
      return { ...prev, subjects: subs };
    });
  }, []);

  const removeSubject = useCallback((subjectIdx) => {
    setBlock((prev) => ({ ...prev, subjects: prev.subjects.filter((_, i) => i !== subjectIdx) }));
  }, []);

  const addSubject = useCallback((subj) => {
    setBlock((prev) => ({
      ...prev,
      subjects: [
        ...prev.subjects,
        {
          subject_id: subj.subject_id,
          subject_name: subj.subject_name,
          lectures_per_week: prev.role === "class_teacher" ? CT_MIN_LPW : 1,
          minimum_per_day: 0,
        },
      ],
    }));
  }, []);

  const handleRoleChange = useCallback((newRole) => {
    setBlock((prev) => {
      let newSubjects = newRole === "class_teacher"
        ? prev.subjects.map((s) => ({
            ...s,
            lectures_per_week: Math.max(CT_MIN_LPW, Number(s.lectures_per_week) || CT_MIN_LPW),
          }))
        : prev.subjects;
      
      const isStd5to10 = /\b(5|5th|v|6|6th|vi|7|7th|vii|8|8th|viii|9|9th|ix|10|10th|x)\b/i.test(selectedClassName || "");
      const fullTeacher = teachers.find(t => t.teacher_id === teacher.teacher_id);
      const massDrillDbSubject = fullTeacher?.teaching_subjects?.find((s) => s.subject_name?.toLowerCase().includes("mass drill"));

      if (newRole === "class_teacher" && isStd5to10 && massDrillDbSubject) {
        if (!newSubjects.some((s) => s.subject_id === massDrillDbSubject.subject_id)) {
          newSubjects.push({
            subject_id: massDrillDbSubject.subject_id,
            subject_name: massDrillDbSubject.subject_name,
            lectures_per_week: 1,
            minimum_per_day: 0,
          });
        }
      } else if (newRole !== "class_teacher") {
        newSubjects = newSubjects.filter((s) => !s.subject_name?.toLowerCase().includes("mass drill"));
      }

      return { ...prev, role: newRole, subjects: newSubjects };
    });
  }, [selectedClassName, teachers, teacher]);

  const fullTeacher = teachers.find(t => t.teacher_id === teacher?.teacher_id);
  const ts = fullTeacher?.teaching_subjects || [];
  const addedIds = useMemo(() => new Set(block?.subjects.map((s) => s.subject_id)), [block?.subjects]);

  const isSubjectUnavailable = useCallback((subjId, subjName) => {
    const dbCountOfOthers = (tscList || []).filter(
      (t) => t.teacher_id !== teacher?.teacher_id && t.subject_id === subjId
    ).length;
    const limit = isSplitClassSubject(subjName) ? 2 : 1;
    return dbCountOfOthers >= limit;
  }, [tscList, teacher]);

  const available = useMemo(() => ts.filter((s) => !addedIds.has(s.subject_id)), [ts, addedIds]);

  const submitForm = () => {
    onSave({
      teacher_id: teacher.teacher_id,
      role: block.role,
      subjects: block.subjects.map((s) => ({
        subject_id: s.subject_id,
        lectures_per_week: Number(s.lectures_per_week) || 1,
        minimum_per_day: Number(s.minimum_per_day) || 0,
      })),
    });
  };

  if (!block || !visible) return null;

  const isValid = block.subjects.length > 0;
  const isMassDrillCompulsory = isClassTeacher && /\b(5|5th|v|6|6th|vi|7|7th|vii|8|8th|viii|9|9th|ix|10|10th|x)\b/i.test(selectedClassName || "");

  return (
    <Modal visible={visible} transparent animationType="slide">
      <SafeAreaView style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>Edit Assignment</Text>
              <Text style={styles.modalSubtitle}>
                {teacher?.teacher_name}{selectedClassName ? ` · ${selectedClassName}` : ""}
              </Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.remainingLabel}>REMAINING</Text>
              <Text style={styles.remainingCount}>
                {Math.max(0, currentLectureLimit - totalRequirementHours)}
              </Text>
            </View>
          </View>

          <ScrollView style={styles.modalScroll} contentContainerStyle={styles.scrollContent}>
            <View style={styles.blockContainer}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Role</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={block.role}
                    onValueChange={(newRole) => {
                      if (newRole === "class_teacher" && classTeacherTakenBy && !isClassTeacher) {
                        Alert.alert("Error", `${classTeacherTakenBy} is already the class Assistant Teacher for this class.`);
                        return;
                      }
                      if (newRole === "class_teacher" && teacherIsCtElsewhere && !isClassTeacher) {
                        Alert.alert("Error", "This teacher is already a Class Assistant Teacher in another class.");
                        return;
                      }
                      handleRoleChange(newRole);
                    }}
                    style={styles.picker}
                  >
                    <Picker.Item label="Subject Teacher" value="teacher" />
                    <Picker.Item label="Class Teacher" value="class_teacher" />
                  </Picker>
                </View>
              </View>

              {block.subjects.map((subj, sIdx) => {
                const isMassDrill = subj.subject_name?.toLowerCase().includes("mass drill");
                return (
                  <View key={subj.subject_id} style={styles.subjectCard}>
                    <View style={styles.subjectHeader}>
                      <View style={styles.subjectChip}>
                        <Text style={styles.subjectChipText}>{subj.subject_name}</Text>
                      </View>
                      {!(isMassDrillCompulsory && isMassDrill) && (
                        <TouchableOpacity onPress={() => removeSubject(sIdx)}>
                          <Ionicons name="close-circle" size={20} color="#C0381A" />
                        </TouchableOpacity>
                      )}
                    </View>
                    <View style={styles.subjectInputs}>
                      <View style={styles.inputWrap}>
                        <Text style={styles.inputLabel}>Lectures/wk</Text>
                        <TextInput
                          style={styles.textInput}
                          keyboardType="numeric"
                          value={String(subj.lectures_per_week)}
                          onChangeText={(val) => updateReq(sIdx, "lectures_per_week", val)}
                        />
                      </View>
                      <View style={styles.inputWrap}>
                        <Text style={styles.inputLabel}>Min/day</Text>
                        <TextInput
                          style={styles.textInput}
                          keyboardType="numeric"
                          value={String(subj.minimum_per_day)}
                          onChangeText={(val) => updateReq(sIdx, "minimum_per_day", val)}
                        />
                      </View>
                    </View>
                  </View>
                );
              })}

              {block.subjects.length === 0 && (
                <Text style={styles.noSubjects}>No subjects assigned. Add one below.</Text>
              )}

              {available.length > 0 && (
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Add Subject</Text>
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue=""
                      onValueChange={(sid) => {
                        if (!sid) return;
                        const subj = ts.find((s) => s.subject_id === sid);
                        if (subj) addSubject(subj);
                      }}
                      style={styles.picker}
                    >
                      <Picker.Item label="Select subject..." value="" color="#94A3B8" />
                      {available.map((s) => {
                        const unavailable = isSubjectUnavailable(s.subject_id, s.subject_name);
                        return (
                          <Picker.Item 
                            key={s.subject_id} 
                            label={unavailable ? `${s.subject_name} (Already assigned)` : s.subject_name} 
                            value={unavailable ? null : s.subject_id} 
                            color={unavailable ? "#94A3B8" : "#0F172A"} 
                          />
                        );
                      })}
                    </Picker>
                  </View>
                </View>
              )}
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.saveBtn, !isValid && styles.saveBtnDisabled]}
              disabled={!isValid}
              onPress={submitForm}
            >
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", padding: 16 },
  modalContent: { backgroundColor: "#fff", borderRadius: 16, flex: 1, overflow: "hidden", maxHeight: "90%" },
  modalHeader: { backgroundColor: "#0C1A22", padding: 20, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  modalTitle: { color: "#fff", fontSize: 18, fontWeight: "700" },
  modalSubtitle: { color: "#A8DBEE", fontSize: 13, marginTop: 4 },
  remainingLabel: { color: "rgba(255,255,255,0.6)", fontSize: 10, fontWeight: "700", letterSpacing: 0.5 },
  remainingCount: { color: "#5BB8D4", fontSize: 18, fontWeight: "800" },
  modalScroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 24 },
  blockContainer: { backgroundColor: "#F8FAFC", borderWidth: 1, borderColor: "#E2E8F0", borderRadius: 12, padding: 16, marginBottom: 16 },
  inputGroup: { marginBottom: 12 },
  label: { fontSize: 12, color: "#64748B", marginBottom: 4, fontWeight: "500" },
  pickerContainer: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#CBD5E1", borderRadius: 8, justifyContent: "center", minHeight: 48 },
  picker: { width: "100%", color: "#0F172A" },
  subjectCard: { backgroundColor: "#EDF7FB", borderRadius: 8, padding: 12, marginBottom: 12 },
  subjectHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  subjectChip: { backgroundColor: "#fff", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 16, borderWidth: 1, borderColor: "#BDE2ED" },
  subjectChipText: { fontSize: 12, fontWeight: "600", color: "#0C1A22" },
  subjectInputs: { flexDirection: "row", gap: 12 },
  inputWrap: { flex: 1 },
  inputLabel: { fontSize: 11, color: "#475569", marginBottom: 4 },
  textInput: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#CBD5E1", borderRadius: 6, height: 36, paddingHorizontal: 10, fontSize: 14, color: "#0F172A" },
  noSubjects: { fontSize: 12, color: "#64748B", marginBottom: 12 },
  modalFooter: { flexDirection: "row", justifyContent: "flex-end", padding: 16, borderTopWidth: 1, borderColor: "#E2E8F0", gap: 12 },
  cancelBtn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8 },
  cancelText: { color: "#475569", fontSize: 15, fontWeight: "600" },
  saveBtn: { backgroundColor: "#0C1A22", paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  saveBtnDisabled: { opacity: 0.5 },
  saveText: { color: "#fff", fontSize: 15, fontWeight: "600" },
});
