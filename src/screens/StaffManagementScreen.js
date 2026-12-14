// src/screens/preprimary/StaffManagementScreen.js

import React from "react";

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  TextInput,
  Dimensions,
} from "react-native";

import {
  Ionicons,
  Feather,
  MaterialIcons,
} from "@expo/vector-icons";

const { width } = Dimensions.get("window");

const isTablet = width >= 768;

const staffData = [
  {
    id: 1,
    initials: "S",
    name: "sanika2",
    username: "@sanika2",
    email: "sanika@gmail.com",
    role: "LIBRARIAN",
    roleColor: "#4e9cc7",
  },

  {
    id: 2,
    initials: "TC",
    name: "Test Clerk1",
    username: "@Clerk1",
    email: "codinginfo266@gmail.com",
    role: "CLERK",
    roleColor: "#6b7280",
  },

  {
    id: 3,
    initials: "TO",
    name: "Test Office Admin",
    username: "@OfficeAdmin1",
    email: "hargunvohra121@gmail.com",
    role: "OFFICE_ADMIN",
    roleColor: "#4f7cff",
  },

  {
    id: 4,
    initials: "TC",
    name: "Test Clerk",
    username: "@Clerk",
    email: "demo22864@gmail.com",
    role: "CLERK",
    roleColor: "#6b7280",
  },
];

export default function StaffManagementScreen({
  navigation,
}) {
  return (
    <SafeAreaView style={styles.container}>
      {/* TOP HEADER */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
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

        <TouchableOpacity
          onPress={() =>
            navigation.openDrawer()
          }
        >
          <Ionicons
            name="menu"
            size={30}
            color="#111827"
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={{
          paddingBottom: 40,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* TOP ACTION SECTION */}
        <View style={styles.topCard}>
          <View style={styles.topRow}>
            <View style={styles.leftTitle}>
              <View style={styles.iconBox}>
                <Ionicons
                  name="people"
                  size={22}
                  color="#fff"
                />
              </View>

              <View style={{ marginLeft: 14 }}>
                <Text style={styles.title}>
                  Staff Management
                </Text>

                <Text style={styles.subtitle}>
                  4 records found
                </Text>
              </View>
            </View>
          </View>

          {/* SEARCH */}
          <View style={styles.actionRow}>
            <View style={styles.searchBox}>
              <Feather
                name="search"
                size={18}
                color="#94a3b8"
              />

              <TextInput
                placeholder="Search staff..."
                placeholderTextColor="#94a3b8"
                style={styles.input}
              />
            </View>

            <TouchableOpacity
              style={styles.addBtn}
            >
              <Ionicons
                name="add"
                size={20}
                color="#fff"
              />

              <Text style={styles.addBtnText}>
                Add Staff
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* STAFF CARDS */}
        {staffData.map((item) => (
          <View
            key={item.id}
            style={styles.staffCard}
          >
            {/* TOP */}
            <View style={styles.cardTop}>
              <View style={styles.profileRow}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {item.initials}
                  </Text>
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.name}>
                    {item.name}
                  </Text>

                  <Text
                    style={styles.username}
                  >
                    {item.username}
                  </Text>
                </View>

                <View
                  style={[
                    styles.statusBadge,
                  ]}
                >
                  <Text
                    style={styles.statusText}
                  >
                    Active
                  </Text>
                </View>
              </View>
            </View>

            {/* BODY */}
            <View style={styles.cardBody}>
              <View style={styles.infoRow}>
                <Text style={styles.label}>
                  EMAIL
                </Text>

                <Text style={styles.value}>
                  {item.email}
                </Text>
              </View>

              <View style={styles.infoRow}>
                <Text style={styles.label}>
                  ROLE
                </Text>

                <View
                  style={[
                    styles.roleBadge,
                    {
                      backgroundColor:
                        `${item.roleColor}20`,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.roleText,
                      {
                        color:
                          item.roleColor,
                      },
                    ]}
                  >
                    {item.role}
                  </Text>
                </View>
              </View>
            </View>

            {/* ACTIONS */}
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={styles.actionBtn}
              >
                <Feather
                  name="edit-2"
                  size={18}
                  color="#1e293b"
                />

                <Text style={styles.actionTxt}>
                  Edit
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionBtn}
              >
                <Ionicons
                  name="ban-outline"
                  size={18}
                  color="#ef4444"
                />

                <Text style={styles.actionTxt}>
                  Block
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionBtn}
              >
                <MaterialIcons
                  name="delete-outline"
                  size={20}
                  color="#f97316"
                />

                <Text style={styles.actionTxt}>
                  Delete
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        <Text style={styles.footerText}>
          Showing 1–4 of 4 staff
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#eef4f8",
  },

  header: {
    backgroundColor: "#fff",
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#dce6ee",
  },

  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },

  schoolTitle: {
    fontSize: isTablet ? 24 : 19,
    fontWeight: "700",
    color: "#111827",
  },

  schoolSub: {
    color: "#64748b",
    marginTop: 4,
    fontSize: 12,
  },

  scroll: {
    flex: 1,
    padding: 16,
  },

  topCard: {
    marginBottom: 18,
  },

  topRow: {
    marginBottom: 16,
  },

  leftTitle: {
    flexDirection: "row",
    alignItems: "center",
  },

  iconBox: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: "#1f3c54",
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
  },

  title: {
    fontSize: isTablet ? 30 : 24,
    fontWeight: "700",
    color: "#111827",
  },

  subtitle: {
    color: "#64748b",
    marginTop: 3,
    fontSize: 13,
  },

  actionRow: {
    flexDirection: isTablet
      ? "row"
      : "column",
  },

  searchBox: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 14,
    height: 54,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#dce6ee",
  },

  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    color: "#111827",
  },

  addBtn: {
    height: 54,
    backgroundColor: "#2d607f",
    borderRadius: 14,
    paddingHorizontal: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: isTablet ? 0 : 14,
    marginLeft: isTablet ? 14 : 0,
    elevation: 4,
  },

  addBtnText: {
    color: "#fff",
    fontWeight: "700",
    marginLeft: 8,
    fontSize: 15,
  },

  staffCard: {
    backgroundColor: "#fff",
    borderRadius: 22,
    marginBottom: 16,
    overflow: "hidden",
    elevation: 2,
  },

  cardTop: {
    padding: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#eef2f7",
  },

  profileRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#27475e",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
  },

  avatarText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },

  name: {
    fontSize: 17,
    fontWeight: "700",
    color: "#111827",
  },

  username: {
    color: "#355070",
    marginTop: 5,
    fontSize: 13,
  },

  statusBadge: {
    backgroundColor: "#d1fae5",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },

  statusText: {
    color: "#065f46",
    fontWeight: "700",
    fontSize: 12,
  },

  cardBody: {
    padding: 18,
    paddingTop: 14,
  },

  infoRow: {
    marginBottom: 16,
  },

  label: {
    color: "#94a3b8",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 7,
  },

  value: {
    color: "#1e293b",
    fontSize: 14,
    fontWeight: "500",
  },

  roleBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },

  roleText: {
    fontSize: 11,
    fontWeight: "700",
  },

  actionButtons: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#eef2f7",
  },

  actionBtn: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 16,
    flexDirection: "row",
  },

  actionTxt: {
    marginLeft: 6,
    fontWeight: "600",
    color: "#334155",
    fontSize: 13,
  },

  footerText: {
    color: "#355070",
    fontSize: 13,
    marginTop: 6,
    marginLeft: 4,
  },
});