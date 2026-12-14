// ExaminationsScreen.js

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Dimensions,
} from "react-native";

import {
  Ionicons,
  Feather,
  MaterialIcons,
} from "@expo/vector-icons";

const { width } = Dimensions.get("window");

const exams = [
  {
    id: 1,
    initials: "UT",
    name: "Unit Test 1",
    type: "Unit Test",
    typeColor: "#dce7ef",
    typeText: "#304b5f",
    year: "2025–26",
    className: "Class 10th",
    status: "Completed",
    statusColor: "#dfe8e1",
    statusText: "#2b4730",
  },
  {
    id: 2,
    initials: "ME",
    name: "Mid–Term Exam",
    type: "Term",
    typeColor: "#d9edf7",
    typeText: "#2b7ba5",
    year: "2025–26",
    className: "Class 10th",
    status: "Ongoing",
    statusColor: "#f5e9ba",
    statusText: "#6b5b16",
  },
  {
    id: 3,
    initials: "PE",
    name: "Practical Exam",
    type: "Practical",
    typeColor: "#dfe7df",
    typeText: "#445548",
    year: "2025–26",
    className: "Class 9th",
    status: "Scheduled",
    statusColor: "#dfeaf2",
    statusText: "#304b5f",
  },
  {
    id: 4,
    initials: "AE",
    name: "Annual Exam",
    type: "Annual",
    typeColor: "#efe4a9",
    typeText: "#73610d",
    year: "2025–26",
    className: "Class 12th",
    status: "Scheduled",
    statusColor: "#dfeaf2",
    statusText: "#304b5f",
  },
];

