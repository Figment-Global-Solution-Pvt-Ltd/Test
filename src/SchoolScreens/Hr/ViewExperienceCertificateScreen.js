// // screens/ViewExperienceCertificateScreen.js

// import React, { useState, useEffect, useCallback } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   ActivityIndicator,
//   Alert,
//   Dimensions,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import * as Print from "expo-print";
// import * as Sharing from "expo-sharing";
// import { SafeAreaView } from "react-native-safe-area-context";
// import {API_URL} from "@env"
// const { width } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// // ─── Constants ──────────────────────────────────────────────
// const SCHOOL_NAMES = {
//   1: "SFS Pre-Primary School",
//   2: "SFS Primary School",
//   3: "SFS Middle & High School",
//   4: "SFS Junior College",
// };

// const ROLE_LABELS = {
//   TEACHER: "Teacher",
//   CLERK: "Clerk",
//   ACCOUNTANT: "Accountant",
//   LIBRARIAN: "Librarian",
//   LAB_ASSISTANT: "Lab Assistant",
//   OFFICE_ADMIN: "Office Administrator",
//   HEAD_MASTER: "Head Master",
//   HEAD_MINISTER: "Head Minister",
//   VICE_PRINCIPAL: "Vice Principal",
//   SUPERVISOR: "Supervisor",
//   GUARD: "Security Guard",
//   PEON: "Peon",
//   ADMIN: "Principal",
// };

// // ─── Helpers ──────────────────────────────────────────────
// const fmtDate = (dt) => {
//   if (!dt) return "—";
//   return new Date(dt).toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "long",
//     year: "numeric",
//   });
// };

// const getRoleLabel = (role) => ROLE_LABELS[role] || role || "Staff Member";

// const getSchoolName = (cert) => {
//   if (cert.school_name) return cert.school_name;
//   const sid = cert.school_id;
//   if (!sid) return "St. Francis De Sales High School";
//   return SCHOOL_NAMES[sid] || "St. Francis De Sales High School";
// };

// const yearsAndMonths = (startDate, endDate) => {
//   if (!startDate) return null;
//   const start = new Date(startDate);
//   const end = endDate ? new Date(endDate) : new Date();
//   let years = end.getFullYear() - start.getFullYear();
//   let months = end.getMonth() - start.getMonth();
//   if (months < 0) {
//     years -= 1;
//     months += 12;
//   }
//   if (years === 0 && months === 0) return "less than a month";
//   const parts = [];
//   if (years > 0) parts.push(`${years} year${years > 1 ? "s" : ""}`);
//   if (months > 0) parts.push(`${months} month${months > 1 ? "s" : ""}`);
//   return parts.join(" and ");
// };

// const pronouns = (gender) => {
//   if (gender === "Female") return { sub: "She", obj: "her", pos: "her" };
//   if (gender === "Male") return { sub: "He", obj: "him", pos: "his" };
//   return { sub: "They", obj: "them", pos: "their" };
// };

// const getLetterDate = () => {
//   return new Date().toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "long",
//     year: "numeric",
//   });
// };

// // ─── Generate Certificate HTML ──────────────────────────
// const generateCertificateHTML = (cert, issuedDate) => {
//   const fullName = (cert.full_name || "").trim().toUpperCase();
//   const firstName = (cert.full_name || "").trim().split(" ")[0] || fullName;
//   const designation = cert.designation || getRoleLabel(cert.role);
//   const schoolName = getSchoolName(cert);
//   const joinDate = cert.appointment_date;
//   const leaveDate = cert.leaving_date;
//   const duration = yearsAndMonths(joinDate, leaveDate);
//   const dateStr = fmtDate(joinDate);
//   const { sub, obj, pos } = pronouns(cert.gender);
//   const displayDate = issuedDate || getLetterDate();

//   return `
//     <html>
//       <head>
//         <style>
//           @page { margin: 10mm 12mm; size: A4 portrait; }
//           body { font-family: 'Georgia', 'Times New Roman', serif; margin: 0; padding: 0; background: #fff; }
//           .cert-container { max-width: 794px; margin: 0 auto; padding: 20px 40px; border: 1px solid #000; background: #fff; position: relative; overflow: hidden; }
//           .accent-bar { position: absolute; top: 0; left: 0; right: 0; height: 6px; background: linear-gradient(90deg, #1B3A50 0%, #C9A84C 50%, #1B3A50 100%); z-index: 2; }
//           .inner-border { position: absolute; top: 14px; left: 10px; right: 10px; bottom: 10px; border: 1px solid rgba(201,168,76,0.35); pointer-events: none; z-index: 0; }
//           .content { position: relative; z-index: 1; margin-top: 6px; }
//           .header { position: relative; display: flex; flex-direction: row; align-items: center; justify-content: center; min-height: 90px; margin-bottom: 20px; }
//           .logo { position: absolute; left: 0; top: 50%; transform: translateY(-50%); width: 80px; height: 80px; border-radius: 50%; object-fit: cover; box-shadow: 0 0 0 2px rgba(201,168,76,0.4); }
//           .school-header { text-align: center; }
//           .society { font-size: 14px; font-weight: 700; letter-spacing: 0.02em; color: #1B3A50; }
//           .school-name { font-size: 22px; font-weight: 800; font-family: 'Georgia', serif; color: #000; }
//           .address { font-size: 12px; font-weight: 700; color: #000; }
//           .board { font-size: 11px; font-weight: 700; color: #555; }
//           .divider { margin: 12px 0; text-align: center; }
//           .divider-line1 { height: 2px; background: linear-gradient(90deg, transparent, #1B3A50 20%, #C9A84C 50%, #1B3A50 80%, transparent); }
//           .divider-line2 { height: 1px; margin-top: 3px; background: linear-gradient(90deg, transparent, #C9A84C 30%, #1B3A50 70%, transparent); opacity: 0.5; }
//           .title { text-align: center; margin: 16px 0; position: relative; padding: 6px 0; }
//           .title-text { font-weight: 800; letter-spacing: 3px; color: #1B3A50; text-transform: uppercase; font-size: 18px; text-decoration: underline; text-underline-offset: 6px; text-decoration-color: rgba(201,168,76,0.7); position: relative; z-index: 1; }
//           .ref-row { display: flex; justify-content: space-between; margin-bottom: 16px; font-size: 14px; color: #000; font-family: 'Georgia', serif; }
//           .salutation { font-size: 15px; font-weight: 700; margin-bottom: 12px; }
//           .body { margin-bottom: 24px; }
//           .body p { font-size: 14px; line-height: 1.85; text-align: justify; margin-bottom: 10px; }
//           .body p .highlight { font-weight: bold; text-decoration: underline; }
//           .body p .bold { font-weight: bold; }
//           .employee-table { border: 1px solid #bbb; margin-bottom: 20px; border-radius: 0; overflow: hidden; }
//           .table-header { background: linear-gradient(90deg, #1B3A50 0%, #243f55 100%); padding: 6px 16px; border-bottom: 1px solid #bbb; }
//           .table-header-text { font-weight: 700; font-size: 13px; color: #fff; text-transform: uppercase; letter-spacing: 1.5px; }
//           .table-row { display: flex; align-items: baseline; padding: 4px 16px; border-bottom: 1px solid #e0e0e0; }
//           .table-row:last-child { border-bottom: none; }
//           .table-row-even { background: rgba(27,58,80,0.03); }
//           .table-label { width: 190px; font-size: 12px; font-weight: 700; color: #1B3A50; flex-shrink: 0; }
//           .table-value { font-size: 12px; color: #000; }
//           .footer { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; margin-top: 40px; }
//           .footer-left { font-size: 13px; color: #000; }
//           .signature { text-align: center; }
//           .signature-line { width: 200px; border-top: 2px solid #1B3A50; padding-top: 4px; margin: 0 auto; }
//           .signature-title { font-size: 13px; font-weight: 700; color: #000; }
//           .signature-sub { font-size: 11px; color: #555; }
//         </style>
//       </head>
//       <body>
//         <div class="cert-container">
//           <div class="accent-bar"></div>
//           <div class="inner-border"></div>
//           <div class="content">
//             <div class="header">
//               <img src="/assets/logo.png" alt="SFS Logo" class="logo" />
//               <div class="school-header">
//                 <div class="society">S.F.S Education Society, Nagpur</div>
//                 <div class="school-name">${schoolName}</div>
//                 <div class="address">Sadar, Nagpur — 440001</div>
//                 <div class="board">Affiliated to Maharashtra State Board of Education, Pune (Nagpur Division)</div>
//               </div>
//             </div>
//             <div class="divider">
//               <div class="divider-line1"></div>
//               <div class="divider-line2"></div>
//             </div>
//             <div class="title">
//               <div class="title-text">Experience Certificate</div>
//             </div>
//             <div class="ref-row">
//               <span>Ref. No.: SFS/EXP/${new Date().getFullYear()}/</span>
//               <span>Date: ${displayDate}</span>
//             </div>
//             <div class="salutation">To Whomsoever It May Concern,</div>
//             <div class="body">
//               <p>
//                 This is to certify that <span class="highlight">${fullName}</span> has been serving
//                 <span class="bold"> ${schoolName}</span>, S.F.S Education Society, Nagpur, in the capacity of
//                 <span class="highlight"> ${designation}</span>
//                 ${joinDate ? ` since <span class="highlight">${dateStr}</span>${duration ? `, a total tenure of <span class="bold">${duration}</span>` : ''}` : ''}.
//               </p>
//               <p>
//                 Throughout ${pos} tenure, <span class="bold">${firstName}</span> has discharged ${pos} duties with sincerity, diligence, and a strong sense of responsibility. ${sub} has maintained a high standard of conduct, worked harmoniously with colleagues and students alike, and contributed positively to the academic and co-curricular life of the institution.
//               </p>
//               <p>
//                 We wish <span class="bold">${firstName}</span> every success in ${pos} future endeavours and recommend ${obj} unreservedly to any institution or organisation seeking a dedicated and capable professional.
//               </p>
//             </div>
//             <div class="employee-table">
//               <div class="table-header"><div class="table-header-text">Employee Details</div></div>
//               <div class="table-row table-row-even">
//                 <span class="table-label">Full Name</span>
//                 <span class="table-value">: ${cert.full_name || "—"}</span>
//               </div>
//               <div class="table-row">
//                 <span class="table-label">Designation</span>
//                 <span class="table-value">: ${designation}</span>
//               </div>
//               <div class="table-row table-row-even">
//                 <span class="table-label">Department / School</span>
//                 <span class="table-value">: ${schoolName}</span>
//               </div>
//               <div class="table-row">
//                 <span class="table-label">Date of Joining</span>
//                 <span class="table-value">: ${joinDate ? fmtDate(joinDate) : "—"}</span>
//               </div>
//               <div class="table-row table-row-even">
//                 <span class="table-label">Date of Leaving</span>
//                 <span class="table-value">: ${leaveDate ? fmtDate(leaveDate) : "—"}</span>
//               </div>
//               <div class="table-row">
//                 <span class="table-label">Employment Type</span>
//                 <span class="table-value">: ${cert.teacher_type ? cert.teacher_type.charAt(0).toUpperCase() + cert.teacher_type.slice(1) : "Regular"}</span>
//               </div>
//               <div class="table-row table-row-even">
//                 <span class="table-label">Qualification</span>
//                 <span class="table-value">: ${cert.qualification || "—"}</span>
//               </div>
//             </div>
//             <div class="footer">
//               <div class="footer-left">
//                 <div>Date: ${displayDate}</div>
//                 <div>Place: Nagpur</div>
//               </div>
//               <div class="signature">
//                 <div class="signature-line"></div>
//                 <div class="signature-title">Principal / Authorised Signatory</div>
//                 <div class="signature-sub">${schoolName}</div>
//                 <div class="signature-sub">S.F.S Education Society, Nagpur</div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </body>
//     </html>
//   `;
// };

