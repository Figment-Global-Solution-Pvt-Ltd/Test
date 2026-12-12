// // screens/documents/ViewCharacterCertificateScreen.js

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

// // ─── FieldRow Component ────────────────────────────────────
// const FieldRow = ({ label, value, valueStyle = {} }) => (
//   <View style={styles.fieldRow}>
//     <Text style={styles.fieldLabel}>{label}</Text>
//     <Text style={styles.fieldColon}>:</Text>
//     <Text style={[styles.fieldValue, valueStyle]}>{value || "\u00A0"}</Text>
//   </View>
// );

// // ─── Main Component ────────────────────────────────────────
// export default function ViewCharacterCertificateScreen({ navigation, route }) {
//   // Get ID from route params
//   const id = route?.params?.id || route?.params?.documentId || null;
//   const certificateId = id || 8;

//   console.log("Character Certificate ID:", certificateId);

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
//         const url = `${API_URL}/documents/character-certificate/${certificateId}`;
//         console.log("Fetching from URL:", url);
        
//         const response = await fetch(url);
//         if (!response.ok) {
//           const errorText = await response.text();
//           console.error("API Error:", response.status, errorText);
//           throw new Error(`Failed to fetch: ${response.status}`);
//         }
        
//         const json = await response.json();
//         console.log("Character Certificate data received:", json);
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
//         dialogTitle: "Character Certificate",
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
//     const studentName = `${d.first_name || ""} ${d.father_name || ""} ${d.last_name || ""}`.replace(/\s+/g, " ").toUpperCase().trim();
//     const isFemale = (d.gender || "").toLowerCase() === "female";
//     const heSheLower = isFemale ? "she" : "he";
//     const fmtDate = (dt) => dt ? new Date(dt).toLocaleDateString("en-IN") : "";

//     return `
//       <!DOCTYPE html>
//       <html>
//         <head>
//           <meta charset="UTF-8" />
//           <meta name="viewport" content="width=device-width, initial-scale=1.0" />
//           <title>Character Certificate</title>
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
//               max-width: 950px;
//               width: 100%;
//               background: #fff;
//               border: 1px solid #000;
//               padding: 10mm 12mm;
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
//               width: 65px;
//               height: 65px;
//               border-radius: 50%;
//               object-fit: cover;
//             }
//             .header .school-info {
//               text-align: center;
//               padding: 0 80px;
//               width: 100%;
//             }
//             .header .school-name {
//               font-size: 22px;
//               font-weight: 700;
//               color: #000;
//               font-family: 'Times New Roman', Georgia, serif;
//               line-height: 1.2;
//             }
//             .header .school-address {
//               font-size: 18px;
//               font-weight: 600;
//               color: #000;
//               margin-top: 4px;
//             }

//             /* Title */
//             .cert-title {
//               text-align: center;
//               font-weight: 700;
//               font-size: 16px;
//               letter-spacing: 0.04em;
//               color: #000;
//               margin: 12px 0 20px 0;
//               text-transform: uppercase;
//             }

//             /* Body */
//             .body-text {
//               font-size: 16px;
//               color: #000;
//               line-height: 1.6;
//               text-align: justify;
//               margin-bottom: 12px;
//             }
//             .body-text .bold {
//               font-weight: 700;
//             }
//             .body-text .underline {
//               display: inline-block;
//               border-bottom: 1px solid #000;
//               min-width: 80px;
//               padding: 0 4px;
//             }
//             .body-text .underline-sm {
//               display: inline-block;
//               border-bottom: 1px solid #000;
//               min-width: 60px;
//               padding: 0 4px;
//               font-family: 'Times New Roman', serif;
//             }

//             /* Footer */
//             .footer {
//               display: flex;
//               justify-content: space-between;
//               align-items: flex-end;
//               margin-top: 30px;
//             }
//             .footer .left {
//               display: flex;
//               flex-direction: column;
//               gap: 4px;
//             }
//             .footer .field-row {
//               display: flex;
//               align-items: center;
//               margin-bottom: 2px;
//             }
//             .footer .field-row .label {
//               width: 160px;
//               flex-shrink: 0;
//               font-size: 15px;
//               color: #000;
//               text-align: left;
//             }
//             .footer .field-row .colon {
//               width: 30px;
//               flex-shrink: 0;
//               font-size: 15px;
//               color: #000;
//               text-align: center;
//             }
//             .footer .field-row .value {
//               flex: 1;
//               font-size: 15px;
//               color: #000;
//               text-align: left;
//               border-bottom: 1px solid #000;
//               min-height: 1.4em;
//               padding-bottom: 2px;
//               font-family: 'Times New Roman', serif;
//             }
//             .footer .right {
//               text-align: center;
//             }
//             .footer .right .spacer {
//               height: 40px;
//             }
//             .footer .right .headmaster {
//               font-size: 15px;
//               font-weight: 700;
//               color: #000;
//             }
//             .footer .right .school-name {
//               font-size: 14px;
//               color: #000;
//             }
//             .footer .right .address {
//               font-size: 14px;
//               color: #000;
//             }

