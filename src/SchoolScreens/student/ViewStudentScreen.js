// // screens/student/ViewStudentScreen.js

// import React, { useState, useEffect } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   Image,
//   ActivityIndicator,
//   Alert,
//   Dimensions,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { SafeAreaView } from "react-native-safe-area-context";
// import {API_URL} from "@env"


// const { width } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// // ─── Helper ──────────────────────────────────────────────
// const formatDate = (dateStr) => {
//   if (!dateStr) return "N/A";
//   const parts = dateStr.split("-");
//   if (parts.length === 3) return `${parts[2]}-${parts[1]}-${parts[0]}`;
//   return dateStr;
// };

// const DetailItem = ({ label, value }) => (
//   <View style={styles.detailItem}>
//     <Text style={styles.detailLabel}>{label}</Text>
//     <Text style={styles.detailValue}>{value || "N/A"}</Text>
//   </View>
// );

// // ─── Main Component ──────────────────────────────────────
// export default function ViewStudentScreen({ navigation, route }) {
//   const { studentId } = route.params || {};
//   const [student, setStudent] = useState(null);
//   const [feeData, setFeeData] = useState(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     if (!studentId) {
//       Alert.alert("Error", "No student ID provided.");
//       navigation.goBack();
//       return;
//     }

//     const fetchData = async () => {
//       try {
//         const [studentRes, feeRes] = await Promise.all([
//           fetch(`${API_URL}/students/${studentId}`),
//           fetch(`${API_URL}/fee-structure/student/${studentId}`),
//         ]);
//         const studentData = await studentRes.json();
//         const feeData = await feeRes.json();
//         setStudent(studentData);
//         setFeeData(feeData);
//       } catch (error) {
//         Alert.alert("Error", "Failed to load student details.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchData();
//   }, [studentId]);

//   if (loading) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0C1A22" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading student...</Text>
//       </SafeAreaView>
//     );
//   }

//   if (!student) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <Text style={{ color: "#6b7280" }}>Student not found.</Text>
//       </SafeAreaView>
//     );
//   }

//   const isPrimaryOrPrePrimary = [1, 2].includes(Number(student.school_id));

//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Student Details</Text>
//       </View>

//       <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
//         <View style={styles.card}>
//           {/* Photo */}
//           {student.photo_url && (
//             <View style={styles.photoContainer}>
//               {/* <Image
//                 source={{ uri: `${API_BASE}/${student.photo_url}` }}
//                 style={styles.photo}
//                 defaultSource={require("../../assets/default-avatar.png")}
//               /> */}
//             </View>
//           )}

//           {/* Personal Information */}
//           <Text style={styles.sectionTitle}>Personal Information</Text>
//           <View style={styles.grid}>
//             <DetailItem
//               label={isPrimaryOrPrePrimary ? "Admission Number" : "Register Number (GR No.)"}
//               value={student.admission_number}
//             />
//             <DetailItem label="First Name" value={student.first_name} />
//             <DetailItem label="Last Name / Surname" value={student.last_name} />
//             <DetailItem label="Date of Birth" value={formatDate(student.date_of_birth)} />
//             <DetailItem label="Gender" value={student.gender} />
//             <DetailItem label="UID Number" value={student.uid_number} />
//             <DetailItem label="Aadhar Card Number" value={student.aadhar_card} />
//             <DetailItem label="PEN Number" value={student.pen_number} />
//             <DetailItem label="Apaar ID" value={student.apaar_id} />
//             <DetailItem label="Weight (kg)" value={student.weight} />
//             <DetailItem label="Height (cm)" value={student.height} />
//             <DetailItem label="Place of Birth" value={student.place_of_birth} />
//             <DetailItem label="Mother Tongue" value={student.mother_tongue} />
//             <DetailItem label="Religion" value={student.religion} />
//             <DetailItem label="Category" value={student.category} />
//             <DetailItem label="Caste" value={student.caste} />
//             <DetailItem label="Sub Caste" value={student.sub_caste} />
//             <DetailItem label="Nationality" value={student.nationality} />
//             <DetailItem label="State" value={student.state} />
//             <DetailItem label="Country" value={student.country} />
//             <DetailItem label="Blood Group" value={student.blood_group} />
//             <DetailItem label="House" value={student.house_name || "—"} />
//           </View>

