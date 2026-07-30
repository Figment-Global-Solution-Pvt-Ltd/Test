import React, { useContext, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';

import { Ionicons, MaterialIcons } from '@expo/vector-icons';

import { AuthContext } from '../../context/AuthContext';

const getBaseUrl = () => {
  const { Platform } = require('react-native');
  if (Platform.OS === 'android') return 'http://10.0.2.2:5001';
  if (Platform.OS === 'ios') return 'http://localhost:5001';
  return 'http://192.168.1.100:5001';
};

const API_BASE_URL = getBaseUrl();

const emptyForm = {
  admission_number: '',
  first_name: '',
  last_name: '',
  phone_number: '',
  email: '',
  gender: 'Male',
  class_id: '',
  section_id: '',
};

export default function AddStudentScreen({ navigation, route }) {
  const { userData, getToken } = useContext(AuthContext);
  const tokenPromise = useMemo(() => getToken?.() ?? Promise.resolve(null), [getToken]);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (!userData) return;
    setLoading(false);
  }, [userData]);

  const handleChange = (key, value) => {
    setError('');
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async () => {
    const first = form.first_name.trim();
    const last = form.last_name.trim();

    if (!first || !last) {
      setError('First name and last name are required');
      return;
    }

    setSaving(true);
    try {
      const token = await tokenPromise;

      // Web sends { ...form, school_id, session_id }
      // RN currently doesn\'t have school/session scoping in navigation.
      // We send what we have; backend can treat missing fields appropriately.
      const payload = {
        admission_number: form.admission_number || undefined,
        first_name: first,
        last_name: last,
        phone_number: form.phone_number || undefined,
        email: form.email || undefined,
        gender: form.gender || undefined,
        class_id: form.class_id || undefined,
        section_id: form.section_id || undefined,
      };

      const res = await fetch(`${API_BASE_URL}/api/students`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const t = await res.text().catch(() => '');
        throw new Error(t || `Failed to create student (${res.status})`);
      }

      navigation.navigate('Students');
      Alert.alert('Success', 'Student added successfully');
    } catch (e) {
      setError(e.message || 'Failed to add student');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity activeOpacity={0.7} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#111827" />
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.title}>Add Student</Text>
          <Text style={styles.subtitle}>Create new student record</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.sectionTitleRow}>
          <MaterialIcons name="school" size={22} color="#0C1A22" />
          <Text style={styles.sectionTitle}>Personal Details</Text>
        </View>

        <Field label="Admission Number">
          <TextInput
            style={styles.input}
            value={form.admission_number}
            onChangeText={(t) => handleChange('admission_number', t)}
            placeholder="Admission / Register no"
          />
        </Field>

        <Field label="First Name" required>
          <TextInput
            style={styles.input}
            value={form.first_name}
            onChangeText={(t) => handleChange('first_name', t)}
            placeholder="First name"
          />
        </Field>

        <Field label="Last Name" required>
          <TextInput
            style={styles.input}
            value={form.last_name}
            onChangeText={(t) => handleChange('last_name', t)}
            placeholder="Last name / surname"
          />
        </Field>

        <Field label="Phone Number">
          <TextInput
            style={styles.input}
            value={form.phone_number}
            onChangeText={(t) => handleChange('phone_number', t)}
            placeholder="Phone"
            keyboardType="phone-pad"
          />
        </Field>

        <Field label="Email">
          <TextInput
            style={styles.input}
            value={form.email}
            onChangeText={(t) => handleChange('email', t)}
            placeholder="Email"
            keyboardType="email-address"
          />
        </Field>

        <View style={styles.sectionTitleRow}>
          <MaterialIcons name="edit" size={22} color="#0C1A22" />
          <Text style={styles.sectionTitle}>Academic Details (optional)</Text>
        </View>

        <Field label="Class ID">
          <TextInput
            style={styles.input}
            value={form.class_id}
            onChangeText={(t) => handleChange('class_id', t)}
            placeholder="class_id"
            keyboardType="number-pad"
          />
        </Field>

        <Field label="Section ID">
          <TextInput
            style={styles.input}
            value={form.section_id}
            onChangeText={(t) => handleChange('section_id', t)}
            placeholder="section_id"
            keyboardType="number-pad"
          />
        </Field>

        <TouchableOpacity
          onPress={handleSubmit}
          disabled={saving}
          activeOpacity={0.85}
          style={[styles.primaryBtn, saving ? { opacity: 0.7 } : null]}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="save" size={18} color="#fff" />
              <Text style={styles.primaryBtnText}>Save Student</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function Field({ label, required, children }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.label}>
        {label}
        {required ? ' *' : ''}
      </Text>
      {children}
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
  errorBox: {
    backgroundColor: 'rgba(192,56,26,0.08)',
    borderColor: 'rgba(192,56,26,0.25)',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  errorText: { color: '#C0381A', fontWeight: '700' },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8, marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: '#0C1A22' },
  label: { fontSize: 12, fontWeight: '800', color: '#64748b', marginBottom: 8 },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#dbe8ef',
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 15,
  },
  primaryBtn: {
    marginTop: 14,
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

