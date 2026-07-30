
// // screens/ExperienceCertificateCreateScreen.js
// import React, { useState, useEffect, useCallback, useRef } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   SafeAreaView,
//   ScrollView,
//   TouchableOpacity,
//   TextInput,
//   Modal,
//   FlatList,
//   ActivityIndicator,
//   Alert,
//   Dimensions,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import DateTimePicker from "@react-native-community/datetimepicker";
// import * as Print from "expo-print";
// import * as Sharing from "expo-sharing";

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

// const ROLE_ORDER = {
//   ADMIN: 0,
//   OFFICE_ADMIN: 1,
//   CLERK: 2,
//   TEACHER: 3,
//   LIBRARIAN: 4,
//   LAB_ASSISTANT: 5,
//   GUARD: 6,
//   ACCOUNTANT: 7,
//   HEAD_MASTER: 8,
//   HEAD_MINISTER: 9,
//   VICE_PRINCIPAL: 10,
//   SUPERVISOR: 11,
//   PEON: 12,
// };

// // ─── Helpers ──────────────────────────────────────────────
// const getRoleLabel = (role) => ROLE_LABELS[role] || role || "Staff Member";

// const getSchoolName = (staff) => {
//   const sid =
//     staff.teacher_school_id ||
//     staff.clerk_school_id ||
//     staff.accountant_school_id ||
//     (staff.assigned_school_ids && staff.assigned_school_ids[0]) ||
//     null;
//   if (!sid) return "St. Francis De Sales High School";
//   return SCHOOL_NAMES[sid] || "St. Francis De Sales High School";
// };

// const fmtDate = (dt) => {
//   if (!dt) return "—";
//   return new Date(dt).toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "long",
//     year: "numeric",
//   });
// };

// const fmtDateShort = (dt) => {
//   if (!dt) return "—";
//   return new Date(dt).toLocaleDateString("en-IN");
// };

// const getLetterDate = () => {
//   return new Date().toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "long",
//     year: "numeric",
//   });
// };

// const pronouns = (gender) => {
//   if (gender === "Female") return { sub: "She", obj: "her", pos: "her" };
//   if (gender === "Male") return { sub: "He", obj: "him", pos: "his" };
//   return { sub: "They", obj: "them", pos: "their" };
// };

// const yearsAndMonths = (startDate) => {
//   if (!startDate) return null;
//   const start = new Date(startDate);
//   const now = new Date();
//   let years = now.getFullYear() - start.getFullYear();
//   let months = now.getMonth() - start.getMonth();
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

// // ─── Generate Certificate HTML ──────────────────────────
// const generateCertificateHTML = (staff, issuedDate, schoolId) => {
//   const fullName = (staff.full_name || "").trim().toUpperCase();
//   const firstName = (staff.full_name || "").trim().split(" ")[0] || fullName;
//   const designation = staff.designation || getRoleLabel(staff.role);
//   const schoolName = getSchoolName(staff);
//   const joinDate = staff.appointment_date;
//   const duration = yearsAndMonths(joinDate);
//   const dateStr = fmtDate(joinDate);
//   const { sub, obj, pos } = pronouns(staff.gender);
//   const displayDate = issuedDate || getLetterDate();

//   // Build the HTML certificate (same as before)
//   // ... (full HTML generation as in previous code)
//   // For brevity, we'll include the full HTML generation function.
//   // (We'll keep it consistent with the previous version)

//   // Since the HTML is long, I'll include a placeholder comment.
//   // In the actual file, you'll have the full HTML generation.
//   // For the sake of this response, I'll include a minimal placeholder.
//   // But you should copy the full generateCertificateHTML from the previous response.
//   return `
//     <html>
//       <head>
//         <style>
//           @page { margin: 10mm 12mm; size: A4 portrait; }
//           body { font-family: 'Georgia', 'Times New Roman', serif; margin: 0; padding: 0; background: #fff; }
//           .cert-container { max-width: 794px; margin: 0 auto; padding: 20px 40px; border: 1px solid #000; background: #fff; position: relative; overflow: hidden; }
//           .accent-bar { position: absolute; top: 0; left: 0; right: 0; height: 6px; background: linear-gradient(90deg, #1B3A50 0%, #C9A84C 50%, #1B3A50 100%); z-index: 2; }
//           .inner-border { position: absolute; top: 14px; left: 10px; right: 10px; bottom: 10px; border: 1px solid rgba(201,168,76,0.35); pointer-events: none; z-index: 0; }
//           .watermark { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 420px; height: 420px; object-fit: cover; border-radius: 50%; opacity: 0.05; pointer-events: none; z-index: 0; }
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
//                 <span class="table-value">: ${staff.full_name || "—"}</span>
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
//                 <span class="table-label">Employment Type</span>
//                 <span class="table-value">: ${staff.teacher_type ? staff.teacher_type.charAt(0).toUpperCase() + staff.teacher_type.slice(1) : "Regular"}</span>
//               </div>
//               <div class="table-row">
//                 <span class="table-label">Qualification</span>
//                 <span class="table-value">: ${staff.qualification || "—"}</span>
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
// export default function CreateExperienceCertificateScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || 1;

//   // ─── State ──────────────────────────────────────────────
//   const [staffList, setStaffList] = useState([]);
//   const [filteredStaff, setFilteredStaff] = useState([]);
//   const [loadingStaff, setLoadingStaff] = useState(false);
//   const [selectedStaff, setSelectedStaff] = useState(null);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [roleFilter, setRoleFilter] = useState("");
//   const [modalVisible, setModalVisible] = useState(false);
//   const [issuedDate, setIssuedDate] = useState(new Date().toISOString().split("T")[0]);
//   const [showDatePicker, setShowDatePicker] = useState(false);
//   const [generating, setGenerating] = useState(false);
//   const [printing, setPrinting] = useState(false);

//   // ─── Fetch Staff ──────────────────────────────────────────
//   const fetchStaff = useCallback(async () => {
//     setLoadingStaff(true);
//     try {
//       const params = new URLSearchParams();
//       if (schoolId) params.append("school_id", schoolId);
//       params.append("include_inactive", "true");
//       const url = `${API_BASE}/api/staff?${params.toString()}`;
//       const response = await fetch(url);
//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }
//       const data = await response.json();
//       // Filter out STUDENT role and ensure data is an array
//       const staff = Array.isArray(data) ? data.filter((s) => s.role && s.role !== "STUDENT") : [];
//       setStaffList(staff);
//       setFilteredStaff(staff);
//     } catch (error) {
//       console.error("Error fetching staff:", error);
//       Alert.alert("Error", "Failed to load staff. Please check your connection.");
//     } finally {
//       setLoadingStaff(false);
//     }
//   }, [schoolId]);

//   useEffect(() => {
//     fetchStaff();
//   }, [fetchStaff]);

//   // ─── Filter Staff ──────────────────────────────────────────
//   useEffect(() => {
//     let list = staffList;
//     if (roleFilter) {
//       list = list.filter((s) => s.role === roleFilter);
//     }
//     if (searchQuery.trim()) {
//       const q = searchQuery.toLowerCase().trim();
//       list = list.filter(
//         (s) =>
//           (s.full_name || "").toLowerCase().includes(q) ||
//           (s.designation || "").toLowerCase().includes(q) ||
//           (s.role || "").toLowerCase().includes(q)
//       );
//     }
//     setFilteredStaff(list);
//   }, [searchQuery, roleFilter, staffList]);

//   // ─── Staff Selection ──────────────────────────────────────
//   const handleSelectStaff = (staff) => {
//     setSelectedStaff(staff);
//     setModalVisible(false);
//     setSearchQuery("");
//   };

//   // ─── Generate Certificate ──────────────────────────────────
//   const handleGenerateCertificate = async () => {
//     if (!selectedStaff) {
//       Alert.alert("Validation", "Please select a staff member.");
//       return;
//     }
//     if (selectedStaff.is_active === false) {
//       Alert.alert("Info", "This staff member already has an experience certificate issued.");
//       return;
//     }
//     setGenerating(true);
//     try {
//       const payload = {
//         user_id: selectedStaff.user_id,
//         school_id: schoolId,
//         full_name: selectedStaff.full_name,
//         designation: selectedStaff.designation || getRoleLabel(selectedStaff.role),
//         role: selectedStaff.role,
//         appointment_date: selectedStaff.appointment_date,
//         leaving_date: new Date().toISOString().split("T")[0],
//       };
//       const response = await fetch(`${API_BASE}/api/experience-certificates`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Failed to create certificate");
//       Alert.alert("Success", "Experience certificate created. Staff marked inactive.");
//       // Update staff list to reflect inactive status
//       setStaffList((prev) =>
//         prev.map((s) =>
//           s.user_id === selectedStaff.user_id ? { ...s, is_active: false } : s
//         )
//       );
//       setSelectedStaff((prev) => (prev ? { ...prev, is_active: false } : null));
//       navigation.goBack();
//     } catch (error) {
//       Alert.alert("Error", "Failed to create experience certificate.");
//     } finally {
//       setGenerating(false);
//     }
//   };

//   // ─── Print ──────────────────────────────────────────────────
//   const handlePrint = async () => {
//     if (!selectedStaff) return;
//     setPrinting(true);
//     try {
//       const html = generateCertificateHTML(selectedStaff, getLetterDate(), schoolId);
//       await Print.printAsync({ html });
//     } catch (error) {
//       Alert.alert("Error", "Failed to print.");
//     } finally {
//       setPrinting(false);
//     }
//   };

//   // ─── Download PDF ──────────────────────────────────────────
//   const handleDownloadPDF = async () => {
//     if (!selectedStaff) return;
//     setPrinting(true);
//     try {
//       const html = generateCertificateHTML(selectedStaff, getLetterDate(), schoolId);
//       const { uri } = await Print.printToFileAsync({ html });
//       await Sharing.shareAsync(uri, {
//         mimeType: "application/pdf",
//         dialogTitle: `Experience_Certificate_${selectedStaff.full_name.replace(/\s+/g, "_")}`,
//       });
//     } catch (error) {
//       Alert.alert("Error", "Failed to generate PDF.");
//     } finally {
//       setPrinting(false);
//     }
//   };

//   // ─── Render ──────────────────────────────────────────────
//   const displayDate = issuedDate
//     ? new Date(issuedDate).toLocaleDateString("en-IN", {
//         day: "2-digit",
//         month: "long",
//         year: "numeric",
//       })
//     : getLetterDate();

//   return (
//     <SafeAreaView style={styles.container}>
//       <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
//         {/* ─── Header ──────────────────────────────────────────── */}
//         <View style={styles.header}>
//           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={26} color="#111827" />
//           </TouchableOpacity>
//           <View>
//             <Text style={styles.headerTitle}>Experience Letter</Text>
//             <Text style={styles.headerSub}>Generate and download experience certificates</Text>
//           </View>
//         </View>

//         {/* ─── Selection Panel ─────────────────────────────────── */}
//         <View style={styles.panel}>
//           <Text style={styles.panelTitle}>Step 1 — Select Staff Member</Text>

//           <View style={styles.filterRow}>
//             <View style={[styles.filterItem, { flex: 1, marginRight: 8 }]}>
//               <Text style={styles.filterLabel}>Role Filter</Text>
//               <TouchableOpacity
//                 style={styles.dropdown}
//                 onPress={() => {
//                   Alert.alert(
//                     "Filter by Role",
//                     "",
//                     Object.entries(ROLE_LABELS)
//                       .sort((a, b) => (ROLE_ORDER[a[0]] || 99) - (ROLE_ORDER[b[0]] || 99))
//                       .map(([role, label]) => ({
//                         text: label,
//                         onPress: () => {
//                           setRoleFilter(roleFilter === role ? "" : role);
//                           setSelectedStaff(null);
//                         },
//                       }))
//                       .concat([{ text: "All Roles", onPress: () => { setRoleFilter(""); setSelectedStaff(null); } }])
//                   );
//                 }}
//               >
//                 <Text style={roleFilter ? styles.dropdownText : styles.dropdownPlaceholder}>
//                   {roleFilter ? ROLE_LABELS[roleFilter] : "All Roles"}
//                 </Text>
//                 <Ionicons name="chevron-down" size={18} color="#64748B" />
//               </TouchableOpacity>
//             </View>
//             <View style={[styles.filterItem, { flex: 1, marginLeft: 8 }]}>
//               <Text style={styles.filterLabel}>Letter Date</Text>
//               <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
//                 <Text style={styles.dateText}>{displayDate}</Text>
//                 <Ionicons name="calendar" size={18} color="#64748B" />
//               </TouchableOpacity>
//               {showDatePicker && (
//                 <DateTimePicker
//                   value={new Date(issuedDate)}
//                   mode="date"
//                   display="default"
//                   onChange={(event, date) => {
//                     setShowDatePicker(false);
//                     if (date) {
//                       const dateStr = date.toISOString().split("T")[0];
//                       setIssuedDate(dateStr);
//                     }
//                   }}
//                 />
//               )}
//             </View>
//           </View>

