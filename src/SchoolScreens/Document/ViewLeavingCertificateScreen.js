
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
//   // Get ID from route params with proper fallback
//   const id = route?.params?.id || route?.params?.documentId || null;
  
//   // For testing - if no ID is provided, use a default
//   const certificateId = id || 8;

//   // console.log("Certificate ID:", certificateId);
//   // console.log("Route params:", route?.params);

//   const [loading, setLoading] = useState(true);
//   const [data, setData] = useState(null);
//   const [printLoading, setPrintLoading] = useState(false);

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
//         const url = `${API_URL}/documents/leaving-certificate/${certificateId}`;
//         // console.log("Fetching from URL:", url);
        
//         const response = await fetch(url);
//         if (!response.ok) {
//           const errorText = await response.text();
//           console.error("API Error:", response.status, errorText);
//           throw new Error(`Failed to fetch: ${response.status}`);
//         }
        
//         const json = await response.json();
//         // console.log("Certificate data received:", json);

//         // Decrypt Aadhar if present
//         if (json.aadhar_card) {
//           json.aadhar_card = await decryptAadhar(json.aadhar_card);
//         }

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
//         dialogTitle: "Leaving Certificate",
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

// ================ new fixed code =========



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
//   // Get ID from route params with proper fallback
//   const id = route?.params?.id || route?.params?.documentId || null;

//   // For testing - if no ID is provided, use a default
//   const certificateId = id || 8;

//   // console.log("Certificate ID:", certificateId);
//   // console.log("Route params:", route?.params);

//   const [loading, setLoading] = useState(true);
//   const [data, setData] = useState(null);
//   const [printLoading, setPrintLoading] = useState(false);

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
//         const url = `${API_URL}/documents/leaving-certificate/${certificateId}`;
//         // console.log("Fetching from URL:", url);

//         const response = await fetch(url);
//         if (!response.ok) {
//           const errorText = await response.text();
//           console.error("API Error:", response.status, errorText);
//           throw new Error(`Failed to fetch: ${response.status}`);
//         }

//         const json = await response.json();
//         // console.log("Certificate data received:", json);

//         // Decrypt Aadhar if present
//         if (json.aadhar_card) {
//           json.aadhar_card = await decryptAadhar(json.aadhar_card);
//         }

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
//         dialogTitle: "Leaving Certificate",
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
//     const fmtDate = (dt) => {
//       if (!dt) return "";
//       const d2 = new Date(dt);
//       return `${String(d2.getDate()).padStart(2, "0")}/${String(d2.getMonth() + 1).padStart(2, "0")}/${d2.getFullYear()}`;
//     };
//     const dateWords = dateToWords(d.date_of_birth);
//     const classSince = (() => {
//       const c = (d.student_class || d.class_id || "").toUpperCase();
//       const namedClasses = ["NURSERY", "JR KG", "SR KG"];
//       const classStr = namedClasses.includes(c) ? c : c ? `${c} CLASS` : "";
//       if (!classStr) return "";
//       const admDate = d.attendance_period_start ? new Date(d.attendance_period_start) : null;
//       if (!admDate || isNaN(admDate)) return classStr;
//       const monthName = admDate
//         .toLocaleString("en-IN", { month: "long" })
//         .toUpperCase();
//       const year = admDate.getFullYear();
//       return `${classStr} SINCE ${monthName} ${year}`;
//     })();

//     const isSample = d.type === 'Sample Leaving Certificate';

//     return `
//       <!DOCTYPE html>
//       <html>
//         <head>
//           <meta charset="UTF-8" />
//           <meta name="viewport" content="width=device-width, initial-scale=1.0" />
//           <title>School Leaving Certificate</title>
//           <style>
//             @page { margin: 0; size: A4; }
//             * { margin: 0; padding: 0; box-sizing: border-box; }
//             body {
//               font-family: 'Times New Roman', 'Roboto', serif;
//               background: #fff;
//               width: 210mm;
//               height: 296mm;
//               padding: 5mm;
//               display: flex;
//               justify-content: center;
//               overflow: hidden;
//             }
//             .container {
//               width: 100%;
//               height: 100%;
//               background: #fff;
//               border: 1px solid #000;
//               padding: 10mm 15mm;
//               position: relative;
//               overflow: hidden;
//             }
//             .content { position: relative; z-index: 1; display: flex; flex-direction: column; height: 100%; }
//             .content-body { flex: 1; }

//             /* Header */
//             .header-flex { display: flex; align-items: center; justify-content: center; margin-bottom: 5px; height: 80px; position: relative; }
//             .header-logo { position: absolute; left: 0; top: 50%; transform: translateY(-50%); width: 75px; height: 75px; border-radius: 50%; object-fit: cover; }
//             .header { text-align: center; }
//             .header .society { font-size: 14px; font-weight: 700; letter-spacing: 0.02em; }
//             .header .school-name { font-size: 20px; font-weight: 800; font-family: 'Times New Roman', serif; }
//             .header .address { font-size: 11px; font-weight: 700; line-height: 1.15; }
//             .header .address-small { font-size: 11px; font-weight: 700; line-height: 1.15; }

//             /* Top Meta */
//             .top-meta { display: flex; justify-content: space-between; font-size: 12px; margin-top: 4px; }
//             .top-meta .left { text-align: left; }
//             .top-meta .right { text-align: left; }

//             /* Note */
//             .note-box {
//               border: 2px dotted #000;
//               padding: 4px 6px;
//               margin: 6px 0;
//             }
//             .note-box p { font-size: 10px; text-align: justify; line-height: 1.4; }

//             /* Title */
//             .cert-title {
//               text-align: center;
//               font-size: 18px;
//               font-weight: 800;
//               text-transform: uppercase;
//               text-decoration: underline;
//               text-underline-offset: 5px;
//               margin: 8px 0;
//               letter-spacing: 0.05em;
//             }

//             /* Data Rows */
//             .data-row { display: flex; align-items: flex-end; margin-bottom: 14px; }
//             .data-row .label { 
//               font-size: 12px; 
//               font-weight: 600; 
//               color: #000;
//               white-space: nowrap;
//               flex-shrink: 0;
//               text-align: left;
//               margin-right: 6px;
//             }
//             .data-row .value { 
//               font-size: 12px; 
//               font-weight: 500; 
//               color: #000;
//               border-bottom: 1px solid #000;
//               padding: 0 6px;
//               flex: 1;
//               min-height: 1.4em;
//               line-height: 1.2;
//               white-space: nowrap;
//               overflow: hidden;
//               text-overflow: ellipsis;
//             }

//             /* Name Row */
//             .name-row-wrapper { display: flex; align-items: flex-end; margin-bottom: 16px; }
//             .name-label { font-size: 12px; font-weight: 600; margin-right: 6px; flex-shrink: 0; width: 140px; }
//             .name-row { display: flex; flex: 1; gap: 15px; border-bottom: 1px solid #000; padding-bottom: 2px; }
//             .name-item { flex: 1; text-align: center; }
//             .name-item .name { font-size: 13px; font-weight: 700; text-transform: uppercase; }
//             .name-item .sub { font-size: 10px; color: #555; }

//             /* Flex Row */
//             .flex-row { display: flex; flex-wrap: nowrap; margin-bottom: 0; }
//             .flex-row .data-row { flex: 1; }
            
//             /* Certification */
//             .cert-text { text-align: center; margin-top: 15px; margin-bottom: 4px; font-size: 12px; color: #000; }

//             /* Footer */
//             .footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 30px; }
//             .footer .left { display: flex; flex-direction: column; gap: 4px; }
//             .footer .left .row { display: flex; align-items: baseline; }
//             .footer .left .row .lbl { width: 45px; font-size: 12px; font-weight: 500;}
//             .footer .left .row .cln { font-size: 12px; margin-left: 2px; font-weight: 600; margin-right: 6px; }
//           </style>
//         </head>
//         <body>
//           <div class="container">
//             <!-- Watermark -->
//             <img src="${API_URL.replace("/api", "")}/assets/logo.png" style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 400px; height: 400px; border-radius: 50%; opacity: 0.05; z-index: 0;" />
//             <div class="content">
//               <div class="content-body">
//                 <!-- Header -->
//                 <div class="header-flex">
//                   <img class="header-logo" src="${API_URL.replace("/api", "")}/assets/logo.png" />
//                   <div class="header">
//                     <div class="society">S.F.S Education Society, Nagpur</div>
//                     <div class="school-name">${d.school_name || "St. Francis De Sales Pre-Primary School"}</div>
//                     <div class="address">${d.school_address || "Residency Road, Sadar, Nagpur-440 001"}</div>
//                     <div class="address-small">Ph.: ${d.school_phone || ""}, Email : ${d.school_email || ""}</div>
//                     <div class="address-small">Maharashtra State Board of Education, Pune (Nagpur Division)</div>
//                     <div class="address-small">${d.school_recognition || ""}</div>
//                     <div class="address-small">Medium : ${d.school_medium || "English"}</div>
//                   </div>
//                 </div>

