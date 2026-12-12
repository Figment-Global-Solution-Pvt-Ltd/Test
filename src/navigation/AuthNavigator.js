

// ========


// // navigation/AuthNavigator.js
// import React, { useContext } from "react";
// import { createNativeStackNavigator } from "@react-navigation/native-stack";
// import { AuthContext } from "../context/AuthContext";

// import RoleBasedDrawerNavigator from "./RoleBasedDrawerNavigator";
// import DrawerNavigator from "./DrawerNavigator";
// import AddStudentScreen from "../SchoolScreens/student/AddStudentScreen";
// import EditStudentScreen from "../SchoolScreens/student/EditStudentScreen";
// import ViewStudentScreen from "../SchoolScreens/student/ViewStudentScreen";
// import AddStaffScreen from "../SchoolScreens/FacultyStaff/AddStaffScreen";
// import ViewStaffScreen from "../SchoolScreens/FacultyStaff/ViewStaffScreen";
// import TimetableEditorScreen from "../SchoolScreens/TimeTable/TimetableEditorScreen";
// import ExamClassDetailScreen from "../SchoolScreens/Examination/ExamClassDetailScreen";
// import CreateReceipt from "../SchoolScreens/Fee/CreateReceipt";
// import FeeStatementScreen from "../SchoolScreens/Fee/FeeStatementScreen";
// import IssueDocumentScreen from "../SchoolScreens/Document/IssueDocumentScreen";
// import ViewLeavingCertificateScreen from "../SchoolScreens/Document/ViewLeavingCertificateScreen";
// import EditDocumentScreen from "../SchoolScreens/Document/EditDocumentScreen";
// import ViewNoticeScreen from "../SchoolScreens/Circular/ViewNoticeScreen";
// import AddNoticeScreen from "../SchoolScreens/Circular/AddNoticeScreen";
// import EditNoticeScreen from "../SchoolScreens/Circular/EditNoticeScreen";
// import ViewAchievmentScreen from "../SchoolScreens/Achievements/ViewAchievmentScreen";
// import CreateExperienceCertificateScreen from "../SchoolScreens/Hr/CreateExperienceCertificateScreen";
// import EditExperienceCertificateScreen from "../SchoolScreens/Hr/EditExperienceCertificateScreen";
// import ViewExperienceCertificateScreen from "../SchoolScreens/Hr/ViewExperienceCertificateScreen";
// import LibraryDrawerNavigator from "./LibraryDrawerNavigator";
// import ForgetPasswordScreen from "../screens/AuthScreens/ForgetPasswordScreen";
// import LoginScreen from "../screens/AuthScreens/LoginScreen";
// import ResetPasswordScreen from "../screens/AuthScreens/ResetPasswordScreen";
// import ViewTimetable from "../SchoolScreens/TimeTable/ViewTimetable";
// import ViewReceiptScreen from "../SchoolScreens/Fee/ViewReceiptScreen";
// import ReconciliationReportScreen from "../SchoolScreens/Fee/ReconciliationReportScreen";
// import EditReceiptScreen from "../SchoolScreens/Fee/EditReceiptScreen";
// import ViewBonafideCertificateScreen from "../SchoolScreens/Document/ViewBonafideCertificateScreen";
// import ViewCharacterCertificateScreen from "../SchoolScreens/Document/ViewCharacterCertificateScreen";
// import HouseDetailScreen from "../SchoolScreens/Houses/HouseDetailScreen";
// import ExamMarksScreen from "../SchoolScreens/Examination/ExamMarksScreen";
// import ExamScheduleScreen from "../SchoolScreens/Examination/ExamScheduleScreen";
// import LabInventory from "../SchoolScreens/Lab/LabInventory";
// import AddTimeTableScreen from "../SchoolScreens/TimeTable/AddTimeTableScreen";
// import LabDrawerNavigator from "./LabDrawerNavigator";
// import SetMPINScreen from "../screens/AuthScreens/SetMPINScreen";
// import EnterMPINScreen from "../screens/AuthScreens/EnterMPINScreen";
// import LeaveExportScreen from "../screens/LeaveExportScreen";
// import LeaveDetailsScreen from "../screens/LeaveDetailsScreen";
// import BulkImportStaffScreen from "../SchoolScreens/FacultyStaff/BulkImportStaffScreen";

// const Stack = createNativeStackNavigator();

// export default function AuthNavigator() {
//   const { isLoggedIn, isLoading, hasMPIN, mpinVerified } = useContext(AuthContext);

//   if (isLoading) {
//     return null; // splash screen
//   }

