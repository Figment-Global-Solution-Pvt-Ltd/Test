// // screens/documents/ViewBonafideCertificateScreen.js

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

// const formatDateLong = (dateStr) => {
//   if (!dateStr) return "";
//   const d = new Date(dateStr);
//   return d.toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// };

// // ─── Main Component ────────────────────────────────────────
// export default function ViewBonafideCertificateScreen({ navigation, route }) {
//   // Get ID from route params
//   const id = route?.params?.id || route?.params?.documentId || null;
//   const certificateId = id || 8;

//   console.log("Bonafide Certificate ID:", certificateId);

//   const [loading, setLoading] = useState(true);
//   const [data, setData] = useState(null);
//   const [printLoading, setPrintLoading] = useState(false);
//   const [hasPermission, setHasPermission] = useState(true);

//   // ─── Fetch Data ──────────────────────────────────────────
//   useEffect(() => {
//     if (!certificateId) {
//       Alert.alert("Error", "No certificate ID provided.");
//       navigation.goBack();
//       return;
//     }

//     const fetchCertificate = async () => {
//       setLoading(true);
//       try {
//         const url = `${API_URL}/documents/bonafide/${certificateId}`;
//         console.log("Fetching from URL:", url);
        
//         const response = await fetch(url);
//         if (!response.ok) {
//           const errorText = await response.text();
//           console.error("API Error:", response.status, errorText);
//           throw new Error(`Failed to fetch: ${response.status}`);
//         }
        
//         const json = await response.json();
//         console.log("Bonafide data received:", json);
//         setData(json);
//       } catch (error) {
//         console.error("Fetch error:", error);
//         Alert.alert("Error", "Failed to load certificate. Please try again.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchCertificate();
//   }, [certificateId]);

//   // ─── Print / Share ──────────────────────────────────────
//   const handlePrint = async () => {
//     if (!data) return;
//     setPrintLoading(true);
//     try {
//       const html = generateCertificateHTML(data);
//       const { uri } = await Print.printToFileAsync({ html });
//       await Sharing.shareAsync(uri, {
//         mimeType: "application/pdf",
//         dialogTitle: "Bonafide Certificate",
//       });
//     } catch (error) {
//       console.error("Print error:", error);
//       Alert.alert("Error", "Failed to generate PDF.");
//     } finally {
//       setPrintLoading(false);
//     }
//   };

//   // ─── HTML Generator ─────────────────────────────────────
//   const generateCertificateHTML = (d) => {
//     const fmtDate = (dt) => (dt ? new Date(dt).toLocaleDateString("en-IN") : "");
//     const studentName = `${d.first_name || ""} ${d.last_name || ""}`.toUpperCase().trim();
//     const isFemale = (d.gender || "").toLowerCase() === "female";
//     const relationLabel = isFemale ? "D/O" : "S/O";
//     const hisHer = isFemale ? "Her" : "His";
//     const hisHerLower = isFemale ? "her" : "his";
//     const heShe = isFemale ? "She" : "He";
//     const sessionToDate = (d.current_session_start_year && d.current_session_end_year)
//       ? `${d.current_session_start_year}/${d.current_session_end_year.toString().slice(-2)}`
//       : d.current_session_end_year 
//         ? `31/3/${d.current_session_end_year}` 
//         : fmtDate(d.date);
//     const classAndSection = d.section_name
//       ? `${d.student_class || "—"} - ${d.section_name}`
//       : (d.student_class || "—");

//     return `
//       <!DOCTYPE html>
//       <html>
//         <head>
//           <meta charset="UTF-8" />
//           <meta name="viewport" content="width=device-width, initial-scale=1.0" />
//           <title>Bonafide Certificate</title>
//           <style>
//             * { margin: 0; padding: 0; box-sizing: border-box; }
//             body {
//               font-family: 'Georgia', 'Times New Roman', serif;
//               background: #fff;
//               padding: 8mm;
//               display: flex;
//               justify-content: center;
//             }
//             .container {
//               max-width: 780px;
//               width: 100%;
//               background: #fff;
//               border: 1px solid #000;
//               padding: 10mm 12mm;
//               position: relative;
//             }
//             .content { position: relative; z-index: 1; }

//             /* Header */
//             .header {
//               position: relative;
//               display: flex;
//               flex-direction: row;
//               align-items: center;
//               justify-content: center;
//               margin-bottom: 12px;
//               min-height: 80px;
//             }
//             .header .logo {
//               position: absolute;
//               left: 0;
//               width: 70px;
//               height: 70px;
//               border-radius: 50%;
//               object-fit: cover;
//             }
//             .header .school-info {
//               text-align: center;
//               padding: 0 80px;
//               width: 100%;
//             }
//             .header .school-name {
//               font-size: 20px;
//               font-weight: bold;
//               color: #000;
//               font-family: 'Georgia', serif;
//               letter-spacing: 0.5px;
//               line-height: 1.2;
//             }
//             .header .school-address {
//               font-size: 18px;
//               font-weight: bold;
//               color: #000;
//               font-family: 'Georgia', serif;
//               margin-top: 4px;
//             }

//             /* Title */
//             .cert-title {
//               font-size: 16px;
//               font-weight: bold;
//               text-align: center;
//               letter-spacing: 1px;
//               margin: 12px 0 20px 0;
//               color: #000;
//               text-transform: uppercase;
//               font-family: 'Georgia', serif;
//             }