//           {/* Staff Search */}
//           <View style={styles.searchContainer}>
//             <Ionicons name="search" size={20} color="#64748B" style={styles.searchIcon} />
//             <TextInput
//               style={styles.searchInput}
//               placeholder="Search by name, designation, or role..."
//               value={searchQuery}
//               onChangeText={setSearchQuery}
//               placeholderTextColor="#94A3B8"
//               onFocus={() => {
//                 if (filteredStaff.length > 0) setModalVisible(true);
//               }}
//             />
//             <TouchableOpacity
//               style={styles.searchButton}
//               onPress={() => {
//                 if (filteredStaff.length > 0) setModalVisible(true);
//                 else Alert.alert("Info", "No staff found matching your search.");
//               }}
//             >
//               <Ionicons name="people" size={20} color="#fff" />
//             </TouchableOpacity>
//           </View>

//           {/* Selected Staff */}
//           {selectedStaff && (
//             <View style={styles.selectedContainer}>
//               <Text style={styles.selectedLabel}>Selected:</Text>
//               <View style={styles.selectedChip}>
//                 <Text style={styles.selectedChipText}>{selectedStaff.full_name}</Text>
//               </View>
//               <View style={[styles.selectedChip, styles.selectedChipOutline]}>
//                 <Text style={styles.selectedChipOutlineText}>{getRoleLabel(selectedStaff.role)}</Text>
//               </View>
//               {selectedStaff.designation && (
//                 <View style={[styles.selectedChip, styles.selectedChipOutline]}>
//                   <Text style={styles.selectedChipOutlineText}>{selectedStaff.designation}</Text>
//                 </View>
//               )}
//               {selectedStaff.appointment_date && (
//                 <View style={[styles.selectedChip, styles.selectedChipLight]}>
//                   <Text style={styles.selectedChipLightText}>Joined: {fmtDateShort(selectedStaff.appointment_date)}</Text>
//                 </View>
//               )}
//             </View>
//           )}
//         </View>

//         {/* ─── Staff Selection Modal ──────────────────────────── */}
//         <Modal visible={modalVisible} transparent animationType="slide">
//           <View style={styles.modalOverlay}>
//             <View style={styles.modalContent}>
//               <View style={styles.modalHeader}>
//                 <Text style={styles.modalTitle}>Select Staff Member</Text>
//                 <TouchableOpacity onPress={() => setModalVisible(false)}>
//                   <Ionicons name="close" size={24} color="#64748B" />
//                 </TouchableOpacity>
//               </View>
//               <View style={styles.modalSearch}>
//                 <Ionicons name="search" size={18} color="#94A3B8" />
//                 <TextInput
//                   style={styles.modalSearchInput}
//                   placeholder="Type name..."
//                   value={searchQuery}
//                   onChangeText={setSearchQuery}
//                   placeholderTextColor="#94A3B8"
//                 />
//               </View>
//               {loadingStaff ? (
//                 <ActivityIndicator size="large" color="#5BB8D4" style={{ marginVertical: 20 }} />
//               ) : (
//                 <FlatList
//                   data={filteredStaff}
//                   keyExtractor={(item) => String(item.user_id)}
//                   renderItem={({ item }) => (
//                     <TouchableOpacity
//                       style={styles.modalItem}
//                       onPress={() => handleSelectStaff(item)}
//                     >
//                       <View>
//                         <Text style={styles.modalItemName}>{item.full_name}</Text>
//                         <Text style={styles.modalItemDetail}>
//                           {getRoleLabel(item.role)}
//                           {item.designation ? ` · ${item.designation}` : ""}
//                           {item.teacher_school_id || item.clerk_school_id || (item.assigned_school_ids && item.assigned_school_ids[0])
//                             ? ` · ${getSchoolName(item)}`
//                             : ""}
//                         </Text>
//                       </View>
//                       <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
//                     </TouchableOpacity>
//                   )}
//                   ListEmptyComponent={
//                     <View style={styles.modalEmpty}>
//                       <Text style={styles.modalEmptyText}>No staff found</Text>
//                     </View>
//                   }
//                   showsVerticalScrollIndicator={false}
//                 />
//               )}
//             </View>
//           </View>
//         </Modal>

//         {/* ─── Actions (only when staff selected) ──────────────── */}
//         {selectedStaff && (
//           <View style={styles.actionRow}>
//             <TouchableOpacity style={[styles.actionBtn, styles.printBtn]} onPress={handlePrint} disabled={printing}>
//               <Ionicons name="print" size={18} color="#1B3A50" />
//               <Text style={styles.printBtnText}>Print</Text>
//             </TouchableOpacity>
//             <TouchableOpacity style={[styles.actionBtn, styles.downloadBtn]} onPress={handleDownloadPDF} disabled={printing}>
//               <Ionicons name="download" size={18} color="#fff" />
//               <Text style={styles.downloadBtnText}>Download PDF</Text>
//             </TouchableOpacity>
//             <TouchableOpacity
//               style={[styles.actionBtn, styles.generateBtn, selectedStaff.is_active === false && styles.generateBtnDisabled]}
//               onPress={handleGenerateCertificate}
//               disabled={generating || selectedStaff.is_active === false}
//             >
//               {generating ? (
//                 <ActivityIndicator size="small" color="#fff" />
//               ) : (
//                 <>
//                   <Ionicons name="document-text" size={18} color="#fff" />
//                   <Text style={styles.generateBtnText}>
//                     {selectedStaff.is_active === false ? "Already Issued" : "Create Experience Certificate"}
//                   </Text>
//                 </>
//               )}
//             </TouchableOpacity>
//           </View>
//         )}

//         {/* ─── Preview ──────────────────────────────────────────── */}
//         {selectedStaff && (
//           <View style={styles.previewContainer}>
//             <Text style={styles.previewTitle}>Certificate Preview</Text>
//             <View style={styles.certificateWrapper}>
//               <View style={styles.certificate}>
//                 {/* Accent bar */}
//                 <View style={styles.certAccentBar} />
//                 <View style={styles.certInnerBorder} />

//                 <View style={styles.certContent}>
//                   {/* Header */}
//                   <View style={styles.certHeader}>
//                     <View style={styles.certLogoPlaceholder}>
//                       <Text style={styles.certLogoText}>SFS</Text>
//                     </View>
//                     <View style={styles.certHeaderText}>
//                       <Text style={styles.certSociety}>S.F.S Education Society, Nagpur</Text>
//                       <Text style={styles.certSchoolName}>{getSchoolName(selectedStaff)}</Text>
//                       <Text style={styles.certAddress}>Sadar, Nagpur — 440001</Text>
//                       <Text style={styles.certBoard}>Affiliated to Maharashtra State Board of Education, Pune (Nagpur Division)</Text>
//                     </View>
//                   </View>

//                   {/* Divider */}
//                   <View style={styles.certDivider}>
//                     <View style={styles.certDividerLine1} />
//                     <View style={styles.certDividerLine2} />
//                   </View>

//                   {/* Title */}
//                   <View style={styles.certTitleWrapper}>
//                     <Text style={styles.certTitle}>Experience Certificate</Text>
//                   </View>

//                   {/* Ref & Date */}
//                   <View style={styles.certRefRow}>
//                     <Text style={styles.certRefText}>Ref. No.: SFS/EXP/{new Date().getFullYear()}/</Text>
//                     <Text style={styles.certRefText}>Date: {displayDate}</Text>
//                   </View>

//                   {/* Salutation */}
//                   <Text style={styles.certSalutation}>To Whomsoever It May Concern,</Text>

//                   {/* Body (simplified preview) */}
//                   <View style={styles.certBody}>
//                     <Text style={styles.certBodyText} numberOfLines={4}>
//                       This is to certify that {' '}
//                       <Text style={styles.certHighlight}>
//                         {(selectedStaff.full_name || "").trim().toUpperCase()}
//                       </Text> has been serving{' '}
//                       <Text style={styles.certBold}>{getSchoolName(selectedStaff)}</Text>
//                       , S.F.S Education Society, Nagpur, in the capacity of{' '}
//                       <Text style={styles.certHighlight}>
//                         {selectedStaff.designation || getRoleLabel(selectedStaff.role)}
//                       </Text>...
//                     </Text>
//                   </View>

//                   {/* Employee Details Table (simplified preview) */}
//                   <View style={styles.certTable}>
//                     <View style={styles.certTableHeader}>
//                       <Text style={styles.certTableHeaderText}>Employee Details</Text>
//                     </View>
//                     {[
//                       ["Full Name", selectedStaff.full_name || "—"],
//                       ["Designation", selectedStaff.designation || getRoleLabel(selectedStaff.role)],
//                       ["Department / School", getSchoolName(selectedStaff)],
//                       ["Date of Joining", selectedStaff.appointment_date ? fmtDate(selectedStaff.appointment_date) : "—"],
//                       ["Employment Type", selectedStaff.teacher_type ? selectedStaff.teacher_type.charAt(0).toUpperCase() + selectedStaff.teacher_type.slice(1) : "Regular"],
//                       ["Qualification", selectedStaff.qualification || "—"],
//                     ].map(([label, value], idx) => (
//                       <View key={label} style={[styles.certTableRow, idx % 2 === 0 && styles.certTableRowEven]}>
//                         <Text style={styles.certTableLabel}>{label}</Text>
//                         <Text style={styles.certTableValue}>: {value}</Text>
//                       </View>
//                     ))}
//                   </View>

//                   {/* Footer / Signature */}
//                   <View style={styles.certFooter}>
//                     <View>
//                       <Text style={styles.certFooterDate}>Date: {displayDate}</Text>
//                       <Text style={styles.certFooterPlace}>Place: Nagpur</Text>
//                     </View>
//                     <View style={styles.certSignature}>
//                       <View style={styles.certSignatureLine} />
//                       <Text style={styles.certSignatureTitle}>Principal / Authorised Signatory</Text>
//                       <Text style={styles.certSignatureSub}>{getSchoolName(selectedStaff)}</Text>
//                       <Text style={styles.certSignatureSub}>S.F.S Education Society, Nagpur</Text>
//                     </View>
//                   </View>
//                 </View>
//               </View>
//             </View>
//           </View>
//         )}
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
//   scrollContent: {
//     padding: 16,
//     paddingBottom: 40,
//   },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 16,
//   },
//   backButton: {
//     marginRight: 12,
//   },
//   headerTitle: {
//     fontSize: 22,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   headerSub: {
//     fontSize: 13,
//     color: "#64748B",
//     marginTop: 2,
//   },

//   panel: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   panelTitle: {
//     fontSize: 15,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 12,
//   },
//   filterRow: {
//     flexDirection: "row",
//     marginBottom: 12,
//   },
//   filterItem: {
//     flex: 1,
//   },
//   filterLabel: {
//     fontSize: 12,
//     fontWeight: "600",
//     color: "#475569",
//     marginBottom: 4,
//   },
//   dropdown: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     paddingVertical: 8,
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
//   dateButton: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     paddingVertical: 8,
//     backgroundColor: "#fff",
//   },
//   dateText: {
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   searchContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     backgroundColor: "#fff",
//     paddingHorizontal: 10,
//     height: 44,
//   },
//   searchIcon: {
//     marginRight: 8,
//   },
//   searchInput: {
//     flex: 1,
//     fontSize: 14,
//     color: "#0C1A22",
//     height: 44,
//   },
//   searchButton: {
//     backgroundColor: "#0C1A22",
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 6,
//     justifyContent: "center",
//     alignItems: "center",
//   },

