
// // ChatScreen.js

// import React, { useState, useEffect, useRef, useCallback } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   StatusBar,
//   ScrollView,
//   TouchableOpacity,
//   Modal,
//   TextInput,
//   ActivityIndicator,
//   RefreshControl,
//   Alert,
//   FlatList,
//   Dimensions,
//   Platform,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import {
//   Ionicons,
//   MaterialCommunityIcons,
//   Feather,
//   MaterialIcons,
// } from "@expo/vector-icons";

// const { width, height } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // adjust to your IP

// // ─── Helper ───────────────────────────────────────────────
// const formatTime = (dateStr) => {
//   if (!dateStr) return "";
//   const d = new Date(dateStr);
//   return d.toLocaleString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
// };

// const formatDate = (dateStr) => {
//   if (!dateStr) return "";
//   const d = new Date(dateStr);
//   return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: true });
// };

// // ─── Main Component ──────────────────────────────────────
// export default function ChatScreen({ navigation }) {
//   // ─── State ──────────────────────────────────────────────
//   const [threads, setThreads] = useState([]);
//   const [selectedThread, setSelectedThread] = useState(null);
//   const [chatHistory, setChatHistory] = useState([]);
//   const [replyText, setReplyText] = useState("");
//   const [newSubject, setNewSubject] = useState("");
//   const [lastServerSubject, setLastServerSubject] = useState("");
//   const chatEndRef = useRef(null);

//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);

//   // New conversation modal
//   const [newChatOpen, setNewChatOpen] = useState(false);
//   const [availableUsers, setAvailableUsers] = useState([]);
//   const [loadingUsers, setLoadingUsers] = useState(false);
//   const [searchUser, setSearchUser] = useState("");
//   const [newChatForm, setNewChatForm] = useState({ user: null, subject: "", message: "" });

//   // Mobile layout toggle
//   const [isMobile, setIsMobile] = useState(width < 768);
//   const [mobileView, setMobileView] = useState("list"); // "list" | "chat"

//   // ─── Fetch Threads ─────────────────────────────────────
//   const fetchThreads = useCallback(async () => {
//     try {
//       const response = await fetch(`${API_BASE}/api/messages/users`);
//       const data = await response.json();
//       setThreads(data.data || []);
//     } catch (error) {
//       console.error("Error fetching threads:", error);
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, []);

//   useEffect(() => {
//     fetchThreads();
//     // Poll every 10 seconds
//     const interval = setInterval(fetchThreads, 10000);
//     return () => clearInterval(interval);
//   }, [fetchThreads]);

//   // ─── Fetch Chat History ────────────────────────────────
//   const fetchChatHistory = useCallback(async (threadId) => {
//     try {
//       const response = await fetch(`${API_BASE}/api/messages/history?thread_id=${threadId}`);
//       const data = await response.json();
//       setChatHistory(data.data || []);
//       if (data.thread) {
//         const serverSubject = data.thread.subject || "";
//         setLastServerSubject(serverSubject);
//         setSelectedThread((prev) => ({ ...prev, ...data.thread, subject: serverSubject }));
//       }
//       // Mark as read
//       await fetch(`${API_BASE}/api/messages/read/${threadId}`, { method: "PUT" });
//       fetchThreads(); // refresh unread counts
//     } catch (error) {
//       console.error("Error fetching chat history:", error);
//       Alert.alert("Error", "Failed to load chat history.");
//     }
//   }, []);

//   // ─── Handle Open Chat ──────────────────────────────────
//   const handleOpenChat = async (thread) => {
//     setSelectedThread(thread);
//     setReplyText("");
//     setNewSubject("");
//     if (isMobile) setMobileView("chat");
//     await fetchChatHistory(thread.id);
//   };

//   // ─── Scroll to bottom when messages change ──────────────
//   useEffect(() => {
//     chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [chatHistory]);

//   // ─── Send Reply ─────────────────────────────────────────
//   const handleSendReply = async () => {
//     if (!replyText.trim()) return;
//     try {
//       const payload = {
//         thread_id: selectedThread.id,
//         message_text: replyText,
//         subject: newSubject || selectedThread.subject,
//       };
//       const response = await fetch(`${API_BASE}/api/messages/admin-reply`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       const result = await response.json();
//       if (result.success) {
//         setReplyText("");
//         setNewSubject("");
//         // Refresh chat history
//         await fetchChatHistory(selectedThread.id);
//         fetchThreads();
//       } else {
//         Alert.alert("Error", result.message || "Failed to send reply.");
//       }
//     } catch (error) {
//       Alert.alert("Error", "Failed to send reply.");
//     }
//   };

//   // ─── Fetch Available Users ─────────────────────────────
//   const fetchAvailableUsers = async () => {
//     setLoadingUsers(true);
//     try {
//       const response = await fetch(`${API_BASE}/api/messages/available-users`);
//       const data = await response.json();
//       setAvailableUsers(data.data || []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load users.");
//     } finally {
//       setLoadingUsers(false);
//     }
//   };

//   // ─── Start New Conversation ────────────────────────────
//   const handleStartConversation = async () => {
//     if (!newChatForm.user || !newChatForm.message) {
//       Alert.alert("Validation", "Please select a user and type a message.");
//       return;
//     }
//     try {
//       const payload = {
//         target_user_id: newChatForm.user.user_id,
//         subject: newChatForm.subject || "General Inquiry",
//         message_text: newChatForm.message,
//       };
//       const response = await fetch(`${API_BASE}/api/messages/start-thread`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       const result = await response.json();
//       if (result.success) {
//         Alert.alert("Success", "Conversation started!");
//         setNewChatOpen(false);
//         setNewChatForm({ user: null, subject: "", message: "" });
//         setSearchUser("");
//         fetchThreads();
//       } else {
//         Alert.alert("Error", result.message || "Failed to start conversation.");
//       }
//     } catch (error) {
//       Alert.alert("Error", "Failed to start conversation.");
//     }
//   };

//   // ─── Render Thread Item ────────────────────────────────
//   const renderThreadItem = ({ item }) => {
//     const isSelected = selectedThread?.id === item.id;
//     const hasUnread = item.unread_count !== "0" && item.unread_count !== 0;
//     const unreadCount = parseInt(item.unread_count) || 0;

//     return (
//       <TouchableOpacity
//         style={[
//           styles.threadItem,
//           isSelected && styles.threadItemSelected,
//         ]}
//         onPress={() => handleOpenChat(item)}
//         activeOpacity={0.7}
//       >
//         <View style={styles.threadRow}>
//           <View style={styles.threadAvatarContainer}>
//             <View style={styles.avatarBadgeWrapper}>
//               <View style={[styles.avatar, isSelected && styles.avatarSelected]}>
//                 <Text style={[styles.avatarText, isSelected && styles.avatarTextSelected]}>
//                   {item.name?.[0] || "?"}
//                 </Text>
//               </View>
//               {hasUnread && (
//                 <View style={styles.unreadBadge}>
//                   <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
//                 </View>
//               )}
//             </View>
//           </View>
//           <View style={styles.threadContent}>
//             <View style={styles.threadHeader}>
//               <Text style={[styles.threadName, hasUnread && styles.threadNameUnread]}>
//                 {item.name}
//               </Text>
//               <Text style={styles.threadTime}>
//                 {formatTime(item.last_active)}
//               </Text>
//             </View>
//             <Text style={styles.threadProfession}>{item.profession}</Text>
//             <View style={styles.threadFooter}>
//               <Text style={[styles.threadSubject, hasUnread && styles.threadSubjectUnread]}>
//                 {item.subject}
//               </Text>
//               <View style={[styles.statusDot, { backgroundColor: item.status === "pending" ? "#F59E0B" : "#10B981" }]} />
//             </View>
//           </View>
//         </View>
//       </TouchableOpacity>
//     );
//   };

//   // ─── Render Chat Panel ──────────────────────────────────
//   const renderChatPanel = () => {
//     if (!selectedThread) {
//       return (
//         <View style={styles.emptyPane}>
//           <View style={styles.emptyIconContainer}>
//             <MaterialCommunityIcons name="chat-outline" size={32} color="#CBD5E1" />
//           </View>
//           <Text style={styles.emptyTitle}>Select a conversation</Text>
//           <Text style={styles.emptySub}>Pick a thread from the list to start chatting</Text>
//         </View>
//       );
//     }

//     return (
//       <View style={styles.chatPanel}>
//         {/* Chat header */}
//         <View style={styles.chatHeader}>
//           {isMobile && (
//             <TouchableOpacity onPress={() => { setMobileView("list"); setSelectedThread(null); }} style={styles.backButton}>
//               <Ionicons name="arrow-back" size={24} color="#0C1A22" />
//             </TouchableOpacity>
//           )}
//           <View style={styles.chatAvatar}>
//             <Text style={styles.chatAvatarText}>{selectedThread.name?.[0] || "?"}</Text>
//           </View>
//           <View style={styles.chatHeaderInfo}>
//             <Text style={styles.chatHeaderName}>{selectedThread.name}</Text>
//             <Text style={styles.chatHeaderSub}>
//               {selectedThread.profession}
//               {selectedThread.subject && (
//                 <Text style={styles.chatHeaderSubject}> · {selectedThread.subject}</Text>
//               )}
//             </Text>
//           </View>
//           <View style={[styles.statusChip, { backgroundColor: selectedThread.status === "pending" ? "#FEF3C7" : "#DCFCE7" }]}>
//             <Text style={[styles.statusChipText, { color: selectedThread.status === "pending" ? "#92400E" : "#166534" }]}>
//               {selectedThread.status === "pending" ? "Pending" : "Replied"}
//             </Text>
//           </View>
//         </View>

