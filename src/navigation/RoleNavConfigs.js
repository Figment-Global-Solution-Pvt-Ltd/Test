// navigation/RoleNavConfigs.js

// ── Icon names are from @expo/vector-icons/Ionicons ──
export const NAV = [
  {
    section: "Academic Management",
    items: [
      { label: "Dashboard", path: "/dashboard", icon: "grid-outline" },
      { label: "Students", path: "/students", icon: "school-outline" },
      { label: "Faculty & Staff", path: "/faculty", icon: "people-outline" },
      { label: "Classes", path: "/classes", icon: "book-outline" },
      { label: "Timetable", path: "/timetable", icon: "calendar-outline" },
      { label: "Syllabus Tracker", path: "/syllabus", icon: "book-outline" },
      { label: "Homework", path: "/homework", icon: "document-text-outline" },
      { label: "Examinations", path: "/examinations", icon: "trophy-outline" },
    ],
  },
  {
    section: "Operations & Admin",
    items: [
      { label: "Fee Management", path: "/fees", icon: "cash-outline" },
      { label: "Fee Structure", path: "/fee-structure", icon: "list-outline" },
      { label: "Cash Book & Accounting", path: "/cashbook", icon: "wallet-outline" },
      { label: "Leave Management", path: "/leave", icon: "time-outline" },
      { label: "Log Book", path: "/logbook", icon: "book-outline" },
      { label: "Student Documents", path: "/documents", icon: "document-outline" },
      { label: "Gate Pass / Guard", path: "/gatepass", icon: "exit-outline" },
      { label: "Visitors", path: "/Visitors", icon: "person-outline" },
    ],
  },
  {
    section: "Resources & Comm",
    items: [
      { label: "Library Hub", path: "/library-hub", icon: "library-outline" },
      { label: "Library Books", path: "/library", icon: "book-outline" },
      { label: "Issued Books", path: "/library/issued", icon: "book-outline" },
      { label: "Library Fines", path: "/library/fines", icon: "cash-outline" },
      { label: "Lab Hub", path: "/lab", icon: "flask-outline" },
      { label: "Circulars & Notices", path: "/circulars", icon: "megaphone-outline" },
      { label: "School Calendar", path: "/calendar", icon: "calendar-outline" },
      { label: "Chats", path: "/correspondence", icon: "chatbubble-ellipses-outline" },
    ],
  },
  {
    section: "Student Life",
    items: [
      { label: "Achievements", path: "/achievements", icon: "trophy-outline" },
      { label: "House Management", path: "/houses", icon: "home-outline" },
    ],
  },
  {
    section: "System",
    items: [
      { label: "Settings", path: "/settings", icon: "settings-outline" },
      { label: "Session Management", path: "/session", icon: "refresh-outline" },
      { label: "Leave Policy", path: "/leave-policy", icon: "calendar-outline" },
      { label: "Attendance Period", path: "/attendance-period", icon: "calendar-outline" },
      { label: "Student Edit Requests", path: "/StudentEdit", icon: "pencil-outline" },
    ],
  },
  {
    section: "User Management",
    items: [
      { label: "Office Admins", path: "/office-admins", icon: "people-outline" },
      { label: "Librarians", path: "/librarians", icon: "library-outline" },
      { label: "Unassigned Staff", path: "/unassigned-staff", icon: "person-remove-outline" },
    ],
  },
];

// ── School‑specific nav (used when inside a school context) ──
export const SCHOOL_NAV = [
  // ... copy from your PrePrimaryDrawerContent (or use the web’s SCHOOL_NAV)
  // We'll reuse the same structure as PrePrimaryDrawerContent, but we'll make it reusable
  {
    section: "Academic Management",
    items: [
      { label: "Dashboard", path: "/dashboard", icon: "grid-outline" },
      { label: "Students", path: "/students", icon: "school-outline" },
      { label: "Faculty & Staff", path: "/faculty", icon: "people-outline" },
      { label: "Classes", path: "/classes", icon: "book-outline" },
      { label: "Ex-Students", path: "/students/ex-students", icon: "person-remove-outline" },
      { label: "Student Attendance", path: "/attendance", icon: "checkbox-outline" },
      { label: "Teacher Attendance", path: "/TeacherAttendance", icon: "checkbox-outline" },
      { label: "Timetable", path: "/timetable", icon: "calendar-outline" },
      { label: "Syllabus Tracker", path: "/syllabus", icon: "book-outline" },
      { label: "Homework", path: "/homework", icon: "document-text-outline" },
      { label: "Examinations", path: "/Examinations", icon: "trophy-outline" },
    ],
  },
  {
    section: "Operations & Admin",
    items: [
      { label: "Fee Management", path: "/fees", icon: "cash-outline" },
      { label: "Fee Structure", path: "/fee-structure", icon: "list-outline" },
      { label: "Log Book", path: "/logbook", icon: "book-outline" },
      { label: "Student Documents", path: "/documents", icon: "document-outline" },
      { label: "Gate Pass / Guard", path: "/gatepass", icon: "exit-outline" },
    ],
  },
  {
    section: "Resources & Comm",
    items: [
      { label: "Library Hub", path: "/library-hub", icon: "library-outline" },
      { label: "Lab Hub", path: "/lab", icon: "flask-outline" },
      { label: "Circulars & Notices", path: "/circulars", icon: "megaphone-outline" },
      { label: "School Calendar", path: "/calendar", icon: "calendar-outline" },
      { label: "Chats", path: "/correspondence", icon: "chatbubble-ellipses-outline" },
    ],
  },
  {
    section: "Student Life",
    items: [
      { label: "Achievements", path: "/achievements", icon: "trophy-outline" },
      { label: "House Management", path: "/houses", icon: "home-outline" },
    ],
  },
  {
    section: "System",
    items: [
      { label: "Settings", path: "/settings", icon: "settings-outline" },
    ],
  },
  {
    section: "Staff Records",
    items: [
      { label: "Experience Certificate", path: "/ExperienceCertificate", icon: "file-tray-full-outline" },
      { label: "Inactive Staff", path: "/InactiveStaff", icon: "person-remove-outline" },
    ],
  },
];

