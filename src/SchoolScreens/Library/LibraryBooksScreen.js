// // screens/LibraryBooksScreen.js

// import React, { useState, useEffect, useCallback, useContext } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   ScrollView,
//   TouchableOpacity,
//   ActivityIndicator,
//   Alert,
//   Dimensions,
//   RefreshControl,
//   StatusBar,
//   TextInput,
//   Modal,
//   FlatList,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { AuthContext } from "../../context/AuthContext";
// import { API_URL } from "@env";

// const { width } = Dimensions.get("window");

// // ─── Helper ──────────────────────────────────────────────
// const formatCurrency = (amount) =>
//   `₹${Number(amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

// // ─── Book Card Component ──────────────────────────────────
// const BookCard = ({ book, onEdit, onDelete }) => {
//   const availableColor = book.available_quantity > 0 ? "#4CAF50" : "#F44336";
  
//   return (
//     <View style={styles.bookCard}>
//       <View style={styles.bookHeader}>
//         <Ionicons name="book-outline" size={32} color="#fff" />
//       </View>
//       <View style={styles.bookBody}>
//         <Text style={styles.bookTitle} numberOfLines={1}>
//           {book.title}
//         </Text>
//         <Text style={styles.bookAuthor} numberOfLines={1}>
//           {book.author}
//         </Text>
        
//         <View style={styles.bookStats}>
//           <View style={styles.statRow}>
//             <Text style={styles.statLabel}>Available:</Text>
//             <Text style={[styles.statValue, { color: availableColor }]}>
//               {book.available_quantity} / {book.quantity}
//             </Text>
//           </View>
//           <View style={styles.statRow}>
//             <Text style={styles.statLabel}>Price:</Text>
//             <Text style={styles.statValue}>{formatCurrency(book.price)}</Text>
//           </View>
//         </View>

//         <View style={styles.bookActions}>
//           <TouchableOpacity
//             style={[styles.actionBtn, styles.editBtn]}
//             onPress={() => onEdit(book)}
//           >
//             <Ionicons name="create-outline" size={18} color="#1a237e" />
//           </TouchableOpacity>
//           <TouchableOpacity
//             style={[styles.actionBtn, styles.deleteBtn]}
//             onPress={() => onDelete(book.book_id)}
//           >
//             <Ionicons name="trash-outline" size={18} color="#C0381A" />
//           </TouchableOpacity>
//         </View>
//       </View>
//     </View>
//   );
// };

// // ─── Main Component ──────────────────────────────────────
// export default function LibraryBooksScreen({ navigation, route }) {
//   const { schoolId: routeSchoolId, libraryId: routeLibraryId } = route.params || {};
//   const { userData } = useContext(AuthContext);
//   const toast = { show: () => {} }; // Replace with actual toast

//   const [books, setBooks] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [libraryId, setLibraryId] = useState(null);

//   // Modal states
//   const [addModalVisible, setAddModalVisible] = useState(false);
//   const [editModalVisible, setEditModalVisible] = useState(false);
//   const [deleteModalVisible, setDeleteModalVisible] = useState(false);
//   const [selectedBook, setSelectedBook] = useState(null);
//   const [bookToDelete, setBookToDelete] = useState(null);

//   // Form state
//   const [formData, setFormData] = useState({
//     title: "",
//     author: "",
//     publisher: "",
//     description: "",
//     quantity: "",
//     price: "",
//     isbn: "",
//   });
//   const [errors, setErrors] = useState({});
//   const [submitting, setSubmitting] = useState(false);

//   // ─── Get library ID ──────────────────────────────────────
//   useEffect(() => {
//     if (userData) {
//       const libId = routeLibraryId || userData?.library_id || 1;
//       setLibraryId(libId);
//     }
//   }, [userData, routeLibraryId]);

//   // ─── Fetch Books ──────────────────────────────────────────
//   const fetchBooks = useCallback(async () => {
//     if (!libraryId) return;
//     setLoading(true);
//     try {
//       const url = `${API_URL}/library/books?library_id=${libraryId}`;
//       const response = await fetch(url);
//       if (!response.ok) throw new Error("Failed to fetch books");
//       const data = await response.json();
//       setBooks(Array.isArray(data) ? data : []);
//     } catch (error) {
//       console.error("Error fetching books:", error);
//       Alert.alert("Error", "Failed to load books.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [libraryId]);

//   useEffect(() => {
//     if (libraryId) {
//       fetchBooks();
//     }
//   }, [fetchBooks, libraryId]);

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchBooks();
//   };

//   // ─── Filter Books ─────────────────────────────────────────
//   const filteredBooks = books.filter(
//     (book) =>
//       book.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       book.author?.toLowerCase().includes(searchQuery.toLowerCase()) ||
//       book.isbn?.toLowerCase().includes(searchQuery.toLowerCase())
//   );

