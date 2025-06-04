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
        const orderData = await apiCall("/payments/create-order", "post", { amount, userID });
        console.log("RZP ID: ", process.env.NEXT_PUBLIC_RZP_ID);
        console.log("RZP SECRET: ", process.env.NEXT_PUBLIC_RZP_SECRET);
        console.log("RZP ORDER ID: ", orderData?.data?.id);
        console.log("RZP AMOUNT: ", orderData?.data?.amount);
        // console.log(orderData);
        if(orderData?.encrypted) {
            const decryptedAmount = decrypt(orderData?.encrypted);
            console.log("decryptedAmount", decryptedAmount);
        }
        const options = {
            key: process.env.NEXT_PUBLIC_RZP_ID, 
            amount: orderData?.data?.amount || 3000,
            currency: "INR",
            order_id: orderData?.data?.id,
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

// Add bank account for payouts
export const addBankAccount = async (userID, accountDetails, onSuccess) => {
    try {
        const { accountNumber, ifscCode, accountHolderName, accountType } = accountDetails;
        
        if (!accountNumber || !ifscCode || !accountHolderName) {
            return showToast("Please provide all bank account details");
        }
        
        const response = await apiCall("/payments/create-fund-account", "post", {
            userID,
            accountNumber,
            ifscCode,
            accountHolderName,
            accountType: accountType || "savings"
        });
        
        if (response.statusCode === 201) {
            showToast("Bank account added successfully");
            if (onSuccess) onSuccess();
        } else {
            showToast(response.message || "Failed to add bank account");
        }
        return response;
    } catch (error) {
        console.error("Error adding bank account:", error);
        showToast("Something went wrong while adding bank account");
    }
};

// Add UPI ID for payouts
export const addUPIAccount = async (userID, upiId, onSuccess) => {
    try {
        if (!upiId) {
            return showToast("Please provide a valid UPI ID");
        }
        
        const response = await apiCall("/payments/create-upi-fund-account", "post", {
            userID,
            upiId
        });
        
        if (response.statusCode === 201) {
            showToast("UPI ID added successfully");
            if (onSuccess) onSuccess();
        } else {
            showToast(response.message || "Failed to add UPI ID");
        }
        return response;
    } catch (error) {
        console.error("Error adding UPI ID:", error);
        showToast("Something went wrong while adding UPI ID");
    }
};

// Initiate a payout (withdrawal)
export const initiateWithdrawal = async (userID, amount, mode, onSuccess) => {
    try {
        if (!amount || amount <= 0) {
            return showToast("Please enter a valid amount");
        }
        
        const response = await apiCall("/payments/create-payout", "post", {
            userID,
            amount,
            mode: mode || "IMPS", // Default to IMPS if not specified
            purpose: "payout",
            narration: "Withdrawal from IRL Social"
        });
        
        if (response.statusCode === 200) {
            showToast("Withdrawal initiated successfully");
            if (onSuccess) onSuccess(response.data);
        } else {
            showToast(response.message || "Failed to initiate withdrawal");
        }
    } catch (error) {
        console.error("Error initiating withdrawal:", error);
        showToast("Something went wrong while initiating withdrawal");
    }
};

// Check payout status
export const checkWithdrawalStatus = async (payoutId, onSuccess) => {
    try {
        if (!payoutId) {
            return showToast("Invalid payout ID");
        }
        
        const response = await apiCall(`/payments/payout-status/${payoutId}`, "get");
        
        if (response.statusCode === 200) {
            if (onSuccess) onSuccess(response.data);
            return response.data;
        } else {
            showToast(response.message || "Failed to check withdrawal status");
            return null;
        }
    } catch (error) {
        console.error("Error checking withdrawal status:", error);
        showToast("Something went wrong while checking withdrawal status");
        return null;
    }
};
