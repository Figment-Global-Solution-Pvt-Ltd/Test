import React, { useContext, useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';

import { AuthContext } from '../../context/AuthContext';

const getBaseUrl = () => {
  const { Platform } = require('react-native');
  if (Platform.OS === 'android') return 'http://10.0.2.2:5001';
  if (Platform.OS === 'ios') return 'http://localhost:5001';
  return 'http://192.168.1.100:5001';
};

const API_BASE_URL = getBaseUrl();

export default function ViewStudentScreen({ navigation, route }) {
  const { getToken } = useContext(AuthContext);
  const studentId = route?.params?.studentId;
  const tokenPromise = useMemo(() => getToken?.() ?? Promise.resolve(null), [getToken]);

  const [loading, setLoading] = useState(true);
  const [student, setStudent] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        const token = await tokenPromise;

        const res = await fetch(`${API_BASE_URL}/api/students/${studentId}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          credentials: 'include',
        });

        if (!res.ok) throw new Error('Failed to load student');
        const data = await res.json();
        const s = data?.data ?? data?.student ?? data;
        if (!cancelled) setStudent(s);
      } catch {
        if (!cancelled) setStudent(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    if (studentId) load();
    return () => { cancelled = true; };
  }, [studentId, tokenPromise]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity activeOpacity={0.7} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#111827" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.title}>Student Details</Text>
          <Text style={styles.subtitle}>{student ? `${student.first_name ?? ''} ${student.last_name ?? ''}`.trim() : '—'}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {loading ? (
          <View style={{ paddingVertical: 40 }}>
            <ActivityIndicator size="large" color="#5BB8D4" />
          </View>
        ) : !student ? (
          <View style={styles.emptyBox}>
            <MaterialIcons name="school" size={46} color="#cbd5e1" />
            <Text style={styles.emptyTitle}>Student not found</Text>
          </View>
        ) : (
          <>
            <View style={styles.card}>
              <View style={styles.sectionTitleRow}>
                <MaterialIcons name="person" size={22} color="#0C1A22" />
                <Text style={styles.sectionTitle}>Personal</Text>
              </View>

              <KV label="Admission No." value={student.admission_number ?? '—'} />
              <KV label="First Name" value={student.first_name ?? '—'} />
              <KV label="Last Name" value={student.last_name ?? '—'} />
              <KV label="Gender" value={student.gender ?? '—'} />
              <KV label="Phone" value={student.phone_number ?? '—'} />
              <KV label="Email" value={student.email ?? '—'} />
            </View>

            <View style={[styles.card, { marginTop: 14 }]}>
              <View style={styles.sectionTitleRow}>
                <MaterialIcons name="school" size={22} color="#0C1A22" />
                <Text style={styles.sectionTitle}>Academics</Text>
              </View>

              <KV label="Class ID" value={student.class_id ?? '—'} />
              <KV label="Section ID" value={student.section_id ?? '—'} />
              <KV label="Admission Type" value={student.admission_type ?? '—'} />
              <KV label="Status" value={student.status ?? '—'} />
            </View>

            <TouchableOpacity
              onPress={() => navigation.navigate('EditStudent', { studentId: student.student_id ?? studentId })}
              style={styles.primaryBtn}
              activeOpacity={0.85}
            >
              <Ionicons name="create" size={18} color="#fff" />
              <Text style={styles.primaryBtnText}>Edit Student</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function KV({ label, value }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{String(value ?? '—')}</Text>
    </View>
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
  },
  title: { fontSize: 22, fontWeight: '800', color: '#111827' },
  subtitle: { marginTop: 4, color: '#64748b', fontSize: 12 },
  emptyBox: { backgroundColor: '#fff', borderRadius: 18, padding: 20, alignItems: 'center' },
  emptyTitle: { marginTop: 10, fontWeight: '800', color: '#111827' },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 16, borderWidth: 1, borderColor: '#e2e8f0' },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#0C1A22' },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderTopWidth: 1, borderTopColor: 'rgba(226,232,240,0.8)' },
  label: { color: '#64748b', fontSize: 12, fontWeight: '800' },
  value: { color: '#0f172a', fontSize: 14, fontWeight: '700', flex: 1, textAlign: 'right' },
  primaryBtn: {
    marginTop: 16,
    backgroundColor: '#071828',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
  },
  primaryBtnText: { color: '#fff', fontWeight: '800' },
});

