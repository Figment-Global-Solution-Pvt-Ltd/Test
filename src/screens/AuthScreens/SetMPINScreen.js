
// ==================



// screens/AuthScreens/SetMPINScreen.js
import React, { useState, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../../context/AuthContext";

const { width } = Dimensions.get("window");

export default function SetMPINScreen({ navigation }) {
  const { setMPIN, skipMPIN } = useContext(AuthContext);
  const [pin, setPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (pin.length !== 4 || confirmPin.length !== 4) {
      Alert.alert("Validation", "Please enter a 4-digit PIN.");
      return;
    }
    if (pin !== confirmPin) {
      Alert.alert("Validation", "PINs do not match.");
      return;
    }
    setLoading(true);
    const success = await setMPIN(pin);
    setLoading(false);
    if (success) {
      Alert.alert("Success", "MPIN set successfully.");
      // ✅ No navigation needed – AuthNavigator will show MainApp
      // because mpinVerified becomes true and hasMPIN becomes true.
    } else {
      Alert.alert("Error", "Failed to set MPIN. Please try again.");
    }
  };

  const handleSkip = async () => {
    await skipMPIN();
    // ✅ AuthNavigator will show MainApp because mpinVerified becomes true
    Alert.alert("MPIN Skipped", "You can set it later from settings.");
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <View style={styles.content}>
          <View style={styles.iconContainer}>
            <Ionicons name="shield-checkmark" size={56} color="#5BB8D4" />
          </View>
          <Text style={styles.title}>Set MPIN</Text>
          <Text style={styles.subtitle}>
            Enter a 4-digit PIN to secure your app.
          </Text>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.pinInput}
              value={pin}
              onChangeText={(text) => setPin(text.replace(/[^0-9]/g, "").slice(0, 4))}
              keyboardType="numeric"
              maxLength={4}
              secureTextEntry
              placeholder="Enter PIN"
              placeholderTextColor="#94A3B8"
              autoFocus
            />
            <TextInput
              style={styles.pinInput}
              value={confirmPin}
              onChangeText={(text) => setConfirmPin(text.replace(/[^0-9]/g, "").slice(0, 4))}
              keyboardType="numeric"
              maxLength={4}
              secureTextEntry
              placeholder="Confirm PIN"
              placeholderTextColor="#94A3B8"
            />
          </View>

          <TouchableOpacity
            style={[styles.submitButton, (pin.length !== 4 || confirmPin.length !== 4) && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={pin.length !== 4 || confirmPin.length !== 4 || loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>Set MPIN</Text>
            )}
          </TouchableOpacity>

          {/* <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
            <Text style={styles.skipButtonText}>Skip for now</Text>
          </TouchableOpacity> */}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC" },
  keyboardView: { flex: 1 },
  content: { flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 24 },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(91,184,212,0.12)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  title: { fontSize: 24, fontWeight: "800", color: "#0C1A22", marginBottom: 8 },
  subtitle: { fontSize: 14, color: "#64748B", textAlign: "center", marginBottom: 30 },
  inputContainer: { width: "100%", gap: 12, marginBottom: 24 },
  pinInput: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 18,
    textAlign: "center",
    letterSpacing: 8,
    backgroundColor: "#fff",
    color: "#0C1A22",
    width: "100%",
  },
  submitButton: {
    backgroundColor: "#0C1A22",
    paddingVertical: 14,
    borderRadius: 10,
    width: "100%",
    alignItems: "center",
  },
  submitButtonDisabled: { opacity: 0.5 },
  submitButtonText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  skipButton: { marginTop: 16 },
  skipButtonText: { color: "#64748B", fontSize: 14, fontWeight: "600" },
});

