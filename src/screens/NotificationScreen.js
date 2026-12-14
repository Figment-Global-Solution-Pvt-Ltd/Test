// screens/NotificationScreen.js
// Mobile port of the web notification system (DashboardLayout bell +
// StudentEditNotificationsPanel): list, mark-read on open, delete, and inline
// Approve/Reject for student edit requests / lab booking notifications.
// Foreground only — nothing runs in the background.
import React, { useState, useCallback, useContext, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  AppState,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { API_URL } from "@env";
import { AuthContext } from "../context/AuthContext";

// ─── Same role gating as the web dashboard notification bell ──
const NOTIFICATION_ROLES = [
  "ADMIN",
  "OFFICE_ADMIN",
  "STUDENT",
  "HEAD_MASTER",
  "HEAD_MINISTER",
  "VICE_PRINCIPAL",
  "SUPERVISOR",
  "TEACHER",
  "LAB_ASSISTANT",
];

const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

// "11 Sep, 09:42 PM" — manual formatting (Hermes Intl is unreliable here)
const formatTimestamp = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return "";
  const day = String(d.getDate()).padStart(2, "0");
  const month = MONTHS_SHORT[d.getMonth()];
  let hours = d.getHours();
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  const minutes = String(d.getMinutes()).padStart(2, "0");
  return `${day} ${month}, ${hours}:${minutes} ${ampm}`;
};

// ─── Link parsers (same regexes as the web panel) ────────────
const getStudentEditRequestId = (link) => {
  const match = (link || "").match(/\/student-edit-requests\/(\d+)/);
  return match ? match[1] : null;
};

const getLabBookingId = (link) => {
  const l = link || "";
  const match = l.match(/[?&]booking_id=(\d+)/) || l.match(/\/lab-bookings\/(\d+)/);
  return match ? match[1] : null;
};

// ─── Minimal port of web utils/apiError.js ───────────────────
const getApiErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  fallback;

