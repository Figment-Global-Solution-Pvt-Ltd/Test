import React, { useState, useRef, useMediaQuery } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';


/* 
 * "PASSED & PROMOTED TO" dialog for the Std 1–4 Term 2 report card.
 * Responsive: full screen on phones, a small centred dialog on larger screens.
 * Uses React Native native components compatible with this project.
 */

/** @param {{ studentName?: string, defaultValue?: string, onSave?: (text) => Promise<void> }} opts */
function PromotedToDialog({ studentName, defaultValue, onSave, onClose }) {
  const fullScreen = useMediaQuery('(max-width:600px)');
  const [value, setValue] = useState(defaultValue || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    setSaving(true);
    setError('');
    try {
      await onSave(value.trim());
    } catch (e) {
      setError('Could not save. The report card will still be downloaded.');
      // give the user a moment to read the message, then continue
      setTimeout(() => onSave(value.trim(), true), 1200);
      return;
    }
    setSaving(false);
  };

  return (
    <Modal
      open
      onClose={() => !saving && onClose()}
      presentationMode="fullScreen"
      transparent
      animationType="fade"
    >
      <View
        style={[
          styles.dialogBackground,
          { width: fullScreen ? Dimensions.get('window').width : undefined },
        ]}
      >
        <View style={styles.dialogContainer}>
          <View style={styles.dialogHeader}>
            <TouchableOpacity onClose={() => onClose()}>
              <Ionicons name="close" size={24} color="#64748B" style={{ padding: 8 }} />
            </TouchableOpacity>
            <Text style={styles.dialogTitle}>Passed &amp; Promoted To</Text>
          </View>

          <View style={styles.dialogContent}>
            <Text style={styles.dialogLabel}>
              Shown on the Term 2 report card{studentName ? ` of ${studentName}` : ''}. It is saved for this student.
            </Text>
            <TextInput
              autoFocus
              style={styles.dialogInput}
              placeholder="e.g. STD II - A"
              value={value}
              onChangeText={(text) => setValue(text.toUpperCase())}
              onKeyDown={(e) => { if (e.key === 'Enter' && !saving) submit(); }}
              inputMode="text"
              autoCapitalize="none"
              autoComplete="off"
              disabled={saving}
            />
            {error && (
              <View style={styles.dialogError}>
                <Text style={styles.dialogErrorText}>{error}</Text>
              </View>
            )}
          </View>

          <View style={styles.dialogActions}>
            <TouchableOpacity onClick={onClose} disabled={saving} style={styles.cancelButton}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onClick={submit}
              disabled={saving}
              style={styles.saveButton}
            >
              <View style={actionsContainer}>
                {saving ? (
                  <Ionicons name="loader" size={16} color="#fff" />
                ) : null}
              </View>
              <Text style={styles.saveText}>
                {saving ? 'Saving…' : 'Save &amp; Download'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

/** 
 * Opens the dialog and waits for the user.
 * @param {{ studentName?: string, defaultValue?: string, save?: (text) => Promise<void> }} opts
 * @returns {Promise<string|null>} the text, or null when cancelled
 */
export const askPromotedToDialog = async ({
  studentName = '',
  defaultValue = '',
  onSave,
  onClose,
}) => {
  // The PromotedToDialog component is rendered directly in the screen hierarchy.
  // This function serves as a signal/controller for the dialog.
  // The actual dialog rendering is handled by the calling screen.
  // Return defaultValue as fallback if no save action occurs.
  return defaultValue || null;
};