//             @media (max-width: 600px) {
//               body { padding: 4mm; }
//               .container { padding: 6mm 8mm; }
//               .header .logo { width: 50px; height: 50px; }
//               .header .school-info { padding: 0 60px; }
//               .header .school-name { font-size: 17px; }
//               .header .school-address { font-size: 14px; }
//               .cert-title { font-size: 13px; }
//               .body-text { font-size: 13px; }
//               .footer .field-row .label { width: 120px; font-size: 13px; }
//               .footer .field-row .value { font-size: 13px; }
//               .footer .right .headmaster { font-size: 13px; }
//               .footer .right .school-name { font-size: 12px; }
//               .footer .right .address { font-size: 12px; }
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
//               <div class="cert-title">FIRST ATTEMPT CERTIFICATE / CHARACTER CERTIFICATE</div>

//               <!-- Body -->
//               <div class="body-text">
//                 This is to certify that 
//                 <span class="bold">${studentName}</span> 
//                 has passed the Secondary School Certificate Examination by the Maharashtra State Board of Secondary Education (Nagpur Divisional Board, Nagpur), in 
//                 <span class="underline">${d.month || ""}</span> 
//                 <span class="underline-sm">${d.year || ""}</span> 
//                 at the First Attempt in I / II Pass Grade. To the best of my knowledge ${heSheLower} bears a 
//                 <span class="bold">${d.remark || "Good"}</span> 
//                 moral Character.
//               </div>

//               <!-- Footer -->
//               <div class="footer">
//                 <div class="left">
//                   <div class="field-row">
//                     <span class="label">Admission Register No</span>
//                     <span class="colon">:</span>
//                     <span class="value">${d.admission_number || ""}</span>
//                   </div>
//                   <div class="field-row">
//                     <span class="label">Place</span>
//                     <span class="colon">:</span>
//                     <span class="value">NAGPUR</span>
//                   </div>
//                   <div class="field-row">
//                     <span class="label">Date</span>
//                     <span class="colon">:</span>
//                     <span class="value">${fmtDate(d.date)}</span>
//                   </div>
//                 </div>
//                 <div class="right">
//                   <div class="spacer"></div>
//                   <div class="headmaster">Head Master</div>
//                   <div class="school-name">${d.school_name || "St. Francis De Sales Middle & High School"}</div>
//                   <div class="address">Sadar, Nagpur</div>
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

//   const studentName = `${data.first_name || ""} ${data.father_name || ""} ${data.last_name || ""}`.replace(/\s+/g, " ").toUpperCase().trim();
//   const isFemale = (data.gender || "").toLowerCase() === "female";
//   const heSheLower = isFemale ? "she" : "he";
//   const fmtDate = (dt) => dt ? new Date(dt).toLocaleDateString("en-IN") : "";

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* ─── Header ──────────────────────────────────────────── */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonHeader}>
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Character Certificate</Text>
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
//           <Text style={styles.certTitle}>
//             FIRST ATTEMPT CERTIFICATE / CHARACTER CERTIFICATE
//           </Text>

//           {/* Body Text */}
//           <Text style={styles.bodyText}>
//             This is to certify that{" "}
//             <Text style={styles.boldText}>{studentName}</Text>{" "}
//             has passed the Secondary School Certificate Examination by the Maharashtra State Board of Secondary Education (Nagpur Divisional Board, Nagpur), in{" "}
//             <Text style={styles.underlineInline}>{data.month || ""}</Text>{" "}
//             <Text style={styles.underlineInlineSmall}>{data.year || ""}</Text>{" "}
//             at the First Attempt in I / II Pass Grade. To the best of my knowledge {heSheLower} bears a{" "}
//             <Text style={styles.boldText}>{data.remark || "Good"}</Text>{" "}
//             moral Character.
//           </Text>

