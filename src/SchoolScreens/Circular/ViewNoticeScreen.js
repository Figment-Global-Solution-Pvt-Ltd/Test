// screens/ViewNoticeScreen.js

import React, { useState, useEffect, useCallback } from "react";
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

// ─── Constants ──────────────────────────────────────────────
const PRIORITY_COLOR = {
  High: { bg: "rgba(192,56,26,0.10)", color: "#C0381A" },
  Medium: { bg: "rgba(201,168,0,0.12)", color: "#7A6400" },
  Low: { bg: "rgba(26,74,58,0.10)", color: "#1A4A3A" },
};

const CATEGORY_COLOR = {
  Academic: { bg: "rgba(91,184,212,0.12)", color: "#1B3A50" },
  Event: { bg: "rgba(91,184,212,0.15)", color: "#3A95AF" },
  Meeting: { bg: "rgba(26,74,58,0.10)", color: "#1A4A3A" },
  Competition: { bg: "rgba(201,168,0,0.12)", color: "#7A6400" },
  General: { bg: "rgba(12,26,34,0.07)", color: "#475569" },
};

// ─── House Theme (mapping from web) ────────────────────────
const HOUSE_THEMES = {
  "Pelvat House": { bg: "rgba(91,184,212,0.12)", color: "#3A95AF" },
  "Coppel House": { bg: "rgba(26,74,58,0.12)", color: "#1A4A3A" },
  "Dufresne House": { bg: "rgba(201,168,0,0.12)", color: "#7A6400" },
  "Shield House": { bg: "rgba(192,56,26,0.10)", color: "#C0381A" },
  "Lion House": { bg: "rgba(245,216,0,0.18)", color: "#7A6400" },
};

// ─── Helpers ──────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getHouseTheme = (houseName) => {
  return HOUSE_THEMES[houseName] || { bg: "rgba(12,26,34,0.07)", color: "#475569" };
};