export default function NotificationScreen({ navigation }) {
  const { userData, getToken, logout } = useContext(AuthContext);
  const role = NOTIFICATION_ROLES.includes(userData?.role) ? userData?.role : null;

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [editRequestStatuses, setEditRequestStatuses] = useState({});
  const [labBookingDetails, setLabBookingDetails] = useState({});
  const [busyIds, setBusyIds] = useState({}); // notification_id -> action in-flight
  const [feedback, setFeedback] = useState(null); // { type: "success" | "error", message }
  const feedbackTimerRef = useRef(null);

  const showFeedback = useCallback((type, message) => {
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    setFeedback({ type, message });
    feedbackTimerRef.current = setTimeout(() => setFeedback(null), 3000);
  }, []);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const getAuthHeaders = useCallback(async () => {
    let token = await getToken();
    if (!token) token = userData?.token;
    if (!token) return null;
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      Cookie: `token=${token}`,
    };
  }, [getToken, userData]);

  // ─── Resolve extra context for the two special types (web parity) ──
  const syncEditRequestStatuses = useCallback(async (items, headers) => {
    if (role !== "ADMIN") {
      setEditRequestStatuses({});
      return;
    }
    const ids = [...new Set(items.map((n) => getStudentEditRequestId(n?.link)).filter(Boolean))];
    if (!ids.length) {
      setEditRequestStatuses({});
      return;
    }
    const entries = await Promise.all(
      ids.map(async (id) => {
        try {
          const res = await fetch(`${API_URL}/students/edit-requests/${id}`, {
            headers,
            credentials: "include",
          });
          if (!res.ok) return [id, null];
          const data = await res.json();
          return [id, data?.status || null];
        } catch (e) {
          return [id, null];
        }
      })
    );
    setEditRequestStatuses(Object.fromEntries(entries.filter(([, s]) => Boolean(s))));
  }, [role]);

  const syncLabBookingDetails = useCallback(async (items, headers) => {
    if (role !== "LAB_ASSISTANT") {
      setLabBookingDetails({});
      return;
    }
    const ids = [...new Set(items.map((n) => getLabBookingId(n?.link)).filter(Boolean))];
    if (!ids.length) {
      setLabBookingDetails({});
      return;
    }
    const entries = await Promise.all(
      ids.map(async (id) => {
        try {
          const res = await fetch(`${API_URL}/lab/bookings?booking_id=${id}`, {
            headers,
            credentials: "include",
          });
          if (!res.ok) return [id, null];
          const data = await res.json();
          return [id, Array.isArray(data) && data.length ? data[0] : null];
        } catch (e) {
          return [id, null];
        }
      })
    );
    setLabBookingDetails(Object.fromEntries(entries.filter(([, b]) => Boolean(b))));
  }, [role]);

  // ─── Load list → sync details → mark all read (web bell parity) ──
  const loadNotifications = useCallback(
    async ({ isRefresh = false, silent = false } = {}) => {
      if (isRefresh) setRefreshing(true);
      else if (!silent) setLoading(true);
      setError(null);
      try {
        const headers = await getAuthHeaders();
        if (!headers) {
          await logout();
          return;
        }
        const res = await fetch(`${API_URL}/notifications`, {
          headers,
          credentials: "include",
        });
        if (res.status === 401 || res.status === 400) {
          await logout();
          return;
        }
        if (!res.ok) throw new Error("Failed to load notifications.");
        const data = await res.json();
        const list = Array.isArray(data) ? data : [];
        setNotifications(list);

        await Promise.all([
          syncEditRequestStatuses(list, headers),
          syncLabBookingDetails(list, headers),
        ]);

        // Opening the notifications screen marks everything as seen, so the
        // unread badge on the dashboard resets to zero.
        try {
          await fetch(`${API_URL}/notifications/mark-read`, {
            method: "PUT",
            headers,
            credentials: "include",
          });
        } catch (e) {
          // non-fatal — the badge refreshes from the server on the next poll
        }
      } catch (err) {
        setError(getApiErrorMessage(err, "Failed to load notifications."));
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [getAuthHeaders, logout, syncEditRequestStatuses, syncLabBookingDetails]
  );

  // Reload on focus (and when the app comes back to the foreground while open)
  useFocusEffect(
    useCallback(() => {
      loadNotifications();
    }, [loadNotifications])
  );

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") loadNotifications({ silent: true });
    });
    return () => {
      if (subscription?.remove) subscription.remove();
    };
  }, [loadNotifications]);

  // ─── Inline Approve / Reject (web panel parity) ──────────────
  const handleAction = useCallback(
    async (notification, action) => {
      const headers = await getAuthHeaders();
      if (!headers) {
        await logout();
        return;
      }
      const id = notification.notification_id;
      setBusyIds((prev) => ({ ...prev, [id]: true }));
      try {
        const bookingId = getLabBookingId(notification?.link);
        const requestId = getStudentEditRequestId(notification?.link);
        let endpoint = null;
        let body = null;
        let successMessage = "";
        const remark =
          action === "reject"
            ? "Rejected from notification panel."
            : "Approved from notification panel.";
        if (bookingId) {
          endpoint = `${API_URL}/lab/bookings/${bookingId}/review`;
          body = { decision: action === "approve" ? "APPROVED" : "REJECTED", reviewer_remark: remark };
          successMessage = action === "approve" ? "Lab booking approved." : "Lab booking rejected.";
        } else if (requestId) {
          endpoint = `${API_URL}/students/edit-requests/${requestId}/${action}`;
          body = { reviewer_remark: remark };
          successMessage = action === "approve" ? "Edit request approved." : "Edit request rejected.";
        } else {
          return;
        }

        const res = await fetch(endpoint, {
          method: "PUT",
          headers,
          credentials: "include",
          body: JSON.stringify(body),
        });
        if (res.status === 401 || res.status === 400) {
          await logout();
          return;
        }
        if (!res.ok) {
          let serverMessage = "";
          try {
            const errData = await res.json();
            serverMessage = errData?.message || errData?.error || "";
          } catch (e) {
            // response had no JSON body
          }
          throw new Error(serverMessage || `Failed to ${action}.`);
        }

        // Remove the handled notification from the list (like the web panel)
        setNotifications((prev) =>
          prev.filter((item) => item.notification_id !== id)
        );
        showFeedback("success", successMessage);
      } catch (err) {
        showFeedback("error", getApiErrorMessage(err, `Failed to ${action}.`));
      } finally {
        setBusyIds((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      }
    },
    [getAuthHeaders, logout, showFeedback]
  );

  const handleDelete = useCallback(
    async (notification) => {
      const headers = await getAuthHeaders();
      if (!headers) {
        await logout();
        return;
      }
      const id = notification.notification_id;
      setBusyIds((prev) => ({ ...prev, [id]: true }));
      try {
        const res = await fetch(`${API_URL}/notifications/${id}`, {
          method: "DELETE",
          headers,
          credentials: "include",
        });
        if (res.status === 401 || res.status === 400) {
          await logout();
          return;
        }
        if (!res.ok) throw new Error("Failed to delete notification.");
        setNotifications((prev) => prev.filter((n) => n.notification_id !== id));
        showFeedback("success", "Notification removed.");
      } catch (err) {
        showFeedback("error", getApiErrorMessage(err, "Failed to delete notification."));
      } finally {
        setBusyIds((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      }
    },
    [getAuthHeaders, logout, showFeedback]
  );

  const confirmDelete = useCallback(
    (notification) => {
      Alert.alert(
        "Delete Notification",
        `Remove "${notification?.title || "this notification"}" from your notifications? This only affects your view.`,
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Delete",
            style: "destructive",
            onPress: () => handleDelete(notification),
          },
        ]
      );
    },
    [handleDelete]
  );

  // ─── Notification card (web StudentEditNotificationsPanel parity) ──
  const renderItem = useCallback(
    ({ item }) => {
      const requestId = getStudentEditRequestId(item?.link);
      const bookingId = getLabBookingId(item?.link);
      const isEditRequest = Boolean(requestId);
      const isLabBooking = Boolean(bookingId);
      const requestStatus = isEditRequest ? editRequestStatuses[requestId] : null;
      const labBooking = isLabBooking ? labBookingDetails[bookingId] : null;
      const labStatus = String(labBooking?.status || "PENDING").toUpperCase();
      const showEditActions = isEditRequest && role === "ADMIN" && requestStatus === "PENDING";
      const showLabActions = isLabBooking && role === "LAB_ASSISTANT" && labStatus === "PENDING";
      const isBusy = Boolean(busyIds[item.notification_id]);

      return (
        <View style={styles.notifCard}>
          <View style={styles.notifRow}>
            <View style={item.is_read ? styles.readDot : styles.unreadDot} />
            <View style={styles.notifBody}>
              <Text style={styles.notifTitle} numberOfLines={2}>
                {item.title}
              </Text>
              {item.body ? (
                <Text style={styles.notifBodyText}>{item.body}</Text>
              ) : null}

              {isLabBooking && labBooking ? (
                <View style={styles.labBox}>
                  <Text style={styles.labBoxTitle}>Requested Equipment</Text>
                  <View style={styles.chipRow}>
                    {(labBooking.equipment_items || []).map((eq) => (
                      <View key={String(eq.equipment_id)} style={styles.chip}>
                        <Text style={styles.chipText}>
                          {eq.item_name} x {eq.requested_quantity}
                        </Text>
                      </View>
                    ))}
                  </View>
                  <Text style={styles.labBoxMeta}>
                    {labBooking.lab_name} · {labBooking.booking_date} ·{" "}
                    {String(labBooking.start_time || "").slice(0, 5)}-
                    {String(labBooking.end_time || "").slice(0, 5)}
                  </Text>
                </View>
              ) : null}

              <Text style={styles.notifTime}>{formatTimestamp(item.created_at)}</Text>

              {showEditActions || showLabActions ? (
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.approveBtn]}
                    disabled={isBusy}
                    onPress={() => handleAction(item, "approve")}
                  >
                    {isBusy ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <Text style={styles.approveText}>Approve</Text>
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.rejectBtn]}
                    disabled={isBusy}
                    onPress={() => handleAction(item, "reject")}
                  >
                    <Text style={styles.rejectText}>Reject</Text>
                  </TouchableOpacity>
                </View>
              ) : null}

              {isEditRequest && role === "ADMIN" && requestStatus && requestStatus !== "PENDING" ? (
                <Text style={styles.statusNote}>
                  Request already {String(requestStatus).toLowerCase()}.
                </Text>
              ) : null}
              {isLabBooking && role === "LAB_ASSISTANT" && labStatus !== "PENDING" ? (
                <Text style={styles.statusNote}>
                  Booking already {labStatus.toLowerCase()}.
                </Text>
              ) : null}
            </View>

            <TouchableOpacity
              style={styles.deleteBtn}
              disabled={isBusy}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              onPress={() => confirmDelete(item)}
            >
              <Ionicons name="trash-outline" size={17} color="#94a3b8" />
            </TouchableOpacity>
          </View>
        </View>
      );
    },
    [role, editRequestStatuses, labBookingDetails, busyIds, handleAction, confirmDelete]
  );

  const renderEmpty = () => (
    <View style={styles.emptyWrap}>
      <Ionicons name="notifications-off-outline" size={44} color="#cbd5e1" />
      <Text style={styles.emptyTitle}>No notifications</Text>
      <Text style={styles.emptySub}>You're all caught up.</Text>
    </View>
  );

  const renderError = () => (
    <View style={styles.emptyWrap}>
      <Ionicons name="cloud-offline-outline" size={44} color="#f87171" />
      <Text style={styles.emptyTitle}>Couldn't load notifications</Text>
      <Text style={styles.emptySub}>{error}</Text>
      <TouchableOpacity style={styles.retryBtn} onPress={() => loadNotifications()}>
        <Text style={styles.retryText}>Try Again</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="chevron-back" size={26} color="#0C1A22" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Notifications</Text>
          <Text style={styles.headerSub}>
            {notifications.length > 0
              ? `${notifications.length} notification${notifications.length > 1 ? "s" : ""}`
              : "Stay updated"}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.refreshBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          disabled={refreshing}
          onPress={() => loadNotifications({ isRefresh: true })}
        >
          <Ionicons name="refresh" size={20} color="#355070" />
        </TouchableOpacity>
      </View>

      {feedback ? (
        <View
          style={[
            styles.feedbackStrip,
            feedback.type === "error" ? styles.feedbackError : styles.feedbackSuccess,
          ]}
        >
          <Text style={styles.feedbackText}>{feedback.message}</Text>
        </View>
      ) : null}

      {loading && notifications.length === 0 && !error ? (
        <View style={styles.centerWrap}>
          <ActivityIndicator size="large" color="#C0381A" />
          <Text style={styles.loadingText}>Loading notifications...</Text>
        </View>
      ) : error && notifications.length === 0 ? (
        renderError()
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => String(item.notification_id)}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadNotifications({ isRefresh: true })}
              tintColor="#C0381A"
              colors={["#C0381A"]}
            />
          }
          ListEmptyComponent={renderEmpty}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f7fb",
  },

  // ─── Header ──────────────────────────────────────────────
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eef1f5",
  },
  backBtn: {
    padding: 4,
    marginRight: 6,
  },
  headerCenter: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0C1A22",
  },
  headerSub: {
    fontSize: 11,
    color: "#6b7280",
    marginTop: 1,
  },
  refreshBtn: {
    padding: 6,
  },

  // ─── Feedback strip (toast-like, auto-hides) ──────────────
  feedbackStrip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  feedbackSuccess: {
    backgroundColor: "#E7F5EE",
    borderLeftWidth: 4,
    borderLeftColor: "#0F7A43",
  },
  feedbackError: {
    backgroundColor: "#FDECEA",
    borderLeftWidth: 4,
    borderLeftColor: "#C0381A",
  },
  feedbackText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: "#0C1A22",
  },

  // ─── List states ──────────────────────────────────────────
  centerWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    color: "#6b7280",
    fontSize: 13,
  },
  listContent: {
    padding: 14,
    paddingBottom: 40,
    flexGrow: 1,
  },
  emptyWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 30,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#334155",
    marginTop: 12,
  },
  emptySub: {
    fontSize: 12.5,
    color: "#94a3b8",
    marginTop: 4,
    textAlign: "center",
  },
  retryBtn: {
    marginTop: 16,
    backgroundColor: "#0C1A22",
    paddingVertical: 9,
    paddingHorizontal: 22,
    borderRadius: 10,
  },
  retryText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
  },

  // ─── Notification card ────────────────────────────────────
  notifCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 13,
    marginBottom: 10,
    shadowColor: "#0C1A22",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  notifRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#C0381A",
    marginTop: 5,
    marginRight: 8,
  },
  readDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "transparent",
    marginTop: 5,
    marginRight: 8,
  },
  notifBody: {
    flex: 1,
    minWidth: 0,
  },
  notifTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0C1A22",
    lineHeight: 19,
  },
  notifBodyText: {
    fontSize: 12.5,
    color: "#475569",
    marginTop: 3,
    lineHeight: 18,
  },
  notifTime: {
    fontSize: 11,
    color: "#94a3b8",
    marginTop: 6,
  },

  // ─── Lab booking detail box ───────────────────────────────
  labBox: {
    marginTop: 8,
    padding: 9,
    borderRadius: 10,
    backgroundColor: "rgba(12,26,34,0.04)",
    borderWidth: 1,
    borderColor: "rgba(12,26,34,0.08)",
  },
  labBoxTitle: {
    fontSize: 11.5,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 6,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
  },
  chip: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: "#fff",
    alignSelf: "flex-start",
  },
  chipText: {
    fontSize: 10.5,
    color: "#334155",
  },
  labBoxMeta: {
    fontSize: 11,
    color: "#64748b",
    marginTop: 7,
  },

  // ─── Inline Approve / Reject ──────────────────────────────
  actionRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
  },
  actionBtn: {
    minHeight: 32,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  approveBtn: {
    backgroundColor: "#0F7A43",
  },
  rejectBtn: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#C0381A",
  },
  approveText: {
    color: "#fff",
    fontSize: 12.5,
    fontWeight: "700",
  },
  rejectText: {
    color: "#C0381A",
    fontSize: 12.5,
    fontWeight: "700",
  },
  statusNote: {
    fontSize: 11.5,
    color: "#5b7083",
    marginTop: 8,
  },
  deleteBtn: {
    padding: 4,
    marginLeft: 6,
  },
});