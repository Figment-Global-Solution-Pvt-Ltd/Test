// // screens/ClassesScreen.js

// import React, { useState, useEffect, useCallback } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   FlatList,
//   TouchableOpacity,
//   ActivityIndicator,
//   Alert,
//   Dimensions,
//   RefreshControl,
// } from "react-native";
// import { Ionicons } from "@expo/vector-icons";
// import { useFocusEffect } from "@react-navigation/native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import {API_URL} from "@env"

// const { width } = Dimensions.get("window");
// const API_BASE = "http://10.254.24.169:5001"; // change to your IP

// const COLORS = [
//   "#FF6A88", "#5BB8D4", "#C9A800", "#2E7D60", "#7C4DFF",
//   "#FF7043", "#26A69A", "#AB47BC", "#42A5F5", "#66BB6A",
//   "#EF5350", "#FFA726", "#8D6E63", "#78909C", "#EC407A",
// ];

// // ─── Helper: Get color based on index ───────────────────
// const getColor = (index) => COLORS[index % COLORS.length];

// // ─── Main Component ──────────────────────────────────────
// export default function ClassesScreen({ navigation, route }) {
//   const schoolId = route.params?.schoolId || 1; // default to 1 if not passed
//   const [classes, setClasses] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);

//   // ─── Fetch classes ──────────────────────────────────────
//   const fetchClasses = useCallback(async () => {
//     setLoading(true);
//     try {
//       const response = await fetch(`${API_URL}/classes?school_id=${schoolId}`);
//       const data = await response.json();
//       setClasses(Array.isArray(data) ? data : []);
//     } catch (error) {
//       Alert.alert("Error", "Failed to load classes.");
//     } finally {
//       setLoading(false);
//       setRefreshing(false);
//     }
//   }, [schoolId]);

//   useFocusEffect(
//     useCallback(() => {
//       fetchClasses();
//     }, [fetchClasses])
//   );

//   const onRefresh = () => {
//     setRefreshing(true);
//     fetchClasses();
//   };

//   // ─── Flatten classes into cards (one per section) ──────
//   const sectionCards = [];
//   classes.forEach((cls, index) => {
//     const sections = (cls.sections || []).filter((s) => s.name);
//     const color = getColor(index);
//     if (sections.length > 0) {
//       sections.forEach((sec) => {
//         sectionCards.push({
//           id: `class_${cls.class_id}_section_${sec.section_id}`,
//           class_id: cls.class_id,
//           class_name: cls.class_name,
//           section_id: sec.section_id,
//           section_name: sec.name,
//           label: `${cls.class_name} - ${sec.name}`,
//           color,
//           hasSection: true,
//         });
//       });
//     } else {
//       // If no sections, show a card for the class itself
//       sectionCards.push({
//         id: `class_${cls.class_id}`,
//         class_id: cls.class_id,
//         class_name: cls.class_name,
//         section_id: null,
//         section_name: null,
//         label: cls.class_name,
//         color,
//         hasSection: false,
//       });
//     }
//   });

//   // ─── Handle card press ──────────────────────────────────
//   const handleCardPress = (card) => {
//     navigation.navigate("Students", {
//       schoolId,
//       classFilter: card.class_name,
//       sectionFilter: card.section_name || "",
//     });
//   };

//   // ─── Render each card ──────────────────────────────────
//   const renderCard = ({ item: card, index }) => (
//     <TouchableOpacity
//       style={[styles.card, { borderTopColor: card.color }]}
//       onPress={() => handleCardPress(card)}
//       activeOpacity={0.8}
//     >
//       {/* <View style={[styles.topBar, { backgroundColor: card.color }]} /> */}
//       <View style={styles.cardContent}>
//         <View style={[styles.iconCircle, { backgroundColor: `${card.color}18` }]}>
//           <Ionicons name="school-outline" size={28} color={card.color} />
//         </View>
//         <Text style={styles.cardTitle}>{card.label}</Text>
//         <View style={styles.viewStudentsRow}>
//           <Ionicons name="people-outline" size={14} color="#94A3B8" />
//           <Text style={styles.viewStudentsText}>View Students</Text>
//         </View>
//       </View>
//     </TouchableOpacity>
//   );