//           {/* Academic Details */}
//           <Text style={styles.sectionTitle}>Academic Details</Text>
//           <View style={styles.grid}>
//             <DetailItem label="Class" value={student.class_id} />
//             <DetailItem label="Section" value={student.section_id} />
//             <DetailItem label="Admission Date" value={formatDate(student.admission_date)} />
//             <DetailItem label="Admission Type" value={student.admission_type} />
//             <DetailItem label="Roll Number" value={student.roll_number} />
//             <DetailItem label="Status" value={student.status} />
//           </View>

//           {/* Family & Contact */}
//           <Text style={styles.sectionTitle}>Family & Contact Information</Text>
//           <View style={styles.grid}>
//             <DetailItem label="Father's Name" value={student.father_name} />
//             <DetailItem label="Mother's Name" value={student.mother_name} />
//             <DetailItem label="Guardian's Name" value={student.guardian_name} />
//             <DetailItem label="Email" value={student.email} />
//             <DetailItem label="Father's Occupation" value={student.father_occupation} />
//             <DetailItem label="Mother's Occupation" value={student.mother_occupation} />
//             <DetailItem label="Phone Number" value={student.phone_number} />
//             <DetailItem label="Alternate Number" value={student.alternate_number} />
//             <DetailItem label="Last School Attended" value={student.last_school_attended} />
//             <DetailItem label="Last School Class" value={student.last_school_class} />
//             <DetailItem label="Class Joined" value={student.class_joined} />
//             <DetailItem label="Family Annual Income" value={student.family_annual_income ? `₹${parseFloat(student.family_annual_income).toLocaleString()}` : null} />
//             <DetailItem label="Address" value={student.address} />
//           </View>

//           {/* Fee Details */}
//           <Text style={styles.sectionTitle}>Fee Details</Text>
//           <View style={styles.grid}>
//             <DetailItem
//               label="Total Fees"
//               value={
//                 feeData?.total_fees != null && feeData.total_fees > 0
//                   ? `₹${parseFloat(feeData.total_fees).toLocaleString()}`
//                   : "No fee structure"
//               }
//             />
//             <DetailItem
//               label="Balance Fees"
//               value={`₹${parseFloat(student.balance_fees || 0).toLocaleString()}`}
//             />
//             <DetailItem
//               label="Previous Year Pending"
//               value={`₹${parseFloat(student.previous_year_pending || 0).toLocaleString()}`}
//             />
//             <DetailItem
//               label="Total Paid"
//               value={`₹${parseFloat(student.total_paid || 0).toLocaleString()}`}
//             />
//           </View>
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
//   center: {
//     justifyContent: "center",
//     alignItems: "center",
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
//   scrollContent: {
//     padding: 16,
//     paddingBottom: 40,
//   },
//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   photoContainer: {
//     alignItems: "center",
//     marginBottom: 16,
//   },
//   photo: {
//     width: 100,
//     height: 100,
//     borderRadius: 50,
//     borderWidth: 2,
//     borderColor: "#E2E8F0",
//   },
//   sectionTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginTop: 16,
//     marginBottom: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//     paddingBottom: 6,
//   },
//   grid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     justifyContent: "space-between",
//   },
//   detailItem: {
//     width: "48%",
//     marginBottom: 12,
//   },
//   detailLabel: {
//     fontSize: 12,
//     color: "#64748B",
//     fontWeight: "500",
//     marginBottom: 2,
//   },
//   detailValue: {
//     fontSize: 14,
//     color: "#0C1A22",
//     fontWeight: "500",
//   },
// });

// ===========

// // screens/student/ViewStudentScreen.js
// import React, { useState, useEffect } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   Image,
//   ActivityIndicator,
//   Alert,
//   Dimensions,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { API_URL } from "@env";

// const { width } = Dimensions.get("window");

// // ─── Decrypt Fields Helper ─────────────────────────────────
// const decryptFields = async (items, fields) => {
//   if (!items?.length) return items;
//   try {
//     const response = await fetch(`${API_URL}/students/decrypt-fields`, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ items, fields }),
//     });
//     const data = await response.json();
//     return data;
//   } catch {
//     return items;
//   }
// };

