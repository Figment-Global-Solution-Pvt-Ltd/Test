
// screens/Fee/ViewReceiptScreen.js
import React, { useState, useEffect, useRef } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    Dimensions,
    Platform,
    Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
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

// ─── Number to Words ──────────────────────────────────────
const numberToWords = (n) => {
    if (n === 0) return "zero";
    const ones = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
    const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
    if (n < 20) return ones[n];
    if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
    if (n < 1000) return ones[Math.floor(n / 100)] + " hundred" + (n % 100 ? " and " + numberToWords(n % 100) : "");
    if (n < 100000) return numberToWords(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? " " + numberToWords(n % 1000) : "");
    if (n < 10000000) return numberToWords(Math.floor(n / 100000)) + " lakh" + (n % 100000 ? " " + numberToWords(n % 100000) : "");
    return numberToWords(Math.floor(n / 10000000)) + " crore" + (n % 10000000 ? " " + numberToWords(n % 10000000) : "");
};

const amountToWords = (amount) => {
    const n = Math.round(parseFloat(amount || 0) * 100) / 100;
    const rupees = Math.floor(n);
    const paise = Math.round((n - rupees) * 100);
    let result = "Rupees " + numberToWords(rupees);
    if (paise > 0) result += " and " + numberToWords(paise) + " paise";
    return result + " only";
};

