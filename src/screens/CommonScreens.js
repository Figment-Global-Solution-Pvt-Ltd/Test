import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

export default function CommonScreen({ route }) {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>
        {route.params?.title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1a1a2e',
  },
});