//             /* Body */
//             .body-text {
//               font-size: 15px;
//               line-height: 1.6;
//               color: #000;
//               font-family: 'Georgia', serif;
//               text-align: justify;
//             }
//             .body-text .underline {
//               text-decoration: underline;
//               font-weight: bold;
//             }

//             /* Footer */
//             .footer {
//               display: flex;
//               justify-content: space-between;
//               align-items: flex-end;
//               margin-top: 36px;
//             }
//             .footer .date-section {
//               margin-bottom: 8px;
//             }
//             .footer .date-section .date-row {
//               display: flex;
//               align-items: baseline;
//             }
//             .footer .date-section .date-label {
//               width: 65px;
//               flex-shrink: 0;
//               font-size: 15px;
//               font-family: 'Georgia', serif;
//               color: #000;
//             }
//             .footer .date-section .date-value {
//               font-size: 15px;
//               font-family: 'Georgia', serif;
//               color: #000;
//             }
//             .footer .signature {
//               text-align: center;
//             }
//             .footer .signature .divider {
//               width: 200px;
//               border-top: 1px solid #000;
//               margin: 0 auto 4px auto;
//             }
//             .footer .signature .label {
//               font-size: 12px;
//               color: #000;
//               font-family: 'Georgia', serif;
//               letter-spacing: 1px;
//             }

//             @media (max-width: 600px) {
//               body { padding: 4mm; }
//               .container { padding: 6mm 8mm; }
//               .header .logo { width: 50px; height: 50px; }
//               .header .school-info { padding: 0 60px; }
//               .header .school-name { font-size: 16px; }
//               .header .school-address { font-size: 14px; }
//               .cert-title { font-size: 14px; }
//               .body-text { font-size: 13px; }
//               .footer .signature .divider { width: 120px; }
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
//               <!-- Header -->
//               <div class="header">
//                 <img src="/assets/logo.png" alt="School Logo" class="logo" />
//                 <div class="school-info">
//                   <div class="school-name">${d.school_name || "St. Francis De Sales Middle & High School"}</div>
//                   <div class="school-address">Sadar, Nagpur</div>
//                 </div>
//               </div>

//               <!-- Title -->
//               <div class="cert-title">BONAFIDE / BIRTH CERTIFICATE</div>

//               <!-- Body -->
//               <div class="body-text">
//                 This is to certify that 
//                 <span class="underline">${studentName}</span> 
//                 ${relationLabel} 
//                 <span class="underline">${d.father_name || "—"}</span> 
//                 is our bonafide student of this school from 
//                 <span class="underline">${fmtDate(d.admission_date)}</span> 
//                 to 
//                 <span class="underline">${sessionToDate}</span>
//                 . ${hisHer} date of birth according to the school register is 
//                 <span class="underline">${fmtDate(d.date_of_birth)}</span>
//                 . According to our school record ${hisHerLower} admission no is 
//                 <span class="underline">${d.admission_number}</span> 
//                 and caste is 
//                 <span class="underline">${d.caste || "—"}</span>
//                 . ${heShe} is studying in class 
//                 <span class="underline">${classAndSection}</span>.
//               </div>

//               <!-- Footer -->
//               <div class="footer">
//                 <div class="date-section">
//                   <div class="date-row">
//                     <span class="date-label">Dated:</span>
//                     <span class="date-value">${fmtDate(d.date)}</span>
//                   </div>
//                 </div>
//                 <div class="signature">
//                   <div class="divider"></div>
//                   <div class="label">Principal / Authorized Signatory</div>
//                 </div>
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
//   const studentName = `${data.first_name || ""} ${data.last_name || ""}`.toUpperCase().trim();
//   const isFemale = (data.gender || "").toLowerCase() === "female";
//   const relationLabel = isFemale ? "D/O" : "S/O";
//   const hisHer = isFemale ? "Her" : "His";
//   const hisHerLower = isFemale ? "her" : "his";
//   const heShe = isFemale ? "She" : "He";
//   const sessionToDate = (data.current_session_start_year && data.current_session_end_year)
//     ? `${data.current_session_start_year}/${data.current_session_end_year.toString().slice(-2)}`
//     : data.current_session_end_year 
//       ? `31/3/${data.current_session_end_year}` 
//       : fmtDate(data.date);
//   const classAndSection = data.section_name
//     ? `${data.student_class || "—"} - ${data.section_name}`
//     : (data.student_class || "—");

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* ─── Header ──────────────────────────────────────────── */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonHeader}>
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Bonafide Certificate</Text>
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
//           {/* School Header */}
//           <View style={styles.headerSection}>
//             <Image
//               source={require("../../../assets/logo.png")}
//               style={styles.logo}
//               resizeMode="contain"
//             />
//             <View style={styles.schoolInfo}>
//               <Text style={styles.schoolName}>
//                 {data.school_name || "St. Francis De Sales Middle & High School"}
//               </Text>
//               <Text style={styles.schoolAddress}>Sadar, Nagpur</Text>
//             </View>
//           </View>

//           {/* Title */}
//           <Text style={styles.certTitle}>BONAFIDE / BIRTH CERTIFICATE</Text>

