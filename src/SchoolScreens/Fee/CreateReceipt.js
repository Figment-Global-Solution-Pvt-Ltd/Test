// // screens/CreateReceiptScreen.js

// import React, { useState, useEffect, useCallback, useRef } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   TextInput,
//   Modal,
//   Alert,
//   ActivityIndicator,
//   Dimensions,
//   FlatList,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import DateTimePicker from "@react-native-community/datetimepicker";
// import {SafeAreaView} from "react-native-safe-area-context"
// import {API_URL} from "@env"

// const { width } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// // ─── Number to words (simplified) ──────────────────────
// const ones = [
//   "", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
//   "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
//   "seventeen", "eighteen", "nineteen",
// ];
// const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

// function numberToWords(n) {
//   n = Math.floor(Math.abs(n));
//   if (n === 0) return "zero";
//   if (n < 20) return ones[n];
//   if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
//   if (n < 1000) return ones[Math.floor(n / 100)] + " hundred" + (n % 100 ? " and " + numberToWords(n % 100) : "");
//   if (n < 100000) return numberToWords(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? " " + numberToWords(n % 1000) : "");
//   if (n < 10000000) return numberToWords(Math.floor(n / 100000)) + " lakh" + (n % 100000 ? " " + numberToWords(n % 100000) : "");
//   return numberToWords(Math.floor(n / 10000000)) + " crore" + (n % 10000000 ? " " + numberToWords(n % 10000000) : "");
// }

// function amountToWords(amount) {
//   const num = parseFloat(amount || 0);
//   if (num <= 0) return "";
//   const rupees = Math.floor(num);
//   const paise = Math.round((num - rupees) * 100);
//   let result = "Rupees " + numberToWords(rupees);
//   if (paise > 0) result += " and " + numberToWords(paise) + " paise";
//   return result + " only";
// }

// // ─── Main Component ──────────────────────────────────────
// export default function CreateReceipt({ navigation, route }) {
//   const schoolId = route.params?.schoolId || 1;

//   // ─── State ──────────────────────────────────────────────
//   const [students, setStudents] = useState([]);
//   const [selectedStudent, setSelectedStudent] = useState(null);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [isTyping, setIsTyping] = useState(false);
//   const searchTimerRef = useRef(null);

//   const [feeItems, setFeeItems] = useState([]);
//   const [allFeeTypes, setAllFeeTypes] = useState([]);
//   const [loadingFees, setLoadingFees] = useState(false);
//   const [feesLoaded, setFeesLoaded] = useState(false);
//   const [dueAmount, setDueAmount] = useState(0);

//   const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split("T")[0]);
//   const [showDatePicker, setShowDatePicker] = useState(false);
//   const [paymentMode, setPaymentMode] = useState("Cash");
//   const [paymentModeModalVisible, setPaymentModeModalVisible] = useState(false);
//   const [transactionRef, setTransactionRef] = useState("");

//   const [concessionType, setConcessionType] = useState("none");
//   const [concessionValue, setConcessionValue] = useState("");
//   const [concessionHeads, setConcessionHeads] = useState([]);
//   const [concessionModalVisible, setConcessionModalVisible] = useState(false);

//   const [installments, setInstallments] = useState([]);
//   const [instColumns, setInstColumns] = useState([]);
//   const [instCells, setInstCells] = useState([]);
//   const [paidInstallmentIds, setPaidInstallmentIds] = useState([]);
//   const [selectedInstallmentIds, setSelectedInstallmentIds] = useState([]);

//   const [loading, setLoading] = useState(false);

//   // ─── Student Search ─────────────────────────────────────
//   const handleStudentSearch = useCallback(
//     (query) => {
//       clearTimeout(searchTimerRef.current);
//       if (!query || query.length < 3) {
//         setStudents([]);
//         return;
//       }
//       searchTimerRef.current = setTimeout(async () => {
//         try {
//           const url = `${API_URL}/students?school_id=${schoolId}&search=${encodeURIComponent(query.trim())}&limit=25`;
//           const response = await fetch(url);
//           const data = await response.json();
//           setStudents(Array.isArray(data) ? data : []);
//         } catch {
//           setStudents([]);
//         }
//       }, 300);
//     },
//     [schoolId]
//   );

//   useEffect(() => {
//     if (searchQuery.length >= 3) {
//       handleStudentSearch(searchQuery);
//     } else {
//       setStudents([]);
//     }
//   }, [searchQuery, handleStudentSearch]);

//   // ─── Fetch Student Fees ─────────────────────────────────
//   useEffect(() => {
//     if (!selectedStudent) {
//       setFeeItems([]);
//       setAllFeeTypes([]);
//       setDueAmount(0);
//       setFeesLoaded(false);
//       setInstallments([]);
//       setInstColumns([]);
//       setInstCells([]);
//       setPaidInstallmentIds([]);
//       setSelectedInstallmentIds([]);
//       return;
//     }

//     const fetchFees = async () => {
//       setLoadingFees(true);
//       setFeesLoaded(false);
//       try {
//         const [sessionRes, feeRes, receiptRes] = await Promise.all([
//           fetch(`${API_URL}/sessions`),
//           fetch(`${API_URL}/fee-structure/student/${selectedStudent.student_id}`),
//           fetch(`${API_URL}/receipts?school_id=${schoolId}&student_id=${selectedStudent.student_id}`),
//         ]);
//         const sessions = await sessionRes.json();
//         const feeData = await feeRes.json();
//         const receipts = await receiptRes.json();

//         const currentSession = Array.isArray(sessions) && sessions.length ? sessions[0] : null;
//         const sessionPrefix = currentSession
//           ? `SFS/${String(currentSession.start_year).slice(-2)}-${String(currentSession.end_year).slice(-2)}`
//           : "";
//         const currentSessionReceipts = sessionPrefix
//           ? (Array.isArray(receipts) ? receipts : []).filter((r) =>
//               String(r.receipt_no || "").startsWith(`${sessionPrefix}/`)
//             )
//           : (Array.isArray(receipts) ? receipts : []);

//         const paidPerHead = {};
//         for (const r of currentSessionReceipts) {
//           for (const item of r.fee_items || []) {
//             const key = (item.fee_head || "").toLowerCase();
//             paidPerHead[key] = (paidPerHead[key] || 0) + parseFloat(item.amount || 0);
//           }
//         }

//         const prevYearDue = parseFloat(feeData.previous_year_balance || 0);
//         const feeInstallments = feeData.installments || [];
//         const matrixColumns = feeData.installment_columns || [];
//         const matrixCells = feeData.installment_cells || [];

//         if (matrixColumns.length > 0) {
//           // New matrix system
//           const colTotals = {};
//           matrixColumns.forEach((col) => { colTotals[col.column_id] = 0; });
//           matrixCells.forEach((cell) => {
//             if (colTotals[cell.column_id] !== undefined) {
//               colTotals[cell.column_id] += parseFloat(cell.amount || 0);
//             }
//           });

//           const remainingPaid = { ...paidPerHead };
//           const paidColIds = [];
//           for (const col of matrixColumns) {
//             const colCells = matrixCells.filter((c) => c.column_id === col.column_id);
//             if (colCells.length === 0) continue;
//             const allCovered = colCells.every((cell) => {
//               const ft = (feeData.fee_types || []).find((f) => f.fee_type_id === cell.fee_type_id);
//               if (!ft) return true;
//               const key = (ft.fee_type_name || "").toLowerCase();
//               const cellAmt = parseFloat(cell.amount || 0);
//               return (remainingPaid[key] || 0) >= cellAmt;
//             });
//             if (allCovered) {
//               colCells.forEach((cell) => {
//                 const ft = (feeData.fee_types || []).find((f) => f.fee_type_id === cell.fee_type_id);
//                 if (!ft) return;
//                 const key = (ft.fee_type_name || "").toLowerCase();
//                 remainingPaid[key] = (remainingPaid[key] || 0) - parseFloat(cell.amount || 0);
//               });
//               paidColIds.push(col.column_id);
//             }
//           }

//           setPaidInstallmentIds(paidColIds);
//           setInstColumns(matrixColumns);
//           setInstCells(matrixCells);
//           setInstallments([]);
//           setSelectedInstallmentIds([]);

//           const prevYearItem = prevYearDue > 0
//             ? [{ fee_head: "Previous Year Fees", fee_type_id: -1, amount: prevYearDue, fromStructure: true, maxAmount: prevYearDue, structureAmount: prevYearDue, isIncidental: false }]
//             : [];
//           setFeeItems(prevYearItem);

//           setAllFeeTypes(
//             (feeData.fee_types || [])
//               .filter((ft) => ft.fee_type_id !== -1)
//               .map((ft) => ({
//                 fee_head: ft.fee_type_name,
//                 fee_type_id: ft.fee_type_id,
//                 maxAmount: parseFloat(ft.fee_amount || 0),
//                 structureAmount: parseFloat(ft.fee_amount || 0),
//               }))
//           );

//           const due = matrixColumns
//             .filter((col) => !paidColIds.includes(col.column_id))
//             .reduce((s, col) => s + (colTotals[col.column_id] || 0), 0);
//           setDueAmount(due + prevYearDue);
//         } else if (feeInstallments.length > 0) {
//           // Legacy installments
//           const paidPerLabel = {};
//           for (const r of currentSessionReceipts) {
//             for (const item of r.fee_items || []) {
//               const key = (item.fee_head || "").toLowerCase();
//               paidPerLabel[key] = (paidPerLabel[key] || 0) + parseFloat(item.amount || 0);
//             }
//           }
//           const paidIds = feeInstallments
//             .filter((inst) => (paidPerLabel[inst.label.toLowerCase()] || 0) >= parseFloat(inst.amount))
//             .map((inst) => inst.installment_id);
//           setPaidInstallmentIds(paidIds);
//           setInstallments(feeInstallments);
//           setInstColumns([]);
//           setInstCells([]);
//           setSelectedInstallmentIds([]);
//           setAllFeeTypes([]);

//           const prevYearItem = prevYearDue > 0
//             ? [{ fee_head: "Previous Year Fees", fee_type_id: -1, amount: prevYearDue, fromStructure: true, maxAmount: prevYearDue, structureAmount: prevYearDue, isIncidental: false }]
//             : [];
//           setFeeItems(prevYearItem);

//           const due = feeInstallments
//             .filter((inst) => !paidIds.includes(inst.installment_id))
//             .reduce((s, inst) => s + parseFloat(inst.amount), 0);
//           setDueAmount(due + prevYearDue);
//         } else {
//           // No installments
//           setInstallments([]);
//           setInstColumns([]);
//           setInstCells([]);
//           setPaidInstallmentIds([]);
//           setSelectedInstallmentIds([]);

//           const prevYearItem = prevYearDue > 0
//             ? [{ fee_head: "Previous Year Fees", fee_type_id: -1, amount: prevYearDue, fromStructure: true, maxAmount: prevYearDue, structureAmount: prevYearDue, isIncidental: false }]
//             : [];

//           const items = (feeData.fee_types || [])
//             .filter((ft) => ft.fee_type_id !== -1)
//             .map((ft) => {
//               const structureAmt = parseFloat(ft.fee_amount || 0);
//               const paid = paidPerHead[(ft.fee_type_name || "").toLowerCase()] || 0;
//               const maxAllowed = Math.max(0, structureAmt - paid);
//               return {
//                 fee_head: ft.fee_type_name,
//                 fee_type_id: ft.fee_type_id,
//                 amount: maxAllowed,
//                 fromStructure: true,
//                 maxAmount: maxAllowed,
//                 structureAmount: structureAmt,
//                 isIncidental: (ft.fee_type_name || "").toLowerCase() === "incidental fee",
//               };
//             });

//           const allItems = [...prevYearItem, ...items];
//           setFeeItems(allItems);
//           setAllFeeTypes(
//             allItems.map((fi) => ({
//               fee_head: fi.fee_head,
//               maxAmount: fi.maxAmount,
//               structureAmount: fi.structureAmount,
//               fee_type_id: fi.fee_type_id,
//             }))
//           );
//           const remaining = allItems.reduce((s, fi) => s + fi.maxAmount, 0);
//           setDueAmount(remaining);
//         }
//       } catch (error) {
//         console.error("Error fetching fees:", error);
//         setFeeItems([]);
//         setAllFeeTypes([]);
//         setDueAmount(0);
//         setInstallments([]);
//         setInstColumns([]);
//         setInstCells([]);
//         setPaidInstallmentIds([]);
//         setSelectedInstallmentIds([]);
//       } finally {
//         setLoadingFees(false);
//         setFeesLoaded(true);
//       }
//     };

//     fetchFees();
//   }, [selectedStudent, schoolId]);

//   // ─── Computed values ────────────────────────────────────
//   const total = feeItems.reduce((s, fi) => s + parseFloat(fi.amount || 0), 0);
//   const concessionAmt =
//     concessionType === "amount"
//       ? parseFloat(concessionValue || 0)
//       : concessionType === "percentage"
//       ? Math.round(((total * parseFloat(concessionValue || 0)) / 100) * 100) / 100
//       : concessionType === "by_head"
//       ? concessionHeads.reduce((s, head) => {
//           const item = feeItems.find((fi) => fi.fee_head === head);
//           return s + (item ? parseFloat(item.amount || 0) : 0);
//         }, 0)
//       : 0;
//   const netPayable = total - concessionAmt;
//   const remainingAfterThis = Math.max(0, dueAmount - total - concessionAmt);
//   const amountInWords = amountToWords(netPayable);

//   // ─── Handlers ────────────────────────────────────────────
//   const toggleInstallment = (id, type) => {
//     setSelectedInstallmentIds((prev) => {
//       const isSelected = prev.includes(id);
//       const next = isSelected ? prev.filter((i) => i !== id) : [...prev, id];
//       // Build feeItems from selected installments
//       let selectedItems = [];
//       if (type === "matrix") {
//         const amountByFeeType = {};
//         instColumns
//           .filter((col) => next.includes(col.column_id))
//           .forEach((col) => {
//             instCells
//               .filter((cell) => cell.column_id === col.column_id)
//               .forEach((cell) => {
//                 amountByFeeType[cell.fee_type_id] =
//                   (amountByFeeType[cell.fee_type_id] || 0) + parseFloat(cell.amount || 0);
//               });
//           });
//         const paidInPaidCols = {};
//         paidInstallmentIds.forEach((paidColId) => {
//           instCells
//             .filter((cell) => cell.column_id === paidColId)
//             .forEach((cell) => {
//               paidInPaidCols[cell.fee_type_id] =
//                 (paidInPaidCols[cell.fee_type_id] || 0) + parseFloat(cell.amount || 0);
//             });
//         });
//         const installmentItems = Object.entries(amountByFeeType)
//           .map(([feeTypeId, amt]) => {
//             const ft = allFeeTypes.find((f) => String(f.fee_type_id) === String(feeTypeId));
//             if (!ft) return null;
//             const alreadyPaidInCompletedCols = paidInPaidCols[parseInt(feeTypeId)] || 0;
//             const totalPaidForHead = paidPerHead[(ft.fee_head || "").toLowerCase()] || 0;
//             const extraPaid = Math.max(0, totalPaidForHead - alreadyPaidInCompletedCols);
//             const remaining = Math.max(0, amt - extraPaid);
//             if (remaining === 0) return null;
//             return {
//               fee_head: ft.fee_head,
//               fee_type_id: parseInt(feeTypeId),
//               amount: remaining,
//               fromStructure: true,
//               maxAmount: remaining,
//               structureAmount: amt,
//               isIncidental: false,
//             };
//           })
//           .filter(Boolean);
//         const prevYearItems = feeItems.filter((fi) => fi.fee_type_id === -1);
//         setFeeItems([...prevYearItems, ...installmentItems]);
//       } else {
//         // legacy installments
//         const selectedInsts = installments.filter((i) => next.includes(i.installment_id));
//         const installmentItems = selectedInsts.map((i) => ({
//           fee_head: i.label,
//           amount: parseFloat(i.amount),
//           fromStructure: true,
//           maxAmount: parseFloat(i.amount),
//           structureAmount: parseFloat(i.amount),
//           isIncidental: false,
//         }));
//         const prevYearItems = feeItems.filter((fi) => fi.fee_type_id === -1);
//         setFeeItems([...prevYearItems, ...installmentItems]);
//       }
//       return next;
//     });
//   };

