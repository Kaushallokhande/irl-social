// import { View, Text, StyleSheet } from 'react-native'
// import React from 'react'

// export default function SearchPage({inputSearch}) {
//     console.log(inputSearch);
    
//   return (
//     <View style={styles.container}>
//       <Text style={styles.text}>Search will be implemented soon !</Text>
//     </View>
//   )
// }

// const styles = StyleSheet.create({
//     container: {
//         flex: 1,
//         backgroundColor: '#fff',
//         display: "flex",
//         justifyContent: "center",
//         alignItems: "center",
//         width: "100%"
//     },
//     text: {
//         fontSize: 16,
//         color: '#888',
//         fontWeight: "500"
//     },
// });
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Image,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
  SafeAreaView,
  ScrollView
} from 'react-native';
import img from "../../assets/logo.png";
import { apiCall } from '../../utils/api';


const { width } = Dimensions.get('window');

const SearchPage = ({inputSearch}) => {
  const [searchResults, setSearchResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  
  // Sample experts data - replace with your actual API call
  const experts = [
    {
      id: '1',
      name: 'Shivansh',
      title: 'UI/UX Media Designer',
      description: 'Lorem ipsum dolor sit amet, consectetur...',
      avatar: img, 
    },
    {
      id: '2',
      name: 'Ayush Awasthi',
      title: 'CEO at VIVAX',
      description: 'Lorem ipsum dolor sit amet, consectetur...',
      avatar: img,
    },
    {
      id: '3',
      name: 'Anupam Mittal',
      title: 'CEO at shaadi.com',
      description: 'Lorem ipsum dolor sit amet, consectetur...',
      avatar:img,
    },
    {
      id: '4',
      name: 'Deepika Joshi',
      title: 'Data Analyst at Datalytics',
      description: 'Turning raw data into business insights.',
      avatar: img,
    },
    {
      id: '5',
      name: 'Esha Kapoor',
      title: 'Ethical Hacker',
      description: 'Protecting digital assets through penetration testing.',
      avatar: img,
    },
    {
      id: '6',
      name: 'Farhan Khan',
      title: 'Frontend Engineer',
      description: 'Building user-friendly web interfaces.',
      avatar: img,
    },
    {
      id: '7',
      name: 'Garima Yadav',
      title: 'Growth Marketer',
      description: 'Focused on user acquisition and engagement.',
      avatar: img,
    },
    {
      id: '8',
      name: 'Harsh Patel',
      title: 'Hardware Engineer',
      description: 'Designing circuits and embedded systems.',
      avatar: img,
    },
    {
      id: '9',
      name: 'Ishaan Tiwari',
      title: 'iOS Developer',
      description: 'Crafting elegant apps for Apple devices.',
      avatar: img,
    },
    {
      id: '10',
      name: 'Jasleen Kaur',
      title: 'Java Developer',
      description: 'Building robust enterprise-grade applications.',
      avatar: img,
    },
    {
      id: '11',
      name: 'Karan Arora',
      title: 'Kubernetes Expert',
      description: 'Container orchestration made simple.',
      avatar: img,
    },
    {
      id: '12',
      name: 'Lavanya Menon',
      title: 'Legal Tech Consultant',
      description: 'Bridging law and technology solutions.',
      avatar: img,
    },
    {
      id: '13',
      name: 'Mihir Shah',
      title: 'Machine Learning Engineer',
      description: 'Deploying predictive models in production.',
      avatar: img,
    },
    {
      id: '14',
      name: 'Nikita Roy',
      title: 'Network Security Analyst',
      description: 'Securing systems from digital threats.',
      avatar: img,
    },
    {
      id: '15',
      name: 'Omkar Deshmukh',
      title: 'Open Source Contributor',
      description: 'Improving developer tools and libraries.',
      avatar: img,
    },
    {
      id: '16',
      name: 'Pragya Bansal',
      title: 'Product Manager at Nexa',
      description: 'Defining vision and roadmap for SaaS products.',
      avatar: img,
    },
    {
      id: '17',
      name: 'Quasar Singh',
      title: 'Quantum Computing Enthusiast',
      description: 'Exploring the limits of computation.',
      avatar: img,
    },
    {
      id: '18',
      name: 'Riya Sen',
      title: 'Robotics Engineer',
      description: 'Creating automation solutions for industry.',
      avatar: img,
    },
    {
      id: '19',
      name: 'Tanmay Dutta',
      title: 'Tech Influencer',
      description: 'Sharing the latest in tech trends and reviews.',
      avatar: img,
    },
    {
      id: '20',
      name: 'Zoya Khan',
      title: 'Zero Trust Security Advocate',
      description: 'Championing modern cybersecurity practices.',
      avatar: img,
    },
  ];
  
  // Sample categories
  const categories = [
    { id: '1', title: 'Lorem ipsum dolor', description: 'Lorem ipsum dolor sit amet, consectetur...' },
    { id: '2', title: 'Lorem ipsum dolor', description: 'Lorem ipsum dolor sit amet, consectetur...' },
    { id: '3', title: 'Lorem ipsum dolor', description: 'Lorem ipsum dolor sit amet, consectetur...' },
    { id: '4', title: 'Lorem ipsum dolor', description: 'Lorem ipsum dolor sit amet, consectetur...' },
    { id: '5', title: 'Lorem ipsum dolor', description: 'Lorem ipsum dolor sit amet, consectetur...' },
    { id: '6', title: 'Lorem ipsum dolor', description: 'Lorem ipsum dolor sit amet, consectetur...' },
    { id: '7', title: 'Lorem ipsum dolor', description: 'Lorem ipsum dolor sit amet, consectetur...' },
    { id: '8', title: 'Lorem ipsum dolor', description: 'Lorem ipsum dolor sit amet, consectetur...' }
  ];
  
 
  const handleSearch = async (query) => {
    console.log('Searching for:', query);
    if (!query.trim()) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }
    
    setIsLoading(true);
    setShowResults(true);
    
    try {
      // For actual API implementation:
      
    //   const response = await fetch('http://172.17.224.1:8005/api/search', {
    //     method: 'POST',
    //     headers: {
    //       'Content-Type': 'application/json',
    //     },
    //     body: JSON.stringify({ searchItem: query }),
    //   });
      
    //   const data = await response.json();
    //   if (data.statusCode === 200) {
    //     console.log('Search results:', data.data);
    //     setSearchResults(data.data);
    //   } else {
    //     setSearchResults([]);
    //   }
    
     const response= await apiCall('/search','post',{
        searchItem:query
     });
      console.log('response',response);

      if(response.statusCode===200){
        setSearchResults(response.data);
      }else{
        setSearchResults([]);
      }
      
      setTimeout(() => {
        const filteredResults = experts?.filter(expert => 
          expert.name.toLowerCase().includes(inputSearch.toLowerCase()) ||
          expert.title.toLowerCase().includes(inputSearch.toLowerCase())
        );
        setSearchResults(filteredResults);
        setIsLoading(false);
      }, 500);
      
    } catch (error) {
      console.error('Search error:', error.message);
      setSearchResults([]);
      setIsLoading(false);
    }
  };
  
  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      handleSearch(inputSearch);
    }, 300);
    
    return () => clearTimeout(timer);
  }, [inputSearch]);
  
  // Result item component
  const ResultItem = ({ item }) => (
    <View style={styles.resultItem}>
      <View style={styles.resultContent}>
        <Image source={item.avatar} style={styles.avatar} />
        <View style={styles.resultTextContainer}>
          <Text style={styles.resultName}>{item.name}</Text>
          <Text style={styles.resultTitle}>{item.title}</Text>
          <Text style={styles.resultDescription} numberOfLines={1}>{item.description}</Text>
        </View>
      </View>
      {/* <TouchableOpacity style={styles.removeButton}>
        <Feather name="x" size={18} color="#fff" />
      </TouchableOpacity> */}
    </View>
  );
  
  // Category item component
  const CategoryItem = ({ item }) => (
    <View style={styles.categoryItem}>
      <Text style={styles.categoryTitle}>{item.title}</Text>
      <Text style={styles.categoryDescription} numberOfLines={2}>{item.description}</Text>
      <View style={styles.categoryBottom}>
        <View style={styles.avatarContainer}>
          <Image 
            source={img} 
            style={styles.categoryAvatar} 
          />
          <Image 
            source={img} 
            style={[styles.categoryAvatar, styles.overlappingAvatar]} 
          />
        </View>
        <View style={styles.redSquare}>
          <View style={styles.redDiamond} />
        </View>
      </View>
    </View>
  );
  
  return (
    <SafeAreaView style={styles.container}>
      {/* Search Input */}
      {/* <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          {/* <Feather name="search" size={20} color="#999" style={styles.searchIcon} /> */}
          {/* <TextInput
            style={styles.searchInput}
            placeholder="Search Interview preparation.."
            value={inputSearch}
            onChangeText={setinputSearch}
            placeholderTextColor="#999"
          />
          {inputSearch ? (
            <TouchableOpacity onPress={() => setinputSearch('')}>
              {/* <Feather name="x" size={20} color="#999" /> */}
            {/* </TouchableOpacity>
          ) : null}
        </View>
      </View> */} 
     
      {showResults ? (
        <View style={styles.resultsContainer}>
          {isLoading ? (
            <ActivityIndicator size="large" color="#0066FF" style={styles.loader} />
          ) : searchResults.length > 0 ? (
            <>
              <FlatList
                data={searchResults}
                renderItem={({ item }) => <ResultItem item={item} />}
                keyExtractor={item => item.id}
                contentContainerStyle={styles.resultsList}
              />
              <TouchableOpacity style={styles.seeAllButton}>
                <Text style={styles.seeAllText}>See all</Text>
              </TouchableOpacity>
            </>
          ) : (
            <Text style={styles.noResultsText}>No results found</Text>
          )}
        </View>
      ) : (
        <ScrollView style={styles.categoriesContainer}>
          <Text style={styles.categoriesTitle}>Categories for you</Text>
          <View style={styles.categoriesGrid}>
            {categories.map(category => (
              <CategoryItem key={category.id} item={category} />
            ))}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderWidth:3,
    width:'100%'
  },
  searchContainer: {
    marginBottom: 20,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 25,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F5F5F5',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  resultsContainer: {
    flex: 1,
    
    
  },
  resultsList: {
    paddingBottom: 8,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    borderColor:'black',
  },
  resultContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  resultTextContainer: {
    marginLeft: 12,
    flex: 1,
  },
  resultName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  resultTitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  resultDescription: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  removeButton: {
    backgroundColor: '#4CAF50',
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  seeAllButton: {
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seeAllText: {
    color: '#4CAF50',
    fontSize: 16,
    fontWeight: '500',
  },
  noResultsText: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
    color: '#999',
  },
  loader: {
    marginTop: 40,
  },
  categoriesContainer: {
    flex: 1,
  },
  categoriesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryItem: {
    width: (width - 40) / 2,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  categoryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  categoryDescription: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
    marginBottom: 8,
  },
  categoryBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  avatarContainer: {
    flexDirection: 'row',
    position: 'relative',
    width: 56,
    height: 32,
  },
  categoryAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    position: 'absolute',
    left: 0,
  },
  overlappingAvatar: {
    left: 24,
  },
  redSquare: {
    width: 32,
    height: 32,
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
    marginLeft: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  redDiamond: {
    width: 12,
    height: 12,
    backgroundColor: '#F44336',
    transform: [{ rotate: '45deg' }],
  },
});

export default SearchPage;