// ── Role‑specific navs ──
export const ADMIN_NAV = NAV; // full admin

export const OFFICE_ADMIN_NAV = [
  {
    section: "Main",
    items: [
      { label: "Dashboard", path: "/dashboard", icon: "grid-outline" },
      { label: "Apply Leave", path: "/leave", icon: "time-outline" },
      { label: "Help & Support", path: "/correspondence", icon: "chatbubble-ellipses-outline" },
      { label: "Settings", path: "/settings", icon: "settings-outline" },
    ],
  },
];

export const CLERK_NAV = [
  {
    section: "Main Navigation",
    items: [
      { label: "Dashboard", path: "/dashboard", icon: "grid-outline" },
      { label: "Students", path: "/students", icon: "school-outline" },
      { label: "Faculty & Staff", path: "/faculty", icon: "people-outline" },
      { label: "Classes", path: "/classes", icon: "book-outline" },
      { label: "Fee Management", path: "/fees", icon: "cash-outline" },
      { label: "Fee Structure", path: "/fee-structure", icon: "list-outline" },
      { label: "Student Documents", path: "/documents", icon: "document-outline" },
      { label: "Examinations", path: "/examinations", icon: "trophy-outline" },
      { label: "Ex-Students", path: "/students/ex-students", icon: "person-remove-outline" },
      { label: "Gate Passes", path: "/gatepass", icon: "exit-outline" },
      { label: "Apply Leave", path: "/leave", icon: "time-outline" },
      { label: "Leave Export", path: "/leave-export", icon: "download-outline" },
      { label: "Experience Certificates", path: "/ExperienceCertificate", icon: "file-tray-full-outline" },
      { label: "Inactive Staff", path: "/InactiveStaff", icon: "person-remove-outline" },
      { label: "Help & Support", path: "/correspondence", icon: "chatbubble-ellipses-outline" },
    ],
  },
];

export const TEACHER_NAV = [
  {
    section: "Academic Hub",
    items: [
      { label: "Dashboard", path: "/dashboard", icon: "grid-outline" },
      { label: "Student Attendance", path: "/attendance", icon: "checkbox-outline" },
      { label: "Students", path: "/students", icon: "school-outline" },
      { label: "My Timetable", path: "/my-timetable", icon: "calendar-outline" },
      { label: "Syllabus Tracker", path: "/syllabus", icon: "book-outline" },
      { label: "Homework", path: "/homework", icon: "document-text-outline" },
      { label: "Examinations", path: "/examinations", icon: "trophy-outline" },
      { label: "Subject Assistant Teachers", path: "/subject-teachers", icon: "people-outline" },
      { label: "Book Lab", path: "/lab-bookings", icon: "flask-outline" },
      { label: "Apply Leave", path: "/leave", icon: "time-outline" },
      { label: "Help & Support", path: "/correspondence", icon: "chatbubble-ellipses-outline" },
    ],
  },
];

export const STUDENT_NAV = [
  {
    section: "My Portal",
    items: [
      { label: "Dashboard", path: "/dashboard", icon: "grid-outline" },
      { label: "My Timetable", path: "/timetable", icon: "calendar-outline" },
      { label: "Homework", path: "/homework", icon: "document-text-outline" },
      { label: "Examinations", path: "/examinations", icon: "trophy-outline" },
      { label: "Notices", path: "/circulars", icon: "megaphone-outline" },
      { label: "School Calendar", path: "/calendar", icon: "calendar-outline" },
      { label: "My Documents", path: "/documents", icon: "document-outline" },
      { label: "Fee Receipts", path: "/receipts", icon: "cash-outline" },
      { label: "Achievements", path: "/achievements", icon: "trophy-outline" },
      { label: "Gate Pass", path: "/gatepass", icon: "exit-outline" },
    ],
  },
];