//           {/* Body Text */}
//           <Text style={styles.bodyText}>
//             This is to certify that{" "}
//             <Text style={styles.underlineBold}>{studentName}</Text>{" "}
//             {relationLabel}{" "}
//             <Text style={styles.underlineBold}>{data.father_name || "—"}</Text>{" "}
//             is our bonafide student of this school from{" "}
//             <Text style={styles.underline}>{fmtDate(data.admission_date)}</Text>{" "}
//             to{" "}
//             <Text style={styles.underline}>{sessionToDate}</Text>
//             . {hisHer} date of birth according to the school register is{" "}
//             <Text style={styles.underline}>{fmtDate(data.date_of_birth)}</Text>
//             . According to our school record {hisHerLower} admission no is{" "}
//             <Text style={styles.underline}>{data.admission_number}</Text>{" "}
//             and caste is{" "}
//             <Text style={styles.underline}>{data.caste || "—"}</Text>
//             . {heShe} is studying in class{" "}
//             <Text style={styles.underline}>{classAndSection}</Text>.
//           </Text>

//           {/* Footer */}
//           <View style={styles.footer}>
//             <View style={styles.dateSection}>
//               <View style={styles.dateRow}>
//                 <Text style={styles.dateLabel}>Dated:</Text>
//                 <Text style={styles.dateValue}>{fmtDate(data.date)}</Text>
//               </View>
//             </View>
//             <View style={styles.signatureSection}>
//               <View style={styles.signatureLine} />
//               <Text style={styles.signatureLabel}>Principal / Authorized Signatory</Text>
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

//   // ─── Header ──────────────────────────────────────────────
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

//   // ─── Certificate ─────────────────────────────────────────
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
//     maxWidth: 780,
//     width: "100%",
//     alignSelf: "center",
//   },

//   // Header
//   headerSection: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     marginBottom: 8,
//     minHeight: 70,
//     position: "relative",
//   },
//   logo: {
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     position: "absolute",
//     left: 0,
//   },
//   schoolInfo: {
//     alignItems: "center",
//     flex: 1,
//     paddingHorizontal: 70,
//   },
//   schoolName: {
//     fontSize: 18,
//     fontWeight: "bold",
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
//     textAlign: "center",
//     letterSpacing: 0.5,
//   },
//   schoolAddress: {
//     fontSize: 16,
//     fontWeight: "bold",
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
//     textAlign: "center",
//     marginTop: 2,
//   },

//   // Title
//   certTitle: {
//     fontSize: 15,
//     fontWeight: "bold",
//     textAlign: "center",
//     letterSpacing: 1,
//     marginVertical: 16,
//     color: "#000",
//     textTransform: "uppercase",
//     fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
//   },

//   // Body
//   bodyText: {
//     fontSize: 14,
//     lineHeight: 24,
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
//     textAlign: "justify",
//   },
//   underline: {
//     textDecorationLine: "underline",
//   },
//   underlineBold: {
//     textDecorationLine: "underline",
//     fontWeight: "bold",
//   },

//   // Footer
//   footer: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-end",
//     marginTop: 36,
//   },
//   dateSection: {
//     marginBottom: 8,
//   },
//   dateRow: {
//     flexDirection: "row",
//     alignItems: "baseline",
//   },
//   dateLabel: {
//     width: 65,
//     fontSize: 14,
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
//   },
//   dateValue: {
//     fontSize: 14,
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
//   },
//   signatureSection: {
//     alignItems: "center",
//   },
//   signatureLine: {
//     width: 140,
//     borderTopWidth: 1,
//     borderTopColor: "#000",
//     marginBottom: 4,
//   },
//   signatureLabel: {
//     fontSize: 11,
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
//     letterSpacing: 1,
//     textAlign: "center",
//   },
// });

// ========= new change code =============


// screens/documents/ViewBonafideCertificateScreen.js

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

// const formatDateLong = (dateStr) => {
//   if (!dateStr) return "";
//   const d = new Date(dateStr);
//   return d.toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "short",
//     year: "numeric",
//   });
// };

// // ─── Main Component ────────────────────────────────────────
// export default function ViewBonafideCertificateScreen({ navigation, route }) {
//   // Get ID from route params
//   const id = route?.params?.id || route?.params?.documentId || null;
//   const certificateId = id || 8;

//   console.log("Bonafide Certificate ID:", certificateId);

//   const [loading, setLoading] = useState(true);
//   const [data, setData] = useState(null);
//   const [printLoading, setPrintLoading] = useState(false);
//   const [hasPermission, setHasPermission] = useState(true);

//   // ─── Fetch Data ──────────────────────────────────────────
//   useEffect(() => {
//     if (!certificateId) {
//       Alert.alert("Error", "No certificate ID provided.");
//       navigation.goBack();
//       return;
//     }

//     const fetchCertificate = async () => {
//       setLoading(true);
//       try {
//         const url = `${API_URL}/documents/bonafide/${certificateId}`;
//         console.log("Fetching from URL:", url);
        
//         const response = await fetch(url);
//         if (!response.ok) {
//           const errorText = await response.text();
//           console.error("API Error:", response.status, errorText);
//           throw new Error(`Failed to fetch: ${response.status}`);
//         }
        
//         const json = await response.json();
//         console.log("Bonafide data received:", json);
//         setData(json);
//       } catch (error) {
//         console.error("Fetch error:", error);
//         Alert.alert("Error", "Failed to load certificate. Please try again.");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchCertificate();
//   }, [certificateId]);

