import { View, Text, StyleSheet } from 'react-native'
import React from 'react'

export default function SearchPage({inputSearch}) {
    console.log(inputSearch);
    
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Search will be implemented soon !</Text>
    </View>
  )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        width: "100%"
    },
    text: {
        fontSize: 16,
        color: '#888',
        fontWeight: "500"
    },
});