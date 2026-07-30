// import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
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
//   RefreshControl,
//   Dimensions,
//   FlatList,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import DateTimePicker from "@react-native-community/datetimepicker";
// import * as Print from "expo-print";
// import * as Sharing from "expo-sharing";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { API_URL } from "@env"

// const { width } = Dimensions.get("window");

// // ─── Helpers ──────────────────────────────────────────────
// const fmtCurrency = (v) =>
//   `₹${Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// const fmtDate = (v) =>
//   v ? new Date(v).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";

// const getStartOfMonth = () => {
//   const d = new Date();
//   return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
// };

// const getToday = () => new Date().toISOString().slice(0, 10);

// // ─── Components ────────────────────────────────────────────
// const InfoChip = ({ label, value, color = "#1B3A50" }) => (
//   <View style={[styles.infoChip, { borderColor: "rgba(91,184,212,0.18)" }]}>
//     <Text style={styles.infoChipLabel}>{label}</Text>
//     <Text style={[styles.infoChipValue, { color }]}>{value}</Text>
//   </View>
// );

// // ─── CashBook Panel ──────────────────────────────────────
// const CashBookPanel = ({ toast, onRefresh }) => {
//   const [subTab, setSubTab] = useState("income");
//   const [entries, setEntries] = useState([]);
//   const [totals, setTotals] = useState({ total_income: 0, total_expense: 0 });
//   const [total, setTotal] = useState(0);
//   const [page, setPage] = useState(1);
//   const [loading, setLoading] = useState(false);
//   const [editingId, setEditingId] = useState(null);
//   const [modalVisible, setModalVisible] = useState(false);
//   const [form, setForm] = useState({
//     description: "",
//     amount: "",
//     category: "",
//     payment_mode: "Cash",
//     reference_no: "",
//     entry_date: getToday(),
//   });
//   const [showDatePicker, setShowDatePicker] = useState(false);
//   const PAGE_SIZE = 10;

//   const fetchEntries = useCallback(async () => {
//     setLoading(true);
//     try {
//       const url = `${API_URL}/accounting/cashbook?entry_type=${subTab}&page=${page}&page_size=${PAGE_SIZE}`;
//       const res = await fetch(url);
//       const data = await res.json();
//       setEntries(data.entries || []);
//       setTotal(data.total || 0);
//       setTotals({ total_income: data.total_income, total_expense: data.total_expense });
//     } catch (err) {
//       console.error(err);
//     }
//     setLoading(false);
//   }, [subTab, page]);

//   useEffect(() => {
//     fetchEntries();
//   }, [fetchEntries]);

//   const handleAdd = async () => {
//     if (!form.description || !form.amount || Number(form.amount) <= 0) {
//       Alert.alert("Validation", "Enter description and a valid amount.");
//       return;
//     }
//     try {
//       const payload = { ...form, amount: Number(form.amount), entry_type: subTab };
//       const url = editingId
//         ? `${API_URL}/accounting/cashbook/${editingId}`
//         : `${API_URL}/accounting/cashbook`;
//       const method = editingId ? "PUT" : "POST";
//       const res = await fetch(url, {
//         method,
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!res.ok) throw new Error("Save failed");
//       Alert.alert("Success", editingId ? "Entry updated." : `${subTab === "income" ? "Income" : "Expense"} entry added.`);
//       setModalVisible(false);
//       setEditingId(null);
//       setForm({ description: "", amount: "", category: "", payment_mode: "Cash", reference_no: "", entry_date: getToday() });
//       setPage(1);
//       fetchEntries();
//     } catch (err) {
//       Alert.alert("Error", "Failed to save entry.");
//     }
//   };

//   const handleDelete = async (id) => {
//     Alert.alert("Confirm", "Delete this entry?", [
//       { text: "Cancel", style: "cancel" },
//       {
//         text: "Delete",
//         style: "destructive",
//         onPress: async () => {
//           try {
//             const res = await fetch(`${API_URL}/accounting/cashbook/${id}`, { method: "DELETE" });
//             if (!res.ok) throw new Error("Delete failed");
//             Alert.alert("Success", "Entry deleted.");
//             fetchEntries();
//           } catch (err) {
//             Alert.alert("Error", "Failed to delete.");
//           }
//         },
//       },
//     ]);
//   };

//   const openEdit = (entry) => {
//     setEditingId(entry.entry_id);
//     setForm({
//       description: entry.description || "",
//       amount: String(entry.amount || ""),
//       category: entry.category || "",
//       payment_mode: entry.payment_mode || "Cash",
//       reference_no: entry.reference_no || "",
//       entry_date: entry.entry_date ? entry.entry_date.slice(0, 10) : getToday(),
//     });
//     setModalVisible(true);
//   };

//   const openAdd = () => {
//     setEditingId(null);
//     setForm({ description: "", amount: "", category: "", payment_mode: "Cash", reference_no: "", entry_date: getToday() });
//     setModalVisible(true);
//   };

//   const totalPages = Math.ceil(total / PAGE_SIZE);

//   const renderItem = ({ item }) => (
//     <View style={styles.entryRow}>
//       <Text style={styles.entryDate}>{fmtDate(item.entry_date)}</Text>
//       <Text style={styles.entryDesc} numberOfLines={1}>{item.description}</Text>
//       <Text style={styles.entryCategory}>{item.category || "—"}</Text>
//       <Text style={styles.entryMode}>{item.payment_mode}</Text>
//       <Text style={styles.entryRef}>{item.reference_no || "—"}</Text>
//       <Text style={[styles.entryAmount, { color: subTab === "income" ? "#1A4A3A" : "#C0381A" }]}>
//         ₹{Number(item.amount).toLocaleString("en-IN")}
//       </Text>
//       <View style={styles.entryActions}>
//         <TouchableOpacity onPress={() => openEdit(item)}>
//           <Ionicons name="create-outline" size={18} color="#1B3A50" />
//         </TouchableOpacity>
//         <TouchableOpacity onPress={() => handleDelete(item.entry_id)}>
//           <Ionicons name="trash-outline" size={18} color="#C0381A" />
//         </TouchableOpacity>
//       </View>
//     </View>
//   );

//   return (
//     <View style={styles.cashBookPanel}>
//       {/* Sub-tabs */}
//       <View style={styles.subTabRow}>
//         <TouchableOpacity
//           style={[styles.subTab, subTab === "income" && styles.subTabActiveIncome]}
//           onPress={() => { setSubTab("income"); setPage(1); }}
//         >
//           <Text style={[styles.subTabText, subTab === "income" && styles.subTabTextActiveIncome]}>Income</Text>
//         </TouchableOpacity>
//         <TouchableOpacity
//           style={[styles.subTab, subTab === "expense" && styles.subTabActiveExpense]}
//           onPress={() => { setSubTab("expense"); setPage(1); }}
//         >
//           <Text style={[styles.subTabText, subTab === "expense" && styles.subTabTextActiveExpense]}>Expenses</Text>
//         </TouchableOpacity>
//       </View>

//       {/* Summary */}
//       <View style={styles.summaryRow}>
//         <View style={[styles.summaryBox, { borderColor: "rgba(26,74,58,0.15)" }]}>
//           <Text style={styles.summaryLabel}>Total Income</Text>
//           <Text style={[styles.summaryValue, { color: "#1A4A3A" }]}>
//             ₹{Number(totals.total_income || 0).toLocaleString("en-IN")}
//           </Text>
//         </View>
//         <View style={[styles.summaryBox, { borderColor: "rgba(192,56,26,0.15)" }]}>
//           <Text style={styles.summaryLabel}>Total Expenses</Text>
//           <Text style={[styles.summaryValue, { color: "#C0381A" }]}>
//             ₹{Number(totals.total_expense || 0).toLocaleString("en-IN")}
//           </Text>
//         </View>
//       </View>

//       {/* Add button */}
//       <TouchableOpacity style={styles.addEntryBtn} onPress={openAdd}>
//         <Ionicons name="add" size={20} color="#fff" />
//         <Text style={styles.addEntryBtnText}>Add Entry</Text>
//       </TouchableOpacity>

//       {/* Entries list */}
//       {loading ? (
//         <ActivityIndicator size="large" color="#1B3A50" style={{ marginVertical: 20 }} />
//       ) : entries.length === 0 ? (
//         <Text style={styles.emptyText}>No {subTab} entries yet.</Text>
//       ) : (
//         <FlatList
//           data={entries}
//           keyExtractor={(item) => String(item.entry_id)}
//           renderItem={renderItem}
//           scrollEnabled={false}
//           style={styles.entryList}
//         />
//       )}

//       {totalPages > 1 && (
//         <View style={styles.pagination}>
//           <TouchableOpacity
//             style={[styles.pageBtn, page === 1 && styles.pageBtnDisabled]}
//             onPress={() => setPage(page - 1)}
//             disabled={page === 1}
//           >
//             <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
//           </TouchableOpacity>
//           <Text style={styles.pageText}>{page} / {totalPages}</Text>
//           <TouchableOpacity
//             style={[styles.pageBtn, page === totalPages && styles.pageBtnDisabled]}
//             onPress={() => setPage(page + 1)}
//             disabled={page === totalPages}
//           >
//             <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
//           </TouchableOpacity>
//         </View>
//       )}

//       {/* Modal for Add/Edit */}
//       <Modal visible={modalVisible} transparent animationType="slide">
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>{editingId ? "Edit Entry" : "Add Entry"}</Text>

//             <View style={styles.field}>
//               <Text style={styles.label}>Date</Text>
//               <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
//                 <Text style={styles.dateText}>{form.entry_date || "Select date"}</Text>
//               </TouchableOpacity>
//               {showDatePicker && (
//                 <DateTimePicker
//                   value={form.entry_date ? new Date(form.entry_date) : new Date()}
//                   mode="date"
//                   display="default"
//                   onChange={(e, date) => {
//                     setShowDatePicker(false);
//                     if (date) {
//                       const ds = date.toISOString().slice(0, 10);
//                       setForm({ ...form, entry_date: ds });
//                     }
//                   }}
//                 />
//               )}
//             </View>

//             <View style={styles.field}>
//               <Text style={styles.label}>Description</Text>
//               <TextInput style={styles.input} value={form.description} onChangeText={(v) => setForm({ ...form, description: v })} />
//             </View>

//             <View style={styles.field}>
//               <Text style={styles.label}>Amount (₹)</Text>
//               <TextInput style={styles.input} keyboardType="numeric" value={form.amount} onChangeText={(v) => setForm({ ...form, amount: v })} />
//             </View>

//             <View style={styles.field}>
//               <Text style={styles.label}>Category</Text>
//               <TextInput style={styles.input} value={form.category} onChangeText={(v) => setForm({ ...form, category: v })} />
//             </View>

//             <View style={styles.field}>
//               <Text style={styles.label}>Payment Mode</Text>
//               <View style={styles.dropdownWrapper}>
//                 <TouchableOpacity
//                   style={styles.dropdown}
//                   onPress={() => {
//                     Alert.alert(
//                       "Payment Mode",
//                       "",
//                       ["Cash", "UPI", "Cheque", "NEFT"].map((mode) => ({
//                         text: mode,
//                         onPress: () => setForm({ ...form, payment_mode: mode }),
//                       }))
//                     );
//                   }}
//                 >
//                   <Text style={styles.dropdownText}>{form.payment_mode}</Text>
//                   <Ionicons name="chevron-down" size={18} color="#64748B" />
//                 </TouchableOpacity>
//               </View>
//             </View>

//             <View style={styles.field}>
//               <Text style={styles.label}>Ref No.</Text>
//               <TextInput style={styles.input} value={form.reference_no} onChangeText={(v) => setForm({ ...form, reference_no: v })} />
//             </View>

//             <View style={styles.modalActions}>
//               <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setModalVisible(false)}>
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleAdd}>
//                 <Text style={styles.saveButtonText}>{editingId ? "Update" : "Add"}</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </View>
//   );
// };

// // ─── Main Component ──────────────────────────────────────
// export default function CashBookAccountingScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || 1;
//   const [userRole, setUserRole] = useState("ADMIN"); // For demo; replace with AuthContext
//   const isAllowed = ["ADMIN", "ACCOUNTANT"].includes(userRole);

//   // ─── State ──────────────────────────────────────────────
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [error, setError] = useState("");

//   const [startDate, setStartDate] = useState(getStartOfMonth());
//   const [endDate, setEndDate] = useState(getToday());
//   const [showStartPicker, setShowStartPicker] = useState(false);
//   const [showEndPicker, setShowEndPicker] = useState(false);

//   const [accounts, setAccounts] = useState([]);
//   const [selectedAccount, setSelectedAccount] = useState("");

//   const [tab, setTab] = useState("cash-book");

