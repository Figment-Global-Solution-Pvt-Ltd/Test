// import React, { useState, useEffect } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   Image,
//   TextInput,
//   TouchableOpacity,
//   ScrollView,
//   ActivityIndicator,
//   Alert,
//   Platform,
//   KeyboardAvoidingView,
// } from 'react-native';
// import { LinearGradient } from 'expo-linear-gradient';
// import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import { useNavigation } from '@react-navigation/native';
// import { API_URL } from "@env"

// // ── Base URL (same logic as LoginScreen) ──
// const getBaseUrl = () => {
//   if (Platform.OS === 'android') return 'http://10.0.2.2:5001';
//   if (Platform.OS === 'ios') return 'http://localhost:5001';
//   return 'http://192.168.1.100:5001'; // fallback
// };
// const API_BASE_URL = getBaseUrl();

// export default function ForgetPasswordScreen() {
//   const navigation = useNavigation();

//   // ── State ──
//   const [email, setEmail] = useState('');
//   const [otp, setOtp] = useState('');
//   const [stage, setStage] = useState('email'); // 'email' | 'otp' | 'success' | 'student'
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');
//   const [success, setSuccess] = useState('');

//   // ── Handlers ──

//   // Send OTP
//   const handleSubmitEmail = async () => {
//     if (!email.trim()) {
//       setError('Please enter your registered email address.');
//       return;
//     }
//     if (!/\S+@\S+\.\S+/.test(email)) {
//       setError('Please enter a valid email address.');
//       return;
//     }

//     setLoading(true);
//     setError('');
//     setSuccess('');

//     try {
//       const response = await fetch(`${API_URL}/auth/forgot-password`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ email }),
//       });
//       const data = await response.json();

//       if (!response.ok) {
//         // Check if it's a student account
//         if (data.isStudent) {
//           setStage('student');
//           setError(data.message || 'Student account detected.');
//         } else {
//           setError(data.message || 'Failed to send OTP.');
//         }
//         return;
//       }

//       setSuccess('OTP sent successfully! Check your email inbox.');
//       setStage('otp');
//     } catch (err) {
//       setError('Network error. Please check your connection.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Verify OTP
//   const handleSubmitOTP = async () => {
//     if (!otp || otp.length !== 4 || !/^\d{4}$/.test(otp)) {
//       setError('Please enter a valid 4-digit OTP.');
//       return;
//     }

//     setLoading(true);
//     setError('');
//     setSuccess('');

//     try {
//       const response = await fetch(`${API_URL}/auth/verify-otp`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ email, otp }),
//       });
//       const data = await response.json();

//       if (!response.ok) {
//         setError(data.message || 'Invalid or expired OTP.');
//         return;
//       }

//       // Store reset token in AsyncStorage
//       if (data.resetToken) {
//         await AsyncStorage.setItem('resetToken', data.resetToken);
//       }
//       setStage('success');
//     } catch (err) {
//       setError('Network error. Please try again.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Resend OTP (re‑use email submission)
//   const handleResendOTP = () => {
//     handleSubmitEmail();
//   };

//   // Navigate to Reset Password
//   const goToResetPassword = () => {
//     navigation.navigate('ResetPassword'); // you'll create this screen later
//   };

//   // ── Render stage content ──
//   const renderEmailStage = () => (
//     <>
//       <Text style={styles.heading}>Forgot Password?</Text>
//       <Text style={styles.subHeading}>
//         Enter your registered email address. We'll send you a 4-digit OTP to reset your password.
//       </Text>

//       {error ? <Text style={styles.errorText}>{error}</Text> : null}
//       {success ? <Text style={styles.successText}>{success}</Text> : null}

//       <View style={styles.inputWrapper}>
//         <View style={styles.inputContainer}>
//           <Icon name="email-outline" size={22} color="#C99A10" />
//           <TextInput
//             style={styles.input}
//             placeholder="Registered Email Address"
//             keyboardType="email-address"
//             autoCapitalize="none"
//             value={email}
//             onChangeText={(text) => {
//               setEmail(text);
//               setError('');
//             }}
//           />
//         </View>
//       </View>