//   selectedContainer: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     alignItems: "center",
//     marginTop: 12,
//     padding: 10,
//     borderRadius: 8,
//     backgroundColor: "rgba(91,184,212,0.08)",
//     borderWidth: 1,
//     borderColor: "rgba(91,184,212,0.2)",
//     gap: 4,
//   },
//   selectedLabel: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#0C1A22",
//     marginRight: 4,
//   },
//   selectedChip: {
//     backgroundColor: "#0C1A22",
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 12,
//     marginRight: 4,
//   },
//   selectedChipText: {
//     color: "#fff",
//     fontSize: 12,
//     fontWeight: "600",
//   },
//   selectedChipOutline: {
//     backgroundColor: "transparent",
//     borderWidth: 1,
//     borderColor: "#0C1A22",
//   },
//   selectedChipOutlineText: {
//     color: "#0C1A22",
//     fontSize: 12,
//     fontWeight: "600",
//   },
//   selectedChipLight: {
//     backgroundColor: "rgba(0,0,0,0.05)",
//   },
//   selectedChipLightText: {
//     color: "#64748B",
//     fontSize: 12,
//   },

//   // ── Modal ──────────────────────────────────────────────
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "flex-end",
//   },
//   modalContent: {
//     backgroundColor: "#fff",
//     borderTopLeftRadius: 20,
//     borderTopRightRadius: 20,
//     paddingHorizontal: 16,
//     paddingTop: 12,
//     paddingBottom: 30,
//     maxHeight: "80%",
//   },
//   modalHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 12,
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   modalSearch: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F8FAFC",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     marginBottom: 12,
//     height: 40,
//   },
//   modalSearchInput: {
//     flex: 1,
//     fontSize: 14,
//     color: "#0C1A22",
//     paddingHorizontal: 6,
//   },
//   modalItem: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingVertical: 10,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//   },
//   modalItemName: {
//     fontSize: 15,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   modalItemDetail: {
//     fontSize: 12,
//     color: "#64748B",
//     marginTop: 2,
//   },
//   modalEmpty: {
//     paddingVertical: 30,
//     alignItems: "center",
//   },
//   modalEmptyText: {
//     color: "#94A3B8",
//     fontSize: 14,
//   },

//   // ── Actions ──────────────────────────────────────────────
//   actionRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     gap: 8,
//     marginBottom: 16,
//     flexWrap: "wrap",
//   },
//   actionBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 14,
//     paddingVertical: 8,
//     borderRadius: 8,
//     gap: 4,
//     flex: 1,
//     minWidth: 80,
//     justifyContent: "center",
//   },
//   printBtn: {
//     backgroundColor: "#F1F5F9",
//     borderWidth: 1,
//     borderColor: "#1B3A50",
//   },
//   printBtnText: {
//     color: "#1B3A50",
//     fontWeight: "600",
//     fontSize: 13,
//   },
//   downloadBtn: {
//     backgroundColor: "#0C1A22",
//   },
//   downloadBtnText: {
//     color: "#fff",
//     fontWeight: "600",
//     fontSize: 13,
//   },
//   generateBtn: {
//     backgroundColor: "#1A4A3A",
//   },
//   generateBtnDisabled: {
//     opacity: 0.5,
//   },
//   generateBtnText: {
//     color: "#fff",
//     fontWeight: "600",
//     fontSize: 13,
//   },

//   // ── Preview ──────────────────────────────────────────────
//   previewContainer: {
//     marginTop: 8,
//   },
//   previewTitle: {
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 12,
//     textAlign: "center",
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
//     paddingHorizontal: 12,
//     paddingVertical: 16,
//     position: "relative",
//     overflow: "hidden",
//     minHeight: 600,
//   },
//   certAccentBar: {
//     position: "absolute",
//     top: 0,
//     left: 0,
//     right: 0,
//     height: 4,
//     backgroundColor: "#1B3A50",
//   },
//   certInnerBorder: {
//     position: "absolute",
//     top: 8,
//     left: 6,
//     right: 6,
//     bottom: 6,
//     borderWidth: 1,
//     borderColor: "rgba(201,168,76,0.35)",
//   },
//   certContent: {
//     position: "relative",
//     zIndex: 1,
//   },
//   certHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 12,
//     gap: 10,
//   },
//   certLogoPlaceholder: {
//     width: 50,
//     height: 50,
//     borderRadius: 25,
//     backgroundColor: "#1B3A50",
//     justifyContent: "center",
//     alignItems: "center",
//     borderWidth: 2,
//     borderColor: "rgba(201,168,76,0.4)",
//   },
//   certLogoText: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: 12,
//   },
//   certHeaderText: {
//     flex: 1,
//   },
//   certSociety: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#1B3A50",
//     letterSpacing: 0.5,
//   },
//   certSchoolName: {
//     fontSize: 16,
//     fontWeight: "800",
//     color: "#000",
//   },
//   certAddress: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#000",
//   },
//   certBoard: {
//     fontSize: 9,
//     fontWeight: "700",
//     color: "#555",
//   },
//   certDivider: {
//     marginVertical: 8,
//   },
//   certDividerLine1: {
//     height: 2,
//     backgroundColor: "#1B3A50",
//   },
//   certDividerLine2: {
//     height: 1,
//     marginTop: 2,
//     backgroundColor: "rgba(201,168,76,0.5)",
//   },
//   certTitleWrapper: {
//     marginVertical: 10,
//     alignItems: "center",
//   },
//   certTitle: {
//     fontSize: 16,
//     fontWeight: "800",
//     color: "#1B3A50",
//     textTransform: "uppercase",
//     textDecorationLine: "underline",
//     letterSpacing: 2,
//   },
//   certRefRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginBottom: 8,
//     flexWrap: "wrap",
//   },
//   certRefText: {
//     fontSize: 11,
//     color: "#000",
//   },
//   certSalutation: {
//     fontSize: 13,
//     fontWeight: "700",
//     marginBottom: 6,
//   },
//   certBody: {
//     marginBottom: 12,
//   },
//   certBodyText: {
//     fontSize: 11,
//     color: "#000",
//     lineHeight: 18,
//     textAlign: "justify",
//     marginBottom: 6,
//   },
//   certHighlight: {
//     fontWeight: "bold",
//     textDecorationLine: "underline",
//   },
//   certBold: {
//     fontWeight: "bold",
//   },
//   certTable: {
//     borderWidth: 1,
//     borderColor: "#bbb",
//     marginBottom: 12,
//   },
//   certTableHeader: {
//     backgroundColor: "#1B3A50",
//     paddingVertical: 4,
//     paddingHorizontal: 12,
//   },
//   certTableHeaderText: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: 12,
//     textTransform: "uppercase",
//     letterSpacing: 1,
//   },
//   certTableRow: {
//     flexDirection: "row",
//     alignItems: "baseline",
//     paddingHorizontal: 12,
//     paddingVertical: 3,
//     borderBottomWidth: 1,
//     borderBottomColor: "#e0e0e0",
//   },
//   certTableRowEven: {
//     backgroundColor: "rgba(27,58,80,0.03)",
//   },
//   certTableLabel: {
//     width: 100,
//     fontSize: 11,
//     fontWeight: "700",
//     color: "#1B3A50",
//     flexShrink: 0,
//   },
//   certTableValue: {
//     fontSize: 11,
//     color: "#000",
//   },
//   certFooter: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-end",
//     marginTop: 12,
//     flexWrap: "wrap",
//   },
//   certFooterDate: {
//     fontSize: 11,
//     color: "#000",
//   },
//   certFooterPlace: {
//     fontSize: 11,
//     color: "#000",
//   },
//   certSignature: {
//     alignItems: "center",
//   },
//   certSignatureLine: {
//     width: 120,
//     borderTopWidth: 2,
//     borderTopColor: "#1B3A50",
//     paddingTop: 2,
//     marginBottom: 2,
//   },
//   certSignatureTitle: {
//     fontSize: 11,
//     fontWeight: "700",
//     color: "#000",
//   },
//   certSignatureSub: {
//     fontSize: 9,
//     color: "#555",
//   },
// });

// =====================



// screens/ExperienceCertificateCreateScreen.js

// import React, { useState, useEffect, useCallback, useRef } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   TextInput,
//   Modal,
//   Image,
//   FlatList,
//   ActivityIndicator,
//   Alert,
//   Dimensions,
//   StatusBar,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import DateTimePicker from "@react-native-community/datetimepicker";
// import * as Print from "expo-print";
// import * as Sharing from "expo-sharing";
// import { API_URL } from "@env";
// import { SafeAreaView } from "react-native-safe-area-context";

// const { width, height } = Dimensions.get("window");
// const isMobile = width < 768;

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

// const ROLE_ORDER = {
//   ADMIN: 0,
//   OFFICE_ADMIN: 1,
//   CLERK: 2,
//   TEACHER: 3,
//   LIBRARIAN: 4,
//   LAB_ASSISTANT: 5,
//   GUARD: 6,
//   ACCOUNTANT: 7,
//   HEAD_MASTER: 8,
//   HEAD_MINISTER: 9,
//   VICE_PRINCIPAL: 10,
//   SUPERVISOR: 11,
//   PEON: 12,
// };

// // ─── Helpers ──────────────────────────────────────────────
// const getRoleLabel = (role) => ROLE_LABELS[role] || role || "Staff Member";

// const getSchoolName = (staff) => {
//   const sid =
//     staff.teacher_school_id ||
//     staff.clerk_school_id ||
//     staff.accountant_school_id ||
//     (staff.assigned_school_ids && staff.assigned_school_ids[0]) ||
//     null;
//   if (!sid) return "St. Francis De Sales High School";
//   return SCHOOL_NAMES[sid] || "St. Francis De Sales High School";
// };

// const fmtDate = (dt) => {
//   if (!dt) return "—";
//   return new Date(dt).toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "long",
//     year: "numeric",
//   });
// };

// const fmtDateShort = (dt) => {
//   if (!dt) return "—";
//   return new Date(dt).toLocaleDateString("en-IN");
// };

// const getLetterDate = () => {
//   return new Date().toLocaleDateString("en-IN", {
//     day: "2-digit",
//     month: "long",
//     year: "numeric",
//   });
// };

// const pronouns = (gender) => {
//   if (gender === "Female") return { sub: "She", obj: "her", pos: "her" };
//   if (gender === "Male") return { sub: "He", obj: "him", pos: "his" };
//   return { sub: "They", obj: "them", pos: "their" };
// };

// const yearsAndMonths = (startDate) => {
//   if (!startDate) return null;
//   const start = new Date(startDate);
//   const now = new Date();
//   let years = now.getFullYear() - start.getFullYear();
//   let months = now.getMonth() - start.getMonth();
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

// // ─── Generate Certificate HTML ──────────────────────────
// const generateCertificateHTML = (staff, issuedDate, schoolId) => {
//   const fullName = (staff.full_name || "").trim().toUpperCase();
//   const firstName = (staff.full_name || "").trim().split(" ")[0] || fullName;
//   const designation = staff.designation || getRoleLabel(staff.role);
//   const schoolName = getSchoolName(staff);
//   const joinDate = staff.appointment_date;
//   const duration = yearsAndMonths(joinDate);
//   const dateStr = fmtDate(joinDate);
//   const { sub, obj, pos } = pronouns(staff.gender);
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
//           .watermark { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 420px; height: 420px; object-fit: cover; border-radius: 50%; opacity: 0.05; pointer-events: none; z-index: 0; }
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
//                 <span class="table-value">: ${staff.full_name || "—"}</span>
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
//                 <span class="table-label">Employment Type</span>
//                 <span class="table-value">: ${staff.teacher_type ? staff.teacher_type.charAt(0).toUpperCase() + staff.teacher_type.slice(1) : "Regular"}</span>
//               </div>
//               <div class="table-row">
//                 <span class="table-label">Qualification</span>
//                 <span class="table-value">: ${staff.qualification || "—"}</span>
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
// export default function CreateExperienceCertificateScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || 1;

