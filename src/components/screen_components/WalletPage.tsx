import React, { useCallback, useEffect, useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    TextInput,
    ScrollView,
    ActivityIndicator,
    RefreshControl,
    StyleSheet,
    Dimensions,
    Image,
    Modal,
    Switch
} from 'react-native';
import { useSelector } from 'react-redux';
import {
    handlePayment,
    addBankAccount,
    addUPIAccount,
    initiateWithdrawal,
    checkWithdrawalStatus
} from '../../utils/razorpay';
import { RootState } from '../../redux/store';
import { showToast } from '../../utils/error';
import { apiCall } from '../../utils/api';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { handleFormatDateToString, handleFormatTimeToString } from '../../utils/functions';

const { height, width } = Dimensions.get('window');

const WalletPage = () => {
    const [wallet, setWallet] = useState(null);
    const [balance, setBalance] = useState(0);
    const [withdrawableAmount, setWithdrawableAmount] = useState(0);
    const [transactions, setTransactions] = useState([]);
    const [showAddFundSection, setShowAddFundSection] = useState(false);
    const [showWithdrawSection, setShowWithdrawSection] = useState(false);
    const [withdrawalAmount, setWithdrawalAmount] = useState('');
    const [addFundAmount, setAddFundAmount] = useState('');
    const [withdrawMethod, setWithdrawMethod] = useState('IMPS');
    const [lockedAmount, setLockedAmount] = useState(0);
    const [loading, setLoading] = useState(false);
    const curUser = useSelector((state: RootState) => state?.auth?.user);
    const [refreshing, setRefreshing] = useState(false);

    // Bank account details
    const [showBankDetailsModal, setShowBankDetailsModal] = useState(false);
    const [accountNumber, setAccountNumber] = useState('');
    const [confirmAccountNumber, setConfirmAccountNumber] = useState('');
    const [ifscCode, setIfscCode] = useState('');
    const [accountHolderName, setAccountHolderName] = useState('');
    const [accountType, setAccountType] = useState('savings');

    // UPI details
    const [showUpiDetailsModal, setShowUpiDetailsModal] = useState(false);
    const [upiId, setUpiId] = useState('');

    // Withdrawal method selection
    const [showWithdrawMethodModal, setShowWithdrawMethodModal] = useState(false);
    const [isSavingsAccount, setIsSavingsAccount] = useState(true);

    useEffect(() => {
        if (curUser?._id) {
            getWallet();
        }
    }, [curUser]);

    useEffect(() => {
        if (wallet) {
            setBalance((wallet?.earnAmount || 0) + (wallet?.addedAmount || 0) || wallet?.totalAvailableAmount);
            setWithdrawableAmount(wallet?.withdrawableAmount || 0);
            setLockedAmount(wallet?.lockedAmount);
            setTransactions(wallet?.transactions || []);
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
        if (!withdrawalAmount || parseFloat(withdrawalAmount) <= 0) {
            return showToast('Please enter a valid amount');
        }

        if (parseFloat(withdrawalAmount) > withdrawableAmount) {
            return showToast('Insufficient withdrawable balance');
        }

        try {
            setLoading(true);

            // Use the Razorpay payout API
            await initiateWithdrawal(
                curUser?._id,
                parseFloat(withdrawalAmount),
                withdrawMethod,
                async (data) => {
                    // On successful withdrawal initiation
                    await getWallet(); // Refresh wallet data
                }
            );
        } catch (error) {
            showToast('Failed to withdraw!');
            console.error('Withdrawal error:', error);
        } finally {
            setLoading(false);
            setShowWithdrawSection(false);
            setWithdrawalAmount('');
        }
    };

    const handleAddFunds = async () => {
        if (!addFundAmount || addFundAmount === '' || parseFloat(addFundAmount) <= 0) {
            return showToast('Please enter a valid amount');
        }

        try {
            await handlePayment(
                addFundAmount,
                curUser?._id,
                curUser?.email,
                curUser?.mobile,
                async () => {
                    await getWallet(); // Refresh wallet data after successful payment
                }
            );
            setShowAddFundSection(false);
            setAddFundAmount('');
        } catch (error) {
            console.error('Add funds error:', error);
        }
    };

    const handleAddBankAccount = async () => {
        if (!accountNumber || !confirmAccountNumber || !ifscCode || !accountHolderName) {
            return showToast('Please fill all required fields');
        }

        if (accountNumber !== confirmAccountNumber) {
            return showToast('Account numbers do not match');
        }

        try {
            setLoading(true);
            const response = await addBankAccount(
                curUser?._id,
                {
                    accountNumber,
                    ifscCode,
                    accountHolderName,
                    accountType: isSavingsAccount ? 'savings' : 'current'
                },
                () => {
                    setShowBankDetailsModal(false);
                    // Reset form fields
                    setAccountNumber('');
                    setConfirmAccountNumber('');
                    setIfscCode('');
                    setAccountHolderName('');
                    setIsSavingsAccount(true);
                }
            );
            console.log('Bank account API Resp:', response);
        } catch (error) {
            console.error('Add bank account error:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddUpiAccount = async () => {
        if (!upiId) {
            return showToast('Please enter a valid UPI ID');
        }

        try {
            setLoading(true);
            const response = await addUPIAccount(
                curUser?._id,
                upiId,
                () => {
                    setShowUpiDetailsModal(false);
                    setUpiId('');
                }
            );
            console.log('UPI Resp:', response);
        } catch (error) {
            console.error('Add UPI account error:', error);
        } finally {
            setLoading(false);
        }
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
                                source={{ uri: curUser?.profileID?.profilePic || 'https://via.placeholder.com/40' }}
                                style={styles.profileImage}
                            />
                            <Text style={styles.welcomeText}>Hello {curUser?.username?.slice(0, curUser?.username.indexOf(' ')) || 'User'}</Text>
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
                                <Text style={styles.balanceAmount}>₹ {balance?.toLocaleString('en-IN')}</Text>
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
                                <Text style={styles.actionButtonText}>Add Money</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.actionButton}
                                onPress={() => {
                                    setShowWithdrawMethodModal(true);
                                }}
                            >
                                <View style={styles.actionButtonIcon}>
                                    <MaterialCommunityIcons name="bank-transfer-out" size={22} color="#000" />
                                </View>
                                <Text style={styles.actionButtonText}>Withdraw</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.actionButton}
                                onPress={() => setShowBankDetailsModal(true)}
                            >
                                <View style={styles.actionButtonIcon}>
                                    <MaterialCommunityIcons name="bank-outline" size={22} color="#000" />
                                </View>
                                <Text style={styles.actionButtonText}>Bank</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.actionButton}
                                onPress={() => setShowUpiDetailsModal(true)}
                            >
                                <View style={styles.actionButtonIcon}>
                                    <MaterialCommunityIcons name="qrcode" size={22} color="#000" />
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
                                <View style={styles.withdrawMethodSelector}>
                                    <Text style={styles.withdrawMethodLabel}>Withdrawal Method:</Text>
                                    <Text style={styles.withdrawMethodValue}>{withdrawMethod}</Text>
                                </View>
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
                                .slice(0, 5) // Show only the 5 most recent transactions
                                .map((transaction, index) => (
                                    <View key={index} style={styles.transactionItem}>
                                        <View style={styles.transactionLeftContent}>
                                            <View style={[
                                                styles.transactionIconContainer,
                                                transaction?.type === "credit" ? styles.creditIconContainer : styles.debitIconContainer
                                            ]}>
                                                <MaterialCommunityIcons
                                                    name={transaction?.type === "credit" ? "bank-transfer-in" : "bank-transfer-out"}
                                                    size={20}
                                                    color="#fff"
                                                />
                                            </View>
                                            <View style={styles.transactionInfo}>
                                                <Text style={styles.transactionName}>
                                                    {transaction?.type === "credit"
                                                        ? "Money Added"
                                                        : transaction?.transactionType === "payout"
                                                            ? "Withdrawal"
                                                            : "Payment"}
                                                </Text>
                                                <Text style={styles.transactionDate}>
                                                    {handleFormatDateToString(transaction?.timestamp)} {handleFormatTimeToString(transaction?.timestamp)}
                                                </Text>
                                            </View>
                                        </View>
                                        <Text style={[
                                            styles.transactionAmount,
                                            transaction?.type === "credit" ? styles.creditAmount : styles.debitAmount
                                        ]}>
                                            {transaction?.type === "credit" ? "+" : "-"} ₹{transaction?.amount}
                                        </Text>
                                    </View>
                                ))
                        ) : (
                            <Text style={styles.noTransactionsText}>No transactions found</Text>
                        )}
                    </View>
                </View>
            )}

            {/* Bank Details Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={showBankDetailsModal}
                onRequestClose={() => setShowBankDetailsModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Add Bank Account</Text>
                            <TouchableOpacity onPress={() => setShowBankDetailsModal(false)}>
                                <MaterialCommunityIcons name="close" size={24} color="#000" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={styles.modalContent}>
                            <Text style={styles.inputLabel}>Account Holder Name</Text>
                            <TextInput
                                placeholder="Enter full name as per bank records"
                                placeholderTextColor="#888"
                                value={accountHolderName}
                                onChangeText={setAccountHolderName}
                                style={styles.inputField}
                            />

                            <Text style={styles.inputLabel}>Account Number</Text>
                            <TextInput
                                placeholder="Enter account number"
                                placeholderTextColor="#888"
                                keyboardType="numeric"
                                value={accountNumber}
                                onChangeText={setAccountNumber}
                                style={styles.inputField}
                            />

                            <Text style={styles.inputLabel}>Confirm Account Number</Text>
                            <TextInput
                                placeholder="Re-enter account number"
                                placeholderTextColor="#888"
                                keyboardType="numeric"
                                value={confirmAccountNumber}
                                onChangeText={setConfirmAccountNumber}
                                style={styles.inputField}
                            />

                            <Text style={styles.inputLabel}>IFSC Code</Text>
                            <TextInput
                                placeholder="Enter IFSC code"
                                placeholderTextColor="#888"
                                autoCapitalize="characters"
                                value={ifscCode}
                                onChangeText={setIfscCode}
                                style={styles.inputField}
                            />

                            <View style={styles.accountTypeContainer}>
                                <Text style={styles.inputLabel}>Account Type</Text>
                                <View style={styles.switchContainer}>
                                    <Text style={isSavingsAccount ? styles.activeAccountType : styles.inactiveAccountType}>Savings</Text>
                                    <Switch
                                        trackColor={{ false: "#4CAF50", true: "#4CAF50" }}
                                        thumbColor={isSavingsAccount ? "#fff" : "#fff"}
                                        ios_backgroundColor="#3e3e3e"
                                        onValueChange={() => setIsSavingsAccount(!isSavingsAccount)}
                                        value={!isSavingsAccount}
                                    />
                                    <Text style={!isSavingsAccount ? styles.activeAccountType : styles.inactiveAccountType}>Current</Text>
                                </View>
                            </View>

                            <TouchableOpacity
                                style={styles.actionSubmitButton}
                                onPress={handleAddBankAccount}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator size="small" color="#fff" />
                                ) : (
                                    <Text style={styles.actionSubmitButtonText}>Add Bank Account</Text>
                                )}
                            </TouchableOpacity>
                        </ScrollView>
                    </View>
                </View>
            </Modal>

            {/* UPI Details Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={showUpiDetailsModal}
                onRequestClose={() => setShowUpiDetailsModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Add UPI ID</Text>
                            <TouchableOpacity onPress={() => setShowUpiDetailsModal(false)}>
                                <MaterialCommunityIcons name="close" size={24} color="#000" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.modalContent}>
                            <Text style={styles.inputLabel}>UPI ID</Text>
                            <TextInput
                                placeholder="Enter your UPI ID (e.g. name@upi)"
                                placeholderTextColor="#888"
                                value={upiId}
                                onChangeText={setUpiId}
                                style={styles.inputField}
                                autoCapitalize="none"
                            />

                            <TouchableOpacity
                                style={styles.actionSubmitButton}
                                onPress={handleAddUpiAccount}
                                disabled={loading}
                            >
                                {loading ? (
                                    <ActivityIndicator size="small" color="#fff" />
                                ) : (
                                    <Text style={styles.actionSubmitButtonText}>Add UPI ID</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Withdraw Method Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={showWithdrawMethodModal}
                onRequestClose={() => setShowWithdrawMethodModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Select Withdrawal Method</Text>
                            <TouchableOpacity onPress={() => setShowWithdrawMethodModal(false)}>
                                <MaterialCommunityIcons name="close" size={24} color="#000" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.modalContent}>
                            <TouchableOpacity
                                style={styles.withdrawMethodOption}
                                onPress={() => {
                                    setWithdrawMethod('IMPS');
                                    setShowWithdrawMethodModal(false);
                                    setShowWithdrawSection(true);
                                    setShowAddFundSection(false);
                                }}
                            >
                                <View style={styles.withdrawMethodIconContainer}>
                                    <MaterialCommunityIcons name="bank-outline" size={24} color="#4CAF50" />
                                </View>
                                <View style={styles.withdrawMethodDetails}>
                                    <Text style={styles.withdrawMethodTitle}>IMPS</Text>
                                    <Text style={styles.withdrawMethodDescription}>Instant transfer to bank account</Text>
                                </View>
                                {withdrawMethod === 'IMPS' && (
                                    <MaterialCommunityIcons name="check-circle" size={24} color="#4CAF50" />
                                )}
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.withdrawMethodOption}
                                onPress={() => {
                                    setWithdrawMethod('NEFT');
                                    setShowWithdrawMethodModal(false);
                                    setShowWithdrawSection(true);
                                    setShowAddFundSection(false);
                                }}
                            >
                                <View style={styles.withdrawMethodIconContainer}>
                                    <MaterialCommunityIcons name="bank-outline" size={24} color="#4CAF50" />
                                </View>
                                <View style={styles.withdrawMethodDetails}>
                                    <Text style={styles.withdrawMethodTitle}>NEFT</Text>
                                    <Text style={styles.withdrawMethodDescription}>Standard bank transfer (may take time)</Text>
                                </View>
                                {withdrawMethod === 'NEFT' && (
                                    <MaterialCommunityIcons name="check-circle" size={24} color="#4CAF50" />
                                )}
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.withdrawMethodOption}
                                onPress={() => {
                                    setWithdrawMethod('UPI');
                                    setShowWithdrawMethodModal(false);
                                    setShowWithdrawSection(true);
                                    setShowAddFundSection(false);
                                }}
                            >
                                <View style={styles.withdrawMethodIconContainer}>
                                    <MaterialCommunityIcons name="qrcode" size={24} color="#4CAF50" />
                                </View>
                                <View style={styles.withdrawMethodDetails}>
                                    <Text style={styles.withdrawMethodTitle}>UPI</Text>
                                    <Text style={styles.withdrawMethodDescription}>Instant transfer to UPI ID</Text>
                                </View>
                                {withdrawMethod === 'UPI' && (
                                    <MaterialCommunityIcons name="check-circle" size={24} color="#4CAF50" />
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        width: width,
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
        backgroundColor: '#FCF7F1',
        borderTopWidth: 1,
        borderLeftWidth: 1,
        borderRightWidth: 3,
        borderBottomWidth: 3,
        borderRadius: 20,
        margin: 10,
        padding: 15,
    },
    balanceCard: {
        backgroundColor: '#1C9E5E',
        borderRadius: 20,
        padding: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderLeftWidth: 1,
        borderRightWidth: 3,
        borderBottomWidth: 3,
    },
    balanceCardContent: {
        flex: 1,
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
        borderTopWidth: 1,
        borderLeftWidth: 1,
        borderRightWidth: 3,
        borderBottomWidth: 3,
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
        marginBottom: 16,
    },
    withdrawMethodSelector: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    withdrawMethodLabel: {
        fontSize: 14,
        color: '#000',
    },
    withdrawMethodValue: {
        fontSize: 14,
        fontWeight: '600',
        color: '#4CAF50',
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
        borderRadius: 16,
        margin: 10,
        padding: 15,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderLeftWidth: 1,
        borderRightWidth: 3,
        borderBottomWidth: 3,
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
    // ... existing code ...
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
    transactionIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#f0f0f0',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    creditIconContainer: {
        backgroundColor: 'rgba(76, 175, 80, 0.1)',
    },
    debitIconContainer: {
        backgroundColor: 'rgba(244, 67, 54, 0.1)',
    },
    debitAmount: {
        color: '#F44336',
    },
    // Modal styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modalContainer: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        paddingBottom: 20,
        maxHeight: height * 0.8,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#000',
    },
    modalContent: {
        padding: 16,
    },
    accountTypeContainer: {
        marginBottom: 16,
    },
    switchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
    },
    activeAccountType: {
        fontSize: 14,
        fontWeight: '600',
        color: '#4CAF50',
        marginHorizontal: 8,
    },
    inactiveAccountType: {
        fontSize: 14,
        color: '#888',
        marginHorizontal: 8,
    },
    withdrawMethodOption: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    withdrawMethodIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(76, 175, 80, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    withdrawMethodDetails: {
        flex: 1,
    },
    withdrawMethodTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000',
    },
    withdrawMethodDescription: {
        fontSize: 12,
        color: '#888',
        marginTop: 2,
    }
});

export default WalletPage;