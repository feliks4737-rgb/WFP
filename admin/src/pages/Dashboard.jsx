import React, {useEffect, useState} from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Container,
  Paper,
} from '@mui/material';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import API from '../api';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    totalRevenue: 0,
    totalServices: 0,
  });
  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      // Mock data for demo
      setStats({
        totalOrders: 156,
        pendingOrders: 12,
        totalRevenue: 125430,
        totalServices: 28,
      });
      setChartData([
        {name: 'Пн', заказы: 24},
        {name: 'Вт', заказы: 13},
        {name: 'Ср', заказы: 18},
        {name: 'Чт', заказы: 39},
        {name: 'Пт', заказы: 32},
        {name: 'Сб', заказы: 28},
        {name: 'Вс', заказы: 22},
      ]);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const COLORS = ['#2196F3', '#FFB800', '#4CAF50', '#FF6B6B'];

  return (
    <Container maxWidth="lg" sx={{py: 4}}>
      <Typography variant="h4" sx={{mb: 3, fontWeight: 'bold'}}>
        Панель администратора
      </Typography>

      <Grid container spacing={3} sx={{mb: 4}}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary">
                Всего заказов
              </Typography>
              <Typography variant="h5" sx={{fontWeight: 'bold', mt: 1}}>
                {stats.totalOrders}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary">
                В ожидании
              </Typography>
              <Typography variant="h5" sx={{fontWeight: 'bold', mt: 1, color: '#FFB800'}}>
                {stats.pendingOrders}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary">
                Доход
              </Typography>
              <Typography variant="h5" sx={{fontWeight: 'bold', mt: 1, color: '#4CAF50'}}>
                {stats.totalRevenue} ₽
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary">
                Услуг
              </Typography>
              <Typography variant="h5" sx={{fontWeight: 'bold', mt: 1, color: '#2196F3'}}>
                {stats.totalServices}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{mb: 2}}>
                Заказы за неделю
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="заказы" fill="#2196F3" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{mb: 2}}>
                Статус заказов
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={[
                      {name: 'Завершено', value: 120},
                      {name: 'В процессе', value: 24},
                      {name: 'Ожидание', value: 12},
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value">
                    <Cell fill="#4CAF50" />
                    <Cell fill="#FFB800" />
                    <Cell fill="#2196F3" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Dashboard;
