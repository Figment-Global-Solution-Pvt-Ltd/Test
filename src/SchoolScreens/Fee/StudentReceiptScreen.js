// screens/StudentFeeReceiptsScreen.js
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
  success: '#1A4A3A',
  warning: '#D97706',
  danger: '#C0381A',
  textPrimary: '#0C1A22',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  border: '#E2E8F0',
  background: '#F1F5F9',
  surface: '#FFFFFF',
  headerBg: '#F8FAFC',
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

const formatCurrency = (amount) => {
  const num = parseFloat(amount) || 0;
  return '₹' + num.toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
};

// ─── Receipt Item ─────────────────────────────────────────────────
const ReceiptItem = ({ receipt, onView }) => {
  return (
    <TouchableOpacity
      style={styles.receiptRow}
      onPress={() => onView(receipt)}
      activeOpacity={0.7}
    >
      <View style={styles.receiptColumns}>
        <Text style={[styles.receiptText, styles.receiptNumber]} numberOfLines={1}>
          {receipt.receipt_number || `#${receipt.receipt_id}`}
        </Text>
        <Text style={[styles.receiptText, styles.receiptDate]}>
          {formatDate(receipt.payment_date || receipt.created_at)}
        </Text>
        <Text style={[styles.receiptText, styles.receiptAmount]}>
          {formatCurrency(receipt.total_amount)}
        </Text>
        <TouchableOpacity style={styles.viewButton} onPress={() => onView(receipt)}>
          <Ionicons name="eye-outline" size={20} color={COLORS.secondary} />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

// ─── Main Component ──────────────────────────────────────────────
export default function StudentReceiptScreen({ navigation }) {
  const { userData } = useContext(AuthContext);
  const studentId = userData?.user_id;
  const schoolId = userData?.school_id;
  const hasCurrentSessionPayment = userData?.has_current_session_payment !== false;

  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // ─── Fetch Receipts ────────────────────────────────────────────
  const fetchReceipts = useCallback(async () => {
    if (!studentId || !schoolId) {
      setLoading(false);
      return;
    }

    if (!hasCurrentSessionPayment) {
      setReceipts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const url = `${API_URL}/receipts?school_id=${schoolId}&student_id=${studentId}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Failed to fetch receipts');
      const data = await response.json();
      setReceipts(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert('Error', 'Could not load fee receipts.');
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [studentId, schoolId, hasCurrentSessionPayment]);

  useEffect(() => {
    fetchReceipts();
  }, [fetchReceipts]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchReceipts();
  };

  // ─── View Receipt ──────────────────────────────────────────────
  const handleViewReceipt = (receipt) => {
    navigation.navigate('ViewReceipt', { receiptId: receipt.receipt_id });
  };

  // ─── Render ──────────────────────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color={COLORS.secondary} />
        <Text style={styles.loadingText}>Loading receipts…</Text>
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
              <MaterialCommunityIcons name="receipt-outline" size={24} color="#FFFFFF" />
            </View>
            <View>
              <Text style={styles.headerTitle}>Fee Receipts</Text>
              <Text style={styles.headerSub}>
                {receipts.length} receipt{receipts.length !== 1 ? 's' : ''}
              </Text>
            </View>
          </View>
        </View>

        {/* ─── Payment Warning ────────────────────────────────────── */}
        {!hasCurrentSessionPayment && (
          <View style={styles.warningContainer}>
            <Ionicons name="information-circle" size={20} color="#7A6400" />
            <Text style={styles.warningText}>
              Receipts will appear here after the student pays a fee installment in the current session.
            </Text>
          </View>
        )}

        {/* ─── List ────────────────────────────────────────────────── */}
        {receipts.length === 0 ? (
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons name="receipt-outline" size={56} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No receipts found</Text>
            <Text style={styles.emptySub}>
              {hasCurrentSessionPayment
                ? 'You have no fee receipts for the current session.'
                : 'Fee receipts will appear after payment.'}
            </Text>
          </View>
        ) : (
          <View style={styles.listContainer}>
            {/* Header Row */}
            <View style={styles.headerRow}>
              <Text style={[styles.headerCell, styles.headerReceiptNo]}>Receipt No.</Text>
              <Text style={[styles.headerCell, styles.headerDate]}>Date</Text>
              <Text style={[styles.headerCell, styles.headerAmount]}>Amount</Text>
              <View style={styles.headerView} />
            </View>

            {/* Receipts */}
            <FlatList
              data={receipts}
              keyExtractor={(item) => String(item.receipt_id)}
              renderItem={({ item, index }) => (
                <>
                  <ReceiptItem receipt={item} onView={handleViewReceipt} />
                  {index < receipts.length - 1 && <View style={styles.divider} />}
                </>
              )}
              scrollEnabled={false}
            />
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

  // ─── Empty State ─────────────────────────────────────────────────
  emptyContainer: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 60,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: 12,
  },
  emptySub: {
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },

  // ─── List ────────────────────────────────────────────────────────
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
  headerRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.headerBg,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerCell: {
    fontSize: 11,
    fontWeight: '700',
    color: '#5A7A96',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  headerReceiptNo: {
    flex: 1,
  },
  headerDate: {
    flex: 1,
  },
  headerAmount: {
    flex: 1,
    textAlign: 'right',
  },
  headerView: {
    width: 40,
  },

  // ─── Receipt Row ─────────────────────────────────────────────────
  receiptRow: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  receiptColumns: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  receiptText: {
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  receiptNumber: {
    flex: 1,
    fontWeight: '600',
  },
  receiptDate: {
    flex: 1,
    color: COLORS.textSecondary,
  },
  receiptAmount: {
    flex: 1,
    textAlign: 'right',
    fontWeight: '700',
    color: COLORS.success,
  },
  viewButton: {
    width: 40,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginLeft: 16,
  },
});