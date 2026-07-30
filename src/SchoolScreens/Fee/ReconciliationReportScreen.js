// screens/Fee/ReconciliationReportScreen.js
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

// ─── Helpers ──────────────────────────────────────────────
const fmt = (val) => {
  const n = Number(val || 0);
  if (n === 0) return "0";
  return n % 1 === 0
    ? n.toLocaleString("en-IN")
    : n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-");
  return `${d}/${m}/${y}`;
};

// ─── Main Component ──────────────────────────────────────
export default function ReconciliationReportScreen({ navigation, route }) {
  const { schoolId, fromDate, toDate } = route.params || {};
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [printing, setPrinting] = useState(false);

  // ─── Fetch Report ────────────────────────────────────────
  useEffect(() => {
    if (!fromDate || !toDate || !schoolId) {
      setError("Missing required parameters.");
      setLoading(false);
      return;
    }

    const fetchReport = async () => {
      try {
        const url = `${API_URL}/receipts/reconciliation-report?school_id=${schoolId}&start_date=${fromDate}&end_date=${toDate}`;
        const response = await fetch(url);
        const data = await response.json();
        setData(data);
      } catch (err) {
        console.error("Error fetching report:", err);
        setError(err.message || "Failed to load report");
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, [fromDate, toDate, schoolId]);

  // ─── Generate HTML for PDF ──────────────────────────────
  const generateReportHTML = () => {
    if (!data) return "";

    const totals = data.report.reduce(
      (acc, r) => {
        acc.regular_count += r.regular_count || 0;
        acc.readmission_count += r.readmission_count || 0;
        acc.fresh_count += r.fresh_count || 0;
        acc.inactive_count += r.inactive_count || 0;
        acc.actual_fees_regular += r.actual_fees_regular || 0;
        acc.actual_fees_readmission += r.actual_fees_readmission || 0;
        acc.actual_fees_fresh += r.actual_fees_fresh || 0;
        acc.concession += r.concession || 0;
        acc.net_fees += r.net_fees || 0;
        acc.collected += r.collected || 0;
        acc.arrears += r.arrears || 0;
        acc.additional_collected += r.additional_collected || 0;
        acc.balance += r.balance || 0;
        return acc;
      },
      {
        regular_count: 0,
        readmission_count: 0,
        fresh_count: 0,
        inactive_count: 0,
        actual_fees_regular: 0,
        actual_fees_readmission: 0,
        actual_fees_fresh: 0,
        concession: 0,
        net_fees: 0,
        collected: 0,
        arrears: 0,
        additional_collected: 0,
        balance: 0,
      }
    );

    let rowsHTML = "";
    data.report.forEach((row, idx) => {
      rowsHTML += `
        <tr>
          <td style="border:1px solid #000;padding:3px 4px;text-align:center;font-size:9px;">${idx + 1}</td>
          <td style="border:1px solid #000;padding:3px 4px;text-align:left;font-weight:600;font-size:9px;">${row.class_name}</td>
          <td style="border:1px solid #000;padding:3px 4px;text-align:center;font-size:9px;">${row.regular_count || 0}</td>
          <td style="border:1px solid #000;padding:3px 4px;text-align:center;font-size:9px;">${row.readmission_count || 0}</td>
          <td style="border:1px solid #000;padding:3px 4px;text-align:center;font-size:9px;">${row.fresh_count || 0}</td>
          <td style="border:1px solid #000;padding:3px 4px;text-align:center;font-size:9px;">${row.inactive_count || 0}</td>
          <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-size:9px;">${fmt(row.fee_structure_regular)}</td>
          <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-size:9px;">${fmt(row.fee_structure_readmission)}</td>
          <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-size:9px;">${fmt(row.fee_structure_fresh)}</td>
          <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-size:9px;">${fmt(row.actual_fees_regular)}</td>
          <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-size:9px;">${fmt(row.actual_fees_readmission)}</td>
          <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-size:9px;">${fmt(row.actual_fees_fresh)}</td>
          <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-size:9px;">${fmt(row.concession)}</td>
          <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-size:9px;">${fmt(row.discontinued || 0)}</td>
          <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-size:9px;">${fmt(row.refund || 0)}</td>
          <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-size:9px;">${fmt(row.net_fees)}</td>
          <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-size:9px;">${fmt(row.collected)}</td>
          <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-size:9px;">${fmt(row.arrears)}</td>
          <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-size:9px;">${fmt(row.additional_collected)}</td>
          <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-size:9px;">${fmt(row.balance)}</td>
        </tr>
      `;
    });

    const totalsRow = `
      <tr>
        <td colspan="2" style="border:1px solid #000;padding:3px 4px;text-align:right;font-weight:bold;font-size:9px;">Total</td>
        <td style="border:1px solid #000;padding:3px 4px;text-align:center;font-weight:bold;font-size:9px;">${totals.regular_count}</td>
        <td style="border:1px solid #000;padding:3px 4px;text-align:center;font-weight:bold;font-size:9px;">${totals.readmission_count}</td>
        <td style="border:1px solid #000;padding:3px 4px;text-align:center;font-weight:bold;font-size:9px;">${totals.fresh_count}</td>
        <td style="border:1px solid #000;padding:3px 4px;text-align:center;font-weight:bold;font-size:9px;">${totals.inactive_count}</td>
        <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-weight:bold;font-size:9px;">—</td>
        <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-weight:bold;font-size:9px;">—</td>
        <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-weight:bold;font-size:9px;">—</td>
        <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-weight:bold;font-size:9px;">${fmt(totals.actual_fees_regular)}</td>
        <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-weight:bold;font-size:9px;">${fmt(totals.actual_fees_readmission)}</td>
        <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-weight:bold;font-size:9px;">${fmt(totals.actual_fees_fresh)}</td>
        <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-weight:bold;font-size:9px;">${fmt(totals.concession)}</td>
        <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-weight:bold;font-size:9px;">0</td>
        <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-weight:bold;font-size:9px;">0</td>
        <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-weight:bold;font-size:9px;">${fmt(totals.net_fees)}</td>
        <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-weight:bold;font-size:9px;">${fmt(totals.collected)}</td>
        <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-weight:bold;font-size:9px;">${fmt(totals.arrears)}</td>
        <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-weight:bold;font-size:9px;">${fmt(totals.additional_collected)}</td>
        <td style="border:1px solid #000;padding:3px 4px;text-align:right;font-weight:bold;font-size:9px;">${fmt(totals.balance)}</td>
      </tr>
    `;

    return `
      <html>
        <head>
          <style>
            @page { size: landscape; margin: 4mm; }
            body { font-family: Arial, sans-serif; padding: 3mm; background: #fff; }
            * { box-sizing: border-box; margin: 0; padding: 0; }
            .header { text-align: center; margin-bottom: 6px; }
            .header h2 { font-size: 12px; font-weight: bold; margin-bottom: 1px; }
            .header h3 { font-size: 11px; font-weight: bold; margin-bottom: 1px; }
            .header h4 { font-size: 10px; font-weight: normal; margin-bottom: 1px; }
            table { border-collapse: collapse; width: 100%; font-size: 9px; }
            th, td { border: 1px solid #000; padding: 2px 3px; text-align: center; vertical-align: middle; }
            th { font-weight: bold; font-size: 8px; background: #fff; }
            .num { text-align: right; font-variant-numeric: tabular-nums; }
            .bold { font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>${data.school_name || "St. Francis de Sales School"}, RESIDENCY ROAD, SADAR, NAGPUR</h2>
            <h3>Reconciliation Report for Year ${data.session || ""}</h3>
            <h4>${formatDate(data.start_date)} – ${formatDate(data.end_date)}</h4>
          </div>
          <table>
            <thead>
              <tr>
                <th rowspan="2">Sl</th>
                <th rowspan="2">Class</th>
                <th colspan="3">Admissions</th>
                <th colspan="3">Fee Structure</th>
                <th colspan="3">Actual Fees</th>
                <th rowspan="2">Conc</th>
                <th rowspan="2">Disc</th>
                <th rowspan="2">Refund</th>
                <th rowspan="2">Net</th>
                <th rowspan="2">Collected</th>
                <th rowspan="2">Arrear</th>
                <th rowspan="2">Addl</th>
                <th rowspan="2">Balance</th>
              </tr>
              <tr>
                <th>Reg</th><th>Re-Adm</th><th>Fresh</th>
                <th>Reg</th><th>Re-Adm</th><th>Fresh</th>
                <th>Reg</th><th>Re-Adm</th><th>Fresh</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHTML}
              ${totalsRow}
            </tbody>
          </table>
        </body>
      </html>
    `;
  };

  // ─── Print / Share PDF ──────────────────────────────────
  const handlePrint = async () => {
    if (!data) return;
    setPrinting(true);

    try {
      const html = generateReportHTML();
      const { uri } = await Print.printToFileAsync({ html });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, {
          mimeType: "application/pdf",
          dialogTitle: `Reconciliation_Report_${formatDate(fromDate)}_to_${formatDate(toDate)}.pdf`,
        });
      } else {
        Alert.alert("Success", "PDF generated successfully.");
      }
    } catch (error) {
      console.error("Print error:", error);
      Alert.alert("Error", "Failed to generate PDF.");
    } finally {
      setPrinting(false);
    }
  };

  // ─── Loading State ──────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading report...</Text>
      </SafeAreaView>
    );
  }

  // ─── Error State ────────────────────────────────────────
  if (error || !data) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>{error || "No data available."}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const totals = data.report.reduce(
    (acc, r) => {
      acc.regular_count += r.regular_count || 0;
      acc.readmission_count += r.readmission_count || 0;
      acc.fresh_count += r.fresh_count || 0;
      acc.inactive_count += r.inactive_count || 0;
      acc.actual_fees_regular += r.actual_fees_regular || 0;
      acc.actual_fees_readmission += r.actual_fees_readmission || 0;
      acc.actual_fees_fresh += r.actual_fees_fresh || 0;
      acc.concession += r.concession || 0;
      acc.net_fees += r.net_fees || 0;
      acc.collected += r.collected || 0;
      acc.arrears += r.arrears || 0;
      acc.additional_collected += r.additional_collected || 0;
      acc.balance += r.balance || 0;
      return acc;
    },
    {
      regular_count: 0,
      readmission_count: 0,
      fresh_count: 0,
      inactive_count: 0,
      actual_fees_regular: 0,
      actual_fees_readmission: 0,
      actual_fees_fresh: 0,
      concession: 0,
      net_fees: 0,
      collected: 0,
      arrears: 0,
      additional_collected: 0,
      balance: 0,
    }
  );

  // ─── Column Definitions ──────────────────────────────────
  const columns = [
    { key: "sl", label: "Sl", width: 28 },
    { key: "class", label: "Class", width: 55 },
    { key: "reg", label: "Reg", width: 30 },
    { key: "readm", label: "Re-Adm", width: 34 },
    { key: "fresh", label: "Fresh", width: 30 },
    { key: "inactive", label: "Inactive", width: 34 },
    { key: "fs_reg", label: "FS Reg", width: 38 },
    { key: "fs_readm", label: "FS Re-Adm", width: 38 },
    { key: "fs_fresh", label: "FS Fresh", width: 38 },
    { key: "af_reg", label: "AF Reg", width: 38 },
    { key: "af_readm", label: "AF Re-Adm", width: 38 },
    { key: "af_fresh", label: "AF Fresh", width: 38 },
    { key: "conc", label: "Conc", width: 34 },
    { key: "disc", label: "Disc", width: 32 },
    { key: "refund", label: "Refund", width: 32 },
    { key: "net", label: "Net", width: 34 },
    { key: "collected", label: "Coll", width: 34 },
    { key: "arrear", label: "Arrear", width: 34 },
    { key: "addl", label: "Addl", width: 32 },
    { key: "balance", label: "Balance", width: 34 },
  ];

  // ─── Render Header Row ──────────────────────────────────
  const renderHeader = () => (
    <View style={styles.headerRow}>
      <View style={[styles.headerCell, { width: 28 }]}>
        <Text style={styles.headerText}>Sl</Text>
      </View>
      <View style={[styles.headerCell, { width: 55 }]}>
        <Text style={styles.headerText}>Class</Text>
      </View>
      <View style={[styles.headerCell, { width: 30 }]}>
        <Text style={styles.headerText}>Reg</Text>
      </View>
      <View style={[styles.headerCell, { width: 34 }]}>
        <Text style={styles.headerText}>Re-Adm</Text>
      </View>
      <View style={[styles.headerCell, { width: 30 }]}>
        <Text style={styles.headerText}>Fresh</Text>
      </View>
      <View style={[styles.headerCell, { width: 34 }]}>
        <Text style={styles.headerText}>Inactive</Text>
      </View>
      <View style={[styles.headerCell, { width: 38 }]}>
        <Text style={styles.headerText}>FS Reg</Text>
      </View>
      <View style={[styles.headerCell, { width: 38 }]}>
        <Text style={styles.headerText}>FS Re-Adm</Text>
      </View>
      <View style={[styles.headerCell, { width: 38 }]}>
        <Text style={styles.headerText}>FS Fresh</Text>
      </View>
      <View style={[styles.headerCell, { width: 38 }]}>
        <Text style={styles.headerText}>AF Reg</Text>
      </View>
      <View style={[styles.headerCell, { width: 38 }]}>
        <Text style={styles.headerText}>AF Re-Adm</Text>
      </View>
      <View style={[styles.headerCell, { width: 38 }]}>
        <Text style={styles.headerText}>AF Fresh</Text>
      </View>
      <View style={[styles.headerCell, { width: 34 }]}>
        <Text style={styles.headerText}>Conc</Text>
      </View>
      <View style={[styles.headerCell, { width: 32 }]}>
        <Text style={styles.headerText}>Disc</Text>
      </View>
      <View style={[styles.headerCell, { width: 32 }]}>
        <Text style={styles.headerText}>Refund</Text>
      </View>
      <View style={[styles.headerCell, { width: 34 }]}>
        <Text style={styles.headerText}>Net</Text>
      </View>
      <View style={[styles.headerCell, { width: 34 }]}>
        <Text style={styles.headerText}>Coll</Text>
      </View>
      <View style={[styles.headerCell, { width: 34 }]}>
        <Text style={styles.headerText}>Arrear</Text>
      </View>
      <View style={[styles.headerCell, { width: 32 }]}>
        <Text style={styles.headerText}>Addl</Text>
      </View>
      <View style={[styles.headerCell, { width: 34 }]}>
        <Text style={styles.headerText}>Balance</Text>
      </View>
    </View>
  );

  // ─── Render Data Row ────────────────────────────────────
  const renderDataRow = (row, idx, isTotal = false) => {
    const values = {
      sl: isTotal ? "" : idx + 1,
      class: isTotal ? "Total" : row.class_name,
      reg: isTotal ? totals.regular_count : (row.regular_count || 0),
      readm: isTotal ? totals.readmission_count : (row.readmission_count || 0),
      fresh: isTotal ? totals.fresh_count : (row.fresh_count || 0),
      inactive: isTotal ? totals.inactive_count : (row.inactive_count || 0),
      fs_reg: isTotal ? "—" : fmt(row.fee_structure_regular),
      fs_readm: isTotal ? "—" : fmt(row.fee_structure_readmission),
      fs_fresh: isTotal ? "—" : fmt(row.fee_structure_fresh),
      af_reg: isTotal ? fmt(totals.actual_fees_regular) : fmt(row.actual_fees_regular),
      af_readm: isTotal ? fmt(totals.actual_fees_readmission) : fmt(row.actual_fees_readmission),
      af_fresh: isTotal ? fmt(totals.actual_fees_fresh) : fmt(row.actual_fees_fresh),
      conc: isTotal ? fmt(totals.concession) : fmt(row.concession),
      disc: isTotal ? "0" : fmt(row.discontinued || 0),
      refund: isTotal ? "0" : fmt(row.refund || 0),
      net: isTotal ? fmt(totals.net_fees) : fmt(row.net_fees),
      collected: isTotal ? fmt(totals.collected) : fmt(row.collected),
      arrear: isTotal ? fmt(totals.arrears) : fmt(row.arrears),
      addl: isTotal ? fmt(totals.additional_collected) : fmt(row.additional_collected),
      balance: isTotal ? fmt(totals.balance) : fmt(row.balance),
    };

    const isBold = isTotal;
    const bgColor = isTotal ? "#EFF6FF" : (idx % 2 === 0 ? "#FFFFFF" : "#F9FAFB");

    return (
      <View key={isTotal ? "total" : idx} style={[styles.dataRow, { backgroundColor: bgColor }]}>
        <View style={[styles.dataCell, { width: 28, justifyContent: "center" }]}>
          <Text style={[styles.dataText, isBold && styles.boldText]}>{values.sl}</Text>
        </View>
        <View style={[styles.dataCell, { width: 55, justifyContent: "flex-start" }]}>
          <Text style={[styles.dataText, styles.classText, isBold && styles.boldText]} numberOfLines={1}>
            {values.class}
          </Text>
        </View>
        <View style={[styles.dataCell, { width: 30 }]}>
          <Text style={[styles.dataText, isBold && styles.boldText]}>{values.reg}</Text>
        </View>
        <View style={[styles.dataCell, { width: 34 }]}>
          <Text style={[styles.dataText, isBold && styles.boldText]}>{values.readm}</Text>
        </View>
        <View style={[styles.dataCell, { width: 30 }]}>
          <Text style={[styles.dataText, isBold && styles.boldText]}>{values.fresh}</Text>
        </View>
        <View style={[styles.dataCell, { width: 34 }]}>
          <Text style={[styles.dataText, isBold && styles.boldText]}>{values.inactive}</Text>
        </View>
        <View style={[styles.dataCell, { width: 38 }]}>
          <Text style={[styles.dataText, styles.numText, isBold && styles.boldText]}>{values.fs_reg}</Text>
        </View>
        <View style={[styles.dataCell, { width: 38 }]}>
          <Text style={[styles.dataText, styles.numText, isBold && styles.boldText]}>{values.fs_readm}</Text>
        </View>
        <View style={[styles.dataCell, { width: 38 }]}>
          <Text style={[styles.dataText, styles.numText, isBold && styles.boldText]}>{values.fs_fresh}</Text>
        </View>
        <View style={[styles.dataCell, { width: 38 }]}>
          <Text style={[styles.dataText, styles.numText, isBold && styles.boldText]}>{values.af_reg}</Text>
        </View>
        <View style={[styles.dataCell, { width: 38 }]}>
          <Text style={[styles.dataText, styles.numText, isBold && styles.boldText]}>{values.af_readm}</Text>
        </View>
        <View style={[styles.dataCell, { width: 38 }]}>
          <Text style={[styles.dataText, styles.numText, isBold && styles.boldText]}>{values.af_fresh}</Text>
        </View>
        <View style={[styles.dataCell, { width: 34 }]}>
          <Text style={[styles.dataText, styles.numText, isBold && styles.boldText]}>{values.conc}</Text>
        </View>
        <View style={[styles.dataCell, { width: 32 }]}>
          <Text style={[styles.dataText, styles.numText, isBold && styles.boldText]}>{values.disc}</Text>
        </View>
        <View style={[styles.dataCell, { width: 32 }]}>
          <Text style={[styles.dataText, styles.numText, isBold && styles.boldText]}>{values.refund}</Text>
        </View>
        <View style={[styles.dataCell, { width: 34 }]}>
          <Text style={[styles.dataText, styles.numText, isBold && styles.boldText]}>{values.net}</Text>
        </View>
        <View style={[styles.dataCell, { width: 34 }]}>
          <Text style={[styles.dataText, styles.numText, isBold && styles.boldText]}>{values.collected}</Text>
        </View>
        <View style={[styles.dataCell, { width: 34 }]}>
          <Text style={[styles.dataText, styles.numText, isBold && styles.boldText]}>{values.arrear}</Text>
        </View>
        <View style={[styles.dataCell, { width: 32 }]}>
          <Text style={[styles.dataText, styles.numText, isBold && styles.boldText]}>{values.addl}</Text>
        </View>
        <View style={[styles.dataCell, { width: 34 }]}>
          <Text style={[styles.dataText, styles.numText, isBold && styles.boldText]}>{values.balance}</Text>
        </View>
      </View>
    );
  };

  // ─── Render ──────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      {/* ─── Header ────────────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reconciliation Report</Text>
        <TouchableOpacity
          style={styles.printButton}
          onPress={handlePrint}
          disabled={printing}
        >
          {printing ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Ionicons name="print" size={18} color="#fff" />
              <Text style={styles.printButtonText}>Print</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* ─── Report Content ───────────────────────────────── */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Report Header */}
        <View style={styles.reportHeader}>
          <Text style={styles.schoolName}>
            {data.school_name || "St. Francis de Sales School"}, RESIDENCY ROAD, SADAR, NAGPUR
          </Text>
          <Text style={styles.reportTitle}>
            Reconciliation Report for Year {data.session || ""}
          </Text>
          <Text style={styles.reportDate}>
            {formatDate(data.start_date)} – {formatDate(data.end_date)}
          </Text>
        </View>

        {/* ─── Table ────────────────────────────────────────── */}
        <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.tableScroll}>
          <View style={styles.tableContainer}>
            {/* Header */}
            {renderHeader()}

            {/* Data Rows */}
            {data.report.map((row, idx) => renderDataRow(row, idx, false))}

            {/* Totals Row */}
            {renderDataRow(null, data.report.length, true)}
          </View>
        </ScrollView>

        {/* Legend */}
        <View style={styles.legend}>
          <Text style={styles.legendText}>
            Legend: Reg = Regular, Re-Adm = Re-Admission, FS = Fee Structure, AF = Actual Fees, Conc = Concession, Disc = Discontinued, Addl = Additional
          </Text>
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
    padding: 20,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 12,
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
  printButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0C1A22",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    gap: 4,
  },
  printButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 13,
  },

  content: {
    flex: 1,
    padding: 12,
  },

  reportHeader: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    alignItems: "center",
  },
  schoolName: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0C1A22",
    textAlign: "center",
  },
  reportTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1B3A50",
    marginTop: 2,
    textAlign: "center",
  },
  reportDate: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 1,
    textAlign: "center",
  },

  tableScroll: {
    flex: 1,
  },
  tableContainer: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
    minWidth: 700,
  },

  // ─── Header Row ──────────────────────────────────────────
  headerRow: {
    flexDirection: "row",
    backgroundColor: "#F1F5F9",
    borderBottomWidth: 2,
    borderBottomColor: "#CBD5E1",
    paddingVertical: 4,
  },
  headerCell: {
    paddingHorizontal: 3,
    paddingVertical: 4,
    justifyContent: "center",
    alignItems: "center",
    borderRightWidth: 1,
    borderRightColor: "#E2E8F0",
  },
  headerText: {
    fontSize: 7,
    fontWeight: "700",
    color: "#1e293b",
    textAlign: "center",
    lineHeight: 9,
  },

  // ─── Data Row ────────────────────────────────────────────
  dataRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    paddingVertical: 2,
  },
  dataCell: {
    paddingHorizontal: 3,
    paddingVertical: 3,
    justifyContent: "center",
    alignItems: "center",
    borderRightWidth: 1,
    borderRightColor: "#F1F5F9",
  },
  dataText: {
    fontSize: 9,
    color: "#0C1A22",
    textAlign: "center",
  },
  classText: {
    fontWeight: "500",
    textAlign: "left",
    paddingLeft: 4,
  },
  numText: {
    textAlign: "right",
    fontVariant: ["tabular-nums"],
  },
  boldText: {
    fontWeight: "700",
    color: "#0C1A22",
  },

  errorText: {
    fontSize: 16,
    color: "#C0381A",
    textAlign: "center",
  },
  retryButton: {
    marginTop: 16,
    backgroundColor: "#0C1A22",
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },

  legend: {
    marginTop: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: "#F8FAFC",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  legendText: {
    fontSize: 9,
    color: "#64748B",
    textAlign: "center",
  },
});