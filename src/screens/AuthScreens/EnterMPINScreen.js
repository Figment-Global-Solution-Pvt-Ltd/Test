
// =========


// screens/AuthScreens/EnterMPINScreen.js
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

export default function EnterMPINScreen({ navigation }) {
  const { verifyMPIN, clearMPIN } = useContext(AuthContext);
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);

  const handleVerify = async () => {
    if (pin.length !== 4) {
      Alert.alert("Validation", "Please enter your 4-digit PIN.");
      return;
    }
    setLoading(true);
    const valid = await verifyMPIN(pin);
    setLoading(false);
    if (valid) {
      // ✅ No navigation needed – AuthNavigator will show MainApp
      // because mpinVerified becomes true.
    } else {
      Alert.alert("Invalid PIN", "The PIN you entered is incorrect.");
      setPin("");
    }
  };

  const handleForgot = () => {
    Alert.alert(
      "Forgot MPIN?",
      "This will reset your MPIN. You'll be asked to set a new one.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset MPIN",
          style: "destructive",
          onPress: async () => {
            await clearMPIN(); // Deletes MPIN → hasMPIN becomes false
            // ✅ AuthNavigator automatically shows SetMPIN screen
            Alert.alert("MPIN Reset", "Please set a new MPIN.");
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <View style={styles.content}>
          <View style={styles.iconContainer}>
            <Ionicons name="lock-closed" size={56} color="#0C1A22" />
          </View>
          <Text style={styles.title}>Enter MPIN</Text>
          <Text style={styles.subtitle}>
            Enter your 4-digit PIN to continue.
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
          </View>

          <TouchableOpacity
            style={[styles.submitButton, pin.length !== 4 && styles.submitButtonDisabled]}
            onPress={handleVerify}
            disabled={pin.length !== 4 || loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>Unlock</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={styles.forgotButton} onPress={handleForgot}>
            <Text style={styles.forgotButtonText}>Forgot MPIN?</Text>
          </TouchableOpacity>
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
    backgroundColor: "rgba(12,26,34,0.08)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  title: { fontSize: 24, fontWeight: "800", color: "#0C1A22", marginBottom: 8 },
  subtitle: { fontSize: 14, color: "#64748B", textAlign: "center", marginBottom: 30 },
  inputContainer: { width: "100%", marginBottom: 24 },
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
  forgotButton: { marginTop: 16 },
  forgotButtonText: { color: "#5BB8D4", fontSize: 14, fontWeight: "600" },
});

