import React from "react";
import { Text } from "react-native";
import { View, Dimensions, Image, StyleSheet } from "react-native";
import Carousel from "react-native-reanimated-carousel";

const { width } = Dimensions.get("window");

const PostCarousel = ({ images }) => {
  if (!images || !Array.isArray(images) || images.length === 0) {
    return null;
  }

  return (
    <Carousel
      loop={false}
      width={width}
      height={width}
      autoPlay
      autoPlayInterval={4000}
      data={images}
      scrollAnimationDuration={1000}
      renderItem={({ item, index }) => (
        <View style={styles.carouselItem}>
          <Image source={{ uri: item }} style={styles.image} />
          { images.length > 1 && <View style={styles.photoNumberContainer}>
            <Text style={styles.photoNumberText}>{index} / {images.length}</Text>
          </View>}
        </View>
      )}
    />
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
    position: "absolute",
    bottom: 10,
    left: 10,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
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