//           {/* Footer */}
//           <View style={styles.footer}>
//             <View style={styles.footerLeft}>
//               <FieldRow 
//                 label="Admission Register No" 
//                 value={data.admission_number} 
//                 valueStyle={styles.monospaceValue}
//               />
//               <FieldRow label="Place" value="NAGPUR" />
//               <FieldRow 
//                 label="Date" 
//                 value={fmtDate(data.date)} 
//                 valueStyle={styles.monospaceValue}
//               />
//             </View>
//             <View style={styles.footerRight}>
//               <View style={styles.signatureSpacer} />
//               <Text style={styles.headmasterText}>Head Master</Text>
//               <Text style={styles.footerSchoolName}>
//                 {data.school_name || "St. Francis De Sales Middle & High School"}
//               </Text>
//               <Text style={styles.footerAddress}>Sadar, Nagpur</Text>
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
//     maxWidth: 950,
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
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//     textAlign: "center",
//     lineHeight: 24,
//   },
//   schoolAddress: {
//     fontSize: 16,
//     fontWeight: "600",
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//     textAlign: "center",
//     marginTop: 2,
//   },

//   // Title
//   certTitle: {
//     textAlign: "center",
//     fontWeight: "700",
//     fontSize: 14,
//     letterSpacing: 0.5,
//     color: "#000",
//     marginVertical: 14,
//     textTransform: "uppercase",
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//   },

//   // Body
//   bodyText: {
//     fontSize: 14,
//     color: "#000",
//     lineHeight: 24,
//     textAlign: "justify",
//     marginBottom: 8,
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//   },
//   boldText: {
//     fontWeight: "700",
//   },
//   underlineInline: {
//     textDecorationLine: "underline",
//     minWidth: 60,
//     paddingHorizontal: 4,
//   },
//   underlineInlineSmall: {
//     textDecorationLine: "underline",
//     minWidth: 40,
//     paddingHorizontal: 4,
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//   },

//   // Footer
//   footer: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-end",
//     marginTop: 24,
//   },
//   footerLeft: {
//     flex: 1,
//   },
//   footerRight: {
//     alignItems: "center",
//     marginLeft: 16,
//   },
//   signatureSpacer: {
//     height: 32,
//   },

//   // Field Row
//   fieldRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 4,
//   },
//   fieldLabel: {
//     width: 140,
//     fontSize: 14,
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//     textAlign: "left",
//   },
//   fieldColon: {
//     width: 30,
//     fontSize: 14,
//     color: "#000",
//     textAlign: "center",
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//   },
//   fieldValue: {
//     flex: 1,
//     fontSize: 14,
//     color: "#000",
//     textAlign: "left",
//     borderBottomWidth: 1,
//     borderBottomColor: "#000",
//     paddingBottom: 2,
//     minHeight: 20,
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//   },
//   monospaceValue: {
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//   },

//   // Footer Right
//   headmasterText: {
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//   },
//   footerSchoolName: {
//     fontSize: 13,
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//     textAlign: "center",
//   },
//   footerAddress: {
//     fontSize: 13,
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//     textAlign: "center",
//   },
// });


// ===============


// // screens/documents/ViewCharacterCertificateScreen.js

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

// // ─── FieldRow Component ────────────────────────────────────
// const FieldRow = ({ label, value, valueStyle = {} }) => (
//   <View style={styles.fieldRow}>
//     <Text style={styles.fieldLabel}>{label}</Text>
//     <Text style={styles.fieldColon}>:</Text>
//     <Text style={[styles.fieldValue, valueStyle]}>{value || "\u00A0"}</Text>
//   </View>
// );

// // ─── Main Component ────────────────────────────────────────
// export default function ViewCharacterCertificateScreen({ navigation, route }) {
//   // Get ID from route params
//   const id = route?.params?.id || route?.params?.documentId || null;
//   const certificateId = id || 8;

//   console.log("Character Certificate ID:", certificateId);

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
//         const url = `${API_URL}/documents/character-certificate/${certificateId}`;
//         console.log("Fetching from URL:", url);
        
//         const response = await fetch(url);
//         if (!response.ok) {
//           const errorText = await response.text();
//           console.error("API Error:", response.status, errorText);
//           throw new Error(`Failed to fetch: ${response.status}`);
//         }
        
//         const json = await response.json();
//         console.log("Character Certificate data received:", json);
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
//         dialogTitle: "Character Certificate",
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
//     const studentName = `${d.first_name || ""} ${d.father_name || ""} ${d.last_name || ""}`.replace(/\s+/g, " ").toUpperCase().trim();
//     const isFemale = (d.gender || "").toLowerCase() === "female";
//     const heSheLower = isFemale ? "she" : "he";
//     const fmtDate = (dt) => dt ? new Date(dt).toLocaleDateString("en-IN") : "";