//   // ─── Form Validation ──────────────────────────────────────
//   const validateForm = () => {
//     const newErrors = {};
//     if (!formData.title?.trim()) newErrors.title = "Title is required";
//     if (!formData.author?.trim()) newErrors.author = "Author is required";
//     if (!formData.quantity || parseInt(formData.quantity) <= 0)
//       newErrors.quantity = "Valid quantity required";
//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   // ─── Reset Form ──────────────────────────────────────────
//   const resetForm = () => {
//     setFormData({
//       title: "",
//       author: "",
//       publisher: "",
//       description: "",
//       quantity: "",
//       price: "",
//       isbn: "",
//     });
//     setErrors({});
//     setSelectedBook(null);
//   };

//   // ─── Handlers ─────────────────────────────────────────────
//   const handleAddBook = async () => {
//     if (!validateForm()) return;
//     setSubmitting(true);
//     try {
//       const payload = {
//         ...formData,
//         library_id: libraryId,
//         quantity: parseInt(formData.quantity) || 1,
//         price: parseFloat(formData.price) || 0,
//       };
//       const response = await fetch(`${API_URL}/library/books`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Failed to add book");
//       Alert.alert("Success", "Book added successfully");
//       setAddModalVisible(false);
//       resetForm();
//       fetchBooks();
//     } catch (error) {
//       Alert.alert("Error", "Failed to add book.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleEditBook = async () => {
//     if (!validateForm()) return;
//     setSubmitting(true);
//     try {
//       const payload = {
//         ...formData,
//         quantity: parseInt(formData.quantity) || 1,
//         price: parseFloat(formData.price) || 0,
//       };
//       const response = await fetch(`${API_URL}/library/books/${selectedBook.book_id}`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });
//       if (!response.ok) throw new Error("Failed to update book");
//       Alert.alert("Success", "Book updated successfully");
//       setEditModalVisible(false);
//       resetForm();
//       fetchBooks();
//     } catch (error) {
//       Alert.alert("Error", "Failed to update book.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const handleDeleteBook = async () => {
//     if (!bookToDelete) return;
//     setSubmitting(true);
//     try {
//       const response = await fetch(`${API_URL}/library/books/${bookToDelete}`, {
//         method: "DELETE",
//       });
//       if (!response.ok) throw new Error("Failed to delete book");
//       Alert.alert("Success", "Book deleted successfully");
//       setDeleteModalVisible(false);
//       setBookToDelete(null);
//       fetchBooks();
//     } catch (error) {
//       Alert.alert("Error", "Failed to delete book.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const openEdit = (book) => {
//     setSelectedBook(book);
//     setFormData({
//       title: book.title || "",
//       author: book.author || "",
//       publisher: book.publisher || "",
//       description: book.description || "",
//       quantity: String(book.quantity || ""),
//       price: String(book.price || ""),
//       isbn: book.isbn || "",
//     });
//     setEditModalVisible(true);
//   };

//   // ─── Render Book Form ────────────────────────────────────
//   const renderBookForm = (isEdit = false) => (
//     <View style={styles.formContainer}>
//       <View style={styles.formField}>
//         <Text style={styles.formLabel}>Book Title *</Text>
//         <TextInput
//           style={[styles.formInput, errors.title && styles.formInputError]}
//           value={formData.title}
//           onChangeText={(text) => setFormData({ ...formData, title: text })}
//           placeholder="Enter book title"
//           placeholderTextColor="#94a3b8"
//         />
//         {errors.title && <Text style={styles.formError}>{errors.title}</Text>}
//       </View>

//       <View style={styles.formRow}>
//         <View style={[styles.formField, { flex: 1, marginRight: 8 }]}>
//           <Text style={styles.formLabel}>Author *</Text>
//           <TextInput
//             style={[styles.formInput, errors.author && styles.formInputError]}
//             value={formData.author}
//             onChangeText={(text) => setFormData({ ...formData, author: text })}
//             placeholder="Enter author name"
//             placeholderTextColor="#94a3b8"
//           />
//           {errors.author && <Text style={styles.formError}>{errors.author}</Text>}
//         </View>
//         <View style={[styles.formField, { flex: 1, marginLeft: 8 }]}>
//           <Text style={styles.formLabel}>ISBN</Text>
//           <TextInput
//             style={styles.formInput}
//             value={formData.isbn}
//             onChangeText={(text) => setFormData({ ...formData, isbn: text })}
//             placeholder="Enter ISBN"
//             placeholderTextColor="#94a3b8"
//           />
//         </View>
//       </View>

//       <View style={styles.formRow}>
//         <View style={[styles.formField, { flex: 1, marginRight: 8 }]}>
//           <Text style={styles.formLabel}>Publisher</Text>
//           <TextInput
//             style={styles.formInput}
//             value={formData.publisher}
//             onChangeText={(text) => setFormData({ ...formData, publisher: text })}
//             placeholder="Enter publisher"
//             placeholderTextColor="#94a3b8"
//           />
//         </View>
//         <View style={[styles.formField, { flex: 1, marginLeft: 8 }]}>
//           <Text style={styles.formLabel}>Price (₹)</Text>
//           <TextInput
//             style={styles.formInput}
//             value={formData.price}
//             onChangeText={(text) => setFormData({ ...formData, price: text })}
//             placeholder="0.00"
//             placeholderTextColor="#94a3b8"
//             keyboardType="numeric"
//           />
//         </View>
//       </View>