// ─── Main Component ──────────────────────────────────────
export default function ViewNoticeScreen({ navigation, route }) {
  const { noticeId ,schoolId } = route.params || {};
  const [userRole, setUserRole] = useState("ADMIN"); // For demo; replace with AuthContext
  const canEdit = ["ADMIN", "CLERK", "OFFICE_ADMIN"].includes(userRole);


  // ─── State ──────────────────────────────────────────────
  const [notice, setNotice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ─── Fetch Notice ──────────────────────────────────────
  useEffect(() => {
    if (!noticeId) {
      Alert.alert("Error", "No notice ID provided.");
      navigation.goBack();
      return;
    }

    const fetchNotice = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${API_URL}/notices/${noticeId}`);
        if (!response.ok) throw new Error("Failed to fetch");
        const data = await response.json();
        setNotice(data);
        setError("");
      } catch (err) {
        setError("Failed to load notice.");
      } finally {
        setLoading(false);
      }
    };

    fetchNotice();
  }, [noticeId]);

  // ─── Render ──────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#5BB8D4" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading notice...</Text>
      </SafeAreaView>
    );
  }

  if (error || !notice) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <View style={styles.errorCard}>
          <Ionicons name="alert-circle-outline" size={48} color="#64748B" />
          <Text style={styles.errorText}>{error || "Notice not found."}</Text>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.backBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const pc = PRIORITY_COLOR[notice.priority] || PRIORITY_COLOR.Medium;
  const cc = CATEGORY_COLOR[notice.category] || CATEGORY_COLOR.General;
  const classes = Array.isArray(notice.target_classes) ? notice.target_classes : [];
  const targetHouses = Array.isArray(notice.target_houses) ? notice.target_houses : [];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* ─── Header ──────────────────────────────────────────── */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={26} color="#111827" />
          </TouchableOpacity>
          <View style={styles.headerIcon}>
            <Ionicons name="megaphone" size={18} color="#fff" />
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>View Notice</Text>
            <Text style={styles.headerSub}>Circulars & Notices</Text>
          </View>
          {canEdit && (
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => navigation.navigate("EditNotice", { noticeId: notice.notice_id, schoolId:schoolId })}
            >
              <Ionicons name="create-outline" size={18} color="#1B3A50" />
              <Text style={styles.editButtonText}>Edit</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* ─── Notice Card ────────────────────────────────────── */}
        <View style={styles.card}>
          {/* Priority accent bar */}
          <View style={[styles.accentBar, { backgroundColor: pc.color }]} />

          <View style={styles.cardContent}>
            {/* Title + badges */}
            <View style={styles.titleRow}>
              <Text style={styles.title}>{notice.title}</Text>
              <View style={styles.badgeRow}>
                <View style={[styles.priorityChip, { backgroundColor: pc.bg }]}>
                  <Text style={[styles.priorityText, { color: pc.color }]}>
                    {notice.priority}
                  </Text>
                </View>
                <View style={[styles.categoryChip, { backgroundColor: cc.bg }]}>
                  <Text style={[styles.categoryText, { color: cc.color }]}>
                    {notice.category}
                  </Text>
                </View>
              </View>
            </View>

            {/* Meta: Date & Author */}
            <View style={styles.metaRow}>
              <View style={styles.metaItem}>
                <Ionicons name="calendar-outline" size={16} color="#64748B" />
                <Text style={styles.metaText}>{formatDate(notice.created_at)}</Text>
              </View>
              {notice.created_by_name && (
                <View style={styles.metaItem}>
                  <Ionicons name="person-outline" size={16} color="#64748B" />
                  <Text style={styles.metaText}>{notice.created_by_name}</Text>
                </View>
              )}
            </View>

            <View style={styles.divider} />

            {/* Content */}
            <Text style={styles.content}>{notice.content}</Text>

            {/* Target Classes */}
            {classes.length > 0 && (
              <>
                <View style={styles.divider} />
                <View style={styles.targetRow}>
                  <Ionicons name="school-outline" size={18} color="#5BB8D4" />
                  <Text style={styles.targetLabel}>Target Classes:</Text>
                  <View style={styles.chipRow}>
                    {classes.map((cls) => (
                      <View key={cls} style={styles.classChip}>
                        <Text style={styles.classChipText}>{cls}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </>
            )}

            {/* Target Houses */}
            {targetHouses.length > 0 && (
              <>
                <View style={styles.divider} />
                <View style={styles.targetRow}>
                  <Ionicons name="home-outline" size={18} color="#5BB8D4" />
                  <Text style={styles.targetLabel}>Target Houses:</Text>
                  <View style={styles.chipRow}>
                    {targetHouses.map((house) => {
                      const theme = getHouseTheme(house);
                      return (
                        <View
                          key={house}
                          style={[styles.houseChip, { backgroundColor: theme.bg, borderColor: theme.color + "40" }]}
                        >
                          <Text style={[styles.houseChipText, { color: theme.color }]}>
                            {house}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                </View>
              </>
            )}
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
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  errorCard: {
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    width: width - 48,
  },
  errorText: {
    fontSize: 16,
    color: "#64748B",
    textAlign: "center",
    marginTop: 12,
    marginBottom: 16,
  },
  backBtn: {
    backgroundColor: "#0C1A22",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backBtnText: {
    color: "#fff",
    fontWeight: "600",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  backButton: {
    marginRight: 12,
  },
  headerIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#0C1A22",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  headerTextContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
  },
  headerSub: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#5BB8D4",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 4,
    gap: 4,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1B3A50",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
  },
  accentBar: {
    height: 4,
    opacity: 0.7,
  },
  cardContent: {
    padding: 16,
  },
  titleRow: {
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0C1A22",
    marginBottom: 8,
    lineHeight: 26,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  priorityChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  priorityText: {
    fontSize: 12,
    fontWeight: "700",
  },
  categoryChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: "600",
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 14,
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 13,
    color: "#64748B",
  },
  divider: {
    height: 1,
    backgroundColor: "#E2E8F0",
    marginVertical: 14,
  },
  content: {
    fontSize: 15,
    color: "#0C1A22",
    lineHeight: 24,
  },
  targetRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  targetLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748B",
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  classChip: {
    backgroundColor: "rgba(91,184,212,0.12)",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  classChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1B3A50",
  },
  houseChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    borderWidth: 1,
  },
  houseChipText: {
    fontSize: 12,
    fontWeight: "600",
  },
});