//                 <!-- Top Meta -->
//                 <div class="top-meta">
//                   <div class="left">
//                     <div>Sr. No. ${(() => {
//         const num = d.serial_number || d.leaving_certificate_id;
//         if (!d.session_start_year) return num;
//         return `${num}/${String(d.session_start_year).slice(-2)}-${String(d.session_end_year).slice(-2)}`;
//                     })()}</div>
//                     <div>U-dise No. ${d.udise_number || ""}</div>
//                   </div>
//                   <div class="right">
//                     <div>General Register No. : ${d.register_number || d.admission_number}</div>
//                     ${d.index_number ? `<div>Index No. : ${d.index_number}</div>` : ""}
//                   </div>
//                 </div>

//                 <!-- Note -->
//                 <div class="note-box">
//                   <p>NOTE: No change in any entry in this certificate shall be made except by the authority issuing it and any infringement of this requirement is liable to involve the imposition of penalty such as that of rustication. (Vide Chapter-II, Section-III. Rule - 17)</p>
//                 </div>

//                 <!-- Title -->
//                 <div class="cert-title">School Leaving Certificate</div>

//                 <!-- Row 1 -->
//                 <div class="flex-row">
//                   <div class="data-row" style="flex: 0 0 55%; padding-right: 8px;">
//                     <span class="label" style="width:140px;">Student ID</span>
//                     <span class="value" style="font-size: 14px;">${d.uid_number || ""}</span>
//                   </div>
//                   <div class="data-row" style="flex: 1;">
//                     <span class="label" style="width:85px;">PEN Id.</span>
//                     <span class="value" style="font-size: 14px;">${d.pen_number || ""}</span>
//                   </div>
//                 </div>

//                 <!-- Row 2 -->
//                 <div class="flex-row">
//                   <div class="data-row" style="flex: 0 0 55%; padding-right: 8px;">
//                     <span class="label" style="width:140px;">Aadhar card No.</span>
//                     <span class="value" style="font-size: 14px;">${d.aadhar_card || ""}</span>
//                   </div>
//                   <div class="data-row" style="flex: 1;">
//                     <span class="label" style="width:85px;">Apaar Id.</span>
//                     <span class="value" style="font-size: 14px;">${d.apaar_id || ""}</span>
//                   </div>
//                 </div>

//                 <!-- Row 3: Name -->
//                 <div class="name-row-wrapper">
//                   <div class="name-label">Student's Full Name</div>
//                   <div class="name-row">
//                     <div class="name-item">
//                       <div class="name">${(d.first_name || "").toUpperCase()}</div>
//                       <div class="sub">(Student's Name)</div>
//                     </div>
//                     <div class="name-item">
//                       <div class="name">${(d.father_name || "").toUpperCase()}</div>
//                       <div class="sub">(Father's Name)</div>
//                     </div>
//                     <div class="name-item">
//                       <div class="name">${(d.last_name || "").toUpperCase()}</div>
//                       <div class="sub">(Surname)</div>
//                     </div>
//                   </div>
//                 </div>

//                 <!-- Row 4 -->
//                 <div class="flex-row">
//                   <div class="data-row" style="flex: 0 0 55%; padding-right: 8px;">
//                     <span class="label" style="width:140px;">Mother Name</span>
//                     <span class="value">${(d.mother_name || "").toUpperCase()}</span>
//                   </div>
//                   <div class="data-row" style="flex: 1;">
//                     <span class="label" style="width:85px;">Mother Tongue</span>
//                     <span class="value">${(d.mother_tongue || "").toUpperCase()}</span>
//                   </div>
//                 </div>

//                 <!-- Row 5 -->
//                 <div class="flex-row">
//                   <div class="data-row" style="flex: 0 0 42%; padding-right: 8px;">
//                     <span class="label" style="width:140px;">Religion</span>
//                     <span class="value">${(d.religion || "").toUpperCase()}</span>
//                   </div>
//                   <div class="data-row" style="flex: 0 0 33%; padding-right: 8px;">
//                     <span class="label" style="width:40px;">Caste</span>
//                     <span class="value">${(d.caste || "").toUpperCase()}</span>
//                   </div>
//                   <div class="data-row" style="flex: 1;">
//                     <span class="label" style="width:50px;">Sub Caste</span>
//                     <span class="value">${(d.sub_caste || "").toUpperCase()}</span>
//                   </div>
//                 </div>

//                 <!-- Row 6 -->
//                 <div class="flex-row">
//                   <div class="data-row" style="flex: 0 0 75%; padding-right: 8px;">
//                     <span class="label" style="width:140px;">Place of Birth</span>
//                     <span class="value">${(d.place_of_birth || "").toUpperCase()}</span>
//                   </div>
//                   <div class="data-row" style="flex: 1;">
//                     <span class="label" style="width:50px;">Gender</span>
//                     <span class="value">${d.gender || ""}</span>
//                   </div>
//                 </div>

//                 <!-- Row 7 -->
//                 <div class="flex-row">
//                   <div class="data-row" style="flex: 0 0 42%; padding-right: 8px;">
//                     <span class="label" style="width:140px;">Nationality</span>
//                     <span class="value">${d.nationality || ""}</span>
//                   </div>
//                   <div class="data-row" style="flex: 0 0 33%; padding-right: 8px;">
//                     <span class="label" style="width:40px;">State</span>
//                     <span class="value">${d.state || ""}</span>
//                   </div>
//                   <div class="data-row" style="flex: 1;">
//                     <span class="label" style="width:50px;">Country</span>
//                     <span class="value">${d.country || ""}</span>
//                   </div>
//                 </div>

//                 <!-- Row 8 -->
//                 <div class="data-row">
//                   <span class="label" style="width:140px;">Date of Birth (In figure)</span>
//                   <span class="value">${fmtDate(d.date_of_birth)}</span>
//                 </div>
                
//                 <!-- Row 9 -->
//                 <div class="data-row">
//                   <span class="label" style="width:140px;">Date of Birth (In words)</span>
//                   <span class="value">${dateWords}</span>
//                 </div>

//                 <!-- Row 10 -->
//                 <div class="flex-row">
//                   <div class="data-row" style="flex: 0 0 75%; padding-right: 8px;">
//                     <span class="label" style="width:140px;">Last School Attended</span>
//                     <span class="value">${(d.last_school_attended || d.student_last_school || "").toUpperCase()}</span>
//                   </div>
//                   <div class="data-row" style="flex: 1;">
//                     <span class="label" style="width:50px;">Class</span>
//                     <span class="value">${(d.student_last_school_class || "").toUpperCase()}</span>
//                   </div>
//                 </div>

//                 <!-- Row 11 -->
//                 <div class="flex-row">
//                   <div class="data-row" style="flex: 0 0 75%; padding-right: 8px;">
//                     <span class="label" style="width:225px;">Date of admission in this school</span>
//                     <span class="value">${fmtDate(d.admission_date)}</span>
//                   </div>
//                   <div class="data-row" style="flex: 1;">
//                     <span class="label" style="width:50px;">Class</span>
//                     <span class="value">${d.class_joined || d.class_id || d.student_class || ""}</span>
//                   </div>
//                 </div>

//                 ${!isSample ? `
//                 <!-- Row 12 -->
//                 <div class="flex-row">
//                   <div class="data-row" style="flex: 0 0 75%; padding-right: 8px;">
//                     <span class="label" style="width:140px;">Progress in studies</span>
//                     <span class="value">${d.progress_in_studies || ""}</span>
//                   </div>
//                   <div class="data-row" style="flex: 1;">
//                     <span class="label" style="width:50px;">Conduct</span>
//                     <span class="value">${d.conduct || ""}</span>
//                   </div>
//                 </div>
//                 ` : ""}

//                 ${!isSample ? `
//                 <!-- Row 13 -->
//                 <div class="data-row" style="margin-bottom: 12px;">
//                   <span class="label" style="width:140px;">Date of Leaving School</span>
//                   <span class="value" style="font-size: 13px;">${fmtDate(d.date_of_leaving)}</span>
//                 </div>
//                 ` : ""}

//                 <!-- Row 14 -->
//                 <div class="data-row">
//                   <span class="label" style="width:225px;">Standard in which studying and since when</span>
//                   <span class="value">${classSince}</span>
//                 </div>

//                 ${!isSample ? `
//                 <!-- Row 15 -->
//                 <div class="data-row">
//                   <span class="label" style="width:225px;">Reason for Leaving School</span>
//                   <span class="value">${(d.reason_of_leaving || "").toUpperCase()}</span>
//                 </div>
//                 ` : ""}

