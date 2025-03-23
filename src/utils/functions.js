import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiCall } from "./api";
import { showToast } from "./error";
import axios from "axios";
import {BACKEND_URL} from "@env";

export const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    await AsyncStorage.removeItem('user');
    console.log("Cleared Token and User Data from Local Storage");
    console.log("Logged out successfully!");
};

export const handleEmailOTPSend = async (email, isforgotmail) => {
    try {
        const response = await apiCall("/auth/send-email-otp", "post", {email, isforgotmail});
        if (response.status === 200 || response.statusCode == 200) {
            console.log("OTP sent successfully!")
            showToast("OTP sent successfully!");
            return true;
        } else {
            console.log("Failed to send OTP:", response.data);
            showToast(response.data);
            return false;
        }
    } catch (error) {
        console.log("Error sending OTP:", error.response?.message)
        showToast(error.response?.message || "Failed to send OTP")
        return false;
    }
    return false;
};

export const handleEmailOTPVerification = async (email, otp) => {
    try {
        const response = await apiCall("/auth/verify-email-otp", "post", { email, otp })
        if (response.statusCode === 200) {
            showToast("Email verified successfully!");
            return true;
        } else {
            showToast(response.data.message || "Incorrect OTP")
            return false;
        }
    } catch (error) {
        showToast(error.response?.data?.message || "Verification failed")
        return false;
    }
    return false;
}

export const handleFormatDateToString = (date) => {
    // Convert input to Date if it's a string
    const d = typeof date === "string" ? new Date(date) : date;
  
    // Validate that we have a proper date
    if (!(d instanceof Date) || isNaN(d)) {
      return "";
    }
  
    // Format components
    const year = d.getFullYear();
    const month = d.toLocaleString("en-US", { month: "long" }); // Get full month name
    const day = d.getDate(); // Get day without leading zero
  
    return `${day} ${month}, ${year}`;
};

export const handleFormatTimeToString = (date) => {
    // Convert input to Date if it's a string
    const d = typeof date === "string" ? new Date(date) : date;

    // Validate that we have a proper date
    if (!(d instanceof Date) || isNaN(d)) {
        return "";
    }

    // Format time using locale options
    return d.toLocaleString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }).toLowerCase();
};

// const uploadImage = async (image, userId, token) => {

//     const formData = new FormData();
    
//     formData.append('image', image);
//     formData.append('userID', userId);

//     console.log(formData, "- FORM DATA");
    

//     try {
//         var response = await apiCall("/media/upload", "post", formData);

//         var response = await axios.post(
//             `${BACKEND_URL}/api/media/upload`,
//             formData,
//             {
//                 headers: {
//                     'Content-Type': 'multipart/form-data',
//                     'auth-token': token,
//                 },
//                 withCredentials: true
//             }
//         );
//         // if (response?.data?.encrypted) {
//         //     try {
//         //         const decryptedData = decrypt(response?.data?.encrypted);
//         //         response =  JSON.parse(decryptedData); // Ensure it returns parsed JSON
//         //     } catch (err) {
//         //         console.error("Decryption error:", err);
//         //     }
//         // }

//         console.log(response, "- MEDIA");
//         return response.data;
//     } catch (error) {
//         console.error('Error uploading image:', error);
//         throw error;
//     }
// };
const uploadImage = async (image, userID, token) => {
    try {
        const formData = new FormData();
        
        formData.append("image", {
            uri: image?.uri || image?.path, // Correct URI of the selected image
            type: image?.type || image?.mime, // image/jpeg or image/png
            name: image?.fileName || image?.filename, // filename
        });
        formData.append("userID", userID); // Append userID

        console.log(formData, "- FORM DATA");
        
        const response = await axios.post(`${BACKEND_URL}/api/media/upload`, formData, {
            headers: {
                "Content-Type": "multipart/form-data",
                'auth-token': token,
            },
        });

        console.log("Response:", response.data);
        return response.data; // Assuming response contains uploaded image URL
    } catch (error) {
        console.error("Error uploading image:", error);
        return null;
    }
};

export { uploadImage };