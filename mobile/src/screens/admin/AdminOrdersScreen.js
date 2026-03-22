import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import MapView, {Marker} from 'react-native-maps';
import API from '@api';

const AdminOrdersScreen = ({navigation}) => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showMapModal, setShowMapModal] = useState(false);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setIsLoading(true);
    try {
      const response = await API.adminGetOrders();
      setOrders(response.data);
    } catch (error) {
      console.error('Failed to load orders:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenMap = order => {
    setSelectedOrder(order);
    setShowMapModal(true);
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await API.adminUpdateOrder(orderId, {status: newStatus});
      loadOrders();
    } catch (error) {
      console.error('Failed to update order:', error);
    }
  };

  const getStatusColor = status => {
    switch (status) {
      case 'pending':
        return '#FFB800';
      case 'confirmed':
        return '#2196F3';
      case 'in_progress':
        return '#4CAF50';
      case 'completed':
        return '#8BC34A';
      case 'cancelled':
        return '#FF6B6B';
      default:
        return '#999';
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

  const renderOrderItem = ({item}) => (
    <View style={styles.orderCard}>
      <View style={styles.orderHeader}>
        <View>
          <Text style={styles.orderNumber}>#{item.id.slice(0, 8)}</Text>
          <Text style={styles.orderDate}>
            {new Date(item.createdAt).toLocaleDateString('ru-RU')}
          </Text>
        </View>
        <View style={[styles.statusBadge, {borderLeftColor: getStatusColor(item.status)}]}>
          <Text style={[styles.statusText, {color: getStatusColor(item.status)}]}>
            {getStatusText(item.status)}
          </Text>
        </View>
      </View>

      <View style={styles.orderContent}>
        <View style={styles.addressSection}>
          <Icon name="location" size={16} color="#2196F3" />
          <Text style={styles.address} numberOfLines={2}>
            {item.address}
          </Text>
          <TouchableOpacity
            style={styles.mapButton}
            onPress={() => handleOpenMap(item)}>
            <Icon name="navigate" size={14} color="#2196F3" />
            <Text style={styles.mapButtonText}>На карте</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.itemsSection}>
          <Text style={styles.itemsLabel}>Услуг: {item.items.length}</Text>
          <Text style={styles.totalPrice}>{item.totalPrice} ₽</Text>
        </View>
      </View>

      <View style={styles.actionsSection}>
        <TouchableOpacity
          style={[
            styles.statusButton,
            item.status === 'pending' && styles.statusButtonActive,
          ]}
          onPress={() => handleUpdateOrderStatus(item.id, 'confirmed')}>
          <Text style={styles.statusButtonText}>Подтвердить</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.statusButton,
            item.status === 'in_progress' && styles.statusButtonActive,
          ]}
          onPress={() => handleUpdateOrderStatus(item.id, 'completed')}>
          <Text style={styles.statusButtonText}>Выполнен</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.cancelStatusButton}
          onPress={() => handleUpdateOrderStatus(item.id, 'cancelled')}>
          <Text style={styles.statusButtonText}>✕</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={item => item.id}
          renderItem={renderOrderItem}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.centerContainer}>
              <Icon name="bag-outline" size={60} color="#ccc" />
              <Text style={styles.emptyText}>Заказов нет</Text>
            </View>
          }
        />
      )}

      <Modal visible={showMapModal} transparent animationType="fade">
        <View style={styles.mapModalOverlay}>
          <View style={styles.mapModalContent}>
            <TouchableOpacity
              style={styles.mapCloseButton}
              onPress={() => setShowMapModal(false)}>
              <Icon name="close" size={24} color="white" />
            </TouchableOpacity>

            {selectedOrder && (
              <MapView
                style={styles.map}
                initialRegion={{
                  latitude: selectedOrder.coordinates?.lat || 55.7558,
                  longitude: selectedOrder.coordinates?.lng || 37.6173,
                  latitudeDelta: 0.05,
                  longitudeDelta: 0.05,
                }}>
                <Marker
                  coordinate={{
                    latitude: selectedOrder.coordinates?.lat || 55.7558,
                    longitude: selectedOrder.coordinates?.lng || 37.6173,
                  }}
                  title={selectedOrder.address}
                />
              </MapView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    borderLeftWidth: 3,
    paddingLeftHorizontal: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  orderContent: {
    gap: 12,
    marginBottom: 12,
  },
  addressSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  address: {
    flex: 1,
    fontSize: 12,
    color: '#666',
  },
  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  mapButtonText: {
    fontSize: 10,
    color: '#2196F3',
    fontWeight: '600',
  },
  itemsSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemsLabel: {
    fontSize: 12,
    color: '#666',
  },
  totalPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  actionsSection: {
    flexDirection: 'row',
    gap: 6,
  },
  statusButton: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: 'center',
  },
  statusButtonActive: {
    backgroundColor: '#2196F3',
  },
  cancelStatusButton: {
    width: 35,
    backgroundColor: '#FFF5F5',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusButtonText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#333',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 15,
  },
  mapModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapModalContent: {
    width: '90%',
    height: '80%',
    borderRadius: 10,
    overflow: 'hidden',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  mapCloseButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
});

export default AdminOrdersScreen;