//   const [cashBook, setCashBook] = useState({ rows: [], totals: { receipts: 0, payments: 0 }, opening_balance: 0, closing_balance: 0 });
//   const [ledger, setLedger] = useState({ rows: [], opening_balance: 0, closing_balance: 0, account: null });
//   const [feeCollection, setFeeCollection] = useState([]);
//   const [receiptRegister, setReceiptRegister] = useState([]);

//   const [ledgerPage, setLedgerPage] = useState(1);
//   const LEDGER_PAGE_SIZE = 10;

//   // ─── Data Fetching ──────────────────────────────────────
//   const loadData = useCallback(async () => {
//     setLoading(true);
//     setError("");
//     try {
//       const schoolParam = `school_id=${schoolId}`;
//       const [accountsRes, cashRes, feeRes, receiptRes] = await Promise.all([
//         fetch(`${API_URL}/accounting/accounts?${schoolParam}`),
//         fetch(`${API_URL}/accounting/cash-book?${schoolParam}&start_date=${startDate}&end_date=${endDate}`),
//         fetch(`${API_URL}/accounting/fee-collection?${schoolParam}&start_date=${startDate}&end_date=${endDate}`),
//         fetch(`${API_URL}/accounting/receipt-register?${schoolParam}&start_date=${startDate}&end_date=${endDate}`),
//       ]);
//       const accountsData = await accountsRes.json();
//       const cashData = await cashRes.json();
//       const feeData = await feeRes.json();
//       const receiptData = await receiptRes.json();

//       const nextAccounts = Array.isArray(accountsData) ? accountsData : [];
//       setAccounts(nextAccounts);
//       const preferred = selectedAccount || nextAccounts.find((a) => a.account_name !== "Cash Account")?.account_name || nextAccounts[0]?.account_name || "Cash Account";
//       setSelectedAccount(preferred);

//       setCashBook(cashData || { rows: [], totals: { receipts: 0, payments: 0 }, opening_balance: 0, closing_balance: 0 });
//       setFeeCollection(Array.isArray(feeData) ? feeData : []);
//       setReceiptRegister(Array.isArray(receiptData) ? receiptData : []);

//       // Ledger
//       const ledgerRes = await fetch(`${API_URL}/accounting/ledger?${schoolParam}&account_name=${encodeURIComponent(preferred)}&start_date=${startDate}&end_date=${endDate}`);
//       const ledgerData = await ledgerRes.json();
//       setLedger(ledgerData || { rows: [], opening_balance: 0, closing_balance: 0, account: null });
//     } catch (err) {
//       setError("Failed to load accounting data.");
//       Alert.alert("Error", "Failed to load accounting data.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [schoolId, startDate, endDate, selectedAccount]);

//   useEffect(() => {
//     if (isAllowed) loadData();
//   }, [loadData, isAllowed]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     loadData();
//   };

//   // ─── Ledger Pagination ──────────────────────────────────
//   const ledgerRows = ledger.rows || [];
//   const ledgerPageCount = Math.ceil(ledgerRows.length / LEDGER_PAGE_SIZE);
//   const pagedLedgerRows = ledgerRows.slice((ledgerPage - 1) * LEDGER_PAGE_SIZE, ledgerPage * LEDGER_PAGE_SIZE);

//   // ─── Fee Total ──────────────────────────────────────────
//   const feeTotal = (feeCollection || []).reduce((s, r) => s + Number(r.total_amount || 0), 0);

//   // ─── Download PDF ──────────────────────────────────────
//   const handleDownloadPDF = async () => {
//     try {
//       // Build a simple HTML report
//       let html = `<html><head><style>body { font-family: Arial; padding: 20px; } table { width: 100%; border-collapse: collapse; } th, td { border: 1px solid #000; padding: 6px; text-align: left; } th { background: #f0f0f0; }</style></head><body>`;
//       html += `<h1>Accounting Report</h1>`;
//       html += `<p>Period: ${fmtDate(startDate)} to ${fmtDate(endDate)}</p>`;

//       if (tab === "cash-book") {
//         html += `<h2>Cash Book</h2>`;
//         html += `<p>Opening Balance: ${fmtCurrency(cashBook.opening_balance)}</p>`;
//         html += `<p>Closing Balance: ${fmtCurrency(cashBook.closing_balance)}</p>`;
//         html += `<table><tr><th>Date</th><th>Description</th><th>Amount</th></tr>`;
//         (cashBook.rows || []).forEach((r) => {
//           html += `<tr><td>${fmtDate(r.entry_date)}</td><td>${r.description}</td><td>${fmtCurrency(r.amount)}</td></tr>`;
//         });
//         html += `</table>`;
//       } else if (tab === "ledger") {
//         html += `<h2>Ledger: ${ledger.account?.account_name || selectedAccount}</h2>`;
//         html += `<p>Opening Balance: ${fmtCurrency(ledger.opening_balance)}</p>`;
//         html += `<p>Closing Balance: ${fmtCurrency(ledger.closing_balance)}</p>`;
//         html += `<table><tr><th>Date</th><th>Particulars</th><th>Debit</th><th>Credit</th><th>Balance</th></tr>`;
//         ledgerRows.forEach((r) => {
//           html += `<tr><td>${fmtDate(r.entry_date)}</td><td>${r.particulars || "Fee collection"}</td><td>${r.debit > 0 ? fmtCurrency(r.debit) : ""}</td><td>${r.credit > 0 ? fmtCurrency(r.credit) : ""}</td><td>${fmtCurrency(r.running_balance)}</td></tr>`;
//         });
//         html += `</table>`;
//       } else {
//         html += `<h2>Reports</h2>`;
//         html += `<p>Account Summary</p>`;
//         accounts.forEach((a) => {
//           html += `<p>${a.account_name}: ${fmtCurrency(a.current_balance || 0)}</p>`;
//         });
//       }
//       html += `</body></html>`;

//       const { uri } = await Print.printToFileAsync({ html });
//       await Sharing.shareAsync(uri, {
//         mimeType: "application/pdf",
//         dialogTitle: `Accounting_Report_${startDate}_to_${endDate}`,
//       });
//     } catch (err) {
//       Alert.alert("Error", "Failed to generate PDF.");
//     }
//   };

//   // ─── Render ──────────────────────────────────────────────
//   if (!isAllowed) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <Text style={styles.accessDenied}>You do not have access to the accounting module.</Text>
//       </SafeAreaView>
//     );
//   }

//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#1B3A50" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading accounting data...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       <ScrollView
//         contentContainerStyle={styles.scrollContent}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         showsVerticalScrollIndicator={false}
//       >
//         {/* ─── Header ──────────────────────────────────────────── */}
//         <SafeAreaView style={styles.header}>
//           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={26} color="#111827" />
//           </TouchableOpacity>
//           <View style={styles.headerIcon}>
//             <Ionicons name="wallet" size={22} color="#F5D800" />
//           </View>
//           <View>
//             <Text style={styles.headerTitle}>Cash Book & Accounting</Text>
//             <Text style={styles.headerSub}>Traditional cash book and Tally-style ledger</Text>
//           </View>
//         </SafeAreaView>

//         {/* ─── Info Chips ────────────────────────────────────── */}
//         <View style={styles.chipsRow}>
//           <InfoChip label="Opening Cash" value={fmtCurrency(cashBook.opening_balance)} color="#1B3A50" />
//           <InfoChip label="Cash Receipts" value={fmtCurrency(cashBook.totals?.receipts || 0)} color="#1A4A3A" />
//           <InfoChip label="Cash Payments" value={fmtCurrency(cashBook.totals?.payments || 0)} color="#C65C12" />
//           <InfoChip label="Closing Cash" value={fmtCurrency(cashBook.closing_balance)} color="#0C1A22" />
//           <InfoChip label="Fee Collections" value={fmtCurrency(feeTotal)} color="#5B21B6" />
//         </View>

//         {/* ─── Filters ────────────────────────────────────────── */}
//         <View style={styles.filtersCard}>
//           <View style={styles.filterRow}>
//             <TouchableOpacity style={styles.filterItem} onPress={() => setShowStartPicker(true)}>
//               <Text style={styles.filterLabel}>From</Text>
//               <Text style={styles.filterValue}>{startDate}</Text>
//             </TouchableOpacity>
//             {showStartPicker && (
//               <DateTimePicker
//                 value={new Date(startDate)}
//                 mode="date"
//                 display="default"
//                 onChange={(e, date) => {
//                   setShowStartPicker(false);
//                   if (date) setStartDate(date.toISOString().slice(0, 10));
//                 }}
//               />
//             )}
//             <TouchableOpacity style={styles.filterItem} onPress={() => setShowEndPicker(true)}>
//               <Text style={styles.filterLabel}>To</Text>
//               <Text style={styles.filterValue}>{endDate}</Text>
//             </TouchableOpacity>
//             {showEndPicker && (
//               <DateTimePicker
//                 value={new Date(endDate)}
//                 mode="date"
//                 display="default"
//                 onChange={(e, date) => {
//                   setShowEndPicker(false);
//                   if (date) setEndDate(date.toISOString().slice(0, 10));
//                 }}
//               />
//             )}
//           </View>

//           <View style={styles.filterRow}>
//             <View style={styles.ledgerDropdown}>
//               <Text style={styles.filterLabel}>Ledger Account</Text>
//               <TouchableOpacity
//                 style={styles.dropdown}
//                 onPress={() => {
//                   Alert.alert(
//                     "Select Account",
//                     "",
//                     accounts.map((a) => ({
//                       text: a.account_name,
//                       onPress: () => setSelectedAccount(a.account_name),
//                     }))
//                   );
//                 }}
//               >
//                 <Text style={styles.dropdownText}>{selectedAccount || "Select"}</Text>
//                 <Ionicons name="chevron-down" size={18} color="#64748B" />
//               </TouchableOpacity>
//             </View>
//           </View>

//           <View style={styles.actionRow}>
//             <TouchableOpacity style={[styles.actionBtn, styles.refreshBtn]} onPress={loadData}>
//               <Ionicons name="refresh" size={18} color="#1B3A50" />
//               <Text style={styles.refreshBtnText}>Refresh</Text>
//             </TouchableOpacity>
//             <TouchableOpacity style={[styles.actionBtn, styles.pdfBtn]} onPress={handleDownloadPDF}>
//               <Ionicons name="download" size={18} color="#fff" />
//               <Text style={styles.pdfBtnText}>Download PDF</Text>
//             </TouchableOpacity>
//           </View>
//         </View>

//         {/* ─── Tabs ──────────────────────────────────────────── */}
//         <View style={styles.tabsRow}>
//           {["cash-book", "ledger", "reports"].map((t) => (
//             <TouchableOpacity
//               key={t}
//               style={[styles.tab, tab === t && styles.tabActive]}
//               onPress={() => setTab(t)}
//             >
//               <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
//                 {t === "cash-book" ? "Cash Book" : t === "ledger" ? "Ledger View" : "Reports"}
//               </Text>
//             </TouchableOpacity>
//           ))}
//         </View>

//         {/* ─── Content ────────────────────────────────────────── */}
//         {error && (
//           <View style={styles.errorBox}>
//             <Text style={styles.errorText}>{error}</Text>
//           </View>
//         )}

//         {tab === "cash-book" && (
//           <CashBookPanel toast={Alert} onRefresh={loadData} />
//         )}