// ─── Receipt Content Component ────────────────────────────
const ReceiptContent = ({ receipt, type }) => {
    const studentName = `${receipt.first_name || ""} ${receipt.last_name || ""}`.toUpperCase();
    const className = `${receipt.class_id || ""} ${receipt.section_id || ""}`.trim();
    const fmtDate = receipt.payment_date ? formatDate(receipt.payment_date) : "";

    // Calculate totals (excluding incidental fee)
    const incidentalAmt = (receipt.fee_items || [])
        .filter(fi => (fi.fee_head || "").toLowerCase() === "incidental fee")
        .reduce((s, fi) => s + parseFloat(fi.amount || 0), 0);

    const concAmt = parseFloat(receipt.concession_amount || 0);
    const netPaid = parseFloat(receipt.total_amount || 0);
    const originalTotal = netPaid + concAmt;
    const printOriginalTotal = originalTotal - incidentalAmt;
    const printNetPaid = netPaid - incidentalAmt;
    const printDue = Math.max(0, (receipt.student_balance ?? receipt.due_amount) - (receipt.unpaid_incidental || 0));

    // Determine waived heads
    const waivedHeads = (() => {
        if (receipt.concession_type !== "by_head") return [];
        let heads = receipt.concession_heads;
        if (typeof heads === 'string') {
            try { heads = JSON.parse(heads); } catch { return []; }
        }
        return Array.isArray(heads) ? heads.map(h => (h || '').toLowerCase()) : [];
    })();

    const feeItems = (receipt.fee_items || [])
        .filter(row => parseFloat(row.amount || 0) > 0)
        .filter(row => (row.fee_head || "").toLowerCase() !== "incidental fee");

    return (
        <View style={styles.receiptContent}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.logoPlaceholder}>
                    {/* <Text style={styles.logoText}>SFS</Text> */}
                    <Image
                        source={require('../../../assets/logo2.png')} // Update the path if needed
                        style={{
                            width: 80,      // Adjust as needed
                            height: 80,     // Adjust as needed
                            resizeMode: 'contain',
                            alignSelf: 'center',
                        }}
                    />
                </View>
                <View style={styles.headerText}>
                    <Text style={styles.schoolName}>
                        {receipt.school_name || "St. Francis de Sales High School"}
                    </Text>
                    <Text style={styles.schoolAddress}>Residency Road, Sadar, Nagpur - 440001</Text>
                    <Text style={styles.receiptTitle}>Fee Receipt ({type})</Text>
                </View>
            </View>

            <View style={styles.divider} />

            {/* Student Info */}
            <View style={styles.infoRow}>
                <View style={styles.infoColumn}>
                    {[
                        { label: "Receipt No.", value: receipt.receipt_no },
                        { label: "Name", value: studentName },
                        { label: "Admission No.", value: receipt.admission_number },
                        { label: "Father name", value: receipt.father_name || "—" },
                    ].map(({ label, value }) => (
                        <View key={label} style={styles.infoItem}>
                            <Text style={styles.infoLabel}>{label}</Text>
                            <Text style={styles.infoValue}>: {value}</Text>
                        </View>
                    ))}
                </View>
                <View style={styles.infoColumn}>
                    {[
                        { label: "Payment Date", value: fmtDate },
                        { label: "Class", value: className },
                        { label: "Payment Mode", value: receipt.payment_mode },
                        { label: "Admission Type", value: receipt.admission_type || "Regular" },
                    ].map(({ label, value }) => (
                        <View key={label} style={styles.infoItem}>
                            <Text style={styles.infoLabel}>{label}</Text>
                            <Text style={styles.infoValue}>: {value}</Text>
                        </View>
                    ))}
                </View>
            </View>

            {/* Fee Table */}
            <View style={styles.tableContainer}>
                <View style={styles.tableHeader}>
                    <Text style={[styles.tableCell, styles.slCell]}>Sl No.</Text>
                    <Text style={[styles.tableCell, styles.headCell]}>Head</Text>
                    <Text style={[styles.tableCell, styles.amountCell]}>Amount</Text>
                </View>
                {feeItems.map((row, idx) => {
                    const isWaived = waivedHeads.includes((row.fee_head || '').toLowerCase());
                    return (
                        <View key={row.item_id || idx} style={styles.tableRow}>
                            <Text style={[styles.tableCell, styles.slCell]}>{idx + 1}</Text>
                            <Text style={[styles.tableCell, styles.headCell]}>{row.fee_head}</Text>
                            <Text style={[styles.tableCell, styles.amountCell, styles.amountText]}>
                                {formatCurrency(isWaived ? 0 : row.amount)}
                            </Text>
                        </View>
                    );
                })}
            </View>

            {/* Totals */}
            <View style={styles.totalsContainer}>
                {concAmt > 0 && (
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Concession</Text>
                        <Text style={styles.totalValue}>
                            {formatCurrency(concAmt)}
                            {receipt.concession_type === "percentage" ? ` (${receipt.concession_value}%)` : ""}
                        </Text>
                    </View>
                )}
                <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Total Paid Amount</Text>
                    <Text style={[styles.totalValue, styles.totalPaid]}>
                        {formatCurrency(printNetPaid)}
                    </Text>
                </View>
                <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Amount in words</Text>
                    <Text style={[styles.totalValue, styles.totalWords]}>
                        {amountToWords(printNetPaid)}
                    </Text>
                </View>
                <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Due Amount</Text>
                    <Text style={[styles.totalValue, styles.totalDue]}>
                        {formatCurrency(printDue)}
                    </Text>
                </View>
            </View>

            {/* Signature */}
            <View style={styles.signatureContainer}>
                <View style={styles.signatureLine} />
                <Text style={styles.signatureText}>Signature</Text>
            </View>
        </View>
    );
};