//     return `
//       <!DOCTYPE html>
//       <html>
//         <head>
//           <meta charset="UTF-8" />
//           <meta name="viewport" content="width=device-width, initial-scale=1.0" />
//           <title>Character Certificate</title>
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
//               max-width: 950px;
//               width: 100%;
//               background: #fff;
//               border: 1px solid #000;
//               padding: 10mm 12mm;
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
//               width: 65px;
//               height: 65px;
//               border-radius: 50%;
//               object-fit: cover;
//             }
//             .header .school-info {
//               text-align: center;
//               padding: 0 80px;
//               width: 100%;
//             }
//             .header .school-name {
//               font-size: 22px;
//               font-weight: 700;
//               color: #000;
//               font-family: 'Times New Roman', Georgia, serif;
//               line-height: 1.2;
//             }
//             .header .school-address {
//               font-size: 18px;
//               font-weight: 600;
//               color: #000;
//               margin-top: 4px;
//             }

//             /* Title */
//             .cert-title {
//               text-align: center;
//               font-weight: 700;
//               font-size: 16px;
//               letter-spacing: 0.04em;
//               color: #000;
//               margin: 12px 0 20px 0;
//               text-transform: uppercase;
//             }

//             /* Body */
//             .body-text {
//               font-size: 16px;
//               color: #000;
//               line-height: 1.6;
//               text-align: justify;
//               margin-bottom: 12px;
//             }
//             .body-text .bold {
//               font-weight: 700;
//             }
//             .body-text .underline {
//               display: inline-block;
//               border-bottom: 1px solid #000;
//               min-width: 80px;
//               padding: 0 4px;
//             }
//             .body-text .underline-sm {
//               display: inline-block;
//               border-bottom: 1px solid #000;
//               min-width: 60px;
//               padding: 0 4px;
//               font-family: 'Times New Roman', serif;
//             }

//             /* Footer */
//             .footer {
//               display: flex;
//               justify-content: space-between;
//               align-items: flex-end;
//               margin-top: 30px;
//             }
//             .footer .left {
//               display: flex;
//               flex-direction: column;
//               gap: 4px;
//             }
//             .footer .field-row {
//               display: flex;
//               align-items: center;
//               margin-bottom: 2px;
//             }
//             .footer .field-row .label {
//               width: 160px;
//               flex-shrink: 0;
//               font-size: 15px;
//               color: #000;
//               text-align: left;
//             }
//             .footer .field-row .colon {
//               width: 30px;
//               flex-shrink: 0;
//               font-size: 15px;
//               color: #000;
//               text-align: center;
//             }
//             .footer .field-row .value {
//               flex: 1;
//               font-size: 15px;
//               color: #000;
//               text-align: left;
//               border-bottom: 1px solid #000;
//               min-height: 1.4em;
//               padding-bottom: 2px;
//               font-family: 'Times New Roman', serif;
//             }
//             .footer .right {
//               text-align: center;
//             }
//             .footer .right .spacer {
//               height: 40px;
//             }
//             .footer .right .headmaster {
//               font-size: 15px;
//               font-weight: 700;
//               color: #000;
//             }
//             .footer .right .school-name {
//               font-size: 14px;
//               color: #000;
//             }
//             .footer .right .address {
//               font-size: 14px;
//               color: #000;
//             }

//             @media (max-width: 600px) {
//               body { padding: 4mm; }
//               .container { padding: 6mm 8mm; }
//               .header .logo { width: 50px; height: 50px; }
//               .header .school-info { padding: 0 60px; }
//               .header .school-name { font-size: 17px; }
//               .header .school-address { font-size: 14px; }
//               .cert-title { font-size: 13px; }
//               .body-text { font-size: 13px; }
//               .footer .field-row .label { width: 120px; font-size: 13px; }
//               .footer .field-row .value { font-size: 13px; }
//               .footer .right .headmaster { font-size: 13px; }
//               .footer .right .school-name { font-size: 12px; }
//               .footer .right .address { font-size: 12px; }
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
//               <div class="cert-title">FIRST ATTEMPT CERTIFICATE / CHARACTER CERTIFICATE</div>