//                 ${!isSample ? `
//                 <!-- Row 16 -->
//                 <div class="data-row">
//                   <span class="label" style="width:225px;">Remarks</span>
//                   <span class="value">${(d.remarks || "").toUpperCase()}</span>
//                 </div>
//                 ` : ""}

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
//               </div>
//             </div>
//           </div>
//         </body>
//       </html>
//     `;
//       };

//     // ─── Render ─────────────────────────────────────────────
//     if (loading) {
//       return (
//         <SafeAreaView style={[styles.container, styles.center]}>
//           <ActivityIndicator size="large" color="#0C1A22" />
//           <Text style={styles.loadingText}>Loading certificate...</Text>
//         </SafeAreaView>
//       );
//     }

//     if (!data) {
//       return (
//         <SafeAreaView style={[styles.container, styles.center]}>
//           <Text style={styles.errorText}>Certificate not found.</Text>
//           <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
//             <Text style={styles.backBtnText}>Go Back</Text>
//           </TouchableOpacity>
//         </SafeAreaView>
//       );
//     }

//     const fmtDate = (dt) => (dt ? new Date(dt).toLocaleDateString("en-IN") : "");
//     const dateWords = dateToWords(data.date_of_birth);
//     const classSince = (() => {
//       const c = (data.class_joined || "").toUpperCase();
//       const namedClasses = ["NURSERY", "JR KG", "SR KG"];
//       const classStr = namedClasses.includes(c) ? c : c ? `${c} CLASS` : "";
//       if (!classStr) return "";
//       const admDate = data.admission_date ? new Date(data.admission_date) : null;
//       if (!admDate || isNaN(admDate)) return classStr;
//       const monthName = admDate
//         .toLocaleString("en-IN", { month: "long" })
//         .toUpperCase();
//       const year = admDate.getFullYear();
//       return `${classStr} SINCE ${monthName} ${year}`;
//     })();

//     const isSample = data.type === 'Sample Leaving Certificate';

//     return (
//       <SafeAreaView style={styles.container}>
//         {/* ─── Header ──────────────────────────────────────────── */}
//         <View style={styles.header}>
//           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonHeader}>
//             <Ionicons name="arrow-back" size={26} color="#111827" />
//           </TouchableOpacity>
//           <Text style={styles.headerTitle}>Leaving Certificate</Text>
//           <TouchableOpacity style={styles.printButton} onPress={handlePrint} disabled={printLoading}>
//             {printLoading ? (
//               <ActivityIndicator size="small" color="#fff" />
//             ) : (
//               <>
//                 <Ionicons name="print-outline" size={20} color="#fff" />
//                 <Text style={styles.printButtonText}>Print</Text>
//               </>
//             )}
//           </TouchableOpacity>
//         </View>

//         {/* ─── Certificate ────────────────────────────────────── */}
//         <ScrollView
//           contentContainerStyle={styles.scrollContent}
//           showsVerticalScrollIndicator={false}
//         >
//             <View style={styles.certContainer}>
//             {/* Watermark Logo */}
//             <Image
//               source={require("../../../assets/logo.png")}
//               style={styles.watermark}
//               resizeMode="contain"
//             />

//             {/* School Header */}
//             <View style={styles.schoolHeader}>
//               <Text style={styles.society}>S.F.S Education Society, Nagpur</Text>
//               <Text style={styles.schoolName}>
//                 {data.school_name || "St. Francis De Sales Pre-Primary School"}
//               </Text>
//               <Text style={styles.address}>
//                 {data.school_address || "Residency Road, Sadar, Nagpur-440 001"}
//               </Text>
//               <Text style={styles.addressSmall}>
//                 Ph.: {data.school_phone || ""}, Email : {data.school_email || ""}
//               </Text>
//               <Text style={styles.addressSmall}>
//                 Maharashtra State Board of Education, Pune (Nagpur Division)
//               </Text>
//               <Text style={styles.addressSmall}>{data.school_recognition || ""}</Text>
//               <Text style={styles.addressSmall}>Medium : {data.school_medium || "English"}</Text>
//             </View>

//             {/* Top Meta */}
//             <View style={styles.topMeta}>
//               <View>
//                 <Text style={styles.metaText}>
//                   Sr. No. {(() => {
//                     const num = data.serial_number || data.leaving_certificate_id;
//                     if (!data.session_start_year) return num;
//                     return `${num}/${String(data.session_start_year).slice(-2)}-${String(data.session_end_year).slice(-2)}`;
//                   })()}
//                 </Text>
//                 <Text style={styles.metaText}>U-dise No. {data.udise_number || ""}</Text>
//               </View>
//               <View style={styles.topMetaRight}>
//                 <Text style={styles.metaText}>
//                   General Register No. : {data.register_number || data.admission_number}
//                 </Text>
//                 {data.index_number && (
//                   <Text style={styles.metaText}>Index No. : {data.index_number}</Text>
//                 )}
//               </View>
//             </View>

//             {/* Note */}
//             <View style={styles.noteBox}>
//               <Text style={styles.noteText}>
//                 NOTE: No change in any entry in this certificate shall be made except by the
//                 authority issuing it and any infringement of this requirement is liable to
//                 involve the imposition of penalty such as that of rustication. (Vide
//                 Chapter-II, Section-III. Rule - 17)
//               </Text>
//             </View>

//             {/* Title */}
//             <Text style={styles.certTitle}>School Leaving Certificate</Text>

//             {/* Data Fields */}
//             <View style={styles.dataSection}>

//               {/* Row 1 */}
//               <View style={styles.flexRow}>
//                 <View style={[styles.dataRow, { flex: 0.55, paddingRight: 8 }]}>
//                   <Text style={[styles.dataLabel, { width: 90 }]}>Student ID</Text>
//                   <Text style={styles.dataValue} numberOfLines={1}>{data.uid_number || ""}</Text>
//                 </View>
//                   <View style={[styles.dataRow, { flex: 1 }]}>
//                     <Text style={[styles.dataLabel, { width: 65 }]}>PEN Id.</Text>
//                     <Text style={styles.dataValue} numberOfLines={1}>{data.pen_number || ""}</Text>
//                   </View>
//               </View>

//               {/* Row 2 */}
//               <View style={styles.flexRow}>
//                 <View style={[styles.dataRow, { flex: 0.55, paddingRight: 8 }]}>
//                   <Text style={[styles.dataLabel, { width: 90 }]}>Aadhar card No.</Text>
//                   <Text style={styles.dataValue} numberOfLines={1}>{data.aadhar_card || ""}</Text>
//                 </View>
//                   <View style={[styles.dataRow, { flex: 1 }]}>
//                     <Text style={[styles.dataLabel, { width: 65 }]}>Apaar Id.</Text>
//                     <Text style={styles.dataValue} numberOfLines={1}>{data.apaar_id || ""}</Text>
//                   </View>
//               </View>

//               {/* Name Row */}
//               <View style={[styles.dataRow, { alignItems: 'flex-start' }]}>
//                 <Text style={[styles.dataLabel, { width: 90, marginTop: 2 }]}>Student's Full Name</Text>
//                 <View style={styles.nameRow}>
//                   <View style={styles.nameItem}>
//                     <Text style={styles.nameValue}>
//                       {(data.first_name || "").toUpperCase()}
//                     </Text>
//                     <Text style={styles.nameSub}>(Student's Name)</Text>
//                   </View>
//                   <View style={styles.nameItem}>
//                     <Text style={styles.nameValue}>
//                       {(data.father_name || "").toUpperCase()}
//                     </Text>
//                     <Text style={styles.nameSub}>(Father's Name)</Text>
//                   </View>
//                   <View style={styles.nameItem}>
//                     <Text style={styles.nameValue}>
//                       {(data.last_name || "").toUpperCase()}
//                     </Text>
//                     <Text style={styles.nameSub}>(Surname)</Text>
//                   </View>
//                 </View>
//               </View>

//               {/* Row 4: Mother */}
//               <View style={styles.flexRow}>
//                 <View style={[styles.dataRow, { flex: 0.55, paddingRight: 8 }]}>
//                   <Text style={[styles.dataLabel, { width: 90 }]}>Mother Name</Text>
//                   <Text style={styles.dataValue} numberOfLines={1}>
//                     {(data.mother_name || "").toUpperCase()}
//                   </Text>
//                 </View>
//                 <View style={[styles.dataRow, { flex: 1 }]}>
//                   <Text style={[styles.dataLabel, { width: 85 }]}>Mother Tongue</Text>
//                   <Text style={styles.dataValue} numberOfLines={1}>
//                     {(data.mother_tongue || "").toUpperCase()}
//                   </Text>
//                 </View>
//               </View>