// ─── Main Component ──────────────────────────────────────
export default function ViewReceiptScreen({ navigation, route }) {
    const { receiptId } = route.params || {};
    const [receipt, setReceipt] = useState(null);
    const [loading, setLoading] = useState(true);
    const [printing, setPrinting] = useState(false);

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
            } catch (error) {
                Alert.alert("Error", "Failed to load receipt.");
                navigation.goBack();
            } finally {
                setLoading(false);
            }
        };

        fetchReceipt();
    }, [receiptId]);

    // ─── Print / Share PDF ──────────────────────────────────
    const handlePrint = async () => {
        if (!receipt) return;
        setPrinting(true);

        try {
            const html = generateReceiptHTML(receipt);
            const { uri } = await Print.printToFileAsync({ html });

            if (await Sharing.isAvailableAsync()) {
                await Sharing.shareAsync(uri, {
                    mimeType: "application/pdf",
                    dialogTitle: `Receipt_${receipt.receipt_no}.pdf`,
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

    // ─── Generate HTML for PDF ──────────────────────────────
    const generateReceiptHTML = (data) => {
        const studentName = `${data.first_name || ""} ${data.last_name || ""}`.toUpperCase();
        const className = `${data.class_id || ""} ${data.section_id || ""}`.trim();
        const fmtDate = data.payment_date ? formatDate(data.payment_date) : "";

        // Calculate totals
        const incidentalAmt = (data.fee_items || [])
            .filter(fi => (fi.fee_head || "").toLowerCase() === "incidental fee")
            .reduce((s, fi) => s + parseFloat(fi.amount || 0), 0);

        const concAmt = parseFloat(data.concession_amount || 0);
        const netPaid = parseFloat(data.total_amount || 0);
        const printNetPaid = netPaid - incidentalAmt;
        const printDue = Math.max(0, (data.student_balance ?? data.due_amount) - (data.unpaid_incidental || 0));

        const feeItems = (data.fee_items || [])
            .filter(row => parseFloat(row.amount || 0) > 0)
            .filter(row => (row.fee_head || "").toLowerCase() !== "incidental fee");

        // Build fee rows HTML
        let feeRowsHTML = "";
        feeItems.forEach((row, idx) => {
            feeRowsHTML += `
        <tr>
          <td style="border:1px solid #000;padding:4px 8px;text-align:center;font-size:11px;">${idx + 1}</td>
          <td style="border:1px solid #000;padding:4px 8px;font-size:11px;">${row.fee_head}</td>
          <td style="border:1px solid #000;padding:4px 8px;text-align:right;font-size:11px;">${formatCurrency(row.amount)}</td>
        </tr>
      `;
        });

        // Build HTML for both copies
        const receiptHTML = (copyType) => `
      <div style="border:2px solid #000;padding:16px 20px;font-family:Georgia,serif;font-size:13px;">
        <div style="display:flex;align-items:center;margin-bottom:12px;">
          <div style="width:70px;height:70px;border-radius:50%;background:#0C1A22;display:flex;align-items:center;justify-content:center;flex-shrink:0;border:2px solid #F5D800;">
            <span style="color:#F5D800;font-weight:700;font-size:16px;">SFS</span>
          </div>
          <div style="flex:1;text-align:center;">
            <div style="font-size:18px;font-weight:bold;line-height:1.2;">${data.school_name || "St. Francis de Sales High School"}</div>
            <div style="font-size:12px;margin-top:2px;">Residency Road, Sadar, Nagpur - 440001</div>
            <div style="font-size:14px;font-weight:bold;margin-top:4px;">Fee Receipt (${copyType})</div>
          </div>
        </div>
        
        <hr style="border:1px solid #000;margin:8px 0;" />
        
        <div style="display:flex;justify-content:space-between;margin-bottom:10px;flex-wrap:wrap;">
          <div style="flex:1;min-width:200px;">
            <div style="margin-bottom:2px;"><span style="display:inline-block;width:110px;font-size:12px;">Receipt No.</span>: <span style="font-size:12px;">${data.receipt_no}</span></div>
            <div style="margin-bottom:2px;"><span style="display:inline-block;width:110px;font-size:12px;">Name</span>: <span style="font-size:12px;">${studentName}</span></div>
            <div style="margin-bottom:2px;"><span style="display:inline-block;width:110px;font-size:12px;">Admission No.</span>: <span style="font-size:12px;">${data.admission_number}</span></div>
            <div style="margin-bottom:2px;"><span style="display:inline-block;width:110px;font-size:12px;">Father name</span>: <span style="font-size:12px;">${data.father_name || "—"}</span></div>
          </div>
          <div style="flex:1;min-width:200px;">
            <div style="margin-bottom:2px;"><span style="display:inline-block;width:120px;font-size:12px;">Payment Date</span>: <span style="font-size:12px;">${fmtDate}</span></div>
            <div style="margin-bottom:2px;"><span style="display:inline-block;width:120px;font-size:12px;">Class</span>: <span style="font-size:12px;">${className}</span></div>
            <div style="margin-bottom:2px;"><span style="display:inline-block;width:120px;font-size:12px;">Payment Mode</span>: <span style="font-size:12px;">${data.payment_mode}</span></div>
            <div style="margin-bottom:2px;"><span style="display:inline-block;width:120px;font-size:12px;">Admission Type</span>: <span style="font-size:12px;">${data.admission_type || "Regular"}</span></div>
          </div>
        </div>
        
        <table style="width:100%;border-collapse:collapse;border:1px solid #000;">
          <thead>
            <tr style="background:#f0f0f0;">
              <th style="border:1px solid #000;padding:4px 8px;font-size:12px;text-align:center;width:60px;">Sl No.</th>
              <th style="border:1px solid #000;padding:4px 8px;font-size:12px;text-align:center;">Head</th>
              <th style="border:1px solid #000;padding:4px 8px;font-size:12px;text-align:center;width:100px;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${feeRowsHTML}
          </tbody>
        </table>
        
        <div style="margin-top:12px;font-size:13px;">
          ${concAmt > 0 ? `<div style="margin-bottom:2px;"><b style="display:inline-block;min-width:160px;font-size:12px;">Concession</b>: <span style="font-size:12px;">${formatCurrency(concAmt)}${data.concession_type === "percentage" ? ` (${data.concession_value}%)` : ""}</span></div>` : ""}
          <div style="margin-bottom:2px;"><b style="display:inline-block;min-width:160px;font-size:12px;">Total Paid Amount</b>: <span style="font-size:12px;">${formatCurrency(printNetPaid)}</span></div>
          <div style="margin-bottom:2px;"><b style="display:inline-block;min-width:160px;font-size:12px;">Amount in words</b>: <span style="font-size:12px;">${amountToWords(printNetPaid)}</span></div>
          <div style="margin-bottom:2px;"><b style="display:inline-block;min-width:160px;font-size:12px;">Due Amount</b>: <span style="font-size:12px;">${formatCurrency(printDue)}</span></div>
        </div>
        
        <div style="display:flex;justify-content:flex-end;margin-top:16px;">
          <div style="text-align:center;">
            <div style="width:130px;border-bottom:1.5px solid #000;"></div>
            <div style="font-size:11px;margin-top:4px;">Signature</div>
          </div>
        </div>
      </div>
    `;

        return `
      <html>
        <head>
          <style>
            @page { margin: 0; size: A4; }
            body { margin: 0; padding: 10mm; font-family: Georgia, serif; background: #fff; }
            * { box-sizing: border-box; }
          </style>
        </head>
        <body>
          ${receiptHTML("School copy")}
          <div style="position:relative;margin:16px 0;border-top:1px dashed #000;text-align:center;">
            <span style="position:relative;top:-10px;background:#fff;padding:0 8px;font-size:18px;">✂</span>
          </div>
          ${receiptHTML("Student copy")}
        </body>
      </html>
    `;
    };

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

    return (
        <SafeAreaView style={styles.container}>
            {/* ─── Header ────────────────────────────────────────── */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={26} color="#111827" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Fee Receipt</Text>
                <TouchableOpacity 
          style={styles.printButton} 
          onPress={handlePrint}
          disabled={printing}
        >
          {printing ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <>
              <Ionicons name="print" size={20} color="#fff" />
              <Text style={styles.printButtonText}>Print</Text>
            </>
          )}
        </TouchableOpacity>
            </View>

            {/* ─── Receipt Content ──────────────────────────────── */}
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.receiptWrapper}>
                    {/* School Copy */}
                    <View style={[styles.receiptPaper, styles.receiptBorder]}>
                        <ReceiptContent receipt={receipt} type="School copy" />
                    </View>

                    {/* Divider */}
                    <View style={styles.dividerContainer}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>✂</Text>
                        <View style={styles.dividerLine} />
                    </View>

                    {/* Student Copy */}
                    <View style={[styles.receiptPaper, styles.receiptBorder]}>
                        <ReceiptContent receipt={receipt} type="Student copy" />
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
        padding: 4,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: "700",
        color: "#0C1A22",
        flex: 1,
        marginLeft: 12,
    },
    printButton: {
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#0C1A22",
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 8,
        gap: 6,
        right: 20
    },
    printButtonText: {
        color: "#fff",
        fontWeight: "600",
        fontSize: 14,
    },

    scrollView: {
        flex: 1,
    },
    scrollContent: {
        padding: 16,
        paddingBottom: 40,
    },

    receiptWrapper: {
        gap: 16,
    },

    receiptPaper: {
        backgroundColor: "#fff",
        padding: 16,
    },
    receiptBorder: {
        borderWidth: 2,
        borderColor: "#000",
    },

    // ─── Receipt Content ─────────────────────────────────────
    receiptContent: {
        width: "100%",
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
    },
    logoPlaceholder: {
        width: 60,
        height: 60,
        borderRadius: 30,
        // backgroundColor: "#0C1A22",
        justifyContent: "center",
        alignItems: "center",
        // borderWidth: 2,
        // borderColor: "#F5D800",
        marginRight: 12,
        flexShrink: 0,
    },
    logoText: {
        color: "#F5D800",
        fontWeight: "700",
        fontSize: 16,
    },
    headerText: {
        flex: 1,
        alignItems: "center",
    },
    schoolName: {
        fontSize: 14,
        fontWeight: "bold",
        color: "#000",
        fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
        textAlign: "center",
    },
    schoolAddress: {
        fontSize: 10,
        color: "#000",
        fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
        textAlign: "center",
        marginTop: 2,
    },
    receiptTitle: {
        fontSize: 12,
        fontWeight: "bold",
        color: "#000",
        fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
        textAlign: "center",
        marginTop: 4,
    },

    divider: {
        height: 1,
        backgroundColor: "#000",
        borderWidth: 1,
        marginVertical: 8,
    },

    infoRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "space-between",
        marginBottom: 8,
    },
    infoColumn: {
        flex: 1,
        minWidth: 160,
    },
    infoItem: {
        flexDirection: "row",
        marginBottom: 2,
        flexWrap: "wrap",
    },
    infoLabel: {
        fontSize: 11,
        color: "#000",
        fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
        width: 90,
    },
    infoValue: {
        fontSize: 11,
        color: "#000",
        fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
        flex: 1,
    },

    tableContainer: {
        borderWidth: 1,
        borderColor: "#000",
        marginVertical: 6,
    },
    tableHeader: {
        flexDirection: "row",
        backgroundColor: "#f0f0f0",
        borderBottomWidth: 1,
        borderBottomColor: "#000",
    },
    tableRow: {
        flexDirection: "row",
        borderBottomWidth: 1,
        borderBottomColor: "#000",
    },
    tableCell: {
        paddingVertical: 4,
        paddingHorizontal: 6,
        fontSize: 11,
        fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
        color: "#000",
    },
    slCell: {
        width: 50,
        textAlign: "center",
    },
    headCell: {
        flex: 1,
    },
    amountCell: {
        width: 80,
        textAlign: "right",
    },
    amountText: {
        fontWeight: "500",
    },

    totalsContainer: {
        marginTop: 10,
    },
    totalRow: {
        flexDirection: "row",
        marginBottom: 2,
        flexWrap: "wrap",
    },
    totalLabel: {
        fontSize: 11,
        fontWeight: "bold",
        color: "#000",
        fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
        minWidth: 130,
    },
    totalValue: {
        fontSize: 11,
        color: "#000",
        fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
        flex: 1,
    },
    totalPaid: {
        fontWeight: "bold",
    },
    totalWords: {
        fontStyle: "italic",
    },
    totalDue: {
        fontWeight: "bold",
        color: "#C0381A",
    },

    signatureContainer: {
        flexDirection: "row",
        justifyContent: "flex-end",
        marginTop: 12,
    },
    signatureLine: {
        width: 100,
        borderBottomWidth: 1.5,
        borderBottomColor: "#000",
        marginBottom: 4,
    },
    signatureText: {
        fontSize: 10,
        color: "#000",
        fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
        textAlign: "center",
    },

    // ─── Divider ─────────────────────────────────────────────
    dividerContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginVertical: 8,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        borderWidth: 1,
        borderColor: "#000",
        borderStyle: "dashed",
    },
    dividerText: {
        fontSize: 18,
        color: "#000",
        paddingHorizontal: 8,
    },
});