export default function ExaminationsScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        backgroundColor="#ffffff"
        barStyle="dark-content"
      />

      {/* TOP HEADER */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity style={styles.backButton}>
            <Ionicons
              name="arrow-back"
              size={23}
              color="#111827"
            />
          </TouchableOpacity>

          <View>
            <Text style={styles.schoolTitle}>
              SFS Pre–Primary School
            </Text>

            <View style={styles.subRow}>
              <Text style={styles.subText}>
                SFS School ERP • Academic Year
              </Text>

              <View style={styles.yearBox}>
                <Text style={styles.yearText}>2026–2027</Text>

                <Ionicons
                  name="chevron-down"
                  size={14}
                  color="#555"
                />
              </View>

              <Text style={styles.sapere}>
                • Sapere Aude
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.headerRight}>
          <View style={styles.notificationWrapper}>
            <Ionicons
              name="notifications-outline"
              size={24}
              color="#111"
            />

            <View style={styles.notificationBadge}>
              <Text style={styles.badgeText}>4</Text>
            </View>
          </View>

          <View style={styles.profileCircle}>
            <Text style={styles.profileText}>HV</Text>
          </View>
        </View>
      </View>

      {/* BODY */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.contentContainer}>
          {/* TOP SECTION */}
          <View style={styles.topSection}>
            <View style={styles.titleSection}>
              <View style={styles.titleIcon}>
                <Feather
                  name="clipboard"
                  size={22}
                  color="#ffffff"
                />
              </View>

              <View>
                <Text style={styles.mainTitle}>
                  Examinations
                </Text>

                <Text style={styles.recordText}>
                  4 records found
                </Text>
              </View>
            </View>

            <View style={styles.actionsRow}>
              {/* SEARCH */}
              <View style={styles.searchBox}>
                <Ionicons
                  name="search-outline"
                  size={20}
                  color="#4e8db4"
                />

                <TextInput
                  placeholder="Search exams..."
                  placeholderTextColor="#7d8c9c"
                  style={styles.searchInput}
                />
              </View>

              {/* BUTTON */}
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.addButton}
              >
                <Ionicons
                  name="add"
                  size={22}
                  color="#fff"
                />

                <Text style={styles.addButtonText}>
                  Add Exam
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* TABLE CARD */}
          <View style={styles.tableCard}>
            {/* TABLE HEADER */}
            <View style={styles.tableHeader}>
              <Text
                style={[
                  styles.headerCell,
                  { flex: 1.7 },
                ]}
              >
                EXAM NAME
              </Text>

              <Text
                style={[
                  styles.headerCell,
                  { flex: 1 },
                ]}
              >
                TYPE
              </Text>

              <Text
                style={[
                  styles.headerCell,
                  { flex: 1 },
                ]}
              >
                YEAR
              </Text>

              <Text
                style={[
                  styles.headerCell,
                  { flex: 1 },
                ]}
              >
                CLASS
              </Text>

              <Text
                style={[
                  styles.headerCell,
                  { flex: 1 },
                ]}
              >
                STATUS
              </Text>

              <Text
                style={[
                  styles.headerCell,
                  { flex: 1 },
                ]}
              >
                ACTIONS
              </Text>
            </View>

            {/* ROWS */}
            {exams.map((item, index) => (
              <View
                key={item.id}
                style={[
                  styles.examRow,
                  index === exams.length - 1 && {
                    borderBottomWidth: 0,
                  },
                ]}
              >
                {/* EXAM */}
                <View style={styles.examColumn}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {item.initials}
                    </Text>
                  </View>

                  <Text style={styles.examName}>
                    {item.name}
                  </Text>
                </View>

                {/* TYPE */}
                <View style={styles.centerCell}>
                  <View
                    style={[
                      styles.tag,
                      {
                        backgroundColor:
                          item.typeColor,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.tagText,
                        {
                          color: item.typeText,
                        },
                      ]}
                    >
                      {item.type}
                    </Text>
                  </View>
                </View>

                {/* YEAR */}
                <Text style={styles.valueText}>
                  {item.year}
                </Text>

                {/* CLASS */}
                <Text style={styles.valueText}>
                  {item.className}
                </Text>

                {/* STATUS */}
                <View style={styles.centerCell}>
                  <View
                    style={[
                      styles.tag,
                      {
                        backgroundColor:
                          item.statusColor,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.tagText,
                        {
                          color:
                            item.statusText,
                        },
                      ]}
                    >
                      {item.status}
                    </Text>
                  </View>
                </View>

                {/* ACTIONS */}
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      {
                        backgroundColor:
                          "#e8f1f4",
                      },
                    ]}
                  >
                    <Ionicons
                      name="eye-outline"
                      size={16}
                      color="#427b9b"
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      {
                        backgroundColor:
                          "#e8eee9",
                      },
                    ]}
                  >
                    <Feather
                      name="edit-2"
                      size={15}
                      color="#2f4c38"
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      {
                        backgroundColor:
                          "#f6ebe6",
                      },
                    ]}
                  >
                    <MaterialIcons
                      name="delete-outline"
                      size={17}
                      color="#c05a37"
                    />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const CARD_RADIUS = 22;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#edf4f8",
  },

  header: {
    height: 66,
    backgroundColor: "#fff",
    borderTopWidth: 3,
    borderTopColor: "#d8b516",
    borderBottomWidth: 1,
    borderBottomColor: "#7bc0e7",
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  backButton: {
    marginRight: 14,
  },

  schoolTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
  },

  subRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
    flexWrap: "wrap",
  },

  subText: {
    fontSize: 11,
    color: "#4e6a80",
  },

  yearBox: {
    backgroundColor: "#edf1f4",
    borderWidth: 1,
    borderColor: "#d5dde5",
    borderRadius: 20,
    paddingHorizontal: 10,
    height: 24,
    marginLeft: 6,
    flexDirection: "row",
    alignItems: "center",
  },

  yearText: {
    fontSize: 11,
    color: "#222",
    marginRight: 3,
  },

  sapere: {
    fontSize: 11,
    color: "#8c9bac",
    marginLeft: 6,
    fontStyle: "italic",
  },

  headerRight: {
    flexDirection: "row",
    alignItems: "center",
  },

  notificationWrapper: {
    marginRight: 18,
  },

  notificationBadge: {
    position: "absolute",
    right: -6,
    top: -5,
    backgroundColor: "#b34d2f",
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

  profileCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#355b78",
    borderWidth: 1.5,
    borderColor: "#cba92d",
    justifyContent: "center",
    alignItems: "center",
  },

  profileText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 13,
  },

  scroll: {
    flex: 1,
  },

  contentContainer: {
    paddingHorizontal: 14,
    paddingTop: 18,
  },

  topSection: {
    marginBottom: 16,
  },

  titleSection: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },

  titleIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: "#16334a",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    elevation: 8,
  },

  mainTitle: {
    fontSize: 19,
    fontWeight: "700",
    color: "#111827",
  },

  recordText: {
    fontSize: 13,
    color: "#60758a",
    marginTop: 3,
  },

  actionsRow: {
    flexDirection: width < 430 ? "column" : "row",
    gap: 12,
  },

  searchBox: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#f6fbfe",
    borderWidth: 1,
    borderColor: "#cfe1eb",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
  },

  searchInput: {
    flex: 1,
    marginLeft: 8,
    color: "#111827",
    fontSize: 14,
  },

  addButton: {
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 20,
    backgroundColor: "#17344d",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 5,
    },
    elevation: 10,
  },

  addButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
    marginLeft: 8,
  },

  tableCard: {
    backgroundColor: "#fff",
    borderRadius: CARD_RADIUS,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#d7e4ec",
  },

  tableHeader: {
    height: 54,
    backgroundColor: "#fafcfd",
    borderBottomWidth: 1,
    borderBottomColor: "#dbe5eb",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
  },

  headerCell: {
    fontSize: 11,
    letterSpacing: 1,
    fontWeight: "700",
    color: "#35536a",
  },

  examRow: {
    minHeight: 82,
    borderBottomWidth: 1,
    borderBottomColor: "#edf2f5",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
  },

  examColumn: {
    flex: 1.7,
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#35536a",
    borderWidth: 1.2,
    borderColor: "#d4b32a",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  avatarText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 11,
  },

  examName: {
    color: "#111827",
    fontWeight: "600",
    fontSize: 14,
  },

  centerCell: {
    flex: 1,
    justifyContent: "center",
  },

  valueText: {
    flex: 1,
    color: "#35536a",
    fontSize: 13,
  },

  tag: {
    alignSelf: "flex-start",
    borderRadius: 30,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },

  tagText: {
    fontSize: 11,
    fontWeight: "600",
  },

  actionRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },

  actionButton: {
    width: 30,
    height: 30,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
});