// const decryptAadhar = async (token) => {
//   if (!token) return token;
//   if (!token.includes(".")) return token;
//   try {
//     const result = await decryptFields([{ __val: token }], ["__val"]);
//     return result[0]?.__val ?? null;
//   } catch {
//     return null;
//   }
// };

// // ─── Helper ──────────────────────────────────────────────
// const formatDate = (dateStr) => {
//   if (!dateStr) return "N/A";
//   const parts = dateStr.split("-");
//   if (parts.length === 3 && parts[0].length === 4) {
//     return `${parts[2]}-${parts[1]}-${parts[0]}`;
//   }
//   return dateStr;
// };

// const formatCurrency = (amount) => {
//   if (amount == null) return "N/A";
//   const num = parseFloat(amount);
//   if (isNaN(num)) return "N/A";
//   return `₹${num.toLocaleString()}`;
// };

// const DetailItem = ({ label, value, fullWidth = false }) => (
//   <View style={[styles.detailItem, fullWidth && styles.detailItemFull]}>
//     <Text style={styles.detailLabel}>{label}</Text>
//     <Text style={styles.detailValue}>{value || "N/A"}</Text>
//   </View>
// );

// // ─── Main Component ──────────────────────────────────────
// export default function ViewStudentScreen({ navigation, route }) {
//   const { studentId } = route.params || {};
//   const [student, setStudent] = useState(null);
//   const [feeData, setFeeData] = useState(null);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     if (!studentId) {
//       Alert.alert("Error", "No student ID provided.");
//       navigation.goBack();
//       return;
//     }

//     const fetchData = async () => {
//       try {
//         const [studentRes, feeRes] = await Promise.all([
//           fetch(`${API_URL}/students/${studentId}`),
//           fetch(`${API_URL}/fee-structure/student/${studentId}`),
//         ]);
        
//         const studentData = await studentRes.json();
//         const feeDataResult = await feeRes.json();

//         // Decrypt sensitive fields
//         const decrypted = await decryptFields(
//           [studentData],
//           ["phone_number", "alternate_number", "email", "aadhar_card"]
//         );
//         const decryptedStudent = decrypted[0] || studentData;

//         setStudent(decryptedStudent);
//         setFeeData(feeDataResult);
//       } catch (error) {
//         Alert.alert("Error", "Failed to load student details.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchData();
//   }, [studentId]);

//   if (loading) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0C1A22" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading student...</Text>
//       </SafeAreaView>
//     );
//   }

//   if (!student) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <Text style={{ color: "#6b7280" }}>Student not found.</Text>
//       </SafeAreaView>
//     );
//   }

//   const isPrimaryOrPrePrimary = [1, 2].includes(Number(student.school_id));
//   const showFullProfile = true; // PTI teachers now have full student view access

//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Student Details</Text>
//       </View>

//       <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
//         <View style={styles.card}>
//           {/* Photo */}
//           {/* {student.photo_url && (
//             <View style={styles.photoContainer}>
//               <Image
//                 source={{ uri: student.photo_url.startsWith('http') ? student.photo_url : `${API_URL}/${student.photo_url}` }}
//                 style={styles.photo}
//                 defaultSource={require("../../assets/default-avatar.png")}
//               />
//             </View>
//           )} */}

//           {/* ─── Personal Information ─── */}
//           <Text style={styles.sectionTitle}>Personal Information</Text>
//           <View style={styles.grid}>
//             <DetailItem
//               label={isPrimaryOrPrePrimary ? "Admission Number" : "Register Number (GR No.)"}
//               value={student.admission_number}
//             />
//             <DetailItem label="First Name" value={student.first_name} />
//             <DetailItem label="Last Name / Surname" value={student.last_name} />
//             <DetailItem label="Date of Birth" value={formatDate(student.date_of_birth)} />
//             <DetailItem label="Gender" value={student.gender} />
//             <DetailItem label="Weight (kg)" value={student.weight} />
//             <DetailItem label="Height (cm)" value={student.height} />
//             <DetailItem label="House" value={student.house_name || "—"} />
//           </View>

