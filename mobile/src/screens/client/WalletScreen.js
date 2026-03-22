import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  TextInput,
  Modal,
  ActivityIndicator,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';
import API from '@api';
import {fetchWalletSuccess, fetchWalletStart, fetchWalletError} from '@redux/slices/walletSlice';

const WalletScreen = ({navigation}) => {
  const dispatch = useDispatch();
  const wallet = useSelector(state => state.wallet);
  const [isLoading, setIsLoading] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [bankAccount, setBankAccount] = useState(null);
  const [showBankModal, setShowBankModal] = useState(false);
  const [bankForm, setBankForm] = useState({
    bankName: '',
    accountNumber: '',
    cardNumber: '',
    holderName: '',
  });

  useEffect(() => {
    loadWalletData();
  }, []);

  const loadWalletData = async () => {
    try {
      dispatch(fetchWalletStart());
      const response = await API.getWallet();
      dispatch(fetchWalletSuccess(response.data));
      
      const bankResponse = await API.getBankAccount();
      setBankAccount(bankResponse.data.bankAccount);
    } catch (error) {
      dispatch(fetchWalletError(error.message));
    }
  };

  const handleWithdraw = async () => {
    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
      Alert.alert('Ошибка', 'Введите корректную сумму');
      return;
    }

    if (!bankAccount || !bankAccount.isVerified) {
      Alert.alert('Ошибка', 'Пожалуйста, сначала добавьте и подтвердите банковский счет');
      return;
    }

    setIsLoading(true);
    try {
      const response = await API.withdrawCashback(parseFloat(withdrawAmount), bankAccount);
      Alert.alert('Успех', 'Заявка на вывод принята. Средства поступят на счет в течение 1-3 дней');
      setWithdrawAmount('');
      setShowWithdrawModal(false);
      loadWalletData();
    } catch (error) {
      Alert.alert('Ошибка', error.response?.data?.message || 'Не удалось обработать вывод');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateBankAccount = async () => {
    if (!bankForm.bankName || !bankForm.accountNumber || !bankForm.holderName) {
      Alert.alert('Ошибка', 'Пожалуйста, заполните все поля');
      return;
    }

    setIsLoading(true);
    try {
      await API.updateBankAccount(bankForm);
      Alert.alert('Успех', 'Банковский счет обновлен. Требует подтверждения от администратора');
      setShowBankModal(false);
      loadWalletData();
    } catch (error) {
      Alert.alert('Ошибка', 'Не удалось обновить данные');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Cashback Stats */}
      <View style={styles.statsSection}>
        <View style={styles.statBox}>
          <Icon name="cash" size={32} color="#4CAF50" />
          <Text style={styles.statLabel}>Текущий кэшбек</Text>
          <Text style={styles.statValue}>{wallet?.cashbackBalance || 0}₽</Text>
        </View>
        <View style={styles.statBox}>
          <Icon name="arrow-up" size={32} color="#2196F3" />
          <Text style={styles.statLabel}>Всего заработано</Text>
          <Text style={styles.statValue}>{wallet?.totalCashbackEarned || 0}₽</Text>
        </View>
        <View style={styles.statBox}>
          <Icon name="arrow-down" size={32} color="#FF9800" />
          <Text style={styles.statLabel}>Выведено</Text>
          <Text style={styles.statValue}>{wallet?.totalCashbackWithdrawn || 0}₽</Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionSection}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => setShowWithdrawModal(true)}
          disabled={!bankAccount || !bankAccount.isVerified}>
          <Icon name="send" size={24} color="white" />
          <Text style={styles.actionButtonText}>Вывести кэшбек</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => setShowBankModal(true)}>
          <Icon name="card" size={24} color="white" />
          <Text style={styles.actionButtonText}>Управлять счетом</Text>
        </TouchableOpacity>
      </View>

      {/* Bank Account Info */}
      {bankAccount && (
        <View style={styles.bankSection}>
          <Text style={styles.sectionTitle}>🏦 Банковский счет</Text>
          <View style={styles.bankInfo}>
            <View style={styles.bankRow}>
              <Text style={styles.bankLabel}>Банк:</Text>
              <Text style={styles.bankValue}>{bankAccount.bankName}</Text>
            </View>
            <View style={styles.bankRow}>
              <Text style={styles.bankLabel}>Счет:</Text>
              <Text style={styles.bankValue}>***{bankAccount.accountNumber?.slice(-4)}</Text>
            </View>
            <View style={styles.bankRow}>
              <Text style={styles.bankLabel}>Статус:</Text>
              <Text style={[styles.bankValue, bankAccount.isVerified ? styles.verified : styles.pending]}>
                {bankAccount.isVerified ? '✓ Подтвержден' : '⏳ На проверке'}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Cashback History */}
      <View style={styles.historySection}>
        <Text style={styles.sectionTitle}>📊 История</Text>
        {wallet?.transactions && wallet.transactions.length > 0 ? (
          wallet.transactions.map((transaction, index) => (
            <View key={index} style={styles.historyItem}>
              <View style={styles.historyLeft}>
                <Icon
                  name={transaction.type === 'earned' ? 'add-circle' : 'remove-circle'}
                  size={24}
                  color={transaction.type === 'earned' ? '#4CAF50' : '#FF9800'}
                />
                <View style={styles.historyText}>
                  <Text style={styles.historyDescription}>{transaction.description}</Text>
                  <Text style={styles.historyDate}>
                    {new Date(transaction.createdAt).toLocaleDateString()}
                  </Text>
                </View>
              </View>
              <Text style={[
                styles.historyAmount,
                transaction.type === 'earned' ? styles.earned : styles.withdrawn,
              ]}>
                {transaction.type === 'earned' ? '+' : '-'}{transaction.amount}₽
              </Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>История пуста</Text>
        )}
      </View>

      {/* Withdraw Modal */}
      <Modal
        visible={showWithdrawModal}
        transparent
        animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Вывести кэшбек</Text>
            <Text style={styles.modalLabel}>Сумма (₽):</Text>
            <TextInput
              style={styles.modalInput}
              keyboardType="decimal-pad"
              placeholder="0"
              value={withdrawAmount}
              onChangeText={setWithdrawAmount}
            />
            <Text style={styles.modalHint}>
              Доступно: {wallet?.cashbackBalance || 0}₽
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowWithdrawModal(false)}>
                <Text style={styles.cancelButtonText}>Отмена</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleWithdraw}
                disabled={isLoading}>
                <Text style={styles.confirmButtonText}>
                  {isLoading ? 'Обработка...' : 'Вывести'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Bank Account Modal */}
      <Modal
        visible={showBankModal}
        transparent
        animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Банковские реквизиты</Text>
            
            <Text style={styles.modalLabel}>Название банка:</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Сбербанк, Тинькофф и т.д."
              value={bankForm.bankName}
              onChangeText={(text) => setBankForm({...bankForm, bankName: text})}
            />

            <Text style={styles.modalLabel}>Номер счета:</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Номер расчетного счета"
              value={bankForm.accountNumber}
              onChangeText={(text) => setBankForm({...bankForm, accountNumber: text})}
            />

            <Text style={styles.modalLabel}>Номер карты:</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Карта для переводов"
              value={bankForm.cardNumber}
              onChangeText={(text) => setBankForm({...bankForm, cardNumber: text})}
            />

            <Text style={styles.modalLabel}>Владелец счета:</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="ФИО владельца"
              value={bankForm.holderName}
              onChangeText={(text) => setBankForm({...bankForm, holderName: text})}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowBankModal(false)}>
                <Text style={styles.cancelButtonText}>Отмена</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleUpdateBankAccount}
                disabled={isLoading}>
                <Text style={styles.confirmButtonText}>
                  {isLoading ? 'Сохранение...' : 'Сохранить'}
                </Text>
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
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  statsSection: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingVertical: 15,
    gap: 10,
  },
  statBox: {
    flex: 1,
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#999',
    marginVertical: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  actionSection: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingVertical: 10,
    gap: 10,
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#2196F3',
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 8,
  },
  actionButtonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 12,
  },
  bankSection: {
    backgroundColor: 'white',
    marginVertical: 10,
    marginHorizontal: 10,
    borderRadius: 12,
    padding: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  bankInfo: {
    gap: 10,
  },
  bankRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  bankLabel: {
    fontSize: 13,
    color: '#999',
  },
  bankValue: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  verified: {
    color: '#4CAF50',
  },
  pending: {
    color: '#FF9800',
  },
  historySection: {
    backgroundColor: 'white',
    marginVertical: 10,
    marginHorizontal: 10,
    borderRadius: 12,
    padding: 15,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  historyLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  historyText: {
    flex: 1,
  },
  historyDescription: {
    fontSize: 13,
    fontWeight: '500',
    color: '#333',
  },
  historyDate: {
    fontSize: 11,
    color: '#999',
    marginTop: 3,
  },
  historyAmount: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  earned: {
    color: '#4CAF50',
  },
  withdrawn: {
    color: '#FF9800',
  },
  emptyText: {
    fontSize: 13,
    color: '#999',
    textAlign: 'center',
    paddingVertical: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    minHeight: 300,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  modalLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    fontSize: 14,
    backgroundColor: '#f9f9f9',
  },
  modalHint: {
    fontSize: 12,
    color: '#999',
    marginBottom: 15,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '600',
  },
  confirmButton: {
    backgroundColor: '#2196F3',
  },
  confirmButtonText: {
    color: 'white',
    fontWeight: '600',
  },
});

export default WalletScreen;
