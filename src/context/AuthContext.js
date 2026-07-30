// context/AuthContext.js
import React, {
  createContext,
  useState,
  useEffect,
} from "react";
import { Platform } from "react-native";

// Dynamically import AsyncStorage to handle potential errors
let AsyncStorage;
try {
  AsyncStorage = require('@react-native-async-storage/async-storage').default;
} catch (error) {
  console.warn('AsyncStorage not available:', error);
  // Fallback to in-memory storage
  const memoryStorage = {};
  AsyncStorage = {
    getItem: async (key) => memoryStorage[key] || null,
    setItem: async (key, value) => { memoryStorage[key] = value; },
    removeItem: async (key) => { delete memoryStorage[key]; },
  };
}

export const AuthContext = createContext();

export default function AuthProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userData, setUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check if user is already logged in when app starts
  useEffect(() => {
    checkLoginStatus();
  }, []);

  const checkLoginStatus = async () => {
    try {
      console.log('========================================');
      console.log('CHECKING LOGIN STATUS');
      console.log('========================================');
      console.log('Platform:', Platform.OS);
      
      let token = null;
      let storedUserData = null;
      
      try {
        token = await AsyncStorage.getItem('userToken');
        storedUserData = await AsyncStorage.getItem('userData');
      } catch (storageError) {
        console.warn('Storage access error:', storageError.message);
        // Continue without stored data
      }
      
      console.log('Stored token exists:', !!token);
      console.log('Stored user data exists:', !!storedUserData);
      
      if (token && storedUserData) {
        const parsedUserData = JSON.parse(storedUserData);
        console.log('User is logged in:', parsedUserData.username);
        setUserData(parsedUserData);
        setIsLoggedIn(true);
      } else {
        console.log('User is not logged in');
      }
    } catch (error) {
      console.error('Error checking login status:', error);
    } finally {
      console.log('========================================');
      setIsLoading(false);
    }
  };

  // Save user data to both state and storage
  const saveUserData = async (data) => {
    try {
      console.log('========================================');
      console.log('SAVING USER DATA');
      console.log('========================================');
      console.log('User data to save:', {
        userId: data.user_id,
        username: data.username,
        role: data.role,
        hasPermissions: !!data.permissions
      });
      
      // Create a token
      const token = data.token || `token_${data.user_id}_${Date.now()}`;
      
      // Save to state
      setUserData(data);
      setIsLoggedIn(true);
      
      // Save to storage (with error handling)
      try {
        await AsyncStorage.setItem('userToken', token);
        await AsyncStorage.setItem('userData', JSON.stringify(data));
        console.log('Data saved to storage successfully');
      } catch (storageError) {
        console.warn('Could not save to storage:', storageError.message);
        // Continue even if storage fails - user is still logged in state
      }
      
      console.log('User data saved successfully');
      console.log('========================================');
      
      return true;
    } catch (error) {
      console.error('Error saving user data:', error);
      console.log('========================================');
      return false;
    }
  };

  // Logout function
  const logout = async () => {
    try {
      console.log('========================================');
      console.log('LOGGING OUT');
      console.log('========================================');
      
      // Clear state first
      setUserData(null);
      setIsLoggedIn(false);
      
      // Try to clear storage
      try {
        await AsyncStorage.removeItem('userToken');
        await AsyncStorage.removeItem('userData');
        console.log('Storage cleared successfully');
      } catch (storageError) {
        console.warn('Could not clear storage:', storageError.message);
        // Continue with logout even if storage clear fails
      }
      
      console.log('Logout successful');
      console.log('========================================');
    } catch (error) {
      console.error('Error logging out:', error);
      console.log('========================================');
      // Still set logged out state even if there's an error
      setUserData(null);
      setIsLoggedIn(false);
    }
  };

  // Update user data
  const updateUserData = async (newData) => {
    try {
      console.log('========================================');
      console.log('UPDATING USER DATA');
      console.log('========================================');
      
      const updatedData = { ...userData, ...newData };
      setUserData(updatedData);
      
      try {
        await AsyncStorage.setItem('userData', JSON.stringify(updatedData));
      } catch (storageError) {
        console.warn('Could not update storage:', storageError.message);
      }
      
      console.log('User data updated successfully');
      console.log('========================================');
    } catch (error) {
      console.error('Error updating user data:', error);
      console.log('========================================');
    }
  };

  // Get token for API calls
  const getToken = async () => {
    try {
      return await AsyncStorage.getItem('userToken');
    } catch (error) {
      console.error('Error getting token:', error);
      return null;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        setIsLoggedIn,
        userData,
        setUserData: saveUserData,
        isLoading,
        logout,
        updateUserData,
        getToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}