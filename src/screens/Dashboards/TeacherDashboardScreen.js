// import React from 'react';
// import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
// import { Ionicons } from '@expo/vector-icons';
// import { useNavigation } from '@react-navigation/native';

// const TeacherDashboardScreen = () => {
//   const navigation = useNavigation();

//   return (
//     <View style={styles.container}>
//       {/* ─── Header with Menu Button ─── */}
//       <View style={styles.header}>
//         <TouchableOpacity
//           onPress={() => navigation.openDrawer()}
//           style={styles.menuButton}
//         >
//           <Ionicons name="menu" size={28} color="#0C1A22" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Teacher Dashboard</Text>
//       </View>

//       {/* ─── Content ─── */}
//       <View style={styles.content}>
//         <Text style={styles.welcomeText}>Welcome, Teacher!</Text>
//         <Text style={styles.subText}>This is your dashboard.</Text>
//       </View>
//     </View>
//   );
// };

// export default TeacherDashboardScreen;

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#f4f7fb',
//   },
//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     backgroundColor: '#fff',
//     borderBottomWidth: 1,
//     borderBottomColor: '#E2E8F0',
//   },
//   menuButton: {
//     marginRight: 12,
//     padding: 4,
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: '700',
//     color: '#0C1A22',
//   },
//   content: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//     paddingHorizontal: 20,
//   },
//   welcomeText: {
//     fontSize: 24,
//     fontWeight: '700',
//     color: '#0C1A22',
//     marginBottom: 8,
//   },
//   subText: {
//     fontSize: 16,
//     color: '#64748B',
//   },
// });

// ================


// screens/Dashboards/TeacherDashboardScreen.js

