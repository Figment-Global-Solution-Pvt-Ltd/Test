// import React, {
//   useContext,
// } from "react";

// import {
//   View,
//   Text,
//   TouchableOpacity,
//   StyleSheet,
// } from "react-native";

// import { AuthContext } from "../context/AuthContext";

// export default function LoginScreen() {
//   const { setIsLoggedIn } =
//     useContext(AuthContext);

  // const handleLogin = () => {
    
  //   // API WILL COME HERE LATER
    
  //   setIsLoggedIn(true);
  // };

//   return (
//     <View style={styles.container}>
      
//       <Text style={styles.title}>
//         ERP Login
//       </Text>

//       <TouchableOpacity
//         style={styles.button}
//         onPress={handleLogin}
//       >
//         <Text style={styles.buttonText}>
//           Login
//         </Text>
//       </TouchableOpacity>

//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     backgroundColor: "#fff",
//   },

//   title: {
//     fontSize: 32,
//     fontWeight: "700",
//     marginBottom: 30,
//   },

//   button: {
//     backgroundColor: "#071828",
//     paddingHorizontal: 40,
//     paddingVertical: 15,
//     borderRadius: 14,
//   },

//   buttonText: {
//     color: "#fff",
//     fontSize: 16,
//     fontWeight: "700",
//   },
// });


// import React, { useState,useContext } from "react";
// import {
//   View,
//   Text,
//   StyleSheet,
//   Image,
//   TextInput,
//   TouchableOpacity,
//   Dimensions,
//   ActivityIndicator,
// } from "react-native";
// import { LinearGradient } from "expo-linear-gradient";
// import Icon from "react-native-vector-icons/MaterialCommunityIcons";
// import { useNavigation } from "@react-navigation/native";
// import { AuthContext } from "../context/AuthContext";

// const { width } = Dimensions.get("window");

// export default function LoginScreen() {
//   const { setIsLoggedIn } =
//     useContext(AuthContext);
//   const navigation = useNavigation()
//   const [form, setForm] = useState({
//     usernameOrEmail: "",
//     password: "",
//   });
//   const [showPassword, setShowPassword] = useState(false);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   const handleChange = (key, value) => {
//     setForm({ ...form, [key]: value });
//     if (error) setError("");
//   };

//   // const handleLogin = async () => {
//   //   if (!form.usernameOrEmail || !form.password) return;

//   //   setLoading(true);
//   //   setError("");

//   //   setTimeout(() => {
//   //     setLoading(false);
//   //     setError("Login failed (demo)");
//   //   }, 1500);
//   // };
//   const handleLogin = () => {
    
//     // API WILL COME HERE LATER
    
//     setIsLoggedIn(true);
//   };
//   return (
//     <View style={styles.container}>
//       {/* Background */}
//       <Image
//         source={require("../../assets/background1.png")}
//         style={styles.background}
//       />

//       {/* Overlay */}
//       <LinearGradient
//         colors={["rgba(10,26,58,0.92)", "rgba(10,26,58,0.95)"]}
//         style={styles.overlay}
//       />

//       {/* Content */}
//       <View style={styles.content}>
//         {/* Branding */}
//         <View style={styles.branding}>
//           <View style={styles.logoWrapper}>
//             <Image
//               source={require("../../assets/logo.png")}
//               style={styles.logo}
//             />
//           </View>

//           <Text style={styles.schoolName}>St. Francis</Text>
//           <Text style={styles.schoolName}>de Sales</Text>

//           <Text style={styles.location}>Sadar, Nagpur — 01</Text>
//         </View>

//         {/* Card */}
//         <View style={styles.card}>
//           <Text style={styles.title}>Sign In</Text>
//           <Text style={styles.subtitle}>
//             Enter your ERP credentials to continue
//           </Text>

//           {error ? <Text style={styles.error}>{error}</Text> : null}

//           {/* Username */}
//           <View style={styles.inputContainer}>
//             <Icon name="account-outline" size={22} color="#5BB8D4" />
//             <TextInput
//               placeholder="Username or Email"
//               style={styles.input}
//               value={form.usernameOrEmail}
//               onChangeText={(text) =>
//                 handleChange("usernameOrEmail", text)
//               }
//             />
//           </View>