//       <TouchableOpacity
//         style={styles.button}
//         onPress={handleSubmitEmail}
//         disabled={loading}
//         activeOpacity={0.8}
//       >
//         <LinearGradient
//           colors={['#0A1A3A', '#1B4F72', '#5BB8D4']}
//           style={styles.buttonGradient}
//         >
//           {loading ? (
//             <ActivityIndicator color="#fff" size="small" />
//           ) : (
//             <Text style={styles.buttonText}>Send OTP</Text>
//           )}
//         </LinearGradient>
//       </TouchableOpacity>

//       <TouchableOpacity
//         style={styles.backLink}
//         onPress={() => navigation.goBack()}
//       >
//         <Icon name="arrow-left" size={18} color="#5A7A96" />
//         <Text style={styles.backLinkText}>Back to Sign In</Text>
//       </TouchableOpacity>
//     </>
//   );

//   const renderOtpStage = () => (
//     <>
//       <Text style={styles.heading}>Verify OTP</Text>
//       <Text style={styles.subHeading}>
//         Enter the 4-digit code sent to{' '}
//         <Text style={styles.emailHighlight}>{email}</Text>
//       </Text>

//       {success ? <Text style={styles.successText}>{success}</Text> : null}
//       {error ? <Text style={styles.errorText}>{error}</Text> : null}

//       <View style={styles.inputWrapper}>
//         <View style={styles.inputContainer}>
//           <Icon name="dialpad" size={22} color="#C99A10" />
//           <TextInput
//             style={[styles.input, styles.otpInput]}
//             placeholder="0000"
//             keyboardType="number-pad"
//             maxLength={4}
//             value={otp}
//             onChangeText={(text) => {
//               setOtp(text.replace(/\D/g, ''));
//               setError('');
//             }}
//           />
//         </View>
//       </View>

//       <TouchableOpacity
//         style={styles.button}
//         onPress={handleSubmitOTP}
//         disabled={loading}
//         activeOpacity={0.8}
//       >
//         <LinearGradient
//           colors={['#0A1A3A', '#1B4F72', '#5BB8D4']}
//           style={styles.buttonGradient}
//         >
//           {loading ? (
//             <ActivityIndicator color="#fff" size="small" />
//           ) : (
//             <Text style={styles.buttonText}>Verify OTP</Text>
//           )}
//         </LinearGradient>
//       </TouchableOpacity>

//       <View style={styles.resendRow}>
//         <TouchableOpacity onPress={handleResendOTP} disabled={loading}>
//           <Text style={styles.resendText}>Resend OTP</Text>
//         </TouchableOpacity>
//       </View>
//     </>
//   );

//   const renderSuccessStage = () => (
//     <>
//       <View style={styles.iconCircle}>
//         <Icon name="check-circle-outline" size={60} color="#2E7D50" />
//       </View>
//       <Text style={styles.successHeading}>OTP Verified!</Text>
//       <Text style={styles.successSub}>
//         Your identity has been verified successfully. You can now proceed to reset your password.
//       </Text>
//       <TouchableOpacity
//         style={styles.button}
//         onPress={goToResetPassword}
//         activeOpacity={0.8}
//       >
//         <LinearGradient
//           colors={['#0D1B4B', '#1A3A8F']}
//           style={styles.buttonGradient}
//         >
//           <Text style={styles.buttonText}>Reset Password</Text>
//         </LinearGradient>
//       </TouchableOpacity>
//     </>
//   );