export const LIBRARIAN_NAV = [
  {
    section: "Library Management",
    items: [
      { label: "Dashboard", path: "/dashboard", icon: "grid-outline" },
      { label: "Books", path: "/books", icon: "book-outline" },
      { label: "Issued Books", path: "/issued", icon: "book-outline" },
      { label: "Apply Leave", path: "/leave", icon: "time-outline" },
    ],
  },
];

export const LAB_ASSISTANT_NAV = [
  {
    section: "Lab Management",
    items: [
      { label: "Lab Bookings", path: "/lab-bookings", icon: "calendar-outline" },
      { label: "Lab Items", path: "/lab", icon: "flask-outline" },
      { label: "Apply Leave", path: "/leave", icon: "time-outline" },
      { label: "Help & Support", path: "/correspondence", icon: "chatbubble-ellipses-outline" },
    ],
  },
];

export const GUARD_NAV = [
  {
    section: "Gate Operations",
    items: [
      { label: "Log Book", path: "/logbook", icon: "book-outline" },
      { label: "Gate Passes", path: "/gatepass", icon: "exit-outline" },
      { label: "Apply Leave", path: "/leave", icon: "time-outline" },
      { label: "Help & Support", path: "/correspondence", icon: "chatbubble-ellipses-outline" },
    ],
  },
];

// ── Default (fallback) ──
export const DEFAULT_NAV = ADMIN_NAV;

// ── Map path → screen name (must match the screen names in DrawerNavigator) ──
export const SCREEN_MAP = {
  '/dashboard': 'DashboardScreen',
  '/students': 'StudentScreen',
  '/faculty': 'FacultyStaffScreen',
  '/classes': 'ClassesScreen',
  '/timetable': 'TimetableScreen',
  '/syllabus': 'SyllabusTrackerScreen',
  '/homework': 'HomeworkTestsScreen',
  '/examinations': 'ExaminationsScreen',
  '/results': 'ResultsScreen',
  '/fees': 'FeeManagementScreen',
  '/fee-structure': 'FeeStructureScreen',
  '/leave': 'LeaveManagementScreen',
  '/inventory': 'InventoryScreen',
  '/logbook': 'LogBookScreen',
  '/documents': 'DocumentsScreen',
  '/gatepass': 'GatePassScreen',
  '/library-hub': 'LibraryHubScreen',
  '/library': 'LibraryBooksScreen',
  '/library/issued': 'IssuedBooksScreen',
  '/library/fines': 'LibraryFinesScreen',
  '/lab': 'LabHubScreen',
  '/circulars': 'CircularsScreen',
  '/calendar': 'CalendarScreen',
  '/correspondence': 'CorrespondenceScreen',
  '/achievements': 'AchievementsScreen',
  '/settings': 'SettingsScreen',
  '/session': 'SessionManagementScreen',
  '/leave-policy': 'LeavePolicyScreen',
  '/attendance-period': 'AttendancePeriodScreen',
  '/office-admins': 'OfficeAdminsScreen',
  '/librarians': 'LibrariansScreen',
  '/unassigned-staff': 'UnassignedStaffScreen',
  '/cashbook': 'cashbook',
  '/Visitors': 'Visitors',
  '/StudentEdit': 'StudentEdit',
  '/ExperienceCertificate': 'ExperienceCertificateScreen',
  '/InactiveStaff': 'InactiveStaffScreen',
  '/my-timetable': 'MyTimetableScreen', // you might need to create this screen
  '/subject-teachers': 'SubjectTeachersScreen',
  '/lab-bookings': 'LabBookingsScreen',
  '/receipts': 'ReceiptsScreen',
  '/leave-export': 'LeaveExportScreen',
  // add more as needed
};

// ── Helper to get nav config based on role and context ──
export function getNavConfig(role, isSchoolContext = false) {
  if (isSchoolContext) {
    // Inside a school, use SCHOOL_NAV (which is similar to PrePrimary)
    return SCHOOL_NAV;
  }

  switch (role) {
    case 'ADMIN':
      return ADMIN_NAV;
    case 'OFFICE_ADMIN':
      return OFFICE_ADMIN_NAV;
    case 'CLERK':
      return CLERK_NAV;
    case 'TEACHER':
      return TEACHER_NAV;
    case 'STUDENT':
      return STUDENT_NAV;
    case 'LIBRARIAN':
      return LIBRARIAN_NAV;
    case 'LAB_ASSISTANT':
      return LAB_ASSISTANT_NAV;
    case 'GUARD':
      return GUARD_NAV;
    case 'HEAD_MASTER':
    case 'HEAD_MINISTER':
    case 'VICE_PRINCIPAL':
    case 'SUPERVISOR':
      // For leadership roles, you can use ADMIN_NAV or a custom one
      return ADMIN_NAV;
    default:
      return DEFAULT_NAV;
  }
}