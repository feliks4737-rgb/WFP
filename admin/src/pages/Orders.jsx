import React, {useEffect, useState} from 'react';
import {
  Container,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Button,
  Box,
  Chip,
  Dialog,
  TextField,
} from '@mui/material';
import LocationIcon from '@mui/icons-material/LocationOn';
import API from '../api';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const response = await API.get('/admin/orders');
      setOrders(response.data);
    } catch (error) {
      console.error('Failed to load orders:', error);
    }
  };

  const handleOpenMap = order => {
    setSelectedOrder(order);
    // Open map or navigation
    if (order.coordinates) {
      window.open(
        `https://yandex.ru/maps/?pt=${order.coordinates.lng},${order.coordinates.lat}`,
      );
    }
  };

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await API.put(`/admin/orders/${orderId}`, {status: newStatus});
      loadOrders();
    } catch (error) {
      console.error('Failed to update order:', error);
    }
  };

  const getStatusColor = status => {
    switch (status) {
      case 'pending':
        return 'warning';
      case 'confirmed':
        return 'info';
      case 'in_progress':
        return 'success';
      case 'completed':
        return 'success';
      case 'cancelled':
        return 'error';
      default:
        return 'default';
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

  return (
    <Container maxWidth="lg" sx={{py: 4}}>
      <Typography variant="h4" sx={{mb: 3, fontWeight: 'bold'}}>
        Управление заказами
      </Typography>

      <TableContainer component={Paper}>
        <Table>
          <TableHead sx={{backgroundColor: '#f5f5f5'}}>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Клиент</TableCell>
              <TableCell>Адрес</TableCell>
              <TableCell align="right">Сумма (₽)</TableCell>
              <TableCell>Статус</TableCell>
              <TableCell align="center">Действия</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.map(order => (
              <TableRow key={order.id}>
                <TableCell>#{order.id.slice(0, 8)}</TableCell>
                <TableCell>{order.userId?.name || 'N/A'}</TableCell>
                <TableCell>
                  <Box sx={{display: 'flex', alignItems: 'center', gap: 1}}>
                    {order.address}
                    <Button
                      size="small"
                      startIcon={<LocationIcon />}
                      onClick={() => handleOpenMap(order)}>
                      Яндекс
                    </Button>
                  </Box>
                </TableCell>
                <TableCell align="right">{order.totalPrice}</TableCell>
                <TableCell>
                  <Chip label={getStatusText(order.status)} color={getStatusColor(order.status)} />
                </TableCell>
                <TableCell align="center">
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => handleUpdateOrderStatus(order.id, 'confirmed')}>
                    Подтвердить
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => handleUpdateOrderStatus(order.id, 'completed')}>
                    Завершить
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
};

export default Orders;