//   // ─── Print / Share ──────────────────────────────────────
//   const handlePrint = async () => {
//     if (!data) return;
//     setPrintLoading(true);
//     try {
//       const html = generateCertificateHTML(data);
//       const { uri } = await Print.printToFileAsync({ html });
//       await Sharing.shareAsync(uri, {
//         mimeType: "application/pdf",
//         dialogTitle: "Bonafide Certificate",
//       });
//     } catch (error) {
//       console.error("Print error:", error);
//       Alert.alert("Error", "Failed to generate PDF.");
//     } finally {
//       setPrintLoading(false);
//     }
//   };

//   // ─── HTML Generator ─────────────────────────────────────
//   const generateCertificateHTML = (d) => {
//     const fmtDate = (dt) => (dt ? new Date(dt).toLocaleDateString("en-IN") : "");
//     const studentName = `${d.first_name || ""} ${d.last_name || ""}`.toUpperCase().trim();
//     const isFemale = (d.gender || "").toLowerCase() === "female";
//     const relationLabel = isFemale ? "D/O" : "S/O";
//     const hisHer = isFemale ? "Her" : "His";
//     const hisHerLower = isFemale ? "her" : "his";
//     const heShe = isFemale ? "She" : "He";
//     const sessionToDate = (d.current_session_start_year && d.current_session_end_year)
//       ? `${d.current_session_start_year}/${d.current_session_end_year.toString().slice(-2)}`
//       : d.current_session_end_year 
//         ? `31/3/${d.current_session_end_year}` 
//         : fmtDate(d.date);
//     const classAndSection = d.section_name
//       ? `${d.student_class || "—"} - ${d.section_name}`
//       : (d.student_class || "—");

//     return `
//       <!DOCTYPE html>
//       <html>
//         <head>
//           <meta charset="UTF-8" />
//           <meta name="viewport" content="width=device-width, initial-scale=1.0" />
//           <title>Bonafide Certificate</title>
//           <style>
//             * { margin: 0; padding: 0; box-sizing: border-box; }
//             body {
//               font-family: 'Georgia', 'Times New Roman', serif;
//               background: #fff;
//               padding: 8mm;
//               display: flex;
//               justify-content: center;
//             }
//             .container {
//               max-width: 780px;
//               width: 100%;
//               background: #fff;
//               border: 1px solid #000;
//               padding: 10mm 12mm;
//               position: relative;
//             }
//             .content { position: relative; z-index: 1; }

//             /* Header */
//             .header {
//               position: relative;
//               display: flex;
//               flex-direction: row;
//               align-items: center;
//               justify-content: center;
//               margin-bottom: 12px;
//               min-height: 80px;
//             }
//             .header .logo {
//               position: absolute;
//               left: 0;
//               width: 70px;
//               height: 70px;
//               border-radius: 50%;
//               object-fit: cover;
//             }
//             .header .school-info {
//               text-align: center;
//               padding: 0 80px;
//               width: 100%;
//             }
//             .header .school-name {
//               font-size: 20px;
//               font-weight: bold;
//               color: #000;
//               font-family: 'Georgia', serif;
//               letter-spacing: 0.5px;
//               line-height: 1.2;
//             }
//             .header .school-address {
//               font-size: 18px;
//               font-weight: bold;
//               color: #000;
//               font-family: 'Georgia', serif;
//               margin-top: 4px;
//             }

//             /* Title */
//             .cert-title {
//               font-size: 16px;
//               font-weight: bold;
//               text-align: center;
//               letter-spacing: 1px;
//               margin: 12px 0 20px 0;
//               color: #000;
//               text-transform: uppercase;
//               font-family: 'Georgia', serif;
//             }

//             /* Body */
//             .body-text {
//               font-size: 15px;
//               line-height: 1.6;
//               color: #000;
//               font-family: 'Georgia', serif;
//               text-align: justify;
//             }
//             .body-text .underline {
//               text-decoration: underline;
//               font-weight: bold;
//             }

//             /* Footer */
//             .footer {
//               display: flex;
//               justify-content: space-between;
//               align-items: flex-end;
//               margin-top: 36px;
//             }
//             .footer .date-section {
//               margin-bottom: 8px;
//             }
//             .footer .date-section .date-row {
//               display: flex;
//               align-items: baseline;
//             }
//             .footer .date-section .date-label {
//               width: 65px;
//               flex-shrink: 0;
//               font-size: 15px;
//               font-family: 'Georgia', serif;
//               color: #000;
//             }
//             .footer .date-section .date-value {
//               font-size: 15px;
//               font-family: 'Georgia', serif;
//               color: #000;
//             }
//             .footer .signature {
//               text-align: center;
//             }
//             .footer .signature .divider {
//               width: 200px;
//               border-top: 1px solid #000;
//               margin: 0 auto 4px auto;
//             }
//             .footer .signature .label {
//               font-size: 12px;
//               color: #000;
//               font-family: 'Georgia', serif;
//               letter-spacing: 1px;
//             }

