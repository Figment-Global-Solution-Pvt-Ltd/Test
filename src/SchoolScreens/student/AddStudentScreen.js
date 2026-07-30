


// // screens/student/AddStudentScreen.js
// import React, { useState, useEffect, useCallback } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   TextInput,
//   Alert,
//   ActivityIndicator,
//   Modal,
//   FlatList,
//   Dimensions,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import DateTimePicker from "@react-native-community/datetimepicker";
// import { SafeAreaView } from "react-native-safe-area-context";
// import {API_URL} from "@env"

// const { width } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// // ─── Helper Components ────────────────────────────────────

// // Field with label and input
// const Field = ({ label, value, onChange, placeholder, keyboardType, secureTextEntry, required }) => (
//   <View style={styles.fieldContainer}>
//     <Text style={styles.fieldLabel}>
//       {label} {required && <Text style={styles.requiredStar}>*</Text>}
//     </Text>
//     <TextInput
//       style={styles.fieldInput}
//       value={value}
//       onChangeText={onChange}
//       placeholder={placeholder}
//       placeholderTextColor="#94A3B8"
//       keyboardType={keyboardType}
//       secureTextEntry={secureTextEntry}
//     />
//   </View>
// );

// // Dropdown field using modal
// const DropdownField = ({ label, value, onSelect, options, placeholder, required }) => {
//   const [modalVisible, setModalVisible] = useState(false);
//   const displayValue = options.find((o) => o.value === value)?.label || placeholder;

//   return (
//     <View style={styles.fieldContainer}>
//       <Text style={styles.fieldLabel}>
//         {label} {required && <Text style={styles.requiredStar}>*</Text>}
//       </Text>
//       <TouchableOpacity style={styles.dropdown} onPress={() => setModalVisible(true)}>
//         <Text style={value ? styles.dropdownText : styles.dropdownPlaceholder}>{displayValue}</Text>
//         <Ionicons name="chevron-down" size={18} color="#94A3B8" />
//       </TouchableOpacity>
//       <Modal visible={modalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>{label}</Text>
//             <FlatList
//               data={options}
//               keyExtractor={(item) => String(item.value)}
//               renderItem={({ item }) => (
//                 <TouchableOpacity
//                   style={styles.modalItem}
//                   onPress={() => {
//                     onSelect(item.value);
//                     setModalVisible(false);
//                   }}
//                 >
//                   <Text style={styles.modalItemText}>{item.label}</Text>
//                   {item.value === value && <Ionicons name="checkmark" size={20} color="#0C1A22" />}
//                 </TouchableOpacity>
//               )}
//             />
//             <TouchableOpacity style={styles.modalCancel} onPress={() => setModalVisible(false)}>
//               <Text style={styles.modalCancelText}>Cancel</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// };

// // Date picker field
// const DateField = ({ label, value, onChange, required }) => {
//   const [showPicker, setShowPicker] = useState(false);
//   const [tempDate, setTempDate] = useState(value ? new Date(value) : new Date());

//   const handleConfirm = (event, selectedDate) => {
//     setShowPicker(false);
//     if (selectedDate) {
//       const dateStr = selectedDate.toISOString().split("T")[0];
//       onChange(dateStr);
//     }
//   };

//   return (
//     <View style={styles.fieldContainer}>
//       <Text style={styles.fieldLabel}>
//         {label} {required && <Text style={styles.requiredStar}>*</Text>}
//       </Text>
//       <TouchableOpacity style={styles.dropdown} onPress={() => setShowPicker(true)}>
//         <Text style={value ? styles.dropdownText : styles.dropdownPlaceholder}>
//           {value || "Select date"}
//         </Text>
//         <Ionicons name="calendar" size={18} color="#94A3B8" />
//       </TouchableOpacity>
//       {showPicker && (
//         <DateTimePicker
//           value={tempDate}
//           mode="date"
//           display="default"
//           onChange={handleConfirm}
//         />
//       )}
//     </View>
//   );
// };

// // ─── Steps ────────────────────────────────────────────────

// // Step 1: Personal Information
// const StepPersonalInfo = ({ form, setForm }) => {
//   return (
//     <View style={styles.stepContainer}>
//       <Text style={styles.stepTitle}>Personal Information</Text>
//       <Field label="Admission Number" value={form.admission_number} onChange={(v) => setForm({ ...form, admission_number: v })} />
//       <View style={styles.row}>
//         <Field label="First Name" value={form.first_name} onChange={(v) => setForm({ ...form, first_name: v })} required style={{ flex: 1, marginRight: 8 }} />
//         <Field label="Last Name" value={form.last_name} onChange={(v) => setForm({ ...form, last_name: v })} required style={{ flex: 1, marginLeft: 8 }} />
//       </View>
//       <View style={styles.row}>
//         <DateField label="Date of Birth" value={form.date_of_birth} onChange={(v) => setForm({ ...form, date_of_birth: v })} required style={{ flex: 1, marginRight: 8 }} />
//         <DropdownField
//           label="Gender"
//           value={form.gender}
//           onSelect={(v) => setForm({ ...form, gender: v })}
//           options={[
//             { value: "Male", label: "Male" },
//             { value: "Female", label: "Female" },
//             { value: "Other", label: "Other" },
//           ]}
//           placeholder="Select gender"
//           required
//           style={{ flex: 1, marginLeft: 8 }}
//         />
//       </View>
//       <View style={styles.row}>
//         <Field label="UID Number" value={form.uid_number} onChange={(v) => setForm({ ...form, uid_number: v })} style={{ flex: 1, marginRight: 8 }} />
//         <Field label="Aadhar Card Number" value={form.aadhar_card} onChange={(v) => setForm({ ...form, aadhar_card: v })} style={{ flex: 1, marginLeft: 8 }} />
//       </View>
//       <View style={styles.row}>
//         <Field label="Weight (kg)" value={form.weight} onChange={(v) => setForm({ ...form, weight: v })} keyboardType="numeric" style={{ flex: 1, marginRight: 8 }} />
//         <Field label="Height (cm)" value={form.height} onChange={(v) => setForm({ ...form, height: v })} keyboardType="numeric" style={{ flex: 1, marginLeft: 8 }} />
//       </View>
//     </View>
//   );
// };

// // Step 2: Personal Details
// const StepPersonalDetails = ({ form, setForm, houses }) => {
//   return (
//     <View style={styles.stepContainer}>
//       <Text style={styles.stepTitle}>Personal Details</Text>
//       <View style={styles.row}>
//         <Field label="PEN Number" value={form.pen_number} onChange={(v) => setForm({ ...form, pen_number: v })} style={{ flex: 1, marginRight: 8 }} />
//         <Field label="Apaar ID" value={form.apaar_id} onChange={(v) => setForm({ ...form, apaar_id: v })} style={{ flex: 1, marginLeft: 8 }} />
//       </View>
//       <View style={styles.row}>
//         <Field label="Place of Birth" value={form.place_of_birth} onChange={(v) => setForm({ ...form, place_of_birth: v })} style={{ flex: 1, marginRight: 8 }} />
//         <Field label="Mother Tongue" value={form.mother_tongue} onChange={(v) => setForm({ ...form, mother_tongue: v })} style={{ flex: 1, marginLeft: 8 }} />
//       </View>
//       <View style={styles.row}>
//         <Field label="Religion" value={form.religion} onChange={(v) => setForm({ ...form, religion: v })} style={{ flex: 1, marginRight: 8 }} />
//         <Field label="Category" value={form.category} onChange={(v) => setForm({ ...form, category: v })} style={{ flex: 1, marginLeft: 8 }} />
//       </View>
//       <View style={styles.row}>
//         <Field label="Caste" value={form.caste} onChange={(v) => setForm({ ...form, caste: v })} style={{ flex: 1, marginRight: 8 }} />
//         <Field label="Sub Caste" value={form.sub_caste} onChange={(v) => setForm({ ...form, sub_caste: v })} style={{ flex: 1, marginLeft: 8 }} />
//       </View>
//       <View style={styles.row}>
//         <Field label="Nationality" value={form.nationality} onChange={(v) => setForm({ ...form, nationality: v })} style={{ flex: 1, marginRight: 8 }} />
//         <Field label="State" value={form.state} onChange={(v) => setForm({ ...form, state: v })} style={{ flex: 1, marginLeft: 8 }} />
//       </View>
//       <View style={styles.row}>
//         <Field label="Country" value={form.country} onChange={(v) => setForm({ ...form, country: v })} style={{ flex: 1, marginRight: 8 }} />
//         <Field label="Blood Group" value={form.blood_group} onChange={(v) => setForm({ ...form, blood_group: v })} style={{ flex: 1, marginLeft: 8 }} />
//       </View>
//       <DropdownField
//         label="House"
//         value={form.house_id}
//         onSelect={(v) => setForm({ ...form, house_id: v })}
//         options={[{ value: "", label: "Unassigned" }, ...houses.map((h) => ({ value: h.house_id, label: h.name }))]}
//         placeholder="Select house"
//       />
//     </View>
//   );
// };

