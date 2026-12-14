// import { StyleSheet, Text, View } from 'react-native'
// import React from 'react'

// const LeaveExportScreen = () => {
//   return (
//     <View>
//       <Text>LeaveExportScreen</Text>
//     </View>
//   )
// }

// export default LeaveExportScreen

// const styles = StyleSheet.create({})


// =======


// screens/Leave/LeaveExportScreen.js
import React, { useState, useEffect, useCallback, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  FlatList,
  ActivityIndicator,
  Alert,
  Dimensions,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { AuthContext } from "../context/AuthContext";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

// ─── Helpers ──────────────────────────────────────────────
const formatDateDMY = (dateStr) => {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yy = String(d.getFullYear()).slice(2);
  return `${dd}.${mm}.${yy}`;
};

const formatDateForInput = (date) => {
  if (!date) return "";
  const d = new Date(date);
  return d.toISOString().split("T")[0];
};

const getToday = () => {
  const now = new Date();
  return now.toISOString().split("T")[0];
};

const getStartOfYear = () => {
  const now = new Date();
  return `${now.getFullYear()}-01-01`;
};

// ─── Main Component ──────────────────────────────────────
export default function LeaveExportScreen({ navigation }) {
  const { userData } = useContext(AuthContext);
  const schoolId = userData?.school_id || 1;

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filterType, setFilterType] = useState("ALL");

  const today = new Date();
  const [reportDate, setReportDate] = useState(getToday());
  const [startDate, setStartDate] = useState(getStartOfYear());
  const [endDate, setEndDate] = useState(getToday());

  // Leave types dropdown modal
  const [typeModalVisible, setTypeModalVisible] = useState(false);

  // Date picker states
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [showReportPicker, setShowReportPicker] = useState(false);

  // ─── Fetch Data ──────────────────────────────────────────
  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      let url = `${API_URL}/leave-policy/export`;
      if (startDate && endDate) {
        url += `?startDate=${startDate}&endDate=${endDate}`;
      }
      const response = await fetch(url, {
        headers: { school_id: String(schoolId) },
      });
      if (!response.ok) throw new Error("Failed to load data");
      const json = await response.json();
      setData(Array.isArray(json) ? json : []);
    } catch (err) {
      setError(err.message || "Failed to load leave export data.");
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate, schoolId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ─── Leave Types ──────────────────────────────────────────
  const leaveTypes = ["ALL", ...new Set(data.map((d) => d.leave_type))];
  const filteredData = filterType === "ALL"
    ? data
    : data.filter((d) => d.leave_type === filterType);

  // ─── PDF Generation ──────────────────────────────────────
  const generatePDF = async () => {
    const htmlContent = generateHTML();
    try {
      const { uri } = await Print.printToFileAsync({ html: htmlContent });
      await Sharing.shareAsync(uri, {
        mimeType: "application/pdf",
        dialogTitle: `Leave_Taken_${startDate}_to_${endDate}.pdf`,
      });
    } catch (error) {
      Alert.alert("Error", "Failed to generate PDF. Please try again.");
      console.error(error);
    }
  };

  const generateHTML = () => {
    const rowsHtml = filteredData.map((staff, idx) => {
      const rowCount = staff.entries.length + 1;
      let entriesHtml = "";
      staff.entries.forEach((entry, eIdx) => {
        entriesHtml += `
          <tr>
            ${eIdx === 0 ? `
              <td rowspan="${rowCount}" style="border:1px solid #000;padding:5px 7px;text-align:center;font-weight:600;font-size:0.78rem;">${staff.sr_no}</td>
              <td rowspan="${rowCount}" style="border:1px solid #000;padding:5px 7px;text-align:left;font-weight:600;font-size:0.78rem;">${staff.name}</td>
              <td rowspan="${rowCount}" style="border:1px solid #000;padding:5px 7px;text-align:center;font-size:0.78rem;">${staff.leave_type}</td>
              <td rowspan="${rowCount}" style="border:1px solid #000;padding:5px 7px;text-align:center;font-size:0.78rem;">${staff.leave_at_credit || "—"}</td>
            ` : ""}
            <td style="border:1px solid #000;padding:5px 7px;text-align:center;font-size:0.78rem;">${formatDateDMY(entry.from)}</td>
            <td style="border:1px solid #000;padding:5px 7px;text-align:center;font-size:0.78rem;">${formatDateDMY(entry.to)}</td>
            <td style="border:1px solid #000;padding:5px 7px;text-align:center;font-size:0.78rem;">${entry.days}</td>
            ${eIdx === 0 ? `
              <td rowspan="${rowCount}" style="border:1px solid #000;padding:5px 7px;text-align:center;font-weight:600;font-size:0.78rem;">${staff.balance}</td>
            ` : ""}
          </tr>
        `;
      });
      // TOTAL row
      entriesHtml += `
        <tr>
          <td colspan="2" style="border:1px solid #000;padding:5px 7px;text-align:right;font-weight:700;font-size:0.75rem;background:#f5f5f5;">TOTAL</td>
          <td style="border:1px solid #000;padding:5px 7px;text-align:center;font-weight:700;font-size:0.75rem;background:#f5f5f5;">${staff.total_days}</td>
        </tr>
      `;
      return entriesHtml;
    }).join("");

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Leave Taken Report</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { font-family: 'Arial', sans-serif; background: #fff; padding: 12px; }
            .header { text-align: center; margin-bottom: 6px; }
            .header h1 { font-weight: 700; font-size: 0.85rem; text-transform: uppercase; letter-spacing: 0.04em; line-height: 1.5; }
            .header h2 { font-weight: 700; font-size: 0.82rem; text-transform: uppercase; letter-spacing: 0.03em; }
            table { width: 100%; border-collapse: collapse; font-size: 0.78rem; font-family: 'Arial', sans-serif; }
            th { border: 1px solid #000; padding: 5px 6px; text-align: center; font-weight: 700; background: #fff; color: #000; vertical-align: middle; }
            td { border: 1px solid #000; padding: 5px 7px; text-align: center; vertical-align: middle; }
            .text-left { text-align: left; }
            .text-right { text-align: right; }
            .font-bold { font-weight: 700; }
            .bg-light { background: #f5f5f5; }
            @media print {
              body { padding: 6px; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>LEAVE TAKEN FROM ${formatDateDMY(startDate)} TO ${formatDateDMY(endDate)}</h1>
            <h2>COMMITTEE MEETING HELD ON ${formatDateDMY(reportDate)}</h2>
          </div>
          ${filteredData.length === 0 ? `
            <p style="text-align:center;color:#555;padding:24px 0;">No approved leave records found.</p>
          ` : `
            <table>
              <thead>
                <tr>
                  <th>Sr.<br>No.</th>
                  <th>Name of the Staff</th>
                  <th>Type of<br>Leave</th>
                  <th>Leave at<br>Credit</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Total No of<br>days</th>
                  <th>Balance</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          `}
        </body>
      </html>
    `;
  };

  // ─── Render Dropdown Modal ──────────────────────────────
  const renderTypeModal = () => (
    <Modal visible={typeModalVisible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Select Leave Type</Text>
          {leaveTypes.map((type) => (
            <TouchableOpacity
              key={type}
              style={[styles.modalItem, filterType === type && styles.modalItemActive]}
              onPress={() => {
                setFilterType(type);
                setTypeModalVisible(false);
              }}
            >
              <Text style={[styles.modalItemText, filterType === type && styles.modalItemTextActive]}>
                {type === "ALL" ? "All Types" : type}
              </Text>
              {filterType === type && <Ionicons name="checkmark" size={18} color="#0C1A22" />}
            </TouchableOpacity>
          ))}
          <TouchableOpacity style={styles.modalCancel} onPress={() => setTypeModalVisible(false)}>
            <Text style={styles.modalCancelText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  // ─── Render Date Picker ──────────────────────────────────
  const renderDatePicker = (value, onChange, show, setShow) => (
    <>
      <TouchableOpacity style={styles.dateButton} onPress={() => setShow(true)}>
        <Text style={styles.dateText}>{value ? formatDateDMY(value) : "Select date"}</Text>
      </TouchableOpacity>
      {show && (
        <DateTimePicker
          value={value ? new Date(value) : new Date()}
          mode="date"
          display="default"
          onChange={(event, date) => {
            setShow(false);
            if (date) {
              const dateStr = formatDateForInput(date);
              onChange(dateStr);
            }
          }}
        />
      )}
    </>
  );

  // ─── Render ──────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0D1B4B" />
        <Text style={{ marginTop: 12, color: "#6b7280" }}>Loading leave data...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#0D1B4B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Leave Taken — Export Report</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Controls ───────────────────────────────────────── */}
        <View style={styles.controlsContainer}>
          {/* Leave Type */}
          <View style={styles.controlItem}>
            <Text style={styles.controlLabel}>Leave Type</Text>
            <TouchableOpacity style={styles.dropdown} onPress={() => setTypeModalVisible(true)}>
              <Text style={styles.dropdownText}>
                {filterType === "ALL" ? "All Types" : filterType}
              </Text>
              <Ionicons name="chevron-down" size={18} color="#64748B" />
            </TouchableOpacity>
          </View>

          {/* Start Date */}
          <View style={styles.controlItem}>
            <Text style={styles.controlLabel}>Start Date</Text>
            {renderDatePicker(startDate, setStartDate, showStartPicker, setShowStartPicker)}
          </View>

          {/* End Date */}
          <View style={styles.controlItem}>
            <Text style={styles.controlLabel}>End Date</Text>
            {renderDatePicker(endDate, setEndDate, showEndPicker, setShowEndPicker)}
          </View>

          {/* Report Date */}
          <View style={styles.controlItem}>
            <Text style={styles.controlLabel}>Report Date</Text>
            {renderDatePicker(reportDate, setReportDate, showReportPicker, setShowReportPicker)}
          </View>

          {/* Download Button */}
          <TouchableOpacity
            style={[styles.downloadButton, (loading || error) && styles.downloadButtonDisabled]}
            onPress={generatePDF}
            disabled={loading || !!error}
          >
            <Ionicons name="download-outline" size={20} color="#fff" />
            <Text style={styles.downloadButtonText}>Download PDF</Text>
          </TouchableOpacity>
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}

        {/* ─── Table ──────────────────────────────────────────── */}
        {!loading && !error && (
          <>
            {filteredData.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No approved leave records found.</Text>
              </View>
            ) : (
              <ScrollView horizontal style={styles.tableScroll} showsHorizontalScrollIndicator={true}>
                <View style={styles.tableWrapper}>
                  <View style={styles.tableHeader}>
                    <Text style={[styles.headerCell, { width: 40 }]}>Sr.</Text>
                    <Text style={[styles.headerCell, { width: 120 }]}>Name</Text>
                    <Text style={[styles.headerCell, { width: 80 }]}>Type</Text>
                    <Text style={[styles.headerCell, { width: 70 }]}>Credit</Text>
                    <Text style={[styles.headerCell, { width: 70 }]}>From</Text>
                    <Text style={[styles.headerCell, { width: 70 }]}>To</Text>
                    <Text style={[styles.headerCell, { width: 60 }]}>Days</Text>
                    <Text style={[styles.headerCell, { width: 70 }]}>Balance</Text>
                  </View>

                  {filteredData.map((staff, idx) => {
                    const rowCount = staff.entries.length + 1;
                    return staff.entries.map((entry, eIdx) => (
                      <View key={`${staff.user_id}_${eIdx}`} style={styles.tableRow}>
                        {eIdx === 0 && (
                          <>
                            <Text style={[styles.rowCell, { width: 40, fontWeight: "700" }]}>{staff.sr_no}</Text>
                            <Text style={[styles.rowCell, { width: 120, fontWeight: "700", textAlign: "left" }]}>{staff.name}</Text>
                            <Text style={[styles.rowCell, { width: 80 }]}>{staff.leave_type}</Text>
                            <Text style={[styles.rowCell, { width: 70 }]}>{staff.leave_at_credit || "—"}</Text>
                          </>
                        )}
                        <Text style={[styles.rowCell, { width: 70 }]}>{formatDateDMY(entry.from)}</Text>
                        <Text style={[styles.rowCell, { width: 70 }]}>{formatDateDMY(entry.to)}</Text>
                        <Text style={[styles.rowCell, { width: 60 }]}>{entry.days}</Text>
                        {eIdx === 0 && (
                          <Text style={[styles.rowCell, { width: 70, fontWeight: "700" }]}>{staff.balance}</Text>
                        )}
                      </View>
                    ));
                  })}

                  {/* Total row */}
                  {filteredData.map((staff) => (
                    <View key={`total_${staff.user_id}`} style={[styles.tableRow, styles.totalRow]}>
                      <Text style={[styles.rowCell, { width: 160, textAlign: "right", fontWeight: "700" }]}>TOTAL</Text>
                      <Text style={[styles.rowCell, { width: 70, fontWeight: "700", textAlign: "center" }]}>{staff.total_days}</Text>
                    </View>
                  ))}
                </View>
              </ScrollView>
            )}
          </>
        )}
      </ScrollView>

      {/* ─── Dropdown Modal ────────────────────────────────── */}
      {renderTypeModal()}
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f7fb" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 20 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  backButton: { marginRight: 12, padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: "700", color: "#0D1B4B" },
  scrollView: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 40 },

  // Controls
  controlsContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginBottom: 16,
  },
  controlItem: {
    marginBottom: 12,
  },
  controlLabel: {
    fontSize: 13,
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
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  dropdownText: {
    fontSize: 14,
    color: "#0C1A22",
  },
  dateButton: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  dateText: {
    fontSize: 14,
    color: "#0C1A22",
  },
  downloadButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0D1B4B",
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
    marginTop: 4,
  },
  downloadButtonDisabled: {
    opacity: 0.5,
  },
  downloadButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },
  errorText: {
    color: "#C0381A",
    marginBottom: 12,
    fontSize: 13,
  },

  // Table
  tableScroll: {
    marginHorizontal: -4,
  },
  tableWrapper: {
    backgroundColor: "#fff",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
    minWidth: 620,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#F8FAFC",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    paddingVertical: 6,
  },
  headerCell: {
    fontSize: 11,
    fontWeight: "700",
    color: "#475569",
    textAlign: "center",
    paddingHorizontal: 4,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    paddingVertical: 4,
  },
  totalRow: {
    backgroundColor: "#f5f5f5",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingVertical: 4,
  },
  rowCell: {
    fontSize: 12,
    color: "#0C1A22",
    textAlign: "center",
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  emptyState: {
    paddingVertical: 40,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    color: "#64748B",
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 48,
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
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  modalItemActive: {
    backgroundColor: "rgba(0,0,0,0.02)",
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