//             @media (max-width: 600px) {
//               body { padding: 4mm; }
//               .container { padding: 6mm 8mm; }
//               .header .logo { width: 50px; height: 50px; }
//               .header .school-info { padding: 0 60px; }
//               .header .school-name { font-size: 16px; }
//               .header .school-address { font-size: 14px; }
//               .cert-title { font-size: 14px; }
//               .body-text { font-size: 13px; }
//               .footer .signature .divider { width: 120px; }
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
//               <!-- Header -->
//               <div class="header">
//                 <img src="/assets/logo.png" alt="School Logo" class="logo" />
//                 <div class="school-info">
//                   <div class="school-name">${d.school_name || "St. Francis De Sales Middle & High School"}</div>
//                   <div class="school-address">Sadar, Nagpur</div>
//                 </div>
//               </div>

//               <!-- Title -->
//               <div class="cert-title">BONAFIDE / BIRTH CERTIFICATE</div>

//               <!-- Body -->
//               <div class="body-text">
//                 This is to certify that 
//                 <span class="underline">${studentName}</span> 
//                 ${relationLabel} 
//                 <span class="underline">${d.father_name || "—"}</span> 
//                 is our bonafide student of this school from 
//                 <span class="underline">${fmtDate(d.admission_date)}</span> 
//                 to 
//                 <span class="underline">${sessionToDate}</span>
//                 . ${hisHer} date of birth according to the school register is 
//                 <span class="underline">${fmtDate(d.date_of_birth)}</span>
//                 . According to our school record ${hisHerLower} admission no is 
//                 <span class="underline">${d.admission_number}</span> 
//                 and caste is 
//                 <span class="underline">${d.caste || "—"}</span>
//                 . ${heShe} is studying in class 
//                 <span class="underline">${classAndSection}</span>.
//               </div>

//               <!-- Footer -->
//               <div class="footer">
//                 <div class="date-section">
//                   <div class="date-row">
//                     <span class="date-label">Dated:</span>
//                     <span class="date-value">${fmtDate(d.date)}</span>
//                   </div>
//                 </div>
//                 <div class="signature">
//                   <div class="divider"></div>
//                   <div class="label">Principal / Authorized Signatory</div>
//                 </div>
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
//   const studentName = `${data.first_name || ""} ${data.last_name || ""}`.toUpperCase().trim();
//   const isFemale = (data.gender || "").toLowerCase() === "female";
//   const relationLabel = isFemale ? "D/O" : "S/O";
//   const hisHer = isFemale ? "Her" : "His";
//   const hisHerLower = isFemale ? "her" : "his";
//   const heShe = isFemale ? "She" : "He";
//   const sessionToDate = (data.current_session_start_year && data.current_session_end_year)
//     ? `${data.current_session_start_year}/${data.current_session_end_year.toString().slice(-2)}`
//     : data.current_session_end_year 
//       ? `31/3/${data.current_session_end_year}` 
//       : fmtDate(data.date);
//   const classAndSection = data.section_name
//     ? `${data.student_class || "—"} - ${data.section_name}`
//     : (data.student_class || "—");

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* ─── Header ──────────────────────────────────────────── */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonHeader}>
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Bonafide Certificate</Text>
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
//           {/* School Header */}
//           <View style={styles.headerSection}>
//             <Image
//               source={require("../../../assets/logo.png")}
//               style={styles.logo}
//               resizeMode="contain"
//             />
//             <View style={styles.schoolInfo}>
//               <Text style={styles.schoolName}>
//                 {data.school_name || "St. Francis De Sales Middle & High School"}
//               </Text>
//               <Text style={styles.schoolAddress}>Sadar, Nagpur</Text>
//             </View>
//           </View>

//           {/* Title */}
//           <Text style={styles.certTitle}>BONAFIDE / BIRTH CERTIFICATE</Text>

//           {/* Body Text */}
//           <Text style={styles.bodyText}>
//             This is to certify that{" "}
//             <Text style={styles.underlineBold}>{studentName}</Text>{" "}
//             {relationLabel}{" "}
//             <Text style={styles.underlineBold}>{data.father_name || "—"}</Text>{" "}
//             is our bonafide student of this school from{" "}
//             <Text style={styles.underline}>{fmtDate(data.admission_date)}</Text>{" "}
//             to{" "}
//             <Text style={styles.underline}>{sessionToDate}</Text>
//             . {hisHer} date of birth according to the school register is{" "}
//             <Text style={styles.underline}>{fmtDate(data.date_of_birth)}</Text>
//             . According to our school record {hisHerLower} admission no is{" "}
//             <Text style={styles.underline}>{data.admission_number}</Text>{" "}
//             and caste is{" "}
//             <Text style={styles.underline}>{data.caste || "—"}</Text>
//             . {heShe} is studying in class{" "}
//             <Text style={styles.underline}>{classAndSection}</Text>.
//           </Text>

//           {/* Footer */}
//           <View style={styles.footer}>
//             <View style={styles.dateSection}>
//               <View style={styles.dateRow}>
//                 <Text style={styles.dateLabel}>Dated:</Text>
//                 <Text style={styles.dateValue}>{fmtDate(data.date)}</Text>
//               </View>
//             </View>
//             <View style={styles.signatureSection}>
//               <View style={styles.signatureLine} />
//               <Text style={styles.signatureLabel}>Principal / Authorized Signatory</Text>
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

//   // ─── Header ──────────────────────────────────────────────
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

//   // ─── Certificate ─────────────────────────────────────────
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
//     maxWidth: 780,
//     width: "100%",
//     alignSelf: "center",
//   },

