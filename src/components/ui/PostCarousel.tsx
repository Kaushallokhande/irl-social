import React, { useState } from "react";
import { Text, TouchableOpacity, Modal } from "react-native";
import { View, Dimensions, Image, StyleSheet } from "react-native";
import Carousel from "react-native-reanimated-carousel";
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import ImageViewer from 'react-native-image-zoom-viewer';

const { width } = Dimensions.get("window");

const PostCarousel = ({ images }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isImageViewVisible, setIsImageViewVisible] = useState(false);
  
  if (!images || !Array.isArray(images) || images.length === 0) {
    return null;
  }

  // Format images for ImageViewer
  const imageUrls = images.map(img => ({ url: img }));

  // Handle single image case
  if (images.length === 1) {
    return (
      <View style={{ height: width * 0.92 }}>
        <TouchableOpacity 
          activeOpacity={0.9}
          onPress={() => setIsImageViewVisible(true)}
        >
          <View style={styles.carouselItem}>
            <Image source={{ uri: images[0] }} style={styles.image} />
          </View>
        </TouchableOpacity>
        
        <Modal visible={isImageViewVisible} transparent={true}>
          <ImageViewer
            imageUrls={imageUrls}
            enableSwipeDown
            onSwipeDown={() => setIsImageViewVisible(false)}
            onClick={() => setIsImageViewVisible(false)}
            renderHeader={() => (
              <TouchableOpacity 
                style={styles.closeButton} 
                onPress={() => setIsImageViewVisible(false)}
              >
                <MaterialCommunityIcons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            )}
          />
        </Modal>
      </View>
    );
  }

  // Multiple images case
  return (
    <View style={{ height: width * 0.92 }}>
      <TouchableOpacity 
        activeOpacity={0.9}
        onPress={() => setIsImageViewVisible(true)}
      >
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
      </TouchableOpacity>
      
      <View style={styles.photoNumberContainer}>
        {images.map((item, index) => 
          <MaterialCommunityIcons 
            key={index} 
            name="circle" 
            size={10} 
            color={index === activeIndex ? "#d81b60" : "#ccc"} 
          />
        )}
      </View>
      
      <Modal visible={isImageViewVisible} transparent={true}>
        <ImageViewer
          imageUrls={imageUrls}
          index={activeIndex}
          enableSwipeDown
          onSwipeDown={() => setIsImageViewVisible(false)}
          onChange={(index) => setActiveIndex(index)}
          renderHeader={() => (
            <TouchableOpacity 
              style={styles.closeButton} 
              onPress={() => setIsImageViewVisible(false)}
            >
              <MaterialCommunityIcons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          )}
        />
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  carouselItem: {
    width: width * 0.92,
    height: width * 0.92,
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
  },
  closeButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  }
});

export default PostCarousel;