//           {showFullProfile && (
//             <View style={styles.grid}>
//               <DetailItem label="UID Number" value={student.uid_number} />
//               <DetailItem label="Aadhar Card Number" value={student.aadhar_card} />
//               <DetailItem label="PEN Number" value={student.pen_number} />
//               <DetailItem label="Apaar ID" value={student.apaar_id} />
//               <DetailItem label="Place of Birth" value={student.place_of_birth} />
//               <DetailItem label="Mother Tongue" value={student.mother_tongue} />
//               <DetailItem label="Religion" value={student.religion} />
//               <DetailItem label="Category" value={student.category} />
//               <DetailItem label="Caste" value={student.caste} />
//               <DetailItem label="Sub Caste" value={student.sub_caste} />
//               <DetailItem label="Nationality" value={student.nationality} />
//               <DetailItem label="State" value={student.state} />
//               <DetailItem label="Country" value={student.country} />
//               <DetailItem label="Blood Group" value={student.blood_group} />
//             </View>
//           )}

//           {/* ─── Academic Details ─── */}
//           <Text style={styles.sectionTitle}>Academic Details</Text>
//           <View style={styles.grid}>
//             <DetailItem label="Class" value={student.class_id} />
//             <DetailItem label="Section" value={student.section_id} />
//             <DetailItem label="Admission Date" value={formatDate(student.admission_date)} />
            
//             {showFullProfile && (
//               <>
//                 <DetailItem label="Admission Type" value={student.admission_type} />
//                 <DetailItem label="Roll Number" value={student.roll_number} />
//                 {/* Wings: only show for class 8, 9, and 10 */}
//                 {["8", "9", "10"].includes(String(student.class_id)) && (
//                   <DetailItem label="Wings Subject" value={student.wings || "—"} />
//                 )}
//                 {/* Seat Number & Board — only for Junior College (school_id=4, classes 11/12) */}
//                 {(String(student.school_id) === "4" || String(student.class_id) === "11" || String(student.class_id) === "12") && (
//                   <>
//                     <DetailItem label="Seat Number" value={student.seat_number || "—"} />
//                     <DetailItem label="Board" value={student.board || "—"} />
//                   </>
//                 )}
//               </>
//             )}
//           </View>

//           {/* ─── Family & Contact Information ─── */}
//           {showFullProfile && (
//             <>
//               <Text style={styles.sectionTitle}>Family & Contact Information</Text>
//               <View style={styles.grid}>
//                 <DetailItem label="Father's Name" value={student.father_name} />
//                 <DetailItem label="Mother's Name" value={student.mother_name} />
//                 <DetailItem label="Guardian's Name" value={student.guardian_name} />
//                 <DetailItem label="Email" value={student.email} />
//                 <DetailItem label="Father's Occupation" value={student.father_occupation} />
//                 <DetailItem label="Mother's Occupation" value={student.mother_occupation} />
//                 <DetailItem label="Phone Number" value={student.phone_number} />
//                 <DetailItem label="Alternate Number" value={student.alternate_number} />
//                 <DetailItem label="Last School Attended" value={student.last_school_attended} />
//                 <DetailItem label="Last School Class" value={student.last_school_class} />
//                 <DetailItem label="Class Joined" value={student.class_joined} />
//                 <DetailItem 
//                   label="Family Annual Income" 
//                   value={student.family_annual_income ? formatCurrency(student.family_annual_income) : null}
//                 />
//                 <DetailItem label="Address" value={student.address} fullWidth />
//               </View>
//             </>
//           )}

