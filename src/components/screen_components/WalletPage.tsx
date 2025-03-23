import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, ScrollView, ActivityIndicator, RefreshControl , StyleSheet, Dimensions } from 'react-native';
import { useSelector } from 'react-redux';
import { handlePayment } from '../../utils/razorpay';
import { RootState } from '../../redux/store';
import { showToast } from '../../utils/error';
import { apiCall } from '../../utils/api';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { handleFormatDateToString, handleFormatTimeToString } from '../../utils/functions';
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
            setBalance(wallet?.availableAmount);
            setWithdrawableAmount(wallet?.withdrawableAmount);
            setTransactions(wallet?.transactions);
        }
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
        if (!addFundAmount || addFundAmount=='' || addFundAmount <= 0) return showToast('Please enter a valid amount');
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
        return <ActivityIndicator size="large" color="#d81b60" style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }} />;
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
                    <View style={styles.upperContainer}>
                        <View style={styles.balanceContainer}>
                            <Text style={{ color: '#888' }}>Available Balance</Text>
                            <Text style={{ fontSize: 32, fontWeight: 'bold', color: 'white' }}>₹{balance.toFixed(2)}</Text>
                        </View>
                        <View style={styles.balanceContainer}>
                            <Text style={{ color: '#888' }}>Withdrawable Balance</Text>
                            <Text style={{ fontSize: 32, fontWeight: 'bold', color: 'white' }}>₹{withdrawableAmount.toFixed(2)}</Text>
                        </View>
                        <View style={styles.fundButtonsContainer}>
                            <View style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                                <TouchableOpacity style={styles.fundButtonsBox} onPress={() => {
                                        setShowAddFundSection(!showAddFundSection);
                                        setShowWithdrawSection(false);
                                        setWithdrawalAmount('');
                                    }}>
                                    { showAddFundSection
                                        ? <MaterialCommunityIcons name="close" size={26} color="#d81b60" />
                                        : <MaterialCommunityIcons name="call-made" size={26} color="#d81b60" />
                                    }
                                </TouchableOpacity>
                                <Text style={{ color: 'white' }}>{showAddFundSection ? "Cancel" : "Add Funds"}</Text>
                            </View>
                            <View style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                                <TouchableOpacity style={styles.fundButtonsBox} onPress={() => {
                                    setShowWithdrawSection(!showWithdrawSection)
                                    setShowAddFundSection(false);
                                    setAddFundAmount('');
                                    }}>
                                    { showWithdrawSection
                                        ? <MaterialCommunityIcons name="close" size={26} color="#d81b60" />
                                        : <MaterialCommunityIcons name="call-received" size={26} color="#d81b60" />
                                    }
                                </TouchableOpacity>
                                <Text style={{ color: 'white' }}>{showWithdrawSection ? "Cancel" : "Withdraw"}</Text>
                            </View>
                        </View>

                        {showAddFundSection && (
                            <View style={styles.inputContainer}>
                                <Text style={styles.simpleButtonText}>Add Funds</Text>
                                <TextInput 
                                    placeholder="Enter Amount" 
                                    placeholderTextColor={"#888"}
                                    keyboardType="numeric" 
                                    maxLength={10}
                                    value={addFundAmount} 
                                    onChangeText={setAddFundAmount} 
                                    style={styles.inputField} 
                                />
                                <TouchableOpacity style={styles.simpleButtonContainer} onPress={handleAddFunds}>
                                    <Text style={styles.simpleButtonText}>Add Funds</Text>
                                </TouchableOpacity>
                            </View>
                        )}

                        {showWithdrawSection && (
                            <View style={styles.inputContainer}>
                                <Text style={styles.simpleButtonText}>Withdraw Amount</Text>
                                <TextInput 
                                    placeholder="Enter Amount" 
                                    placeholderTextColor={"#888"}
                                    keyboardType="numeric" 
                                    maxLength={10}
                                    value={withdrawalAmount} 
                                    onChangeText={setWithdrawalAmount} 
                                    style={styles.inputField} 
                                />
                                <TouchableOpacity style={styles.simpleButtonContainer} onPress={handleWithdraw}>
                                    <Text style={styles.simpleButtonText}>Withdraw</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
                    
                    <View style={styles.lowerContainer}>
                        { transactions.length > 0 && <Text style={styles.headerText}>Latest Transactions</Text>}
                        <View>
                        {transactions.length > 0 ? transactions
                            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)) // Sort by timestamp in descending order
                            .map((transaction, index) => (
                                <View key={index} style={styles.transactionCard}>
                                    <View style={{display: "flex", flexDirection: "row", alignItems: "center", gap: 10, width: "75%"}}>
                                        <View style={styles.transactionIcon}>
                                            { transaction?.type === "credit" 
                                                ? <MaterialCommunityIcons name="call-made" size={22} color="#d81b60" /> 
                                                : <MaterialCommunityIcons name="call-received" size={22} color="#d81b60" /> 
                                            }
                                        </View>
                                        <View style={{maxWidth: "80%"}}>
                                            { transaction?.type === "debit" 
                                            ? <Text style={styles.boldText}>Withdrawn</Text>
                                            : <Text style={styles.boldText}>Credited via {transaction?.method?.source} </Text>
                                            }
                                            <Text style={styles.timeText}>{handleFormatDateToString(transaction?.timestamp)} {handleFormatTimeToString(transaction?.timestamp)}</Text>
                                        </View>
                                    </View>
                                    <Text style={styles.transAmountText}>
                                        {transaction?.type === "credit" ? `+ ₹${transaction?.amount}` : `- ₹${transaction?.amount}`}
                                    </Text>
                                </View>
                            )) 
                            : <Text style={styles.alertText}>No transactions found</Text>
                        }

                        </View>
                    </View>
                </View>
            )}
        </ScrollView>
    );
};

