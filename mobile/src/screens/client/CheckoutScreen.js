import React, {useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import MapView, {Marker} from 'react-native-maps';
import API from '@api';
import {clearCart} from '@redux/slices/cartSlice';
import {addOrder} from '@redux/slices/ordersSlice';

const PAYMENT_METHODS = [
  { id: 'card', label: '💳 Карта', icon: 'credit-card' },
  { id: 'cash', label: '💵 Наличные', icon: 'cash' },
  { id: 'sber_pay', label: '🏦 Сбер Pay', icon: 'sber' },
  { id: 't_pay', label: '💳 T-Pay', icon: 't-pay' },
  { id: 'yandex_pay', label: '🔴 Яндекс Pay', icon: 'yandex' },
  { id: 'yandex_split', label: '📊 Яндекс Сплит', icon: 'yandex-split' },
];

const CheckoutScreen = ({navigation}) => {
  const dispatch = useDispatch();
  const {items: cartItems, totalPrice} = useSelector(state => state.cart);
  const {user} = useSelector(state => state.auth);
  const {selectedMethod} = useSelector(state => state.payments);

  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [location, setLocation] = useState({
    latitude: 55.7558,
    longitude: 37.6173,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState(selectedMethod || 'card');

  const handleCreateOrder = async () => {
    if (!address.trim()) {
      Alert.alert('Ошибка', 'Пожалуйста, укажите адрес');
      return;
    }

    setIsLoading(true);
    try {
      // 1. Создаем заказ
      const orderData = {
        items: cartItems,
        totalPrice,
        address,
        coordinates: location,
        notes,
        paymentMethod,
      };

      const orderResponse = await API.createOrder(orderData);
      const order = orderResponse.data;

      // 2. Обрабатываем платеж
      const paymentResponse = await API.createPayment(
        order._id,
        paymentMethod,
        totalPrice
      );

      const payment = paymentResponse.data;

      // 3. Обновляем заказ с информацией о платеже
      dispatch(addOrder(order));
      dispatch(clearCart());

      if (payment.payment.status === 'completed') {
        Alert.alert('Успех', `Заказ создан и оплачен! Кэшбек: ${payment.payment.cashbackAmount || 0}₽`);
      } else if (payment.payment.status === 'pending') {
        Alert.alert('Заказ создан', 'Ожидание подтверждения платежа');
      }

      navigation.navigate('Orders');
    } catch (error) {
      Alert.alert('Ошибка', error.response?.data?.message || 'Не удалось создать заказ');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Адрес доставки</Text>
        <TextInput
          style={styles.input}
        {PAYMENT_METHODS.map(method => (
          <TouchableOpacity
            key={method.id}
            style={[
              styles.paymentOption,
              paymentMethod === method.id && styles.paymentOptionActive,
            ]}
            onPress={() => setPaymentMethod(method.id)}>
            <Text style={styles.paymentOptionText}>{method.label}</Text>
          </TouchableOpacity>
        ))}
        {paymentMethod === 'cash' && (
          <View style={styles.warningBox}>
            <Text style={styles.warningText}>
              ⚠️ При оплате наличными кэшбек не начисляется
            </Text>
          </View>
        )}
        {(['sber_pay', 't_pay', 'yandex_pay', 'yandex_split'].includes(paymentMethod)) && (
          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              ✅ Получите 2% кэшбека на счет
            </Text>
          </View>
        )}
          <Marker
            coordinate={location}
            onDragEnd={e => setLocation(e.nativeEvent.coordinate)}
            draggable
          />
        </MapView>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Способ оплаты</Text>
        <TouchableOpacity
          style={[
            styles.paymentOption,
            paymentMethod === 'card' && styles.paymentOptionActive,
          ]}
          onPress={() => setPaymentMethod('card')}>
          <Text style={styles.paymentOptionText}>💳 Карта</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.paymentOption,
            paymentMethod === 'cash' && styles.paymentOptionActive,
          ]}
          onPress={() => setPaymentMethod('cash')}>
          <Text style={styles.paymentOptionText}>💵 Наличные</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Примечания</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Дополнительные примечания (опционально)"
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={4}
          editable={!isLoading}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Заказ</Text>
        {cartItems.map(item => (
          <View key={item.id} style={styles.orderItem}>
            <Text style={styles.itemName}>{item.service?.name}</Text>
            <Text style={styles.itemQuantity}>x{item.quantity}</Text>
            <Text style={styles.itemPrice}>{item.price * item.quantity} ₽</Text>
          </View>
        ))}
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Итого:</Text>
          <Text style={styles.totalPrice}>{totalPrice} ₽</Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.button, isLoading && styles.buttonDisabled]}
        onPress={handleCreateOrder}
        disabled={isLoading}>
        <Text style={styles.buttonText}>
          {isLoading ? 'Обработка...' : 'Создать заказ'}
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
  section: {
    backgroundColor: 'white',
    marginVertical: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    backgroundColor: '#f9f9f9',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  map: {
    width: '100%',
    height: 250,
    borderRadius: 8,
  },
  paymentOption: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    backgroundColor: '#f9f9f9',
  },
  paymentOptionActive: {
    borderColor: '#2196F3',
    backgroundColor: '#E3F2FD',
  },
  paymentOptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  warningBox: {
    backgroundColor: '#FFF3E0',
    borderRadius: 8,
    padding: 12,
    marginTop: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#FF9800',
  },
  warningText: {
    fontSize: 13,
    color: '#E65100',
    fontWeight: '500',
  },
  infoBox: {
    backgroundColor: '#E8F5E9',
    borderRadius: 8,
    padding: 12,
    marginTop: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },
  infoText: {
    fontSize: 13,
    color: '#2E7D32',
    fontWeight: '500',
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  itemName: {
    flex: 1,
    fontSize: 13,
    color: '#666',
  },
  itemQuantity: {
    fontSize: 13,
    color: '#999',
    marginHorizontal: 10,
  },
  itemPrice: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    minWidth: 60,
    textAlign: 'right',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    marginTop: 8,
    borderTopWidth: 2,
    borderTopColor: '#f0f0f0',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  totalPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  button: {
    backgroundColor: '#2196F3',
    marginHorizontal: 15,
    marginVertical: 15,
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  spacer: {
    height: 20,
  },
});

export default CheckoutScreen;
