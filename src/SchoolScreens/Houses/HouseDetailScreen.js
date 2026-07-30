// import { StyleSheet, Text, View } from 'react-native'
// import React from 'react'

// const HouseDetailScreen = () => {
//   return (
//     <View>
//       <Text>HouseDetailScreen</Text>
//     </View>
//   )
// }

// export default HouseDetailScreen

// const styles = StyleSheet.create({})


// screens/HouseDetailScreen.js

import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const isTablet = width >= 768;

// ─── House Theme Mapping ──────────────────────────────────
const HOUSE_THEMES = {
  Pelvat: {
    color: "#ff3b30",
    gradient: ["rgba(255, 59, 48, 0.10)", "#FFFFFF"],
    border: "rgba(255, 59, 48, 0.35)",
    motto: "Through difficulties to the heights",
    crest: require("../../../assets/houses/pelvat.jpg"),
  },
  Coppel: {
    color: "#007aff",
    gradient: ["rgba(0, 122, 255, 0.10)", "#FFFFFF"],
    border: "rgba(0, 122, 255, 0.35)",
    motto: "Faithful to the end",
    crest: require("../../../assets/houses/coppel.jpg"),
  },
  Dufresne: {
    color: "#34c759",
    gradient: ["rgba(52, 199, 89, 0.10)", "#FFFFFF"],
    border: "rgba(52, 199, 89, 0.35)",
    motto: "Duty before pleasure",
    crest: require("../../../assets/houses/dufresne.jpg"),
  },
  "S.F.S.": {
    color: "#ffcc00",
    gradient: ["rgba(255, 204, 0, 0.12)", "#FFFFFF"],
    border: "rgba(255, 204, 0, 0.45)",
    motto: "Sacrifice before self",
    crest: require("../../../assets/houses/sfs.jpg"),
  },
  "Don Bosco": {
    color: "#af52de",
    gradient: ["rgba(175, 82, 222, 0.10)", "#FFFFFF"],
    border: "rgba(175, 82, 222, 0.35)",
    motto: "Rise and shine",
    crest: require("../../../assets/houses/donbosco.jpg"),
  },
};

const getHouseTheme = (houseName) => {
  if (!houseName) return null;
  return HOUSE_THEMES[houseName] || {
    color: "#5BB8D4",
    gradient: ["rgba(91,184,212,0.10)", "#FFFFFF"],
    border: "rgba(91,184,212,0.35)",
    motto: "",
    crest: null,
  };
};

// ─── Tab Config ──────────────────────────────────────────
const TABS = [
  { key: "body", label: "House Body" },
  { key: "roster", label: "Student Roster" },
  { key: "leadership", label: "Leadership & Positions" },
  { key: "scores", label: "Scores" },
];

