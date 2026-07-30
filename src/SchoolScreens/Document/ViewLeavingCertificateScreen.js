// // screens/documents/ViewLeavingCertificateScreen.js

// import React, { useState, useEffect, useCallback, useRef } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   ActivityIndicator,
//   Alert,
//   Image,
//   Dimensions,
//   Platform,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import * as Print from "expo-print";
// import * as Sharing from "expo-sharing";
// import { SafeAreaView } from "react-native-safe-area-context";
// import {API_URL} from "@env"

// const { width } = Dimensions.get("window");

// // ─── Helpers ──────────────────────────────────────────────
// const formatDate = (dateStr) => {
//   if (!dateStr) return "";
//   const d = new Date(dateStr);
//   return d.toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// };

// const onesCardinal = [
//   "",
//   "one",
//   "two",
//   "three",
//   "four",
//   "five",
//   "six",
//   "seven",
//   "eight",
//   "nine",
//   "ten",
//   "eleven",
//   "twelve",
//   "thirteen",
//   "fourteen",
//   "fifteen",
//   "sixteen",
//   "seventeen",
//   "eighteen",
//   "nineteen",
// ];
// const tensCardinal = [
//   "",
//   "",
//   "twenty",
//   "thirty",
//   "forty",
//   "fifty",
//   "sixty",
//   "seventy",
//   "eighty",
//   "ninety",
// ];
// const months = [
//   "January",
//   "February",
//   "March",
//   "April",
//   "May",
//   "June",
//   "July",
//   "August",
//   "September",
//   "October",
//   "November",
//   "December",
// ];

// const dateToWords = (dateStr) => {
//   if (!dateStr) return "";
//   const date = new Date(dateStr);
//   const day = date.getDate();
//   const month = months[date.getMonth()];
//   const year = date.getFullYear();

//   let dayWord;
//   if (day <= 19) {
//     dayWord = onesCardinal[day];
//   } else if (day % 10 === 0) {
//     const tensIndex = Math.floor(day / 10);
//     dayWord = tensCardinal[tensIndex];
//   } else {
//     const tensIndex = Math.floor(day / 10);
//     dayWord = tensCardinal[tensIndex] + "-" + onesCardinal[day % 10];
//   }
//   const yearHigh = Math.floor(year / 100);
//   const yearLow = year % 100;
//   let yearWord = "";
//   if (yearHigh === 20) yearWord = "Two thousand";
//   else if (yearHigh === 19) yearWord = "Nineteen hundred";
//   if (yearLow > 0) {
//     if (yearLow < 20) yearWord += " " + onesCardinal[yearLow];
//     else if (yearLow % 10 === 0)
//       yearWord += " " + tensCardinal[Math.floor(yearLow / 10)];
//     else
//       yearWord +=
//         " " + tensCardinal[Math.floor(yearLow / 10)] + "-" + onesCardinal[yearLow % 10];
//   }
//   return `${dayWord} ${month}, ${yearWord.trim()}`;
// };

// const getInitials = (name) => {
//   if (!name) return "?";
//   return name
//     .split(" ")
//     .map((n) => n[0])
//     .join("")
//     .toUpperCase()
//     .slice(0, 2);
// };

// // ─── Component ────────────────────────────────────────────
// const DataField = ({ label, value, labelWidth = 140, valueStyle = {} }) => (
//   <View style={styles.dataRow}>
//     <Text style={[styles.dataLabel, { width: labelWidth }]}>{label}</Text>
//     <Text style={[styles.dataValue, valueStyle]}>{value || "\u00A0"}</Text>
//   </View>
// );

// export default function ViewLeavingCertificateScreen({ navigation, route }) {
//   // const { id } = route.params || 8;
//   const [loading, setLoading] = useState(true);
//   const [data, setData] = useState(null);
//   const [printLoading, setPrintLoading] = useState(false);
//   const [hasPermission, setHasPermission] = useState(true);
//   const [userRole, setUserRole] = useState("ADMIN"); // For demo; replace with AuthContext
// const id = 8
//   // ─── Fetch Data ──────────────────────────────────────────
//   useEffect(() => {
//     if (!id) {
//       Alert.alert("Error", "No certificate ID provided.");
//       navigation.goBack();
//       return;
//     }

//     const fetchCertificate = async () => {
//       setLoading(true);
//       try {
//         const url = `${API_URL}/documents/leaving-certificate/${id}`;
//         const response = await fetch(url);
//         if (!response.ok) throw new Error("Failed to fetch");
//         const json = await response.json();
//         setData(json);
//       } catch (error) {
//         Alert.alert("Error", "Failed to load certificate.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchCertificate();
//   }, [id]);

//   // ─── Print / Share ──────────────────────────────────────
//   const handlePrint = async () => {
//     if (!data) return;
//     setPrintLoading(true);
//     try {
//       const html = generateCertificateHTML(data);
//       const { uri } = await Print.printToFileAsync({ html });
//       await Sharing.shareAsync(uri, {
//         mimeType: "application/pdf",
//         dialogTitle: "Leaving Certificate",
//       });
//     } catch (error) {
//       Alert.alert("Error", "Failed to generate PDF.");
//     } finally {
//       setPrintLoading(false);
//     }
//   };

//   // ─── HTML Generator ─────────────────────────────────────
//   const generateCertificateHTML = (d) => {
//     const fmtDate = (dt) =>
//       dt ? new Date(dt).toLocaleDateString("en-IN") : "";
//     const dateWords = dateToWords(d.date_of_birth);
//     const classSince = (() => {
//       const c = (d.class_joined || "").toUpperCase();
//       const namedClasses = ["NURSERY", "JR KG", "SR KG"];
//       const classStr = namedClasses.includes(c) ? c : c ? `${c} CLASS` : "";
//       if (!classStr) return "";
//       const admDate = d.admission_date ? new Date(d.admission_date) : null;
//       if (!admDate || isNaN(admDate)) return classStr;
//       const monthName = admDate
//         .toLocaleString("en-IN", { month: "long" })
//         .toUpperCase();
//       const year = admDate.getFullYear();
//       return `${classStr} SINCE ${monthName} ${year}`;
//     })();

//     return `
//       <!DOCTYPE html>
//       <html>
//         <head>
//           <meta charset="UTF-8" />
//           <style>
//             body { font-family: 'Times New Roman', serif; padding: 10mm; }
//             .container { max-width: 800px; margin: 0 auto; border: 1px solid #000; padding: 15mm; background: #fff; }
//             .header { text-align: center; margin-bottom: 12px; }
//             .header .school-name { font-size: 22px; font-weight: 800; text-transform: uppercase; }
//             .header .address { font-size: 14px; font-weight: 600; }
//             .top-meta { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px; }
//             .note { border: 2px dotted #000; padding: 4px 8px; font-size: 12px; text-align: justify; margin-bottom: 8px; }
//             .title { text-align: center; font-size: 24px; font-weight: 800; text-decoration: underline; text-underline-offset: 6px; margin: 8px 0; letter-spacing: 0.05em; text-transform: uppercase; }
//             .data-row { display: flex; margin-bottom: 8px; align-items: flex-end; }
//             .data-label { font-size: 15px; font-weight: 600; min-width: 140px; flex-shrink: 0; }
//             .data-value { font-size: 15px; font-weight: 500; border-bottom: 1px solid #000; padding: 0 6px; flex: 1; min-height: 1.4em; }
//             .name-row { display: flex; justify-content: space-between; margin-bottom: 8px; }
//             .name-item { flex: 1; text-align: center; border-bottom: 1px solid #000; padding-bottom: 4px; }
//             .name-item .name { font-size: 16px; font-weight: 700; }
//             .name-item .sub { font-size: 12px; color: #666; }
//             .cert-text { text-align: center; margin-top: 20px; font-size: 14px; }
//             .footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 20px; }
//             .footer .clerk { font-size: 14px; }
//             .footer .headmaster { font-size: 16px; font-weight: 700; text-align: center; }
//             .row-flex { display: flex; flex-wrap: wrap; gap: 10px; }
//             .row-flex .data-row { flex: 1; min-width: 200px; }
//           </style>
//         </head>
//         <body>
//           <div class="container">
//             <div class="header">
//               <div style="font-size:18px;font-weight:700;">S.F.S Education Society, Nagpur</div>
//               <div class="school-name">${d.school_name || "St. Francis de Sales School"}</div>
//               <div class="address">${d.school_address || "Residency Road, Sadar, Nagpur"}</div>
//               <div class="address">Ph.: ${d.school_phone || ""} Email: ${d.school_email || ""}</div>
//               <div class="address">Maharashtra State Board of Education, Pune (Nagpur Division)</div>
//               <div class="address">${d.school_recognition || ""}</div>
//               <div class="address">Medium : ${d.school_medium || "English"}</div>
//             </div>

//             <div class="top-meta">
//               <div>Sr. No. ${d.serial_number || d.leaving_certificate_id}</div>
//               <div>U-dise No. ${d.udise_number || ""}</div>
//               <div>General Register No. : ${d.register_number || d.admission_number}</div>
//               ${d.index_number ? `<div>Index No. : ${d.index_number}</div>` : ""}
//             </div>

//             <div class="note">NOTE: No change in any entry in this certificate shall be made except by the authority issuing it and any infringement of this requirement is liable to involve the imposition of penalty such as that of rustication. (Vide Chapter-II, Section-III. Rule - 17)</div>

//             <div class="title">School Leaving Certificate</div>

//             <!-- Student ID -->
//             <div class="data-row">
//               <span class="data-label">Student ID</span>
//               <span class="data-value">${d.uid_number || ""}</span>
//             </div>
//             ${d.school_id !== 1 ? `<div class="data-row"><span class="data-label">PEN No.</span><span class="data-value">${d.pen_number || ""}</span></div>` : ""}

//             <!-- Aadhar -->
//             <div class="data-row">
//               <span class="data-label">Aadhar card No.</span>
//               <span class="data-value">${d.aadhar_card || ""}</span>
//             </div>
//             ${d.school_id !== 1 ? `<div class="data-row"><span class="data-label">Apaar Id.</span><span class="data-value">${d.apaar_id || ""}</span></div>` : ""}

//             <!-- Name -->
//             <div class="name-row">
//               <div class="name-item"><div class="name">${(d.first_name || "").toUpperCase()}</div><div class="sub">(Student's Name)</div></div>
//               <div class="name-item"><div class="name">${(d.father_name || "").toUpperCase()}</div><div class="sub">(Father's Name)</div></div>
//               <div class="name-item"><div class="name">${(d.last_name || "").toUpperCase()}</div><div class="sub">(Surname)</div></div>
//             </div>

//             <!-- Mother -->
//             <div class="data-row">
//               <span class="data-label">Mother Name</span>
//               <span class="data-value">${(d.mother_name || "").toUpperCase()}</span>
//             </div>

//             <!-- Religion, Caste, Sub Caste -->
//             <div class="row-flex">
//               <div class="data-row"><span class="data-label">Religion</span><span class="data-value">${(d.religion || "").toUpperCase()}</span></div>
//               <div class="data-row"><span class="data-label">Caste</span><span class="data-value">${(d.caste || "").toUpperCase()}</span></div>
//               <div class="data-row"><span class="data-label">Sub Caste</span><span class="data-value">${(d.sub_caste || "").toUpperCase()}</span></div>
//             </div>

//             <!-- Place of Birth, Gender -->
//             <div class="row-flex">
//               <div class="data-row"><span class="data-label">Place of Birth</span><span class="data-value">${(d.place_of_birth || "").toUpperCase()}</span></div>
//               <div class="data-row"><span class="data-label">Gender</span><span class="data-value">${d.gender || ""}</span></div>
//             </div>

//             <!-- Nationality, State, Country -->
//             <div class="row-flex">
//               <div class="data-row"><span class="data-label">Nationality</span><span class="data-value">${d.nationality || ""}</span></div>
//               <div class="data-row"><span class="data-label">State</span><span class="data-value">${d.state || ""}</span></div>
//               <div class="data-row"><span class="data-label">Country</span><span class="data-value">${d.country || ""}</span></div>
//             </div>

//             <!-- DOB -->
//             <div class="data-row"><span class="data-label">Date of Birth (In figure)</span><span class="data-value">${fmtDate(d.date_of_birth)}</span></div>
//             <div class="data-row"><span class="data-label">Date of Birth (In words)</span><span class="data-value">${dateWords}</span></div>