// // ─── Main Component ──────────────────────────────────────
// export default function ViewExperienceCertificateScreen({ navigation, route }) {
//   const { certId } = route.params || {};
//   const [cert, setCert] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [processing, setProcessing] = useState(false);

//   // ─── Fetch Certificate ──────────────────────────────────
//   useEffect(() => {
//     if (!certId) {
//       Alert.alert("Error", "No certificate ID provided.");
//       navigation.goBack();
//       return;
//     }

//     const fetchCertificate = async () => {
//       setLoading(true);
//       try {
//         const url = `${API_URL}/experience-certificates/${certId}`;
//         const response = await fetch(url);
//         if (!response.ok) throw new Error("Failed to fetch");
//         const data = await response.json();
//         setCert(data);
//         setError("");
//       } catch (err) {
//         setError("Failed to load certificate.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchCertificate();
//   }, [certId]);

//   // ─── Print ──────────────────────────────────────────────
//   const handlePrint = async () => {
//     if (!cert) return;
//     setProcessing(true);
//     try {
//       const issuedDate = cert.issued_date
//         ? new Date(cert.issued_date).toLocaleDateString("en-IN", {
//             day: "2-digit",
//             month: "long",
//             year: "numeric",
//           })
//         : getLetterDate();
//       const html = generateCertificateHTML(cert, issuedDate);
//       await Print.printAsync({ html });
//     } catch (error) {
//       Alert.alert("Error", "Failed to print.");
//     } finally {
//       setProcessing(false);
//     }
//   };

//   // ─── Download PDF ──────────────────────────────────────
//   const handleDownloadPDF = async () => {
//     if (!cert) return;
//     setProcessing(true);
//     try {
//       const issuedDate = cert.issued_date
//         ? new Date(cert.issued_date).toLocaleDateString("en-IN", {
//             day: "2-digit",
//             month: "long",
//             year: "numeric",
//           })
//         : getLetterDate();
//       const html = generateCertificateHTML(cert, issuedDate);
//       const { uri } = await Print.printToFileAsync({ html });
//       await Sharing.shareAsync(uri, {
//         mimeType: "application/pdf",
//         dialogTitle: `Experience_Certificate_${cert.full_name.replace(/\s+/g, "_")}`,
//       });
//     } catch (error) {
//       Alert.alert("Error", "Failed to generate PDF.");
//     } finally {
//       setProcessing(false);
//     }
//   };

//   // ─── Render ──────────────────────────────────────────────
//   if (loading) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#5BB8D4" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading certificate...</Text>
//       </SafeAreaView>
//     );
//   }

//   if (error || !cert) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <Ionicons name="alert-circle-outline" size={48} color="#64748B" />
//         <Text style={styles.errorText}>{error || "Certificate not found."}</Text>
//         <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
//           <Text style={styles.backBtnText}>Go Back</Text>
//         </TouchableOpacity>
//       </SafeAreaView>
//     );
//   }

//   const issuedDate = cert.issued_date
//     ? new Date(cert.issued_date).toLocaleDateString("en-IN", {
//         day: "2-digit",
//         month: "long",
//         year: "numeric",
//       })
//     : getLetterDate();

//   const schoolName = getSchoolName(cert);
//   const designation = cert.designation || getRoleLabel(cert.role);
//   const fullName = (cert.full_name || "").trim().toUpperCase();
//   const joinDate = cert.appointment_date;
//   const leaveDate = cert.leaving_date;
//   const duration = yearsAndMonths(joinDate, leaveDate);
//   const dateStr = fmtDate(joinDate);
//   const { sub, obj, pos } = pronouns(cert.gender);
//   const firstName = (cert.full_name || "").trim().split(" ")[0] || fullName;

//   return (
//     <SafeAreaView style={styles.container}>
//       <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
//         {/* ─── Header ──────────────────────────────────────────── */}
//         <View style={styles.header}>
//           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={26} color="#111827" />
//           </TouchableOpacity>
//           <View>
//             <Text style={styles.headerTitle}>Experience Certificate</Text>
//             <Text style={styles.headerSub}>{cert.full_name}</Text>
//           </View>
//           <View style={styles.headerActions}>
//             <TouchableOpacity style={[styles.actionBtn, styles.printBtn]} onPress={handlePrint} disabled={processing}>
//               <Ionicons name="print" size={18} color="#1B3A50" />
//             </TouchableOpacity>
//             <TouchableOpacity style={[styles.actionBtn, styles.downloadBtn]} onPress={handleDownloadPDF} disabled={processing}>
//               <Ionicons name="download" size={18} color="#fff" />
//             </TouchableOpacity>
//           </View>
//         </View>

//         {/* ─── Certificate Preview ────────────────────────────── */}
//         <View style={styles.certificateWrapper}>
//           <View style={styles.certificate}>
//             {/* Accent bar */}
//             <View style={styles.accentBar} />
//             <View style={styles.innerBorder} />

//             <View style={styles.content}>
//               {/* Header */}
//               <View style={styles.headerRow}>
//                 <View style={styles.logoPlaceholder}>
//                   <Text style={styles.logoText}>SFS</Text>
//                 </View>
//                 <View style={styles.headerTextContainer}>
//                   <Text style={styles.society}>S.F.S Education Society, Nagpur</Text>
//                   <Text style={styles.schoolNameText}>{schoolName}</Text>
//                   <Text style={styles.addressText}>Sadar, Nagpur — 440001</Text>
//                   <Text style={styles.boardText}>Affiliated to Maharashtra State Board of Education, Pune (Nagpur Division)</Text>
//                 </View>
//               </View>

//               {/* Divider */}
//               <View style={styles.dividerContainer}>
//                 <View style={styles.dividerLine1} />
//                 <View style={styles.dividerLine2} />
//               </View>

//               {/* Title */}
//               <View style={styles.titleWrapper}>
//                 <Text style={styles.titleText}>Experience Certificate</Text>
//               </View>

//               {/* Ref & Date */}
//               <View style={styles.refRow}>
//                 <Text style={styles.refText}>Ref. No.: SFS/EXP/{new Date().getFullYear()}/</Text>
//                 <Text style={styles.refText}>Date: {issuedDate}</Text>
//               </View>

//               {/* Salutation */}
//               <Text style={styles.salutation}>To Whomsoever It May Concern,</Text>

//               {/* Body */}
//               <View style={styles.body}>
//                 <Text style={styles.bodyText}>
//                   This is to certify that{' '}
//                   <Text style={styles.highlight}>{fullName}</Text> has been serving{' '}
//                   <Text style={styles.boldText}>{schoolName}</Text>, S.F.S Education Society, Nagpur, in the capacity of{' '}
//                   <Text style={styles.highlight}>{designation}</Text>
//                   {joinDate ? (
//                     <> since <Text style={styles.highlight}>{dateStr}</Text>
//                     {duration ? <> , a total tenure of <Text style={styles.boldText}>{duration}</Text></> : null}
//                     </>
//                   ) : null}.
//                 </Text>
//                 <Text style={styles.bodyText}>
//                   Throughout {pos} tenure,{' '}
//                   <Text style={styles.boldText}>{firstName}</Text> has discharged {pos} duties with sincerity, diligence, and a strong sense of responsibility. {sub} has maintained a high standard of conduct, worked harmoniously with colleagues and students alike, and contributed positively to the academic and co-curricular life of the institution.
//                 </Text>
//                 <Text style={styles.bodyText}>
//                   We wish{' '}
//                   <Text style={styles.boldText}>{firstName}</Text> every success in {pos} future endeavours and recommend {obj} unreservedly to any institution or organisation seeking a dedicated and capable professional.
//                 </Text>
//               </View>

