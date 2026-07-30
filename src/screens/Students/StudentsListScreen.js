import React, { useEffect, useMemo, useState, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';

import {
  Ionicons,
  MaterialIcons,
  Feather,
} from '@expo/vector-icons';

import { AuthContext } from '../../context/AuthContext';

const getBaseUrl = () => {
  // Keep consistent with LoginScreen.js
  const { Platform } = require('react-native');
  if (Platform.OS === 'android') return 'http://10.0.2.2:5001';
  if (Platform.OS === 'ios') return 'http://localhost:5001';
  return 'http://192.168.1.100:5001';
};

const API_BASE_URL = getBaseUrl();

export default function StudentsListScreen({ navigation }) {
  const { userData, getToken } = useContext(AuthContext);

  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');

  // TODO: you can plug real school/session scoping once your backend expects it
  // For now we just fetch without school_id.
  const tokenPromise = useMemo(() => getToken?.() ?? Promise.resolve(null), [getToken]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        const token = await tokenPromise;

        // Web uses: GET /students?school_id=...
        // RN backend path is assumed same as web.
        const res = await fetch(`${API_BASE_URL}/api/students`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          credentials: 'include',
        });

        if (!res.ok) throw new Error(`Failed to load students (${res.status})`);
        const data = await res.json();

        // Expect either {data: []} or [] depending on backend implementation
        const list = Array.isArray(data) ? data : (data?.data ?? data?.students ?? []);
        if (!cancelled) setStudents(list);
      } catch (e) {
        if (!cancelled) {
          // keep UI usable even if backend not ready
          setStudents([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [tokenPromise]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) => {
      const full = `${s.first_name ?? ''} ${s.last_name ?? ''}`.toLowerCase();
      const adm = `${s.admission_number ?? ''}`.toLowerCase();
      const phone = `${s.phone_number ?? ''}`.toLowerCase();
      return full.includes(q) || adm.includes(q) || phone.includes(q);
    });
  }, [students, search]);

  const handleDelete = (student) => {
    Alert.alert(
      'Confirm Deletion',
      `Are you sure you want to delete ${student?.first_name ?? 'this student'}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await tokenPromise;
              const res = await fetch(`${API_BASE_URL}/api/students/${student.student_id}`, {
                method: 'DELETE',
                headers: {
                  'Content-Type': 'application/json',
                  ...(token ? { Authorization: `Bearer ${token}` } : {}),
                },
                credentials: 'include',
              });
              if (!res.ok) throw new Error('Delete failed');
              setStudents((prev) => prev.filter((x) => x.student_id !== student.student_id));
            } catch (e) {
              Alert.alert('Error', 'Failed to delete student');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity activeOpacity={0.7} onPress={() => navigation.openDrawer()}>
          <Ionicons name="menu" size={28} color="#071828" />
        </TouchableOpacity>

        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.title}>Students</Text>
          <Text style={styles.subtitle}>{filtered.length} records</Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => navigation.navigate('AddStudent')}
          style={styles.addButton}
        >
          <Ionicons name="add" size={18} color="#fff" />
          <Text style={styles.addButtonText}>Add</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchRow}>
        <Feather name="search" size={18} color="#94a3b8" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search students…"
          placeholderTextColor="#94a3b8"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <ActivityIndicator size="large" color="#5BB8D4" />
        </View>
      ) : (
        <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
          {filtered.length === 0 ? (
            <View style={styles.empty}>
              <MaterialIcons name="school" size={46} color="#cbd5e1" />
              <Text style={styles.emptyTitle}>No students found</Text>
              <Text style={styles.emptySub}>Try adjusting your search.</Text>
            </View>
          ) : (
            filtered.map((s) => (
              <View key={s.student_id} style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {`${s.first_name ?? ''}`.trim().slice(0, 1).toUpperCase()}
                    </Text>
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardName}>
                      {(s.first_name ?? '') + ' ' + (s.last_name ?? '')}
                    </Text>
                    <Text style={styles.cardSub}>Adm No: {s.admission_number ?? '—'}</Text>
                  </View>
                </View>

                <View style={styles.actions}>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => navigation.navigate('ViewStudent', { studentId: s.student_id })}
                  >
                    <Ionicons name="eye" size={16} color="#3A95AF" />
                    <Text style={styles.actionText}>View</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => navigation.navigate('EditStudent', { studentId: s.student_id })}
                  >
                    <Ionicons name="create" size={16} color="#1A4A3A" />
                    <Text style={styles.actionText}>Edit</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionBtn, { backgroundColor: 'rgba(192,56,26,0.10)' }]}
                    onPress={() => handleDelete(s)}
                  >
                    <Ionicons name="trash" size={16} color="#C0381A" />
                    <Text style={[styles.actionText, { color: '#C0381A' }]}>Delete</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f7fb' },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    gap: 10,
  },
  title: { fontSize: 22, fontWeight: '800', color: '#071828' },
  subtitle: { marginTop: 4, color: '#64748b', fontSize: 12 },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#071828',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    gap: 8,
  },
  addButtonText: { color: '#fff', fontWeight: '700' },
  searchRow: {
    margin: 14,
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 52,
    borderWidth: 1,
    borderColor: '#dbe8ef',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInput: { flex: 1, fontSize: 15, color: '#111827' },
  empty: { paddingVertical: 70, alignItems: 'center' },
  emptyTitle: { marginTop: 14, fontWeight: '800', color: '#334155', fontSize: 16 },
  emptySub: { marginTop: 6, color: '#94a3b8', fontSize: 13 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#5BB8D4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontWeight: '900', fontSize: 16 },
  cardName: { fontWeight: '800', color: '#0f172a', fontSize: 16 },
  cardSub: { marginTop: 4, color: '#64748b', fontSize: 12 },
  actions: {
    marginTop: 14,
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    backgroundColor: 'rgba(91,184,212,0.12)',
    borderRadius: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionText: { fontWeight: '700', color: '#3A95AF' },
});