//             <!-- Last School -->
//             <div class="row-flex">
//               <div class="data-row"><span class="data-label">Last School Attended</span><span class="data-value">${(d.last_school_attended || d.student_last_school || "").toUpperCase()}</span></div>
//               <div class="data-row"><span class="data-label">Class</span><span class="data-value">${(d.student_last_school_class || "").toUpperCase()}</span></div>
//             </div>

//             <!-- Admission -->
//             <div class="row-flex">
//               <div class="data-row"><span class="data-label">Date of admission in this school</span><span class="data-value">${fmtDate(d.admission_date)}</span></div>
//               <div class="data-row"><span class="data-label">Class</span><span class="data-value">${d.class_id || d.student_class || ""}</span></div>
//             </div>

//             <!-- Progress, Conduct -->
//             <div class="row-flex">
//               <div class="data-row"><span class="data-label">Progress in studies</span><span class="data-value">${d.progress_in_studies || ""}</span></div>
//               <div class="data-row"><span class="data-label">Conduct</span><span class="data-value">${d.conduct || ""}</span></div>
//             </div>

//             <!-- Date of Leaving -->
//             <div class="data-row"><span class="data-label">Date of Leaving School</span><span class="data-value" style="font-size:17px;font-weight:700;">${fmtDate(d.date_of_leaving)}</span></div>

//             <!-- Standard since when -->
//             <div class="data-row"><span class="data-label">Standard in which studying and since when</span><span class="data-value">${classSince}</span></div>

//             <!-- Reason -->
//             <div class="data-row"><span class="data-label">Reason for Leaving School</span><span class="data-value">${(d.reason_of_leaving || "").toUpperCase()}</span></div>

//             <!-- Remarks -->
//             <div class="data-row"><span class="data-label">Remarks</span><span class="data-value">${(d.remarks || "").toUpperCase()}</span></div>

//             <!-- Certification -->
//             <div class="cert-text">Certified that the above information is in accordance with the school General Register No. ${d.register_number || d.admission_number}</div>

//             <!-- Footer -->
//             <div class="footer">
//               <div>
//                 <div style="display:flex;align-items:baseline;margin-bottom:8px;">
//                   <span style="width:45px;font-size:14px;">Date</span><span style="font-size:14px;">:</span>
//                 </div>
//                 <div style="display:flex;align-items:flex-end;">
//                   <span style="width:45px;font-size:14px;">Clerk</span><span style="font-size:14px;">:</span>
//                 </div>
//               </div>
//               <div class="headmaster">Head Master</div>
//             </div>
//           </div>
//         </body>
//       </html>
//     `;
//   };

//   // ─── Render ─────────────────────────────────────────────
//   if (loading) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0C1A22" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading certificate...</Text>
//       </SafeAreaView>
//     );
//   }

//   if (!data) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <Text style={styles.errorText}>Certificate not found.</Text>
//         <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
//           <Text style={styles.backButtonText}>Go Back</Text>
//         </TouchableOpacity>
//       </SafeAreaView>
//     );
//   }

//   const fmtDate = (dt) => (dt ? new Date(dt).toLocaleDateString("en-IN") : "");
//   const dateWords = dateToWords(data.date_of_birth);
//   const classSince = (() => {
//     const c = (data.class_joined || "").toUpperCase();
//     const namedClasses = ["NURSERY", "JR KG", "SR KG"];
//     const classStr = namedClasses.includes(c) ? c : c ? `${c} CLASS` : "";
//     if (!classStr) return "";
//     const admDate = data.admission_date ? new Date(data.admission_date) : null;
//     if (!admDate || isNaN(admDate)) return classStr;
//     const monthName = admDate
//       .toLocaleString("en-IN", { month: "long" })
//       .toUpperCase();
//     const year = admDate.getFullYear();
//     return `${classStr} SINCE ${monthName} ${year}`;
//   })();

//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonHeader}>
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Leaving Certificate</Text>
//         <TouchableOpacity style={styles.printButton} onPress={handlePrint} disabled={printLoading}>
//           {printLoading ? (
//             <ActivityIndicator size="small" color="#fff" />
//           ) : (
//             <>
//               <Ionicons name="print-outline" size={20} color="#fff" />
//               <Text style={styles.printButtonText}>Print</Text>
//             </>
//           )}
//         </TouchableOpacity>
//       </View>

//       <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
//         <View style={styles.certContainer}>
//           {/* ─── School Header ───────────────────────────────── */}
//           <View style={styles.schoolHeader}>
//             <Text style={styles.society}>S.F.S Education Society, Nagpur</Text>
//             <Text style={styles.schoolName}>{data.school_name || "St. Francis de Sales School"}</Text>
//             <Text style={styles.address}>{data.school_address || "Residency Road, Sadar, Nagpur"}</Text>
//             <Text style={styles.address}>
//               Ph.: {data.school_phone || ""} Email: {data.school_email || ""}
//             </Text>
//             <Text style={styles.address}>Maharashtra State Board of Education, Pune (Nagpur Division)</Text>
//             <Text style={styles.address}>{data.school_recognition || ""}</Text>
//             <Text style={styles.address}>Medium : {data.school_medium || "English"}</Text>
//           </View>

//           {/* ─── Top Meta ────────────────────────────────────── */}
//           <View style={styles.topMeta}>
//             <View>
//               <Text style={styles.metaText}>Sr. No. {data.serial_number || data.leaving_certificate_id}</Text>
//               <Text style={styles.metaText}>U-dise No. {data.udise_number || ""}</Text>
//             </View>
//             <View>
//               <Text style={styles.metaText}>General Register No. : {data.register_number || data.admission_number}</Text>
//               {data.index_number && (
//                 <Text style={styles.metaText}>Index No. : {data.index_number}</Text>
//               )}
//             </View>
//           </View>

//           {/* ─── Note ────────────────────────────────────────── */}
//           <View style={styles.noteBox}>
//             <Text style={styles.noteText}>
//               NOTE: No change in any entry in this certificate shall be made except by the authority issuing it and any infringement of this requirement is liable to involve the imposition of penalty such as that of rustication. (Vide Chapter-II, Section-III. Rule - 17)
//             </Text>
//           </View>

//           {/* ─── Title ───────────────────────────────────────── */}
//           <Text style={styles.certTitle}>School Leaving Certificate</Text>

//           {/* ─── Data Fields ────────────────────────────────── */}
//           <View style={styles.dataSection}>
//             <DataField label="Student ID" value={data.uid_number} />
//             {data.school_id !== 1 && <DataField label="PEN No." value={data.pen_number} />}

//             <DataField label="Aadhar card No." value={data.aadhar_card} />
//             {data.school_id !== 1 && <DataField label="Apaar Id." value={data.apaar_id} />}

//             {/* Name Row */}
//             <View style={styles.nameRow}>
//               <View style={styles.nameItem}>
//                 <Text style={styles.nameValue}>{data.first_name?.toUpperCase() || ""}</Text>
//                 <Text style={styles.nameSub}>(Student's Name)</Text>
//               </View>
//               <View style={styles.nameItem}>
//                 <Text style={styles.nameValue}>{data.father_name?.toUpperCase() || ""}</Text>
//                 <Text style={styles.nameSub}>(Father's Name)</Text>
//               </View>
//               <View style={styles.nameItem}>
//                 <Text style={styles.nameValue}>{data.last_name?.toUpperCase() || ""}</Text>
//                 <Text style={styles.nameSub}>(Surname)</Text>
//               </View>
//             </View>

//             <DataField label="Mother Name" value={data.mother_name?.toUpperCase()} />

//             <View style={styles.rowFlex}>
//               <DataField label="Religion" value={data.religion?.toUpperCase()} labelWidth={100} />
//               <DataField label="Caste" value={data.caste?.toUpperCase()} labelWidth={80} />
//               <DataField label="Sub Caste" value={data.sub_caste?.toUpperCase()} labelWidth={80} />
//             </View>

//             <View style={styles.rowFlex}>
//               <DataField label="Place of Birth" value={data.place_of_birth?.toUpperCase()} labelWidth={120} />
//               <DataField label="Gender" value={data.gender} labelWidth={80} />
//             </View>

//             <View style={styles.rowFlex}>
//               <DataField label="Nationality" value={data.nationality} labelWidth={100} />
//               <DataField label="State" value={data.state} labelWidth={80} />
//               <DataField label="Country" value={data.country} labelWidth={80} />
//             </View>

//             <DataField label="Date of Birth (In figure)" value={fmtDate(data.date_of_birth)} />
//             <DataField label="Date of Birth (In words)" value={dateWords} />

//             <View style={styles.rowFlex}>
//               <DataField label="Last School Attended" value={(data.last_school_attended || data.student_last_school || "")?.toUpperCase()} labelWidth={150} />
//               <DataField label="Class" value={(data.student_last_school_class || "")?.toUpperCase()} labelWidth={80} />
//             </View>

//             <View style={styles.rowFlex}>
//               <DataField label="Date of admission in this school" value={fmtDate(data.admission_date)} labelWidth={180} />
//               <DataField label="Class" value={data.class_id || data.student_class} labelWidth={80} />
//             </View>

//             <View style={styles.rowFlex}>
//               <DataField label="Progress in studies" value={data.progress_in_studies} labelWidth={150} />
//               <DataField label="Conduct" value={data.conduct} labelWidth={80} />
//             </View>

//             <DataField label="Date of Leaving School" value={fmtDate(data.date_of_leaving)} valueStyle={styles.boldLarge} />

//             <DataField label="Standard in which studying and since when" value={classSince} labelWidth={200} />

//             <DataField label="Reason for Leaving School" value={data.reason_of_leaving?.toUpperCase()} labelWidth={180} />

//             <DataField label="Remarks" value={data.remarks?.toUpperCase()} labelWidth={100} />
//           </View>

//           {/* ─── Certification ───────────────────────────────── */}
//           <Text style={styles.certText}>
//             Certified that the above information is in accordance with the school General Register No. {data.register_number || data.admission_number}
//           </Text>

