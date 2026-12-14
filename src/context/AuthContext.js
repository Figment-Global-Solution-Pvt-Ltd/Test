

// // context/AuthContext.js
// import React, { createContext, useState, useEffect } from "react";
// import { Platform } from "react-native";
// import * as SecureStore from "expo-secure-store";

// // ─── Storage fallback ────────────────────────────────────
// let AsyncStorage;
// try {
//   AsyncStorage = require('@react-native-async-storage/async-storage').default;
// } catch (error) {
//   console.warn('AsyncStorage not available:', error);
//   const memoryStorage = {};
//   AsyncStorage = {
//     getItem: async (key) => memoryStorage[key] || null,
//     setItem: async (key, value) => { memoryStorage[key] = value; },
//     removeItem: async (key) => { delete memoryStorage[key]; },
//   };
// }

// const MPIN_KEY = 'user_mpin';

// export const AuthContext = createContext();

// export default function AuthProvider({ children }) {
//   const [isLoggedIn, setIsLoggedIn] = useState(false);
//   const [userData, setUserData] = useState(null);
//   const [isLoading, setIsLoading] = useState(true);
//   const [hasMPIN, setHasMPIN] = useState(false);
//   const [mpinVerified, setMpinVerified] = useState(false);

//   // ─── Check login & MPIN status on mount ──────────────
//   useEffect(() => {
//     checkLoginStatus();
//   }, []);

//   const checkLoginStatus = async () => {
//     try {
//       let token = null;
//       let storedUserData = null;
//       try {
//         token = await AsyncStorage.getItem('userToken');
//         storedUserData = await AsyncStorage.getItem('userData');
//       } catch (storageError) {
//         console.warn('Storage access error:', storageError.message);
//       }
      
//       // Check MPIN existence (regardless of login)
//       const mpinExists = await checkMPINExists();
//       setHasMPIN(mpinExists);
      
//       if (token && storedUserData) {
//         const parsedUserData = JSON.parse(storedUserData);
//         setUserData(parsedUserData);
//         setIsLoggedIn(true);
//         // If MPIN exists, user needs to verify; if not, auto-verified
//         setMpinVerified(!mpinExists);
//       } else {
//         setIsLoggedIn(false);
//         // MPIN exists but user is not logged in, so mpinVerified doesn't matter
//         setMpinVerified(false);
//       }
//     } catch (error) {
//       console.error('Error checking login status:', error);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // ─── Login ──────────────────────────────────────────────
//   const login = async (data) => {
//     try {
//       const token = data.token || `token_${data.user_id}_${Date.now()}`;
//       setUserData(data);
//       setIsLoggedIn(true);
//       try {
//         await AsyncStorage.setItem('userToken', token);
//         await AsyncStorage.setItem('userData', JSON.stringify(data));
//       } catch (storageError) {
//         console.warn('Could not save to storage:', storageError.message);
//       }
//       const mpinExists = await checkMPINExists();
//       setHasMPIN(mpinExists);
//       setMpinVerified(!mpinExists);
//       return true;
//     } catch (error) {
//       console.error('Error during login:', error);
//       return false;
//     }
//   };

//   // ─── Logout ──────────────────────────────────────────────
//   const logout = async () => {
//     try {
//       setUserData(null);
//       setIsLoggedIn(false);
//       setMpinVerified(false);
//       // Do NOT clear MPIN here – it's device-specific, persist across logins
//       try {
//         await AsyncStorage.removeItem('userToken');
//         await AsyncStorage.removeItem('userData');
//         // MPIN is NOT cleared on logout
//       } catch (storageError) {
//         console.warn('Could not clear storage:', storageError.message);
//       }
//     } catch (error) {
//       console.error('Error logging out:', error);
//       setUserData(null);
//       setIsLoggedIn(false);
//       setMpinVerified(false);
//     }
//   };

