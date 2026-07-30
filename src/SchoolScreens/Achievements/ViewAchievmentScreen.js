// screens/ViewAchievementScreen.js

import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Modal,
  ActivityIndicator,
  Alert,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import {API_URL } from "@env"

const { width, height } = Dimensions.get("window");
const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// ─── Constants ──────────────────────────────────────────────
const CATEGORY_META = {
  Academic: { icon: "📚", color: "#3B82F6", light: "rgba(59,130,246,0.10)", label: "#1D4ED8", strip: "#3B82F6" },
  Sports: { icon: "⚽", color: "#22C55E", light: "rgba(34,197,94,0.10)", label: "#15803D", strip: "#22C55E" },
  Cultural: { icon: "🎭", color: "#A855F7", light: "rgba(168,85,247,0.10)", label: "#6D28D9", strip: "#A855F7" },
  Science: { icon: "🔬", color: "#8B5CF6", light: "rgba(139,92,246,0.10)", label: "#5B21B6", strip: "#8B5CF6" },
  Arts: { icon: "🎨", color: "#EC4899", light: "rgba(236,72,153,0.10)", label: "#BE185D", strip: "#EC4899" },
  Community: { icon: "🤝", color: "#F59E0B", light: "rgba(245,158,11,0.10)", label: "#B45309", strip: "#F59E0B" },
  Other: { icon: "🌟", color: "#64748B", light: "rgba(100,116,139,0.10)", label: "#475569", strip: "#64748B" },
};

const LEVEL_META = {
  School: { label: "School", color: "#64748B", bg: "rgba(100,116,139,0.10)", border: "#CBD5E1", medal: null },
  City: { label: "City", color: "#3B82F6", bg: "rgba(59,130,246,0.10)", border: "#93C5FD", medal: null },
  State: { label: "State", color: "#A855F7", bg: "rgba(168,85,247,0.10)", border: "#C4B5FD", medal: null },
  National: { label: "National", color: "#F59E0B", bg: "rgba(245,158,11,0.10)", border: "#FDE68A", medal: "#F59E0B" },
  International: { label: "International", color: "#EF4444", bg: "rgba(239,68,68,0.10)", border: "#FCA5A5", medal: "#EF4444" },
};

const isFeaturedLevel = (level) => ["National", "International"].includes(level);

const fmtDateLong = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