//           {/* ─── Footer ──────────────────────────────────────── */}
//           <View style={styles.footer}>
//             <View>
//               <View style={styles.footerDateRow}>
//                 <Text style={styles.footerLabel}>Date</Text>
//                 <Text style={styles.footerColon}>:</Text>
//               </View>
//               <View style={styles.footerClerkRow}>
//                 <Text style={styles.footerLabel}>Clerk</Text>
//                 <Text style={styles.footerColon}>:</Text>
//               </View>
//             </View>
//             <View style={styles.headmasterContainer}>
//               <Text style={styles.headmasterText}>Head Master</Text>
//             </View>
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
//     backgroundColor: "#f0f0f0",
//   },
//   center: {
//     justifyContent: "center",
//     alignItems: "center",
//     paddingHorizontal: 20,
//   },
//   errorText: {
//     fontSize: 16,
//     color: "#6b7280",
//     marginBottom: 16,
//   },
//   backButton: {
//     backgroundColor: "#0C1A22",
//     paddingHorizontal: 20,
//     paddingVertical: 10,
//     borderRadius: 8,
//   },
//   backButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     backgroundColor: "#fff",
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#e2e8f0",
//   },
//   backButtonHeader: {
//     padding: 4,
//   },
//   headerTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//     flex: 1,
//     marginLeft: 8,
//   },
//   printButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#1B3A50",
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 8,
//     gap: 4,
//   },
//   printButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//     fontSize: 14,
//   },
//   scrollContent: {
//     padding: 12,
//     paddingBottom: 30,
//   },
//   certContainer: {
//     backgroundColor: "#fff",
//     borderWidth: 1,
//     borderColor: "#000",
//     paddingHorizontal: 16,
//     paddingVertical: 20,
//     borderRadius: 0,
//     maxWidth: 800,
//     width: "100%",
//     alignSelf: "center",
//   },
//   schoolHeader: {
//     alignItems: "center",
//     marginBottom: 10,
//   },
//   society: {
//     fontSize: 14,
//     fontWeight: "700",
//     letterSpacing: 0.5,
//   },
//   schoolName: {
//     fontSize: 20,
//     fontWeight: "800",
//     textTransform: "uppercase",
//     marginVertical: 2,
//   },
//   address: {
//     fontSize: 12,
//     fontWeight: "600",
//     textAlign: "center",
//     lineHeight: 16,
//   },
//   topMeta: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginVertical: 6,
//   },
//   metaText: {
//     fontSize: 12,
//     fontWeight: "500",
//   },
//   noteBox: {
//     borderWidth: 2,
//     borderColor: "#000",
//     borderStyle: "dotted",
//     padding: 4,
//     marginVertical: 8,
//   },
//   noteText: {
//     fontSize: 11,
//     textAlign: "justify",
//     lineHeight: 16,
//   },
//   certTitle: {
//     textAlign: "center",
//     fontSize: 22,
//     fontWeight: "800",
//     textTransform: "uppercase",
//     textDecorationLine: "underline",
//     marginVertical: 8,
//     letterSpacing: 1,
//   },
//   dataSection: {
//     marginVertical: 6,
//   },
//   dataRow: {
//     flexDirection: "row",
//     alignItems: "flex-end",
//     marginBottom: 8,
//   },
//   dataLabel: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#000",
//     flexShrink: 0,
//   },
//   dataValue: {
//     fontSize: 14,
//     fontWeight: "500",
//     borderBottomWidth: 1,
//     borderBottomColor: "#000",
//     paddingHorizontal: 4,
//     flex: 1,
//     minHeight: 20,
//     color: "#000",
//   },
//   boldLarge: {
//     fontSize: 17,
//     fontWeight: "700",
//   },
//   nameRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginBottom: 8,
//   },
//   nameItem: {
//     flex: 1,
//     alignItems: "center",
//     borderBottomWidth: 1,
//     borderBottomColor: "#000",
//     paddingBottom: 2,
//   },
//   nameValue: {
//     fontSize: 16,
//     fontWeight: "700",
//     textAlign: "center",
//   },
//   nameSub: {
//     fontSize: 11,
//     color: "#666",
//     textAlign: "center",
//   },
//   rowFlex: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 6,
//   },
//   certText: {
//     textAlign: "center",
//     marginTop: 16,
//     fontSize: 14,
//     color: "#000",
//     fontWeight: "500",
//   },
//   footer: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-end",
//     marginTop: 20,
//   },
//   footerDateRow: {
//     flexDirection: "row",
//     alignItems: "baseline",
//     marginBottom: 6,
//   },
//   footerClerkRow: {
//     flexDirection: "row",
//     alignItems: "flex-end",
//   },
//   footerLabel: {
//     fontSize: 14,
//     fontWeight: "400",
//     width: 45,
//   },
//   footerColon: {
//     fontSize: 14,
//     marginLeft: 4,
//   },
//   headmasterContainer: {
//     alignItems: "center",
//   },
//   headmasterText: {
//     fontSize: 16,
//     fontWeight: "700",
//     textAlign: "center",
//   },
// });


// ================ ============= ===========


// screens/documents/ViewLeavingCertificateScreen.js

// import React, { useState, useEffect, useCallback, useRef } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   ActivityIndicator,
//   Alert,
//   Image,
//   Dimensions,
//   Platform,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import * as Print from "expo-print";
// import * as Sharing from "expo-sharing";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { API_URL } from "@env";

// const { width } = Dimensions.get("window");

// // ─── Aadhar Decryption ──────────────────────────────────────
// const decryptAadhar = async (token) => {
//   if (!token) return token;
//   if (!token.includes(".")) return token;
//   try {
//     const response = await fetch(`${API_URL}/students/decrypt-fields`, {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({
//         items: [{ __val: token }],
//         fields: ["__val"],
//       }),
//     });
//     if (!response.ok) return token;
//     const data = await response.json();
//     return data?.[0]?.__val ?? token;
//   } catch {
//     return token;
//   }
// };

// // ─── Helpers ──────────────────────────────────────────────
// const formatDate = (dateStr) => {
//   if (!dateStr) return "";
//   const d = new Date(dateStr);
//   return d.toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "2-digit",
//     year: "numeric",
//   });
// };

// const ones = [
//   "",
//   "First",
//   "Second",
//   "Third",
//   "Fourth",
//   "Fifth",
//   "Sixth",
//   "Seventh",
//   "Eighth",
//   "Ninth",
//   "Tenth",
//   "Eleventh",
//   "Twelfth",
//   "Thirteenth",
//   "Fourteenth",
//   "Fifteenth",
//   "Sixteenth",
//   "Seventeenth",
//   "Eighteenth",
//   "Nineteenth",
// ];

// const tensPrefix = [
//   "",
//   "",
//   "Twenty",
//   "Thirty",
//   "Forty",
//   "Fifty",
//   "Sixty",
//   "Seventy",
//   "Eighty",
//   "Ninety",
// ];

// const onesCardinal = [
//   "",
//   "one",
//   "two",
//   "three",
//   "four",
//   "five",
//   "six",
//   "seven",
//   "eight",
//   "nine",
//   "ten",
//   "eleven",
//   "twelve",
//   "thirteen",
//   "fourteen",
//   "fifteen",
//   "sixteen",
//   "seventeen",
//   "eighteen",
//   "nineteen",
// ];

// const tensCardinal = [
//   "",
//   "",
//   "twenty",
//   "thirty",
//   "forty",
//   "fifty",
//   "sixty",
//   "seventy",
//   "eighty",
//   "ninety",
// ];

// const months = [
//   "January",
//   "February",
//   "March",
//   "April",
//   "May",
//   "June",
//   "July",
//   "August",
//   "September",
//   "October",
//   "November",
//   "December",
// ];

// const dateToWords = (dateStr) => {
//   if (!dateStr) return "";
//   const date = new Date(dateStr);
//   const day = date.getDate();
//   const month = months[date.getMonth()];
//   const year = date.getFullYear();

//   let dayWord;
//   if (day <= 19) {
//     dayWord = ones[day];
//   } else if (day % 10 === 0) {
//     dayWord = tensPrefix[Math.floor(day / 10)];
//   } else {
//     dayWord = tensPrefix[Math.floor(day / 10)] + "-" + ones[day % 10];
//   }

//   const yearHigh = Math.floor(year / 100);
//   const yearLow = year % 100;
//   let yearWord = "";
//   if (yearHigh === 20) yearWord = "Two thousand";
//   else if (yearHigh === 19) yearWord = "Nineteen hundred";
//   if (yearLow > 0) {
//     if (yearLow < 20) yearWord += " " + onesCardinal[yearLow];
//     else if (yearLow % 10 === 0)
//       yearWord += " " + tensCardinal[Math.floor(yearLow / 10)];
//     else
//       yearWord +=
//         " " +
//         tensCardinal[Math.floor(yearLow / 10)] +
//         "-" +
//         onesCardinal[yearLow % 10];
//   }
//   return `${dayWord} ${month}, ${yearWord.trim()}`;
// };

// // ─── Component ────────────────────────────────────────────
// export default function ViewLeavingCertificateScreen({ navigation, route }) {
//   const { id } = route.params || 8;
//   console.log(id)
//   const [loading, setLoading] = useState(true);
//   const [data, setData] = useState(null);
//   const [printLoading, setPrintLoading] = useState(false);

//   // ─── Fetch Data ──────────────────────────────────────────
//   useEffect(() => {
//     if (!id) {
//       Alert.alert("Error", "No certificate ID provided.");
//       navigation.goBack();
//       return;
//     }

//     const fetchCertificate = async () => {
//       setLoading(true);
//       try {
//         const url = `${API_URL}/documents/leaving-certificate/${id}`;
//         const response = await fetch(url);
//         if (!response.ok) throw new Error("Failed to fetch");
//         const json = await response.json();

//         // Decrypt Aadhar
//         if (json.aadhar_card) {
//           json.aadhar_card = await decryptAadhar(json.aadhar_card);
//         }

//         setData(json);
//       } catch (error) {
//         console.error("Fetch error:", error);
//         Alert.alert("Error", "Failed to load certificate.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchCertificate();
//   }, [id]);

//   // ─── Print / Share ──────────────────────────────────────
//   const handlePrint = async () => {
//     if (!data) return;
//     setPrintLoading(true);
//     try {
//       const html = generateCertificateHTML(data);
//       const { uri } = await Print.printToFileAsync({ html });
//       await Sharing.shareAsync(uri, {
//         mimeType: "application/pdf",
//         dialogTitle: "Leaving Certificate",
//       });
//     } catch (error) {
//       Alert.alert("Error", "Failed to generate PDF.");
//     } finally {
//       setPrintLoading(false);
//     }
//   };

//   // ─── HTML Generator ─────────────────────────────────────
//   const generateCertificateHTML = (d) => {
//     const fmtDate = (dt) => (dt ? new Date(dt).toLocaleDateString("en-IN") : "");
//     const dateWords = dateToWords(d.date_of_birth);
//     const classSince = (() => {
//       const c = (d.class_joined || "").toUpperCase();
//       const namedClasses = ["NURSERY", "JR KG", "SR KG"];
//       const classStr = namedClasses.includes(c) ? c : c ? `${c} CLASS` : "";
//       if (!classStr) return "";
//       const admDate = d.admission_date ? new Date(d.admission_date) : null;
//       if (!admDate || isNaN(admDate)) return classStr;
//       const monthName = admDate
//         .toLocaleString("en-IN", { month: "long" })
//         .toUpperCase();
//       const year = admDate.getFullYear();
//       return `${classStr} SINCE ${monthName} ${year}`;
//     })();

//     return `
//       <!DOCTYPE html>
//       <html>
//         <head>
//           <meta charset="UTF-8" />
//           <meta name="viewport" content="width=device-width, initial-scale=1.0" />
//           <title>School Leaving Certificate</title>
//           <style>
//             * { margin: 0; padding: 0; box-sizing: border-box; }
//             body {
//               font-family: 'Times New Roman', 'Roboto', serif;
//               background: #fff;
//               padding: 8mm;
//               display: flex;
//               justify-content: center;
//             }
//             .container {
//               max-width: 850px;
//               width: 100%;
//               background: #fff;
//               border: 1px solid #000;
//               padding: 12mm 15mm;
//               position: relative;
//               overflow: hidden;
//             }
//             .watermark {
//               position: absolute;
//               top: 50%;
//               left: 50%;
//               transform: translate(-50%, -50%);
//               width: 350px;
//               height: 350px;
//               border-radius: 50%;
//               opacity: 0.05;
//               pointer-events: none;
//             }
//             .content { position: relative; z-index: 1; }

//             /* Header */
//             .header { text-align: center; margin-bottom: 8px; }
//             .header .society { font-size: 16px; font-weight: 700; letter-spacing: 0.02em; }
//             .header .school-name { font-size: 22px; font-weight: 800; font-family: 'Times New Roman', serif; }
//             .header .address { font-size: 13px; font-weight: 600; }
//             .header .address-small { font-size: 12px; font-weight: 600; }

//             /* Top Meta */
//             .top-meta { display: flex; justify-content: space-between; font-size: 14px; margin-top: 6px; }
//             .top-meta .left { text-align: left; }
//             .top-meta .right { text-align: right; }

//             /* Note */
//             .note-box {
//               border: 2px dotted #000;
//               padding: 4px 8px;
//               margin: 8px 0 10px 0;
//             }
//             .note-box p { font-size: 11px; text-align: justify; line-height: 1.5; }

//             /* Title */
//             .cert-title {
//               text-align: center;
//               font-size: 24px;
//               font-weight: 800;
//               text-transform: uppercase;
//               text-decoration: underline;
//               text-underline-offset: 6px;
//               margin: 8px 0 12px 0;
//               letter-spacing: 0.05em;
//             }

//             /* Data Rows */
//             .data-row { display: flex; align-items: flex-end; margin-bottom: 6px; }
//             .data-row .label { 
//               font-size: 14px; 
//               font-weight: 600; 
//               color: #000;
//               white-space: nowrap;
//               flex-shrink: 0;
//             }
//             .data-row .value { 
//               font-size: 14px; 
//               font-weight: 500; 
//               color: #000;
//               border-bottom: 1px solid #000;
//               padding: 0 6px;
//               flex: 1;
//               min-height: 1.4em;
//             }
//             .data-row .value-lg { font-size: 17px; font-weight: 700; }