//   // ─── Loading state ──────────────────────────────────────
//   if (loading && !refreshing) {
//     return (
//       <SafeAreaView style={[styles.container, styles.center]}>
//         <ActivityIndicator size="large" color="#0C1A22" />
//         <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading classes...</Text>
//       </SafeAreaView>
//     );
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <View style={styles.header}>
//         <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
//           <Ionicons name="arrow-back" size={26} color="#111827" />
//         </TouchableOpacity>
//         <Text style={styles.headerTitle}>Classes & Sections</Text>
//       </View>

//       {sectionCards.length === 0 ? (
//         <View style={styles.emptyState}>
//           <Ionicons name="school-outline" size={48} color="#CBD5E1" />
//           <Text style={styles.emptyTitle}>No classes found</Text>
//           <Text style={styles.emptySub}>No classes or sections available for this school.</Text>
//         </View>
//       ) : (
//         <FlatList
//           data={sectionCards}
//           keyExtractor={(item) => item.id}
//           renderItem={renderCard}
//           numColumns={2}
//           contentContainerStyle={styles.listContent}
//           refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//           columnWrapperStyle={styles.columnWrapper}
//           showsVerticalScrollIndicator={false}
//         />
//       )}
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
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   header: {
//     flexDirection: "row",
//     alignItems: "center",
//     backgroundColor: "#fff",
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     borderBottomWidth: 1,
//     borderBottomColor: "#E2E8F0",
//   },
//   backButton: {
//     marginRight: 12,
//   },
//   headerTitle: {
//     fontSize: 20,
//     fontWeight: "700",
//     color: "#0C1A22",
//   },
//   listContent: {
//     padding: 16,
//     paddingBottom: 40,
//   },
//   columnWrapper: {
//     justifyContent: "space-between",
//   },
//   card: {
//     width: (width - 48) / 2, // 2 columns with padding
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     overflow: "hidden",
//     borderTopWidth: 4,
//     marginBottom: 16,
//     shadowColor: "#000",
//     shadowOpacity: 0.05,
//     shadowRadius: 4,
//     shadowOffset: { width: 0, height: 2 },
//     elevation: 2,
//   },
//   topBar: {
//     height: 4,
//     width: "100%",
//   },
//   cardContent: {
//     padding: 16,
//     alignItems: "center",
//   },
//   iconCircle: {
//     width: 48,
//     height: 48,
//     borderRadius: 24,
//     justifyContent: "center",
//     alignItems: "center",
//     marginBottom: 10,
//   },
//   cardTitle: {
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#0C1A22",
//     textAlign: "center",
//     marginBottom: 4,
//   },
//   viewStudentsRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//   },
//   viewStudentsText: {
//     fontSize: 12,
//     color: "#94A3B8",
//   },
//   emptyState: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     paddingHorizontal: 40,
//   },
//   emptyTitle: {
//     fontSize: 18,
//     fontWeight: "700",
//     color: "#0C1A22",
//     marginTop: 12,
//   },
//   emptySub: {
//     fontSize: 14,
//     color: "#64748B",
//     textAlign: "center",
//     marginTop: 4,
//   },
// });

// ===========


// screens/classes/ClassesScreen.js
import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
  RefreshControl,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { API_URL } from "@env";

const { width } = Dimensions.get("window");

const COLORS = [
  "#FF6A88", "#5BB8D4", "#C9A800", "#2E7D60", "#7C4DFF",
  "#FF7043", "#26A69A", "#AB47BC", "#42A5F5", "#66BB6A",
  "#EF5350", "#FFA726", "#8D6E63", "#78909C", "#EC407A",
];

// ─── Helper: Get color based on index ───────────────────
const getColor = (index) => COLORS[index % COLORS.length];

// ─── Main Component ──────────────────────────────────────
export default function ClassesScreen({ navigation, route }) {
  const schoolId = route.params?.schoolId || route.params?.params?.schoolId || 1;
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // ─── Fetch classes ──────────────────────────────────────
  const fetchClasses = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/classes?school_id=${schoolId}`);
      if (!response.ok) {
        throw new Error("Failed to fetch classes");
      }
      const data = await response.json();
      setClasses(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching classes:", error);
      Alert.alert("Error", "Failed to load classes.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [schoolId]);

  useFocusEffect(
    useCallback(() => {
      fetchClasses();
    }, [fetchClasses])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchClasses();
  };

  // ─── Flatten classes into cards (one per section) ──────
  const sectionCards = [];
  classes.forEach((cls, index) => {
    const sections = (cls.sections || []).filter((s) => s.name);
    const color = getColor(index);
    
    if (sections.length > 0) {
      // Show one card per section
      sections.forEach((sec) => {
        sectionCards.push({
          id: `class_${cls.class_id}_section_${sec.section_id}`,
          class_id: cls.class_id,
          class_name: cls.class_name,
          section_id: sec.section_id,
          section_name: sec.name,
          label: `${cls.class_name} - ${sec.name}`,
          color,
          hasSection: true,
        });
      });
    } else {
      // If no sections, show a card for the class itself
      sectionCards.push({
        id: `class_${cls.class_id}`,
        class_id: cls.class_id,
        class_name: cls.class_name,
        section_id: null,
        section_name: null,
        label: cls.class_name,
        color,
        hasSection: false,
      });
    }
  });

  // ─── Handle card press ──────────────────────────────────
  const handleCardPress = (card) => {
    navigation.navigate("Students", {
      schoolId,
      classFilter: card.class_name,
      sectionFilter: card.section_name || "",
    });
  };

  // ─── Render each card ──────────────────────────────────
  const renderCard = ({ item: card, index }) => (
    <TouchableOpacity
      style={[styles.card, { borderTopColor: card.color }]}
      onPress={() => handleCardPress(card)}
      activeOpacity={0.8}
    >
      {/* <View style={[styles.topBar, { backgroundColor: card.color }]} /> */}
      <View style={styles.cardContent}>
        <View style={[styles.iconCircle, { backgroundColor: `${card.color}18` }]}>
          <Ionicons name="school-outline" size={28} color={card.color} />
        </View>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {card.label}
        </Text>
        <View style={styles.viewStudentsRow}>
          <Ionicons name="people-outline" size={14} color="#94A3B8" />
          <Text style={styles.viewStudentsText}>View Students</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  // ─── Loading state ──────────────────────────────────────
  if (loading && !refreshing) {
    return (
      <SafeAreaView style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#0C1A22" />
        <Text style={{ marginTop: 16, color: "#6b7280" }}>Loading classes...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Classes & Sections</Text>
      </View>

      {sectionCards.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="school-outline" size={56} color="#CBD5E1" />
          <Text style={styles.emptyTitle}>No classes found</Text>
          <Text style={styles.emptySub}>No classes or sections available for this school.</Text>
        </View>
      ) : (
        <FlatList
          data={sectionCards}
          keyExtractor={(item) => item.id}
          renderItem={renderCard}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          columnWrapperStyle={styles.columnWrapper}
          showsVerticalScrollIndicator={false}
        />
      )}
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#0C1A22",
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  columnWrapper: {
    justifyContent: "space-between",
  },
  card: {
    width: (width - 48) / 2,
    backgroundColor: "#fff",
    borderRadius: 14,
    overflow: "hidden",
    borderTopWidth: 4,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  topBar: {
    height: 4,
    width: "100%",
  },
  cardContent: {
    padding: 16,
    alignItems: "center",
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0C1A22",
    textAlign: "center",
    marginBottom: 4,
  },
  viewStudentsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  viewStudentsText: {
    fontSize: 12,
    color: "#94A3B8",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0C1A22",
    marginTop: 12,
  },
  emptySub: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    marginTop: 4,
  },
});
