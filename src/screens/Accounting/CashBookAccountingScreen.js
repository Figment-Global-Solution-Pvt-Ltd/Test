
// ==================


// screens/CashBookAccountingScreen.js
import React, { useState, useEffect, useCallback } from "react";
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
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { API_URL } from "@env";
import { AuthContext } from "../../context/AuthContext";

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
// Now uses a flexible width: each chip takes roughly 30% of the row,
// but the text (amount) can be longer; we set numberOfLines={1} and allow it to shrink.
const InfoChip = ({ label, value, color = "#1B3A50" }) => (
  <View style={styles.infoChip}>
    <Text style={styles.infoChipLabel}>{label}</Text>
    <Text style={[styles.infoChipValue, { color }]} numberOfLines={1} ellipsizeMode="tail">
      {value}
    </Text>
  </View>
);

// ─── Account Picker Modal ──────────────────────────────────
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

// ─── CashBook Panel (redesigned with cards) ──────────────
const CashBookPanel = ({ toast, onRefresh, schoolId }) => {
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
      const schoolParam = schoolId ? `school_id=${schoolId}` : "";
      const url = `${API_URL}/accounting/cashbook?${schoolParam}&entry_type=${subTab}&page=${page}&page_size=${PAGE_SIZE}`;
      const res = await fetch(url);
      const data = await res.json();
      setEntries(data.entries || []);
      setTotal(data.total || 0);
      setTotals({ total_income: data.total_income || 0, total_expense: data.total_expense || 0 });
    } catch (err) {
      console.error("Fetch entries error:", err);
      Alert.alert("Error", "Failed to load entries.");
    }
    setLoading(false);
  }, [subTab, page, schoolId]);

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

  // ─── Render each entry as a card ──────────────────────
  const renderItem = ({ item }) => {
    const isIncome = subTab === "income";
    const amountColor = isIncome ? "#1A4A3A" : "#C0381A";

    return (
      <View style={styles.entryCard}>
        <View style={styles.entryCardRow}>
          <View style={styles.entryCardLeft}>
            <Text style={styles.entryCardDate}>{fmtDate(item.entry_date)}</Text>
            <Text style={styles.entryCardDesc} numberOfLines={2}>{item.description}</Text>
          </View>
          <Text style={[styles.entryCardAmount, { color: amountColor }]}>
            {fmtCurrency(item.amount)}
          </Text>
        </View>
        <View style={styles.entryCardMeta}>
          <View style={styles.entryCardTag}>
            <Text style={styles.entryCardTagText}>{item.category || "—"}</Text>
          </View>
          <View style={styles.entryCardTag}>
            <Text style={styles.entryCardTagText}>{item.payment_mode}</Text>
          </View>
          {item.reference_no && (
            <View style={styles.entryCardTag}>
              <Text style={styles.entryCardTagText}>Ref: {item.reference_no}</Text>
            </View>
          )}
          <View style={styles.entryCardActions}>
            <TouchableOpacity onPress={() => openEdit(item)} style={styles.actionIconBtn}>
              <Ionicons name="create-outline" size={18} color="#1B3A50" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleDelete(item.entry_id)} style={styles.actionIconBtn}>
              <Ionicons name="trash-outline" size={18} color="#C0381A" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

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

      {/* Summary boxes */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryBox, { borderColor: "rgba(26,74,58,0.15)" }]}>
          <Text style={styles.summaryLabel}>Total Income</Text>
          <Text style={[styles.summaryValue, { color: "#1A4A3A" }]}>
            {fmtCurrency(totals.total_income)}
          </Text>
        </View>
        <View style={[styles.summaryBox, { borderColor: "rgba(192,56,26,0.15)" }]}>
          <Text style={styles.summaryLabel}>Total Expenses</Text>
          <Text style={[styles.summaryValue, { color: "#C0381A" }]}>
            {fmtCurrency(totals.total_expense)}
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
        <FlatList
          data={entries}
          keyExtractor={(item) => String(item.entry_id)}
          renderItem={renderItem}
          scrollEnabled={false}
          contentContainerStyle={styles.entryList}
        />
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

              <View style={styles.field}>
                <Text style={styles.label}>Description</Text>
                <TextInput style={styles.input} value={form.description} onChangeText={(v) => setForm({ ...form, description: v })} />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Amount (₹)</Text>
                <TextInput style={styles.input} keyboardType="numeric" value={form.amount} onChangeText={(v) => setForm({ ...form, amount: v })} />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Category</Text>
                <TextInput style={styles.input} value={form.category} onChangeText={(v) => setForm({ ...form, category: v })} />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Mode</Text>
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
  const { userData } = React.useContext(AuthContext);
  const role = userData?.role || "ADMIN";
  const isAllowed = ["ADMIN", "ACCOUNTANT"].includes(role);
  const schoolId = route.params?.schoolId || "1,2";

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

  const [ledgerPage, setLedgerPage] = useState(1);
  const LEDGER_PAGE_SIZE = 10;

  // ─── Data Fetching ──────────────────────────────────────
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const schoolParam = `school_id=${schoolId}`;

      const accountsRes = await fetch(`${API_URL}/accounting/accounts?${schoolParam}`);
      const accountsData = await accountsRes.json();
      const nextAccounts = Array.isArray(accountsData) ? accountsData : [];
      setAccounts(nextAccounts);

      const preferred = selectedAccount ||
        nextAccounts.find((a) => a.account_name !== "Cash Account")?.account_name ||
        nextAccounts[0]?.account_name ||
        "Cash Account";
      setSelectedAccount(preferred);

      const cashRes = await fetch(
        `${API_URL}/accounting/cash-book?${schoolParam}&start_date=${startDate}&end_date=${endDate}`
      );
      const cashData = await cashRes.json();
      setCashBook(cashData || { rows: [], totals: { receipts: 0, payments: 0 }, opening_balance: 0, closing_balance: 0 });

      const feeRes = await fetch(
        `${API_URL}/accounting/fee-collection?${schoolParam}&start_date=${startDate}&end_date=${endDate}`
      );
      const feeData = await feeRes.json();
      setFeeCollection(Array.isArray(feeData) ? feeData : []);

      const ledgerRes = await fetch(
        `${API_URL}/accounting/ledger?${schoolParam}&account_name=${encodeURIComponent(preferred)}&start_date=${startDate}&end_date=${endDate}`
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
          <td colspan="2" style="font-weight:bold;text-align:left;">Opening Balance</td>
          <td style="text-align:right;">—</td>
          <td style="text-align:right;">—</td>
          <td style="text-align:right;font-weight:bold;">${fmtCurrency(cashBook.opening_balance)}</td>
        </tr>
      `;
      cashRows.forEach((r) => {
        const isReceipt = r.amount > 0;
        rowsHtml += `
          <tr>
            <td style="text-align:center;">${fmtDate(r.entry_date)}</td>
            <td style="text-align:left;">${r.description || "—"}</td>
            <td style="text-align:right;">${isReceipt ? fmtCurrency(r.amount) : "—"}</td>
            <td style="text-align:right;">${!isReceipt ? fmtCurrency(-r.amount) : "—"}</td>
            <td style="text-align:right;">${fmtCurrency(r.running_balance || 0)}</td>
          </tr>
        `;
      });
      rowsHtml += `
        <tr style="font-weight:bold;">
          <td colspan="4" style="text-align:right;">Closing Balance</td>
          <td style="text-align:right;">${fmtCurrency(cashBook.closing_balance)}</td>
        </tr>
      `;
    } else if (tab === "ledger") {
      const lRows = ledgerRows;
      rowsHtml = `
        <tr>
          <td style="text-align:center;">${fmtDate(startDate)}</td>
          <td style="text-align:left;font-weight:bold;">Opening Balance</td>
          <td style="text-align:right;">—</td>
          <td style="text-align:right;">—</td>
          <td style="text-align:right;font-weight:bold;">${fmtCurrency(ledger.opening_balance)}</td>
        </tr>
      `;
      lRows.forEach((r) => {
        rowsHtml += `
          <tr>
            <td style="text-align:center;">${fmtDate(r.entry_date)}</td>
            <td style="text-align:left;">${r.particulars || "Fee collection"}</td>
            <td style="text-align:right;">${r.debit > 0 ? fmtCurrency(r.debit) : "—"}</td>
            <td style="text-align:right;">${r.credit > 0 ? fmtCurrency(r.credit) : "—"}</td>
            <td style="text-align:right;">${fmtCurrency(r.running_balance)}</td>
          </tr>
        `;
      });
      rowsHtml += `
        <tr style="font-weight:bold;">
          <td colspan="4" style="text-align:right;">Closing Balance</td>
          <td style="text-align:right;">${fmtCurrency(ledger.closing_balance)}</td>
        </tr>
      `;
    } else {
      rowsHtml = accounts
        .filter((a) => a.account_name !== "Cash Account")
        .map(
          (a) => `
            <tr>
              <td style="text-align:left;">${a.account_name}</td>
              <td colspan="2" style="text-align:right;">${fmtCurrency(Math.abs(a.current_balance || 0))}</td>
            </tr>
          `
        )
        .join("");
    }

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>${title}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Inter', Arial, sans-serif; padding: 20px; background: #fff; }
            h1 { font-size: 22px; color: #0C1A22; margin-bottom: 4px; }
            .subtitle { font-size: 14px; color: #64748B; margin-bottom: 16px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th, td { border: 1px solid #000; padding: 6px 8px; }
            th { background: #f0f0f0; font-weight: 700; text-align: center; }
            .text-left { text-align: left; }
            .text-right { text-align: right; }
            .text-center { text-align: center; }
            .bold { font-weight: 700; }
            .footer { margin-top: 20px; font-size: 12px; color: #94A3B8; text-align: center; border-top: 1px solid #E2E8F0; padding-top: 12px; }
            @media print {
              body { padding: 10px; }
              th { background: #e8e8e8; }
            }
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
      console.error("PDF generation error:", err);
      Alert.alert("Error", "Failed to generate PDF. Please try again.");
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
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Header ──────────────────────────────────────────── */}
        <View style={styles.header}>
          {role === "ACCOUNTANT" ? (
            <TouchableOpacity
              onPress={() => navigation.openDrawer()}
              style={{ marginRight: 12, padding: 4 }}
            >
              <Ionicons name="menu" size={28} color="#0C1A22" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={() => navigation.openDrawer()}
              style={{ marginRight: 12, padding: 4 }}
            >
              <Ionicons name="menu" size={28} color="#0C1A22" />
            </TouchableOpacity>
          )}
          <View style={styles.headerIcon}>
            <Ionicons name="wallet" size={22} color="#F5D800" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Cash Book & Accounting</Text>
            <Text style={styles.headerSub}>Traditional cash book and Tally-style ledger</Text>
          </View>
        </View>

        {/* ─── Info Chips (5 items in a 3+2 grid) ────────────── */}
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
            <View style={styles.filterItem}>
              <Text style={styles.filterLabel}>From</Text>
              <TouchableOpacity style={styles.filterValueBtn} onPress={() => setShowStartPicker(true)}>
                <Text style={styles.filterValueText}>{startDate}</Text>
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
            </View>

            <View style={styles.filterItem}>
              <Text style={styles.filterLabel}>To</Text>
              <TouchableOpacity style={styles.filterValueBtn} onPress={() => setShowEndPicker(true)}>
                <Text style={styles.filterValueText}>{endDate}</Text>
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

            <View style={styles.filterItem}>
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
        {tab === "cash-book" && <CashBookPanel toast={Alert} onRefresh={loadData} schoolId={schoolId} />}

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
    </SafeAreaView>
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
  scrollContent: { paddingHorizontal: 12, paddingBottom: 20 },

  // Header
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9F7F0",
    paddingVertical: 10,
  },
  backButton: { marginRight: 12 },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#0C1A22",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#0C1A22" },
  headerSub: { fontSize: 12, color: "#64748B", marginTop: 1 },

  // InfoChips – 3+2 grid (first three take 30% each, last two take 30% each with wrap)
  chipsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  infoChip: {
    width: "30%", // three per row
    paddingHorizontal: 6,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(91,184,212,0.18)",
    backgroundColor: "rgba(255,255,255,0.72)",
    marginBottom: 6,
    minHeight: 52,
  },
  infoChipLabel: {
    fontSize: 9,
    fontWeight: "700",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  infoChipValue: {
    fontSize: 13,
    fontWeight: "800",
    marginTop: 2,
  },

  // Filters
  filtersCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  filterRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  filterItem: {
    flex: 1,
    marginHorizontal: 3,
  },
  filterLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 2,
  },
  filterValueBtn: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    backgroundColor: "#fff",
  },
  filterValueText: {
    fontSize: 13,
    color: "#0C1A22",
  },
  dropdown: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 6,
    backgroundColor: "#fff",
  },
  dropdownText: { fontSize: 13, color: "#0C1A22" },

  actionRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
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
  refreshBtnText: { color: "#1B3A50", fontWeight: "600", fontSize: 12 },
  pdfBtn: { backgroundColor: "#1B3A50" },
  pdfBtnText: { color: "#fff", fontWeight: "600", fontSize: 12 },

  // Tabs
  tabsRow: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 12,
    overflow: "hidden",
  },
  tab: { flex: 1, paddingVertical: 8, alignItems: "center", borderBottomWidth: 2, borderBottomColor: "transparent" },
  tabActive: { borderBottomColor: "#1B3A50" },
  tabText: { fontSize: 13, fontWeight: "600", color: "#64748B" },
  tabTextActive: { color: "#1B3A50" },

  errorBox: { backgroundColor: "#FEF2F2", padding: 8, borderRadius: 8, marginBottom: 10 },
  errorText: { color: "#C0381A", fontSize: 13 },

  // CashBook Panel
  cashBookPanel: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
    marginBottom: 12,
  },
  subTabRow: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#E2E8F0" },
  subTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderBottomWidth: 3,
    borderBottomColor: "transparent",
  },
  subTabActiveIncome: { borderBottomColor: "#1A4A3A", backgroundColor: "rgba(26,74,58,0.06)" },
  subTabActiveExpense: { borderBottomColor: "#C0381A", backgroundColor: "rgba(192,56,26,0.06)" },
  subTabText: { fontSize: 13, fontWeight: "700", color: "#64748B" },
  subTabTextActiveIncome: { color: "#1A4A3A" },
  subTabTextActiveExpense: { color: "#C0381A" },

  summaryRow: { flexDirection: "row", paddingHorizontal: 10, paddingVertical: 8, gap: 10 },
  summaryBox: { flex: 1, borderWidth: 1, borderRadius: 8, paddingVertical: 6, paddingHorizontal: 8, backgroundColor: "#F8FAFC" },
  summaryLabel: { fontSize: 10, fontWeight: "600", color: "#64748B", textTransform: "uppercase", letterSpacing: 0.5 },
  summaryValue: { fontSize: 15, fontWeight: "800" },

  addEntryBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1B3A50",
    marginHorizontal: 10,
    marginVertical: 6,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 6,
  },
  addEntryBtnText: { color: "#fff", fontWeight: "600", fontSize: 13 },

  // Entry Cards
  entryList: { paddingHorizontal: 10, paddingBottom: 6 },
  entryCard: {
    backgroundColor: "#f8fafc",
    borderRadius: 10,
    padding: 10,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  entryCardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  entryCardLeft: {
    flex: 1,
    marginRight: 8,
  },
  entryCardDate: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "600",
  },
  entryCardDesc: {
    fontSize: 14,
    color: "#0C1A22",
    fontWeight: "600",
    marginTop: 2,
  },
  entryCardAmount: {
    fontSize: 16,
    fontWeight: "800",
    marginLeft: 8,
  },
  entryCardMeta: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    marginTop: 6,
    gap: 4,
  },
  entryCardTag: {
    backgroundColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  entryCardTagText: {
    fontSize: 10,
    color: "#475569",
    fontWeight: "600",
  },
  entryCardActions: {
    flexDirection: "row",
    marginLeft: "auto",
    gap: 8,
  },
  actionIconBtn: {
    padding: 4,
  },

  emptyText: { textAlign: "center", color: "#94A3B8", paddingVertical: 16 },

  // Modals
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
  accountItemText: { fontSize: 15, color: "#0C1A22" },
  accountItemTextSelected: { fontWeight: "700", color: "#1B3A50" },
  closeModalBtn: { marginTop: 12, paddingVertical: 10, borderRadius: 8, backgroundColor: "#F1F5F9", alignItems: "center" },
  closeModalText: { fontSize: 15, fontWeight: "600", color: "#475569" },

  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 32,
    maxHeight: "90%",
  },
  modalTitle: { fontSize: 18, fontWeight: "700", color: "#0C1A22", textAlign: "center", marginBottom: 14 },
  field: { marginBottom: 12 },
  label: { fontSize: 13, fontWeight: "600", color: "#1e293b", marginBottom: 3 },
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
  modalActions: { flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 6 },
  modalButton: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8, minWidth: 70, alignItems: "center" },
  cancelButton: { backgroundColor: "#F1F5F9" },
  cancelButtonText: { color: "#475569", fontWeight: "600" },
  saveButton: { backgroundColor: "#1B3A50" },
  saveButtonText: { color: "#fff", fontWeight: "600" },

  // Ledger
  ledgerCard: { backgroundColor: "#2B1B14", borderRadius: 12, overflow: "hidden", marginBottom: 12 },
  ledgerHeader: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#2B1B14",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(253,231,179,0.18)",
  },
  ledgerTitle: { fontSize: 16, fontWeight: "800", color: "#FDE7B3" },
  ledgerSub: { fontSize: 12, color: "rgba(253,231,179,0.8)", marginTop: 2 },
  ledgerTable: { backgroundColor: "#FFF7EF", paddingHorizontal: 6 },
  ledgerRowHeader: {
    flexDirection: "row",
    backgroundColor: "#F2B179",
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  ledgerRow: {
    flexDirection: "row",
    paddingVertical: 4,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(74,42,18,0.4)",
  },
  ledgerRowTotal: { borderTopWidth: 2, borderTopColor: "#000", backgroundColor: "#F2B179" },
  ledgerCell: { fontSize: 11, color: "#4A2A12", textAlign: "center" },
  ledgerCellDate: { width: 60, textAlign: "center" },
  ledgerCellParticulars: { flex: 1, textAlign: "left" },
  ledgerCellDebit: { width: 60, textAlign: "right" },
  ledgerCellCredit: { width: 60, textAlign: "right" },
  ledgerCellBalance: { width: 70, textAlign: "right", fontWeight: "bold" },
  ledgerEmpty: { textAlign: "center", color: "#64748B", paddingVertical: 16 },

  // Reports
  reportsCard: { backgroundColor: "#fff", borderRadius: 12, padding: 14, borderWidth: 1, borderColor: "#E2E8F0", marginBottom: 12 },
  reportsTitle: { fontSize: 15, fontWeight: "700", color: "#0C1A22", marginBottom: 10 },
  accountSummaryGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  accountItem: {
    flex: 1,
    minWidth: 100,
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(91,184,212,0.15)",
    backgroundColor: "rgba(255,255,255,0.8)",
  },
  accountName: { fontSize: 11, fontWeight: "700", color: "#64748B", textTransform: "uppercase", letterSpacing: 0.5 },
  accountBalance: { fontSize: 15, fontWeight: "800", color: "#1A4A3A", marginTop: 4 },

  // Pagination
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
  },
  pageBtn: {
    width: 30,
    height: 30,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
  },
  pageBtnDisabled: { borderColor: "#F1F5F9" },
  pageText: { fontSize: 13, fontWeight: "600", color: "#0C1A22" },
});