//             /* Name Row */
//             .name-row { display: flex; gap: 8px; margin-bottom: 6px; }
//             .name-item { flex: 1; text-align: center; border-bottom: 1px solid #000; padding-bottom: 2px; }
//             .name-item .name { font-size: 15px; font-weight: 700; text-transform: uppercase; }
//             .name-item .sub { font-size: 11px; color: #666; }

//             /* Flex Row */
//             .flex-row { display: flex; flex-wrap: wrap; gap: 4px 10px; margin-bottom: 4px; }
//             .flex-row .data-row { flex: 1; min-width: 180px; margin-bottom: 4px; }

//             /* Certification */
//             .cert-text { text-align: center; margin-top: 20px; font-size: 14px; color: #000; }

//             /* Footer */
//             .footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 20px; }
//             .footer .left { display: flex; flex-direction: column; gap: 4px; }
//             .footer .left .row { display: flex; align-items: baseline; }
//             .footer .left .row .lbl { width: 45px; font-size: 14px; }
//             .footer .left .row .cln { font-size: 14px; margin-left: 2px; }
//             .footer .headmaster { font-size: 16px; font-weight: 700; text-align: center; }

//             /* Responsive */
//             @media (max-width: 600px) {
//               body { padding: 4mm; }
//               .container { padding: 8mm 6mm; }
//               .header .school-name { font-size: 18px; }
//               .cert-title { font-size: 20px; }
//               .data-row .label { font-size: 12px; }
//               .data-row .value { font-size: 12px; }
//               .top-meta { flex-direction: column; gap: 2px; }
//               .top-meta .right { text-align: left; }
//               .name-row { flex-direction: column; gap: 2px; }
//               .flex-row .data-row { min-width: 100%; }
//             }

//             @media print {
//               body { padding: 0; }
//               .container { border: 1px solid #000 !important; box-shadow: none !important; }
//             }
//           </style>
//         </head>
//         <body>
//           <div class="container">
//             <div class="content">
//               <!-- Watermark -->
//               <div class="watermark" style="background: url('/assets/logo.png') center/contain no-repeat;"></div>

//               <!-- Header -->
//               <div class="header">
//                 <div class="society">S.F.S Education Society, Nagpur</div>
//                 <div class="school-name">${d.school_name || "St. Francis De Sales Pre-Primary School"}</div>
//                 <div class="address">${d.school_address || "Residency Road, Sadar, Nagpur-440 001"}</div>
//                 <div class="address-small">Ph.: ${d.school_phone || ""}, Email : ${d.school_email || ""}</div>
//                 <div class="address-small">Maharashtra State Board of Education, Pune (Nagpur Division)</div>
//                 <div class="address-small">${d.school_recognition || ""}</div>
//                 <div class="address-small">Medium : ${d.school_medium || "English"}</div>
//               </div>

//               <!-- Top Meta -->
//               <div class="top-meta">
//                 <div class="left">
//                   <div>Sr. No. ${d.serial_number || d.leaving_certificate_id}</div>
//                   <div>U-dise No. ${d.udise_number || ""}</div>
//                 </div>
//                 <div class="right">
//                   <div>General Register No. : ${d.register_number || d.admission_number}</div>
//                   ${d.index_number ? `<div>Index No. : ${d.index_number}</div>` : ""}
//                 </div>
//               </div>

//               <!-- Note -->
//               <div class="note-box">
//                 <p>NOTE: No change in any entry in this certificate shall be made except by the authority issuing it and any infringement of this requirement is liable to involve the imposition of penalty such as that of rustication. (Vide Chapter-II, Section-III. Rule - 17)</p>
//               </div>

//               <!-- Title -->
//               <div class="cert-title">School Leaving Certificate</div>

//               <!-- Student ID -->
//               <div class="data-row">
//                 <span class="label" style="width:140px;">Student ID</span>
//                 <span class="value">${d.uid_number || ""}</span>
//               </div>
//               ${d.school_id !== 1 ? `
//               <div class="data-row">
//                 <span class="label" style="width:140px;">PEN No.</span>
//                 <span class="value">${d.pen_number || ""}</span>
//               </div>` : ""}

//               <!-- Aadhar -->
//               <div class="data-row">
//                 <span class="label" style="width:140px;">Aadhar card No.</span>
//                 <span class="value">${d.aadhar_card || ""}</span>
//               </div>
//               ${d.school_id !== 1 ? `
//               <div class="data-row">
//                 <span class="label" style="width:140px;">Apaar Id.</span>
//                 <span class="value">${d.apaar_id || ""}</span>
//               </div>` : ""}

//               <!-- Name -->
//               <div class="name-row">
//                 <div class="name-item">
//                   <div class="name">${(d.first_name || "").toUpperCase()}</div>
//                   <div class="sub">(Student's Name)</div>
//                 </div>
//                 <div class="name-item">
//                   <div class="name">${(d.father_name || "").toUpperCase()}</div>
//                   <div class="sub">(Father's Name)</div>
//                 </div>
//                 <div class="name-item">
//                   <div class="name">${(d.last_name || "").toUpperCase()}</div>
//                   <div class="sub">(Surname)</div>
//                 </div>
//               </div>

//               <!-- Mother -->
//               <div class="data-row">
//                 <span class="label" style="width:140px;">Mother Name</span>
//                 <span class="value">${(d.mother_name || "").toUpperCase()}</span>
//               </div>

//               <!-- Mother Tongue -->
//               <div class="data-row">
//                 <span class="label" style="width:140px;">Mother Tongue</span>
//                 <span class="value">${(d.mother_tongue || "").toUpperCase()}</span>
//               </div>

//               <!-- Religion, Caste, Sub Caste -->
//               <div class="flex-row">
//                 <div class="data-row">
//                   <span class="label" style="width:100px;">Religion</span>
//                   <span class="value">${(d.religion || "").toUpperCase()}</span>
//                 </div>
//                 <div class="data-row">
//                   <span class="label" style="width:80px;">Caste</span>
//                   <span class="value">${(d.caste || "").toUpperCase()}</span>
//                 </div>
//                 <div class="data-row">
//                   <span class="label" style="width:100px;">Sub Caste</span>
//                   <span class="value">${(d.sub_caste || "").toUpperCase()}</span>
//                 </div>
//               </div>

//               <!-- Place of Birth, Gender -->
//               <div class="flex-row">
//                 <div class="data-row">
//                   <span class="label" style="width:120px;">Place of Birth</span>
//                   <span class="value">${(d.place_of_birth || "").toUpperCase()}</span>
//                 </div>
//                 <div class="data-row">
//                   <span class="label" style="width:80px;">Gender</span>
//                   <span class="value">${d.gender || ""}</span>
//                 </div>
//               </div>

//               <!-- Nationality, State, Country -->
//               <div class="flex-row">
//                 <div class="data-row">
//                   <span class="label" style="width:110px;">Nationality</span>
//                   <span class="value">${d.nationality || ""}</span>
//                 </div>
//                 <div class="data-row">
//                   <span class="label" style="width:70px;">State</span>
//                   <span class="value">${d.state || ""}</span>
//                 </div>
//                 <div class="data-row">
//                   <span class="label" style="width:80px;">Country</span>
//                   <span class="value">${d.country || ""}</span>
//                 </div>
//               </div>

//               <!-- DOB -->
//               <div class="data-row">
//                 <span class="label" style="width:140px;">Date of Birth (In figure)</span>
//                 <span class="value">${fmtDate(d.date_of_birth)}</span>
//               </div>
//               <div class="data-row">
//                 <span class="label" style="width:140px;">Date of Birth (In words)</span>
//                 <span class="value">${dateWords}</span>
//               </div>

//               <!-- Last School -->
//               <div class="flex-row">
//                 <div class="data-row">
//                   <span class="label" style="width:140px;">Last School Attended</span>
//                   <span class="value">${(d.last_school_attended || d.student_last_school || "").toUpperCase()}</span>
//                 </div>
//                 <div class="data-row">
//                   <span class="label" style="width:70px;">Class</span>
//                   <span class="value">${(d.student_last_school_class || "").toUpperCase()}</span>
//                 </div>
//               </div>

//               <!-- Admission -->
//               <div class="flex-row">
//                 <div class="data-row">
//                   <span class="label" style="width:180px;">Date of admission in this school</span>
//                   <span class="value">${fmtDate(d.admission_date)}</span>
//                 </div>
//                 <div class="data-row">
//                   <span class="label" style="width:70px;">Class</span>
//                   <span class="value">${d.class_id || d.student_class || ""}</span>
//                 </div>
//               </div>

//               <!-- Progress, Conduct -->
//               <div class="flex-row">
//                 <div class="data-row">
//                   <span class="label" style="width:140px;">Progress in studies</span>
//                   <span class="value">${d.progress_in_studies || ""}</span>
//                 </div>
//                 <div class="data-row">
//                   <span class="label" style="width:80px;">Conduct</span>
//                   <span class="value">${d.conduct || ""}</span>
//                 </div>
//               </div>

//               <!-- Date of Leaving -->
//               <div class="data-row">
//                 <span class="label" style="width:140px;">Date of Leaving School</span>
//                 <span class="value value-lg">${fmtDate(d.date_of_leaving)}</span>
//               </div>

//               <!-- Standard since when -->
//               <div class="data-row">
//                 <span class="label" style="width:210px;">Standard in which studying and since when</span>
//                 <span class="value">${classSince}</span>
//               </div>

//               <!-- Reason -->
//               <div class="data-row">
//                 <span class="label" style="width:140px;">Reason for Leaving School</span>
//                 <span class="value">${(d.reason_of_leaving || "").toUpperCase()}</span>
//               </div>

//               <!-- Remarks -->
//               <div class="data-row">
//                 <span class="label" style="width:100px;">Remarks</span>
//                 <span class="value">${(d.remarks || "").toUpperCase()}</span>
//               </div>

//               <!-- Certification -->
//               <div class="cert-text">
//                 Certified that the above information is in accordance with the school General Register No. ${d.register_number || d.admission_number}
//               </div>

//               <!-- Footer -->
//               <div class="footer">
//                 <div class="left">
//                   <div class="row">
//                     <span class="lbl">Date</span>
//                     <span class="cln">:</span>
//                   </div>
//                   <div class="row">
//                     <span class="lbl">Clerk</span>
//                     <span class="cln">:</span>
//                   </div>
//                 </div>
//                 <div class="headmaster">Head Master</div>
//               </div>
//             </div>
//           </div>
//         </body>
//       </html>
//     `;
//   };

//   // ─── Render ─────────────────────────────────────────────
//   if (loading) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0C1A22" />
//         <Text style={styles.loadingText}>Loading certificate...</Text>
//       </SafeAreaView>
//     );
//   }

//   if (!data) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <Text style={styles.errorText}>Certificate not found.</Text>
//         <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
//           <Text style={styles.backBtnText}>Go Back</Text>
//         </TouchableOpacity>
//       </SafeAreaView>
//     );
//   }

//   const fmtDate = (dt) => (dt ? new Date(dt).toLocaleDateString("en-IN") : "");
//   const dateWords = dateToWords(data.date_of_birth);
//   const classSince = (() => {
//     const c = (data.class_joined || "").toUpperCase();
//     const namedClasses = ["NURSERY", "JR KG", "SR KG"];
//     const classStr = namedClasses.includes(c) ? c : c ? `${c} CLASS` : "";
//     if (!classStr) return "";
//     const admDate = data.admission_date ? new Date(data.admission_date) : null;
//     if (!admDate || isNaN(admDate)) return classStr;
//     const monthName = admDate
//       .toLocaleString("en-IN", { month: "long" })
//       .toUpperCase();
//     const year = admDate.getFullYear();
//     return `${classStr} SINCE ${monthName} ${year}`;
//   })();

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* ─── Header ──────────────────────────────────────────── */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonHeader}>
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Leaving Certificate</Text>
//         <TouchableOpacity style={styles.printButton} onPress={handlePrint} disabled={printLoading}>
//           {printLoading ? (
//             <ActivityIndicator size="small" color="#fff" />
//           ) : (
//             <>
//               <Ionicons name="print-outline" size={20} color="#fff" />
//               <Text style={styles.printButtonText}>Print</Text>
//             </>
//           )}
//         </TouchableOpacity>
//       </View>

