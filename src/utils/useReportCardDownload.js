// src/hooks/useReportCardDownload.js
import React, { useRef, useState, useCallback } from 'react';
import { Alert, Modal, View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { API_URL } from '@env';
import {
  renderReportCardPdf, normalizeReportData, suggestPrimaryPromotedTo,
} from '../utils/reportCardPdf';
import { saveFileToDevice, chooseDownloadFolder } from '../utils/downloadStorage';

/**
 * const { downloadStudentReport, exportingStudentId, changeDownloadFolder, promotedToModal } =
 *   useReportCardDownload({ headers, classId, selectedTerm });
 *
 * headers      – the same auth headers you already build ({ Authorization, Cookie })
 * skipPrompt   – true for student portal (never asks "Passed & Promoted To", prints the saved value)
 */
export default function useReportCardDownload({ headers = {}, classId, selectedTerm, skipPrompt = false }) {
  const [exportingStudentId, setExportingStudentId] = useState(null);
  const [prompt, setPrompt] = useState(null); // { studentName, value }
  const resolver = useRef(null);

  const askPromotedTo = (studentName, defaultValue) =>
    new Promise((resolve) => {
      resolver.current = resolve;
      setPrompt({ studentName, value: defaultValue || '' });
    });
  const closePrompt = (result) => {
    setPrompt(null);
    if (resolver.current) resolver.current(result);
    resolver.current = null;
  };

  const downloadStudentReport = useCallback(async (studentId, studentIdForFetch = studentId) => {
    if (!selectedTerm || !classId) return;
    setExportingStudentId(studentId);
    try {
      const url = `${API_URL}/exams/report-card-data?class_id=${classId}&term_id=${selectedTerm}&student_id=${studentIdForFetch}`;
      const res = await fetch(url, { headers });
      if (!res.ok) throw new Error(`Failed to fetch report data (${res.status})`);
      let reportData = normalizeReportData(await res.json());
      if (__DEV__) console.log('[reportCard] layout_mode:', reportData.layout_mode, 'keys:', Object.keys(reportData));

      // Std 1–4 Term 2: staff confirm "Passed & Promoted To" (saved for the student), like the web dialog
      if (reportData.layout_mode === 'primary_term2' && !skipPrompt) {
        const p = reportData.primary || {};
        const st = reportData.student || {};
        const answer = await askPromotedTo(
          p.name || st.name || '',
          p.promoted_to || suggestPrimaryPromotedTo(st.class_name, st.section_name),
        );
        if (answer === null) return; // cancelled
        if (p.student_id && p.term_id) {
          await fetch(`${API_URL}/exams/report-card-promoted-to`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', ...headers },
            body: JSON.stringify({ student_id: p.student_id, term_id: p.term_id, promoted_to: answer }),
          });
        }
        reportData = { ...reportData, primary: { ...p, promoted_to: answer } };
      }

      const { uri, fileName } = await renderReportCardPdf(reportData);
      const result = await saveFileToDevice({ fileUri: uri, fileName, mime: 'application/pdf' });
      if (result.saved && !result.shared) Alert.alert('Saved', `Report card saved:\n${fileName}`);
    } catch (e) {
      Alert.alert('Error', e.message || 'Failed to generate report card.');
    } finally {
      setExportingStudentId(null);
    }
  }, [headers, classId, selectedTerm, skipPrompt]);

  const changeDownloadFolder = useCallback(async () => {
    const dir = await chooseDownloadFolder();
    if (dir) Alert.alert('Done', 'Downloads will now be saved to the folder you chose.');
  }, []);

  const promotedToModal = (
    <Modal visible={!!prompt} transparent animationType="fade" onRequestClose={() => closePrompt(null)}>
      <View style={st.overlay}>
        <View style={st.box}>
          <Text style={st.title}>Passed & Promoted To</Text>
          {prompt?.studentName ? <Text style={st.sub}>{prompt.studentName}</Text> : null}
          <TextInput
            style={st.input} autoCapitalize="characters" placeholder="e.g. STD II - A"
            value={prompt?.value || ''} onChangeText={(t) => setPrompt((p) => ({ ...p, value: t }))}
          />
          <View style={st.row}>
            <TouchableOpacity style={[st.btn, { backgroundColor: '#F1F5F9' }]} onPress={() => closePrompt(null)}>
              <Text style={{ fontWeight: '700', color: '#475569' }}>Cancel</Text></TouchableOpacity>
            <TouchableOpacity style={[st.btn, { backgroundColor: '#0C1A22' }]} onPress={() => closePrompt((prompt?.value || '').trim())}>
              <Text style={{ fontWeight: '700', color: '#fff' }}>Save & Download</Text></TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  return { downloadStudentReport, exportingStudentId, changeDownloadFolder, promotedToModal };
}

const st = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 24 },
  box: { backgroundColor: '#fff', borderRadius: 16, padding: 20 },
  title: { fontSize: 18, fontWeight: '800', color: '#0C1A22' },
  sub: { color: '#64748B', marginTop: 2, marginBottom: 10 },
  input: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 8, padding: 10, fontSize: 16, marginVertical: 10 },
  row: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8 },
  btn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 8 },
});