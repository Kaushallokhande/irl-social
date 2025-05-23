import { apiCall } from "./api";
import { showToast } from "./error";
import RazorpayCheckout from "react-native-razorpay";
import { decrypt } from "./encryption";
// import CryptoJS from 'crypto-js';

const verifyRazorpayPayment = async (paymentResponse, userID, amount, onSuccess) => {
    try {
        const { data } = await apiCall("/payments/verify-payment", "post", {
            razorpay_payment_id: paymentResponse.razorpay_payment_id,
            razorpay_order_id: paymentResponse.razorpay_order_id,
            razorpay_signature: paymentResponse.razorpay_signature,
            userID,
            amount,
        });

        if (data.newPayment.status === "completed") {

            showToast("Payment successful!");
            onSuccess();
        } else {
            console.error("Payment Verification Failed:", data);
            showToast("Payment failed!");
        }
    } catch (error) {
        console.error("Error Verifying Payment:", error);
    }
};

export const handlePayment = async (amount, userID, email, mobile, onSuccess, ...otherProps) => {

    try {
        console.log("amount",amount);
        console.log("userID",userID);
        const orderData = await apiCall("/payments/create-order", "post", { amount, userID,key_id: process.env.NEXT_PUBLIC_RZP_ID,key_secret:process.env.NEXT_PUBLIC_RZP_SECRET});
        // console.log("orderData", orderData);
        const decryptedAmount = decrypt(orderData?.encrypted);
        console.log("decryptedAmount", decryptedAmount);
        const options = {
            key: process.env.NEXT_PUBLIC_RZP_ID, // Ensure this is correctly set in your .env file
            amount: orderData.data.amount,
            currency: "INR",
            order_id: orderData.data.id,
            name: "IRL Social",
            description: "Payment for service",
            prefill: {
                email: email,
                contact: mobile,
            },
            theme: { color: "#3399cc" },
            ...otherProps,
        };
        
        RazorpayCheckout.open(options)
            .then(response => {
                verifyRazorpayPayment(response, userID, amount, onSuccess);
            })
            .catch(error => {
                console.error("Payment Failed:", error);
                showToast("Payment was cancelled or failed.");
            });
    } catch (error) {
        console.error("Payment error:", error);
        showToast("Something went wrong during payment.");
    }
};