//   // Header
//   headerSection: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     marginBottom: 8,
//     minHeight: 70,
//     position: "relative",
//   },
//   logo: {
//     width: 60,
//     height: 60,
//     borderRadius: 30,
//     position: "absolute",
//     left: 0,
//   },
//   schoolInfo: {
//     alignItems: "center",
//     flex: 1,
//     paddingHorizontal: 70,
//   },
//   schoolName: {
//     fontSize: 18,
//     fontWeight: "bold",
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
//     textAlign: "center",
//     letterSpacing: 0.5,
//   },
//   schoolAddress: {
//     fontSize: 16,
//     fontWeight: "bold",
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
//     textAlign: "center",
//     marginTop: 2,
//   },

//   // Title
//   certTitle: {
//     fontSize: 15,
//     fontWeight: "bold",
//     textAlign: "center",
//     letterSpacing: 1,
//     marginVertical: 16,
//     color: "#000",
//     textTransform: "uppercase",
//     fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
//   },

//   // Body
//   bodyText: {
//     fontSize: 14,
//     lineHeight: 24,
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
//     textAlign: "justify",
//   },
//   underline: {
//     textDecorationLine: "underline",
//   },
//   underlineBold: {
//     textDecorationLine: "underline",
//     fontWeight: "bold",
//   },

//   // Footer
//   footer: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-end",
//     marginTop: 36,
//   },
//   dateSection: {
//     marginBottom: 8,
//   },
//   dateRow: {
//     flexDirection: "row",
//     alignItems: "baseline",
//   },
//   dateLabel: {
//     width: 65,
//     fontSize: 14,
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
//   },
//   dateValue: {
//     fontSize: 14,
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
//   },
//   signatureSection: {
//     alignItems: "center",
//   },
//   signatureLine: {
//     width: 140,
//     borderTopWidth: 1,
//     borderTopColor: "#000",
//     marginBottom: 4,
//   },
//   signatureLabel: {
//     fontSize: 11,
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
//     letterSpacing: 1,
//     textAlign: "center",
//   },
// });

// ============ ui fixed code excel point =============




import React, { useState, useEffect } from "react";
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
import * as FileSystem from "expo-file-system/legacy"; // ← FIX 1
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

// ─── Logo helper ──────────────────────────────────────────
// const getLogoBase64 = async () => {
//   try {
//     const source = Image.resolveAssetSource(require("../../../assets/logo.png"));
//     if (!source || !source.uri) {
//       console.warn("Logo source not found");
//       return null;
//     }
//     const base64 = await FileSystem.readAsStringAsync(source.uri, {
//       encoding: FileSystem.EncodingType.Base64,
//     });
//     return `data:image/png;base64,${base64}`;
//   } catch (error) {
//     console.warn("Logo load failed:", error);
//     return null;
//   }
// };

const getLogoBase64 = async () => {
  try {
    const asset = Image.resolveAssetSource(
      require("../../../assets/logo.png")
    );

    if (!asset?.uri) {
      console.warn("Logo source not found");
      return null;
    }

    let localUri = asset.uri;

    // In development, Metro gives an http:// URL.
    // Download it to the app cache first.
    if (localUri.startsWith("http://") || localUri.startsWith("https://")) {
      const extension = asset.type || "png";
      const downloadUri =
        `${FileSystem.cacheDirectory}certificate-logo.${extension}`;

      const downloadResult = await FileSystem.downloadAsync(
        localUri,
        downloadUri
      );

      localUri = downloadResult.uri;
    }

    const base64 = await FileSystem.readAsStringAsync(localUri, {
      encoding: FileSystem.EncodingType.Base64,
    });

    return `data:image/png;base64,${base64}`;
  } catch (error) {
    console.warn("Logo load failed:", error);
    return null;
  }
};

