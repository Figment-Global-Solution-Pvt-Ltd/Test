// screens/HelpSupportScreen.js

import React, { useState, useEffect, useRef, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  
  StatusBar,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  RefreshControl
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";
import { SafeAreaView } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

// ─── Helper ──────────────────────────────────────────────
const formatTime = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const getInitials = (name) => {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

// ─── Main Component ──────────────────────────────────────
export default function HelpSupportScreen({ navigation }) {
  const { userData } = useContext(AuthContext);
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState("");
  const [subject, setSubject] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSubjectInput, setShowSubjectInput] = useState(false);
  const [threadInfo, setThreadInfo] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const flatListRef = useRef(null);

  // ─── Fetch History ──────────────────────────────────────
  const fetchHistory = async () => {
    try {
      const response = await fetch(`${API_URL}/messages/history`);
      const data = await response.json();
      const newHistory = data.data || [];
      setHistory(newHistory);
      if (data.thread) setThreadInfo(data.thread);

      // Mark as read if there are unread admin messages
      const hasUnread = newHistory.some((m) => m.is_admin && !m.is_read);
      if (hasUnread) {
        await fetch(`${API_URL}/messages/read-user`, { method: "PUT" });
      }
    } catch (error) {
      console.error("Error fetching chat history:", error);
    }
  };

  useEffect(() => {
    fetchHistory();
    const interval = setInterval(fetchHistory, 5000);
    return () => clearInterval(interval);
  }, []);

  // ─── Scroll to bottom on new messages ──────────────────
  useEffect(() => {
    if (history.length > 0 && flatListRef.current) {
      flatListRef.current.scrollToEnd({ animated: true });
    }
  }, [history]);

  // ─── Send Message ───────────────────────────────────────
  const handleSendMessage = async () => {
    if (!message.trim()) return;
    setLoading(true);
    try {
      const payload = {
        message_text: message,
        subject: subject || "General Inquiry",
      };
      const response = await fetch(`${API_URL}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (data.success) {
        setMessage("");
        setSubject("");
        setShowSubjectInput(false);
        fetchHistory();
      } else {
        Alert.alert("Error", "Failed to send message.");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to send message.");
    }
    setLoading(false);
  };

  // ─── Pull to refresh ────────────────────────────────────
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchHistory();
    setRefreshing(false);
  };

  // ─── Render Message Item ─────────────────────────────────
  const renderMessage = ({ item }) => {
    const isAdmin = item.is_admin;

    if (isAdmin) {
      // Admin message (left)
      return (
        <View style={styles.adminMessageWrapper}>
          <View style={styles.adminAvatar}>
            <Text style={styles.adminAvatarText}>AD</Text>
          </View>
          <View style={styles.adminBubble}>
            <Text style={styles.adminLabel}>Admin Response</Text>
            <Text style={styles.adminMessageText}>{item.message_text}</Text>
            <Text style={styles.messageTime}>{formatTime(item.created_at)}</Text>
          </View>
        </View>
      );
    } else {
      // User message (right)
      return (
        <View style={styles.userMessageWrapper}>
          <View style={styles.userBubble}>
            <Text style={styles.userMessageText}>{item.message_text}</Text>
            <Text style={styles.userMessageTime}>{formatTime(item.created_at)}</Text>
          </View>
          <View style={styles.userAvatar}>
            <Text style={styles.userAvatarText}>
              {getInitials(userData?.full_name)}
            </Text>
          </View>
        </View>
      );
    }
  };

  // ─── Empty State ─────────────────────────────────────────
  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIconContainer}>
        <Ionicons name="chatbubble-outline" size={48} color="#CBD5E1" />
      </View>
      <Text style={styles.emptyTitle}>No Messages Yet</Text>
      <Text style={styles.emptySub}>
        Starting a conversation? Introduce your query and our admin team will reply shortly.
      </Text>

      {history.length === 0 && (
        <TextInput
          style={styles.subjectInput}
          placeholder="Conversation Subject"
          placeholderTextColor="#94A3B8"
          value={subject}
          onChangeText={setSubject}
        />
      )}
    </View>
  );

  // ─── Render ──────────────────────────────────────────────
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* ─── Header ──────────────────────────────────────────── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={26} color="#111827" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Help & Support</Text>
          <Text style={styles.headerSub}>Direct conversation with our administration office.</Text>
        </View>
        {/* {threadInfo?.subject && (
          <View style={styles.topicChip}>
            <Text style={styles.topicChipText}>Topic: {threadInfo.subject}</Text>
          </View>
        )} */}
      </View>

      {/* ─── Chat Area ───────────────────────────────────────── */}
      <KeyboardAvoidingView
        style={styles.chatContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={history}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderMessage}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={renderEmptyState}
          onContentSizeChange={() => {
            if (history.length > 0) {
              flatListRef.current?.scrollToEnd({ animated: true });
            }
          }}
        />

        {/* ─── Input Bar ──────────────────────────────────────── */}
        <View style={styles.inputContainer}>
          {showSubjectInput && (
            <TextInput
              style={styles.subjectInputBar}
              placeholder="New Subject (Optional)"
              placeholderTextColor="#94A3B8"
              value={subject}
              onChangeText={setSubject}
            />
          )}
          <View style={styles.inputRow}>
            <TouchableOpacity
              style={styles.addSubjectButton}
              onPress={() => setShowSubjectInput(!showSubjectInput)}
            >
              <Ionicons
                name="add"
                size={24}
                color={showSubjectInput ? "#5BB8D4" : "#94A3B8"}
              />
            </TouchableOpacity>
            <TextInput
              style={styles.messageInput}
              placeholder="Type your message..."
              placeholderTextColor="#94A3B8"
              value={message}
              onChangeText={setMessage}
              multiline
              maxLength={1000}
              blurOnSubmit={false}
              onSubmitEditing={() => {
                if (message.trim()) {
                  handleSendMessage();
                }
              }}
            />
            <TouchableOpacity
              style={[styles.sendButton, (!message.trim() || loading) && styles.sendButtonDisabled]}
              onPress={handleSendMessage}
              disabled={!message.trim() || loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Ionicons name="send" size={20} color="#fff" />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>

      {/* ─── User Info Sidebar (Mobile bottom) ───────────────── */}
      <View style={styles.userInfoBar}>
        <View style={styles.userInfoLeft}>
          <Text style={styles.userInfoLabel}>YOUR IDENTITY</Text>
          <Text style={styles.userInfoName}>
            {userData?.full_name || "User"}
          </Text>
          <Text style={styles.userInfoRole}>{userData?.role || "User"}</Text>
        </View>
        {threadInfo?.subject && (
          <View style={styles.topicChipBottom}>
            <Text style={styles.topicChipText}>Topic: {threadInfo.subject}</Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  header: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
  },
  backButton: {
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#0C1A22",
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  topicChip: {
    backgroundColor: "#0C1A22",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginLeft: "auto",
    alignSelf: "center",
  },
  topicChipText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 11,
  },

  chatContainer: {
    flex: 1,
  },
  messagesList: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexGrow: 1,
  },

  // ─── User Message ─────────────────────────────────────────
  userMessageWrapper: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "flex-end",
    marginBottom: 12,
    gap: 8,
  },
  userBubble: {
    backgroundColor: "#0C1A22",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    borderBottomRightRadius: 4,
    maxWidth: "80%",
    shadowColor: "#0C1A22",
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  userMessageText: {
    color: "#fff",
    fontSize: 15,
    lineHeight: 22,
  },
  userMessageTime: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 10,
    marginTop: 4,
    textAlign: "right",
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#5BB8D4",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "rgba(245,216,0,0.4)",
    flexShrink: 0,
  },
  userAvatarText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 12,
  },

  // ─── Admin Message ────────────────────────────────────────
  adminMessageWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 12,
    gap: 8,
  },
  adminAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#F5D800",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "rgba(12,26,34,0.15)",
    flexShrink: 0,
  },
  adminAvatarText: {
    color: "#0C1A22",
    fontWeight: "900",
    fontSize: 10,
  },
  adminBubble: {
    backgroundColor: "#fff",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    maxWidth: "80%",
    shadowColor: "#000",
    shadowOpacity: 0.02,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
  adminLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: "#5BB8D4",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  adminMessageText: {
    color: "#0C1A22",
    fontSize: 15,
    lineHeight: 22,
  },
  messageTime: {
    color: "#94A3B8",
    fontSize: 10,
    marginTop: 4,
    textAlign: "right",
  },

  // ─── Empty State ──────────────────────────────────────────
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 60,
  },
  emptyIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#64748B",
  },
  emptySub: {
    fontSize: 14,
    color: "#94A3B8",
    textAlign: "center",
    marginTop: 4,
    maxWidth: 280,
  },
  subjectInput: {
    width: "100%",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 16,
    fontSize: 14,
    color: "#0C1A22",
  },

  // ─── Input Bar ───────────────────────────────────────────
  inputContainer: {
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  subjectInputBar: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 13,
    marginBottom: 6,
    color: "#0C1A22",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 6,
  },
  addSubjectButton: {
    padding: 6,
    alignSelf: "center",
  },
  messageInput: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 15,
    maxHeight: 100,
    color: "#0C1A22",
  },
  sendButton: {
    backgroundColor: "#0C1A22",
    padding: 10,
    borderRadius: 10,
    alignSelf: "flex-end",
    justifyContent: "center",
    alignItems: "center",
    minWidth: 44,
    minHeight: 44,
  },
  sendButtonDisabled: {
    backgroundColor: "#E2E8F0",
  },

  // ─── User Info Bar ──────────────────────────────────────
  userInfoBar: {
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  userInfoLeft: {
    flex: 1,
  },
  userInfoLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#94A3B8",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  userInfoName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C1A22",
  },
  userInfoRole: {
    fontSize: 12,
    fontWeight: "700",
    color: "#5BB8D4",
  },
  topicChipBottom: {
    backgroundColor: "#0C1A22",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: "center",
    marginLeft: 8,
  },
});