//           {/* Password */}
//           <View style={styles.inputContainer}>
//             <Icon name="lock-outline" size={22} color="#5BB8D4" />
//             <TextInput
//               placeholder="Password"
//               secureTextEntry={!showPassword}
//               style={styles.input}
//               value={form.password}
//               onChangeText={(text) =>
//                 handleChange("password", text)
//               }
//             />

//             <TouchableOpacity
//               onPress={() => setShowPassword(!showPassword)}
//             >
//               <Icon
//                 name={showPassword ? "eye-off" : "eye"}
//                 size={22}
//                 color="#888"
//               />
//             </TouchableOpacity>
//           </View>

//           {/* Forgot */}
//           <TouchableOpacity style={styles.forgot} onPress={()=>navigation.navigate("ForgotPassword")}>
//             <Text style={styles.forgotText}>Forgot Password?</Text>
//           </TouchableOpacity>

//           {/* Button */}
//           <TouchableOpacity
//             style={styles.button}
//             onPress={handleLogin}
//             disabled={loading}
//           >
//             <LinearGradient
//               colors={["#0A1A3A", "#1B4F72", "#5BB8D4"]}
//               style={styles.buttonGradient}
//             >
//               {loading ? (
//                 <ActivityIndicator color="#fff" />
//               ) : (
//                 <Text style={styles.buttonText}>Sign In</Text>
//               )}
//             </LinearGradient>
//           </TouchableOpacity>
//         </View>
//       </View>
//     </View>
//   );
// }


// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//   },
//   background: {
//     position: "absolute",
//     width: "100%",
//     height: "100%",
//   },
//   overlay: {
//     ...StyleSheet.absoluteFillObject,
//   },
//   content: {
//     flex: 1,
//     justifyContent: "center",
//     padding: 20,
//   },

//   branding: {
//     alignItems: "center",
//     marginBottom: 30,
//   },

//   logoWrapper: {
//     borderWidth: 3,
//     borderColor: "#F5D800",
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
//     color: "#fff",
//     fontSize: 26,
//     fontWeight: "bold",
//   },

//   location: {
//     color: "rgba(255,255,255,0.6)",
//     marginTop: 5,
//   },

//   card: {
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 20,
//   },

//   title: {
//     fontSize: 22,
//     fontWeight: "bold",
//     color: "#0A1A3A",
//   },

//   subtitle: {
//     color: "#5A7A96",
//     marginBottom: 15,
//   },

//   error: {
//     color: "red",
//     marginBottom: 10,
//   },

//   inputContainer: {
//     flexDirection: "row",
//     alignItems: "center",
//     borderWidth: 1,
//     borderColor: "#ddd",
//     borderRadius: 10,
//     paddingHorizontal: 10,
//     marginBottom: 15,
//   },

//   input: {
//     flex: 1,
//     padding: 10,
//   },

//   forgot: {
//     alignItems: "flex-end",
//     marginBottom: 20,
//   },

//   forgotText: {
//     color: "#0A1A3A",
//     fontWeight: "600",
//   },

//   button: {
//     borderRadius: 12,
//     overflow: "hidden",
//   },

//   buttonGradient: {
//     padding: 15,
//     alignItems: "center",
//   },

//   buttonText: {
//     color: "#fff",
//     fontWeight: "bold",
//     fontSize: 16,
//   },
// });

import React, { useState, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons , MaterialCommunityIcons} from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "@env"
const { width } = Dimensions.get("window");

console.log(API_URL)


// Configure base URL based on platform
const getBaseUrl = () => {
  if (Platform.OS === 'android') {
    // For Android emulator, use 10.0.2.2 to reach host machine's localhost
    return 'http://10.0.2.2:5001';
  } else if (Platform.OS === 'ios') {
    // For iOS simulator, localhost works fine
    return 'http://localhost:5001';
  } else {
    // For physical devices, use your Mac's IP address
    return 'http://192.168.1.100:5001'; // Replace with your actual Mac IP
  }
};

