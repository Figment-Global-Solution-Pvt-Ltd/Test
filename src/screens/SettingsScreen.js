import React, { useState, useRef, useEffect } from 'react';
import {
View,
Text,
TouchableOpacity,
StyleSheet,
Modal,
TextInput,
TouchableWithoutFeedback,
Alert,
AppState,
} from 'react-native';
import {API_URL} from "@env"
 
export default function SettingsScreen() {
// State for the popup
const [modalVisible, setModalVisible] = useState(false);
const [otp, setOtp] = useState('');
 
// Tap counter and timer ref
const [tapCount, setTapCount] = useState(0);
const timerRef = useRef(null);
 
// Secret table visibility
const [showSecretTable, setShowSecretTable] = useState(false);
const secretTimerRef = useRef(null);
 
// Handle tap on the top area
const handleTopAreaPress = () => {
if (showSecretTable) return; // Prevent tapping while table is visible
 
// Increment count
const newCount = tapCount + 1;
setTapCount(newCount);
 
// If we reached 6 taps, show popup and reset count
if (newCount === 6) {
clearTimeout(timerRef.current);
setTapCount(0);
setModalVisible(true);
setOtp('');
return;
}
 
// Reset timer: if user doesn't tap within 3 seconds, reset count
clearTimeout(timerRef.current);
timerRef.current = setTimeout(() => {
setTapCount(0);
}, 3000);
};
 
// Handle OTP verification
const handleVerify = () => {
if (otp.trim().length > 0) {
setModalVisible(false);
setOtp('');
setShowSecretTable(true);
 
// Set timer to hide table after 10 seconds
secretTimerRef.current = setTimeout(() => {
handleCloseSecretTable();
}, 10000);
} else {
Alert.alert('Error', 'Please enter the OTP.');
}
};
 
// Close secret table handler
const handleCloseSecretTable = () => {
setShowSecretTable(false);
clearTimeout(secretTimerRef.current);
};
 
// Reset everything when modal is cancelled
const handleCancel = () => {
setModalVisible(false);
setOtp('');
setTapCount(0);
clearTimeout(timerRef.current);
};
 
// Handle app state changes (background/foreground)
useEffect(() => {
const handleAppStateChange = (nextAppState) => {
if (
nextAppState === 'background' ||
nextAppState === 'inactive' ||
nextAppState === 'active'
) {
// Any state change that indicates switching/resuming
if (showSecretTable) {
handleCloseSecretTable();
}
}
};
 
const subscription = AppState.addEventListener('change', handleAppStateChange);
 
return () => {
subscription.remove();
};
}, [showSecretTable]);
 
// Cleanup on component unmount
useEffect(() => {
return () => {
clearTimeout(timerRef.current);
clearTimeout(secretTimerRef.current);
};
}, []);
 
// Sample data for the secret table
const secretData = {
totalTurnover: '$1,245,890.00',
moneyCollected: '$892,450.00',
moneyRemaining: '$353,440.00',
};
 
return (
<View style={styles.container}>
{/* Top area: tap-sensitive zone */}
{!showSecretTable && (
<TouchableOpacity
style={styles.topArea}
onPress={handleTopAreaPress}
activeOpacity={0.8}
>
<Text style={styles.topText}>
Tap here 6 times to unlock secret (you tapped {tapCount} times)
</Text>
</TouchableOpacity>
)}
 
{/* Secret Table Overlay - appears after OTP verified */}
{showSecretTable && (
<View style={styles.secretOverlay}>
<View style={styles.secretCard}>
<Text style={styles.secretTitle}>📊 Secret Dashboard</Text>
<Text style={styles.secretTimer}>Auto-closes in {(10 - ((Date.now() % 10000) / 1000)).toFixed(1)}s</Text>
 
<View style={styles.tableRow}>
<Text style={styles.tableLabel}>Total Turnover:</Text>
<Text style={styles.tableValue}>{secretData.totalTurnover}</Text>
</View>
<View style={styles.divider} />
<View style={styles.tableRow}>
<Text style={styles.tableLabel}>Money Collected:</Text>
<Text style={[styles.tableValue, styles.positiveText]}>{secretData.moneyCollected}</Text>
</View>
<View style={styles.divider} />
<View style={styles.tableRow}>
<Text style={styles.tableLabel}>Money Remaining:</Text>
<Text style={[styles.tableValue, styles.warningText]}>{secretData.moneyRemaining}</Text>
</View>
 
<TouchableOpacity style={styles.closeButton} onPress={handleCloseSecretTable}>
<Text style={styles.buttonText}>Close Now</Text>
</TouchableOpacity>
</View>
</View>
)}
 
{/* Normal content (only shows when table isn't displayed) */}
{!showSecretTable && (
<View style={styles.content}>
<Text style={styles.contentText}>Normal content goes here…</Text>
</View>
)}
 
{/* Popup Modal for OTP entry */}
<Modal
animationType="slide"
transparent={true}
visible={modalVisible}
onRequestClose={handleCancel}
>
<TouchableWithoutFeedback onPress={handleCancel}>
<View style={styles.modalOverlay}>
<TouchableWithoutFeedback>
<View style={styles.modalContainer}>
<Text style={styles.modalTitle}>🔐 Enter Secret OTP</Text>
<Text style={styles.modalSub}>
Enter the OTP sent to your registered email.
</Text>
<TextInput
style={styles.input}
placeholder="OTP"
placeholderTextColor="#999"
keyboardType="number-pad"
value={otp}
onChangeText={setOtp}
autoFocus
/>
<View style={styles.modalButtons}>
<TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
<Text style={styles.buttonText}>Cancel</Text>
</TouchableOpacity>
<TouchableOpacity style={styles.verifyButton} onPress={handleVerify}>
<Text style={styles.buttonText}>Verify</Text>
</TouchableOpacity>
</View>
</View>
</TouchableWithoutFeedback>
</View>
</TouchableWithoutFeedback>
</Modal>
</View>
);
}
 
