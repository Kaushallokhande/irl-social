// import React, { useCallback, useEffect, useState } from 'react';
// import { View, Text, TouchableOpacity, TextInput, ScrollView, ActivityIndicator, RefreshControl , StyleSheet, Dimensions } from 'react-native';
// import { useSelector } from 'react-redux';
// import { handlePayment } from '../../utils/razorpay';
// import { RootState } from '../../redux/store';
// import { showToast } from '../../utils/error';
// import { apiCall } from '../../utils/api';
// import { decrypt } from '../../utils/encryption';
// import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
// import { handleFormatDateToString, handleFormatTimeToString } from '../../utils/functions';
// const height = Dimensions.get('window').height;

// const WalletPage = () => {

//     const [wallet, setWallet] = useState(null);

//     const [balance, setBalance] = useState(0);
//     const [withdrawableAmount, setWithdrawableAmount] = useState(0);
//     const [transactions, setTransactions] = useState([]);

//     const [showAddFundSection, setShowAddFundSection] = useState(false);
//     const [showWithdrawSection, setShowWithdrawSection] = useState(false);
//     const [withdrawalAmount, setWithdrawalAmount] = useState('');
//     const [addFundAmount, setAddFundAmount] = useState('');

//     const [withdrawMethod, setWithdrawMethod] = useState('upi');
//     const [loading, setLoading] = useState(false);
//     const curUser = useSelector((state: RootState) => state?.auth?.user);
//     const [refreshing, setRefreshing] = useState(false);

//     useEffect(() => {
//         if (curUser?._id) {
//             getWallet();
//         }
//     }, [curUser]);

//     useEffect(() => {
//         if (wallet) {
//             setBalance(wallet?.availableAmount);
//             setWithdrawableAmount(wallet?.withdrawableAmount);
//             setTransactions(wallet?.transactions);
//         }
//     }, [wallet]);

    
//     const getWallet = async () => {
//         try {
//             setLoading(true);
//             const { data, statusCode } = await apiCall('/wallet/get', "post", { userID: curUser?._id });
//             if (statusCode === 200) {
//                 setWallet(data);
//             }
//         } catch (error) {
//             console.error('Failed to fetch wallet!');
//         } finally {
//             setLoading(false);
//         }
//     };

//     const createWallet = async () => {
//         try {
//             setLoading(true);
//             const { data, statusCode } = await apiCall('/wallet/create', "post", { userID: curUser?._id });
//             if (statusCode === 200 || statusCode === 201) {
//                 setWallet(data);
//                 showToast('Wallet setup successful!');
//             }
//         } catch (error) {
//             showToast('Failed to create wallet!');
//             console.error('Failed to create wallet!');
//         } finally {
//             setLoading(false);
//         }
//     };

//     const handleWithdraw = async () => {
//         try {
//             setLoading(true);
//             const { data, statusCode } = await apiCall('/wallet/withdraw', "post", {
//                 userID: curUser?._id,
//                 amount: withdrawalAmount,
//                 method: withdrawMethod,
//             });
//             if (statusCode === 200) {
//                 setWallet(data);
//                 showToast('Withdrawal successful!');
//             }
//         } catch (error) {
//             showToast('Failed to withdraw!');
//         } finally {
//             setLoading(false);
//             setShowWithdrawSection(false);
//             setWithdrawalAmount('');
//         }
//     };

//     const handleAddFunds = async () => {
//         if (!addFundAmount || addFundAmount=='' || addFundAmount <= 0) return showToast('Please enter a valid amount');
//         await handlePayment(addFundAmount, curUser?._id, curUser?.email, curUser?.mobile, () => setWallet((prev) => ({ ...prev, availableAmount: prev.availableAmount + parseFloat(addFundAmount) })));
//         setShowAddFundSection(false);
//         setAddFundAmount('');
//         await getWallet();
//     };
//     const onRefresh = useCallback(async () => {
//         setRefreshing(true);
//         await getWallet();
//         setRefreshing(false);
//     }, []);
    