//       {/* ─── Certificate ────────────────────────────────────── */}
//       <ScrollView
//         contentContainerStyle={styles.scrollContent}
//         showsVerticalScrollIndicator={false}
//       >
//         <View style={styles.certContainer}>
//           {/* Watermark Logo */}
//           <Image
//             source={require("../../../assets/logo.png")}
//             style={styles.watermark}
//             resizeMode="contain"
//           />

//           {/* School Header */}
//           <View style={styles.schoolHeader}>
//             <Text style={styles.society}>S.F.S Education Society, Nagpur</Text>
//             <Text style={styles.schoolName}>
//               {data.school_name || "St. Francis De Sales Pre-Primary School"}
//             </Text>
//             <Text style={styles.address}>
//               {data.school_address || "Residency Road, Sadar, Nagpur-440 001"}
//             </Text>
//             <Text style={styles.addressSmall}>
//               Ph.: {data.school_phone || ""}, Email : {data.school_email || ""}
//             </Text>
//             <Text style={styles.addressSmall}>
//               Maharashtra State Board of Education, Pune (Nagpur Division)
//             </Text>
//             <Text style={styles.addressSmall}>{data.school_recognition || ""}</Text>
//             <Text style={styles.addressSmall}>Medium : {data.school_medium || "English"}</Text>
//           </View>

//           {/* Top Meta */}
//           <View style={styles.topMeta}>
//             <View>
//               <Text style={styles.metaText}>
//                 Sr. No. {data.serial_number || data.leaving_certificate_id}
//               </Text>
//               <Text style={styles.metaText}>U-dise No. {data.udise_number || ""}</Text>
//             </View>
//             <View style={styles.topMetaRight}>
//               <Text style={styles.metaText}>
//                 General Register No. : {data.register_number || data.admission_number}
//               </Text>
//               {data.index_number && (
//                 <Text style={styles.metaText}>Index No. : {data.index_number}</Text>
//               )}
//             </View>
//           </View>

//           {/* Note */}
//           <View style={styles.noteBox}>
//             <Text style={styles.noteText}>
//               NOTE: No change in any entry in this certificate shall be made except by the
//               authority issuing it and any infringement of this requirement is liable to
//               involve the imposition of penalty such as that of rustication. (Vide
//               Chapter-II, Section-III. Rule - 17)
//             </Text>
//           </View>

//           {/* Title */}
//           <Text style={styles.certTitle}>School Leaving Certificate</Text>

//           {/* Data Fields */}
//           <View style={styles.dataSection}>
//             {/* Student ID */}
//             <View style={styles.dataRow}>
//               <Text style={[styles.dataLabel, { width: 140 }]}>Student ID</Text>
//               <Text style={styles.dataValue}>{data.uid_number || ""}</Text>
//             </View>
//             {data.school_id !== 1 && (
//               <View style={styles.dataRow}>
//                 <Text style={[styles.dataLabel, { width: 140 }]}>PEN No.</Text>
//                 <Text style={styles.dataValue}>{data.pen_number || ""}</Text>
//               </View>
//             )}

//             {/* Aadhar */}
//             <View style={styles.dataRow}>
//               <Text style={[styles.dataLabel, { width: 140 }]}>Aadhar card No.</Text>
//               <Text style={styles.dataValue}>{data.aadhar_card || ""}</Text>
//             </View>
//             {data.school_id !== 1 && (
//               <View style={styles.dataRow}>
//                 <Text style={[styles.dataLabel, { width: 140 }]}>Apaar Id.</Text>
//                 <Text style={styles.dataValue}>{data.apaar_id || ""}</Text>
//               </View>
//             )}

//             {/* Name Row */}
//             <View style={styles.nameRow}>
//               <View style={styles.nameItem}>
//                 <Text style={styles.nameValue}>
//                   {(data.first_name || "").toUpperCase()}
//                 </Text>
//                 <Text style={styles.nameSub}>(Student's Name)</Text>
//               </View>
//               <View style={styles.nameItem}>
//                 <Text style={styles.nameValue}>
//                   {(data.father_name || "").toUpperCase()}
//                 </Text>
//                 <Text style={styles.nameSub}>(Father's Name)</Text>
//               </View>
//               <View style={styles.nameItem}>
//                 <Text style={styles.nameValue}>
//                   {(data.last_name || "").toUpperCase()}
//                 </Text>
//                 <Text style={styles.nameSub}>(Surname)</Text>
//               </View>
//             </View>

//             {/* Mother Name */}
//             <View style={styles.dataRow}>
//               <Text style={[styles.dataLabel, { width: 140 }]}>Mother Name</Text>
//               <Text style={styles.dataValue}>
//                 {(data.mother_name || "").toUpperCase()}
//               </Text>
//             </View>

//             {/* Mother Tongue */}
//             <View style={styles.dataRow}>
//               <Text style={[styles.dataLabel, { width: 140 }]}>Mother Tongue</Text>
//               <Text style={styles.dataValue}>
//                 {(data.mother_tongue || "").toUpperCase()}
//               </Text>
//             </View>

//             {/* Religion, Caste, Sub Caste */}
//             <View style={styles.flexRow}>
//               <View style={[styles.dataRow, styles.flexItem]}>
//                 <Text style={[styles.dataLabel, { width: 100 }]}>Religion</Text>
//                 <Text style={styles.dataValue}>
//                   {(data.religion || "").toUpperCase()}
//                 </Text>
//               </View>
//               <View style={[styles.dataRow, styles.flexItem]}>
//                 <Text style={[styles.dataLabel, { width: 80 }]}>Caste</Text>
//                 <Text style={styles.dataValue}>
//                   {(data.caste || "").toUpperCase()}
//                 </Text>
//               </View>
//               <View style={[styles.dataRow, styles.flexItem]}>
//                 <Text style={[styles.dataLabel, { width: 100 }]}>Sub Caste</Text>
//                 <Text style={styles.dataValue}>
//                   {(data.sub_caste || "").toUpperCase()}
//                 </Text>
//               </View>
//             </View>

//             {/* Place of Birth, Gender */}
//             <View style={styles.flexRow}>
//               <View style={[styles.dataRow, styles.flexItem]}>
//                 <Text style={[styles.dataLabel, { width: 120 }]}>Place of Birth</Text>
//                 <Text style={styles.dataValue}>
//                   {(data.place_of_birth || "").toUpperCase()}
//                 </Text>
//               </View>
//               <View style={[styles.dataRow, styles.flexItem]}>
//                 <Text style={[styles.dataLabel, { width: 80 }]}>Gender</Text>
//                 <Text style={styles.dataValue}>{data.gender || ""}</Text>
//               </View>
//             </View>

//             {/* Nationality, State, Country */}
//             <View style={styles.flexRow}>
//               <View style={[styles.dataRow, styles.flexItem]}>
//                 <Text style={[styles.dataLabel, { width: 110 }]}>Nationality</Text>
//                 <Text style={styles.dataValue}>{data.nationality || ""}</Text>
//               </View>
//               <View style={[styles.dataRow, styles.flexItem]}>
//                 <Text style={[styles.dataLabel, { width: 70 }]}>State</Text>
//                 <Text style={styles.dataValue}>{data.state || ""}</Text>
//               </View>
//               <View style={[styles.dataRow, styles.flexItem]}>
//                 <Text style={[styles.dataLabel, { width: 80 }]}>Country</Text>
//                 <Text style={styles.dataValue}>{data.country || ""}</Text>
//               </View>
//             </View>

//             {/* DOB */}
//             <View style={styles.dataRow}>
//               <Text style={[styles.dataLabel, { width: 140 }]}>
//                 Date of Birth (In figure)
//               </Text>
//               <Text style={styles.dataValue}>{fmtDate(data.date_of_birth)}</Text>
//             </View>
//             <View style={styles.dataRow}>
//               <Text style={[styles.dataLabel, { width: 140 }]}>
//                 Date of Birth (In words)
//               </Text>
//               <Text style={styles.dataValue}>{dateWords}</Text>
//             </View>

//             {/* Last School */}
//             <View style={styles.flexRow}>
//               <View style={[styles.dataRow, styles.flexItem]}>
//                 <Text style={[styles.dataLabel, { width: 140 }]}>
//                   Last School Attended
//                 </Text>
//                 <Text style={styles.dataValue}>
//                   {(data.last_school_attended || data.student_last_school || "")
//                     .toUpperCase()}
//                 </Text>
//               </View>
//               <View style={[styles.dataRow, styles.flexItem]}>
//                 <Text style={[styles.dataLabel, { width: 70 }]}>Class</Text>
//                 <Text style={styles.dataValue}>
//                   {(data.student_last_school_class || "").toUpperCase()}
//                 </Text>
//               </View>
//             </View>

//             {/* Admission */}
//             <View style={styles.flexRow}>
//               <View style={[styles.dataRow, styles.flexItem]}>
//                 <Text style={[styles.dataLabel, { width: 180 }]}>
//                   Date of admission in this school
//                 </Text>
//                 <Text style={styles.dataValue}>{fmtDate(data.admission_date)}</Text>
//               </View>
//               <View style={[styles.dataRow, styles.flexItem]}>
//                 <Text style={[styles.dataLabel, { width: 70 }]}>Class</Text>
//                 <Text style={styles.dataValue}>{data.class_id || data.student_class || ""}</Text>
//               </View>
//             </View>

//             {/* Progress, Conduct */}
//             <View style={styles.flexRow}>
//               <View style={[styles.dataRow, styles.flexItem]}>
//                 <Text style={[styles.dataLabel, { width: 140 }]}>
//                   Progress in studies
//                 </Text>
//                 <Text style={styles.dataValue}>{data.progress_in_studies || ""}</Text>
//               </View>
//               <View style={[styles.dataRow, styles.flexItem]}>
//                 <Text style={[styles.dataLabel, { width: 80 }]}>Conduct</Text>
//                 <Text style={styles.dataValue}>{data.conduct || ""}</Text>
//               </View>
//             </View>

//             {/* Date of Leaving */}
//             <View style={styles.dataRow}>
//               <Text style={[styles.dataLabel, { width: 140 }]}>
//                 Date of Leaving School
//               </Text>
//               <Text style={[styles.dataValue, styles.boldLarge]}>
//                 {fmtDate(data.date_of_leaving)}
//               </Text>
//             </View>

//             {/* Standard since when */}
//             <View style={styles.dataRow}>
//               <Text style={[styles.dataLabel, { width: 210 }]}>
//                 Standard in which studying and since when
//               </Text>
//               <Text style={styles.dataValue}>{classSince}</Text>
//             </View>

//             {/* Reason */}
//             <View style={styles.dataRow}>
//               <Text style={[styles.dataLabel, { width: 140 }]}>
//                 Reason for Leaving School
//               </Text>
//               <Text style={styles.dataValue}>
//                 {(data.reason_of_leaving || "").toUpperCase()}
//               </Text>
//             </View>

//             {/* Remarks */}
//             <View style={styles.dataRow}>
//               <Text style={[styles.dataLabel, { width: 100 }]}>Remarks</Text>
//               <Text style={styles.dataValue}>
//                 {(data.remarks || "").toUpperCase()}
//               </Text>
//             </View>
//           </View>

//           {/* Certification */}
//           <Text style={styles.certText}>
//             Certified that the above information is in accordance with the school
//             General Register No. {data.register_number || data.admission_number}
//           </Text>

//           {/* Footer */}
//           <View style={styles.footer}>
//             <View>
//               <View style={styles.footerRow}>
//                 <Text style={styles.footerLabel}>Date</Text>
//                 <Text style={styles.footerColon}>:</Text>
//               </View>
//               <View style={styles.footerRow}>
//                 <Text style={styles.footerLabel}>Clerk</Text>
//                 <Text style={styles.footerColon}>:</Text>
//               </View>
//             </View>
//             <View style={styles.headmasterContainer}>
//               <Text style={styles.headmasterText}>Head Master</Text>
//             </View>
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
//     backgroundColor: "#f0f0f0",
//   },
//   center: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     paddingHorizontal: 20,
//   },
//   loadingText: {
//     marginTop: 16,
//     color: "#6b7280",
//     fontSize: 14,
//   },
//   errorText: {
//     fontSize: 16,
//     color: "#6b7280",
//     marginBottom: 16,
//   },
//   backBtn: {
//     backgroundColor: "#0C1A22",
//     paddingHorizontal: 20,
//     paddingVertical: 10,
//     borderRadius: 8,
//   },
//   backBtnText: {
//     color: "#fff",
//     fontWeight: "600",
//   },

