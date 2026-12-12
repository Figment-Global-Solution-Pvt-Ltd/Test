import React, { useState, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import * as DocumentPicker from "expo-document-picker";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";

export default function BulkImportStaffScreen({ navigation, route }) {
  const { userData } = useContext(AuthContext);
  const schoolId = route?.params?.schoolId || userData?.school_id;

  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);

  const handleFilePick = async () => {
    try {
      const docRes = await DocumentPicker.getDocumentAsync({
        type: [
          "text/csv",
          "application/vnd.ms-excel",
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        ],
        copyToCacheDirectory: true,
      });

      if (docRes.canceled) {
        return;
      }

      const selectedFile = docRes.assets[0];
      
      // Simple validation for extension
      const validExtensions = ["csv", "xlsx", "xls"];
      const ext = selectedFile.name.split(".").pop().toLowerCase();
      if (!validExtensions.includes(ext)) {
        Alert.alert("Invalid File", "Please select a CSV or Excel (.xlsx, .xls) file.");
        setFile(null);
        return;
      }

      setFile(selectedFile);
      setResult(null);
    } catch (err) {
      console.warn("File pick error", err);
      Alert.alert("Error", "Could not pick a file.");
    }
  };

  const handleUpload = async () => {
    if (!file) {
      Alert.alert("Missing File", "Please select a CSV or Excel file first.");
      return;
    }

    setUploading(true);
    setResult(null);

    const formData = new FormData();
    formData.append("file", {
      uri: file.uri,
      name: file.name,
      type: file.mimeType || "application/octet-stream",
    });

    if (schoolId) {
      formData.append("school_id", schoolId);
    }

    try {
      const response = await fetch(`${API_URL}/staff/bulk-import`, {
        method: "POST",
        headers: {
          "Content-Type": "multipart/form-data",
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        setResult(data.results || {
          inserted: 0,
          updated: 0,
          failed: 1,
          errors: [{ row: "-", message: data.message || "Import failed." }],
        });
        Alert.alert("Error", data.message || "Import failed.");
      } else {
        setResult(data);
        Alert.alert("Success", "Staff imported successfully");
      }
    } catch (error) {
      console.error("Upload error", error);
      Alert.alert("Error", "Failed to connect to the server.");
      setResult({
        inserted: 0,
        updated: 0,
        failed: 1,
        errors: [{ row: "-", message: "Network or server error." }],
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </TouchableOpacity>
          <View style={styles.headerIcon}>
            <Ionicons name="cloud-upload" size={22} color="#fff" />
          </View>
          <View>
            <Text style={styles.headerTitle}>Bulk Import Staff</Text>
            <Text style={styles.headerSub}>Upload CSV or Excel file</Text>
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Results Banner */}
        {result && (
          <View style={[styles.resultBanner, result.failed ? styles.resultBannerError : styles.resultBannerSuccess]}>
            <Ionicons
              name={result.failed ? "warning" : "checkmark-circle"}
              size={24}
              color={result.failed ? "#9a3412" : "#166534"}
            />
            <Text style={[styles.resultText, { color: result.failed ? "#9a3412" : "#166534" }]}>
              {result.inserted || 0} inserted. {result.updated ? `${result.updated} updated.` : ""}
              {result.failed ? ` ${result.failed} failed.` : ""}
            </Text>
          </View>
        )}

        {/* Step 1: File Selection */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Step 1: Choose File</Text>
          <Text style={styles.cardDesc}>Select your filled CSV or Excel file to upload.</Text>
          
          <View style={styles.fileRow}>
            <TouchableOpacity style={styles.chooseFileBtn} onPress={handleFilePick}>
              <Ionicons name="document-attach-outline" size={18} color="#1B3A50" />
              <Text style={styles.chooseFileBtnText}>Choose File</Text>
            </TouchableOpacity>
            <Text style={[styles.fileName, !file && { color: "#9ca3af" }]} numberOfLines={1}>
              {file ? file.name : "No file selected"}
            </Text>
          </View>

          <Text style={styles.helpText}>
            Supported columns: Email Address, Full Name, Designation, DOB, Marital Status, Gender, Contact Number, Current Address, Permanent Address, Appointment Date, Aadhar Number, PAN Number, Role, Qualification.
          </Text>
        </View>

        {/* Step 2: Upload */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Step 2: Import</Text>
          <TouchableOpacity
            style={[styles.uploadBtn, (!file || uploading) && styles.uploadBtnDisabled]}
            onPress={handleUpload}
            disabled={!file || uploading}
          >
            {uploading ? (
              <ActivityIndicator color="#fff" size="small" style={{ marginRight: 8 }} />
            ) : (
              <Ionicons name="cloud-upload-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
            )}
            <Text style={styles.uploadBtnText}>
              {uploading ? "Importing..." : "Import Staff"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Errors Table */}
        {result?.errors?.length > 0 && (
          <View style={styles.errorCard}>
            <View style={styles.errorCardHeader}>
              <Text style={styles.errorCardTitle}>Import Errors</Text>
            </View>
            <View style={styles.tableHeader}>
              <Text style={[styles.tableCell, styles.tableCellRow, { fontWeight: "700" }]}>Row</Text>
              <Text style={[styles.tableCell, styles.tableCellMsg, { fontWeight: "700" }]}>Error</Text>
            </View>
            {result.errors.map((errorRow, index) => (
              <View key={index} style={styles.tableRow}>
                <Text style={[styles.tableCell, styles.tableCellRow]}>{errorRow.row}</Text>
                <Text style={[styles.tableCell, styles.tableCellMsg, { color: "#dc2626" }]}>{errorRow.message}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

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
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  backButton: {
    marginRight: 10,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#0C1A22",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0C1A22",
  },
  headerSub: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  resultBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    gap: 12,
  },
  resultBannerSuccess: {
    backgroundColor: "#f0fdf4",
    borderWidth: 1,
    borderColor: "#bbf7d0",
  },
  resultBannerError: {
    backgroundColor: "#fff7ed",
    borderWidth: 1,
    borderColor: "#ffedd5",
  },
  resultText: {
    fontSize: 15,
    fontWeight: "600",
    flex: 1,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#0C1A22",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 6,
  },
  cardDesc: {
    fontSize: 14,
    color: "#64748B",
    marginBottom: 16,
  },
  fileRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 12,
  },
  chooseFileBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1.5,
    borderColor: "#5BB8D4",
    borderRadius: 8,
    backgroundColor: "rgba(91,184,212,0.06)",
  },
  chooseFileBtnText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1B3A50",
    marginLeft: 6,
  },
  fileName: {
    flex: 1,
    fontSize: 14,
    color: "#334155",
    fontWeight: "500",
  },
  helpText: {
    fontSize: 13,
    color: "#94a3b8",
    lineHeight: 18,
  },
  uploadBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0C1A22",
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: 8,
  },
  uploadBtnDisabled: {
    backgroundColor: "#94a3b8",
  },
  uploadBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  errorCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    marginBottom: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  errorCardHeader: {
    backgroundColor: "#0C1A22",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  errorCardTitle: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "rgba(91,184,212,0.06)",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  tableRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  tableCell: {
    fontSize: 14,
    color: "#334155",
  },
  tableCellRow: {
    width: 60,
  },
  tableCellMsg: {
    flex: 1,
  },
});