import React, { useState, useEffect, useCallback, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  FlatList,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";
import { useNavigation } from "@react-navigation/native";

const { width } = Dimensions.get("window");

// ─── Design Tokens ──────────────────────────────────────────
const COLORS = {
  navy: "#0B1E2D",
  navyMid: "#1C3A52",
  navyLight: "#2A5170",
  sky: "#38B2D8",
  skyMid: "#6ECAE4",
  skyPale: "#EAF7FC",
  skyGhost: "#F4FBFD",
  gold: "#F5C842",
  goldDeep: "#C49A10",
  goldPale: "#FEFAEB",
  sage: "#1F7A5C",
  sagePale: "#E8F7F3",
  red: "#C73D1E",
  redPale: "#FEF0EC",
  border: "#D8EEF5",
  muted: "#6A8FA8",
  surface: "#FFFFFF",
  bg: "#F6FAFB",
};

// ─── Helper Functions ──────────────────────────────────────
const getPriorityMeta = (priority) => {
  if (priority === "High") {
    return { bg: COLORS.redPale, color: COLORS.red, icon: "megaphone-outline" };
  } else if (priority === "Medium") {
    return { bg: COLORS.goldPale, color: COLORS.goldDeep, icon: "calendar-outline" };
  }
  return { bg: COLORS.skyPale, color: COLORS.sky, icon: "calendar-outline" };
};

const getInitials = (name) => {
  if (!name) return "?";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  return parts[0][0].toUpperCase();
};

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

const getTodayDate = () => {
  return new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
};

// ─── Components ─────────────────────────────────────────────

const StatPill = ({ icon, value, label, accent }) => (
  <View style={[styles.statPill, { borderColor: COLORS.border }]}>
    <View style={[styles.statIcon, { backgroundColor: `${accent}18` }]}>
      <Ionicons name={icon} size={20} color={accent} />
    </View>
    <View style={styles.statText}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  </View>
);

const SectionHeader = ({ icon, title, action }) => (
  <View style={styles.sectionHeader}>
    <View style={styles.sectionHeaderLeft}>
      <Ionicons name={icon} size={20} color={COLORS.sky} />
      <Text style={styles.sectionTitle}>{title}</Text>
    </View>
    {action}
  </View>
);

const Panel = ({ children }) => (
  <View style={styles.panel}>{children}</View>
);

// ─── Main Component ────────────────────────────────────────

export default function TeacherDashboardScreen() {
  const navigation = useNavigation();
  const { userData } = useContext(AuthContext);
  const userId = userData?.user_id || userData?.userId;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    assignedClasses: 0,
    periodsToday: 0,
    attendanceMarked: 0,
    classStats: { present: 0, absent: 0 },
    isClassTeacher: false,
  });
  const [todaySchedule, setTodaySchedule] = useState([]);
  const [classTeachers, setClassTeachers] = useState([]);
  const [notices, setNotices] = useState([]);
  const [substitutions, setSubstitutions] = useState([]);

  const fetchDashboardData = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const baseUrl = `${API_URL}`;
      const [statsRes, scheduleRes, teachersRes, noticesRes, subsRes] = await Promise.all([
        fetch(`${baseUrl}/teachers/${userId}/dashboard-stats`),
        fetch(`${baseUrl}/teachers/${userId}/today-schedule`),
        fetch(`${baseUrl}/teachers/${userId}/class-subject-teachers`),
        fetch(`${baseUrl}/teachers/${userId}/notices`),
        fetch(`${baseUrl}/substitutions/teacher-dashboard`).catch(() => ({ ok: false })),
      ]);

      const statsData = statsRes.ok ? await statsRes.json() : {};
      const scheduleData = scheduleRes.ok ? await scheduleRes.json() : [];
      const teachersData = teachersRes.ok ? await teachersRes.json() : [];
      const noticesData = noticesRes.ok ? await noticesRes.json() : [];
      let subsData = [];
      if (subsRes.ok) {
        subsData = await subsRes.json();
      }

      setStats(statsData);
      setTodaySchedule(Array.isArray(scheduleData) ? scheduleData : []);
      setClassTeachers(Array.isArray(teachersData) ? teachersData : []);
      setNotices(Array.isArray(noticesData) ? noticesData : []);
      setSubstitutions(Array.isArray(subsData) ? subsData : []);
    } catch (error) {
      console.error("Dashboard fetch error:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  const isClassTeacher = stats.isClassTeacher || userData?.class_teacher_class_id;

  const greeting = getGreeting();
  const todayDate = getTodayDate();
  const firstName = userData?.full_name?.split(" ")[0] || "Assistant Teacher";

  // ─── Render Schedule Item ────────────────────────────────
  const renderScheduleItem = ({ item, index }) => (
    <View style={styles.scheduleItem}>
      <View style={[styles.periodBadge, index === 0 && styles.periodBadgeFirst]}>
        <Text style={[styles.periodBadgeLabel, index === 0 && { color: "#fff" }]}>P</Text>
        <Text style={[styles.periodBadgeNumber, index === 0 && { color: "#fff" }]}>
          {item.period_number}
        </Text>
      </View>
      <View style={styles.scheduleContent}>
        <Text style={styles.schedulePrimary}>
          {item.class_name}
          <Text style={styles.scheduleSeparator}> · </Text>
          {item.subject_name}
        </Text>
        <View style={styles.scheduleMeta}>
          <View style={styles.scheduleTime}>
            <Ionicons name="time-outline" size={13} color={COLORS.muted} />
            <Text style={styles.scheduleTimeText}>
              {item.start_time?.slice(0, 5)} – {item.end_time?.slice(0, 5)}
            </Text>
          </View>
          {item.section_name && (
            <View style={styles.sectionChip}>
              <Text style={styles.sectionChipText}>{item.section_name}</Text>
            </View>
          )}
          {index === 0 && (
            <View style={styles.upNextChip}>
              <Text style={styles.upNextChipText}>Up next</Text>
            </View>
          )}
        </View>
      </View>
    </View>
  );

  // ─── Render Notice Item ──────────────────────────────────
  const renderNoticeItem = ({ item, index }) => {
    const meta = getPriorityMeta(item.priority);
    return (
      <View style={styles.noticeItem}>
        <View style={[styles.noticeIcon, { backgroundColor: meta.bg }]}>
          <Ionicons name={meta.icon} size={18} color={meta.color} />
        </View>
        <View style={styles.noticeContent}>
          <View style={styles.noticeHeader}>
            <Text style={styles.noticeTitle}>{item.title}</Text>
            {item.priority === "High" && <View style={styles.highPriorityDot} />}
          </View>
          <Text style={styles.noticeBody} numberOfLines={2}>
            {item.content?.length > 100 ? item.content.slice(0, 100) + "…" : item.content}
          </Text>
          <View style={styles.noticeFooter}>
            <View style={styles.noticeChip}>
              <Text style={styles.noticeChipText}>{item.category || "General"}</Text>
            </View>
            <Text style={styles.noticeDate}>
              {new Date(item.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  // ─── Render Class Teacher Item ────────────────────────────
  const renderClassTeacherItem = ({ item, index }) => {
    const initials = getInitials(item.full_name);
    const hue = (item.full_name?.charCodeAt(0) || 0) % 360;
    return (
      <View style={styles.teacherItem}>
        <View style={[styles.teacherAvatar, { backgroundColor: `hsl(${hue}, 55%, 88%)` }]}>
          <Text style={[styles.teacherAvatarText, { color: `hsl(${hue}, 55%, 30%)` }]}>
            {initials}
          </Text>
        </View>
        <View style={styles.teacherInfo}>
          <Text style={styles.teacherName}>{item.full_name}</Text>
          <View style={styles.teacherSubjectChip}>
            <Text style={styles.teacherSubjectText}>{item.subject_name}</Text>
          </View>
        </View>
        {item.phone_number && (
          <Text style={styles.teacherPhone}>{item.phone_number}</Text>
        )}
      </View>
    );
  };

  // ─── Loading State ──────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.sky} />
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </View>
    );
  }

  // ─── Main Render ──────────────────────────────────────────

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Header with Menu ──────────────────────────────────── */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.openDrawer()}
            style={styles.menuButton}
          >
            <Ionicons name="menu" size={28} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.greeting}>{greeting}</Text>
            <Text style={styles.userName}>{firstName}</Text>
            <Text style={styles.todayDate}>{todayDate}</Text>
          </View>
          {isClassTeacher && (
            <View style={styles.attendanceBox}>
              <Text style={styles.attendanceLabel}>ATTENDANCE TODAY</Text>
              <View style={styles.attendanceStats}>
                <View style={styles.attendanceStat}>
                  <Text style={styles.attendancePresent}>
                    {stats.classStats?.present || 0}
                  </Text>
                  <Text style={styles.attendanceStatLabel}>Present</Text>
                </View>
                <View style={styles.attendanceDivider} />
                <View style={styles.attendanceStat}>
                  <Text style={styles.attendanceAbsent}>
                    {stats.classStats?.absent || 0}
                  </Text>
                  <Text style={styles.attendanceStatLabel}>Absent</Text>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* ─── Stats Pills ────────────────────────────────────── */}
        {isClassTeacher && (
          <View style={styles.statsRow}>
            <StatPill
              icon="school-outline"
              value={stats.assignedClasses}
              label="Assigned classes today"
              accent={COLORS.sky}
            />
            <StatPill
              icon="calendar-outline"
              value={stats.periodsToday}
              label="Periods today"
              accent={COLORS.gold}
            />
          </View>
        )}

        {/* ─── Schedule Panel ──────────────────────────────────── */}
        <Panel>
          <SectionHeader
            icon="time-outline"
            title="Today's Schedule"
            action={
              <TouchableOpacity
                onPress={() => navigation.navigate("MyTimetableScreen")}
                style={styles.viewAllButton}
              >
                <Text style={styles.viewAllText}>Full timetable</Text>
                <Ionicons name="arrow-forward" size={14} color={COLORS.sky} />
              </TouchableOpacity>
            }
          />
          {todaySchedule.length > 0 ? (
            <FlatList
              data={todaySchedule}
              keyExtractor={(item, index) => `${item.period_number}-${index}`}
              renderItem={renderScheduleItem}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={styles.divider} />}
            />
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="calendar-outline" size={40} color={COLORS.border} />
              <Text style={styles.emptyStateText}>No periods scheduled for today.</Text>
            </View>
          )}
        </Panel>

        {/* ─── Substitutions ──────────────────────────────────── */}
        {substitutions.length > 0 && (
          <Panel>
            <SectionHeader icon="person-add-outline" title="My Substitutions Today" />
            {substitutions.map((sub, index) => (
              <View key={index} style={styles.substitutionItem}>
                <View style={styles.substitutionBadge}>
                  <Text style={styles.substitutionBadgeLabel}>P</Text>
                  <Text style={styles.substitutionBadgeNumber}>{sub.slot_order}</Text>
                </View>
                <View style={styles.substitutionContent}>
                  <Text style={styles.substitutionPrimary}>
                    {sub.class_name} {sub.section_name ? `(${sub.section_name})` : ""}
                    <Text style={styles.scheduleSeparator}> · </Text>
                    {sub.subject_name}
                  </Text>
                  <View style={styles.substitutionMeta}>
                    <View style={styles.scheduleTime}>
                      <Ionicons name="time-outline" size={13} color={COLORS.muted} />
                      <Text style={styles.scheduleTimeText}>
                        {sub.start_time?.slice(0, 5)} – {sub.end_time?.slice(0, 5)}
                      </Text>
                    </View>
                    <View style={styles.coverChip}>
                      <Text style={styles.coverChipText}>
                        Covering for {sub.absent_teacher_name}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </Panel>
        )}

        {/* ─── Notices Panel ──────────────────────────────────── */}
        <Panel>
          <SectionHeader icon="megaphone-outline" title="Announcements" />
          {notices.length > 0 ? (
            <FlatList
              data={notices}
              keyExtractor={(item) => String(item.notice_id)}
              renderItem={renderNoticeItem}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={styles.divider} />}
            />
          ) : (
            <View style={styles.emptyState}>
              <Ionicons name="megaphone-outline" size={40} color={COLORS.border} />
              <Text style={styles.emptyStateText}>No announcements right now.</Text>
            </View>
          )}
        </Panel>

        {/* ─── Class Subject Assistant Teachers ──────────────── */}
        {isClassTeacher && (
          <Panel>
            <SectionHeader icon="people-outline" title="Class Subject Assistant Teachers" />
            {classTeachers.length > 0 ? (
              <FlatList
                data={classTeachers}
                keyExtractor={(item, index) => `${item.user_id || index}`}
                renderItem={renderClassTeacherItem}
                scrollEnabled={false}
                ItemSeparatorComponent={() => <View style={styles.divider} />}
              />
            ) : (
              <View style={styles.emptyState}>
                <Ionicons name="people-outline" size={40} color={COLORS.border} />
                <Text style={styles.emptyStateText}>No subject Assistant Teachers assigned.</Text>
              </View>
            )}
          </Panel>
        )}

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    color: COLORS.muted,
    fontSize: 14,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 40,
  },

  // ── Header ──────────────────────────────────────────────
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.navy,
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginBottom: 16,
    position: "relative",
    overflow: "hidden",
  },
  menuButton: {
    marginRight: 12,
    padding: 4,
  },
  headerText: {
    flex: 1,
  },
  greeting: {
    color: COLORS.skyMid,
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  userName: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
    fontFamily: "serif",
    lineHeight: 28,
  },
  todayDate: {
    color: COLORS.skyMid,
    fontSize: 13,
    fontWeight: "500",
    marginTop: 4,
  },
  attendanceBox: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginLeft: 8,
    minWidth: 100,
  },
  attendanceLabel: {
    color: COLORS.skyMid,
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  attendanceStats: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  attendanceStat: {
    alignItems: "center",
  },
  attendancePresent: {
    color: "#6EE7B7",
    fontSize: 20,
    fontWeight: "800",
  },
  attendanceAbsent: {
    color: "#FCA5A5",
    fontSize: 20,
    fontWeight: "800",
  },
  attendanceStatLabel: {
    color: "rgba(255,255,255,0.45)",
    fontSize: 10,
    fontWeight: "600",
  },
  attendanceDivider: {
    width: 1,
    height: 24,
    backgroundColor: "rgba(255,255,255,0.1)",
    marginHorizontal: 12,
  },

  // ── Stat Pills ──────────────────────────────────────────
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 16,
  },
  statPill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 14,
    gap: 10,
  },
  statIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  statText: {
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.navy,
    lineHeight: 24,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.muted,
    fontWeight: "500",
  },

  // ── Panel ───────────────────────────────────────────────
  panel: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
    overflow: "hidden",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  sectionHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.navy,
  },
  viewAllButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  viewAllText: {
    color: COLORS.sky,
    fontSize: 13,
    fontWeight: "600",
    marginRight: 4,
  },

  // ── Schedule ────────────────────────────────────────────
  scheduleItem: {
    flexDirection: "row",
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  periodBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: `${COLORS.sky}14`,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  periodBadgeFirst: {
    backgroundColor: COLORS.navy,
  },
  periodBadgeLabel: {
    fontSize: 9,
    fontWeight: "700",
    color: COLORS.navy,
    opacity: 0.6,
    lineHeight: 12,
  },
  periodBadgeNumber: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.navy,
    lineHeight: 22,
  },
  scheduleContent: {
    flex: 1,
  },
  schedulePrimary: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.navy,
  },
  scheduleSeparator: {
    fontWeight: "400",
    color: COLORS.border,
  },
  scheduleMeta: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: 4,
    gap: 8,
  },
  scheduleTime: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  scheduleTimeText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.muted,
  },
  sectionChip: {
    backgroundColor: COLORS.skyPale,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  sectionChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.sky,
  },
  upNextChip: {
    backgroundColor: `${COLORS.gold}22`,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  upNextChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.goldDeep,
  },

  // ── Substitutions ──────────────────────────────────────
  substitutionItem: {
    flexDirection: "row",
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  substitutionBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: `${COLORS.goldDeep}14`,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  substitutionBadgeLabel: {
    fontSize: 9,
    fontWeight: "700",
    color: COLORS.goldDeep,
    opacity: 0.6,
    lineHeight: 12,
  },
  substitutionBadgeNumber: {
    fontSize: 18,
    fontWeight: "800",
    color: COLORS.goldDeep,
    lineHeight: 22,
  },
  substitutionContent: {
    flex: 1,
  },
  substitutionPrimary: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.navy,
  },
  substitutionMeta: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: 4,
    gap: 8,
  },
  coverChip: {
    backgroundColor: COLORS.skyPale,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  coverChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.sky,
  },

  // ── Notices ─────────────────────────────────────────────
  noticeItem: {
    flexDirection: "row",
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "flex-start",
  },
  noticeIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    marginTop: 2,
  },
  noticeContent: {
    flex: 1,
  },
  noticeHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  noticeTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.navy,
  },
  highPriorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.red,
  },
  noticeBody: {
    fontSize: 13,
    color: COLORS.muted,
    lineHeight: 20,
    marginTop: 2,
  },
  noticeFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 6,
  },
  noticeChip: {
    backgroundColor: COLORS.skyPale,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  noticeChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.sky,
  },
  noticeDate: {
    fontSize: 11,
    color: "#AABFCE",
    fontWeight: "500",
  },

  // ── Class Teachers ──────────────────────────────────────
  teacherItem: {
    flexDirection: "row",
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: "center",
  },
  teacherAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    borderWidth: 2,
    borderColor: "transparent",
  },
  teacherAvatarText: {
    fontSize: 13,
    fontWeight: "700",
  },
  teacherInfo: {
    flex: 1,
  },
  teacherName: {
    fontSize: 14,
    fontWeight: "700",
    color: COLORS.navy,
  },
  teacherSubjectChip: {
    backgroundColor: COLORS.skyPale,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: "flex-start",
    marginTop: 2,
  },
  teacherSubjectText: {
    fontSize: 11,
    fontWeight: "700",
    color: COLORS.sky,
  },
  teacherPhone: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.muted,
    backgroundColor: COLORS.bg,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },

  // ── Dividers ────────────────────────────────────────────
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginHorizontal: 16,
  },

  // ── Empty State ─────────────────────────────────────────
  emptyState: {
    paddingVertical: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyStateText: {
    fontSize: 14,
    color: COLORS.muted,
    fontWeight: "500",
    marginTop: 8,
  },
});

