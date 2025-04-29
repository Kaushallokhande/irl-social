import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { decrypt } from "./encryption.js";
 import {BACKEND_URL} from '@env';

const apiClient = axios.create({
    baseURL: `${process.env.BACKEND_URL}/api`,
    timeout: 50000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request Interceptor to add Authorization Token
apiClient.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem("token") || "";
        
        if (token) {
            config.headers['auth-token'] = token.slice(1, -1);
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Centralized API call function
export const apiCall = async (endpoint, type = "post", body: any = null) => {
    try {
        
        const config = { method: type, url: endpoint ,data:null};
        if (body) {
            config.data = body;
        }
    
        const response = await apiClient(config);
        
        
        
        if (response?.data?.encrypted) {
            const decryptedData = await decrypt(response?.data?.encrypted);
            return JSON.parse(decryptedData as string);
        }
        return response?.data;
    } catch (error) {
        console.error("[API ERROR]", error);
        console.error("[API ERROR]", error?.response?.data || error?.message);
        return error?.response?.data || error?.message;
        // throw error;
    }
};
