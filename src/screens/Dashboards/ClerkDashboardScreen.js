

// =============================


// screens/Dashboards/ClerkDashboardScreen.js

import React, { useState, useEffect, useCallback, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");
const isTablet = width > 768;

// ─── Helper Functions ──────────────────────────────────────
const fmtINR = (n) => {
  const v = parseFloat(n || 0);
  if (v >= 10000000) return `₹${(v / 10000000).toFixed(1)}Cr`;
  if (v >= 100000) return `₹${(v / 100000).toFixed(1)}L`;
  if (v >= 1000) return `₹${(v / 1000).toFixed(1)}K`;
  return `₹${v.toLocaleString("en-IN")}`;
};

const modeIcons = {
  Cash: "cash-outline",
  Online: "globe-outline",
  Card: "card-outline",
  UPI: "qr-code-outline",
  Cheque: "receipt-outline",
};

const modeColors = {
  Cash: { bg: "rgba(26,74,58,0.12)", color: "#1A4A3A", gradient: ["#1A4A3A", "#2E7D60"] },
  Online: { bg: "rgba(91,184,212,0.15)", color: "#3A95AF", gradient: ["#5BB8D4", "#1B3A50"] },
  Card: { bg: "rgba(245,216,0,0.18)", color: "#7A6400", gradient: ["#C9A800", "#F5D800"] },
  UPI: { bg: "rgba(91,184,212,0.12)", color: "#1B3A50", gradient: ["#0C1A22", "#5BB8D4"] },
  Cheque: { bg: "rgba(192,56,26,0.10)", color: "#C0381A", gradient: ["#C0381A", "#E87B1E"] },
};

const allModes = ["Cash", "Online", "Card", "UPI", "Cheque"];

// ─── Components ─────────────────────────────────────────────

const StatCard = ({ label, value, color, bg }) => (
  <View style={[styles.statCard, { backgroundColor: bg }]}>
    <Text style={[styles.statValue, { color }]}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const ModeCard = ({ mode, count, total, totalCollected }) => {
  const mc = modeColors[mode] || modeColors.Cash;
  const pct = totalCollected > 0 ? Math.round((parseFloat(total) / totalCollected) * 100) : 0;
  const countNum = parseInt(count) || 0;

  return (
    <View style={styles.modeCard}>
      <View style={[styles.modeTopBar, { backgroundColor: mc.gradient[0] }]} />
      <View style={styles.modeContent}>
        <View style={styles.modeRow}>
          <View style={[styles.modeIcon, { backgroundColor: mc.bg }]}>
            <Ionicons name={modeIcons[mode] || "cash-outline"} size={22} color={mc.color} />
          </View>
          <View style={styles.modeInfo}>
            <Text style={styles.modeName}>{mode}</Text>
            <Text style={styles.modeCount}>{countNum} receipt{countNum !== 1 ? "s" : ""}</Text>
          </View>
          <Text style={[styles.modeTotal, { color: mc.color }]}>{fmtINR(total)}</Text>
        </View>
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${pct}%`,
                  backgroundColor: mc.gradient[0],
                },
              ]}
            />
          </View>
          <Text style={[styles.progressText, { color: mc.color }]}>{pct}%</Text>
        </View>
      </View>
    </View>
  );
};

const QuickLink = ({ label, icon, color, onPress }) => (
  <TouchableOpacity style={styles.quickLink} onPress={onPress} activeOpacity={0.7}>
    <View style={[styles.quickIcon, { backgroundColor: `${color}20` }]}>
      <Ionicons name={icon} size={24} color={color} />
    </View>
    <Text style={styles.quickLabel}>{label}</Text>
  </TouchableOpacity>
);

// ─── Main Component ──────────────────────────────────────────

export default function ClerkDashboardScreen({ navigation, route }) {
  const { userData } = useContext(AuthContext);
  const schoolId = route?.params?.schoolId || userData?.clerk_school_ids?.[0] || null;

  // ─── State ──────────────────────────────────────────────
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modes, setModes] = useState([]);
  const [stats, setStats] = useState({
    total_collected: 0,
    total_expected: 0,
    pending: 0,
    collection_rate: 0,
    receipt_count: 0,
  });

  // ─── Fetch Data ──────────────────────────────────────────
  const fetchDashboardData = useCallback(async () => {
    if (!schoolId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("school_id", schoolId);

      const [modesRes, statsRes] = await Promise.all([
        fetch(`${API_URL}/receipts/payment-modes?${params.toString()}`),
        fetch(`${API_URL}/receipts/collection-stats?${params.toString()}`),
      ]);

      const modesData = await modesRes.json();
      const statsData = await statsRes.json();

      setModes(Array.isArray(modesData) ? modesData : []);
      setStats({
        total_collected: statsData.total_collected || 0,
        total_expected: statsData.total_expected || 0,
        pending: statsData.pending || 0,
        collection_rate: statsData.collection_rate || 0,
        receipt_count: statsData.receipt_count || 0,
      });
    } catch (error) {
      console.error("Error fetching clerk dashboard data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [schoolId]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  // ─── Compute full modes ──────────────────────────────────
  const modeMap = {};
  for (const m of modes) modeMap[m.payment_mode] = m;
  const fullModes = allModes.map((mode) => modeMap[mode] || { payment_mode: mode, count: "0", total: "0" });
  const totalCollected = fullModes.reduce((s, m) => s + parseFloat(m.total || 0), 0);

  // ─── Quick Links ──────────────────────────────────────────
  const quickLinks = [
    { label: "Students", icon: "people-outline", path: "Students", color: "#5BB8D4" },
    { label: "Classes", icon: "school-outline", path: "Classes", color: "#C9A800" },
    { label: "Fee Structure", icon: "list-outline", path: "FeeStructurePrePrimary", color: "#1A4A3A" },
    { label: "Fee Receipts", icon: "wallet-outline", path: "FeeManagement", color: "#1B3A50" },
    { label: "Documents", icon: "document-outline", path: "StudentDocuments", color: "#C0381A" },
  ];

  // ─── Loading State ──────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#5BB8D4" />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </SafeAreaView>
    );
  }

  // ─── Main Render ──────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Header ──────────────────────────────────────────── */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.openDrawer()}
            style={styles.menuButton}
          >
            <Ionicons name="menu" size={28} color="#0C1A22" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Clerk Dashboard</Text>
        </View>

        {/* ─── Overall Stats ───────────────────────────────────── */}
        <Text style={styles.sectionTitle}>Fee Collection Overview</Text>
        <View style={styles.statsGrid}>
          <StatCard
            label="Total Collected"
            value={fmtINR(stats.total_collected)}
            color="#1A4A3A"
            bg="rgba(26,74,58,0.08)"
          />
          <StatCard
            label="Total Expected"
            value={fmtINR(stats.total_expected)}
            color="#0C1A22"
            bg="rgba(12,26,34,0.06)"
          />
          <StatCard
            label="Pending"
            value={fmtINR(stats.pending)}
            color="#C0381A"
            bg="rgba(192,56,26,0.08)"
          />
          <StatCard
            label="Receipts Issued"
            value={String(stats.receipt_count)}
            color="#3A95AF"
            bg="rgba(91,184,212,0.10)"
          />
          <StatCard
            label="Collection Rate"
            value={`${stats.collection_rate}%`}
            color="#1A4A3A"
            bg="rgba(26,74,58,0.08)"
          />
        </View>

        {/* ─── Payment Mode Breakdown ─────────────────────────── */}
        <Text style={styles.sectionTitle}>Collection by Payment Mode</Text>
        <View style={styles.modesGrid}>
          {fullModes.map((m) => (
            <ModeCard
              key={m.payment_mode}
              mode={m.payment_mode}
              count={m.count}
              total={m.total}
              totalCollected={totalCollected}
            />
          ))}
        </View>

        {/* ─── Quick Links ────────────────────────────────────── */}
        {/* <View style={styles.quickLinksSection}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickLinksGrid}>
            {quickLinks.map((link) => (
              <QuickLink
                key={link.label}
                label={link.label}
                icon={link.icon}
                color={link.color}
                onPress={() => navigation.navigate(link.path)}
              />
            ))}
          </View>
        </View> */}

        <View style={{ height: 20 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fffff",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 12,
    color: "#6b7280",
    fontSize: 14,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },

  // ─── Header ──────────────────────────────────────────────
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  menuButton: {
    marginRight: 12,
    padding: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0C1A22",
  },

  // ─── Section Title ──────────────────────────────────────
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 12,
    marginTop: 16,
  },

  // ─── Stats Grid ──────────────────────────────────────────
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 8,
  },
  statCard: {
    width: isTablet ? "19%" : "48%",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: "center",
  },
  statValue: {
    fontSize: 20,
    fontWeight: "800",
    fontFamily: "serif",
  },
  statLabel: {
    fontSize: 12,
    color: "#5A7A96",
    marginTop: 2,
  },

  // ─── Modes Grid ──────────────────────────────────────────
  modesGrid: {
    gap: 12,
  },
  modeCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.02,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  modeTopBar: {
    height: 4,
  },
  modeContent: {
    padding: 14,
  },
  modeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  modeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  modeInfo: {
    flex: 1,
  },
  modeName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0C1A22",
  },
  modeCount: {
    fontSize: 12,
    color: "#5A7A96",
  },
  modeTotal: {
    fontSize: 16,
    fontWeight: "800",
    fontFamily: "serif",
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  progressBar: {
    flex: 1,
    height: 8,
    backgroundColor: "#DDF0F8",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 4,
  },
  progressText: {
    fontSize: 13,
    fontWeight: "700",
    minWidth: 35,
    textAlign: "right",
  },

  // ─── Quick Links ──────────────────────────────────────────
  quickLinksSection: {
    marginTop: 8,
  },
  quickLinksGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  quickLink: {
    width: isTablet ? "18%" : "30%",
    alignItems: "center",
    marginVertical: 8,
  },
  quickIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
  },
  quickLabel: {
    fontSize: 10,
    color: "#4b5563",
    textAlign: "center",
    marginTop: 4,
  },
});