//   const renderStudentStage = () => (
//     <>
//       <View style={styles.iconCircle}>
//         <Icon name="lock-outline" size={60} color="#C99A10" />
//       </View>
//       <Text style={styles.successHeading}>Student Account Detected</Text>
//       <Text style={styles.successSub}>
//         Student passwords cannot be reset via email. Your password is automatically generated using this format:
//       </Text>
//       <View style={styles.infoBox}>
//         <Text style={styles.infoBoxTitle}>ABC@YYYY</Text>
//         <Text style={styles.infoBoxText}>
//           First 3 letters of your full name (uppercase) + @ + your birth year
//         </Text>
//         <Text style={styles.infoBoxText}>e.g. Daniel Sheets born 2001 → <Text style={styles.bold}>DAN@2001</Text></Text>
//         <Text style={styles.infoBoxText}>e.g. Om Swami born 2004 → <Text style={styles.bold}>OMS@2004</Text></Text>
//       </View>
//       <Text style={styles.successSub}>
//         If you still can't log in, please contact your school administrator.
//       </Text>
//       <TouchableOpacity
//         style={styles.button}
//         onPress={() => navigation.goBack()}
//         activeOpacity={0.8}
//       >
//         <LinearGradient
//           colors={['#0D1B4B', '#1A3A8F']}
//           style={styles.buttonGradient}
//         >
//           <Text style={styles.buttonText}>Back to Sign In</Text>
//         </LinearGradient>
//       </TouchableOpacity>
//     </>
//   );

//   // ── Main render ──
//   return (
//     <KeyboardAvoidingView
//       behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
//       style={styles.container}
//     >
//       <ScrollView contentContainerStyle={styles.scrollContent}>
//         <Image
//           source={require('../../../assets/background1.png')} // adjust path
//           style={styles.background}
//         />
//         <LinearGradient
//           colors={['rgba(10,26,58,0.92)', 'rgba(10,26,58,0.95)']}
//           style={styles.overlay}
//         />

//         <View style={styles.content}>
//           {/* Branding */}
//           <View style={styles.branding}>
//             <View style={styles.logoWrapper}>
//               <Image
//                 source={require('../../../assets/logo.png')} // adjust path
//                 style={styles.logo}
//               />
//             </View>
//             <Text style={styles.schoolName}>St. Francis</Text>
//             <Text style={styles.schoolName}>de Sales</Text>
//             <Text style={styles.location}>Sadar, Nagpur — 01</Text>
//           </View>

//           {/* Card */}
//           <View style={styles.card}>
//             {stage === 'email' && renderEmailStage()}
//             {stage === 'otp' && renderOtpStage()}
//             {stage === 'success' && renderSuccessStage()}
//             {stage === 'student' && renderStudentStage()}
//           </View>
//         </View>
//       </ScrollView>
//     </KeyboardAvoidingView>
//   );
// }