// ─── Main Component ──────────────────────────────────────
export default function HouseDetailScreen({ navigation, route }) {
  const { houseId, houseName, schoolId } = route.params || {
    houseId: 1,
    houseName: "Pelvat",
    schoolId: 1,
  };

  const [activeTab, setActiveTab] = useState("body");
  const theme = getHouseTheme(houseName);

  // ─── Render Tab Content ──────────────────────────────────
  const renderTabContent = () => {
    switch (activeTab) {
      case "body":
        return (
          <View style={styles.tabContent}>
            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>House Name</Text>
                <Text style={styles.infoValue}>{houseName} House</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Motto</Text>
                <Text style={styles.infoValue}>{theme?.motto || "—"}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Total Students</Text>
                <Text style={styles.infoValue}>0</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>House Master</Text>
                <Text style={styles.infoValue}>—</Text>
              </View>
            </View>
          </View>
        );
      case "roster":
        return (
          <View style={styles.tabContent}>
            <View style={styles.emptyState}>
              <Ionicons name="people-outline" size={48} color="#CBD5E1" />
              <Text style={styles.emptyTitle}>No students assigned yet</Text>
              <Text style={styles.emptySub}>
                Students will appear here once they are assigned to this house.
              </Text>
            </View>
          </View>
        );
      case "leadership":
        return (
          <View style={styles.tabContent}>
            <View style={styles.emptyState}>
              <Ionicons name="shield-outline" size={48} color="#CBD5E1" />
              <Text style={styles.emptyTitle}>No leadership roles assigned yet</Text>
              <Text style={styles.emptySub}>
                Go to the Leadership & Positions tab to assign roles.
              </Text>
            </View>
          </View>
        );
      case "scores":
        return (
          <View style={styles.tabContent}>
            <View style={styles.emptyState}>
              <Ionicons name="trophy-outline" size={48} color="#CBD5E1" />
              <Text style={styles.emptyTitle}>No scores recorded yet</Text>
              <Text style={styles.emptySub}>
                Scores will appear here once they are added.
              </Text>
            </View>
          </View>
        );
      default:
        return null;
    }
  };

  // ─── Render ──────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />

      {/* ─── Header ──────────────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#0C1A22" />
          <Text style={styles.backText}>Back to Houses</Text>
        </TouchableOpacity>
      </View>

      {/* ─── House Info ──────────────────────────────────────── */}
      <View style={[styles.houseInfo, { borderBottomColor: theme?.color || "#5BB8D4" }]}>
        <View style={styles.houseInfoLeft}>
          {theme?.crest ? (
            <Image source={theme.crest} style={styles.houseCrest} />
          ) : (
            <View style={[styles.houseCrestPlaceholder, { borderColor: theme?.color || "#5BB8D4" }]}>
              <Ionicons name="shield" size={32} color={theme?.color || "#5BB8D4"} />
            </View>
          )}
          <View>
            <Text style={[styles.houseName, { color: theme?.color || "#0C1A22" }]}>
              {houseName} House
            </Text>
            <Text style={styles.houseMotto}>{theme?.motto || ""}</Text>
          </View>
        </View>
        <View style={styles.houseStats}>
          <View style={styles.houseStat}>
            <Text style={styles.houseStatValue}>0</Text>
            <Text style={styles.houseStatLabel}>Students</Text>
          </View>
          <View style={styles.houseStatDivider} />
          <View style={styles.houseStat}>
            <Text style={styles.houseStatValue}>0</Text>
            <Text style={styles.houseStatLabel}>Score</Text>
          </View>
        </View>
      </View>

      {/* ─── Tabs ────────────────────────────────────────────── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabsContainer}
        contentContainerStyle={styles.tabsContent}
      >
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tab,
              activeTab === tab.key && [
                styles.tabActive,
                { borderBottomColor: theme?.color || "#5BB8D4" },
              ],
            ]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === tab.key && [
                  styles.tabTextActive,
                  { color: theme?.color || "#0C1A22" },
                ],
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* ─── Tab Content ─────────────────────────────────────── */}
      <ScrollView
        style={styles.contentContainer}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {renderTabContent()}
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
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  backText: {
    fontSize: 15,
    fontWeight: "500",
    color: "#0C1A22",
  },

  // ─── House Info ──────────────────────────────────────────
  houseInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 3,
  },
  houseInfoLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  houseCrest: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: "#CBD5E1",
  },
  houseCrestPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    backgroundColor: "#F8FAFC",
    justifyContent: "center",
    alignItems: "center",
  },
  houseName: {
    fontSize: 20,
    fontWeight: "800",
    lineHeight: 24,
  },
  houseMotto: {
    fontSize: 13,
    color: "#64748B",
    fontStyle: "italic",
    marginTop: 2,
  },
  houseStats: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  houseStat: {
    alignItems: "center",
  },
  houseStatValue: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0C1A22",
  },
  houseStatLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  houseStatDivider: {
    width: 1,
    height: 30,
    backgroundColor: "#E2E8F0",
  },

  // ─── Tabs ──────────────────────────────────────────────────
  tabsContainer: {
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    flexGrow: 0,
  },
  tabsContent: {
    paddingHorizontal: 12,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 3,
    borderBottomColor: "transparent",
    marginHorizontal: 2,
  },
  tabActive: {
    borderBottomWidth: 3,
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
  },
  tabTextActive: {
    fontWeight: "700",
  },

  // ─── Content ──────────────────────────────────────────────
  contentContainer: {
    flex: 1,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
    flexGrow: 1,
  },
  tabContent: {
    flex: 1,
  },

  // ─── Info Card ────────────────────────────────────────────
  infoCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  infoRowLast: {
    borderBottomWidth: 0,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "500",
    color: "#0C1A22",
  },

  // ─── Empty State ──────────────────────────────────────────
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 60,
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    minHeight: 300,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    marginTop: 12,
  },
  emptySub: {
    fontSize: 14,
    color: "#94A3B8",
    textAlign: "center",
    marginTop: 4,
    paddingHorizontal: 40,
    lineHeight: 20,
  },
});