

// ====================this is the fixed screen ========



// screens/CalendarScreen.js
import React, { useState, useEffect, useCallback, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator,
  Dimensions,
  RefreshControl,
  SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

// ─── Constants ──────────────────────────────────────────────
const EVENT_TYPE_COLORS = {
  Holiday: { main: "#C0381A", bg: "rgba(192,56,26,0.12)", dot: "#C0381A" },
  Exam: { main: "#C9A800", bg: "rgba(201,168,0,0.12)", dot: "#C9A800" },
  Vacation: { main: "#1A4A3A", bg: "rgba(26,74,58,0.10)", dot: "#1A4A3A" },
  "Report Showing": { main: "#D97706", bg: "rgba(217,119,6,0.12)", dot: "#D97706" },
  Event: { main: "#5BB8D4", bg: "rgba(91,184,212,0.12)", dot: "#5BB8D4" },
  Notice: { main: "#7C3AED", bg: "rgba(124,58,237,0.10)", dot: "#7C3AED" },
  Other: { main: "#5A7A96", bg: "rgba(90,122,150,0.10)", dot: "#5A7A96" },
};

const EVENT_TYPES = ["Holiday", "Exam", "Vacation", "Report Showing", "Event", "Notice", "Other"];

// ─── Helpers ──────────────────────────────────────────────
const getMonthDays = (year, month) => {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startDayOfWeek = firstDay.getDay();
  const daysInMonth = lastDay.getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();
  const days = [];

  for (let i = startDayOfWeek - 1; i >= 0; i--) {
    days.push({
      day: prevMonthDays - i,
      isCurrentMonth: false,
      date: new Date(year, month - 1, prevMonthDays - i),
    });
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push({ day: i, isCurrentMonth: true, date: new Date(year, month, i) });
  }
  const remaining = 42 - days.length;
  for (let i = 1; i <= remaining; i++) {
    days.push({ day: i, isCurrentMonth: false, date: new Date(year, month + 1, i) });
  }
  return days;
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

const isToday = (date) => {
  const today = new Date();
  return (
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate()
  );
};

const formatDateForInput = (date) => {
  if (!date) return "";
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getEventsForDate = (events, date) => {
  return events.filter((e) => {
    const start = new Date(e.start_date);
    const end = new Date(e.end_date);
    const compareDate = new Date(date);
    compareDate.setHours(0, 0, 0, 0);
    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);
    return compareDate >= start && compareDate <= end;
  });
};

// ─── Main Component ──────────────────────────────────────
export default function CalendarScreen({ navigation, route }) {
  const { userData } = useContext(AuthContext);
  const schoolId = route.params?.schoolId || userData?.school_id || 1;

  const userRole = userData?.role || "ADMIN";
  const isAdmin = ["ADMIN", "CLERK", "OFFICE_ADMIN", "HEAD_MASTER"].includes(userRole);

  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [dayEvents, setDayEvents] = useState([]);
  const [editingEventId, setEditingEventId] = useState(null);

  // Event form
  const [form, setForm] = useState({
    title: "",
    description: "",
    event_type: "Holiday",
    start_date: "",
    end_date: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Date pickers
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  // Delete modal
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);

  // ─── Fetch Events ──────────────────────────────────────
  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const url = `${API_URL}/events${schoolId ? `?school_id=${schoolId}` : ""}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch");
      const data = await response.json();
      setEvents(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("Error", "Failed to load events.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [schoolId]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchEvents();
  };

  // ─── Calendar Data ──────────────────────────────────────
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const monthName = currentDate.toLocaleString("default", { month: "long" });
  const days = getMonthDays(year, month);

  const goToPrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  // ─── Date Press ──────────────────────────────────────────
  const handleDatePress = (dayObj) => {
    const date = dayObj.date;
    setSelectedDate(date);
    const dayEventsList = getEventsForDate(events, date);
    setDayEvents(dayEventsList);

    // Reset form (for admin)
    if (isAdmin) {
      setEditingEventId(null);
      setForm({
        title: "",
        description: "",
        event_type: "Holiday",
        start_date: formatDateForInput(date),
        end_date: formatDateForInput(date),
      });
      setFormErrors({});
    }
    setModalVisible(true);
  };

  // ─── Event Press (Edit) ──────────────────────────────────
  const handleEditEvent = (event) => {
    if (!isAdmin) return;
    setEditingEventId(event.event_id);
    setForm({
      title: event.title || "",
      description: event.description || "",
      event_type: event.event_type || "Holiday",
      start_date: formatDateForInput(event.start_date),
      end_date: formatDateForInput(event.end_date),
    });
    setFormErrors({});
  };

  // ─── Save Event ──────────────────────────────────────────
  const handleSaveEvent = async () => {
    const errors = {};
    if (!form.title.trim()) errors.title = "Title is required";
    if (!form.start_date) errors.start_date = "Start date is required";
    if (!form.end_date) errors.end_date = "End date is required";
    if (form.start_date && form.end_date && new Date(form.end_date) < new Date(form.start_date)) {
      errors.end_date = "End date cannot be before start date";
    }
    if (Object.keys(errors).length) {
      setFormErrors(errors);
      Alert.alert("Validation", Object.values(errors)[0]);
      return;
    }
    setFormErrors({});
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        school_id: parseInt(schoolId),
        target_schools: [parseInt(schoolId)],
        target_classes: [],
      };
      const url = editingEventId
        ? `${API_URL}/events/${editingEventId}`
        : `${API_URL}/events`;
      const method = editingEventId ? "PUT" : "POST";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Save failed");
      Alert.alert("Success", editingEventId ? "Event updated." : "Event created.");
      setModalVisible(false);
      fetchEvents();
    } catch (error) {
      Alert.alert("Error", "Failed to save event.");
    } finally {
      setSubmitting(false);
    }
  };

  // ─── Delete Event ──────────────────────────────────────────
  const handleDeleteEvent = async () => {
    if (!editingEventId) return;
    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/events/${editingEventId}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Delete failed");
      Alert.alert("Success", "Event deleted.");
      setDeleteModalVisible(false);
      setModalVisible(false);
      fetchEvents();
    } catch (error) {
      Alert.alert("Error", "Failed to delete event.");
    } finally {
      setSubmitting(false);
    }
  };

  // ─── Render ──────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Header with Back Button ─────────────────────────── */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#0C1A22" />
          </TouchableOpacity>
          <View style={styles.headerText}>
            <Text style={styles.mainTitle}>School Calendar</Text>
            <Text style={styles.mainSub}>Manage holidays, exams, vacations, and other school events.</Text>
          </View>
        </View>

        {/* ─── Calendar Card ────────────────────────────────────────── */}
        <View style={styles.calendarCard}>
          {/* ─── Month Navigator ────────────────────────────────── */}
          <View style={styles.navigator}>
            <View style={styles.navLeft}>
              <Text style={styles.monthYear}>{monthName} {year}</Text>
              <Text style={styles.monthSub}>School Calendar & Upcoming Events</Text>
            </View>
            <View style={styles.navRight}>
              <TouchableOpacity onPress={goToPrevMonth} style={styles.navButton}>
                <Ionicons name="chevron-back" size={20} color="#64748B" />
              </TouchableOpacity>
              <TouchableOpacity onPress={goToNextMonth} style={styles.navButton}>
                <Ionicons name="chevron-forward" size={20} color="#64748B" />
              </TouchableOpacity>
            </View>
          </View>

          {/* ─── Day Names ──────────────────────────────────────── */}
          <View style={styles.dayNamesRow}>
            <Text style={styles.dayName}>SUN</Text>
            <Text style={styles.dayName}>MON</Text>
            <Text style={styles.dayName}>TUE</Text>
            <Text style={styles.dayName}>WED</Text>
            <Text style={styles.dayName}>THU</Text>
            <Text style={styles.dayName}>FRI</Text>
            <Text style={styles.dayName}>SAT</Text>
          </View>

          {/* ─── Calendar Grid ──────────────────────────────────── */}
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#5BB8D4" />
            </View>
          ) : (
            <View style={styles.grid}>
              {days.map((dayObj, index) => {
                const date = dayObj.date;
                const dayEventsList = getEventsForDate(events, date);
                const isTodayDate = isToday(date);
                const isCurrentMonth = dayObj.isCurrentMonth;

                // Determine event title to display
                let eventDisplay = null;
                if (dayEventsList.length > 0 && isCurrentMonth) {
                  const firstTitle = dayEventsList[0].title || "";
                  const truncated = firstTitle.length > 5 ? firstTitle.slice(0, 5) + ".." : firstTitle;
                  const extra = dayEventsList.length > 1 ? ` +${dayEventsList.length - 1}` : "";
                  eventDisplay = truncated + extra;
                }

                return (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.dayCell,
                      !isCurrentMonth && styles.dayCellOtherMonth,
                      isTodayDate && styles.dayCellToday,
                    ]}
                    onPress={() => handleDatePress(dayObj)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.dayNumber,
                        !isCurrentMonth && styles.dayNumberOtherMonth,
                        isTodayDate && styles.dayNumberToday,
                      ]}
                    >
                      {dayObj.day}
                    </Text>
                    {eventDisplay && (
                      <Text style={styles.eventTitle} numberOfLines={1}>
                        {eventDisplay}
                      </Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* ─── Modal: Event List + Add/Edit ───────────────────── */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {selectedDate ? formatDate(selectedDate) : "Events"}
            </Text>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* ─── Event List ────────────────────────────────── */}
              {dayEvents.length > 0 && (
                <View style={styles.eventListSection}>
                  <Text style={styles.eventListLabel}>Events on this day</Text>
                  {dayEvents.map((event) => (
                    <TouchableOpacity
                      key={event.event_id}
                      style={styles.eventListItem}
                      onPress={() => {
                        if (isAdmin) {
                          handleEditEvent(event);
                        } else {
                          // Show full details
                          Alert.alert(
                            event.title,
                            `Type: ${event.event_type}\nStart: ${formatDate(event.start_date)}\nEnd: ${formatDate(event.end_date)}\nDescription: ${event.description || "—"}`
                          );
                        }
                      }}
                    >
                      <View style={[styles.eventDot, { backgroundColor: EVENT_TYPE_COLORS[event.event_type]?.dot || "#5BB8D4" }]} />
                      <View style={styles.eventTextContainer}>
                        <Text style={styles.eventListItemTitle}>{event.title}</Text>
                        <Text style={styles.eventListItemType}>{event.event_type}</Text>
                      </View>
                      {isAdmin && <Ionicons name="create-outline" size={18} color="#64748B" />}
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {dayEvents.length === 0 && (
                <Text style={styles.noEventsText}>No events on this date.</Text>
              )}

              {/* ─── Add/Edit Form (Admin only) ────────────────── */}
              {isAdmin && (
                <View style={styles.adminForm}>
                  <Text style={styles.formTitle}>
                    {editingEventId ? "Edit Event" : "Add New Event"}
                  </Text>

                  <View style={styles.field}>
                    <Text style={styles.label}>Title <Text style={styles.required}>*</Text></Text>
                    <TextInput
                      style={[styles.input, formErrors.title && styles.inputError]}
                      value={form.title}
                      onChangeText={(v) => {
                        setForm({ ...form, title: v });
                        if (formErrors.title) setFormErrors({ ...formErrors, title: null });
                      }}
                      placeholder="Enter title"
                      placeholderTextColor="#94A3B8"
                    />
                    {formErrors.title && <Text style={styles.errorText}>{formErrors.title}</Text>}
                  </View>

                  <View style={styles.field}>
                    <Text style={styles.label}>Description</Text>
                    <TextInput
                      style={[styles.input, styles.textArea]}
                      value={form.description}
                      onChangeText={(v) => setForm({ ...form, description: v })}
                      placeholder="Enter description"
                      placeholderTextColor="#94A3B8"
                      multiline
                      numberOfLines={3}
                      textAlignVertical="top"
                    />
                  </View>

                  <View style={styles.field}>
                    <Text style={styles.label}>Type</Text>
                    <View style={styles.dropdownWrapper}>
                      <TouchableOpacity
                        style={styles.dropdown}
                        onPress={() => {
                          Alert.alert(
                            "Select Type",
                            "",
                            EVENT_TYPES.map((type) => ({
                              text: type,
                              onPress: () => {
                                setForm({ ...form, event_type: type });
                                if (formErrors.event_type) setFormErrors({ ...formErrors, event_type: null });
                              },
                            }))
                          );
                        }}
                      >
                        <Text style={styles.dropdownText}>{form.event_type || "Select type"}</Text>
                        <Ionicons name="chevron-down" size={18} color="#64748B" />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.row}>
                    <View style={[styles.field, { flex: 1, marginRight: 6 }]}>
                      <Text style={styles.label}>Start Date <Text style={styles.required}>*</Text></Text>
                      <TouchableOpacity style={styles.dateButton} onPress={() => setShowStartPicker(true)}>
                        <Text style={form.start_date ? styles.dateText : styles.placeholderText}>
                          {form.start_date || "Select date"}
                        </Text>
                      </TouchableOpacity>
                      {showStartPicker && (
                        <DateTimePicker
                          value={form.start_date ? new Date(form.start_date) : new Date()}
                          mode="date"
                          display="default"
                          onChange={(event, date) => {
                            setShowStartPicker(false);
                            if (date) {
                              const dateStr = formatDateForInput(date);
                              setForm({ ...form, start_date: dateStr });
                              if (formErrors.start_date) setFormErrors({ ...formErrors, start_date: null });
                            }
                          }}
                        />
                      )}
                      {formErrors.start_date && <Text style={styles.errorText}>{formErrors.start_date}</Text>}
                    </View>
                    <View style={[styles.field, { flex: 1, marginLeft: 6 }]}>
                      <Text style={styles.label}>End Date <Text style={styles.required}>*</Text></Text>
                      <TouchableOpacity style={styles.dateButton} onPress={() => setShowEndPicker(true)}>
                        <Text style={form.end_date ? styles.dateText : styles.placeholderText}>
                          {form.end_date || "Select date"}
                        </Text>
                      </TouchableOpacity>
                      {showEndPicker && (
                        <DateTimePicker
                          value={form.end_date ? new Date(form.end_date) : new Date()}
                          mode="date"
                          display="default"
                          onChange={(event, date) => {
                            setShowEndPicker(false);
                            if (date) {
                              const dateStr = formatDateForInput(date);
                              setForm({ ...form, end_date: dateStr });
                              if (formErrors.end_date) setFormErrors({ ...formErrors, end_date: null });
                            }
                          }}
                        />
                      )}
                      {formErrors.end_date && <Text style={styles.errorText}>{formErrors.end_date}</Text>}
                    </View>
                  </View>

                  <View style={styles.modalActions}>
                    {editingEventId && (
                      <TouchableOpacity
                        style={[styles.modalButton, styles.deleteButton]}
                        onPress={() => setDeleteModalVisible(true)}
                      >
                        <Text style={styles.deleteButtonText}>Delete</Text>
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity
                      style={[styles.modalButton, styles.cancelButton]}
                      onPress={() => setModalVisible(false)}
                    >
                      <Text style={styles.cancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.modalButton, styles.saveButton]}
                      onPress={handleSaveEvent}
                      disabled={submitting}
                    >
                      {submitting ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveButtonText}>{editingEventId ? "Update" : "Save"}</Text>}
                    </TouchableOpacity>
                  </View>
                </View>
              )}
            </ScrollView>

            {!isAdmin && (
              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.cancelButtonText}>Close</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>

      {/* ─── Delete Confirmation Modal ──────────────────────── */}
      <Modal visible={deleteModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.confirmModal}>
            <Text style={styles.confirmTitle}>Confirm Deletion</Text>
            <Text style={styles.confirmMessage}>
              Are you sure you want to delete this event? This cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setDeleteModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.deleteButton]}
                onPress={handleDeleteEvent}
                disabled={submitting}
              >
                {submitting ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.deleteButtonText}>Delete</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAFA",
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },

  // ─── Header ──────────────────────────────────────────────
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 20,
    gap: 12,
  },
  backButton: {
    padding: 4,
    marginTop: 2,
  },
  headerText: {
    flex: 1,
  },
  mainTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: "#0C1A22",
    fontFamily: "serif",
    letterSpacing: -0.5,
  },
  mainSub: {
    fontSize: 14,
    color: "#64748B",
    marginTop: 2,
  },

  // ─── Calendar Card ──────────────────────────────────────────
  calendarCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 12,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#F1F5F9",
  },

  // ─── Navigator ──────────────────────────────────────────
  navigator: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  navLeft: {
    flex: 1,
  },
  navRight: {
    flexDirection: "row",
    gap: 8,
  },
  monthYear: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    letterSpacing: -0.3,
  },
  monthSub: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  navButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },

  // ─── Day Names ──────────────────────────────────────────
  dayNamesRow: {
    flexDirection: "row",
    marginBottom: 6,
    paddingHorizontal: 2,
  },
  dayName: {
    flex: 1,
    textAlign: "center",
    fontSize: 10,
    fontWeight: "700",
    color: "#64748B",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },

  // ─── Grid ──────────────────────────────────────────────
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    borderWidth: 1,
    borderColor: "#E8F4F8",
    borderRadius: 8,
    overflow: "hidden",
    backgroundColor: "#fff",
  },
  dayCell: {
    width: `${100 / 7}%`,
    height: 74,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: "#E8F4F8",
    padding: 4,
    justifyContent: "flex-start",
    alignItems: "flex-start",
    backgroundColor: "#FFFFFF",
  },
  dayCellOtherMonth: {
    backgroundColor: "#FAFCFD",
  },
  dayCellToday: {
    backgroundColor: "#F0F8FC",
  },
  dayNumber: {
    fontSize: 13,
    fontWeight: "500",
    color: "#0C1A22",
    textAlign: "left",
  },
  dayNumberOtherMonth: {
    color: "#CBD5E1",
  },
  dayNumberToday: {
    color: "#5BB8D4",
    fontWeight: "700",
  },
  eventTitle: {
    fontSize: 8,
    color: "#1B3A50",
    fontWeight: "600",
    marginTop: 2,
    maxWidth: "100%",
  },

  loadingContainer: {
    paddingVertical: 60,
    alignItems: "center",
    justifyContent: "center",
  },

  // ─── Modal ──────────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 32,
    maxHeight: "85%",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    textAlign: "center",
    marginBottom: 12,
  },

  // ─── Event List ────────────────────────────────────────
  eventListSection: {
    marginBottom: 16,
  },
  eventListLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#64748B",
    marginBottom: 6,
  },
  eventListItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  eventDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  eventTextContainer: {
    flex: 1,
  },
  eventListItemTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C1A22",
  },
  eventListItemType: {
    fontSize: 12,
    color: "#64748B",
  },
  noEventsText: {
    fontSize: 14,
    color: "#94A3B8",
    textAlign: "center",
    marginVertical: 12,
  },

  // ─── Admin Form ────────────────────────────────────────
  adminForm: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingTop: 12,
  },
  formTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 12,
  },
  field: {
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 4,
  },
  required: {
    color: "#EF4444",
  },
  input: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: "#fff",
    color: "#0C1A22",
  },
  inputError: {
    borderColor: "#EF4444",
  },
  errorText: {
    fontSize: 12,
    color: "#EF4444",
    marginTop: 2,
  },
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  dropdownWrapper: {
    marginTop: 4,
  },
  dropdown: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  dropdownText: {
    fontSize: 14,
    color: "#0C1A22",
  },
  row: {
    flexDirection: "row",
  },
  dateButton: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },
  dateText: {
    fontSize: 14,
    color: "#0C1A22",
  },
  placeholderText: {
    fontSize: 14,
    color: "#94A3B8",
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    marginTop: 8,
    flexWrap: "wrap",
  },
  modalButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 70,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#F1F5F9",
  },
  cancelButtonText: {
    color: "#475569",
    fontWeight: "600",
  },
  saveButton: {
    backgroundColor: "#0C1A22",
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  deleteButton: {
    backgroundColor: "#C0381A",
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
  confirmModal: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: width - 48,
    alignItems: "center",
  },
  confirmTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 8,
  },
  confirmMessage: {
    fontSize: 14,
    color: "#475569",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 16,
  },
});