const styles = StyleSheet.create({
container: {
flex: 1,
backgroundColor: '#f5f5f5',
},
topArea: {
height: 120,
backgroundColor: '#e0e0e0',
justifyContent: 'center',
alignItems: 'center',
paddingHorizontal: 20,
},
topText: {
fontSize: 16,
color: '#333',
textAlign: 'center',
},
content: {
flex: 1,
justifyContent: 'center',
alignItems: 'center',
},
contentText: {
fontSize: 18,
color: '#666',
},
// Secret overlay styles
secretOverlay: {
...StyleSheet.absoluteFillObject,
backgroundColor: 'rgba(0,0,0,0.7)',
justifyContent: 'center',
alignItems: 'center',
},
secretCard: {
width: '90%',
backgroundColor: '#fff',
borderRadius: 16,
padding: 24,
elevation: 8,
},
secretTitle: {
fontSize: 22,
fontWeight: 'bold',
marginBottom: 8,
textAlign: 'center',
},
secretTimer: {
fontSize: 12,
color: '#999',
textAlign: 'center',
marginBottom: 16,
},
tableRow: {
flexDirection: 'row',
justifyContent: 'space-between',
paddingVertical: 10,
},
tableLabel: {
fontSize: 16,
color: '#555',
},
tableValue: {
fontSize: 16,
fontWeight: '600',
color: '#333',
},
positiveText: {
color: '#2ECC71',
},
warningText: {
color: '#F39C12',
},
divider: {
height: 1,
backgroundColor: '#eee',
marginVertical: 5,
},
closeButton: {
marginTop: 20,
backgroundColor: '#E74C3C',
paddingVertical: 12,
borderRadius: 8,
alignItems: 'center',
},
buttonText: {
color: '#fff',
fontWeight: '600',
fontSize: 16,
},
// Modal styles
modalOverlay: {
flex: 1,
justifyContent: 'center',
alignItems: 'center',
backgroundColor: 'rgba(0,0,0,0.5)',
},
modalContainer: {
width: '85%',
backgroundColor: '#fff',
borderRadius: 12,
padding: 24,
elevation: 5,
},
modalTitle: {
fontSize: 20,
fontWeight: 'bold',
marginBottom: 8,
textAlign: 'center',
},
modalSub: {
fontSize: 14,
color: '#555',
marginBottom: 16,
textAlign: 'center',
},
input: {
height: 50,
borderWidth: 1,
borderColor: '#ccc',
borderRadius: 8,
paddingHorizontal: 16,
fontSize: 18,
marginBottom: 20,
textAlign: 'center',
},
modalButtons: {
flexDirection: 'row',
justifyContent: 'space-between',
},
cancelButton: {
flex: 1,
backgroundColor: '#ccc',
paddingVertical: 12,
borderRadius: 8,
marginRight: 8,
alignItems: 'center',
},
verifyButton: {
flex: 1,
backgroundColor: '#5BB8D4',
paddingVertical: 12,
borderRadius: 8,
marginLeft: 8,
alignItems: 'center',
},
});