//   // ─── State ──────────────────────────────────────────────
//   const [staffList, setStaffList] = useState([]);
//   const [filteredStaff, setFilteredStaff] = useState([]);
//   const [loadingStaff, setLoadingStaff] = useState(false);
//   const [selectedStaff, setSelectedStaff] = useState(null);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [roleFilter, setRoleFilter] = useState("");
//   const [modalVisible, setModalVisible] = useState(false);
//   const [issuedDate, setIssuedDate] = useState(new Date().toISOString().split("T")[0]);
//   const [showDatePicker, setShowDatePicker] = useState(false);
//   const [generating, setGenerating] = useState(false);
//   const [printing, setPrinting] = useState(false);

//   // ─── Fetch Staff ──────────────────────────────────────────
//   const fetchStaff = useCallback(async () => {
//     setLoadingStaff(true);
//     try {
//       const params = new URLSearchParams();
//       if (schoolId) params.append("school_id", schoolId);
//       params.append("include_inactive", "true");
//       const url = `${API_URL}/staff?${params.toString()}`;
//       const response = await fetch(url);
//       if (!response.ok) {
//         throw new Error(`HTTP error! status: ${response.status}`);
//       }
//       const data = await response.json();
//       const staff = Array.isArray(data) ? data.filter((s) => s.role && s.role !== "STUDENT") : [];
//       setStaffList(staff);
//       setFilteredStaff(staff);
//     } catch (error) {
//       console.error("Error fetching staff:", error);
//       Alert.alert("Error", "Failed to load staff. Please check your connection.");
//     } finally {
//       setLoadingStaff(false);
//     }
//   }, [schoolId]);

//   useEffect(() => {
//     fetchStaff();
//   }, [fetchStaff]);

//   // ─── Filter Staff ──────────────────────────────────────────
//   useEffect(() => {
//     let list = staffList;
//     if (roleFilter) {
//       list = list.filter((s) => s.role === roleFilter);
//     }
//     if (searchQuery.trim()) {
//       const q = searchQuery.toLowerCase().trim();
//       list = list.filter(
//         (s) =>
//           (s.full_name || "").toLowerCase().includes(q) ||
//           (s.designation || "").toLowerCase().includes(q) ||
//           (s.role || "").toLowerCase().includes(q)
//       );
//     }
//     setFilteredStaff(list);
//   }, [searchQuery, roleFilter, staffList]);

//   // ─── Staff Selection ──────────────────────────────────────
//   const handleSelectStaff = (staff) => {
//     setSelectedStaff(staff);
//     setModalVisible(false);
//     setSearchQuery("");
//   };

//   // ─── Generate Certificate ──────────────────────────────────
//   const handleGenerateCertificate = async () => {
//     if (!selectedStaff) {
//       Alert.alert("Validation", "Please select a staff member.");
//       return;
//     }
//     if (selectedStaff.is_active === false) {
//       Alert.alert("Info", "This staff member already has an experience certificate issued.");
//       return;
//     }
//     setGenerating(true);
//     try {
//       const payload = {
//         user_id: selectedStaff.user_id,
//         school_id: schoolId,
//         full_name: selectedStaff.full_name,
//         designation: selectedStaff.designation || getRoleLabel(selectedStaff.role),
//         role: selectedStaff.role,
//         appointment_date: selectedStaff.appointment_date,
//         leaving_date: new Date().toISOString().split("T")[0],
//       };
//       const response = await fetch(`${API_URL}/experience-certificates`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Failed to create certificate");
//       Alert.alert("Success", "Experience certificate created. Staff marked inactive.");
//       setStaffList((prev) =>
//         prev.map((s) =>
//           s.user_id === selectedStaff.user_id ? { ...s, is_active: false } : s
//         )
//       );
//       setSelectedStaff((prev) => (prev ? { ...prev, is_active: false } : null));
//       navigation.goBack();
//     } catch (error) {
//       Alert.alert("Error", "Failed to create experience certificate.");
//     } finally {
//       setGenerating(false);
//     }
//   };

//   // ─── Print ──────────────────────────────────────────────────
//   const handlePrint = async () => {
//     if (!selectedStaff) return;
//     setPrinting(true);
//     try {
//       const html = generateCertificateHTML(selectedStaff, getLetterDate(), schoolId);
//       await Print.printAsync({ html });
//     } catch (error) {
//       Alert.alert("Error", "Failed to print.");
//     } finally {
//       setPrinting(false);
//     }
//   };

//   // ─── Download PDF ──────────────────────────────────────────
//   const handleDownloadPDF = async () => {
//     if (!selectedStaff) return;
//     setPrinting(true);
//     try {
//       const html = generateCertificateHTML(selectedStaff, getLetterDate(), schoolId);
//       const { uri } = await Print.printToFileAsync({ html });
//       await Sharing.shareAsync(uri, {
//         mimeType: "application/pdf",
//         dialogTitle: `Experience_Certificate_${selectedStaff.full_name.replace(/\s+/g, "_")}`,
//       });
//     } catch (error) {
//       Alert.alert("Error", "Failed to generate PDF.");
//     } finally {
//       setPrinting(false);
//     }
//   };

//   // ─── Render ──────────────────────────────────────────────
//   const displayDate = issuedDate
//     ? new Date(issuedDate).toLocaleDateString("en-IN", {
//       day: "2-digit",
//       month: "long",
//       year: "numeric",
//     })
//     : getLetterDate();

//   // Filter roles for the role filter dropdown
//   const roleOptions = Object.entries(ROLE_LABELS)
//     .sort((a, b) => (ROLE_ORDER[a[0]] || 99) - (ROLE_ORDER[b[0]] || 99));

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />

//       <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
//         {/* ─── Header ──────────────────────────────────────────── */}
//         <View style={styles.header}>
//           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={26} color="#111827" />
//           </TouchableOpacity>
//           <View>
//             <Text style={styles.headerTitle}>Experience Letter</Text>
//             <Text style={styles.headerSub}>Generate and download experience certificates</Text>
//           </View>
//         </View>

//         {/* ─── Selection Panel ─────────────────────────────────── */}
//         <View style={styles.panel}>
//           <Text style={styles.panelTitle}>Step 1 — Select Staff Member</Text>

//           <View style={styles.filterRow}>
//             <View style={[styles.filterItem, { flex: 1, marginRight: 8 }]}>
//               <Text style={styles.filterLabel}>Role Filter</Text>
//               <TouchableOpacity
//                 style={styles.dropdown}
//                 onPress={() => {
//                   // Show role filter options in a custom modal
//                   setModalVisible(true);
//                   setSearchQuery("");
//                 }}
//               >
//                 <Text style={roleFilter ? styles.dropdownText : styles.dropdownPlaceholder}>
//                   {roleFilter ? ROLE_LABELS[roleFilter] : "All Roles"}
//                 </Text>
//                 <Ionicons name="chevron-down" size={18} color="#64748B" />
//               </TouchableOpacity>
//             </View>
//             <View style={[styles.filterItem, { flex: 1, marginLeft: 8 }]}>
//               <Text style={styles.filterLabel}>Letter Date</Text>
//               <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
//                 <Text style={styles.dateText}>{displayDate}</Text>
//                 <Ionicons name="calendar" size={18} color="#64748B" />
//               </TouchableOpacity>
//               {showDatePicker && (
//                 <DateTimePicker
//                   value={new Date(issuedDate)}
//                   mode="date"
//                   display="default"
//                   onChange={(event, date) => {
//                     setShowDatePicker(false);
//                     if (date) {
//                       const dateStr = date.toISOString().split("T")[0];
//                       setIssuedDate(dateStr);
//                     }
//                   }}
//                 />
//               )}
//             </View>
//           </View>

//           {/* Staff Search Button */}
//           <TouchableOpacity
//             style={styles.searchButtonMain}
//             onPress={() => {
//               if (filteredStaff.length > 0) {
//                 setModalVisible(true);
//                 setSearchQuery("");
//               } else {
//                 Alert.alert("Info", "No staff found matching your search.");
//               }
//             }}
//           >
//             <Ionicons name="search" size={20} color="#64748B" />
//             <Text style={styles.searchButtonMainText}>Search and select staff member</Text>
//             <Ionicons name="chevron-forward" size={20} color="#64748B" />
//           </TouchableOpacity>

//           {/* Selected Staff */}
//           {selectedStaff && (
//             <View style={styles.selectedContainer}>
//               <Text style={styles.selectedLabel}>Selected:</Text>
//               <View style={styles.selectedChip}>
//                 <Text style={styles.selectedChipText}>{selectedStaff.full_name}</Text>
//               </View>
//               <View style={[styles.selectedChip, styles.selectedChipOutline]}>
//                 <Text style={styles.selectedChipOutlineText}>{getRoleLabel(selectedStaff.role)}</Text>
//               </View>
//               {selectedStaff.designation && (
//                 <View style={[styles.selectedChip, styles.selectedChipOutline]}>
//                   <Text style={styles.selectedChipOutlineText}>{selectedStaff.designation}</Text>
//                 </View>
//               )}
//               {selectedStaff.appointment_date && (
//                 <View style={[styles.selectedChip, styles.selectedChipLight]}>
//                   <Text style={styles.selectedChipLightText}>Joined: {fmtDateShort(selectedStaff.appointment_date)}</Text>
//                 </View>
//               )}
//             </View>
//           )}
//         </View>

//         {/* ─── Staff Selection Modal ──────────────────────────── */}
//         <Modal
//           visible={modalVisible}
//           transparent
//           animationType="slide"
//           onRequestClose={() => setModalVisible(false)}
//         >
//           <View style={styles.modalOverlay}>
//             <View style={styles.modalContent}>
//               <View style={styles.modalHeader}>
//                 <Text style={styles.modalTitle}>Select Staff Member</Text>
//                 <TouchableOpacity onPress={() => setModalVisible(false)}>
//                   <Ionicons name="close" size={24} color="#64748B" />
//                 </TouchableOpacity>
//               </View>

//               {/* Role Filter inside modal */}
//               <View style={styles.modalFilterRow}>
//                 <Text style={styles.modalFilterLabel}>Filter by Role:</Text>
//                 <TouchableOpacity
//                   style={styles.modalFilterDropdown}
//                   onPress={() => {
//                     // Show role options in a sub-modal using Alert
//                     const roleOptionsList = [
//                       { text: "All Roles", onPress: () => { setRoleFilter(""); } }
//                     ];
//                     roleOptions.forEach(([role, label]) => {
//                       roleOptionsList.push({
//                         text: label,
//                         onPress: () => { setRoleFilter(role); }
//                       });
//                     });
//                     Alert.alert(
//                       "Filter by Role",
//                       "",
//                       roleOptionsList.map(opt => ({
//                         text: opt.text,
//                         onPress: opt.onPress
//                       }))
//                     );
//                   }}
//                 >
//                   <Text style={roleFilter ? styles.modalFilterText : styles.modalFilterPlaceholder}>
//                     {roleFilter ? ROLE_LABELS[roleFilter] : "All Roles"}
//                   </Text>
//                   <Ionicons name="chevron-down" size={16} color="#64748B" />
//                 </TouchableOpacity>
//               </View>

//               <View style={styles.modalSearch}>
//                 <Ionicons name="search" size={18} color="#94A3B8" />
//                 <TextInput
//                   style={styles.modalSearchInput}
//                   placeholder="Search by name, designation, or role..."
//                   value={searchQuery}
//                   onChangeText={setSearchQuery}
//                   placeholderTextColor="#94A3B8"
//                   autoFocus
//                 />
//               </View>

