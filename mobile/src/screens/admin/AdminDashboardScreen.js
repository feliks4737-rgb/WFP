import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import API from '@api';

const AdminDashboardScreen = ({navigation}) => {
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    totalRevenue: 0,
    totalServices: 0,
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setIsLoading(true);
    try {
      // In a real app, this would call an API endpoint
      setStats({
        totalOrders: 24,
        pendingOrders: 5,
        totalRevenue: 54320,
        totalServices: 18,
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const StatCard = ({icon, label, value, color}) => (
    <View style={[styles.statCard, {borderLeftColor: color}]}>
      <View style={[styles.statIcon, {backgroundColor: color}]}>
        <Icon name={icon} size={24} color="white" />
      </View>
      <View style={styles.statContent}>
        <Text style={styles.statLabel}>{label}</Text>
        <Text style={styles.statValue}>{value}</Text>
      </View>
    </View>
  );

  const QuickActionButton = ({icon, label, onPress}) => (
    <TouchableOpacity style={styles.quickActionButton} onPress={onPress}>
      <View style={styles.quickActionIcon}>
        <Icon name={icon} size={28} color="#2196F3" />
      </View>
      <Text style={styles.quickActionLabel}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Панель администратора</Text>
        <Text style={styles.subtitle}>Добро пожаловать обратно</Text>
      </View>

      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
        </View>
      ) : (
        <>
          <View style={styles.statsGrid}>
            <StatCard
              icon="bag-check"
              label="Всего заказов"
              value={stats.totalOrders}
              color="#2196F3"
            />
            <StatCard
              icon="time-outline"
              label="В ожидании"
              value={stats.pendingOrders}
              color="#FFB800"
            />
            <StatCard
              icon="wallet"
              label="Доход"
              value={`${stats.totalRevenue} ₽`}
              color="#4CAF50"
            />
            <StatCard
              icon="apps"
              label="Услуг"
              value={stats.totalServices}
              color="#9C27B0"
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Быстрые действия</Text>
            <View style={styles.quickActionsGrid}>
              <QuickActionButton
                icon="add-circle"
                label="Новая услуга"
                onPress={() => navigation.navigate('AdminCatalog')}
              />
              <QuickActionButton
                icon="checkmark-done"
                label="Заказы"
                onPress={() => navigation.navigate('AdminOrders')}
              />
              <QuickActionButton
                icon="people"
                label="Чаты"
                onPress={() => navigation.navigate('AdminChats')}
              />
              <QuickActionButton
                icon="analytics"
                label="Отчеты"
                onPress={() => {}}
              />
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.recentOrdersHeader}>
              <Text style={styles.sectionTitle}>Недавние заказы</Text>
              <TouchableOpacity onPress={() => navigation.navigate('AdminOrders')}>
                <Text style={styles.viewAllText}>Все</Text>
              </TouchableOpacity>
            </View>

            {[1, 2, 3].map(order => (
              <View key={order} style={styles.recentOrderItem}>
                <View style={styles.orderNumberBadge}>
                  <Text style={styles.orderNumberText}>#{order}</Text>
                </View>
                <View style={styles.orderInfo}>
                  <Text style={styles.orderTitle}>Заказ от клиента</Text>
                  <Text style={styles.orderTime}>2 часа назад</Text>
                </View>
                <View style={styles.orderAmount}>
                  <Text style={styles.orderAmountText}>1,250 ₽</Text>
                </View>
              </View>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: 'white',
    paddingHorizontal: 15,
    paddingVertical: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#999',
    marginTop: 5,
  },
  centerContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
  },
  statsGrid: {
    paddingHorizontal: 10,
    paddingVertical: 10,
    gap: 10,
  },
  statCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
    gap: 12,
  },
  statIcon: {
    width: 50,
    height: 50,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statContent: {
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    color: '#999',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 3,
  },
  section: {
    paddingHorizontal: 10,
    paddingVertical: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  quickActionButton: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  quickActionIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E3F2FD',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  quickActionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
  },
  recentOrdersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  viewAllText: {
    fontSize: 12,
    color: '#2196F3',
    fontWeight: '600',
  },
  recentOrderItem: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 12,
    marginVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  orderNumberBadge: {
    backgroundColor: '#E3F2FD',
    borderRadius: 6,
    minWidth: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  orderNumberText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  orderInfo: {
    flex: 1,
  },
  orderTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  orderTime: {
    fontSize: 11,
    color: '#999',
    marginTop: 2,
  },
  orderAmount: {
    alignItems: 'flex-end',
  },
  orderAmountText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2196F3',
  },
});

export default AdminDashboardScreen;