//         {/* Messages */}
//         <FlatList
//           data={chatHistory}
//           keyExtractor={(item) => String(item.id)}
//           renderItem={({ item }) => {
//             const isAdmin = item.is_admin;
//             return (
//               <View style={[styles.messageRow, isAdmin ? styles.messageRowRight : styles.messageRowLeft]}>
//                 {!isAdmin && (
//                   <View style={styles.messageAvatarSmall}>
//                     <Text style={styles.messageAvatarSmallText}>{selectedThread.name?.[0] || "?"}</Text>
//                   </View>
//                 )}
//                 <View style={[styles.messageBubble, isAdmin ? styles.messageBubbleAdmin : styles.messageBubbleUser]}>
//                   {isAdmin && (
//                     <Text style={styles.messageAdminLabel}>YOU · ADMIN</Text>
//                   )}
//                   <Text style={[styles.messageText, isAdmin ? styles.messageTextAdmin : styles.messageTextUser]}>
//                     {item.message_text}
//                   </Text>
//                   <Text style={[styles.messageTime, isAdmin ? styles.messageTimeAdmin : styles.messageTimeUser]}>
//                     {formatTime(item.created_at)}
//                   </Text>
//                 </View>
//                 {isAdmin && (
//                   <View style={[styles.messageAvatarSmall, styles.messageAvatarAdmin]}>
//                     <Text style={[styles.messageAvatarSmallText, styles.messageAvatarAdminText]}>AD</Text>
//                   </View>
//                 )}
//               </View>
//             );
//           }}
//           contentContainerStyle={styles.messagesContainer}
//           refreshControl={
//             <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchChatHistory(selectedThread.id); setRefreshing(false); }} />
//           }
//           ref={chatEndRef} // we use a ref to scroll
//           onContentSizeChange={() => chatEndRef.current?.scrollToEnd({ animated: true })}
//         />

//         {/* Reply area */}
//         <View style={styles.replyArea}>
//           <TextInput
//             style={styles.subjectInput}
//             placeholder="Change subject (optional)"
//             value={newSubject}
//             onChangeText={setNewSubject}
//             placeholderTextColor="#94A3B8"
//           />
//           <View style={styles.replyRow}>
//             <TextInput
//               style={styles.replyInput}
//               placeholder="Type your reply…"
//               value={replyText}
//               onChangeText={setReplyText}
//               multiline
//               maxLength={1000}
//               placeholderTextColor="#94A3B8"
//             />
//             <TouchableOpacity
//               style={[styles.sendButton, !replyText.trim() && styles.sendButtonDisabled]}
//               onPress={handleSendReply}
//               disabled={!replyText.trim()}
//             >
//               <Ionicons name="send" size={20} color={replyText.trim() ? "#fff" : "#94A3B8"} />
//             </TouchableOpacity>
//           </View>
//         </View>
//       </View>
//     );
//   };

//   // ─── Main Render ─────────────────────────────────────────
//   if (loading) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0C1A22" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading chats...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#fff" />

//       {/* Header */}
//       <View style={styles.header}>
//         <View>
//           <Text style={styles.headerTitle}>Chats</Text>
//           <Text style={styles.headerSub}>Manage and respond to enquiries.</Text>
//         </View>
//         <TouchableOpacity
//           style={styles.newChatButton}
//           onPress={() => {
//             setNewChatOpen(true);
//             fetchAvailableUsers();
//             setSearchUser("");
//           }}
//         >
//           <Ionicons name="add" size={22} color="#fff" />
//           <Text style={styles.newChatButtonText}>New Conversation</Text>
//         </TouchableOpacity>
//       </View>

//       {/* Two-pane layout */}
//       <View style={styles.paneContainer}>
//         {/* Thread list */}
//         {(!isMobile || mobileView === "list") && (
//           <View style={[styles.threadList, isMobile && styles.threadListMobile]}>
//             <View style={styles.threadListHeader}>
//               <Text style={styles.threadListTitle}>All Threads</Text>
//               <View style={styles.threadCount}>
//                 <Text style={styles.threadCountText}>{threads.length}</Text>
//               </View>
//             </View>
//             <FlatList
//               data={threads}
//               keyExtractor={(item) => String(item.id)}
//               renderItem={renderThreadItem}
//               contentContainerStyle={styles.threadListContent}
//               showsVerticalScrollIndicator={false}
//               refreshControl={
//                 <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchThreads(); }} />
//               }
//               ListEmptyComponent={
//                 <View style={styles.emptyThreads}>
//                   <MaterialCommunityIcons name="chat-outline" size={36} color="#E2E8F0" />
//                   <Text style={styles.emptyThreadsText}>No enquiries yet</Text>
//                 </View>
//               }
//             />
//           </View>
//         )}

//         {/* Chat panel */}
//         {(!isMobile || mobileView === "chat") && (
//           <View style={styles.chatPanelContainer}>
//             {renderChatPanel()}
//           </View>
//         )}
//       </View>

//       {/* ─── New Conversation Modal ──────────────────────── */}
//       <Modal
//         visible={newChatOpen}
//         transparent
//         animationType="slide"
//         onRequestClose={() => setNewChatOpen(false)}
//       >
//         <TouchableOpacity
//           style={styles.modalOverlay}
//           activeOpacity={1}
//           onPress={() => setNewChatOpen(false)}
//         >
//           <View style={styles.modalContent}>
//             <View style={styles.modalHandle} />
//             <View style={styles.modalHeader}>
//               <View>
//                 <Text style={styles.modalTitle}>Start New Conversation</Text>
//                 <Text style={styles.modalSub}>Send a direct message to any user</Text>
//               </View>
//               <TouchableOpacity onPress={() => setNewChatOpen(false)}>
//                 <Ionicons name="close" size={24} color="#64748B" />
//               </TouchableOpacity>
//             </View>

//             <View style={styles.modalBody}>
//               {/* User search */}
//               <Text style={styles.modalLabel}>Select User</Text>
//               <TextInput
//                 style={styles.modalInput}
//                 placeholder="Search user..."
//                 value={searchUser}
//                 onChangeText={setSearchUser}
//                 placeholderTextColor="#94A3B8"
//               />
//               {loadingUsers ? (
//                 <ActivityIndicator size="small" color="#0C1A22" style={{ marginVertical: 12 }} />
//               ) : (
//                 <FlatList
//                   data={availableUsers.filter((u) => u.name.toLowerCase().includes(searchUser.toLowerCase()))}
//                   keyExtractor={(item) => String(item.user_id)}
//                   renderItem={({ item }) => (
//                     <TouchableOpacity
//                       style={[
//                         styles.userItem,
//                         newChatForm.user?.user_id === item.user_id && styles.userItemSelected,
//                       ]}
//                       onPress={() => setNewChatForm({ ...newChatForm, user: item })}
//                     >
//                       <View style={styles.userAvatarSmall}>
//                         <Text style={styles.userAvatarSmallText}>{item.name?.[0] || "?"}</Text>
//                       </View>
//                       <View style={styles.userInfo}>
//                         <Text style={styles.userName}>{item.name}</Text>
//                         <Text style={styles.userProfession}>{item.profession}</Text>
//                       </View>
//                       {newChatForm.user?.user_id === item.user_id && (
//                         <Ionicons name="checkmark-circle" size={20} color="#0C1A22" />
//                       )}
//                     </TouchableOpacity>
//                   )}
//                   style={styles.userList}
//                   showsVerticalScrollIndicator={false}
//                 />
//               )}

//               {/* Subject */}
//               <Text style={styles.modalLabel}>Subject</Text>
//               <TextInput
//                 style={styles.modalInput}
//                 placeholder="e.g. Performance Review"
//                 value={newChatForm.subject}
//                 onChangeText={(text) => setNewChatForm({ ...newChatForm, subject: text })}
//                 placeholderTextColor="#94A3B8"
//               />

//               {/* Message */}
//               <Text style={styles.modalLabel}>Message</Text>
//               <TextInput
//                 style={[styles.modalInput, styles.modalTextArea]}
//                 placeholder="Write your opening message…"
//                 value={newChatForm.message}
//                 onChangeText={(text) => setNewChatForm({ ...newChatForm, message: text })}
//                 multiline
//                 numberOfLines={4}
//                 placeholderTextColor="#94A3B8"
//               />
//             </View>