//       <View style={styles.formField}>
//         <Text style={styles.formLabel}>Quantity *</Text>
//         <TextInput
//           style={[styles.formInput, errors.quantity && styles.formInputError]}
//           value={formData.quantity}
//           onChangeText={(text) => setFormData({ ...formData, quantity: text })}
//           placeholder="Enter quantity"
//           placeholderTextColor="#94a3b8"
//           keyboardType="numeric"
//         />
//         {errors.quantity && <Text style={styles.formError}>{errors.quantity}</Text>}
//       </View>

//       <View style={styles.formField}>
//         <Text style={styles.formLabel}>Description</Text>
//         <TextInput
//           style={[styles.formInput, styles.formTextArea]}
//           value={formData.description}
//           onChangeText={(text) => setFormData({ ...formData, description: text })}
//           placeholder="Enter book description"
//           placeholderTextColor="#94a3b8"
//           multiline
//           numberOfLines={3}
//           textAlignVertical="top"
//         />
//       </View>
//     </View>
//   );

//   // ─── Render ──────────────────────────────────────────────
//   if (loading) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#1a237e" />
//         <Text style={styles.loadingText}>Loading books...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />

//       <View style={styles.header}>
//         <View style={styles.headerLeft}>
//           <TouchableOpacity
//             onPress={() => navigation.goBack()}
//             style={styles.backButton}
//             activeOpacity={0.7}
//           >
//             <Ionicons name="arrow-back" size={24} color="#0C1A22" />
//           </TouchableOpacity>
//           <Text style={styles.headerTitle}>Library Books</Text>
//         </View>
//         <TouchableOpacity
//           style={styles.addButton}
//           onPress={() => {
//             resetForm();
//             setAddModalVisible(true);
//           }}
//           activeOpacity={0.8}
//         >
//           <Ionicons name="add" size={22} color="#fff" />
//           <Text style={styles.addButtonText}>Add New</Text>
//         </TouchableOpacity>
//       </View>

//       {/* ─── Search ──────────────────────────────────────────── */}
//       <View style={styles.searchContainer}>
//         <Ionicons name="search" size={20} color="#94a3b8" style={styles.searchIcon} />
//         <TextInput
//           style={styles.searchInput}
//           placeholder="Search books by title, author, or ISBN..."
//           value={searchQuery}
//           onChangeText={setSearchQuery}
//           placeholderTextColor="#94a3b8"
//         />
//         {searchQuery.length > 0 && (
//           <TouchableOpacity onPress={() => setSearchQuery("")}>
//             <Ionicons name="close-circle" size={20} color="#94a3b8" />
//           </TouchableOpacity>
//         )}
//       </View>

//       {/* ─── Books Grid ──────────────────────────────────────── */}
//       <FlatList
//         data={filteredBooks}
//         keyExtractor={(item) => String(item.book_id)}
//         numColumns={2}
//         columnWrapperStyle={styles.gridRow}
//         renderItem={({ item }) => (
//           <BookCard
//             book={item}
//             onEdit={openEdit}
//             onDelete={(id) => {
//               setBookToDelete(id);
//               setDeleteModalVisible(true);
//             }}
//           />
//         )}
//         contentContainerStyle={styles.listContent}
//         refreshControl={
//           <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
//         }
//         ListEmptyComponent={
//           <View style={styles.emptyContainer}>
//             <Ionicons name="book-outline" size={64} color="#CBD5E1" />
//             <Text style={styles.emptyTitle}>No books found</Text>
//             <Text style={styles.emptySub}>
//               {searchQuery.length > 0
//                 ? "Try adjusting your search"
//                 : "Add your first book to get started"}
//             </Text>
//           </View>
//         }
//         showsVerticalScrollIndicator={false}
//       />