//     if (loading) {
//         return <ActivityIndicator size="large" color="#d81b60" style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }} />;
//     }

//     return (
//         <ScrollView 
//             refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
//             style={styles.container}>
//             {!wallet ? (
//                 <View style={{ flex: 1, display: "flex", height: height, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
//                     <TouchableOpacity style={styles.simpleButtonContainer} onPress={createWallet}>
//                         <Text style={styles.simpleButtonText}>Create Wallet</Text>
//                     </TouchableOpacity>
//                 </View>
//             ) : (
//                 <View>
//                     <View style={styles.upperContainer}>
//                         <View style={styles.balanceContainer}>
//                             <Text style={{ color: '#888' }}>Available Balance</Text>
//                             <Text style={{ fontSize: 32, fontWeight: 'bold', color: 'white' }}>₹{balance.toFixed(2)}</Text>
//                         </View>
//                         <View style={styles.balanceContainer}>
//                             <Text style={{ color: '#888' }}>Withdrawable Balance</Text>
//                             <Text style={{ fontSize: 32, fontWeight: 'bold', color: 'white' }}>₹{withdrawableAmount.toFixed(2)}</Text>
//                         </View>
//                         <View style={styles.fundButtonsContainer}>
//                             <View style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
//                                 <TouchableOpacity style={styles.fundButtonsBox} onPress={() => {
//                                         setShowAddFundSection(!showAddFundSection);
//                                         setShowWithdrawSection(false);
//                                         setWithdrawalAmount('');
//                                     }}>
//                                     { showAddFundSection
//                                         ? <MaterialCommunityIcons name="close" size={26} color="#d81b60" />
//                                         : <MaterialCommunityIcons name="call-made" size={26} color="#d81b60" />
//                                     }
//                                 </TouchableOpacity>
//                                 <Text style={{ color: 'white' }}>{showAddFundSection ? "Cancel" : "Add Funds"}</Text>
//                             </View>
//                             <View style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
//                                 <TouchableOpacity style={styles.fundButtonsBox} onPress={() => {
//                                     setShowWithdrawSection(!showWithdrawSection)
//                                     setShowAddFundSection(false);
//                                     setAddFundAmount('');
//                                     }}>
//                                     { showWithdrawSection
//                                         ? <MaterialCommunityIcons name="close" size={26} color="#d81b60" />
//                                         : <MaterialCommunityIcons name="call-received" size={26} color="#d81b60" />
//                                     }
//                                 </TouchableOpacity>
//                                 <Text style={{ color: 'white' }}>{showWithdrawSection ? "Cancel" : "Withdraw"}</Text>
//                             </View>
//                         </View>

//                         {showAddFundSection && (
//                             <View style={styles.inputContainer}>
//                                 <Text style={styles.simpleButtonText}>Add Funds</Text>
//                                 <TextInput 
//                                     placeholder="Enter Amount" 
//                                     placeholderTextColor={"#888"}
//                                     keyboardType="numeric" 
//                                     maxLength={10}
//                                     value={addFundAmount} 
//                                     onChangeText={setAddFundAmount} 
//                                     style={styles.inputField} 
//                                 />
//                                 <TouchableOpacity style={styles.simpleButtonContainer} onPress={handleAddFunds}>
//                                     <Text style={styles.simpleButtonText}>Add Funds</Text>
//                                 </TouchableOpacity>
//                             </View>
//                         )}

//                         {showWithdrawSection && (
//                             <View style={styles.inputContainer}>
//                                 <Text style={styles.simpleButtonText}>Withdraw Amount</Text>
//                                 <TextInput 
//                                     placeholder="Enter Amount" 
//                                     placeholderTextColor={"#888"}
//                                     keyboardType="numeric" 
//                                     maxLength={10}
//                                     value={withdrawalAmount} 
//                                     onChangeText={setWithdrawalAmount} 
//                                     style={styles.inputField} 
//                                 />
//                                 <TouchableOpacity style={styles.simpleButtonContainer} onPress={handleWithdraw}>
//                                     <Text style={styles.simpleButtonText}>Withdraw</Text>
//                                 </TouchableOpacity>
//                             </View>
//                         )}
//                     </View>
                    
