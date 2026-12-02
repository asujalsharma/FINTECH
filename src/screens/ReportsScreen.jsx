import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Animated,
  FlatList,
  SafeAreaView,
  StatusBar,
  Platform,
  RefreshControl,
} from 'react-native';
import { useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcon from 'react-native-vector-icons/MaterialIcons';
import { getData } from '../API';
import { useRoute, useNavigation } from '@react-navigation/native';
import Footer from '../components/Footer';
import { useLanguage } from '../context/LanguageContext';

// Theme helper function
const getTheme = (isDark) => ({
  isDark,
  bg: isDark ? '#5f259f' : '#F4F7FF',
  headerBg: isDark ? '#5f259f' : '#5f259f',
  headerBtnBg: isDark ? 'rgba(255, 255, 255, 0.10)' : 'rgba(255, 255, 255, 0.16)',
  headerBtnBorder: isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.28)',

  tabContainerBg: isDark ? 'rgba(255, 255, 255, 0.08)' : '#EEF2FF',
  tabContainerBorder: isDark ? 'rgba(255, 255, 255, 0.12)' : '#E2E8F0',
  tabActiveBg: isDark ? '#5f259f' : '#5f259f',
  tabActiveText: '#FFFFFF',
  tabInactiveText: isDark ? 'rgba(255, 255, 255, 0.75)' : '#475569',

  filterHeaderBg: isDark ? 'rgba(95, 37, 159, 0.10)' : '#FFFFFF',
  filterHeaderBorder: isDark ? 'rgba(95, 37, 159, 0.25)' : '#E2E8F0',
  filterHeaderColor: isDark ? '#5f259f' : '#5f259f',
  filterHeaderShadow: isDark
    ? {}
    : {
        elevation: 2,
        shadowColor: '#5f259f',
        shadowOpacity: 0.06,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 4,
      },

  filterContainerBg: isDark ? 'rgba(255, 255, 255, 0.06)' : '#FFFFFF',
  filterContainerBorder: isDark ? 'rgba(255, 255, 255, 0.10)' : '#E2E8F0',
  filterContainerShadow: isDark
    ? {}
    : {
        elevation: 3,
        shadowColor: '#5f259f',
        shadowOpacity: 0.06,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 6,
      },

  inputBg: isDark ? 'rgba(255, 255, 255, 0.08)' : '#F4F7FF',
  inputBorder: isDark ? 'rgba(95, 37, 159, 0.35)' : '#CBD5E1',
  inputText: isDark ? '#FFFFFF' : '#0F172A',
  inputPlaceholder: isDark ? '#93C5FD' : '#64748B',
  inputIcon: isDark ? '#93C5FD' : '#5f259f',

  dropdownListBg: isDark ? '#5f259f' : '#FFFFFF',
  dropdownListBorder: isDark ? 'rgba(95, 37, 159, 0.35)' : '#CBD5E1',
  dropdownItemBorder: isDark ? 'rgba(255, 255, 255, 0.08)' : '#F1F5F9',
  dropdownItemText: isDark ? '#FFFFFF' : '#0F172A',

  btnApplyBg: isDark ? '#5f259f' : '#5f259f',
  btnApplyText: '#FFFFFF',
  btnResetBg: isDark ? 'rgba(255, 255, 255, 0.10)' : '#F1F5F9',
  btnResetBorder: isDark ? 'rgba(255, 255, 255, 0.20)' : '#CBD5E1',
  btnResetText: isDark ? '#FFFFFF' : '#334155',

  cardBg: isDark ? 'rgba(255, 255, 255, 0.07)' : '#FFFFFF',
  cardBorder: isDark ? 'rgba(95, 37, 159, 0.20)' : '#E2E8F0',
  cardShadow: isDark
    ? {}
    : {
        elevation: 3,
        shadowColor: '#5f259f',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.07,
        shadowRadius: 8,
      },

  textTitle: isDark ? '#FFFFFF' : '#0F172A',
  textSub: isDark ? '#93C5FD' : '#5f259f',
  metaLabel: isDark ? 'rgba(255, 255, 255, 0.70)' : '#64748B',
  metaValue: isDark ? '#FFFFFF' : '#0F172A',

  balanceBoxBg: isDark ? 'rgba(95, 37, 159, 0.10)' : '#F1F5F9',
  balanceBoxBorder: isDark ? 'rgba(95, 37, 159, 0.22)' : '#E2E8F0',
  balanceDivider: isDark ? 'rgba(95, 37, 159, 0.25)' : '#CBD5E1',
  balanceSubLabel: isDark ? 'rgba(255, 255, 255, 0.70)' : '#64748B',
  balanceSubVal: isDark ? '#FFFFFF' : '#0F172A',
  balanceHighlight: isDark ? '#5f259f' : '#5f259f',

  cardFooterBorder: isDark ? 'rgba(255, 255, 255, 0.10)' : '#F1F5F9',
  amountNormal: isDark ? '#5f259f' : '#5f259f',
  amountCredit: isDark ? '#22C55E' : '#16A34A',
  dateColor: isDark ? 'rgba(255, 255, 255, 0.80)' : '#64748B',

  emptyIcon: isDark ? '#5f259f' : '#5f259f',
  emptyTitle: isDark ? '#FFFFFF' : '#0F172A',
  emptySubtitle: isDark ? 'rgba(255, 255, 255, 0.75)' : '#64748B',
});

/**
 * Normalizes any transaction status strictly to:
 * - 'SUCCESS'
 * - 'PENDING'
 * - 'FAILED' (all other statuses come under FAILED)
 */
