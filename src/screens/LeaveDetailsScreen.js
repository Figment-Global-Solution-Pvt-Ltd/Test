
// screens/Leave/ViewLeaveScreen.js
import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../context/AuthContext";
import { API_URL } from "@env";
import { SafeAreaView } from "react-native-safe-area-context";

// ─── Status Chip Colors ──────────────────────────────────
const STATUS_STYLES = {
  PENDING: { bg: "rgba(245,216,0,0.18)", text: "#7A6400" },
  APPROVED: { bg: "rgba(26,74,58,0.12)", text: "#1A4A3A" },
  REJECTED: { bg: "rgba(192,56,26,0.12)", text: "#C0381A" },
};

// ─── Helper ──────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  if (isNaN(d)) return dateStr;
  return d.toISOString().split("T")[0];
};

// ─── Main Component ──────────────────────────────────────
export default function ViewLeaveScreen({ navigation, route }) {
  const { userData } = useContext(AuthContext);
  const { applicationId } = route.params || {};

  const [leaveData, setLeaveData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ─── Fetch Leave Details ──────────────────────────────
  useEffect(() => {
    if (!applicationId) {
      Alert.alert("Error", "No application ID provided.");
      navigation.goBack();
      return;
    }

    const fetchLeave = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(
          `${API_URL}/leave-policy/applications/${applicationId}`,
          {
            headers: {
              school_id: String(userData?.school_id || 1),
            },
          }
        );
        if (!response.ok) throw new Error("Failed to load leave details");
        const data = await response.json();
        setLeaveData(data);
      } catch (err) {
        setError(err.message || "Failed to load leave details.");
        Alert.alert("Error", "Failed to load leave details. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchLeave();
  }, [applicationId, navigation, userData?.school_id]);

  // ─── Loading State ──────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0D1B4B" />
        <Text style={{ marginTop: 12, color: "#6b7280" }}>Loading leave details...</Text>
      </SafeAreaView>
    );
  }

  // ─── Error State ─────────────────────────────────────────
  if (error) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => {
            setError("");
            setLoading(true);
            // Re-fetch logic (same as above) — but we'll just reload the screen
            // For simplicity, we'll navigate back and let the user try again.
            navigation.goBack();
          }}
        >
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  if (!leaveData) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <Text style={styles.emptyText}>No leave data found.</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => navigation.goBack()}>
          <Text style={styles.retryButtonText}>Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // ─── Main Render ────────────────────────────────────────
  const statusStyle = STATUS_STYLES[leaveData.status] || STATUS_STYLES.PENDING;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#0D1B4B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Leave Application Details</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          {/* Applicant Info + Status */}
          <View style={styles.applicantRow}>
            <View>
              <Text style={styles.applicantName}>{leaveData.applicant_name}</Text>
              <Text style={styles.applicantRole}>{leaveData.applicant_role}</Text>
            </View>
            <View style={[styles.statusChip, { backgroundColor: statusStyle.bg }]}>
              <Text style={[styles.statusText, { color: statusStyle.text }]}>
                {leaveData.status}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Details Grid */}
          <View style={styles.detailRow}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Leave Type</Text>
              <Text style={styles.detailValue}>
                {leaveData.leave_type_name} ({leaveData.leave_abbreviation})
              </Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>No. of Days</Text>
              <Text style={styles.detailValue}>{leaveData.requested_days}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>From Date</Text>
              <Text style={styles.detailValue}>{formatDate(leaveData.from_date)}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>To Date</Text>
              <Text style={styles.detailValue}>{formatDate(leaveData.to_date)}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Subject</Text>
              <Text style={styles.detailValue}>{leaveData.subject}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Body</Text>
              <Text style={[styles.detailValue, styles.bodyText]}>{leaveData.body}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Applied On</Text>
              <Text style={styles.detailValue}>{formatDate(leaveData.created_at)}</Text>
            </View>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Approved/Actioned By</Text>
              <Text style={styles.detailValue}>{leaveData.reviewer_name || "N/A"}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Remarks</Text>
              <Text style={styles.detailValue}>
                {leaveData.reviewer_remark || "No remarks added"}
              </Text>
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
    paddingHorizontal: 20,
  },
  errorText: {
    fontSize: 14,
    color: "#C0381A",
    textAlign: "center",
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: "#0D1B4B",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
  },

  // ─── Header ──────────────────────────────────────────────
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0D1B4B",
  },

  // ─── Scroll View ──────────────────────────────────────────
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },

  // ─── Card ────────────────────────────────────────────────
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000",
    shadowOpacity: 0.02,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },

  // ─── Applicant Row ──────────────────────────────────────
  applicantRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  applicantName: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
  },
  applicantRole: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 2,
  },
  statusChip: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  statusText: {
    fontSize: 13,
    fontWeight: "700",
  },

  divider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginVertical: 16,
  },

  // ─── Detail Rows ──────────────────────────────────────────
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#64748B",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: "500",
    color: "#0C1A22",
  },
  bodyText: {
    lineHeight: 20,
    marginTop: 2,
  },
});