// // ── Styles ──
// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#f4f7fb',
//   },
//   scrollContent: {
//     flexGrow: 1,
//     justifyContent: 'center',
//   },
//   background: {
//     position: 'absolute',
//     width: '100%',
//     height: '100%',
//   },
//   overlay: {
//     ...StyleSheet.absoluteFillObject,
//   },
//   content: {
//     flex: 1,
//     justifyContent: 'center',
//     padding: 20,
//   },
//   branding: {
//     alignItems: 'center',
//     marginBottom: 30,
//   },
//   logoWrapper: {
//     borderWidth: 3,
//     borderColor: '#F5D800',
//     borderRadius: 80,
//     padding: 5,
//     marginBottom: 10,
//   },
//   logo: {
//     width: 80,
//     height: 80,
//     borderRadius: 40,
//   },
//   schoolName: {
//     color: '#fff',
//     fontSize: 26,
//     fontWeight: 'bold',
//   },
//   location: {
//     color: 'rgba(255,255,255,0.6)',
//     marginTop: 5,
//   },
//   card: {
//     backgroundColor: '#fff',
//     borderRadius: 16,
//     padding: 20,
//   },
//   heading: {
//     fontSize: 22,
//     fontWeight: 'bold',
//     color: '#0D1B4B',
//     fontFamily: 'PlayfairDisplay_700Bold', // optional
//     marginBottom: 4,
//   },
//   subHeading: {
//     color: '#5A7A96',
//     fontSize: 14,
//     marginBottom: 20,
//     lineHeight: 20,
//   },
//   emailHighlight: {
//     color: '#0D1B4B',
//     fontWeight: '700',
//   },
//   errorText: {
//     color: '#d32f2f',
//     backgroundColor: '#FFE4E4',
//     padding: 10,
//     borderRadius: 8,
//     marginBottom: 12,
//     fontSize: 13,
//   },
//   successText: {
//     color: '#2E7D50',
//     backgroundColor: '#E8F5E9',
//     padding: 10,
//     borderRadius: 8,
//     marginBottom: 12,
//     fontSize: 13,
//   },
//   inputWrapper: {
//     marginBottom: 18,
//   },
//   inputContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     borderWidth: 1,
//     borderColor: '#ddd',
//     borderRadius: 10,
//     paddingHorizontal: 12,
//     backgroundColor: '#fff',
//   },
//   input: {
//     flex: 1,
//     paddingVertical: 14,
//     paddingHorizontal: 8,
//     fontSize: 16,
//   },
//   otpInput: {
//     letterSpacing: 6,
//     fontWeight: '700',
//     textAlign: 'center',
//     fontSize: 20,
//   },
//   button: {
//     borderRadius: 12,
//     overflow: 'hidden',
//     marginTop: 8,
//   },
//   buttonGradient: {
//     paddingVertical: 16,
//     alignItems: 'center',
//   },
//   buttonText: {
//     color: '#fff',
//     fontWeight: '700',
//     fontSize: 16,
//   },
//   backLink: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginTop: 16,
//   },
//   backLinkText: {
//     color: '#5A7A96',
//     fontWeight: '600',
//     marginLeft: 6,
//     fontSize: 14,
//   },
//   resendRow: {
//     alignItems: 'center',
//     marginTop: 12,
//   },
//   resendText: {
//     color: '#C99A10',
//     fontWeight: '600',
//     fontSize: 14,
//   },
//   iconCircle: {
//     width: 80,
//     height: 80,
//     borderRadius: 40,
//     backgroundColor: 'rgba(46,125,80,0.1)',
//     alignSelf: 'center',
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginBottom: 16,
//   },
//   successHeading: {
//     fontSize: 20,
//     fontWeight: '700',
//     color: '#0D1B4B',
//     textAlign: 'center',
//     marginBottom: 6,
//   },
//   successSub: {
//     color: '#5A7A96',
//     fontSize: 14,
//     textAlign: 'center',
//     marginBottom: 20,
//     lineHeight: 20,
//   },
//   infoBox: {
//     backgroundColor: '#F0F4FF',
//     borderRadius: 12,
//     padding: 16,
//     borderWidth: 1,
//     borderColor: '#C5D3F0',
//     marginBottom: 16,
//   },
//   infoBoxTitle: {
//     fontFamily: 'monospace',
//     fontSize: 20,
//     fontWeight: '800',
//     color: '#0D1B4B',
//     textAlign: 'center',
//     letterSpacing: 2,
//     marginBottom: 6,
//   },
//   infoBoxText: {
//     color: '#5A7A96',
//     fontSize: 13,
//     textAlign: 'center',
//     marginTop: 4,
//   },
//   bold: {
//     fontWeight: '700',
//     color: '#0D1B4B',
//   },
// });



// screens/ForgotPasswordScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Ionicons , MaterialCommunityIcons} from "@expo/vector-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import { API_URL } from '@env';

