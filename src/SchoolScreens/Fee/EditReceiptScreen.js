// screens/Fee/EditReceiptScreen.js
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
  Dimensions,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { API_URL } from "@env";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

// ─── Helpers ──────────────────────────────────────────────
const formatCurrency = (amount) =>
  `₹${Number(amount).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN");
};

const ones = ["","one","two","three","four","five","six","seven","eight","nine",
  "ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
const tens = ["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];

const numberToWords = (n) => {
  n = Math.floor(Math.abs(n));
  if (n === 0) return "zero";
  if (n < 20) return ones[n];
  if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
  if (n < 1000) return ones[Math.floor(n / 100)] + " hundred" + (n % 100 ? " and " + numberToWords(n % 100) : "");
  if (n < 100000) return numberToWords(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? " " + numberToWords(n % 1000) : "");
  if (n < 10000000) return numberToWords(Math.floor(n / 100000)) + " lakh" + (n % 100000 ? " " + numberToWords(n % 100000) : "");
  return numberToWords(Math.floor(n / 10000000)) + " crore" + (n % 10000000 ? " " + numberToWords(n % 10000000) : "");
};

const amountToWords = (amount) => {
  const num = parseFloat(amount || 0);
  if (num <= 0) return "";
  const rupees = Math.floor(num);
  const paise = Math.round((num - rupees) * 100);
  let result = "Rupees " + numberToWords(rupees);
  if (paise > 0) result += " and " + numberToWords(paise) + " paise";
  return result + " only";
};

// ─── Main Component ──────────────────────────────────────
export default function EditReceiptScreen({ navigation, route }) {
  const { receiptId } = route.params || {};

  // ─── State ──────────────────────────────────────────────
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [feeItems, setFeeItems] = useState([]);
  const [allFeeTypes, setAllFeeTypes] = useState([]);
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [paymentDate, setPaymentDate] = useState("");
  const [transactionRef, setTransactionRef] = useState("");
  const [concessionType, setConcessionType] = useState("none");
  const [concessionValue, setConcessionValue] = useState("");
  const [concessionHeads, setConcessionHeads] = useState([]);
  const [studentInfo, setStudentInfo] = useState({ name: "", admission: "", class: "" });

  // UI states
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [concessionModalVisible, setConcessionModalVisible] = useState(false);
  const [paymentModeModalVisible, setPaymentModeModalVisible] = useState(false);
  const [feeHeadModalVisible, setFeeHeadModalVisible] = useState(false);
  const [editingFeeIndex, setEditingFeeIndex] = useState(null);

  // ─── Fetch Receipt ────────────────────────────────────────
  useEffect(() => {
    if (!receiptId) {
      Alert.alert("Error", "No receipt ID provided.");
      navigation.goBack();
      return;
    }

    const fetchReceipt = async () => {
      try {
        const response = await fetch(`${API_URL}/receipts/${receiptId}`);
        const data = await response.json();
        setReceipt(data);
        setPaymentMode(data.payment_mode || "Cash");
        setPaymentDate(data.payment_date ? data.payment_date.slice(0, 10) : "");
        setTransactionRef(data.transaction_ref || "");
        setConcessionType(data.concession_type || "none");
        setConcessionValue(data.concession_value ? String(data.concession_value) : "");
        setConcessionHeads(data.concession_heads || []);
        setFeeItems((data.fee_items || []).map(fi => ({
          fee_head: fi.fee_head,
          amount: parseFloat(fi.amount || 0),
          fromStructure: true,
          isIncidental: (fi.fee_head || "").toLowerCase() === "incidental fee",
        })));

        // Student info
        setStudentInfo({
          name: `${data.first_name || ""} ${data.last_name || ""}`.trim(),
          admission: data.admission_number || "",
          class: `${data.class_id || ""} ${data.section_id || ""}`.trim(),
        });

        // Fetch fee structure
        try {
          const feeRes = await fetch(`${API_URL}/fee-structure/student/${data.student_id}`);
          const feeData = await feeRes.json();
          setAllFeeTypes((feeData.fee_types || []).map(ft => ({
            fee_head: ft.fee_type_name,
            amount: parseFloat(ft.fee_amount || 0),
            isIncidental: (ft.fee_type_name || "").toLowerCase() === "incidental fee",
          })));
        } catch {
          setAllFeeTypes([]);
        }
      } catch (error) {
        Alert.alert("Error", "Failed to load receipt.");
      } finally {
        setLoading(false);
      }
    };

    fetchReceipt();
  }, [receiptId]);

  // ─── Calculations ────────────────────────────────────────
  const total = feeItems.reduce((s, fi) => s + parseFloat(fi.amount || 0), 0);
  const concessionAmt = concessionType === "amount" ? parseFloat(concessionValue || 0)
    : concessionType === "percentage" ? Math.round((total * parseFloat(concessionValue || 0)) / 100 * 100) / 100
    : concessionType === "by_head" ? concessionHeads.reduce((s, head) => {
        const item = feeItems.find(fi => fi.fee_head === head);
        return s + (item ? parseFloat(item.amount || 0) : 0);
      }, 0)
    : 0;
  const netPayable = total - concessionAmt;
  const amountInWords = amountToWords(netPayable);
  const allFeeTypesListed = allFeeTypes.length > 0 && feeItems.length >= allFeeTypes.length;

  // ─── Handlers ─────────────────────────────────────────────
  const addRow = () => {
    const usedHeads = feeItems.map(fi => fi.fee_head.toLowerCase());
    const next = allFeeTypes.find(ft => !usedHeads.includes(ft.fee_head.toLowerCase()));
    if (!next) return;
    setFeeItems(prev => [...prev, { fee_head: next.fee_head, amount: next.amount, fromStructure: true }]);
  };

  const removeRow = (idx) => {
    setFeeItems(prev => prev.filter((_, i) => i !== idx));
  };

  const updateRow = (idx, field, value) => {
    setFeeItems(prev => prev.map((r, i) => {
      if (i === idx) {
        return {
          ...r,
          [field]: field === "amount" ? Math.max(0, parseFloat(value || 0)) : value,
        };
      }
      return r;
    }));
  };

  const toggleConcessionHead = (head) => {
    setConcessionHeads(prev =>
      prev.includes(head) ? prev.filter(h => h !== head) : [...prev, head]
    );
  };

  const handleSave = async () => {
    if (!feeItems.length || feeItems.some(fi => !fi.fee_head)) {
      Alert.alert("Validation", "Please fill all fee items.");
      return;
    }
    if (total <= 0) {
      Alert.alert("Validation", "Total must be greater than zero.");
      return;
    }
    if (paymentMode === "UPI" && !transactionRef.trim()) {
      Alert.alert("Validation", "UTR Number is required for UPI payments.");
      return;
    }
    setConfirmModalVisible(true);
  };

  const confirmSave = async () => {
    setConfirmModalVisible(false);
    setSaving(true);

    try {
      const payload = {
        payment_date: paymentDate,
        payment_mode: paymentMode,
        fee_items: feeItems.map(fi => ({
          fee_head: fi.fee_head,
          amount: fi.amount,
        })),
        amount_in_words: amountInWords,
        concession_type: concessionType,
        concession_value: concessionType === "by_head" ? concessionAmt : parseFloat(concessionValue || 0),
        concession_heads: concessionType === "by_head" ? concessionHeads : [],
        transaction_ref: transactionRef.trim() || null,
      };

      const response = await fetch(`${API_URL}/receipts/${receiptId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error("Update failed");

      Alert.alert("Success", "Receipt updated successfully.");
      navigation.goBack();
    } catch (error) {
      Alert.alert("Error", "Failed to update receipt.");
    } finally {
      setSaving(false);
    }
  };

  // ─── Payment Mode Options ──────────────────────────────
  const PAYMENT_MODES = ["Cash", "Online", "Cheque", "Card", "UPI"];

  // ─── Loading State ──────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading receipt...</Text>
      </SafeAreaView>
    );
  }

  if (!receipt) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <Text style={{ color: "#6b7280" }}>Receipt not found.</Text>
      </SafeAreaView>
    );
  }

  // ─── Render ──────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      {/* ─── Header ────────────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Receipt — {receipt.receipt_no}</Text>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          {/* ─── Student Info ──────────────────────────────── */}
          <View style={styles.studentInfo}>
            <Text style={styles.studentText}>
              Student: <Text style={styles.studentBold}>{studentInfo.name}</Text>
            </Text>
            <Text style={styles.studentText}>
              Adm No: <Text style={styles.studentBold}>{studentInfo.admission}</Text>
            </Text>
            <Text style={styles.studentText}>
              Class: <Text style={styles.studentBold}>{studentInfo.class}</Text>
            </Text>
          </View>

          {/* ─── Payment Details ───────────────────────────── */}
          <View style={styles.paymentRow}>
            <TouchableOpacity style={styles.dateField} onPress={() => setShowDatePicker(true)}>
              <Text style={styles.fieldLabel}>Payment Date</Text>
              <Text style={paymentDate ? styles.fieldValue : styles.fieldPlaceholder}>
                {paymentDate || "dd/mm/yyyy"}
              </Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={paymentDate ? new Date(paymentDate) : new Date()}
                mode="date"
                display="default"
                onChange={(e, date) => {
                  setShowDatePicker(false);
                  if (date) {
                    const dateStr = date.toISOString().split("T")[0];
                    setPaymentDate(dateStr);
                  }
                }}
              />
            )}

            <TouchableOpacity style={styles.modeField} onPress={() => setPaymentModeModalVisible(true)}>
              <Text style={styles.fieldLabel}>Payment Mode</Text>
              <Text style={styles.fieldValue}>{paymentMode}</Text>
              <Ionicons name="chevron-down" size={18} color="#94A3B8" />
            </TouchableOpacity>
          </View>

          {/* ─── UTR / Cheque Number ───────────────────────── */}
          {(paymentMode === "UPI" || paymentMode === "Cheque") && (
            <View style={styles.transactionField}>
              <Text style={styles.fieldLabel}>
                {paymentMode === "UPI" ? "UTR Number *" : "Cheque Number"}
              </Text>
              <TextInput
                style={[styles.transactionInput, paymentMode === "UPI" && !transactionRef.trim() && styles.inputError]}
                value={transactionRef}
                onChangeText={setTransactionRef}
                placeholder={paymentMode === "UPI" ? "Enter UTR Number" : "Enter Cheque Number"}
                placeholderTextColor="#94A3B8"
              />
              {paymentMode === "UPI" && !transactionRef.trim() && (
                <Text style={styles.errorHelper}>Required for UPI</Text>
              )}
            </View>
          )}

          {/* ─── Concession ────────────────────────────────── */}
          <View style={styles.concessionRow}>
            <TouchableOpacity style={styles.concessionField} onPress={() => setConcessionModalVisible(true)}>
              <Text style={styles.fieldLabel}>Concession Type</Text>
              <Text style={styles.fieldValue}>
                {concessionType === "none" ? "No Concession" :
                 concessionType === "amount" ? "Amount (₹)" :
                 concessionType === "percentage" ? "Percentage (%)" :
                 "By Fee Head"}
              </Text>
              <Ionicons name="chevron-down" size={18} color="#94A3B8" />
            </TouchableOpacity>

            {(concessionType === "amount" || concessionType === "percentage") && (
              <TextInput
                style={styles.concessionInput}
                keyboardType="numeric"
                value={concessionValue}
                onChangeText={(text) => {
                  if (text === "") { setConcessionValue(""); return; }
                  let num = parseFloat(text);
                  if (isNaN(num)) return;
                  if (concessionType === "percentage" && num > 100) num = 100;
                  if (concessionType === "amount" && num > total) num = total;
                  if (num < 0) num = 0;
                  setConcessionValue(String(num));
                }}
                placeholder={concessionType === "amount" ? "Amount" : "%"}
                placeholderTextColor="#94A3B8"
              />
            )}

            {concessionAmt > 0 && (
              <View style={styles.concessionAmtBox}>
                <Text style={styles.concessionAmtLabel}>Concession Amount</Text>
                <Text style={styles.concessionAmtValue}>{formatCurrency(concessionAmt)}</Text>
              </View>
            )}
          </View>

          {/* ─── By Head Concession Selection ──────────────── */}
          {concessionType === "by_head" && feeItems.length > 0 && (
            <View style={styles.headSelection}>
              <Text style={styles.headSelectionTitle}>Select fee heads to waive</Text>
              <View style={styles.headChips}>
                {feeItems.map((fi) => {
                  const isSelected = concessionHeads.includes(fi.fee_head);
                  return (
                    <TouchableOpacity
                      key={fi.fee_head}
                      style={[styles.headChip, isSelected && styles.headChipSelected]}
                      onPress={() => toggleConcessionHead(fi.fee_head)}
                    >
                      <View style={[styles.checkbox, isSelected && styles.checkboxChecked]}>
                        {isSelected && <Text style={styles.checkmark}>✓</Text>}
                      </View>
                      <View>
                        <Text style={[styles.headChipName, isSelected && styles.headChipNameSelected]}>
                          {fi.fee_head}
                        </Text>
                        <Text style={styles.headChipAmount}>
                          ₹{parseFloat(fi.amount || 0).toLocaleString("en-IN")}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
              {concessionAmt > 0 && (
                <Text style={styles.waivedTotal}>
                  Total waived: {formatCurrency(concessionAmt)}
                </Text>
              )}
            </View>
          )}

          {/* ─── Fee Items Table ───────────────────────────── */}
          <View style={styles.tableContainer}>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableCell, styles.slCell]}>Sl</Text>
              <Text style={[styles.tableCell, styles.headCell]}>Fee Head</Text>
              <Text style={[styles.tableCell, styles.amountCell]}>Amount (₹)</Text>
              <Text style={[styles.tableCell, styles.actionCell]}>Action</Text>
            </View>

            {feeItems.map((fi, idx) => (
              <View key={idx} style={[styles.tableRow, idx % 2 === 0 && styles.tableRowEven]}>
                <Text style={[styles.tableCell, styles.slCell]}>{idx + 1}</Text>
                <TouchableOpacity
                  style={[styles.tableCell, styles.headCell]}
                  onPress={() => {
                    setEditingFeeIndex(idx);
                    setFeeHeadModalVisible(true);
                  }}
                >
                  <Text style={styles.feeHeadText} numberOfLines={1}>{fi.fee_head}</Text>
                </TouchableOpacity>
                <TextInput
                  style={[styles.tableCell, styles.amountCell, styles.amountInput]}
                  keyboardType="numeric"
                  value={String(fi.amount)}
                  onChangeText={(text) => updateRow(idx, "amount", text)}
                />
                <TouchableOpacity
                  style={[styles.tableCell, styles.actionCell]}
                  onPress={() => removeRow(idx)}
                >
                  <Ionicons name="trash-outline" size={18} color="#C0381A" />
                </TouchableOpacity>
              </View>
            ))}
          </View>

          {/* ─── Add Fee Item ───────────────────────────────── */}
          <View style={styles.addRow}>
            {!allFeeTypesListed ? (
              <TouchableOpacity style={styles.addButton} onPress={addRow}>
                <Ionicons name="add" size={18} color="#1B3A50" />
                <Text style={styles.addButtonText}>Add Fee Item</Text>
              </TouchableOpacity>
            ) : (
              <View />
            )}
            <View style={styles.totalBox}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
              {concessionAmt > 0 && (
                <>
                  <Text style={styles.concessionLabel}>Concession: -{formatCurrency(concessionAmt)}</Text>
                  <Text style={styles.netPayable}>Net Payable: {formatCurrency(netPayable)}</Text>
                </>
              )}
            </View>
          </View>

          {/* ─── Amount in Words ───────────────────────────── */}
          <View style={styles.wordsContainer}>
            <Text style={styles.wordsLabel}>Amount in Words</Text>
            <Text style={styles.wordsValue}>{amountInWords}</Text>
          </View>

          {/* ─── Action Buttons ────────────────────────────── */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.cancelBtn]}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.saveBtn]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.saveBtnText}>Save Changes</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* ─── Payment Mode Modal ───────────────────────────── */}
      <Modal visible={paymentModeModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Select Payment Mode</Text>
            {PAYMENT_MODES.map((mode) => (
              <TouchableOpacity
                key={mode}
                style={[styles.modalItem, paymentMode === mode && styles.modalItemActive]}
                onPress={() => {
                  setPaymentMode(mode);
                  setTransactionRef("");
                  setPaymentModeModalVisible(false);
                }}
              >
                <Text style={[styles.modalItemText, paymentMode === mode && styles.modalItemTextActive]}>
                  {mode}
                </Text>
                {paymentMode === mode && <Ionicons name="checkmark" size={20} color="#0C1A22" />}
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={styles.modalCancel}
              onPress={() => setPaymentModeModalVisible(false)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ─── Concession Type Modal ────────────────────────── */}
      <Modal visible={concessionModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Select Concession Type</Text>
            {[
              { value: "none", label: "No Concession" },
              { value: "amount", label: "Amount (₹)" },
              { value: "percentage", label: "Percentage (%)" },
              { value: "by_head", label: "By Fee Head" },
            ].map((opt) => (
              <TouchableOpacity
                key={opt.value}
                style={[styles.modalItem, concessionType === opt.value && styles.modalItemActive]}
                onPress={() => {
                  setConcessionType(opt.value);
                  setConcessionValue("");
                  setConcessionHeads([]);
                  setConcessionModalVisible(false);
                }}
              >
                <Text style={[styles.modalItemText, concessionType === opt.value && styles.modalItemTextActive]}>
                  {opt.label}
                </Text>
                {concessionType === opt.value && <Ionicons name="checkmark" size={20} color="#0C1A22" />}
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={styles.modalCancel}
              onPress={() => setConcessionModalVisible(false)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ─── Fee Head Edit Modal ──────────────────────────── */}
      <Modal visible={feeHeadModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Select Fee Head</Text>
            <ScrollView style={{ maxHeight: 300 }}>
              {allFeeTypes.map((ft) => {
                const isUsed = feeItems.some(fi => fi.fee_head === ft.fee_head);
                return (
                  <TouchableOpacity
                    key={ft.fee_head}
                    style={[styles.modalItem, isUsed && styles.modalItemDisabled]}
                    onPress={() => {
                      if (!isUsed && editingFeeIndex !== null) {
                        updateRow(editingFeeIndex, "fee_head", ft.fee_head);
                        updateRow(editingFeeIndex, "amount", ft.amount);
                        setFeeHeadModalVisible(false);
                        setEditingFeeIndex(null);
                      }
                    }}
                    disabled={isUsed}
                  >
                    <Text style={[styles.modalItemText, isUsed && styles.modalItemTextDisabled]}>
                      {ft.fee_head}
                    </Text>
                    {isUsed && <Text style={styles.usedTag}>Used</Text>}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <TouchableOpacity
              style={styles.modalCancel}
              onPress={() => {
                setFeeHeadModalVisible(false);
                setEditingFeeIndex(null);
              }}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ─── Confirm Save Modal ───────────────────────────── */}
      <Modal visible={confirmModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.confirmModal}>
            <Text style={styles.confirmTitle}>Confirm Edit</Text>
            <Text style={styles.confirmMessage}>
              Are you sure you want to save changes to this receipt?
            </Text>
            <View style={styles.confirmActions}>
              <TouchableOpacity
                style={[styles.confirmBtn, styles.cancelConfirmBtn]}
                onPress={() => setConfirmModalVisible(false)}
              >
                <Text style={styles.cancelConfirmText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmBtn, styles.saveConfirmBtn]}
                onPress={confirmSave}
              >
                <Text style={styles.saveConfirmText}>Save Changes</Text>
              </TouchableOpacity>
            </View>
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
  center: {
    flex: 1,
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
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    flex: 1,
    marginLeft: 12,
  },

  scrollView: {
    flex: 1,
    padding: 16,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },

  // ─── Student Info ────────────────────────────────────────
  studentInfo: {
    backgroundColor: "rgba(91,184,212,0.06)",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  studentText: {
    fontSize: 14,
    color: "#0C1A22",
    marginBottom: 2,
  },
  studentBold: {
    fontWeight: "700",
  },

  // ─── Payment Details ─────────────────────────────────────
  paymentRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 12,
  },
  dateField: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  modeField: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 2,
  },
  fieldValue: {
    fontSize: 14,
    color: "#0C1A22",
  },
  fieldPlaceholder: {
    fontSize: 14,
    color: "#94A3B8",
  },

  // ─── Transaction Ref ─────────────────────────────────────
  transactionField: {
    marginBottom: 12,
  },
  transactionInput: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: "#0C1A22",
    backgroundColor: "#fff",
  },
  inputError: {
    borderColor: "#C0381A",
  },
  errorHelper: {
    fontSize: 12,
    color: "#C0381A",
    marginTop: 4,
  },

  // ─── Concession ──────────────────────────────────────────
  concessionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 12,
    flexWrap: "wrap",
  },
  concessionField: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 140,
  },
  concessionInput: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    width: 100,
    color: "#0C1A22",
    backgroundColor: "#fff",
  },
  concessionAmtBox: {
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  concessionAmtLabel: {
    fontSize: 10,
    color: "#64748B",
  },
  concessionAmtValue: {
    fontSize: 13,
    fontWeight: "700",
    color: "#7A6400",
  },

  // ─── By Head Selection ──────────────────────────────────
  headSelection: {
    backgroundColor: "rgba(201,168,0,0.07)",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(201,168,0,0.25)",
  },
  headSelectionTitle: {
    fontWeight: "700",
    fontSize: 13,
    color: "#7A6400",
    marginBottom: 8,
  },
  headChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  headChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: "#fff",
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  headChipSelected: {
    backgroundColor: "rgba(201,168,0,0.18)",
    borderColor: "#C9A800",
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: "#CBD5E1",
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxChecked: {
    backgroundColor: "#C9A800",
    borderColor: "#C9A800",
  },
  checkmark: {
    fontSize: 10,
    fontWeight: "700",
    color: "#fff",
  },
  headChipName: {
    fontSize: 12,
    fontWeight: "600",
    color: "#0C1A22",
  },
  headChipNameSelected: {
    color: "#7A6400",
  },
  headChipAmount: {
    fontSize: 10,
    color: "#64748B",
  },
  waivedTotal: {
    marginTop: 8,
    fontSize: 13,
    fontWeight: "700",
    color: "#7A6400",
  },

  // ─── Table ──────────────────────────────────────────────
  tableContainer: {
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    overflow: "hidden",
    marginBottom: 12,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#F8FAFC",
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 4,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  tableRowEven: {
    backgroundColor: "#FAFBFC",
  },
  tableCell: {
    fontSize: 13,
    color: "#0C1A22",
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  slCell: {
    width: 30,
    textAlign: "center",
  },
  headCell: {
    flex: 1,
  },
  amountCell: {
    width: 90,
  },
  actionCell: {
    width: 40,
    alignItems: "center",
  },
  feeHeadText: {
    fontSize: 13,
    color: "#0C1A22",
  },
  amountInput: {
    textAlign: "right",
    padding: 0,
    fontSize: 13,
    color: "#0C1A22",
  },

  // ─── Add Row ────────────────────────────────────────────
  addRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 6,
  },
  addButtonText: {
    color: "#1B3A50",
    fontWeight: "600",
    fontSize: 14,
  },
  totalBox: {
    alignItems: "flex-end",
  },
  totalLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0C1A22",
  },
  totalValue: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0C1A22",
  },
  concessionLabel: {
    fontSize: 12,
    color: "#C0381A",
  },
  netPayable: {
    fontSize: 15,
    fontWeight: "800",
    color: "#1A4A3A",
  },

  // ─── Amount in Words ────────────────────────────────────
  wordsContainer: {
    backgroundColor: "#F8FAFC",
    borderRadius: 8,
    padding: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  wordsLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 2,
  },
  wordsValue: {
    fontSize: 14,
    color: "#0C1A22",
    fontStyle: "italic",
  },

  // ─── Action Buttons ─────────────────────────────────────
  actionButtons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
  },
  actionBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 100,
    alignItems: "center",
  },
  cancelBtn: {
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cancelBtnText: {
    color: "#475569",
    fontWeight: "600",
  },
  saveBtn: {
    backgroundColor: "#0C1A22",
  },
  saveBtnText: {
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
    width: width - 40,
    maxWidth: 400,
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
  modalItemDisabled: {
    opacity: 0.5,
  },
  modalItemText: {
    fontSize: 16,
    color: "#0C1A22",
  },
  modalItemTextActive: {
    fontWeight: "600",
  },
  modalItemTextDisabled: {
    color: "#94A3B8",
  },
  usedTag: {
    fontSize: 12,
    color: "#94A3B8",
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

  // ─── Confirm Modal ──────────────────────────────────────
  confirmModal: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: width - 48,
    maxWidth: 380,
  },
  confirmTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    textAlign: "center",
    marginBottom: 8,
  },
  confirmMessage: {
    fontSize: 14,
    color: "#475569",
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 20,
  },
  confirmActions: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
  },
  confirmBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 100,
    alignItems: "center",
  },
  cancelConfirmBtn: {
    backgroundColor: "#F1F5F9",
  },
  cancelConfirmText: {
    color: "#475569",
    fontWeight: "600",
  },
  saveConfirmBtn: {
    backgroundColor: "#0C1A22",
  },
  saveConfirmText: {
    color: "#fff",
    fontWeight: "600",
  },
});