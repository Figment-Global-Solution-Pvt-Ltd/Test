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
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

// ─── Colors ──────────────────────────────────────────────
const COLORS = {
  navy: "#0C1A22",
  navyMid: "#1B3A50",
  sky: "#5BB8D4",
  gold: "#F5D800",
  goldDeep: "#C9A800",
  teal: "#1A4A3A",
  tealLight: "#2E7D60",
  red: "#C0381A",
  textPrimary: "#0C1A22",
  textSecondary: "#64748B",
  textMuted: "#94A3B8",
  border: "#E2E8F0",
  background: "#F4F7FB",
  surface: "#FFFFFF",
};

// ─── Helpers ──────────────────────────────────────────────
const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

const getAvatarBg = (name) => {
  const colors = ["#5BB8D4", "#C9A800", "#1A4A3A", "#C0381A", "#7A6400", "#3A95AF"];
  let hash = 0;
  for (let i = 0; i < name?.length || 0; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatMonthDay = (dateStr) => {
  if (!dateStr) return { day: "--", month: "---" };
  const d = new Date(dateStr);
  return {
    day: d.getDate().toString().padStart(2, "0"),
    month: d.toLocaleString("default", { month: "short" }).toUpperCase(),
  };
};

const getHouseColor = (houseName) => {
  const map = {
    Pelvat: { bg: "rgba(255, 59, 48, 0.20)", text: "#ff453a" },
    Coppel: { bg: "rgba(0, 122, 255, 0.20)", text: "#0a84ff" },
    Dufresne: { bg: "rgba(52, 199, 89, 0.20)", text: "#30d158" },
    "S.F.S.": { bg: "rgba(255, 204, 0, 0.25)", text: "#ffd60a" },
    "Don Bosco": { bg: "rgba(175, 82, 222, 0.20)", text: "#bf5af2" },
  };
  return map[houseName] || { bg: "rgba(255,255,255,0.15)", text: "#fff" };
};

// ─── Main Component ──────────────────────────────────────
export default function StudentDashboardScreen({ navigation }) {
  const { userData } = useContext(AuthContext);
  const user = userData;

  const [notices, setNotices] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const hasCurrentSessionPayment = user?.role !== "STUDENT" || user?.has_current_session_payment !== false;

  // ─── Fetch Data ──────────────────────────────────────────
  const fetchData = useCallback(async () => {
    if (!user?.school_id) {
      setLoading(false);
      return;
    }

    if (!hasCurrentSessionPayment) {
      setNotices([]);
      setEvents([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const noticeParams = new URLSearchParams();
      noticeParams.append("school_id", user.school_id);
      if (user.class_id) noticeParams.append("class_id", user.class_id);

      const [noticesRes, eventsRes] = await Promise.all([
        fetch(`${API_URL}/notices?${noticeParams.toString()}`),
        fetch(`${API_URL}/events?school_id=${user.school_id}`),
      ]);

      const noticesData = noticesRes.ok ? await noticesRes.json() : [];
      const eventsData = eventsRes.ok ? await eventsRes.json() : [];

      setNotices(Array.isArray(noticesData) ? noticesData.slice(0, 5) : []);

      // Filter upcoming events
      const today = new Date();
      const upcoming = (Array.isArray(eventsData) ? eventsData : [])
        .filter((ev) => {
          try {
            return new Date(ev.end_date) >= today;
          } catch {
            return false;
          }
        })
        .sort((a, b) => new Date(a.start_date) - new Date(b.start_date))
        .slice(0, 4);

      setEvents(upcoming);
    } catch (error) {
      console.error("Error fetching student dashboard data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user, hasCurrentSessionPayment]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  // ─── Render ──────────────────────────────────────────────
  const firstName = user?.full_name?.split(" ")[0] || "Student";
  const avatarBg = getAvatarBg(user?.full_name);
  const houseColors = getHouseColor(user?.house_name);

  return (
    <SafeAreaView style={styles.container}>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >

        {/* ─── Welcome Banner ──────────────────────────────────── */}
        <View style={styles.welcomeBanner}>

          <View style={styles.welcomeContent}>
            <TouchableOpacity
              onPress={() => navigation.openDrawer()}
              style={styles.menuButton}
            >
              <Ionicons name="menu" size={28} color="#f5f8f9" />
            </TouchableOpacity>
            <View style={styles.avatarContainer}>
              {user?.photo_url ? (
                <Image source={{ uri: user.photo_url }} style={styles.avatar} />
              ) : (
                <View style={[styles.avatar, { backgroundColor: avatarBg }]}>
                  <Text style={styles.avatarText}>{getInitials(user?.full_name)}</Text>
                </View>
              )}
            </View>
            <View style={styles.welcomeTextContainer}>
              <Text style={styles.welcomeTitle}>Welcome, {firstName}!</Text>
              <View style={styles.chipRow}>
                {user?.class_id && (
                  <View style={styles.chip}>
                    <Text style={[styles.chipText, { color: COLORS.gold }]}>
                      Class {user.class_id}{user.section_id ? ` – ${user.section_id}` : ""}
                    </Text>
                  </View>
                )}
                <View style={[styles.chip, styles.chipLight]}>
                  <Text style={[styles.chipText, { color: "rgba(255,255,255,0.8)" }]}>
                    {user?.username || "Student"}
                  </Text>
                </View>
                {user?.house_name && (
                  <View style={[styles.chip, { backgroundColor: houseColors.bg }]}>
                    <Text style={[styles.chipText, { color: houseColors.text }]}>
                      {user.house_name} House
                    </Text>
                  </View>
                )}
                {user?.house_position && (
                  <View style={[styles.chip, { backgroundColor: "rgba(255, 215, 0, 0.20)", borderWidth: 1, borderColor: "rgba(255, 215, 0, 0.4)" }]}>
                    <Text style={[styles.chipText, { color: "#ffd700" }]}>
                      {user.house_position}
                    </Text>
                  </View>
                )}
              </View>
            </View>

          </View>
        </View>

        {/* ─── Payment Warning ────────────────────────────────── */}
        {!hasCurrentSessionPayment && (
          <View style={styles.warningBanner}>
            <Ionicons name="information-circle" size={20} color="#7A6400" />
            <Text style={styles.warningText}>
              Current-session notices, timetable, homework, calendar events, and achievements will appear here after the student pays at least one fee installment for the new session.
            </Text>
          </View>
        )}

        {/* ─── Notices & Events ───────────────────────────────── */}
        <View style={styles.grid}>
          {/* Recent Notices */}
          <View style={[styles.card, styles.noticesCard]}>
            <View style={styles.cardHeader}>
              <Ionicons name="megaphone-outline" size={18} color={COLORS.sky} />
              <Text style={styles.cardTitle}>Recent Notices</Text>
            </View>

            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color={COLORS.sky} />
              </View>
            ) : notices.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No notices yet</Text>
              </View>
            ) : (
              notices.map((notice, index) => (
                <TouchableOpacity
                  key={notice.notice_id || index}
                  style={styles.noticeItem}
                  activeOpacity={0.7}
                  onPress={() => {
                    // Navigate to view notice
                    if (notice.notice_id) {
                      navigation.navigate("ViewNotice", { noticeId: notice.notice_id });
                    }
                  }}
                >
                  <Text style={styles.noticeTitle}>{notice.title}</Text>
                  <Text style={styles.noticeMeta}>
                    {formatDate(notice.created_at)}
                    {notice.category && ` · ${notice.category}`}
                  </Text>
                  {index < notices.length - 1 && <View style={styles.divider} />}
                </TouchableOpacity>
              ))
            )}
          </View>

          {/* Upcoming Events */}
          <View style={[styles.card, styles.eventsCard]}>
            <View style={styles.cardHeader}>
              <Ionicons name="calendar-outline" size={18} color={COLORS.teal} />
              <Text style={styles.cardTitle}>Upcoming Events</Text>
            </View>

            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color={COLORS.sky} />
              </View>
            ) : events.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyText}>No upcoming events</Text>
              </View>
            ) : (
              events.map((event, index) => {
                const { day, month } = formatMonthDay(event.start_date);
                return (
                  <TouchableOpacity
                    key={event.event_id || index}
                    style={styles.eventItem}
                    activeOpacity={0.7}
                  >
                    <View style={styles.eventDateBox}>
                      <Text style={styles.eventDay}>{day}</Text>
                      <Text style={styles.eventMonth}>{month}</Text>
                    </View>
                    <View style={styles.eventContent}>
                      <Text style={styles.eventTitle}>{event.title}</Text>
                      <View style={styles.eventChip}>
                        <Text style={styles.eventChipText}>{event.event_type}</Text>
                      </View>
                    </View>
                    {index < events.length - 1 && <View style={styles.divider} />}
                  </TouchableOpacity>
                );
              })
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
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 40,
  },

  // ─── Welcome Banner ──────────────────────────────────────
  welcomeBanner: {
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 16,
    backgroundColor: COLORS.navy,
    backgroundGradient: "linear-gradient(135deg, #0C1A22, #1B3A50, #5BB8D4)",
  },
  welcomeContent: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  avatarContainer: {
    flexShrink: 0,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(245,216,0,0.4)",
  },
  avatarText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "700",
  },
  welcomeTextContainer: {
    flex: 1,
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#fff",
    lineHeight: 26,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 8,
  },
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    backgroundColor: "rgba(245,216,0,0.20)",
  },
  chipLight: {
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  chipText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#F5D800",
  },

  // ─── Warning ──────────────────────────────────────────────
  warningBanner: {
    flexDirection: "row",
    backgroundColor: "#FEFCE8",
    borderWidth: 1,
    borderColor: "#FDE68A",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    gap: 8,
    alignItems: "flex-start",
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    color: "#92400E",
    lineHeight: 18,
  },

  // ─── Grid ──────────────────────────────────────────────────
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
    marginBottom: 16,
    width: "100%",
  },
  noticesCard: {
    flex: 1,
  },
  eventsCard: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 8,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },

  // ─── Loading ──────────────────────────────────────────────
  loadingContainer: {
    paddingVertical: 24,
    alignItems: "center",
  },

  // ─── Empty State ──────────────────────────────────────────
  emptyState: {
    paddingVertical: 20,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },

  // ─── Notices ──────────────────────────────────────────────
  noticeItem: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  noticeTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.textPrimary,
    lineHeight: 20,
  },
  noticeMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: 16,
  },

  // ─── Events ──────────────────────────────────────────────
  eventItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  eventDateBox: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: "rgba(26,74,58,0.08)",
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
  },
  eventDay: {
    fontSize: 16,
    fontWeight: "800",
    color: COLORS.teal,
    lineHeight: 18,
  },
  eventMonth: {
    fontSize: 9,
    fontWeight: "700",
    color: COLORS.teal,
    textTransform: "uppercase",
  },
  eventContent: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  eventChip: {
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  eventChipText: {
    fontSize: 10,
    fontWeight: "600",
    color: COLORS.teal,
  },
});