export default function ForgotPasswordScreen() {
  const navigation = useNavigation();

  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [stage, setStage] = useState('email'); // 'email' | 'otp' | 'success' | 'student'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // ── Send OTP ──
  const handleSubmitEmail = async () => {
    if (!email.trim()) {
      setError('Please enter your registered email address.');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${API_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await response.json();

      if (!response.ok) {
        // Student account detection
        if (data.isStudent) {
          setStage('student');
          setError(data.message || 'Student account detected.');
        } else {
          setError(data.message || 'Failed to send OTP.');
        }
        return;
      }

      setSuccess('OTP sent successfully! Check your email inbox.');
      setStage('otp');
    } catch (err) {
      setError('Network error. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  // ── Verify OTP ──
  const handleSubmitOTP = async () => {
    if (!otp || otp.length !== 4 || !/^\d{4}$/.test(otp)) {
      setError('Please enter a valid 4-digit OTP.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await fetch(`${API_URL}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.message || 'Invalid or expired OTP.');
        return;
      }

      // Save reset token for later use
      if (data.resetToken) {
        await AsyncStorage.setItem('resetToken', data.resetToken);
      }
      setStage('success');
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ── Resend OTP ──
  const handleResendOTP = () => {
    handleSubmitEmail();
  };

  // ── Go to Reset Password ──
  const goToResetPassword = () => {
    navigation.navigate('ResetPassword');
  };

  // ── Render stages ──
  const renderEmailStage = () => (
    <>
      <Text style={styles.heading}>Forgot Password?</Text>
      <Text style={styles.subHeading}>
        Enter your registered email address. We'll send you a 4-digit OTP to reset your password.
      </Text>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      {success ? <Text style={styles.successText}>{success}</Text> : null}

      <View style={styles.inputWrapper}>
        <View style={styles.inputContainer}>
          <MaterialCommunityIcons name="email-outline" size={22} color="#C99A10" />
          <TextInput
            style={styles.input}
            placeholder="Registered Email Address"
            placeholderTextColor={"#868686"}
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              setError('');
            }}
          />
        </View>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={handleSubmitEmail}
        disabled={loading}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={['#0A1A3A', '#1B4F72', '#5BB8D4']}
          style={styles.buttonGradient}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.buttonText}>Send OTP</Text>
          )}
        </LinearGradient>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.backLink}
        onPress={() => navigation.goBack()}
      >
        <MaterialCommunityIcons name="arrow-left" size={18} color="#5A7A96" />
        <Text style={styles.backLinkText}>Back to Sign In</Text>
      </TouchableOpacity>
    </>
  );

  const renderOtpStage = () => (
    <>
      <Text style={styles.heading}>Verify OTP</Text>
      <Text style={styles.subHeading}>
        Enter the 4-digit code sent to{' '}
        <Text style={styles.emailHighlight}>{email}</Text>
      </Text>

      {success ? <Text style={styles.successText}>{success}</Text> : null}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <View style={styles.inputWrapper}>
        <View style={styles.inputContainer}>
          <MaterialCommunityIcons name="dialpad" size={22} color="#C99A10" />
          <TextInput
            style={[styles.input, styles.otpInput]}
            placeholder="0000"
            keyboardType="number-pad"
            placeholderTextColor={"#868686"}
            maxLength={4}
            value={otp}
            onChangeText={(text) => {
              setOtp(text.replace(/\D/g, ''));
              setError('');
            }}
          />
        </View>
      </View>

      <TouchableOpacity
        style={styles.button}
        onPress={handleSubmitOTP}
        disabled={loading}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={['#0A1A3A', '#1B4F72', '#5BB8D4']}
          style={styles.buttonGradient}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.buttonText}>Verify OTP</Text>
          )}
        </LinearGradient>
      </TouchableOpacity>

      <View style={styles.resendRow}>
        <TouchableOpacity onPress={handleResendOTP} disabled={loading}>
          <Text style={styles.resendText}>Resend OTP</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  const renderSuccessStage = () => (
    <>
      <View style={styles.iconCircle}>
        <MaterialCommunityIcons name="check-circle-outline" size={60} color="#2E7D50" />
      </View>
      <Text style={styles.successHeading}>OTP Verified!</Text>
      <Text style={styles.successSub}>
        Your identity has been verified successfully. You can now proceed to reset your password.
      </Text>
      <TouchableOpacity
        style={styles.button}
        onPress={goToResetPassword}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={['#0D1B4B', '#1A3A8F']}
          style={styles.buttonGradient}
        >
          <Text style={styles.buttonText}>Reset Password</Text>
        </LinearGradient>
      </TouchableOpacity>
    </>
  );

  const renderStudentStage = () => (
    <>
      <View style={styles.iconCircle}>
        <MaterialCommunityIcons name="lock-outline" size={60} color="#C99A10" />
      </View>
      <Text style={styles.successHeading}>Student Account Detected</Text>
      <Text style={styles.successSub}>
        Student passwords cannot be reset via email. Your password is automatically generated using this format:
      </Text>
      <View style={styles.infoBox}>
        <Text style={styles.infoBoxTitle}>ABC@YYYY</Text>
        <Text style={styles.infoBoxText}>
          First 3 letters of your full name (uppercase) + @ + your birth year
        </Text>
        <Text style={styles.infoBoxText}>e.g. Daniel Sheets born 2001 → <Text style={styles.bold}>DAN@2001</Text></Text>
        <Text style={styles.infoBoxText}>e.g. Om Swami born 2004 → <Text style={styles.bold}>OMS@2004</Text></Text>
      </View>
      <Text style={styles.successSub}>
        If you still can't log in, please contact your school administrator.
      </Text>
      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.goBack()}
        activeOpacity={0.8}
      >
        <LinearGradient
          colors={['#0D1B4B', '#1A3A8F']}
          style={styles.buttonGradient}
        >
          <Text style={styles.buttonText}>Back to Sign In</Text>
        </LinearGradient>
      </TouchableOpacity>
    </>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Image
          source={require('../../../assets/background1.png')} // adjust path
          style={styles.background}
        />
        <LinearGradient
          colors={['rgba(10,26,58,0.92)', 'rgba(10,26,58,0.95)']}
          style={styles.overlay}
        />

        <View style={styles.content}>
          {/* Branding */}
          <View style={styles.branding}>
            <View style={styles.logoWrapper}>
              <Image
                source={require('../../../assets/logo.png')} // adjust path
                style={styles.logo}
              />
            </View>
            <Text style={styles.schoolName}>St. Francis</Text>
            <Text style={styles.schoolName}>de Sales</Text>
            <Text style={styles.location}>Sadar, Nagpur — 01</Text>
          </View>

          {/* Card */}
          <View style={styles.card}>
            {stage === 'email' && renderEmailStage()}
            {stage === 'otp' && renderOtpStage()}
            {stage === 'success' && renderSuccessStage()}
            {stage === 'student' && renderStudentStage()}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ── Styles (same as before) ──
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f7fb',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  background: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  branding: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logoWrapper: {
    borderWidth: 3,
    borderColor: '#F5D800',
    borderRadius: 80,
    padding: 5,
    marginBottom: 10,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  schoolName: {
    color: '#fff',
    fontSize: 26,
    fontWeight: 'bold',
  },
  location: {
    color: 'rgba(255,255,255,0.6)',
    marginTop: 5,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
  },
  heading: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0D1B4B',
    marginBottom: 4,
  },
  subHeading: {
    color: '#5A7A96',
    fontSize: 14,
    marginBottom: 20,
    lineHeight: 20,
  },
  emailHighlight: {
    color: '#0D1B4B',
    fontWeight: '700',
  },
  errorText: {
    color: '#d32f2f',
    backgroundColor: '#FFE4E4',
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
    fontSize: 13,
  },
  successText: {
    color: '#2E7D50',
    backgroundColor: '#E8F5E9',
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
    fontSize: 13,
  },
  inputWrapper: {
    marginBottom: 18,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 8,
    fontSize: 16,
  },
  otpInput: {
    letterSpacing: 6,
    fontWeight: '700',
    textAlign: 'center',
    fontSize: 20,
  },
  button: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 8,
  },
  buttonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  backLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  backLinkText: {
    color: '#5A7A96',
    fontWeight: '600',
    marginLeft: 6,
    fontSize: 14,
  },
  resendRow: {
    alignItems: 'center',
    marginTop: 12,
  },
  resendText: {
    color: '#C99A10',
    fontWeight: '600',
    fontSize: 14,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(46,125,80,0.1)',
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  successHeading: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0D1B4B',
    textAlign: 'center',
    marginBottom: 6,
  },
  successSub: {
    color: '#5A7A96',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  infoBox: {
    backgroundColor: '#F0F4FF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#C5D3F0',
    marginBottom: 16,
  },
  infoBoxTitle: {
    fontFamily: 'monospace',
    fontSize: 20,
    fontWeight: '800',
    color: '#0D1B4B',
    textAlign: 'center',
    letterSpacing: 2,
    marginBottom: 6,
  },
  infoBoxText: {
    color: '#5A7A96',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
  },
  bold: {
    fontWeight: '700',
    color: '#0D1B4B',
  },
});