//   // ─── Not logged in ──────────────────────────────────────
//   if (!isLoggedIn) {
//     return (
//       <Stack.Navigator screenOptions={{ headerShown: false }}>
//         <Stack.Screen name="Login" component={LoginScreen} />
//         <Stack.Screen name="ForgotPassword" component={ForgetPasswordScreen} />
//         <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
//       </Stack.Navigator>
//     );
//   }

//   // ─── Logged in – no MPIN set ───────────────────────────
//   if (!hasMPIN) {
//     return (
//       <Stack.Navigator screenOptions={{ headerShown: false }}>
//         <Stack.Screen name="SetMPIN" component={SetMPINScreen} />
//       </Stack.Navigator>
//     );
//   }

//   // ─── Logged in – MPIN set but not verified ─────────────
//   if (!mpinVerified) {
//     return (
//       <Stack.Navigator screenOptions={{ headerShown: false }}>
//         <Stack.Screen name="EnterMPIN" component={EnterMPINScreen} />
//       </Stack.Navigator>
//     );
//   }

//   // ─── Logged in – MPIN verified ──────────────────────────
//   return (
//     <Stack.Navigator screenOptions={{ headerShown: false }}>
//       <Stack.Screen name="MainApp" component={RoleBasedDrawerNavigator} />
//       <Stack.Screen name="AddStudent" component={AddStudentScreen} />
//       <Stack.Screen name="EditStudent" component={EditStudentScreen} />
//       <Stack.Screen name="ViewStudent" component={ViewStudentScreen} />
//       <Stack.Screen name="AddStaff" component={AddStaffScreen} />
//       <Stack.Screen name="ViewStaff" component={ViewStaffScreen} />
//       <Stack.Screen name="BulkImportStaff" component={BulkImportStaffScreen}/>
//       <Stack.Screen name="TimetableEditor" component={TimetableEditorScreen} />
//       <Stack.Screen name="ExamClassDetail" component={ExamClassDetailScreen} />
//       <Stack.Screen name="CreateReceipt" component={CreateReceipt} />
//       <Stack.Screen name="FeeStatement" component={FeeStatementScreen} />
//       <Stack.Screen name="IssueDocument" component={IssueDocumentScreen} />
//       <Stack.Screen name="ViewLeavingCertificate" component={ViewLeavingCertificateScreen} />
//       <Stack.Screen name="EditLeavingCertificate" component={EditDocumentScreen} />
//       <Stack.Screen name="ViewNotice" component={ViewNoticeScreen} />
//       <Stack.Screen name="AddNotice" component={AddNoticeScreen} />
//       <Stack.Screen name="EditNotice" component={EditNoticeScreen} />
//       <Stack.Screen name="ViewAchievement" component={ViewAchievmentScreen} />
//       <Stack.Screen name="CreateExperienceCertificate" component={CreateExperienceCertificateScreen} />
//       <Stack.Screen name="EditExperienceCertificate" component={EditExperienceCertificateScreen} />
//       <Stack.Screen name="ViewExperienceCertificate" component={ViewExperienceCertificateScreen} />
//       <Stack.Screen name="TimetableView" component={ViewTimetable} />
//       <Stack.Screen name="ViewReceipt" component={ViewReceiptScreen} />
//       <Stack.Screen name="ReconciliationReport" component={ReconciliationReportScreen} />
//       <Stack.Screen name="EditReceipt" component={EditReceiptScreen} />
//       <Stack.Screen name="ViewBonafideCertificate" component={ViewBonafideCertificateScreen} />
//       <Stack.Screen name="ViewCharacterCertificate" component={ViewCharacterCertificateScreen} />
//       <Stack.Screen name="HouseDetail" component={HouseDetailScreen} />
//       <Stack.Screen name="LibraryDrawer" component={LibraryDrawerNavigator} />
//       <Stack.Screen name="ExamMarksScreen" component={ExamMarksScreen} />
//       <Stack.Screen name="ExamScheduleScreen" component={ExamScheduleScreen} />
//       <Stack.Screen name="LabInventory" component={LabInventory} />
//       <Stack.Screen name="AddTimetable" component={AddTimeTableScreen} />
//       <Stack.Screen name="LabDrawer" component={LabDrawerNavigator} />
//       <Stack.Screen name="LeaveExportScreen" component={LeaveExportScreen}/>
//       <Stack.Screen name="LeaveDetail" component={LeaveDetailsScreen}/>
//     </Stack.Navigator>
//   );
// }


// ======