//               {/* Row 5: Religion, Caste, Sub Caste */}
//               <View style={styles.flexRow}>
//                 <View style={[styles.dataRow, { flex: 0.42, paddingRight: 8 }]}>
//                   <Text style={[styles.dataLabel, { width: 60 }]}>Religion</Text>
//                   <Text style={styles.dataValue} numberOfLines={1}>
//                     {(data.religion || "").toUpperCase()}
//                   </Text>
//                 </View>
//                 <View style={[styles.dataRow, { flex: 0.33, paddingRight: 8 }]}>
//                   <Text style={[styles.dataLabel, { width: 40 }]}>Caste</Text>
//                   <Text style={styles.dataValue} numberOfLines={1}>
//                     {(data.caste || "").toUpperCase()}
//                   </Text>
//                 </View>
//                 <View style={[styles.dataRow, { flex: 1 }]}>
//                   <Text style={[styles.dataLabel, { width: 65 }]}>Sub Caste</Text>
//                   <Text style={styles.dataValue} numberOfLines={1}>
//                     {(data.sub_caste || "").toUpperCase()}
//                   </Text>
//                 </View>
//               </View>

//               {/* Row 6: Place of Birth, Gender */}
//               <View style={styles.flexRow}>
//                 <View style={[styles.dataRow, { flex: 0.75, paddingRight: 8 }]}>
//                   <Text style={[styles.dataLabel, { width: 90 }]}>Place of Birth</Text>
//                   <Text style={styles.dataValue} numberOfLines={1}>
//                     {(data.place_of_birth || "").toUpperCase()}
//                   </Text>
//                 </View>
//                 <View style={[styles.dataRow, { flex: 1 }]}>
//                   <Text style={[styles.dataLabel, { width: 50 }]}>Gender</Text>
//                   <Text style={styles.dataValue} numberOfLines={1}>{data.gender || ""}</Text>
//                 </View>
//               </View>

//               {/* Row 7: Nationality, State, Country */}
//               <View style={styles.flexRow}>
//                 <View style={[styles.dataRow, { flex: 0.42, paddingRight: 8 }]}>
//                   <Text style={[styles.dataLabel, { width: 70 }]}>Nationality</Text>
//                   <Text style={styles.dataValue} numberOfLines={1}>{data.nationality || ""}</Text>
//                 </View>
//                 <View style={[styles.dataRow, { flex: 0.33, paddingRight: 8 }]}>
//                   <Text style={[styles.dataLabel, { width: 40 }]}>State</Text>
//                   <Text style={styles.dataValue} numberOfLines={1}>{data.state || ""}</Text>
//                 </View>
//                 <View style={[styles.dataRow, { flex: 1 }]}>
//                   <Text style={[styles.dataLabel, { width: 50 }]}>Country</Text>
//                   <Text style={styles.dataValue} numberOfLines={1}>{data.country || ""}</Text>
//                 </View>
//               </View>

//               {/* Row 8: DOB in figure */}
//               <View style={styles.dataRow}>
//                 <Text style={[styles.dataLabel, { width: 145 }]}>
//                   Date of Birth (In figure)
//                 </Text>
//                 <Text style={styles.dataValue}>{fmtDate(data.date_of_birth)}</Text>
//               </View>

//               {/* Row 9: DOB in words */}
//               <View style={styles.dataRow}>
//                 <Text style={[styles.dataLabel, { width: 145 }]}>
//                   Date of Birth (In words)
//                 </Text>
//                 <Text style={styles.dataValue} numberOfLines={1}>{dateWords}</Text>
//               </View>

//               {/* Row 10: Last School */}
//               <View style={styles.flexRow}>
//                 <View style={[styles.dataRow, { flex: 0.75, paddingRight: 8 }]}>
//                   <Text style={[styles.dataLabel, { width: 130 }]}>
//                     Last School Attended
//                   </Text>
//                   <Text style={styles.dataValue} numberOfLines={1}>
//                     {(data.last_school_attended || data.student_last_school || "")
//                       .toUpperCase()}
//                   </Text>
//                 </View>
//                 <View style={[styles.dataRow, { flex: 1 }]}>
//                   <Text style={[styles.dataLabel, { width: 40 }]}>Class</Text>
//                   <Text style={styles.dataValue} numberOfLines={1}>
//                     {(data.student_last_school_class || "").toUpperCase()}
//                   </Text>
//                 </View>
//               </View>

//               {/* Row 11: Admission */}
//               <View style={styles.flexRow}>
//                 <View style={[styles.dataRow, { flex: 0.75, paddingRight: 8 }]}>
//                   <Text style={[styles.dataLabel, { width: 180 }]}>
//                     Date of admission in this school
//                   </Text>
//                   <Text style={styles.dataValue} numberOfLines={1}>{fmtDate(data.admission_date)}</Text>
//                 </View>
//                 <View style={[styles.dataRow, { flex: 1 }]}>
//                   <Text style={[styles.dataLabel, { width: 40 }]}>Class</Text>
//                   <Text style={styles.dataValue} numberOfLines={1}>{data.class_joined || data.class_id || data.student_class || ""}</Text>
//                 </View>
//               </View>

//               {/* Row 12: Progress, Conduct */}
//               {!isSample && (
//                 <View style={styles.flexRow}>
//                   <View style={[styles.dataRow, { flex: 0.75, paddingRight: 8 }]}>
//                     <Text style={[styles.dataLabel, { width: 130 }]}>
//                       Progress in studies
//                     </Text>
//                     <Text style={styles.dataValue} numberOfLines={1}>{data.progress_in_studies || ""}</Text>
//                   </View>
//                   <View style={[styles.dataRow, { flex: 1 }]}>
//                     <Text style={[styles.dataLabel, { width: 60 }]}>Conduct</Text>
//                     <Text style={styles.dataValue} numberOfLines={1}>{data.conduct || ""}</Text>
//                   </View>
//                 </View>
//               )}

//               {/* Row 13: Date of Leaving */}
//               {!isSample && (
//                 <View style={styles.dataRow}>
//                   <Text style={[styles.dataLabel, { width: 145 }]}>
//                     Date of Leaving School
//                   </Text>
//                   <Text style={[styles.dataValue, { fontWeight: '700' }]}>
//                     {fmtDate(data.date_of_leaving)}
//                   </Text>
//                 </View>
//               )}

//               {/* Row 14: Standard since when */}
//               <View style={styles.dataRow}>
//                 <Text style={[styles.dataLabel, { width: 230 }]}>
//                   Standard in which studying and since when
//                 </Text>
//                 <Text style={styles.dataValue} numberOfLines={1}>{classSince}</Text>
//               </View>

//               {/* Row 15: Reason */}
//               {!isSample && (
//                 <View style={styles.dataRow}>
//                   <Text style={[styles.dataLabel, { width: 155 }]}>
//                     Reason for Leaving School
//                   </Text>
//                   <Text style={styles.dataValue} numberOfLines={1}>
//                     {(data.reason_of_leaving || "").toUpperCase()}
//                   </Text>
//                 </View>
//               )}

//               {/* Row 16: Remarks */}
//               {!isSample && (
//                 <View style={styles.dataRow}>
//                   <Text style={[styles.dataLabel, { width: 70 }]}>Remarks</Text>
//                   <Text style={styles.dataValue} numberOfLines={1}>
//                     {(data.remarks || "").toUpperCase()}
//                   </Text>
//                 </View>
//               )}
//             </View>

//             {/* Certification */}
//             <Text style={styles.certText}>
//               Certified that the above information is in accordance with the school
//               General Register No. {data.register_number || data.admission_number}
//             </Text>

//             {/* Footer */}
//             <View style={styles.footer}>
//               <View style={styles.footerLeft}>
//                 <View style={styles.footerRow}>
//                   <Text style={styles.footerLabel}>Date</Text>
//                   <Text style={styles.footerColon}>:</Text>
//                 </View>
//                 <View style={styles.footerRow}>
//                   <Text style={styles.footerLabel}>Clerk</Text>
//                   <Text style={styles.footerColon}>:</Text>
//                 </View>
//               </View>
//               <View style={styles.headmasterContainer}>
//                 <Text style={styles.headmasterText}></Text>
//               </View>
//             </View>
//           </View>
//         </ScrollView>
//       </SafeAreaView>
//     );
//   }

//   // ─── Styles ──────────────────────────────────────────────
//   const styles = StyleSheet.create({
//     container: {
//       flex: 1,
//       backgroundColor: "#f0f0f0",
//     },
//     center: {
//       flex: 1,
//       justifyContent: "center",
//       alignItems: "center",
//       paddingHorizontal: 20,
//     },
//     loadingText: {
//       marginTop: 16,
//       color: "#6b7280",
//       fontSize: 14,
//     },
//     errorText: {
//       fontSize: 16,
//       color: "#6b7280",
//       marginBottom: 16,
//     },
//     backBtn: {
//       backgroundColor: "#0C1A22",
//       paddingHorizontal: 20,
//       paddingVertical: 10,
//       borderRadius: 8,
//     },
//     backBtnText: {
//       color: "#fff",
//       fontWeight: "600",
//     },