//               <!-- Body -->
//               <div class="body-text">
//                 This is to certify that 
//                 <span class="bold">${studentName}</span> 
//                 has passed the Secondary School Certificate Examination by the Maharashtra State Board of Secondary Education (Nagpur Divisional Board, Nagpur), in 
//                 <span class="underline">${d.month || ""}</span> 
//                 <span class="underline-sm">${d.year || ""}</span> 
//                 at the First Attempt in I / II Pass Grade. To the best of my knowledge ${heSheLower} bears a 
//                 <span class="bold">${d.remark || "Good"}</span> 
//                 moral Character.
//               </div>

//               <!-- Footer -->
//               <div class="footer">
//                 <div class="left">
//                   <div class="field-row">
//                     <span class="label">Admission Register No</span>
//                     <span class="colon">:</span>
//                     <span class="value">${d.admission_number || ""}</span>
//                   </div>
//                   <div class="field-row">
//                     <span class="label">Place</span>
//                     <span class="colon">:</span>
//                     <span class="value">NAGPUR</span>
//                   </div>
//                   <div class="field-row">
//                     <span class="label">Date</span>
//                     <span class="colon">:</span>
//                     <span class="value">${fmtDate(d.date)}</span>
//                   </div>
//                 </div>
//                 <div class="right">
//                   <div class="spacer"></div>
//                   <div class="headmaster">Head Master</div>
//                   <div class="school-name">${d.school_name || "St. Francis De Sales Middle & High School"}</div>
//                   <div class="address">Sadar, Nagpur</div>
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

//   const studentName = `${data.first_name || ""} ${data.father_name || ""} ${data.last_name || ""}`.replace(/\s+/g, " ").toUpperCase().trim();
//   const isFemale = (data.gender || "").toLowerCase() === "female";
//   const heSheLower = isFemale ? "she" : "he";
//   const fmtDate = (dt) => dt ? new Date(dt).toLocaleDateString("en-IN") : "";

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* ─── Header ──────────────────────────────────────────── */}
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonHeader}>
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Character Certificate</Text>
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
//           <Text style={styles.certTitle}>
//             FIRST ATTEMPT CERTIFICATE / CHARACTER CERTIFICATE
//           </Text>

//           {/* Body Text */}
//           <Text style={styles.bodyText}>
//             This is to certify that{" "}
//             <Text style={styles.boldText}>{studentName}</Text>{" "}
//             has passed the Secondary School Certificate Examination by the Maharashtra State Board of Secondary Education (Nagpur Divisional Board, Nagpur), in{" "}
//             <Text style={styles.underlineInline}>{data.month || ""}</Text>{" "}
//             <Text style={styles.underlineInlineSmall}>{data.year || ""}</Text>{" "}
//             at the First Attempt in I / II Pass Grade. To the best of my knowledge {heSheLower} bears a{" "}
//             <Text style={styles.boldText}>{data.remark || "Good"}</Text>{" "}
//             moral Character.
//           </Text>

//           {/* Footer */}
//           <View style={styles.footer}>
//             <View style={styles.footerLeft}>
//               <FieldRow 
//                 label="Admission Register No" 
//                 value={data.admission_number} 
//                 valueStyle={styles.monospaceValue}
//               />
//               <FieldRow label="Place" value="NAGPUR" />
//               <FieldRow 
//                 label="Date" 
//                 value={fmtDate(data.date)} 
//                 valueStyle={styles.monospaceValue}
//               />
//             </View>
//             <View style={styles.footerRight}>
//               <View style={styles.signatureSpacer} />
//               <Text style={styles.headmasterText}>Head Master</Text>
//               <Text style={styles.footerSchoolName}>
//                 {data.school_name || "St. Francis De Sales Middle & High School"}
//               </Text>
//               <Text style={styles.footerAddress}>Sadar, Nagpur</Text>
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
//     maxWidth: 950,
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
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//     textAlign: "center",
//     lineHeight: 24,
//   },
//   schoolAddress: {
//     fontSize: 16,
//     fontWeight: "600",
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//     textAlign: "center",
//     marginTop: 2,
//   },

//   // Title
//   certTitle: {
//     textAlign: "center",
//     fontWeight: "700",
//     fontSize: 14,
//     letterSpacing: 0.5,
//     color: "#000",
//     marginVertical: 14,
//     textTransform: "uppercase",
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//   },