//   const addRow = () => {
//     const usedHeads = feeItems.map((fi) => fi.fee_head.toLowerCase());
//     const next = allFeeTypes.find((ft) => !usedHeads.includes(ft.fee_head.toLowerCase()));
//     if (!next) return;
//     setFeeItems((prev) => [
//       ...prev,
//       {
//         fee_head: next.fee_head,
//         amount: next.maxAmount,
//         fromStructure: true,
//         maxAmount: next.maxAmount,
//         structureAmount: next.structureAmount,
//       },
//     ]);
//   };

//   const removeRow = (idx) => setFeeItems((prev) => prev.filter((_, i) => i !== idx));
//   const updateRow = (idx, field, value) => {
//     setFeeItems((prev) =>
//       prev.map((r, i) => {
//         if (i !== idx) return r;
//         if (field === "amount" && r.fromStructure) {
//           const capped = Math.min(parseFloat(value || 0), r.maxAmount);
//           return { ...r, amount: Math.max(0, capped) };
//         }
//         return { ...r, [field]: value };
//       })
//     );
//   };

//   const toggleConcessionHead = (head) => {
//     setConcessionHeads((prev) =>
//       prev.includes(head) ? prev.filter((h) => h !== head) : [...prev, head]
//     );
//   };

//   const handleSubmit = async () => {
//     if (!selectedStudent) {
//       Alert.alert("Validation", "Please select a student.");
//       return;
//     }
//     if (dueAmount <= 0) {
//       Alert.alert("Validation", "No fees remaining for this student.");
//       return;
//     }
//     if (paymentMode === "UPI" && !transactionRef.trim()) {
//       Alert.alert("Validation", "UTR Number is required for UPI payments.");
//       return;
//     }
//     if (!feeItems.length || feeItems.some((fi) => !fi.fee_head)) {
//       Alert.alert("Validation", "Please add at least one fee item.");
//       return;
//     }
//     for (const fi of feeItems) {
//       if (fi.fromStructure && parseFloat(fi.amount || 0) > fi.maxAmount) {
//         Alert.alert("Validation", `${fi.fee_head} cannot exceed ₹${fi.maxAmount.toFixed(2)}`);
//         return;
//       }
//     }
//     if (total <= 0) {
//       Alert.alert("Validation", "Total amount must be greater than zero.");
//       return;
//     }

//     setLoading(true);
//     try {
//       const payload = {
//         student_id: selectedStudent.student_id,
//         school_id: parseInt(schoolId),
//         payment_date: paymentDate,
//         payment_mode: paymentMode,
//         fee_items: feeItems.map((fi) => ({
//           fee_head: fi.fee_head,
//           amount: parseFloat(fi.amount || 0),
//         })),
//         due_amount: remainingAfterThis,
//         amount_in_words: amountInWords,
//         admission_type: selectedStudent.admission_type || "Regular",
//         concession_type: concessionType,
//         concession_value:
//           concessionType === "by_head"
//             ? concessionAmt
//             : parseFloat(concessionValue || 0),
//         concession_heads: concessionType === "by_head" ? concessionHeads : [],
//         transaction_ref: transactionRef.trim() || null,
//       };
//       const response = await fetch(`${API_URL}/receipts`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) {
//         const err = await response.json();
//         if (response.status === 409 && err.existing_receipt) {
//           Alert.alert("Duplicate", `Receipt ${err.existing_receipt} already exists for this student.`);
//           return;
//         }
//         throw new Error(err.message || "Failed to create receipt");
//       }
//       const data = await response.json();
//       Alert.alert("Success", `Receipt ${data.receipt_no} created.`);
//       navigation.navigate("ViewReceipt", { receiptId: data.receipt_id });
//     } catch (error) {
//       Alert.alert("Error", error.message || "Failed to create receipt.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ─── Render Fee Items ──────────────────────────────────
//   const renderFeeItem = ({ item, index }) => (
//     <View style={styles.feeRow}>
//       <Text style={styles.feeSl}>{index + 1}</Text>
//       <View style={styles.feeHeadContainer}>
//         <TextInput
//           style={styles.feeHeadInput}
//           value={item.fee_head}
//           onChangeText={(v) => updateRow(index, "fee_head", v)}
//           editable={!item.fromStructure}
//           placeholder="Fee head"
//         />
//       </View>
//       <View style={styles.feeAmountContainer}>
//         <TextInput
//           style={styles.feeAmountInput}
//           value={String(item.amount)}
//           onChangeText={(v) => updateRow(index, "amount", v)}
//           keyboardType="numeric"
//           placeholder="0"
//         />
//         {item.fromStructure && (
//           <Text style={styles.feeMaxText}>Max: {item.maxAmount?.toFixed(2)}</Text>
//         )}
//       </View>
//       <TouchableOpacity style={styles.feeDelete} onPress={() => removeRow(index)}>
//         <Ionicons name="trash-outline" size={18} color="#C0381A" />
//       </TouchableOpacity>
//     </View>
//   );

//   // ─── Main Render ─────────────────────────────────────────
//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Create Fee Receipt</Text>
//       </View>

//       <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
//         <View style={styles.card}>
//           {/* Student Search */}
//           <View style={styles.field}>
//             <Text style={styles.label}>Search Student (name, admission no, phone) *</Text>
//             <TextInput
//               style={styles.input}
//               placeholder="Type at least 3 characters..."
//               value={searchQuery}
//               onChangeText={setSearchQuery}
//               placeholderTextColor="#94A3B8"
//             />
//             {students.length > 0 && (
//               <View style={styles.suggestionsContainer}>
//                 {students.map((s) => (
//                   <TouchableOpacity
//                     key={s.student_id}
//                     style={styles.suggestionItem}
//                     onPress={() => {
//                       setSelectedStudent(s);
//                       setSearchQuery(`${s.first_name} ${s.last_name} (${s.admission_number})`);
//                       setStudents([]);
//                     }}
//                   >
//                     <Text style={styles.suggestionName}>
//                       {s.first_name} {s.last_name}
//                     </Text>
//                     <Text style={styles.suggestionDetail}>
//                       Adm: {s.admission_number} · Class: {s.class_id || "—"} {s.section_id || ""}
//                     </Text>
//                   </TouchableOpacity>
//                 ))}
//               </View>
//             )}
//           </View>

//           {selectedStudent && (
//             <View style={styles.studentInfo}>
//               <Text style={styles.infoText}>Admission No: <Text style={styles.infoValue}>{selectedStudent.admission_number}</Text></Text>
//               <Text style={styles.infoText}>Class: <Text style={styles.infoValue}>{selectedStudent.class_id} {selectedStudent.section_id}</Text></Text>
//               <Text style={styles.infoText}>Father: <Text style={styles.infoValue}>{selectedStudent.father_name || "—"}</Text></Text>
//             </View>
//           )}

//           {selectedStudent && feesLoaded && dueAmount <= 0 && !loadingFees && (
//             <View style={styles.warningBox}>
//               <Text style={styles.warningText}>
//                 {installments.length > 0 || instColumns.length > 0
//                   ? "All installments have been paid."
//                   : "This student has no remaining fees."}
//               </Text>
//             </View>
//           )}

//           {/* Payment Info */}
//           <View style={styles.row}>
//             <View style={[styles.field, { flex: 1, marginRight: 8 }]}>
//               <Text style={styles.label}>Payment Date</Text>
//               <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
//                 <Text style={styles.dateText}>{paymentDate}</Text>
//                 <Ionicons name="calendar" size={18} color="#64748B" />
//               </TouchableOpacity>
//               {showDatePicker && (
//                 <DateTimePicker
//                   value={new Date(paymentDate)}
//                   mode="date"
//                   display="default"
//                   onChange={(e, date) => {
//                     setShowDatePicker(false);
//                     if (date) setPaymentDate(date.toISOString().split("T")[0]);
//                   }}
//                 />
//               )}
//             </View>
//             <View style={[styles.field, { flex: 1, marginLeft: 8 }]}>
//               <Text style={styles.label}>Payment Mode</Text>
//               <TouchableOpacity style={styles.dropdown} onPress={() => setPaymentModeModalVisible(true)}>
//                 <Text style={styles.dropdownText}>{paymentMode}</Text>
//                 <Ionicons name="chevron-down" size={18} color="#64748B" />
//               </TouchableOpacity>
//             </View>
//           </View>

//           {(paymentMode === "UPI" || paymentMode === "Cheque") && (
//             <View style={styles.field}>
//               <Text style={styles.label}>
//                 {paymentMode === "UPI" ? "UTR Number *" : "Cheque Number"}
//               </Text>
//               <TextInput
//                 style={styles.input}
//                 value={transactionRef}
//                 onChangeText={setTransactionRef}
//                 placeholder={paymentMode === "UPI" ? "Enter UTR number" : "Enter cheque number"}
//                 placeholderTextColor="#94A3B8"
//               />
//             </View>
//           )}

//           <View style={styles.row}>
//             <View style={[styles.field, { flex: 1, marginRight: 8 }]}>
//               <Text style={styles.label}>Balance Due</Text>
//               <TextInput style={[styles.input, styles.readOnly]} value={String(dueAmount)} editable={false} />
//             </View>
//             <View style={[styles.field, { flex: 1, marginLeft: 8 }]}>
//               <Text style={styles.label}>Due After This Receipt</Text>
//               <TextInput style={[styles.input, styles.readOnly]} value={String(remainingAfterThis)} editable={false} />
//             </View>
//           </View>

//           {/* Concession */}
//           <View style={styles.field}>
//             <Text style={styles.label}>Concession Type</Text>
//             <TouchableOpacity style={styles.dropdown} onPress={() => setConcessionModalVisible(true)}>
//               <Text style={styles.dropdownText}>
//                 {concessionType === "none" ? "No Concession" :
//                  concessionType === "amount" ? "Amount (₹)" :
//                  concessionType === "percentage" ? "Percentage (%)" :
//                  "By Fee Head"}
//               </Text>
//               <Ionicons name="chevron-down" size={18} color="#64748B" />
//             </TouchableOpacity>
//           </View>

//           {(concessionType === "amount" || concessionType === "percentage") && (
//             <View style={styles.field}>
//               <Text style={styles.label}>
//                 {concessionType === "amount" ? "Concession Amount (₹)" : "Concession %"}
//               </Text>
//               <TextInput
//                 style={styles.input}
//                 value={concessionValue}
//                 onChangeText={(v) => {
//                   let num = parseFloat(v);
//                   if (isNaN(num)) { setConcessionValue(""); return; }
//                   if (concessionType === "percentage" && num > 100) num = 100;
//                   if (concessionType === "amount" && num > total) num = total;
//                   if (num < 0) num = 0;
//                   setConcessionValue(String(num));
//                 }}
//                 keyboardType="numeric"
//                 placeholder={concessionType === "amount" ? "Enter amount" : "Enter percentage"}
//                 placeholderTextColor="#94A3B8"
//               />
//             </View>
//           )}

//           {concessionAmt > 0 && (
//             <View style={styles.field}>
//               <Text style={styles.label}>Concession Amount</Text>
//               <TextInput
//                 style={[styles.input, styles.readOnly]}
//                 value={`₹${concessionAmt.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`}
//                 editable={false}
//               />
//             </View>
//           )}

//           {concessionType === "by_head" && feeItems.length > 0 && (
//             <View style={styles.concessionHeadsContainer}>
//               <Text style={styles.label}>Select fee heads to waive</Text>
//               <View style={styles.concessionHeadsRow}>
//                 {feeItems.map((fi) => {
//                   const isSelected = concessionHeads.includes(fi.fee_head);
//                   return (
//                     <TouchableOpacity
//                       key={fi.fee_head}
//                       style={[styles.concessionHead, isSelected && styles.concessionHeadSelected]}
//                       onPress={() => toggleConcessionHead(fi.fee_head)}
//                     >
//                       <View style={styles.concessionHeadCheckbox}>
//                         {isSelected && <Ionicons name="checkmark" size={12} color="#fff" />}
//                       </View>
//                       <View>
//                         <Text style={styles.concessionHeadName}>{fi.fee_head}</Text>
//                         <Text style={styles.concessionHeadAmount}>
//                           ₹{parseFloat(fi.amount || 0).toLocaleString("en-IN")}
//                         </Text>
//                       </View>
//                     </TouchableOpacity>
//                   );
//                 })}
//               </View>
//               {concessionAmt > 0 && (
//                 <Text style={styles.concessionTotal}>Total waived: ₹{concessionAmt.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</Text>
//               )}
//             </View>
//           )}

//           {/* Installments Selection */}
//           {instColumns.length > 0 && feesLoaded && (
//             <View style={styles.installmentsContainer}>
//               <Text style={styles.label}>Select Installment(s) to Pay</Text>
//               <View style={styles.installmentsRow}>
//                 {instColumns.map((col) => {
//                   const isPaid = paidInstallmentIds.includes(col.column_id);
//                   const isSelected = selectedInstallmentIds.includes(col.column_id);
//                   const colTotal = instCells
//                     .filter((c) => c.column_id === col.column_id)
//                     .reduce((s, c) => s + parseFloat(c.amount || 0), 0);
//                   return (
//                     <TouchableOpacity
//                       key={col.column_id}
//                       style={[
//                         styles.installmentChip,
//                         isPaid && styles.installmentChipPaid,
//                         isSelected && styles.installmentChipSelected,
//                       ]}
//                       onPress={() => !isPaid && toggleInstallment(col.column_id, "matrix")}
//                       disabled={isPaid}
//                     >
//                       <View style={styles.installmentCheckbox}>
//                         {(isSelected || isPaid) && <Ionicons name="checkmark" size={12} color="#fff" />}
//                       </View>
//                       <Text style={[styles.installmentChipText, isPaid && styles.installmentChipTextPaid]}>
//                         {col.label}
//                         {isPaid ? " · Paid" : ""}
//                       </Text>
//                     </TouchableOpacity>
//                   );
//                 })}
//               </View>
//             </View>
//           )}

//           {installments.length > 0 && instColumns.length === 0 && feesLoaded && (
//             <View style={styles.installmentsContainer}>
//               <Text style={styles.label}>Select Installment(s) to Pay</Text>
//               <View style={styles.installmentsRow}>
//                 {installments.map((inst) => {
//                   const isPaid = paidInstallmentIds.includes(inst.installment_id);
//                   const isSelected = selectedInstallmentIds.includes(inst.installment_id);
//                   return (
//                     <TouchableOpacity
//                       key={inst.installment_id}
//                       style={[
//                         styles.installmentChip,
//                         isPaid && styles.installmentChipPaid,
//                         isSelected && styles.installmentChipSelected,
//                       ]}
//                       onPress={() => !isPaid && toggleInstallment(inst.installment_id, "legacy")}
//                       disabled={isPaid}
//                     >
//                       <View style={styles.installmentCheckbox}>
//                         {(isSelected || isPaid) && <Ionicons name="checkmark" size={12} color="#fff" />}
//                       </View>
//                       <View>
//                         <Text style={[styles.installmentChipText, isPaid && styles.installmentChipTextPaid]}>
//                           {inst.label}
//                           {isPaid ? " · Paid" : ""}
//                         </Text>
//                         <Text style={styles.installmentChipSub}>
//                           ₹{parseFloat(inst.amount).toLocaleString()}
//                           {inst.due_date ? ` · Due: ${new Date(inst.due_date + "T00:00:00").toLocaleDateString("en-IN")}` : ""}
//                         </Text>
//                       </View>
//                     </TouchableOpacity>
//                   );
//                 })}
//               </View>
//             </View>
//           )}

//           {/* Fee Items Table */}
//           {loadingFees ? (
//             <View style={styles.loadingContainer}>
//               <ActivityIndicator size="large" color="#0C1A22" />
//             </View>
//           ) : (
//             <View style={styles.feeTable}>
//               <View style={styles.feeTableHeader}>
//                 <Text style={[styles.feeSl, styles.feeHeaderText]}>Sl</Text>
//                 <Text style={[styles.feeHeadContainer, styles.feeHeaderText]}>Fee Head</Text>
//                 <Text style={[styles.feeAmountContainer, styles.feeHeaderText, { textAlign: "right" }]}>Amount (₹)</Text>
//                 <View style={styles.feeDelete} />
//               </View>
//               <FlatList
//                 data={feeItems}
//                 keyExtractor={(_, index) => String(index)}
//                 renderItem={renderFeeItem}
//                 scrollEnabled={false}
//                 ListEmptyComponent={
//                   <View style={styles.emptyFee}>
//                     <Text style={styles.emptyFeeText}>
//                       {selectedStudent ? "No fee items. Add manually." : "Select a student to load fees."}
//                     </Text>
//                   </View>
//                 }
//               />
//               <View style={styles.feeTableFooter}>
//                 {allFeeTypes.length > 0 && feeItems.length < allFeeTypes.length && (
//                   <TouchableOpacity style={styles.addRowBtn} onPress={addRow}>
//                     <Ionicons name="add" size={18} color="#0C1A22" />
//                     <Text style={styles.addRowBtnText}>Add Fee Item</Text>
//                   </TouchableOpacity>
//                 )}
//                 <View style={styles.totalContainer}>
//                   <Text style={styles.totalLabel}>Total: </Text>
//                   <Text style={styles.totalValue}>₹{total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</Text>
//                 </View>
//                 {concessionAmt > 0 && (
//                   <>
//                     <Text style={styles.concessionLine}>Concession: -₹{concessionAmt.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</Text>
//                     <Text style={styles.netPayable}>Net Payable: ₹{(total - concessionAmt).toLocaleString("en-IN", { minimumFractionDigits: 2 })}</Text>
//                   </>
//                 )}
//               </View>
//             </View>
//           )}