//   // ─── Update user data ───────────────────────────────────
//   const updateUserData = async (newData) => {
//     try {
//       const updatedData = { ...userData, ...newData };
//       setUserData(updatedData);
//       try {
//         await AsyncStorage.setItem('userData', JSON.stringify(updatedData));
//       } catch (storageError) {
//         console.warn('Could not update storage:', storageError.message);
//       }
//     } catch (error) {
//       console.error('Error updating user data:', error);
//     }
//   };

//   // ─── Get token ──────────────────────────────────────────
//   const getToken = async () => {
//     try {
//       return await AsyncStorage.getItem('userToken');
//     } catch (error) {
//       console.error('Error getting token:', error);
//       return null;
//     }
//   };

//   // ─── MPIN Functions ──────────────────────────────────────
//   const setMPIN = async (pin) => {
//     try {
//       await SecureStore.setItemAsync(MPIN_KEY, pin);
//       setHasMPIN(true);
//       setMpinVerified(true);
//       return true;
//     } catch (error) {
//       console.error('Error setting MPIN:', error);
//       return false;
//     }
//   };

//   const verifyMPIN = async (pin) => {
//     try {
//       const stored = await SecureStore.getItemAsync(MPIN_KEY);
//       const valid = stored === pin;
//       if (valid) setMpinVerified(true);
//       return valid;
//     } catch (error) {
//       console.error('Error verifying MPIN:', error);
//       return false;
//     }
//   };

//   const clearMPIN = async () => {
//     try {
//       await SecureStore.deleteItemAsync(MPIN_KEY);
//       setHasMPIN(false);
//       setMpinVerified(false);
//       return true;
//     } catch (error) {
//       console.error('Error clearing MPIN:', error);
//       return false;
//     }
//   };

//   const checkMPINExists = async () => {
//     try {
//       const stored = await SecureStore.getItemAsync(MPIN_KEY);
//       return stored !== null;
//     } catch (error) {
//       return false;
//     }
//   };

//   // Skip MPIN (user skipped setting it)
//   const skipMPIN = async () => {
//     setMpinVerified(true);
//     return true;
//   };

//   return (
//     <AuthContext.Provider
//       value={{
//         isLoggedIn,
//         setIsLoggedIn,
//         userData,
//         isLoading,
//         hasMPIN,
//         mpinVerified,
//         login,
//         logout,
//         updateUserData,
//         getToken,
//         setMPIN,
//         verifyMPIN,
//         clearMPIN,
//         checkMPINExists,
//         skipMPIN,
//       }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// }

// =========================/new Test updated code /======



// context/AuthContext.js
import React, { createContext, useState, useEffect } from "react";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

// ─── Storage fallback ────────────────────────────────────
let AsyncStorage;
try {
  AsyncStorage = require('@react-native-async-storage/async-storage').default;
} catch (error) {
  console.warn('AsyncStorage not available:', error);
  const memoryStorage = {};
  AsyncStorage = {
    getItem: async (key) => memoryStorage[key] || null,
    setItem: async (key, value) => { memoryStorage[key] = value; },
    removeItem: async (key) => { delete memoryStorage[key]; },
  };
}

const MPIN_KEY = 'user_mpin';

export const AuthContext = createContext();