//   // Body
//   bodyText: {
//     fontSize: 14,
//     color: "#000",
//     lineHeight: 24,
//     textAlign: "justify",
//     marginBottom: 8,
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//   },
//   boldText: {
//     fontWeight: "700",
//   },
//   underlineInline: {
//     textDecorationLine: "underline",
//     minWidth: 60,
//     paddingHorizontal: 4,
//   },
//   underlineInlineSmall: {
//     textDecorationLine: "underline",
//     minWidth: 40,
//     paddingHorizontal: 4,
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//   },

//   // Footer
//   footer: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-end",
//     marginTop: 24,
//   },
//   footerLeft: {
//     flex: 1,
//   },
//   footerRight: {
//     alignItems: "center",
//     marginLeft: 16,
//   },
//   signatureSpacer: {
//     height: 32,
//   },

//   // Field Row
//   fieldRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 4,
//   },
//   fieldLabel: {
//     width: 140,
//     fontSize: 14,
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//     textAlign: "left",
//   },
//   fieldColon: {
//     width: 30,
//     fontSize: 14,
//     color: "#000",
//     textAlign: "center",
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//   },
//   fieldValue: {
//     flex: 1,
//     fontSize: 14,
//     color: "#000",
//     textAlign: "left",
//     borderBottomWidth: 1,
//     borderBottomColor: "#000",
//     paddingBottom: 2,
//     minHeight: 20,
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//   },
//   monospaceValue: {
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//   },

//   // Footer Right
//   headmasterText: {
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//   },
//   footerSchoolName: {
//     fontSize: 13,
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//     textAlign: "center",
//   },
//   footerAddress: {
//     fontSize: 13,
//     color: "#000",
//     fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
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
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "@env";
import * as FileSystem from "expo-file-system/legacy";

const { width } = Dimensions.get("window");

// ─── Logo helper ──────────────────────────────────────────
// const getLogoBase64 = async () => {
//   try {
//     const source = Image.resolveAssetSource(require("../../../assets/logo.png"));
//     if (!source || !source.uri) {
//       console.warn("Logo source not found");
//       return null;
//     }
//     const base64 = await FileSystem.readAsStringAsync(source.uri, {
//       encoding: 'base64', // fixed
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

