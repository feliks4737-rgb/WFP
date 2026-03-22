import React, {useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
} from 'react-native';
import {useDispatch} from 'react-redux';
import Icon from 'react-native-vector-icons/Ionicons';
import {addItem} from '@redux/slices/cartSlice';
import API from '@api';

const ServiceDetailScreen = ({route, navigation}) => {
  const {service} = route.params;
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();

  const handleAddToCart = async () => {
    try {
      setIsLoading(true);
      await API.addToCart(service.id, quantity);
      dispatch(addItem({
        serviceId: service.id,
        quantity,
        price: service.price,
        service,
      }));
      Alert.alert('Успех', 'Услуга добавлена в корзину');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Ошибка', 'Не удалось добавить в корзину');
    } finally {
      setIsLoading(false);
    }
  };

  const incrementQuantity = () => setQuantity(quantity + 1);
  const decrementQuantity = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {service.image && (
          <Image source={{uri: service.image}} style={styles.image} />
        )}

        <View style={styles.content}>
          <Text style={styles.title}>{service.name}</Text>

          <View style={styles.ratingSection}>
            <View style={styles.ratingContainer}>
              <Icon name="star" size={18} color="#FFB800" />
              <Text style={styles.ratingText}>{service.rating || 4.5}</Text>
              <Text style={styles.reviewCount}>
                ({service.reviews || 0} отзывов)
              </Text>
            </View>
          </View>

          <Text style={styles.description}>{service.description}</Text>

          <View style={styles.detailsGrid}>
            <View style={styles.detailItem}>
              <Icon name="time-outline" size={20} color="#2196F3" />
              <Text style={styles.detailLabel}>Длительность</Text>
              <Text style={styles.detailValue}>{service.duration} мин</Text>
            </View>
            <View style={styles.detailItem}>
              <Icon name="pricetag-outline" size={20} color="#2196F3" />
              <Text style={styles.detailLabel}>Категория</Text>
              <Text style={styles.detailValue}>{service.category}</Text>
            </View>
          </View>

          <View style={styles.priceSection}>
            <Text style={styles.priceLabel}>Цена:</Text>
            <Text style={styles.price}>{service.price} ₽</Text>
          </View>

          <View style={styles.quantitySection}>
            <Text style={styles.quantityLabel}>Количество:</Text>
            <View style={styles.quantityControl}>
              <TouchableOpacity
                onPress={decrementQuantity}
                style={styles.quantityButton}>
                <Text style={styles.quantityButtonText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.quantityValue}>{quantity}</Text>
              <TouchableOpacity
                onPress={incrementQuantity}
                style={styles.quantityButton}>
                <Text style={styles.quantityButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.totalSection}>
            <Text style={styles.totalLabel}>Итого:</Text>
            <Text style={styles.totalPrice}>
              {service.price * quantity} ₽
            </Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleAddToCart}
          disabled={isLoading}>
          <Icon name="cart" size={20} color="white" style={styles.buttonIcon} />
          <Text style={styles.buttonText}>
            {isLoading ? 'Добавление...' : 'Добавить в корзину'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  image: {
    width: '100%',
    height: 250,
    backgroundColor: '#f0f0f0',
  },
  content: {
    padding: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  ratingSection: {
    marginBottom: 15,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ratingText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFB800',
  },
  reviewCount: {
    fontSize: 14,
    color: '#999',
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 20,
  },
  detailsGrid: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailItem: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#f9f9f9',
    padding: 12,
    borderRadius: 8,
  },
  detailLabel: {
    fontSize: 12,
    color: '#999',
    marginTop: 5,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginTop: 3,
  },
  priceSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    marginBottom: 15,
  },
  priceLabel: {
    fontSize: 16,
    color: '#666',
  },
  price: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  quantitySection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    marginBottom: 15,
  },
  quantityLabel: {
    fontSize: 16,
    color: '#666',
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    paddingHorizontal: 10,
  },
  quantityButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  quantityButtonText: {
    fontSize: 20,
    color: '#2196F3',
    fontWeight: 'bold',
  },
  quantityValue: {
    fontSize: 16,
    fontWeight: '600',
    marginHorizontal: 15,
    minWidth: 30,
    textAlign: 'center',
  },
  totalSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVert
ical: 15,
    marginBottom: 15,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  totalPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  footer: {
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    backgroundColor: '#fff',
  },
  button: {
    backgroundColor: '#2196F3',
    borderRadius: 8,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonIcon: {
    marginRight: 5,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default ServiceDetailScreen;