// // Step 3: Academic Details
// const StepAcademic = ({ form, setForm, classes, sections }) => {
//   return (
//     <View style={styles.stepContainer}>
//       <Text style={styles.stepTitle}>Academic Details</Text>
//       <View style={styles.row}>
//         <DropdownField
//           label="Class"
//           value={form.class_id}
//           onSelect={(v) => {
//             setForm({ ...form, class_id: v, section_id: "" });
//           }}
//           options={classes.map((c) => ({ value: c.class_id, label: c.class_name }))}
//           placeholder="Select class"
//           required
//           style={{ flex: 1, marginRight: 8 }}
//         />
//         <DropdownField
//           label="Section"
//           value={form.section_id}
//           onSelect={(v) => setForm({ ...form, section_id: v })}
//           options={sections.map((s) => ({ value: s.section_id, label: s.name }))}
//           placeholder={form.class_id ? "Select section" : "Select class first"}
//           required
//           style={{ flex: 1, marginLeft: 8 }}
//         />
//       </View>
//       <View style={styles.row}>
//         <DateField label="Admission Date" value={form.admission_date} onChange={(v) => setForm({ ...form, admission_date: v })} required style={{ flex: 1, marginRight: 8 }} />
//         <DropdownField
//           label="Admission Type"
//           value={form.admission_type}
//           onSelect={(v) => setForm({ ...form, admission_type: v })}
//           options={[
//             { value: "Fresh", label: "Fresh" },
//             { value: "Regular", label: "Regular" },
//             { value: "Re-Admission", label: "Re-Admission" },
//           ]}
//           placeholder="Select type"
//           required
//           style={{ flex: 1, marginLeft: 8 }}
//         />
//       </View>
//       <View style={styles.row}>
//         <Field label="Roll Number" value={form.roll_number} onChange={(v) => setForm({ ...form, roll_number: v })} style={{ flex: 1, marginRight: 8 }} />
//         <DropdownField
//           label="Status"
//           value={form.status}
//           onSelect={(v) => setForm({ ...form, status: v })}
//           options={[
//             { value: "Active", label: "Active" },
//             { value: "Inactive", label: "Inactive" },
//           ]}
//           placeholder="Select status"
//           style={{ flex: 1, marginLeft: 8 }}
//         />
//       </View>
//     </View>
//   );
// };

// // Step 4: Family & Contact + Fees
// const StepFamilyContact = ({ form, setForm }) => {
//   return (
//     <View style={styles.stepContainer}>
//       <Text style={styles.stepTitle}>Family & Contact</Text>
//       <View style={styles.row}>
//         <Field label="Father's Name" value={form.father_name} onChange={(v) => setForm({ ...form, father_name: v })} style={{ flex: 1, marginRight: 8 }} />
//         <Field label="Mother's Name" value={form.mother_name} onChange={(v) => setForm({ ...form, mother_name: v })} style={{ flex: 1, marginLeft: 8 }} />
//       </View>
//       <View style={styles.row}>
//         <Field label="Guardian's Name" value={form.guardian_name} onChange={(v) => setForm({ ...form, guardian_name: v })} style={{ flex: 1, marginRight: 8 }} />
//         <Field label="Email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} keyboardType="email-address" style={{ flex: 1, marginLeft: 8 }} />
//       </View>
//       <View style={styles.row}>
//         <Field label="Father's Occupation" value={form.father_occupation} onChange={(v) => setForm({ ...form, father_occupation: v })} style={{ flex: 1, marginRight: 8 }} />
//         <Field label="Mother's Occupation" value={form.mother_occupation} onChange={(v) => setForm({ ...form, mother_occupation: v })} style={{ flex: 1, marginLeft: 8 }} />
//       </View>
//       <View style={styles.row}>
//         <Field label="Phone Number" value={form.phone_number} onChange={(v) => setForm({ ...form, phone_number: v })} keyboardType="phone-pad" style={{ flex: 1, marginRight: 8 }} />
//         <Field label="Alternate Number" value={form.alternate_number} onChange={(v) => setForm({ ...form, alternate_number: v })} keyboardType="phone-pad" style={{ flex: 1, marginLeft: 8 }} />
//       </View>
//       <View style={styles.row}>
//         <Field label="Last School Attended" value={form.last_school_attended} onChange={(v) => setForm({ ...form, last_school_attended: v })} style={{ flex: 1, marginRight: 8 }} />
//         <Field label="Last School Class" value={form.last_school_class} onChange={(v) => setForm({ ...form, last_school_class: v })} style={{ flex: 1, marginLeft: 8 }} />
//       </View>
//       <View style={styles.row}>
//         <Field label="Class Joined" value={form.class_joined} onChange={(v) => setForm({ ...form, class_joined: v })} style={{ flex: 1, marginRight: 8 }} />
//         <Field label="Family Annual Income" value={form.family_annual_income} onChange={(v) => setForm({ ...form, family_annual_income: v })} keyboardType="numeric" style={{ flex: 1, marginLeft: 8 }} />
//       </View>
//       <Field label="Address" value={form.address} onChange={(v) => setForm({ ...form, address: v })} multiline style={{ height: 80, textAlignVertical: "top" }} />

//       <Text style={[styles.stepTitle, { marginTop: 16 }]}>Fees</Text>
//       <View style={styles.row}>
//         <Field label="Fees" value={form.fees} onChange={(v) => setForm({ ...form, fees: v })} keyboardType="numeric" style={{ flex: 1, marginRight: 8 }} />
//         <Field label="Previous Year Fees" value={form.previous_year_fees} onChange={(v) => setForm({ ...form, previous_year_fees: v })} keyboardType="numeric" style={{ flex: 1, marginLeft: 8 }} />
//       </View>
//       <Field label="Library Fine" value={form.library_fine} onChange={(v) => setForm({ ...form, library_fine: v })} keyboardType="numeric" />
//     </View>
//   );
// };

// // ─── Main Component ──────────────────────────────────────
// export default function AddStudentScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || 1;

//   // ─── State ──────────────────────────────────────────────
//   const [currentStep, setCurrentStep] = useState(1);
//   const [loading, setLoading] = useState(false);
//   const [classes, setClasses] = useState([]);
//   const [sections, setSections] = useState([]);
//   const [houses, setHouses] = useState([]);
//   const [currentSessionId, setCurrentSessionId] = useState(null);
//   const [form, setForm] = useState({
//     admission_number: "",
//     first_name: "",
//     last_name: "",
//     date_of_birth: "",
//     gender: "",
//     uid_number: "",
//     aadhar_card: "",
//     weight: "",
//     height: "",
//     pen_number: "",
//     apaar_id: "",
//     place_of_birth: "",
//     mother_tongue: "",
//     religion: "",
//     category: "",
//     caste: "",
//     sub_caste: "",
//     nationality: "Indian",
//     state: "",
//     country: "India",
//     blood_group: "",
//     house_id: "",
//     class_id: "",
//     section_id: "",
//     admission_date: "",
//     admission_type: "",
//     roll_number: "",
//     status: "Active",
//     father_name: "",
//     mother_name: "",
//     guardian_name: "",
//     father_occupation: "",
//     mother_occupation: "",
//     phone_number: "",
//     alternate_number: "",
//     email: "",
//     address: "",
//     last_school_attended: "",
//     last_school_class: "",
//     class_joined: "",
//     family_annual_income: "",
//     fees: "",
//     previous_year_fees: "",
//     library_fine: "",
//   });