//         {tab === "ledger" && (
//           <View style={styles.ledgerCard}>
//             <View style={styles.ledgerHeader}>
//               <Text style={styles.ledgerTitle}>{ledger.account?.account_name || selectedAccount || "Ledger"}</Text>
//               <Text style={styles.ledgerSub}>
//                 Opening Balance: {fmtCurrency(ledger.opening_balance)}
//               </Text>
//             </View>
//             <View style={styles.ledgerTable}>
//               <View style={styles.ledgerRowHeader}>
//                 <Text style={[styles.ledgerCell, styles.ledgerCellDate]}>Date</Text>
//                 <Text style={[styles.ledgerCell, styles.ledgerCellParticulars]}>Particulars</Text>
//                 <Text style={[styles.ledgerCell, styles.ledgerCellDebit]}>Debit</Text>
//                 <Text style={[styles.ledgerCell, styles.ledgerCellCredit]}>Credit</Text>
//                 <Text style={[styles.ledgerCell, styles.ledgerCellBalance]}>Balance</Text>
//               </View>
//               <View style={styles.ledgerRow}>
//                 <Text style={styles.ledgerCellDate}>{fmtDate(startDate)}</Text>
//                 <Text style={styles.ledgerCellParticulars}>Opening Balance</Text>
//                 <Text style={styles.ledgerCellDebit}>—</Text>
//                 <Text style={styles.ledgerCellCredit}>—</Text>
//                 <Text style={styles.ledgerCellBalance}>{fmtCurrency(ledger.opening_balance)}</Text>
//               </View>
//               {pagedLedgerRows.length === 0 ? (
//                 <Text style={styles.ledgerEmpty}>No ledger entries.</Text>
//               ) : (
//                 pagedLedgerRows.map((row, i) => (
//                   <View key={i} style={styles.ledgerRow}>
//                     <Text style={styles.ledgerCellDate}>{fmtDate(row.entry_date)}</Text>
//                     <Text style={styles.ledgerCellParticulars}>{row.particulars || "Fee collection"}</Text>
//                     <Text style={styles.ledgerCellDebit}>{row.debit > 0 ? fmtCurrency(row.debit) : "—"}</Text>
//                     <Text style={styles.ledgerCellCredit}>{row.credit > 0 ? fmtCurrency(row.credit) : "—"}</Text>
//                     <Text style={styles.ledgerCellBalance}>{fmtCurrency(row.running_balance)}</Text>
//                   </View>
//                 ))
//               )}
//               <View style={[styles.ledgerRow, styles.ledgerRowTotal]}>
//                 <Text style={[styles.ledgerCell, styles.ledgerCellParticulars, { fontWeight: "bold" }]}>Closing Balance</Text>
//                 <Text style={styles.ledgerCellDebit} />
//                 <Text style={styles.ledgerCellCredit} />
//                 <Text style={[styles.ledgerCellBalance, { fontWeight: "bold" }]}>{fmtCurrency(ledger.closing_balance)}</Text>
//               </View>
//             </View>
//             {ledgerPageCount > 1 && (
//               <View style={styles.pagination}>
//                 <TouchableOpacity
//                   style={[styles.pageBtn, ledgerPage === 1 && styles.pageBtnDisabled]}
//                   onPress={() => setLedgerPage(ledgerPage - 1)}
//                   disabled={ledgerPage === 1}
//                 >
//                   <Ionicons name="chevron-back" size={20} color={ledgerPage === 1 ? "#CBD5E1" : "#0C1A22"} />
//                 </TouchableOpacity>
//                 <Text style={styles.pageText}>{ledgerPage} / {ledgerPageCount}</Text>
//                 <TouchableOpacity
//                   style={[styles.pageBtn, ledgerPage === ledgerPageCount && styles.pageBtnDisabled]}
//                   onPress={() => setLedgerPage(ledgerPage + 1)}
//                   disabled={ledgerPage === ledgerPageCount}
//                 >
//                   <Ionicons name="chevron-forward" size={20} color={ledgerPage === ledgerPageCount ? "#CBD5E1" : "#0C1A22"} />
//                 </TouchableOpacity>
//               </View>
//             )}
//           </View>
//         )}

