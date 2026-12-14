
// screens/FeeStatementScreen.js

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
  Share,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import {API_URL} from "@env"


const { width } = Dimensions.get("window");
const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// ─── Helper ──────────────────────────────────────────────
const formatCurrency = (amount) => {
  const num = parseFloat(amount || 0);
  return num.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
};

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN");
};

// ─── Main Component ──────────────────────────────────────
export default function FeeStatementScreen({ navigation, route }) {
  const {
    schoolId = 1,
    fromDate,
    toDate,
    classes = [],
    paymentModes = [],
    stmtType = "regular", // 'regular' or 'incidental'
    mode = "preview", // 'preview' or 'download'
  } = route.params || {};

  // ─── State ──────────────────────────────────────────────
  const [loading, setLoading] = useState(true);
  const [receipts, setReceipts] = useState([]);
  const [feeHeads, setFeeHeads] = useState([]);
  const [totals, setTotals] = useState({ byHead: {}, grandTotal: 0, totalConcession: 0 });

  // ─── Fetch Receipts ─────────────────────────────────────
  useEffect(() => {
    const fetchReceipts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.append("school_id", schoolId);
        if (fromDate) params.append("start_date", fromDate);
        if (toDate) params.append("end_date", toDate);
        if (classes.length) params.append("class_id", classes.join(","));
        if (paymentModes.length) params.append("payment_mode", paymentModes.join(","));

        const url = `${API_URL}/receipts?${params.toString()}`;
        const response = await fetch(url);
        const data = await response.json();
        setReceipts(data);

        // Extract fee heads
        const heads = new Set();
        data.forEach((r) => {
          (r.fee_items || []).forEach((fi) => {
            const isIncidental = (fi.fee_head || "").toLowerCase() === "incidental fee";
            if (stmtType === "incidental" ? isIncidental : !isIncidental) {
              heads.add(fi.fee_head);
            }
          });
        });
        const feeHeadArray = Array.from(heads);
        setFeeHeads(feeHeadArray);

        // Compute totals
        const byHead = {};
        feeHeadArray.forEach((head) => (byHead[head] = 0));
        let grandTotal = 0;
        let totalConcession = 0;

        data.forEach((r) => {
          const waivedHeads =
            r.concession_type === "by_head" && Array.isArray(r.concession_heads)
              ? r.concession_heads.map((h) => h.toLowerCase())
              : [];
          const rowTotal = (r.fee_items || [])
            .filter((fi) => {
              const isIncidental = (fi.fee_head || "").toLowerCase() === "incidental fee";
              return stmtType === "incidental" ? isIncidental : !isIncidental;
            })
            .reduce((sum, fi) => {
              const isWaived = waivedHeads.includes((fi.fee_head || "").toLowerCase());
              return sum + (isWaived ? 0 : parseFloat(fi.amount || 0));
            }, 0);
          grandTotal += rowTotal;
          totalConcession += parseFloat(r.concession_amount || 0);
          feeHeadArray.forEach((head) => {
            const item = (r.fee_items || []).find((fi) => fi.fee_head === head);
            const isWaived = waivedHeads.includes(head.toLowerCase());
            if (item && !isWaived) {
              byHead[head] += parseFloat(item.amount);
            }
          });
        });

        setTotals({ byHead, grandTotal, totalConcession });
      } catch (error) {
        Alert.alert("Error", "Failed to load statement.");
      } finally {
        setLoading(false);
      }
    };

    fetchReceipts();
  }, [schoolId, fromDate, toDate, classes, paymentModes, stmtType]);

  // ─── Filter receipts for incidental mode ──────────────
  const filteredReceipts = stmtType === "incidental"
    ? receipts.filter((r) =>
        (r.fee_items || []).some(
          (fi) =>
            (fi.fee_head || "").toLowerCase() === "incidental fee" &&
            parseFloat(fi.amount || 0) > 0
        )
      )
    : receipts;

  // ─── Print / Share ──────────────────────────────────────
  const handlePrint = async () => {
    if (filteredReceipts.length === 0) {
      Alert.alert("Info", "No data to print.");
      return;
    }

    const schoolName = receipts.length > 0 ? receipts[0].school_name : "ST FRANCIS DE SALES HIGH SCHOOL, NAGPUR";
    const generatedOn = new Date().toLocaleDateString("en-IN");
    const dateLabel =
      fromDate && toDate
        ? fromDate === toDate
          ? `Date: ${formatDate(fromDate)}`
          : `${formatDate(fromDate)} to ${formatDate(toDate)}`
        : fromDate
        ? `From: ${formatDate(fromDate)}`
        : toDate
        ? `Up to: ${formatDate(toDate)}`
        : "";

    const classLabel = classes.length ? classes.join(", ") : "All Classes";
    const modeLabel = paymentModes.length ? paymentModes.join(", ") : "All Modes";

    // Build HTML table
    let rowsHtml = "";
    filteredReceipts.forEach((r, idx) => {
      const waivedHeads =
        r.concession_type === "by_head" && Array.isArray(r.concession_heads)
          ? r.concession_heads.map((h) => h.toLowerCase())
          : [];
      const rowTotal = (r.fee_items || [])
        .filter((fi) => {
          const isIncidental = (fi.fee_head || "").toLowerCase() === "incidental fee";
          return stmtType === "incidental" ? isIncidental : !isIncidental;
        })
        .reduce((sum, fi) => {
          const isWaived = waivedHeads.includes((fi.fee_head || "").toLowerCase());
          return sum + (isWaived ? 0 : parseFloat(fi.amount || 0));
        }, 0);

      rowsHtml += `<tr>
        <td style="text-align:center;border:1px solid #000;padding:4px;">${idx + 1}</td>
        <td style="border:1px solid #000;padding:4px;">${r.receipt_no || ""}</td>
        <td style="border:1px solid #000;padding:4px;text-transform:uppercase;">${r.first_name || ""} ${r.last_name || ""}</td>
        <td style="text-align:center;border:1px solid #000;padding:4px;">${r.class_id || ""}</td>
        <td style="text-align:center;border:1px solid #000;padding:4px;">${r.section_id || ""}</td>
        <td style="text-align:center;border:1px solid #000;padding:4px;">${r.admission_number || ""}</td>
        <td style="text-align:center;border:1px solid #000;padding:4px;">${r.payment_mode || ""}</td>
        ${feeHeads
          .map((head) => {
            const item = (r.fee_items || []).find((fi) => fi.fee_head === head);
            const isWaived = waivedHeads.includes(head.toLowerCase());
            const amt = item && !isWaived ? parseFloat(item.amount) : 0;
            return `<td style="text-align:right;border:1px solid #000;padding:4px;">${amt > 0 ? Math.round(amt) : ""}</td>`;
          })
          .join("")}
        <td style="text-align:right;font-weight:bold;border:1px solid #000;padding:4px;">${Math.round(rowTotal)}</td>
      </tr>`;
    });

    // Totals row
    const totalsRow = `<tr style="font-weight:bold;background:#f5f5f5;">
      <td style="text-align:center;border:1px solid #000;padding:4px;">${filteredReceipts.length}</td>
      <td colspan="${7 + feeHeads.length}" style="text-align:center;border:1px solid #000;padding:4px;">TOTAL STUDENTS</td>
      ${feeHeads
        .map((head) =>
          `<td style="text-align:right;border:1px solid #000;padding:4px;">${Math.round(totals.byHead[head] || 0)}</td>`
        )
        .join("")}
      <td style="text-align:right;border:1px solid #000;padding:4px;">${Math.round(totals.grandTotal)}</td>
    </tr>`;

    const html = `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; padding: 10mm; }
            .header { text-align: center; margin-bottom: 20px; }
            .header h1 { font-size: 24px; font-weight: bold; text-transform: uppercase; margin: 0; }
            .header h2 { font-size: 18px; font-weight: bold; margin: 5px 0; }
            .header p { margin: 2px 0; font-size: 14px; }
            table { width: 100%; border-collapse: collapse; font-size: 12px; }
            th, td { border: 1px solid #000; padding: 4px; }
            th { background-color: #E1F5FE; color: #01579B; font-weight: bold; text-align: center; }
            .total-row { font-weight: bold; background-color: #f5f5f5; }
            .page-break { page-break-after: always; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${schoolName}</h1>
            <h2>Fee Collection Statement (${stmtType === "incidental" ? "Incidental Fee" : "Regular Fees"})</h2>
            <p>Generated on ${generatedOn}</p>
            ${dateLabel ? `<p>${dateLabel}</p>` : ""}
            <p>Class: ${classLabel} | Payment Mode: ${modeLabel}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>SL<br/>No</th>
                <th>Rec No</th>
                <th>Student Name</th>
                <th>Class</th>
                <th>Section</th>
                <th>Adm. No.</th>
                <th>Mode</th>
                ${feeHeads.map((head) => `<th>${head}</th>`).join("")}
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
              ${totalsRow}
            </tbody>
          </table>
        </body>
      </html>
    `;

    try {
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri, { mimeType: "application/pdf", dialogTitle: "Fee Statement" });
    } catch (error) {
      Alert.alert("Error", "Failed to generate PDF.");
    }
  };

  // ─── Render Loading ────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading statement...</Text>
      </SafeAreaView>
    );
  }

  // ─── Render Empty State ────────────────────────────────
  if (filteredReceipts.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Fee Collection Statement</Text>
        </View>

        {/* Empty State */}
        <View style={styles.emptyContainer}>
          <Ionicons name="receipt-outline" size={64} color="#CBD5E1" />
          <Text style={styles.emptyTitle}>No receipts found</Text>
          <Text style={styles.emptySub}>Try adjusting your search or filters.</Text>
          <TouchableOpacity style={styles.emptyBackBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.emptyBackBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ─── Render Data ────────────────────────────────────────
  const schoolName = receipts.length > 0 ? receipts[0].school_name : "ST FRANCIS DE SALES HIGH SCHOOL, NAGPUR";
  const generatedOn = new Date().toLocaleDateString("en-IN");
  const dateLabel =
    fromDate && toDate
      ? fromDate === toDate
        ? `Date: ${formatDate(fromDate)}`
        : `${formatDate(fromDate)} to ${formatDate(toDate)}`
      : fromDate
      ? `From: ${formatDate(fromDate)}`
      : toDate
      ? `Up to: ${formatDate(toDate)}`
      : "";
  const classLabel = classes.length ? classes.join(", ") : "All Classes";
  const modeLabel = paymentModes.length ? paymentModes.join(", ") : "All Modes";

  return (
    <SafeAreaView style={styles.container}>
      {/* ─── Header ──────────────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={26} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Fee Collection Statement</Text>
        <TouchableOpacity style={styles.printButton} onPress={handlePrint}>
          <Ionicons name="print-outline" size={22} color="#1A4A3A" />
          <Text style={styles.printButtonText}>Print</Text>
        </TouchableOpacity>
      </View>

      {/* ─── Info Bar ───────────────────────────────────────── */}
      <View style={styles.infoBar}>
        <Text style={styles.infoText}>{schoolName}</Text>
        <Text style={styles.infoText}>
          {stmtType === "incidental" ? "Incidental Fee" : "Regular Fees"} — {generatedOn}
        </Text>
        {dateLabel ? <Text style={styles.infoText}>{dateLabel}</Text> : null}
        <Text style={styles.infoText}>Class: {classLabel} | Mode: {modeLabel}</Text>
      </View>

      {/* ─── Table ───────────────────────────────────────────── */}
      <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.tableContainer}>
        <View>
          {/* Header Row */}
          <View style={styles.headerRow}>
            <View style={[styles.cell, styles.cellSl]}>
              <Text style={styles.headerCellText}>SL</Text>
            </View>
            <View style={[styles.cell, styles.cellReceipt]}>
              <Text style={styles.headerCellText}>Rec No</Text>
            </View>
            <View style={[styles.cell, styles.cellName]}>
              <Text style={styles.headerCellText}>Student</Text>
            </View>
            <View style={[styles.cell, styles.cellClass]}>
              <Text style={styles.headerCellText}>Class</Text>
            </View>
            <View style={[styles.cell, styles.cellSection]}>
              <Text style={styles.headerCellText}>Sec</Text>
            </View>
            <View style={[styles.cell, styles.cellAdm]}>
              <Text style={styles.headerCellText}>Adm No</Text>
            </View>
            <View style={[styles.cell, styles.cellMode]}>
              <Text style={styles.headerCellText}>Mode</Text>
            </View>
            {feeHeads.map((head) => (
              <View key={head} style={[styles.cell, styles.cellHead]}>
                <Text style={styles.headerCellText}>{head}</Text>
              </View>
            ))}
            <View style={[styles.cell, styles.cellTotal]}>
              <Text style={styles.headerCellText}>Total</Text>
            </View>
          </View>

          {/* Data Rows */}
          {filteredReceipts.map((r, idx) => {
            const waivedHeads =
              r.concession_type === "by_head" && Array.isArray(r.concession_heads)
                ? r.concession_heads.map((h) => h.toLowerCase())
                : [];
            const rowTotal = (r.fee_items || [])
              .filter((fi) => {
                const isIncidental = (fi.fee_head || "").toLowerCase() === "incidental fee";
                return stmtType === "incidental" ? isIncidental : !isIncidental;
              })
              .reduce((sum, fi) => {
                const isWaived = waivedHeads.includes((fi.fee_head || "").toLowerCase());
                return sum + (isWaived ? 0 : parseFloat(fi.amount || 0));
              }, 0);

            return (
              <View key={r.receipt_id} style={styles.dataRow}>
                <View style={[styles.cell, styles.cellSl]}>
                  <Text style={styles.dataCellText}>{idx + 1}</Text>
                </View>
                <View style={[styles.cell, styles.cellReceipt]}>
                  <Text style={styles.dataCellText}>{r.receipt_no}</Text>
                </View>
                <View style={[styles.cell, styles.cellName]}>
                  <Text style={styles.dataCellText}>{r.first_name} {r.last_name}</Text>
                </View>
                <View style={[styles.cell, styles.cellClass]}>
                  <Text style={styles.dataCellText}>{r.class_id}</Text>
                </View>
                <View style={[styles.cell, styles.cellSection]}>
                  <Text style={styles.dataCellText}>{r.section_id || ""}</Text>
                </View>
                <View style={[styles.cell, styles.cellAdm]}>
                  <Text style={styles.dataCellText}>{r.admission_number || ""}</Text>
                </View>
                <View style={[styles.cell, styles.cellMode]}>
                  <Text style={styles.dataCellText}>{r.payment_mode || ""}</Text>
                </View>
                {feeHeads.map((head) => {
                  const item = (r.fee_items || []).find((fi) => fi.fee_head === head);
                  const isWaived = waivedHeads.includes(head.toLowerCase());
                  const amt = item && !isWaived ? parseFloat(item.amount) : 0;
                  return (
                    <View key={head} style={[styles.cell, styles.cellHead]}>
                      <Text style={styles.dataCellText}>{amt > 0 ? Math.round(amt) : ""}</Text>
                    </View>
                  );
                })}
                <View style={[styles.cell, styles.cellTotal]}>
                  <Text style={[styles.dataCellText, styles.totalText]}>{Math.round(rowTotal)}</Text>
                </View>
              </View>
            );
          })}

          {/* Totals Row */}
          <View style={[styles.dataRow, styles.totalsRow]}>
            <View style={[styles.cell, styles.cellSl]}>
              <Text style={styles.totalsCellText}>{filteredReceipts.length}</Text>
            </View>
            <View style={[styles.cell, { flex: 7 + feeHeads.length }]}>
              <Text style={styles.totalsCellText}>TOTAL STUDENTS</Text>
            </View>
            {feeHeads.map((head) => (
              <View key={head} style={[styles.cell, styles.cellHead]}>
                <Text style={styles.totalsCellText}>{Math.round(totals.byHead[head] || 0)}</Text>
              </View>
            ))}
            <View style={[styles.cell, styles.cellTotal]}>
              <Text style={styles.totalsCellText}>{Math.round(totals.grandTotal)}</Text>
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
    paddingHorizontal: 40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    flex: 1,
  },
  printButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  printButtonText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1A4A3A",
  },
  infoBar: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  infoText: {
    fontSize: 13,
    color: "#0C1A22",
    marginVertical: 1,
  },
  tableContainer: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 4,
    paddingTop: 8,
  },
  headerRow: {
    flexDirection: "row",
    backgroundColor: "#E1F5FE",
    borderBottomWidth: 1,
    borderBottomColor: "#000",
    paddingVertical: 4,
  },
  dataRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    paddingVertical: 4,
  },
  totalsRow: {
    backgroundColor: "#F5F5F5",
    borderTopWidth: 2,
    borderTopColor: "#000",
    fontWeight: "bold",
  },
  cell: {
    paddingHorizontal: 4,
    justifyContent: "center",
    minHeight: 30,
  },
  cellSl: {
    width: 30,
  },
  cellReceipt: {
    width: 70,
  },
  cellName: {
    width: 110,
  },
  cellClass: {
    width: 45,
  },
  cellSection: {
    width: 40,
  },
  cellAdm: {
    width: 65,
  },
  cellMode: {
    width: 55,
  },
  cellHead: {
    width: 60,
    alignItems: "center",
  },
  cellTotal: {
    width: 55,
    alignItems: "center",
  },
  headerCellText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#01579B",
    textAlign: "center",
  },
  dataCellText: {
    fontSize: 10,
    color: "#0C1A22",
    textAlign: "center",
  },
  totalText: {
    fontWeight: "700",
  },
  totalsCellText: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#0C1A22",
    textAlign: "center",
  },
  // ─── Empty State ────────────────────────────────────────
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    marginTop: 16,
  },
  emptySub: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    marginTop: 4,
  },
  emptyBackBtn: {
    marginTop: 20,
    backgroundColor: "#0C1A22",
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 10,
  },
  emptyBackBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
});