import React, { useState, useEffect, useMemo } from "react";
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

const createBlock = () => ({
  teacher_id: "",
  role: "teacher",
  subjects: [],
});

const isSplitClassSubject = (name) => {
  if (!name) return false;
  const n = name.toLowerCase();
  if (n.includes("computer theory") || n.includes("computer practical")) return false;
  return n.includes("science") || n.includes("computer");
};

export default function AddTeacherModal({
  visible,
  onClose,
  onSave,
  subjects = [],
  teachers = [],
  tscList = [],
  selectedClassName,
  totalRequirementHours = 0,
  currentLectureLimit = 0,
  schoolId,
}) {
  const [blocks, setBlocks] = useState([createBlock()]);

  useEffect(() => {
    if (visible) setBlocks([createBlock()]);
  }, [visible]);

  const savedSubjectCounts = useMemo(() => {
    const counts = {};
    tscList.forEach((t) => {
      counts[t.subject_id] = (counts[t.subject_id] || 0) + 1;
    });
    return counts;
  }, [tscList, visible]);

  const getClaimedCountsByOtherBlocks = (currentBlockIdx) => {
    const counts = {};
    blocks
      .filter((_, i) => i !== currentBlockIdx)
      .flatMap((b) => b.subjects.map((s) => s.subject_id))
      .forEach((sid) => {
        counts[sid] = (counts[sid] || 0) + 1;
      });
    return counts;
  };

  const updateBlock = (idx, updater) =>
    setBlocks((prev) => prev.map((b, i) => (i === idx ? updater(b) : b)));

  const removeBlock = (idx) =>
    setBlocks((prev) => prev.filter((_, i) => i !== idx));

  const addBlock = () => setBlocks((prev) => [...prev, createBlock()]);

  const getTeacherSubjects = (teacherId) => {
    const t = teachers.find((t) => t.teacher_id === teacherId);
    return t?.teaching_subjects || [];
  };

  const classTeacherTakenBy = useMemo(() => {
    const existingCT = tscList.find((t) => t.role === "class_teacher");
    if (existingCT) return existingCT.teacher_name;
    for (const b of blocks) {
      if (b.role === "class_teacher" && b.teacher_id) {
        const t = teachers.find((t) => t.teacher_id === b.teacher_id);
        return t?.teacher_name || "another Assistant Teacher";
      }
    }
    return null;
  }, [tscList, blocks, teachers]);

  const isTeacherAlreadyClassTeacher = useMemo(() => {
    const set = new Set();
    for (const t of teachers) {
      const isCtAnywhere = (t.assignments || []).some((a) => a.role === "class_teacher");
      if (isCtAnywhere) set.add(t.teacher_id);
    }
    return set;
  }, [teachers]);

  const updateReq = (blockIdx, subjectIdx, field, rawValue) => {
    updateBlock(blockIdx, (b) => {
      const subs = [...b.subjects];
      const s = { ...subs[subjectIdx] };
      const val = rawValue === "" ? "" : Math.max(0, parseInt(rawValue, 10) || 0);
      s[field] = val;
      const lpw = field === "lectures_per_week" ? val : s.lectures_per_week;
      const minLpw = b.role === "class_teacher" ? CT_MIN_LPW : 1;
      
      if (field === "lectures_per_week" && typeof val === "number" && val < minLpw) s.lectures_per_week = minLpw;
      if (typeof lpw === "number" && lpw < CT_MIN_LPW) s.minimum_per_day = 0;
      if (typeof s.minimum_per_day === "number" && typeof s.lectures_per_week === "number" && s.minimum_per_day >= s.lectures_per_week) {
        s.minimum_per_day = Math.max(0, s.lectures_per_week - 1);
      }
      subs[subjectIdx] = s;
      return { ...b, subjects: subs };
    });
  };

  const handleTeacherChange = (blockIdx, newTeacherId) => {
    const ts = getTeacherSubjects(newTeacherId);
    const isClassTeacher = blocks[blockIdx]?.role === "class_teacher";
    const claimedByOthers = getClaimedCountsByOtherBlocks(blockIdx);
    const isStd5to10 = /\b(5|5th|v|6|6th|vi|7|7th|vii|8|8th|viii|9|9th|ix|10|10th|x)\b/i.test(selectedClassName || "");
    const massDrillDbSubject = subjects?.find((s) => s.subject_name?.toLowerCase().includes("mass drill"));

    const isAvailable = (subjId, subjName) => {
      const dbCount = savedSubjectCounts[subjId] || 0;
      const sessionCount = claimedByOthers[subjId] || 0;
      const total = dbCount + sessionCount;
      const limit = isSplitClassSubject(subjName) ? 2 : 1;
      return total < limit;
    };

    const freeSubjects = ts.filter((s) => isAvailable(s.subject_id, s.subject_name));
    const autoSubjects = freeSubjects.length === 1
      ? [{ subject_id: freeSubjects[0].subject_id, subject_name: freeSubjects[0].subject_name, lectures_per_week: isClassTeacher ? CT_MIN_LPW : 1, minimum_per_day: 0 }]
      : [];

    if (isClassTeacher && isStd5to10 && massDrillDbSubject) {
      if (!autoSubjects.some((s) => s.subject_id === massDrillDbSubject.subject_id)) {
        autoSubjects.push({
          subject_id: massDrillDbSubject.subject_id,
          subject_name: massDrillDbSubject.subject_name,
          lectures_per_week: 1,
          minimum_per_day: 0,
        });
      }
    }

    updateBlock(blockIdx, (b) => ({
      ...b,
      teacher_id: newTeacherId,
      subjects: autoSubjects,
    }));
  };

  const isValid = blocks.some((b) => b.teacher_id && b.subjects.length > 0);

  const submitForm = () => {
    const payload = blocks
      .filter((b) => b.teacher_id && b.subjects.length > 0)
      .map((b) => ({
        teacher_id: b.teacher_id,
        role: b.role,
        subjects: b.subjects.map((s) => ({
          subject_id: s.subject_id,
          lectures_per_week: Number(s.lectures_per_week) || 1,
          minimum_per_day: Number(s.minimum_per_day) || 0,
        })),
      }));
    onSave(payload);
  };

  const promptTeacherSelection = (bIdx) => {
    const options = teachers.map((t) => ({ label: t.teacher_name, value: t.teacher_id }));
    Alert.alert("Select Assistant Teacher", "", [
      ...options.map((opt) => ({
        text: opt.label,
        onPress: () => handleTeacherChange(bIdx, opt.value),
      })),
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const promptRoleSelection = (bIdx, block) => {
    const options = [
      { label: "Subject Teacher", value: "teacher" },
      { label: "Class Teacher", value: "class_teacher" },
    ];
    Alert.alert("Select Role", "", [
      ...options.map((opt) => ({
        text: opt.label,
        onPress: () => {
          const newRole = opt.value;
          const isClassTeacher = newRole === "class_teacher";
          
          if (isClassTeacher && classTeacherTakenBy && !(block.role === "class_teacher" && block.teacher_id)) {
            Alert.alert("Error", `${classTeacherTakenBy} is already the class Assistant Teacher for this class.`);
            return;
          }
          if (isClassTeacher && block.teacher_id && isTeacherAlreadyClassTeacher.has(block.teacher_id) && block.role !== "class_teacher") {
            Alert.alert("Error", "This teacher is already a Class Assistant Teacher in another class.");
            return;
          }

          updateBlock(bIdx, (b) => {
            let newSubjects = isClassTeacher
              ? b.subjects.map((s) => ({ ...s, lectures_per_week: Math.max(CT_MIN_LPW, Number(s.lectures_per_week) || CT_MIN_LPW) }))
              : b.subjects;
              
            const isStd5to10 = /\b(5|5th|v|6|6th|vi|7|7th|vii|8|8th|viii|9|9th|ix|10|10th|x)\b/i.test(selectedClassName || "");
            const massDrillDbSubject = subjects?.find((s) => s.subject_name?.toLowerCase().includes("mass drill"));

            if (isClassTeacher && isStd5to10 && massDrillDbSubject) {
              if (!newSubjects.some((s) => s.subject_id === massDrillDbSubject.subject_id)) {
                newSubjects.push({
                  subject_id: massDrillDbSubject.subject_id,
                  subject_name: massDrillDbSubject.subject_name,
                  lectures_per_week: 1,
                  minimum_per_day: 0,
                });
              }
            } else if (!isClassTeacher) {
              newSubjects = newSubjects.filter((s) => !s.subject_name?.toLowerCase().includes("mass drill"));
            }

            return { ...b, role: newRole, subjects: newSubjects };
          });
        },
      })),
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const promptAddSubject = (bIdx, block) => {
    const ts = getTeacherSubjects(block.teacher_id);
    const addedIds = new Set(block.subjects.map((s) => s.subject_id));
    const claimedCountsByOthers = getClaimedCountsByOtherBlocks(bIdx);

    const isSubjectUnavailable = (subjId, subjName) => {
      const dbCount = savedSubjectCounts[subjId] || 0;
      const sessionCount = claimedCountsByOthers[subjId] || 0;
      const total = dbCount + sessionCount;
      const limit = isSplitClassSubject(subjName) ? 2 : 1;
      return total >= limit;
    };

    const isClassTeacher = block.role === "class_teacher";
    const isStd5to10 = /\b(5|5th|v|6|6th|vi|7|7th|vii|8|8th|viii|9|9th|ix|10|10th|x)\b/i.test(selectedClassName || "");
    const massDrillDbSubject = subjects?.find((s) => s.subject_name?.toLowerCase().includes("mass drill"));
    const teacherSubjectsWithInjected = [...ts];
    
    if (isClassTeacher && isStd5to10 && massDrillDbSubject && !teacherSubjectsWithInjected.some((s) => s.subject_id === massDrillDbSubject.subject_id)) {
      teacherSubjectsWithInjected.push({
        subject_id: massDrillDbSubject.subject_id,
        subject_name: massDrillDbSubject.subject_name,
      });
    }

    const available = teacherSubjectsWithInjected.filter((s) => {
      if (!isClassTeacher && s.subject_name?.toLowerCase().includes("mass drill")) return false;
      return !addedIds.has(s.subject_id) && !isSubjectUnavailable(s.subject_id, s.subject_name);
    });

    if (available.length === 0) {
      Alert.alert("No Subjects", "This teacher has no available subjects to add.");
      return;
    }

    Alert.alert("Add Subject", "", [
      ...available.map((s) => ({
        text: s.subject_name,
        onPress: () => {
          updateBlock(bIdx, (b) => ({
            ...b,
            subjects: [
              ...b.subjects,
              {
                subject_id: s.subject_id,
                subject_name: s.subject_name,
                lectures_per_week: s.subject_name?.toLowerCase().includes("mass drill") ? 1 : b.role === "class_teacher" ? CT_MIN_LPW : 1,
                minimum_per_day: 0,
              },
            ],
          }));
        },
      })),
      { text: "Cancel", style: "cancel" },
    ]);
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <SafeAreaView style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <View>
              <Text style={styles.modalTitle}>Assign Assistant Teachers</Text>
              {selectedClassName && <Text style={styles.modalSubtitle}>{selectedClassName}</Text>}
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.remainingLabel}>REMAINING</Text>
              <Text style={styles.remainingCount}>
                {Math.max(0, currentLectureLimit - totalRequirementHours)}
              </Text>
            </View>
          </View>

          <ScrollView style={styles.modalScroll} contentContainerStyle={styles.scrollContent}>
            {blocks.map((block, bIdx) => {
              const teacherName = teachers.find((t) => t.teacher_id === block.teacher_id)?.teacher_name || "Select Teacher";
              const roleName = block.role === "class_teacher" ? "Class Teacher" : "Subject Teacher";

              return (
                <View key={bIdx} style={styles.blockContainer}>
                  <View style={styles.blockHeader}>
                    <Text style={styles.blockTitle}>Assistant Teacher {bIdx + 1}</Text>
                    {blocks.length > 1 && (
                      <TouchableOpacity onPress={() => removeBlock(bIdx)}>
                        <Ionicons name="trash" size={18} color="#C0381A" />
                      </TouchableOpacity>
                    )}
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Teacher</Text>
                    <View style={styles.pickerContainer}>
                      <Picker
                        selectedValue={block.teacher_id}
                        onValueChange={(val) => {
                          if (val) handleTeacherChange(bIdx, val);
                        }}
                        style={styles.picker}
                      >
                        <Picker.Item label="Select Teacher" value="" color="#94A3B8" />
                        {teachers.map((t) => (
                          <Picker.Item key={t.teacher_id} label={t.teacher_name} value={t.teacher_id} />
                        ))}
                      </Picker>
                    </View>
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Role</Text>
                    <View style={styles.pickerContainer}>
                      <Picker
                        selectedValue={block.role}
                        onValueChange={(newRole) => {
                          const isClassTeacher = newRole === "class_teacher";
                          if (isClassTeacher && classTeacherTakenBy && !(block.role === "class_teacher" && block.teacher_id)) {
                            Alert.alert("Error", `${classTeacherTakenBy} is already the class Assistant Teacher for this class.`);
                            return;
                          }
                          if (isClassTeacher && block.teacher_id && isTeacherAlreadyClassTeacher.has(block.teacher_id) && block.role !== "class_teacher") {
                            Alert.alert("Error", "This teacher is already a Class Assistant Teacher in another class.");
                            return;
                          }
                          updateBlock(bIdx, (b) => {
                            let newSubjects = isClassTeacher
                              ? b.subjects.map((s) => ({ ...s, lectures_per_week: Math.max(CT_MIN_LPW, Number(s.lectures_per_week) || CT_MIN_LPW) }))
                              : b.subjects;
                              
                            const isStd5to10 = /\b(5|5th|v|6|6th|vi|7|7th|vii|8|8th|viii|9|9th|ix|10|10th|x)\b/i.test(selectedClassName || "");
                            const massDrillDbSubject = subjects?.find((s) => s.subject_name?.toLowerCase().includes("mass drill"));

                            if (isClassTeacher && isStd5to10 && massDrillDbSubject) {
                              if (!newSubjects.some((s) => s.subject_id === massDrillDbSubject.subject_id)) {
                                newSubjects.push({
                                  subject_id: massDrillDbSubject.subject_id,
                                  subject_name: massDrillDbSubject.subject_name,
                                  lectures_per_week: 1,
                                  minimum_per_day: 0,
                                });
                              }
                            } else if (!isClassTeacher) {
                              newSubjects = newSubjects.filter((s) => !s.subject_name?.toLowerCase().includes("mass drill"));
                            }
                            return { ...b, role: newRole, subjects: newSubjects };
                          });
                        }}
                        style={styles.picker}
                      >
                        <Picker.Item label="Subject Teacher" value="teacher" />
                        <Picker.Item label="Class Teacher" value="class_teacher" />
                      </Picker>
                    </View>
                  </View>

                  {block.subjects.map((subj, sIdx) => {
                    const isMassDrillCompulsory = block.role === "class_teacher" && /\b(5|5th|v|6|6th|vi|7|7th|vii|8|8th|viii|9|9th|ix|10|10th|x)\b/i.test(selectedClassName || "") && subj.subject_name?.toLowerCase().includes("mass drill");

                    return (
                      <View key={subj.subject_id} style={styles.subjectCard}>
                        <View style={styles.subjectHeader}>
                          <View style={styles.subjectChip}>
                            <Text style={styles.subjectChipText}>{subj.subject_name}</Text>
                          </View>
                          {!isMassDrillCompulsory && (
                            <TouchableOpacity onPress={() => updateBlock(bIdx, (b) => ({ ...b, subjects: b.subjects.filter((_, i) => i !== sIdx) }))}>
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
                              onChangeText={(val) => updateReq(bIdx, sIdx, "lectures_per_week", val)}
                            />
                          </View>
                          <View style={styles.inputWrap}>
                            <Text style={styles.inputLabel}>Min/day</Text>
                            <TextInput
                              style={styles.textInput}
                              keyboardType="numeric"
                              value={String(subj.minimum_per_day)}
                              onChangeText={(val) => updateReq(bIdx, sIdx, "minimum_per_day", val)}
                            />
                          </View>
                        </View>
                      </View>
                    );
                  })}

                  {block.teacher_id !== "" && (
                    <TouchableOpacity style={styles.addSubjectBtn} onPress={() => promptAddSubject(bIdx, block)}>
                      <Text style={styles.addSubjectText}>+ Add Subject</Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}

            <TouchableOpacity style={styles.addBlockBtn} onPress={addBlock}>
              <Ionicons name="person-add" size={16} color="#0C1A22" />
              <Text style={styles.addBlockText}>Assign Another Assistant Teacher</Text>
            </TouchableOpacity>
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
              <Text style={styles.saveText}>Assign</Text>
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
  blockHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  blockTitle: { fontSize: 15, fontWeight: "600", color: "#0F172A" },
  inputGroup: { marginBottom: 12 },
  label: { fontSize: 12, color: "#64748B", marginBottom: 4, fontWeight: "500" },
  dropdown: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#fff", borderWidth: 1, borderColor: "#CBD5E1", borderRadius: 8, paddingHorizontal: 12, height: 44 },
  dropdownText: { fontSize: 14, color: "#0F172A" },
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
  addSubjectBtn: { alignSelf: "flex-start", marginTop: 4 },
  addSubjectText: { color: "#0369A1", fontSize: 14, fontWeight: "600" },
  addBlockBtn: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", paddingVertical: 10, paddingHorizontal: 16, backgroundColor: "#F1F5F9", borderRadius: 8, borderWidth: 1, borderColor: "#CBD5E1", gap: 8, marginTop: 8 },
  addBlockText: { color: "#0F172A", fontSize: 14, fontWeight: "600" },
  modalFooter: { flexDirection: "row", justifyContent: "flex-end", padding: 16, borderTopWidth: 1, borderColor: "#E2E8F0", gap: 12 },
  cancelBtn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8 },
  cancelText: { color: "#475569", fontSize: 15, fontWeight: "600" },
  saveBtn: { backgroundColor: "#0C1A22", paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  saveBtnDisabled: { opacity: 0.5 },
  saveText: { color: "#fff", fontSize: 15, fontWeight: "600" },
});