//         {tab === "reports" && (
//           <View style={styles.reportsCard}>
//             <Text style={styles.reportsTitle}>Account Summary</Text>
//             <View style={styles.accountSummaryGrid}>
//               {accounts
//                 .filter((a) => a.account_name !== "Cash Account")
//                 .map((acct) => (
//                   <View key={acct.account_name} style={styles.accountItem}>
//                     <Text style={styles.accountName}>{acct.account_name}</Text>
//                     <Text style={styles.accountBalance}>{fmtCurrency(Math.abs(acct.current_balance || 0))}</Text>
//                   </View>
//                 ))}
//             </View>
//           </View>
//         )}
//       </ScrollView>
//     </View>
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
//   },
//   accessDenied: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#C0381A",
//     textAlign: "center",
//     paddingHorizontal: 20,
//   },
//   scrollContent: {
//     padding: 0,
//     paddingHorizontal:20,
//     paddingBottom: 40,
//   },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 16,
//     backgroundColor:"#F9F7F0"
//   },
//   backButton: {
//     marginRight: 12,
//   },
//   headerIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 10,
//     backgroundColor: "#0C1A22",
//     justifyContent: "center",
//     alignItems: "center",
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
//   chipsRow: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 8,
//     marginBottom: 16,
//   },
//   infoChip: {
//     flex: 1,
//     minWidth: 90,
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: "rgba(91,184,212,0.18)",
//     backgroundColor: "rgba(255,255,255,0.72)",
//   },
//   infoChipLabel: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#64748B",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   infoChipValue: {
//     fontSize: 14,
//     fontWeight: "800",
//     marginTop: 2,
//   },
//   filtersCard: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 14,
//     marginBottom: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   filterRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 12,
//     marginBottom: 10,
//   },
//   filterItem: {
//     flex: 1,
//   },
//   filterLabel: {
//     fontSize: 12,
//     fontWeight: "600",
//     color: "#475569",
//     marginBottom: 2,
//   },
//   filterValue: {
//     fontSize: 14,
//     color: "#0C1A22",
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 6,
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     backgroundColor: "#fff",
//   },
//   ledgerDropdown: {
//     flex: 1,
//   },
//   dropdown: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 6,
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     backgroundColor: "#fff",
//   },
//   dropdownText: {
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   actionRow: {
//     flexDirection: "row",
//     gap: 10,
//   },
//   actionBtn: {
//     flex: 1,
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     paddingVertical: 8,
//     borderRadius: 8,
//     gap: 4,
//   },
//   refreshBtn: {
//     backgroundColor: "#F1F5F9",
//     borderWidth: 1,
//     borderColor: "#1B3A50",
//   },
//   refreshBtnText: {
//     color: "#1B3A50",
//     fontWeight: "600",
//     fontSize: 13,
//   },
//   pdfBtn: {
//     backgroundColor: "#1B3A50",
//   },
//   pdfBtnText: {
//     color: "#fff",
//     fontWeight: "600",
//     fontSize: 13,
//   },
//   tabsRow: {
//     flexDirection: "row",
//     backgroundColor: "#fff",
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     marginBottom: 16,
//     overflow: "hidden",
//   },
//   tab: {
//     flex: 1,
//     paddingVertical: 10,
//     alignItems: "center",
//     borderBottomWidth: 2,
//     borderBottomColor: "transparent",
//   },
//   tabActive: {
//     borderBottomColor: "#1B3A50",
//   },
//   tabText: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#64748B",
//   },
//   tabTextActive: {
//     color: "#1B3A50",
//   },
//   errorBox: {
//     backgroundColor: "#FEF2F2",
//     padding: 10,
//     borderRadius: 8,
//     marginBottom: 12,
//   },
//   errorText: {
//     color: "#C0381A",
//     fontSize: 14,
//   },

//   // CashBook Panel
//   cashBookPanel: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     overflow: "hidden",
//     marginBottom: 16,
//   },
//   subTabRow: {
//     flexDirection: "row",
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   subTab: {
//     flex: 1,
//     paddingVertical: 10,
//     alignItems: "center",
//     borderBottomWidth: 3,
//     borderBottomColor: "transparent",
//   },
//   subTabActiveIncome: {
//     borderBottomColor: "#1A4A3A",
//     backgroundColor: "rgba(26,74,58,0.06)",
//   },
//   subTabActiveExpense: {
//     borderBottomColor: "#C0381A",
//     backgroundColor: "rgba(192,56,26,0.06)",
//   },
//   subTabText: {
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#64748B",
//   },
//   subTabTextActiveIncome: { color: "#1A4A3A" },
//   subTabTextActiveExpense: { color: "#C0381A" },
//   summaryRow: {
//     flexDirection: "row",
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     gap: 12,
//   },
//   summaryBox: {
//     flex: 1,
//     borderWidth: 1,
//     borderRadius: 8,
//     paddingVertical: 8,
//     paddingHorizontal: 10,
//     backgroundColor: "#F8FAFC",
//   },
//   summaryLabel: {
//     fontSize: 11,
//     fontWeight: "600",
//     color: "#64748B",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   summaryValue: {
//     fontSize: 16,
//     fontWeight: "800",
//   },
//   addEntryBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     backgroundColor: "#1B3A50",
//     marginHorizontal: 12,
//     marginVertical: 6,
//     paddingVertical: 8,
//     borderRadius: 8,
//     gap: 6,
//   },
//   addEntryBtnText: {
//     color: "#fff",
//     fontWeight: "600",
//     fontSize: 14,
//   },
//   entryList: {
//     paddingHorizontal: 8,
//   },
//   entryRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 6,
//     borderBottomWidth: 1,
//     borderBottomColor: "#F1F5F9",
//     gap: 4,
//   },
//   entryDate: {
//     width: 70,
//     fontSize: 12,
//     color: "#0C1A22",
//   },
//   entryDesc: {
//     flex: 1,
//     fontSize: 13,
//     color: "#0C1A22",
//   },
//   entryCategory: {
//     width: 60,
//     fontSize: 12,
//     color: "#64748B",
//   },
//   entryMode: {
//     width: 50,
//     fontSize: 12,
//     color: "#64748B",
//   },
//   entryRef: {
//     width: 50,
//     fontSize: 12,
//     color: "#64748B",
//   },
//   entryAmount: {
//     width: 70,
//     fontSize: 13,
//     fontWeight: "700",
//     textAlign: "right",
//   },
//   entryActions: {
//     flexDirection: "row",
//     gap: 8,
//     width: 50,
//     justifyContent: "center",
//   },
//   emptyText: {
//     textAlign: "center",
//     color: "#94A3B8",
//     paddingVertical: 20,
//   },

//   // Modal
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 16,
//   },
//   modalContent: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 20,
//     width: width - 32,
//     maxHeight: "90%",
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//     textAlign: "center",
//     marginBottom: 16,
//   },
//   field: {
//     marginBottom: 12,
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
//     paddingVertical: 8,
//     fontSize: 14,
//     backgroundColor: "#fff",
//     color: "#0C1A22",
//   },
//   dateButton: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 8,
//     backgroundColor: "#fff",
//   },
//   dateText: {
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   dropdownWrapper: {
//     position: "relative",
//   },
//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 10,
//     marginTop: 8,
//   },
//   modalButton: {
//     paddingHorizontal: 18,
//     paddingVertical: 10,
//     borderRadius: 8,
//     minWidth: 80,
//     alignItems: "center",
//   },
//   cancelButton: {
//     backgroundColor: "#F1F5F9",
//   },
//   cancelButtonText: {
//     color: "#475569",
//     fontWeight: "600",
//   },
//   saveButton: {
//     backgroundColor: "#1B3A50",
//   },
//   saveButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },

//   // Pagination
//   pagination: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     gap: 16,
//     paddingVertical: 12,
//   },
//   pageBtn: {
//     width: 32,
//     height: 32,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   pageBtnDisabled: {
//     borderColor: "#F1F5F9",
//   },
//   pageText: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },

//   // Ledger
//   ledgerCard: {
//     backgroundColor: "#2B1B14",
//     borderRadius: 12,
//     overflow: "hidden",
//     marginBottom: 16,
//   },
//   ledgerHeader: {
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: "#2B1B14",
//     borderBottomWidth: 1,
//     borderBottomColor: "rgba(253,231,179,0.18)",
//   },
//   ledgerTitle: {
//     fontSize: 18,
//     fontWeight: "800",
//     color: "#FDE7B3",
//   },
//   ledgerSub: {
//     fontSize: 13,
//     color: "rgba(253,231,179,0.8)",
//     marginTop: 2,
//   },
//   ledgerTable: {
//     backgroundColor: "#FFF7EF",
//     paddingHorizontal: 8,
//   },
//   ledgerRowHeader: {
//     flexDirection: "row",
//     backgroundColor: "#F2B179",
//     paddingVertical: 6,
//     paddingHorizontal: 6,
//   },
//   ledgerRow: {
//     flexDirection: "row",
//     paddingVertical: 5,
//     paddingHorizontal: 6,
//     borderBottomWidth: 1,
//     borderBottomColor: "rgba(74,42,18,0.4)",
//   },
//   ledgerRowTotal: {
//     borderTopWidth: 2,
//     borderTopColor: "#000",
//     backgroundColor: "#F2B179",
//   },
//   ledgerCell: {
//     fontSize: 12,
//     color: "#4A2A12",
//     textAlign: "center",
//   },
//   ledgerCellDate: { width: 70, textAlign: "center" },
//   ledgerCellParticulars: { flex: 1, textAlign: "left" },
//   ledgerCellDebit: { width: 70, textAlign: "right" },
//   ledgerCellCredit: { width: 70, textAlign: "right" },
//   ledgerCellBalance: { width: 80, textAlign: "right", fontWeight: "bold" },
//   ledgerEmpty: {
//     textAlign: "center",
//     color: "#64748B",
//     paddingVertical: 20,
//   },

//   // Reports
//   reportsCard: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     marginBottom: 16,
//   },
//   reportsTitle: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 12,
//   },
//   accountSummaryGrid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 10,
//   },
//   accountItem: {
//     flex: 1,
//     minWidth: 120,
//     padding: 12,
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: "rgba(91,184,212,0.15)",
//     backgroundColor: "rgba(255,255,255,0.8)",
//   },
//   accountName: {
//     fontSize: 12,
//     fontWeight: "700",
//     color: "#64748B",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   accountBalance: {
//     fontSize: 16,
//     fontWeight: "800",
//     color: "#1A4A3A",
//     marginTop: 4,
//   },
// });


// ==========


// // screens/CashBookAccountingScreen.js
// import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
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
//   RefreshControl,
//   Dimensions,
//   FlatList,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import DateTimePicker from "@react-native-community/datetimepicker";
// import * as Print from "expo-print";
// import * as Sharing from "expo-sharing";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { API_URL } from "@env";

// const { width } = Dimensions.get("window");

// // ─── Helpers ──────────────────────────────────────────────
// const fmtCurrency = (v) =>
//   `₹${Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

// const fmtDate = (v) =>
//   v ? new Date(v).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";

// const getStartOfMonth = () => {
//   const d = new Date();
//   return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
// };

// const getToday = () => new Date().toISOString().slice(0, 10);

// // ─── InfoChip ──────────────────────────────────────────────
// const InfoChip = ({ label, value, color = "#1B3A50" }) => (
//   <View style={styles.infoChip}>
//     <Text style={styles.infoChipLabel}>{label}</Text>
//     <Text style={[styles.infoChipValue, { color }]}>{value}</Text>
//   </View>
// );

// // ─── CashBook Panel (unchanged, but we keep it for completeness) ──
// const CashBookPanel = ({ toast, onRefresh }) => {
//   // ... (keep the existing CashBookPanel implementation)
//   // We'll keep it as-is from the previous code, it's already working.
//   // For brevity, I'm not repeating the entire component here, but you should include it.
//   // (It contains sub-tabs, add/edit modal, list, pagination)
// };

// // ─── Main Component ──────────────────────────────────────
// export default function CashBookAccountingScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || 1;
//   // For demo – replace with real AuthContext
//   const [userRole, setUserRole] = useState("ADMIN");
//   const isAllowed = ["ADMIN", "ACCOUNTANT"].includes(userRole);

//   // ─── State ──────────────────────────────────────────────
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [error, setError] = useState("");

//   const [startDate, setStartDate] = useState(getStartOfMonth());
//   const [endDate, setEndDate] = useState(getToday());
//   const [showStartPicker, setShowStartPicker] = useState(false);
//   const [showEndPicker, setShowEndPicker] = useState(false);

//   const [accounts, setAccounts] = useState([]);
//   const [selectedAccount, setSelectedAccount] = useState("");

//   const [tab, setTab] = useState("cash-book");

//   const [cashBook, setCashBook] = useState({
//     rows: [],
//     totals: { receipts: 0, payments: 0 },
//     opening_balance: 0,
//     closing_balance: 0,
//   });
//   const [ledger, setLedger] = useState({
//     rows: [],
//     opening_balance: 0,
//     closing_balance: 0,
//     account: null,
//   });
//   const [feeCollection, setFeeCollection] = useState([]);
//   const [receiptRegister, setReceiptRegister] = useState([]);

//   const [ledgerPage, setLedgerPage] = useState(1);
//   const LEDGER_PAGE_SIZE = 10;

//   // ─── Data Fetching ──────────────────────────────────────
//   const loadData = useCallback(async () => {
//     setLoading(true);
//     setError("");
//     try {
//       const schoolParam = `school_id=${schoolId}`;
//       const [accountsRes, cashRes, feeRes, receiptRes] = await Promise.all([
//         fetch(`${API_URL}/accounting/accounts?${schoolParam}`),
//         fetch(`${API_URL}/accounting/cash-book?${schoolParam}&start_date=${startDate}&end_date=${endDate}`),
//         fetch(`${API_URL}/accounting/fee-collection?${schoolParam}&start_date=${startDate}&end_date=${endDate}`),
//         fetch(`${API_URL}/accounting/receipt-register?${schoolParam}&start_date=${startDate}&end_date=${endDate}`),
//       ]);
//       const accountsData = await accountsRes.json();
//       const cashData = await cashRes.json();
//       const feeData = await feeRes.json();
//       const receiptData = await receiptRes.json();

//       const nextAccounts = Array.isArray(accountsData) ? accountsData : [];
//       setAccounts(nextAccounts);
//       const preferred =
//         selectedAccount ||
//         nextAccounts.find((a) => a.account_name !== "Cash Account")?.account_name ||
//         nextAccounts[0]?.account_name ||
//         "Cash Account";
//       setSelectedAccount(preferred);

//       setCashBook(
//         cashData || {
//           rows: [],
//           totals: { receipts: 0, payments: 0 },
//           opening_balance: 0,
//           closing_balance: 0,
//         }
//       );
//       setFeeCollection(Array.isArray(feeData) ? feeData : []);
//       setReceiptRegister(Array.isArray(receiptData) ? receiptData : []);

//       // Ledger
//       const ledgerRes = await fetch(
//         `${API_URL}/accounting/ledger?${schoolParam}&account_name=${encodeURIComponent(
//           preferred
//         )}&start_date=${startDate}&end_date=${endDate}`
//       );
//       const ledgerData = await ledgerRes.json();
//       setLedger(ledgerData || { rows: [], opening_balance: 0, closing_balance: 0, account: null });
//     } catch (err) {
//       setError("Failed to load accounting data.");
//       Alert.alert("Error", "Failed to load accounting data.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [schoolId, startDate, endDate, selectedAccount]);

//   useEffect(() => {
//     if (isAllowed) loadData();
//   }, [loadData, isAllowed]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     loadData();
//   };

//   // ─── Ledger Pagination ──────────────────────────────────
//   const ledgerRows = ledger.rows || [];
//   const ledgerPageCount = Math.ceil(ledgerRows.length / LEDGER_PAGE_SIZE);
//   const pagedLedgerRows = ledgerRows.slice(
//     (ledgerPage - 1) * LEDGER_PAGE_SIZE,
//     ledgerPage * LEDGER_PAGE_SIZE
//   );

//   // ─── Fee Total ──────────────────────────────────────────
//   const feeTotal = (feeCollection || []).reduce((s, r) => s + Number(r.total_amount || 0), 0);

//   // ─── PDF Generation (matches the web version) ──────────
//   const generatePDFHTML = () => {
//     const title = tab === "cash-book" ? "Cash Book" : tab === "ledger" ? "Ledger View" : "Reports";
//     const period = `${fmtDate(startDate)} to ${fmtDate(endDate)}`;
//     let rowsHtml = "";

//     if (tab === "cash-book") {
//       const cashRows = cashBook.rows || [];
//       rowsHtml = `
//         <tr>
//           <td colspan="2" style="font-weight:bold;">Opening Balance</td>
//           <td>—</td>
//           <td>—</td>
//           <td style="font-weight:bold;">${fmtCurrency(cashBook.opening_balance)}</td>
//         </tr>
//       `;
//       cashRows.forEach((r) => {
//         rowsHtml += `
//           <tr>
//             <td>${fmtDate(r.entry_date)}</td>
//             <td>${r.description || "—"}</td>
//             <td>${r.amount > 0 ? fmtCurrency(r.amount) : "—"}</td>
//             <td>${r.amount < 0 ? fmtCurrency(-r.amount) : "—"}</td>
//             <td>${fmtCurrency(r.running_balance || 0)}</td>
//           </tr>
//         `;
//       });
//       rowsHtml += `
//         <tr style="font-weight:bold;">
//           <td colspan="4" style="text-align:right;">Closing Balance</td>
//           <td>${fmtCurrency(cashBook.closing_balance)}</td>
//         </tr>
//       `;
//     } else if (tab === "ledger") {
//       const lRows = ledgerRows;
//       rowsHtml = `
//         <tr>
//           <td>${fmtDate(startDate)}</td>
//           <td>Opening Balance</td>
//           <td>—</td>
//           <td>—</td>
//           <td style="font-weight:bold;">${fmtCurrency(ledger.opening_balance)}</td>
//         </tr>
//       `;
//       lRows.forEach((r) => {
//         rowsHtml += `
//           <tr>
//             <td>${fmtDate(r.entry_date)}</td>
//             <td>${r.particulars || "Fee collection"}</td>
//             <td>${r.debit > 0 ? fmtCurrency(r.debit) : "—"}</td>
//             <td>${r.credit > 0 ? fmtCurrency(r.credit) : "—"}</td>
//             <td>${fmtCurrency(r.running_balance)}</td>
//           </tr>
//         `;
//       });
//       rowsHtml += `
//         <tr style="font-weight:bold;">
//           <td colspan="4" style="text-align:right;">Closing Balance</td>
//           <td>${fmtCurrency(ledger.closing_balance)}</td>
//         </tr>
//       `;
//     } else {
//       // Reports
//       rowsHtml = accounts
//         .filter((a) => a.account_name !== "Cash Account")
//         .map(
//           (a) => `
//             <tr>
//               <td>${a.account_name}</td>
//               <td colspan="2">${fmtCurrency(Math.abs(a.current_balance || 0))}</td>
//             </tr>
//           `
//         )
//         .join("");
//     }

//     return `
//       <html>
//         <head>
//           <style>
//             body { font-family: 'Inter', Arial, sans-serif; padding: 20px; background: #fff; }
//             h1 { font-size: 20px; color: #0C1A22; margin-bottom: 4px; }
//             .subtitle { font-size: 14px; color: #64748B; margin-bottom: 16px; }
//             table { width: 100%; border-collapse: collapse; font-size: 12px; }
//             th, td { border: 1px solid #000; padding: 4px 6px; text-align: center; }
//             th { background: #f0f0f0; font-weight: 700; }
//             .text-left { text-align: left; }
//             .text-right { text-align: right; }
//             .bold { font-weight: 700; }
//             .footer { margin-top: 20px; font-size: 12px; color: #94A3B8; text-align: center; }
//           </style>
//         </head>
//         <body>
//           <h1>${title}</h1>
//           <div class="subtitle">Period: ${period}</div>
//           <table>
//             <thead>
//               <tr>
//                 ${tab === "cash-book" ? "<th>Date</th><th>Description</th><th>Debit</th><th>Credit</th><th>Balance</th>" : ""}
//                 ${tab === "ledger" ? "<th>Date</th><th>Particulars</th><th>Debit</th><th>Credit</th><th>Balance</th>" : ""}
//                 ${tab === "reports" ? "<th>Account</th><th colspan='2'>Balance</th>" : ""}
//               </tr>
//             </thead>
//             <tbody>
//               ${rowsHtml}
//             </tbody>
//           </table>
//           <div class="footer">Generated on ${new Date().toLocaleString("en-IN")}</div>
//         </body>
//       </html>
//     `;
//   };

//   const handleDownloadPDF = async () => {
//     try {
//       const html = generatePDFHTML();
//       const { uri } = await Print.printToFileAsync({ html });
//       await Sharing.shareAsync(uri, {
//         mimeType: "application/pdf",
//         dialogTitle: `Accounting_${tab}_${startDate}_to_${endDate}`,
//       });
//     } catch (err) {
//       Alert.alert("Error", "Failed to generate PDF.");
//     }
//   };

//   // ─── Account Dropdown (using Alert for simplicity) ────
//   const showAccountPicker = () => {
//     Alert.alert(
//       "Select Ledger Account",
//       "",
//       accounts.map((a) => ({
//         text: a.account_name,
//         onPress: () => setSelectedAccount(a.account_name),
//       }))
//     );
//   };

//   // ─── Render ──────────────────────────────────────────────
//   if (!isAllowed) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <Text style={styles.accessDenied}>You do not have access to the accounting module.</Text>
//       </SafeAreaView>
//     );
//   }

//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#1B3A50" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading accounting data...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       <ScrollView
//         contentContainerStyle={styles.scrollContent}
//         refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//         showsVerticalScrollIndicator={false}
//       >
//         {/* ─── Header ──────────────────────────────────────────── */}
//         <SafeAreaView style={styles.header}>
//           <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//             <Ionicons name="arrow-back" size={26} color="#111827" />
//           </TouchableOpacity>
//           <View style={styles.headerIcon}>
//             <Ionicons name="wallet" size={22} color="#F5D800" />
//           </View>
//           <View>
//             <Text style={styles.headerTitle}>Cash Book & Accounting</Text>
//             <Text style={styles.headerSub}>Traditional cash book and Tally-style ledger</Text>
//           </View>
//         </SafeAreaView>

//         {/* ─── Info Chips ────────────────────────────────────── */}
//         <View style={styles.chipsRow}>
//           <InfoChip label="Opening Cash" value={fmtCurrency(cashBook.opening_balance)} color="#1B3A50" />
//           <InfoChip label="Cash Receipts" value={fmtCurrency(cashBook.totals?.receipts || 0)} color="#1A4A3A" />
//           <InfoChip label="Cash Payments" value={fmtCurrency(cashBook.totals?.payments || 0)} color="#C65C12" />
//           <InfoChip label="Closing Cash" value={fmtCurrency(cashBook.closing_balance)} color="#0C1A22" />
//           <InfoChip label="Fee Collections" value={fmtCurrency(feeTotal)} color="#5B21B6" />
//         </View>

//         {/* ─── Filters ────────────────────────────────────────── */}
//         <View style={styles.filtersCard}>
//           <View style={styles.filterRow}>
//             <TouchableOpacity style={styles.filterItem} onPress={() => setShowStartPicker(true)}>
//               <Text style={styles.filterLabel}>From</Text>
//               <Text style={styles.filterValue}>{startDate}</Text>
//             </TouchableOpacity>
//             {showStartPicker && (
//               <DateTimePicker
//                 value={new Date(startDate)}
//                 mode="date"
//                 display="default"
//                 onChange={(e, date) => {
//                   setShowStartPicker(false);
//                   if (date) setStartDate(date.toISOString().slice(0, 10));
//                 }}
//               />
//             )}
//             <TouchableOpacity style={styles.filterItem} onPress={() => setShowEndPicker(true)}>
//               <Text style={styles.filterLabel}>To</Text>
//               <Text style={styles.filterValue}>{endDate}</Text>
//             </TouchableOpacity>
//             {showEndPicker && (
//               <DateTimePicker
//                 value={new Date(endDate)}
//                 mode="date"
//                 display="default"
//                 onChange={(e, date) => {
//                   setShowEndPicker(false);
//                   if (date) setEndDate(date.toISOString().slice(0, 10));
//                 }}
//               />
//             )}
//           </View>

//           <View style={styles.filterRow}>
//             <View style={styles.ledgerDropdown}>
//               <Text style={styles.filterLabel}>Ledger Account</Text>
//               <TouchableOpacity style={styles.dropdown} onPress={showAccountPicker}>
//                 <Text style={styles.dropdownText}>{selectedAccount || "Select"}</Text>
//                 <Ionicons name="chevron-down" size={18} color="#64748B" />
//               </TouchableOpacity>
//             </View>
//           </View>

//           <View style={styles.actionRow}>
//             <TouchableOpacity style={[styles.actionBtn, styles.refreshBtn]} onPress={loadData}>
//               <Ionicons name="refresh" size={18} color="#1B3A50" />
//               <Text style={styles.refreshBtnText}>Refresh</Text>
//             </TouchableOpacity>
//             <TouchableOpacity style={[styles.actionBtn, styles.pdfBtn]} onPress={handleDownloadPDF}>
//               <Ionicons name="download" size={18} color="#fff" />
//               <Text style={styles.pdfBtnText}>Download PDF</Text>
//             </TouchableOpacity>
//           </View>
//         </View>

//         {/* ─── Tabs ──────────────────────────────────────────── */}
//         <View style={styles.tabsRow}>
//           {["cash-book", "ledger", "reports"].map((t) => (
//             <TouchableOpacity
//               key={t}
//               style={[styles.tab, tab === t && styles.tabActive]}
//               onPress={() => setTab(t)}
//             >
//               <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
//                 {t === "cash-book" ? "Cash Book" : t === "ledger" ? "Ledger View" : "Reports"}
//               </Text>
//             </TouchableOpacity>
//           ))}
//         </View>

//         {/* ─── Error ──────────────────────────────────────────── */}
//         {error && (
//           <View style={styles.errorBox}>
//             <Text style={styles.errorText}>{error}</Text>
//           </View>
//         )}

//         {/* ─── Content ────────────────────────────────────────── */}
//         {tab === "cash-book" && (
//           // We need to include the CashBookPanel component here.
//           // Since it's lengthy, we assume it's defined in the same file.
//           // For brevity, I'll show a placeholder comment.
//           <CashBookPanel toast={Alert} onRefresh={loadData} />
//         )}

//         {tab === "ledger" && (
//           <View style={styles.ledgerCard}>
//             <View style={styles.ledgerHeader}>
//               <Text style={styles.ledgerTitle}>{ledger.account?.account_name || selectedAccount || "Ledger"}</Text>
//               <Text style={styles.ledgerSub}>
//                 Opening Balance: {fmtCurrency(ledger.opening_balance)}
//               </Text>
//             </View>
//             <View style={styles.ledgerTable}>
//               <View style={styles.ledgerRowHeader}>
//                 <Text style={[styles.ledgerCell, styles.ledgerCellDate]}>Date</Text>
//                 <Text style={[styles.ledgerCell, styles.ledgerCellParticulars]}>Particulars</Text>
//                 <Text style={[styles.ledgerCell, styles.ledgerCellDebit]}>Debit</Text>
//                 <Text style={[styles.ledgerCell, styles.ledgerCellCredit]}>Credit</Text>
//                 <Text style={[styles.ledgerCell, styles.ledgerCellBalance]}>Balance</Text>
//               </View>
//               <View style={styles.ledgerRow}>
//                 <Text style={styles.ledgerCellDate}>{fmtDate(startDate)}</Text>
//                 <Text style={styles.ledgerCellParticulars}>Opening Balance</Text>
//                 <Text style={styles.ledgerCellDebit}>—</Text>
//                 <Text style={styles.ledgerCellCredit}>—</Text>
//                 <Text style={styles.ledgerCellBalance}>{fmtCurrency(ledger.opening_balance)}</Text>
//               </View>
//               {pagedLedgerRows.length === 0 ? (
//                 <Text style={styles.ledgerEmpty}>No ledger entries.</Text>
//               ) : (
//                 pagedLedgerRows.map((row, i) => (
//                   <View key={i} style={styles.ledgerRow}>
//                     <Text style={styles.ledgerCellDate}>{fmtDate(row.entry_date)}</Text>
//                     <Text style={styles.ledgerCellParticulars}>{row.particulars || "Fee collection"}</Text>
//                     <Text style={styles.ledgerCellDebit}>{row.debit > 0 ? fmtCurrency(row.debit) : "—"}</Text>
//                     <Text style={styles.ledgerCellCredit}>{row.credit > 0 ? fmtCurrency(row.credit) : "—"}</Text>
//                     <Text style={styles.ledgerCellBalance}>{fmtCurrency(row.running_balance)}</Text>
//                   </View>
//                 ))
//               )}
//               <View style={[styles.ledgerRow, styles.ledgerRowTotal]}>
//                 <Text style={[styles.ledgerCell, styles.ledgerCellParticulars, { fontWeight: "bold" }]}>Closing Balance</Text>
//                 <Text style={styles.ledgerCellDebit} />
//                 <Text style={styles.ledgerCellCredit} />
//                 <Text style={[styles.ledgerCellBalance, { fontWeight: "bold" }]}>{fmtCurrency(ledger.closing_balance)}</Text>
//               </View>
//             </View>
//             {ledgerPageCount > 1 && (
//               <View style={styles.pagination}>
//                 <TouchableOpacity
//                   style={[styles.pageBtn, ledgerPage === 1 && styles.pageBtnDisabled]}
//                   onPress={() => setLedgerPage(ledgerPage - 1)}
//                   disabled={ledgerPage === 1}
//                 >
//                   <Ionicons name="chevron-back" size={20} color={ledgerPage === 1 ? "#CBD5E1" : "#0C1A22"} />
//                 </TouchableOpacity>
//                 <Text style={styles.pageText}>{ledgerPage} / {ledgerPageCount}</Text>
//                 <TouchableOpacity
//                   style={[styles.pageBtn, ledgerPage === ledgerPageCount && styles.pageBtnDisabled]}
//                   onPress={() => setLedgerPage(ledgerPage + 1)}
//                   disabled={ledgerPage === ledgerPageCount}
//                 >
//                   <Ionicons name="chevron-forward" size={20} color={ledgerPage === ledgerPageCount ? "#CBD5E1" : "#0C1A22"} />
//                 </TouchableOpacity>
//               </View>
//             )}
//           </View>
//         )}

//         {tab === "reports" && (
//           <View style={styles.reportsCard}>
//             <Text style={styles.reportsTitle}>Account Summary</Text>
//             <View style={styles.accountSummaryGrid}>
//               {accounts
//                 .filter((a) => a.account_name !== "Cash Account")
//                 .map((acct) => (
//                   <View key={acct.account_name} style={styles.accountItem}>
//                     <Text style={styles.accountName}>{acct.account_name}</Text>
//                     <Text style={styles.accountBalance}>{fmtCurrency(Math.abs(acct.current_balance || 0))}</Text>
//                   </View>
//                 ))}
//             </View>
//           </View>
//         )}
//       </ScrollView>
//     </View>
//   );
// }

// // ─── Styles ──────────────────────────────────────────────
// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#f4f7fb" },
//   center: { flex: 1, justifyContent: "center", alignItems: "center" },
//   accessDenied: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#C0381A",
//     textAlign: "center",
//     paddingHorizontal: 20,
//   },
//   scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     marginBottom: 16,
//     backgroundColor: "#F9F7F0",
//     paddingTop: 12,
//   },
//   backButton: { marginRight: 12 },
//   headerIcon: {
//     width: 40,
//     height: 40,
//     borderRadius: 10,
//     backgroundColor: "#0C1A22",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 12,
//   },
//   headerTitle: { fontSize: 20, fontWeight: "700", color: "#0C1A22" },
//   headerSub: { fontSize: 13, color: "#64748B", marginTop: 2 },
//   chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
//   infoChip: {
//     flex: 1,
//     minWidth: 90,
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: "rgba(91,184,212,0.18)",
//     backgroundColor: "rgba(255,255,255,0.72)",
//   },
//   infoChipLabel: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#64748B",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//   },
//   infoChipValue: { fontSize: 14, fontWeight: "800", marginTop: 2 },
//   filtersCard: {
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 14,
//     marginBottom: 16,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//   },
//   filterRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 10 },
//   filterItem: { flex: 1 },
//   filterLabel: { fontSize: 12, fontWeight: "600", color: "#475569", marginBottom: 2 },
//   filterValue: {
//     fontSize: 14,
//     color: "#0C1A22",
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 6,
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     backgroundColor: "#fff",
//   },
//   ledgerDropdown: { flex: 1 },
//   dropdown: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 6,
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     backgroundColor: "#fff",
//   },
//   dropdownText: { fontSize: 14, color: "#0C1A22" },
//   actionRow: { flexDirection: "row", gap: 10 },
//   actionBtn: {
//     flex: 1,
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     paddingVertical: 8,
//     borderRadius: 8,
//     gap: 4,
//   },
//   refreshBtn: { backgroundColor: "#F1F5F9", borderWidth: 1, borderColor: "#1B3A50" },
//   refreshBtnText: { color: "#1B3A50", fontWeight: "600", fontSize: 13 },
//   pdfBtn: { backgroundColor: "#1B3A50" },
//   pdfBtnText: { color: "#fff", fontWeight: "600", fontSize: 13 },
//   tabsRow: {
//     flexDirection: "row",
//     backgroundColor: "#fff",
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     marginBottom: 16,
//     overflow: "hidden",
//   },
//   tab: { flex: 1, paddingVertical: 10, alignItems: "center", borderBottomWidth: 2, borderBottomColor: "transparent" },
//   tabActive: { borderBottomColor: "#1B3A50" },
//   tabText: { fontSize: 14, fontWeight: "600", color: "#64748B" },
//   tabTextActive: { color: "#1B3A50" },
//   errorBox: { backgroundColor: "#FEF2F2", padding: 10, borderRadius: 8, marginBottom: 12 },
//   errorText: { color: "#C0381A", fontSize: 14 },

//   // Ledger
//   ledgerCard: { backgroundColor: "#2B1B14", borderRadius: 12, overflow: "hidden", marginBottom: 16 },
//   ledgerHeader: {
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: "#2B1B14",
//     borderBottomWidth: 1,
//     borderBottomColor: "rgba(253,231,179,0.18)",
//   },
//   ledgerTitle: { fontSize: 18, fontWeight: "800", color: "#FDE7B3" },
//   ledgerSub: { fontSize: 13, color: "rgba(253,231,179,0.8)", marginTop: 2 },
//   ledgerTable: { backgroundColor: "#FFF7EF", paddingHorizontal: 8 },
//   ledgerRowHeader: {
//     flexDirection: "row",
//     backgroundColor: "#F2B179",
//     paddingVertical: 6,
//     paddingHorizontal: 6,
//   },
//   ledgerRow: {
//     flexDirection: "row",
//     paddingVertical: 5,
//     paddingHorizontal: 6,
//     borderBottomWidth: 1,
//     borderBottomColor: "rgba(74,42,18,0.4)",
//   },
//   ledgerRowTotal: { borderTopWidth: 2, borderTopColor: "#000", backgroundColor: "#F2B179" },
//   ledgerCell: { fontSize: 12, color: "#4A2A12", textAlign: "center" },
//   ledgerCellDate: { width: 70, textAlign: "center" },
//   ledgerCellParticulars: { flex: 1, textAlign: "left" },
//   ledgerCellDebit: { width: 70, textAlign: "right" },
//   ledgerCellCredit: { width: 70, textAlign: "right" },
//   ledgerCellBalance: { width: 80, textAlign: "right", fontWeight: "bold" },
//   ledgerEmpty: { textAlign: "center", color: "#64748B", paddingVertical: 20 },

//   // Reports
//   reportsCard: { backgroundColor: "#fff", borderRadius: 12, padding: 16, borderWidth: 1, borderColor: "#E2E8F0", marginBottom: 16 },
//   reportsTitle: { fontSize: 16, fontWeight: "700", color: "#0C1A22", marginBottom: 12 },
//   accountSummaryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
//   accountItem: {
//     flex: 1,
//     minWidth: 120,
//     padding: 12,
//     borderRadius: 10,
//     borderWidth: 1,
//     borderColor: "rgba(91,184,212,0.15)",
//     backgroundColor: "rgba(255,255,255,0.8)",
//   },
//   accountName: { fontSize: 12, fontWeight: "700", color: "#64748B", textTransform: "uppercase", letterSpacing: 0.5 },
//   accountBalance: { fontSize: 16, fontWeight: "800", color: "#1A4A3A", marginTop: 4 },

//   // Pagination (shared)
//   pagination: {
//     flexDirection: "row",
//     justifyContent: "center",
//     alignItems: "center",
//     gap: 16,
//     paddingVertical: 12,
//   },
//   pageBtn: {
//     width: 32,
//     height: 32,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   pageBtnDisabled: { borderColor: "#F1F5F9" },
//   pageText: { fontSize: 14, fontWeight: "600", color: "#0C1A22" },
// });

// screens/CashBookAccountingScreen.js
import React, { useState, useEffect, useCallback, useMemo } from "react";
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
  RefreshControl,
  Dimensions,
  FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

// ─── Helpers ──────────────────────────────────────────────
const fmtCurrency = (v) =>
  `₹${Number(v || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const fmtDate = (v) =>
  v ? new Date(v).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";

const getStartOfMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`;
};

const getToday = () => new Date().toISOString().slice(0, 10);

// ─── InfoChip ──────────────────────────────────────────────
const InfoChip = ({ label, value, color = "#1B3A50" }) => (
  <View style={styles.infoChip}>
    <Text style={styles.infoChipLabel}>{label}</Text>
    <Text style={[styles.infoChipValue, { color }]}>{value}</Text>
  </View>
);

// ─── Account Selection Modal ──────────────────────────────
const AccountPickerModal = ({ visible, accounts, selected, onSelect, onClose }) => {
  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.accountModal}>
          <Text style={styles.accountModalTitle}>Select Ledger Account</Text>
          <FlatList
            data={accounts}
            keyExtractor={(item) => item.account_id?.toString() || item.account_name}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.accountItem,
                  selected === item.account_name && styles.accountItemSelected,
                ]}
                onPress={() => {
                  onSelect(item.account_name);
                  onClose();
                }}
              >
                <Text style={[styles.accountItemText, selected === item.account_name && styles.accountItemTextSelected]}>
                  {item.account_name}
                </Text>
                {selected === item.account_name && (
                  <Ionicons name="checkmark" size={20} color="#1B3A50" />
                )}
              </TouchableOpacity>
            )}
            style={styles.accountList}
          />
          <TouchableOpacity style={styles.closeModalBtn} onPress={onClose}>
            <Text style={styles.closeModalText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

// ─── CashBook Panel ──────────────────────────────────────
const CashBookPanel = ({ toast, onRefresh }) => {
  const [subTab, setSubTab] = useState("income");
  const [entries, setEntries] = useState([]);
  const [totals, setTotals] = useState({ total_income: 0, total_expense: 0 });
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [form, setForm] = useState({
    description: "",
    amount: "",
    category: "",
    payment_mode: "Cash",
    reference_no: "",
    entry_date: getToday(),
  });
  const PAGE_SIZE = 10;

  const fetchEntries = useCallback(async () => {
    setLoading(true);
    try {
      const url = `${API_URL}/accounting/cashbook?entry_type=${subTab}&page=${page}&page_size=${PAGE_SIZE}`;
      const res = await fetch(url);
      const data = await res.json();
      setEntries(data.entries || []);
      setTotal(data.total || 0);
      setTotals({ total_income: data.total_income, total_expense: data.total_expense });
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }, [subTab, page]);

  useEffect(() => {
    fetchEntries();
  }, [fetchEntries]);

  const handleAdd = async () => {
    if (!form.description || !form.amount || Number(form.amount) <= 0) {
      Alert.alert("Validation", "Enter description and a valid amount.");
      return;
    }
    try {
      const payload = { ...form, amount: Number(form.amount), entry_type: subTab };
      const url = editingId
        ? `${API_URL}/accounting/cashbook/${editingId}`
        : `${API_URL}/accounting/cashbook`;
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Save failed");
      Alert.alert("Success", editingId ? "Entry updated." : `${subTab === "income" ? "Income" : "Expense"} entry added.`);
      setModalVisible(false);
      setEditingId(null);
      setForm({ description: "", amount: "", category: "", payment_mode: "Cash", reference_no: "", entry_date: getToday() });
      setPage(1);
      fetchEntries();
    } catch (err) {
      Alert.alert("Error", "Failed to save entry.");
    }
  };

  const handleDelete = async (id) => {
    Alert.alert("Confirm", "Delete this entry?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            const res = await fetch(`${API_URL}/accounting/cashbook/${id}`, { method: "DELETE" });
            if (!res.ok) throw new Error("Delete failed");
            Alert.alert("Success", "Entry deleted.");
            fetchEntries();
          } catch (err) {
            Alert.alert("Error", "Failed to delete.");
          }
        },
      },
    ]);
  };

  const openEdit = (entry) => {
    setEditingId(entry.entry_id);
    setForm({
      description: entry.description || "",
      amount: String(entry.amount || ""),
      category: entry.category || "",
      payment_mode: entry.payment_mode || "Cash",
      reference_no: entry.reference_no || "",
      entry_date: entry.entry_date ? entry.entry_date.slice(0, 10) : getToday(),
    });
    setModalVisible(true);
  };

  const openAdd = () => {
    setEditingId(null);
    setForm({ description: "", amount: "", category: "", payment_mode: "Cash", reference_no: "", entry_date: getToday() });
    setModalVisible(true);
  };

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const renderItem = ({ item }) => (
    <View style={styles.entryRow}>
      <Text style={styles.entryDate}>{fmtDate(item.entry_date)}</Text>
      <Text style={styles.entryDesc} numberOfLines={1}>{item.description}</Text>
      <Text style={styles.entryCategory}>{item.category || "—"}</Text>
      <Text style={styles.entryMode}>{item.payment_mode}</Text>
      <Text style={styles.entryRef}>{item.reference_no || "—"}</Text>
      <Text style={[styles.entryAmount, { color: subTab === "income" ? "#1A4A3A" : "#C0381A" }]}>
        ₹{Number(item.amount).toLocaleString("en-IN")}
      </Text>
      <View style={styles.entryActions}>
        <TouchableOpacity onPress={() => openEdit(item)}>
          <Ionicons name="create-outline" size={18} color="#1B3A50" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleDelete(item.entry_id)}>
          <Ionicons name="trash-outline" size={18} color="#C0381A" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.cashBookPanel}>
      {/* Sub-tabs */}
      <View style={styles.subTabRow}>
        <TouchableOpacity
          style={[styles.subTab, subTab === "income" && styles.subTabActiveIncome]}
          onPress={() => { setSubTab("income"); setPage(1); }}
        >
          <Text style={[styles.subTabText, subTab === "income" && styles.subTabTextActiveIncome]}>
            Income
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.subTab, subTab === "expense" && styles.subTabActiveExpense]}
          onPress={() => { setSubTab("expense"); setPage(1); }}
        >
          <Text style={[styles.subTabText, subTab === "expense" && styles.subTabTextActiveExpense]}>
            Expenses
          </Text>
        </TouchableOpacity>
      </View>

      {/* Summary */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryBox, { borderColor: "rgba(26,74,58,0.15)" }]}>
          <Text style={styles.summaryLabel}>Total Income</Text>
          <Text style={[styles.summaryValue, { color: "#1A4A3A" }]}>
            ₹{Number(totals.total_income || 0).toLocaleString("en-IN")}
          </Text>
        </View>
        <View style={[styles.summaryBox, { borderColor: "rgba(192,56,26,0.15)" }]}>
          <Text style={styles.summaryLabel}>Total Expenses</Text>
          <Text style={[styles.summaryValue, { color: "#C0381A" }]}>
            ₹{Number(totals.total_expense || 0).toLocaleString("en-IN")}
          </Text>
        </View>
      </View>

      {/* Add Entry Button */}
      <TouchableOpacity style={styles.addEntryBtn} onPress={openAdd}>
        <Ionicons name="add" size={20} color="#fff" />
        <Text style={styles.addEntryBtnText}>Add Entry</Text>
      </TouchableOpacity>

      {/* Entries List */}
      {loading ? (
        <ActivityIndicator size="large" color="#1B3A50" style={{ marginVertical: 20 }} />
      ) : entries.length === 0 ? (
        <Text style={styles.emptyText}>No {subTab} entries yet.</Text>
      ) : (
        <>
          {/* Table header */}
          <View style={styles.entryHeader}>
            <Text style={[styles.entryHeaderText, { width: 60 }]}>DATE</Text>
            <Text style={[styles.entryHeaderText, { flex: 1 }]}>DESCRIPTION</Text>
            <Text style={[styles.entryHeaderText, { width: 60 }]}>CAT</Text>
            <Text style={[styles.entryHeaderText, { width: 50 }]}>MODE</Text>
            <Text style={[styles.entryHeaderText, { width: 40 }]}>REF</Text>
            <Text style={[styles.entryHeaderText, { width: 70, textAlign: "right" }]}>AMOUNT</Text>
            <Text style={[styles.entryHeaderText, { width: 50, textAlign: "center" }]}>ACTION</Text>
          </View>
          <FlatList
            data={entries}
            keyExtractor={(item) => String(item.entry_id)}
            renderItem={renderItem}
            scrollEnabled={false}
            style={styles.entryList}
          />
        </>
      )}

      {totalPages > 1 && (
        <View style={styles.pagination}>
          <TouchableOpacity
            style={[styles.pageBtn, page === 1 && styles.pageBtnDisabled]}
            onPress={() => setPage(page - 1)}
            disabled={page === 1}
          >
            <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
          </TouchableOpacity>
          <Text style={styles.pageText}>{page} / {totalPages}</Text>
          <TouchableOpacity
            style={[styles.pageBtn, page === totalPages && styles.pageBtnDisabled]}
            onPress={() => setPage(page + 1)}
            disabled={page === totalPages}
          >
            <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
          </TouchableOpacity>
        </View>
      )}

      {/* Add/Edit Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{editingId ? "Edit Entry" : "Add Entry"}</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Date */}
              <View style={styles.field}>
                <Text style={styles.label}>Date</Text>
                <TouchableOpacity style={styles.dateButton} onPress={() => setShowDatePicker(true)}>
                  <Text style={styles.dateText}>{form.entry_date || "Select date"}</Text>
                </TouchableOpacity>
                {showDatePicker && (
                  <DateTimePicker
                    value={form.entry_date ? new Date(form.entry_date) : new Date()}
                    mode="date"
                    display="default"
                    onChange={(e, date) => {
                      setShowDatePicker(false);
                      if (date) {
                        const ds = date.toISOString().slice(0, 10);
                        setForm({ ...form, entry_date: ds });
                      }
                    }}
                  />
                )}
              </View>

              {/* Description */}
              <View style={styles.field}>
                <Text style={styles.label}>Description</Text>
                <TextInput style={styles.input} value={form.description} onChangeText={(v) => setForm({ ...form, description: v })} />
              </View>

              {/* Amount */}
              <View style={styles.field}>
                <Text style={styles.label}>Amount (₹)</Text>
                <TextInput style={styles.input} keyboardType="numeric" value={form.amount} onChangeText={(v) => setForm({ ...form, amount: v })} />
              </View>

              {/* Category */}
              <View style={styles.field}>
                <Text style={styles.label}>Category</Text>
                <TextInput style={styles.input} value={form.category} onChangeText={(v) => setForm({ ...form, category: v })} />
              </View>

              {/* Payment Mode */}
              <View style={styles.field}>
                <Text style={styles.label}>Mode</Text>
                <View style={styles.dropdownWrapper}>
                  <TouchableOpacity
                    style={styles.dropdown}
                    onPress={() => {
                      Alert.alert(
                        "Payment Mode",
                        "",
                        ["Cash", "UPI", "Cheque", "NEFT"].map((mode) => ({
                          text: mode,
                          onPress: () => setForm({ ...form, payment_mode: mode }),
                        }))
                      );
                    }}
                  >
                    <Text style={styles.dropdownText}>{form.payment_mode}</Text>
                    <Ionicons name="chevron-down" size={18} color="#64748B" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Ref No. */}
              <View style={styles.field}>
                <Text style={styles.label}>Ref No.</Text>
                <TextInput style={styles.input} value={form.reference_no} onChangeText={(v) => setForm({ ...form, reference_no: v })} />
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setModalVisible(false)}>
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleAdd}>
                  <Text style={styles.saveButtonText}>{editingId ? "Update" : "Add"}</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