//       {/* ─── Add Book Modal ──────────────────────────────────── */}
//       <Modal
//         visible={addModalVisible}
//         transparent
//         animationType="slide"
//         onRequestClose={() => {
//           setAddModalVisible(false);
//           resetForm();
//         }}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>Add New Book</Text>
//             <ScrollView showsVerticalScrollIndicator={false}>
//               {renderBookForm(false)}
//             </ScrollView>
//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => {
//                   setAddModalVisible(false);
//                   resetForm();
//                 }}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.saveButton]}
//                 onPress={handleAddBook}
//                 disabled={submitting}
//               >
//                 {submitting ? (
//                   <ActivityIndicator size="small" color="#fff" />
//                 ) : (
//                   <Text style={styles.saveButtonText}>Add Book</Text>
//                 )}
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Edit Book Modal ─────────────────────────────────── */}
//       <Modal
//         visible={editModalVisible}
//         transparent
//         animationType="slide"
//         onRequestClose={() => {
//           setEditModalVisible(false);
//           resetForm();
//         }}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={styles.modalContent}>
//             <Text style={styles.modalTitle}>Edit Book</Text>
//             <ScrollView showsVerticalScrollIndicator={false}>
//               {renderBookForm(true)}
//             </ScrollView>
//             <View style={styles.modalActions}>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.cancelButton]}
//                 onPress={() => {
//                   setEditModalVisible(false);
//                   resetForm();
//                 }}
//               >
//                 <Text style={styles.cancelButtonText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.modalButton, styles.saveButton]}
//                 onPress={handleEditBook}
//                 disabled={submitting}
//               >
//                 {submitting ? (
//                   <ActivityIndicator size="small" color="#fff" />
//                 ) : (
//                   <Text style={styles.saveButtonText}>Save Changes</Text>
//                 )}
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>

//       {/* ─── Delete Confirmation Modal ───────────────────────── */}
//       <Modal
//         visible={deleteModalVisible}
//         transparent
//         animationType="fade"
//         onRequestClose={() => setDeleteModalVisible(false)}
//       >
//         <View style={styles.modalOverlay}>
//           <View style={styles.deleteModal}>
//             <View style={styles.deleteIconContainer}>
//               <Ionicons name="trash-outline" size={40} color="#C0381A" />
//             </View>
//             <Text style={styles.deleteTitle}>Confirm Delete</Text>
//             <Text style={styles.deleteMessage}>
//               Are you sure you want to delete this book? This action cannot be undone.
//             </Text>
//             <View style={styles.deleteActions}>
//               <TouchableOpacity
//                 style={[styles.deleteButton, styles.deleteCancelButton]}
//                 onPress={() => setDeleteModalVisible(false)}
//               >
//                 <Text style={styles.deleteCancelText}>Cancel</Text>
//               </TouchableOpacity>
//               <TouchableOpacity
//                 style={[styles.deleteButton, styles.deleteConfirmButton]}
//                 onPress={handleDeleteBook}
//                 disabled={submitting}
//               >
//                 {submitting ? (
//                   <ActivityIndicator size="small" color="#fff" />
//                 ) : (
//                   <Text style={styles.deleteConfirmText}>Delete</Text>
//                 )}
//               </TouchableOpacity>
//             </View>
//           </View>
//         </View>
//       </Modal>
//     </SafeAreaView>
//   );
// }

// // ─── Styles ──────────────────────────────────────────────
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#f4f7fb",
//   },
//   center: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     paddingHorizontal: 20,
//   },
//   loadingText: {
//     marginTop: 16,
//     color: "#6b7280",
//     fontSize: 14,
//   },