//   // ─── Fetch Data ──────────────────────────────────────────
//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const [classesRes, housesRes, sessionRes] = await Promise.all([
//           fetch(`${API_URL}/classes?school_id=${schoolId}`),
//           fetch(`${API_URL}/houses`),
//           fetch(`${API_URL}/sessions`),
//         ]);
//         const classesData = await classesRes.json();
//         const housesData = await housesRes.json();
//         const sessionData = await sessionRes.json();
//         setClasses(Array.isArray(classesData) ? classesData : []);
//         setHouses(Array.isArray(housesData) ? housesData : []);
//         if (sessionData.length) setCurrentSessionId(sessionData[0].session_id);
//       } catch (error) {
//         Alert.alert("Error", "Failed to load form data.");
//       }
//     };
//     fetchData();
//   }, [schoolId]);

//   // ─── Update sections when class changes ──────────────────
//   useEffect(() => {
//     const cls = classes.find((c) => c.class_id === form.class_id);
//     setSections(cls?.sections || []);
//   }, [form.class_id, classes]);

//   // ─── Step Validation ─────────────────────────────────────
//   const validateStep = () => {
//     switch (currentStep) {
//       case 1:
//         if (!form.first_name.trim() || !form.last_name.trim()) {
//           Alert.alert("Required", "First name and last name are required.");
//           return false;
//         }
//         return true;
//       case 3:
//         if (!form.class_id || !form.section_id) {
//           Alert.alert("Required", "Please select both class and section.");
//           return false;
//         }
//         return true;
//       default:
//         return true;
//     }
//   };

//   // ─── Navigation ──────────────────────────────────────────
//   const goToNext = () => {
//     if (validateStep()) {
//       if (currentStep < 4) setCurrentStep(currentStep + 1);
//     }
//   };

//   const goToBack = () => {
//     if (currentStep > 1) setCurrentStep(currentStep - 1);
//   };

//   // ─── Submit ──────────────────────────────────────────────
//   const handleSubmit = async () => {
//     if (!validateStep()) return;
//     setLoading(true);
//     try {
//       const payload = {
//         ...form,
//         school_id: schoolId,
//         session_id: currentSessionId,
//         weight: form.weight || null,
//         height: form.height || null,
//         previous_year_fees: form.previous_year_fees || null,
//         library_fine: form.library_fine || null,
//         fees: form.fees || null,
//         family_annual_income: form.family_annual_income || null,
//       };
//       const response = await fetch(`${API_URL}/students`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Failed to add student");
//       Alert.alert("Success", "Student added successfully.");
//       navigation.goBack();
//     } catch (error) {
//       Alert.alert("Error", "Failed to add student.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ─── Render Step ─────────────────────────────────────────
//   const renderStep = () => {
//     switch (currentStep) {
//       case 1:
//         return <StepPersonalInfo form={form} setForm={setForm} />;
//       case 2:
//         return <StepPersonalDetails form={form} setForm={setForm} houses={houses} />;
//       case 3:
//         return <StepAcademic form={form} setForm={setForm} classes={classes} sections={sections} />;
//       case 4:
//         return <StepFamilyContact form={form} setForm={setForm} />;
//       default:
//         return null;
//     }
//   };

//   // ─── Main Render ─────────────────────────────────────────
//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Add New Student</Text>
//       </View>

//       {/* Step progress */}
//       <View style={styles.progressContainer}>
//         {[1, 2, 3, 4].map((step) => (
//           <View key={step} style={styles.progressItem}>
//             <View style={[styles.progressDot, currentStep >= step && styles.progressDotActive]} />
//             {step < 4 && <View style={[styles.progressLine, currentStep > step && styles.progressLineActive]} />}
//           </View>
//         ))}
//       </View>
//       <Text style={styles.progressLabel}>Step {currentStep} of 4</Text>

//       <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
//         {renderStep()}
//         <View style={styles.buttonRow}>
//           {currentStep > 1 && (
//             <TouchableOpacity style={[styles.button, styles.backButtonNav]} onPress={goToBack}>
//               <Text style={styles.buttonText}>Back</Text>
//             </TouchableOpacity>
//           )}
//           {currentStep < 4 ? (
//             <TouchableOpacity style={[styles.button, styles.nextButton]} onPress={goToNext}>
//               <Text style={styles.buttonText}>Next</Text>
//             </TouchableOpacity>
//           ) : (
//             <TouchableOpacity style={[styles.button, styles.submitButton]} onPress={handleSubmit} disabled={loading}>
//               {loading ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.buttonText}>Submit</Text>}
//             </TouchableOpacity>
//           )}
//         </View>
//       </ScrollView>
//     </SafeAreaView>
//   );
// }