//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelModalButton]}
//                 onPress={() => setNewChatOpen(false)}
//               >
//                 <Text style={styles.cancelModalText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.sendModalButton, (!newChatForm.user || !newChatForm.message) && styles.sendModalButtonDisabled]}
//                 onPress={handleStartConversation}
//                 disabled={!newChatForm.user || !newChatForm.message}
//               >
//                 <Text style={styles.sendModalText}>Send Message</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </TouchableOpacity>
//       </Modal>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#f4f7fb",
//   },
//   center: {
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   header: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingHorizontal: 20,
//     paddingVertical: 16,
//     backgroundColor: "#fff",
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   headerTitle: {
//     fontSize: 24,
//     fontWeight: "900",
//     color: "#0C1A22",
//     letterSpacing: -0.5,
//   },
//   headerSub: {
//     fontSize: 14,
//     color: "#64748B",
//     marginTop: 2,
//   },
//   newChatButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#0C1A22",
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     borderRadius: 8,
//     gap: 6,
//   },
//   newChatButtonText: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: 14,
//   },

//   paneContainer: {
//     flex: 1,
//     flexDirection: "row",
//     backgroundColor: "#fff",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 12,
//     margin: 16,
//     overflow: "hidden",
//     height: "85%",
//   },
//   threadList: {
//     width: 320,
//     borderRightWidth: 1,
//     borderRightColor: "#E2E8F0",
//     backgroundColor: "#fff",
//     flexShrink: 0,
//   },
//   threadListMobile: {
//     width: "100%",
//     borderRightWidth: 0,
//   },
//   threadListHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   threadListTitle: {
//     fontSize: 12,
//     fontWeight: "800",
//     color: "#0C1A22",
//     textTransform: "uppercase",
//     letterSpacing: 0.8,
//   },
//   threadCount: {
//     backgroundColor: "#F1F5F9",
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     borderRadius: 12,
//   },
//   threadCountText: {
//     fontSize: 12,
//     fontWeight: "700",
//     color: "#64748B",
//   },
//   threadListContent: {
//     paddingVertical: 4,
//   },

//   threadItem: {
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     borderLeftWidth: 3,
//     borderLeftColor: "transparent",
//   },
//   threadItemSelected: {
//     backgroundColor: "rgba(91,184,212,0.07)",
//     borderLeftColor: "#5BB8D4",
//   },
//   threadRow: {
//     flexDirection: "row",
//     alignItems: "flex-start",
//   },
//   threadAvatarContainer: {
//     marginRight: 12,
//   },
//   avatarBadgeWrapper: {
//     position: "relative",
//   },
//   avatar: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     backgroundColor: "#E2E8F0",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   avatarSelected: {
//     backgroundColor: "#0C1A22",
//   },
//   avatarText: {
//     fontSize: 14,
//     fontWeight: "800",
//     color: "#64748B",
//   },
//   avatarTextSelected: {
//     color: "#5BB8D4",
//   },
//   unreadBadge: {
//     position: "absolute",
//     top: -4,
//     right: -4,
//     backgroundColor: "#EF4444",
//     borderRadius: 10,
//     minWidth: 18,
//     height: 18,
//     justifyContent: "center",
//     alignItems: "center",
//     borderWidth: 2,
//     borderColor: "#fff",
//   },
//   unreadBadgeText: {
//     color: "#fff",
//     fontSize: 10,
//     fontWeight: "800",
//   },

//   threadContent: {
//     flex: 1,
//   },
//   threadHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 2,
//   },
//   threadName: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   threadNameUnread: {
//     fontWeight: "800",
//   },
//   threadTime: {
//     fontSize: 10,
//     color: "#94A3B8",
//   },
//   threadProfession: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#5BB8D4",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//     marginBottom: 4,
//   },
//   threadFooter: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//   },
//   threadSubject: {
//     fontSize: 12,
//     color: "#94A3B8",
//     flex: 1,
//     marginRight: 8,
//   },
//   threadSubjectUnread: {
//     color: "#334155",
//     fontWeight: "600",
//   },
//   statusDot: {
//     width: 8,
//     height: 8,
//     borderRadius: 4,
//   },

//   emptyThreads: {
//     alignItems: "center",
//     justifyContent: "center",
//     paddingVertical: 60,
//   },
//   emptyThreadsText: {
//     marginTop: 12,
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#94A3B8",
//   },

//   // Chat panel
//   chatPanelContainer: {
//     flex: 1,
//     backgroundColor: "#F8FAFC",
//   },
//   chatPanel: {
//     flex: 1,
//     flexDirection: "column",
//     backgroundColor: "#F8FAFC",
//   },
//   emptyPane: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 20,
//   },
//   emptyIconContainer: {
//     width: 72,
//     height: 72,
//     borderRadius: 36,
//     backgroundColor: "#F1F5F9",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   emptyTitle: {
//     marginTop: 16,
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#334155",
//   },
//   emptySub: {
//     marginTop: 4,
//     fontSize: 14,
//     color: "#94A3B8",
//     textAlign: "center",
//   },

//   chatHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: "#fff",
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   backButton: {
//     marginRight: 8,
//   },
//   chatAvatar: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     backgroundColor: "#0C1A22",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   chatAvatarText: {
//     color: "#5BB8D4",
//     fontWeight: "900",
//     fontSize: 16,
//   },
//   chatHeaderInfo: {
//     flex: 1,
//     marginLeft: 10,
//   },
//   chatHeaderName: {
//     fontSize: 14,
//     fontWeight: "800",
//     color: "#0C1A22",
//   },
//   chatHeaderSub: {
//     fontSize: 11,
//     color: "#64748B",
//   },
//   chatHeaderSubject: {
//     color: "#5BB8D4",
//     fontWeight: "600",
//   },
//   statusChip: {
//     paddingHorizontal: 10,
//     paddingVertical: 3,
//     borderRadius: 12,
//   },
//   statusChipText: {
//     fontSize: 10,
//     fontWeight: "700",
//   },

//   messagesContainer: {
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     flexGrow: 1,
//   },
//   messageRow: {
//     flexDirection: "row",
//     alignItems: "flex-end",
//     marginBottom: 12,
//   },
//   messageRowRight: {
//     justifyContent: "flex-end",
//   },
//   messageRowLeft: {
//     justifyContent: "flex-start",
//   },
//   messageAvatarSmall: {
//     width: 26,
//     height: 26,
//     borderRadius: 13,
//     backgroundColor: "#E2E8F0",
//     justifyContent: "center",
//     alignItems: "center",
//     marginHorizontal: 4,
//   },
//   messageAvatarSmallText: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#64748B",
//   },
//   messageAvatarAdmin: {
//     backgroundColor: "#5BB8D4",
//   },
//   messageAvatarAdminText: {
//     color: "#0C1A22",
//   },
//   messageBubble: {
//     maxWidth: "75%",
//     paddingHorizontal: 14,
//     paddingVertical: 10,
//     borderRadius: 16,
//   },
//   messageBubbleUser: {
//     backgroundColor: "#fff",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderBottomLeftRadius: 4,
//   },
//   messageBubbleAdmin: {
//     backgroundColor: "#0C1A22",
//     borderBottomRightRadius: 4,
//   },
//   messageAdminLabel: {
//     fontSize: 9,
//     fontWeight: "600",
//     color: "rgba(255,255,255,0.4)",
//     textAlign: "right",
//     marginBottom: 4,
//   },
//   messageText: {
//     fontSize: 14,
//     lineHeight: 20,
//   },
//   messageTextUser: {
//     color: "#334155",
//   },
//   messageTextAdmin: {
//     color: "#fff",
//   },
//   messageTime: {
//     fontSize: 10,
//     marginTop: 4,
//     textAlign: "right",
//   },
//   messageTimeUser: {
//     color: "#CBD5E1",
//   },
//   messageTimeAdmin: {
//     color: "rgba(255,255,255,0.3)",
//   },

//   replyArea: {
//     backgroundColor: "#fff",
//     borderTopWidth: 1,
//     borderTopColor: "#E2E8F0",
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//   },
//   subjectInput: {
//     fontSize: 13,
//     color: "#0C1A22",
//     paddingVertical: 6,
//     paddingHorizontal: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 6,
//     marginBottom: 8,
//   },
//   replyRow: {
//     flexDirection: "row",
//     alignItems: "flex-end",
//   },
//   replyInput: {
//     flex: 1,
//     backgroundColor: "#F8FAFC",
//     borderRadius: 12,
//     paddingHorizontal: 14,
//     paddingVertical: 10,
//     fontSize: 14,
//     maxHeight: 100,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     marginRight: 8,
//   },
//   sendButton: {
//     backgroundColor: "#0C1A22",
//     width: 44,
//     height: 44,
//     borderRadius: 10,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   sendButtonDisabled: {
//     backgroundColor: "#E2E8F0",
//   },

//   // Modal
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "flex-end",
//   },
//   modalContent: {
//     backgroundColor: "#fff",
//     borderTopLeftRadius: 24,
//     borderTopRightRadius: 24,
//     paddingHorizontal: 20,
//     paddingTop: 12,
//     paddingBottom: Platform.OS === "ios" ? 36 : 20,
//     maxHeight: height * 0.85,
//   },
//   modalHandle: {
//     width: 40,
//     height: 4,
//     backgroundColor: "#D1D5DB",
//     borderRadius: 2,
//     alignSelf: "center",
//     marginBottom: 16,
//   },
//   modalHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 16,
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: "800",
//     color: "#0C1A22",
//   },
//   modalSub: {
//     fontSize: 12,
//     color: "#64748B",
//     marginTop: 2,
//   },
//   modalBody: {
//     flex: 1,
//   },
//   modalLabel: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#374151",
//     marginTop: 12,
//     marginBottom: 6,
//   },
//   modalInput: {
//     backgroundColor: "#F8FAFC",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   modalTextArea: {
//     height: 80,
//     textAlignVertical: "top",
//   },
//   userList: {
//     maxHeight: 160,
//   },
//   userItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 8,
//     paddingHorizontal: 8,
//     borderRadius: 8,
//   },
//   userItemSelected: {
//     backgroundColor: "#E8F4F9",
//   },
//   userAvatarSmall: {
//     width: 32,
//     height: 32,
//     borderRadius: 16,
//     backgroundColor: "#5BB8D4",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 10,
//   },
//   userAvatarSmallText: {
//     color: "#0C1A22",
//     fontWeight: "800",
//     fontSize: 12,
//   },
//   userInfo: {
//     flex: 1,
//   },
//   userName: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   userProfession: {
//     fontSize: 12,
//     color: "#5BB8D4",
//   },
//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     marginTop: 16,
//     gap: 12,
//   },
//   modalButton: {
//     paddingHorizontal: 20,
//     paddingVertical: 10,
//     borderRadius: 8,
//   },
//   cancelModalButton: {
//     backgroundColor: "#F1F5F9",
//   },
//   cancelModalText: {
//     color: "#64748B",
//     fontWeight: "600",
//   },
//   sendModalButton: {
//     backgroundColor: "#0C1A22",
//   },
//   sendModalButtonDisabled: {
//     backgroundColor: "#CBD5E1",
//   },
//   sendModalText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
// });

// ChatScreen.js (updated)










// ======================new working screen =======



// import React, { useState, useEffect, useRef, useCallback } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   StatusBar,
//   TouchableOpacity,
//   Modal,
//   TextInput,
//   ActivityIndicator,
//   RefreshControl,
//   Alert,
//   FlatList,
//   Dimensions,
//   Platform,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import {
//   Ionicons,
//   MaterialCommunityIcons,
// } from "@expo/vector-icons";
// import {API_URL} from "@env"
// const { width, height } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // adjust to your IP

// // ─── Helper ───────────────────────────────────────────────
// const formatTime = (dateStr) => {
//   if (!dateStr) return "";
//   const d = new Date(dateStr);
//   return d.toLocaleString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
// };

// // ─── Main Component ──────────────────────────────────────
// export default function ChatScreen({ navigation }) {
//   // ─── State ──────────────────────────────────────────────
//   const [threads, setThreads] = useState([]);
//   const [selectedThread, setSelectedThread] = useState(null);
//   const [chatHistory, setChatHistory] = useState([]);
//   const [replyText, setReplyText] = useState("");
//   const [newSubject, setNewSubject] = useState("");
//   const [lastServerSubject, setLastServerSubject] = useState("");

//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);

//   // New conversation modal
//   const [newChatOpen, setNewChatOpen] = useState(false);
//   const [availableUsers, setAvailableUsers] = useState([]);
//   const [loadingUsers, setLoadingUsers] = useState(false);
//   const [searchUser, setSearchUser] = useState("");
//   const [newChatForm, setNewChatForm] = useState({ user: null, subject: "", message: "" });

//   // Mobile layout toggle
//   const [isMobile, setIsMobile] = useState(width < 768);
//   const [mobileView, setMobileView] = useState("list"); // "list" | "chat"

//   // Refs
//   const chatEndRef = useRef(null);

//   // ─── Fetch Threads ─────────────────────────────────────
//   const fetchThreads = useCallback(async () => {
//     try {
//       const response = await fetch(`${API_URL}/messages/users`);
//       const data = await response.json();
//       setThreads(data.data || []);
//     } catch (error) {
//       console.error("Error fetching threads:", error);
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, []);

//   useEffect(() => {
//     fetchThreads();
//     const interval = setInterval(fetchThreads, 10000);
//     return () => clearInterval(interval);
//   }, [fetchThreads]);

//   // ─── Fetch Chat History ────────────────────────────────
//   const fetchChatHistory = useCallback(async (threadId) => {
//     try {
//       const response = await fetch(`${API_URL}/messages/history?thread_id=${threadId}`);
//       const data = await response.json();
//       setChatHistory(data.data || []);
//       if (data.thread) {
//         const serverSubject = data.thread.subject || "";
//         setLastServerSubject(serverSubject);
//         setSelectedThread((prev) => ({ ...prev, ...data.thread, subject: serverSubject }));
//       }
//       // Mark as read
//       await fetch(`${API_URL}/messages/read/${threadId}`, { method: "PUT" });
//       fetchThreads(); // refresh unread counts
//     } catch (error) {
//       console.error("Error fetching chat history:", error);
//       Alert.alert("Error", "Failed to load chat history.");
//     }
//   }, []);

//   // ─── Handle Open Chat ──────────────────────────────────
//   const handleOpenChat = async (thread) => {
//     setSelectedThread(thread);
//     setReplyText("");
//     setNewSubject("");
//     if (isMobile) setMobileView("chat");
//     await fetchChatHistory(thread.id);
//   };

//   // ─── Scroll to bottom when messages change ──────────────
//   useEffect(() => {
//     if (chatHistory.length > 0 && chatEndRef.current) {
//       chatEndRef.current.scrollToEnd({ animated: true });
//     }
//   }, [chatHistory]);

//   // ─── Send Reply ─────────────────────────────────────────
//   const handleSendReply = async () => {
//     if (!replyText.trim()) return;
//     try {
//       const payload = {
//         thread_id: selectedThread.id,
//         message_text: replyText,
//         subject: newSubject || selectedThread.subject,
//       };
//       const response = await fetch(`${API_URL}/messages/admin-reply`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       const result = await response.json();
//       if (result.success) {
//         setReplyText("");
//         setNewSubject("");
//         await fetchChatHistory(selectedThread.id);
//         fetchThreads();
//       } else {
//         Alert.alert("Error", result.message || "Failed to send reply.");
//       }
//     } catch (error) {
//       Alert.alert("Error", "Failed to send reply.");
//     }
//   };

//   // ─── Fetch Available Users ─────────────────────────────
//   const fetchAvailableUsers = async () => {
//     setLoadingUsers(true);
//     try {
//       const response = await fetch(`${API_URL}/messages/available-users`);
//       const data = await response.json();
//       setAvailableUsers(data.data || []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load users.");
//     } finally {
//       setLoadingUsers(false);
//     }
//   };

//   // ─── Start New Conversation ────────────────────────────
//   const handleStartConversation = async () => {
//     if (!newChatForm.user || !newChatForm.message) {
//       Alert.alert("Validation", "Please select a user and type a message.");
//       return;
//     }
//     try {
//       const payload = {
//         target_user_id: newChatForm.user.user_id,
//         subject: newChatForm.subject || "General Inquiry",
//         message_text: newChatForm.message,
//       };
//       const response = await fetch(`${API_URL}/messages/start-thread`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       const result = await response.json();
//       if (result.success) {
//         Alert.alert("Success", "Conversation started!");
//         setNewChatOpen(false);
//         setNewChatForm({ user: null, subject: "", message: "" });
//         setSearchUser("");
//         fetchThreads();
//       } else {
//         Alert.alert("Error", result.message || "Failed to start conversation.");
//       }
//     } catch (error) {
//       Alert.alert("Error", "Failed to start conversation.");
//     }
//   };

//   // ─── Render Thread Item ────────────────────────────────
//   const renderThreadItem = ({ item }) => {
//     const isSelected = selectedThread?.id === item.id;
//     const hasUnread = item.unread_count !== "0" && item.unread_count !== 0;
//     const unreadCount = parseInt(item.unread_count) || 0;

//     return (
//       <TouchableOpacity
//         style={[
//           styles.threadItem,
//           isSelected && styles.threadItemSelected,
//         ]}
//         onPress={() => handleOpenChat(item)}
//         activeOpacity={0.7}
//       >
//         <View style={styles.threadRow}>
//           <View style={styles.threadAvatarContainer}>
//             <View style={styles.avatarBadgeWrapper}>
//               <View style={[styles.avatar, isSelected && styles.avatarSelected]}>
//                 <Text style={[styles.avatarText, isSelected && styles.avatarTextSelected]}>
//                   {item.name?.[0] || "?"}
//                 </Text>
//               </View>
//               {hasUnread && (
//                 <View style={styles.unreadBadge}>
//                   <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
//                 </View>
//               )}
//             </View>
//           </View>
//           <View style={styles.threadContent}>
//             <View style={styles.threadHeader}>
//               <Text style={[styles.threadName, hasUnread && styles.threadNameUnread]}>
//                 {item.name}
//               </Text>
//               <Text style={styles.threadTime}>
//                 {formatTime(item.last_active)}
//               </Text>
//             </View>
//             <Text style={styles.threadProfession}>{item.profession}</Text>
//             <View style={styles.threadFooter}>
//               <Text style={[styles.threadSubject, hasUnread && styles.threadSubjectUnread]}>
//                 {item.subject}
//               </Text>
//               <View style={[styles.statusDot, { backgroundColor: item.status === "pending" ? "#F59E0B" : "#10B981" }]} />
//             </View>
//           </View>
//         </View>
//       </TouchableOpacity>
//     );
//   };

//   // ─── Render Chat Panel ──────────────────────────────────
//   const renderChatPanel = () => {
//     if (!selectedThread) {
//       return (
//         <View style={styles.emptyPane}>
//           <View style={styles.emptyIconContainer}>
//             <MaterialCommunityIcons name="chat-outline" size={32} color="#CBD5E1" />
//           </View>
//           <Text style={styles.emptyTitle}>Select a conversation</Text>
//           <Text style={styles.emptySub}>Pick a thread from the list to start chatting</Text>
//         </View>
//       );
//     }

//     return (
//       <View style={styles.chatPanel}>
//         {/* Chat header */}
//         <View style={styles.chatHeader}>
//           {isMobile && (
//             <TouchableOpacity onPress={() => { setMobileView("list"); setSelectedThread(null); }} style={styles.backButton}>
//               <Ionicons name="arrow-back" size={24} color="#0C1A22" />
//             </TouchableOpacity>
//           )}
//           <View style={styles.chatAvatar}>
//             <Text style={styles.chatAvatarText}>{selectedThread.name?.[0] || "?"}</Text>
//           </View>
//           <View style={styles.chatHeaderInfo}>
//             <Text style={styles.chatHeaderName}>{selectedThread.name}</Text>
//             <Text style={styles.chatHeaderSub}>
//               {selectedThread.profession}
//               {selectedThread.subject && (
//                 <Text style={styles.chatHeaderSubject}> · {selectedThread.subject}</Text>
//               )}
//             </Text>
//           </View>
//           <View style={[styles.statusChip, { backgroundColor: selectedThread.status === "pending" ? "#FEF3C7" : "#DCFCE7" }]}>
//             <Text style={[styles.statusChipText, { color: selectedThread.status === "pending" ? "#92400E" : "#166534" }]}>
//               {selectedThread.status === "pending" ? "Pending" : "Replied"}
//             </Text>
//           </View>
//         </View>

//         {/* Messages */}
//         <FlatList
//           ref={chatEndRef}
//           data={chatHistory}
//           keyExtractor={(item) => String(item.id)}
//           renderItem={({ item }) => {
//             const isAdmin = item.is_admin;
//             return (
//               <View style={[styles.messageRow, isAdmin ? styles.messageRowRight : styles.messageRowLeft]}>
//                 {!isAdmin && (
//                   <View style={styles.messageAvatarSmall}>
//                     <Text style={styles.messageAvatarSmallText}>{selectedThread.name?.[0] || "?"}</Text>
//                   </View>
//                 )}
//                 <View style={[styles.messageBubble, isAdmin ? styles.messageBubbleAdmin : styles.messageBubbleUser]}>
//                   {isAdmin && (
//                     <Text style={styles.messageAdminLabel}>YOU · ADMIN</Text>
//                   )}
//                   <Text style={[styles.messageText, isAdmin ? styles.messageTextAdmin : styles.messageTextUser]}>
//                     {item.message_text}
//                   </Text>
//                   <Text style={[styles.messageTime, isAdmin ? styles.messageTimeAdmin : styles.messageTimeUser]}>
//                     {formatTime(item.created_at)}
//                   </Text>
//                 </View>
//                 {isAdmin && (
//                   <View style={[styles.messageAvatarSmall, styles.messageAvatarAdmin]}>
//                     <Text style={[styles.messageAvatarSmallText, styles.messageAvatarAdminText]}>AD</Text>
//                   </View>
//                 )}
//               </View>
//             );
//           }}
//           contentContainerStyle={styles.messagesContainer}
//           refreshControl={
//             <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchChatHistory(selectedThread.id); setRefreshing(false); }} />
//           }
//         />

//         {/* Reply area */}
//         <View style={styles.replyArea}>
//           <TextInput
//             style={styles.subjectInput}
//             placeholder="Change subject (optional)"
//             value={newSubject}
//             onChangeText={setNewSubject}
//             placeholderTextColor="#94A3B8"
//           />
//           <View style={styles.replyRow}>
//             <TextInput
//               style={styles.replyInput}
//               placeholder="Type your reply…"
//               value={replyText}
//               onChangeText={setReplyText}
//               multiline
//               maxLength={1000}
//               placeholderTextColor="#94A3B8"
//             />
//             <TouchableOpacity
//               style={[styles.sendButton, !replyText.trim() && styles.sendButtonDisabled]}
//               onPress={handleSendReply}
//               disabled={!replyText.trim()}
//             >
//               <Ionicons name="send" size={20} color={replyText.trim() ? "#fff" : "#94A3B8"} />
//             </TouchableOpacity>
//           </View>
//         </View>
//       </View>
//     );
//   };

//   // ─── Main Render ─────────────────────────────────────────
//   if (loading) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0C1A22" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading chats...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#fff" />

//       {/* Header */}
//       <View style={styles.header}>
//         <View>
//           <Text style={styles.headerTitle}>Chats</Text>
//           <Text style={styles.headerSub}>Manage and respond to enquiries.</Text>
//         </View>
//         <TouchableOpacity
//           style={styles.newChatButton}
//           onPress={() => {
//             setNewChatOpen(true);
//             fetchAvailableUsers();
//             setSearchUser("");
//           }}
//         >
//           <Ionicons name="add" size={22} color="#fff" />
//           <Text style={styles.newChatButtonText}>New Conversation</Text>
//         </TouchableOpacity>
//       </View>

//       {/* Two-pane layout */}
//       <View style={styles.paneContainer}>
//         {/* Thread list */}
//         {(!isMobile || mobileView === "list") && (
//           <View style={[styles.threadList, isMobile && styles.threadListMobile]}>
//             <View style={styles.threadListHeader}>
//               <Text style={styles.threadListTitle}>All Threads</Text>
//               <View style={styles.threadCount}>
//                 <Text style={styles.threadCountText}>{threads.length}</Text>
//               </View>
//             </View>
//             <FlatList
//               data={threads}
//               keyExtractor={(item) => String(item.id)}
//               renderItem={renderThreadItem}
//               contentContainerStyle={styles.threadListContent}
//               showsVerticalScrollIndicator={false}
//               refreshControl={
//                 <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchThreads(); }} />
//               }
//               ListEmptyComponent={
//                 <View style={styles.emptyThreads}>
//                   <MaterialCommunityIcons name="chat-outline" size={36} color="#E2E8F0" />
//                   <Text style={styles.emptyThreadsText}>No enquiries yet</Text>
//                 </View>
//               }
//             />
//           </View>
//         )}

//         {/* Chat panel */}
//         {(!isMobile || mobileView === "chat") && (
//           <View style={styles.chatPanelContainer}>
//             {renderChatPanel()}
//           </View>
//         )}
//       </View>

//       {/* ─── New Conversation Modal ──────────────────────── */}
//       <Modal
//         visible={newChatOpen}
//         transparent
//         animationType="slide"
//         onRequestClose={() => setNewChatOpen(false)}
//       >
//         <TouchableOpacity
//           style={styles.modalOverlay}
//           activeOpacity={1}
//           onPress={() => setNewChatOpen(false)}
//         >
//           <View style={styles.modalContent}>
//             <View style={styles.modalHandle} />
//             <View style={styles.modalHeader}>
//               <View>
//                 <Text style={styles.modalTitle}>Start New Conversation</Text>
//                 <Text style={styles.modalSub}>Send a direct message to any user</Text>
//               </View>
//               <TouchableOpacity onPress={() => setNewChatOpen(false)}>
//                 <Ionicons name="close" size={24} color="#64748B" />
//               </TouchableOpacity>
//             </View>

//             <View style={styles.modalBody}>
//               {/* User search */}
//               <Text style={styles.modalLabel}>Select User</Text>
//               <TextInput
//                 style={styles.modalInput}
//                 placeholder="Search user..."
//                 value={searchUser}
//                 onChangeText={setSearchUser}
//                 placeholderTextColor="#94A3B8"
//               />
//               {loadingUsers ? (
//                 <ActivityIndicator size="small" color="#0C1A22" style={{ marginVertical: 12 }} />
//               ) : (
//                 <FlatList
//                   data={availableUsers.filter((u) => u.name.toLowerCase().includes(searchUser.toLowerCase()))}
//                   keyExtractor={(item) => String(item.user_id)}
//                   renderItem={({ item }) => (
//                     <TouchableOpacity
//                       style={[
//                         styles.userItem,
//                         newChatForm.user?.user_id === item.user_id && styles.userItemSelected,
//                       ]}
//                       onPress={() => setNewChatForm({ ...newChatForm, user: item })}
//                     >
//                       <View style={styles.userAvatarSmall}>
//                         <Text style={styles.userAvatarSmallText}>{item.name?.[0] || "?"}</Text>
//                       </View>
//                       <View style={styles.userInfo}>
//                         <Text style={styles.userName}>{item.name}</Text>
//                         <Text style={styles.userProfession}>{item.profession}</Text>
//                       </View>
//                       {newChatForm.user?.user_id === item.user_id && (
//                         <Ionicons name="checkmark-circle" size={20} color="#0C1A22" />
//                       )}
//                     </TouchableOpacity>
//                   )}
//                   style={styles.userList}
//                   showsVerticalScrollIndicator={false}
//                 />
//               )}

//               {/* Subject */}
//               <Text style={styles.modalLabel}>Subject</Text>
//               <TextInput
//                 style={styles.modalInput}
//                 placeholder="e.g. Performance Review"
//                 value={newChatForm.subject}
//                 onChangeText={(text) => setNewChatForm({ ...newChatForm, subject: text })}
//                 placeholderTextColor="#94A3B8"
//               />

//               {/* Message */}
//               <Text style={styles.modalLabel}>Message</Text>
//               <TextInput
//                 style={[styles.modalInput, styles.modalTextArea]}
//                 placeholder="Write your opening message…"
//                 value={newChatForm.message}
//                 onChangeText={(text) => setNewChatForm({ ...newChatForm, message: text })}
//                 multiline
//                 numberOfLines={4}
//                 placeholderTextColor="#94A3B8"
//               />
//             </View>

//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelModalButton]}
//                 onPress={() => setNewChatOpen(false)}
//               >
//                 <Text style={styles.cancelModalText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.sendModalButton, (!newChatForm.user || !newChatForm.message) && styles.sendModalButtonDisabled]}
//                 onPress={handleStartConversation}
//                 disabled={!newChatForm.user || !newChatForm.message}
//               >
//                 <Text style={styles.sendModalText}>Send Message</Text>
//               </TouchableOpacity>
//             </View>
//           </View>
//         </TouchableOpacity>
//       </Modal>
//     </SafeAreaView>
//   );
// }

// // ─── Styles ──────────────────────────────────────────────
// // (same as before, omitted for brevity but include them)aa

// // ─── Styles ──────────────────────────────────────────────
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#f4f7fb",
//   },
//   center: {
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   header: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingHorizontal: 20,
//     paddingVertical: 16,
//     backgroundColor: "#fff",
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   headerTitle: {
//     fontSize: 24,
//     fontWeight: "900",
//     color: "#0C1A22",
//     letterSpacing: -0.5,
//   },
//   headerSub: {
//     fontSize: 14,
//     color: "#64748B",
//     marginTop: 2,
//   },
//   newChatButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#0C1A22",
//     paddingHorizontal: 16,
//     paddingVertical: 8,
//     borderRadius: 8,
//     gap: 6,
//   },
//   newChatButtonText: {
//     color: "#fff",
//     fontWeight: "700",
//     fontSize: 14,
//   },

//   paneContainer: {
//     flex: 1,
//     flexDirection: "row",
//     backgroundColor: "#fff",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 12,
//     margin: 16,
//     overflow: "hidden",
//     height: "85%",
//   },
//   threadList: {
//     width: 320,
//     borderRightWidth: 1,
//     borderRightColor: "#E2E8F0",
//     backgroundColor: "#fff",
//     flexShrink: 0,
//   },
//   threadListMobile: {
//     width: "100%",
//     borderRightWidth: 0,
//   },
//   threadListHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   threadListTitle: {
//     fontSize: 12,
//     fontWeight: "800",
//     color: "#0C1A22",
//     textTransform: "uppercase",
//     letterSpacing: 0.8,
//   },
//   threadCount: {
//     backgroundColor: "#F1F5F9",
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     borderRadius: 12,
//   },
//   threadCountText: {
//     fontSize: 12,
//     fontWeight: "700",
//     color: "#64748B",
//   },
//   threadListContent: {
//     paddingVertical: 4,
//   },

//   threadItem: {
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     borderLeftWidth: 3,
//     borderLeftColor: "transparent",
//   },
//   threadItemSelected: {
//     backgroundColor: "rgba(91,184,212,0.07)",
//     borderLeftColor: "#5BB8D4",
//   },
//   threadRow: {
//     flexDirection: "row",
//     alignItems: "flex-start",
//   },
//   threadAvatarContainer: {
//     marginRight: 12,
//   },
//   avatarBadgeWrapper: {
//     position: "relative",
//   },
//   avatar: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     backgroundColor: "#E2E8F0",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   avatarSelected: {
//     backgroundColor: "#0C1A22",
//   },
//   avatarText: {
//     fontSize: 14,
//     fontWeight: "800",
//     color: "#64748B",
//   },
//   avatarTextSelected: {
//     color: "#5BB8D4",
//   },
//   unreadBadge: {
//     position: "absolute",
//     top: -4,
//     right: -4,
//     backgroundColor: "#EF4444",
//     borderRadius: 10,
//     minWidth: 18,
//     height: 18,
//     justifyContent: "center",
//     alignItems: "center",
//     borderWidth: 2,
//     borderColor: "#fff",
//   },
//   unreadBadgeText: {
//     color: "#fff",
//     fontSize: 10,
//     fontWeight: "800",
//   },

//   threadContent: {
//     flex: 1,
//   },
//   threadHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 2,
//   },
//   threadName: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   threadNameUnread: {
//     fontWeight: "800",
//   },
//   threadTime: {
//     fontSize: 10,
//     color: "#94A3B8",
//   },
//   threadProfession: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#5BB8D4",
//     textTransform: "uppercase",
//     letterSpacing: 0.5,
//     marginBottom: 4,
//   },
//   threadFooter: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//   },
//   threadSubject: {
//     fontSize: 12,
//     color: "#94A3B8",
//     flex: 1,
//     marginRight: 8,
//   },
//   threadSubjectUnread: {
//     color: "#334155",
//     fontWeight: "600",
//   },
//   statusDot: {
//     width: 8,
//     height: 8,
//     borderRadius: 4,
//   },

//   emptyThreads: {
//     alignItems: "center",
//     justifyContent: "center",
//     paddingVertical: 60,
//   },
//   emptyThreadsText: {
//     marginTop: 12,
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#94A3B8",
//   },

//   // Chat panel
//   chatPanelContainer: {
//     flex: 1,
//     backgroundColor: "#F8FAFC",
//   },
//   chatPanel: {
//     flex: 1,
//     flexDirection: "column",
//     backgroundColor: "#F8FAFC",
//   },
//   emptyPane: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 20,
//   },
//   emptyIconContainer: {
//     width: 72,
//     height: 72,
//     borderRadius: 36,
//     backgroundColor: "#F1F5F9",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   emptyTitle: {
//     marginTop: 16,
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#334155",
//   },
//   emptySub: {
//     marginTop: 4,
//     fontSize: 14,
//     color: "#94A3B8",
//     textAlign: "center",
//   },

//   chatHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: "#fff",
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   backButton: {
//     marginRight: 8,
//   },
//   chatAvatar: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     backgroundColor: "#0C1A22",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   chatAvatarText: {
//     color: "#5BB8D4",
//     fontWeight: "900",
//     fontSize: 16,
//   },
//   chatHeaderInfo: {
//     flex: 1,
//     marginLeft: 10,
//   },
//   chatHeaderName: {
//     fontSize: 14,
//     fontWeight: "800",
//     color: "#0C1A22",
//   },
//   chatHeaderSub: {
//     fontSize: 11,
//     color: "#64748B",
//   },
//   chatHeaderSubject: {
//     color: "#5BB8D4",
//     fontWeight: "600",
//   },
//   statusChip: {
//     paddingHorizontal: 10,
//     paddingVertical: 3,
//     borderRadius: 12,
//   },
//   statusChipText: {
//     fontSize: 10,
//     fontWeight: "700",
//   },

//   messagesContainer: {
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     flexGrow: 1,
//   },
//   messageRow: {
//     flexDirection: "row",
//     alignItems: "flex-end",
//     marginBottom: 12,
//   },
//   messageRowRight: {
//     justifyContent: "flex-end",
//   },
//   messageRowLeft: {
//     justifyContent: "flex-start",
//   },
//   messageAvatarSmall: {
//     width: 26,
//     height: 26,
//     borderRadius: 13,
//     backgroundColor: "#E2E8F0",
//     justifyContent: "center",
//     alignItems: "center",
//     marginHorizontal: 4,
//   },
//   messageAvatarSmallText: {
//     fontSize: 10,
//     fontWeight: "700",
//     color: "#64748B",
//   },
//   messageAvatarAdmin: {
//     backgroundColor: "#5BB8D4",
//   },
//   messageAvatarAdminText: {
//     color: "#0C1A22",
//   },
//   messageBubble: {
//     maxWidth: "75%",
//     paddingHorizontal: 14,
//     paddingVertical: 10,
//     borderRadius: 16,
//   },
//   messageBubbleUser: {
//     backgroundColor: "#fff",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderBottomLeftRadius: 4,
//   },
//   messageBubbleAdmin: {
//     backgroundColor: "#0C1A22",
//     borderBottomRightRadius: 4,
//   },
//   messageAdminLabel: {
//     fontSize: 9,
//     fontWeight: "600",
//     color: "rgba(255,255,255,0.4)",
//     textAlign: "right",
//     marginBottom: 4,
//   },
//   messageText: {
//     fontSize: 14,
//     lineHeight: 20,
//   },
//   messageTextUser: {
//     color: "#334155",
//   },
//   messageTextAdmin: {
//     color: "#fff",
//   },
//   messageTime: {
//     fontSize: 10,
//     marginTop: 4,
//     textAlign: "right",
//   },
//   messageTimeUser: {
//     color: "#CBD5E1",
//   },
//   messageTimeAdmin: {
//     color: "rgba(255,255,255,0.3)",
//   },

//   replyArea: {
//     backgroundColor: "#fff",
//     borderTopWidth: 1,
//     borderTopColor: "#E2E8F0",
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//   },
//   subjectInput: {
//     fontSize: 13,
//     color: "#0C1A22",
//     paddingVertical: 6,
//     paddingHorizontal: 8,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 6,
//     marginBottom: 8,
//   },
//   replyRow: {
//     flexDirection: "row",
//     alignItems: "flex-end",
//   },
//   replyInput: {
//     flex: 1,
//     backgroundColor: "#F8FAFC",
//     borderRadius: 12,
//     paddingHorizontal: 14,
//     paddingVertical: 10,
//     fontSize: 14,
//     maxHeight: 100,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     marginRight: 8,
//   },
//   sendButton: {
//     backgroundColor: "#0C1A22",
//     width: 44,
//     height: 44,
//     borderRadius: 10,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   sendButtonDisabled: {
//     backgroundColor: "#E2E8F0",
//   },

//   // Modal
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "flex-end",
//   },
//   modalContent: {
//     backgroundColor: "#fff",
//     borderTopLeftRadius: 24,
//     borderTopRightRadius: 24,
//     paddingHorizontal: 20,
//     paddingTop: 12,
//     paddingBottom: Platform.OS === "ios" ? 36 : 20,
//     maxHeight: height * 0.85,
//   },
//   modalHandle: {
//     width: 40,
//     height: 4,
//     backgroundColor: "#D1D5DB",
//     borderRadius: 2,
//     alignSelf: "center",
//     marginBottom: 16,
//   },
//   modalHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     marginBottom: 16,
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: "800",
//     color: "#0C1A22",
//   },
//   modalSub: {
//     fontSize: 12,
//     color: "#64748B",
//     marginTop: 2,
//   },
//   modalBody: {
//     flex: 1,
//   },
//   modalLabel: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#374151",
//     marginTop: 12,
//     marginBottom: 6,
//   },
//   modalInput: {
//     backgroundColor: "#F8FAFC",
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 14,
//     color: "#0C1A22",
//   },
//   modalTextArea: {
//     height: 80,
//     textAlignVertical: "top",
//   },
//   userList: {
//     maxHeight: 160,
//   },
//   userItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     paddingVertical: 8,
//     paddingHorizontal: 8,
//     borderRadius: 8,
//   },
//   userItemSelected: {
//     backgroundColor: "#E8F4F9",
//   },
//   userAvatarSmall: {
//     width: 32,
//     height: 32,
//     borderRadius: 16,
//     backgroundColor: "#5BB8D4",
//     justifyContent: "center",
//     alignItems: "center",
//     marginRight: 10,
//   },
//   userAvatarSmallText: {
//     color: "#0C1A22",
//     fontWeight: "800",
//     fontSize: 12,
//   },
//   userInfo: {
//     flex: 1,
//   },
//   userName: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   userProfession: {
//     fontSize: 12,
//     color: "#5BB8D4",
//   },
//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     marginTop: 16,
//     gap: 12,
//   },
//   modalButton: {
//     paddingHorizontal: 20,
//     paddingVertical: 10,
//     borderRadius: 8,
//   },
//   cancelModalButton: {
//     backgroundColor: "#F1F5F9",
//   },
//   cancelModalText: {
//     color: "#64748B",
//     fontWeight: "600",
//   },
//   sendModalButton: {
//     backgroundColor: "#0C1A22",
//   },
//   sendModalButtonDisabled: {
//     backgroundColor: "#CBD5E1",
//   },
//   sendModalText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
// });


// ============


import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Modal,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Alert,
  FlatList,
  ScrollView,
  Dimensions,
  Platform,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { API_URL } from "@env";

const { width, height } = Dimensions.get("window");

// ─── Helper ───────────────────────────────────────────────
const formatTime = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
};

// ─── Main Component ──────────────────────────────────────
export default function ChatScreen({ navigation }) {
  // ─── State ──────────────────────────────────────────────
  const [threads, setThreads] = useState([]);
  const [selectedThread, setSelectedThread] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [replyText, setReplyText] = useState("");
  const [newSubject, setNewSubject] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // New conversation modal
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [availableUsers, setAvailableUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [searchUser, setSearchUser] = useState("");
  const [newChatForm, setNewChatForm] = useState({ user: null, subject: "", message: "" });

  // Mobile layout toggle
  const [isMobile, setIsMobile] = useState(width < 768);
  const [mobileView, setMobileView] = useState("list");

  // Refs
  const flatListRef = useRef(null);

  // ─── Fetch Threads ─────────────────────────────────────
  const fetchThreads = useCallback(async () => {
    try {
      const response = await fetch(`${API_URL}/messages/users`);
      const data = await response.json();
      setThreads(data.data || []);
    } catch (error) {
      console.error("Error fetching threads:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchThreads();
    const interval = setInterval(fetchThreads, 10000);
    return () => clearInterval(interval);
  }, [fetchThreads]);

  // ─── Fetch Chat History ────────────────────────────────
  const fetchChatHistory = useCallback(async (threadId) => {
    try {
      const response = await fetch(`${API_URL}/messages/history?thread_id=${threadId}`);
      const data = await response.json();
      setChatHistory(data.data || []);
      if (data.thread) {
        setSelectedThread((prev) => ({ ...prev, ...data.thread }));
      }
      await fetch(`${API_URL}/messages/read/${threadId}`, { method: "PUT" });
      fetchThreads();
    } catch (error) {
      console.error("Error fetching chat history:", error);
      Alert.alert("Error", "Failed to load chat history.");
    }
  }, []);

  // ─── Handle Open Chat ──────────────────────────────────
  const handleOpenChat = async (thread) => {
    setSelectedThread(thread);
    setReplyText("");
    setNewSubject("");
    if (isMobile) setMobileView("chat");
    await fetchChatHistory(thread.id);
  };

  // ─── Scroll to bottom when messages change ──────────────
  useEffect(() => {
    if (chatHistory.length > 0 && flatListRef.current) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [chatHistory]);

  // ─── Send Reply ─────────────────────────────────────────
  const handleSendReply = async () => {
    if (!replyText.trim()) return;
    try {
      const payload = {
        thread_id: selectedThread.id,
        message_text: replyText,
        subject: newSubject || selectedThread.subject,
      };
      const response = await fetch(`${API_URL}/messages/admin-reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (result.success) {
        setReplyText("");
        setNewSubject("");
        await fetchChatHistory(selectedThread.id);
        fetchThreads();
      } else {
        Alert.alert("Error", result.message || "Failed to send reply.");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to send reply.");
    }
  };

  // ─── Fetch Available Users ─────────────────────────────
  const fetchAvailableUsers = async () => {
    setLoadingUsers(true);
    try {
      const response = await fetch(`${API_URL}/messages/available-users`);
      const data = await response.json();
      setAvailableUsers(data.data || []);
    } catch (error) {
      Alert.alert("Error", "Failed to load users.");
    } finally {
      setLoadingUsers(false);
    }
  };

  // ─── Start New Conversation ────────────────────────────
  const handleStartConversation = async () => {
    if (!newChatForm.user || !newChatForm.message) {
      Alert.alert("Validation", "Please select a user and type a message.");
      return;
    }
    try {
      const payload = {
        target_user_id: newChatForm.user.user_id,
        subject: newChatForm.subject || "General Inquiry",
        message_text: newChatForm.message,
      };
      const response = await fetch(`${API_URL}/messages/start-thread`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (result.success) {
        Alert.alert("Success", "Conversation started!");
        setNewChatOpen(false);
        setNewChatForm({ user: null, subject: "", message: "" });
        setSearchUser("");
        fetchThreads();
      } else {
        Alert.alert("Error", result.message || "Failed to start conversation.");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to start conversation.");
    }
  };

  // ─── Filter Users ───────────────────────────────────────
  const filteredUsers = availableUsers.filter((u) =>
    u.name.toLowerCase().includes(searchUser.toLowerCase())
  );

  // ─── Render Thread Item ────────────────────────────────
  const renderThreadItem = ({ item }) => {
    const isSelected = selectedThread?.id === item.id;
    const hasUnread = item.unread_count !== "0" && item.unread_count !== 0;
    const unreadCount = parseInt(item.unread_count) || 0;

    return (
      <TouchableOpacity
        style={[styles.threadItem, isSelected && styles.threadItemSelected]}
        onPress={() => handleOpenChat(item)}
        activeOpacity={0.7}
      >
        <View style={styles.threadRow}>
          <View style={styles.threadAvatarContainer}>
            <View style={styles.avatarBadgeWrapper}>
              <View style={[styles.avatar, isSelected && styles.avatarSelected]}>
                <Text style={[styles.avatarText, isSelected && styles.avatarTextSelected]}>
                  {item.name?.[0] || "?"}
                </Text>
              </View>
              {hasUnread && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadBadgeText}>{unreadCount}</Text>
                </View>
              )}
            </View>
          </View>
          <View style={styles.threadContent}>
            <View style={styles.threadHeader}>
              <Text style={[styles.threadName, hasUnread && styles.threadNameUnread]}>
                {item.name}
              </Text>
              <Text style={styles.threadTime}>{formatTime(item.last_active)}</Text>
            </View>
            <Text style={styles.threadProfession}>{item.profession}</Text>
            <View style={styles.threadFooter}>
              <Text style={[styles.threadSubject, hasUnread && styles.threadSubjectUnread]}>
                {item.subject}
              </Text>
              <View style={[styles.statusDot, { backgroundColor: item.status === "pending" ? "#F59E0B" : "#10B981" }]} />
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  // ─── Render User Item (for modal) ──────────────────────
  const renderUserItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.userItem,
        newChatForm.user?.user_id === item.user_id && styles.userItemSelected,
      ]}
      onPress={() => setNewChatForm({ ...newChatForm, user: item })}
    >
      <View style={styles.userAvatarSmall}>
        <Text style={styles.userAvatarSmallText}>{item.name?.[0] || "?"}</Text>
      </View>
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.name}</Text>
        <Text style={styles.userProfession}>{item.profession}</Text>
      </View>
      {newChatForm.user?.user_id === item.user_id && (
        <Ionicons name="checkmark-circle" size={20} color="#0C1A22" />
      )}
    </TouchableOpacity>
  );

  // ─── Render Chat Panel ──────────────────────────────────
  const renderChatPanel = () => {
    if (!selectedThread) {
      return (
        <View style={styles.emptyPane}>
          <View style={styles.emptyIconContainer}>
            <MaterialCommunityIcons name="chat-outline" size={32} color="#CBD5E1" />
          </View>
          <Text style={styles.emptyTitle}>Select a conversation</Text>
          <Text style={styles.emptySub}>Pick a thread from the list to start chatting</Text>
        </View>
      );
    }

    return (
      <View style={styles.chatPanel}>
        {/* Chat header */}
        <View style={styles.chatHeader}>
          {isMobile && (
            <TouchableOpacity onPress={() => { setMobileView("list"); setSelectedThread(null); }} style={styles.backButton}>
              <Ionicons name="arrow-back" size={24} color="#0C1A22" />
            </TouchableOpacity>
          )}
          <View style={styles.chatAvatar}>
            <Text style={styles.chatAvatarText}>{selectedThread.name?.[0] || "?"}</Text>
          </View>
          <View style={styles.chatHeaderInfo}>
            <Text style={styles.chatHeaderName}>{selectedThread.name}</Text>
            <Text style={styles.chatHeaderSub}>
              {selectedThread.profession}
              {selectedThread.subject && (
                <Text style={styles.chatHeaderSubject}> · {selectedThread.subject}</Text>
              )}
            </Text>
          </View>
          <View style={[styles.statusChip, { backgroundColor: selectedThread.status === "pending" ? "#FEF3C7" : "#DCFCE7" }]}>
            <Text style={[styles.statusChipText, { color: selectedThread.status === "pending" ? "#92400E" : "#166534" }]}>
              {selectedThread.status === "pending" ? "Pending" : "Replied"}
            </Text>
          </View>
        </View>

        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={chatHistory}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => {
            const isAdmin = item.is_admin;
            return (
              <View style={[styles.messageRow, isAdmin ? styles.messageRowRight : styles.messageRowLeft]}>
                {!isAdmin && (
                  <View style={styles.messageAvatarSmall}>
                    <Text style={styles.messageAvatarSmallText}>{selectedThread.name?.[0] || "?"}</Text>
                  </View>
                )}
                <View style={[styles.messageBubble, isAdmin ? styles.messageBubbleAdmin : styles.messageBubbleUser]}>
                  {isAdmin && <Text style={styles.messageAdminLabel}>YOU · ADMIN</Text>}
                  <Text style={[styles.messageText, isAdmin ? styles.messageTextAdmin : styles.messageTextUser]}>
                    {item.message_text}
                  </Text>
                  <Text style={[styles.messageTime, isAdmin ? styles.messageTimeAdmin : styles.messageTimeUser]}>
                    {formatTime(item.created_at)}
                  </Text>
                </View>
                {isAdmin && (
                  <View style={[styles.messageAvatarSmall, styles.messageAvatarAdmin]}>
                    <Text style={[styles.messageAvatarSmallText, styles.messageAvatarAdminText]}>AD</Text>
                  </View>
                )}
              </View>
            );
          }}
          contentContainerStyle={styles.messagesContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => { setRefreshing(true); fetchChatHistory(selectedThread.id); setRefreshing(false); }}
            />
          }
        />

        {/* Reply area */}
        <View style={styles.replyArea}>
          <TextInput
            style={styles.subjectInput}
            placeholder="Change subject (optional)"
            value={newSubject}
            onChangeText={setNewSubject}
            placeholderTextColor="#94A3B8"
          />
          <View style={styles.replyRow}>
            <TextInput
              style={styles.replyInput}
              placeholder="Type your reply…"
              value={replyText}
              onChangeText={setReplyText}
              multiline
              maxLength={1000}
              placeholderTextColor="#94A3B8"
            />
            <TouchableOpacity
              style={[styles.sendButton, !replyText.trim() && styles.sendButtonDisabled]}
              onPress={handleSendReply}
              disabled={!replyText.trim()}
            >
              <Ionicons name="send" size={20} color={replyText.trim() ? "#fff" : "#94A3B8"} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  // ─── Main Render ─────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading chats...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>Chats</Text>
          <Text style={styles.headerSub}>Manage and respond to enquiries.</Text>
        </View>
        <TouchableOpacity
          style={styles.newChatButton}
          onPress={() => {
            setNewChatOpen(true);
            fetchAvailableUsers();
            setSearchUser("");
          }}
        >
          <Ionicons name="add" size={20} color="#fff" />
          <Text style={styles.newChatButtonText}>New</Text>
        </TouchableOpacity>
      </View>

      {/* Two-pane layout */}
      <View style={styles.paneContainer}>
        {/* Thread list */}
        {(!isMobile || mobileView === "list") && (
          <View style={[styles.threadList, isMobile && styles.threadListMobile]}>
            <View style={styles.threadListHeader}>
              <Text style={styles.threadListTitle}>All Threads</Text>
              <View style={styles.threadCount}>
                <Text style={styles.threadCountText}>{threads.length}</Text>
              </View>
            </View>
            <FlatList
              data={threads}
              keyExtractor={(item) => String(item.id)}
              renderItem={renderThreadItem}
              contentContainerStyle={styles.threadListContent}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchThreads(); }} />
              }
              ListEmptyComponent={
                <View style={styles.emptyThreads}>
                  <MaterialCommunityIcons name="chat-outline" size={36} color="#E2E8F0" />
                  <Text style={styles.emptyThreadsText}>No enquiries yet</Text>
                </View>
              }
            />
          </View>
        )}

        {/* Chat panel */}
        {(!isMobile || mobileView === "chat") && (
          <View style={styles.chatPanelContainer}>
            {renderChatPanel()}
          </View>
        )}
      </View>

      {/*
        ─── New Conversation Modal (FIXED FOR MOBILE) ────────────────
        Changes made vs. original:
        1. Modal now uses presentationStyle="overFullScreen" + statusBarTranslucent
           so it actually covers the full screen on Android instead of being
           clipped/mis-positioned.
        2. Added KeyboardAvoidingView so the keyboard doesn't cover the
           Subject/Message inputs on mobile.
        3. modalOverlay now anchors the sheet to the bottom on mobile
           (justifyContent: "flex-end") — a proper bottom-sheet pattern —
           and stays centered on tablet/desktop widths.
        4. modalContent height is now capped with a mobile-safe maxHeight
           and the whole body scrolls (ScrollView) so nothing gets cut off
           on short screens, instead of the old fixed-height View that
           silently clipped content (this is what caused the broken look
           in your screenshot).
        5. The user FlatList inside now has nestedScrollEnabled so it can
           scroll independently inside the outer ScrollView without
           swallowing gestures.
      */}
      <Modal
        visible={newChatOpen}
        transparent
        animationType="slide"
        statusBarTranslucent
        presentationStyle="overFullScreen"
        onRequestClose={() => setNewChatOpen(false)}
      >
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <TouchableWithoutFeedback onPress={() => setNewChatOpen(false)}>
            <View style={styles.modalOverlay}>
              <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
                <View style={styles.modalContent}>
                  <View style={styles.modalHandle} />

                  <View style={styles.modalHeader}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.modalTitle}>Start New Conversation</Text>
                      <Text style={styles.modalSub}>Send a direct message to any user</Text>
                    </View>
                    <TouchableOpacity onPress={() => setNewChatOpen(false)} style={styles.modalClose}>
                      <Ionicons name="close" size={24} color="#64748B" />
                    </TouchableOpacity>
                  </View>

                  <ScrollView
                    style={styles.modalBody}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                  >
                    {/* User search */}
                    <Text style={styles.modalLabel}>Select User</Text>
                    <TextInput
                      style={styles.modalInput}
                      placeholder="Search user..."
                      value={searchUser}
                      onChangeText={setSearchUser}
                      placeholderTextColor="#94A3B8"
                    />

                    {loadingUsers ? (
                      <ActivityIndicator size="small" color="#0C1A22" style={{ marginVertical: 12 }} />
                    ) : (
                      <FlatList
                        data={filteredUsers}
                        keyExtractor={(item) => String(item.user_id)}
                        renderItem={renderUserItem}
                        style={styles.userList}
                        showsVerticalScrollIndicator={false}
                        nestedScrollEnabled
                        keyboardShouldPersistTaps="handled"
                      />
                    )}

                    {/* Subject */}
                    <Text style={styles.modalLabel}>Subject</Text>
                    <TextInput
                      style={styles.modalInput}
                      placeholder="e.g. Performance Review"
                      value={newChatForm.subject}
                      onChangeText={(text) => setNewChatForm({ ...newChatForm, subject: text })}
                      placeholderTextColor="#94A3B8"
                    />

                    {/* Message */}
                    <Text style={styles.modalLabel}>Message</Text>
                    <TextInput
                      style={[styles.modalInput, styles.modalTextArea]}
                      placeholder="Write your opening message…"
                      value={newChatForm.message}
                      onChangeText={(text) => setNewChatForm({ ...newChatForm, message: text })}
                      multiline
                      numberOfLines={4}
                      placeholderTextColor="#94A3B8"
                    />

                    <View style={styles.modalActions}>
                      <TouchableOpacity
                        style={[styles.modalButton, styles.cancelModalButton]}
                        onPress={() => setNewChatOpen(false)}
                      >
                        <Text style={styles.cancelModalText}>Cancel</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[
                          styles.modalButton,
                          styles.sendModalButton,
                          (!newChatForm.user || !newChatForm.message) && styles.sendModalButtonDisabled,
                        ]}
                        onPress={handleStartConversation}
                        disabled={!newChatForm.user || !newChatForm.message}
                      >
                        <Text style={styles.sendModalText}>Send Message</Text>
                      </TouchableOpacity>
                    </View>
                  </ScrollView>
                </View>
              </TouchableWithoutFeedback>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

// ─── Styles ──────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f7fb",
  },
  center: {
    justifyContent: "center",
    alignItems: "center",
  },

  // ─── Header ─────────────────────────────────────────────
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "900",
    color: "#0C1A22",
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 13,
    color: "#64748B",
    marginTop: 2,
  },
  newChatButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0C1A22",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    gap: 4,
    flexShrink: 0,
  },
  newChatButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
  },

  // ─── Panes ──────────────────────────────────────────────
  paneContainer: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    margin: 12,
    marginTop: 8,
    overflow: "hidden",
    minHeight: 400,
  },
  threadList: {
    width: 320,
    borderRightWidth: 1,
    borderRightColor: "#E2E8F0",
    backgroundColor: "#fff",
    flexShrink: 0,
  },
  threadListMobile: {
    width: "100%",
    borderRightWidth: 0,
  },
  threadListHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  threadListTitle: {
    fontSize: 11,
    fontWeight: "800",
    color: "#0C1A22",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  threadCount: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  threadCountText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748B",
  },
  threadListContent: {
    paddingVertical: 4,
  },

  // ─── Thread Item ────────────────────────────────────────
  threadItem: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderLeftWidth: 3,
    borderLeftColor: "transparent",
  },
  threadItemSelected: {
    backgroundColor: "rgba(91,184,212,0.07)",
    borderLeftColor: "#5BB8D4",
  },
  threadRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  threadAvatarContainer: {
    marginRight: 10,
  },
  avatarBadgeWrapper: {
    position: "relative",
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarSelected: {
    backgroundColor: "#0C1A22",
  },
  avatarText: {
    fontSize: 14,
    fontWeight: "800",
    color: "#64748B",
  },
  avatarTextSelected: {
    color: "#5BB8D4",
  },
  unreadBadge: {
    position: "absolute",
    top: -4,
    right: -4,
    backgroundColor: "#EF4444",
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  unreadBadgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "800",
  },
  threadContent: {
    flex: 1,
  },
  threadHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 1,
  },
  threadName: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0C1A22",
  },
  threadNameUnread: {
    fontWeight: "800",
  },
  threadTime: {
    fontSize: 10,
    color: "#94A3B8",
  },
  threadProfession: {
    fontSize: 10,
    fontWeight: "700",
    color: "#5BB8D4",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  threadFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  threadSubject: {
    fontSize: 12,
    color: "#94A3B8",
    flex: 1,
    marginRight: 8,
  },
  threadSubjectUnread: {
    color: "#334155",
    fontWeight: "600",
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  emptyThreads: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 50,
  },
  emptyThreadsText: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: "600",
    color: "#94A3B8",
  },

  // ─── Chat Panel ─────────────────────────────────────────
  chatPanelContainer: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  chatPanel: {
    flex: 1,
    flexDirection: "column",
    backgroundColor: "#F8FAFC",
  },
  emptyPane: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  emptyIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#F1F5F9",
    justifyContent: "center",
    alignItems: "center",
  },
  emptyTitle: {
    marginTop: 14,
    fontSize: 16,
    fontWeight: "700",
    color: "#334155",
  },
  emptySub: {
    marginTop: 4,
    fontSize: 14,
    color: "#94A3B8",
    textAlign: "center",
  },

  chatHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  backButton: {
    marginRight: 6,
    padding: 4,
  },
  chatAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#0C1A22",
    justifyContent: "center",
    alignItems: "center",
  },
  chatAvatarText: {
    color: "#5BB8D4",
    fontWeight: "900",
    fontSize: 14,
  },
  chatHeaderInfo: {
    flex: 1,
    marginLeft: 8,
  },
  chatHeaderName: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0C1A22",
  },
  chatHeaderSub: {
    fontSize: 11,
    color: "#64748B",
  },
  chatHeaderSubject: {
    color: "#5BB8D4",
    fontWeight: "600",
  },
  statusChip: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 12,
  },
  statusChipText: {
    fontSize: 10,
    fontWeight: "700",
  },

  messagesContainer: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexGrow: 1,
  },
  messageRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginBottom: 10,
  },
  messageRowRight: {
    justifyContent: "flex-end",
  },
  messageRowLeft: {
    justifyContent: "flex-start",
  },
  messageAvatarSmall: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 4,
  },
  messageAvatarSmallText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#64748B",
  },
  messageAvatarAdmin: {
    backgroundColor: "#5BB8D4",
  },
  messageAvatarAdminText: {
    color: "#0C1A22",
  },
  messageBubble: {
    maxWidth: "78%",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
  },
  messageBubbleUser: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderBottomLeftRadius: 4,
  },
  messageBubbleAdmin: {
    backgroundColor: "#0C1A22",
    borderBottomRightRadius: 4,
  },
  messageAdminLabel: {
    fontSize: 8,
    fontWeight: "600",
    color: "rgba(255,255,255,0.4)",
    textAlign: "right",
    marginBottom: 2,
  },
  messageText: {
    fontSize: 13,
    lineHeight: 18,
  },
  messageTextUser: {
    color: "#334155",
  },
  messageTextAdmin: {
    color: "#fff",
  },
  messageTime: {
    fontSize: 9,
    marginTop: 3,
    textAlign: "right",
  },
  messageTimeUser: {
    color: "#CBD5E1",
  },
  messageTimeAdmin: {
    color: "rgba(255,255,255,0.3)",
  },

  replyArea: {
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  subjectInput: {
    fontSize: 12,
    color: "#0C1A22",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 6,
    marginBottom: 6,
  },
  replyRow: {
    flexDirection: "row",
    alignItems: "flex-end",
  },
  replyInput: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    maxHeight: 80,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    marginRight: 6,
  },
  sendButton: {
    backgroundColor: "#0C1A22",
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  sendButtonDisabled: {
    backgroundColor: "#E2E8F0",
  },

  // ─── Modal (FIXED FOR MOBILE) ───────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: width < 768 ? "flex-end" : "center",
    alignItems: "center",
    padding: width < 768 ? 0 : 20,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: width < 768 ? 0 : 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: Platform.OS === "ios" ? 24 : 20,
    width: width < 768 ? "100%" : Math.min(400, width - 32),
    maxHeight: width < 768 ? height * 0.9 : height * 0.8,
  },
  modalHandle: {
    width: 40,
    height: 4,
    backgroundColor: "#D1D5DB",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 12,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0C1A22",
  },
  modalSub: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 2,
  },
  modalClose: {
    padding: 4,
  },
  modalBody: {
    flexGrow: 0,
  },
  modalLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
    marginTop: 10,
    marginBottom: 4,
  },
  modalInput: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: "#0C1A22",
  },
  modalTextArea: {
    height: 80,
    textAlignVertical: "top",
  },
  userList: {
    maxHeight: 150,
    marginBottom: 4,
  },
  userItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 8,
  },
  userItemSelected: {
    backgroundColor: "#E8F4F9",
  },
  userAvatarSmall: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#5BB8D4",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  userAvatarSmallText: {
    color: "#0C1A22",
    fontWeight: "800",
    fontSize: 12,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0C1A22",
  },
  userProfession: {
    fontSize: 11,
    color: "#5BB8D4",
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 14,
    marginBottom: 8,
    gap: 10,
  },
  modalButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
  },
  cancelModalButton: {
    backgroundColor: "#F1F5F9",
  },
  cancelModalText: {
    color: "#64748B",
    fontWeight: "600",
  },
  sendModalButton: {
    backgroundColor: "#0C1A22",
  },
  sendModalButtonDisabled: {
    backgroundColor: "#CBD5E1",
  },
  sendModalText: {
    color: "#fff",
    fontWeight: "600",
  },
});