//               {loadingStaff ? (
//                 <ActivityIndicator size="large" color="#5BB8D4" style={{ marginVertical: 20 }} />
//               ) : (
//                 <FlatList
//                   data={filteredStaff}
//                   keyExtractor={(item) => String(item.user_id)}
//                   renderItem={({ item }) => (
//                     <TouchableOpacity
//                       style={styles.modalItem}
//                       onPress={() => handleSelectStaff(item)}
//                       activeOpacity={0.7}
//                     >
//                       <View style={styles.modalItemLeft}>
//                         <View style={styles.modalItemAvatar}>
//                           <Text style={styles.modalItemAvatarText}>
//                             {item.full_name ? item.full_name.charAt(0).toUpperCase() : "?"}
//                           </Text>
//                         </View>
//                         <View>
//                           <Text style={styles.modalItemName}>{item.full_name}</Text>
//                           <Text style={styles.modalItemDetail}>
//                             {getRoleLabel(item.role)}
//                             {item.designation ? ` · ${item.designation}` : ""}
//                             {item.teacher_school_id || item.clerk_school_id || (item.assigned_school_ids && item.assigned_school_ids[0])
//                               ? ` · ${getSchoolName(item)}`
//                               : ""}
//                           </Text>
//                         </View>
//                       </View>
//                       <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
//                     </TouchableOpacity>
//                   )}
//                   ListEmptyComponent={
//                     <View style={styles.modalEmpty}>
//                       <Ionicons name="people-outline" size={48} color="#CBD5E1" />
//                       <Text style={styles.modalEmptyText}>No staff found</Text>
//                       <Text style={styles.modalEmptySub}>Try adjusting your search or filters</Text>
//                     </View>
//                   }
//                   showsVerticalScrollIndicator={false}
//                 />
//               )}
//             </View>
//           </View>
//         </Modal>

//         {/* ─── Actions (only when staff selected) ──────────────── */}
//         {selectedStaff && (
//           <View style={styles.actionRow}>
//             <TouchableOpacity style={[styles.actionBtn, styles.printBtn]} onPress={handlePrint} disabled={printing}>
//               <Ionicons name="print" size={18} color="#1B3A50" />
//               <Text style={styles.printBtnText}>Print</Text>
//             </TouchableOpacity>
//             <TouchableOpacity style={[styles.actionBtn, styles.downloadBtn]} onPress={handleDownloadPDF} disabled={printing}>
//               <Ionicons name="download" size={18} color="#fff" />
//               <Text style={styles.downloadBtnText}>Download PDF</Text>
//             </TouchableOpacity>
//             <TouchableOpacity
//               style={[styles.actionBtn, styles.generateBtn, selectedStaff.is_active === false && styles.generateBtnDisabled]}
//               onPress={handleGenerateCertificate}
//               disabled={generating || selectedStaff.is_active === false}
//             >
//               {generating ? (
//                 <ActivityIndicator size="small" color="#fff" />
//               ) : (
//                 <>
//                   <Ionicons name="document-text" size={18} color="#fff" />
//                   <Text style={styles.generateBtnText}>
//                     {selectedStaff.is_active === false ? "Already Issued" : "Create Experience Certificate"}
//                   </Text>
//                 </>
//               )}
//             </TouchableOpacity>
//           </View>
//         )}

//         {/* ─── Preview ──────────────────────────────────────────── */}
//         {selectedStaff && (
//           <View style={styles.previewContainer}>
//             <Text style={styles.previewTitle}>Certificate Preview</Text>
//             <View style={styles.certificateWrapper}>
//               <View style={styles.certificate}>
//                 <View style={styles.certAccentBar} />
//                 <View style={styles.certInnerBorder} />

//                 <View style={styles.certContent}>
//                   {/* Header */}
//                   <View style={styles.certHeader}>
//                     {/* <View style={styles.certLogoPlaceholder}>
//                       <Text style={styles.certLogoText}>SFS</Text>
//                     </View> */}
//                     <Image
//                       source={require('../../../assets/logo.png')} // Update the path if needed
//                       style={styles.logo}
//                     />
//                     <View style={styles.certHeaderText}>
//                       <Text style={styles.certSociety}>S.F.S Education Society, Nagpur</Text>
//                       <Text style={styles.certSchoolName}>{getSchoolName(selectedStaff)}</Text>
//                       <Text style={styles.certAddress}>Sadar, Nagpur — 440001</Text>
//                       <Text style={styles.certBoard}>Affiliated to Maharashtra State Board of Education, Pune (Nagpur Division)</Text>
//                     </View>
//                   </View>

//                   <View style={styles.certDivider}>
//                     <View style={styles.certDividerLine1} />
//                     <View style={styles.certDividerLine2} />
//                   </View>

//                   <View style={styles.certTitleWrapper}>
//                     <Text style={styles.certTitle}>Experience Certificate</Text>
//                   </View>

//                   <View style={styles.certRefRow}>
//                     <Text style={styles.certRefText}>Ref. No.: SFS/EXP/{new Date().getFullYear()}/</Text>
//                     <Text style={styles.certRefText}>Date: {displayDate}</Text>
//                   </View>

//                   <Text style={styles.certSalutation}>To Whomsoever It May Concern,</Text>

//                   <View style={styles.certBody}>
//                     <Text style={styles.certBodyText}>
//                       This is to certify that{' '}
//                       <Text style={styles.certHighlight}>
//                         {(selectedStaff.full_name || "").trim().toUpperCase()}
//                       </Text> has been serving{' '}
//                       <Text style={styles.certBold}>{getSchoolName(selectedStaff)}</Text>
//                       , S.F.S Education Society, Nagpur, in the capacity of{' '}
//                       <Text style={styles.certHighlight}>
//                         {selectedStaff.designation || getRoleLabel(selectedStaff.role)}
//                       </Text>
//                       {selectedStaff.appointment_date ? ` since ${fmtDate(selectedStaff.appointment_date)}` : ''}...
//                     </Text>
//                   </View>

//                   <View style={styles.certTable}>
//                     <View style={styles.certTableHeader}>
//                       <Text style={styles.certTableHeaderText}>Employee Details</Text>
//                     </View>
//                     {[
//                       ["Full Name", selectedStaff.full_name || "—"],
//                       ["Designation", selectedStaff.designation || getRoleLabel(selectedStaff.role)],
//                       ["Department / School", getSchoolName(selectedStaff)],
//                       ["Date of Joining", selectedStaff.appointment_date ? fmtDate(selectedStaff.appointment_date) : "—"],
//                       ["Employment Type", selectedStaff.teacher_type ? selectedStaff.teacher_type.charAt(0).toUpperCase() + selectedStaff.teacher_type.slice(1) : "Regular"],
//                       ["Qualification", selectedStaff.qualification || "—"],
//                     ].map(([label, value], idx) => (
//                       <View key={label} style={[styles.certTableRow, idx % 2 === 0 && styles.certTableRowEven]}>
//                         <Text style={styles.certTableLabel}>{label}</Text>
//                         <Text style={styles.certTableValue}>: {value}</Text>
//                       </View>
//                     ))}
//                   </View>

//                   <View style={styles.certFooter}>
//                     <View>
//                       <Text style={styles.certFooterDate}>Date: {displayDate}</Text>
//                       <Text style={styles.certFooterPlace}>Place: Nagpur</Text>
//                     </View>
//                     <View style={styles.certSignature}>
//                       <View style={styles.certSignatureLine} />
//                       <Text style={styles.certSignatureTitle}>Principal / Authorised Signatory</Text>
//                       <Text style={styles.certSignatureSub}>{getSchoolName(selectedStaff)}</Text>
//                       <Text style={styles.certSignatureSub}>S.F.S Education Society, Nagpur</Text>
//                     </View>
//                   </View>
//                 </View>
//               </View>
//             </View>
//           </View>
//         )}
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
//   scrollContent: {
//     padding: 16,
//     paddingBottom: 40,
//   },

//   // ─── Header ──────────────────────────────────────────────
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 16,
//   },
//   backButton: {
//     marginRight: 12,
//     padding: 4,
//   },
//   logo: {
//   width: 80,      // Adjust as needed
//   height: 80,     // Adjust as needed
//   resizeMode: 'contain',
//   alignSelf: 'center',
// },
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

//   // ─── Panel ──────────────────────────────────────────────
//   panel: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   panelTitle: {
//     fontSize: 15,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 12,
//   },
//   filterRow: {
//     flexDirection: "row",
//     marginBottom: 12,
//   },
//   filterItem: {
//     flex: 1,
//   },
//   filterLabel: {
//     fontSize: 12,
//     fontWeight: "600",
//     color: "#475569",
//     marginBottom: 4,
//   },
//   dropdown: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     paddingVertical: 8,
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
//   dateButton: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     paddingVertical: 8,
//     backgroundColor: "#fff",
//   },
//   dateText: {
//     fontSize: 14,
//     color: "#0C1A22",
//   },

//   searchButtonMain: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     backgroundColor: "#fff",
//   },
//   searchButtonMainText: {
//     flex: 1,
//     fontSize: 14,
//     color: "#0C1A22",
//     marginLeft: 8,
//   },

//   selectedContainer: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     alignItems: "center",
//     marginTop: 12,
//     padding: 10,
//     borderRadius: 8,
//     backgroundColor: "rgba(91,184,212,0.08)",
//     borderWidth: 1,
//     borderColor: "rgba(91,184,212,0.2)",
//     gap: 4,
//   },
//   selectedLabel: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#0C1A22",
//     marginRight: 4,
//   },
//   selectedChip: {
//     backgroundColor: "#0C1A22",
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 12,
//     marginRight: 4,
//   },
//   selectedChipText: {
//     color: "#fff",
//     fontSize: 12,
//     fontWeight: "600",
//   },
//   selectedChipOutline: {
//     backgroundColor: "transparent",
//     borderWidth: 1,
//     borderColor: "#0C1A22",
//   },
//   selectedChipOutlineText: {
//     color: "#0C1A22",
//     fontSize: 12,
//     fontWeight: "600",
//   },
//   selectedChipLight: {
//     backgroundColor: "rgba(0,0,0,0.05)",
//   },
//   selectedChipLightText: {
//     color: "#64748B",
//     fontSize: 12,
//   },

//   // ─── Modal ──────────────────────────────────────────────
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "flex-end",
//   },
//   modalContent: {
//     backgroundColor: "#fff",
//     borderTopLeftRadius: 20,
//     borderTopRightRadius: 20,
//     paddingHorizontal: 16,
//     paddingTop: 12,
//     paddingBottom: 30,
//     maxHeight: "85%",
//   },
//   modalHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 12,
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   modalFilterRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 10,
//     paddingHorizontal: 4,
//   },
//   modalFilterLabel: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#475569",
//     marginRight: 8,
//   },
//   modalFilterDropdown: {
//     flexDirection: "row",
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 6,
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     backgroundColor: "#fff",
//   },
//   modalFilterText: {
//     fontSize: 13,
//     color: "#0C1A22",
//     marginRight: 4,
//   },
//   modalFilterPlaceholder: {
//     fontSize: 13,
//     color: "#94A3B8",
//     marginRight: 4,
//   },
//   modalSearch: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#F8FAFC",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 8,
//     paddingHorizontal: 10,
//     marginBottom: 12,
//     height: 40,
//   },
//   modalSearchInput: {
//     flex: 1,
//     fontSize: 14,
//     color: "#0C1A22",
//     paddingHorizontal: 6,
//   },
//   modalItem: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingVertical: 10,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//   },
//   modalItemLeft: {
//     flexDirection: "row",
//     alignItems: "center",
//     flex: 1,
//   },
//   modalItemAvatar: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     backgroundColor: "#5BB8D4",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 10,
//   },
//   modalItemAvatarText: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: 14,
//   },
//   modalItemName: {
//     fontSize: 15,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   modalItemDetail: {
//     fontSize: 12,
//     color: "#64748B",
//     marginTop: 2,
//   },
//   modalEmpty: {
//     paddingVertical: 30,
//     alignItems: "center",
//   },
//   modalEmptyText: {
//     color: "#94A3B8",
//     fontSize: 14,
//     marginTop: 8,
//   },
//   modalEmptySub: {
//     color: "#CBD5E1",
//     fontSize: 12,
//     marginTop: 4,
//   },