//                     <View style={styles.lowerContainer}>
//                         { transactions.length > 0 && <Text style={styles.headerText}>Latest Transactions</Text>}
//                         <View>
//                         {transactions.length > 0 ? transactions
//                             .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)) // Sort by timestamp in descending order
//                             .map((transaction, index) => (
//                                 <View key={index} style={styles.transactionCard}>
//                                     <View style={{display: "flex", flexDirection: "row", alignItems: "center", gap: 10, width: "75%"}}>
//                                         <View style={styles.transactionIcon}>
//                                             { transaction?.type === "credit" 
//                                                 ? <MaterialCommunityIcons name="call-made" size={22} color="#d81b60" /> 
//                                                 : <MaterialCommunityIcons name="call-received" size={22} color="#d81b60" /> 
//                                             }
//                                         </View>
//                                         <View style={{maxWidth: "80%"}}>
//                                             { transaction?.type === "debit" 
//                                             ? <Text style={styles.boldText}>Withdrawn</Text>
//                                             : <Text style={styles.boldText}>Credited via {transaction?.method?.source} </Text>
//                                             }
//                                             <Text style={styles.timeText}>{handleFormatDateToString(transaction?.timestamp)} {handleFormatTimeToString(transaction?.timestamp)}</Text>
//                                         </View>
//                                     </View>
//                                     <Text style={styles.transAmountText}>
//                                         {transaction?.type === "credit" ? `+ ₹${transaction?.amount}` : `- ₹${transaction?.amount}`}
//                                     </Text>
//                                 </View>
//                             )) 
//                             : <Text style={styles.alertText}>No transactions found</Text>
//                         }

//                         </View>
//                     </View>
//                 </View>
//             )}
//         </ScrollView>
//     );
// };

// const styles= StyleSheet.create({
//     container: {
//         width: "100%",
//         backgroundColor: "#fff",
//         overflow: "scroll",
//     },
//     upperContainer : {
//         display: 'flex',
//         flexDirection: 'column',
//         alignItems: 'center',
//         justifyContent: 'flex-start',
//         paddingVertical: 50,
//         gap: 30,
//         backgroundColor: "#27262B",
//         borderBottomRightRadius: 20,
//         borderBottomLeftRadius: 20,
//     },
//     balanceContainer: {
//         display: 'flex',
//         flexDirection: 'column',
//         alignItems: 'center',
//         justifyContent: 'flex-start',
//     },
//     fundButtonsContainer: {
//         width: "80%",
//         display: 'flex',
//         flexDirection: 'row',
//         alignItems: 'center',
//         justifyContent: 'space-around',
//         backgroundColor: "#888",
//         borderWidth: 2,
//         borderColor: "#ccc",
//         borderRadius: 15,
//         paddingHorizontal: 25,
//         paddingVertical: 15
//     },
//     fundButtonsBox: {
//         display: 'flex',
//         flexDirection: 'column',
//         alignItems: 'center',
//         justifyContent: 'center',
//         backgroundColor: "#fff",
//         borderRadius: 15,
//         height: 60,
//         width: 60
//     },
//     simpleButtonContainer: {
//         display: 'flex',
//         flexDirection: 'row',
//         alignItems: 'center',
//         justifyContent: 'center',
//         paddingVertical: 12,
//         paddingHorizontal: 40,
//         backgroundColor: '#d81b60',
//         borderRadius: 13
//     },
//     simpleButtonText: {
//         fontSize: 16,
//         color: "#FFF",
//         fontWeight: "700"
//     },
//     lowerContainer: {
//         padding: 20,
//         display: "flex",
//         flexDirection: "column",
//         overflow: "scroll"
//     },
//     headerText: {
//         fontSize: 20,
//         fontWeight: "600",
//         color: "#000",
//         marginBottom: 10,
//     }, 
//     simpleText: {
//         fontSize: 16,
//         color: "#000"
//     },
//     boldText: {
//         fontSize: 16,
//         color: "#000",
//         fontWeight: "600",
//         marginLeft: 10,
//     },
//     alertText: {
//         fontSize: 16,
//         color: "#888",
//         fontWeight: "600",
//         textAlign: "center",
//         paddingVertical: 50
//     },
//     inputContainer: {
//         display: 'flex',
//         flexDirection: 'column',
//         alignItems: 'center',
//         justifyContent: 'center',
//         gap: 10,
//         width: "80%",
//         marginHorizontal: 20,
//     },
//     inputField: {
//         width: "100%",
//         borderWidth: 1,
//         borderColor: "#FFF",
//         borderRadius: 10,
//         paddingVertical: 10,
//         paddingHorizontal: 20,
//         marginBottom: 10,
//         backgroundColor: "#f1f1f1",
//         color: "#000"
//     },
//     transactionCard: {
//         display: 'flex',
//         flexDirection: 'row',
//         alignItems: 'center',
//         justifyContent: 'space-between',
//         paddingVertical: 12,
//         paddingHorizontal: 20,
//         backgroundColor: "#f1f1f1",
//         borderRadius: 10,
//         marginBottom: 10
//     },
//     transactionIcon: {
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'center',
//         backgroundColor: "#FFF",
//         borderRadius: 20,
//         height: 40,
//         width: 40,
//     },
//     transAmountText: {
//         fontSize: 16,
//         color: "#000",
//         backgroundColor: "#fff",
//         paddingHorizontal: 12,
//         paddingVertical: 7,
//         borderRadius: 10
//     },
//     timeText: {
//         fontSize: 13,
//         color: "#888",
//         marginLeft: 10,
//     },
// });

