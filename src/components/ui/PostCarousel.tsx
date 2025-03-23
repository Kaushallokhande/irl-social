import React, { useState } from "react";
import { Text } from "react-native";
import { View, Dimensions, Image, StyleSheet } from "react-native";
import Carousel from "react-native-reanimated-carousel";
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

const { width } = Dimensions.get("window");

const PostCarousel = ({ images }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  if (!images || !Array.isArray(images) || images.length === 0) {
    return null;
  }

  return (
    <View style={{height: width * 0.92}}>
      <Carousel
        loop={false}
        width={width}
        height={width}
        autoPlay
        autoPlayInterval={4000}
        data={images}
        onSnapToItem={setActiveIndex}
        scrollAnimationDuration={1000}
        renderItem={({ item, index }) => (
          <View style={styles.carouselItem}>
            <Image source={{ uri: item }} style={styles.image} />
          </View>
        )}
      />
      <View style={styles.photoNumberContainer}>
        { images.map((item, index) => 
          index === activeIndex
            ? <MaterialCommunityIcons key={index} name="circle" size={10} color="#d81b60" /> 
            : <MaterialCommunityIcons name="circle" size={10} color="#ccc" />
        )}
      </View>
      
    </View>
    
  );
};

const styles = StyleSheet.create({
  carouselItem: {
    width: width * 0.82,
    height: width * 0.82,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    objectFit: "contain",
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
    borderRadius: 8,
  },
  photoNumberContainer: {
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
    position: "absolute",
    bottom: 10,
    left: 10,
    right: 10,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 20,
  },
  photoNumberText: {
    color: "white",
    fontSize: 13,
  }
});

export default PostCarousel;