const styles= StyleSheet.create({
    container: {
        width: "100%",
        backgroundColor: "#fff",
        overflow: "scroll",
    },
    upperContainer : {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
        paddingVertical: 50,
        gap: 30,
        backgroundColor: "#27262B",
        borderBottomRightRadius: 20,
        borderBottomLeftRadius: 20,
    },
    balanceContainer: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'flex-start',
    },
    fundButtonsContainer: {
        width: "80%",
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        backgroundColor: "#888",
        borderWidth: 2,
        borderColor: "#ccc",
        borderRadius: 15,
        paddingHorizontal: 25,
        paddingVertical: 15
    },
    fundButtonsBox: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: "#fff",
        borderRadius: 15,
        height: 60,
        width: 60
    },
    simpleButtonContainer: {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        paddingHorizontal: 40,
        backgroundColor: '#d81b60',
        borderRadius: 13
    },
    simpleButtonText: {
        fontSize: 16,
        color: "#FFF",
        fontWeight: "700"
    },
    lowerContainer: {
        padding: 20,
        display: "flex",
        flexDirection: "column",
        overflow: "scroll"
    },
    headerText: {
        fontSize: 20,
        fontWeight: "600",
        color: "#000",
        marginBottom: 10,
    }, 
    simpleText: {
        fontSize: 16,
        color: "#000"
    },
    boldText: {
        fontSize: 16,
        color: "#000",
        fontWeight: "600",
        marginLeft: 10,
    },
    alertText: {
        fontSize: 16,
        color: "#888",
        fontWeight: "600",
        textAlign: "center",
        paddingVertical: 50
    },
    inputContainer: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
        width: "80%",
        marginHorizontal: 20,
    },
    inputField: {
        width: "100%",
        borderWidth: 1,
        borderColor: "#FFF",
        borderRadius: 10,
        paddingVertical: 10,
        paddingHorizontal: 20,
        marginBottom: 10,
        backgroundColor: "#f1f1f1",
        color: "#000"
    },
    transactionCard: {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 12,
        paddingHorizontal: 20,
        backgroundColor: "#f1f1f1",
        borderRadius: 10,
        marginBottom: 10
    },
    transactionIcon: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: "#FFF",
        borderRadius: 20,
        height: 40,
        width: 40,
    },
    transAmountText: {
        fontSize: 16,
        color: "#000",
        backgroundColor: "#fff",
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 10
    },
    timeText: {
        fontSize: 13,
        color: "#888",
        marginLeft: 10,
    },
});

export default WalletPage;