// ─── Main Component ──────────────────────────────────────
export default function CashBookAccountingScreen({ navigation, route }) {
  const schoolId = route.params?.schoolId || 1;
  const [userRole, setUserRole] = useState("ADMIN"); // replace with AuthContext
  const isAllowed = ["ADMIN", "ACCOUNTANT"].includes(userRole);

  // ─── State ──────────────────────────────────────────────
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [startDate, setStartDate] = useState(getStartOfMonth());
  const [endDate, setEndDate] = useState(getToday());
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState("");
  const [accountModalVisible, setAccountModalVisible] = useState(false);

  const [tab, setTab] = useState("cash-book");

  const [cashBook, setCashBook] = useState({
    rows: [],
    totals: { receipts: 0, payments: 0 },
    opening_balance: 0,
    closing_balance: 0,
  });
  const [ledger, setLedger] = useState({
    rows: [],
    opening_balance: 0,
    closing_balance: 0,
    account: null,
  });
  const [feeCollection, setFeeCollection] = useState([]);
  const [receiptRegister, setReceiptRegister] = useState([]);

  const [ledgerPage, setLedgerPage] = useState(1);
  const LEDGER_PAGE_SIZE = 10;

  // ─── Data Fetching ──────────────────────────────────────
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const schoolParam = `school_id=${schoolId}`;
      const [accountsRes, cashRes, feeRes, receiptRes] = await Promise.all([
        fetch(`${API_URL}/accounting/accounts?${schoolParam}`),
        fetch(`${API_URL}/accounting/cash-book?${schoolParam}&start_date=${startDate}&end_date=${endDate}`),
        fetch(`${API_URL}/accounting/fee-collection?${schoolParam}&start_date=${startDate}&end_date=${endDate}`),
        fetch(`${API_URL}/accounting/receipt-register?${schoolParam}&start_date=${startDate}&end_date=${endDate}`),
      ]);
      const accountsData = await accountsRes.json();
      const cashData = await cashRes.json();
      const feeData = await feeRes.json();
      const receiptData = await receiptRes.json();

      const nextAccounts = Array.isArray(accountsData) ? accountsData : [];
      setAccounts(nextAccounts);
      const preferred =
        selectedAccount ||
        nextAccounts.find((a) => a.account_name !== "Cash Account")?.account_name ||
        nextAccounts[0]?.account_name ||
        "Cash Account";
      setSelectedAccount(preferred);

      setCashBook(
        cashData || {
          rows: [],
          totals: { receipts: 0, payments: 0 },
          opening_balance: 0,
          closing_balance: 0,
        }
      );
      setFeeCollection(Array.isArray(feeData) ? feeData : []);
      setReceiptRegister(Array.isArray(receiptData) ? receiptData : []);

      // Ledger
      const ledgerRes = await fetch(
        `${API_URL}/accounting/ledger?${schoolParam}&account_name=${encodeURIComponent(
          preferred
        )}&start_date=${startDate}&end_date=${endDate}`
      );
      const ledgerData = await ledgerRes.json();
      setLedger(ledgerData || { rows: [], opening_balance: 0, closing_balance: 0, account: null });
    } catch (err) {
      setError("Failed to load accounting data.");
      Alert.alert("Error", "Failed to load accounting data.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [schoolId, startDate, endDate, selectedAccount]);

  useEffect(() => {
    if (isAllowed) loadData();
  }, [loadData, isAllowed]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  // ─── Ledger Pagination ──────────────────────────────────
  const ledgerRows = ledger.rows || [];
  const ledgerPageCount = Math.ceil(ledgerRows.length / LEDGER_PAGE_SIZE);
  const pagedLedgerRows = ledgerRows.slice(
    (ledgerPage - 1) * LEDGER_PAGE_SIZE,
    ledgerPage * LEDGER_PAGE_SIZE
  );

  // ─── Fee Total ──────────────────────────────────────────
  const feeTotal = (feeCollection || []).reduce((s, r) => s + Number(r.total_amount || 0), 0);

  // ─── PDF Generation ──────────────────────────────────────
  const generatePDFHTML = () => {
    const title = tab === "cash-book" ? "Cash Book" : tab === "ledger" ? "Ledger View" : "Reports";
    const period = `${fmtDate(startDate)} to ${fmtDate(endDate)}`;
    let rowsHtml = "";

    if (tab === "cash-book") {
      const cashRows = cashBook.rows || [];
      rowsHtml = `
        <tr>
          <td colspan="2" style="font-weight:bold;">Opening Balance</td>
          <td>—</td>
          <td>—</td>
          <td style="font-weight:bold;">${fmtCurrency(cashBook.opening_balance)}</td>
        </tr>
      `;
      cashRows.forEach((r) => {
        rowsHtml += `
          <tr>
            <td>${fmtDate(r.entry_date)}</td>
            <td>${r.description || "—"}</td>
            <td>${r.amount > 0 ? fmtCurrency(r.amount) : "—"}</td>
            <td>${r.amount < 0 ? fmtCurrency(-r.amount) : "—"}</td>
            <td>${fmtCurrency(r.running_balance || 0)}</td>
          </tr>
        `;
      });
      rowsHtml += `
        <tr style="font-weight:bold;">
          <td colspan="4" style="text-align:right;">Closing Balance</td>
          <td>${fmtCurrency(cashBook.closing_balance)}</td>
        </tr>
      `;
    } else if (tab === "ledger") {
      const lRows = ledgerRows;
      rowsHtml = `
        <tr>
          <td>${fmtDate(startDate)}</td>
          <td>Opening Balance</td>
          <td>—</td>
          <td>—</td>
          <td style="font-weight:bold;">${fmtCurrency(ledger.opening_balance)}</td>
        </tr>
      `;
      lRows.forEach((r) => {
        rowsHtml += `
          <tr>
            <td>${fmtDate(r.entry_date)}</td>
            <td>${r.particulars || "Fee collection"}</td>
            <td>${r.debit > 0 ? fmtCurrency(r.debit) : "—"}</td>
            <td>${r.credit > 0 ? fmtCurrency(r.credit) : "—"}</td>
            <td>${fmtCurrency(r.running_balance)}</td>
          </tr>
        `;
      });
      rowsHtml += `
        <tr style="font-weight:bold;">
          <td colspan="4" style="text-align:right;">Closing Balance</td>
          <td>${fmtCurrency(ledger.closing_balance)}</td>
        </tr>
      `;
    } else {
      // Reports
      rowsHtml = accounts
        .filter((a) => a.account_name !== "Cash Account")
        .map(
          (a) => `
            <tr>
              <td>${a.account_name}</td>
              <td colspan="2">${fmtCurrency(Math.abs(a.current_balance || 0))}</td>
            </tr>
          `
        )
        .join("");
    }

    return `
      <html>
        <head>
          <style>
            body { font-family: 'Inter', Arial, sans-serif; padding: 20px; background: #fff; }
            h1 { font-size: 20px; color: #0C1A22; margin-bottom: 4px; }
            .subtitle { font-size: 14px; color: #64748B; margin-bottom: 16px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th, td { border: 1px solid #000; padding: 4px 6px; text-align: center; }
            th { background: #f0f0f0; font-weight: 700; }
            .text-left { text-align: left; }
            .text-right { text-align: right; }
            .bold { font-weight: 700; }
            .footer { margin-top: 20px; font-size: 12px; color: #94A3B8; text-align: center; }
          </style>
        </head>
        <body>
          <h1>${title}</h1>
          <div class="subtitle">Period: ${period}</div>
          <table>
            <thead>
              <tr>
                ${tab === "cash-book" ? "<th>Date</th><th>Description</th><th>Debit</th><th>Credit</th><th>Balance</th>" : ""}
                ${tab === "ledger" ? "<th>Date</th><th>Particulars</th><th>Debit</th><th>Credit</th><th>Balance</th>" : ""}
                ${tab === "reports" ? "<th>Account</th><th colspan='2'>Balance</th>" : ""}
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
          <div class="footer">Generated on ${new Date().toLocaleString("en-IN")}</div>
        </body>
      </html>
    `;
  };

  const handleDownloadPDF = async () => {
    try {
      const html = generatePDFHTML();
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: `Accounting_${tab}_${startDate}_to_${endDate}`,
      });
    } catch (err) {
      Alert.alert("Error", "Failed to generate PDF.");
    }
  };

  // ─── Render ──────────────────────────────────────────────
  if (!isAllowed) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <Text style={styles.accessDenied}>You do not have access to the accounting module.</Text>
      </SafeAreaView>
    );
  }

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#1B3A50" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading accounting data...</Text>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Header ──────────────────────────────────────────── */}
        <SafeAreaView style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </TouchableOpacity>
          <View style={styles.headerIcon}>
            <Ionicons name="wallet" size={22} color="#F5D800" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Cash Book & Accounting</Text>
            <Text style={styles.headerSub}>Traditional cash book and Tally-style ledger</Text>
          </View>
        </SafeAreaView>

        {/* ─── Info Chips ────────────────────────────────────── */}
        <View style={styles.chipsRow}>
          <InfoChip label="Opening Cash" value={fmtCurrency(cashBook.opening_balance)} color="#1B3A50" />
          <InfoChip label="Cash Receipts" value={fmtCurrency(cashBook.totals?.receipts || 0)} color="#1A4A3A" />
          <InfoChip label="Cash Payments" value={fmtCurrency(cashBook.totals?.payments || 0)} color="#C65C12" />
          <InfoChip label="Closing Cash" value={fmtCurrency(cashBook.closing_balance)} color="#0C1A22" />
          <InfoChip label="Fee Collections" value={fmtCurrency(feeTotal)} color="#5B21B6" />
        </View>

        {/* ─── Filters ────────────────────────────────────────── */}
        <View style={styles.filtersCard}>
          <View style={styles.filterRow}>
            <TouchableOpacity style={styles.filterItem} onPress={() => setShowStartPicker(true)}>
              <Text style={styles.filterLabel}>From</Text>
              <Text style={styles.filterValue}>{startDate}</Text>
            </TouchableOpacity>
            {showStartPicker && (
              <DateTimePicker
                value={new Date(startDate)}
                mode="date"
                display="default"
                onChange={(e, date) => {
                  setShowStartPicker(false);
                  if (date) setStartDate(date.toISOString().slice(0, 10));
                }}
              />
            )}
            <TouchableOpacity style={styles.filterItem} onPress={() => setShowEndPicker(true)}>
              <Text style={styles.filterLabel}>To</Text>
              <Text style={styles.filterValue}>{endDate}</Text>
            </TouchableOpacity>
            {showEndPicker && (
              <DateTimePicker
                value={new Date(endDate)}
                mode="date"
                display="default"
                onChange={(e, date) => {
                  setShowEndPicker(false);
                  if (date) setEndDate(date.toISOString().slice(0, 10));
                }}
              />
            )}
          </View>

          <View style={styles.filterRow}>
            <View style={styles.ledgerDropdown}>
              <Text style={styles.filterLabel}>Ledger Account</Text>
              <TouchableOpacity style={styles.dropdown} onPress={() => setAccountModalVisible(true)}>
                <Text style={styles.dropdownText}>{selectedAccount || "Select"}</Text>
                <Ionicons name="chevron-down" size={18} color="#64748B" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity style={[styles.actionBtn, styles.refreshBtn]} onPress={loadData}>
              <Ionicons name="refresh" size={18} color="#1B3A50" />
              <Text style={styles.refreshBtnText}>Refresh</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, styles.pdfBtn]} onPress={handleDownloadPDF}>
              <Ionicons name="download" size={18} color="#fff" />
              <Text style={styles.pdfBtnText}>Download PDF</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ─── Tabs ──────────────────────────────────────────── */}
        <View style={styles.tabsRow}>
          {["cash-book", "ledger", "reports"].map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.tab, tab === t && styles.tabActive]}
              onPress={() => setTab(t)}
            >
              <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
                {t === "cash-book" ? "Cash Book" : t === "ledger" ? "Ledger View" : "Reports"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ─── Error ──────────────────────────────────────────── */}
        {error && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* ─── Content ────────────────────────────────────────── */}
        {tab === "cash-book" && <CashBookPanel toast={Alert} onRefresh={loadData} />}

        {tab === "ledger" && (
          <View style={styles.ledgerCard}>
            <View style={styles.ledgerHeader}>
              <Text style={styles.ledgerTitle}>{ledger.account?.account_name || selectedAccount || "Ledger"}</Text>
              <Text style={styles.ledgerSub}>
                Opening Balance: {fmtCurrency(ledger.opening_balance)}
              </Text>
            </View>
            <View style={styles.ledgerTable}>
              <View style={styles.ledgerRowHeader}>
                <Text style={[styles.ledgerCell, styles.ledgerCellDate]}>Date</Text>
                <Text style={[styles.ledgerCell, styles.ledgerCellParticulars]}>Particulars</Text>
                <Text style={[styles.ledgerCell, styles.ledgerCellDebit]}>Debit</Text>
                <Text style={[styles.ledgerCell, styles.ledgerCellCredit]}>Credit</Text>
                <Text style={[styles.ledgerCell, styles.ledgerCellBalance]}>Balance</Text>
              </View>
              <View style={styles.ledgerRow}>
                <Text style={styles.ledgerCellDate}>{fmtDate(startDate)}</Text>
                <Text style={styles.ledgerCellParticulars}>Opening Balance</Text>
                <Text style={styles.ledgerCellDebit}>—</Text>
                <Text style={styles.ledgerCellCredit}>—</Text>
                <Text style={styles.ledgerCellBalance}>{fmtCurrency(ledger.opening_balance)}</Text>
              </View>
              {pagedLedgerRows.length === 0 ? (
                <Text style={styles.ledgerEmpty}>No ledger entries.</Text>
              ) : (
                pagedLedgerRows.map((row, i) => (
                  <View key={i} style={styles.ledgerRow}>
                    <Text style={styles.ledgerCellDate}>{fmtDate(row.entry_date)}</Text>
                    <Text style={styles.ledgerCellParticulars}>{row.particulars || "Fee collection"}</Text>
                    <Text style={styles.ledgerCellDebit}>{row.debit > 0 ? fmtCurrency(row.debit) : "—"}</Text>
                    <Text style={styles.ledgerCellCredit}>{row.credit > 0 ? fmtCurrency(row.credit) : "—"}</Text>
                    <Text style={styles.ledgerCellBalance}>{fmtCurrency(row.running_balance)}</Text>
                  </View>
                ))
              )}
              <View style={[styles.ledgerRow, styles.ledgerRowTotal]}>
                <Text style={[styles.ledgerCell, styles.ledgerCellParticulars, { fontWeight: "bold" }]}>Closing Balance</Text>
                <Text style={styles.ledgerCellDebit} />
                <Text style={styles.ledgerCellCredit} />
                <Text style={[styles.ledgerCellBalance, { fontWeight: "bold" }]}>{fmtCurrency(ledger.closing_balance)}</Text>
              </View>
            </View>
            {ledgerPageCount > 1 && (
              <View style={styles.pagination}>
                <TouchableOpacity
                  style={[styles.pageBtn, ledgerPage === 1 && styles.pageBtnDisabled]}
                  onPress={() => setLedgerPage(ledgerPage - 1)}
                  disabled={ledgerPage === 1}
                >
                  <Ionicons name="chevron-back" size={20} color={ledgerPage === 1 ? "#CBD5E1" : "#0C1A22"} />
                </TouchableOpacity>
                <Text style={styles.pageText}>{ledgerPage} / {ledgerPageCount}</Text>
                <TouchableOpacity
                  style={[styles.pageBtn, ledgerPage === ledgerPageCount && styles.pageBtnDisabled]}
                  onPress={() => setLedgerPage(ledgerPage + 1)}
                  disabled={ledgerPage === ledgerPageCount}
                >
                  <Ionicons name="chevron-forward" size={20} color={ledgerPage === ledgerPageCount ? "#CBD5E1" : "#0C1A22"} />
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {tab === "reports" && (
          <View style={styles.reportsCard}>
            <Text style={styles.reportsTitle}>Account Summary</Text>
            <View style={styles.accountSummaryGrid}>
              {accounts
                .filter((a) => a.account_name !== "Cash Account")
                .map((acct) => (
                  <View key={acct.account_name} style={styles.accountItem}>
                    <Text style={styles.accountName}>{acct.account_name}</Text>
                    <Text style={styles.accountBalance}>{fmtCurrency(Math.abs(acct.current_balance || 0))}</Text>
                  </View>
                ))}
            </View>
          </View>
        )}
      </ScrollView>

      {/* ─── Account Picker Modal ───────────────────────────── */}
      <AccountPickerModal
        visible={accountModalVisible}
        accounts={accounts}
        selected={selectedAccount}
        onSelect={setSelectedAccount}
        onClose={() => setAccountModalVisible(false)}
      />
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f7fb" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  accessDenied: {
    fontSize: 16,
    fontWeight: "700",
    color: "#C0381A",
    textAlign: "center",
    paddingHorizontal: 20,
  },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 40 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    backgroundColor: "#F9F7F0",
    paddingTop: 12,
  },
  backButton: { marginRight: 12 },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#0C1A22",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  headerTitle: { fontSize: 20, fontWeight: "700", color: "#0C1A22" },
  headerSub: { fontSize: 13, color: "#64748B", marginTop: 2 },
  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
  infoChip: {
    flex: 1,
    minWidth: 90,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(91,184,212,0.18)",
    backgroundColor: "rgba(255,255,255,0.72)",
  },
  infoChipLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  infoChipValue: { fontSize: 14, fontWeight: "800", marginTop: 2 },
  filtersCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  filterRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 10 },
  filterItem: { flex: 1 },
  filterLabel: { fontSize: 12, fontWeight: "600", color: "#475569", marginBottom: 2 },
  filterValue: {
    fontSize: 14,
    color: "#0C1A22",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#fff",
  },
  ledgerDropdown: { flex: 1 },
  dropdown: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: "#fff",
  },
  dropdownText: { fontSize: 14, color: "#0C1A22" },
  actionRow: { flexDirection: "row", gap: 10 },
  actionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
  },
  refreshBtn: { backgroundColor: "#F1F5F9", borderWidth: 1, borderColor: "#1B3A50" },
  refreshBtnText: { color: "#1B3A50", fontWeight: "600", fontSize: 13 },
  pdfBtn: { backgroundColor: "#1B3A50" },
  pdfBtnText: { color: "#fff", fontWeight: "600", fontSize: 13 },
  tabsRow: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 16,
    overflow: "hidden",
  },
  tab: { flex: 1, paddingVertical: 10, alignItems: "center", borderBottomWidth: 2, borderBottomColor: "transparent" },
  tabActive: { borderBottomColor: "#1B3A50" },
  tabText: { fontSize: 14, fontWeight: "600", color: "#64748B" },
  tabTextActive: { color: "#1B3A50" },
  errorBox: { backgroundColor: "#FEF2F2", padding: 10, borderRadius: 8, marginBottom: 12 },
  errorText: { color: "#C0381A", fontSize: 14 },

  // CashBook Panel
  cashBookPanel: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
    marginBottom: 16,
  },
  subTabRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  subTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderBottomWidth: 3,
    borderBottomColor: "transparent",
  },
  subTabActiveIncome: {
    borderBottomColor: "#1A4A3A",
    backgroundColor: "rgba(26,74,58,0.06)",
  },
  subTabActiveExpense: {
    borderBottomColor: "#C0381A",
    backgroundColor: "rgba(192,56,26,0.06)",
  },
  subTabText: { fontSize: 14, fontWeight: "700", color: "#64748B" },
  subTabTextActiveIncome: { color: "#1A4A3A" },
  subTabTextActiveExpense: { color: "#C0381A" },
  summaryRow: {
    flexDirection: "row",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 12,
  },
  summaryBox: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: "#F8FAFC",
  },
  summaryLabel: { fontSize: 11, fontWeight: "600", color: "#64748B", textTransform: "uppercase", letterSpacing: 0.5 },
  summaryValue: { fontSize: 16, fontWeight: "800" },
  addEntryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1B3A50",
    marginHorizontal: 12,
    marginVertical: 6,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  addEntryBtnText: { color: "#fff", fontWeight: "600", fontSize: 14 },
  entryHeader: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  entryHeaderText: { fontSize: 11, fontWeight: "700", color: "#475569", textTransform: "uppercase" },
  entryList: { paddingHorizontal: 8 },
  entryRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    gap: 4,
  },
  entryDate: { width: 60, fontSize: 12, color: "#0C1A22" },
  entryDesc: { flex: 1, fontSize: 13, color: "#0C1A22" },
  entryCategory: { width: 60, fontSize: 12, color: "#64748B" },
  entryMode: { width: 50, fontSize: 12, color: "#64748B" },
  entryRef: { width: 40, fontSize: 12, color: "#64748B" },
  entryAmount: { width: 70, fontSize: 13, fontWeight: "700", textAlign: "right" },
  entryActions: { flexDirection: "row", gap: 8, width: 50, justifyContent: "center" },
  emptyText: { textAlign: "center", color: "#94A3B8", paddingVertical: 20 },

  // Account Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  accountModal: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 32,
    maxHeight: "80%",
  },
  accountModalTitle: { fontSize: 18, fontWeight: "700", color: "#0C1A22", marginBottom: 16, textAlign: "center" },
  accountList: { maxHeight: 300 },
  accountItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  accountItemSelected: { backgroundColor: "rgba(91,184,212,0.08)" },
  accountItemText: { fontSize: 16, color: "#0C1A22" },
  accountItemTextSelected: { fontWeight: "700", color: "#1B3A50" },
  closeModalBtn: {
    marginTop: 12,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
  },
  closeModalText: { fontSize: 16, fontWeight: "600", color: "#475569" },

  // Add/Edit Modal
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 32,
    maxHeight: "90%",
  },
  modalTitle: { fontSize: 20, fontWeight: "700", color: "#0C1A22", textAlign: "center", marginBottom: 16 },
  field: { marginBottom: 12 },
  label: { fontSize: 14, fontWeight: "600", color: "#1e293b", marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: "#fff",
    color: "#0C1A22",
  },
  dateButton: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#fff",
  },
  dateText: { fontSize: 14, color: "#0C1A22" },
  dropdownWrapper: { position: "relative" },
  modalActions: { flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 8 },
  modalButton: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 8, minWidth: 80, alignItems: "center" },
  cancelButton: { backgroundColor: "#F1F5F9" },
  cancelButtonText: { color: "#475569", fontWeight: "600" },
  saveButton: { backgroundColor: "#1B3A50" },
  saveButtonText: { color: "#fff", fontWeight: "600" },

  // Ledger
  ledgerCard: { backgroundColor: "#2B1B14", borderRadius: 12, overflow: "hidden", marginBottom: 16 },
  ledgerHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#2B1B14",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(253,231,179,0.18)",
  },
  ledgerTitle: { fontSize: 18, fontWeight: "800", color: "#FDE7B3" },
  ledgerSub: { fontSize: 13, color: "rgba(253,231,179,0.8)", marginTop: 2 },
  ledgerTable: { backgroundColor: "#FFF7EF", paddingHorizontal: 8 },
  ledgerRowHeader: {
    flexDirection: "row",
    backgroundColor: "#F2B179",
    paddingVertical: 6,
    paddingHorizontal: 6,
  },
  ledgerRow: {
    flexDirection: "row",
    paddingVertical: 5,
    paddingHorizontal: 6,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(74,42,18,0.4)",
  },
  ledgerRowTotal: { borderTopWidth: 2, borderTopColor: "#000", backgroundColor: "#F2B179" },
  ledgerCell: { fontSize: 12, color: "#4A2A12", textAlign: "center" },
  ledgerCellDate: { width: 70, textAlign: "center" },
  ledgerCellParticulars: { flex: 1, textAlign: "left" },
  ledgerCellDebit: { width: 70, textAlign: "right" },
  ledgerCellCredit: { width: 70, textAlign: "right" },
  ledgerCellBalance: { width: 80, textAlign: "right", fontWeight: "bold" },
  ledgerEmpty: { textAlign: "center", color: "#64748B", paddingVertical: 20 },

  // Reports
  reportsCard: { backgroundColor: "#fff", borderRadius: 12, padding: 16, borderWidth: 1, borderColor: "#E2E8F0", marginBottom: 16 },
  reportsTitle: { fontSize: 16, fontWeight: "700", color: "#0C1A22", marginBottom: 12 },
  accountSummaryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  accountItem: {
    flex: 1,
    minWidth: 120,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(91,184,212,0.15)",
    backgroundColor: "rgba(255,255,255,0.8)",
  },
  accountName: { fontSize: 12, fontWeight: "700", color: "#64748B", textTransform: "uppercase", letterSpacing: 0.5 },
  accountBalance: { fontSize: 16, fontWeight: "800", color: "#1A4A3A", marginTop: 4 },

  // Pagination
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    paddingVertical: 12,
  },
  pageBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
  },
  pageBtnDisabled: { borderColor: "#F1F5F9" },
  pageText: { fontSize: 14, fontWeight: "600", color: "#0C1A22" },
});