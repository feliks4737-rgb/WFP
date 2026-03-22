import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  TextInput,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import API from '@api';

const AdminCatalogScreen = ({navigation}) => {
  const [services, setServices] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    duration: '',
    category: '',
  });

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    setIsLoading(true);
    try {
      const response = await API.adminGetServices();
      setServices(response.data);
    } catch (error) {
      console.error('Failed to load services:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddService = () => {
    setEditingService(null);
    setFormData({name: '', description: '', price: '', duration: '', category: ''});
    setShowModal(true);
  };

  const handleEditService = service => {
    setEditingService(service);
    setFormData({
      name: service.name,
      description: service.description,
      price: service.price.toString(),
      duration: service.duration.toString(),
      category: service.category,
    });
    setShowModal(true);
  };

  const handleSaveService = async () => {
    if (!formData.name || !formData.price || !formData.duration) {
      Alert.alert('Ошибка', 'Заполните все обязательные поля');
      return;
    }

    try {
      const data = {
        ...formData,
        price: parseFloat(formData.price),
        duration: parseInt(formData.duration),
      };

      if (editingService) {
        await API.adminUpdateService(editingService.id, data);
      } else {
        await API.adminCreateService(data);
      }

      loadServices();
      setShowModal(false);
      Alert.alert('Успех', editingService ? 'Услуга обновлена' : 'Услуга создана');
    } catch (error) {
      Alert.alert('Ошибка', 'Не удалось сохранить услугу');
    }
  };

  const handleDeleteService = serviceId => {
    Alert.alert('Удалить услугу?', 'Это действие нельзя отменить', [
      {text: 'Отмена', style: 'cancel'},
      {
        text: 'Удалить',
        onPress: async () => {
          try {
            await API.adminDeleteService(serviceId);
            loadServices();
            Alert.alert('Успех', 'Услуга удалена');
          } catch (error) {
            Alert.alert('Ошибка', 'Не удалось удалить услугу');
          }
        },
        style: 'destructive',
      },
    ]);
  };

  const renderServiceItem = ({item}) => (
    <View style={styles.serviceCard}>
      <View style={styles.serviceInfo}>
        <Text style={styles.serviceName} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.serviceDescription} numberOfLines={2}>
          {item.description}
        </Text>
        <View style={styles.serviceFooter}>
          <Text style={styles.servicePrice}>{item.price} ₽</Text>
          <Text style={styles.serviceDuration}>{item.duration} мин</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleEditService(item)}>
          <Icon name="pencil" size={18} color="#2196F3" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDeleteService(item.id)}>
          <Icon name="trash" size={18} color="#FF6B6B" />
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
        <>
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleAddService}>
            <Icon name="add" size={24} color="white" />
            <Text style={styles.addButtonText}>Добавить услугу</Text>
          </TouchableOpacity>

          <FlatList
            data={services}
            keyExtractor={item => item.id}
            renderItem={renderServiceItem}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Icon name="apps-outline" size={60} color="#ccc" />
                <Text style={styles.emptyText}>Услуг нет</Text>
              </View>
            }
          />
        </>
      )}

      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingService ? 'Редактировать услугу' : 'Новая услуга'}
              </Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Icon name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm}>
              <Text style={styles.fieldLabel}>Название</Text>
              <TextInput
                style={styles.input}
                placeholder="Название услуги"
                value={formData.name}
                onChangeText={value =>
                  setFormData({...formData, name: value})
                }
              />

              <Text style={styles.fieldLabel}>Описание</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Описание услуги"
                value={formData.description}
                onChangeText={value =>
                  setFormData({...formData, description: value})
                }
                multiline
                numberOfLines={4}
              />

              <Text style={styles.fieldLabel}>Цена (₽)</Text>
              <TextInput
                style={styles.input}
                placeholder="Цена"
                value={formData.price}
                onChangeText={value =>
                  setFormData({...formData, price: value})
                }
                keyboardType="decimal-pad"
              />

              <Text style={styles.fieldLabel}>Длительность (мин)</Text>
              <TextInput
                style={styles.input}
                placeholder="Длительность"
                value={formData.duration}
                onChangeText={value =>
                  setFormData({...formData, duration: value})
                }
                keyboardType="number-pad"
              />

              <Text style={styles.fieldLabel}>Категория</Text>
              <TextInput
                style={styles.input}
                placeholder="Категория"
                value={formData.category}
                onChangeText={value =>
                  setFormData({...formData, category: value})
                }
              />
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowModal(false)}>
                <Text style={styles.cancelButtonText}>Отмена</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSaveService}>
                <Text style={styles.saveButtonText}>Сохранить</Text>
              </TouchableOpacity>
            </View>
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
  addButton: {
    backgroundColor: '#2196F3',
    marginHorizontal: 10,
    marginVertical: 10,
    borderRadius: 8,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  addButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 10,
    paddingBottom: 10,
  },
  serviceCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 12,
    marginVertical: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  serviceInfo: {
    flex: 1,
    marginRight: 10,
  },
  serviceName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  serviceDescription: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  serviceFooter: {
    flexDirection: 'row',
    gap: 15,
  },
  servicePrice: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2196F3',
  },
  serviceDuration: {
    fontSize: 12,
    color: '#666',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 6,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#FFF5F5',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 100,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginTop: 15,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  modalForm: {
    paddingHorizontal: 15,
    paddingTop: 15,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    fontSize: 14,
    backgroundColor: '#f9f9f9',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  modalButton: {
    flex: 1,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#2196F3',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default AdminCatalogScreen;