// const API_BASE_URL = getBaseUrl();
const API_BASE_URL = "http://10.254.24.169:5001"

export default function LoginScreen() {
  const { setIsLoggedIn, setUserData } = useContext(AuthContext);
  const navigation = useNavigation();
  const [form, setForm] = useState({
    usernameOrEmail: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({
    usernameOrEmail: "",
    password: "",
  });

  const handleChange = (key, value) => {
    setForm({ ...form, [key]: value });
    if (error) setError("");
    // Clear field-specific error when user starts typing
    if (fieldErrors[key]) {
      setFieldErrors({ ...fieldErrors, [key]: "" });
    }
  };

  const validateFields = () => {
    const errors = {
      usernameOrEmail: "",
      password: "",
    };
    let isValid = true;

    // Username/Email validation
    if (!form.usernameOrEmail.trim()) {
      errors.usernameOrEmail = "Username or email is required";
      isValid = false;
    } else if (form.usernameOrEmail.trim().length < 3) {
      errors.usernameOrEmail = "Username must be at least 3 characters";
      isValid = false;
    }

    // Password validation
    if (!form.password.trim()) {
      errors.password = "Password is required";
      isValid = false;
    } else if (form.password.length < 3) {
      errors.password = "Password must be at least 3 characters";
      isValid = false;
    }

    setFieldErrors(errors);
    return isValid;
  };

  // const handleLogin = async () => {
  //   console.log('========================================');
  //   console.log('LOGIN ATTEMPT STARTED');
  //   console.log('========================================');
    
  //   // Validate fields first
  //   const isValid = validateFields();
  //   console.log('Form validation result:', isValid);
  //   console.log('Form data:', { ...form, password: '***' });
    
  //   if (!isValid) {
  //     console.log('Validation failed:', fieldErrors);
  //     return;
  //   }

  //   setLoading(true);
  //   setError("");

  //   const loginUrl = `${API_BASE_URL}/api/auth/login`;
  //   const requestBody = {
  //     usernameOrEmail: form.usernameOrEmail.trim(),
  //     password: form.password,
  //   };

  //   console.log('----------------------------------------');
  //   console.log('API REQUEST DETAILS:');
  //   console.log('URL:', loginUrl);
  //   console.log('Method: POST');
  //   console.log('Headers:', {
  //     'Content-Type': 'application/json',
  //   });
  //   console.log('Request Body:', { ...requestBody, password: '***' });
  //   console.log('Platform:', Platform.OS);
  //   console.log('Base URL:', API_BASE_URL);
  //   console.log('----------------------------------------');

  //   try {
  //     console.log('Sending fetch request...');
      
  //     const response = await fetch(loginUrl, {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //         "Accept": "application/json",
  //       },
  //       body: JSON.stringify(requestBody),
  //     });

  //     console.log('----------------------------------------');
  //     console.log('RESPONSE RECEIVED:');
  //     console.log('Status:', response.status);
  //     console.log('Status Text:', response.statusText);
  //     console.log('Headers:', JSON.stringify([...response.headers.entries()]));
  //     console.log('----------------------------------------');

  //     const data = await response.json();
  //     console.log('Response Data:', JSON.stringify(data, null, 2));
  //     console.log('========================================');

  //     if (response.ok) {
  //       console.log('LOGIN SUCCESSFUL');
  //       console.log('User details:', {
  //         userId: data.user?.user_id,
  //         username: data.user?.username,
  //         role: data.user?.role,
  //         permissions: data.user?.permissions
  //       });
        
  //       // Check permissions
  //       if (data.user && data.user.permissions && data.user.permissions.can_view) {
  //         console.log('User has view permission - proceeding with login');
  //         console.log('Saving user data to context...');
          
  //         setUserData(data.user);
  //         setIsLoggedIn(true);
          
  //         console.log('Login flow completed successfully');
  //         Alert.alert("Success", "Login successful", [
  //           { text: "OK" }
  //         ]);
  //       } else {
  //         console.warn('PERMISSION DENIED: User lacks view permission');
  //         setError("You don't have permission to access this application");
  //       }
  //     } else {
  //       console.error('LOGIN FAILED');
  //       console.error('Error Status:', response.status);
  //       console.error('Error Message:', data.message || 'No message');
        
  //       // Handle different error status codes
  //       switch (response.status) {
  //         case 400:
  //           console.error('Bad Request - Check request format');
  //           setError(data.message || "Invalid request format");
  //           break;
  //         case 401:
  //           console.error('Unauthorized - Invalid credentials');
  //           setError("Invalid username/email or password");
  //           break;
  //         case 403:
  //           console.error('Forbidden - Access denied');
  //           setError("Access denied. Please contact administrator");
  //           break;
  //         case 404:
  //           console.error('Not Found - User or endpoint not found');
  //           setError("User not found. Please check your credentials");
  //           break;
  //         case 500:
  //           console.error('Internal Server Error');
  //           setError("Server error. Please try again later");
  //           break;
  //         default:
  //           console.error('Unknown error:', response.status);
  //           setError(data.message || "Login failed. Please try again");
  //       }
  //     }
  //   } catch (err) {
  //     console.error('========================================');
  //     console.error('NETWORK OR PARSE ERROR:');
  //     console.error('Error Type:', err.constructor.name);
  //     console.error('Error Message:', err.message);
  //     console.error('Error Stack:', err.stack);
  //     console.error('========================================');
      
  //     // Detailed error handling
  //     if (err.message === "Network request failed") {
  //       console.error('NETWORK ERROR - Possible causes:');
  //       console.error('1. Backend server not running on port 5001');
  //       console.error('2. Wrong IP address for Android emulator');
  //       console.error('3. Firewall blocking the connection');
  //       console.error('4. Backend not listening on 0.0.0.0');
  //       console.error(`Current base URL: ${API_BASE_URL}`);
        
  //       setError(`Cannot connect to server at ${API_BASE_URL}\n\nPlease ensure:\n• Backend is running on port 5001\n• Using correct IP address`);
  //     } else if (err.message.includes("JSON Parse")) {
  //       console.error('PARSE ERROR - Invalid JSON response');
  //       setError("Received invalid response from server");
  //     } else {
  //       console.error('UNEXPECTED ERROR');
  //       setError("Something went wrong. Please try again later");
  //     }
  //   } finally {
  //     console.log('========================================');
  //     console.log('LOGIN ATTEMPT FINISHED');
  //     console.log('========================================');
  //     setLoading(false);
  //   }
  // };



  // Test server connection
  
  
  // In LoginScreen.js, update the handleLogin function
const handleLogin = async () => {
    console.log('========================================');
    console.log('LOGIN ATTEMPT STARTED');
    console.log('========================================');
    
    // Validate fields first
    const isValid = validateFields();
    console.log('Form validation result:', isValid);
    console.log('Form data:', { ...form, password: '***' });
    
    if (!isValid) {
      console.log('Validation failed:', fieldErrors);
      return;
    }

    setLoading(true);
    setError("");

    const loginUrl = `${API_URL}/auth/login`;
    const requestBody = {
      usernameOrEmail: form.usernameOrEmail.trim(),
      password: form.password,
    };

    console.log('----------------------------------------');
    console.log('API REQUEST DETAILS:');
    console.log('URL:', loginUrl);
    console.log('Method: POST');
    console.log('Headers:', {
      'Content-Type': 'application/json',
    });
    console.log('Request Body:', { ...requestBody, password: '***' });
    console.log('Platform:', Platform.OS);
    console.log('Base URL:', API_BASE_URL);
    console.log('----------------------------------------');

    try {
      console.log('Sending fetch request...');
      
      const response = await fetch(loginUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      console.log('----------------------------------------');
      console.log('RESPONSE RECEIVED:');
      console.log('Status:', response.status);
      console.log('Status Text:', response.statusText);
      
      // Extract token from Set-Cookie header
      const setCookieHeader = response.headers.get('set-cookie');
      console.log('Set-Cookie Header:', setCookieHeader);
      
      // Parse token from cookie if it exists
      let token = null;
      if (setCookieHeader) {
        const tokenMatch = setCookieHeader.match(/token=([^;]+)/);
        if (tokenMatch) {
          token = tokenMatch[1];
          console.log('Token extracted:', token.substring(0, 20) + '...');
        }
      }
      
      console.log('----------------------------------------');

      const data = await response.json();
      console.log('Response Data:', JSON.stringify(data, null, 2));
      console.log('========================================');

      if (response.ok) {
        console.log('LOGIN SUCCESSFUL');
        console.log('User details:', {
          userId: data.user?.user_id,
          username: data.user?.username,
          role: data.user?.role,
          permissions: data.user?.permissions
        });
        
        // Check permissions
        if (data.user && data.user.permissions && data.user.permissions.can_view) {
          console.log('User has view permission - proceeding with login');
          console.log('Calling setUserData function...');
          
          // Add token to user data if available
          const userDataWithToken = {
            ...data.user,
            token: token,
            loginTime: new Date().toISOString(),
          };
          
          console.log('User data to save:', {
            userId: userDataWithToken.user_id,
            username: userDataWithToken.username,
            hasToken: !!userDataWithToken.token,
          });
          
          // Save user data
          setUserData(userDataWithToken);
          
          console.log('Login flow completed successfully');
          console.log('========================================');
          
          // Show success alert
          Alert.alert(
            "Success", 
            "Login successful", 
            [
              { 
                text: "OK",
                onPress: () => console.log('Alert OK pressed')
              }
            ]
          );
        } else {
          console.warn('PERMISSION DENIED: User lacks view permission');
          setError("You don't have permission to access this application");
          console.log('========================================');
        }
      } else {
        console.error('LOGIN FAILED');
        console.error('Error Status:', response.status);
        console.error('Error Message:', data.message || 'No message');
        console.log('========================================');
        
        // Handle different error status codes
        switch (response.status) {
          case 400:
            setError(data.message || "Invalid request format");
            break;
          case 401:
            setError("Invalid username/email or password");
            break;
          case 403:
            setError("Access denied. Please contact administrator");
            break;
          case 404:
            setError("User not found. Please check your credentials");
            break;
          case 429:
            setError("Too many attempts. Please try again later");
            break;
          case 500:
            setError("Server error. Please try again later");
            break;
          default:
            setError(data.message || "Login failed. Please try again");
        }
      }
    } catch (err) {
      console.error('========================================');
      console.error('ERROR OCCURRED:');
      console.error('Error Type:', err.constructor.name);
      console.error('Error Message:', err.message);
      
      // Check if setUserData is the issue
      if (err.message.includes('setUserData')) {
        console.error('setUserData function issue detected');
        console.error('Check AuthContext provider');
      }
      
      console.error('========================================');
      
      setError("An error occurred. Please try again.");
    } finally {
      console.log('LOGIN ATTEMPT FINISHED');
      console.log('========================================');
      setLoading(false);
    }
  };
  
  const testServerConnection = async () => {
    console.log('========================================');
    console.log('TESTING SERVER CONNECTION');
    console.log('========================================');
    console.log('Testing URL:', `${API_URL}/auth/login`);
    
    try {
      const testResponse = await fetch(`${API_URL}/auth/login`, {
        method: 'HEAD',
      });
      console.log('Server is reachable!');
      console.log('Response status:', testResponse.status);
    } catch (err) {
      console.error('Server is NOT reachable:', err.message);
      console.error('Current base URL:', API_URL);
    }
    console.log('========================================');
  };

  // Test connection when component mounts
  React.useEffect(() => {
    testServerConnection();
  }, []);

  return (
    <View style={styles.container}>
      {/* Background */}
      <Image
        source={require("../../../assets/background1.png")}
        style={styles.background}
      />

      {/* Overlay */}
      <LinearGradient
        colors={["rgba(10,26,58,0.92)", "rgba(10,26,58,0.95)"]}
        style={styles.overlay}
      />

      {/* Content */}
      <View style={styles.content}>
        {/* Branding */}
        <View style={styles.branding}>
          <View style={styles.logoWrapper}>
            <Image
              source={require("../../../assets/logo.png")}
              style={styles.logo}
            />
          </View>

          <Text style={styles.schoolName}>St. Francis</Text>
          <Text style={styles.schoolName}>de Sales</Text>

          <Text style={styles.location}>Sadar, Nagpur — 01</Text>
          
          {/* Debug info */}
          <Text style={styles.debugText}>API: {API_URL}</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Text style={styles.title}>Sign In</Text>
          <Text style={styles.subtitle}>
            Enter your ERP credentials to continue
          </Text>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          {/* Username */}
          <View style={styles.inputWrapper}>
            <View style={[
              styles.inputContainer,
              fieldErrors.usernameOrEmail ? styles.inputError : null
            ]}>
              <MaterialCommunityIcons name="account-outline" size={22} color="#5BB8D4" />
              <TextInput
                placeholder="Username or Email"
                style={styles.input}
                value={form.usernameOrEmail}
                placeholderTextColor={"#868686"}
                onChangeText={(text) =>
                  handleChange("usernameOrEmail", text)
                }
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
            {fieldErrors.usernameOrEmail ? (
              <Text style={styles.fieldError}>{fieldErrors.usernameOrEmail}</Text>
            ) : null}
          </View>

          {/* Password */}
          <View style={styles.inputWrapper}>
            <View style={[
              styles.inputContainer,
              fieldErrors.password ? styles.inputError : null
            ]}>
              <MaterialCommunityIcons name="lock-outline" size={22} color="#5BB8D4" />
              <TextInput
                placeholder="Password"
                secureTextEntry={!showPassword}
                style={styles.input}
                placeholderTextColor={"#868686"}
                value={form.password}
                onChangeText={(text) =>
                  handleChange("password", text)
                }
              />

              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
              >
                <MaterialCommunityIcons
                  name={showPassword ? "eye-off" : "eye"}
                  size={22}
                  color="#888"
                />
              </TouchableOpacity>
            </View>
            {fieldErrors.password ? (
              <Text style={styles.fieldError}>{fieldErrors.password}</Text>
            ) : null}
          </View>

          {/* Forgot */}
          <TouchableOpacity style={styles.forgot} onPress={() => navigation.navigate("ForgotPassword")}>
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>

          {/* Button */}
          <TouchableOpacity
            style={styles.button}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={["#0A1A3A", "#1B4F72", "#5BB8D4"]}
              style={styles.buttonGradient}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.buttonText}>Sign In</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    position: "absolute",
    width: "100%",
    height: "100%",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
  },

  branding: {
    alignItems: "center",
    marginBottom: 30,
  },

  logoWrapper: {
    borderWidth: 3,
    borderColor: "#F5D800",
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
    color: "#fff",
    fontSize: 26,
    fontWeight: "bold",
  },

  location: {
    color: "rgba(255,255,255,0.6)",
    marginTop: 5,
  },

  debugText: {
    color: "rgba(255,255,255,0.4)",
    fontSize: 10,
    marginTop: 5,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
  },

  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#0A1A3A",
  },

  subtitle: {
    color: "#5A7A96",
    marginBottom: 15,
  },

  error: {
    color: "red",
    marginBottom: 10,
    textAlign: "center",
    backgroundColor: "#FFE4E4",
    padding: 10,
    borderRadius: 5,
    fontSize: 12,
  },

  inputWrapper: {
    marginBottom: 15,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 10,
  },

  inputError: {
    borderColor: "red",
    borderWidth: 1,
  },

  input: {
    flex: 1,
    padding: 10,
    color:"#000"
  },

  fieldError: {
    color: "red",
    fontSize: 12,
    marginTop: 5,
    marginLeft: 5,
  },

  forgot: {
    alignItems: "flex-end",
    marginBottom: 20,
  },

  forgotText: {
    color: "#0A1A3A",
    fontWeight: "600",
  },

  button: {
    borderRadius: 12,
    overflow: "hidden",
  },

  buttonGradient: {
    padding: 15,
    alignItems: "center",
  },

  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});