// export default WalletPage;
import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, ScrollView, ActivityIndicator, RefreshControl, StyleSheet, Dimensions, Image } from 'react-native';
import { useSelector } from 'react-redux';
import { handlePayment } from '../../utils/razorpay';
import { RootState } from '../../redux/store';
import { showToast } from '../../utils/error';
import { apiCall } from '../../utils/api';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { handleFormatDateToString } from '../../utils/functions';
const height = Dimensions.get('window').height;

const WalletPage = () => {
    const [wallet, setWallet] = useState(null);
    const [balance, setBalance] = useState(0);
    const [withdrawableAmount, setWithdrawableAmount] = useState(0);
    const [transactions, setTransactions] = useState([]);
    const [showAddFundSection, setShowAddFundSection] = useState(false);
    const [showWithdrawSection, setShowWithdrawSection] = useState(false);
    const [withdrawalAmount, setWithdrawalAmount] = useState('');
    const [addFundAmount, setAddFundAmount] = useState('');
    const [withdrawMethod, setWithdrawMethod] = useState('upi');
    const [lockedAmount, setLockedAmount] = useState(0);
    const [loading, setLoading] = useState(false);
    const curUser = useSelector((state: RootState) => state?.auth?.user);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        if (curUser?._id) {
            getWallet();
        }
    }, [curUser]);

    useEffect(() => {
        if (wallet) {
            setBalance(wallet?.totalAvailableAmount);
            setWithdrawableAmount(wallet?.withdrawableAmount);
            setLockedAmount(wallet?.lockedAmount);
            setTransactions(wallet?.transactions);
        }
        console.log(wallet);
    }, [wallet]);

    const getWallet = async () => {
        try {
            setLoading(true);
            const { data, statusCode } = await apiCall('/wallet/get', "post", { userID: curUser?._id });
            if (statusCode === 200) {
                setWallet(data);
            }
        } catch (error) {
            console.error('Failed to fetch wallet!');
        } finally {
            setLoading(false);
        }
    };

    const createWallet = async () => {
        try {
            setLoading(true);
            const { data, statusCode } = await apiCall('/wallet/create', "post", { userID: curUser?._id });
            if (statusCode === 200 || statusCode === 201) {
                setWallet(data);
                showToast('Wallet setup successful!');
            }
        } catch (error) {
            showToast('Failed to create wallet!');
            console.error('Failed to create wallet!');
        } finally {
            setLoading(false);
        }
    };

    const handleWithdraw = async () => {
        try {
            setLoading(true);
            const { data, statusCode } = await apiCall('/wallet/withdraw', "post", {
                userID: curUser?._id,
                amount: withdrawalAmount,
                method: withdrawMethod,
            });
            if (statusCode === 200) {
                setWallet(data);
                showToast('Withdrawal successful!');
            }
        } catch (error) {
            showToast('Failed to withdraw!');
        } finally {
            setLoading(false);
            setShowWithdrawSection(false);
            setWithdrawalAmount('');
        }
    };

    const handleAddFunds = async () => {
        if (!addFundAmount || addFundAmount === '' || addFundAmount <= 0) return showToast('Please enter a valid amount');
        await handlePayment(addFundAmount, curUser?._id, curUser?.email, curUser?.mobile, () => setWallet((prev) => ({ ...prev, availableAmount: prev.availableAmount + parseFloat(addFundAmount) })));
        setShowAddFundSection(false);
        setAddFundAmount('');
        await getWallet();
    };

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await getWallet();
        setRefreshing(false);
    }, []);

    if (loading) {
        return <ActivityIndicator size="large" color="#4CAF50" style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }} />;
    }

    return (
        <ScrollView
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            style={styles.container}>
            {!wallet ? (
                <View style={{ flex: 1, display: "flex", height: height, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
                    <TouchableOpacity style={styles.simpleButtonContainer} onPress={createWallet}>
                        <Text style={styles.simpleButtonText}>Create Wallet</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <View>
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.headerLeft}>
                            <Image 
                                source={{ uri: curUser?.profileImage || 'https://via.placeholder.com/40' }} 
                                style={styles.profileImage} 
                            />
                            <Text style={styles.welcomeText}>Hello {curUser?.name || 'User'}</Text>
                        </View>
                        <TouchableOpacity style={styles.notificationButton}>
                            <MaterialCommunityIcons name="bell-outline" size={24} color="#000" />
                        </TouchableOpacity>
                    </View>

                    {/* Wallet Cards */}
                    <View style={styles.cardContainer}>
                        {/* Available Balance Card */}
                        <View style={styles.balanceCard}>
                            <View style={styles.balanceCardContent}>
                                <Text style={styles.balanceLabel}>Available balance</Text>
                                <Text style={styles.balanceAmount}>₹ {balance?.toFixed(2)}</Text>
                            </View>
                            <View style={styles.walletIconContainer}>
                                <MaterialCommunityIcons name="wallet-outline" size={26} color="#fff" />
                            </View>
                        </View>
                        <View style={styles.balanceCard}>
                            <View style={styles.balanceCardContent}>
                                <Text style={styles.balanceLabel}>Locked Amount</Text>
                                <Text style={styles.balanceAmount}>₹ {lockedAmount?.toFixed(2)}</Text>
                            </View>
                            <View style={styles.walletIconContainer}>
                                <MaterialCommunityIcons name="wallet-outline" size={26} color="#fff" />
                            </View>
                        </View>

                        {/* Withdrawable Money Card */}
                        <View style={styles.withdrawableCard}>
                            <Text style={styles.withdrawableLabel}>Withdrawable Money</Text>
                            <Text style={styles.withdrawableAmount}>₹ {withdrawableAmount.toFixed(2)}</Text>
                        </View>

                        {/* Action Buttons */}
                        <View style={styles.actionButtonsContainer}>
                            <TouchableOpacity style={styles.actionButton}
                            onPress={()=>{
                                setShowAddFundSection(!showAddFundSection);
                                setShowWithdrawSection(false);
                            }}>
                                <View style={styles.actionButtonIcon}>
                                    <MaterialCommunityIcons name="currency-usd" size={22} color="#000" />
                                </View>
                                <Text style={styles.actionButtonText}>Request</Text>
                            </TouchableOpacity>

                            <TouchableOpacity 
                                style={styles.actionButton}
                                onPress={() => {
                                    setShowWithdrawSection(!showWithdrawSection);
                                    setShowAddFundSection(false);
                                }}
                            >
                                <View style={styles.actionButtonIcon}>
                                    <MaterialCommunityIcons name="bank-transfer-out" size={22} color="#000" />
                                </View>
                                <Text style={styles.actionButtonText}>Withdraw</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.actionButton}>
                                <View style={styles.actionButtonIcon}>
                                    <MaterialCommunityIcons name="qrcode" size={22} color="#000" />
                                </View>
                                <Text style={styles.actionButtonText}>QR</Text>
                            </TouchableOpacity>

                            <TouchableOpacity 
                                style={styles.actionButton}
                                onPress={() => {
                                    setShowAddFundSection(!showAddFundSection);
                                    setShowWithdrawSection(false);
                                }}
                            >
                                <View style={styles.actionButtonIcon}>
                                    <MaterialCommunityIcons name="bank-transfer-in" size={22} color="#000" />
                                </View>
                                <Text style={styles.actionButtonText}>UPI</Text>
                            </TouchableOpacity>
                        </View>

                        {showAddFundSection && (
                            <View style={styles.inputContainer}>
                                <Text style={styles.inputLabel}>Add Funds</Text>
                                <TextInput 
                                    placeholder="Enter Amount" 
                                    placeholderTextColor="#888"
                                    keyboardType="numeric" 
                                    maxLength={10}
                                    value={addFundAmount} 
                                    onChangeText={setAddFundAmount} 
                                    style={styles.inputField} 
                                />
                                <TouchableOpacity style={styles.actionSubmitButton} onPress={handleAddFunds}>
                                    <Text style={styles.actionSubmitButtonText}>Add Funds</Text>
                                </TouchableOpacity>
                            </View>
                        )}

                        {showWithdrawSection && (
                            <View style={styles.inputContainer}>
                                <Text style={styles.inputLabel}>Withdraw Amount</Text>
                                <TextInput 
                                    placeholder="Enter Amount" 
                                    placeholderTextColor="#888"
                                    keyboardType="numeric" 
                                    maxLength={10}
                                    value={withdrawalAmount} 
                                    onChangeText={setWithdrawalAmount} 
                                    style={styles.inputField} 
                                />
                                <TouchableOpacity style={styles.actionSubmitButton} onPress={handleWithdraw}>
                                    <Text style={styles.actionSubmitButtonText}>Withdraw</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
                    
                    {/* Transactions Section */}
                    <View style={styles.transactionsContainer}>
                        <View style={styles.transactionsHeader}>
                            <Text style={styles.transactionsTitle}>Latest payments</Text>
                            <TouchableOpacity style={styles.seeAllButton}>
                                <Text style={styles.seeAllButtonText}>See all</Text>
                            </TouchableOpacity>
                        </View>

                        {transactions.length > 0 ? (
                            transactions
                                .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                                .map((transaction, index) => (
                                    <View key={index} style={styles.transactionItem}>
                                        <View style={styles.transactionLeftContent}>
                                            <View style={styles.transactionAvatar}>
                                                {/* You can replace this with an actual avatar if available */}
                                            </View>
                                            <View style={styles.transactionInfo}>
                                                <Text style={styles.transactionName}>
                                                    {transaction.recipientName || "Transaction"}
                                                </Text>
                                                <Text style={styles.transactionDate}>
                                                    {handleFormatDateToString(transaction?.timestamp)}
                                                </Text>
                                            </View>
                                        </View>
                                        <Text style={[
                                            styles.transactionAmount,
                                            transaction?.type === "credit" ? styles.creditAmount : {}
                                        ]}>
                                            {transaction?.type === "credit" ? "+" : ""} ₹{transaction?.amount}
                                        </Text>
                                    </View>
                                ))
                        ) : (
                            <Text style={styles.noTransactionsText}>No transactions found</Text>
                        )}
                    </View>
                </View>
            )}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#f5f5f5",
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#fff',
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    profileImage: {
        width: 36,
        height: 36,
        borderRadius: 18,
        marginRight: 10,
    },
    welcomeText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#000',
    },
    notificationButton: {
        padding: 8,
    },
    cardContainer: {
        //paddingHorizontal: 16,
      //  paddingTop: 16,
        borderTopWidth: 1,
        borderLeftWidth: 1,
        borderRightWidth: 3,
        borderBottomWidth: 3,
        borderRadius:20,
        backgroundColor:'#FCF7F1'
       // borderColor: '#ccc',
    },
    balanceCard: {
        backgroundColor: '#1C9E5E',
        borderRadius: 20,
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
         borderTopWidth:1,
         borderLeftWidth:1,
        borderRightWidth:3,
         borderBottomWidth:3,
         marginTop:3,
         
         
    },
    balanceCardContent: {
        flex: 1,
        // borderTopWidth:1,
        // borderLeftWidth:1,
        // borderRightWidth:3,
        // borderBottomWidth:3,
    },
    balanceLabel: {
        fontSize: 14,
        color: '#fff',
        opacity: 0.8,
    },
    balanceAmount: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
        marginTop: 4,
    },
    walletIconContainer: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        padding: 8,
        borderRadius: 12,
    },
    withdrawableCard: {
      //  backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        marginTop: 12,
    },
    withdrawableLabel: {
        fontSize: 14,
        color: '#212121',
    },
    withdrawableAmount: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#000',
        marginTop: 4,
    },
    actionButtonsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        //backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        marginTop: 12,
    },
    actionButton: {
        alignItems: 'center',
        width: '22%',
    },
    actionButtonIcon: {
        backgroundColor: '#fff',
        padding: 10,
        borderRadius: 12,
        marginBottom: 8,
        borderTopWidth:1,
        borderLeftWidth:1,
        borderRightWidth:3,
        borderBottomWidth:3,
    },
    actionButtonText: {
        fontSize: 12,
        color: '#000',
    },
    inputContainer: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 16,
        marginTop: 12,
    },
    inputLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
        marginBottom: 12,
    },
    inputField: {
        backgroundColor: '#f5f5f5',
        borderRadius: 12,
        padding: 12,
        fontSize: 16,
        color: '#000',
    },
    actionSubmitButton: {
        backgroundColor: '#4CAF50',
        borderRadius: 12,
        padding: 12,
        alignItems: 'center',
        marginTop: 12,
    },
    actionSubmitButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    transactionsContainer: {
      //  backgroundColor: '#fff',
        borderRadius: 16,
        margin: 7,
        padding: 7,
    },
    transactionsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    transactionsTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
    },
    seeAllButton: {
        backgroundColor: '#4CAF50',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    seeAllButtonText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '500',
    },
    transactionItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    transactionLeftContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    transactionAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#f0f0f0',
        marginRight: 12,
    },
    transactionInfo: {
        justifyContent: 'center',
    },
    transactionName: {
        fontSize: 14,
        fontWeight: '500',
        color: '#000',
    },
    transactionDate: {
        fontSize: 12,
        color: '#888',
        marginTop: 2,
    },
    transactionAmount: {
        fontSize: 14,
        fontWeight: '600',
        color: '#000',
    },
    creditAmount: {
        color: '#4CAF50',
    },
    noTransactionsText: {
        textAlign: 'center',
        color: '#888',
        paddingVertical: 20,
    },
    simpleButtonContainer: {
        padding: 16,
        backgroundColor: '#4CAF50',
        borderRadius: 12,
        alignItems: 'center',
    },
    simpleButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});

export default WalletPage;
