import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API from '@api';
import {logout} from '@redux/slices/authSlice';
import { 
  fetchWalletSuccess,
  fetchWalletStart,
  fetchWalletError,
} from '@redux/slices/walletSlice';

const ProfileScreen = ({navigation}) => {
  const dispatch = useDispatch();
  const {user} = useSelector(state => state.auth);
  const wallet = useSelector(state => state.wallet);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadWallet();
  }, []);

  const loadWallet = async () => {
    try {
      dispatch(fetchWalletStart());
      const response = await API.getWallet();
      dispatch(fetchWalletSuccess(response.data));
    } catch (error) {
      dispatch(fetchWalletError(error.message));
    }
  };

  const handleLogout = async () => {
    Alert.alert('Выход', 'Вы уверены, что хотите выйти?', [
      {text: 'Отмена', style: 'cancel'},
      {
        text: 'Выход',
        onPress: async () => {
          try {
            await API.logout();
          } catch (error) {
            console.error('Logout error:', error);
          }
          await AsyncStorage.removeItem('authToken');
          await AsyncStorage.removeItem('userRole');
          dispatch(logout());
        },
      },
    ]);
  };

  const menuItems = [
    {icon: 'person', label: 'Мой профиль', onPress: () => {}},
    {icon: 'location', label: 'Мои адреса', onPress: () => {}},
    {icon: 'card', label: 'Способы оплаты', onPress: () => {}},
    {icon: 'wallet', label: 'Кэшбек и кошелек', onPress: () => navigation.navigate('Wallet')},
    {icon: 'star', label: 'Избранное', onPress: () => {}},
    {icon: 'help-circle', label: 'Помощь и поддержка', onPress: () => {}},
    {icon: 'settings', label: 'Настройки', onPress: () => {}},
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.profileHeader}>
        <View style={styles.avatar}>
          <Icon name="person" size={50} color="white" />
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.name}>{user?.name || 'User'}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <Text style={styles.phone}>{user?.phone || 'Не указано'}</Text>
        </View>
        <TouchableOpacity style={styles.editButton}>
          <Icon name="pencil" size={18} color="white" />
        </TouchableOpacity>
      </View>

      {/* Cashback Card */}
      <TouchableOpacity 
        style={styles.cashbackCard}
        onPress={() => navigation.navigate('Wallet')}
      >
        <View style={styles.cashbackContent}>
          <Icon name="gift" size={32} color="#FF9800" style={styles.cashbackIcon} />
          <View style={styles.cashbackText}>
            <Text style={styles.cashbackLabel}>Ваш кэшбек</Text>
            <Text style={styles.cashbackAmount}>
              {wallet?.cashbackBalance || 0}₽
            </Text>
            <Text style={styles.cashbackSubtext}>
              Всего заработано: {wallet?.totalCashbackEarned || 0}₽
            </Text>
          </View>
        </View>
        <Icon name="chevron-forward" size={24} color="#999" />
      </TouchableOpacity>

      <View style={styles.statsContainer}>
        <View style={styles.stat}>
          <Text style={styles.statNumber}>12</Text>
          <Text style={styles.statLabel}>Заказов</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statNumber}>4.8</Text>
          <Text style={styles.statLabel}>Рейтинг</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statNumber}>{Math.floor(wallet?.cashbackBalance || 0)}</Text>
          <Text style={styles.statLabel}>Кэшбек</Text>
        </View>
      </View>

      <View style={styles.menuContainer}>
        {menuItems.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.menuItem}
            onPress={item.onPress}>
            <Icon name={item.icon} size={20} color="#2196F3" />
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Icon name="chevron-forward" size={20} color="#ccc" />
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
        disabled={isLoading}>
        <Icon name="log-out" size={20} color="#FF6B6B" />
        <Text style={styles.logoutButtonText}>
          {isLoading ? 'Выход...' : 'Выход'}
        </Text>
      </TouchableOpacity>

      <View style={styles.spacer} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  profileHeader: {
    backgroundColor: 'white',
    paddingHorizontal: 15,
    paddingVertical: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInfo: {
    flex: 1,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  email: {
    fontSize: 13,
    color: '#666',
    marginTop: 3,
  },
  phone: {
    fontSize: 13,
    color: '#999',
    marginTop: 2,
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cashbackCard: {
    backgroundColor: 'white',
    marginVertical: 10,
    marginHorizontal: 10,
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  cashbackContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  cashbackIcon: {
    marginRight: 15,
  },
  cashbackText: {
    flex: 1,
  },
  cashbackLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 5,
  },
  cashbackAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF9800',
    marginBottom: 3,
  },
  cashbackSubtext: {
    fontSize: 11,
    color: '#999',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    marginVertical: 10,
    marginHorizontal: 10,
    borderRadius: 10,
    overflow: 'hidden',
  },
  stat: {
    flex: 1,
    paddingVertical: 15,
    alignItems: 'center',
    borderRightWidth: 1,
    borderRightColor: '#f0f0f0',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  statLabel: {
    fontSize: 12,
    color: '#999',
    marginTop: 5,
  },
  menuContainer: {
    backgroundColor: 'white',
    marginVertical: 10,
    marginHorizontal: 10,
    borderRadius: 10,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    gap: 12,
  },
  menuLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  logoutButton: {
    backgroundColor: '#FFF5F5',
    marginHorizontal: 10,
    marginVertical: 15,
    borderRadius: 10,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#FFEBEE',
  },
  logoutButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FF6B6B',
  },
  spacer: {
    height: 20,
  },
});

export default ProfileScreen;