//     header: {
//       flexDirection: "row",
//       alignItems: "center",
//       backgroundColor: "#fff",
//       paddingHorizontal: 16,
//       paddingVertical: 12,
//       borderBottomWidth: 1,
//       borderBottomColor: "#e2e8f0",
//     },
//     backButtonHeader: {
//       padding: 4,
//     },
//     headerTitle: {
//       fontSize: 18,
//       fontWeight: "700",
//       color: "#0C1A22",
//       flex: 1,
//       marginLeft: 8,
//     },
//     printButton: {
//       flexDirection: "row",
//       alignItems: "center",
//       backgroundColor: "#1B3A50",
//       paddingHorizontal: 12,
//       paddingVertical: 8,
//       borderRadius: 8,
//       gap: 4,
//     },
//     printButtonText: {
//       color: "#fff",
//       fontWeight: "600",
//       fontSize: 14,
//     },

//     scrollContent: {
//       padding: 12,
//       paddingBottom: 30,
//     },

//     certContainer: {
//       backgroundColor: "#fff",
//       borderWidth: 1,
//       borderColor: "#000",
//       paddingHorizontal: 16,
//       paddingVertical: 20,
//       width: "100%",
//       alignSelf: "center",
//       position: "relative",
//       overflow: "hidden",
//     },

//     watermark: {
//       position: "absolute",
//       top: "50%",
//       left: "50%",
//       marginTop: -175,
//       marginLeft: -175,
//       width: 350,
//       height: 350,
//       opacity: 0.05,
//     },

//     schoolHeader: {
//       alignItems: "center",
//       marginBottom: 8,
//     },
//     society: {
//       fontSize: 14,
//       fontWeight: "700",
//       letterSpacing: 0.5,
//     },
//     schoolName: {
//       fontSize: 20,
//       fontWeight: "800",
//       fontFamily: Platform.OS === "ios" ? "Times New Roman" : "serif",
//       textAlign: "center",
//     },
//     address: {
//       fontSize: 13,
//       fontWeight: "600",
//       textAlign: "center",
//     },
//     addressSmall: {
//       fontSize: 12,
//       fontWeight: "600",
//       textAlign: "center",
//       lineHeight: 16,
//     },

//     topMeta: {
//       flexDirection: "row",
//       justifyContent: "space-between",
//       marginVertical: 6,
//     },
//     topMetaRight: {
//       alignItems: "flex-end",
//     },
//     metaText: {
//       fontSize: 12,
//       fontWeight: "500",
//       color: "#000",
//     },

//     noteBox: {
//       borderWidth: 2,
//       borderColor: "#000",
//       borderStyle: "dotted",
//       padding: 4,
//       marginVertical: 8,
//     },
//     noteText: {
//       fontSize: 10,
//       textAlign: "justify",
//       lineHeight: 14,
//       color: "#000",
//     },

//     certTitle: {
//       textAlign: "center",
//       fontSize: 22,
//       fontWeight: "800",
//       textTransform: "uppercase",
//       textDecorationLine: "underline",
//       marginVertical: 8,
//       letterSpacing: 1,
//       color: "#000",
//     },

//     dataSection: {
//       marginVertical: 4,
//     },
//     dataRow: {
//       flexDirection: "row",
//       alignItems: "flex-end",
//       marginBottom: 12,
//     },
//     dataLabel: {
//       fontSize: 12,
//       fontWeight: "600",
//       color: "#000",
//       flexShrink: 0,
//       marginRight: 6,
//     },
//     dataValue: {
//       fontSize: 12,
//       fontWeight: "500",
//       color: "#000",
//       borderBottomWidth: 1,
//       borderBottomColor: "#000",
//       paddingHorizontal: 4,
//       flex: 1,
//       minHeight: 18,
//     },
//     boldLarge: {
//       fontSize: 13,
//       fontWeight: "700",
//     },

//     nameRow: {
//       flexDirection: "row",
//       flex: 1,
//       justifyContent: "space-between",
//       gap: 10,
//       borderBottomWidth: 1,
//       borderBottomColor: "#000",
//       paddingBottom: 2,
//     },
//     nameItem: {
//       flex: 1,
//       alignItems: "center",
//     },
//     nameValue: {
//       fontSize: 13,
//       fontWeight: "700",
//       color: "#000",
//       textAlign: "center",
//     },
//     nameSub: {
//       fontSize: 10,
//       color: "#555",
//       textAlign: "center",
//     },

//     flexRow: {
//       flexDirection: "row",
//       flexWrap: "nowrap",
//     },
//     flexItem: {
//       flex: 1,
//     },

//     certText: {
//       textAlign: "center",
//       marginTop: 15,
//       marginBottom: 4,
//       fontSize: 12,
//       color: "#000",
//       fontWeight: "500",
//     },

//     footer: {
//       flexDirection: "row",
//       justifyContent: "space-between",
//       alignItems: "flex-end",
//       marginTop: 20,
//     },
//     footerLeft: {
//       gap: 4,
//     },
//     footerRow: {
//       flexDirection: "row",
//       alignItems: "baseline",
//       marginBottom: 2,
//     },
//     footerLabel: {
//       fontSize: 12,
//       fontWeight: "500",
//       color: "#000",
//       width: 45,
//     },
//     footerColon: {
//       fontSize: 12,
//       color: "#000",
//       marginLeft: 2,
//       marginRight: 6,
//       fontWeight: "600",
//     },
//     headmasterContainer: {
//       alignItems: "center",
//     },
//     headmasterText: {
//       fontSize: 16,
//       fontWeight: "700",
//       color: "#000",
//       textAlign: "center",
//     },
//   });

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
import { Asset } from "expo-asset";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// The certificate has several 2- and 3-column rows (Religion/Caste/Sub
// Caste, Nationality/State/Country, etc.). On a narrow phone those columns
// get crushed and text wraps mid-word (see "NAGPU R" in the old build).
// Instead of shrinking the document to fit the phone, we render it at a
// fixed, document-like width — same idea as the web/PDF version — and let
// the person pan around it in a horizontal ScrollView. It reads exactly
// like the real certificate instead of a squeezed mobile re-flow.
const CERT_WIDTH = Math.max(780, Math.round(SCREEN_WIDTH * 1.9));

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