//           {/* Amount in Words */}
//           <View style={styles.field}>
//             <Text style={styles.label}>Amount in Words</Text>
//             <TextInput style={[styles.input, styles.readOnly]} value={amountInWords} editable={false} multiline />
//           </View>

//           {/* Actions */}
//           <View style={styles.actions}>
//             <TouchableOpacity style={[styles.actionBtn, styles.cancelBtn]} onPress={() => navigation.goBack()}>
//               <Text style={styles.cancelBtnText}>Cancel</Text>
//             </TouchableOpacity>
//             <TouchableOpacity
//               style={[styles.actionBtn, styles.submitBtn, (selectedStudent && dueAmount <= 0) && styles.submitBtnDisabled]}
//               onPress={handleSubmit}
//               disabled={loading || (selectedStudent && dueAmount <= 0)}
//             >
//               {loading ? (
//                 <ActivityIndicator size="small" color="#fff" />
//               ) : (
//                 <Text style={styles.submitBtnText}>Generate Receipt</Text>
//               )}
//             </TouchableOpacity>
//           </View>
//         </View>
//       </ScrollView>

//       {/* ─── Payment Mode Modal ───────────────────────────── */}
//       <Modal visible={paymentModeModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Payment Mode</Text>
//             {["Cash", "Cheque", "Card", "UPI"].map((mode) => (
//               <TouchableOpacity
//                 key={mode}
//                 style={[styles.modalItem, paymentMode === mode && styles.modalItemActive]}
//                 onPress={() => {
//                   setPaymentMode(mode);
//                   setTransactionRef("");
//                   setPaymentModeModalVisible(false);
//                 }}
//               >
//                 <Text style={[styles.modalItemText, paymentMode === mode && styles.modalItemTextActive]}>{mode}</Text>
//                 {paymentMode === mode && <Ionicons name="checkmark" size={18} color="#0C1A22" />}
//               </TouchableOpacity>
//             ))}
//             <TouchableOpacity style={styles.modalCancel} onPress={() => setPaymentModeModalVisible(false)}>
//               <Text style={styles.modalCancelText}>Cancel</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Concession Type Modal ────────────────────────── */}
//       <Modal visible={concessionModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Concession Type</Text>
//             {[
//               { value: "none", label: "No Concession" },
//               { value: "amount", label: "Amount (₹)" },
//               { value: "percentage", label: "Percentage (%)" },
//               { value: "by_head", label: "By Fee Head" },
//             ].map((item) => (
//               <TouchableOpacity
//                 key={item.value}
//                 style={[styles.modalItem, concessionType === item.value && styles.modalItemActive]}
//                 onPress={() => {
//                   setConcessionType(item.value);
//                   setConcessionValue("");
//                   setConcessionHeads([]);
//                   if (item.value === "none") setConcessionValue("");
//                   setConcessionModalVisible(false);
//                 }}
//               >
//                 <Text style={[styles.modalItemText, concessionType === item.value && styles.modalItemTextActive]}>
//                   {item.label}
//                 </Text>
//                 {concessionType === item.value && <Ionicons name="checkmark" size={18} color="#0C1A22" />}
//               </TouchableOpacity>
//             ))}
//             <TouchableOpacity style={styles.modalCancel} onPress={() => setConcessionModalVisible(false)}>
//               <Text style={styles.modalCancelText}>Cancel</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>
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
//   field: {
//     marginBottom: 14,
//   },
//   label: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#1e293b",
//     marginBottom: 4,
//   },
//   input: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 14,
//     backgroundColor: "#fff",
//     color: "#0C1A22",
//   },
//   readOnly: {
//     backgroundColor: "#F8FAFC",
//   },
//   row: {
//     flexDirection: "row",
//   },
//   dateButton: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     backgroundColor: "#fff",
//   },
//   dateText: {
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   dropdown: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     backgroundColor: "#fff",
//   },
//   dropdownText: {
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   studentInfo: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     backgroundColor: "rgba(91,184,212,0.06)",
//     borderRadius: 8,
//     padding: 12,
//     marginBottom: 14,
//     gap: 10,
//   },
//   infoText: {
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   infoValue: {
//     fontWeight: "600",
//   },
//   warningBox: {
//     backgroundColor: "rgba(192,56,26,0.08)",
//     borderRadius: 8,
//     padding: 12,
//     marginBottom: 14,
//     borderWidth: 1,
//     borderColor: "rgba(192,56,26,0.2)",
//   },
//   warningText: {
//     fontSize: 14,
//     color: "#C0381A",
//     fontWeight: "600",
//   },
//   suggestionsContainer: {
//     backgroundColor: "#fff",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 8,
//     marginTop: 4,
//     maxHeight: 200,
//   },
//   suggestionItem: {
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//   },
//   suggestionName: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   suggestionDetail: {
//     fontSize: 12,
//     color: "#64748B",
//   },
//   feeTable: {
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 8,
//     marginBottom: 14,
//   },
//   feeTableHeader: {
//     flexDirection: "row",
//     backgroundColor: "#F8FAFC",
//     paddingVertical: 8,
//     paddingHorizontal: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   feeHeaderText: {
//     fontWeight: "700",
//     fontSize: 12,
//     color: "#475569",
//   },
//   feeRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 6,
//     paddingHorizontal: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//   },
//   feeSl: {
//     width: 30,
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   feeHeadContainer: {
//     flex: 1,
//     paddingRight: 4,
//   },
//   feeHeadInput: {
//     fontSize: 14,
//     color: "#0C1A22",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 4,
//     paddingHorizontal: 6,
//     paddingVertical: 2,
//     backgroundColor: "#fff",
//   },
//   feeAmountContainer: {
//     width: 80,
//     alignItems: "flex-end",
//   },
//   feeAmountInput: {
//     fontSize: 14,
//     color: "#0C1A22",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 4,
//     paddingHorizontal: 6,
//     paddingVertical: 2,
//     backgroundColor: "#fff",
//     textAlign: "right",
//     width: 70,
//   },
//   feeMaxText: {
//     fontSize: 10,
//     color: "#94A3B8",
//   },
//   feeDelete: {
//     width: 30,
//     alignItems: "center",
//   },
//   emptyFee: {
//     paddingVertical: 20,
//     alignItems: "center",
//   },
//   emptyFeeText: {
//     fontSize: 14,
//     color: "#94A3B8",
//   },
//   feeTableFooter: {
//     paddingHorizontal: 8,
//     paddingVertical: 8,
//     borderTopWidth: 1,
//     borderTopColor: "#E2E8F0",
//   },
//   addRowBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 4,
//   },
//   addRowBtnText: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0C1A22",
//     marginLeft: 4,
//   },
//   totalContainer: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     alignItems: "center",
//     marginTop: 4,
//   },
//   totalLabel: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   totalValue: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   concessionLine: {
//     textAlign: "right",
//     fontSize: 13,
//     color: "#C0381A",
//     marginTop: 2,
//   },
//   netPayable: {
//     textAlign: "right",
//     fontSize: 15,
//     fontWeight: "800",
//     color: "#1A4A3A",
//     marginTop: 2,
//   },
//   concessionHeadsContainer: {
//     marginBottom: 14,
//     padding: 12,
//     backgroundColor: "rgba(201,168,0,0.07)",
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "rgba(201,168,0,0.25)",
//   },
//   concessionHeadsRow: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 8,
//   },
//   concessionHead: {
//     flexDirection: "row",
//     alignItems: "center",
//     padding: 8,
//     borderRadius: 8,
//     borderWidth: 1.5,
//     borderColor: "#E2E8F0",
//     backgroundColor: "#fff",
//     gap: 8,
//   },
//   concessionHeadSelected: {
//     borderColor: "#C9A800",
//     backgroundColor: "rgba(201,168,0,0.1)",
//   },
//   concessionHeadCheckbox: {
//     width: 18,
//     height: 18,
//     borderRadius: 4,
//     borderWidth: 2,
//     borderColor: "#CBD5E1",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   concessionHeadCheckbox: {
//     width: 18,
//     height: 18,
//     borderRadius: 4,
//     borderWidth: 2,
//     borderColor: "#CBD5E1",
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "transparent",
//   },
//   concessionHeadName: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   concessionHeadAmount: {
//     fontSize: 11,
//     color: "#7A6400",
//   },
//   concessionTotal: {
//     marginTop: 12,
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#7A6400",
//   },
//   installmentsContainer: {
//     marginBottom: 14,
//     padding: 12,
//     backgroundColor: "rgba(91,184,212,0.06)",
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "rgba(91,184,212,0.2)",
//   },
//   installmentsRow: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 8,
//   },
//   installmentChip: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     borderRadius: 8,
//     borderWidth: 1.5,
//     borderColor: "#E2E8F0",
//     backgroundColor: "#fff",
//     gap: 6,
//   },
//   installmentChipSelected: {
//     borderColor: "#1B3A50",
//     backgroundColor: "rgba(27,58,80,0.08)",
//   },
//   installmentChipPaid: {
//     borderColor: "#2E7D60",
//     backgroundColor: "rgba(46,125,96,0.08)",
//   },
//   installmentCheckbox: {
//     width: 18,
//     height: 18,
//     borderRadius: 4,
//     borderWidth: 2,
//     borderColor: "#CBD5E1",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   installmentCheckbox: {
//     width: 18,
//     height: 18,
//     borderRadius: 4,
//     borderWidth: 2,
//     borderColor: "#CBD5E1",
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "transparent",
//   },
//   installmentChipText: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   installmentChipTextPaid: {
//     color: "#2E7D60",
//   },
//   installmentChipSub: {
//     fontSize: 11,
//     color: "#64748B",
//   },
//   loadingContainer: {
//     paddingVertical: 30,
//     alignItems: "center",
//   },
//   actions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 12,
//     marginTop: 8,
//   },
//   actionBtn: {
//     paddingHorizontal: 20,
//     paddingVertical: 10,
//     borderRadius: 8,
//     minWidth: 100,
//     alignItems: "center",
//   },
//   cancelBtn: {
//     backgroundColor: "#F1F5F9",
//   },
//   cancelBtnText: {
//     color: "#475569",
//     fontWeight: "600",
//   },
//   submitBtn: {
//     backgroundColor: "#0C1A22",
//   },
//   submitBtnDisabled: {
//     opacity: 0.5,
//   },
//   submitBtnText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   // Modals
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 20,
//   },
//   modalContainer: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 20,
//     width: width - 48,
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//     textAlign: "center",
//     marginBottom: 12,
//   },
//   modalItem: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//   },
//   modalItemActive: {
//     backgroundColor: "rgba(0,0,0,0.02)",
//   },
//   modalItemText: {
//     fontSize: 16,
//     color: "#0C1A22",
//   },
//   modalItemTextActive: {
//     fontWeight: "600",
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


// ============


// // screens/Fee/CreateReceiptScreen.js
// import React, { useState, useEffect, useCallback, useRef } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   TextInput,
//   Modal,
//   Alert,
//   ActivityIndicator,
//   Dimensions,
//   FlatList,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import DateTimePicker from "@react-native-community/datetimepicker";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { API_URL } from "@env";

// const { width } = Dimensions.get("window");

// // ─── Number to Words ──────────────────────────────────────
// const ones = [
//   "", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
//   "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
//   "seventeen", "eighteen", "nineteen",
// ];
// const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

// function numberToWords(n) {
//   n = Math.floor(Math.abs(n));
//   if (n === 0) return "zero";
//   if (n < 20) return ones[n];
//   if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
//   if (n < 1000) return ones[Math.floor(n / 100)] + " hundred" + (n % 100 ? " and " + numberToWords(n % 100) : "");
//   if (n < 100000) return numberToWords(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? " " + numberToWords(n % 1000) : "");
//   if (n < 10000000) return numberToWords(Math.floor(n / 100000)) + " lakh" + (n % 100000 ? " " + numberToWords(n % 100000) : "");
//   return numberToWords(Math.floor(n / 10000000)) + " crore" + (n % 10000000 ? " " + numberToWords(n % 10000000) : "");
// }

// function amountToWords(amount) {
//   const num = parseFloat(amount || 0);
//   if (num <= 0) return "";
//   const rupees = Math.floor(num);
//   const paise = Math.round((num - rupees) * 100);
//   let result = "Rupees " + numberToWords(rupees);
//   if (paise > 0) result += " and " + numberToWords(paise) + " paise";
//   return result + " only";
// }

// // ─── Main Component ──────────────────────────────────────
// export default function CreateReceiptScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || route.params?.params?.schoolId || 1;

//   // ─── State ──────────────────────────────────────────────
//   const [students, setStudents] = useState([]);
//   const [selectedStudent, setSelectedStudent] = useState(null);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [isTyping, setIsTyping] = useState(false);
//   const searchTimerRef = useRef(null);

//   const [feeItems, setFeeItems] = useState([]);
//   const [allFeeTypes, setAllFeeTypes] = useState([]);
//   const [loadingFees, setLoadingFees] = useState(false);
//   const [feesLoaded, setFeesLoaded] = useState(false);
//   const [dueAmount, setDueAmount] = useState(0);

//   const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split("T")[0]);
//   const [showDatePicker, setShowDatePicker] = useState(false);
//   const [paymentMode, setPaymentMode] = useState("Cash");
//   const [paymentModeModalVisible, setPaymentModeModalVisible] = useState(false);
//   const [transactionRef, setTransactionRef] = useState("");

//   const [concessionType, setConcessionType] = useState("none");
//   const [concessionValue, setConcessionValue] = useState("");
//   const [concessionHeads, setConcessionHeads] = useState([]);
//   const [concessionModalVisible, setConcessionModalVisible] = useState(false);

//   const [installments, setInstallments] = useState([]);
//   const [instColumns, setInstColumns] = useState([]);
//   const [instCells, setInstCells] = useState([]);
//   const [paidInstallmentIds, setPaidInstallmentIds] = useState([]);
//   const [selectedInstallmentIds, setSelectedInstallmentIds] = useState([]);
//   const [paidPerHead, setPaidPerHead] = useState({});

//   const [loading, setLoading] = useState(false);

//   // ─── Student Search ─────────────────────────────────────
//   const handleStudentSearch = useCallback(
//     (query) => {
//       clearTimeout(searchTimerRef.current);
//       if (!query || query.length < 3) {
//         setStudents([]);
//         return;
//       }
//       searchTimerRef.current = setTimeout(async () => {
//         try {
//           const url = `${API_URL}/students?school_id=${schoolId}&search=${encodeURIComponent(query.trim())}&limit=25`;
//           const response = await fetch(url);
//           const data = await response.json();
//           setStudents(Array.isArray(data) ? data : []);
//         } catch {
//           setStudents([]);
//         }
//       }, 300);
//     },
//     [schoolId]
//   );

//   useEffect(() => {
//     if (searchQuery.length >= 3) {
//       handleStudentSearch(searchQuery);
//     } else {
//       setStudents([]);
//     }
//   }, [searchQuery, handleStudentSearch]);

//   // ─── Fetch Student Fees ─────────────────────────────────
//   useEffect(() => {
//     if (!selectedStudent) {
//       setFeeItems([]);
//       setAllFeeTypes([]);
//       setDueAmount(0);
//       setFeesLoaded(false);
//       setInstallments([]);
//       setInstColumns([]);
//       setInstCells([]);
//       setPaidInstallmentIds([]);
//       setSelectedInstallmentIds([]);
//       setPaidPerHead({});
//       return;
//     }

//     const fetchFees = async () => {
//       setLoadingFees(true);
//       setFeesLoaded(false);
//       try {
//         const [sessionRes, feeRes, receiptRes] = await Promise.all([
//           fetch(`${API_URL}/sessions`),
//           fetch(`${API_URL}/fee-structure/student/${selectedStudent.student_id}`),
//           fetch(`${API_URL}/receipts?school_id=${schoolId}&student_id=${selectedStudent.student_id}`),
//         ]);
//         const sessions = await sessionRes.json();
//         const feeData = await feeRes.json();
//         const receipts = await receiptRes.json();

//         const currentSession = Array.isArray(sessions) && sessions.length ? sessions[0] : null;
//         const sessionPrefix = currentSession
//           ? `SFS/${String(currentSession.start_year).slice(-2)}-${String(currentSession.end_year).slice(-2)}`
//           : "";
//         const currentSessionReceipts = sessionPrefix
//           ? (Array.isArray(receipts) ? receipts : []).filter((r) =>
//               String(r.receipt_no || "").startsWith(`${sessionPrefix}/`)
//             )
//           : (Array.isArray(receipts) ? receipts : []);

//         const paidPerHead = {};
//         for (const r of currentSessionReceipts) {
//           for (const item of r.fee_items || []) {
//             const key = (item.fee_head || "").toLowerCase();
//             paidPerHead[key] = (paidPerHead[key] || 0) + parseFloat(item.amount || 0);
//           }
//         }
//         setPaidPerHead(paidPerHead);

//         const prevYearDue = parseFloat(feeData.previous_year_balance || 0);
//         const feeInstallments = feeData.installments || [];
//         const matrixColumns = feeData.installment_columns || [];
//         const matrixCells = feeData.installment_cells || [];

//         if (matrixColumns.length > 0) {
//           // New matrix system
//           const colTotals = {};
//           matrixColumns.forEach((col) => { colTotals[col.column_id] = 0; });
//           matrixCells.forEach((cell) => {
//             if (colTotals[cell.column_id] !== undefined) {
//               colTotals[cell.column_id] += parseFloat(cell.amount || 0);
//             }
//           });

//           const remainingPaid = { ...paidPerHead };
//           const paidColIds = [];
//           for (const col of matrixColumns) {
//             const colCells = matrixCells.filter((c) => c.column_id === col.column_id);
//             if (colCells.length === 0) continue;
//             const allCovered = colCells.every((cell) => {
//               const ft = (feeData.fee_types || []).find((f) => f.fee_type_id === cell.fee_type_id);
//               if (!ft) return true;
//               const key = (ft.fee_type_name || "").toLowerCase();
//               const cellAmt = parseFloat(cell.amount || 0);
//               return (remainingPaid[key] || 0) >= cellAmt;
//             });
//             if (allCovered) {
//               colCells.forEach((cell) => {
//                 const ft = (feeData.fee_types || []).find((f) => f.fee_type_id === cell.fee_type_id);
//                 if (!ft) return;
//                 const key = (ft.fee_type_name || "").toLowerCase();
//                 remainingPaid[key] = (remainingPaid[key] || 0) - parseFloat(cell.amount || 0);
//               });
//               paidColIds.push(col.column_id);
//             }
//           }

//           setPaidInstallmentIds(paidColIds);
//           setInstColumns(matrixColumns);
//           setInstCells(matrixCells);
//           setInstallments([]);
//           setSelectedInstallmentIds([]);

//           const prevYearItem = prevYearDue > 0
//             ? [{ fee_head: "Previous Year Fees", fee_type_id: -1, amount: prevYearDue, fromStructure: true, maxAmount: prevYearDue, structureAmount: prevYearDue, isIncidental: false }]
//             : [];
//           setFeeItems(prevYearItem);

//           setAllFeeTypes(
//             (feeData.fee_types || [])
//               .filter((ft) => ft.fee_type_id !== -1)
//               .map((ft) => ({
//                 fee_head: ft.fee_type_name,
//                 fee_type_id: ft.fee_type_id,
//                 maxAmount: parseFloat(ft.fee_amount || 0),
//                 structureAmount: parseFloat(ft.fee_amount || 0),
//               }))
//           );

//           const due = matrixColumns
//             .filter((col) => !paidColIds.includes(col.column_id))
//             .reduce((s, col) => s + (colTotals[col.column_id] || 0), 0);
//           setDueAmount(due + prevYearDue);
//         } else if (feeInstallments.length > 0) {
//           // Legacy installments
//           const paidPerLabel = {};
//           for (const r of currentSessionReceipts) {
//             for (const item of r.fee_items || []) {
//               const key = (item.fee_head || "").toLowerCase();
//               paidPerLabel[key] = (paidPerLabel[key] || 0) + parseFloat(item.amount || 0);
//             }
//           }
//           const paidIds = feeInstallments
//             .filter((inst) => (paidPerLabel[inst.label.toLowerCase()] || 0) >= parseFloat(inst.amount))
//             .map((inst) => inst.installment_id);
//           setPaidInstallmentIds(paidIds);
//           setInstallments(feeInstallments);
//           setInstColumns([]);
//           setInstCells([]);
//           setSelectedInstallmentIds([]);
//           setAllFeeTypes([]);

//           const prevYearItem = prevYearDue > 0
//             ? [{ fee_head: "Previous Year Fees", fee_type_id: -1, amount: prevYearDue, fromStructure: true, maxAmount: prevYearDue, structureAmount: prevYearDue, isIncidental: false }]
//             : [];
//           setFeeItems(prevYearItem);

//           const due = feeInstallments
//             .filter((inst) => !paidIds.includes(inst.installment_id))
//             .reduce((s, inst) => s + parseFloat(inst.amount), 0);
//           setDueAmount(due + prevYearDue);
//         } else {
//           // No installments
//           setInstallments([]);
//           setInstColumns([]);
//           setInstCells([]);
//           setPaidInstallmentIds([]);
//           setSelectedInstallmentIds([]);

//           const prevYearItem = prevYearDue > 0
//             ? [{ fee_head: "Previous Year Fees", fee_type_id: -1, amount: prevYearDue, fromStructure: true, maxAmount: prevYearDue, structureAmount: prevYearDue, isIncidental: false }]
//             : [];

//           const items = (feeData.fee_types || [])
//             .filter((ft) => ft.fee_type_id !== -1)
//             .map((ft) => {
//               const structureAmt = parseFloat(ft.fee_amount || 0);
//               const paid = paidPerHead[(ft.fee_type_name || "").toLowerCase()] || 0;
//               const maxAllowed = Math.max(0, structureAmt - paid);
//               return {
//                 fee_head: ft.fee_type_name,
//                 fee_type_id: ft.fee_type_id,
//                 amount: maxAllowed,
//                 fromStructure: true,
//                 maxAmount: maxAllowed,
//                 structureAmount: structureAmt,
//                 isIncidental: (ft.fee_type_name || "").toLowerCase() === "incidental fee",
//               };
//             });

//           const allItems = [...prevYearItem, ...items];
//           setFeeItems(allItems);
//           setAllFeeTypes(
//             allItems.map((fi) => ({
//               fee_head: fi.fee_head,
//               maxAmount: fi.maxAmount,
//               structureAmount: fi.structureAmount,
//               fee_type_id: fi.fee_type_id,
//             }))
//           );
//           const remaining = allItems.reduce((s, fi) => s + fi.maxAmount, 0);
//           setDueAmount(remaining);
//         }
//       } catch (error) {
//         console.error("Error fetching fees:", error);
//         setFeeItems([]);
//         setAllFeeTypes([]);
//         setDueAmount(0);
//         setInstallments([]);
//         setInstColumns([]);
//         setInstCells([]);
//         setPaidInstallmentIds([]);
//         setSelectedInstallmentIds([]);
//         setPaidPerHead({});
//       } finally {
//         setLoadingFees(false);
//         setFeesLoaded(true);
//       }
//     };

//     fetchFees();
//   }, [selectedStudent, schoolId]);

//   // ─── Computed values ────────────────────────────────────
//   const total = feeItems.reduce((s, fi) => s + parseFloat(fi.amount || 0), 0);
//   const concessionAmt =
//     concessionType === "amount"
//       ? parseFloat(concessionValue || 0)
//       : concessionType === "percentage"
//       ? Math.round(((total * parseFloat(concessionValue || 0)) / 100) * 100) / 100
//       : concessionType === "by_head"
//       ? concessionHeads.reduce((s, head) => {
//           const item = feeItems.find((fi) => fi.fee_head === head);
//           return s + (item ? parseFloat(item.amount || 0) : 0);
//         }, 0)
//       : 0;
//   const netPayable = total - concessionAmt;
//   const remainingAfterThis = Math.max(0, dueAmount - total - concessionAmt);
//   const amountInWords = amountToWords(netPayable);

//   // ─── Handlers ────────────────────────────────────────────
//   const toggleMatrixColumn = (col) => {
//     setSelectedInstallmentIds((prev) => {
//       const isSelected = prev.includes(col.column_id);
//       const next = isSelected
//         ? prev.filter((id) => id !== col.column_id)
//         : [...prev, col.column_id];

//       const paidInPaidCols = {};
//       paidInstallmentIds.forEach((paidColId) => {
//         instCells
//           .filter((cell) => cell.column_id === paidColId)
//           .forEach((cell) => {
//             paidInPaidCols[cell.fee_type_id] =
//               (paidInPaidCols[cell.fee_type_id] || 0) + parseFloat(cell.amount || 0);
//           });
//       });

//       const amountByFeeType = {};
//       next.forEach((colId) => {
//         instCells
//           .filter((cell) => cell.column_id === colId)
//           .forEach((cell) => {
//             amountByFeeType[cell.fee_type_id] =
//               (amountByFeeType[cell.fee_type_id] || 0) + parseFloat(cell.amount || 0);
//           });
//       });

//       const installmentItems = Object.entries(amountByFeeType)
//         .map(([feeTypeId, amt]) => {
//           const ft = allFeeTypes.find((f) => String(f.fee_type_id) === String(feeTypeId));
//           if (!ft) return null;
//           const alreadyPaidInCompletedCols = paidInPaidCols[parseInt(feeTypeId)] || 0;
//           const totalPaidForHead = paidPerHead[(ft.fee_head || "").toLowerCase()] || 0;
//           const extraPaid = Math.max(0, totalPaidForHead - alreadyPaidInCompletedCols);
//           const remaining = Math.max(0, amt - extraPaid);
//           if (remaining === 0) return null;
//           return {
//             fee_head: ft.fee_head,
//             fee_type_id: parseInt(feeTypeId),
//             amount: remaining,
//             fromStructure: true,
//             maxAmount: remaining,
//             structureAmount: amt,
//             isIncidental: false,
//           };
//         })
//         .filter(Boolean);

//       const prevYearItems = feeItems.filter((fi) => fi.fee_type_id === -1);
//       setFeeItems([...prevYearItems, ...installmentItems]);
//       return next;
//     });
//   };

//   const toggleLegacyInstallment = (inst) => {
//     setSelectedInstallmentIds((prev) => {
//       const isSelected = prev.includes(inst.installment_id);
//       const next = isSelected
//         ? prev.filter((id) => id !== inst.installment_id)
//         : [...prev, inst.installment_id];
//       const selectedInsts = installments.filter((i) => next.includes(i.installment_id));
//       const installmentItems = selectedInsts.map((i) => ({
//         fee_head: i.label,
//         amount: parseFloat(i.amount),
//         fromStructure: true,
//         maxAmount: parseFloat(i.amount),
//         structureAmount: parseFloat(i.amount),
//         isIncidental: false,
//       }));
//       const prevYearItems = feeItems.filter((fi) => fi.fee_type_id === -1);
//       setFeeItems([...prevYearItems, ...installmentItems]);
//       return next;
//     });
//   };

//   const addRow = () => {
//     const usedHeads = feeItems.map((fi) => fi.fee_head.toLowerCase());
//     const next = allFeeTypes.find((ft) => !usedHeads.includes(ft.fee_head.toLowerCase()));
//     if (!next) return;
//     setFeeItems((prev) => [
//       ...prev,
//       {
//         fee_head: next.fee_head,
//         amount: next.maxAmount,
//         fromStructure: true,
//         maxAmount: next.maxAmount,
//         structureAmount: next.structureAmount,
//       },
//     ]);
//   };

//   const removeRow = (idx) => setFeeItems((prev) => prev.filter((_, i) => i !== idx));
//   const updateRow = (idx, field, value) => {
//     setFeeItems((prev) =>
//       prev.map((r, i) => {
//         if (i !== idx) return r;
//         if (field === "amount" && r.fromStructure) {
//           const capped = Math.min(parseFloat(value || 0), r.maxAmount);
//           return { ...r, amount: Math.max(0, capped) };
//         }
//         return { ...r, [field]: value };
//       })
//     );
//   };

//   const toggleConcessionHead = (head) => {
//     setConcessionHeads((prev) =>
//       prev.includes(head) ? prev.filter((h) => h !== head) : [...prev, head]
//     );
//   };

//   const handleSubmit = async () => {
//     if (!selectedStudent) {
//       Alert.alert("Validation", "Please select a student.");
//       return;
//     }
//     if (dueAmount <= 0) {
//       Alert.alert("Validation", "No fees remaining for this student.");
//       return;
//     }
//     if (paymentMode === "UPI" && !transactionRef.trim()) {
//       Alert.alert("Validation", "UTR Number is required for UPI payments.");
//       return;
//     }
//     if (!feeItems.length || feeItems.some((fi) => !fi.fee_head)) {
//       Alert.alert("Validation", "Please add at least one fee item.");
//       return;
//     }
//     for (const fi of feeItems) {
//       if (fi.fromStructure && parseFloat(fi.amount || 0) > fi.maxAmount) {
//         Alert.alert("Validation", `${fi.fee_head} cannot exceed ₹${fi.maxAmount.toFixed(2)}`);
//         return;
//       }
//     }
//     if (total <= 0) {
//       Alert.alert("Validation", "Total amount must be greater than zero.");
//       return;
//     }

//     setLoading(true);
//     try {
//       const payload = {
//         student_id: selectedStudent.student_id,
//         school_id: parseInt(schoolId),
//         payment_date: paymentDate,
//         payment_mode: paymentMode,
//         fee_items: feeItems.map((fi) => ({
//           fee_head: fi.fee_head,
//           amount: parseFloat(fi.amount || 0),
//         })),
//         due_amount: remainingAfterThis,
//         amount_in_words: amountInWords,
//         admission_type: selectedStudent.admission_type || "Regular",
//         concession_type: concessionType,
//         concession_value:
//           concessionType === "by_head"
//             ? concessionAmt
//             : parseFloat(concessionValue || 0),
//         concession_heads: concessionType === "by_head" ? concessionHeads : [],
//         transaction_ref: transactionRef.trim() || null,
//       };
//       const response = await fetch(`${API_URL}/receipts`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) {
//         const err = await response.json();
//         if (response.status === 409 && err.existing_receipt) {
//           Alert.alert("Duplicate", `Receipt ${err.existing_receipt} already exists for this student.`);
//           return;
//         }
//         throw new Error(err.message || "Failed to create receipt");
//       }
//       const data = await response.json();
//       Alert.alert("Success", `Receipt ${data.receipt_no} created.`);
//       navigation.navigate("ViewReceipt", { receiptId: data.receipt_id });
//     } catch (error) {
//       Alert.alert("Error", error.message || "Failed to create receipt.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   // ─── Render Fee Item ────────────────────────────────────
//   const renderFeeItem = ({ item, index }) => (
//     <View style={styles.feeRow}>
//       <Text style={styles.feeSl}>{index + 1}</Text>
//       <View style={styles.feeHeadContainer}>
//         <TextInput
//           style={[styles.feeHeadInput, item.fromStructure && styles.readOnlyInput]}
//           value={item.fee_head}
//           onChangeText={(v) => updateRow(index, "fee_head", v)}
//           editable={!item.fromStructure}
//           placeholder="Fee head"
//           placeholderTextColor="#94A3B8"
//         />
//       </View>
//       <View style={styles.feeAmountContainer}>
//         <TextInput
//           style={styles.feeAmountInput}
//           value={String(item.amount)}
//           onChangeText={(v) => updateRow(index, "amount", v)}
//           keyboardType="numeric"
//           placeholder="0"
//           placeholderTextColor="#94A3B8"
//         />
//         {item.fromStructure && (
//           <Text style={styles.feeMaxText}>Max: {item.maxAmount?.toFixed(2)}</Text>
//         )}
//       </View>
//       <TouchableOpacity style={styles.feeDelete} onPress={() => removeRow(index)}>
//         <Ionicons name="trash-outline" size={18} color="#C0381A" />
//       </TouchableOpacity>
//     </View>
//   );

//   // ─── Render ──────────────────────────────────────────────
//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//           <Ionicons name="arrow-back" size={24} color="#111827" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Create Fee Receipt</Text>
//       </View>

//       <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
//         <View style={styles.card}>
//           {/* Student Search */}
//           <View style={styles.field}>
//             <Text style={styles.label}>Search Student (name, admission no, phone) *</Text>
//             <TextInput
//               style={styles.input}
//               placeholder="Type at least 3 characters..."
//               value={searchQuery}
//               onChangeText={setSearchQuery}
//               placeholderTextColor="#94A3B8"
//             />
//             {students.length > 0 && (
//               <View style={styles.suggestionsContainer}>
//                 <FlatList
//                   data={students}
//                   keyExtractor={(item) => String(item.student_id)}
//                   renderItem={({ item: s }) => (
//                     <TouchableOpacity
//                       style={styles.suggestionItem}
//                       onPress={() => {
//                         setSelectedStudent(s);
//                         setSearchQuery(`${s.first_name} ${s.last_name} (${s.admission_number})`);
//                         setStudents([]);
//                       }}
//                     >
//                       <Text style={styles.suggestionName}>
//                         {s.first_name} {s.last_name}
//                       </Text>
//                       <Text style={styles.suggestionDetail}>
//                         Adm: {s.admission_number} · Class: {s.class_id || "—"} {s.section_id || ""}
//                       </Text>
//                     </TouchableOpacity>
//                   )}
//                   style={{ maxHeight: 200 }}
//                 />
//               </View>
//             )}
//           </View>

//           {selectedStudent && (
//             <View style={styles.studentInfo}>
//               <Text style={styles.infoText}>Admission No: <Text style={styles.infoValue}>{selectedStudent.admission_number}</Text></Text>
//               <Text style={styles.infoText}>Class: <Text style={styles.infoValue}>{selectedStudent.class_id} {selectedStudent.section_id}</Text></Text>
//               <Text style={styles.infoText}>Father: <Text style={styles.infoValue}>{selectedStudent.father_name || "—"}</Text></Text>
//             </View>
//           )}

//           {selectedStudent && feesLoaded && dueAmount <= 0 && !loadingFees && (
//             <View style={styles.warningBox}>
//               <Text style={styles.warningText}>
//                 {installments.length > 0 || instColumns.length > 0
//                   ? "All installments have been paid for this student."
//                   : "This student has no remaining fees. All dues are cleared."}
//               </Text>
//             </View>
//           )}

//           {/* Payment Info */}
//           <View style={styles.paymentRow}>
//             <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
//               <Text style={styles.label}>Payment Date</Text>
//               <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
//                 <Text style={styles.dateText}>{paymentDate}</Text>
//                 <Ionicons name="calendar" size={18} color="#64748B" />
//               </TouchableOpacity>
//               {showDatePicker && (
//                 <DateTimePicker
//                   value={new Date(paymentDate)}
//                   mode="date"
//                   display="default"
//                   onChange={(e, date) => {
//                     setShowDatePicker(false);
//                     if (date) setPaymentDate(date.toISOString().split("T")[0]);
//                   }}
//                 />
//               )}
//             </View>
//             <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
//               <Text style={styles.label}>Payment Mode</Text>
//               <TouchableOpacity style={styles.dropdown} onPress={() => setPaymentModeModalVisible(true)}>
//                 <Text style={styles.dropdownText}>{paymentMode}</Text>
//                 <Ionicons name="chevron-down" size={18} color="#64748B" />
//               </TouchableOpacity>
//             </View>
//           </View>

//           {(paymentMode === "UPI" || paymentMode === "Cheque") && (
//             <View style={styles.field}>
//               <Text style={styles.label}>
//                 {paymentMode === "UPI" ? "UTR Number *" : "Cheque Number"}
//               </Text>
//               <TextInput
//                 style={[styles.input, paymentMode === "UPI" && !transactionRef.trim() && styles.inputError]}
//                 value={transactionRef}
//                 onChangeText={setTransactionRef}
//                 placeholder={paymentMode === "UPI" ? "Enter UTR number" : "Enter cheque number"}
//                 placeholderTextColor="#94A3B8"
//               />
//               {paymentMode === "UPI" && !transactionRef.trim() && (
//                 <Text style={styles.errorHelper}>Required for UPI</Text>
//               )}
//             </View>
//           )}

//           <View style={styles.paymentRow}>
//             <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
//               <Text style={styles.label}>Balance Due</Text>
//               <TextInput style={[styles.input, styles.readOnlyInput]} value={String(dueAmount)} editable={false} />
//             </View>
//             <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
//               <Text style={styles.label}>Due After This Receipt</Text>
//               <TextInput style={[styles.input, styles.readOnlyInput]} value={String(remainingAfterThis)} editable={false} />
//             </View>
//           </View>

//           {/* Concession */}
//           <View style={styles.field}>
//             <Text style={styles.label}>Concession Type</Text>
//             <TouchableOpacity style={styles.dropdown} onPress={() => setConcessionModalVisible(true)}>
//               <Text style={styles.dropdownText}>
//                 {concessionType === "none" ? "No Concession" :
//                  concessionType === "amount" ? "Amount (₹)" :
//                  concessionType === "percentage" ? "Percentage (%)" :
//                  "By Fee Head"}
//               </Text>
//               <Ionicons name="chevron-down" size={18} color="#64748B" />
//             </TouchableOpacity>
//           </View>

//           {(concessionType === "amount" || concessionType === "percentage") && (
//             <View style={styles.field}>
//               <Text style={styles.label}>
//                 {concessionType === "amount" ? "Concession Amount (₹)" : "Concession %"}
//               </Text>
//               <TextInput
//                 style={styles.input}
//                 value={concessionValue}
//                 onChangeText={(v) => {
//                   if (v === "") { setConcessionValue(""); return; }
//                   let num = parseFloat(v);
//                   if (isNaN(num)) return;
//                   if (concessionType === "percentage" && num > 100) num = 100;
//                   if (concessionType === "amount" && num > total) num = total;
//                   if (num < 0) num = 0;
//                   setConcessionValue(String(num));
//                 }}
//                 keyboardType="numeric"
//                 placeholder={concessionType === "amount" ? "Enter amount" : "Enter percentage"}
//                 placeholderTextColor="#94A3B8"
//               />
//             </View>
//           )}

//           {concessionAmt > 0 && (
//             <View style={styles.field}>
//               <Text style={styles.label}>Concession Amount</Text>
//               <TextInput
//                 style={[styles.input, styles.readOnlyInput]}
//                 value={`₹${concessionAmt.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`}
//                 editable={false}
//               />
//             </View>
//           )}

//           {/* By Head Concession */}
//           {concessionType === "by_head" && feeItems.length > 0 && (
//             <View style={styles.concessionHeadsContainer}>
//               <Text style={styles.concessionHeadsTitle}>Select fee heads to waive</Text>
//               <View style={styles.concessionHeadsRow}>
//                 {feeItems.map((fi) => {
//                   const isSelected = concessionHeads.includes(fi.fee_head);
//                   return (
//                     <TouchableOpacity
//                       key={fi.fee_head}
//                       style={[styles.concessionHead, isSelected && styles.concessionHeadSelected]}
//                       onPress={() => toggleConcessionHead(fi.fee_head)}
//                     >
//                       <View style={[styles.checkbox, isSelected && styles.checkboxChecked]}>
//                         {isSelected && <Text style={styles.checkmark}>✓</Text>}
//                       </View>
//                       <View>
//                         <Text style={[styles.concessionHeadName, isSelected && styles.concessionHeadNameSelected]}>
//                           {fi.fee_head}
//                         </Text>
//                         <Text style={styles.concessionHeadAmount}>
//                           ₹{parseFloat(fi.amount || 0).toLocaleString("en-IN")}
//                         </Text>
//                       </View>
//                     </TouchableOpacity>
//                   );
//                 })}
//               </View>
//               {concessionAmt > 0 && (
//                 <Text style={styles.waivedTotal}>
//                   Total waived: ₹{concessionAmt.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
//                 </Text>
//               )}
//             </View>
//           )}

//           {/* Matrix Installment Selection */}
//           {instColumns.length > 0 && feesLoaded && (
//             <View style={styles.installmentsContainer}>
//               <Text style={styles.installmentsTitle}>Select Installment(s) to Pay</Text>
//               <View style={styles.installmentsRow}>
//                 {instColumns.map((col) => {
//                   const isPaid = paidInstallmentIds.includes(col.column_id);
//                   const isSelected = selectedInstallmentIds.includes(col.column_id);
//                   const colTotal = instCells
//                     .filter((c) => c.column_id === col.column_id)
//                     .reduce((s, c) => s + parseFloat(c.amount || 0), 0);
//                   return (
//                     <TouchableOpacity
//                       key={col.column_id}
//                       style={[
//                         styles.installmentChip,
//                         isPaid && styles.installmentChipPaid,
//                         isSelected && styles.installmentChipSelected,
//                       ]}
//                       onPress={() => !isPaid && toggleMatrixColumn(col)}
//                       disabled={isPaid}
//                     >
//                       <View style={[styles.checkbox, (isSelected || isPaid) && styles.checkboxChecked]}>
//                         {(isSelected || isPaid) && <Text style={styles.checkmark}>✓</Text>}
//                       </View>
//                       <Text style={[styles.installmentChipText, isPaid && styles.installmentChipTextPaid]}>
//                         {col.label}
//                         {isPaid ? " · Paid" : ""}
//                       </Text>
//                     </TouchableOpacity>
//                   );
//                 })}
//               </View>
//             </View>
//           )}

//           {/* Legacy Installment Selection */}
//           {installments.length > 0 && instColumns.length === 0 && feesLoaded && (
//             <View style={styles.installmentsContainer}>
//               <Text style={styles.installmentsTitle}>Select Installment(s) to Pay</Text>
//               <View style={styles.installmentsRow}>
//                 {installments.map((inst) => {
//                   const isPaid = paidInstallmentIds.includes(inst.installment_id);
//                   const isSelected = selectedInstallmentIds.includes(inst.installment_id);
//                   return (
//                     <TouchableOpacity
//                       key={inst.installment_id}
//                       style={[
//                         styles.installmentChip,
//                         isPaid && styles.installmentChipPaid,
//                         isSelected && styles.installmentChipSelected,
//                       ]}
//                       onPress={() => !isPaid && toggleLegacyInstallment(inst)}
//                       disabled={isPaid}
//                     >
//                       <View style={[styles.checkbox, (isSelected || isPaid) && styles.checkboxChecked]}>
//                         {(isSelected || isPaid) && <Text style={styles.checkmark}>✓</Text>}
//                       </View>
//                       <View>
//                         <Text style={[styles.installmentChipText, isPaid && styles.installmentChipTextPaid]}>
//                           {inst.label}
//                           {isPaid ? " · Paid" : ""}
//                         </Text>
//                         <Text style={styles.installmentChipSub}>
//                           ₹{parseFloat(inst.amount).toLocaleString()}
//                           {inst.due_date ? ` · Due: ${new Date(inst.due_date + "T00:00:00").toLocaleDateString("en-IN")}` : ""}
//                         </Text>
//                       </View>
//                     </TouchableOpacity>
//                   );
//                 })}
//               </View>
//             </View>
//           )}

//           {/* Fee Items Table */}
//           {loadingFees ? (
//             <View style={styles.loadingContainer}>
//               <ActivityIndicator size="large" color="#0C1A22" />
//             </View>
//           ) : (
//             <View style={styles.feeTable}>
//               <View style={styles.feeTableHeader}>
//                 <Text style={[styles.feeSl, styles.feeHeaderText]}>Sl</Text>
//                 <Text style={[styles.feeHeadContainer, styles.feeHeaderText]}>Fee Head</Text>
//                 <Text style={[styles.feeAmountContainer, styles.feeHeaderText, { textAlign: "right" }]}>Amount (₹)</Text>
//                 <View style={styles.feeDelete} />
//               </View>
//               <FlatList
//                 data={feeItems}
//                 keyExtractor={(_, index) => String(index)}
//                 renderItem={renderFeeItem}
//                 scrollEnabled={false}
//                 ListEmptyComponent={
//                   <View style={styles.emptyFee}>
//                     <Text style={styles.emptyFeeText}>
//                       {selectedStudent ? "No fee items. Add manually." : "Select a student to load fees."}
//                     </Text>
//                   </View>
//                 }
//               />
//               <View style={styles.feeTableFooter}>
//                 {allFeeTypes.length > 0 && feeItems.length < allFeeTypes.length && (
//                   <TouchableOpacity style={styles.addRowBtn} onPress={addRow}>
//                     <Ionicons name="add" size={18} color="#1B3A50" />
//                     <Text style={styles.addRowBtnText}>Add Fee Item</Text>
//                   </TouchableOpacity>
//                 )}
//                 <View style={styles.totalContainer}>
//                   <Text style={styles.totalLabel}>Total:</Text>
//                   <Text style={styles.totalValue}>₹{total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</Text>
//                 </View>
//                 {concessionAmt > 0 && (
//                   <>
//                     <Text style={styles.concessionLine}>Concession: -₹{concessionAmt.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</Text>
//                     <Text style={styles.netPayable}>Net Payable: ₹{netPayable.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</Text>
//                   </>
//                 )}
//               </View>
//             </View>
//           )}

//           {/* Amount in Words */}
//           <View style={styles.field}>
//             <Text style={styles.label}>Amount in Words</Text>
//             <TextInput
//               style={[styles.input, styles.readOnlyInput, styles.wordsInput]}
//               value={amountInWords}
//               editable={false}
//               multiline
//             />
//           </View>

//           {/* Actions */}
//           <View style={styles.actions}>
//             <TouchableOpacity style={[styles.actionBtn, styles.cancelBtn]} onPress={() => navigation.goBack()}>
//               <Text style={styles.cancelBtnText}>Cancel</Text>
//             </TouchableOpacity>
//             <TouchableOpacity
//               style={[styles.actionBtn, styles.submitBtn, (selectedStudent && dueAmount <= 0) && styles.submitBtnDisabled]}
//               onPress={handleSubmit}
//               disabled={loading || (selectedStudent && dueAmount <= 0)}
//             >
//               {loading ? (
//                 <ActivityIndicator size="small" color="#fff" />
//               ) : (
//                 <Text style={styles.submitBtnText}>Generate Receipt</Text>
//               )}
//             </TouchableOpacity>
//           </View>
//         </View>
//       </ScrollView>

//       {/* ─── Payment Mode Modal ───────────────────────────── */}
//       <Modal visible={paymentModeModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Payment Mode</Text>
//             {["Cash", "Cheque", "Card", "UPI"].map((mode) => (
//               <TouchableOpacity
//                 key={mode}
//                 style={[styles.modalItem, paymentMode === mode && styles.modalItemActive]}
//                 onPress={() => {
//                   setPaymentMode(mode);
//                   setTransactionRef("");
//                   setPaymentModeModalVisible(false);
//                 }}
//               >
//                 <Text style={[styles.modalItemText, paymentMode === mode && styles.modalItemTextActive]}>{mode}</Text>
//                 {paymentMode === mode && <Ionicons name="checkmark" size={18} color="#0C1A22" />}
//               </TouchableOpacity>
//             ))}
//             <TouchableOpacity style={styles.modalCancel} onPress={() => setPaymentModeModalVisible(false)}>
//               <Text style={styles.modalCancelText}>Cancel</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Concession Type Modal ────────────────────────── */}
//       <Modal visible={concessionModalVisible} transparent animationType="fade">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContainer}>
//             <Text style={styles.modalTitle}>Concession Type</Text>
//             {[
//               { value: "none", label: "No Concession" },
//               { value: "amount", label: "Amount (₹)" },
//               { value: "percentage", label: "Percentage (%)" },
//               { value: "by_head", label: "By Fee Head" },
//             ].map((item) => (
//               <TouchableOpacity
//                 key={item.value}
//                 style={[styles.modalItem, concessionType === item.value && styles.modalItemActive]}
//                 onPress={() => {
//                   setConcessionType(item.value);
//                   setConcessionValue("");
//                   setConcessionHeads([]);
//                   if (item.value === "none") setConcessionValue("");
//                   setConcessionModalVisible(false);
//                 }}
//               >
//                 <Text style={[styles.modalItemText, concessionType === item.value && styles.modalItemTextActive]}>
//                   {item.label}
//                 </Text>
//                 {concessionType === item.value && <Ionicons name="checkmark" size={18} color="#0C1A22" />}
//               </TouchableOpacity>
//             ))}
//             <TouchableOpacity style={styles.modalCancel} onPress={() => setConcessionModalVisible(false)}>
//               <Text style={styles.modalCancelText}>Cancel</Text>
//             </TouchableOpacity>
//           </View>
//         </View>
//       </Modal>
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
//     fontSize: 18,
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

//   // ─── Fields ──────────────────────────────────────────────
//   field: {
//     marginBottom: 14,
//   },
//   label: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#1e293b",
//     marginBottom: 4,
//   },
//   input: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 14,
//     backgroundColor: "#fff",
//     color: "#0C1A22",
//   },
//   inputError: {
//     borderColor: "#C0381A",
//   },
//   errorHelper: {
//     fontSize: 12,
//     color: "#C0381A",
//     marginTop: 4,
//   },
//   readOnlyInput: {
//     backgroundColor: "#F8FAFC",
//   },
//   wordsInput: {
//     height: 50,
//     textAlignVertical: "top",
//   },

//   paymentRow: {
//     flexDirection: "row",
//   },
//   dateButton: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     backgroundColor: "#fff",
//   },
//   dateText: {
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   dropdown: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     backgroundColor: "#fff",
//   },
//   dropdownText: {
//     fontSize: 14,
//     color: "#0C1A22",
//   },

//   // ─── Student ──────────────────────────────────────────────
//   studentInfo: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     backgroundColor: "rgba(91,184,212,0.06)",
//     borderRadius: 8,
//     padding: 12,
//     marginBottom: 14,
//     gap: 10,
//   },
//   infoText: {
//     fontSize: 13,
//     color: "#0C1A22",
//   },
//   infoValue: {
//     fontWeight: "600",
//   },

//   warningBox: {
//     backgroundColor: "rgba(192,56,26,0.08)",
//     borderRadius: 8,
//     padding: 12,
//     marginBottom: 14,
//     borderWidth: 1,
//     borderColor: "rgba(192,56,26,0.2)",
//   },
//   warningText: {
//     fontSize: 13,
//     color: "#C0381A",
//     fontWeight: "600",
//   },

//   // ─── Suggestions ─────────────────────────────────────────
//   suggestionsContainer: {
//     backgroundColor: "#fff",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 8,
//     marginTop: 4,
//   },
//   suggestionItem: {
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//   },
//   suggestionName: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   suggestionDetail: {
//     fontSize: 12,
//     color: "#64748B",
//   },

//   // ─── Concession Heads ────────────────────────────────────
//   concessionHeadsContainer: {
//     backgroundColor: "rgba(201,168,0,0.07)",
//     borderRadius: 8,
//     padding: 12,
//     marginBottom: 14,
//     borderWidth: 1,
//     borderColor: "rgba(201,168,0,0.25)",
//   },
//   concessionHeadsTitle: {
//     fontWeight: "700",
//     fontSize: 13,
//     color: "#7A6400",
//     marginBottom: 8,
//   },
//   concessionHeadsRow: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 8,
//   },
//   concessionHead: {
//     flexDirection: "row",
//     alignItems: "center",
//     padding: 8,
//     borderRadius: 8,
//     borderWidth: 1.5,
//     borderColor: "#E2E8F0",
//     backgroundColor: "#fff",
//     gap: 8,
//   },
//   concessionHeadSelected: {
//     borderColor: "#C9A800",
//     backgroundColor: "rgba(201,168,0,0.1)",
//   },
//   concessionHeadName: {
//     fontSize: 12,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   concessionHeadNameSelected: {
//     color: "#7A6400",
//   },
//   concessionHeadAmount: {
//     fontSize: 11,
//     color: "#64748B",
//   },
//   waivedTotal: {
//     marginTop: 8,
//     fontSize: 13,
//     fontWeight: "700",
//     color: "#7A6400",
//   },

//   // ─── Checkbox ────────────────────────────────────────────
//   checkbox: {
//     width: 18,
//     height: 18,
//     borderRadius: 4,
//     borderWidth: 2,
//     borderColor: "#CBD5E1",
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "transparent",
//   },
//   checkboxChecked: {
//     backgroundColor: "#1B3A50",
//     borderColor: "#1B3A50",
//   },
//   checkmark: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#fff",
//   },

//   // ─── Installments ─────────────────────────────────────────
//   installmentsContainer: {
//     backgroundColor: "rgba(91,184,212,0.06)",
//     borderRadius: 8,
//     padding: 12,
//     marginBottom: 14,
//     borderWidth: 1,
//     borderColor: "rgba(91,184,212,0.2)",
//   },
//   installmentsTitle: {
//     fontWeight: "700",
//     fontSize: 13,
//     color: "#1B3A50",
//     marginBottom: 8,
//   },
//   installmentsRow: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 8,
//   },
//   installmentChip: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     borderRadius: 8,
//     borderWidth: 1.5,
//     borderColor: "#E2E8F0",
//     backgroundColor: "#fff",
//     gap: 6,
//   },
//   installmentChipSelected: {
//     borderColor: "#1B3A50",
//     backgroundColor: "rgba(27,58,80,0.08)",
//   },
//   installmentChipPaid: {
//     borderColor: "#2E7D60",
//     backgroundColor: "rgba(46,125,96,0.08)",
//   },
//   installmentChipText: {
//     fontSize: 12,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   installmentChipTextPaid: {
//     color: "#2E7D60",
//   },
//   installmentChipSub: {
//     fontSize: 10,
//     color: "#64748B",
//   },

//   // ─── Fee Table ───────────────────────────────────────────
//   feeTable: {
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 8,
//     marginBottom: 14,
//   },
//   feeTableHeader: {
//     flexDirection: "row",
//     backgroundColor: "#F8FAFC",
//     paddingVertical: 6,
//     paddingHorizontal: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   feeHeaderText: {
//     fontWeight: "700",
//     fontSize: 11,
//     color: "#475569",
//   },
//   feeRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 4,
//     paddingHorizontal: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//   },
//   feeSl: {
//     width: 28,
//     fontSize: 13,
//     color: "#0C1A22",
//   },
//   feeHeadContainer: {
//     flex: 1,
//     paddingRight: 4,
//   },
//   feeHeadInput: {
//     fontSize: 13,
//     color: "#0C1A22",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 4,
//     paddingHorizontal: 6,
//     paddingVertical: 2,
//     backgroundColor: "#fff",
//   },
//   feeAmountContainer: {
//     width: 76,
//     alignItems: "flex-end",
//   },
//   feeAmountInput: {
//     fontSize: 13,
//     color: "#0C1A22",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 4,
//     paddingHorizontal: 4,
//     paddingVertical: 2,
//     backgroundColor: "#fff",
//     textAlign: "right",
//     width: 60,
//   },
//   feeMaxText: {
//     fontSize: 9,
//     color: "#94A3B8",
//   },
//   feeDelete: {
//     width: 30,
//     alignItems: "center",
//   },
//   emptyFee: {
//     paddingVertical: 20,
//     alignItems: "center",
//   },
//   emptyFeeText: {
//     fontSize: 13,
//     color: "#94A3B8",
//   },
//   feeTableFooter: {
//     paddingHorizontal: 8,
//     paddingVertical: 6,
//     borderTopWidth: 1,
//     borderTopColor: "#E2E8F0",
//   },
//   addRowBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 4,
//   },
//   addRowBtnText: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#1B3A50",
//     marginLeft: 4,
//   },
//   totalContainer: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     alignItems: "center",
//     marginTop: 4,
//   },
//   totalLabel: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   totalValue: {
//     fontSize: 15,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   concessionLine: {
//     textAlign: "right",
//     fontSize: 12,
//     color: "#C0381A",
//     marginTop: 2,
//   },
//   netPayable: {
//     textAlign: "right",
//     fontSize: 14,
//     fontWeight: "800",
//     color: "#1A4A3A",
//     marginTop: 2,
//   },

//   loadingContainer: {
//     paddingVertical: 30,
//     alignItems: "center",
//   },

//   // ─── Actions ─────────────────────────────────────────────
//   actions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 10,
//     marginTop: 4,
//   },
//   actionBtn: {
//     paddingHorizontal: 18,
//     paddingVertical: 10,
//     borderRadius: 8,
//     minWidth: 90,
//     alignItems: "center",
//   },
//   cancelBtn: {
//     backgroundColor: "#F1F5F9",
//   },
//   cancelBtnText: {
//     color: "#475569",
//     fontWeight: "600",
//   },
//   submitBtn: {
//     backgroundColor: "#0C1A22",
//   },
//   submitBtnDisabled: {
//     opacity: 0.5,
//   },
//   submitBtnText: {
//     color: "#fff",
//     fontWeight: "600",
//   },

//   // ─── Modals ──────────────────────────────────────────────
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 20,
//   },
//   modalContainer: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 20,
//     width: width - 48,
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//     textAlign: "center",
//     marginBottom: 12,
//   },
//   modalItem: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//   },
//   modalItemActive: {
//     backgroundColor: "rgba(12,26,34,0.04)",
//   },
//   modalItemText: {
//     fontSize: 16,
//     color: "#0C1A22",
//   },
//   modalItemTextActive: {
//     fontWeight: "600",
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

// ============


// screens/Fee/CreateReceiptScreen.js
import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
  Dimensions,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

// ─── Number to Words ──────────────────────────────────────
const ones = [
  "", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
  "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
  "seventeen", "eighteen", "nineteen",
];
const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function numberToWords(n) {
  n = Math.floor(Math.abs(n));
  if (n === 0) return "zero";
  if (n < 20) return ones[n];
  if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
  if (n < 1000) return ones[Math.floor(n / 100)] + " hundred" + (n % 100 ? " and " + numberToWords(n % 100) : "");
  if (n < 100000) return numberToWords(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? " " + numberToWords(n % 1000) : "");
  if (n < 10000000) return numberToWords(Math.floor(n / 100000)) + " lakh" + (n % 100000 ? " " + numberToWords(n % 100000) : "");
  return numberToWords(Math.floor(n / 10000000)) + " crore" + (n % 10000000 ? " " + numberToWords(n % 10000000) : "");
}

function amountToWords(amount) {
  const num = parseFloat(amount || 0);
  if (num <= 0) return "";
  const rupees = Math.floor(num);
  const paise = Math.round((num - rupees) * 100);
  let result = "Rupees " + numberToWords(rupees);
  if (paise > 0) result += " and " + numberToWords(paise) + " paise";
  return result + " only";
}

// ─── Main Component ──────────────────────────────────────
export default function CreateReceiptScreen({ navigation, route }) {
  const schoolId = route.params?.schoolId || route.params?.params?.schoolId || 1;

  // ─── State ──────────────────────────────────────────────
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchTimerRef = useRef(null);

  const [feeItems, setFeeItems] = useState([]);
  const [allFeeTypes, setAllFeeTypes] = useState([]);
  const [loadingFees, setLoadingFees] = useState(false);
  const [feesLoaded, setFeesLoaded] = useState(false);
  const [dueAmount, setDueAmount] = useState(0);

  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split("T")[0]);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [paymentModeModalVisible, setPaymentModeModalVisible] = useState(false);
  const [transactionRef, setTransactionRef] = useState("");

  const [concessionType, setConcessionType] = useState("none");
  const [concessionValue, setConcessionValue] = useState("");
  const [concessionHeads, setConcessionHeads] = useState([]);
  const [concessionModalVisible, setConcessionModalVisible] = useState(false);

  const [installments, setInstallments] = useState([]);
  const [instColumns, setInstColumns] = useState([]);
  const [instCells, setInstCells] = useState([]);
  const [paidInstallmentIds, setPaidInstallmentIds] = useState([]);
  const [selectedInstallmentIds, setSelectedInstallmentIds] = useState([]);
  const [paidPerHead, setPaidPerHead] = useState({});

  const [loading, setLoading] = useState(false);

  // ─── Student Search ─────────────────────────────────────
  const handleStudentSearch = useCallback(
    (query) => {
      clearTimeout(searchTimerRef.current);
      if (!query || query.length < 3) {
        setStudents([]);
        setShowSuggestions(false);
        return;
      }
      searchTimerRef.current = setTimeout(async () => {
        try {
          const url = `${API_URL}/students?school_id=${schoolId}&search=${encodeURIComponent(query.trim())}&limit=25`;
          const response = await fetch(url);
          const data = await response.json();
          setStudents(Array.isArray(data) ? data : []);
          setShowSuggestions(true);
        } catch {
          setStudents([]);
          setShowSuggestions(false);
        }
      }, 300);
    },
    [schoolId]
  );

  useEffect(() => {
    if (searchQuery.length >= 3) {
      handleStudentSearch(searchQuery);
    } else {
      setStudents([]);
      setShowSuggestions(false);
    }
  }, [searchQuery, handleStudentSearch]);

  // ─── Fetch Student Fees ─────────────────────────────────
  useEffect(() => {
    if (!selectedStudent) {
      setFeeItems([]);
      setAllFeeTypes([]);
      setDueAmount(0);
      setFeesLoaded(false);
      setInstallments([]);
      setInstColumns([]);
      setInstCells([]);
      setPaidInstallmentIds([]);
      setSelectedInstallmentIds([]);
      setPaidPerHead({});
      return;
    }

    const fetchFees = async () => {
      setLoadingFees(true);
      setFeesLoaded(false);
      try {
        const [sessionRes, feeRes, receiptRes] = await Promise.all([
          fetch(`${API_URL}/sessions`),
          fetch(`${API_URL}/fee-structure/student/${selectedStudent.student_id}`),
          fetch(`${API_URL}/receipts?school_id=${schoolId}&student_id=${selectedStudent.student_id}`),
        ]);
        const sessions = await sessionRes.json();
        const feeData = await feeRes.json();
        const receipts = await receiptRes.json();

        const currentSession = Array.isArray(sessions) && sessions.length ? sessions[0] : null;
        const sessionPrefix = currentSession
          ? `SFS/${String(currentSession.start_year).slice(-2)}-${String(currentSession.end_year).slice(-2)}`
          : "";
        const currentSessionReceipts = sessionPrefix
          ? (Array.isArray(receipts) ? receipts : []).filter((r) =>
              String(r.receipt_no || "").startsWith(`${sessionPrefix}/`)
            )
          : (Array.isArray(receipts) ? receipts : []);

        const paidPerHead = {};
        for (const r of currentSessionReceipts) {
          for (const item of r.fee_items || []) {
            const key = (item.fee_head || "").toLowerCase();
            paidPerHead[key] = (paidPerHead[key] || 0) + parseFloat(item.amount || 0);
          }
        }
        setPaidPerHead(paidPerHead);

        const prevYearDue = parseFloat(feeData.previous_year_balance || 0);
        const feeInstallments = feeData.installments || [];
        const matrixColumns = feeData.installment_columns || [];
        const matrixCells = feeData.installment_cells || [];

        if (matrixColumns.length > 0) {
          // New matrix system
          const colTotals = {};
          matrixColumns.forEach((col) => { colTotals[col.column_id] = 0; });
          matrixCells.forEach((cell) => {
            if (colTotals[cell.column_id] !== undefined) {
              colTotals[cell.column_id] += parseFloat(cell.amount || 0);
            }
          });

          const remainingPaid = { ...paidPerHead };
          const paidColIds = [];
          for (const col of matrixColumns) {
            const colCells = matrixCells.filter((c) => c.column_id === col.column_id);
            if (colCells.length === 0) continue;
            const allCovered = colCells.every((cell) => {
              const ft = (feeData.fee_types || []).find((f) => f.fee_type_id === cell.fee_type_id);
              if (!ft) return true;
              const key = (ft.fee_type_name || "").toLowerCase();
              const cellAmt = parseFloat(cell.amount || 0);
              return (remainingPaid[key] || 0) >= cellAmt;
            });
            if (allCovered) {
              colCells.forEach((cell) => {
                const ft = (feeData.fee_types || []).find((f) => f.fee_type_id === cell.fee_type_id);
                if (!ft) return;
                const key = (ft.fee_type_name || "").toLowerCase();
                remainingPaid[key] = (remainingPaid[key] || 0) - parseFloat(cell.amount || 0);
              });
              paidColIds.push(col.column_id);
            }
          }

          setPaidInstallmentIds(paidColIds);
          setInstColumns(matrixColumns);
          setInstCells(matrixCells);
          setInstallments([]);
          setSelectedInstallmentIds([]);

          const prevYearItem = prevYearDue > 0
            ? [{ fee_head: "Previous Year Fees", fee_type_id: -1, amount: prevYearDue, fromStructure: true, maxAmount: prevYearDue, structureAmount: prevYearDue, isIncidental: false }]
            : [];
          setFeeItems(prevYearItem);

          setAllFeeTypes(
            (feeData.fee_types || [])
              .filter((ft) => ft.fee_type_id !== -1)
              .map((ft) => ({
                fee_head: ft.fee_type_name,
                fee_type_id: ft.fee_type_id,
                maxAmount: parseFloat(ft.fee_amount || 0),
                structureAmount: parseFloat(ft.fee_amount || 0),
              }))
          );

          const due = matrixColumns
            .filter((col) => !paidColIds.includes(col.column_id))
            .reduce((s, col) => s + (colTotals[col.column_id] || 0), 0);
          setDueAmount(due + prevYearDue);
        } else if (feeInstallments.length > 0) {
          // Legacy installments
          const paidPerLabel = {};
          for (const r of currentSessionReceipts) {
            for (const item of r.fee_items || []) {
              const key = (item.fee_head || "").toLowerCase();
              paidPerLabel[key] = (paidPerLabel[key] || 0) + parseFloat(item.amount || 0);
            }
          }
          const paidIds = feeInstallments
            .filter((inst) => (paidPerLabel[inst.label.toLowerCase()] || 0) >= parseFloat(inst.amount))
            .map((inst) => inst.installment_id);
          setPaidInstallmentIds(paidIds);
          setInstallments(feeInstallments);
          setInstColumns([]);
          setInstCells([]);
          setSelectedInstallmentIds([]);
          setAllFeeTypes([]);

          const prevYearItem = prevYearDue > 0
            ? [{ fee_head: "Previous Year Fees", fee_type_id: -1, amount: prevYearDue, fromStructure: true, maxAmount: prevYearDue, structureAmount: prevYearDue, isIncidental: false }]
            : [];
          setFeeItems(prevYearItem);

          const due = feeInstallments
            .filter((inst) => !paidIds.includes(inst.installment_id))
            .reduce((s, inst) => s + parseFloat(inst.amount), 0);
          setDueAmount(due + prevYearDue);
        } else {
          // No installments
          setInstallments([]);
          setInstColumns([]);
          setInstCells([]);
          setPaidInstallmentIds([]);
          setSelectedInstallmentIds([]);

          const prevYearItem = prevYearDue > 0
            ? [{ fee_head: "Previous Year Fees", fee_type_id: -1, amount: prevYearDue, fromStructure: true, maxAmount: prevYearDue, structureAmount: prevYearDue, isIncidental: false }]
            : [];

          const items = (feeData.fee_types || [])
            .filter((ft) => ft.fee_type_id !== -1)
            .map((ft) => {
              const structureAmt = parseFloat(ft.fee_amount || 0);
              const paid = paidPerHead[(ft.fee_type_name || "").toLowerCase()] || 0;
              const maxAllowed = Math.max(0, structureAmt - paid);
              return {
                fee_head: ft.fee_type_name,
                fee_type_id: ft.fee_type_id,
                amount: maxAllowed,
                fromStructure: true,
                maxAmount: maxAllowed,
                structureAmount: structureAmt,
                isIncidental: (ft.fee_type_name || "").toLowerCase() === "incidental fee",
              };
            });

          const allItems = [...prevYearItem, ...items];
          setFeeItems(allItems);
          setAllFeeTypes(
            allItems.map((fi) => ({
              fee_head: fi.fee_head,
              maxAmount: fi.maxAmount,
              structureAmount: fi.structureAmount,
              fee_type_id: fi.fee_type_id,
            }))
          );
          const remaining = allItems.reduce((s, fi) => s + fi.maxAmount, 0);
          setDueAmount(remaining);
        }
      } catch (error) {
        console.error("Error fetching fees:", error);
        setFeeItems([]);
        setAllFeeTypes([]);
        setDueAmount(0);
        setInstallments([]);
        setInstColumns([]);
        setInstCells([]);
        setPaidInstallmentIds([]);
        setSelectedInstallmentIds([]);
        setPaidPerHead({});
      } finally {
        setLoadingFees(false);
        setFeesLoaded(true);
      }
    };

    fetchFees();
  }, [selectedStudent, schoolId]);

  // ─── Computed values ────────────────────────────────────
  const total = feeItems.reduce((s, fi) => s + parseFloat(fi.amount || 0), 0);
  const concessionAmt =
    concessionType === "amount"
      ? parseFloat(concessionValue || 0)
      : concessionType === "percentage"
      ? Math.round(((total * parseFloat(concessionValue || 0)) / 100) * 100) / 100
      : concessionType === "by_head"
      ? concessionHeads.reduce((s, head) => {
          const item = feeItems.find((fi) => fi.fee_head === head);
          return s + (item ? parseFloat(item.amount || 0) : 0);
        }, 0)
      : 0;
  const netPayable = total - concessionAmt;
  const remainingAfterThis = Math.max(0, dueAmount - total - concessionAmt);
  const amountInWords = amountToWords(netPayable);

  // ─── Handlers ────────────────────────────────────────────
  const toggleMatrixColumn = (col) => {
    setSelectedInstallmentIds((prev) => {
      const isSelected = prev.includes(col.column_id);
      const next = isSelected
        ? prev.filter((id) => id !== col.column_id)
        : [...prev, col.column_id];

      const paidInPaidCols = {};
      paidInstallmentIds.forEach((paidColId) => {
        instCells
          .filter((cell) => cell.column_id === paidColId)
          .forEach((cell) => {
            paidInPaidCols[cell.fee_type_id] =
              (paidInPaidCols[cell.fee_type_id] || 0) + parseFloat(cell.amount || 0);
          });
      });

      const amountByFeeType = {};
      next.forEach((colId) => {
        instCells
          .filter((cell) => cell.column_id === colId)
          .forEach((cell) => {
            amountByFeeType[cell.fee_type_id] =
              (amountByFeeType[cell.fee_type_id] || 0) + parseFloat(cell.amount || 0);
          });
      });

      const installmentItems = Object.entries(amountByFeeType)
        .map(([feeTypeId, amt]) => {
          const ft = allFeeTypes.find((f) => String(f.fee_type_id) === String(feeTypeId));
          if (!ft) return null;
          const alreadyPaidInCompletedCols = paidInPaidCols[parseInt(feeTypeId)] || 0;
          const totalPaidForHead = paidPerHead[(ft.fee_head || "").toLowerCase()] || 0;
          const extraPaid = Math.max(0, totalPaidForHead - alreadyPaidInCompletedCols);
          const remaining = Math.max(0, amt - extraPaid);
          if (remaining === 0) return null;
          return {
            fee_head: ft.fee_head,
            fee_type_id: parseInt(feeTypeId),
            amount: remaining,
            fromStructure: true,
            maxAmount: remaining,
            structureAmount: amt,
            isIncidental: false,
          };
        })
        .filter(Boolean);

      const prevYearItems = feeItems.filter((fi) => fi.fee_type_id === -1);
      setFeeItems([...prevYearItems, ...installmentItems]);
      return next;
    });
  };

  const toggleLegacyInstallment = (inst) => {
    setSelectedInstallmentIds((prev) => {
      const isSelected = prev.includes(inst.installment_id);
      const next = isSelected
        ? prev.filter((id) => id !== inst.installment_id)
        : [...prev, inst.installment_id];
      const selectedInsts = installments.filter((i) => next.includes(i.installment_id));
      const installmentItems = selectedInsts.map((i) => ({
        fee_head: i.label,
        amount: parseFloat(i.amount),
        fromStructure: true,
        maxAmount: parseFloat(i.amount),
        structureAmount: parseFloat(i.amount),
        isIncidental: false,
      }));
      const prevYearItems = feeItems.filter((fi) => fi.fee_type_id === -1);
      setFeeItems([...prevYearItems, ...installmentItems]);
      return next;
    });
  };

  const addRow = () => {
    const usedHeads = feeItems.map((fi) => fi.fee_head.toLowerCase());
    const next = allFeeTypes.find((ft) => !usedHeads.includes(ft.fee_head.toLowerCase()));
    if (!next) return;
    setFeeItems((prev) => [
      ...prev,
      {
        fee_head: next.fee_head,
        amount: next.maxAmount,
        fromStructure: true,
        maxAmount: next.maxAmount,
        structureAmount: next.structureAmount,
      },
    ]);
  };

  const removeRow = (idx) => setFeeItems((prev) => prev.filter((_, i) => i !== idx));
  const updateRow = (idx, field, value) => {
    setFeeItems((prev) =>
      prev.map((r, i) => {
        if (i !== idx) return r;
        if (field === "amount" && r.fromStructure) {
          const capped = Math.min(parseFloat(value || 0), r.maxAmount);
          return { ...r, amount: Math.max(0, capped) };
        }
        return { ...r, [field]: value };
      })
    );
  };

  const toggleConcessionHead = (head) => {
    setConcessionHeads((prev) =>
      prev.includes(head) ? prev.filter((h) => h !== head) : [...prev, head]
    );
  };

  const handleSubmit = async () => {
    if (!selectedStudent) {
      Alert.alert("Validation", "Please select a student.");
      return;
    }
    if (dueAmount <= 0) {
      Alert.alert("Validation", "No fees remaining for this student.");
      return;
    }
    if (paymentMode === "UPI" && !transactionRef.trim()) {
      Alert.alert("Validation", "UTR Number is required for UPI payments.");
      return;
    }
    if (!feeItems.length || feeItems.some((fi) => !fi.fee_head)) {
      Alert.alert("Validation", "Please add at least one fee item.");
      return;
    }
    for (const fi of feeItems) {
      if (fi.fromStructure && parseFloat(fi.amount || 0) > fi.maxAmount) {
        Alert.alert("Validation", `${fi.fee_head} cannot exceed ₹${fi.maxAmount.toFixed(2)}`);
        return;
      }
    }
    if (total <= 0) {
      Alert.alert("Validation", "Total amount must be greater than zero.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        student_id: selectedStudent.student_id,
        school_id: parseInt(schoolId),
        payment_date: paymentDate,
        payment_mode: paymentMode,
        fee_items: feeItems.map((fi) => ({
          fee_head: fi.fee_head,
          amount: parseFloat(fi.amount || 0),
        })),
        due_amount: remainingAfterThis,
        amount_in_words: amountInWords,
        admission_type: selectedStudent.admission_type || "Regular",
        concession_type: concessionType,
        concession_value:
          concessionType === "by_head"
            ? concessionAmt
            : parseFloat(concessionValue || 0),
        concession_heads: concessionType === "by_head" ? concessionHeads : [],
        transaction_ref: transactionRef.trim() || null,
      };
      const response = await fetch(`${API_URL}/receipts`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const err = await response.json();
        if (response.status === 409 && err.existing_receipt) {
          Alert.alert("Duplicate", `Receipt ${err.existing_receipt} already exists for this student.`);
          return;
        }
        throw new Error(err.message || "Failed to create receipt");
      }
      const data = await response.json();
      Alert.alert("Success", `Receipt ${data.receipt_no} created.`);
      navigation.navigate("ViewReceipt", { receiptId: data.receipt_id });
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to create receipt.");
    } finally {
      setLoading(false);
    }
  };

  // ─── Render Fee Item ────────────────────────────────────
  const renderFeeItem = ({ item, index }) => (
    <View style={styles.feeRow}>
      <Text style={styles.feeSl}>{index + 1}</Text>
      <View style={styles.feeHeadContainer}>
        <TextInput
          style={[styles.feeHeadInput, item.fromStructure && styles.readOnlyInput]}
          value={item.fee_head}
          onChangeText={(v) => updateRow(index, "fee_head", v)}
          editable={!item.fromStructure}
          placeholder="Fee head"
          placeholderTextColor="#94A3B8"
        />
      </View>
      <View style={styles.feeAmountContainer}>
        <TextInput
          style={styles.feeAmountInput}
          value={String(item.amount)}
          onChangeText={(v) => updateRow(index, "amount", v)}
          keyboardType="numeric"
          placeholder="0"
          placeholderTextColor="#94A3B8"
        />
        {item.fromStructure && (
          <Text style={styles.feeMaxText}>Max: {item.maxAmount?.toFixed(2)}</Text>
        )}
      </View>
      <TouchableOpacity style={styles.feeDelete} onPress={() => removeRow(index)}>
        <Ionicons name="trash-outline" size={18} color="#C0381A" />
      </TouchableOpacity>
    </View>
  );

  // ─── Render Form Section ────────────────────────────────
  const renderForm = () => (
    <>
      {/* Student Search */}
      <View style={styles.field}>
        <Text style={styles.label}>Search Student (name, admission no, phone) *</Text>
        <TextInput
          style={styles.input}
          placeholder="Type at least 3 characters..."
          value={searchQuery}
          onChangeText={(text) => {
            setSearchQuery(text);
            if (text.length < 3) {
              setStudents([]);
              setShowSuggestions(false);
            }
          }}
          onFocus={() => {
            if (students.length > 0 && searchQuery.length >= 3) {
              setShowSuggestions(true);
            }
          }}
          placeholderTextColor="#94A3B8"
        />
        {showSuggestions && students.length > 0 && (
          <View style={styles.suggestionsContainer}>
            <FlatList
              data={students}
              keyExtractor={(item) => String(item.student_id)}
              renderItem={({ item: s }) => (
                <TouchableOpacity
                  style={styles.suggestionItem}
                  onPress={() => {
                    setSelectedStudent(s);
                    setSearchQuery(`${s.first_name} ${s.last_name} (${s.admission_number})`);
                    setStudents([]);
                    setShowSuggestions(false);
                  }}
                >
                  <Text style={styles.suggestionName}>
                    {s.first_name} {s.last_name}
                  </Text>
                  <Text style={styles.suggestionDetail}>
                    Adm: {s.admission_number} · Class: {s.class_id || "—"} {s.section_id || ""}
                  </Text>
                </TouchableOpacity>
              )}
              style={{ maxHeight: 200 }}
              keyboardShouldPersistTaps="handled"
            />
          </View>
        )}
      </View>

      {selectedStudent && (
        <View style={styles.studentInfo}>
          <Text style={styles.infoText}>Admission No: <Text style={styles.infoValue}>{selectedStudent.admission_number}</Text></Text>
          <Text style={styles.infoText}>Class: <Text style={styles.infoValue}>{selectedStudent.class_id} {selectedStudent.section_id}</Text></Text>
          <Text style={styles.infoText}>Father: <Text style={styles.infoValue}>{selectedStudent.father_name || "—"}</Text></Text>
        </View>
      )}

      {selectedStudent && feesLoaded && dueAmount <= 0 && !loadingFees && (
        <View style={styles.warningBox}>
          <Text style={styles.warningText}>
            {installments.length > 0 || instColumns.length > 0
              ? "All installments have been paid for this student."
              : "This student has no remaining fees. All dues are cleared."}
          </Text>
        </View>
      )}

      {/* Payment Info */}
      <View style={styles.paymentRow}>
        <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
          <Text style={styles.label}>Payment Date</Text>
          <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
            <Text style={styles.dateText}>{paymentDate}</Text>
            <Ionicons name="calendar" size={18} color="#64748B" />
          </TouchableOpacity>
          {showDatePicker && (
            <DateTimePicker
              value={new Date(paymentDate)}
              mode="date"
              display="default"
              onChange={(e, date) => {
                setShowDatePicker(false);
                if (date) setPaymentDate(date.toISOString().split("T")[0]);
              }}
            />
          )}
        </View>
        <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
          <Text style={styles.label}>Payment Mode</Text>
          <TouchableOpacity style={styles.dropdown} onPress={() => setPaymentModeModalVisible(true)}>
            <Text style={styles.dropdownText}>{paymentMode}</Text>
            <Ionicons name="chevron-down" size={18} color="#64748B" />
          </TouchableOpacity>
        </View>
      </View>

      {(paymentMode === "UPI" || paymentMode === "Cheque") && (
        <View style={styles.field}>
          <Text style={styles.label}>
            {paymentMode === "UPI" ? "UTR Number *" : "Cheque Number"}
          </Text>
          <TextInput
            style={[styles.input, paymentMode === "UPI" && !transactionRef.trim() && styles.inputError]}
            value={transactionRef}
            onChangeText={setTransactionRef}
            placeholder={paymentMode === "UPI" ? "Enter UTR number" : "Enter cheque number"}
            placeholderTextColor="#94A3B8"
          />
          {paymentMode === "UPI" && !transactionRef.trim() && (
            <Text style={styles.errorHelper}>Required for UPI</Text>
          )}
        </View>
      )}

      <View style={styles.paymentRow}>
        <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
          <Text style={styles.label}>Balance Due</Text>
          <TextInput style={[styles.input, styles.readOnlyInput]} value={String(dueAmount)} editable={false} />
        </View>
        <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
          <Text style={styles.label}>Due After This Receipt</Text>
          <TextInput style={[styles.input, styles.readOnlyInput]} value={String(remainingAfterThis)} editable={false} />
        </View>
      </View>

      {/* Concession */}
      <View style={styles.field}>
        <Text style={styles.label}>Concession Type</Text>
        <TouchableOpacity style={styles.dropdown} onPress={() => setConcessionModalVisible(true)}>
          <Text style={styles.dropdownText}>
            {concessionType === "none" ? "No Concession" :
             concessionType === "amount" ? "Amount (₹)" :
             concessionType === "percentage" ? "Percentage (%)" :
             "By Fee Head"}
          </Text>
          <Ionicons name="chevron-down" size={18} color="#64748B" />
        </TouchableOpacity>
      </View>

      {(concessionType === "amount" || concessionType === "percentage") && (
        <View style={styles.field}>
          <Text style={styles.label}>
            {concessionType === "amount" ? "Concession Amount (₹)" : "Concession %"}
          </Text>
          <TextInput
            style={styles.input}
            value={concessionValue}
            onChangeText={(v) => {
              if (v === "") { setConcessionValue(""); return; }
              let num = parseFloat(v);
              if (isNaN(num)) return;
              if (concessionType === "percentage" && num > 100) num = 100;
              if (concessionType === "amount" && num > total) num = total;
              if (num < 0) num = 0;
              setConcessionValue(String(num));
            }}
            keyboardType="numeric"
            placeholder={concessionType === "amount" ? "Enter amount" : "Enter percentage"}
            placeholderTextColor="#94A3B8"
          />
        </View>
      )}

      {concessionAmt > 0 && (
        <View style={styles.field}>
          <Text style={styles.label}>Concession Amount</Text>
          <TextInput
            style={[styles.input, styles.readOnlyInput]}
            value={`₹${concessionAmt.toLocaleString("en-IN", { minimumFractionDigits: 2 })}`}
            editable={false}
          />
        </View>
      )}

      {/* By Head Concession */}
      {concessionType === "by_head" && feeItems.length > 0 && (
        <View style={styles.concessionHeadsContainer}>
          <Text style={styles.concessionHeadsTitle}>Select fee heads to waive</Text>
          <View style={styles.concessionHeadsRow}>
            {feeItems.map((fi) => {
              const isSelected = concessionHeads.includes(fi.fee_head);
              return (
                <TouchableOpacity
                  key={fi.fee_head}
                  style={[styles.concessionHead, isSelected && styles.concessionHeadSelected]}
                  onPress={() => toggleConcessionHead(fi.fee_head)}
                >
                  <View style={[styles.checkbox, isSelected && styles.checkboxChecked]}>
                    {isSelected && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                  <View>
                    <Text style={[styles.concessionHeadName, isSelected && styles.concessionHeadNameSelected]}>
                      {fi.fee_head}
                    </Text>
                    <Text style={styles.concessionHeadAmount}>
                      ₹{parseFloat(fi.amount || 0).toLocaleString("en-IN")}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
          {concessionAmt > 0 && (
            <Text style={styles.waivedTotal}>
              Total waived: ₹{concessionAmt.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </Text>
          )}
        </View>
      )}

      {/* Matrix Installment Selection */}
      {instColumns.length > 0 && feesLoaded && (
        <View style={styles.installmentsContainer}>
          <Text style={styles.installmentsTitle}>Select Installment(s) to Pay</Text>
          <View style={styles.installmentsRow}>
            {instColumns.map((col) => {
              const isPaid = paidInstallmentIds.includes(col.column_id);
              const isSelected = selectedInstallmentIds.includes(col.column_id);
              const colTotal = instCells
                .filter((c) => c.column_id === col.column_id)
                .reduce((s, c) => s + parseFloat(c.amount || 0), 0);
              return (
                <TouchableOpacity
                  key={col.column_id}
                  style={[
                    styles.installmentChip,
                    isPaid && styles.installmentChipPaid,
                    isSelected && styles.installmentChipSelected,
                  ]}
                  onPress={() => !isPaid && toggleMatrixColumn(col)}
                  disabled={isPaid}
                >
                  <View style={[styles.checkbox, (isSelected || isPaid) && styles.checkboxChecked]}>
                    {(isSelected || isPaid) && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                  <Text style={[styles.installmentChipText, isPaid && styles.installmentChipTextPaid]}>
                    {col.label}
                    {isPaid ? " · Paid" : ""}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      {/* Legacy Installment Selection */}
      {installments.length > 0 && instColumns.length === 0 && feesLoaded && (
        <View style={styles.installmentsContainer}>
          <Text style={styles.installmentsTitle}>Select Installment(s) to Pay</Text>
          <View style={styles.installmentsRow}>
            {installments.map((inst) => {
              const isPaid = paidInstallmentIds.includes(inst.installment_id);
              const isSelected = selectedInstallmentIds.includes(inst.installment_id);
              return (
                <TouchableOpacity
                  key={inst.installment_id}
                  style={[
                    styles.installmentChip,
                    isPaid && styles.installmentChipPaid,
                    isSelected && styles.installmentChipSelected,
                  ]}
                  onPress={() => !isPaid && toggleLegacyInstallment(inst)}
                  disabled={isPaid}
                >
                  <View style={[styles.checkbox, (isSelected || isPaid) && styles.checkboxChecked]}>
                    {(isSelected || isPaid) && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                  <View>
                    <Text style={[styles.installmentChipText, isPaid && styles.installmentChipTextPaid]}>
                      {inst.label}
                      {isPaid ? " · Paid" : ""}
                    </Text>
                    <Text style={styles.installmentChipSub}>
                      ₹{parseFloat(inst.amount).toLocaleString()}
                      {inst.due_date ? ` · Due: ${new Date(inst.due_date + "T00:00:00").toLocaleDateString("en-IN")}` : ""}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}

      {/* Fee Items Table */}
      {loadingFees ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0C1A22" />
        </View>
      ) : (
        <View style={styles.feeTable}>
          <View style={styles.feeTableHeader}>
            <Text style={[styles.feeSl, styles.feeHeaderText]}>Sl</Text>
            <Text style={[styles.feeHeadContainer, styles.feeHeaderText]}>Fee Head</Text>
            <Text style={[styles.feeAmountContainer, styles.feeHeaderText, { textAlign: "right" }]}>Amount (₹)</Text>
            <View style={styles.feeDelete} />
          </View>
          {feeItems.length === 0 ? (
            <View style={styles.emptyFee}>
              <Text style={styles.emptyFeeText}>
                {selectedStudent ? "No fee items. Add manually." : "Select a student to load fees."}
              </Text>
            </View>
          ) : (
            feeItems.map((item, index) => renderFeeItem({ item, index }))
          )}
          <View style={styles.feeTableFooter}>
            {allFeeTypes.length > 0 && feeItems.length < allFeeTypes.length && (
              <TouchableOpacity style={styles.addRowBtn} onPress={addRow}>
                <Ionicons name="add" size={18} color="#1B3A50" />
                <Text style={styles.addRowBtnText}>Add Fee Item</Text>
              </TouchableOpacity>
            )}
            <View style={styles.totalContainer}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalValue}>₹{total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</Text>
            </View>
            {concessionAmt > 0 && (
              <>
                <Text style={styles.concessionLine}>Concession: -₹{concessionAmt.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</Text>
                <Text style={styles.netPayable}>Net Payable: ₹{netPayable.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</Text>
              </>
            )}
          </View>
        </View>
      )}

      {/* Amount in Words */}
      <View style={styles.field}>
        <Text style={styles.label}>Amount in Words</Text>
        <TextInput
          style={[styles.input, styles.readOnlyInput, styles.wordsInput]}
          value={amountInWords}
          editable={false}
          multiline
        />
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity style={[styles.actionBtn, styles.cancelBtn]} onPress={() => navigation.goBack()}>
          <Text style={styles.cancelBtnText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, styles.submitBtn, (selectedStudent && dueAmount <= 0) && styles.submitBtnDisabled]}
          onPress={handleSubmit}
          disabled={loading || (selectedStudent && dueAmount <= 0)}
        >
          {loading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.submitBtnText}>Generate Receipt</Text>
          )}
        </TouchableOpacity>
      </View>
    </>
  );

  // ─── Main Render ─────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Create Fee Receipt</Text>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            {renderForm()}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ─── Payment Mode Modal ───────────────────────────── */}
      <Modal visible={paymentModeModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Payment Mode</Text>
            {["Cash", "Cheque", "Card", "UPI"].map((mode) => (
              <TouchableOpacity
                key={mode}
                style={[styles.modalItem, paymentMode === mode && styles.modalItemActive]}
                onPress={() => {
                  setPaymentMode(mode);
                  setTransactionRef("");
                  setPaymentModeModalVisible(false);
                }}
              >
                <Text style={[styles.modalItemText, paymentMode === mode && styles.modalItemTextActive]}>{mode}</Text>
                {paymentMode === mode && <Ionicons name="checkmark" size={18} color="#0C1A22" />}
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.modalCancel} onPress={() => setPaymentModeModalVisible(false)}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ─── Concession Type Modal ────────────────────────── */}
      <Modal visible={concessionModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Concession Type</Text>
            {[
              { value: "none", label: "No Concession" },
              { value: "amount", label: "Amount (₹)" },
              { value: "percentage", label: "Percentage (%))" },
              { value: "by_head", label: "By Fee Head" },
            ].map((item) => (
              <TouchableOpacity
                key={item.value}
                style={[styles.modalItem, concessionType === item.value && styles.modalItemActive]}
                onPress={() => {
                  setConcessionType(item.value);
                  setConcessionValue("");
                  setConcessionHeads([]);
                  if (item.value === "none") setConcessionValue("");
                  setConcessionModalVisible(false);
                }}
              >
                <Text style={[styles.modalItemText, concessionType === item.value && styles.modalItemTextActive]}>
                  {item.label}
                </Text>
                {concessionType === item.value && <Ionicons name="checkmark" size={18} color="#0C1A22" />}
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={styles.modalCancel} onPress={() => setConcessionModalVisible(false)}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
  },
  scrollView: {
    flex: 1,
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

  // ─── Fields ──────────────────────────────────────────────
  field: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: "#fff",
    color: "#0C1A22",
  },
  inputError: {
    borderColor: "#C0381A",
  },
  errorHelper: {
    fontSize: 12,
    color: "#C0381A",
    marginTop: 4,
  },
  readOnlyInput: {
    backgroundColor: "#F8FAFC",
  },
  wordsInput: {
    height: 50,
    textAlignVertical: "top",
  },

  paymentRow: {
    flexDirection: "row",
  },
  dateButton: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  dateText: {
    fontSize: 14,
    color: "#0C1A22",
  },
  dropdown: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  dropdownText: {
    fontSize: 14,
    color: "#0C1A22",
  },

  // ─── Student ──────────────────────────────────────────────
  suggestionsContainer: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    marginTop: 4,
  },
  suggestionItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  suggestionName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C1A22",
  },
  suggestionDetail: {
    fontSize: 12,
    color: "#64748B",
  },

  studentInfo: {
    flexDirection: "row",
    flexWrap: "wrap",
    backgroundColor: "rgba(91,184,212,0.06)",
    borderRadius: 8,
    padding: 12,
    marginBottom: 14,
    gap: 10,
  },
  infoText: {
    fontSize: 13,
    color: "#0C1A22",
  },
  infoValue: {
    fontWeight: "600",
  },

  warningBox: {
    backgroundColor: "rgba(192,56,26,0.08)",
    borderRadius: 8,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "rgba(192,56,26,0.2)",
  },
  warningText: {
    fontSize: 13,
    color: "#C0381A",
    fontWeight: "600",
  },

  // ─── Concession Heads ────────────────────────────────────
  concessionHeadsContainer: {
    backgroundColor: "rgba(201,168,0,0.07)",
    borderRadius: 8,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "rgba(201,168,0,0.25)",
  },
  concessionHeadsTitle: {
    fontWeight: "700",
    fontSize: 13,
    color: "#7A6400",
    marginBottom: 8,
  },
  concessionHeadsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  concessionHead: {
    flexDirection: "row",
    alignItems: "center",
    padding: 8,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    backgroundColor: "#fff",
    gap: 8,
  },
  concessionHeadSelected: {
    borderColor: "#C9A800",
    backgroundColor: "rgba(201,168,0,0.1)",
  },
  concessionHeadName: {
    fontSize: 12,
    fontWeight: "600",
    color: "#0C1A22",
  },
  concessionHeadNameSelected: {
    color: "#7A6400",
  },
  concessionHeadAmount: {
    fontSize: 11,
    color: "#64748B",
  },
  waivedTotal: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: "700",
    color: "#7A6400",
  },

  // ─── Checkbox ────────────────────────────────────────────
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#CBD5E1",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },
  checkboxChecked: {
    backgroundColor: "#1B3A50",
    borderColor: "#1B3A50",
  },
  checkmark: {
    fontSize: 10,
    fontWeight: "700",
    color: "#fff",
  },

  // ─── Installments ─────────────────────────────────────────
  installmentsContainer: {
    backgroundColor: "rgba(91,184,212,0.06)",
    borderRadius: 8,
    padding: 12,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "rgba(91,184,212,0.2)",
  },
  installmentsTitle: {
    fontWeight: "700",
    fontSize: 13,
    color: "#1B3A50",
    marginBottom: 8,
  },
  installmentsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  installmentChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    backgroundColor: "#fff",
    gap: 6,
  },
  installmentChipSelected: {
    borderColor: "#1B3A50",
    backgroundColor: "rgba(27,58,80,0.08)",
  },
  installmentChipPaid: {
    borderColor: "#2E7D60",
    backgroundColor: "rgba(46,125,96,0.08)",
  },
  installmentChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#0C1A22",
  },
  installmentChipTextPaid: {
    color: "#2E7D60",
  },
  installmentChipSub: {
    fontSize: 10,
    color: "#64748B",
  },

  // ─── Fee Table ───────────────────────────────────────────
  feeTable: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    marginBottom: 14,
  },
  feeTableHeader: {
    flexDirection: "row",
    backgroundColor: "#F8FAFC",
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  feeHeaderText: {
    fontWeight: "700",
    fontSize: 11,
    color: "#475569",
  },
  feeRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  feeSl: {
    width: 28,
    fontSize: 13,
    color: "#0C1A22",
  },
  feeHeadContainer: {
    flex: 1,
    paddingRight: 4,
  },
  feeHeadInput: {
    fontSize: 13,
    color: "#0C1A22",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    backgroundColor: "#fff",
  },
  feeAmountContainer: {
    width: 76,
    alignItems: "flex-end",
  },
  feeAmountInput: {
    fontSize: 13,
    color: "#0C1A22",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 2,
    backgroundColor: "#fff",
    textAlign: "right",
    width: 60,
  },
  feeMaxText: {
    fontSize: 9,
    color: "#94A3B8",
  },
  feeDelete: {
    width: 30,
    alignItems: "center",
  },
  emptyFee: {
    paddingVertical: 20,
    alignItems: "center",
  },
  emptyFeeText: {
    fontSize: 13,
    color: "#94A3B8",
  },
  feeTableFooter: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
  },
  addRowBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
  },
  addRowBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1B3A50",
    marginLeft: 4,
  },
  totalContainer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginTop: 4,
  },
  totalLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0C1A22",
  },
  totalValue: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0C1A22",
  },
  concessionLine: {
    textAlign: "right",
    fontSize: 12,
    color: "#C0381A",
    marginTop: 2,
  },
  netPayable: {
    textAlign: "right",
    fontSize: 14,
    fontWeight: "800",
    color: "#1A4A3A",
    marginTop: 2,
  },

  loadingContainer: {
    paddingVertical: 30,
    alignItems: "center",
  },

  // ─── Actions ─────────────────────────────────────────────
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 4,
  },
  actionBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 90,
    alignItems: "center",
  },
  cancelBtn: {
    backgroundColor: "#F1F5F9",
  },
  cancelBtnText: {
    color: "#475569",
    fontWeight: "600",
  },
  submitBtn: {
    backgroundColor: "#0C1A22",
  },
  submitBtnDisabled: {
    opacity: 0.5,
  },
  submitBtnText: {
    color: "#fff",
    fontWeight: "600",
  },

  // ─── Modals ──────────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContainer: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 48,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    textAlign: "center",
    marginBottom: 12,
  },
  modalItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  modalItemActive: {
    backgroundColor: "rgba(12,26,34,0.04)",
  },
  modalItemText: {
    fontSize: 16,
    color: "#0C1A22",
  },
  modalItemTextActive: {
    fontWeight: "600",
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

