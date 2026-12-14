

// =================



// screens/AchievementsScreen.js
import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Dimensions,
  Image,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";
import {  SafeAreaView} from "react-native-safe-area-context"

const { width } = Dimensions.get("window");
const PAGE_SIZE = 6;

// ─── Constants ──────────────────────────────────────────────
const CATEGORIES = ["Academic", "Sports", "Cultural", "Science", "Arts", "Community", "Other"];
const LEVELS = ["School", "City", "State", "National", "International"];
const CATEGORY_META = {
  Academic: { icon: "📚", color: "#3B82F6" },
  Sports: { icon: "⚽", color: "#22C55E" },
  Cultural: { icon: "🎭", color: "#A855F7" },
  Science: { icon: "🔬", color: "#8B5CF6" },
  Arts: { icon: "🎨", color: "#EC4899" },
  Community: { icon: "🤝", color: "#F59E0B" },
  Other: { icon: "🌟", color: "#64748B" },
};

const LEVEL_COLORS = {
  School: "#64748B",
  City: "#3B82F6",
  State: "#A855F7",
  National: "#F59E0B",
  International: "#EF4444",
};

const isFeaturedLevel = (level) => ["National", "International"].includes(level);

const EMPTY_FORM = {
  student_id: null,
  student_name: "",
  class_id: "",
  title: "",
  description: "",
  achievements: "",
  category: "Academic",
  level: "School",
  achievement_date: "",
};

