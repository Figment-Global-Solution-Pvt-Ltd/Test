// src/screens/preprimary/ClassesSectionsScreen.js

import React from "react";

import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from "react-native";

import {
  Ionicons,
  Feather,
} from "@expo/vector-icons";

const { width } = Dimensions.get("window");

const CARD_WIDTH = (width - 52) / 2;

const classesData = [
  {
    id: 1,
    title: "Nursery – A",
    color: "#ff7f9b",
  },

  {
    id: 2,
    title: "Nursery – B",
    color: "#ff7f9b",
  },

  {
    id: 3,
    title: "Nursery – C",
    color: "#ff7f9b",
  },

  {
    id: 4,
    title: "Nursery – D",
    color: "#ff7f9b",
  },

  {
    id: 5,
    title: "JR KG – A",
    color: "#67b9dd",
  },

  {
    id: 6,
    title: "JR KG – B",
    color: "#67b9dd",
  },

  {
    id: 7,
    title: "JR KG – C",
    color: "#67b9dd",
  },

  {
    id: 8,
    title: "JR KG – D",
    color: "#67b9dd",
  },

  {
    id: 9,
    title: "SR KG – A",
    color: "#d0ae18",
  },

  {
    id: 10,
    title: "SR KG – B",
    color: "#d0ae18",
  },

  {
    id: 11,
    title: "SR KG – C",
    color: "#d0ae18",
  },

  {
    id: 12,
    title: "SR KG – D",
    color: "#d0ae18",
  },
];

export default function ClassesSectionsScreen({
  navigation,
}) {
  return (
    <SafeAreaView style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.leftHeader}>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => navigation.goBack()}
          >
            <Ionicons
              name="arrow-back"
              size={26}
              color="#111827"
            />
          </TouchableOpacity>

          <View style={{ marginLeft: 14 }}>
            <Text style={styles.schoolTitle}>
              SFS Pre-Primary School
            </Text>

            <Text style={styles.schoolSub}>
              SFS School ERP • Academic Year
              2026–2027
            </Text>
          </View>
        </View>

        <View style={styles.rightHeader}>
          <TouchableOpacity
            style={styles.notification}
          >
            <Ionicons
              name="notifications-outline"
              size={24}
              color="#111827"
            />

            <View style={styles.badge}>
              <Text style={styles.badgeText}>
                4
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.avatar}
            onPress={() =>
              navigation.openDrawer()
            }
          >
            <Text style={styles.avatarText}>
              TOA
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* CONTENT */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingBottom: 40,
        }}
      >
        <View style={styles.content}>
          <Text style={styles.pageTitle}>
            Classes & Sections
          </Text>

          <View style={styles.grid}>
            {classesData.map((item) => (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.85}
                style={[
                  styles.card,
                  {
                    borderTopColor:
                      item.color,
                  },
                ]}
              >
                {/* ICON */}
                <View
                  style={[
                    styles.iconCircle,
                    {
                      borderColor:
                        item.color,
                    },
                  ]}
                >
                  <Ionicons
                    name="bookmark"
                    size={18}
                    color={item.color}
                  />
                </View>

                {/* TITLE */}
                <Text style={styles.classTitle}>
                  {item.title}
                </Text>

                {/* SUB */}
                <View style={styles.bottomRow}>
                  <Feather
                    name="users"
                    size={13}
                    color="#94a3b8"
                  />

                  <Text style={styles.viewText}>
                    View Students
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f8fb",
  },

  header: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#d7e4ee",
  },

  leftHeader: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  schoolTitle: {
    fontSize: 21,
    fontWeight: "700",
    color: "#111827",
  },

  schoolSub: {
    marginTop: 4,
    color: "#64748b",
    fontSize: 12,
  },

  rightHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  notification: {
    marginRight: 14,
  },

  badge: {
    position: "absolute",
    top: -5,
    right: -7,
    backgroundColor: "#b54727",
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: "center",
    alignItems: "center",
  },

  badgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "700",
  },

  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#355070",
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 12,
  },

  content: {
    padding: 18,
  },

  pageTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 22,
  },

  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  card: {
    width: CARD_WIDTH,
    backgroundColor: "#fff",
    borderRadius: 26,
    paddingVertical: 22,
    paddingHorizontal: 14,
    marginBottom: 18,
    borderTopWidth: 4,
    alignItems: "center",

    shadowColor: "#bdd3e2",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: 4,
    },

    elevation: 3,
  },

  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1.5,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    backgroundColor: "#fff",
  },

  classTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    textAlign: "center",
  },

  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },

  viewText: {
    marginLeft: 5,
    fontSize: 13,
    color: "#94a3b8",
    fontWeight: "500",
  },
});