// ─── Main Component ────────────────────────────────────────
export default function ViewCharacterCertificateScreen({ navigation, route }) {
  const id = route?.params?.id || route?.params?.documentId || null;
  const certificateId = id || 8;

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [printLoading, setPrintLoading] = useState(false);
  const [logoBase64, setLogoBase64] = useState(null);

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
        const url = `${API_URL}/documents/character-certificate/${certificateId}`;
        const response = await fetch(url);
        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(`Failed to fetch: ${response.status} - ${errorText}`);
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

  // ─── Print / Share ──────────────────────────────────────
  const handlePrint = async () => {
    if (!data) return;
    setPrintLoading(true);
    try {
      const html = generateCertificateHTML(data, logoBase64);
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: "Character Certificate",
      });
    } catch (error) {
      console.error("Print error:", error);
      Alert.alert("Error", "Failed to generate PDF.");
    } finally {
      setPrintLoading(false);
    }
  };

  // ─── HTML Generator ─────────────────────────────────────
  const generateCertificateHTML = (d, logo) => {
    const studentName = `${d.first_name || ""} ${d.father_name || ""} ${d.last_name || ""}`.replace(/\s+/g, " ").toUpperCase().trim();
    const isFemale = (d.gender || "").toLowerCase() === "female";
    const heSheLower = isFemale ? "she" : "he";
    const fmtDate = (dt) => dt ? new Date(dt).toLocaleDateString("en-IN") : "";
    const logoImg = logo ? `<img src="${logo}" alt="School Logo" class="logo" />` : '';

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Character Certificate</title>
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
              max-width: 950px;
              width: 100%;
              background: #fff;
              border: 1px solid #000;
              padding: 10mm 12mm;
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
              width: 65px;
              height: 65px;
              border-radius: 50%;
              object-fit: cover;
            }
            .header .school-info {
              text-align: center;
              padding: 0 80px;
              width: 100%;
            }
            .header .school-name {
              font-size: 22px;
              font-weight: 700;
              color: #000;
              font-family: 'Times New Roman', Georgia, serif;
              line-height: 1.2;
            }
            .header .school-address {
              font-size: 18px;
              font-weight: 600;
              color: #000;
              margin-top: 4px;
            }

            .cert-title {
              text-align: center;
              font-weight: 700;
              font-size: 16px;
              letter-spacing: 0.04em;
              color: #000;
              margin: 12px 0 20px 0;
              text-transform: uppercase;
            }

            .body-text {
              font-size: 16px;
              color: #000;
              line-height: 1.6;
              text-align: justify;
              margin-bottom: 12px;
            }
            .body-text .bold {
              font-weight: 700;
            }
            .body-text .underline {
              display: inline-block;
              border-bottom: 1px solid #000;
              min-width: 80px;
              padding: 0 4px;
            }
            .body-text .underline-sm {
              display: inline-block;
              border-bottom: 1px solid #000;
              min-width: 60px;
              padding: 0 4px;
              font-family: 'Times New Roman', serif;
            }

            .footer {
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
              margin-top: 30px;
            }
            .footer .left {
              display: flex;
              flex-direction: column;
              gap: 4px;
            }
            .footer .field-row {
              display: flex;
              align-items: center;
              margin-bottom: 2px;
            }
            .footer .field-row .label {
              width: 160px;
              flex-shrink: 0;
              font-size: 15px;
              color: #000;
              text-align: left;
            }
            .footer .field-row .colon {
              width: 30px;
              flex-shrink: 0;
              font-size: 15px;
              color: #000;
              text-align: center;
            }
            .footer .field-row .value {
              flex: 1;
              font-size: 15px;
              color: #000;
              text-align: left;
              border-bottom: 1px solid #000;
              min-height: 1.4em;
              padding-bottom: 2px;
              font-family: 'Times New Roman', serif;
            }
            .footer .right {
              text-align: center;
            }
            .footer .right .spacer {
              height: 40px;
            }
            .footer .right .headmaster {
              font-size: 15px;
              font-weight: 700;
              color: #000;
            }
            .footer .right .school-name {
              font-size: 14px;
              color: #000;
            }
            .footer .right .address {
              font-size: 14px;
              color: #000;
            }

            @media (max-width: 600px) {
              body { padding: 4mm; }
              .container { padding: 6mm 8mm; }
              .header .logo { width: 50px; height: 50px; }
              .header .school-info { padding: 0 60px; }
              .header .school-name { font-size: 17px; }
              .header .school-address { font-size: 14px; }
              .cert-title { font-size: 13px; }
              .body-text { font-size: 13px; }
              .footer .field-row .label { width: 120px; font-size: 13px; }
              .footer .field-row .value { font-size: 13px; }
              .footer .right .headmaster { font-size: 13px; }
              .footer .right .school-name { font-size: 12px; }
              .footer .right .address { font-size: 12px; }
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

              <div class="cert-title">FIRST ATTEMPT CERTIFICATE / CHARACTER CERTIFICATE</div>

              <div class="body-text">
                This is to certify that 
                <span class="bold">${studentName}</span> 
                has passed the Secondary School Certificate Examination by the Maharashtra State Board of Secondary Education (Nagpur Divisional Board, Nagpur), in 
                <span class="underline">${d.month || ""}</span> 
                <span class="underline-sm">${d.year || ""}</span> 
                at the First Attempt in I / II Pass Grade. To the best of my knowledge ${heSheLower} bears a 
                <span class="bold">${d.remark || "Good"}</span> 
                moral Character.
              </div>

              <div class="footer">
                <div class="left">
                  <div class="field-row">
                    <span class="label">Admission Register No</span>
                    <span class="colon">:</span>
                    <span class="value">${d.admission_number || ""}</span>
                  </div>
                  <div class="field-row">
                    <span class="label">Place</span>
                    <span class="colon">:</span>
                    <span class="value">NAGPUR</span>
                  </div>
                  <div class="field-row">
                    <span class="label">Date</span>
                    <span class="colon">:</span>
                    <span class="value">${fmtDate(d.date)}</span>
                  </div>
                </div>
                <div class="right">
                  <div class="spacer"></div>
                  <div class="headmaster">Head Master</div>
                  <div class="school-name">${d.school_name || "St. Francis De Sales Pre-Primary School"}</div>
                  <div class="address">Sadar, Nagpur</div>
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

  const studentName = `${data.first_name || ""} ${data.father_name || ""} ${data.last_name || ""}`.replace(/\s+/g, " ").toUpperCase().trim();
  const isFemale = (data.gender || "").toLowerCase() === "female";
  const heSheLower = isFemale ? "she" : "he";
  const fmtDate = (dt) => dt ? new Date(dt).toLocaleDateString("en-IN") : "";

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonHeader}>
          <Ionicons name="arrow-back" size={26} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Character Certificate</Text>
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

          <Text style={styles.certTitle}>
            FIRST ATTEMPT CERTIFICATE / CHARACTER CERTIFICATE
          </Text>

          <Text style={styles.bodyText}>
            This is to certify that{" "}
            <Text style={styles.boldText}>{studentName}</Text>{" "}
            has passed the Secondary School Certificate Examination by the Maharashtra State Board of Secondary Education (Nagpur Divisional Board, Nagpur), in{" "}
            <Text style={styles.underlineInline}>{data.month || ""}</Text>{" "}
            <Text style={styles.underlineInlineSmall}>{data.year || ""}</Text>{" "}
            at the First Attempt in I / II Pass Grade. To the best of my knowledge {heSheLower} bears a{" "}
            <Text style={styles.boldText}>{data.remark || "Good"}</Text>{" "}
            moral Character.
          </Text>

          <View style={styles.footer}>
            <View style={styles.footerLeft}>
              <View style={styles.fieldRow}>
                <Text style={styles.fieldLabel}>Admission Register No</Text>
                <Text style={styles.fieldColon}>:</Text>
                <View style={styles.fieldValueWrapper}>
                  <Text style={styles.fieldValue}>
                    {data.admission_number || "\u00A0"}
                  </Text>
                </View>
              </View>
              <View style={styles.fieldRow}>
                <Text style={styles.fieldLabel}>Place</Text>
                <Text style={styles.fieldColon}>:</Text>
                <View style={styles.fieldValueWrapper}>
                  <Text style={styles.fieldValue}>NAGPUR</Text>
                </View>
              </View>
              <View style={styles.fieldRow}>
                <Text style={styles.fieldLabel}>Date</Text>
                <Text style={styles.fieldColon}>:</Text>
                <View style={styles.fieldValueWrapper}>
                  <Text style={styles.fieldValue}>{fmtDate(data.date) || "\u00A0"}</Text>
                </View>
              </View>
            </View>

            <View style={styles.footerRight}>
              <View style={styles.signatureSpacer} />
              <Text style={styles.headmasterText}>Head Master</Text>
              <Text style={styles.footerSchoolName}>
                {data.school_name || "St. Francis De Sales Pre-Primary School"}
              </Text>
              <Text style={styles.footerAddress}>Sadar, Nagpur</Text>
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
    maxWidth: 950,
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
    fontSize: 20,
    fontWeight: "700",
    color: "#000",
    fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
    textAlign: "center",
    lineHeight: 24,
  },
  schoolAddress: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000",
    fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
    textAlign: "center",
    marginTop: 2,
  },
  certTitle: {
    textAlign: "center",
    fontWeight: "700",
    fontSize: 14,
    letterSpacing: 0.5,
    color: "#000",
    marginVertical: 14,
    textTransform: "uppercase",
    fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
  },
  bodyText: {
    fontSize: 14,
    color: "#000",
    lineHeight: 24,
    textAlign: "justify",
    marginBottom: 8,
    fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
  },
  boldText: { fontWeight: "700" },
  underlineInline: { textDecorationLine: "underline", minWidth: 60, paddingHorizontal: 4 },
  underlineInlineSmall: {
    textDecorationLine: "underline",
    minWidth: 40,
    paddingHorizontal: 4,
    fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 24,
    flexWrap: "wrap",
  },
  footerLeft: { flex: 1, minWidth: 200 },
  footerRight: { alignItems: "center", marginLeft: 16, minWidth: 100 },
  fieldRow: { flexDirection: "row", alignItems: "center", marginBottom: 6, flexWrap: "wrap" },
  fieldLabel: {
    fontSize: 14,
    color: "#000",
    fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
    width: width < 400 ? 100 : 140,
    flexShrink: 0,
    textAlign: "left",
  },
  fieldColon: {
    width: 30,
    fontSize: 14,
    color: "#000",
    textAlign: "center",
    fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
    flexShrink: 0,
  },
  fieldValueWrapper: {
    flex: 1,
    borderBottomWidth: 1,
    borderBottomColor: "#000",
    paddingBottom: 2,
    minHeight: 22,
    justifyContent: "center",
  },
  fieldValue: { fontSize: 14, color: "#000", fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif", paddingLeft: 2 },
  signatureSpacer: { height: 30 },
  headmasterText: { fontSize: 14, fontWeight: "700", color: "#000", fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif" },
  footerSchoolName: { fontSize: 13, color: "#000", fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif", textAlign: "center", marginTop: 2 },
  footerAddress: { fontSize: 13, color: "#000", fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif", textAlign: "center" },
});