//               {/* Employee Details Table */}
//               <View style={styles.table}>
//                 <View style={styles.tableHeader}>
//                   <Text style={styles.tableHeaderText}>Employee Details</Text>
//                 </View>
//                 {[
//                   ["Full Name", cert.full_name || "—"],
//                   ["Designation", designation],
//                   ["Department / School", schoolName],
//                   ["Date of Joining", joinDate ? fmtDate(joinDate) : "—"],
//                   ["Date of Leaving", leaveDate ? fmtDate(leaveDate) : "—"],
//                   ["Employment Type", cert.teacher_type ? cert.teacher_type.charAt(0).toUpperCase() + cert.teacher_type.slice(1) : "Regular"],
//                   ["Qualification", cert.qualification || "—"],
//                 ].map(([label, value], idx) => (
//                   <View key={label} style={[styles.tableRow, idx % 2 === 0 && styles.tableRowEven]}>
//                     <Text style={styles.tableLabel}>{label}</Text>
//                     <Text style={styles.tableValue}>: {value}</Text>
//                   </View>
//                 ))}
//               </View>

//               {/* Footer / Signature */}
//               <View style={styles.footer}>
//                 <View>
//                   <Text style={styles.footerText}>Date: {issuedDate}</Text>
//                   <Text style={styles.footerText}>Place: Nagpur</Text>
//                 </View>
//                 <View style={styles.signature}>
//                   <View style={styles.signatureLine} />
//                   <Text style={styles.signatureTitle}>Principal / Authorised Signatory</Text>
//                   <Text style={styles.signatureSub}>{schoolName}</Text>
//                   <Text style={styles.signatureSub}>S.F.S Education Society, Nagpur</Text>
//                 </View>
//               </View>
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
//     backgroundColor: "#f4f7fb",
//   },
//   center: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     paddingHorizontal: 20,
//   },
//   scrollContent: {
//     padding: 16,
//     paddingBottom: 40,
//   },
//   errorText: {
//     fontSize: 16,
//     color: "#64748B",
//     textAlign: "center",
//     marginTop: 12,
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
//     justifyContent: "space-between",
//     marginBottom: 16,
//   },
//   backButton: {
//     marginRight: 12,
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   headerSub: {
//     fontSize: 13,
//     color: "#64748B",
//     marginTop: 2,
//   },
//   headerActions: {
//     flexDirection: "row",
//     gap: 8,
//   },
//   actionBtn: {
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 8,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   printBtn: {
//     backgroundColor: "#F1F5F9",
//     borderWidth: 1,
//     borderColor: "#1B3A50",
//   },
//   downloadBtn: {
//     backgroundColor: "#0C1A22",
//   },

//   certificateWrapper: {
//     backgroundColor: "#f0f0f0",
//     padding: 8,
//     borderRadius: 8,
//   },
//   certificate: {
//     backgroundColor: "#fff",
//     borderWidth: 1,
//     borderColor: "#000",
//     borderRadius: 0,
//     paddingHorizontal: 16,
//     paddingVertical: 20,
//     position: "relative",
//     overflow: "hidden",
//     minHeight: 600,
//   },
//   accentBar: {
//     position: "absolute",
//     top: 0,
//     left: 0,
//     right: 0,
//     height: 4,
//     backgroundColor: "#1B3A50",
//   },
//   innerBorder: {
//     position: "absolute",
//     top: 8,
//     left: 6,
//     right: 6,
//     bottom: 6,
//     borderWidth: 1,
//     borderColor: "rgba(201,168,76,0.35)",
//   },
//   content: {
//     position: "relative",
//     zIndex: 1,
//   },
//   headerRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 12,
//     gap: 10,
//   },
//   logoPlaceholder: {
//     width: 50,
//     height: 50,
//     borderRadius: 25,
//     backgroundColor: "#1B3A50",
//     justifyContent: "center",
//     alignItems: "center",
//     borderWidth: 2,
//     borderColor: "rgba(201,168,76,0.4)",
//   },
//   logoText: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: 12,
//   },
//   headerTextContainer: {
//     flex: 1,
//   },
//   society: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#1B3A50",
//     letterSpacing: 0.5,
//   },
//   schoolNameText: {
//     fontSize: 16,
//     fontWeight: "800",
//     color: "#000",
//   },
//   addressText: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#000",
//   },
//   boardText: {
//     fontSize: 9,
//     fontWeight: "700",
//     color: "#555",
//   },
//   dividerContainer: {
//     marginVertical: 8,
//   },
//   dividerLine1: {
//     height: 2,
//     backgroundColor: "#1B3A50",
//   },
//   dividerLine2: {
//     height: 1,
//     marginTop: 2,
//     backgroundColor: "rgba(201,168,76,0.5)",
//   },
//   titleWrapper: {
//     marginVertical: 10,
//     alignItems: "center",
//   },
//   titleText: {
//     fontSize: 16,
//     fontWeight: "800",
//     color: "#1B3A50",
//     textTransform: "uppercase",
//     textDecorationLine: "underline",
//     letterSpacing: 2,
//   },
//   refRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginBottom: 8,
//     flexWrap: "wrap",
//   },
//   refText: {
//     fontSize: 11,
//     color: "#000",
//   },
//   salutation: {
//     fontSize: 13,
//     fontWeight: "700",
//     marginBottom: 6,
//   },
//   body: {
//     marginBottom: 12,
//   },
//   bodyText: {
//     fontSize: 12,
//     color: "#000",
//     lineHeight: 20,
//     textAlign: "justify",
//     marginBottom: 6,
//   },
//   highlight: {
//     fontWeight: "bold",
//     textDecorationLine: "underline",
//   },
//   boldText: {
//     fontWeight: "bold",
//   },
//   table: {
//     borderWidth: 1,
//     borderColor: "#bbb",
//     marginBottom: 12,
//   },
//   tableHeader: {
//     backgroundColor: "#1B3A50",
//     paddingVertical: 4,
//     paddingHorizontal: 12,
//   },
//   tableHeaderText: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: 12,
//     textTransform: "uppercase",
//     letterSpacing: 1,
//   },
//   tableRow: {
//     flexDirection: "row",
//     alignItems: "baseline",
//     paddingHorizontal: 12,
//     paddingVertical: 3,
//     borderBottomWidth: 1,
//     borderBottomColor: "#e0e0e0",
//   },
//   tableRowEven: {
//     backgroundColor: "rgba(27,58,80,0.03)",
//   },
//   tableLabel: {
//     width: 110,
//     fontSize: 11,
//     fontWeight: "700",
//     color: "#1B3A50",
//     flexShrink: 0,
//   },
//   tableValue: {
//     fontSize: 11,
//     color: "#000",
//   },
//   footer: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-end",
//     marginTop: 12,
//     flexWrap: "wrap",
//   },
//   footerText: {
//     fontSize: 11,
//     color: "#000",
//   },
//   signature: {
//     alignItems: "center",
//   },
//   signatureLine: {
//     width: 120,
//     borderTopWidth: 2,
//     borderTopColor: "#1B3A50",
//     paddingTop: 2,
//     marginBottom: 2,
//   },
//   signatureTitle: {
//     fontSize: 11,
//     fontWeight: "700",
//     color: "#000",
//   },
//   signatureSub: {
//     fontSize: 9,
//     color: "#555",
//   },
// });


// =============


// screens/ViewExperienceCertificateScreen.js

// import React, { useState, useEffect, useCallback } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   ActivityIndicator,
//   Alert,
//   Dimensions,
//   Image,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import * as Print from "expo-print";
// import * as Sharing from "expo-sharing";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { API_URL } from "@env";

// const { width } = Dimensions.get("window");

// // ─── Constants ──────────────────────────────────────────────
// const SCHOOL_NAMES = {
//   1: "SFS Pre-Primary School",
//   2: "SFS Primary School",
//   3: "SFS Middle & High School",
//   4: "SFS Junior College",
// };

// const ROLE_LABELS = {
//   TEACHER: "Teacher",
//   CLERK: "Clerk",
//   ACCOUNTANT: "Accountant",
//   LIBRARIAN: "Librarian",
//   LAB_ASSISTANT: "Lab Assistant",
//   OFFICE_ADMIN: "Office Administrator",
//   HEAD_MASTER: "Head Master",
//   HEAD_MINISTER: "Head Minister",
//   VICE_PRINCIPAL: "Vice Principal",
//   SUPERVISOR: "Supervisor",
//   GUARD: "Security Guard",
//   PEON: "Peon",
//   ADMIN: "Principal",
// };

// // ─── Base64 Logo (embedded for PDF) ──────────────────────
// // This should be your actual logo base64 string
// const LOGO_BASE64 = "data:image/png;base64,iVBORw0KGgoAAA (your actual base64 logo here)";

// // ─── Helpers ──────────────────────────────────────────────
// const fmtDate = (dt) => {
//   if (!dt) return "—";
//   return new Date(dt).toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "long",
//     year: "numeric",
//   });
// };

// const getRoleLabel = (role) => ROLE_LABELS[role] || role || "Staff Member";

// const getSchoolName = (cert) => {
//   if (cert.school_name) return cert.school_name;
//   const sid = cert.school_id;
//   if (!sid) return "St. Francis De Sales High School";
//   return SCHOOL_NAMES[sid] || "St. Francis De Sales High School";
// };

// const yearsAndMonths = (startDate, endDate) => {
//   if (!startDate) return null;
//   const start = new Date(startDate);
//   const end = endDate ? new Date(endDate) : new Date();
//   let years = end.getFullYear() - start.getFullYear();
//   let months = end.getMonth() - start.getMonth();
//   if (months < 0) {
//     years -= 1;
//     months += 12;
//   }
//   if (years === 0 && months === 0) return "less than a month";
//   const parts = [];
//   if (years > 0) parts.push(`${years} year${years > 1 ? "s" : ""}`);
//   if (months > 0) parts.push(`${months} month${months > 1 ? "s" : ""}`);
//   return parts.join(" and ");
// };

// const pronouns = (gender) => {
//   if (gender === "Female") return { sub: "She", obj: "her", pos: "her" };
//   if (gender === "Male") return { sub: "He", obj: "him", pos: "his" };
//   return { sub: "They", obj: "them", pos: "their" };
// };

// const getLetterDate = () => {
//   return new Date().toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "long",
//     year: "numeric",
//   });
// };

// // ─── Generate Certificate HTML with Logo ──────────────────
// const generateCertificateHTML = (cert, issuedDate) => {
//   const fullName = (cert.full_name || "").trim().toUpperCase();
//   const firstName = (cert.full_name || "").trim().split(" ")[0] || fullName;
//   const designation = cert.designation || getRoleLabel(cert.role);
//   const schoolName = getSchoolName(cert);
//   const joinDate = cert.appointment_date;
//   const leaveDate = cert.leaving_date;
//   const duration = yearsAndMonths(joinDate, leaveDate);
//   const dateStr = fmtDate(joinDate);
//   const { sub, obj, pos } = pronouns(cert.gender);
//   const displayDate = issuedDate || getLetterDate();

//   return `
//     <!DOCTYPE html>
//     <html>
//       <head>
//         <meta charset="UTF-8">
//         <meta name="viewport" content="width=device-width, initial-scale=1.0">
//         <title>Experience Certificate</title>
//         <style>
//           * { margin: 0; padding: 0; box-sizing: border-box; }
//           body { font-family: 'Georgia', 'Times New Roman', serif; margin: 0; padding: 0; background: #fff; }
//           .cert-container { max-width: 794px; margin: 0 auto; padding: 20px 40px; border: 1px solid #000; background: #fff; position: relative; overflow: hidden; }
//           .accent-bar { position: absolute; top: 0; left: 0; right: 0; height: 6px; background: linear-gradient(90deg, #1B3A50 0%, #C9A84C 50%, #1B3A50 100%); z-index: 2; }
//           .inner-border { position: absolute; top: 14px; left: 10px; right: 10px; bottom: 10px; border: 1px solid rgba(201,168,76,0.35); pointer-events: none; z-index: 0; }
//           .watermark { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 400px; height: 400px; border-radius: 50%; opacity: 0.04; pointer-events: none; z-index: 0; }
//           .content { position: relative; z-index: 1; margin-top: 6px; }
//           .header { position: relative; display: flex; flex-direction: row; align-items: center; justify-content: center; min-height: 90px; margin-bottom: 20px; }
//           .logo { position: absolute; left: 0; top: 50%; transform: translateY(-50%); width: 80px; height: 80px; border-radius: 50%; object-fit: cover; border: 2px solid rgba(201,168,76,0.5); background: #fff; }
//           .school-header { text-align: center; width: 100%; padding-left: 90px; }
//           .society { font-size: 14px; font-weight: 700; letter-spacing: 0.02em; color: #1B3A50; }
//           .school-name { font-size: 22px; font-weight: 800; font-family: 'Georgia', serif; color: #000; }
//           .address { font-size: 12px; font-weight: 700; color: #000; }
//           .board { font-size: 11px; font-weight: 700; color: #555; }
//           .divider { margin: 12px 0; text-align: center; }
//           .divider-line1 { height: 2px; background: linear-gradient(90deg, transparent, #1B3A50 20%, #C9A84C 50%, #1B3A50 80%, transparent); }
//           .divider-line2 { height: 1px; margin-top: 3px; background: linear-gradient(90deg, transparent, #C9A84C 30%, #1B3A50 70%, transparent); opacity: 0.5; }
//           .title { text-align: center; margin: 16px 0; position: relative; padding: 6px 0; }
//           .title-text { font-weight: 800; letter-spacing: 3px; color: #1B3A50; text-transform: uppercase; font-size: 18px; text-decoration: underline; text-underline-offset: 6px; text-decoration-color: rgba(201,168,76,0.7); position: relative; z-index: 1; }
//           .ref-row { display: flex; justify-content: space-between; margin-bottom: 16px; font-size: 14px; color: #000; font-family: 'Georgia', serif; }
//           .salutation { font-size: 15px; font-weight: 700; margin-bottom: 12px; }
//           .body { margin-bottom: 24px; }
//           .body p { font-size: 14px; line-height: 1.85; text-align: justify; margin-bottom: 10px; }
//           .body p .highlight { font-weight: bold; text-decoration: underline; }
//           .body p .bold { font-weight: bold; }
//           .employee-table { border: 1px solid #bbb; margin-bottom: 20px; border-radius: 0; overflow: hidden; }
//           .table-header { background: linear-gradient(90deg, #1B3A50 0%, #243f55 100%); padding: 6px 16px; border-bottom: 1px solid #bbb; }
//           .table-header-text { font-weight: 700; font-size: 13px; color: #fff; text-transform: uppercase; letter-spacing: 1.5px; }
//           .table-row { display: flex; align-items: baseline; padding: 4px 16px; border-bottom: 1px solid #e0e0e0; }
//           .table-row:last-child { border-bottom: none; }
//           .table-row-even { background: rgba(27,58,80,0.03); }
//           .table-label { width: 190px; font-size: 12px; font-weight: 700; color: #1B3A50; flex-shrink: 0; }
//           .table-value { font-size: 12px; color: #000; }
//           .footer { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; margin-top: 40px; }
//           .footer-left { font-size: 13px; color: #000; }
//           .signature { text-align: center; }
//           .signature-line { width: 200px; border-top: 2px solid #1B3A50; padding-top: 4px; margin: 0 auto; }
//           .signature-title { font-size: 13px; font-weight: 700; color: #000; }
//           .signature-sub { font-size: 11px; color: #555; }
//           @media print {
//             body { background: white !important; }
//             .cert-container { border: 1px solid #000 !important; box-shadow: none !important; }
//           }
//         </style>
//       </head>
//       <body>
//         <div class="cert-container">
//           <div class="accent-bar"></div>
//           <div class="inner-border"></div>
//           <div class="content">
//             <div class="header">
//               <img src="${LOGO_BASE64}" alt="SFS Logo" class="logo" />
//               <div class="school-header">
//                 <div class="society">S.F.S Education Society, Nagpur</div>
//                 <div class="school-name">${schoolName}</div>
//                 <div class="address">Sadar, Nagpur — 440001</div>
//                 <div class="board">Affiliated to Maharashtra State Board of Education, Pune (Nagpur Division)</div>
//               </div>
//             </div>
//             <div class="divider">
//               <div class="divider-line1"></div>
//               <div class="divider-line2"></div>
//             </div>
//             <div class="title">
//               <div class="title-text">Experience Certificate</div>
//             </div>
//             <div class="ref-row">
//               <span>Ref. No.: SFS/EXP/${new Date().getFullYear()}/</span>
//               <span>Date: ${displayDate}</span>
//             </div>
//             <div class="salutation">To Whomsoever It May Concern,</div>
//             <div class="body">
//               <p>
//                 This is to certify that <span class="highlight">${fullName}</span> has been serving
//                 <span class="bold"> ${schoolName}</span>, S.F.S Education Society, Nagpur, in the capacity of
//                 <span class="highlight"> ${designation}</span>
//                 ${joinDate ? ` since <span class="highlight">${dateStr}</span>${duration ? `, a total tenure of <span class="bold">${duration}</span>` : ''}` : ''}.
//               </p>
//               <p>
//                 Throughout ${pos} tenure, <span class="bold">${firstName}</span> has discharged ${pos} duties with sincerity, diligence, and a strong sense of responsibility. ${sub} has maintained a high standard of conduct, worked harmoniously with colleagues and students alike, and contributed positively to the academic and co-curricular life of the institution.
//               </p>
//               <p>
//                 We wish <span class="bold">${firstName}</span> every success in ${pos} future endeavours and recommend ${obj} unreservedly to any institution or organisation seeking a dedicated and capable professional.
//               </p>
//             </div>
//             <div class="employee-table">
//               <div class="table-header"><div class="table-header-text">Employee Details</div></div>
//               <div class="table-row table-row-even">
//                 <span class="table-label">Full Name</span>
//                 <span class="table-value">: ${cert.full_name || "—"}</span>
//               </div>
//               <div class="table-row">
//                 <span class="table-label">Designation</span>
//                 <span class="table-value">: ${designation}</span>
//               </div>
//               <div class="table-row table-row-even">
//                 <span class="table-label">Department / School</span>
//                 <span class="table-value">: ${schoolName}</span>
//               </div>
//               <div class="table-row">
//                 <span class="table-label">Date of Joining</span>
//                 <span class="table-value">: ${joinDate ? fmtDate(joinDate) : "—"}</span>
//               </div>
//               <div class="table-row table-row-even">
//                 <span class="table-label">Date of Leaving</span>
//                 <span class="table-value">: ${leaveDate ? fmtDate(leaveDate) : "—"}</span>
//               </div>
//               <div class="table-row">
//                 <span class="table-label">Employment Type</span>
//                 <span class="table-value">: ${cert.teacher_type ? cert.teacher_type.charAt(0).toUpperCase() + cert.teacher_type.slice(1) : "Regular"}</span>
//               </div>
//               <div class="table-row table-row-even">
//                 <span class="table-label">Qualification</span>
//                 <span class="table-value">: ${cert.qualification || "—"}</span>
//               </div>
//             </div>
//             <div class="footer">
//               <div class="footer-left">
//                 <div>Date: ${displayDate}</div>
//                 <div>Place: Nagpur</div>
//               </div>
//               <div class="signature">
//                 <div class="signature-line"></div>
//                 <div class="signature-title">Principal / Authorised Signatory</div>
//                 <div class="signature-sub">${schoolName}</div>
//                 <div class="signature-sub">S.F.S Education Society, Nagpur</div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </body>
//     </html>
//   `;
// };

// // ─── Main Component ──────────────────────────────────────
// export default function ViewExperienceCertificateScreen({ navigation, route }) {
//   const { certId, print } = route.params || {};
//   const [cert, setCert] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");
//   const [processing, setProcessing] = useState(false);

//   // ─── Fetch Certificate ──────────────────────────────────
//   useEffect(() => {
//     if (!certId) {
//       Alert.alert("Error", "No certificate ID provided.");
//       navigation.goBack();
//       return;
//     }

//     const fetchCertificate = async () => {
//       setLoading(true);
//       try {
//         const url = `${API_URL}/experience-certificates/${certId}`;
//         const response = await fetch(url);
//         if (!response.ok) throw new Error("Failed to fetch");
//         const data = await response.json();
//         setCert(data);
//         setError("");

//         // Auto-print if print param is true
//         if (print) {
//           setTimeout(() => {
//             handlePrint(data);
//           }, 500);
//         }
//       } catch (err) {
//         setError("Failed to load certificate.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchCertificate();
//   }, [certId]);

//   // ─── Print ──────────────────────────────────────────────
//   const handlePrint = async (certData = cert) => {
//     if (!certData) return;
//     setProcessing(true);
//     try {
//       const issuedDate = certData.issued_date
//         ? new Date(certData.issued_date).toLocaleDateString("en-IN", {
//             day: "2-digit",
//             month: "long",
//             year: "numeric",
//           })
//         : getLetterDate();
//       const html = generateCertificateHTML(certData, issuedDate);
//       await Print.printAsync({ html });
//     } catch (error) {
//       Alert.alert("Error", "Failed to print.");
//     } finally {
//       setProcessing(false);
//     }
//   };

//   // ─── Download PDF ──────────────────────────────────────
//   const handleDownloadPDF = async () => {
//     if (!cert) return;
//     setProcessing(true);
//     try {
//       const issuedDate = cert.issued_date
//         ? new Date(cert.issued_date).toLocaleDateString("en-IN", {
//             day: "2-digit",
//             month: "long",
//             year: "numeric",
//           })
//         : getLetterDate();
//       const html = generateCertificateHTML(cert, issuedDate);
//       const { uri } = await Print.printToFileAsync({ html });
//       await Sharing.shareAsync(uri, {
//         mimeType: "application/pdf",
//         dialogTitle: `Experience_Certificate_${cert.full_name.replace(/\s+/g, "_")}`,
//       });
//     } catch (error) {
//       Alert.alert("Error", "Failed to generate PDF.");
//     } finally {
//       setProcessing(false);
//     }
//   };

//   // ─── Render ──────────────────────────────────────────────
//   if (loading) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#5BB8D4" />
//         <Text style={styles.loadingText}>Loading certificate...</Text>
//       </SafeAreaView>
//     );
//   }

//   if (error || !cert) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <Ionicons name="alert-circle-outline" size={48} color="#64748B" />
//         <Text style={styles.errorText}>{error || "Certificate not found."}</Text>
//         <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
//           <Text style={styles.backBtnText}>Go Back</Text>
//         </TouchableOpacity>
//       </SafeAreaView>
//     );
//   }

//   const issuedDate = cert.issued_date
//     ? new Date(cert.issued_date).toLocaleDateString("en-IN", {
//         day: "2-digit",
//         month: "long",
//         year: "numeric",
//       })
//     : getLetterDate();

//   const schoolName = getSchoolName(cert);
//   const designation = cert.designation || getRoleLabel(cert.role);
//   const fullName = (cert.full_name || "").trim().toUpperCase();
//   const joinDate = cert.appointment_date;
//   const leaveDate = cert.leaving_date;
//   const duration = yearsAndMonths(joinDate, leaveDate);
//   const dateStr = fmtDate(joinDate);
//   const { sub, obj, pos } = pronouns(cert.gender);
//   const firstName = (cert.full_name || "").trim().split(" ")[0] || fullName;

//   return (
//     <SafeAreaView style={styles.container}>
//       <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
//         {/* ─── Header ──────────────────────────────────────────── */}
//         <View style={styles.header}>
//           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={26} color="#111827" />
//           </TouchableOpacity>
//           <View style={styles.headerText}>
//             <Text style={styles.headerTitle}>Experience Certificate</Text>
//             <Text style={styles.headerSub}>{cert.full_name}</Text>
//           </View>
//           <View style={styles.headerActions}>
//             <TouchableOpacity style={[styles.actionBtn, styles.printBtn]} onPress={() => handlePrint()} disabled={processing}>
//               <Ionicons name="print" size={18} color="#1B3A50" />
//             </TouchableOpacity>
//             <TouchableOpacity style={[styles.actionBtn, styles.downloadBtn]} onPress={handleDownloadPDF} disabled={processing}>
//               <Ionicons name="download" size={18} color="#fff" />
//             </TouchableOpacity>
//           </View>
//         </View>

//         {/* ─── Certificate Preview ────────────────────────────── */}
//         <View style={styles.certificateWrapper}>
//           <View style={styles.certificate}>
//             {/* Accent bar */}
//             <View style={styles.accentBar} />
//             <View style={styles.innerBorder} />

//             <View style={styles.content}>
//               {/* Header with Logo */}
//               <View style={styles.headerRow}>
//                 <Image
//                   source={require('../../../assets/logo.png')}
//                   style={styles.logoImage}
//                   resizeMode="contain"
//                 />
//                 <View style={styles.headerTextContainer}>
//                   <Text style={styles.society}>S.F.S Education Society, Nagpur</Text>
//                   <Text style={styles.schoolNameText}>{schoolName}</Text>
//                   <Text style={styles.addressText}>Sadar, Nagpur — 440001</Text>
//                   <Text style={styles.boardText}>Affiliated to Maharashtra State Board of Education, Pune (Nagpur Division)</Text>
//                 </View>
//               </View>

//               {/* Divider */}
//               <View style={styles.dividerContainer}>
//                 <View style={styles.dividerLine1} />
//                 <View style={styles.dividerLine2} />
//               </View>

//               {/* Title */}
//               <View style={styles.titleWrapper}>
//                 <Text style={styles.titleText}>Experience Certificate</Text>
//               </View>

//               {/* Ref & Date */}
//               <View style={styles.refRow}>
//                 <Text style={styles.refText}>Ref. No.: SFS/EXP/{new Date().getFullYear()}/</Text>
//                 <Text style={styles.refText}>Date: {issuedDate}</Text>
//               </View>

//               {/* Salutation */}
//               <Text style={styles.salutation}>To Whomsoever It May Concern,</Text>

//               {/* Body */}
//               <View style={styles.body}>
//                 <Text style={styles.bodyText}>
//                   This is to certify that{' '}
//                   <Text style={styles.highlight}>{fullName}</Text> has been serving{' '}
//                   <Text style={styles.boldText}>{schoolName}</Text>, S.F.S Education Society, Nagpur, in the capacity of{' '}
//                   <Text style={styles.highlight}>{designation}</Text>
//                   {joinDate ? (
//                     <> since <Text style={styles.highlight}>{dateStr}</Text>
//                     {duration ? <> , a total tenure of <Text style={styles.boldText}>{duration}</Text></> : null}
//                     </>
//                   ) : null}.
//                 </Text>
//                 <Text style={styles.bodyText}>
//                   Throughout {pos} tenure,{' '}
//                   <Text style={styles.boldText}>{firstName}</Text> has discharged {pos} duties with sincerity, diligence, and a strong sense of responsibility. {sub} has maintained a high standard of conduct, worked harmoniously with colleagues and students alike, and contributed positively to the academic and co-curricular life of the institution.
//                 </Text>
//                 <Text style={styles.bodyText}>
//                   We wish{' '}
//                   <Text style={styles.boldText}>{firstName}</Text> every success in {pos} future endeavours and recommend {obj} unreservedly to any institution or organisation seeking a dedicated and capable professional.
//                 </Text>
//               </View>

//               {/* Employee Details Table */}
//               <View style={styles.table}>
//                 <View style={styles.tableHeader}>
//                   <Text style={styles.tableHeaderText}>Employee Details</Text>
//                 </View>
//                 {[
//                   ["Full Name", cert.full_name || "—"],
//                   ["Designation", designation],
//                   ["Department / School", schoolName],
//                   ["Date of Joining", joinDate ? fmtDate(joinDate) : "—"],
//                   ["Date of Leaving", leaveDate ? fmtDate(leaveDate) : "—"],
//                   ["Employment Type", cert.teacher_type ? cert.teacher_type.charAt(0).toUpperCase() + cert.teacher_type.slice(1) : "Regular"],
//                   ["Qualification", cert.qualification || "—"],
//                 ].map(([label, value], idx) => (
//                   <View key={label} style={[styles.tableRow, idx % 2 === 0 && styles.tableRowEven]}>
//                     <Text style={styles.tableLabel}>{label}</Text>
//                     <Text style={styles.tableValue}>: {value}</Text>
//                   </View>
//                 ))}
//               </View>

//               {/* Footer / Signature */}
//               <View style={styles.footer}>
//                 <View>
//                   <Text style={styles.footerText}>Date: {issuedDate}</Text>
//                   <Text style={styles.footerText}>Place: Nagpur</Text>
//                 </View>
//                 <View style={styles.signature}>
//                   <View style={styles.signatureLine} />
//                   <Text style={styles.signatureTitle}>Principal / Authorised Signatory</Text>
//                   <Text style={styles.signatureSub}>{schoolName}</Text>
//                   <Text style={styles.signatureSub}>S.F.S Education Society, Nagpur</Text>
//                 </View>
//               </View>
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
//     backgroundColor: "#f4f7fb",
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
//   scrollContent: {
//     padding: 16,
//     paddingBottom: 40,
//   },
//   errorText: {
//     fontSize: 16,
//     color: "#64748B",
//     textAlign: "center",
//     marginTop: 12,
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

//   // ─── Header ──────────────────────────────────────────────
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     marginBottom: 16,
//   },
//   backButton: {
//     marginRight: 12,
//     padding: 4,
//   },
//   headerText: {
//     flex: 1,
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   headerSub: {
//     fontSize: 13,
//     color: "#64748B",
//     marginTop: 2,
//   },
//   headerActions: {
//     flexDirection: "row",
//     gap: 8,
//   },
//   actionBtn: {
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 8,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   printBtn: {
//     backgroundColor: "#F1F5F9",
//     borderWidth: 1,
//     borderColor: "#1B3A50",
//   },
//   downloadBtn: {
//     backgroundColor: "#0C1A22",
//   },

//   // ─── Certificate ──────────────────────────────────────────
//   certificateWrapper: {
//     backgroundColor: "#f0f0f0",
//     padding: 8,
//     borderRadius: 8,
//   },
//   certificate: {
//     backgroundColor: "#fff",
//     borderWidth: 1,
//     borderColor: "#000",
//     borderRadius: 0,
//     paddingHorizontal: 16,
//     paddingVertical: 20,
//     position: "relative",
//     overflow: "hidden",
//     minHeight: 600,
//   },
//   accentBar: {
//     position: "absolute",
//     top: 0,
//     left: 0,
//     right: 0,
//     height: 4,
//     backgroundColor: "#1B3A50",
//   },
//   innerBorder: {
//     position: "absolute",
//     top: 8,
//     left: 6,
//     right: 6,
//     bottom: 6,
//     borderWidth: 1,
//     borderColor: "rgba(201,168,76,0.35)",
//   },
//   content: {
//     position: "relative",
//     zIndex: 1,
//   },

//   // ─── Header Row ──────────────────────────────────────────
//   headerRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 12,
//     gap: 10,
//   },
//   logoImage: {
//     width: 56,
//     height: 56,
//     borderRadius: 28,
//     borderWidth: 2,
//     borderColor: "rgba(201,168,76,0.4)",
//   },
//   headerTextContainer: {
//     flex: 1,
//   },
//   society: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#1B3A50",
//     letterSpacing: 0.5,
//   },
//   schoolNameText: {
//     fontSize: 16,
//     fontWeight: "800",
//     color: "#000",
//   },
//   addressText: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#000",
//   },
//   boardText: {
//     fontSize: 9,
//     fontWeight: "700",
//     color: "#555",
//   },

//   // ─── Divider ──────────────────────────────────────────────
//   dividerContainer: {
//     marginVertical: 8,
//   },
//   dividerLine1: {
//     height: 2,
//     backgroundColor: "#1B3A50",
//   },
//   dividerLine2: {
//     height: 1,
//     marginTop: 2,
//     backgroundColor: "rgba(201,168,76,0.5)",
//   },

//   // ─── Title ────────────────────────────────────────────────
//   titleWrapper: {
//     marginVertical: 10,
//     alignItems: "center",
//   },
//   titleText: {
//     fontSize: 16,
//     fontWeight: "800",
//     color: "#1B3A50",
//     textTransform: "uppercase",
//     textDecorationLine: "underline",
//     letterSpacing: 2,
//   },

//   // ─── Ref Row ──────────────────────────────────────────────
//   refRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginBottom: 8,
//     flexWrap: "wrap",
//   },
//   refText: {
//     fontSize: 11,
//     color: "#000",
//   },

//   // ─── Salutation ────────────────────────────────────────────
//   salutation: {
//     fontSize: 13,
//     fontWeight: "700",
//     marginBottom: 6,
//   },

//   // ─── Body ──────────────────────────────────────────────────
//   body: {
//     marginBottom: 12,
//   },
//   bodyText: {
//     fontSize: 12,
//     color: "#000",
//     lineHeight: 20,
//     textAlign: "justify",
//     marginBottom: 6,
//   },
//   highlight: {
//     fontWeight: "bold",
//     textDecorationLine: "underline",
//   },
//   boldText: {
//     fontWeight: "bold",
//   },

//   // ─── Table ──────────────────────────────────────────────────
//   table: {
//     borderWidth: 1,
//     borderColor: "#bbb",
//     marginBottom: 12,
//   },
//   tableHeader: {
//     backgroundColor: "#1B3A50",
//     paddingVertical: 4,
//     paddingHorizontal: 12,
//   },
//   tableHeaderText: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: 12,
//     textTransform: "uppercase",
//     letterSpacing: 1,
//   },
//   tableRow: {
//     flexDirection: "row",
//     alignItems: "baseline",
//     paddingHorizontal: 12,
//     paddingVertical: 3,
//     borderBottomWidth: 1,
//     borderBottomColor: "#e0e0e0",
//   },
//   tableRowEven: {
//     backgroundColor: "rgba(27,58,80,0.03)",
//   },
//   tableLabel: {
//     width: 110,
//     fontSize: 11,
//     fontWeight: "700",
//     color: "#1B3A50",
//     flexShrink: 0,
//   },
//   tableValue: {
//     fontSize: 11,
//     color: "#000",
//   },

//   // ─── Footer ──────────────────────────────────────────────────
//   footer: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-end",
//     marginTop: 12,
//     flexWrap: "wrap",
//   },
//   footerText: {
//     fontSize: 11,
//     color: "#000",
//   },
//   signature: {
//     alignItems: "center",
//   },
//   signatureLine: {
//     width: 120,
//     borderTopWidth: 2,
//     borderTopColor: "#1B3A50",
//     paddingTop: 2,
//     marginBottom: 2,
//   },
//   signatureTitle: {
//     fontSize: 11,
//     fontWeight: "700",
//     color: "#000",
//   },
//   signatureSub: {
//     fontSize: 9,
//     color: "#555",
//   },
// });


// ===============


import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

// ─── Constants ──────────────────────────────────────────────
const SCHOOL_NAMES = {
  1: "SFS Pre-Primary School",
  2: "SFS Primary School",
  3: "SFS Middle & High School",
  4: "SFS Junior College",
};

const ROLE_LABELS = {
  TEACHER: "Teacher",
  CLERK: "Clerk",
  ACCOUNTANT: "Accountant",
  LIBRARIAN: "Librarian",
  LAB_ASSISTANT: "Lab Assistant",
  OFFICE_ADMIN: "Office Administrator",
  HEAD_MASTER: "Head Master",
  HEAD_MINISTER: "Head Minister",
  VICE_PRINCIPAL: "Vice Principal",
  SUPERVISOR: "Supervisor",
  GUARD: "Security Guard",
  PEON: "Peon",
  ADMIN: "Principal",
};

// ─── Helpers ──────────────────────────────────────────────
const fmtDate = (dt) => {
  if (!dt) return "—";
  return new Date(dt).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const getRoleLabel = (role) => ROLE_LABELS[role] || role || "Staff Member";

const getSchoolName = (cert) => {
  if (cert.school_name) return cert.school_name;
  const sid = cert.school_id;
  if (!sid) return "St. Francis De Sales High School";
  return SCHOOL_NAMES[sid] || "St. Francis De Sales High School";
};

const yearsAndMonths = (startDate, endDate) => {
  if (!startDate) return null;
  const start = new Date(startDate);
  const end = endDate ? new Date(endDate) : new Date();
  let years = end.getFullYear() - start.getFullYear();
  let months = end.getMonth() - start.getMonth();
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  if (years === 0 && months === 0) return "less than a month";
  const parts = [];
  if (years > 0) parts.push(`${years} year${years > 1 ? "s" : ""}`);
  if (months > 0) parts.push(`${months} month${months > 1 ? "s" : ""}`);
  return parts.join(" and ");
};

const pronouns = (gender) => {
  if (gender === "Female") return { sub: "She", obj: "her", pos: "her" };
  if (gender === "Male") return { sub: "He", obj: "him", pos: "his" };
  return { sub: "They", obj: "them", pos: "their" };
};

const getLetterDate = () => {
  return new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

// ─── Generate Certificate HTML with Logo & Watermark ──────
const generateCertificateHTML = (cert, issuedDate, logoBase64) => {
  const fullName = (cert.full_name || "").trim().toUpperCase();
  const firstName = (cert.full_name || "").trim().split(" ")[0] || fullName;
  const designation = cert.designation || getRoleLabel(cert.role);
  const schoolName = getSchoolName(cert);
  const joinDate = cert.appointment_date;
  const leaveDate = cert.leaving_date;
  const duration = yearsAndMonths(joinDate, leaveDate);
  const dateStr = fmtDate(joinDate);
  const { sub, obj, pos } = pronouns(cert.gender);
  const displayDate = issuedDate || getLetterDate();

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Experience Certificate</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Georgia', 'Times New Roman', serif; margin: 0; padding: 0; background: #fff; }
          .cert-container { max-width: 794px; margin: 0 auto; padding: 20px 40px; border: 1px solid #000; background: #fff; position: relative; overflow: hidden; }
          .accent-bar { position: absolute; top: 0; left: 0; right: 0; height: 6px; background: linear-gradient(90deg, #1B3A50 0%, #C9A84C 50%, #1B3A50 100%); z-index: 2; }
          .inner-border { position: absolute; top: 14px; left: 10px; right: 10px; bottom: 10px; border: 1px solid rgba(201,168,76,0.35); pointer-events: none; z-index: 0; }
          .watermark { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 380px; height: 380px; border-radius: 50%; opacity: 0.05; pointer-events: none; z-index: 0; object-fit: contain; }
          .content { position: relative; z-index: 1; margin-top: 6px; }
          .header { position: relative; display: flex; flex-direction: row; align-items: center; justify-content: center; min-height: 90px; margin-bottom: 20px; }
          .logo { position: absolute; left: 0; top: 50%; transform: translateY(-50%); width: 80px; height: 80px; border-radius: 50%; object-fit: cover; border: 2px solid rgba(201,168,76,0.5); background: #fff; }
          .school-header { text-align: center; width: 100%; padding-left: 90px; }
          .society { font-size: 14px; font-weight: 700; letter-spacing: 0.02em; color: #1B3A50; }
          .school-name { font-size: 22px; font-weight: 800; font-family: 'Georgia', serif; color: #000; }
          .address { font-size: 12px; font-weight: 700; color: #000; }
          .board { font-size: 11px; font-weight: 700; color: #555; }
          .divider { margin: 12px 0; text-align: center; }
          .divider-line1 { height: 2px; background: linear-gradient(90deg, transparent, #1B3A50 20%, #C9A84C 50%, #1B3A50 80%, transparent); }
          .divider-line2 { height: 1px; margin-top: 3px; background: linear-gradient(90deg, transparent, #C9A84C 30%, #1B3A50 70%, transparent); opacity: 0.5; }
          .title { text-align: center; margin: 16px 0; position: relative; padding: 6px 0; }
          .title-text { font-weight: 800; letter-spacing: 3px; color: #1B3A50; text-transform: uppercase; font-size: 18px; text-decoration: underline; text-underline-offset: 6px; text-decoration-color: rgba(201,168,76,0.7); position: relative; z-index: 1; }
          .ref-row { display: flex; justify-content: space-between; margin-bottom: 16px; font-size: 14px; color: #000; font-family: 'Georgia', serif; }
          .salutation { font-size: 15px; font-weight: 700; margin-bottom: 12px; }
          .body { margin-bottom: 24px; }
          .body p { font-size: 14px; line-height: 1.85; text-align: justify; margin-bottom: 10px; }
          .body p .highlight { font-weight: bold; text-decoration: underline; }
          .body p .bold { font-weight: bold; }
          .employee-table { border: 1px solid #bbb; margin-bottom: 20px; border-radius: 0; overflow: hidden; }
          .table-header { background: linear-gradient(90deg, #1B3A50 0%, #243f55 100%); padding: 6px 16px; border-bottom: 1px solid #bbb; }
          .table-header-text { font-weight: 700; font-size: 13px; color: #fff; text-transform: uppercase; letter-spacing: 1.5px; }
          .table-row { display: flex; align-items: baseline; padding: 4px 16px; border-bottom: 1px solid #e0e0e0; }
          .table-row:last-child { border-bottom: none; }
          .table-row-even { background: rgba(27,58,80,0.03); }
          .table-label { width: 190px; font-size: 12px; font-weight: 700; color: #1B3A50; flex-shrink: 0; }
          .table-value { font-size: 12px; color: #000; }
          .footer { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; margin-top: 40px; }
          .footer-left { font-size: 13px; color: #000; }
          .signature { text-align: center; }
          .signature-line { width: 200px; border-top: 2px solid #1B3A50; padding-top: 4px; margin: 0 auto; }
          .signature-title { font-size: 13px; font-weight: 700; color: #000; }
          .signature-sub { font-size: 11px; color: #555; }
          @media print {
            body { background: white !important; }
            .cert-container { border: 1px solid #000 !important; box-shadow: none !important; }
          }
        </style>
      </head>
      <body>
        <div class="cert-container">
          <div class="accent-bar"></div>
          <div class="inner-border"></div>
          
          ${logoBase64 ? `<img src="${logoBase64}" alt="Watermark" class="watermark" />` : ''}
          
          <div class="content">
            <div class="header">
              ${logoBase64 ? `<img src="${logoBase64}" alt="SFS Logo" class="logo" />` : ''}
              <div class="school-header">
                <div class="society">S.F.S Education Society, Nagpur</div>
                <div class="school-name">${schoolName}</div>
                <div class="address">Sadar, Nagpur — 440001</div>
                <div class="board">Affiliated to Maharashtra State Board of Education, Pune (Nagpur Division)</div>
              </div>
            </div>
            <div class="divider">
              <div class="divider-line1"></div>
              <div class="divider-line2"></div>
            </div>
            <div class="title">
              <div class="title-text">Experience Certificate</div>
            </div>
            <div class="ref-row">
              <span>Ref. No.: SFS/EXP/${new Date().getFullYear()}/</span>
              <span>Date: ${displayDate}</span>
            </div>
            <div class="salutation">To Whomsoever It May Concern,</div>
            <div class="body">
              <p>
                This is to certify that <span class="highlight">${fullName}</span> has been serving
                <span class="bold"> ${schoolName}</span>, S.F.S Education Society, Nagpur, in the capacity of
                <span class="highlight"> ${designation}</span>
                ${joinDate ? ` since <span class="highlight">${dateStr}</span>${duration ? `, a total tenure of <span class="bold">${duration}</span>` : ''}` : ''}.
              </p>
              <p>
                Throughout ${pos} tenure, <span class="bold">${firstName}</span> has discharged ${pos} duties with sincerity, diligence, and a strong sense of responsibility. ${sub} has maintained a high standard of conduct, worked harmoniously with colleagues and students alike, and contributed positively to the academic and co-curricular life of the institution.
              </p>
              <p>
                We wish <span class="bold">${firstName}</span> every success in ${pos} future endeavours and recommend ${obj} unreservedly to any institution or organisation seeking a dedicated and capable professional.
              </p>
            </div>
            <div class="employee-table">
              <div class="table-header"><div class="table-header-text">Employee Details</div></div>
              <div class="table-row table-row-even">
                <span class="table-label">Full Name</span>
                <span class="table-value">: ${cert.full_name || "—"}</span>
              </div>
              <div class="table-row">
                <span class="table-label">Designation</span>
                <span class="table-value">: ${designation}</span>
              </div>
              <div class="table-row table-row-even">
                <span class="table-label">Department / School</span>
                <span class="table-value">: ${schoolName}</span>
              </div>
              <div class="table-row">
                <span class="table-label">Date of Joining</span>
                <span class="table-value">: ${joinDate ? fmtDate(joinDate) : "—"}</span>
              </div>
              <div class="table-row table-row-even">
                <span class="table-label">Date of Leaving</span>
                <span class="table-value">: ${leaveDate ? fmtDate(leaveDate) : "—"}</span>
              </div>
              <div class="table-row">
                <span class="table-label">Employment Type</span>
                <span class="table-value">: ${cert.teacher_type ? cert.teacher_type.charAt(0).toUpperCase() + cert.teacher_type.slice(1) : "Regular"}</span>
              </div>
              <div class="table-row table-row-even">
                <span class="table-label">Qualification</span>
                <span class="table-value">: ${cert.qualification || "—"}</span>
              </div>
            </div>
            <div class="footer">
              <div class="footer-left">
                <div>Date: ${displayDate}</div>
                <div>Place: Nagpur</div>
              </div>
              <div class="signature">
                <div class="signature-line"></div>
                <div class="signature-title">Principal / Authorised Signatory</div>
                <div class="signature-sub">${schoolName}</div>
                <div class="signature-sub">S.F.S Education Society, Nagpur</div>
              </div>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
};

// ─── Main Component ──────────────────────────────────────
export default function ViewExperienceCertificateScreen({ navigation, route }) {
  const { certId, print } = route.params || {};
  const [cert, setCert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);
  const [logoBase64, setLogoBase64] = useState(null);

  // ─── Load Logo for PDF and Preview ─────────────────────────
  useEffect(() => {
    const loadLogo = async () => {
      try {
        const logoModule = require('../../../assets/logo.png');
        const asset = Image.resolveAssetSource(logoModule);
        const response = await fetch(asset.uri);
        const blob = await response.blob();
        const reader = new FileReader();
        reader.onload = () => {
          setLogoBase64(reader.result);
        };
        reader.readAsDataURL(blob);
      } catch (error) {
        console.warn("Failed to load logo into base64:", error);
      }
    };
    loadLogo();
  }, []);

  // ─── Fetch Certificate ──────────────────────────────────
  useEffect(() => {
    if (!certId) {
      Alert.alert("Error", "No certificate ID provided.");
      navigation.goBack();
      return;
    }

    const fetchCertificate = async () => {
      setLoading(true);
      try {
        const url = `${API_URL}/experience-certificates/${certId}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error("Failed to fetch");
        const data = await response.json();
        setCert(data);
        setError("");

        // Auto-print if print param is true
        if (print) {
          setTimeout(() => {
            handlePrint(data);
          }, 500);
        }
      } catch (err) {
        setError("Failed to load certificate.");
      } finally {
        setLoading(false);
      }
    };

    fetchCertificate();
  }, [certId]);

  // ─── Print ──────────────────────────────────────────────
  const handlePrint = async (certData = cert) => {
    if (!certData) return;
    setProcessing(true);
    try {
      const issuedDate = certData.issued_date
        ? new Date(certData.issued_date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          })
        : getLetterDate();
      const html = generateCertificateHTML(certData, issuedDate, logoBase64);
      await Print.printAsync({ html });
    } catch (error) {
      Alert.alert("Error", "Failed to print.");
    } finally {
      setProcessing(false);
    }
  };

  // ─── Download PDF ──────────────────────────────────────
  const handleDownloadPDF = async () => {
    if (!cert) return;
    setProcessing(true);
    try {
      const issuedDate = cert.issued_date
        ? new Date(cert.issued_date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "long",
            year: "numeric",
          })
        : getLetterDate();
      const html = generateCertificateHTML(cert, issuedDate, logoBase64);
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: `Experience_Certificate_${cert.full_name.replace(/\s+/g, "_")}`,
      });
    } catch (error) {
      Alert.alert("Error", "Failed to generate PDF.");
    } finally {
      setProcessing(false);
    }
  };

  // ─── Render ──────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#5BB8D4" />
        <Text style={styles.loadingText}>Loading certificate...</Text>
      </SafeAreaView>
    );
  }

  if (error || !cert) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <Ionicons name="alert-circle-outline" size={48} color="#64748B" />
        <Text style={styles.errorText}>{error || "Certificate not found."}</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const issuedDate = cert.issued_date
    ? new Date(cert.issued_date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      })
    : getLetterDate();

  const schoolName = getSchoolName(cert);
  const designation = cert.designation || getRoleLabel(cert.role);
  const fullName = (cert.full_name || "").trim().toUpperCase();
  const joinDate = cert.appointment_date;
  const leaveDate = cert.leaving_date;
  const duration = yearsAndMonths(joinDate, leaveDate);
  const dateStr = fmtDate(joinDate);
  const { sub, obj, pos } = pronouns(cert.gender);
  const firstName = (cert.full_name || "").trim().split(" ")[0] || fullName;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* ─── Header ──────────────────────────────────────────── */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>Experience Certificate</Text>
            <Text style={styles.headerSub}>{cert.full_name}</Text>
          </View>
          <View style={styles.headerActions}>
            <TouchableOpacity style={[styles.actionBtn, styles.printBtn]} onPress={() => handlePrint()} disabled={processing}>
              <Ionicons name="print" size={18} color="#1B3A50" />
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, styles.downloadBtn]} onPress={handleDownloadPDF} disabled={processing}>
              <Ionicons name="download" size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>

        {/* ─── Certificate Preview ────────────────────────────── */}
        <View style={styles.certificateWrapper}>
          <View style={styles.certificate}>
            {/* Accent bar */}
            <View style={styles.accentBar} />
            <View style={styles.innerBorder} />

            {/* Background Watermark for App Preview */}
            <Image
              source={require('../../../assets/logo.png')}
              style={styles.watermarkLogo}
              blurRadius={2}
            />

            <View style={styles.content}>
              {/* Header with Logo */}
              <View style={styles.headerRow}>
                <Image
                  source={require('../../../assets/logo.png')}
                  style={styles.logoImage}
                  resizeMode="contain"
                />
                <View style={styles.headerTextContainer}>
                  <Text style={styles.society}>S.F.S Education Society, Nagpur</Text>
                  <Text style={styles.schoolNameText}>{schoolName}</Text>
                  <Text style={styles.addressText}>Sadar, Nagpur — 440001</Text>
                  <Text style={styles.boardText}>Affiliated to Maharashtra State Board of Education, Pune (Nagpur Division)</Text>
                </View>
              </View>

              {/* Divider */}
              <View style={styles.dividerContainer}>
                <View style={styles.dividerLine1} />
                <View style={styles.dividerLine2} />
              </View>

              {/* Title */}
              <View style={styles.titleWrapper}>
                <Text style={styles.titleText}>Experience Certificate</Text>
              </View>

              {/* Ref & Date */}
              <View style={styles.refRow}>
                <Text style={styles.refText}>Ref. No.: SFS/EXP/{new Date().getFullYear()}/</Text>
                <Text style={styles.refText}>Date: {issuedDate}</Text>
              </View>

              {/* Salutation */}
              <Text style={styles.salutation}>To Whomsoever It May Concern,</Text>

              {/* Body */}
              <View style={styles.body}>
                <Text style={styles.bodyText}>
                  This is to certify that{' '}
                  <Text style={styles.highlight}>{fullName}</Text> has been serving{' '}
                  <Text style={styles.boldText}>{schoolName}</Text>, S.F.S Education Society, Nagpur, in the capacity of{' '}
                  <Text style={styles.highlight}>{designation}</Text>
                  {joinDate ? (
                    <> since <Text style={styles.highlight}>{dateStr}</Text>
                    {duration ? <> , a total tenure of <Text style={styles.boldText}>{duration}</Text></> : null}
                    </>
                  ) : null}.
                </Text>
                <Text style={styles.bodyText}>
                  Throughout {pos} tenure,{' '}
                  <Text style={styles.boldText}>{firstName}</Text> has discharged {pos} duties with sincerity, diligence, and a strong sense of responsibility. {sub} has maintained a high standard of conduct, worked harmoniously with colleagues and students alike, and contributed positively to the academic and co-curricular life of the institution.
                </Text>
                <Text style={styles.bodyText}>
                  We wish{' '}
                  <Text style={styles.boldText}>{firstName}</Text> every success in {pos} future endeavours and recommend {obj} unreservedly to any institution or organisation seeking a dedicated and capable professional.
                </Text>
              </View>

              {/* Employee Details Table */}
              <View style={styles.table}>
                <View style={styles.tableHeader}>
                  <Text style={styles.tableHeaderText}>EMPLOYEE DETAILS</Text>
                </View>
                {[
                  ["Full Name", cert.full_name || "—"],
                  ["Designation", designation],
                  ["Department / School", schoolName],
                  ["Date of Joining", joinDate ? fmtDate(joinDate) : "—"],
                  ["Date of Leaving", leaveDate ? fmtDate(leaveDate) : "—"], // Added Missing Field
                  ["Employment Type", cert.teacher_type ? cert.teacher_type.charAt(0).toUpperCase() + cert.teacher_type.slice(1) : "Regular"],
                  ["Qualification", cert.qualification || "—"],
                ].map(([label, value], idx) => (
                  <View key={label} style={[styles.tableRow, idx % 2 === 0 && styles.tableRowEven]}>
                    <Text style={styles.tableLabel}>{label}</Text>
                    <Text style={styles.tableValue}>: {value}</Text>
                  </View>
                ))}
              </View>

              {/* Footer / Signature */}
              <View style={styles.footer}>
                <View>
                  <Text style={styles.footerText}>Date: {issuedDate}</Text>
                  <Text style={styles.footerText}>Place: Nagpur</Text>
                </View>
                <View style={styles.signature}>
                  <View style={styles.signatureLine} />
                  <Text style={styles.signatureTitle}>Principal / Authorised Signatory</Text>
                  <Text style={styles.signatureSub}>{schoolName}</Text>
                  <Text style={styles.signatureSub}>S.F.S Education Society, Nagpur</Text>
                </View>
              </View>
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
    backgroundColor: "#f4f7fb",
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
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  errorText: {
    fontSize: 16,
    color: "#64748B",
    textAlign: "center",
    marginTop: 12,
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

  // ─── Header ──────────────────────────────────────────────
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  headerText: {
    flex: 1,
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
  headerActions: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  printBtn: {
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#1B3A50",
  },
  downloadBtn: {
    backgroundColor: "#0C1A22",
  },

  // ─── Certificate ──────────────────────────────────────────
  certificateWrapper: {
    backgroundColor: "#f0f0f0",
    padding: 8,
    borderRadius: 8,
  },
  certificate: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#000",
    borderRadius: 0,
    paddingHorizontal: 16,
    paddingVertical: 20,
    position: "relative",
    overflow: "hidden",
    minHeight: 600,
  },
  accentBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: "#1B3A50",
  },
  innerBorder: {
    position: "absolute",
    top: 8,
    left: 6,
    right: 6,
    bottom: 6,
    borderWidth: 1,
    borderColor: "rgba(201,168,76,0.35)",
  },
  watermarkLogo: {
    position: 'absolute',
    top: '40%',
    left: '50%',
    width: 250,
    height: 250,
    marginLeft: -125,
    marginTop: -125,
    opacity: 0.07,
    resizeMode: 'contain',
    zIndex: 0,
  },
  content: {
    position: "relative",
    zIndex: 1,
  },

  // ─── Header Row ──────────────────────────────────────────
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 10,
  },
  logoImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: "rgba(201,168,76,0.4)",
  },
  headerTextContainer: {
    flex: 1,
  },
  society: {
    fontSize: 10,
    fontWeight: "700",
    color: "#1B3A50",
    letterSpacing: 0.5,
  },
  schoolNameText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#000",
  },
  addressText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#000",
  },
  boardText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#555",
  },

  // ─── Divider ──────────────────────────────────────────────
  dividerContainer: {
    marginVertical: 8,
  },
  dividerLine1: {
    height: 2,
    backgroundColor: "#1B3A50",
  },
  dividerLine2: {
    height: 1,
    marginTop: 2,
    backgroundColor: "rgba(201,168,76,0.5)",
  },

  // ─── Title ────────────────────────────────────────────────
  titleWrapper: {
    marginVertical: 10,
    alignItems: "center",
  },
  titleText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#1B3A50",
    textTransform: "uppercase",
    textDecorationLine: "underline",
    letterSpacing: 2,
  },

  // ─── Ref Row ──────────────────────────────────────────────
  refRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
    flexWrap: "wrap",
  },
  refText: {
    fontSize: 11,
    color: "#000",
  },

  // ─── Salutation ────────────────────────────────────────────
  salutation: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 6,
  },

  // ─── Body ──────────────────────────────────────────────────
  body: {
    marginBottom: 12,
  },
  bodyText: {
    fontSize: 12,
    color: "#000",
    lineHeight: 20,
    textAlign: "justify",
    marginBottom: 6,
  },
  highlight: {
    fontWeight: "bold",
    textDecorationLine: "underline",
  },
  boldText: {
    fontWeight: "bold",
  },

  // ─── Table ──────────────────────────────────────────────────
  table: {
    borderWidth: 1,
    borderColor: "#bbb",
    marginBottom: 12,
  },
  tableHeader: {
    backgroundColor: "#243f55",
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  tableHeaderText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  tableRow: {
    flexDirection: "row",
    alignItems: "baseline",
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  tableRowEven: {
    backgroundColor: "rgba(27,58,80,0.03)",
  },
  tableLabel: {
    width: 110,
    fontSize: 11,
    fontWeight: "700",
    color: "#1B3A50",
    flexShrink: 0,
  },
  tableValue: {
    fontSize: 11,
    color: "#000",
  },

  // ─── Footer ──────────────────────────────────────────────────
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 12,
    flexWrap: "wrap",
  },
  footerText: {
    fontSize: 11,
    color: "#000",
  },
  signature: {
    alignItems: "center",
  },
  signatureLine: {
    width: 120,
    borderTopWidth: 2,
    borderTopColor: "#1B3A50",
    paddingTop: 2,
    marginBottom: 2,
  },
  signatureTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: "#000",
  },
  signatureSub: {
    fontSize: 9,
    color: "#555",
  },
});