// navigation/AuthNavigator.js
import React, { useContext, useState, useEffect } from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import NetInfo from "@react-native-community/netinfo";
import { AuthContext } from "../context/AuthContext";

import RoleBasedDrawerNavigator from "./RoleBasedDrawerNavigator";
import DrawerNavigator from "./DrawerNavigator";
import AddStudentScreen from "../SchoolScreens/student/AddStudentScreen";
import EditStudentScreen from "../SchoolScreens/student/EditStudentScreen";
import ViewStudentScreen from "../SchoolScreens/student/ViewStudentScreen";
import AddStaffScreen from "../SchoolScreens/FacultyStaff/AddStaffScreen";
import ViewStaffScreen from "../SchoolScreens/FacultyStaff/ViewStaffScreen";
import TimetableEditorScreen from "../SchoolScreens/TimeTable/TimetableEditorScreen";
import ExamClassDetailScreen from "../SchoolScreens/Examination/ExamClassDetailScreen";
import CreateReceipt from "../SchoolScreens/Fee/CreateReceipt";
import FeeStatementScreen from "../SchoolScreens/Fee/FeeStatementScreen";
import IssueDocumentScreen from "../SchoolScreens/Document/IssueDocumentScreen";
import ViewLeavingCertificateScreen from "../SchoolScreens/Document/ViewLeavingCertificateScreen";
import EditDocumentScreen from "../SchoolScreens/Document/EditDocumentScreen";
import ViewNoticeScreen from "../SchoolScreens/Circular/ViewNoticeScreen";
import AddNoticeScreen from "../SchoolScreens/Circular/AddNoticeScreen";
import EditNoticeScreen from "../SchoolScreens/Circular/EditNoticeScreen";
import ViewAchievmentScreen from "../SchoolScreens/Achievements/ViewAchievmentScreen";
import CreateExperienceCertificateScreen from "../SchoolScreens/Hr/CreateExperienceCertificateScreen";
import EditExperienceCertificateScreen from "../SchoolScreens/Hr/EditExperienceCertificateScreen";
import ViewExperienceCertificateScreen from "../SchoolScreens/Hr/ViewExperienceCertificateScreen";
import LibraryDrawerNavigator from "./LibraryDrawerNavigator";
import ForgetPasswordScreen from "../screens/AuthScreens/ForgetPasswordScreen";
import LoginScreen from "../screens/AuthScreens/LoginScreen";
import ResetPasswordScreen from "../screens/AuthScreens/ResetPasswordScreen";
import ViewTimetable from "../SchoolScreens/TimeTable/ViewTimetable";
import ViewReceiptScreen from "../SchoolScreens/Fee/ViewReceiptScreen";
import ReconciliationReportScreen from "../SchoolScreens/Fee/ReconciliationReportScreen";
import EditReceiptScreen from "../SchoolScreens/Fee/EditReceiptScreen";
import ViewBonafideCertificateScreen from "../SchoolScreens/Document/ViewBonafideCertificateScreen";
import ViewCharacterCertificateScreen from "../SchoolScreens/Document/ViewCharacterCertificateScreen";
import HouseDetailScreen from "../SchoolScreens/Houses/HouseDetailScreen";
import ExamMarksScreen from "../SchoolScreens/Examination/ExamMarksScreen";
import ExamScheduleScreen from "../SchoolScreens/Examination/ExamScheduleScreen";
import LabInventory from "../SchoolScreens/Lab/LabInventory";
import AddTimeTableScreen from "../SchoolScreens/TimeTable/AddTimeTableScreen";
import LabDrawerNavigator from "./LabDrawerNavigator";
import SetMPINScreen from "../screens/AuthScreens/SetMPINScreen";
import EnterMPINScreen from "../screens/AuthScreens/EnterMPINScreen";
import LeaveExportScreen from "../screens/LeaveExportScreen";
import LeaveDetailsScreen from "../screens/LeaveDetailsScreen";
import BulkImportStaffScreen from "../SchoolScreens/FacultyStaff/BulkImportStaffScreen";
import NoInternetScreen from "../context/NoInternetScreen";
import PrePrimaryDashboard from "../SchoolScreens/dashboard/PrePrimaryDashboard";
import NotificationScreen from "../screens/NotificationScreen";

const Stack = createNativeStackNavigator();

