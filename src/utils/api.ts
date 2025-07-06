import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { decrypt } from "./encryption.js";
import { BACKEND_URL } from './config';
import Toast from 'react-native-toast-message';

function onSaveSuccess(data: any) {
  Toast.show({
    type: 'success',      
    text1: 'Debug Toast!',
    text2: data,
    position: 'bottom',    // top | bottom
    visibilityTime: 8000,  // milliseconds
  });
}

const apiClient = axios.create({
    baseURL: `${BACKEND_URL}/api`,
    timeout: 50000,
    headers: {
        'Content-Type': 'application/json',
    },
});

apiClient.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem("token") ;
        if (token) {
            config.headers['auth-token'] = token.slice(1, -1);
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export const apiCall = async (endpoint: any, type = "post", body: any = null) => {
    try {
       // console.log(body);
        const config = { method: type, url: endpoint ,data:null};
        if (body) {
            config.data = body;
          }
          else{
            config.data = JSON.stringify({}); 
          }
        console.log("API CALL", config);
        // console.log("BACKEND_URL", BACKEND_URL);
        const response = await apiClient(config);
        if (response?.data?.encrypted) {
            const decryptedData = await decrypt(response?.data?.encrypted);
            return JSON.parse(decryptedData as string);
        }
        // console.log("API RESPONSE", response?.data);
        return response?.data;
    } catch (error) {
        // onSaveSuccess(error?.response?.data || error?.message);
       // console.error("[API ERROR]", error);
        return error?.response?.data || error?.message;
    }
};