//   // ─── Actions ──────────────────────────────────────────────
//   actionRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     gap: 8,
//     marginBottom: 16,
//     flexWrap: "wrap",
//   },
//   actionBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 14,
//     paddingVertical: 8,
//     borderRadius: 8,
//     gap: 4,
//     flex: 1,
//     minWidth: 80,
//     justifyContent: "center",
//   },
//   printBtn: {
//     backgroundColor: "#F1F5F9",
//     borderWidth: 1,
//     borderColor: "#1B3A50",
//   },
//   printBtnText: {
//     color: "#1B3A50",
//     fontWeight: "600",
//     fontSize: 13,
//   },
//   downloadBtn: {
//     backgroundColor: "#0C1A22",
//   },
//   downloadBtnText: {
//     color: "#fff",
//     fontWeight: "600",
//     fontSize: 13,
//   },
//   generateBtn: {
//     backgroundColor: "#1A4A3A",
//   },
//   generateBtnDisabled: {
//     opacity: 0.5,
//   },
//   generateBtnText: {
//     color: "#fff",
//     fontWeight: "600",
//     fontSize: 13,
//   },

//   // ─── Preview ──────────────────────────────────────────────
//   previewContainer: {
//     marginTop: 8,
//   },
//   previewTitle: {
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 12,
//     textAlign: "center",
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
//     paddingHorizontal: 12,
//     paddingVertical: 16,
//     position: "relative",
//     overflow: "hidden",
//     minHeight: 550,
//   },
//   certAccentBar: {
//     position: "absolute",
//     top: 0,
//     left: 0,
//     right: 0,
//     height: 4,
//     backgroundColor: "#1B3A50",
//   },
//   certInnerBorder: {
//     position: "absolute",
//     top: 8,
//     left: 6,
//     right: 6,
//     bottom: 6,
//     borderWidth: 1,
//     borderColor: "rgba(201,168,76,0.35)",
//   },
//   certContent: {
//     position: "relative",
//     zIndex: 1,
//   },
//   certHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 12,
//     gap: 10,
//   },
//   certLogoPlaceholder: {
//     width: 50,
//     height: 50,
//     borderRadius: 25,
//     backgroundColor: "#1B3A50",
//     justifyContent: "center",
//     alignItems: "center",
//     borderWidth: 2,
//     borderColor: "rgba(201,168,76,0.4)",
//   },
//   certLogoText: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: 12,
//   },
//   certHeaderText: {
//     flex: 1,
//   },
//   certSociety: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#1B3A50",
//     letterSpacing: 0.5,
//   },
//   certSchoolName: {
//     fontSize: 16,
//     fontWeight: "800",
//     color: "#000",
//   },
//   certAddress: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#000",
//   },
//   certBoard: {
//     fontSize: 9,
//     fontWeight: "700",
//     color: "#555",
//   },
//   certDivider: {
//     marginVertical: 8,
//   },
//   certDividerLine1: {
//     height: 2,
//     backgroundColor: "#1B3A50",
//   },
//   certDividerLine2: {
//     height: 1,
//     marginTop: 2,
//     backgroundColor: "rgba(201,168,76,0.5)",
//   },
//   certTitleWrapper: {
//     marginVertical: 10,
//     alignItems: "center",
//   },
//   certTitle: {
//     fontSize: 16,
//     fontWeight: "800",
//     color: "#1B3A50",
//     textTransform: "uppercase",
//     textDecorationLine: "underline",
//     letterSpacing: 2,
//   },
//   certRefRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginBottom: 8,
//     flexWrap: "wrap",
//   },
//   certRefText: {
//     fontSize: 11,
//     color: "#000",
//   },
//   certSalutation: {
//     fontSize: 13,
//     fontWeight: "700",
//     marginBottom: 6,
//   },
//   certBody: {
//     marginBottom: 12,
//   },
//   certBodyText: {
//     fontSize: 11,
//     color: "#000",
//     lineHeight: 18,
//     textAlign: "justify",
//     marginBottom: 6,
//   },
//   certHighlight: {
//     fontWeight: "bold",
//     textDecorationLine: "underline",
//   },
//   certBold: {
//     fontWeight: "bold",
//   },
//   certTable: {
//     borderWidth: 1,
//     borderColor: "#bbb",
//     marginBottom: 12,
//   },
//   certTableHeader: {
//     backgroundColor: "#1B3A50",
//     paddingVertical: 4,
//     paddingHorizontal: 12,
//   },
//   certTableHeaderText: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: 12,
//     textTransform: "uppercase",
//     letterSpacing: 1,
//   },
//   certTableRow: {
//     flexDirection: "row",
//     alignItems: "baseline",
//     paddingHorizontal: 12,
//     paddingVertical: 3,
//     borderBottomWidth: 1,
//     borderBottomColor: "#e0e0e0",
//   },
//   certTableRowEven: {
//     backgroundColor: "rgba(27,58,80,0.03)",
//   },
//   certTableLabel: {
//     width: 100,
//     fontSize: 11,
//     fontWeight: "700",
//     color: "#1B3A50",
//     flexShrink: 0,
//   },
//   certTableValue: {
//     fontSize: 11,
//     color: "#000",
//   },
//   certFooter: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "flex-end",
//     marginTop: 12,
//     flexWrap: "wrap",
//   },
//   certFooterDate: {
//     fontSize: 11,
//     color: "#000",
//   },
//   certFooterPlace: {
//     fontSize: 11,
//     color: "#000",
//   },
//   certSignature: {
//     alignItems: "center",
//   },
//   certSignatureLine: {
//     width: 120,
//     borderTopWidth: 2,
//     borderTopColor: "#1B3A50",
//     paddingTop: 2,
//     marginBottom: 2,
//   },
//   certSignatureTitle: {
//     fontSize: 11,
//     fontWeight: "700",
//     color: "#000",
//   },
//   certSignatureSub: {
//     fontSize: 9,
//     color: "#555",
//   },
// });


// ============


import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Image,
  FlatList,
  ActivityIndicator,
  Alert,
  Dimensions,
  StatusBar,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { API_URL } from "@env";
import { SafeAreaView } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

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

const ROLE_ORDER = {
  ADMIN: 0,
  OFFICE_ADMIN: 1,
  CLERK: 2,
  TEACHER: 3,
  LIBRARIAN: 4,
  LAB_ASSISTANT: 5,
  GUARD: 6,
  ACCOUNTANT: 7,
  HEAD_MASTER: 8,
  HEAD_MINISTER: 9,
  VICE_PRINCIPAL: 10,
  SUPERVISOR: 11,
  PEON: 12,
};

// ─── Helpers ──────────────────────────────────────────────
const getRoleLabel = (role) => ROLE_LABELS[role] || role || "Staff Member";

const getSchoolName = (staff) => {
  const sid =
    staff.teacher_school_id ||
    staff.clerk_school_id ||
    staff.accountant_school_id ||
    (staff.assigned_school_ids && staff.assigned_school_ids[0]) ||
    null;
  if (!sid) return "St. Francis De Sales High School";
  return SCHOOL_NAMES[sid] || "St. Francis De Sales High School";
};

