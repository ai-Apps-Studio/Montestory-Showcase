import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const ColoringPageGeneratorMobile = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Coloring Page Generator</Text>
      <Text>This feature will be available soon on mobile.</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
  },
});

export default ColoringPageGeneratorMobile;