export const normalizeReportStatus = (statusStr, fallbackType) => {
  const s = String(statusStr || fallbackType || '').trim().toLowerCase();

  // 1. SUCCESS
  if (
    s === 'success' ||
    s === 'successful' ||
    s === 'credit' ||
    s === 'done' ||
    s === 'completed' ||
    s === 'ok'
  ) {
    return 'SUCCESS';
  }

  // 2. PENDING
  if (
    s.includes('pend') ||
    s.includes('process') ||
    s.includes('wait') ||
    s.includes('queued') ||
    s === 'in-progress'
  ) {
    return 'PENDING';
  }

  // 3. ALL OTHER will also come under FAILED
  // (e.g. 'error', 'failed', 'failure', 'rejected', 'debit', 'cancelled', 'refunded', '', etc.)
  return 'FAILED';
};

/**
 * Safely extracts an array from API fields that may occasionally be wrapped objects or undefined.
 */
const normalizeList = val => {
  if (Array.isArray(val)) return val;
  if (val && typeof val === 'object') {
    if (Array.isArray(val.data)) return val.data;
    if (Array.isArray(val.Data)) return val.Data;
    if (Array.isArray(val.list)) return val.list;
    if (Array.isArray(val.items)) return val.items;
    if (Array.isArray(val.records)) return val.records;
    if (Array.isArray(val.txns)) return val.txns;
    if (Array.isArray(val.transactions)) return val.transactions;
    if (Array.isArray(val.docs)) return val.docs;
  }
  return [];
};