export default function ViewBonafideCertificateScreen({ navigation, route }) {
  const id = route?.params?.id || route?.params?.documentId || null;
  const certificateId = id || 8;

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [printLoading, setPrintLoading] = useState(false);
  const [sharing, setSharing] = useState(false); // ← FIX 2
  const [logoBase64, setLogoBase64] = useState(null);

  useEffect(() => {
    if (!certificateId) {
      Alert.alert("Error", "No certificate ID provided.");
      navigation.goBack();
      return;
    }

    const fetchCertificate = async () => {
      setLoading(true);
      try {
        const url = `${API_URL}/documents/bonafide/${certificateId}`;
        const response = await fetch(url);
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Failed to fetch: ${response.status}`);
        }
        const json = await response.json();
        setData(json);
      } catch (error) {
        console.error("Fetch error:", error);
        Alert.alert("Error", "Failed to load certificate. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchCertificate();
    getLogoBase64().then(setLogoBase64);
  }, [certificateId]);

  const handlePrint = async () => {
    if (sharing) return; // prevent duplicate
    if (!data) return;

    setSharing(true);
    setPrintLoading(true);
    try {
      const html = generateCertificateHTML(data, logoBase64);
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: "Bonafide Certificate",
      });
    } catch (error) {
      console.error("Print error:", error);
      Alert.alert("Error", "Failed to generate PDF.");
    } finally {
      setPrintLoading(false);
      setSharing(false);
    }
  };

  const generateCertificateHTML = (d, logo) => {
    const fmtDate = (dt) => (dt ? new Date(dt).toLocaleDateString("en-IN") : "");
    const studentName = `${d.first_name || ""} ${d.last_name || ""}`.toUpperCase().trim();
    const isFemale = (d.gender || "").toLowerCase() === "female";
    const relationLabel = isFemale ? "D/O" : "S/O";
    const hisHer = isFemale ? "Her" : "His";
    const hisHerLower = isFemale ? "her" : "his";
    const heShe = isFemale ? "She" : "He";
    const sessionToDate = (d.current_session_start_year && d.current_session_end_year)
      ? `${d.current_session_start_year}-${d.current_session_end_year.toString().slice(-2)}`
      : d.current_session_end_year 
        ? `31/3/${d.current_session_end_year}` 
        : fmtDate(d.date);
    const classAndSection = d.section_name
      ? `${d.student_class || "—"} - ${d.section_name}`
      : (d.student_class || "—");

    const logoImg = logo ? `<img src="${logo}" alt="School Logo" class="logo" />` : '';

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Bonafide Certificate</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
              font-family: 'Georgia', 'Times New Roman', serif;
              background: #fff;
              padding: 8mm;
              display: flex;
              justify-content: center;
            }
            .container {
              max-width: 780px;
              width: 100%;
              background: #fff;
              border: 1px solid #000;
              padding: 10mm 12mm;
              position: relative;
            }
            .content { position: relative; z-index: 1; }

            .header {
              position: relative;
              display: flex;
              flex-direction: row;
              align-items: center;
              justify-content: center;
              margin-bottom: 12px;
              min-height: 80px;
            }
            .header .logo {
              position: absolute;
              left: 0;
              width: 70px;
              height: 70px;
              border-radius: 50%;
              object-fit: cover;
            }
            .header .school-info {
              text-align: center;
              padding: 0 80px;
              width: 100%;
            }
            .header .school-name {
              font-size: 20px;
              font-weight: bold;
              color: #000;
              font-family: 'Georgia', serif;
              letter-spacing: 0.5px;
              line-height: 1.2;
            }
            .header .school-address {
              font-size: 18px;
              font-weight: bold;
              color: #000;
              font-family: 'Georgia', serif;
              margin-top: 4px;
            }

            .cert-title {
              font-size: 16px;
              font-weight: bold;
              text-align: center;
              letter-spacing: 1px;
              margin: 12px 0 20px 0;
              color: #000;
              text-transform: uppercase;
              font-family: 'Georgia', serif;
            }

            .body-text {
              font-size: 15px;
              line-height: 1.6;
              color: #000;
              font-family: 'Georgia', serif;
              text-align: justify;
            }
            .body-text .underline {
              text-decoration: underline;
              font-weight: bold;
            }

            .footer {
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
              margin-top: 36px;
            }
            .footer .date-section {
              margin-bottom: 8px;
            }
            .footer .date-section .date-row {
              display: flex;
              align-items: baseline;
            }
            .footer .date-section .date-label {
              width: 65px;
              flex-shrink: 0;
              font-size: 15px;
              font-family: 'Georgia', serif;
              color: #000;
            }
            .footer .date-section .date-value {
              font-size: 15px;
              font-family: 'Georgia', serif;
              color: #000;
            }
            .footer .signature {
              text-align: center;
            }
            .footer .signature .divider {
              width: 200px;
              border-top: 1px solid #000;
              margin: 0 auto 4px auto;
            }
            .footer .signature .label {
              font-size: 12px;
              color: #000;
              font-family: 'Georgia', serif;
              letter-spacing: 1px;
            }

            @media (max-width: 600px) {
              body { padding: 4mm; }
              .container { padding: 6mm 8mm; }
              .header .logo { width: 50px; height: 50px; }
              .header .school-info { padding: 0 60px; }
              .header .school-name { font-size: 16px; }
              .header .school-address { font-size: 14px; }
              .cert-title { font-size: 14px; }
              .body-text { font-size: 13px; }
              .footer .signature .divider { width: 120px; }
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
              <div class="header">
                ${logoImg}
                <div class="school-info">
                  <div class="school-name">${d.school_name || "St. Francis De Sales Pre-Primary School"}</div>
                  <div class="school-address">Sadar, Nagpur</div>
                </div>
              </div>

              <div class="cert-title">BONAFIDE / BIRTH CERTIFICATE</div>

              <div class="body-text">
                This is to certify that 
                <span class="underline">${studentName}</span> 
                ${relationLabel} 
                <span class="underline">${d.father_name || "—"}</span> 
                is our bonafide student of this school from 
                <span class="underline">${fmtDate(d.admission_date)}</span> 
                to 
                <span class="underline">${sessionToDate}</span>
                . ${hisHer} date of birth according to the school register is 
                <span class="underline">${fmtDate(d.date_of_birth)}</span>
                . According to our school record ${hisHerLower} admission no is 
                <span class="underline">${d.admission_number}</span> 
                and caste is 
                <span class="underline">${d.caste || "—"}</span>
                . ${heShe} is studying in class 
                <span class="underline">${classAndSection}</span>.
              </div>

              <div class="footer">
                <div class="date-section">
                  <div class="date-row">
                    <span class="date-label">Dated:</span>
                    <span class="date-value">${fmtDate(d.date)}</span>
                  </div>
                </div>
                <div class="signature">
                  <div class="divider"></div>
                  <div class="label">Principal / Authorized Signatory</div>
                </div>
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
  const studentName = `${data.first_name || ""} ${data.last_name || ""}`.toUpperCase().trim();
  const isFemale = (data.gender || "").toLowerCase() === "female";
  const relationLabel = isFemale ? "D/O" : "S/O";
  const hisHer = isFemale ? "Her" : "His";
  const hisHerLower = isFemale ? "her" : "his";
  const heShe = isFemale ? "She" : "He";
  const sessionToDate = (data.current_session_start_year && data.current_session_end_year)
    ? `${data.current_session_start_year}-${data.current_session_end_year.toString().slice(-2)}`
    : data.current_session_end_year 
      ? `31/3/${data.current_session_end_year}` 
      : fmtDate(data.date);
  const classAndSection = data.section_name
    ? `${data.student_class || "—"} - ${data.section_name}`
    : (data.student_class || "—");

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonHeader}>
          <Ionicons name="arrow-back" size={26} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Bonafide Certificate</Text>
        <TouchableOpacity
          style={styles.printButton}
          onPress={handlePrint}
          disabled={printLoading || sharing}
        >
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

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.certContainer}>
          <View style={styles.headerSection}>
            <Image
              source={require("../../../assets/logo.png")}
              style={styles.logo}
              resizeMode="contain"
            />
            <View style={styles.schoolInfo}>
              <Text style={styles.schoolName}>
                {data.school_name || "St. Francis De Sales Pre-Primary School"}
              </Text>
              <Text style={styles.schoolAddress}>Sadar, Nagpur</Text>
            </View>
          </View>

          <Text style={styles.certTitle}>BONAFIDE / BIRTH CERTIFICATE</Text>

          <Text style={styles.bodyText}>
            This is to certify that{" "}
            <Text style={styles.underlineBold}>{studentName}</Text>{" "}
            {relationLabel}{" "}
            <Text style={styles.underlineBold}>{data.father_name || "—"}</Text>{" "}
            is our bonafide student of this school from{" "}
            <Text style={styles.underline}>{fmtDate(data.admission_date)}</Text>{" "}
            to{" "}
            <Text style={styles.underline}>{sessionToDate}</Text>
            . {hisHer} date of birth according to the school register is{" "}
            <Text style={styles.underline}>{fmtDate(data.date_of_birth)}</Text>
            . According to our school record {hisHerLower} admission no is{" "}
            <Text style={styles.underline}>{data.admission_number}</Text>{" "}
            and caste is{" "}
            <Text style={styles.underline}>{data.caste || "—"}</Text>
            . {heShe} is studying in class{" "}
            <Text style={styles.underline}>{classAndSection}</Text>.
          </Text>

          <View style={styles.footer}>
            <View style={styles.dateSection}>
              <View style={styles.dateRow}>
                <Text style={styles.dateLabel}>Dated:</Text>
                <Text style={styles.dateValue}>{fmtDate(data.date)}</Text>
              </View>
            </View>
            <View style={styles.signatureSection}>
              <View style={styles.signatureLine} />
              <Text style={styles.signatureLabel}>Principal / Authorized Signatory</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles (unchanged) ──────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f0f0f0" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 20 },
  loadingText: { marginTop: 16, color: "#6b7280", fontSize: 14 },
  errorText: { fontSize: 16, color: "#6b7280", marginBottom: 16 },
  backBtn: { backgroundColor: "#0C1A22", paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  backBtnText: { color: "#fff", fontWeight: "600" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  backButtonHeader: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#0C1A22", flex: 1, marginLeft: 8 },
  printButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1B3A50",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  printButtonText: { color: "#fff", fontWeight: "600", fontSize: 14 },
  scrollContent: { padding: 12, paddingBottom: 30 },
  certContainer: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#000",
    paddingHorizontal: 16,
    paddingVertical: 20,
    maxWidth: 780,
    width: "100%",
    alignSelf: "center",
  },
  headerSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
    minHeight: 70,
    position: "relative",
  },
  logo: { width: 60, height: 60, borderRadius: 30, position: "absolute", left: 0 },
  schoolInfo: { alignItems: "center", flex: 1, paddingHorizontal: 70 },
  schoolName: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#000",
    fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
    textAlign: "center",
    letterSpacing: 0.5,
  },
  schoolAddress: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#000",
    fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
    textAlign: "center",
    marginTop: 2,
  },
  certTitle: {
    fontSize: 15,
    fontWeight: "bold",
    textAlign: "center",
    letterSpacing: 1,
    marginVertical: 16,
    color: "#000",
    textTransform: "uppercase",
    fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 24,
    color: "#000",
    fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
    textAlign: "justify",
  },
  underline: { textDecorationLine: "underline" },
  underlineBold: { textDecorationLine: "underline", fontWeight: "bold" },
  footer: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginTop: 36 },
  dateSection: { marginBottom: 8 },
  dateRow: { flexDirection: "row", alignItems: "baseline" },
  dateLabel: { width: 65, fontSize: 14, color: "#000", fontFamily: Platform.OS === "ios" ? "Georgia" : "serif" },
  dateValue: { fontSize: 14, color: "#000", fontFamily: Platform.OS === "ios" ? "Georgia" : "serif" },
  signatureSection: { alignItems: "center" },
  signatureLine: { width: 140, borderTopWidth: 1, borderTopColor: "#000", marginBottom: 4 },
  signatureLabel: {
    fontSize: 11,
    color: "#000",
    fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
    letterSpacing: 1,
    textAlign: "center",
  },
});