// // ─── Styles ──────────────────────────────────────────────
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#f4f7fb",
//   },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   backButton: {
//     marginRight: 12,
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   progressContainer: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     paddingVertical: 16,
//     backgroundColor: "#fff",
//   },
//   progressItem: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   progressDot: {
//     width: 12,
//     height: 12,
//     borderRadius: 6,
//     backgroundColor: "#E2E8F0",
//   },
//   progressDotActive: {
//     backgroundColor: "#0C1A22",
//   },
//   progressLine: {
//     width: 30,
//     height: 2,
//     backgroundColor: "#E2E8F0",
//     marginHorizontal: 4,
//   },
//   progressLineActive: {
//     backgroundColor: "#0C1A22",
//   },
//   progressLabel: {
//     textAlign: "center",
//     fontSize: 14,
//     color: "#64748B",
//     paddingVertical: 4,
//     backgroundColor: "#fff",
//   },
//   scrollContent: {
//     padding: 16,
//     paddingBottom: 40,
//   },
//   stepContainer: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   stepTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 16,
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//     paddingBottom: 8,
//   },
//   row: {
//     flexDirection: "row",
//   },
//   fieldContainer: {
//     marginBottom: 12,
//     flex: 1,
//   },
//   fieldLabel: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#1e293b",
//     marginBottom: 4,
//   },
//   requiredStar: {
//     color: "#EF4444",
//   },
//   fieldInput: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 14,
//     backgroundColor: "#fff",
//     color: "#0C1A22",
//   },
//   dropdown: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     backgroundColor: "#fff",
//   },
//   dropdownText: {
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   dropdownPlaceholder: {
//     fontSize: 14,
//     color: "#94A3B8",
//   },
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 20,
//   },
//   modalContent: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 20,
//     width: width - 40,
//     maxHeight: "60%",
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 12,
//     textAlign: "center",
//   },
//   modalItem: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//   },
//   modalItemText: {
//     fontSize: 16,
//     color: "#0C1A22",
//   },
//   modalCancel: {
//     paddingVertical: 12,
//     marginTop: 8,
//   },
//   modalCancelText: {
//     fontSize: 16,
//     color: "#EF4444",
//     textAlign: "center",
//     fontWeight: "600",
//   },
//   buttonRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginTop: 8,
//   },
//   button: {
//     paddingHorizontal: 24,
//     paddingVertical: 12,
//     borderRadius: 8,
//     minWidth: 100,
//     alignItems: "center",
//   },
//   backButtonNav: {
//     backgroundColor: "#F1F5F9",
//   },
//   nextButton: {
//     backgroundColor: "#0C1A22",
//   },
//   submitButton: {
//     backgroundColor: "#0C1A22",
//     flex: 1,
//     marginLeft: "auto",
//   },
//   buttonText: {
//     fontSize: 16,
//     fontWeight: "600",
//     color: "#fff",
//   },
//   backButtonNav: {
//     backgroundColor: "#F1F5F9",
//   },
// });


// ===============

// // screens/student/AddStudentScreen.js
// import React, { useState, useEffect, useCallback } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   TextInput,
//   Alert,
//   ActivityIndicator,
//   Modal,
//   FlatList,
//   Dimensions,
//   KeyboardAvoidingView,
//   Platform,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import DateTimePicker from "@react-native-community/datetimepicker";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { API_URL } from "@env";

// const { width } = Dimensions.get("window");

// // ─── Helper Components ────────────────────────────────────

// const Field = ({ label, value, onChange, placeholder, keyboardType, secureTextEntry, required, multiline, numberOfLines }) => (
//   <View style={styles.fieldContainer}>
//     <Text style={styles.fieldLabel}>
//       {label} {required && <Text style={styles.requiredStar}>*</Text>}
//     </Text>
//     <TextInput
//       style={[styles.fieldInput, multiline && styles.textArea]}
//       value={value}
//       onChangeText={onChange}
//       placeholder={placeholder}
//       placeholderTextColor="#94A3B8"
//       keyboardType={keyboardType}
//       secureTextEntry={secureTextEntry}
//       multiline={multiline}
//       numberOfLines={numberOfLines}
//     />
//   </View>
// );

// const DropdownField = ({ label, value, onSelect, options, placeholder, required }) => {
//   const [modalVisible, setModalVisible] = useState(false);
//   const displayValue = options.find((o) => o.value === value)?.label || placeholder;

//   return (
//     <View style={styles.fieldContainer}>
//       <Text style={styles.fieldLabel}>
//         {label} {required && <Text style={styles.requiredStar}>*</Text>}
//       </Text>
//       <TouchableOpacity style={styles.dropdown} onPress={() => setModalVisible(true)}>
//         <Text style={value ? styles.dropdownText : styles.dropdownPlaceholder}>{displayValue}</Text>
//         <Ionicons name="chevron-down" size={18} color="#94A3B8" />
//       </TouchableOpacity>
//       <Modal visible={modalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>{label}</Text>
//             <FlatList
//               data={options}
//               keyExtractor={(item) => String(item.value)}
//               renderItem={({ item }) => (
//                 <TouchableOpacity
//                   style={styles.modalItem}
//                   onPress={() => {
//                     onSelect(item.value);
//                     setModalVisible(false);
//                   }}
//                 >
//                   <Text style={styles.modalItemText}>{item.label}</Text>
//                   {item.value === value && <Ionicons name="checkmark" size={20} color="#0C1A22" />}
//                 </TouchableOpacity>
//               )}
//             />
//             <TouchableOpacity style={styles.modalCancel} onPress={() => setModalVisible(false)}>
//               <Text style={styles.modalCancelText}>Cancel</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// };

// const DateField = ({ label, value, onChange, required }) => {
//   const [showPicker, setShowPicker] = useState(false);
//   const [tempDate, setTempDate] = useState(value ? new Date(value) : new Date());

//   const handleConfirm = (event, selectedDate) => {
//     setShowPicker(false);
//     if (selectedDate) {
//       const dateStr = selectedDate.toISOString().split("T")[0];
//       onChange(dateStr);
//     }
//   };

//   return (
//     <View style={styles.fieldContainer}>
//       <Text style={styles.fieldLabel}>
//         {label} {required && <Text style={styles.requiredStar}>*</Text>}
//       </Text>
//       <TouchableOpacity style={styles.dropdown} onPress={() => setShowPicker(true)}>
//         <Text style={value ? styles.dropdownText : styles.dropdownPlaceholder}>
//           {value || "Select date"}
//         </Text>
//         <Ionicons name="calendar" size={18} color="#94A3B8" />
//       </TouchableOpacity>
//       {showPicker && (
//         <DateTimePicker
//           value={tempDate}
//           mode="date"
//           display="default"
//           onChange={handleConfirm}
//         />
//       )}
//     </View>
//   );
// };

// // ─── Section Header ──────────────────────────────────────
// const SectionHeader = ({ title }) => (
//   <View style={styles.sectionHeader}>
//     <Text style={styles.sectionTitle}>{title}</Text>
//   </View>
// );

// // ─── Main Component ──────────────────────────────────────
// export default function AddStudentScreen({ navigation, route }) {
//   const schoolId = route?.params?.schoolId || route?.params?.params?.schoolId || 1;

//   // ─── State ──────────────────────────────────────────────
//   const [loading, setLoading] = useState(false);
//   const [classes, setClasses] = useState([]);
//   const [sections, setSections] = useState([]);
//   const [houses, setHouses] = useState([]);
//   const [currentSessionId, setCurrentSessionId] = useState(null);
//   const [form, setForm] = useState({
//     // Personal Information
//     admission_number: "",
//     first_name: "",
//     last_name: "",
//     date_of_birth: "",
//     gender: "",
//     uid_number: "",
//     aadhar_card: "",
//     weight: "",
//     height: "",
//     // Personal Details
//     pen_number: "",
//     apaar_id: "",
//     place_of_birth: "",
//     mother_tongue: "",
//     religion: "",
//     category: "",
//     caste: "",
//     sub_caste: "",
//     nationality: "Indian",
//     state: "",
//     country: "India",
//     blood_group: "",
//     house_id: "",
//     // Academic Details
//     class_id: "",
//     section_id: "",
//     admission_date: "",
//     admission_type: "",
//     roll_number: "",
//     status: "Active",
//     // Family & Contact
//     father_name: "",
//     mother_name: "",
//     guardian_name: "",
//     father_occupation: "",
//     mother_occupation: "",
//     phone_number: "",
//     alternate_number: "",
//     email: "",
//     address: "",
//     last_school_attended: "",
//     last_school_class: "",
//     class_joined: "",
//     family_annual_income: "",
//     // Fees
//     fees: "",
//     previous_year_fees: "",
//     library_fine: "",
//   });

//   // ─── Fetch Data ──────────────────────────────────────────
//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const [classesRes, housesRes, sessionRes] = await Promise.all([
//           fetch(`${API_URL}/classes?school_id=${schoolId}`),
//           fetch(`${API_URL}/houses`),
//           fetch(`${API_URL}/sessions`),
//         ]);
//         const classesData = await classesRes.json();
//         const housesData = await housesRes.json();
//         const sessionData = await sessionRes.json();
//         setClasses(Array.isArray(classesData) ? classesData : []);
//         setHouses(Array.isArray(housesData) ? housesData : []);
//         if (sessionData.length) setCurrentSessionId(sessionData[0].session_id);
//       } catch (error) {
//         Alert.alert("Error", "Failed to load form data.");
//       }
//     };
//     fetchData();
//   }, [schoolId]);

//   // ─── Update sections when class changes ──────────────────
//   useEffect(() => {
//     const cls = classes.find((c) => c.class_id === form.class_id);
//     setSections(cls?.sections || []);
//     if (form.class_id && !cls?.sections?.find((s) => s.section_id === form.section_id)) {
//       setForm((prev) => ({ ...prev, section_id: "" }));
//     }
//   }, [form.class_id, classes]);

//   // ─── Submit ──────────────────────────────────────────────
//   const handleSubmit = async () => {
//     // Validation
//     if (!form.first_name.trim()) {
//       Alert.alert("Required", "First name is required.");
//       return;
//     }
//     if (!form.last_name.trim()) {
//       Alert.alert("Required", "Last name is required.");
//       return;
//     }
//     if (!form.date_of_birth) {
//       Alert.alert("Required", "Date of birth is required.");
//       return;
//     }
//     if (!form.gender) {
//       Alert.alert("Required", "Gender is required.");
//       return;
//     }
//     if (!form.class_id) {
//       Alert.alert("Required", "Class is required.");
//       return;
//     }
//     if (!form.section_id) {
//       Alert.alert("Required", "Section is required.");
//       return;
//     }
//     if (!form.admission_date) {
//       Alert.alert("Required", "Admission date is required.");
//       return;
//     }
//     if (!form.admission_type) {
//       Alert.alert("Required", "Admission type is required.");
//       return;
//     }

//     setLoading(true);
//     try {
//       const payload = {
//         ...form,
//         school_id: schoolId,
//         session_id: currentSessionId,
//         weight: form.weight || null,
//         height: form.height || null,
//         previous_year_fees: form.previous_year_fees || null,
//         library_fine: form.library_fine || null,
//         fees: form.fees || null,
//         family_annual_income: form.family_annual_income || null,
//       };
//       const response = await fetch(`${API_URL}/students`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) {
//         const errorData = await response.json();
//         throw new Error(errorData.message || "Failed to add student");
//       }
//       Alert.alert("Success", "Student added successfully.", [
//         { text: "OK", onPress: () => navigation.goBack() },
//       ]);
//     } catch (error) {
//       Alert.alert("Error", error.message || "Failed to add student.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ─── Render ─────────────────────────────────────────────
//   return (
//     <SafeAreaView style={styles.container}>
//       <KeyboardAvoidingView
//         behavior={Platform.OS === "ios" ? "padding" : "height"}
//         style={{ flex: 1 }}
//       >
//         {/* Header */}
//         <View style={styles.header}>
//           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={26} color="#111827" />
//           </TouchableOpacity>
//           <Text style={styles.headerTitle}>Add New Student</Text>
//           <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={loading}>
//             {loading ? (
//               <ActivityIndicator size="small" color="#fff" />
//             ) : (
//               <Text style={styles.submitButtonText}>Save</Text>
//             )}
//           </TouchableOpacity>
//         </View>

//         <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
//           {/* ─── Personal Information ─── */}
//           <SectionHeader title="Personal Information" />
//           <View style={styles.card}>
//             <View style={styles.row}>
//               <Field
//                 label="Admission Number"
//                 value={form.admission_number}
//                 onChange={(v) => setForm({ ...form, admission_number: v })}
//                 style={{ flex: 1 }}
//               />
//             </View>
//             <View style={styles.row}>
//               <Field
//                 label="First Name"
//                 value={form.first_name}
//                 onChange={(v) => setForm({ ...form, first_name: v })}
//                 required
//                 style={{ flex: 1, marginRight: 8 }}
//               />
//               <Field
//                 label="Last Name"
//                 value={form.last_name}
//                 onChange={(v) => setForm({ ...form, last_name: v })}
//                 required
//                 style={{ flex: 1, marginLeft: 8 }}
//               />
//             </View>
//             <View style={styles.row}>
//               <DateField
//                 label="Date of Birth"
//                 value={form.date_of_birth}
//                 onChange={(v) => setForm({ ...form, date_of_birth: v })}
//                 required
//                 style={{ flex: 1, marginRight: 8 }}
//               />
//               <DropdownField
//                 label="Gender"
//                 value={form.gender}
//                 onSelect={(v) => setForm({ ...form, gender: v })}
//                 options={[
//                   { value: "Male", label: "Male" },
//                   { value: "Female", label: "Female" },
//                   { value: "Other", label: "Other" },
//                 ]}
//                 placeholder="Select gender"
//                 required
//                 style={{ flex: 1, marginLeft: 8 }}
//               />
//             </View>
//             <View style={styles.row}>
//               <Field
//                 label="UID Number"
//                 value={form.uid_number}
//                 onChange={(v) => setForm({ ...form, uid_number: v })}
//                 style={{ flex: 1, marginRight: 8 }}
//               />
//               <Field
//                 label="Aadhar Card Number"
//                 value={form.aadhar_card}
//                 onChange={(v) => setForm({ ...form, aadhar_card: v })}
//                 style={{ flex: 1, marginLeft: 8 }}
//               />
//             </View>
//             <View style={styles.row}>
//               <Field
//                 label="Weight (kg)"
//                 value={form.weight}
//                 onChange={(v) => setForm({ ...form, weight: v })}
//                 keyboardType="numeric"
//                 style={{ flex: 1, marginRight: 8 }}
//               />
//               <Field
//                 label="Height (cm)"
//                 value={form.height}
//                 onChange={(v) => setForm({ ...form, height: v })}
//                 keyboardType="numeric"
//                 style={{ flex: 1, marginLeft: 8 }}
//               />
//             </View>
//           </View>

//           {/* ─── Personal Details ─── */}
//           <SectionHeader title="Personal Details" />
//           <View style={styles.card}>
//             <View style={styles.row}>
//               <Field
//                 label="PEN Number"
//                 value={form.pen_number}
//                 onChange={(v) => setForm({ ...form, pen_number: v })}
//                 style={{ flex: 1, marginRight: 8 }}
//               />
//               <Field
//                 label="Apaar ID"
//                 value={form.apaar_id}
//                 onChange={(v) => setForm({ ...form, apaar_id: v })}
//                 style={{ flex: 1, marginLeft: 8 }}
//               />
//             </View>
//             <View style={styles.row}>
//               <Field
//                 label="Place of Birth"
//                 value={form.place_of_birth}
//                 onChange={(v) => setForm({ ...form, place_of_birth: v })}
//                 style={{ flex: 1, marginRight: 8 }}
//               />
//               <Field
//                 label="Mother Tongue"
//                 value={form.mother_tongue}
//                 onChange={(v) => setForm({ ...form, mother_tongue: v })}
//                 style={{ flex: 1, marginLeft: 8 }}
//               />
//             </View>
//             <View style={styles.row}>
//               <Field
//                 label="Religion"
//                 value={form.religion}
//                 onChange={(v) => setForm({ ...form, religion: v })}
//                 style={{ flex: 1, marginRight: 8 }}
//               />
//               <Field
//                 label="Category"
//                 value={form.category}
//                 onChange={(v) => setForm({ ...form, category: v })}
//                 style={{ flex: 1, marginLeft: 8 }}
//               />
//             </View>
//             <View style={styles.row}>
//               <Field
//                 label="Caste"
//                 value={form.caste}
//                 onChange={(v) => setForm({ ...form, caste: v })}
//                 style={{ flex: 1, marginRight: 8 }}
//               />
//               <Field
//                 label="Sub Caste"
//                 value={form.sub_caste}
//                 onChange={(v) => setForm({ ...form, sub_caste: v })}
//                 style={{ flex: 1, marginLeft: 8 }}
//               />
//             </View>
//             <View style={styles.row}>
//               <Field
//                 label="Nationality"
//                 value={form.nationality}
//                 onChange={(v) => setForm({ ...form, nationality: v })}
//                 style={{ flex: 1, marginRight: 8 }}
//               />
//               <Field
//                 label="State"
//                 value={form.state}
//                 onChange={(v) => setForm({ ...form, state: v })}
//                 style={{ flex: 1, marginLeft: 8 }}
//               />
//             </View>
//             <View style={styles.row}>
//               <Field
//                 label="Country"
//                 value={form.country}
//                 onChange={(v) => setForm({ ...form, country: v })}
//                 style={{ flex: 1, marginRight: 8 }}
//               />
//               <Field
//                 label="Blood Group"
//                 value={form.blood_group}
//                 onChange={(v) => setForm({ ...form, blood_group: v })}
//                 style={{ flex: 1, marginLeft: 8 }}
//               />
//             </View>
//             <DropdownField
//               label="House"
//               value={form.house_id}
//               onSelect={(v) => setForm({ ...form, house_id: v })}
//               options={[{ value: "", label: "Unassigned" }, ...houses.map((h) => ({ value: h.house_id, label: h.name }))]}
//               placeholder="Select house"
//             />
//           </View>

//           {/* ─── Academic Details ─── */}
//           <SectionHeader title="Academic Details" />
//           <View style={styles.card}>
//             <View style={styles.row}>
//               <DropdownField
//                 label="Class"
//                 value={form.class_id}
//                 onSelect={(v) => setForm({ ...form, class_id: v, section_id: "" })}
//                 options={classes.map((c) => ({ value: c.class_id, label: c.class_name }))}
//                 placeholder="Select class"
//                 required
//                 style={{ flex: 1, marginRight: 8 }}
//               />
//               <DropdownField
//                 label="Section"
//                 value={form.section_id}
//                 onSelect={(v) => setForm({ ...form, section_id: v })}
//                 options={sections.map((s) => ({ value: s.section_id, label: s.name }))}
//                 placeholder={form.class_id ? "Select section" : "Select class first"}
//                 required
//                 style={{ flex: 1, marginLeft: 8 }}
//               />
//             </View>
//             <View style={styles.row}>
//               <DateField
//                 label="Admission Date"
//                 value={form.admission_date}
//                 onChange={(v) => setForm({ ...form, admission_date: v })}
//                 required
//                 style={{ flex: 1, marginRight: 8 }}
//               />
//               <DropdownField
//                 label="Admission Type"
//                 value={form.admission_type}
//                 onSelect={(v) => setForm({ ...form, admission_type: v })}
//                 options={[
//                   { value: "Fresh", label: "Fresh" },
//                   { value: "Regular", label: "Regular" },
//                   { value: "Re-Admission", label: "Re-Admission" },
//                 ]}
//                 placeholder="Select type"
//                 required
//                 style={{ flex: 1, marginLeft: 8 }}
//               />
//             </View>
//             <View style={styles.row}>
//               <Field
//                 label="Roll Number"
//                 value={form.roll_number}
//                 onChange={(v) => setForm({ ...form, roll_number: v })}
//                 style={{ flex: 1, marginRight: 8 }}
//               />
//               <DropdownField
//                 label="Status"
//                 value={form.status}
//                 onSelect={(v) => setForm({ ...form, status: v })}
//                 options={[
//                   { value: "Active", label: "Active" },
//                   { value: "Inactive", label: "Inactive" },
//                 ]}
//                 placeholder="Select status"
//                 style={{ flex: 1, marginLeft: 8 }}
//               />
//             </View>
//           </View>

//           {/* ─── Family & Contact ─── */}
//           <SectionHeader title="Family & Contact" />
//           <View style={styles.card}>
//             <View style={styles.row}>
//               <Field
//                 label="Father's Name"
//                 value={form.father_name}
//                 onChange={(v) => setForm({ ...form, father_name: v })}
//                 style={{ flex: 1, marginRight: 8 }}
//               />
//               <Field
//                 label="Mother's Name"
//                 value={form.mother_name}
//                 onChange={(v) => setForm({ ...form, mother_name: v })}
//                 style={{ flex: 1, marginLeft: 8 }}
//               />
//             </View>
//             <View style={styles.row}>
//               <Field
//                 label="Guardian's Name"
//                 value={form.guardian_name}
//                 onChange={(v) => setForm({ ...form, guardian_name: v })}
//                 style={{ flex: 1, marginRight: 8 }}
//               />
//               <Field
//                 label="Email"
//                 value={form.email}
//                 onChange={(v) => setForm({ ...form, email: v })}
//                 keyboardType="email-address"
//                 style={{ flex: 1, marginLeft: 8 }}
//               />
//             </View>
//             <View style={styles.row}>
//               <Field
//                 label="Father's Occupation"
//                 value={form.father_occupation}
//                 onChange={(v) => setForm({ ...form, father_occupation: v })}
//                 style={{ flex: 1, marginRight: 8 }}
//               />
//               <Field
//                 label="Mother's Occupation"
//                 value={form.mother_occupation}
//                 onChange={(v) => setForm({ ...form, mother_occupation: v })}
//                 style={{ flex: 1, marginLeft: 8 }}
//               />
//             </View>
//             <View style={styles.row}>
//               <Field
//                 label="Phone Number"
//                 value={form.phone_number}
//                 onChange={(v) => setForm({ ...form, phone_number: v })}
//                 keyboardType="phone-pad"
//                 style={{ flex: 1, marginRight: 8 }}
//               />
//               <Field
//                 label="Alternate Number"
//                 value={form.alternate_number}
//                 onChange={(v) => setForm({ ...form, alternate_number: v })}
//                 keyboardType="phone-pad"
//                 style={{ flex: 1, marginLeft: 8 }}
//               />
//             </View>
//             <View style={styles.row}>
//               <Field
//                 label="Last School Attended"
//                 value={form.last_school_attended}
//                 onChange={(v) => setForm({ ...form, last_school_attended: v })}
//                 style={{ flex: 1, marginRight: 8 }}
//               />
//               <Field
//                 label="Last School Class"
//                 value={form.last_school_class}
//                 onChange={(v) => setForm({ ...form, last_school_class: v })}
//                 style={{ flex: 1, marginLeft: 8 }}
//               />
//             </View>
//             <View style={styles.row}>
//               <Field
//                 label="Class Joined"
//                 value={form.class_joined}
//                 onChange={(v) => setForm({ ...form, class_joined: v })}
//                 style={{ flex: 1, marginRight: 8 }}
//               />
//               <Field
//                 label="Family Annual Income"
//                 value={form.family_annual_income}
//                 onChange={(v) => setForm({ ...form, family_annual_income: v })}
//                 keyboardType="numeric"
//                 style={{ flex: 1, marginLeft: 8 }}
//               />
//             </View>
//             <Field
//               label="Address"
//               value={form.address}
//               onChange={(v) => setForm({ ...form, address: v })}
//               multiline
//               numberOfLines={3}
//             />
//           </View>

//           {/* ─── Fees ─── */}
//           <SectionHeader title="Fees" />
//           <View style={styles.card}>
//             <View style={styles.row}>
//               <Field
//                 label="Fees"
//                 value={form.fees}
//                 onChange={(v) => setForm({ ...form, fees: v })}
//                 keyboardType="numeric"
//                 style={{ flex: 1, marginRight: 8 }}
//               />
//               <Field
//                 label="Previous Year Fees"
//                 value={form.previous_year_fees}
//                 onChange={(v) => setForm({ ...form, previous_year_fees: v })}
//                 keyboardType="numeric"
//                 style={{ flex: 1, marginLeft: 8 }}
//               />
//             </View>
//             <Field
//               label="Library Fine"
//               value={form.library_fine}
//               onChange={(v) => setForm({ ...form, library_fine: v })}
//               keyboardType="numeric"
//             />
//           </View>

//           <View style={{ height: 40 }} />
//         </ScrollView>
//       </KeyboardAvoidingView>
//     </SafeAreaView>
//   );
// }

// // ─── Styles ──────────────────────────────────────────────
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#f4f7fb",
//   },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     backgroundColor: "#fff",
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   backButton: {
//     padding: 4,
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//     flex: 1,
//     marginLeft: 12,
//   },
//   submitButton: {
//     backgroundColor: "#0C1A22",
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     borderRadius: 8,
//   },
//   submitButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//     fontSize: 14,
//   },
//   scrollContent: {
//     padding: 16,
//     paddingBottom: 40,
//   },
//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   sectionHeader: {
//     marginBottom: 8,
//     marginTop: 4,
//   },
//   sectionTitle: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0C1A22",
//     paddingBottom: 4,
//   },
//   row: {
//     flexDirection: "row",
//   },
//   fieldContainer: {
//     marginBottom: 12,
//     flex: 1,
//   },
//   fieldLabel: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#1e293b",
//     marginBottom: 4,
//   },
//   requiredStar: {
//     color: "#EF4444",
//   },
//   fieldInput: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 14,
//     backgroundColor: "#fff",
//     color: "#0C1A22",
//   },
//   textArea: {
//     height: 80,
//     textAlignVertical: "top",
//   },
//   dropdown: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     backgroundColor: "#fff",
//   },
//   dropdownText: {
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   dropdownPlaceholder: {
//     fontSize: 14,
//     color: "#94A3B8",
//   },
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 20,
//   },
//   modalContent: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 20,
//     width: width - 40,
//     maxHeight: "60%",
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 12,
//     textAlign: "center",
//   },
//   modalItem: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//   },
//   modalItemText: {
//     fontSize: 16,
//     color: "#0C1A22",
//   },
//   modalCancel: {
//     paddingVertical: 12,
//     marginTop: 8,
//   },
//   modalCancelText: {
//     fontSize: 16,
//     color: "#EF4444",
//     textAlign: "center",
//     fontWeight: "600",
//   },
// });

// ===========


// screens/student/AddStudentScreen.js
import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
  FlatList,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

// ─── Helper Components ────────────────────────────────────

const Field = ({ label, value, onChange, placeholder, keyboardType, secureTextEntry, required, multiline, numberOfLines, style }) => (
  <View style={[styles.fieldContainer, style]}>
    <Text style={styles.fieldLabel}>
      {label} {required && <Text style={styles.requiredStar}>*</Text>}
    </Text>
    <TextInput
      style={[styles.fieldInput, multiline && styles.textArea]}
      value={value}
      onChangeText={onChange}
      placeholder={placeholder}
      placeholderTextColor="#94A3B8"
      keyboardType={keyboardType}
      secureTextEntry={secureTextEntry}
      multiline={multiline}
      numberOfLines={numberOfLines}
    />
  </View>
);

const DropdownField = ({ label, value, onSelect, options, placeholder, required, style }) => {
  const [modalVisible, setModalVisible] = useState(false);
  const displayValue = options.find((o) => o.value === value)?.label || placeholder;

  return (
    <View style={[styles.fieldContainer, style]}>
      <Text style={styles.fieldLabel}>
        {label} {required && <Text style={styles.requiredStar}>*</Text>}
      </Text>
      <TouchableOpacity style={styles.dropdown} onPress={() => setModalVisible(true)}>
        <Text style={value ? styles.dropdownText : styles.dropdownPlaceholder}>{displayValue}</Text>
        <Ionicons name="chevron-down" size={18} color="#94A3B8" />
      </TouchableOpacity>
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{label}</Text>
            <FlatList
              data={options}
              keyExtractor={(item) => String(item.value)}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    onSelect(item.value);
                    setModalVisible(false);
                  }}
                >
                  <Text style={styles.modalItemText}>{item.label}</Text>
                  {item.value === value && <Ionicons name="checkmark" size={20} color="#0C1A22" />}
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity style={styles.modalCancel} onPress={() => setModalVisible(false)}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const DateField = ({ label, value, onChange, required, style }) => {
  const [showPicker, setShowPicker] = useState(false);
  const [tempDate, setTempDate] = useState(value ? new Date(value) : new Date());

  const handleConfirm = (event, selectedDate) => {
    setShowPicker(false);
    if (selectedDate) {
      const dateStr = selectedDate.toISOString().split("T")[0];
      onChange(dateStr);
    }
  };

  return (
    <View style={[styles.fieldContainer, style]}>
      <Text style={styles.fieldLabel}>
        {label} {required && <Text style={styles.requiredStar}>*</Text>}
      </Text>
      <TouchableOpacity style={styles.dropdown} onPress={() => setShowPicker(true)}>
        <Text style={value ? styles.dropdownText : styles.dropdownPlaceholder}>
          {value || "Select date"}
        </Text>
        <Ionicons name="calendar" size={18} color="#94A3B8" />
      </TouchableOpacity>
      {showPicker && (
        <DateTimePicker
          value={tempDate}
          mode="date"
          display="default"
          onChange={handleConfirm}
        />
      )}
    </View>
  );
};

// ─── Section Header ──────────────────────────────────────
const SectionHeader = ({ title }) => (
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>{title}</Text>
  </View>
);

// ─── Main Component ──────────────────────────────────────
export default function AddStudentScreen({ navigation, route }) {
  const schoolId = route?.params?.schoolId || route?.params?.params?.schoolId || 1;

  // ─── State ──────────────────────────────────────────────
  const [loading, setLoading] = useState(false);
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [houses, setHouses] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [form, setForm] = useState({
    // Personal Information
    admission_number: "",
    first_name: "",
    last_name: "",
    date_of_birth: "",
    gender: "",
    uid_number: "",
    aadhar_card: "",
    weight: "",
    height: "",
    // Personal Details
    pen_number: "",
    apaar_id: "",
    place_of_birth: "",
    mother_tongue: "",
    religion: "",
    category: "",
    caste: "",
    sub_caste: "",
    nationality: "Indian",
    state: "",
    country: "India",
    blood_group: "",
    house_id: "",
    // Academic Details
    class_id: "",
    section_id: "",
    admission_date: "",
    admission_type: "",
    roll_number: "",
    status: "Active",
    // Family & Contact
    father_name: "",
    mother_name: "",
    guardian_name: "",
    father_occupation: "",
    mother_occupation: "",
    phone_number: "",
    alternate_number: "",
    email: "",
    address: "",
    last_school_attended: "",
    last_school_class: "",
    class_joined: "",
    family_annual_income: "",
    // Fees
    fees: "",
    previous_year_fees: "",
    library_fine: "",
  });

  // ─── Fetch Data ──────────────────────────────────────────
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [classesRes, housesRes, sessionRes] = await Promise.all([
          fetch(`${API_URL}/classes?school_id=${schoolId}`),
          fetch(`${API_URL}/houses`),
          fetch(`${API_URL}/sessions`),
        ]);
        const classesData = await classesRes.json();
        const housesData = await housesRes.json();
        const sessionData = await sessionRes.json();
        setClasses(Array.isArray(classesData) ? classesData : []);
        setHouses(Array.isArray(housesData) ? housesData : []);
        if (sessionData.length) setCurrentSessionId(sessionData[0].session_id);
      } catch (error) {
        Alert.alert("Error", "Failed to load form data.");
      }
    };
    fetchData();
  }, [schoolId]);

  // ─── Update sections when class changes ──────────────────
  useEffect(() => {
    const cls = classes.find((c) => c.class_id === form.class_id);
    setSections(cls?.sections || []);
    if (form.class_id && !cls?.sections?.find((s) => s.section_id === form.section_id)) {
      setForm((prev) => ({ ...prev, section_id: "" }));
    }
  }, [form.class_id, classes]);

  // ─── Submit ──────────────────────────────────────────────
  const handleSubmit = async () => {
    // Validation
    if (!form.first_name.trim()) {
      Alert.alert("Required", "First name is required.");
      return;
    }
    if (!form.last_name.trim()) {
      Alert.alert("Required", "Last name is required.");
      return;
    }
    if (!form.date_of_birth) {
      Alert.alert("Required", "Date of birth is required.");
      return;
    }
    if (!form.gender) {
      Alert.alert("Required", "Gender is required.");
      return;
    }
    if (!form.class_id) {
      Alert.alert("Required", "Class is required.");
      return;
    }
    if (!form.section_id) {
      Alert.alert("Required", "Section is required.");
      return;
    }
    if (!form.admission_date) {
      Alert.alert("Required", "Admission date is required.");
      return;
    }
    if (!form.admission_type) {
      Alert.alert("Required", "Admission type is required.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        ...form,
        school_id: schoolId,
        session_id: currentSessionId,
        weight: form.weight || null,
        height: form.height || null,
        previous_year_fees: form.previous_year_fees || null,
        library_fine: form.library_fine || null,
        fees: form.fees || null,
        family_annual_income: form.family_annual_income || null,
      };
      const response = await fetch(`${API_URL}/students`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to add student");
      }
      Alert.alert("Success", "Student added successfully.", [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to add student.");
    } finally {
      setLoading(false);
    }
  };

  // ─── Render ─────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add New Student</Text>
          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} disabled={loading}>
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>Save</Text>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* ─── Personal Information ─── */}
          <SectionHeader title="Personal Information" />
          <View style={styles.card}>
            <Field
              label="Admission Number"
              value={form.admission_number}
              onChange={(v) => setForm({ ...form, admission_number: v })}
            />

            <View style={styles.row}>
              <Field
                label="First Name"
                value={form.first_name}
                onChange={(v) => setForm({ ...form, first_name: v })}
                required
                style={styles.rowFieldLeft}
              />
              <Field
                label="Last Name"
                value={form.last_name}
                onChange={(v) => setForm({ ...form, last_name: v })}
                required
                style={styles.rowFieldRight}
              />
            </View>

            <View style={styles.row}>
              <DateField
                label="Date of Birth"
                value={form.date_of_birth}
                onChange={(v) => setForm({ ...form, date_of_birth: v })}
                required
                style={styles.rowFieldLeft}
              />
              <DropdownField
                label="Gender"
                value={form.gender}
                onSelect={(v) => setForm({ ...form, gender: v })}
                options={[
                  { value: "Male", label: "Male" },
                  { value: "Female", label: "Female" },
                  { value: "Other", label: "Other" },
                ]}
                placeholder="Select gender"
                required
                style={styles.rowFieldRight}
              />
            </View>

            <View style={styles.row}>
              <Field
                label="UID Number"
                value={form.uid_number}
                onChange={(v) => setForm({ ...form, uid_number: v })}
                style={styles.rowFieldLeft}
              />
              <Field
                label="Aadhar Card Number"
                value={form.aadhar_card}
                onChange={(v) => setForm({ ...form, aadhar_card: v })}
                style={styles.rowFieldRight}
              />
            </View>

            <View style={styles.row}>
              <Field
                label="Weight (kg)"
                value={form.weight}
                onChange={(v) => setForm({ ...form, weight: v })}
                keyboardType="numeric"
                style={styles.rowFieldLeft}
              />
              <Field
                label="Height (cm)"
                value={form.height}
                onChange={(v) => setForm({ ...form, height: v })}
                keyboardType="numeric"
                style={styles.rowFieldRight}
              />
            </View>
          </View>

          {/* ─── Personal Details ─── */}
          <SectionHeader title="Personal Details" />
          <View style={styles.card}>
            <View style={styles.row}>
              <Field
                label="PEN Number"
                value={form.pen_number}
                onChange={(v) => setForm({ ...form, pen_number: v })}
                style={styles.rowFieldLeft}
              />
              <Field
                label="Apaar ID"
                value={form.apaar_id}
                onChange={(v) => setForm({ ...form, apaar_id: v })}
                style={styles.rowFieldRight}
              />
            </View>

            <View style={styles.row}>
              <Field
                label="Place of Birth"
                value={form.place_of_birth}
                onChange={(v) => setForm({ ...form, place_of_birth: v })}
                style={styles.rowFieldLeft}
              />
              <Field
                label="Mother Tongue"
                value={form.mother_tongue}
                onChange={(v) => setForm({ ...form, mother_tongue: v })}
                style={styles.rowFieldRight}
              />
            </View>

            <View style={styles.row}>
              <Field
                label="Religion"
                value={form.religion}
                onChange={(v) => setForm({ ...form, religion: v })}
                style={styles.rowFieldLeft}
              />
              <Field
                label="Category"
                value={form.category}
                onChange={(v) => setForm({ ...form, category: v })}
                style={styles.rowFieldRight}
              />
            </View>

            <View style={styles.row}>
              <Field
                label="Caste"
                value={form.caste}
                onChange={(v) => setForm({ ...form, caste: v })}
                style={styles.rowFieldLeft}
              />
              <Field
                label="Sub Caste"
                value={form.sub_caste}
                onChange={(v) => setForm({ ...form, sub_caste: v })}
                style={styles.rowFieldRight}
              />
            </View>

            <View style={styles.row}>
              <Field
                label="Nationality"
                value={form.nationality}
                onChange={(v) => setForm({ ...form, nationality: v })}
                style={styles.rowFieldLeft}
              />
              <Field
                label="State"
                value={form.state}
                onChange={(v) => setForm({ ...form, state: v })}
                style={styles.rowFieldRight}
              />
            </View>

            <View style={styles.row}>
              <Field
                label="Country"
                value={form.country}
                onChange={(v) => setForm({ ...form, country: v })}
                style={styles.rowFieldLeft}
              />
              <Field
                label="Blood Group"
                value={form.blood_group}
                onChange={(v) => setForm({ ...form, blood_group: v })}
                style={styles.rowFieldRight}
              />
            </View>

            <DropdownField
              label="House"
              value={form.house_id}
              onSelect={(v) => setForm({ ...form, house_id: v })}
              options={[{ value: "", label: "Unassigned" }, ...houses.map((h) => ({ value: h.house_id, label: h.name }))]}
              placeholder="Select house"
            />
          </View>

          {/* ─── Academic Details ─── */}
          <SectionHeader title="Academic Details" />
          <View style={styles.card}>
            <View style={styles.row}>
              <DropdownField
                label="Class"
                value={form.class_id}
                onSelect={(v) => setForm({ ...form, class_id: v, section_id: "" })}
                options={classes.map((c) => ({ value: c.class_id, label: c.class_name }))}
                placeholder="Select class"
                required
                style={styles.rowFieldLeft}
              />
              <DropdownField
                label="Section"
                value={form.section_id}
                onSelect={(v) => setForm({ ...form, section_id: v })}
                options={sections.map((s) => ({ value: s.section_id, label: s.name }))}
                placeholder={form.class_id ? "Select section" : "Select class first"}
                required
                style={styles.rowFieldRight}
              />
            </View>

            <View style={styles.row}>
              <DateField
                label="Admission Date"
                value={form.admission_date}
                onChange={(v) => setForm({ ...form, admission_date: v })}
                required
                style={styles.rowFieldLeft}
              />
              <DropdownField
                label="Admission Type"
                value={form.admission_type}
                onSelect={(v) => setForm({ ...form, admission_type: v })}
                options={[
                  { value: "Fresh", label: "Fresh" },
                  { value: "Regular", label: "Regular" },
                  { value: "Re-Admission", label: "Re-Admission" },
                ]}
                placeholder="Select type"
                required
                style={styles.rowFieldRight}
              />
            </View>

            <View style={styles.row}>
              <Field
                label="Roll Number"
                value={form.roll_number}
                onChange={(v) => setForm({ ...form, roll_number: v })}
                style={styles.rowFieldLeft}
              />
              <DropdownField
                label="Status"
                value={form.status}
                onSelect={(v) => setForm({ ...form, status: v })}
                options={[
                  { value: "Active", label: "Active" },
                  { value: "Inactive", label: "Inactive" },
                ]}
                placeholder="Select status"
                style={styles.rowFieldRight}
              />
            </View>
          </View>

          {/* ─── Family & Contact ─── */}
          <SectionHeader title="Family & Contact" />
          <View style={styles.card}>
            <View style={styles.row}>
              <Field
                label="Father's Name"
                value={form.father_name}
                onChange={(v) => setForm({ ...form, father_name: v })}
                style={styles.rowFieldLeft}
              />
              <Field
                label="Mother's Name"
                value={form.mother_name}
                onChange={(v) => setForm({ ...form, mother_name: v })}
                style={styles.rowFieldRight}
              />
            </View>

            <View style={styles.row}>
              <Field
                label="Guardian's Name"
                value={form.guardian_name}
                onChange={(v) => setForm({ ...form, guardian_name: v })}
                style={styles.rowFieldLeft}
              />
              <Field
                label="Email"
                value={form.email}
                onChange={(v) => setForm({ ...form, email: v })}
                keyboardType="email-address"
                style={styles.rowFieldRight}
              />
            </View>

            <View style={styles.row}>
              <Field
                label="Father's Occupation"
                value={form.father_occupation}
                onChange={(v) => setForm({ ...form, father_occupation: v })}
                style={styles.rowFieldLeft}
              />
              <Field
                label="Mother's Occupation"
                value={form.mother_occupation}
                onChange={(v) => setForm({ ...form, mother_occupation: v })}
                style={styles.rowFieldRight}
              />
            </View>

            <View style={styles.row}>
              <Field
                label="Phone Number"
                value={form.phone_number}
                onChange={(v) => setForm({ ...form, phone_number: v })}
                keyboardType="phone-pad"
                style={styles.rowFieldLeft}
              />
              <Field
                label="Alternate Number"
                value={form.alternate_number}
                onChange={(v) => setForm({ ...form, alternate_number: v })}
                keyboardType="phone-pad"
                style={styles.rowFieldRight}
              />
            </View>

            <View style={styles.row}>
              <Field
                label="Last School Attended"
                value={form.last_school_attended}
                onChange={(v) => setForm({ ...form, last_school_attended: v })}
                style={styles.rowFieldLeft}
              />
              <Field
                label="Last School Class"
                value={form.last_school_class}
                onChange={(v) => setForm({ ...form, last_school_class: v })}
                style={styles.rowFieldRight}
              />
            </View>

            <View style={styles.row}>
              <Field
                label="Class Joined"
                value={form.class_joined}
                onChange={(v) => setForm({ ...form, class_joined: v })}
                style={styles.rowFieldLeft}
              />
              <Field
                label="Family Annual Income"
                value={form.family_annual_income}
                onChange={(v) => setForm({ ...form, family_annual_income: v })}
                keyboardType="numeric"
                style={styles.rowFieldRight}
              />
            </View>

            <Field
              label="Address"
              value={form.address}
              onChange={(v) => setForm({ ...form, address: v })}
              multiline
              numberOfLines={3}
            />
          </View>

          {/* ─── Fees ─── */}
          <SectionHeader title="Fees" />
          <View style={styles.card}>
            <View style={styles.row}>
              <Field
                label="Fees"
                value={form.fees}
                onChange={(v) => setForm({ ...form, fees: v })}
                keyboardType="numeric"
                style={styles.rowFieldLeft}
              />
              <Field
                label="Previous Year Fees"
                value={form.previous_year_fees}
                onChange={(v) => setForm({ ...form, previous_year_fees: v })}
                keyboardType="numeric"
                style={styles.rowFieldRight}
              />
            </View>
            <Field
              label="Library Fine"
              value={form.library_fine}
              onChange={(v) => setForm({ ...form, library_fine: v })}
              keyboardType="numeric"
            />
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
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
    justifyContent: "space-between",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    flex: 1,
    marginLeft: 12,
  },
  submitButton: {
    backgroundColor: "#0C1A22",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  submitButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  sectionHeader: {
    marginBottom: 8,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
    paddingBottom: 4,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  rowFieldLeft: {
    flex: 1,
    marginRight: 8,
  },
  rowFieldRight: {
    flex: 1,
    marginLeft: 8,
  },
  fieldContainer: {
    marginBottom: 12,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 4,
  },
  requiredStar: {
    color: "#EF4444",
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
    maxHeight: "60%",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 12,
    textAlign: "center",
  },
  modalItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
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
});
