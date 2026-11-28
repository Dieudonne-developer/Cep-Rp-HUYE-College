import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Linking,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { AppHeader } from '../../components/AppHeader';
import { API_BASE_URL } from '../../config/api';

interface SupportItem {
  id: string;
  title?: string;
  kind?: string;
  description?: string;
  details?: string;
  url?: string;
}

interface BankInfo {
  bankName?: string;
  accountNumber?: string;
  accountName?: string;
  swiftCode?: string;
  [key: string]: any;
}

interface MobileMoneyInfo {
  provider?: string;
  number?: string;
  name?: string;
  [key: string]: any;
}

interface SupportDoc {
  title?: string;
  description?: string;
  bank?: BankInfo;
  mobileMoney?: MobileMoneyInfo;
  onlineDonationNote?: string;
}

interface FamilySupportScreenProps {
  group: string;
  groupLabel: string;
}

const isGlobalGroup = (group: string) => group === 'cepier';

export const FamilySupportScreen: React.FC<FamilySupportScreenProps> = ({ group, groupLabel }) => {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [supportDoc, setSupportDoc] = useState<SupportDoc | null>(null);
  const [items, setItems] = useState<SupportItem[]>([]);

  useEffect(() => {
    fetchSupportData();
  }, [group]);

  const fetchSupportData = async () => {
    try {
      setLoading(true);
      setError(null);

      const docUrl = isGlobalGroup(group)
        ? `${API_BASE_URL}/api/home/support`
        : `${API_BASE_URL}/api/home/support/${group}`;
      const itemsUrl = `${API_BASE_URL}/api/home/support-items?group=${group}`;

      const [docRes, itemsRes] = await Promise.all([
        fetch(docUrl).then(r => r.json()).catch(() => null),
        fetch(itemsUrl).then(r => r.json()).catch(() => null),
      ]);

      if (docRes?.success) {
        setSupportDoc(docRes.support || {});
      }
      if (itemsRes?.success && Array.isArray(itemsRes.items)) {
        setItems(itemsRes.items);
      }
    } catch (err: any) {
      console.error('Error fetching support data:', err);
      setError(err.message || 'Failed to load support information');
    } finally {
      setLoading(false);
    }
  };

  const openUrl = async (url?: string) => {
    if (!url) return;
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) await Linking.openURL(url);
    } catch (err) {
      console.error('Error opening URL:', err);
    }
  };

  const renderSupportDoc = () => {
    if (!supportDoc) return null;
    const bank = supportDoc.bank || {};
    const mobileMoney = supportDoc.mobileMoney || {};
    const hasBank = bank.bankName || bank.accountNumber || bank.accountName || Object.keys(bank).length > 0;
    const mmEntries = Object.entries(mobileMoney).filter(([, v]) => v != null && v !== '');
    const hasMobile = mobileMoney.provider || mobileMoney.number || mobileMoney.name || mmEntries.length > 0;
    const hasNote = !!supportDoc.onlineDonationNote;
    if (!hasBank && !hasMobile && !hasNote && !supportDoc.title && !supportDoc.description) return null;

    const mmLabel = (key: string) => key.charAt(0).toUpperCase() + key.slice(1);

    return (
      <View style={styles.docCard}>
        {supportDoc.title ? <Text style={styles.docTitle}>{supportDoc.title}</Text> : null}
        {supportDoc.description ? <Text style={styles.docDesc}>{supportDoc.description}</Text> : null}
        {hasBank && (
          <View style={styles.infoBlock}>
            <Text style={styles.infoLabel}>Bank</Text>
            {bank.bankName ? <Text style={styles.infoValue}>Bank: {bank.bankName}</Text> : null}
            {bank.accountNumber ? <Text style={styles.infoValue}>Account: {bank.accountNumber}</Text> : null}
            {bank.accountName ? <Text style={styles.infoValue}>Name: {bank.accountName}</Text> : null}
            {bank.swiftCode ? <Text style={styles.infoValue}>SWIFT: {bank.swiftCode}</Text> : null}
          </View>
        )}
        {hasMobile && (
          <View style={styles.infoBlock}>
            <Text style={styles.infoLabel}>Mobile Money</Text>
            {mobileMoney.provider && mobileMoney.number ? (
              <Text style={styles.infoValue}>{mobileMoney.provider}: {mobileMoney.number}{mobileMoney.name ? ` (${mobileMoney.name})` : ''}</Text>
            ) : (
              mmEntries.map(([key, value]) => (
                <Text key={key} style={styles.infoValue}>{mmLabel(key)}: {String(value)}</Text>
              ))
            )}
          </View>
        )}
        {hasNote ? <Text style={styles.docDesc}>{supportDoc.onlineDonationNote}</Text> : null}
      </View>
    );
  };

  const renderItems = () => {
    if (items.length === 0) return null;
    return items.map((item) => (
      <View key={item.id} style={styles.itemCard}>
        <View style={styles.itemHeader}>
          <Text style={styles.itemTitle}>{item.title || 'Support'}</Text>
          {item.kind ? <Text style={styles.kindBadge}>{item.kind}</Text> : null}
        </View>
        {item.description ? <Text style={styles.itemDesc}>{item.description}</Text> : null}
        {item.details ? <Text style={styles.itemDetails}>{item.details}</Text> : null}
        {item.url ? (
          <TouchableOpacity style={styles.linkButton} onPress={() => openUrl(item.url)}>
            <Text style={styles.linkButtonText}>Open Link</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    ));
  };

  const hasDoc = renderSupportDoc() !== null;
  const hasItems = items.length > 0;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <AppHeader onMenuPress={() => (navigation as any).openDrawer?.()} />
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color="#2735F5" />
            <Text style={styles.loadingText}>Loading support information...</Text>
          </View>
        ) : error ? (
          <View style={styles.center}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={fetchSupportData}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : !hasDoc && !hasItems ? (
          <View style={styles.center}>
            <Text style={styles.emptyText}>No support information available for {groupLabel}.</Text>
          </View>
        ) : (
          <>
            {renderSupportDoc()}
            {hasItems && <Text style={styles.sectionTitle}>Support Options</Text>}
            {renderItems()}
          </>
        )}
        <View style={{ height: 88 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fb' },
  scroll: { flex: 1 },
  scrollContent: { padding: 16 },
  center: { alignItems: 'center', paddingVertical: 40 },
  loadingText: { marginTop: 12, color: '#6b7280' },
  errorText: { color: '#dc2626', textAlign: 'center', marginBottom: 16 },
  emptyText: { color: '#6b7280', textAlign: 'center' },
  retryButton: {
    backgroundColor: '#2735F5',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: { color: '#fff', fontWeight: '600' },
  docCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  docTitle: { fontSize: 18, fontWeight: '700', color: '#111827', marginBottom: 8 },
  docDesc: { fontSize: 14, color: '#4b5563', marginBottom: 12, lineHeight: 20 },
  infoBlock: { marginTop: 8 },
  infoLabel: { fontSize: 13, fontWeight: '700', color: '#2735F5', marginBottom: 4 },
  infoValue: { fontSize: 14, color: '#374151', marginBottom: 2 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
    marginTop: 4,
  },
  itemCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  itemTitle: { fontSize: 16, fontWeight: '700', color: '#111827', flex: 1 },
  kindBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: '#2735F5',
    backgroundColor: '#eef2ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    overflow: 'hidden',
    textTransform: 'uppercase',
  },
  itemDesc: { fontSize: 14, color: '#4b5563', lineHeight: 20, marginBottom: 8 },
  itemDetails: { fontSize: 13, color: '#6b7280', lineHeight: 18, marginBottom: 8 },
  linkButton: {
    backgroundColor: '#2735F5',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  linkButtonText: { color: '#fff', fontWeight: '700' },
});