//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#e2e8f0",
//   },
//   backButtonHeader: {
//     padding: 4,
//   },
//   headerTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//     flex: 1,
//     marginLeft: 8,
//   },
//   printButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#1B3A50",
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     borderRadius: 8,
//     gap: 4,
//   },
//   printButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//     fontSize: 14,
//   },

//   scrollContent: {
//     padding: 12,
//     paddingBottom: 30,
//   },

//   certContainer: {
//     backgroundColor: "#fff",
//     borderWidth: 1,
//     borderColor: "#000",
//     paddingHorizontal: 16,
//     paddingVertical: 20,
//     maxWidth: 850,
//     width: "100%",
//     alignSelf: "center",
//     position: "relative",
//     overflow: "hidden",
//   },

//   watermark: {
//     position: "absolute",
//     top: "50%",
//     left: "50%",
//     marginTop: -175,
//     marginLeft: -175,
//     width: 350,
//     height: 350,
//     opacity: 0.05,
//   },

//   schoolHeader: {
//     alignItems: "center",
//     marginBottom: 8,
//   },
//   society: {
//     fontSize: 14,
//     fontWeight: "700",
//     letterSpacing: 0.5,
//   },
//   schoolName: {
//     fontSize: 20,
//     fontWeight: "800",
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//     textAlign: "center",
//   },
//   address: {
//     fontSize: 13,
//     fontWeight: "600",
//     textAlign: "center",
//   },
//   addressSmall: {
//     fontSize: 12,
//     fontWeight: "600",
//     textAlign: "center",
//     lineHeight: 16,
//   },

//   topMeta: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginVertical: 6,
//   },
//   topMetaRight: {
//     alignItems: "flex-end",
//   },
//   metaText: {
//     fontSize: 12,
//     fontWeight: "500",
//     color: "#000",
//   },

//   noteBox: {
//     borderWidth: 2,
//     borderColor: "#000",
//     borderStyle: "dotted",
//     padding: 4,
//     marginVertical: 8,
//   },
//   noteText: {
//     fontSize: 10,
//     textAlign: "justify",
//     lineHeight: 14,
//     color: "#000",
//   },

//   certTitle: {
//     textAlign: "center",
//     fontSize: 22,
//     fontWeight: "800",
//     textTransform: "uppercase",
//     textDecorationLine: "underline",
//     marginVertical: 8,
//     letterSpacing: 1,
//     color: "#000",
//   },

//   dataSection: {
//     marginVertical: 4,
//   },
//   dataRow: {
//     flexDirection: "row",
//     alignItems: "flex-end",
//     marginBottom: 6,
//   },
//   dataLabel: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#000",
//     flexShrink: 0,
//   },
//   dataValue: {
//     fontSize: 13,
//     fontWeight: "500",
//     color: "#000",
//     borderBottomWidth: 1,
//     borderBottomColor: "#000",
//     paddingHorizontal: 4,
//     flex: 1,
//     minHeight: 18,
//   },
//   boldLarge: {
//     fontSize: 17,
//     fontWeight: "700",
//   },

//   nameRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginBottom: 6,
//     gap: 4,
//   },
//   nameItem: {
//     flex: 1,
//     alignItems: "center",
//     borderBottomWidth: 1,
//     borderBottomColor: "#000",
//     paddingBottom: 2,
//   },
//   nameValue: {
//     fontSize: 15,
//     fontWeight: "700",
//     color: "#000",
//     textAlign: "center",
//   },
//   nameSub: {
//     fontSize: 11,
//     color: "#666",
//     textAlign: "center",
//   },

//   flexRow: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 4,
//   },
//   flexItem: {
//     flex: 1,
//     minWidth: 120,
//   },

//   certText: {
//     textAlign: "center",
//     marginTop: 16,
//     fontSize: 13,
//     color: "#000",
//     fontWeight: "500",
//   },

//   footer: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-end",
//     marginTop: 20,
//   },
//   footerRow: {
//     flexDirection: "row",
//     alignItems: "baseline",
//     marginBottom: 4,
//   },
//   footerLabel: {
//     fontSize: 14,
//     fontWeight: "400",
//     color: "#000",
//     width: 45,
//   },
//   footerColon: {
//     fontSize: 14,
//     color: "#000",
//     marginLeft: 2,
//   },
//   headmasterContainer: {
//     alignItems: "center",
//   },
//   headmasterText: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#000",
//     textAlign: "center",
//   },
// });

// ================

// screens/documents/ViewLeavingCertificateScreen.js

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Image,
  Dimensions,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

// ─── Aadhar Decryption ──────────────────────────────────────
const decryptAadhar = async (token) => {
  if (!token) return token;
  if (!token.includes(".")) return token;
  try {
    const response = await fetch(`${API_URL}/students/decrypt-fields`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [{ __val: token }],
        fields: ["__val"],
      }),
    });
    if (!response.ok) return token;
    const data = await response.json();
    return data?.[0]?.__val ?? token;
  } catch {
    return token;
  }
};

// ─── Helpers ──────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const ones = [
  "",
  "First",
  "Second",
  "Third",
  "Fourth",
  "Fifth",
  "Sixth",
  "Seventh",
  "Eighth",
  "Ninth",
  "Tenth",
  "Eleventh",
  "Twelfth",
  "Thirteenth",
  "Fourteenth",
  "Fifteenth",
  "Sixteenth",
  "Seventeenth",
  "Eighteenth",
  "Nineteenth",
];

const tensPrefix = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
];

const onesCardinal = [
  "",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
  "thirteen",
  "fourteen",
  "fifteen",
  "sixteen",
  "seventeen",
  "eighteen",
  "nineteen",
];

const tensCardinal = [
  "",
  "",
  "twenty",
  "thirty",
  "forty",
  "fifty",
  "sixty",
  "seventy",
  "eighty",
  "ninety",
];

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const dateToWords = (dateStr) => {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  const day = date.getDate();
  const month = months[date.getMonth()];
  const year = date.getFullYear();

  let dayWord;
  if (day <= 19) {
    dayWord = ones[day];
  } else if (day % 10 === 0) {
    dayWord = tensPrefix[Math.floor(day / 10)];
  } else {
    dayWord = tensPrefix[Math.floor(day / 10)] + "-" + ones[day % 10];
  }

  const yearHigh = Math.floor(year / 100);
  const yearLow = year % 100;
  let yearWord = "";
  if (yearHigh === 20) yearWord = "Two thousand";
  else if (yearHigh === 19) yearWord = "Nineteen hundred";
  if (yearLow > 0) {
    if (yearLow < 20) yearWord += " " + onesCardinal[yearLow];
    else if (yearLow % 10 === 0)
      yearWord += " " + tensCardinal[Math.floor(yearLow / 10)];
    else
      yearWord +=
        " " +
        tensCardinal[Math.floor(yearLow / 10)] +
        "-" +
        onesCardinal[yearLow % 10];
  }
  return `${dayWord} ${month}, ${yearWord.trim()}`;
};