export default function AuthNavigator() {
  const { isLoggedIn, isLoading, hasMPIN, mpinVerified } = useContext(AuthContext);
  const [isConnected, setIsConnected] = useState(true);
  const [isRetrying, setIsRetrying] = useState(false);

  // ─── Connectivity Listener ──────────────────────────────
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected ?? true);
    });
    return () => unsubscribe();
  }, []);

  const handleRetry = async () => {
    setIsRetrying(true);
    const state = await NetInfo.fetch();
    setIsConnected(state.isConnected ?? true);
    setIsRetrying(false);
  };

  // ─── Loading state ──────────────────────────────────────
  if (isLoading) {
    return null; // or a splash screen
  }

  // ─── No Internet ────────────────────────────────────────
  if (!isConnected) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="NoInternet">
          {(props) => <NoInternetScreen {...props} onRetry={handleRetry} isRetrying={isRetrying} />}
        </Stack.Screen>
      </Stack.Navigator>
    );
  }

  // ─── Not logged in ──────────────────────────────────────
  if (!isLoggedIn) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgetPasswordScreen} />
        <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
      </Stack.Navigator>
    );
  }

  // ─── Logged in – no MPIN set ───────────────────────────
  if (!hasMPIN) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="SetMPIN" component={SetMPINScreen} />
      </Stack.Navigator>
    );
  }

  // ─── Logged in – MPIN set but not verified ─────────────
  if (!mpinVerified) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="EnterMPIN" component={EnterMPINScreen} />
      </Stack.Navigator>
    );
  }

  // ─── Logged in – MPIN verified ──────────────────────────
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainApp" component={RoleBasedDrawerNavigator} />
      <Stack.Screen name="AddStudent" component={AddStudentScreen} />
      <Stack.Screen name="EditStudent" component={EditStudentScreen} />
      <Stack.Screen name="ViewStudent" component={ViewStudentScreen} />
      <Stack.Screen name="AddStaff" component={AddStaffScreen} />
      <Stack.Screen name="ViewStaff" component={ViewStaffScreen} />
      <Stack.Screen name="BulkImportStaff" component={BulkImportStaffScreen} />
      <Stack.Screen name="TimetableEditor" component={TimetableEditorScreen} />
      <Stack.Screen name="ExamClassDetail" component={ExamClassDetailScreen} />
      <Stack.Screen name="CreateReceipt" component={CreateReceipt} />
      <Stack.Screen name="FeeStatement" component={FeeStatementScreen} />
      <Stack.Screen name="IssueDocument" component={IssueDocumentScreen} />
      <Stack.Screen name="ViewLeavingCertificate" component={ViewLeavingCertificateScreen} />
      <Stack.Screen name="EditLeavingCertificate" component={EditDocumentScreen} />
      <Stack.Screen name="ViewNotice" component={ViewNoticeScreen} />
      <Stack.Screen name="AddNotice" component={AddNoticeScreen} />
      <Stack.Screen name="EditNotice" component={EditNoticeScreen} />
      <Stack.Screen name="ViewAchievement" component={ViewAchievmentScreen} />
      <Stack.Screen name="CreateExperienceCertificate" component={CreateExperienceCertificateScreen} />
      <Stack.Screen name="EditExperienceCertificate" component={EditExperienceCertificateScreen} />
      <Stack.Screen name="ViewExperienceCertificate" component={ViewExperienceCertificateScreen} />
      <Stack.Screen name="TimetableView" component={ViewTimetable} />
      <Stack.Screen name="ViewReceipt" component={ViewReceiptScreen} />
      <Stack.Screen name="ReconciliationReport" component={ReconciliationReportScreen} />
      <Stack.Screen name="EditReceipt" component={EditReceiptScreen} />
      <Stack.Screen name="ViewBonafideCertificate" component={ViewBonafideCertificateScreen} />
      <Stack.Screen name="ViewCharacterCertificate" component={ViewCharacterCertificateScreen} />
      <Stack.Screen name="HouseDetail" component={HouseDetailScreen} />
      <Stack.Screen name="LibraryDrawer" component={LibraryDrawerNavigator} />
      <Stack.Screen name="ExamMarksScreen" component={ExamMarksScreen} />
      <Stack.Screen name="ExamScheduleScreen" component={ExamScheduleScreen} />
      <Stack.Screen name="LabInventory" component={LabInventory} />
      <Stack.Screen name="AddTimetable" component={AddTimeTableScreen} />
      <Stack.Screen name="LabDrawer" component={LabDrawerNavigator} />
      <Stack.Screen name="LeaveExportScreen" component={LeaveExportScreen} />
      <Stack.Screen name="LeaveDetail" component={LeaveDetailsScreen} />
      <Stack.Screen name="PrePrimaryDashboard" component={PrePrimaryDashboard}/>
      <Stack.Screen name="NotificationScreen" component={NotificationScreen}/>
    </Stack.Navigator>
  );
}
