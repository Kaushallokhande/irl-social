// import React, { useRef, useState } from 'react';
// import {
//     FlatList,
//     View,
//     Text,
//     Dimensions,
//     StyleSheet,
//     TouchableOpacity,
// } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// const { width, height } = Dimensions.get('window');

// const slides = [
//     { id: '1', text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Mauris finibus justo nisi,' },
//     { id: '2', text: 'Explore our features to make the most of your experience.' },
//     { id: '3', text: 'Start your journey with us today!' },
// ];

// const SplashNewUser = ({navigation}: any) => {
//     const [currentIndex, setCurrentIndex] = useState(0);
//     const flatListRef = useRef<FlatList>(null);

//     // useEffect(() => {
//     //     console.log("Navigation Object:", navigation);
//     // }, []);
    
    

//     const handleNext = async () => {
//         if (currentIndex < slides.length - 1) {
//             flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
//         } else {
//             // const token = await AsyncStorage.getItem('token');
//             // console.log("token", token);
            
//             // if(!token) {
//             //     console.log('Not Authenticated! Token not found !');
//             //     console.log('Navigate to Login screen');
//             //     navigation.replace("Auth");
                
//             // } else {
//             //     console.log('Authenticated! Token found in AsyncStorage = ', token);
//             //     console.log('Navigate to Home screen');
//             //     navigation.replace("Main");
                
//             // }
            
//             navigation.replace("Auth");
//         }
//     };

//     const handleSkip = () => {
//         flatListRef.current?.scrollToIndex({ index: slides.length - 1 });
//     };

//     const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
//         if (viewableItems.length > 0) {
//             setCurrentIndex(viewableItems[0].index);
//         }
//     });

//     return (
//         <View style={styles.container}>
//             {/* Skip Button */}
//             { currentIndex!=2 && <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
//                 <Text style={styles.skipText}>Skip →</Text>
//             </TouchableOpacity>}

//             <View style={styles.carousel}>
//                 <FlatList
//                     ref={flatListRef}
//                     data={slides}
//                     keyExtractor={(item) => item.id}
//                     horizontal
//                     pagingEnabled
//                     showsHorizontalScrollIndicator={false}
//                     onViewableItemsChanged={onViewableItemsChanged.current}
//                     viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
//                     renderItem={({ item }) => (
//                         <View style={styles.slide}>
//                             <View style={styles.slideImage} />
//                             <Text style={styles.slideText}>{item.text}</Text>
//                         </View>
//                     )}
//                 />

//                 <View style={styles.pagination}>
//                     {slides.map((_, index) => (
//                         <View
//                             key={index}
//                             style={[
//                                 styles.dot,
//                                 index === currentIndex && styles.activeDot,
//                             ]}
//                         />
//                     ))}
//                 </View>
//             </View>

//             {/* Next Button */}
//             <TouchableOpacity
//                 style={styles.nextButton}
//                 onPress={handleNext}
//             >
//                 <Text style={styles.nextText}>
//                     {currentIndex === slides.length - 1 ? 'Get Started' : 'Next'}
//                 </Text>
//             </TouchableOpacity>
//         </View>
//     );
// };