// ─── Logo helper ──────────────────────────────────────────
const getLogoBase64 = async () => {
  try {
    const asset = Asset.fromModule(require("../../../assets/logo.png"));
    await asset.downloadAsync();
    const localUri = asset.localUri || asset.uri;
    if (!localUri || localUri.startsWith("http")) {
      console.warn("Logo URI not available locally");
      return null;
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
export default function ViewLeavingCertificateScreen({ navigation, route }) {
  const id = route?.params?.id || route?.params?.documentId || null;
  const certificateId = id || 8;

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [printLoading, setPrintLoading] = useState(false);
  const [sharing, setSharing] = useState(false);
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
        const url = `${API_URL}/documents/leaving-certificate/${certificateId}`;
        const response = await fetch(url);
        if (!response.ok) {
          const errorText = await response.text();
          console.error("API Error:", response.status, errorText);
          throw new Error(`Failed to fetch: ${response.status}`);
        }
        const json = await response.json();

        // Decrypt Aadhar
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
    getLogoBase64().then(setLogoBase64);
  }, [certificateId]);

  // ─── Print / Share ──────────────────────────────────────
  const handlePrint = async () => {
    if (sharing) return;
    if (!data) return;

    setSharing(true);
    setPrintLoading(true);
    try {
      const html = generateCertificateHTML(data, logoBase64);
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
      setSharing(false);
    }
  };

  // ─── HTML Generator ─────────────────────────────────────
  const generateCertificateHTML = (d, logo) => {
    const fmtDate = (dt) => {
      if (!dt) return "";
      const d2 = new Date(dt);
      return `${String(d2.getDate()).padStart(2, "0")}/${String(d2.getMonth() + 1).padStart(2, "0")}/${d2.getFullYear()}`;
    };
    const dateWords = dateToWords(d.date_of_birth);
    const classSince = (() => {
      const c = (d.student_class || d.class_id || "").toUpperCase();
      const namedClasses = ["NURSERY", "JR KG", "SR KG"];
      const classStr = namedClasses.includes(c) ? c : c ? `${c} CLASS` : "";
      if (!classStr) return "";
      const admDate = d.attendance_period_start ? new Date(d.attendance_period_start) : null;
      if (!admDate || isNaN(admDate)) return classStr;
      const monthName = admDate
        .toLocaleString("en-IN", { month: "long" })
        .toUpperCase();
      const year = admDate.getFullYear();
      return `${classStr} SINCE ${monthName} ${year}`;
    })();
    const isSample = d.type === 'Sample Leaving Certificate';

    const logoImg = logo
      ? `<img src="${logo}" alt="School Logo" style="position:absolute; top:50%; left:50%; transform:translate(-50%,-50%); width:400px; height:400px; border-radius:50%; opacity:0.05; z-index:0;" />`
      : '';

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>School Leaving Certificate</title>
          <style>
            @page { margin: 0; size: A4; }
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
              font-family: 'Times New Roman', 'Roboto', serif;
              background: #fff;
              width: 210mm;
              height: 296mm;
              padding: 5mm;
              display: flex;
              justify-content: center;
              overflow: hidden;
            }
            .container {
              width: 100%;
              height: 100%;
              background: #fff;
              border: 1px solid #000;
              padding: 10mm 15mm;
              position: relative;
              overflow: hidden;
            }
            .content { position: relative; z-index: 1; display: flex; flex-direction: column; height: 100%; }
            .content-body { flex: 1; }

            /* Header */
            .header-flex { display: flex; align-items: center; justify-content: center; margin-bottom: 5px; height: 80px; position: relative; }
            .header-logo { position: absolute; left: 0; top: 50%; transform: translateY(-50%); width: 75px; height: 75px; border-radius: 50%; object-fit: cover; }
            .header { text-align: center; }
            .header .society { font-size: 14px; font-weight: 700; letter-spacing: 0.02em; }
            .header .school-name { font-size: 20px; font-weight: 800; font-family: 'Times New Roman', serif; }
            .header .address { font-size: 11px; font-weight: 700; line-height: 1.15; }
            .header .address-small { font-size: 11px; font-weight: 700; line-height: 1.15; }

            /* Top Meta */
            .top-meta { display: flex; justify-content: space-between; font-size: 12px; margin-top: 4px; }
            .top-meta .left { text-align: left; }
            .top-meta .right { text-align: left; }

            /* Note */
            .note-box {
              border: 2px dotted #000;
              padding: 4px 6px;
              margin: 6px 0;
            }
            .note-box p { font-size: 10px; text-align: justify; line-height: 1.4; }

            /* Title */
            .cert-title {
              text-align: center;
              font-size: 18px;
              font-weight: 800;
              text-transform: uppercase;
              text-decoration: underline;
              text-underline-offset: 5px;
              margin: 8px 0;
              letter-spacing: 0.05em;
            }

            /* Data Rows */
            .data-row { display: flex; align-items: flex-end; margin-bottom: 12px; }
            .data-row .label { 
              font-size: 12px; 
              font-weight: 600; 
              color: #000;
              white-space: nowrap;
              flex-shrink: 0;
              text-align: left;
              margin-right: 6px;
            }
            .data-row .value { 
              font-size: 12px; 
              font-weight: 500; 
              color: #000;
              border-bottom: 1px solid #000;
              padding: 0 6px;
              flex: 1;
              min-height: 1.4em;
              line-height: 1.2;
              white-space: nowrap;
              overflow: hidden;
              text-overflow: ellipsis;
            }

            /* Name Row */
            .name-row-wrapper { display: flex; align-items: flex-end; margin-bottom: 14px; }
            .name-label { font-size: 12px; font-weight: 600; margin-right: 6px; flex-shrink: 0; width: 140px; }
            .name-row { display: flex; flex: 1; gap: 15px; border-bottom: 1px solid #000; padding-bottom: 2px; }
            .name-item { flex: 1; text-align: center; }
            .name-item .name { font-size: 13px; font-weight: 700; text-transform: uppercase; }
            .name-item .sub { font-size: 10px; color: #555; }

            .flex-row { display: flex; flex-wrap: nowrap; margin-bottom: 0; }
            .flex-row .data-row { flex: 1; }
            
            /* Certification */
            .cert-text { text-align: center; margin-top: 15px; margin-bottom: 4px; font-size: 12px; color: #000; }

            /* Footer */
            .footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 30px; }
            .footer .left { display: flex; flex-direction: column; gap: 4px; }
            .footer .left .row { display: flex; align-items: baseline; }
            .footer .left .row .lbl { width: 45px; font-size: 12px; font-weight: 500;}
            .footer .left .row .cln { font-size: 12px; margin-left: 2px; font-weight: 600; margin-right: 6px; }
          </style>
        </head>
        <body>
          <div class="container">
            ${logoImg}
            <div class="content">
              <div class="content-body">
                <!-- Header -->
                <div class="header-flex">
                  <img class="header-logo" src="${logo || ''}" />
                  <div class="header">
                    <div class="society">S.F.S Education Society, Nagpur</div>
                    <div class="school-name">${d.school_name || "St. Francis De Sales Pre-Primary School"}</div>
                    <div class="address">${d.school_address || "Residency Road, Sadar, Nagpur-440 001"}</div>
                    <div class="address-small">Ph.: ${d.school_phone || ""}, Email : ${d.school_email || ""}</div>
                    <div class="address-small">Maharashtra State Board of Education, Pune (Nagpur Division)</div>
                    <div class="address-small">${d.school_recognition || ""}</div>
                    <div class="address-small">Medium : ${d.school_medium || "English"}</div>
                  </div>
                </div>

                <!-- Top Meta -->
                <div class="top-meta">
                  <div class="left">
                    <div>Sr. No. ${(() => {
        const num = d.serial_number || d.leaving_certificate_id;
        if (!d.session_start_year) return num;
        return `${num}/${String(d.session_start_year).slice(-2)}-${String(d.session_end_year).slice(-2)}`;
                    })()}</div>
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

                <!-- Row 1 -->
                <div class="flex-row">
                  <div class="data-row" style="flex: 0 0 55%; padding-right: 8px;">
                    <span class="label" style="width:140px;">Student ID</span>
                    <span class="value" style="font-size: 14px;">${d.uid_number || ""}</span>
                  </div>
                  <div class="data-row" style="flex: 1;">
                    <span class="label" style="width:85px;">PEN Id.</span>
                    <span class="value" style="font-size: 14px;">${d.pen_number || ""}</span>
                  </div>
                </div>

                <!-- Row 2 -->
                <div class="flex-row">
                  <div class="data-row" style="flex: 0 0 55%; padding-right: 8px;">
                    <span class="label" style="width:140px;">Aadhar card No.</span>
                    <span class="value" style="font-size: 14px;">${d.aadhar_card || ""}</span>
                  </div>
                  <div class="data-row" style="flex: 1;">
                    <span class="label" style="width:85px;">Apaar Id.</span>
                    <span class="value" style="font-size: 14px;">${d.apaar_id || ""}</span>
                  </div>
                </div>

                <!-- Row 3: Name -->
                <div class="name-row-wrapper">
                  <div class="name-label">Student's Full Name</div>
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
                </div>

                <!-- Row 4 -->
                <div class="flex-row">
                  <div class="data-row" style="flex: 0 0 55%; padding-right: 8px;">
                    <span class="label" style="width:140px;">Mother Name</span>
                    <span class="value">${(d.mother_name || "").toUpperCase()}</span>
                  </div>
                  <div class="data-row" style="flex: 1;">
                    <span class="label" style="width:85px;">Mother Tongue</span>
                    <span class="value">${(d.mother_tongue || "").toUpperCase()}</span>
                  </div>
                </div>

                <!-- Row 5 -->
                <div class="flex-row">
                  <div class="data-row" style="flex: 0 0 42%; padding-right: 8px;">
                    <span class="label" style="width:140px;">Religion</span>
                    <span class="value">${(d.religion || "").toUpperCase()}</span>
                  </div>
                  <div class="data-row" style="flex: 0 0 33%; padding-right: 8px;">
                    <span class="label" style="width:40px;">Caste</span>
                    <span class="value">${(d.caste || "").toUpperCase()}</span>
                  </div>
                  <div class="data-row" style="flex: 1;">
                    <span class="label" style="width:50px;">Sub Caste</span>
                    <span class="value">${(d.sub_caste || "").toUpperCase()}</span>
                  </div>
                </div>

                <!-- Row 6 -->
                <div class="flex-row">
                  <div class="data-row" style="flex: 0 0 75%; padding-right: 8px;">
                    <span class="label" style="width:140px;">Place of Birth</span>
                    <span class="value">${(d.place_of_birth || "").toUpperCase()}</span>
                  </div>
                  <div class="data-row" style="flex: 1;">
                    <span class="label" style="width:50px;">Gender</span>
                    <span class="value">${d.gender || ""}</span>
                  </div>
                </div>

                <!-- Row 7 -->
                <div class="flex-row">
                  <div class="data-row" style="flex: 0 0 42%; padding-right: 8px;">
                    <span class="label" style="width:140px;">Nationality</span>
                    <span class="value">${d.nationality || ""}</span>
                  </div>
                  <div class="data-row" style="flex: 0 0 33%; padding-right: 8px;">
                    <span class="label" style="width:40px;">State</span>
                    <span class="value">${d.state || ""}</span>
                  </div>
                  <div class="data-row" style="flex: 1;">
                    <span class="label" style="width:50px;">Country</span>
                    <span class="value">${d.country || ""}</span>
                  </div>
                </div>

                <!-- Row 8 -->
                <div class="data-row">
                  <span class="label" style="width:140px;">Date of Birth (In figure)</span>
                  <span class="value">${fmtDate(d.date_of_birth)}</span>
                </div>
                
                <!-- Row 9 -->
                <div class="data-row">
                  <span class="label" style="width:140px;">Date of Birth (In words)</span>
                  <span class="value">${dateWords}</span>
                </div>

                <!-- Row 10 -->
                <div class="flex-row">
                  <div class="data-row" style="flex: 0 0 75%; padding-right: 8px;">
                    <span class="label" style="width:140px;">Last School Attended</span>
                    <span class="value">${(d.last_school_attended || d.student_last_school || "").toUpperCase()}</span>
                  </div>
                  <div class="data-row" style="flex: 1;">
                    <span class="label" style="width:50px;">Class</span>
                    <span class="value">${(d.student_last_school_class || "").toUpperCase()}</span>
                  </div>
                </div>

                <!-- Row 11 -->
                <div class="flex-row">
                  <div class="data-row" style="flex: 0 0 75%; padding-right: 8px;">
                    <span class="label" style="width:225px;">Date of admission in this school</span>
                    <span class="value">${fmtDate(d.admission_date)}</span>
                  </div>
                  <div class="data-row" style="flex: 1;">
                    <span class="label" style="width:50px;">Class</span>
                    <span class="value">${d.class_joined || d.class_id || d.student_class || ""}</span>
                  </div>
                </div>

                ${!isSample ? `
                <!-- Row 12 -->
                <div class="flex-row">
                  <div class="data-row" style="flex: 0 0 75%; padding-right: 8px;">
                    <span class="label" style="width:140px;">Progress in studies</span>
                    <span class="value">${d.progress_in_studies || ""}</span>
                  </div>
                  <div class="data-row" style="flex: 1;">
                    <span class="label" style="width:50px;">Conduct</span>
                    <span class="value">${d.conduct || ""}</span>
                  </div>
                </div>
                ` : ""}

                ${!isSample ? `
                <!-- Row 13 -->
                <div class="data-row" style="margin-bottom: 12px;">
                  <span class="label" style="width:140px;">Date of Leaving School</span>
                  <span class="value" style="font-size: 13px;">${fmtDate(d.date_of_leaving)}</span>
                </div>
                ` : ""}

                <!-- Row 14 -->
                <div class="data-row">
                  <span class="label" style="width:225px;">Standard in which studying and since when</span>
                  <span class="value">${classSince}</span>
                </div>

                ${!isSample ? `
                <!-- Row 15 -->
                <div class="data-row">
                  <span class="label" style="width:225px;">Reason for Leaving School</span>
                  <span class="value">${(d.reason_of_leaving || "").toUpperCase()}</span>
                </div>
                ` : ""}

                ${!isSample ? `
                <!-- Row 16 -->
                <div class="data-row">
                  <span class="label" style="width:225px;">Remarks</span>
                  <span class="value">${(d.remarks || "").toUpperCase()}</span>
                </div>
                ` : ""}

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
                    <span style="font-size:12px; border-bottom:1px solid #000; padding:0 6px; min-width:80px;">&nbsp;</span>
                  </div>
                  <div class="row">
                    <span class="lbl">Clerk</span>
                    <span class="cln">:</span>
                    <span style="font-size:12px; border-bottom:1px solid #000; padding:0 6px; min-width:80px;">&nbsp;</span>
                  </div>
                </div>
                <div style="text-align:center;">
                  <div style="font-size:16px; font-weight:700;">Head Master</div>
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
  const dateWords = dateToWords(data.date_of_birth);
  const classSince = (() => {
    const c = (data.class_joined || data.student_class || "").toUpperCase();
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
  const isSample = data.type === 'Sample Leaving Certificate';

  return (
    <SafeAreaView style={styles.container}>
      {/* ─── Header ──────────────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonHeader}>
          <Ionicons name="arrow-back" size={26} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Leaving Certificate</Text>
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

      <Text style={styles.scrollHint}>
        <Ionicons name="swap-horizontal" size={12} color="#94A3B8" /> Swipe sideways to see the full certificate
      </Text>

      {/* ─── Certificate ────────────────────────────────────── */}
      {/*
        Outer ScrollView handles vertical scrolling of the whole page.
        Inner horizontal ScrollView holds the certificate at a fixed,
        document-like width (CERT_WIDTH) so its 2/3-column rows always have
        enough room and never wrap mid-word like they did before. This is
        the same idea as viewing a PDF on a phone: you pan around a
        full-size page instead of the page being squeezed to fit.
      */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator
          style={styles.horizontalScroll}
          contentContainerStyle={styles.horizontalScrollContent}
        >
          <View style={[styles.certContainer, { width: CERT_WIDTH }]}>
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
                  Sr. No. {(() => {
                    const num = data.serial_number || data.leaving_certificate_id;
                    if (!data.session_start_year) return num;
                    return `${num}/${String(data.session_start_year).slice(-2)}-${String(data.session_end_year).slice(-2)}`;
                  })()}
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

            {/* Data Rows */}
            <View style={styles.dataSection}>
              {/* Row 1: Student ID & PEN */}
              <View style={styles.flexRow}>
                <View style={[styles.dataRow, { flex: 0.55, paddingRight: 8 }]}>
                  <Text style={[styles.dataLabel, { width: 90 }]}>Student ID</Text>
                  <Text style={styles.dataValue} numberOfLines={1}>{data.uid_number || ""}</Text>
                </View>
                <View style={[styles.dataRow, { flex: 1 }]}>
                  <Text style={[styles.dataLabel, { width: 65 }]}>PEN Id.</Text>
                  <Text style={styles.dataValue} numberOfLines={1}>{data.pen_number || ""}</Text>
                </View>
              </View>

              {/* Row 2: Aadhar & Apaar */}
              <View style={styles.flexRow}>
                <View style={[styles.dataRow, { flex: 0.55, paddingRight: 8 }]}>
                  <Text style={[styles.dataLabel, { width: 90 }]}>Aadhar card No.</Text>
                  <Text style={styles.dataValue} numberOfLines={1}>{data.aadhar_card || ""}</Text>
                </View>
                <View style={[styles.dataRow, { flex: 1 }]}>
                  <Text style={[styles.dataLabel, { width: 65 }]}>Apaar Id.</Text>
                  <Text style={styles.dataValue} numberOfLines={1}>{data.apaar_id || ""}</Text>
                </View>
              </View>

              {/* Row 3: Full Name */}
              <View style={[styles.dataRow, { alignItems: 'flex-start' }]}>
                <Text style={[styles.dataLabel, { width: 130, marginTop: 2 }]}>Student's Full Name</Text>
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
              </View>

              {/* Row 4: Mother & Mother Tongue */}
              <View style={styles.flexRow}>
                <View style={[styles.dataRow, { flex: 0.55, paddingRight: 8 }]}>
                  <Text style={[styles.dataLabel, { width: 90 }]}>Mother Name</Text>
                  <Text style={styles.dataValue} numberOfLines={1}>
                    {(data.mother_name || "").toUpperCase()}
                  </Text>
                </View>
                <View style={[styles.dataRow, { flex: 1 }]}>
                  <Text style={[styles.dataLabel, { width: 95 }]}>Mother Tongue</Text>
                  <Text style={styles.dataValue} numberOfLines={1}>
                    {(data.mother_tongue || "").toUpperCase()}
                  </Text>
                </View>
              </View>

              {/* Row 5: Religion, Caste, Sub Caste */}
              <View style={styles.flexRow}>
                <View style={[styles.dataRow, { flex: 0.42, paddingRight: 8 }]}>
                  <Text style={[styles.dataLabel, { width: 60 }]}>Religion</Text>
                  <Text style={styles.dataValue} numberOfLines={1}>
                    {(data.religion || "").toUpperCase()}
                  </Text>
                </View>
                <View style={[styles.dataRow, { flex: 0.33, paddingRight: 8 }]}>
                  <Text style={[styles.dataLabel, { width: 45 }]}>Caste</Text>
                  <Text style={styles.dataValue} numberOfLines={1}>
                    {(data.caste || "").toUpperCase()}
                  </Text>
                </View>
                <View style={[styles.dataRow, { flex: 1 }]}>
                  <Text style={[styles.dataLabel, { width: 75 }]}>Sub Caste</Text>
                  <Text style={styles.dataValue} numberOfLines={1}>
                    {(data.sub_caste || "").toUpperCase()}
                  </Text>
                </View>
              </View>

              {/* Row 6: Place of Birth & Gender */}
              <View style={styles.flexRow}>
                <View style={[styles.dataRow, { flex: 0.75, paddingRight: 8 }]}>
                  <Text style={[styles.dataLabel, { width: 100 }]}>Place of Birth</Text>
                  <Text style={styles.dataValue} numberOfLines={1}>
                    {(data.place_of_birth || "").toUpperCase()}
                  </Text>
                </View>
                <View style={[styles.dataRow, { flex: 1 }]}>
                  <Text style={[styles.dataLabel, { width: 55 }]}>Gender</Text>
                  <Text style={styles.dataValue} numberOfLines={1}>{data.gender || ""}</Text>
                </View>
              </View>

              {/* Row 7: Nationality, State, Country */}
              <View style={styles.flexRow}>
                <View style={[styles.dataRow, { flex: 0.42, paddingRight: 8 }]}>
                  <Text style={[styles.dataLabel, { width: 80 }]}>Nationality</Text>
                  <Text style={styles.dataValue} numberOfLines={1}>{data.nationality || ""}</Text>
                </View>
                <View style={[styles.dataRow, { flex: 0.33, paddingRight: 8 }]}>
                  <Text style={[styles.dataLabel, { width: 45 }]}>State</Text>
                  <Text style={styles.dataValue} numberOfLines={1}>{data.state || ""}</Text>
                </View>
                <View style={[styles.dataRow, { flex: 1 }]}>
                  <Text style={[styles.dataLabel, { width: 55 }]}>Country</Text>
                  <Text style={styles.dataValue} numberOfLines={1}>{data.country || ""}</Text>
                </View>
              </View>

              {/* Row 8: DOB figure */}
              <View style={styles.dataRow}>
                <Text style={[styles.dataLabel, { width: 165 }]}>
                  Date of Birth (In figure)
                </Text>
                <Text style={styles.dataValue}>{fmtDate(data.date_of_birth)}</Text>
              </View>

              {/* Row 9: DOB words */}
              <View style={styles.dataRow}>
                <Text style={[styles.dataLabel, { width: 165 }]}>
                  Date of Birth (In words)
                </Text>
                <Text style={styles.dataValue} numberOfLines={1}>{dateWords}</Text>
              </View>

              {/* Row 10: Last School */}
              <View style={styles.flexRow}>
                <View style={[styles.dataRow, { flex: 0.75, paddingRight: 8 }]}>
                  <Text style={[styles.dataLabel, { width: 150 }]}>
                    Last School Attended
                  </Text>
                  <Text style={styles.dataValue} numberOfLines={1}>
                    {(data.last_school_attended || data.student_last_school || "")
                      .toUpperCase()}
                  </Text>
                </View>
                <View style={[styles.dataRow, { flex: 1 }]}>
                  <Text style={[styles.dataLabel, { width: 45 }]}>Class</Text>
                  <Text style={styles.dataValue} numberOfLines={1}>
                    {(data.student_last_school_class || "").toUpperCase()}
                  </Text>
                </View>
              </View>

              {/* Row 11: Admission */}
              <View style={styles.flexRow}>
                <View style={[styles.dataRow, { flex: 0.75, paddingRight: 8 }]}>
                  <Text style={[styles.dataLabel, { width: 220 }]}>
                    Date of admission in this school
                  </Text>
                  <Text style={styles.dataValue} numberOfLines={1}>{fmtDate(data.admission_date)}</Text>
                </View>
                <View style={[styles.dataRow, { flex: 1 }]}>
                  <Text style={[styles.dataLabel, { width: 45 }]}>Class</Text>
                  <Text style={styles.dataValue} numberOfLines={1}>{data.class_joined || data.class_id || data.student_class || ""}</Text>
                </View>
              </View>

              {/* Row 12: Progress, Conduct */}
              {!isSample && (
                <View style={styles.flexRow}>
                  <View style={[styles.dataRow, { flex: 0.75, paddingRight: 8 }]}>
                    <Text style={[styles.dataLabel, { width: 150 }]}>
                      Progress in studies
                    </Text>
                    <Text style={styles.dataValue} numberOfLines={1}>{data.progress_in_studies || ""}</Text>
                  </View>
                  <View style={[styles.dataRow, { flex: 1 }]}>
                    <Text style={[styles.dataLabel, { width: 65 }]}>Conduct</Text>
                    <Text style={styles.dataValue} numberOfLines={1}>{data.conduct || ""}</Text>
                  </View>
                </View>
              )}

              {/* Row 13: Date of Leaving */}
              {!isSample && (
                <View style={styles.dataRow}>
                  <Text style={[styles.dataLabel, { width: 165 }]}>
                    Date of Leaving School
                  </Text>
                  <Text style={[styles.dataValue, { fontWeight: '700' }]}>
                    {fmtDate(data.date_of_leaving)}
                  </Text>
                </View>
              )}

              {/* Row 14: Standard since when */}
              <View style={styles.dataRow}>
                <Text style={[styles.dataLabel, { width: 260 }]}>
                  Standard in which studying and since when
                </Text>
                <Text style={styles.dataValue} numberOfLines={1}>{classSince}</Text>
              </View>

              {/* Row 15: Reason */}
              {!isSample && (
                <View style={styles.dataRow}>
                  <Text style={[styles.dataLabel, { width: 180 }]}>
                    Reason for Leaving School
                  </Text>
                  <Text style={styles.dataValue} numberOfLines={1}>
                    {(data.reason_of_leaving || "").toUpperCase()}
                  </Text>
                </View>
              )}

              {/* Row 16: Remarks */}
              {!isSample && (
                <View style={styles.dataRow}>
                  <Text style={[styles.dataLabel, { width: 80 }]}>Remarks</Text>
                  <Text style={styles.dataValue} numberOfLines={1}>
                    {(data.remarks || "").toUpperCase()}
                  </Text>
                </View>
              )}
            </View>

            {/* Certification */}
            <Text style={styles.certText}>
              Certified that the above information is in accordance with the school
              General Register No. {data.register_number || data.admission_number}
            </Text>

            {/* Footer */}
            <View style={styles.footer}>
              <View style={styles.footerLeft}>
                <View style={styles.footerRow}>
                  <Text style={styles.footerLabel}>Date</Text>
                  <Text style={styles.footerColon}>:</Text>
                  <Text style={[styles.footerValue, { minWidth: 100 }]}> &nbsp;</Text>
                </View>
                <View style={styles.footerRow}>
                  <Text style={styles.footerLabel}>Clerk</Text>
                  <Text style={styles.footerColon}>:</Text>
                  <Text style={[styles.footerValue, { minWidth: 100 }]}> &nbsp;</Text>
                </View>
              </View>
              <View style={styles.headmasterContainer}>
                <Text style={styles.headmasterText}>Head Master</Text>
              </View>
            </View>
          </View>
        </ScrollView>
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

  scrollHint: {
    fontSize: 11,
    color: "#94A3B8",
    fontStyle: "italic",
    textAlign: "center",
    paddingVertical: 6,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },

  scrollContent: {
    padding: 12,
    paddingBottom: 30,
  },

  // The horizontal ScrollView itself must not stretch/collapse against an
  // ambiguous parent height — pin it to content size and left-align it so
  // the fixed-width certificate renders at its real size instead of being
  // crushed or stretched full-screen.
  horizontalScroll: {
    flexGrow: 0,
    flexShrink: 0,
    alignSelf: "flex-start",
  },
  horizontalScrollContent: {
    alignItems: "flex-start",
  },

  certContainer: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#000",
    paddingHorizontal: 20,
    paddingVertical: 20,
    alignSelf: "flex-start",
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
    marginBottom: 12,
  },
  dataLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#000",
    flexShrink: 0,
    marginRight: 6,
  },
  dataValue: {
    fontSize: 12,
    fontWeight: "500",
    color: "#000",
    borderBottomWidth: 1,
    borderBottomColor: "#000",
    paddingHorizontal: 4,
    flex: 1,
    minHeight: 18,
  },
  boldLarge: {
    fontSize: 13,
    fontWeight: "700",
  },

  nameRow: {
    flexDirection: "row",
    flex: 1,
    justifyContent: "space-between",
    gap: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#000",
    paddingBottom: 2,
  },
  nameItem: {
    flex: 1,
    alignItems: "center",
  },
  nameValue: {
    fontSize: 13,
    fontWeight: "700",
    color: "#000",
    textAlign: "center",
  },
  nameSub: {
    fontSize: 10,
    color: "#555",
    textAlign: "center",
  },

  flexRow: {
    flexDirection: "row",
    flexWrap: "nowrap",
  },
  flexItem: {
    flex: 1,
  },

  certText: {
    textAlign: "center",
    marginTop: 15,
    marginBottom: 4,
    fontSize: 12,
    color: "#000",
    fontWeight: "500",
  },

  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 20,
  },
  footerLeft: {
    gap: 4,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 2,
  },
  footerLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: "#000",
    width: 45,
  },
  footerColon: {
    fontSize: 12,
    color: "#000",
    marginLeft: 2,
    marginRight: 6,
    fontWeight: "600",
  },
  footerValue: {
    fontSize: 12,
    color: "#000",
    borderBottomWidth: 1,
    borderBottomColor: "#000",
    paddingHorizontal: 4,
    flex: 1,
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