// ─── Component ────────────────────────────────────────────
export default function ViewLeavingCertificateScreen({ navigation, route }) {
  // Get ID from route params with proper fallback
  const id = route?.params?.id || route?.params?.documentId || null;
  
  // For testing - if no ID is provided, use a default
  const certificateId = id || 8;

  // console.log("Certificate ID:", certificateId);
  // console.log("Route params:", route?.params);

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [printLoading, setPrintLoading] = useState(false);

  // ─── Fetch Data ──────────────────────────────────────────
  useEffect(() => {
    if (!certificateId) {
      Alert.alert("Error", "No certificate ID provided.");
      navigation.goBack();
      return;
    }

    const fetchCertificate = async () => {
      setLoading(true);
      try {
        const url = `${API_URL}/documents/leaving-certificate/${certificateId}`;
        // console.log("Fetching from URL:", url);
        
        const response = await fetch(url);
        if (!response.ok) {
          const errorText = await response.text();
          console.error("API Error:", response.status, errorText);
          throw new Error(`Failed to fetch: ${response.status}`);
        }
        
        const json = await response.json();
        // console.log("Certificate data received:", json);

        // Decrypt Aadhar if present
        if (json.aadhar_card) {
          json.aadhar_card = await decryptAadhar(json.aadhar_card);
        }

        setData(json);
      } catch (error) {
        console.error("Fetch error:", error);
        Alert.alert("Error", "Failed to load certificate. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchCertificate();
  }, [certificateId]);

  // ─── Print / Share ──────────────────────────────────────
  const handlePrint = async () => {
    if (!data) return;
    setPrintLoading(true);
    try {
      const html = generateCertificateHTML(data);
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: "Leaving Certificate",
      });
    } catch (error) {
      console.error("Print error:", error);
      Alert.alert("Error", "Failed to generate PDF.");
    } finally {
      setPrintLoading(false);
    }
  };

  // ─── HTML Generator ─────────────────────────────────────
  const generateCertificateHTML = (d) => {
    const fmtDate = (dt) => (dt ? new Date(dt).toLocaleDateString("en-IN") : "");
    const dateWords = dateToWords(d.date_of_birth);
    const classSince = (() => {
      const c = (d.class_joined || "").toUpperCase();
      const namedClasses = ["NURSERY", "JR KG", "SR KG"];
      const classStr = namedClasses.includes(c) ? c : c ? `${c} CLASS` : "";
      if (!classStr) return "";
      const admDate = d.admission_date ? new Date(d.admission_date) : null;
      if (!admDate || isNaN(admDate)) return classStr;
      const monthName = admDate
        .toLocaleString("en-IN", { month: "long" })
        .toUpperCase();
      const year = admDate.getFullYear();
      return `${classStr} SINCE ${monthName} ${year}`;
    })();

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>School Leaving Certificate</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
              font-family: 'Times New Roman', 'Roboto', serif;
              background: #fff;
              padding: 8mm;
              display: flex;
              justify-content: center;
            }
            .container {
              max-width: 850px;
              width: 100%;
              background: #fff;
              border: 1px solid #000;
              padding: 12mm 15mm;
              position: relative;
              overflow: hidden;
            }
            .content { position: relative; z-index: 1; }

            /* Header */
            .header { text-align: center; margin-bottom: 8px; }
            .header .society { font-size: 16px; font-weight: 700; letter-spacing: 0.02em; }
            .header .school-name { font-size: 22px; font-weight: 800; font-family: 'Times New Roman', serif; }
            .header .address { font-size: 13px; font-weight: 600; }
            .header .address-small { font-size: 12px; font-weight: 600; }

            /* Top Meta */
            .top-meta { display: flex; justify-content: space-between; font-size: 14px; margin-top: 6px; }
            .top-meta .left { text-align: left; }
            .top-meta .right { text-align: right; }

            /* Note */
            .note-box {
              border: 2px dotted #000;
              padding: 4px 8px;
              margin: 8px 0 10px 0;
            }
            .note-box p { font-size: 11px; text-align: justify; line-height: 1.5; }

            /* Title */
            .cert-title {
              text-align: center;
              font-size: 24px;
              font-weight: 800;
              text-transform: uppercase;
              text-decoration: underline;
              text-underline-offset: 6px;
              margin: 8px 0 12px 0;
              letter-spacing: 0.05em;
            }

            /* Data Rows */
            .data-row { display: flex; align-items: flex-end; margin-bottom: 6px; }
            .data-row .label { 
              font-size: 14px; 
              font-weight: 600; 
              color: #000;
              white-space: nowrap;
              flex-shrink: 0;
            }
            .data-row .value { 
              font-size: 14px; 
              font-weight: 500; 
              color: #000;
              border-bottom: 1px solid #000;
              padding: 0 6px;
              flex: 1;
              min-height: 1.4em;
            }
            .data-row .value-lg { font-size: 17px; font-weight: 700; }

            /* Name Row */
            .name-row { display: flex; gap: 8px; margin-bottom: 6px; }
            .name-item { flex: 1; text-align: center; border-bottom: 1px solid #000; padding-bottom: 2px; }
            .name-item .name { font-size: 15px; font-weight: 700; text-transform: uppercase; }
            .name-item .sub { font-size: 11px; color: #666; }

            /* Flex Row */
            .flex-row { display: flex; flex-wrap: wrap; gap: 4px 10px; margin-bottom: 4px; }
            .flex-row .data-row { flex: 1; min-width: 180px; margin-bottom: 4px; }

            /* Certification */
            .cert-text { text-align: center; margin-top: 20px; font-size: 14px; color: #000; }

            /* Footer */
            .footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 20px; }
            .footer .left { display: flex; flex-direction: column; gap: 4px; }
            .footer .left .row { display: flex; align-items: baseline; }
            .footer .left .row .lbl { width: 45px; font-size: 14px; }
            .footer .left .row .cln { font-size: 14px; margin-left: 2px; }
            .footer .headmaster { font-size: 16px; font-weight: 700; text-align: center; }

            @media (max-width: 600px) {
              body { padding: 4mm; }
              .container { padding: 8mm 6mm; }
              .header .school-name { font-size: 18px; }
              .cert-title { font-size: 20px; }
              .data-row .label { font-size: 12px; }
              .data-row .value { font-size: 12px; }
              .top-meta { flex-direction: column; gap: 2px; }
              .top-meta .right { text-align: left; }
              .name-row { flex-direction: column; gap: 2px; }
              .flex-row .data-row { min-width: 100%; }
            }

            @media print {
              body { padding: 0; }
              .container { border: 1px solid #000 !important; box-shadow: none !important; }
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="content">
              <!-- Header -->
              <div class="header">
                <div class="society">S.F.S Education Society, Nagpur</div>
                <div class="school-name">${d.school_name || "St. Francis De Sales Pre-Primary School"}</div>
                <div class="address">${d.school_address || "Residency Road, Sadar, Nagpur-440 001"}</div>
                <div class="address-small">Ph.: ${d.school_phone || ""}, Email : ${d.school_email || ""}</div>
                <div class="address-small">Maharashtra State Board of Education, Pune (Nagpur Division)</div>
                <div class="address-small">${d.school_recognition || ""}</div>
                <div class="address-small">Medium : ${d.school_medium || "English"}</div>
              </div>

              <!-- Top Meta -->
              <div class="top-meta">
                <div class="left">
                  <div>Sr. No. ${d.serial_number || d.leaving_certificate_id}</div>
                  <div>U-dise No. ${d.udise_number || ""}</div>
                </div>
                <div class="right">
                  <div>General Register No. : ${d.register_number || d.admission_number}</div>
                  ${d.index_number ? `<div>Index No. : ${d.index_number}</div>` : ""}
                </div>
              </div>

              <!-- Note -->
              <div class="note-box">
                <p>NOTE: No change in any entry in this certificate shall be made except by the authority issuing it and any infringement of this requirement is liable to involve the imposition of penalty such as that of rustication. (Vide Chapter-II, Section-III. Rule - 17)</p>
              </div>

              <!-- Title -->
              <div class="cert-title">School Leaving Certificate</div>

              <!-- Student ID -->
              <div class="data-row">
                <span class="label" style="width:140px;">Student ID</span>
                <span class="value">${d.uid_number || ""}</span>
              </div>
              ${d.school_id !== 1 ? `
              <div class="data-row">
                <span class="label" style="width:140px;">PEN No.</span>
                <span class="value">${d.pen_number || ""}</span>
              </div>` : ""}

              <!-- Aadhar -->
              <div class="data-row">
                <span class="label" style="width:140px;">Aadhar card No.</span>
                <span class="value">${d.aadhar_card || ""}</span>
              </div>
              ${d.school_id !== 1 ? `
              <div class="data-row">
                <span class="label" style="width:140px;">Apaar Id.</span>
                <span class="value">${d.apaar_id || ""}</span>
              </div>` : ""}

              <!-- Name -->
              <div class="name-row">
                <div class="name-item">
                  <div class="name">${(d.first_name || "").toUpperCase()}</div>
                  <div class="sub">(Student's Name)</div>
                </div>
                <div class="name-item">
                  <div class="name">${(d.father_name || "").toUpperCase()}</div>
                  <div class="sub">(Father's Name)</div>
                </div>
                <div class="name-item">
                  <div class="name">${(d.last_name || "").toUpperCase()}</div>
                  <div class="sub">(Surname)</div>
                </div>
              </div>

              <!-- Mother -->
              <div class="data-row">
                <span class="label" style="width:140px;">Mother Name</span>
                <span class="value">${(d.mother_name || "").toUpperCase()}</span>
              </div>

              <!-- Mother Tongue -->
              <div class="data-row">
                <span class="label" style="width:140px;">Mother Tongue</span>
                <span class="value">${(d.mother_tongue || "").toUpperCase()}</span>
              </div>

              <!-- Religion, Caste, Sub Caste -->
              <div class="flex-row">
                <div class="data-row">
                  <span class="label" style="width:100px;">Religion</span>
                  <span class="value">${(d.religion || "").toUpperCase()}</span>
                </div>
                <div class="data-row">
                  <span class="label" style="width:80px;">Caste</span>
                  <span class="value">${(d.caste || "").toUpperCase()}</span>
                </div>
                <div class="data-row">
                  <span class="label" style="width:100px;">Sub Caste</span>
                  <span class="value">${(d.sub_caste || "").toUpperCase()}</span>
                </div>
              </div>

              <!-- Place of Birth, Gender -->
              <div class="flex-row">
                <div class="data-row">
                  <span class="label" style="width:120px;">Place of Birth</span>
                  <span class="value">${(d.place_of_birth || "").toUpperCase()}</span>
                </div>
                <div class="data-row">
                  <span class="label" style="width:80px;">Gender</span>
                  <span class="value">${d.gender || ""}</span>
                </div>
              </div>

              <!-- Nationality, State, Country -->
              <div class="flex-row">
                <div class="data-row">
                  <span class="label" style="width:110px;">Nationality</span>
                  <span class="value">${d.nationality || ""}</span>
                </div>
                <div class="data-row">
                  <span class="label" style="width:70px;">State</span>
                  <span class="value">${d.state || ""}</span>
                </div>
                <div class="data-row">
                  <span class="label" style="width:80px;">Country</span>
                  <span class="value">${d.country || ""}</span>
                </div>
              </div>

              <!-- DOB -->
              <div class="data-row">
                <span class="label" style="width:140px;">Date of Birth (In figure)</span>
                <span class="value">${fmtDate(d.date_of_birth)}</span>
              </div>
              <div class="data-row">
                <span class="label" style="width:140px;">Date of Birth (In words)</span>
                <span class="value">${dateWords}</span>
              </div>

              <!-- Last School -->
              <div class="flex-row">
                <div class="data-row">
                  <span class="label" style="width:140px;">Last School Attended</span>
                  <span class="value">${(d.last_school_attended || d.student_last_school || "").toUpperCase()}</span>
                </div>
                <div class="data-row">
                  <span class="label" style="width:70px;">Class</span>
                  <span class="value">${(d.student_last_school_class || "").toUpperCase()}</span>
                </div>
              </div>

              <!-- Admission -->
              <div class="flex-row">
                <div class="data-row">
                  <span class="label" style="width:180px;">Date of admission in this school</span>
                  <span class="value">${fmtDate(d.admission_date)}</span>
                </div>
                <div class="data-row">
                  <span class="label" style="width:70px;">Class</span>
                  <span class="value">${d.class_id || d.student_class || ""}</span>
                </div>
              </div>

              <!-- Progress, Conduct -->
              <div class="flex-row">
                <div class="data-row">
                  <span class="label" style="width:140px;">Progress in studies</span>
                  <span class="value">${d.progress_in_studies || ""}</span>
                </div>
                <div class="data-row">
                  <span class="label" style="width:80px;">Conduct</span>
                  <span class="value">${d.conduct || ""}</span>
                </div>
              </div>

              <!-- Date of Leaving -->
              <div class="data-row">
                <span class="label" style="width:140px;">Date of Leaving School</span>
                <span class="value value-lg">${fmtDate(d.date_of_leaving)}</span>
              </div>

              <!-- Standard since when -->
              <div class="data-row">
                <span class="label" style="width:210px;">Standard in which studying and since when</span>
                <span class="value">${classSince}</span>
              </div>

              <!-- Reason -->
              <div class="data-row">
                <span class="label" style="width:140px;">Reason for Leaving School</span>
                <span class="value">${(d.reason_of_leaving || "").toUpperCase()}</span>
              </div>

              <!-- Remarks -->
              <div class="data-row">
                <span class="label" style="width:100px;">Remarks</span>
                <span class="value">${(d.remarks || "").toUpperCase()}</span>
              </div>

              <!-- Certification -->
              <div class="cert-text">
                Certified that the above information is in accordance with the school General Register No. ${d.register_number || d.admission_number}
              </div>

              <!-- Footer -->
              <div class="footer">
                <div class="left">
                  <div class="row">
                    <span class="lbl">Date</span>
                    <span class="cln">:</span>
                  </div>
                  <div class="row">
                    <span class="lbl">Clerk</span>
                    <span class="cln">:</span>
                  </div>
                </div>
                <div class="headmaster">Head Master</div>
              </div>
            </div>
          </div>
        </body>
      </html>
    `;
  };

  // ─── Render ─────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={styles.loadingText}>Loading certificate...</Text>
      </SafeAreaView>
    );
  }

  if (!data) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>Certificate not found.</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const fmtDate = (dt) => (dt ? new Date(dt).toLocaleDateString("en-IN") : "");
  const dateWords = dateToWords(data.date_of_birth);
  const classSince = (() => {
    const c = (data.class_joined || "").toUpperCase();
    const namedClasses = ["NURSERY", "JR KG", "SR KG"];
    const classStr = namedClasses.includes(c) ? c : c ? `${c} CLASS` : "";
    if (!classStr) return "";
    const admDate = data.admission_date ? new Date(data.admission_date) : null;
    if (!admDate || isNaN(admDate)) return classStr;
    const monthName = admDate
      .toLocaleString("en-IN", { month: "long" })
      .toUpperCase();
    const year = admDate.getFullYear();
    return `${classStr} SINCE ${monthName} ${year}`;
  })();

  return (
    <SafeAreaView style={styles.container}>
      {/* ─── Header ──────────────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonHeader}>
          <Ionicons name="arrow-back" size={26} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Leaving Certificate</Text>
        <TouchableOpacity style={styles.printButton} onPress={handlePrint} disabled={printLoading}>
          {printLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Ionicons name="print-outline" size={20} color="#fff" />
              <Text style={styles.printButtonText}>Print</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* ─── Certificate ────────────────────────────────────── */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.certContainer}>
          {/* Watermark Logo */}
          <Image
            source={require("../../../assets/logo.png")}
            style={styles.watermark}
            resizeMode="contain"
          />

          {/* School Header */}
          <View style={styles.schoolHeader}>
            <Text style={styles.society}>S.F.S Education Society, Nagpur</Text>
            <Text style={styles.schoolName}>
              {data.school_name || "St. Francis De Sales Pre-Primary School"}
            </Text>
            <Text style={styles.address}>
              {data.school_address || "Residency Road, Sadar, Nagpur-440 001"}
            </Text>
            <Text style={styles.addressSmall}>
              Ph.: {data.school_phone || ""}, Email : {data.school_email || ""}
            </Text>
            <Text style={styles.addressSmall}>
              Maharashtra State Board of Education, Pune (Nagpur Division)
            </Text>
            <Text style={styles.addressSmall}>{data.school_recognition || ""}</Text>
            <Text style={styles.addressSmall}>Medium : {data.school_medium || "English"}</Text>
          </View>

          {/* Top Meta */}
          <View style={styles.topMeta}>
            <View>
              <Text style={styles.metaText}>
                Sr. No. {data.serial_number || data.leaving_certificate_id}
              </Text>
              <Text style={styles.metaText}>U-dise No. {data.udise_number || ""}</Text>
            </View>
            <View style={styles.topMetaRight}>
              <Text style={styles.metaText}>
                General Register No. : {data.register_number || data.admission_number}
              </Text>
              {data.index_number && (
                <Text style={styles.metaText}>Index No. : {data.index_number}</Text>
              )}
            </View>
          </View>

          {/* Note */}
          <View style={styles.noteBox}>
            <Text style={styles.noteText}>
              NOTE: No change in any entry in this certificate shall be made except by the
              authority issuing it and any infringement of this requirement is liable to
              involve the imposition of penalty such as that of rustication. (Vide
              Chapter-II, Section-III. Rule - 17)
            </Text>
          </View>

          {/* Title */}
          <Text style={styles.certTitle}>School Leaving Certificate</Text>

          {/* Data Fields */}
          <View style={styles.dataSection}>
            {/* Student ID */}
            <View style={styles.dataRow}>
              <Text style={[styles.dataLabel, { width: 140 }]}>Student ID</Text>
              <Text style={styles.dataValue}>{data.uid_number || ""}</Text>
            </View>
            {data.school_id !== 1 && (
              <View style={styles.dataRow}>
                <Text style={[styles.dataLabel, { width: 140 }]}>PEN No.</Text>
                <Text style={styles.dataValue}>{data.pen_number || ""}</Text>
              </View>
            )}

            {/* Aadhar */}
            <View style={styles.dataRow}>
              <Text style={[styles.dataLabel, { width: 140 }]}>Aadhar card No.</Text>
              <Text style={styles.dataValue}>{data.aadhar_card || ""}</Text>
            </View>
            {data.school_id !== 1 && (
              <View style={styles.dataRow}>
                <Text style={[styles.dataLabel, { width: 140 }]}>Apaar Id.</Text>
                <Text style={styles.dataValue}>{data.apaar_id || ""}</Text>
              </View>
            )}

            {/* Name Row */}
            <View style={styles.nameRow}>
              <View style={styles.nameItem}>
                <Text style={styles.nameValue}>
                  {(data.first_name || "").toUpperCase()}
                </Text>
                <Text style={styles.nameSub}>(Student's Name)</Text>
              </View>
              <View style={styles.nameItem}>
                <Text style={styles.nameValue}>
                  {(data.father_name || "").toUpperCase()}
                </Text>
                <Text style={styles.nameSub}>(Father's Name)</Text>
              </View>
              <View style={styles.nameItem}>
                <Text style={styles.nameValue}>
                  {(data.last_name || "").toUpperCase()}
                </Text>
                <Text style={styles.nameSub}>(Surname)</Text>
              </View>
            </View>

            {/* Mother Name */}
            <View style={styles.dataRow}>
              <Text style={[styles.dataLabel, { width: 140 }]}>Mother Name</Text>
              <Text style={styles.dataValue}>
                {(data.mother_name || "").toUpperCase()}
              </Text>
            </View>

            {/* Mother Tongue */}
            <View style={styles.dataRow}>
              <Text style={[styles.dataLabel, { width: 140 }]}>Mother Tongue</Text>
              <Text style={styles.dataValue}>
                {(data.mother_tongue || "").toUpperCase()}
              </Text>
            </View>

            {/* Religion, Caste, Sub Caste */}
            <View style={styles.flexRow}>
              <View style={[styles.dataRow, styles.flexItem]}>
                <Text style={[styles.dataLabel, { width: 100 }]}>Religion</Text>
                <Text style={styles.dataValue}>
                  {(data.religion || "").toUpperCase()}
                </Text>
              </View>
              <View style={[styles.dataRow, styles.flexItem]}>
                <Text style={[styles.dataLabel, { width: 80 }]}>Caste</Text>
                <Text style={styles.dataValue}>
                  {(data.caste || "").toUpperCase()}
                </Text>
              </View>
              <View style={[styles.dataRow, styles.flexItem]}>
                <Text style={[styles.dataLabel, { width: 100 }]}>Sub Caste</Text>
                <Text style={styles.dataValue}>
                  {(data.sub_caste || "").toUpperCase()}
                </Text>
              </View>
            </View>

            {/* Place of Birth, Gender */}
            <View style={styles.flexRow}>
              <View style={[styles.dataRow, styles.flexItem]}>
                <Text style={[styles.dataLabel, { width: 120 }]}>Place of Birth</Text>
                <Text style={styles.dataValue}>
                  {(data.place_of_birth || "").toUpperCase()}
                </Text>
              </View>
              <View style={[styles.dataRow, styles.flexItem]}>
                <Text style={[styles.dataLabel, { width: 80 }]}>Gender</Text>
                <Text style={styles.dataValue}>{data.gender || ""}</Text>
              </View>
            </View>

            {/* Nationality, State, Country */}
            <View style={styles.flexRow}>
              <View style={[styles.dataRow, styles.flexItem]}>
                <Text style={[styles.dataLabel, { width: 110 }]}>Nationality</Text>
                <Text style={styles.dataValue}>{data.nationality || ""}</Text>
              </View>
              <View style={[styles.dataRow, styles.flexItem]}>
                <Text style={[styles.dataLabel, { width: 70 }]}>State</Text>
                <Text style={styles.dataValue}>{data.state || ""}</Text>
              </View>
              <View style={[styles.dataRow, styles.flexItem]}>
                <Text style={[styles.dataLabel, { width: 80 }]}>Country</Text>
                <Text style={styles.dataValue}>{data.country || ""}</Text>
              </View>
            </View>

            {/* DOB */}
            <View style={styles.dataRow}>
              <Text style={[styles.dataLabel, { width: 140 }]}>
                Date of Birth (In figure)
              </Text>
              <Text style={styles.dataValue}>{fmtDate(data.date_of_birth)}</Text>
            </View>
            <View style={styles.dataRow}>
              <Text style={[styles.dataLabel, { width: 140 }]}>
                Date of Birth (In words)
              </Text>
              <Text style={styles.dataValue}>{dateWords}</Text>
            </View>

            {/* Last School */}
            <View style={styles.flexRow}>
              <View style={[styles.dataRow, styles.flexItem]}>
                <Text style={[styles.dataLabel, { width: 140 }]}>
                  Last School Attended
                </Text>
                <Text style={styles.dataValue}>
                  {(data.last_school_attended || data.student_last_school || "")
                    .toUpperCase()}
                </Text>
              </View>
              <View style={[styles.dataRow, styles.flexItem]}>
                <Text style={[styles.dataLabel, { width: 70 }]}>Class</Text>
                <Text style={styles.dataValue}>
                  {(data.student_last_school_class || "").toUpperCase()}
                </Text>
              </View>
            </View>

            {/* Admission */}
            <View style={styles.flexRow}>
              <View style={[styles.dataRow, styles.flexItem]}>
                <Text style={[styles.dataLabel, { width: 180 }]}>
                  Date of admission in this school
                </Text>
                <Text style={styles.dataValue}>{fmtDate(data.admission_date)}</Text>
              </View>
              <View style={[styles.dataRow, styles.flexItem]}>
                <Text style={[styles.dataLabel, { width: 70 }]}>Class</Text>
                <Text style={styles.dataValue}>{data.class_id || data.student_class || ""}</Text>
              </View>
            </View>

            {/* Progress, Conduct */}
            <View style={styles.flexRow}>
              <View style={[styles.dataRow, styles.flexItem]}>
                <Text style={[styles.dataLabel, { width: 140 }]}>
                  Progress in studies
                </Text>
                <Text style={styles.dataValue}>{data.progress_in_studies || ""}</Text>
              </View>
              <View style={[styles.dataRow, styles.flexItem]}>
                <Text style={[styles.dataLabel, { width: 80 }]}>Conduct</Text>
                <Text style={styles.dataValue}>{data.conduct || ""}</Text>
              </View>
            </View>

            {/* Date of Leaving */}
            <View style={styles.dataRow}>
              <Text style={[styles.dataLabel, { width: 140 }]}>
                Date of Leaving School
              </Text>
              <Text style={[styles.dataValue, styles.boldLarge]}>
                {fmtDate(data.date_of_leaving)}
              </Text>
            </View>

            {/* Standard since when */}
            <View style={styles.dataRow}>
              <Text style={[styles.dataLabel, { width: 210 }]}>
                Standard in which studying and since when
              </Text>
              <Text style={styles.dataValue}>{classSince}</Text>
            </View>

            {/* Reason */}
            <View style={styles.dataRow}>
              <Text style={[styles.dataLabel, { width: 140 }]}>
                Reason for Leaving School
              </Text>
              <Text style={styles.dataValue}>
                {(data.reason_of_leaving || "").toUpperCase()}
              </Text>
            </View>

            {/* Remarks */}
            <View style={styles.dataRow}>
              <Text style={[styles.dataLabel, { width: 100 }]}>Remarks</Text>
              <Text style={styles.dataValue}>
                {(data.remarks || "").toUpperCase()}
              </Text>
            </View>
          </View>

          {/* Certification */}
          <Text style={styles.certText}>
            Certified that the above information is in accordance with the school
            General Register No. {data.register_number || data.admission_number}
          </Text>

          {/* Footer */}
          <View style={styles.footer}>
            <View>
              <View style={styles.footerRow}>
                <Text style={styles.footerLabel}>Date</Text>
                <Text style={styles.footerColon}>:</Text>
              </View>
              <View style={styles.footerRow}>
                <Text style={styles.footerLabel}>Clerk</Text>
                <Text style={styles.footerColon}>:</Text>
              </View>
            </View>
            <View style={styles.headmasterContainer}>
              <Text style={styles.headmasterText}>Head Master</Text>
            </View>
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
    backgroundColor: "#f0f0f0",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 16,
    color: "#6b7280",
    fontSize: 14,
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
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  backButtonHeader: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    flex: 1,
    marginLeft: 8,
  },
  printButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1B3A50",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  printButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },

  scrollContent: {
    padding: 12,
    paddingBottom: 30,
  },

  certContainer: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#000",
    paddingHorizontal: 16,
    paddingVertical: 20,
    maxWidth: 850,
    width: "100%",
    alignSelf: "center",
    position: "relative",
    overflow: "hidden",
  },

  watermark: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginTop: -175,
    marginLeft: -175,
    width: 350,
    height: 350,
    opacity: 0.05,
  },

  schoolHeader: {
    alignItems: "center",
    marginBottom: 8,
  },
  society: {
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  schoolName: {
    fontSize: 20,
    fontWeight: "800",
    fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
    textAlign: "center",
  },
  address: {
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
  },
  addressSmall: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 16,
  },

  topMeta: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 6,
  },
  topMetaRight: {
    alignItems: "flex-end",
  },
  metaText: {
    fontSize: 12,
    fontWeight: "500",
    color: "#000",
  },

  noteBox: {
    borderWidth: 2,
    borderColor: "#000",
    borderStyle: "dotted",
    padding: 4,
    marginVertical: 8,
  },
  noteText: {
    fontSize: 10,
    textAlign: "justify",
    lineHeight: 14,
    color: "#000",
  },

  certTitle: {
    textAlign: "center",
    fontSize: 22,
    fontWeight: "800",
    textTransform: "uppercase",
    textDecorationLine: "underline",
    marginVertical: 8,
    letterSpacing: 1,
    color: "#000",
  },

  dataSection: {
    marginVertical: 4,
  },
  dataRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 6,
  },
  dataLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#000",
    flexShrink: 0,
  },
  dataValue: {
    fontSize: 13,
    fontWeight: "500",
    color: "#000",
    borderBottomWidth: 1,
    borderBottomColor: "#000",
    paddingHorizontal: 4,
    flex: 1,
    minHeight: 18,
  },
  boldLarge: {
    fontSize: 17,
    fontWeight: "700",
  },

  nameRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
    gap: 4,
  },
  nameItem: {
    flex: 1,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#000",
    paddingBottom: 2,
  },
  nameValue: {
    fontSize: 15,
    fontWeight: "700",
    color: "#000",
    textAlign: "center",
  },
  nameSub: {
    fontSize: 11,
    color: "#666",
    textAlign: "center",
  },

  flexRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  flexItem: {
    flex: 1,
    minWidth: 120,
  },

  certText: {
    textAlign: "center",
    marginTop: 16,
    fontSize: 13,
    color: "#000",
    fontWeight: "500",
  },

  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 20,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 4,
  },
  footerLabel: {
    fontSize: 14,
    fontWeight: "400",
    color: "#000",
    width: 45,
  },
  footerColon: {
    fontSize: 14,
    color: "#000",
    marginLeft: 2,
  },
  headmasterContainer: {
    alignItems: "center",
  },
  headmasterText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000",
    textAlign: "center",
  },
});

