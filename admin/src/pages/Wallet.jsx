import React, { useEffect, useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  CircularProgress,
} from '@mui/material';
import API from '../api';

const AdminWalletPage = () => {
  const [wallets, setWallets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [transferForm, setTransferForm] = useState({
    amount: '',
    description: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [walletsRes, statsRes] = await Promise.all([
        API.adminGetWallets?.() || fetch('/api/wallet/admin/all').then(r => r.json()),
        API.adminGetCashbackStats?.() || fetch('/api/wallet/admin/stats').then(r => r.json()),
      ]);
      setWallets(walletsRes.data || walletsRes);
      setStats(statsRes.data || statsRes);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (user) => {
    setSelectedUser(user);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setTransferForm({ amount: '', description: '' });
  };

  const handleTransfer = async () => {
    if (!transferForm.amount || parseFloat(transferForm.amount) <= 0) {
      alert('Введите корректную сумму');
      return;
    }

    try {
      await API.adminTransferCashback?.(selectedUser._id, {
        amount: parseFloat(transferForm.amount),
        description: transferForm.description,
      }) || fetch('/api/wallet/admin/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: selectedUser._id,
          amount: parseFloat(transferForm.amount),
          description: transferForm.description,
        }),
      });

      alert('Кэшбек успешно переведен');
      handleCloseDialog();
      loadData();
    } catch (error) {
      alert('Ошибка при переводе кэшбека');
    }
  };

  if (loading) return <CircularProgress />;

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3 }}>
        💰 Управление кэшбеком
      </Typography>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Всего начислено
              </Typography>
              <Typography variant="h5">
                {stats?.totalCashbackEarned || 0}₽
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Выведено
              </Typography>
              <Typography variant="h5">
                {stats?.totalCashbackWithdrawn || 0}₽
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                На счетах
              </Typography>
              <Typography variant="h5">
                {stats?.totalCashbackBalance || 0}₽
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Пользователей с кэшбеком
              </Typography>
              <Typography variant="h5">
                {stats?.usersWithCashback || 0}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Wallets Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead sx={{ backgroundColor: '#f5f5f5' }}>
            <TableRow>
              <TableCell>Пользователь</TableCell>
              <TableCell>Email</TableCell>
              <TableCell align="right">Текущий кэшбек</TableCell>
              <TableCell align="right">Всего заработано</TableCell>
              <TableCell align="right">Выведено</TableCell>
              <TableCell align="center">Действие</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {wallets.map((wallet) => (
              <TableRow key={wallet._id} hover>
                <TableCell>{wallet.userId?.name}</TableCell>
                <TableCell>{wallet.userId?.email}</TableCell>
                <TableCell align="right" sx={{ fontWeight: 'bold', color: '#FF9800' }}>
                  {wallet.cashbackBalance}₽
                </TableCell>
                <TableCell align="right">{wallet.totalCashbackEarned}₽</TableCell>
                <TableCell align="right">{wallet.totalCashbackWithdrawn}₽</TableCell>
                <TableCell align="center">
                  <Button
                    size="small"
                    variant="contained"
                    onClick={() => handleOpenDialog(wallet.userId)}>
                    Начислить
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Transfer Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          Начислить кэшбек для {selectedUser?.name}
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <TextField
            fullWidth
            label="Сумма (₽)"
            type="number"
            value={transferForm.amount}
            onChange={(e) =>
              setTransferForm({ ...transferForm, amount: e.target.value })
            }
            margin="normal"
          />
          <TextField
            fullWidth
            label="Описание"
            multiline
            rows={3}
            value={transferForm.description}
            onChange={(e) =>
              setTransferForm({ ...transferForm, description: e.target.value })
            }
            margin="normal"
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Отмена</Button>
          <Button onClick={handleTransfer} variant="contained">
            Начислить
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default AdminWalletPage;
