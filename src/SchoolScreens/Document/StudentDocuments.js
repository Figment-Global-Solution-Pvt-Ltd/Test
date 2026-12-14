
// screens/StudentDocumentsScreen.js
import React, { useState, useEffect, useCallback, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  Alert,
  RefreshControl,
  FlatList,
  Dimensions,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { AuthContext } from '../../context/AuthContext';
import { API_URL } from '@env';

const { width } = Dimensions.get('window');

// ─── Design Tokens ──────────────────────────────────────────────
const COLORS = {
  primary: '#0C1A22',
  primaryLight: '#1E3A5F',
  secondary: '#5BB8D4',
  success: '#059669',
  warning: '#D97706',
  danger: '#C0381A',
  textPrimary: '#0C1A22',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  border: '#E2E8F0',
  background: '#F1F5F9',
  surface: '#FFFFFF',
  chipBg: '#EFF4FB',
  chipText: '#1E3A5F',
};

// ─── Helpers ──────────────────────────────────────────────────────
const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

// ─── Tab Button ──────────────────────────────────────────────────
const TabButton = ({ label, count, active, onPress }) => (
  <TouchableOpacity
    style={[styles.tabButton, active && styles.tabButtonActive]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
      {label} ({count})
    </Text>
  </TouchableOpacity>
);

// ─── Document Item ──────────────────────────────────────────────
const DocumentItem = ({ document, typeLabel, onView }) => {
  return (
    <View style={styles.documentItem}>
      <View style={styles.documentInfo}>
        <Text style={styles.documentType}>{typeLabel}</Text>
        <Text style={styles.documentMeta}>
          Issued: {formatDate(document.date || document.created_at)}
          {document.serial_number && ` · Serial: ${document.serial_number}`}
        </Text>
      </View>
      <TouchableOpacity style={styles.viewButton} onPress={onView}>
        <Ionicons name="eye-outline" size={20} color={COLORS.secondary} />
      </TouchableOpacity>
    </View>
  );
};

// ─── Main Component ──────────────────────────────────────────────
export default function StudentDocuments({ navigation }) {
  const { userData } = useContext(AuthContext);
  const activeUser = userData;
  const hasCurrentSessionPayment = activeUser?.has_current_session_payment !== false;
  const studentId = activeUser?.user_id;
  const schoolId = activeUser?.school_id;

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tabIndex, setTabIndex] = useState(0);
  const [documents, setDocuments] = useState({
    leaving: [],
    bonafide: [],
    character: [],
  });
  const [selectedDoc, setSelectedDoc] = useState(null); // for modal (if needed)
  const [modalVisible, setModalVisible] = useState(false);

  // ─── Fetch Documents ───────────────────────────────────────────
  const fetchDocuments = useCallback(async () => {
    if (!studentId || !schoolId) {
      setLoading(false);
      return;
    }

    if (!hasCurrentSessionPayment) {
      setDocuments({ leaving: [], bonafide: [], character: [] });
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const endpoints = [
        `${API_URL}/documents/leaving-certificate?school_id=${schoolId}&student_id=${studentId}`,
        `${API_URL}/documents/bonafide?school_id=${schoolId}&student_id=${studentId}`,
        `${API_URL}/documents/character-certificate?school_id=${schoolId}&student_id=${studentId}`,
      ];

      const responses = await Promise.all(endpoints.map(url => fetch(url)));
      const data = await Promise.all(responses.map(res => res.ok ? res.json() : []));

      setDocuments({
        leaving: Array.isArray(data[0]) ? data[0] : [],
        bonafide: Array.isArray(data[1]) ? data[1] : [],
        character: Array.isArray(data[2]) ? data[2] : [],
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to load documents.');
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [studentId, schoolId, hasCurrentSessionPayment]);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDocuments();
  };

  // ─── Tab Data ────────────────────────────────────────────────────
  const tabs = [
    { key: 'leaving', label: 'Leaving Certificate', data: documents.leaving, idField: 'leaving_certificate_id' },
    { key: 'bonafide', label: 'Bonafide', data: documents.bonafide, idField: 'bonafide_id' },
    { key: 'character', label: 'Character Cert.', data: documents.character, idField: 'character_certificate_id' },
  ];

  const currentTab = tabs[tabIndex];

  // ─── View Document – Navigate to certificate view screen ──────
  const handleViewDocument = (doc) => {
    // Map tab index to the correct screen name
    let screenName = '';
    if (tabIndex === 0) screenName = 'ViewLeavingCertificate';
    else if (tabIndex === 1) screenName = 'ViewBonafideCertificate';
    else if (tabIndex === 2) screenName = 'ViewCharacterCertificate';

    // Use the document ID from the appropriate field
    const docId = doc[currentTab.idField];
    navigation.navigate(screenName, {
      documentId: docId,   // The view screens expect 'id' or 'documentId'
      id: docId,           // Provide both for safety
      schoolId: schoolId,  // optional, not always needed
    });
  };

  // ─── Render Item ────────────────────────────────────────────────
  const renderDocumentItem = ({ item }) => (
    <DocumentItem
      document={item}
      typeLabel={currentTab.label}
      onView={() => handleViewDocument(item)}
    />
  );

  // ─── Render ──────────────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.secondary} />
        <Text style={styles.loadingText}>Loading documents…</Text>
      </SafeAreaView>
    );
  }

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
              <MaterialCommunityIcons name="file-document-outline" size={24} color="#FFFFFF" />
            </View>
            <View>
              <Text style={styles.headerTitle}>My Documents</Text>
              <Text style={styles.headerSub}>Your issued school documents</Text>
            </View>
          </View>
        </View>

        {/* ─── Payment Warning ────────────────────────────────────── */}
        {!hasCurrentSessionPayment && (
          <View style={styles.warningContainer}>
            <Ionicons name="information-circle" size={20} color="#7A6400" />
            <Text style={styles.warningText}>
              Documents will appear after the student pays a fee installment in the current session.
            </Text>
          </View>
        )}

        {/* ─── Tabs ────────────────────────────────────────────────── */}
        <View style={styles.tabsContainer}>
          {tabs.map((tab, index) => (
            <TabButton
              key={tab.key}
              label={tab.label}
              count={tab.data.length}
              active={tabIndex === index}
              onPress={() => setTabIndex(index)}
            />
          ))}
        </View>

        {/* ─── Document List ──────────────────────────────────────── */}
        <View style={styles.listContainer}>
          {currentTab.data.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialCommunityIcons name="file-document-outline" size={48} color="#CBD5E1" />
              <Text style={styles.emptyText}>
                No {currentTab.label.toLowerCase()} issued yet.
              </Text>
            </View>
          ) : (
            <FlatList
              data={currentTab.data}
              keyExtractor={(item) => String(item[currentTab.idField] || Math.random())}
              renderItem={renderDocumentItem}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={styles.divider} />}
            />
          )}
        </View>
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
    marginBottom: 16,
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

  // ─── Warning ──────────────────────────────────────────────────────
  warningContainer: {
    flexDirection: 'row',
    backgroundColor: '#FEFCE8',
    borderWidth: 1,
    borderColor: '#FDE68A',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
    alignItems: 'flex-start',
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    color: '#92400E',
    lineHeight: 18,
    marginLeft: 8,
  },

  // ─── Tabs ─────────────────────────────────────────────────────────
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 4,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.02,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 8,
    alignItems: 'center',
  },
  tabButtonActive: {
    backgroundColor: COLORS.primary,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  tabLabelActive: {
    color: '#FFFFFF',
  },

  // ─── List Container ──────────────────────────────────────────────
  listContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.02,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 8,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  documentInfo: {
    flex: 1,
    marginRight: 12,
  },
  documentType: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  documentMeta: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  viewButton: {
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginLeft: 16,
  },
});