//           {/* ─── Fee Details ─── */}
//           {showFullProfile && (
//             <>
//               <Text style={styles.sectionTitle}>Fee Details</Text>
//               <View style={styles.grid}>
//                 <DetailItem
//                   label="Total Fees"
//                   value={
//                     feeData?.total_fees != null && feeData.total_fees > 0
//                       ? formatCurrency(feeData.total_fees)
//                       : "No fee structure"
//                   }
//                 />
//                 <DetailItem
//                   label="Balance Fees"
//                   value={formatCurrency(student.balance_fees || 0)}
//                 />
//                 {parseFloat(student.previous_year_balance || 0) > 0 && (
//                   <>
//                     <DetailItem
//                       label="Prev. Year (Original)"
//                       value={formatCurrency(student.initial_previous_year_balance || 0)}
//                     />
//                     <DetailItem
//                       label="Prev. Year Paid This Session"
//                       value={formatCurrency(student.paid_prev_year || 0)}
//                     />
//                     <DetailItem
//                       label="Prev. Year Still Pending"
//                       value={formatCurrency(student.previous_year_balance || 0)}
//                     />
//                   </>
//                 )}
//                 {!parseFloat(student.previous_year_balance || 0) > 0 && (
//                   <>
//                     <DetailItem
//                       label="Previous Year Pending"
//                       value={formatCurrency(student.previous_year_pending || 0)}
//                     />
//                     <DetailItem
//                       label="Total Paid"
//                       value={formatCurrency(student.total_paid || 0)}
//                     />
//                   </>
//                 )}
//               </View>
//             </>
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
//   center: {
//     justifyContent: "center",
//     alignItems: "center",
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
//   scrollContent: {
//     padding: 16,
//     paddingBottom: 40,
//   },
//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   photoContainer: {
//     alignItems: "center",
//     marginBottom: 16,
//   },
//   photo: {
//     width: 100,
//     height: 100,
//     borderRadius: 50,
//     borderWidth: 2,
//     borderColor: "#E2E8F0",
//   },
//   sectionTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginTop: 16,
//     marginBottom: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//     paddingBottom: 6,
//   },
//   grid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     justifyContent: "space-between",
//   },
//   detailItem: {
//     width: "48%",
//     marginBottom: 12,
//   },
//   detailItemFull: {
//     width: "100%",
//   },
//   detailLabel: {
//     fontSize: 12,
//     color: "#64748B",
//     fontWeight: "500",
//     marginBottom: 2,
//   },
//   detailValue: {
//     fontSize: 14,
//     color: "#0C1A22",
//     fontWeight: "500",
//   },
// });

// ===========


// screens/student/ViewStudentScreen.js
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

// ─── Helper Functions ─────────────────────────────────────
const getInitials = (firstName, lastName) => {
  if (!firstName && !lastName) return "?";
  const first = firstName ? firstName[0] : "";
  const last = lastName ? lastName[0] : "";
  return (first + last).toUpperCase() || "?";
};

const getAvatarColor = (id) => {
  const colors = [
    "#5BB8D4", "#F5D800", "#C9A800", "#2E7D60", 
    "#FF6A88", "#C0381A", "#4ECDC4", "#7B1FA2",
    "#E87B1E", "#1976D2", "#1A4A3A", "#D32F2F"
  ];
  return colors[id % colors.length] || "#5BB8D4";
};

// ─── Decrypt Fields Helper ─────────────────────────────────
const decryptFields = async (items, fields) => {
  if (!items?.length) return items;
  try {
    const response = await fetch(`${API_URL}/students/decrypt-fields`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items, fields }),
    });
    const data = await response.json();
    return data;
  } catch {
    return items;
  }
};

// ─── Helper ──────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return "N/A";
  const parts = dateStr.split("-");
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return dateStr;
};

const formatCurrency = (amount) => {
  if (amount == null) return "N/A";
  const num = parseFloat(amount);
  if (isNaN(num)) return "N/A";
  return `₹${num.toLocaleString()}`;
};

const DetailItem = ({ label, value, fullWidth = false }) => (
  <View style={[styles.detailItem, fullWidth && styles.detailItemFull]}>
    <Text style={styles.detailLabel}>{label}</Text>
    <Text style={styles.detailValue}>{value || "N/A"}</Text>
  </View>
);