// ─── Helper ──────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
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
export default function AchievementsScreen({ navigation, route }) {
  const { userData } = React.useContext(AuthContext);
  const schoolId = route.params?.schoolId || userData?.school_id || 1;
  const userRole = userData?.role || "ADMIN";
  const canAdd = ["ADMIN", "CLERK", "OFFICE_ADMIN", "HEAD_MASTER"].includes(userRole);
  const canEdit = canAdd;
  const canDelete = canAdd;
console.log(schoolId)
  // ─── State ──────────────────────────────────────────────
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [page, setPage] = useState(1);

  // Modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Student search
  const [students, setStudents] = useState([]);
  const [studentInput, setStudentInput] = useState("");
  const [studentDropdownVisible, setStudentDropdownVisible] = useState(false);
  const [selectedStudentIndex, setSelectedStudentIndex] = useState(-1);

  // Photo
  const [photoMode, setPhotoMode] = useState("student");
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [studentPhotoUrl, setStudentPhotoUrl] = useState(null);
  const [photoError, setPhotoError] = useState("");

  // Date picker
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [tempDate, setTempDate] = useState(new Date());

  // Delete
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Category filter modal (mobile)
  const [filterModalVisible, setFilterModalVisible] = useState(false);

  // ─── Fetch Achievements ──────────────────────────────────
  const fetchAchievements = useCallback(async () => {
    setLoading(true);
    try {
      const url = `${API_URL}/achievements?school_id=${schoolId}`;
      const response = await fetch(url);
      const data = await response.json();
      setAchievements(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("Error", "Failed to load achievements.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [schoolId]);

  useEffect(() => {
    fetchAchievements();
  }, [fetchAchievements]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchAchievements();
  };

  // ─── Filter & Pagination ─────────────────────────────────
  const filteredAchievements = useMemo(() => {
    const q = search.toLowerCase();
    return achievements.filter((a) => {
      const matchSearch =
        a.title.toLowerCase().includes(q) ||
        a.student_name.toLowerCase().includes(q) ||
        (a.category || "").toLowerCase().includes(q) ||
        (a.level || "").toLowerCase().includes(q);
      const matchCat = activeCategory === "All" || a.category === activeCategory;
      return matchSearch && matchCat;
    });
  }, [achievements, search, activeCategory]);

  const totalPages = Math.max(1, Math.ceil(filteredAchievements.length / PAGE_SIZE));
  const paginatedAchievements = filteredAchievements.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  // Featured (National/International) first
  const featuredItems = paginatedAchievements.filter((a) => isFeaturedLevel(a.level));
  const regularItems = paginatedAchievements.filter((a) => !isFeaturedLevel(a.level));

  useEffect(() => {
    setPage(1);
  }, [search, activeCategory]);

  // ─── Category Counts ──────────────────────────────────────
  const categoryCounts = useMemo(() => {
    const counts = { All: achievements.length };
    CATEGORIES.forEach((c) => {
      counts[c] = achievements.filter((a) => a.category === c).length;
    });
    return counts;
  }, [achievements]);

  // ─── Student Search ──────────────────────────────────────
  const debouncedStudentSearch = useRef(null);
  useEffect(() => {
    clearTimeout(debouncedStudentSearch.current);
    if (studentInput.length < 3) {
      setStudents([]);
      setStudentDropdownVisible(false);
      return;
    }
    debouncedStudentSearch.current = setTimeout(async () => {
      try {
        const [curRes, exRes] = await Promise.all([
          fetch(`${API_URL}/students?school_id=${schoolId}&search=${encodeURIComponent(studentInput)}&limit=25`),
          fetch(`${API_URL}/students/ex-students?school_id=${schoolId}&search=${encodeURIComponent(studentInput)}&page=1&page_size=25`),
        ]);
        const curData = await curRes.json();
        const exData = await exRes.json();
        const combined = [
          ...(Array.isArray(curData) ? curData : []),
          ...(Array.isArray(exData.data) ? exData.data : []),
        ];
        const q = studentInput.toLowerCase();
        const filtered = combined.filter((s) =>
          `${s.first_name} ${s.last_name}`.toLowerCase().includes(q)
        );
        setStudents(filtered);
        setStudentDropdownVisible(filtered.length > 0);
      } catch (error) {
        setStudents([]);
      }
    }, 300);
  }, [studentInput]);

  const handleStudentSelect = (student) => {
    setForm({
      ...form,
      student_id: student.student_id,
      student_name: `${student.first_name} ${student.last_name}`.trim(),
      class_id: student.class_id || "",
    });
    setStudentInput(`${student.first_name} ${student.last_name}`);
    setStudentDropdownVisible(false);
    setStudents([]);
    // Get student photo
    if (student.photo_url) {
      setStudentPhotoUrl(`${API_URL}/${student.photo_url}`);
    } else {
      setStudentPhotoUrl(null);
    }
  };

  // ─── Open Add/Edit Modal ──────────────────────────────────
  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setStudentInput("");
    setStudents([]);
    setStudentDropdownVisible(false);
    setPhotoMode("student");
    setPhotoFile(null);
    setPhotoPreview(null);
    setStudentPhotoUrl(null);
    setPhotoError("");
    setModalVisible(true);
  };

  const openEditModal = (achievement) => {
    setEditingId(achievement.achievement_id);
    setForm({
      student_id: achievement.student_id || null,
      student_name: achievement.student_name || "",
      class_id: achievement.class_id || "",
      title: achievement.title || "",
      description: achievement.description || "",
      achievements: achievement.achievements || "",
      category: achievement.category || "Academic",
      level: achievement.level || "School",
      achievement_date: achievement.achievement_date ? achievement.achievement_date.slice(0, 10) : "",
    });
    setStudentInput(achievement.student_name || "");
    setFormError("");
    setStudents([]);
    setStudentDropdownVisible(false);

    if (achievement.photo_url) {
      setPhotoPreview(`${API_URL}/${achievement.photo_url}`);
      setPhotoMode("upload");
    } else if (achievement.student_id) {
      // Fetch student photo
      fetch(`${API_URL}/students/${achievement.student_id}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.photo_url) {
            setStudentPhotoUrl(`${API_URL}/${data.photo_url}`);
          }
        })
        .catch(() => {});
      setPhotoMode("student");
    } else {
      setPhotoMode("none");
    }
    setPhotoFile(null);
    setPhotoError("");
    setModalVisible(true);
  };

  // ─── Save Achievement ────────────────────────────────────
  const handleSave = async () => {
    setFormError("");
    if (!form.title.trim()) {
      setFormError("Title is required.");
      return;
    }
    if (!form.student_name.trim()) {
      setFormError("Student name is required.");
      return;
    }
    if (photoMode === "upload" && photoFile && photoFile.size > 500 * 1024) {
      setPhotoError("Photo must be 500 KB or smaller.");
      return;
    }
    setSubmitting(true);
    try {
      const payload = { ...form, school_id: parseInt(schoolId) };
      let savedId = editingId;
      if (editingId) {
        const response = await fetch(`${API_URL}/achievements/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error("Update failed");
      } else {
        const response = await fetch(`${API_URL}/achievements`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error("Create failed");
        const data = await response.json();
        savedId = data.achievement_id;
      }
      // Handle photo
      if (photoMode === "upload" && photoFile && savedId) {
        const fd = new FormData();
        fd.append("photo", photoFile);
        await fetch(`${API_URL}/achievements/${savedId}/photo`, {
          method: "POST",
          body: fd,
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else if (photoMode === "student" && savedId && form.student_id) {
        try {
          const studentRes = await fetch(`${API_URL}/students/${form.student_id}`);
          const studentData = await studentRes.json();
          await fetch(`${API_URL}/achievements/${savedId}/photo-url`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ photo_url: studentData.photo_url || null }),
          });
        } catch {}
      } else if (photoMode === "none" && savedId && editingId) {
        await fetch(`${API_URL}/achievements/${savedId}/photo-url`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ photo_url: null }),
        });
      }
      Alert.alert("Success", editingId ? "Achievement updated." : "Achievement added.");
      setModalVisible(false);
      fetchAchievements();
    } catch (error) {
      Alert.alert("Error", "Failed to save achievement.");
    } finally {
      setSubmitting(false);
    }
  };

  // ─── Delete Achievement ──────────────────────────────────
  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const response = await fetch(`${API_URL}/achievements/${deleteTarget.achievement_id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Delete failed");
      Alert.alert("Success", "Achievement deleted.");
      setDeleteModalVisible(false);
      setDeleteTarget(null);
      fetchAchievements();
    } catch (error) {
      Alert.alert("Error", "Failed to delete.");
    }
  };

  // ─── Pick Image ──────────────────────────────────────────
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled) {
      const asset = result.assets[0];
      if (asset.fileSize > 500 * 1024) {
        setPhotoError("Photo must be 500 KB or smaller.");
        return;
      }
      setPhotoFile({
        uri: asset.uri,
        name: asset.fileName || "photo.jpg",
        type: asset.mimeType || "image/jpeg",
        size: asset.fileSize,
      });
      setPhotoPreview(asset.uri);
      setPhotoError("");
    }
  };

  // ─── Date Picker Handlers ──────────────────────────────
  const handleDateChange = (event, selectedDate) => {
    setShowDatePicker(false);
    if (selectedDate) {
      const dateStr = selectedDate.toISOString().split("T")[0];
      setForm({ ...form, achievement_date: dateStr });
    }
  };

  const openDatePicker = () => {
    const currentDate = form.achievement_date ? new Date(form.achievement_date) : new Date();
    setTempDate(currentDate);
    setShowDatePicker(true);
  };

  // ─── Render Achievement Card ─────────────────────────────
  const renderAchievementCard = ({ item, featured = false }) => {
    const levelColor = LEVEL_COLORS[item.level] || "#64748B";
    const categoryMeta = CATEGORY_META[item.category] || CATEGORY_META.Other;

    return (
      <TouchableOpacity
        style={[styles.card, featured && styles.cardFeatured]}
        onPress={() => navigation.navigate("ViewAchievement", { achievementId: item.achievement_id })}
        activeOpacity={0.7}
      >
        <View style={styles.cardHeader}>
          <View style={styles.cardAvatar}>
            {item.photo_url || studentPhotoUrl ? (
              <Image
                source={{ uri: item.photo_url ? `${API_URL}/${item.photo_url}` : studentPhotoUrl }}
                style={styles.avatarImage}
              />
            ) : (
              <Text style={styles.avatarText}>{getInitials(item.student_name)}</Text>
            )}
          </View>
          <View style={styles.cardInfo}>
            <Text style={styles.cardName}>{item.student_name}</Text>
            <Text style={styles.cardClass}>Class {item.class_id || "—"}</Text>
            <Text style={styles.cardDate}>{formatDate(item.achievement_date)}</Text>
          </View>
          <View style={styles.cardBadges}>
            <View style={[styles.levelBadge, { backgroundColor: levelColor }]}>
              <Text style={styles.levelBadgeText}>{item.level}</Text>
            </View>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{categoryMeta.icon}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.cardTitle}>{item.title}</Text>
        {item.description && (
          <Text style={styles.cardDescription} numberOfLines={2}>
            {item.description}
          </Text>
        )}

        <View style={styles.cardFooter}>
          <Text style={styles.cardCategory}>
            {item.category}
          </Text>
          <View style={styles.cardActions}>
            {canEdit && (
              <TouchableOpacity onPress={() => openEditModal(item)} style={styles.actionBtn}>
                <Ionicons name="create-outline" size={18} color="#1B3A50" />
              </TouchableOpacity>
            )}
            {canDelete && (
              <TouchableOpacity
                onPress={() => {
                  setDeleteTarget(item);
                  setDeleteModalVisible(true);
                }}
                style={styles.actionBtn}
              >
                <Ionicons name="trash-outline" size={18} color="#C0381A" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // ─── Stats ───────────────────────────────────────────────
  const totalCount = achievements.length;
  const topLevelCount = achievements.filter((a) => ["National", "International"].includes(a.level)).length;
  const categorySpread = new Set(achievements.map((a) => a.category)).size;

  // ─── Render ──────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#C9A800" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading achievements...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* ─── Custom Header with Back Button ────────────────── */}
      <View style={styles.customHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTitle}>Student Achievements</Text>
          <Text style={styles.headerSub}>Hall of Excellence</Text>
        </View>
        {canAdd && (
          <TouchableOpacity style={styles.headerAddButton} onPress={openAddModal}>
            <Ionicons name="add" size={22} color="#000000" />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Hero Stats ────────────────────────────────────── */}
        <View style={styles.hero}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{totalCount}</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{topLevelCount}</Text>
              <Text style={styles.statLabel}>National & Intl</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>{categorySpread}</Text>
              <Text style={styles.statLabel}>Categories</Text>
            </View>
          </View>
        </View>

        {/* ─── Category Filter ───────────────────────────────── */}
        <View style={styles.categoryContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
            {["All", ...CATEGORIES].map((cat) => {
              const meta = CATEGORY_META[cat];
              const isActive = activeCategory === cat;
              const count = categoryCounts[cat] || 0;
              return (
                <TouchableOpacity
                  key={cat}
                  style={[styles.categoryChip, isActive && styles.categoryChipActive]}
                  onPress={() => setActiveCategory(cat)}
                >
                  {meta && <Text style={styles.categoryIcon}>{meta.icon}</Text>}
                  <Text style={[styles.categoryChipText, isActive && styles.categoryChipTextActive]}>
                    {cat}
                  </Text>
                  <View style={[styles.categoryCount, isActive && styles.categoryCountActive]}>
                    <Text style={[styles.categoryCountText, isActive && styles.categoryCountTextActive]}>
                      {count}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* ─── Achievement List ───────────────────────────────── */}
        <View style={styles.listContainer}>
          {filteredAchievements.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🏆</Text>
              <Text style={styles.emptyTitle}>No achievements found</Text>
              <Text style={styles.emptySub}>
                {canAdd ? "Start building the Hall of Excellence." : "No achievements recorded yet."}
              </Text>
            </View>
          ) : (
            <>
              {featuredItems.length > 0 && (
                <View style={styles.featuredSection}>
                  <Text style={styles.sectionTitle}>⭐ Distinguished Achievers</Text>
                  {featuredItems.map((item) => (
                    <View key={item.achievement_id}>
                      {renderAchievementCard({ item, featured: true })}
                    </View>
                  ))}
                </View>
              )}
              {regularItems.length > 0 && (
                <View style={styles.regularSection}>
                  {featuredItems.length > 0 && (
                    <Text style={styles.sectionSubtitle}>More Achievements</Text>
                  )}
                  {regularItems.map((item) => (
                    <View key={item.achievement_id}>
                      {renderAchievementCard({ item, featured: false })}
                    </View>
                  ))}
                </View>
              )}
            </>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <View style={styles.pagination}>
              <TouchableOpacity
                style={[styles.pageBtn, page === 1 && styles.pageBtnDisabled]}
                onPress={() => setPage(page - 1)}
                disabled={page === 1}
              >
                <Ionicons name="chevron-back" size={20} color={page === 1 ? "#CBD5E1" : "#0C1A22"} />
              </TouchableOpacity>
              <Text style={styles.pageText}>{page} / {totalPages}</Text>
              <TouchableOpacity
                style={[styles.pageBtn, page === totalPages && styles.pageBtnDisabled]}
                onPress={() => setPage(page + 1)}
                disabled={page === totalPages}
              >
                <Ionicons name="chevron-forward" size={20} color={page === totalPages ? "#CBD5E1" : "#0C1A22"} />
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>

      {/* ─── Add/Edit Modal ──────────────────────────────────── */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingId ? "Edit Achievement" : "Add Achievement"}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color="#64748B" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {formError && (
                <View style={styles.errorBox}>
                  <Text style={styles.errorText}>{formError}</Text>
                </View>
              )}

              {/* Student Search */}
              <View style={styles.field}>
                <Text style={styles.label}>Student Name <Text style={styles.required}>*</Text></Text>
                <TextInput
                  style={styles.input}
                  placeholder="Type to search students…"
                  placeholderTextColor="#94A3B8"
                  value={studentInput}
                  onChangeText={(v) => {
                    setStudentInput(v);
                    setForm({ ...form, student_id: null, student_name: v });
                    setStudentDropdownVisible(true);
                  }}
                  onFocus={() => {
                    if (studentInput.length >= 3) setStudentDropdownVisible(true);
                  }}
                />
                {studentDropdownVisible && students.length > 0 && (
                  <View style={styles.dropdownContainer}>
                    {students.map((s, idx) => (
                      <TouchableOpacity
                        key={s.student_id}
                        style={[
                          styles.dropdownItem,
                          selectedStudentIndex === idx && styles.dropdownItemSelected,
                        ]}
                        onPress={() => handleStudentSelect(s)}
                      >
                        <Text style={styles.dropdownName}>
                          {s.first_name} {s.last_name}
                        </Text>
                        <Text style={styles.dropdownDetail}>
                          {s.status === "inactive" ? "Ex-student" : `Class ${s.class_id || "—"}`}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              {/* Class + Date */}
              <View style={styles.row}>
                <View style={[styles.field, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.label}>Class</Text>
                  <TextInput
                    style={styles.input}
                    value={form.class_id}
                    onChangeText={(v) => setForm({ ...form, class_id: v })}
                    placeholder="e.g. 10"
                    placeholderTextColor="#94A3B8"
                  />
                </View>
                <View style={[styles.field, { flex: 1, marginLeft: 8 }]}>
                  <Text style={styles.label}>Achievement Date</Text>
                  <TouchableOpacity style={styles.dateButton} onPress={openDatePicker}>
                    <Text style={form.achievement_date ? styles.dateText : styles.datePlaceholder}>
                      {form.achievement_date ? formatDate(form.achievement_date) : "Select date"}
                    </Text>
                    <Ionicons name="calendar-outline" size={18} color="#64748B" />
                  </TouchableOpacity>
                  {showDatePicker && (
                    <DateTimePicker
                      value={tempDate}
                      mode="date"
                      display="default"
                      onChange={handleDateChange}
                    />
                  )}
                </View>
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Title <Text style={styles.required}>*</Text></Text>
                <TextInput
                  style={styles.input}
                  value={form.title}
                  onChangeText={(v) => setForm({ ...form, title: v })}
                  placeholder="e.g. First Prize in Science Olympiad"
                  placeholderTextColor="#94A3B8"
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Description</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={form.description}
                  onChangeText={(v) => setForm({ ...form, description: v })}
                  placeholder="Brief overview of the achievement…"
                  placeholderTextColor="#94A3B8"
                  multiline
                  numberOfLines={3}
                  textAlignVertical="top"
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Achievements / Details</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={form.achievements}
                  onChangeText={(v) => setForm({ ...form, achievements: v })}
                  placeholder="List specific achievements, awards, scores, etc."
                  placeholderTextColor="#94A3B8"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>

              {/* Category + Level */}
              <View style={styles.row}>
                <View style={[styles.field, { flex: 1, marginRight: 8 }]}>
                  <Text style={styles.label}>Category</Text>
                  <TouchableOpacity
                    style={styles.dropdown}
                    onPress={() => {
                      Alert.alert(
                        "Select Category",
                        "",
                        CATEGORIES.map((c) => ({
                          text: `${CATEGORY_META[c]?.icon} ${c}`,
                          onPress: () => setForm({ ...form, category: c }),
                        }))
                      );
                    }}
                  >
                    <Text style={styles.dropdownText}>
                      {CATEGORY_META[form.category]?.icon} {form.category}
                    </Text>
                    <Ionicons name="chevron-down" size={18} color="#64748B" />
                  </TouchableOpacity>
                </View>
                <View style={[styles.field, { flex: 1, marginLeft: 8 }]}>
                  <Text style={styles.label}>Level</Text>
                  <TouchableOpacity
                    style={styles.dropdown}
                    onPress={() => {
                      Alert.alert(
                        "Select Level",
                        "",
                        LEVELS.map((l) => ({
                          text: l,
                          onPress: () => setForm({ ...form, level: l }),
                        }))
                      );
                    }}
                  >
                    <Text style={styles.dropdownText}>{form.level}</Text>
                    <Ionicons name="chevron-down" size={18} color="#64748B" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Photo Section */}
              <View style={styles.photoSection}>
                <Text style={styles.sectionLabel}>Achievement Photo</Text>
                <View style={styles.radioGroup}>
                  {["student", "upload", "none"].map((mode) => (
                    <TouchableOpacity
                      key={mode}
                      style={[styles.radioItem, photoMode === mode && styles.radioItemActive]}
                      onPress={() => {
                        setPhotoMode(mode);
                        setPhotoError("");
                      }}
                    >
                      <View style={[styles.radioCircle, photoMode === mode && styles.radioCircleActive]} />
                      <Text style={styles.radioLabel}>
                        {mode === "student" ? "Student photo" : mode === "upload" ? "Upload photo" : "No photo"}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {photoMode === "student" && (
                  <View style={styles.photoPreviewBox}>
                    {studentPhotoUrl ? (
                      <Image source={{ uri: studentPhotoUrl }} style={styles.previewImageSmall} />
                    ) : (
                      <Text style={styles.previewText}>No photo on file for this student.</Text>
                    )}
                  </View>
                )}

                {photoMode === "upload" && (
                  <View style={styles.photoUploadBox}>
                    {photoPreview ? (
                      <Image source={{ uri: photoPreview }} style={styles.previewImageSmall} />
                    ) : (
                      <View style={styles.uploadPlaceholder}>
                        <Ionicons name="camera" size={28} color="#94A3B8" />
                        <Text style={styles.uploadText}>No photo selected</Text>
                      </View>
                    )}
                    <TouchableOpacity style={styles.uploadButton} onPress={pickImage}>
                      <Text style={styles.uploadButtonText}>Choose Photo</Text>
                    </TouchableOpacity>
                    {photoError && <Text style={styles.photoError}>{photoError}</Text>}
                    <Text style={styles.uploadHint}>Max 500 KB · JPG, PNG, WEBP</Text>
                  </View>
                )}
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.saveButton]} onPress={handleSave} disabled={submitting}>
                {submitting ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.saveButtonText}>{editingId ? "Update" : "Add"}</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Delete Confirmation Modal ──────────────────────── */}
      <Modal visible={deleteModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.confirmModal}>
            <Ionicons name="trash" size={32} color="#C0381A" style={{ alignSelf: "center", marginBottom: 8 }} />
            <Text style={styles.confirmTitle}>Delete Achievement</Text>
            <Text style={styles.confirmMessage}>
              Are you sure you want to delete "<Text style={{ fontWeight: "700" }}>{deleteTarget?.title}</Text>" for{" "}
              <Text style={{ fontWeight: "700" }}>{deleteTarget?.student_name}</Text>? This cannot be undone.
            </Text>
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setDeleteModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalButton, styles.deleteButton]} onPress={handleDelete}>
                <Text style={styles.deleteButtonText}>Delete</Text>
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
    backgroundColor: "#F8F9FB",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    paddingBottom: 40,
  },

  // ─── Custom Header ──────────────────────────────────────
  customHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    // backgroundColor: "#fff",
     backgroundColor: "#0C1A22",
    borderBottomWidth: 1,
    borderBottomColor: "#6074806f",
  },
  backButton: {
    padding: 4,
    marginRight: 8,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#f2f5f7",
    letterSpacing: -0.3,
  },
  headerSub: {
    fontSize: 11,
    color: "#C9A800",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  headerAddButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    // backgroundColor: "#76797a",
     backgroundColor: "#C9A800",
    justifyContent: "center",
    alignItems: "center",
  },

  // ─── Hero Stats ──────────────────────────────────────────
  hero: {
    backgroundColor: "#0C1A22",
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginHorizontal: 0,
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  statItem: {
    alignItems: "center",
  },
  statValue: {
    fontSize: 22,
    fontWeight: "900",
    color: "#F5D800",
  },
  statLabel: {
    fontSize: 10,
    color: "rgba(255,255,255,0.55)",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },

  // ─── Category Filter ──────────────────────────────────────
  categoryContainer: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E8EDF2",
  },
  categoryScroll: {
    flexDirection: "row",
  },
  categoryChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
    marginRight: 8,
    gap: 4,
  },
  categoryChipActive: {
    backgroundColor: "#0C1A22",
    borderColor: "#0C1A22",
  },
  categoryIcon: {
    fontSize: 14,
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#475569",
  },
  categoryChipTextActive: {
    color: "#fff",
  },
  categoryCount: {
    minWidth: 18,
    height: 18,
    borderRadius: 6,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  categoryCountActive: {
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  categoryCountText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#64748B",
  },
  categoryCountTextActive: {
    color: "#fff",
  },

  // ─── List ──────────────────────────────────────────────────
  listContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1B3A50",
  },
  emptySub: {
    fontSize: 14,
    color: "#94A3B8",
    textAlign: "center",
  },
  featuredSection: {
    marginBottom: 16,
  },
  regularSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "900",
    color: "#C9A800",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 12,
    fontWeight: "900",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 8,
  },

  // ─── Cards ──────────────────────────────────────────────────
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cardFeatured: {
    borderColor: "#C9A800",
    borderWidth: 2,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  cardAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  avatarImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  avatarText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0C1A22",
  },
  cardInfo: {
    flex: 1,
  },
  cardName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0C1A22",
  },
  cardClass: {
    fontSize: 12,
    color: "#64748B",
  },
  cardDate: {
    fontSize: 11,
    color: "#94A3B8",
  },
  cardBadges: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  levelBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  levelBadgeText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#fff",
  },
  categoryBadge: {
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: "#F1F5F9",
  },
  categoryBadgeText: {
    fontSize: 14,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 13,
    color: "#64748B",
    lineHeight: 18,
    marginBottom: 8,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 8,
  },
  cardCategory: {
    fontSize: 12,
    fontWeight: "600",
    color: "#5BB8D4",
  },
  cardActions: {
    flexDirection: "row",
    gap: 12,
  },
  actionBtn: {
    padding: 4,
  },

  // ─── Pagination ──────────────────────────────────────────
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 16,
    paddingVertical: 12,
  },
  pageBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
  },
  pageBtnDisabled: {
    borderColor: "#F1F5F9",
  },
  pageText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C1A22",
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
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
  },
  errorBox: {
    backgroundColor: "#FEF2F2",
    padding: 8,
    borderRadius: 8,
    marginBottom: 12,
  },
  errorText: {
    color: "#C0381A",
    fontSize: 13,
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
  textArea: {
    height: 80,
    textAlignVertical: "top",
  },
  row: {
    flexDirection: "row",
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
  dateButton: {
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
  dateText: {
    fontSize: 14,
    color: "#0C1A22",
  },
  datePlaceholder: {
    fontSize: 14,
    color: "#94A3B8",
  },
  dropdownContainer: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    maxHeight: 160,
    marginTop: 4,
  },
  dropdownItem: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  dropdownItemSelected: {
    backgroundColor: "rgba(12,26,34,0.05)",
  },
  dropdownName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C1A22",
  },
  dropdownDetail: {
    fontSize: 12,
    color: "#94A3B8",
  },
  photoSection: {
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 8,
  },
  radioGroup: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  radioItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  radioItemActive: {},
  radioCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: "#CBD5E1",
  },
  radioCircleActive: {
    borderColor: "#0C1A22",
    backgroundColor: "#0C1A22",
  },
  radioLabel: {
    fontSize: 13,
    color: "#0C1A22",
  },
  photoPreviewBox: {
    backgroundColor: "#F8FAFC",
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
    marginTop: 8,
  },
  photoUploadBox: {
    backgroundColor: "#F8FAFC",
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
    marginTop: 8,
  },
  previewImageSmall: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  previewText: {
    fontSize: 13,
    color: "#64748B",
  },
  uploadPlaceholder: {
    alignItems: "center",
    marginVertical: 8,
  },
  uploadText: {
    fontSize: 13,
    color: "#94A3B8",
    marginTop: 4,
  },
  uploadButton: {
    backgroundColor: "#0C1A22",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 8,
    marginTop: 8,
  },
  uploadButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 13,
  },
  uploadHint: {
    fontSize: 11,
    color: "#94A3B8",
    marginTop: 4,
  },
  photoError: {
    fontSize: 12,
    color: "#C0381A",
    marginTop: 4,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 16,
  },
  modalButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 80,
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

