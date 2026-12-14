// screens/StudentExaminationScreen.js
import React, { useState, useEffect, useCallback, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Dimensions,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { AuthContext } from '../../context/AuthContext';
import { API_URL } from '@env';
import { PromotedToDialog } from '../../components/Examination/PromotedToDialog';

const { width } = Dimensions.get('window');

// ─── Design Tokens ──────────────────────────────────────────────
const COLORS = {
  primary: '#0C1A22',
  primaryLight: '#1E3A5F',
  secondary: '#5BB8D4',
  success: '#059669',
  successLight: '#ECFDF5',
  warning: '#D97706',
  danger: '#C0381A',
  textPrimary: '#0C1A22',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  border: '#E2E8F0',
  borderMid: '#CBD5E1',
  background: '#F1F5F9',
  surface: '#FFFFFF',
  chipBg: '#EFF4FB',
  chipText: '#1E3A5F',
  lockBg: '#F1F5F9',
  lockText: '#94A3B8',
  emerald: '#059669',
  emeraldSoft: '#ECFDF5',
};

// ─── Helpers ──────────────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

// ─── Badge Component ─────────────────────────────────────────────
const TermBadge = ({ isVisible }) => {
  return (
    <View
      style={[
        styles.badge,
        isVisible ? styles.badgeAvailable : styles.badgeLocked,
      ]}
    >
      <Ionicons
        name={isVisible ? 'checkmark-circle' : 'lock-closed'}
        size={12}
        color={isVisible ? COLORS.emerald : COLORS.textMuted}
      />
      <Text
        style={[
          styles.badgeText,
          isVisible ? styles.badgeTextAvailable : styles.badgeTextLocked,
        ]}
      >
        {isVisible ? 'Available' : 'Not Released'}
      </Text>
    </View>
  );
};

// ─── Main Component ──────────────────────────────────────────────
export default function StudentExaminationScreen({ navigation }) {
  const { userData, userToken } = useContext(AuthContext);
  const studentId = userData?.student_id || userData?.user_id;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [terms, setTerms] = useState([]);
  const [downloadingTermId, setDownloadingTermId] = useState(null);

  // ─── Fetch Terms ──────────────────────────────────────────────
  const fetchTerms = useCallback(async () => {
    if (!studentId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const url = `${API_URL}/exams/student-report-access?student_id=${studentId}`;
      const headers = userToken ? { 'Authorization': `Bearer ${userToken}` } : {};
      const response = await fetch(url, { headers });
      if (!response.ok) throw new Error('Failed to fetch examination data');
      const data = await response.json();
      setTerms(data.terms || []);
    } catch (error) {
      Alert.alert('Error', 'Failed to load examination data.');
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [studentId]);

  useEffect(() => {
    fetchTerms();
  }, [fetchTerms]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchTerms();
  };

  // ─── Download Report Card ──────────────────────────────────────
  const handleDownload = async (term) => {
    if (!term.is_visible) return;
    if (!term.class_id) {
      Alert.alert('Error', 'Class information missing.');
      return;
    }

    setDownloadingTermId(term.term_id);
    try {
      // Build query params
      const params = new URLSearchParams({
        class_id: term.class_id,
        term_id: term.term_id,
        student_id: studentId,
      });
      const url = `${API_URL}/exams/export/student?${params.toString()}`;

      // Download file
      const downloadRes = await FileSystem.downloadAsync(
        url,
        FileSystem.documentDirectory + `ReportCard_${term.term_name.replace(/\s+/g, '_')}.xlsx`
      );

      if (downloadRes.status !== 200) throw new Error('Download failed');

      // Share the file
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(downloadRes.uri);
      } else {
        Alert.alert('Success', 'File downloaded, but sharing is not available on this device.');
      }
    } catch (error) {
      Alert.alert('Error', 'Download failed. Please try again.');
      console.error(error);
    } finally {
      setDownloadingTermId(null);
    }
  };

  // ─── Render Term Card ──────────────────────────────────────────
  const renderTermCard = (term, isVisible) => {
    const isDownloading = downloadingTermId === term.term_id;
    const cardStyle = isVisible ? styles.cardAvailable : styles.cardLocked;

    return (
      <View key={term.term_id} style={[styles.card, cardStyle]}>
        <View style={styles.cardContent}>
          <View style={styles.cardLeft}>
            <View style={[styles.iconContainer, isVisible && styles.iconAvailable]}>
              {isVisible ? (
                <MaterialCommunityIcons name="file-document-outline" size={22} color={COLORS.emerald} />
              ) : (
                <Ionicons name="lock-closed" size={22} color={COLORS.textMuted} />
              )}
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.termName}>{term.term_name}</Text>
              {(term.start_date || term.end_date) && (
                <Text style={styles.termDate}>
                  {term.start_date && formatDate(term.start_date)}
                  {term.start_date && term.end_date && ' – '}
                  {term.end_date && formatDate(term.end_date)}
                </Text>
              )}
              <View style={styles.badgeContainer}>
                <TermBadge isVisible={term.is_visible} />
              </View>
            </View>
          </View>

          {isVisible ? (
            <TouchableOpacity
              style={styles.downloadButton}
              onPress={() => handleDownload(term)}
              disabled={isDownloading}
            >
              {isDownloading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="download-outline" size={16} color="#FFFFFF" />
                  <Text style={styles.downloadButtonText}>Download</Text>
                </>
              )}
            </TouchableOpacity>
          ) : (
            <View style={styles.lockedIndicator}>
              <Ionicons name="lock-closed" size={14} color={COLORS.textMuted} />
              <Text style={styles.lockedText}>Locked</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  // ─── Render ──────────────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.secondary} />
        <Text style={styles.loadingText}>Loading examinations…</Text>
      </SafeAreaView>
    );
  }

  const visibleTerms = terms.filter((t) => t.is_visible);
  const lockedTerms = terms.filter((t) => !t.is_visible);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Header ──────────────────────────────────────────────── */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
            <Ionicons name="menu" size={28} color={COLORS.primary} />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <View style={styles.headerIcon}>
              <MaterialCommunityIcons name="trophy-outline" size={24} color="#FFFFFF" />
            </View>
            <View>
              <Text style={styles.headerTitle}>Examinations</Text>
              <Text style={styles.headerSub}>
                Your report cards for the current academic year
              </Text>
            </View>
          </View>
        </View>

        {/* ─── No Terms ────────────────────────────────────────────── */}
        {terms.length === 0 && (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <Ionicons name="document-text-outline" size={40} color={COLORS.primaryLight} />
            </View>
            <Text style={styles.emptyTitle}>No Examinations Yet</Text>
            <Text style={styles.emptyText}>
              Report cards will appear here once your class teacher sets up the
              exam structure and releases them to you.
            </Text>
          </View>
        )}

        {/* ─── Available Terms ────────────────────────────────────── */}
        {visibleTerms.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Available Report Cards</Text>
            {visibleTerms.map((term) => renderTermCard(term, true))}
          </View>
        )}

        {/* ─── Locked Terms ───────────────────────────────────────── */}
        {lockedTerms.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Upcoming / Not Released</Text>
            {lockedTerms.map((term) => renderTermCard(term, false))}
            <View style={styles.infoNote}>
              <Ionicons name="information-circle-outline" size={18} color={COLORS.textSecondary} />
              <Text style={styles.infoNoteText}>
                Report cards are not released by your class teacher. Please check
                back later or contact your class teacher if you believe a report
                should be available.
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 12,
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 40,
  },

  // ─── Header ──────────────────────────────────────────────────────
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  menuButton: {
    marginRight: 12,
    padding: 4,
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.textPrimary,
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },

  // ─── Empty State ────────────────────────────────────────────────
  emptyContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    paddingVertical: 60,
    paddingHorizontal: 24,
    alignItems: 'center',
    marginTop: 10,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.chipBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 22,
    maxWidth: 340,
  },

  // ─── Sections ────────────────────────────────────────────────────
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
    marginBottom: 12,
    paddingLeft: 4,
  },

  // ─── Card ────────────────────────────────────────────────────────
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    overflow: 'hidden',
  },
  cardAvailable: {
    borderColor: COLORS.border,
  },
  cardLocked: {
    backgroundColor: '#FAFBFC',
    borderColor: COLORS.border,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  cardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.lockBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 12,
  },
  iconAvailable: {
    backgroundColor: COLORS.emeraldSoft,
    borderColor: '#A7F3D0',
  },
  cardInfo: {
    flex: 1,
  },
  termName: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    lineHeight: 20,
  },
  termDate: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  badgeContainer: {
    marginTop: 6,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    borderWidth: 1,
  },
  badgeAvailable: {
    backgroundColor: COLORS.emeraldSoft,
    borderColor: '#A7F3D0',
  },
  badgeLocked: {
    backgroundColor: COLORS.lockBg,
    borderColor: COLORS.border,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    marginLeft: 4,
  },
  badgeTextAvailable: {
    color: COLORS.emerald,
  },
  badgeTextLocked: {
    color: COLORS.textMuted,
  },

  // ─── Download Button ────────────────────────────────────────────
  downloadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.emerald,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    shadowColor: COLORS.emerald,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  downloadButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
    marginLeft: 6,
  },

  // ─── Locked Indicator ───────────────────────────────────────────
  lockedIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lockBg,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  lockedText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginLeft: 4,
  },

  // ─── Info Note ──────────────────────────────────────────────────
  infoNote: {
    flexDirection: 'row',
    backgroundColor: '#F0F9FF',
    borderWidth: 1,
    borderColor: '#BAE6FD',
    borderRadius: 12,
    padding: 12,
    marginTop: 8,
    alignItems: 'flex-start',
  },
  infoNoteText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginLeft: 8,
  },
});