// screens/FacultyStaff/ViewStaffScreen.js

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
import {API_URL} from "@env"


const { width } = Dimensions.get("window");
const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// ─── Helpers ──────────────────────────────────────────────
const roleLabel = (role) => {
  if (role === "TEACHER") return "Assistant Teacher";
  return role?.replace(/_/g, " ") || "";
};

const SCHOOL_NAMES = {
  1: "SFS Pre-Primary School",
  2: "SFS Primary School",
  3: "SFS Middle & High School",
  4: "SFS Junior College",
};

const formatDate = (value) => {
  if (!value) return "N/A";
  const date = new Date(value);
  if (isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-IN");
};

const displayValue = (value) =>
  value === null || value === undefined || value === "" ? "N/A" : String(value);

// ─── Detail Row Component ─────────────────────────────────
const DetailRow = ({ label, value }) => (
  <View style={styles.detailRow}>
    <Text style={styles.detailLabel}>{label}</Text>
    <Text style={styles.detailValue}>{displayValue(value)}</Text>
  </View>
);

// ─── Main Component ──────────────────────────────────────
export default function ViewStaffScreen({ navigation, route }) {
  const { staffId, schoolId } = route.params || {};
  const [staff, setStaff] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!staffId) {
      Alert.alert("Error", "No staff ID provided.");
      navigation.goBack();
      return;
    }

    const fetchStaff = async () => {
      try {
        const response = await fetch(`${API_URL}/staff/${staffId}`);
        if (!response.ok) throw new Error("Staff not found");
        const data = await response.json();
        setStaff(data);
      } catch (error) {
        Alert.alert("Error", "Failed to load staff details.");
      } finally {
        setLoading(false);
      }
    };

    fetchStaff();
  }, [staffId]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading staff...</Text>
      </SafeAreaView>
    );
  }

  if (!staff) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <Text style={{ color: "#6b7280" }}>Staff not found.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={26} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Staff Details</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.card}>
          {/* Name */}
          <Text style={styles.name}>{staff.full_name}</Text>
          <View style={styles.divider} />

          {/* Two-column grid for details */}
          <View style={styles.grid}>
            <DetailRow label="Email" value={staff.email} />
            <DetailRow label="Username" value={staff.username || staff.email} />
            <DetailRow label="Role" value={roleLabel(staff.role)} />
            <DetailRow label="Phone Number" value={staff.phone_number} />
            <DetailRow label="Aadhaar Card" value={staff.aadhar_card} />
            <DetailRow label="PAN Number" value={staff.pan_number} />
            <DetailRow label="Date of Birth" value={formatDate(staff.date_of_birth)} />
            <DetailRow label="Appointment Date" value={formatDate(staff.appointment_date)} />
            <DetailRow label="Designation" value={staff.designation} />
            <DetailRow label="Marital Status" value={staff.marital_status} />
            <DetailRow label="Gender" value={staff.gender} />
            <DetailRow label="Teacher Type" value={staff.teacher_type} />
            <DetailRow label="Qualification" value={staff.qualification} />
            <DetailRow label="Assigned School" value={SCHOOL_NAMES[staff.school_id] || staff.school_id} />
            <DetailRow label="Alternate Number" value={staff.alternate_number} />
            <DetailRow label="Emergency Contacts" value={staff.emergency_contacts} />
          </View>

          {/* Addresses (full width) */}
          <View style={styles.fullWidthSection}>
            <DetailRow label="Current Address" value={staff.current_address} />
            <DetailRow label="Permanent Address" value={staff.permanent_address} />
          </View>

          {/* Status chip */}
          <View style={styles.statusRow}>
            <Text style={styles.detailLabel}>Status</Text>
            <View style={[styles.statusChip, { backgroundColor: staff.is_active ? "rgba(26,74,58,0.12)" : "rgba(12,26,34,0.07)" }]}>
              <Text style={[styles.statusText, { color: staff.is_active ? "#1A4A3A" : "#475569" }]}>
                {staff.is_active ? "Active" : "Inactive"}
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
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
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
  name: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 8,
  },
  divider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginBottom: 16,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  detailRow: {
    width: "48%",
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 12,
    color: "#64748B",
    fontWeight: "500",
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14,
    color: "#0C1A22",
    fontWeight: "500",
  },
  fullWidthSection: {
    marginTop: 4,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingTop: 12,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingTop: 12,
    gap: 12,
  },
  statusChip: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 13,
    fontWeight: "700",
  },
});