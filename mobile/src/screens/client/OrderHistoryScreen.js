import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import {useSelector} from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';
import API from '@api';

const OrderHistoryScreen = ({navigation}) => {
  const {items: orders} = useSelector(state => state.orders);
  const [isLoading, setIsLoading] = useState(false);
  const [filteredOrders, setFilteredOrders] = useState(orders);
  const [selectedStatus, setSelectedStatus] = useState('all');

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    if (selectedStatus === 'all') {
      setFilteredOrders(orders);
    } else {
      setFilteredOrders(orders.filter(o => o.status === selectedStatus));
    }
  }, [selectedStatus, orders]);

  const loadOrders = async () => {
    setIsLoading(true);
    try {
      const response = await API.getOrders();
      // Update Redux state here
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = status => {
    switch (status) {
      case 'pending':
        return {icon: 'hourglass', color: '#FFB800'};
      case 'confirmed':
        return {icon: 'checkmark-circle', color: '#2196F3'};
      case 'in_progress':
        return {icon: 'refresh', color: '#4CAF50'};
      case 'completed':
        return {icon: 'checkmark-done', color: '#8BC34A'};
      case 'cancelled':
        return {icon: 'close-circle', color: '#FF6B6B'};
      default:
        return {icon: 'help-circle', color: '#999'};
    }
  };

  const getStatusText = status => {
    const statusMap = {
      pending: 'В ожидании',
      confirmed: 'Подтверждено',
      in_progress: 'В процессе',
      completed: 'Завершено',
      cancelled: 'Отменено',
    };
    return statusMap[status] || status;
  };

  const renderOrderItem = ({item}) => {
    const statusInfo = getStatusIcon(item.status);
    return (
      <TouchableOpacity
        style={styles.orderCard}
        onPress={() => navigation.navigate('OrderDetail', {order: item})}>
        <View style={styles.orderHeader}>
          <View style={styles.orderNumber}>
            <Text style={styles.orderNumberText}>Заказ #{item.id.slice(0, 8)}</Text>
            <Text style={styles.orderDate}>
              {new Date(item.createdAt).toLocaleDateString('ru-RU')}
            </Text>
          </View>
          <View style={styles.statusBadge}>
            <Icon name={statusInfo.icon} size={16} color={statusInfo.color} />
            <Text style={[styles.statusText, {color: statusInfo.color}]}>
              {getStatusText(item.status)}
            </Text>
          </View>
        </View>

        <View style={styles.orderDetails}>
          <Text style={styles.detailsLabel}>Адрес:</Text>
          <Text style={styles.detailsValue} numberOfLines={1}>
            {item.address}
          </Text>
        </View>

        <View style={styles.orderDetails}>
          <Text style={styles.detailsLabel}>Услуг:</Text>
          <Text style={styles.detailsValue}>{item.items.length} шт.</Text>
        </View>

        <View style={styles.orderFooter}>
          <Text style={styles.totalPrice}>{item.totalPrice} ₽</Text>
          <Icon name="chevron-forward" size={20} color="#999" />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.filterScroll}>
        {['all', 'pending', 'confirmed', 'in_progress', 'completed'].map(
          status => (
            <TouchableOpacity
              key={status}
              style={[
                styles.filterButton,
                selectedStatus === status && styles.filterButtonActive,
              ]}
              onPress={() => setSelectedStatus(status)}>
              <Text
                style={[
                  styles.filterButtonText,
                  selectedStatus === status && styles.filterButtonTextActive,
                ]}>
                {status === 'all'
                  ? 'Все'
                  : status === 'pending'
                  ? 'Ожидание'
                  : status === 'confirmed'
                  ? 'Подтверждено'
                  : status === 'in_progress'
                  ? 'В процессе'
                  : 'Завершено'}
              </Text>
            </TouchableOpacity>
          ),
        )}
      </View>

      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
        </View>
      ) : (
        <FlatList
          data={filteredOrders}
          keyExtractor={item => item.id}
          renderItem={renderOrderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.centerContainer}>
              <Icon name="cart-outline" size={60} color="#ccc" />
              <Text style={styles.emptyText}>Заказов не найдено</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  filterScroll: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
  },
  filterButtonActive: {
    backgroundColor: '#2196F3',
  },
  filterButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666',
  },
  filterButtonTextActive: {
    color: 'white',
  },
  listContent: {
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  orderCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 12,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  orderNumber: {
    flex: 1,
  },
  orderNumberText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  orderDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 3,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#f9f9f9',
    borderRadius: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  orderDetails: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  detailsLabel: {
    fontSize: 12,
    color: '#999',
    minWidth: 50,
  },
  detailsValue: {
    fontSize: 12,
    fontWeight: '500',
    color: '#333',
    flex: 1,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  totalPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 15,
  },
});

export default OrderHistoryScreen;