const fmtDate = (dt) => {
  if (!dt) return "—";
  return new Date(dt).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const fmtDateShort = (dt) => {
  if (!dt) return "—";
  return new Date(dt).toLocaleDateString("en-IN");
};

const getLetterDate = () => {
  return new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const pronouns = (gender) => {
  if (gender === "Female") return { sub: "She", obj: "her", pos: "her" };
  if (gender === "Male") return { sub: "He", obj: "him", pos: "his" };
  return { sub: "They", obj: "them", pos: "their" };
};

const yearsAndMonths = (startDate) => {
  if (!startDate) return null;
  const start = new Date(startDate);
  const now = new Date();
  let years = now.getFullYear() - start.getFullYear();
  let months = now.getMonth() - start.getMonth();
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

// ─── Generate Certificate HTML ──────────────────────────
const generateCertificateHTML = (staff, issuedDate, schoolId, logoBase64 = null) => {
  const fullName = (staff.full_name || "").trim().toUpperCase();
  const firstName = (staff.full_name || "").trim().split(" ")[0] || fullName;
  const designation = staff.designation || getRoleLabel(staff.role);
  const schoolName = getSchoolName(staff);
  const joinDate = staff.appointment_date;
  const duration = yearsAndMonths(joinDate);
  const dateStr = fmtDate(joinDate);
  const { sub, obj, pos } = pronouns(staff.gender);
  const displayDate = issuedDate || getLetterDate();

  // Create the watermark image source. If a base64 logo is passed, use it, otherwise an empty placeholder.
  const watermarkSrc = logoBase64 ? logoBase64 : "";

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
          .cert-container { max-width: 794px; margin: 0 auto; padding: 25px 40px 20px 40px; border: 1px solid #000; background: #fff; position: relative; overflow: hidden; }
          
          /* Top Accent Bar */
          .accent-bar { position: absolute; top: 0; left: 0; right: 0; height: 6px; background: #1B3A50; z-index: 2; }
          .inner-border { position: absolute; top: 14px; left: 10px; right: 10px; bottom: 10px; border: 1px solid rgba(201,168,76,0.3); pointer-events: none; z-index: 0; }
          
          /* Watermark behind text */
          .watermark { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 380px; height: 380px; opacity: 0.06; pointer-events: none; z-index: 0; object-fit: contain; }
          
          .content { position: relative; z-index: 1; }
          
          /* Header */
          .header { display: flex; flex-direction: row; align-items: center; justify-content: center; margin-bottom: 15px; }
          .logo-img { width: 80px; height: 80px; margin-right: 15px; object-fit: contain; }
          .school-header { text-align: center; flex: 1; }
          .society { font-size: 14px; font-weight: 700; letter-spacing: 0.02em; color: #1B3A50; }
          .school-name { font-size: 22px; font-weight: 800; font-family: 'Georgia', serif; color: #000; }
          .address { font-size: 13px; font-weight: 700; color: #000; }
          .board { font-size: 11px; font-weight: 700; color: #555; }
          
          /* Divider */
          .divider { margin: 12px 0 16px 0; text-align: center; }
          .divider-line1 { height: 2px; background: linear-gradient(90deg, transparent, #C9A84C 20%, #C9A84C 80%, transparent); }
          .divider-line2 { height: 1px; margin-top: 3px; background: linear-gradient(90deg, transparent, #C9A84C 30%, #1B3A50 70%, transparent); opacity: 0.5; }
          
          /* Title */
          .title-wrapper { text-align: center; margin: 12px 0 16px 0; padding: 6px 0; }
          .title-text { font-weight: 800; letter-spacing: 3px; color: #1B3A50; text-transform: uppercase; font-size: 18px; text-decoration: underline; text-underline-offset: 6px; text-decoration-color: rgba(201,168,76,0.6); }
          
          .ref-row { display: flex; justify-content: space-between; margin-bottom: 16px; font-size: 14px; color: #000; }
          .salutation { font-size: 15px; font-weight: 700; margin-bottom: 12px; }
          
          /* Body Paragraphs */
          .body { margin-bottom: 24px; }
          .body p { font-size: 14px; line-height: 1.8; text-align: justify; margin-bottom: 10px; }
          .body p .highlight { font-weight: bold; text-decoration: underline; }
          .body p .bold { font-weight: bold; }
          
          /* Employee Table */
          .employee-table { border: 1px solid #bbb; margin-bottom: 20px; border-radius: 0; overflow: hidden; }
          .table-header { background: #243f55; padding: 6px 16px; border-bottom: 1px solid #bbb; }
          .table-header-text { font-weight: 700; font-size: 13px; color: #fff; text-transform: uppercase; letter-spacing: 1.5px; }
          .table-row { display: flex; align-items: baseline; padding: 5px 16px; border-bottom: 1px solid #e0e0e0; }
          .table-row:last-child { border-bottom: none; }
          .table-row-even { background: rgba(27,58,80,0.03); }
          .table-label { width: 190px; font-size: 13px; font-weight: 700; color: #1B3A50; flex-shrink: 0; }
          .table-value { font-size: 13px; color: #000; }
          
          /* Footer */
          .footer { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; margin-top: 30px; }
          .footer-left { font-size: 14px; color: #000; }
          .signature { text-align: center; margin-top: 10px; }
          .signature-line { width: 200px; border-top: 2px solid #1B3A50; padding-top: 4px; margin: 0 auto; }
          .signature-title { font-size: 13px; font-weight: 700; color: #000; margin-top: 6px; }
          .signature-sub { font-size: 12px; color: #555; }
          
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
          
          ${watermarkSrc ? `<img src="${watermarkSrc}" class="watermark" alt="Watermark" />` : ''}
          
          <div class="content">
            <div class="header">
              <img src="${watermarkSrc}" class="logo-img" alt="School Logo" />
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
            
            <div class="title-wrapper">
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
              <div class="table-header"><div class="table-header-text">EMPLOYEE DETAILS</div></div>
              <div class="table-row table-row-even">
                <span class="table-label">Full Name</span>
                <span class="table-value">: ${staff.full_name || "—"}</span>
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
                <span class="table-label">Employment Type</span>
                <span class="table-value">: ${staff.teacher_type ? staff.teacher_type.charAt(0).toUpperCase() + staff.teacher_type.slice(1) : "Regular"}</span>
              </div>
              <div class="table-row">
                <span class="table-label">Qualification</span>
                <span class="table-value">: ${staff.qualification || "—"}</span>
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
export default function CreateExperienceCertificateScreen({ navigation, route }) {
  const schoolId = route.params?.schoolId || 1;

  // ─── State ──────────────────────────────────────────────
  const [staffList, setStaffList] = useState([]);
  const [filteredStaff, setFilteredStaff] = useState([]);
  const [loadingStaff, setLoadingStaff] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [modalVisible, setModalVisible] = useState(false);
  const [issuedDate, setIssuedDate] = useState(new Date().toISOString().split("T")[0]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [logoBase64, setLogoBase64] = useState(null);

  // ─── Load Logo for Print/PDF ─────────────────────────────
  useEffect(() => {
    // Convert local logo to base64 so it can be injected into the HTML for print/PDF
    const loadLogo = async () => {
      try {
        // Adjust path to where your logo is stored locally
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

  // ─── Fetch Staff ──────────────────────────────────────────
  const fetchStaff = useCallback(async () => {
    setLoadingStaff(true);
    try {
      const params = new URLSearchParams();
      if (schoolId) params.append("school_id", schoolId);
      params.append("include_inactive", "true");
      const url = `${API_URL}/staff?${params.toString()}`;
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      const staff = Array.isArray(data) ? data.filter((s) => s.role && s.role !== "STUDENT") : [];
      setStaffList(staff);
      setFilteredStaff(staff);
    } catch (error) {
      console.error("Error fetching staff:", error);
      Alert.alert("Error", "Failed to load staff. Please check your connection.");
    } finally {
      setLoadingStaff(false);
    }
  }, [schoolId]);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  // ─── Filter Staff ──────────────────────────────────────────
  useEffect(() => {
    let list = staffList;
    if (roleFilter) {
      list = list.filter((s) => s.role === roleFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (s) =>
          (s.full_name || "").toLowerCase().includes(q) ||
          (s.designation || "").toLowerCase().includes(q) ||
          (s.role || "").toLowerCase().includes(q)
      );
    }
    setFilteredStaff(list);
  }, [searchQuery, roleFilter, staffList]);

  // ─── Staff Selection ──────────────────────────────────────
  const handleSelectStaff = (staff) => {
    setSelectedStaff(staff);
    setModalVisible(false);
    setSearchQuery("");
  };

  // ─── Generate Certificate ──────────────────────────────────
  const handleGenerateCertificate = async () => {
    if (!selectedStaff) {
      Alert.alert("Validation", "Please select a staff member.");
      return;
    }
    if (selectedStaff.is_active === false) {
      Alert.alert("Info", "This staff member already has an experience certificate issued.");
      return;
    }
    setGenerating(true);
    try {
      const payload = {
        user_id: selectedStaff.user_id,
        school_id: schoolId,
        full_name: selectedStaff.full_name,
        designation: selectedStaff.designation || getRoleLabel(selectedStaff.role),
        role: selectedStaff.role,
        appointment_date: selectedStaff.appointment_date,
        leaving_date: new Date().toISOString().split("T")[0],
      };
      const response = await fetch(`${API_URL}/experience-certificates`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Failed to create certificate");
      Alert.alert("Success", "Experience certificate created. Staff marked inactive.");
      setStaffList((prev) =>
        prev.map((s) =>
          s.user_id === selectedStaff.user_id ? { ...s, is_active: false } : s
        )
      );
      setSelectedStaff((prev) => (prev ? { ...prev, is_active: false } : null));
      navigation.goBack();
    } catch (error) {
      Alert.alert("Error", "Failed to create experience certificate.");
    } finally {
      setGenerating(false);
    }
  };

  // ─── Print ──────────────────────────────────────────────────
  const handlePrint = async () => {
    if (!selectedStaff) return;
    setPrinting(true);
    try {
      const html = generateCertificateHTML(selectedStaff, getLetterDate(), schoolId, logoBase64);
      await Print.printAsync({ html });
    } catch (error) {
      Alert.alert("Error", "Failed to print.");
    } finally {
      setPrinting(false);
    }
  };

  // ─── Download PDF ──────────────────────────────────────────
  const handleDownloadPDF = async () => {
    if (!selectedStaff) return;
    setPrinting(true);
    try {
      const html = generateCertificateHTML(selectedStaff, getLetterDate(), schoolId, logoBase64);
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: `Experience_Certificate_${selectedStaff.full_name.replace(/\s+/g, "_")}`,
      });
    } catch (error) {
      Alert.alert("Error", "Failed to generate PDF.");
    } finally {
      setPrinting(false);
    }
  };

  // ─── Render ──────────────────────────────────────────────
  const displayDate = issuedDate
    ? new Date(issuedDate).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    })
    : getLetterDate();

  const roleOptions = Object.entries(ROLE_LABELS)
    .sort((a, b) => (ROLE_ORDER[a[0]] || 99) - (ROLE_ORDER[b[0]] || 99));

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* ─── Header ──────────────────────────────────────────── */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Experience Letter</Text>
            <Text style={styles.headerSub}>Generate and download experience certificates</Text>
          </View>
        </View>

        {/* ─── Selection Panel ─────────────────────────────────── */}
        <View style={styles.panel}>
          <Text style={styles.panelTitle}>Step 1 — Select Staff Member</Text>

          <View style={styles.filterRow}>
            <View style={[styles.filterItem, { flex: 1, marginRight: 8 }]}>
              <Text style={styles.filterLabel}>Role Filter</Text>
              <TouchableOpacity
                style={styles.dropdown}
                onPress={() => {
                  setModalVisible(true);
                  setSearchQuery("");
                }}
              >
                <Text style={roleFilter ? styles.dropdownText : styles.dropdownPlaceholder}>
                  {roleFilter ? ROLE_LABELS[roleFilter] : "All Roles"}
                </Text>
                <Ionicons name="chevron-down" size={18} color="#64748B" />
              </TouchableOpacity>
            </View>
            <View style={[styles.filterItem, { flex: 1, marginLeft: 8 }]}>
              <Text style={styles.filterLabel}>Letter Date</Text>
              <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
                <Text style={styles.dateText}>{displayDate}</Text>
                <Ionicons name="calendar" size={18} color="#64748B" />
              </TouchableOpacity>
              {showDatePicker && (
                <DateTimePicker
                  value={new Date(issuedDate)}
                  mode="date"
                  display="default"
                  onChange={(event, date) => {
                    setShowDatePicker(false);
                    if (date) {
                      const dateStr = date.toISOString().split("T")[0];
                      setIssuedDate(dateStr);
                    }
                  }}
                />
              )}
            </View>
          </View>

          {/* Staff Search Button */}
          <TouchableOpacity
            style={styles.searchButtonMain}
            onPress={() => {
              if (filteredStaff.length > 0) {
                setModalVisible(true);
                setSearchQuery("");
              } else {
                Alert.alert("Info", "No staff found matching your search.");
              }
            }}
          >
            <Ionicons name="search" size={20} color="#64748B" />
            <Text style={styles.searchButtonMainText}>Search and select staff member</Text>
            <Ionicons name="chevron-forward" size={20} color="#64748B" />
          </TouchableOpacity>

          {/* Selected Staff */}
          {selectedStaff && (
            <View style={styles.selectedContainer}>
              <Text style={styles.selectedLabel}>Selected:</Text>
              <View style={styles.selectedChip}>
                <Text style={styles.selectedChipText}>{selectedStaff.full_name}</Text>
              </View>
              <View style={[styles.selectedChip, styles.selectedChipOutline]}>
                <Text style={styles.selectedChipOutlineText}>{getRoleLabel(selectedStaff.role)}</Text>
              </View>
              {selectedStaff.designation && (
                <View style={[styles.selectedChip, styles.selectedChipOutline]}>
                  <Text style={styles.selectedChipOutlineText}>{selectedStaff.designation}</Text>
                </View>
              )}
              {selectedStaff.appointment_date && (
                <View style={[styles.selectedChip, styles.selectedChipLight]}>
                  <Text style={styles.selectedChipLightText}>Joined: {fmtDateShort(selectedStaff.appointment_date)}</Text>
                </View>
              )}
            </View>
          )}
        </View>

        {/* ─── Staff Selection Modal ──────────────────────────── */}
        <Modal
          visible={modalVisible}
          transparent
          animationType="slide"
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Select Staff Member</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Ionicons name="close" size={24} color="#64748B" />
                </TouchableOpacity>
              </View>

              {/* Role Filter inside modal */}
              <View style={styles.modalFilterRow}>
                <Text style={styles.modalFilterLabel}>Filter by Role:</Text>
                <TouchableOpacity
                  style={styles.modalFilterDropdown}
                  onPress={() => {
                    const roleOptionsList = [
                      { text: "All Roles", onPress: () => { setRoleFilter(""); } }
                    ];
                    roleOptions.forEach(([role, label]) => {
                      roleOptionsList.push({
                        text: label,
                        onPress: () => { setRoleFilter(role); }
                      });
                    });
                    Alert.alert(
                      "Filter by Role",
                      "",
                      roleOptionsList.map(opt => ({
                        text: opt.text,
                        onPress: opt.onPress
                      }))
                    );
                  }}
                >
                  <Text style={roleFilter ? styles.modalFilterText : styles.modalFilterPlaceholder}>
                    {roleFilter ? ROLE_LABELS[roleFilter] : "All Roles"}
                  </Text>
                  <Ionicons name="chevron-down" size={16} color="#64748B" />
                </TouchableOpacity>
              </View>

              <View style={styles.modalSearch}>
                <Ionicons name="search" size={18} color="#94A3B8" />
                <TextInput
                  style={styles.modalSearchInput}
                  placeholder="Search by name, designation, or role..."
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholderTextColor="#94A3B8"
                  autoFocus
                />
              </View>

              {loadingStaff ? (
                <ActivityIndicator size="large" color="#5BB8D4" style={{ marginVertical: 20 }} />
              ) : (
                <FlatList
                  data={filteredStaff}
                  keyExtractor={(item) => String(item.user_id)}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={styles.modalItem}
                      onPress={() => handleSelectStaff(item)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.modalItemLeft}>
                        <View style={styles.modalItemAvatar}>
                          <Text style={styles.modalItemAvatarText}>
                            {item.full_name ? item.full_name.charAt(0).toUpperCase() : "?"}
                          </Text>
                        </View>
                        <View>
                          <Text style={styles.modalItemName}>{item.full_name}</Text>
                          <Text style={styles.modalItemDetail}>
                            {getRoleLabel(item.role)}
                            {item.designation ? ` · ${item.designation}` : ""}
                            {item.teacher_school_id || item.clerk_school_id || (item.assigned_school_ids && item.assigned_school_ids[0])
                              ? ` · ${getSchoolName(item)}`
                              : ""}
                          </Text>
                        </View>
                      </View>
                      <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                    </TouchableOpacity>
                  )}
                  ListEmptyComponent={
                    <View style={styles.modalEmpty}>
                      <Ionicons name="people-outline" size={48} color="#CBD5E1" />
                      <Text style={styles.modalEmptyText}>No staff found</Text>
                      <Text style={styles.modalEmptySub}>Try adjusting your search or filters</Text>
                    </View>
                  }
                  showsVerticalScrollIndicator={false}
                />
              )}
            </View>
          </View>
        </Modal>

        {/* ─── Actions (only when staff selected) ──────────────── */}
        {selectedStaff && (
          <View style={styles.actionRow}>
            <TouchableOpacity style={[styles.actionBtn, styles.printBtn]} onPress={handlePrint} disabled={printing}>
              <Ionicons name="print" size={18} color="#1B3A50" />
              <Text style={styles.printBtnText}>Print</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, styles.downloadBtn]} onPress={handleDownloadPDF} disabled={printing}>
              <Ionicons name="download" size={18} color="#fff" />
              <Text style={styles.downloadBtnText}>Download PDF</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.generateBtn, selectedStaff.is_active === false && styles.generateBtnDisabled]}
              onPress={handleGenerateCertificate}
              disabled={generating || selectedStaff.is_active === false}
            >
              {generating ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <>
                  <Ionicons name="document-text" size={18} color="#fff" />
                  <Text style={styles.generateBtnText}>
                    {selectedStaff.is_active === false ? "Already Issued" : "Create Experience Certificate"}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* ─── Preview ──────────────────────────────────────────── */}
        {selectedStaff && (
          <View style={styles.previewContainer}>
            <Text style={styles.previewTitle}>Certificate Preview</Text>
            <View style={styles.certificateWrapper}>
              <View style={styles.certificate}>
                <View style={styles.certAccentBar} />
                <View style={styles.certInnerBorder} />

                {/* Background Logo Watermark */}
                <Image
                  source={require('../../../assets/logo.png')}
                  style={styles.watermarkLogo}
                  blurRadius={3} // Makes it blurry to simulate the PDF watermark
                />

                <View style={styles.certContent}>
                  {/* Header */}
                  <View style={styles.certHeader}>
                    <Image
                      source={require('../../../assets/logo.png')}
                      style={styles.logoImage}
                    />
                    <View style={styles.certHeaderText}>
                      <Text style={styles.certSociety}>S.F.S Education Society, Nagpur</Text>
                      <Text style={styles.certSchoolName}>{getSchoolName(selectedStaff)}</Text>
                      <Text style={styles.certAddress}>Sadar, Nagpur — 440001</Text>
                      <Text style={styles.certBoard}>Affiliated to Maharashtra State Board of Education, Pune (Nagpur Division)</Text>
                    </View>
                  </View>

                  <View style={styles.certDivider}>
                    <View style={styles.certDividerLine1} />
                    <View style={styles.certDividerLine2} />
                  </View>

                  <View style={styles.certTitleWrapper}>
                    <Text style={styles.certTitle}>Experience Certificate</Text>
                  </View>

                  <View style={styles.certRefRow}>
                    <Text style={styles.certRefText}>Ref. No.: SFS/EXP/{new Date().getFullYear()}/</Text>
                    <Text style={styles.certRefText}>Date: {displayDate}</Text>
                  </View>

                  <Text style={styles.certSalutation}>To Whomsoever It May Concern,</Text>

                  <View style={styles.certBody}>
                    <Text style={styles.certBodyText}>
                      This is to certify that{' '}
                      <Text style={styles.certHighlight}>
                        {(selectedStaff.full_name || "").trim().toUpperCase()}
                      </Text> has been serving{' '}
                      <Text style={styles.certBold}>{getSchoolName(selectedStaff)}</Text>
                      , S.F.S Education Society, Nagpur, in the capacity of{' '}
                      <Text style={styles.certHighlight}>
                        {selectedStaff.designation || getRoleLabel(selectedStaff.role)}
                      </Text>
                      {selectedStaff.appointment_date ? ` since ${fmtDate(selectedStaff.appointment_date)}` : ''}...
                    </Text>
                  </View>

                  <View style={styles.certTable}>
                    <View style={styles.certTableHeader}>
                      <Text style={styles.certTableHeaderText}>EMPLOYEE DETAILS</Text>
                    </View>
                    {[
                      ["Full Name", selectedStaff.full_name || "—"],
                      ["Designation", selectedStaff.designation || getRoleLabel(selectedStaff.role)],
                      ["Department / School", getSchoolName(selectedStaff)],
                      ["Date of Joining", selectedStaff.appointment_date ? fmtDate(selectedStaff.appointment_date) : "—"],
                      ["Employment Type", selectedStaff.teacher_type ? selectedStaff.teacher_type.charAt(0).toUpperCase() + selectedStaff.teacher_type.slice(1) : "Regular"],
                      ["Qualification", selectedStaff.qualification || "—"],
                    ].map(([label, value], idx) => (
                      <View key={label} style={[styles.certTableRow, idx % 2 === 0 && styles.certTableRowEven]}>
                        <Text style={styles.certTableLabel}>{label}</Text>
                        <Text style={styles.certTableValue}>: {value}</Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.certFooter}>
                    <View>
                      <Text style={styles.certFooterDate}>Date: {displayDate}</Text>
                      <Text style={styles.certFooterPlace}>Place: Nagpur</Text>
                    </View>
                    <View style={styles.certSignature}>
                      <View style={styles.certSignatureLine} />
                      <Text style={styles.certSignatureTitle}>Principal / Authorised Signatory</Text>
                      <Text style={styles.certSignatureSub}>{getSchoolName(selectedStaff)}</Text>
                      <Text style={styles.certSignatureSub}>S.F.S Education Society, Nagpur</Text>
                    </View>
                  </View>
                </View>
              </View>
            </View>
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
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },

  // ─── Header ──────────────────────────────────────────────
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  backButton: {
    marginRight: 12,
    padding: 4,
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

  // ─── Panel ──────────────────────────────────────────────
  panel: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  panelTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 12,
  },
  filterRow: {
    flexDirection: "row",
    marginBottom: 12,
  },
  filterItem: {
    flex: 1,
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 4,
  },
  dropdown: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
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
  dateButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#fff",
  },
  dateText: {
    fontSize: 14,
    color: "#0C1A22",
  },

  searchButtonMain: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  searchButtonMainText: {
    flex: 1,
    fontSize: 14,
    color: "#0C1A22",
    marginLeft: 8,
  },

  selectedContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    marginTop: 12,
    padding: 10,
    borderRadius: 8,
    backgroundColor: "rgba(91,184,212,0.08)",
    borderWidth: 1,
    borderColor: "rgba(91,184,212,0.2)",
    gap: 4,
  },
  selectedLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0C1A22",
    marginRight: 4,
  },
  selectedChip: {
    backgroundColor: "#0C1A22",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 4,
  },
  selectedChipText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  selectedChipOutline: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#0C1A22",
  },
  selectedChipOutlineText: {
    color: "#0C1A22",
    fontSize: 12,
    fontWeight: "600",
  },
  selectedChipLight: {
    backgroundColor: "rgba(0,0,0,0.05)",
  },
  selectedChipLightText: {
    color: "#64748B",
    fontSize: 12,
  },

  // ─── Modal ──────────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 30,
    maxHeight: "85%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
  },
  modalFilterRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  modalFilterLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#475569",
    marginRight: 8,
  },
  modalFilterDropdown: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: "#fff",
  },
  modalFilterText: {
    fontSize: 13,
    color: "#0C1A22",
    marginRight: 4,
  },
  modalFilterPlaceholder: {
    fontSize: 13,
    color: "#94A3B8",
    marginRight: 4,
  },
  modalSearch: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 12,
    height: 40,
  },
  modalSearchInput: {
    flex: 1,
    fontSize: 14,
    color: "#0C1A22",
    paddingHorizontal: 6,
  },
  modalItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  modalItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  modalItemAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#5BB8D4",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  modalItemAvatarText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  modalItemName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#0C1A22",
  },
  modalItemDetail: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  modalEmpty: {
    paddingVertical: 30,
    alignItems: "center",
  },
  modalEmptyText: {
    color: "#94A3B8",
    fontSize: 14,
    marginTop: 8,
  },
  modalEmptySub: {
    color: "#CBD5E1",
    fontSize: 12,
    marginTop: 4,
  },

  // ─── Actions ──────────────────────────────────────────────
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 16,
    flexWrap: "wrap",
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
    flex: 1,
    minWidth: 80,
    justifyContent: "center",
  },
  printBtn: {
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#1B3A50",
  },
  printBtnText: {
    color: "#1B3A50",
    fontWeight: "600",
    fontSize: 13,
  },
  downloadBtn: {
    backgroundColor: "#0C1A22",
  },
  downloadBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 13,
  },
  generateBtn: {
    backgroundColor: "#1A4A3A",
  },
  generateBtnDisabled: {
    opacity: 0.5,
  },
  generateBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 13,
  },

  // ─── Preview ──────────────────────────────────────────────
  previewContainer: {
    marginTop: 8,
  },
  previewTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 12,
    textAlign: "center",
  },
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
    paddingHorizontal: 12,
    paddingVertical: 16,
    position: "relative",
    overflow: "hidden",
    minHeight: 550,
  },
  certAccentBar: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: "#1B3A50",
  },
  certInnerBorder: {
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
    marginLeft: -125, // Center horizontally
    marginTop: -125,  // Center vertically
    opacity: 0.08,
    resizeMode: 'contain',
    zIndex: 0,
  },
  certContent: {
    position: "relative",
    zIndex: 1,
  },
  
  // ─── Preview Specific Styles ──────────────────────────────
  logoImage: {
    width: 60,
    height: 60,
    resizeMode: 'contain',
    marginRight: 12,
  },
  certHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  certHeaderText: {
    flex: 1,
  },
  certSociety: {
    fontSize: 10,
    fontWeight: "700",
    color: "#1B3A50",
    letterSpacing: 0.5,
  },
  certSchoolName: {
    fontSize: 16,
    fontWeight: "800",
    color: "#000",
  },
  certAddress: {
    fontSize: 10,
    fontWeight: "700",
    color: "#000",
  },
  certBoard: {
    fontSize: 9,
    fontWeight: "700",
    color: "#555",
  },
  certDivider: {
    marginVertical: 8,
  },
  certDividerLine1: {
    height: 2,
    backgroundColor: "#C9A84C",
  },
  certDividerLine2: {
    height: 1,
    marginTop: 2,
    backgroundColor: "rgba(27,58,80,0.5)",
  },
  certTitleWrapper: {
    marginVertical: 10,
    alignItems: "center",
  },
  certTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#1B3A50",
    textTransform: "uppercase",
    textDecorationLine: "underline",
    letterSpacing: 2,
  },
  certRefRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
    flexWrap: "wrap",
  },
  certRefText: {
    fontSize: 11,
    color: "#000",
  },
  certSalutation: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 6,
  },
  certBody: {
    marginBottom: 12,
  },
  certBodyText: {
    fontSize: 11,
    color: "#000",
    lineHeight: 18,
    textAlign: "justify",
    marginBottom: 6,
  },
  certHighlight: {
    fontWeight: "bold",
    textDecorationLine: "underline",
  },
  certBold: {
    fontWeight: "bold",
  },
  certTable: {
    borderWidth: 1,
    borderColor: "#bbb",
    marginBottom: 12,
  },
  certTableHeader: {
    backgroundColor: "#243f55",
    paddingVertical: 4,
    paddingHorizontal: 12,
  },
  certTableHeaderText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  certTableRow: {
    flexDirection: "row",
    alignItems: "baseline",
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  certTableRowEven: {
    backgroundColor: "rgba(27,58,80,0.03)",
  },
  certTableLabel: {
    width: 100,
    fontSize: 11,
    fontWeight: "700",
    color: "#1B3A50",
    flexShrink: 0,
  },
  certTableValue: {
    fontSize: 11,
    color: "#000",
  },
  certFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 12,
    flexWrap: "wrap",
  },
  certFooterDate: {
    fontSize: 11,
    color: "#000",
  },
  certFooterPlace: {
    fontSize: 11,
    color: "#000",
  },
  certSignature: {
    alignItems: "center",
  },
  certSignatureLine: {
    width: 120,
    borderTopWidth: 2,
    borderTopColor: "#1B3A50",
    paddingTop: 2,
    marginBottom: 2,
  },
  certSignatureTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: "#000",
  },
  certSignatureSub: {
    fontSize: 9,
    color: "#555",
  },
});