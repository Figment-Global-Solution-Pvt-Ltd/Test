
import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';

const NoInternetScreen = ({ onRetry }) => {
  return (
    <View style={styles.container}>
      <View style={styles.imageCircle}>
      <Image
        source={require('../../assets/Nointernet.png')} 
        style={styles.image}   
        resizeMode="contain"
      />
      </View>
      <Text style={styles.title}>No Internet Connection</Text>
      <Text style={styles.subtitle}>
        Please check your internet connection{'\n'}and try again
      </Text>
      <TouchableOpacity style={styles.button} onPress={onRetry}>
        <Text style={styles.buttonText}>Retry</Text>
      </TouchableOpacity>
    </View>
  );
};

export default NoInternetScreen;

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  image: {
    width: width * 0.9,
    height: width * 0.9,
    borderRadius:width * 0.15
  },
  imageCircle:{
    width: width * 0.9,
    height: width * 0.9,
    backgroundColor:'#EFF5FF',
    borderRadius:width * 0.10,
        marginBottom: 30,
        justifyContent:'center',
        alignItems:'center'
  },
  title: {
    fontSize: 27,
    fontWeight: '700',
    color: '#1E1E1E',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    fontWeight:"400",
    color: '#6B6B6B',
    textAlign: 'center',
    marginBottom: 30,
  },
  button: {
    backgroundColor: '#3B66FF',
    paddingVertical: 14,
    paddingHorizontal: 60,
    borderRadius: 8,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});