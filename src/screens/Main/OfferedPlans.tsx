import React, { useState,useCallback,useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import {Routes} from '../../navigators/RouteNames';
import { useRoute } from '@react-navigation/native'
import { useFocusEffect } from '@react-navigation/native';
import { apiCall } from '../../utils/api';

type Plan = {
  name: string;
  price: string;
  features: string[];
  color: string;
  backgroundPattern?: string; // optional for future design enhancements
};

const Plans: Plan[] = [
  {
    name: 'Starter Pack',
    price: '₹500',
    features: ['———————', '———————', '———————'],
    color: '#FFD700', // yellow
  },
  {
    name: 'Optimal Pack',
    price: '₹5000',
    features: ['———————', '———————', '———————'],
    color: '#FF6F91', // pink/red
  },
  {
    name: 'Full Pack',
    price: '₹50000',
    features: ['———————', '———————', '———————', '———————'],
    color: '#8E44AD', // purple
  },
];

const OfferedPlans = ({navigation}) => {
    const route = useRoute();
    const userID = route?.params?.userID || "";
    const [plans, setPlans] = useState<any>(null);
    console.log("userID", userID);
    useFocusEffect(
        useCallback(() => {
            if(userID && userID!="")
                fetchPlansOfUser();
        }, [])
      );

    const fetchPlansOfUser = async () => {
        try { 
            const response = await apiCall(`/plan/user/${userID}`, "get");
            if(response?.statusCode == 200)
            {
                setPlans(response?.data || []);
                return;
            }
            setPlans([]);
        } catch (error) {
            setPlans([]);
        }
    };
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Text style={styles.header}>Offered Plans</Text>
      {Plans?.map((plan, index) => (
        <View key={index} style={[styles.card, { backgroundColor: plan.color }]}>
          <Text style={styles.planTitle}>{plan.name}</Text>
          <Text style={styles.planPrice}>{plan.price}</Text>
          <View style={styles.features}>
            {plan.features.map((feature, idx) => (
              <Text key={idx} style={styles.featureLine}>{feature}</Text>
            ))}
          </View>
          <TouchableOpacity style={styles.button} onPress={()=>navigation.navigate(Routes.main.EditPlan,{userID:userID,price:plan.price})} >
            <Text style={styles.buttonText}>Edit Plan</Text>
          </TouchableOpacity>
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  card: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  planTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },
  planPrice: {
    fontSize: 16,
    marginVertical: 6,
    color: '#000',
  },
  features: {
    marginVertical: 8,
  },
  featureLine: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  button: {
    marginTop: 12,
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    borderRadius: 6,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#000',
    shadowColor: '#000',
    shadowOffset: { width: 1, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
  },
  buttonText: {
    fontWeight: '500',
    color: '#000',
  },
});

export default OfferedPlans;