// ─── Avatar Component ──────────────────────────────────────
const StudentAvatar = ({ firstName, lastName, photoUrl, studentId }) => {
  const initials = getInitials(firstName, lastName);
  const bgColor = getAvatarColor(studentId || 0);

  if (photoUrl) {
    return (
      <Image
        source={{ uri: photoUrl.startsWith('http') ? photoUrl : `${API_URL}/${photoUrl}` }}
        style={styles.photo}
        onError={(e) => console.log('Image load error:', e.nativeEvent.error)}
      />
    );
  }

  return (
    <View style={[styles.avatarFallback, { backgroundColor: bgColor }]}>
      <Text style={styles.avatarText}>{initials}</Text>
    </View>
  );
};

// ─── Main Component ──────────────────────────────────────
export default function ViewStudentScreen({ navigation, route }) {
  const { studentId } = route.params || {};
  const [student, setStudent] = useState(null);
  const [feeData, setFeeData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!studentId) {
      Alert.alert("Error", "No student ID provided.");
      navigation.goBack();
      return;
    }

    const fetchData = async () => {
      try {
        const [studentRes, feeRes] = await Promise.all([
          fetch(`${API_URL}/students/${studentId}`),
          fetch(`${API_URL}/fee-structure/student/${studentId}`),
        ]);
        
        const studentData = await studentRes.json();
        const feeDataResult = await feeRes.json();

        // Decrypt sensitive fields
        const decrypted = await decryptFields(
          [studentData],
          ["phone_number", "alternate_number", "email", "aadhar_card"]
        );
        const decryptedStudent = decrypted[0] || studentData;

        setStudent(decryptedStudent);
        setFeeData(feeDataResult);
      } catch (error) {
        Alert.alert("Error", "Failed to load student details.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [studentId]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading student...</Text>
      </SafeAreaView>
    );
  }

  if (!student) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <Text style={{ color: "#6b7280" }}>Student not found.</Text>
      </SafeAreaView>
    );
  }

  const isPrimaryOrPrePrimary = [1, 2].includes(Number(student.school_id));
  const showFullProfile = true; // PTI teachers now have full student view access

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={26} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Student Details</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          {/* Photo / Avatar */}
          <View style={styles.photoContainer}>
            <StudentAvatar
              firstName={student.first_name}
              lastName={student.last_name}
              photoUrl={student.photo_url}
              studentId={student.student_id}
            />
            <Text style={styles.studentName}>
              {student.first_name} {student.last_name}
            </Text>
          </View>

          {/* ─── Personal Information ─── */}
          <Text style={styles.sectionTitle}>Personal Information</Text>
          <View style={styles.grid}>
            <DetailItem
              label={isPrimaryOrPrePrimary ? "Admission Number" : "Register Number (GR No.)"}
              value={student.admission_number}
            />
            <DetailItem label="First Name" value={student.first_name} />
            <DetailItem label="Last Name / Surname" value={student.last_name} />
            <DetailItem label="Date of Birth" value={formatDate(student.date_of_birth)} />
            <DetailItem label="Gender" value={student.gender} />
            <DetailItem label="Weight (kg)" value={student.weight} />
            <DetailItem label="Height (cm)" value={student.height} />
            <DetailItem label="House" value={student.house_name || "—"} />
          </View>

          {showFullProfile && (
            <View style={styles.grid}>
              <DetailItem label="UID Number" value={student.uid_number} />
              <DetailItem label="Aadhar Card Number" value={student.aadhar_card} />
              <DetailItem label="PEN Number" value={student.pen_number} />
              <DetailItem label="Apaar ID" value={student.apaar_id} />
              <DetailItem label="Place of Birth" value={student.place_of_birth} />
              <DetailItem label="Mother Tongue" value={student.mother_tongue} />
              <DetailItem label="Religion" value={student.religion} />
              <DetailItem label="Category" value={student.category} />
              <DetailItem label="Caste" value={student.caste} />
              <DetailItem label="Sub Caste" value={student.sub_caste} />
              <DetailItem label="Nationality" value={student.nationality} />
              <DetailItem label="State" value={student.state} />
              <DetailItem label="Country" value={student.country} />
              <DetailItem label="Blood Group" value={student.blood_group} />
            </View>
          )}

          {/* ─── Academic Details ─── */}
          <Text style={styles.sectionTitle}>Academic Details</Text>
          <View style={styles.grid}>
            <DetailItem label="Class" value={student.class_id} />
            <DetailItem label="Section" value={student.section_id} />
            <DetailItem label="Admission Date" value={formatDate(student.admission_date)} />
            
            {showFullProfile && (
              <>
                <DetailItem label="Admission Type" value={student.admission_type} />
                <DetailItem label="Roll Number" value={student.roll_number} />
                {/* Wings: only show for class 8, 9, and 10 */}
                {["8", "9", "10"].includes(String(student.class_id)) && (
                  <DetailItem label="Wings Subject" value={student.wings || "—"} />
                )}
                {/* Seat Number & Board — only for Junior College (school_id=4, classes 11/12) */}
                {(String(student.school_id) === "4" || String(student.class_id) === "11" || String(student.class_id) === "12") && (
                  <>
                    <DetailItem label="Seat Number" value={student.seat_number || "—"} />
                    <DetailItem label="Board" value={student.board || "—"} />
                  </>
                )}
              </>
            )}
          </View>

          {/* ─── Family & Contact Information ─── */}
          {showFullProfile && (
            <>
              <Text style={styles.sectionTitle}>Family & Contact Information</Text>
              <View style={styles.grid}>
                <DetailItem label="Father's Name" value={student.father_name} />
                <DetailItem label="Mother's Name" value={student.mother_name} />
                <DetailItem label="Guardian's Name" value={student.guardian_name} />
                <DetailItem label="Email" value={student.email} />
                <DetailItem label="Father's Occupation" value={student.father_occupation} />
                <DetailItem label="Mother's Occupation" value={student.mother_occupation} />
                <DetailItem label="Phone Number" value={student.phone_number} />
                <DetailItem label="Alternate Number" value={student.alternate_number} />
                <DetailItem label="Last School Attended" value={student.last_school_attended} />
                <DetailItem label="Last School Class" value={student.last_school_class} />
                <DetailItem label="Class Joined" value={student.class_joined} />
                <DetailItem 
                  label="Family Annual Income" 
                  value={student.family_annual_income ? formatCurrency(student.family_annual_income) : null}
                />
                <DetailItem label="Address" value={student.address} fullWidth />
              </View>
            </>
          )}

          {/* ─── Fee Details ─── */}
          {showFullProfile && (
            <>
              <Text style={styles.sectionTitle}>Fee Details</Text>
              <View style={styles.grid}>
                <DetailItem
                  label="Total Fees"
                  value={
                    feeData?.total_fees != null && feeData.total_fees > 0
                      ? formatCurrency(feeData.total_fees)
                      : "No fee structure"
                  }
                />
                <DetailItem
                  label="Balance Fees"
                  value={formatCurrency(student.balance_fees || 0)}
                />
                {parseFloat(student.previous_year_balance || 0) > 0 && (
                  <>
                    <DetailItem
                      label="Prev. Year (Original)"
                      value={formatCurrency(student.initial_previous_year_balance || 0)}
                    />
                    <DetailItem
                      label="Prev. Year Paid This Session"
                      value={formatCurrency(student.paid_prev_year || 0)}
                    />
                    <DetailItem
                      label="Prev. Year Still Pending"
                      value={formatCurrency(student.previous_year_balance || 0)}
                    />
                  </>
                )}
                {!parseFloat(student.previous_year_balance || 0) > 0 && (
                  <>
                    <DetailItem
                      label="Previous Year Pending"
                      value={formatCurrency(student.previous_year_pending || 0)}
                    />
                    <DetailItem
                      label="Total Paid"
                      value={formatCurrency(student.total_paid || 0)}
                    />
                  </>
                )}
              </View>
            </>
          )}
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
    justifyContent: "center",
    alignItems: "center",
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
  photoContainer: {
    alignItems: "center",
    marginBottom: 16,
  },
  photo: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: "#E2E8F0",
  },
  avatarFallback: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#5BB8D4",
  },
  avatarText: {
    fontSize: 36,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  studentName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    marginTop: 16,
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    paddingBottom: 6,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  detailItem: {
    width: "48%",
    marginBottom: 12,
  },
  detailItemFull: {
    width: "100%",
  },
  detailLabel: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "500",
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14,
    color: "#0C1A22",
    fontWeight: "500",
  },
});
