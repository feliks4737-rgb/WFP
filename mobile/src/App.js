import React, {useEffect} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {Provider} from 'react-redux';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import Icon from 'react-native-vector-icons/Ionicons';
import {store} from './redux/store';
import {setAuthToken} from './api/client';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Screens
import LoginScreen from './screens/auth/LoginScreen';
import RegisterScreen from './screens/auth/RegisterScreen';
import CatalogScreen from './screens/client/CatalogScreen';
import ServiceDetailScreen from './screens/client/ServiceDetailScreen';
import CartScreen from './screens/client/CartScreen';
import CheckoutScreen from './screens/client/CheckoutScreen';
import ChatScreen from './screens/client/ChatScreen';
import OrderHistoryScreen from './screens/client/OrderHistoryScreen';
import ProfileScreen from './screens/client/ProfileScreen';

// Admin Screens
import AdminDashboardScreen from './screens/admin/AdminDashboardScreen';
import AdminCatalogScreen from './screens/admin/AdminCatalogScreen';
import AdminOrdersScreen from './screens/admin/AdminOrdersScreen';
import AdminChatsScreen from './screens/admin/AdminChatsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const ClientNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        tabBarIcon: ({focused, color, size}) => {
          let iconName;
          if (route.name === 'Catalog') {
            iconName = focused ? 'list' : 'list-outline';
          } else if (route.name === 'Cart') {
            iconName = focused ? 'cart' : 'cart-outline';
          } else if (route.name === 'Chat') {
            iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
          } else if (route.name === 'Orders') {
            iconName = focused ? 'receipt' : 'receipt-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }
          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#2196F3',
        tabBarInactiveTintColor: '#999',
        headerShown: true,
      })}>
      <Tab.Screen
        name="Catalog"
        component={CatalogScreen}
        options={{title: 'Каталог услуг'}}
      />
      <Tab.Screen
        name="Cart"
        component={CartScreen}
        options={{title: 'Корзина'}}
      />
      <Tab.Screen
        name="Chat"
        component={ChatScreen}
        options={{title: 'Чат поддержки'}}
      />
      <Tab.Screen
        name="Orders"
        component={OrderHistoryScreen}
        options={{title: 'Мои заказы'}}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{title: 'Профиль'}}
      />
    </Tab.Navigator>
  );
};

const AdminNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        tabBarIcon: ({focused, color, size}) => {
          let iconName;
          if (route.name === 'AdminDashboard') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'AdminCatalog') {
            iconName = focused ? 'folder' : 'folder-outline';
          } else if (route.name === 'AdminOrders') {
            iconName = focused ? 'checkmark-done' : 'checkmark-done-outline';
          } else if (route.name === 'AdminChats') {
            iconName = focused ? 'people' : 'people-outline';
          }
          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#FF9800',
        tabBarInactiveTintColor: '#999',
        headerShown: true,
      })}>
      <Tab.Screen
        name="AdminDashboard"
        component={AdminDashboardScreen}
        options={{title: 'Панель'}}
      />
      <Tab.Screen
        name="AdminCatalog"
        component={AdminCatalogScreen}
        options={{title: 'Каталог'}}
      />
      <Tab.Screen
        name="AdminOrders"
        component={AdminOrdersScreen}
        options={{title: 'Заказы'}}
      />
      <Tab.Screen
        name="AdminChats"
        component={AdminChatsScreen}
        options={{title: 'Чаты'}}
      />
    </Tab.Navigator>
  );
};

const App = () => {
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [userRole, setUserRole] = React.useState(null);
  const [isLoading, setIsLoading] = React.useState(true);

  useEffect(() => {
    const loadAuthState = async () => {
      try {
        const token = await AsyncStorage.getItem('authToken');
        const role = await AsyncStorage.getItem('userRole');

        if (token) {
          setAuthToken(token);
          setIsAuthenticated(true);
          setUserRole(role);
        }
      } catch (error) {
        console.error('Failed to load auth state:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadAuthState();
  }, []);

  if (isLoading) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <Provider store={store}>
        <NavigationContainer>
          <Stack.Navigator
            screenOptions={{
              headerShown: false,
              animationEnabled: true,
            }}>
            {!isAuthenticated ? (
              <>
                <Stack.Screen
                  name="Login"
                  component={LoginScreen}
                  options={{animationEnabled: false}}
                />
                <Stack.Screen
                  name="Register"
                  component={RegisterScreen}
                  options={{animationEnabled: false}}
                />
              </>
            ) : userRole === 'admin' ? (
              <>
                <Stack.Screen name="AdminApp" component={AdminNavigator} />
              </>
            ) : (
              <>
                <Stack.Screen name="ClientApp" component={ClientNavigator} />
                <Stack.Screen
                  name="ServiceDetail"
                  component={ServiceDetailScreen}
                />
                <Stack.Screen name="Checkout" component={CheckoutScreen} />
              </>
            )}
          </Stack.Navigator>
        </NavigationContainer>
      </Provider>
    </GestureHandlerRootView>
  );
};

export default App;