// ─── Main Component ──────────────────────────────────────
export default function ViewAchievmentScreen({ navigation, route }) {
  const { achievementId } = route.params || {};
  const [userRole, setUserRole] = useState("ADMIN"); // For demo; replace with AuthContext
  const canEdit = ["ADMIN", "CLERK", "OFFICE_ADMIN"].includes(userRole);

  // ─── State ──────────────────────────────────────────────
  const [achievement, setAchievement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [photoModalVisible, setPhotoModalVisible] = useState(false);

  // ─── Fetch Achievement ──────────────────────────────────
  useEffect(() => {
    if (!achievementId) {
      Alert.alert("Error", "No achievement ID provided.");
      navigation.goBack();
      return;
    }

    const fetchAchievement = async () => {
      setLoading(true);
      try {
        const url = `${API_URL}/achievements/${achievementId}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error("Failed to fetch");
        const data = await response.json();
        setAchievement(data);
        setError("");
      } catch (err) {
        setError("Failed to load achievement.");
      } finally {
        setLoading(false);
      }
    };

    fetchAchievement();
  }, [achievementId]);

  // ─── Render ──────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#C9A800" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading achievement...</Text>
      </SafeAreaView>
    );
  }

  if (error || !achievement) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <View style={styles.errorCard}>
          <Ionicons name="alert-circle-outline" size={48} color="#64748B" />
          <Text style={styles.errorText}>{error || "Achievement not found."}</Text>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.backBtnText}>Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const cm = CATEGORY_META[achievement.category] || CATEGORY_META.Other;
  const lm = LEVEL_META[achievement.level] || LEVEL_META.School;
  const distinguished = isFeaturedLevel(achievement.level);
  const photoUrl = achievement.photo_url ? `${API_URL}/${achievement.photo_url}` : null;
  const detailLines = achievement.achievements
    ? achievement.achievements.split("\n").map((l) => l.trim()).filter(Boolean)
    : [];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* ─── Top Bar ──────────────────────────────────────────── */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButtonTop}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          <View style={styles.topBarTitle}>
            <Ionicons name="trophy" size={20} color="#F5D800" />
            <Text style={styles.topBarText}>Achievement Profile</Text>
          </View>
          {canEdit ? (
            <TouchableOpacity
              style={styles.editButton}
            //   onPress={() => navigation.navigate("Achievements", { achievementId: achievement.achievement_id })}
            onPress={() => navigation.goBack()}
            >
              <Ionicons name="create-outline" size={18} color="#0C1A22" />
              <Text style={styles.editButtonText}>Edit</Text>
            </TouchableOpacity>
          ) : (
            <View style={{ width: 40 }} />
          )}
        </View>

        {/* ─── Main Card ───────────────────────────────────────── */}
        <View style={[styles.card, distinguished && styles.cardFeatured]}>
          <View style={styles.cardInner}>
            {/* ─── Portrait Panel ────────────────────────────────── */}
            <View style={styles.portraitPanel}>
              {distinguished && (
                <View style={styles.distinguishedChip}>
                  <Ionicons name="star" size={14} color="#C9A800" />
                  <Text style={styles.distinguishedChipText}>Distinguished Achievement</Text>
                </View>
              )}

              {/* Circular portrait (mobile) */}
              <View style={styles.portraitWrapper}>
                {photoUrl ? (
                  <TouchableOpacity onPress={() => setPhotoModalVisible(true)}>
                    <Image source={{ uri: photoUrl }} style={styles.portraitImage} />
                  </TouchableOpacity>
                ) : (
                  <View style={styles.portraitPlaceholder}>
                    <Text style={styles.portraitInitials}>{getInitials(achievement.student_name)}</Text>
                  </View>
                )}
              </View>

              <Text style={styles.studentName}>{achievement.student_name}</Text>
              {achievement.class_id && (
                <Text style={styles.studentClass}>Class {achievement.class_id}</Text>
              )}
            </View>

            {/* ─── Details Panel ─────────────────────────────────── */}
            <View style={styles.detailsPanel}>
              {/* Category + Level chips */}
              <View style={styles.chipRow}>
                <View style={[styles.categoryChip, { backgroundColor: cm.light }]}>
                  <Text style={[styles.categoryChipText, { color: cm.label }]}>
                    {cm.icon} {achievement.category}
                  </Text>
                </View>
                <View style={[styles.levelChip, { backgroundColor: lm.bg, borderColor: lm.border }]}>
                  {lm.medal && <Ionicons name="medal" size={16} color={lm.medal} />}
                  <Text style={[styles.levelChipText, { color: lm.color }]}>
                    {lm.label}
                  </Text>
                </View>
              </View>

              {/* Title */}
              <Text style={styles.title}>{achievement.title}</Text>

              {/* Date + Class pills */}
              <View style={styles.metaRow}>
                {achievement.achievement_date && (
                  <View style={styles.metaPill}>
                    <Ionicons name="calendar-outline" size={16} color="#C9A800" />
                    <View>
                      <Text style={styles.metaLabel}>Date</Text>
                      <Text style={styles.metaValue}>{fmtDateLong(achievement.achievement_date)}</Text>
                    </View>
                  </View>
                )}
                {achievement.class_id && (
                  <View style={styles.metaPill}>
                    <Ionicons name="school-outline" size={16} color="#1B3A50" />
                    <View>
                      <Text style={styles.metaLabel}>Class</Text>
                      <Text style={styles.metaValue}>{achievement.class_id}</Text>
                    </View>
                  </View>
                )}
              </View>

              {/* Overview */}
              {achievement.description && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>Overview</Text>
                  <Text style={styles.sectionContent}>{achievement.description}</Text>
                </View>
              )}

              {/* Detail lines */}
              {detailLines.length > 0 && (
                <View style={styles.section}>
                  <View style={styles.sectionHeader}>
                    <Ionicons name="trophy" size={16} color="#C9A800" />
                    <Text style={styles.sectionTitle}>Achievements &amp; Details</Text>
                  </View>
                  {detailLines.map((line, i) => (
                    <View key={i} style={styles.detailItem}>
                      <View style={[styles.detailNumber, { backgroundColor: cm.strip }]}>
                        <Text style={styles.detailNumberText}>{i + 1}</Text>
                      </View>
                      <Text style={styles.detailText}>{line}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Recorded by */}
              {achievement.created_by_name && (
                <View style={styles.recordedBy}>
                  <Text style={styles.recordedByText}>
                    Recorded by <Text style={styles.recordedByName}>{achievement.created_by_name}</Text>
                  </Text>
                  <View style={styles.verifiedChip}>
                    <Text style={styles.verifiedChipText}>Verified</Text>
                  </View>
                </View>
              )}
            </View>
          </View>
        </View>

        {/* ─── Back Button ──────────────────────────────────────── */}
        <TouchableOpacity style={styles.footerBackBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={18} color="#fff" />
          <Text style={styles.footerBackBtnText}>Back to Hall of Excellence</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* ─── Full-size Photo Modal ───────────────────────────── */}
      <Modal visible={photoModalVisible} transparent animationType="fade">
        <View style={styles.photoModalOverlay}>
          <TouchableOpacity style={styles.photoModalClose} onPress={() => setPhotoModalVisible(false)}>
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>
          {photoUrl && (
            <Image source={{ uri: photoUrl }} style={styles.photoModalImage} resizeMode="contain" />
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FB",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  scrollContent: {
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

  // ── Top Bar ──────────────────────────────────────────────
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#0C1A22",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 3,
    borderBottomColor: "#C9A800",
  },
  backButtonTop: {
    padding: 4,
  },
  topBarTitle: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  topBarText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#fff",
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5D800",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0C1A22",
  },

  // ── Card ──────────────────────────────────────────────────
  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    marginHorizontal: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
  },
  cardFeatured: {
    borderWidth: 2,
    borderColor: "#C9A800",
  },
  cardInner: {
    flexDirection: "column",
  },

  // ── Portrait Panel ──────────────────────────────────────
  portraitPanel: {
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: "#F8FAFC",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  distinguishedChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(201,168,0,0.15)",
    borderWidth: 1,
    borderColor: "#C9A800",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 4,
    marginBottom: 12,
  },
  distinguishedChipText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#C9A800",
  },
  portraitWrapper: {
    marginBottom: 12,
  },
  portraitImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: "#E2E8F0",
  },
  portraitPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#E2E8F0",
  },
  portraitInitials: {
    fontSize: 28,
    fontWeight: "700",
    color: "#0C1A22",
  },
  studentName: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0C1A22",
    textAlign: "center",
  },
  studentClass: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
    textAlign: "center",
    marginTop: 2,
  },

  // ── Details Panel ───────────────────────────────────────
  detailsPanel: {
    padding: 16,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 12,
  },
  categoryChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: "700",
  },
  levelChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
  levelChipText: {
    fontSize: 13,
    fontWeight: "700",
  },

  title: {
    fontSize: 22,
    fontWeight: "900",
    color: "#0C1A22",
    marginBottom: 12,
    lineHeight: 28,
  },

  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 16,
  },
  metaPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 8,
  },
  metaLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#94A3B8",
    textTransform: "uppercase",
  },
  metaValue: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0C1A22",
  },

  section: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "900",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  sectionContent: {
    fontSize: 15,
    color: "#334155",
    lineHeight: 24,
  },

  detailItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  detailNumber: {
    width: 26,
    height: 26,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
  },
  detailNumberText: {
    fontSize: 12,
    fontWeight: "900",
    color: "#fff",
  },
  detailText: {
    flex: 1,
    fontSize: 14,
    color: "#334155",
    lineHeight: 22,
  },

  recordedBy: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "rgba(26,74,58,0.06)",
    borderWidth: 1,
    borderColor: "rgba(26,74,58,0.12)",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 8,
    flexWrap: "wrap",
    gap: 6,
  },
  recordedByText: {
    fontSize: 14,
    color: "#64748B",
  },
  recordedByName: {
    fontWeight: "700",
    color: "#1A4A3A",
  },
  verifiedChip: {
    backgroundColor: "rgba(26,74,58,0.12)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  verifiedChipText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#1A4A3A",
  },

  // ── Footer Back Button ──────────────────────────────────
  footerBackBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0C1A22",
    marginHorizontal: 16,
    marginTop: 20,
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
  },
  footerBackBtnText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#fff",
  },

  // ── Photo Modal ──────────────────────────────────────────
  photoModalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  photoModalClose: {
    position: "absolute",
    top: 40,
    right: 20,
    zIndex: 10,
  },
  photoModalImage: {
    width: width,
    height: height * 0.8,
  },
});