// const styles = StyleSheet.create({
//     container: {
//         flex: 1,
//         backgroundColor: '#f9f7f4',
//         alignItems: 'center',
//         justifyContent: 'center',
//     },
//     skipButton: {
//         position: 'absolute',
//         top: 20,
//         right: 20,
//     },
//     skipText: {
//         color: '#d81b60',
//         fontWeight: '600',
//         fontSize: 16,
//     },
//     carousel: {
//         width: width * 0.9,
//         height: height * 0.5,
//         justifyContent: 'flex-end',
//         alignItems: 'center',
//         backgroundColor: '#fff',
//         borderRadius: 10,
//         shadowColor: '#000',
//         shadowOffset: { width: 0, height: 5 },
//         shadowOpacity: 0.1,
//         shadowRadius: 20,
//         elevation: 6,
//     },
//     slide: {
//         width: width * 0.9,
//         marginTop: height * 0.2,
//         justifyContent: 'flex-end',
//         alignItems: 'center',
//         backgroundColor: '#fff',
//         borderRadius: 10,
//         padding: 20,
//     },
//     slideImage: {
//         width: width * 0.8,
//         height: height * 0.35,
//         backgroundColor: '#ddd',
//         marginHorizontal: width * 0.05,
//         borderRadius: 10,
//     },
//     slideText: {
//         fontSize: 16,
//         height: height * 0.05,
//         color: '#333',
//         textAlign: 'center',
//         lineHeight: 24,
//         marginTop: 20,
//     },
//     pagination: {
//         flexDirection: 'row',
//         justifyContent: 'center',
//         alignItems: 'center',
//         marginBottom: 20,
//     },
//     dot: {
//         width: 8,
//         height: 8,
//         borderRadius: 4,
//         backgroundColor: '#ddd',
//         marginHorizontal: 5,
//     },
//     activeDot: {
//         backgroundColor: '#d81b60',
//         borderRadius: 40,
//         width: 35,
//         height: 10,
//     },
//     nextButton: {
//         backgroundColor: '#1C9E5E',
//         paddingVertical: 12,
//         paddingHorizontal: 32,
//         borderRadius: 10,
//         elevation: 3,
//         position: 'absolute',
//         bottom: height * 0.04,
//         width: width * .9,
//         borderTopWidth: 1,
//         borderLeftWidth:1,
//         borderRightWidth:3,
//         borderBottomWidth:3,
//         //elevation:10

//     },
//     nextText: {
//         color: '#fff',
//         fontWeight: '600',
//         fontSize: 16,
//         display: 'flex',
//         textAlign: 'center',
//         justifyContent: 'center',
//     },
// });

// export default SplashNewUser


    import React,{useEffect} from 'react';
    import { View, Text, TouchableOpacity, StyleSheet, Image, Dimensions } from 'react-native';
    import AsyncStorage from '@react-native-async-storage/async-storage';
    
    const SplashNewUser = ({ navigation }: { navigation: any }) => {
            useEffect(() => {
            console.log("Navigation Object:", navigation);
        }, []);
        const handleNext = async () => {
                const token = await AsyncStorage.getItem('token');
                console.log("token", token);
                
                if(!token) {
                    console.log('Not Authenticated! Token not found !');
                    console.log('Navigate to Login screen');
                    navigation.replace("Auth");
                    
                } else {
                    console.log('Authenticated! Token found in AsyncStorage = ', token);
                    console.log('Navigate to Home screen');
                    navigation.replace("Main");
                
                }
            navigation.replace("Auth");
        };
    return (
        <View style={styles.container}>
        
        {/* Image Placeholder */}
        <View style={styles.imageContainer} />

        {/* Text Content */}
        <View style={styles.textContainer}>
            <Text style={styles.heading}>Lorem ipsum dolor sit amet, consectetur</Text>
            <Text style={styles.subtext}>Lorem ipsum dolor sit amet, consectetur</Text>
        </View>

        {/* Button */}
        <TouchableOpacity style={styles.button} onPress={()=>handleNext()}>
            <Text style={styles.buttonText}>let’s go</Text>
        </TouchableOpacity>
        </View>
    );
    };

    export default SplashNewUser;

    const { width } = Dimensions.get('window');

    const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        justifyContent: 'space-between',
        paddingBottom: 20,
        paddingLeft:20,
        paddingRight:20,
    },
    imageContainer: {
        width: width ,
        height: width,
        backgroundColor: '#D9D9D9',
        borderBottomLeftRadius: 50,
        borderBottomRightRadius: 50,
        alignSelf: 'center',
    },
    textContainer: {
        marginTop: 20,
    },
    heading: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#000',
        textAlign: 'left',
        marginBottom: 8,
    },
    subtext: {
        fontSize: 14,
        color: '#555',
        textAlign: 'left',
    },
    button: {
        backgroundColor: '#1C9E5E',
        borderRadius: 12,
        paddingVertical: 15,
        alignItems: 'center',
        marginBottom: 20,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 2, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        borderTopWidth: 1,
        borderLeftWidth: 1,
        borderRightWidth: 3,
        borderBottomWidth: 3,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
    },
    });