//   // ─── Header ──────────────────────────────────────────────
//   header: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//     backgroundColor: "#fff",
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   headerLeft: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   backButton: {
//     marginRight: 12,
//     padding: 4,
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: "800",
//     color: "#0C1A22",
//   },
//   addButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#1a237e",
//     paddingHorizontal: 14,
//     paddingVertical: 8,
//     borderRadius: 10,
//     gap: 4,
//   },
//   addButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//     fontSize: 13,
//   },

//   // ─── Search ──────────────────────────────────────────────
//   searchContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     marginHorizontal: 16,
//     marginTop: 12,
//     marginBottom: 12,
//     paddingHorizontal: 12,
//     borderRadius: 12,
//     borderWidth: 1,
//     borderColor: "#E2E8F0",
//     height: 44,
//   },
//   searchIcon: {
//     marginRight: 8,
//   },
//   searchInput: {
//     flex: 1,
//     fontSize: 14,
//     color: "#0C1A22",
//     height: 44,
//     padding: 0,
//   },

//   // ─── Grid ──────────────────────────────────────────────────
//   listContent: {
//     paddingHorizontal: 12,
//     paddingBottom: 20,
//   },
//   gridRow: {
//     justifyContent: "space-between",
//     marginBottom: 12,
//   },

//   // ─── Book Card ────────────────────────────────────────────
//   bookCard: {
//     width: (width - 0) / 2,
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     borderWidth: 1,
//     borderColor: "rgba(0,0,0,0.05)",
//     shadowColor: "#000",
//     shadowOpacity: 0.03,
//     shadowRadius: 8,
//     shadowOffset: { width: 0, height: 4 },
//     elevation: 2,
//     overflow: "hidden",
//   },
//   bookHeader: {
//     height: 70,
//     backgroundColor: "#5BB8D4",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   bookBody: {
//     padding: 12,
//   },
//   bookTitle: {
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 2,
//   },
//   bookAuthor: {
//     fontSize: 12,
//     color: "#64748B",
//     marginBottom: 8,
//   },
//   bookStats: {
//     marginBottom: 10,
//   },
//   statRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     paddingVertical: 2,
//   },
//   statLabel: {
//     fontSize: 11,
//     color: "#94a3b8",
//   },
//   statValue: {
//     fontSize: 11,
//     fontWeight: "600",
//     color: "#0C1A22",
//   },
//   bookActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     borderTopWidth: 1,
//     borderTopColor: "#F1F5F9",
//     paddingTop: 8,
//     gap: 4,
//   },
//   actionBtn: {
//     width: 32,
//     height: 32,
//     borderRadius: 8,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   editBtn: {
//     backgroundColor: "rgba(26,35,126,0.08)",
//   },
//   deleteBtn: {
//     backgroundColor: "rgba(192,56,26,0.08)",
//   },

//   // ─── Empty State ──────────────────────────────────────────
//   emptyContainer: {
//     alignItems: "center",
//     justifyContent: "center",
//     paddingVertical: 60,
//   },
//   emptyTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginTop: 12,
//   },
//   emptySub: {
//     fontSize: 14,
//     color: "#94a3b8",
//     marginTop: 4,
//   },

//   // ─── Form ──────────────────────────────────────────────────
//   formContainer: {
//     marginTop: 4,
//   },
//   formField: {
//     marginBottom: 12,
//   },
//   formRow: {
//     flexDirection: "row",
//   },
//   formLabel: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#1e293b",
//     marginBottom: 4,
//   },
//   formInput: {
//     borderWidth: 1,
//     borderColor: "#CBD5E1",
//     borderRadius: 8,
//     paddingHorizontal: 12,
//     paddingVertical: 10,
//     fontSize: 14,
//     backgroundColor: "#fff",
//     color: "#0C1A22",
//   },
//   formInputError: {
//     borderColor: "#F44336",
//   },
//   formTextArea: {
//     height: 80,
//     textAlignVertical: "top",
//   },
//   formError: {
//     fontSize: 11,
//     color: "#F44336",
//     marginTop: 2,
//   },

//   // ─── Modals ──────────────────────────────────────────────
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 20,
//   },
//   modalContent: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 20,
//     width: width - 32,
//     maxHeight: "85%",
//   },
//   modalTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#1a237e",
//     textAlign: "center",
//     marginBottom: 16,
//   },
//   modalActions: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 10,
//     marginTop: 16,
//     borderTopWidth: 1,
//     borderTopColor: "#F1F5F9",
//     paddingTop: 16,
//   },
//   modalButton: {
//     paddingHorizontal: 20,
//     paddingVertical: 10,
//     borderRadius: 8,
//     minWidth: 80,
//     alignItems: "center",
//   },
//   cancelButton: {
//     backgroundColor: "#F1F5F9",
//   },
//   cancelButtonText: {
//     color: "#475569",
//     fontWeight: "600",
//   },
//   saveButton: {
//     backgroundColor: "#1a237e",
//   },
//   saveButtonText: {
//     color: "#fff",
//     fontWeight: "600",
//   },

//   // ─── Delete Modal ─────────────────────────────────────────
//   deleteModal: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 24,
//     width: width - 48,
//     alignItems: "center",
//   },
//   deleteIconContainer: {
//     width: 64,
//     height: 64,
//     borderRadius: 32,
//     backgroundColor: "rgba(192,56,26,0.10)",
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: 12,
//   },
//   deleteTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginBottom: 8,
//   },
//   deleteMessage: {
//     fontSize: 14,
//     color: "#475569",
//     textAlign: "center",
//     marginBottom: 20,
//     lineHeight: 20,
//   },
//   deleteActions: {
//     flexDirection: "row",
//     gap: 10,
//     width: "100%",
//   },
//   deleteButton: {
//     flex: 1,
//     paddingVertical: 10,
//     borderRadius: 8,
//     alignItems: "center",
//   },
//   deleteCancelButton: {
//     backgroundColor: "#F1F5F9",
//   },
//   deleteCancelText: {
//     color: "#475569",
//     fontWeight: "600",
//   },
//   deleteConfirmButton: {
//     backgroundColor: "#C0381A",
//   },
//   deleteConfirmText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
// });



// ============ ui fixed code excel point =============


// screens/LibraryBooksScreen.js

import React, { useState, useEffect, useCallback, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
  RefreshControl,
  StatusBar,
  TextInput,
  Modal,
  FlatList,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");
const CARD_MARGIN = 8;
const CARD_WIDTH = (width - 32 - CARD_MARGIN * 2) / 2; // 16 padding on each side

// ─── Helper ──────────────────────────────────────────────
const formatCurrency = (amount) =>
  `₹${Number(amount).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;

// ─── Book Card Component ──────────────────────────────────
const BookCard = ({ book, onEdit, onDelete }) => {
  const availableColor = book.available_quantity > 0 ? "#4CAF50" : "#F44336";
  const inStock = book.available_quantity > 0;

  return (
    <View style={styles.bookCard}>
      {/* Header with gradient */}
      <View style={styles.bookHeader}>
        <Ionicons name="book" size={36} color="#fff" />
      </View>

      {/* Body */}
      <View style={styles.bookBody}>
        <Text style={styles.bookTitle} numberOfLines={1}>
          {book.title}
        </Text>
        <Text style={styles.bookAuthor} numberOfLines={1}>
          {book.author}
        </Text>

        <View style={styles.bookStats}>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Available:</Text>
            <Text style={[styles.statValue, { color: availableColor }]}>
              {book.available_quantity} / {book.quantity}
            </Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Price:</Text>
            <Text style={styles.statValue}>{formatCurrency(book.price)}</Text>
          </View>
        </View>

        <View style={styles.bookActions}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.editBtn]}
            onPress={() => onEdit(book)}
          >
            <Ionicons name="create-outline" size={18} color="#1a237e" />
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.deleteBtn]}
            onPress={() => onDelete(book.book_id)}
          >
            <Ionicons name="trash-outline" size={18} color="#C0381A" />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

// ─── Main Component ──────────────────────────────────────
export default function LibraryBooksScreen({ navigation, route }) {
  const { schoolId: routeSchoolId, libraryId: routeLibraryId } = route.params || {};
  const { userData } = useContext(AuthContext);

  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [libraryId, setLibraryId] = useState(null);

  // Modal states
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [selectedBook, setSelectedBook] = useState(null);
  const [bookToDelete, setBookToDelete] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    author: "",
    publisher: "",
    description: "",
    quantity: "",
    price: "",
    isbn: "",
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // ─── Get library ID ──────────────────────────────────────
  useEffect(() => {
    if (userData) {
      const libId = routeLibraryId || userData?.library_id || 1;
      setLibraryId(libId);
    }
  }, [userData, routeLibraryId]);

  // ─── Fetch Books ──────────────────────────────────────────
  const fetchBooks = useCallback(async () => {
    if (!libraryId) return;
    setLoading(true);
    try {
      const url = `${API_URL}/library/books?library_id=${libraryId}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch books");
      const data = await response.json();
      setBooks(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching books:", error);
      Alert.alert("Error", "Failed to load books.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [libraryId]);

  useEffect(() => {
    if (libraryId) {
      fetchBooks();
    }
  }, [fetchBooks, libraryId]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchBooks();
  };

  // ─── Filter Books ─────────────────────────────────────────
  const filteredBooks = books.filter(
    (book) =>
      book.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.author?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      book.isbn?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // ─── Form Validation ──────────────────────────────────────
  const validateForm = () => {
    const newErrors = {};
    if (!formData.title?.trim()) newErrors.title = "Title is required";
    if (!formData.author?.trim()) newErrors.author = "Author is required";
    if (!formData.quantity || parseInt(formData.quantity) <= 0)
      newErrors.quantity = "Valid quantity required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // ─── Reset Form ──────────────────────────────────────────
  const resetForm = () => {
    setFormData({
      title: "",
      author: "",
      publisher: "",
      description: "",
      quantity: "",
      price: "",
      isbn: "",
    });
    setErrors({});
    setSelectedBook(null);
  };

  // ─── Handlers ─────────────────────────────────────────────
  const handleAddBook = async () => {
    if (!validateForm()) return;
    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        library_id: libraryId,
        quantity: parseInt(formData.quantity) || 1,
        price: parseFloat(formData.price) || 0,
      };
      const response = await fetch(`${API_URL}/library/books`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Failed to add book");
      Alert.alert("Success", "Book added successfully");
      setAddModalVisible(false);
      resetForm();
      fetchBooks();
    } catch (error) {
      Alert.alert("Error", "Failed to add book.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditBook = async () => {
    if (!validateForm()) return;
    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        quantity: parseInt(formData.quantity) || 1,
        price: parseFloat(formData.price) || 0,
      };
      const response = await fetch(`${API_URL}/library/books/${selectedBook.book_id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error("Failed to update book");
      Alert.alert("Success", "Book updated successfully");
      setEditModalVisible(false);
      resetForm();
      fetchBooks();
    } catch (error) {
      Alert.alert("Error", "Failed to update book.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteBook = async () => {
    if (!bookToDelete) return;
    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/library/books/${bookToDelete}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete book");
      Alert.alert("Success", "Book deleted successfully");
      setDeleteModalVisible(false);
      setBookToDelete(null);
      fetchBooks();
    } catch (error) {
      Alert.alert("Error", "Failed to delete book.");
    } finally {
      setSubmitting(false);
    }
  };

  const openEdit = (book) => {
    setSelectedBook(book);
    setFormData({
      title: book.title || "",
      author: book.author || "",
      publisher: book.publisher || "",
      description: book.description || "",
      quantity: String(book.quantity || ""),
      price: String(book.price || ""),
      isbn: book.isbn || "",
    });
    setEditModalVisible(true);
  };

  // ─── Render Book Form ────────────────────────────────────
  const renderBookForm = (isEdit = false) => (
    <View style={styles.formContainer}>
      <View style={styles.formField}>
        <Text style={styles.formLabel}>Book Title *</Text>
        <TextInput
          style={[styles.formInput, errors.title && styles.formInputError]}
          value={formData.title}
          onChangeText={(text) => setFormData({ ...formData, title: text })}
          placeholder="Enter book title"
          placeholderTextColor="#94a3b8"
        />
        {errors.title && <Text style={styles.formError}>{errors.title}</Text>}
      </View>

      <View style={styles.formRow}>
        <View style={[styles.formField, { flex: 1, marginRight: 8 }]}>
          <Text style={styles.formLabel}>Author *</Text>
          <TextInput
            style={[styles.formInput, errors.author && styles.formInputError]}
            value={formData.author}
            onChangeText={(text) => setFormData({ ...formData, author: text })}
            placeholder="Enter author name"
            placeholderTextColor="#94a3b8"
          />
          {errors.author && <Text style={styles.formError}>{errors.author}</Text>}
        </View>
        <View style={[styles.formField, { flex: 1, marginLeft: 8 }]}>
          <Text style={styles.formLabel}>ISBN</Text>
          <TextInput
            style={styles.formInput}
            value={formData.isbn}
            onChangeText={(text) => setFormData({ ...formData, isbn: text })}
            placeholder="Enter ISBN"
            placeholderTextColor="#94a3b8"
          />
        </View>
      </View>

      <View style={styles.formRow}>
        <View style={[styles.formField, { flex: 1, marginRight: 8 }]}>
          <Text style={styles.formLabel}>Publisher</Text>
          <TextInput
            style={styles.formInput}
            value={formData.publisher}
            onChangeText={(text) => setFormData({ ...formData, publisher: text })}
            placeholder="Enter publisher"
            placeholderTextColor="#94a3b8"
          />
        </View>
        <View style={[styles.formField, { flex: 1, marginLeft: 8 }]}>
          <Text style={styles.formLabel}>Price (₹)</Text>
          <TextInput
            style={styles.formInput}
            value={formData.price}
            onChangeText={(text) => setFormData({ ...formData, price: text })}
            placeholder="0.00"
            placeholderTextColor="#94a3b8"
            keyboardType="numeric"
          />
        </View>
      </View>

      <View style={styles.formField}>
        <Text style={styles.formLabel}>Quantity *</Text>
        <TextInput
          style={[styles.formInput, errors.quantity && styles.formInputError]}
          value={formData.quantity}
          onChangeText={(text) => setFormData({ ...formData, quantity: text })}
          placeholder="Enter quantity"
          placeholderTextColor="#94a3b8"
          keyboardType="numeric"
        />
        {errors.quantity && <Text style={styles.formError}>{errors.quantity}</Text>}
      </View>

      <View style={styles.formField}>
        <Text style={styles.formLabel}>Description</Text>
        <TextInput
          style={[styles.formInput, styles.formTextArea]}
          value={formData.description}
          onChangeText={(text) => setFormData({ ...formData, description: text })}
          placeholder="Enter book description"
          placeholderTextColor="#94a3b8"
          multiline
          numberOfLines={3}
          textAlignVertical="top"
        />
      </View>
    </View>
  );

  // ─── Render ──────────────────────────────────────────────
  if (loading) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#1a237e" />
        <Text style={styles.loadingText}>Loading books...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f4f7fb" />

      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <Ionicons name="arrow-back" size={24} color="#0C1A22" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Library Books</Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => {
            resetForm();
            setAddModalVisible(true);
          }}
          activeOpacity={0.8}
        >
          <Ionicons name="add" size={22} color="#fff" />
          <Text style={styles.addButtonText}>Add New</Text>
        </TouchableOpacity>
      </View>

      {/* ─── Search ──────────────────────────────────────────── */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#94a3b8" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search books by title, author, or ISBN..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#94a3b8"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery("")}>
            <Ionicons name="close-circle" size={20} color="#94a3b8" />
          </TouchableOpacity>
        )}
      </View>

      {/* ─── Books Grid ──────────────────────────────────────── */}
      <FlatList
        data={filteredBooks}
        keyExtractor={(item) => String(item.book_id)}
        numColumns={2}
        columnWrapperStyle={styles.gridRow}
        renderItem={({ item }) => (
          <BookCard
            book={item}
            onEdit={openEdit}
            onDelete={(id) => {
              setBookToDelete(id);
              setDeleteModalVisible(true);
            }}
          />
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="book-outline" size={64} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No books found</Text>
            <Text style={styles.emptySub}>
              {searchQuery.length > 0
                ? "Try adjusting your search"
                : "Add your first book to get started"}
            </Text>
          </View>
        }
        showsVerticalScrollIndicator={false}
      />

      {/* ─── Add Book Modal ──────────────────────────────────── */}
      <Modal
        visible={addModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setAddModalVisible(false);
          resetForm();
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add New Book</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {renderBookForm(false)}
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setAddModalVisible(false);
                  resetForm();
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleAddBook}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.saveButtonText}>Add Book</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Edit Book Modal ─────────────────────────────────── */}
      <Modal
        visible={editModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setEditModalVisible(false);
          resetForm();
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Book</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {renderBookForm(true)}
            </ScrollView>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setEditModalVisible(false);
                  resetForm();
                }}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleEditBook}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.saveButtonText}>Save Changes</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* ─── Delete Confirmation Modal ───────────────────────── */}
      <Modal
        visible={deleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.deleteModal}>
            <View style={styles.deleteIconContainer}>
              <Ionicons name="trash-outline" size={40} color="#C0381A" />
            </View>
            <Text style={styles.deleteTitle}>Confirm Delete</Text>
            <Text style={styles.deleteMessage}>
              Are you sure you want to delete this book? This action cannot be undone.
            </Text>
            <View style={styles.deleteActions}>
              <TouchableOpacity
                style={[styles.deleteButton, styles.deleteCancelButton]}
                onPress={() => setDeleteModalVisible(false)}
              >
                <Text style={styles.deleteCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.deleteButton, styles.deleteConfirmButton]}
                onPress={handleDeleteBook}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.deleteConfirmText}>Delete</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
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
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  loadingText: {
    marginTop: 16,
    color: "#6b7280",
    fontSize: 14,
  },

  // ─── Header ──────────────────────────────────────────────
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0C1A22",
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a237e",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    gap: 4,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 13,
  },

  // ─── Search ──────────────────────────────────────────────
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    height: 44,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#0C1A22",
    height: 44,
    padding: 0,
  },

  // ─── Grid ──────────────────────────────────────────────────
  listContent: {
    paddingHorizontal: 12,
    paddingBottom: 20,
  },
  gridRow: {
    justifyContent: "space-between",
    marginBottom: 12,
  },

  // ─── Book Card ────────────────────────────────────────────
  bookCard: {
    width: CARD_WIDTH,
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.05)",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
    overflow: "hidden",
    marginHorizontal: CARD_MARGIN / 2,
  },
  bookHeader: {
    height: 80,
    backgroundColor: "#5BB8D4",
    justifyContent: "center",
    alignItems: "center",
  },
  bookBody: {
    padding: 12,
  },
  bookTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 2,
  },
  bookAuthor: {
    fontSize: 12,
    color: "#64748B",
    marginBottom: 8,
  },
  bookStats: {
    marginBottom: 10,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 2,
  },
  statLabel: {
    fontSize: 11,
    color: "#94a3b8",
  },
  statValue: {
    fontSize: 11,
    fontWeight: "600",
    color: "#0C1A22",
  },
  bookActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 8,
    gap: 4,
  },
  actionBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  editBtn: {
    backgroundColor: "rgba(26,35,126,0.08)",
  },
  deleteBtn: {
    backgroundColor: "rgba(192,56,26,0.08)",
  },

  // ─── Empty State ──────────────────────────────────────────
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    marginTop: 12,
  },
  emptySub: {
    fontSize: 14,
    color: "#94a3b8",
    marginTop: 4,
  },

  // ─── Form ──────────────────────────────────────────────────
  formContainer: {
    marginTop: 4,
  },
  formField: {
    marginBottom: 12,
  },
  formRow: {
    flexDirection: "row",
  },
  formLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 4,
  },
  formInput: {
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    backgroundColor: "#fff",
    color: "#0C1A22",
  },
  formInputError: {
    borderColor: "#F44336",
  },
  formTextArea: {
    height: 80,
    textAlignVertical: "top",
  },
  formError: {
    fontSize: 11,
    color: "#F44336",
    marginTop: 2,
  },

  // ─── Modals ──────────────────────────────────────────────
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    width: width - 32,
    maxHeight: "85%",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1a237e",
    textAlign: "center",
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
    paddingTop: 16,
  },
  modalButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 80,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#F1F5F9",
  },
  cancelButtonText: {
    color: "#475569",
    fontWeight: "600",
  },
  saveButton: {
    backgroundColor: "#1a237e",
  },
  saveButtonText: {
    color: "#fff",
    fontWeight: "600",
  },

  // ─── Delete Modal ─────────────────────────────────────────
  deleteModal: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: width - 48,
    alignItems: "center",
  },
  deleteIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(192,56,26,0.10)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  deleteTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
    marginBottom: 8,
  },
  deleteMessage: {
    fontSize: 14,
    color: "#475569",
    textAlign: "center",
    marginBottom: 20,
    lineHeight: 20,
  },
  deleteActions: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  deleteButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  deleteCancelButton: {
    backgroundColor: "#F1F5F9",
  },
  deleteCancelText: {
    color: "#475569",
    fontWeight: "600",
  },
  deleteConfirmButton: {
    backgroundColor: "#C0381A",
  },
  deleteConfirmText: {
    color: "#fff",
    fontWeight: "600",
  },
});