const ReportsScreen = () => {
  const { t } = useLanguage();
  const navigation = useNavigation();

  const route = useRoute();
  const reduxUser = useSelector(state => state.user);
  const { id: routeId } = route.params || {};
  const targetUserId = routeId || reduxUser?.userData?._id || reduxUser?.UserData?._id || reduxUser?._id;

  const [activeTab, setActiveTab] = useState('mobile');

  // Theme State: defaults to light mode ('false'), toggleable via header button
  const [isDark, setIsDark] = useState(false);
  const theme = getTheme(isDark);

  const [fromDate, setFromDate] = useState(null);
  const [toDate, setToDate] = useState(null);

  const [amount, setAmount] = useState('');

  // ⭐ FILTER FOR CREDIT / DEBIT
  const [txnType, setTxnType] = useState('');
  const [showTxnDropdown, setShowTxnDropdown] = useState(false);
  const txnOptions = ['credit', 'debit'];

  const [status, setStatus] = useState('');
  const [showStatusDropdown, setShowStatusDropdown] = useState(false);
  const statusOptions = ['SUCCESS', 'FAILED', 'PENDING'];

  const [data, setData] = useState({});
  const [Ledger, setLedger] = useState([]);
  const [recentRecharges, setRecentRecharges] = useState([]);
  const [cachedHistory, setCachedHistory] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);
  const [filteredList, setFilteredList] = useState([]);

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const animatedHeight = useRef(new Animated.Value(0)).current;
  const [provider, setProvider] = useState('');
  const [showProviderDropdown, setShowProviderDropdown] = useState(false);
  const [providerOptions, setProviderOptions] = useState([]);

  const toggleFilter = () => {
    setIsFilterOpen(!isFilterOpen);

    Animated.timing(animatedHeight, {
      toValue: isFilterOpen ? 0 : 500,
      duration: 250,
      useNativeDriver: false,
    }).start();
  };

  // Fetch Mobile/DTH/Bill data + Last Recharges + AsyncStorage Cache
  const fetchCombinedHistory = useCallback(async () => {
    try {
      const [res, lastRechargeRes, localCachedStr] = await Promise.all([
        getData('api/user/combined-history'),
        getData('api/cyrus/last-recharge?type=Recharge').catch(() => null),
        AsyncStorage.getItem('@recent_recharge_history').catch(() => null),
      ]);
      console.log('Combined History Response:', res);
      setData(res && typeof res === 'object' ? res : {});

      if (lastRechargeRes?.Status && Array.isArray(lastRechargeRes?.Data)) {
        setRecentRecharges(lastRechargeRes.Data);
      }
      if (localCachedStr) {
        try {
          const parsed = JSON.parse(localCachedStr);
          if (Array.isArray(parsed)) {
            setCachedHistory(parsed);
          }
        } catch (e) {
          console.log('Error parsing cached history:', e);
        }
      }
      return res;
    } catch (err) {
      console.log('Error fetching combined history:', err);
    }
  }, []);

  // Fetch Ledger data
  const fetchLedgerData = useCallback(async () => {
    try {
      console.log('Ledger target user ID:', targetUserId);
      const res = await getData(
        targetUserId ? `api/txn/list/${targetUserId}` : 'api/txn/list',
      );
      console.log('Ledger Response:', res);
      setLedger(normalizeList(res?.Data ?? res?.data ?? res));
      return res;
    } catch (err) {
      console.log('Error fetching ledger:', err);
    }
  }, [targetUserId]);

  // Initial load
  useEffect(() => {
    fetchCombinedHistory();
  }, [fetchCombinedHistory]);

  useEffect(() => {
    fetchLedgerData();
  }, [fetchLedgerData]);

  // Pull-to-refresh / swipe down handler
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([fetchCombinedHistory(), fetchLedgerData()]);
      setFilteredList([]);
    } catch (err) {
      console.log('Error refreshing reports screen:', err);
    } finally {
      setRefreshing(false);
    }
  }, [fetchCombinedHistory, fetchLedgerData]);

  const getCurrentData = useCallback(() => {
    if (!data && activeTab !== 'Ledger') return [];

    if (activeTab === 'mobile') {
      return normalizeList(data?.Data?.mobile ?? data?.data?.mobile ?? data?.mobile);
    }
    if (activeTab === 'dth') {
      return normalizeList(data?.Data?.dth ?? data?.data?.dth ?? data?.dth);
    }
    if (activeTab === 'bill') {
      return normalizeList(data?.Data?.bbps ?? data?.data?.bbps ?? data?.bbps);
    }
    if (activeTab === 'Ledger') {
      return normalizeList(Ledger);
    }

    return [];
  }, [activeTab, data, Ledger]);

  useEffect(() => {
    const current = normalizeList(getCurrentData());

    const uniqueProviders = [
      ...new Set(
        current.map(item => item?.operatorName?.trim()).filter(Boolean),
      ),
    ];

    setProviderOptions(uniqueProviders);
  }, [data, Ledger, activeTab, getCurrentData]);

  const baseList = normalizeList(getCurrentData());
  const currentList = filteredList.length > 0 ? filteredList : baseList;

  // APPLY FILTERS
  const applyFilter = () => {
    const list = normalizeList(getCurrentData());
    let filtered = list;

    // PROVIDER FILTER (ONLY for mobile/dth/bill)
    if (provider.trim() !== '' && activeTab !== 'Ledger') {
      filtered = filtered.filter(item =>
        item.operatorName?.toLowerCase().includes(provider.toLowerCase()),
      );
    }

    // Amount filter (common)
    if (amount.trim() !== '') {
      filtered = filtered.filter(item =>
        activeTab === 'Ledger'
          ? String(item.txnAmount) === String(amount)
          : String(item.amount) === String(amount),
      );
    }

    // CREDIT/DEBIT FILTER ONLY FOR LEDGER
    if (txnType.trim() !== '' && activeTab === 'Ledger') {
      filtered = filtered.filter(item => {
        const itemType = String(item.txnType || item.type || '').trim().toLowerCase();
        if (itemType) {
          return itemType === txnType.toLowerCase();
        }
        if (item.openingBalance !== undefined && item.closingBalance !== undefined) {
          const isItemCredit = Number(item.closingBalance) > Number(item.openingBalance);
          return txnType.toLowerCase() === 'credit' ? isItemCredit : !isItemCredit;
        }
        return txnType.toLowerCase() === 'debit';
      });
    }

    // Status filter (strictly SUCCESS / FAILED / PENDING - for mobile/dth/bill only)
    if (status.trim() !== '' && activeTab !== 'Ledger') {
      const targetStatus = status.trim().toUpperCase();
      filtered = filtered.filter(item => {
        const itemStatus = normalizeReportStatus(item.status);
        return itemStatus === targetStatus;
      });
    }

    // Date filters
    if (fromDate) {
      filtered = filtered.filter(item => new Date(item.createdAt) >= fromDate);
    }
    if (toDate) {
      filtered = filtered.filter(item => new Date(item.createdAt) <= toDate);
    }

    setFilteredList(filtered);
  };

  // Status Badge Helper (theme-aware: strictly only SUCCESS, FAILED, PENDING)
  const renderStatusBadge = (statusStr, type) => {
    if (!statusStr && !type) return null;
    const s = normalizeReportStatus(statusStr, type);
    const isSuccess = s === 'SUCCESS';
    const isPending = s === 'PENDING';

    let textColor, bgColor, borderColor;
    if (isDark) {
      textColor = isSuccess ? '#22C55E' : isPending ? '#F59E0B' : '#EF4444';
      bgColor = isSuccess
        ? 'rgba(34, 197, 94, 0.16)'
        : isPending
        ? 'rgba(245, 158, 11, 0.16)'
        : 'rgba(239, 68, 68, 0.16)';
      borderColor = isSuccess
        ? 'rgba(34, 197, 94, 0.35)'
        : isPending
        ? 'rgba(245, 158, 11, 0.35)'
        : 'rgba(239, 68, 68, 0.35)';
    } else {
      textColor = isSuccess ? '#15803D' : isPending ? '#B45309' : '#DC2626';
      bgColor = isSuccess ? '#DCFCE7' : isPending ? '#FEF3C7' : '#FEE2E2';
      borderColor = isSuccess ? '#86EFAC' : isPending ? '#FCD34D' : '#FCA5A5';
    }

    return (
      <View style={[styles.statusBadge, { backgroundColor: bgColor, borderColor }]}>
        <Text style={[styles.statusText, { color: textColor }]}>{s}</Text>
      </View>
    );
  };

  // Transaction Type Badge Helper for Ledger (theme-aware: CREDIT vs DEBIT)
  const renderTxnTypeBadge = (typeStr) => {
    const raw = String(typeStr || '').trim().toLowerCase();
    const isCredit = raw === 'credit';

    let textColor, bgColor, borderColor;
    if (isDark) {
      textColor = isCredit ? '#22C55E' : '#EF4444';
      bgColor = isCredit
        ? 'rgba(34, 197, 94, 0.16)'
        : 'rgba(239, 68, 68, 0.16)';
      borderColor = isCredit
        ? 'rgba(34, 197, 94, 0.35)'
        : 'rgba(239, 68, 68, 0.35)';
    } else {
      textColor = isCredit ? '#15803D' : '#DC2626';
      bgColor = isCredit ? '#DCFCE7' : '#FEE2E2';
      borderColor = isCredit ? '#86EFAC' : '#FCA5A5';
    }

    const label = isCredit ? t('credit', 'CREDIT') : t('debit', 'DEBIT');

    return (
      <View style={[styles.statusBadge, { backgroundColor: bgColor, borderColor }]}>
        <Text style={[styles.statusText, { color: textColor }]}>
          {label.toUpperCase()}
        </Text>
      </View>
    );
  };

  // Ledger Renderer
  const renderLedgerItem = ({ item }) => {
    const rawType = String(item.txnType || item.type || '').trim().toLowerCase();
    let isCredit = rawType === 'credit';
    let isDebit = rawType === 'debit';
    if (!isCredit && !isDebit) {
      if (item.openingBalance !== undefined && item.closingBalance !== undefined) {
        isCredit = Number(item.closingBalance) > Number(item.openingBalance);
        isDebit = !isCredit;
      } else {
        isCredit = false;
        isDebit = true;
      }
    }

    // 1. Cross-reference with combined-history (mobile, dth, bbps) + last-recharge + local cache
    const allHistory = [
      ...normalizeList(data?.Data?.mobile ?? data?.data?.mobile ?? data?.mobile),
      ...normalizeList(data?.Data?.dth ?? data?.data?.dth ?? data?.dth),
      ...normalizeList(data?.Data?.bbps ?? data?.data?.bbps ?? data?.bbps),
      ...normalizeList(recentRecharges),
      ...normalizeList(cachedHistory),
    ];

    let matchedRecord = null;
    if (allHistory.length > 0) {
      // Check exact ID match across all possible ID fields
      const targetIds = [
        item.txnId,
        item.transactionId,
        item.orderId,
        item._id,
        item.id,
        item.refId,
        item.referenceId,
        item.rechargeId,
      ].filter(Boolean);

      if (targetIds.length > 0) {
        matchedRecord = allHistory.find(r => {
          const rIds = [
            r.txnId,
            r.transactionId,
            r.orderId,
            r.utr,
            r.refId,
            r.referenceId,
            r.apiTxnId,
            r.client_id,
            r.clientTxnId,
            r.txnid,
            r.order_id,
            r._id,
            r.id,
            r.rechargeId,
            r.ledgerId,
          ].filter(Boolean);
          return targetIds.some(tid => rIds.includes(tid));
        });
      }

      // If no exact ID match, match by timestamp (accounting for UTC vs IST offset) & amount proximity
      if (!matchedRecord && item.createdAt) {
        const itemTime = new Date(item.createdAt).getTime();
        const lAmount = parseFloat(item.txnAmount || item.amount || 0);

        const candidates = allHistory.filter(r => {
          const rTimeVal = r.createdAt || r.date || r.timestamp;
          if (!rTimeVal) return false;
          const rAmount = parseFloat(r.amount || r.rs || r.txnAmount || 0);
          return Math.abs(rAmount - lAmount) <= 15;
        });

        if (candidates.length > 0) {
          const sorted = candidates
            .map(r => {
              const rTimeVal = r.createdAt || r.date || r.timestamp;
              const rTime = new Date(rTimeVal).getTime();
              const rawDiff = Math.abs(itemTime - rTime);
              // Handle UTC vs IST difference (5.5 hrs = 19,800,000 ms)
              const adjustedDiff = Math.min(rawDiff, Math.abs(rawDiff - 19800000));
              return { r, diff: adjustedDiff };
            })
            .sort((a, b) => a.diff - b.diff);

          if (sorted[0] && sorted[0].diff <= 600000) {
            matchedRecord = sorted[0].r;
          }
        }
      }
    }

    // 2. Resolve target mobile / account number
    const targetMobile =
      item.mobile ||
      item.number ||
      item.mobileNumber ||
      item.mobile_no ||
      item.phone ||
      item.consumerNumber ||
      item.account ||
      item.customerID ||
      item.customerId ||
      item.target ||
      item.targetNumber ||
      item.rechargeNumber ||
      item.data?.number ||
      item.data?.mobile ||
      item.details?.number ||
      item.details?.mobile ||
      item.metadata?.number ||
      item.metadata?.mobile ||
      item.meta?.number ||
      item.meta?.mobile ||
      item.txnDesc?.match(/\b[6-9]\d{9}\b/)?.[0] ||
      item.remarks?.match(/\b[6-9]\d{9}\b/)?.[0] ||
      item.narration?.match(/\b[6-9]\d{9}\b/)?.[0] ||
      item.txnName?.match(/\b[6-9]\d{9}\b/)?.[0] ||
      matchedRecord?.number ||
      matchedRecord?.mobile ||
      matchedRecord?.consumerNumber ||
      matchedRecord?.customerID ||
      matchedRecord?.account ||
      '';

    const operatorName =
      matchedRecord?.operatorName ||
      matchedRecord?.provider ||
      matchedRecord?.operator ||
      item.operatorName ||
      item.operator ||
      item.provider ||
      '';

    // 3. Preserve commission note e.g. "(₹0.1 commission applied)"
    const commissionNote =
      item.txnDesc?.match(/\(₹?[0-9.]+\s*commission\s*applied\)/i)?.[0] || '';

    // 4. Format Paid For detail entry to ALWAYS include the mobile number
    let paidForDetail = '';
    if (targetMobile) {
      if (operatorName) {
        paidForDetail = `${operatorName} Recharge - ${targetMobile}${
          commissionNote ? ` ${commissionNote}` : ''
        }`;
      } else {
        paidForDetail = `Recharge - ${targetMobile}${
          commissionNote ? ` ${commissionNote}` : ''
        }`;
      }
    } else {
      paidForDetail =
        item.paidFor ||
        item.txnDesc ||
        item.description ||
        item.remarks ||
        'Wallet Transaction';
    }

    const titleText = operatorName
      ? `${operatorName} Recharge`
      : item.txnName || item.service || 'Wallet Transaction';

    return (
      <View
        style={[
          styles.card,
          {
            backgroundColor: theme.cardBg,
            borderColor: theme.cardBorder,
            ...theme.cardShadow,
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <Text style={[styles.operator, { color: theme.textTitle }]} numberOfLines={1}>
            {titleText}
          </Text>
          {renderTxnTypeBadge(isCredit ? 'credit' : 'debit')}
        </View>

        {targetMobile ? (
          <Text style={[styles.number, { color: theme.textSub }]}>
            {targetMobile}
          </Text>
        ) : null}

        <View style={styles.metaRow}>
          <Text style={[styles.metaLabel, { color: theme.metaLabel }]}>{t('txn id', 'Txn ID')}: </Text>
          <Text style={[styles.metaValue, { color: theme.metaValue }]} numberOfLines={1}>
            {item.txnId || 'N/A'}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <Text style={[styles.metaLabel, { color: theme.metaLabel }]}>{t('txn type', 'Txn Type')}: </Text>
          <View style={styles.inlineTypeBadge}>
            <Icon
              name={isCredit ? 'arrow-bottom-left' : 'arrow-top-right'}
              size={13}
              color={isCredit ? (isDark ? '#4ADE80' : '#15803D') : (isDark ? '#F87171' : '#DC2626')}
              style={styles.typeIcon}
            />
            <Text
              style={[
                styles.metaValue,
                {
                  color: isCredit
                    ? (isDark ? '#4ADE80' : '#15803D')
                    : (isDark ? '#F87171' : '#DC2626'),
                },
              ]}
            >
              {isCredit ? t('credit', 'Credit') : t('debit', 'Debit')}
            </Text>
          </View>
        </View>

        {paidForDetail ? (
          <View style={styles.metaRow}>
            <Text style={[styles.metaLabel, { color: theme.metaLabel }]}>
              {t('paid for', 'Paid For')}:{' '}
            </Text>
            <Text
              style={[styles.metaValue, { color: theme.metaValue }]}
              numberOfLines={2}
            >
              {paidForDetail}
            </Text>
          </View>
        ) : null}

        {item.paidFrom ? (
          <View style={styles.metaRow}>
            <Text style={[styles.metaLabel, { color: theme.metaLabel }]}>
              {t('paid from', 'Paid From')}:{' '}
            </Text>
            <Text style={[styles.metaValue, { color: theme.metaValue }]}>
              {item.paidFrom}
            </Text>
          </View>
        ) : null}

        {(item.openingBalance !== undefined || item.closingBalance !== undefined) && (
          <View
            style={[
              styles.balanceInfoBox,
              {
                backgroundColor: theme.balanceBoxBg,
                borderColor: theme.balanceBoxBorder,
              },
            ]}
          >
            <View style={styles.balanceCol}>
              <Text style={[styles.balanceSubLabel, { color: theme.balanceSubLabel }]}>
                Opening Balance
              </Text>
              <Text style={[styles.balanceSubVal, { color: theme.balanceSubVal }]}>
                ₹{item.openingBalance ?? '0.00'}
              </Text>
            </View>
            <View
              style={[
                styles.balanceDivider,
                { backgroundColor: theme.balanceDivider },
              ]}
            />
            <View style={styles.balanceCol}>
              <Text style={[styles.balanceSubLabel, { color: theme.balanceSubLabel }]}>
                Closing Balance
              </Text>
              <Text
                style={[
                  styles.balanceSubValHighlight,
                  { color: theme.balanceHighlight },
                ]}
              >
                ₹{item.closingBalance ?? '0.00'}
              </Text>
            </View>
          </View>
        )}

        <View style={[styles.cardFooter, { borderTopColor: theme.cardFooterBorder }]}>
          <View style={styles.amountContainer}>
            <Text
              style={[
                styles.amount,
                { color: isCredit ? theme.amountCredit : theme.amountNormal },
              ]}
            >
              {isCredit ? '+' : '-'}₹{item.txnAmount}
            </Text>
            <View
              style={[
                styles.typePill,
                {
                  backgroundColor: isCredit
                    ? (isDark ? 'rgba(34, 197, 94, 0.16)' : '#DCFCE7')
                    : (isDark ? 'rgba(239, 68, 68, 0.16)' : '#FEE2E2'),
                },
              ]}
            >
              <Text
                style={[
                  styles.typePillText,
                  {
                    color: isCredit
                      ? (isDark ? '#4ADE80' : '#15803D')
                      : (isDark ? '#F87171' : '#DC2626'),
                  },
                ]}
              >
                {isCredit ? t('credit', 'Credit') : t('debit', 'Debit')}
              </Text>
            </View>
          </View>
          <Text style={[styles.date, { color: theme.dateColor }]}>
            {item.createdAt ? new Date(item.createdAt).toLocaleString() : ''}
          </Text>
        </View>
      </View>
    );
  };

  // Mobile / DTH / Bills Renderer
  const renderItem = ({ item }) => (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.cardBg,
          borderColor: theme.cardBorder,
          ...theme.cardShadow,
        },
      ]}
    >
      <View style={styles.cardHeader}>
        <Text style={[styles.operator, { color: theme.textTitle }]} numberOfLines={1}>
          {item.operatorName || item.provider || 'Recharge / Bill'}
        </Text>
        {renderStatusBadge(item.status)}
      </View>

      {item.number || item.consumerNumber ? (
        <Text style={[styles.number, { color: theme.textSub }]}>
          {item.number || item.consumerNumber}
        </Text>
      ) : null}

      <View style={styles.metaRow}>
        <Text style={[styles.metaLabel, { color: theme.metaLabel }]}>{t('txn id', 'Txn ID')}: </Text>
        <Text style={[styles.metaValue, { color: theme.metaValue }]} numberOfLines={1}>
          {item.txnId || item.transactionId || 'N/A'}
        </Text>
      </View>

      {item.paidFor ? (
        <View style={styles.metaRow}>
          <Text style={[styles.metaLabel, { color: theme.metaLabel }]}>{t('paid for', 'Paid For')}: </Text>
          <Text style={[styles.metaValue, { color: theme.metaValue }]}>{item.paidFor}</Text>
        </View>
      ) : null}

      {item.paidFrom ? (
        <View style={styles.metaRow}>
          <Text style={[styles.metaLabel, { color: theme.metaLabel }]}>{t('paid from', 'Paid From')}: </Text>
          <Text style={[styles.metaValue, { color: theme.metaValue }]}>{item.paidFrom}</Text>
        </View>
      ) : null}

      <View style={[styles.cardFooter, { borderTopColor: theme.cardFooterBorder }]}>
        <Text style={[styles.amount, { color: theme.amountNormal }]}>₹{item.amount}</Text>

        <Text style={[styles.date, { color: theme.dateColor }]}>
          {item.createdAt ? new Date(item.createdAt).toLocaleString() : ''}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar barStyle="light-content" backgroundColor={theme.headerBg} />

      {/* Top Header with Theme Toggle */}
      <View style={[styles.screenHeader, { backgroundColor: theme.headerBg }]}>
        <TouchableOpacity
          style={[
            styles.headerBtn,
            { backgroundColor: theme.headerBtnBg, borderColor: theme.headerBtnBorder },
          ]}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <MaterialIcon name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.screenTitle}>{t('reports & history', 'Reports & History')}</Text>

        <View style={styles.headerRightPlaceholder} />
      </View>

      {/* ----------------- TABS ----------------- */}
      <View
        style={[
          styles.tabContainer,
          {
            backgroundColor: theme.tabContainerBg,
            borderColor: theme.tabContainerBorder,
          },
        ]}
      >
        {[
          { key: 'mobile', label: t('mobile', 'Mobile') },
          { key: 'dth', label: t('dth', 'DTH') },
          { key: 'bill', label: t('bills', 'Bills') },
          { key: 'Ledger', label: t('ledger', 'Ledger') },
        ].map(tabItem => {
          const isActive = activeTab === tabItem.key;
          return (
            <TouchableOpacity
              key={tabItem.key}
              style={[
                styles.tab,
                isActive && { backgroundColor: theme.tabActiveBg, elevation: 2 },
              ]}
              onPress={() => {
                setActiveTab(tabItem.key);
                setFilteredList([]);
              }}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.tabText,
                  { color: isActive ? theme.tabActiveText : theme.tabInactiveText },
                  isActive && styles.activeTabText,
                ]}
              >
                {tabItem.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* FILTER HEADER */}
      <TouchableOpacity
        style={[
          styles.filterHeader,
          {
            backgroundColor: theme.filterHeaderBg,
            borderColor: theme.filterHeaderBorder,
            ...theme.filterHeaderShadow,
          },
        ]}
        onPress={toggleFilter}
        activeOpacity={0.8}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <MaterialIcon
            name="filter-list"
            size={20}
            color={theme.filterHeaderColor}
            style={{ marginRight: 8 }}
          />
          <Text style={[styles.filterHeaderText, { color: theme.filterHeaderColor }]}>
            {t('filters', 'Filters')}
          </Text>
        </View>
        <Icon
          name={isFilterOpen ? 'chevron-up' : 'chevron-down'}
          size={24}
          color={theme.filterHeaderColor}
        />
      </TouchableOpacity>

      {/* FILTER CONTENT */}
      <Animated.View
        style={[
          styles.filterContainer,
          {
            backgroundColor: theme.filterContainerBg,
            borderColor: theme.filterContainerBorder,
            maxHeight: animatedHeight,
            ...theme.filterContainerShadow,
          },
        ]}
      >
        {isFilterOpen && (
          <View>
            {/* Date Filters */}
            <TouchableOpacity
              style={[
                styles.dateBox,
                {
                  backgroundColor: theme.inputBg,
                  borderColor: theme.inputBorder,
                },
              ]}
              onPress={() => setShowFromPicker(true)}
              activeOpacity={0.8}
            >
              <Text style={[styles.dateText, { color: theme.inputText }]}>
                {fromDate ? new Date(fromDate).toDateString() : t('from date', 'From Date')}
              </Text>
              <Icon name="calendar-month-outline" size={20} color={theme.inputIcon} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.dateBox,
                {
                  backgroundColor: theme.inputBg,
                  borderColor: theme.inputBorder,
                },
              ]}
              onPress={() => setShowToPicker(true)}
              activeOpacity={0.8}
            >
              <Text style={[styles.dateText, { color: theme.inputText }]}>
                {toDate ? new Date(toDate).toDateString() : t('to date', 'To Date')}
              </Text>
              <Icon name="calendar-month-outline" size={20} color={theme.inputIcon} />
            </TouchableOpacity>

            {/* DATE PICKERS */}
            {showFromPicker && (
              <DateTimePicker
                value={fromDate || new Date()}
                mode="date"
                onChange={(e, d) => {
                  setShowFromPicker(false);
                  if (d) setFromDate(d);
                }}
              />
            )}

            {showToPicker && (
              <DateTimePicker
                value={toDate || new Date()}
                mode="date"
                onChange={(e, d) => {
                  setShowToPicker(false);
                  if (d) setToDate(d);
                }}
              />
            )}

            {/* CREDIT / DEBIT DROPDOWN (ONLY FOR LEDGER) */}
            {activeTab === 'Ledger' && (
              <>
                <TouchableOpacity
                  style={[
                    styles.dropdownBox,
                    {
                      backgroundColor: theme.inputBg,
                      borderColor: theme.inputBorder,
                    },
                  ]}
                  onPress={() => setShowTxnDropdown(!showTxnDropdown)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.dropdownText, { color: theme.inputText }]}>
                    {txnType ? txnType.toUpperCase() : 'Select Credit / Debit'}
                  </Text>

                  <Icon
                    name={showTxnDropdown ? 'chevron-up' : 'chevron-down'}
                    size={22}
                    color={theme.inputIcon}
                  />
                </TouchableOpacity>

                {showTxnDropdown && (
                  <View
                    style={[
                      styles.dropdownList,
                      {
                        backgroundColor: theme.dropdownListBg,
                        borderColor: theme.dropdownListBorder,
                      },
                    ]}
                  >
                    {txnOptions.map((item, index) => (
                      <TouchableOpacity
                        key={index}
                        style={[
                          styles.dropdownItem,
                          { borderBottomColor: theme.dropdownItemBorder },
                        ]}
                        onPress={() => {
                          setTxnType(item);
                          setShowTxnDropdown(false);
                        }}
                      >
                        <Text style={[styles.dropdownItemText, { color: theme.dropdownItemText }]}>
                          {item.toUpperCase()}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </>
            )}

            {/* Amount Input */}
            <TextInput
              placeholder="Amount (e.g. 299)"
              placeholderTextColor={theme.inputPlaceholder}
              value={amount}
              keyboardType="numeric"
              onChangeText={setAmount}
              style={[
                styles.input,
                {
                  backgroundColor: theme.inputBg,
                  borderColor: theme.inputBorder,
                  color: theme.inputText,
                },
              ]}
            />

            {/* STATUS DROPDOWN (NOT FOR LEDGER) */}
            {activeTab !== 'Ledger' && (
              <>
                <TouchableOpacity
                  style={[
                    styles.dropdownBox,
                    {
                      backgroundColor: theme.inputBg,
                      borderColor: theme.inputBorder,
                    },
                  ]}
                  onPress={() => setShowStatusDropdown(!showStatusDropdown)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.dropdownText, { color: theme.inputText }]}>
                    {status ? status : 'Select Status'}
                  </Text>
                  <Icon
                    name={showStatusDropdown ? 'chevron-up' : 'chevron-down'}
                    size={22}
                    color={theme.inputIcon}
                  />
                </TouchableOpacity>

                {showStatusDropdown && (
                  <View
                    style={[
                      styles.dropdownList,
                      {
                        backgroundColor: theme.dropdownListBg,
                        borderColor: theme.dropdownListBorder,
                      },
                    ]}
                  >
                    {statusOptions.map((item, index) => (
                      <TouchableOpacity
                        key={index}
                        style={[
                          styles.dropdownItem,
                          { borderBottomColor: theme.dropdownItemBorder },
                        ]}
                        onPress={() => {
                          setStatus(item);
                          setShowStatusDropdown(false);
                        }}
                      >
                        <Text style={[styles.dropdownItemText, { color: theme.dropdownItemText }]}>
                          {item}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </>
            )}

            {/* PROVIDER DROPDOWN */}
            {activeTab !== 'Ledger' && (
              <>
                <TouchableOpacity
                  style={[
                    styles.dropdownBox,
                    {
                      backgroundColor: theme.inputBg,
                      borderColor: theme.inputBorder,
                    },
                  ]}
                  onPress={() => setShowProviderDropdown(!showProviderDropdown)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.dropdownText, { color: theme.inputText }]}>
                    {provider ? provider : 'Select Provider'}
                  </Text>

                  <Icon
                    name={showProviderDropdown ? 'chevron-up' : 'chevron-down'}
                    size={22}
                    color={theme.inputIcon}
                  />
                </TouchableOpacity>

                {showProviderDropdown && (
                  <View
                    style={[
                      styles.dropdownList,
                      {
                        backgroundColor: theme.dropdownListBg,
                        borderColor: theme.dropdownListBorder,
                      },
                    ]}
                  >
                    {providerOptions.map((item, index) => (
                      <TouchableOpacity
                        key={index}
                        style={[
                          styles.dropdownItem,
                          { borderBottomColor: theme.dropdownItemBorder },
                        ]}
                        onPress={() => {
                          setProvider(item);
                          setShowProviderDropdown(false);
                        }}
                      >
                        <Text style={[styles.dropdownItemText, { color: theme.dropdownItemText }]}>
                          {item}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </>
            )}

            {/* Apply / Reset Buttons */}
            <TouchableOpacity
              style={[
                styles.fetchBtn,
                {
                  backgroundColor: theme.btnApplyBg,
                  shadowColor: theme.btnApplyBg,
                },
              ]}
              onPress={applyFilter}
              activeOpacity={0.85}
            >
              <Text style={[styles.fetchBtnText, { color: theme.btnApplyText }]}>
                {t('apply filter', 'Apply Filters')}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.resetBtn,
                {
                  backgroundColor: theme.btnResetBg,
                  borderColor: theme.btnResetBorder,
                },
              ]}
              activeOpacity={0.8}
              onPress={() => {
                setFilteredList([]);
                setAmount('');
                setTxnType('');
                setStatus('');
                setFromDate(null);
                setToDate(null);
              }}
            >
              <Text style={[styles.resetBtnText, { color: theme.btnResetText }]}>
                {t('reset', 'Reset Filters')}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </Animated.View>

      {/* LIST OR NO DATA */}
      <FlatList
        data={currentList}
        keyExtractor={(item, index) => String(item?._id || item?.id || index)}
        renderItem={activeTab === 'Ledger' ? renderLedgerItem : renderItem}
        contentContainerStyle={[
          { paddingBottom: 30, paddingTop: 6 },
          currentList.length === 0 && { flexGrow: 1, justifyContent: 'center' },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#002E6E', '#00BAF2', '#5f259f']}
            tintColor={theme.headerBg || '#002E6E'}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Icon
              name="database-off-outline"
              size={64}
              color={theme.emptyIcon}
            />

            <Text style={[styles.emptyTitle, { color: theme.emptyTitle }]}>
              {t('no transactions found', 'No Data Found')}
            </Text>

            <Text style={[styles.emptySubtitle, { color: theme.emptySubtitle }]}>
              {t(
                'no records to display for this category.',
                'There are no records to display for this category.',
              )}
            </Text>
          </View>
        }
        ListFooterComponent={
          currentList.length > 0 ? (
            <View style={{ marginTop: 20 }}>
              <Footer />
            </View>
          ) : null
        }
      />
    </SafeAreaView>
  );
};

export default ReportsScreen;

// ===================== BASE STYLES ======================
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  screenHeader: {
    paddingTop: Platform.OS === 'ios' ? 12 : 16,
    paddingBottom: 20,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  headerBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  screenTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: 0.2,
    flex: 1,
    textAlign: 'center',
  },
  headerRightPlaceholder: {
    width: 40,
    height: 40,
  },
  tabContainer: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 16,
    marginHorizontal: 14,
    marginBottom: 8,
    borderWidth: 1,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 12,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '700',
  },
  activeTabText: {
    fontWeight: '800',
  },

  filterHeader: {
    marginTop: 6,
    marginHorizontal: 14,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
  },
  filterHeaderText: {
    fontSize: 15,
    fontWeight: '700',
  },

  filterContainer: {
    overflow: 'hidden',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingBottom: 14,
    marginHorizontal: 14,
    marginTop: 6,
    borderWidth: 1,
  },

  dateBox: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: {
    fontWeight: '600',
    fontSize: 14,
  },

  input: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    marginTop: 10,
    fontSize: 15,
    fontWeight: '600',
  },

  fetchBtn: {
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
    elevation: 4,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  fetchBtnText: {
    fontWeight: '800',
    fontSize: 15,
    letterSpacing: 0.3,
  },

  resetBtn: {
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
    borderWidth: 1,
  },
  resetBtnText: {
    fontWeight: '700',
    fontSize: 15,
  },

  dropdownBox: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownText: {
    fontSize: 14,
    fontWeight: '600',
  },
  dropdownList: {
    borderWidth: 1,
    borderRadius: 14,
    marginTop: 6,
    overflow: 'hidden',
  },
  dropdownItem: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  dropdownItemText: {
    fontSize: 14,
    fontWeight: '600',
  },

  /* EMPTY STATE */
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '800',
  },
  emptySubtitle: {
    marginTop: 6,
    fontSize: 14,
    textAlign: 'center',
  },

  /* REPORT CARD */
  card: {
    padding: 16,
    borderRadius: 20,
    marginBottom: 12,
    marginHorizontal: 14,
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
    marginRight: 6,
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  inlineTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeIcon: {
    marginRight: 4,
  },
  operator: {
    fontSize: 16,
    fontWeight: '800',
    flex: 1,
    marginRight: 10,
    letterSpacing: 0.2,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  number: {
    fontSize: 15,
    marginBottom: 8,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  metaLabel: {
    fontSize: 12.5,
    fontWeight: '500',
  },
  metaValue: {
    fontSize: 12.5,
    fontWeight: '700',
    flexShrink: 1,
  },

  /* LEDGER BALANCE BOX */
  balanceInfoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginVertical: 8,
    borderWidth: 1,
  },
  balanceCol: {
    flex: 1,
  },
  balanceDivider: {
    width: 1,
    height: 28,
    marginHorizontal: 10,
  },
  balanceSubLabel: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  balanceSubVal: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 2,
  },
  balanceSubValHighlight: {
    fontSize: 14,
    fontWeight: '800',
    marginTop: 2,
  },

  /* CARD FOOTER */
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 10,
    marginTop: 8,
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  amount: {
    fontSize: 20,
    fontWeight: '900',
  },
  typePill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: 8,
  },
  typePillText: {
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  date: {
    fontSize: 12,
    textAlign: 'right',
    maxWidth: '65%',
    fontWeight: '600',
  },
});