export default function AuthProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userData, setUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasMPIN, setHasMPIN] = useState(false);
  const [mpinVerified, setMpinVerified] = useState(false);

  // ─── Check login & MPIN status on mount ──────────────
  useEffect(() => {
    checkLoginStatus();
  }, []);

  const checkLoginStatus = async () => {
    try {
      let token = null;
      let storedUserData = null;
      try {
        token = await AsyncStorage.getItem('userToken');
        storedUserData = await AsyncStorage.getItem('userData');
      } catch (storageError) {
        console.warn('Storage access error:', storageError.message);
      }

      // Check MPIN existence (regardless of login)
      const mpinExists = await checkMPINExists();
      setHasMPIN(mpinExists);

      if (token && storedUserData) {
        const parsedUserData = JSON.parse(storedUserData);
        setUserData(parsedUserData);
        setIsLoggedIn(true);
        // If MPIN exists, user needs to verify; if not, auto-verified
        setMpinVerified(!mpinExists);
      } else {
        setIsLoggedIn(false);
        // MPIN exists but user is not logged in, so mpinVerified doesn't matter
        setMpinVerified(false);
      }
    } catch (error) {
      console.error('Error checking login status:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Login ──────────────────────────────────────────────
  const login = async (data) => {
    try {
      const token = data.token || `token_${data.user_id}_${Date.now()}`;
      setUserData(data);
      setIsLoggedIn(true);
      try {
        await AsyncStorage.setItem('userToken', token);
        await AsyncStorage.setItem('userData', JSON.stringify(data));
      } catch (storageError) {
        console.warn('Could not save to storage:', storageError.message);
      }
      const mpinExists = await checkMPINExists();
      setHasMPIN(mpinExists);
      setMpinVerified(!mpinExists);
      return true;
    } catch (error) {
      console.error('Error during login:', error);
      return false;
    }
  };

  // ─── Logout ──────────────────────────────────────────────
  const logout = async () => {
    try {
      setUserData(null);
      setIsLoggedIn(false);
      setMpinVerified(false);
      // Do NOT clear MPIN here – it's device-specific, persist across logins
      try {
        await AsyncStorage.removeItem('userToken');
        await AsyncStorage.removeItem('userData');
        // MPIN is NOT cleared on logout
      } catch (storageError) {
        console.warn('Could not clear storage:', storageError.message);
      }
    } catch (error) {
      console.error('Error logging out:', error);
      setUserData(null);
      setIsLoggedIn(false);
      setMpinVerified(false);
    }
  };

  // ─── Update user data ───────────────────────────────────
  const updateUserData = async (newData) => {
    try {
      const updatedData = { ...userData, ...newData };
      setUserData(updatedData);
      try {
        await AsyncStorage.setItem('userData', JSON.stringify(updatedData));
      } catch (storageError) {
        console.warn('Could not update storage:', storageError.message);
      }
    } catch (error) {
      console.error('Error updating user data:', error);
    }
  };

  // ─── Get token ──────────────────────────────────────────
  const getToken = async () => {
    try {
      return await AsyncStorage.getItem('userToken');
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  };

  // ─── MPIN Functions ──────────────────────────────────────
  const setMPIN = async (pin) => {
    try {
      if (Platform.OS === "web") {
        await AsyncStorage.setItem(MPIN_KEY, pin);
      } else {
        await SecureStore.setItemAsync(MPIN_KEY, pin);
      }
      setHasMPIN(true);
      setMpinVerified(true);
      return true;
    } catch (error) {
      console.error('Error setting MPIN:', error);
      return false;
    }
  };

  const verifyMPIN = async (pin) => {
    try {
      const stored = Platform.OS === "web"
        ? await AsyncStorage.getItem(MPIN_KEY)
        : await SecureStore.getItemAsync(MPIN_KEY);
      const valid = stored === pin;
      if (valid) setMpinVerified(true);
      return valid;
    } catch (error) {
      console.error('Error verifying MPIN:', error);
      return false;
    }
  };

  const clearMPIN = async () => {
    try {
      if (Platform.OS === "web") {
        await AsyncStorage.removeItem(MPIN_KEY);
      } else {
        await SecureStore.deleteItemAsync(MPIN_KEY);
      }
      setHasMPIN(false);
      setMpinVerified(false);
      return true;
    } catch (error) {
      console.error('Error clearing MPIN:', error);
      return false;
    }
  };

  const checkMPINExists = async () => {
    try {
      const stored = Platform.OS === "web"
        ? await AsyncStorage.getItem(MPIN_KEY)
        : await SecureStore.getItemAsync(MPIN_KEY);
      return stored !== null;
    } catch (error) {
      return false;
    }
  };

  // Skip MPIN (user skipped setting it)
  const skipMPIN = async () => {
    setMpinVerified(true);
    return true;
  };

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        setIsLoggedIn,
        userData,
        isLoading,
        hasMPIN,
        mpinVerified,
        login,
        logout,
        updateUserData,
        getToken,
        setMPIN,
        verifyMPIN,
        clearMPIN,
        checkMPINExists,
        skipMPIN,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}


