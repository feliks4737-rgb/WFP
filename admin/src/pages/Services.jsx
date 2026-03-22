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
  Button,
  Dialog,
  TextField,
  Box,
  Typography,
  IconButton,
  Chip,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import API from '../api';

const Services = () => {
  const [services, setServices] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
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
    try {
      const response = await API.get('/services');
      setServices(response.data);
    } catch (error) {
      console.error('Failed to load services:', error);
    }
  };

  const handleOpenDialog = service => {
    if (service) {
      setEditingService(service);
      setFormData({
        name: service.name,
        description: service.description,
        price: service.price.toString(),
        duration: service.duration.toString(),
        category: service.category,
      });
    } else {
      setEditingService(null);
      setFormData({name: '', description: '', price: '', duration: '', category: ''});
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleSaveService = async () => {
    try {
      if (editingService) {
        const response = await API.put(`/services/admin/${editingService.id}`, {
          ...formData,
          price: parseFloat(formData.price),
          duration: parseInt(formData.duration),
        });
        setServices(services.map(s => (s.id === editingService.id ? response.data : s)));
      } else {
        const response = await API.post('/services/admin', {
          ...formData,
          price: parseFloat(formData.price),
          duration: parseInt(formData.duration),
        });
        setServices([...services, response.data]);
      }
      handleCloseDialog();
    } catch (error) {
      console.error('Failed to save service:', error);
    }
  };

  const handleDeleteService = async id => {
    if (window.confirm('Вы уверены?')) {
      try {
        await API.delete(`/services/admin/${id}`);
        setServices(services.filter(s => s.id !== id));
      } catch (error) {
        console.error('Failed to delete service:', error);
      }
    }
  };

  return (
    <Container maxWidth="lg" sx={{py: 4}}>
      <Box sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3}}>
        <Typography variant="h4" sx={{fontWeight: 'bold'}}>
          Управление услугами
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog(null)}>
          Добавить услугу
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead sx={{backgroundColor: '#f5f5f5'}}>
            <TableRow>
              <TableCell>Название</TableCell>
              <TableCell>Категория</TableCell>
              <TableCell align="right">Цена (₽)</TableCell>
              <TableCell align="right">Длительность (мин)</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {services.map(service => (
              <TableRow key={service.id}>
                <TableCell>
                  <Typography variant="body2" sx={{fontWeight: 500}}>
                    {service.name}
                  </Typography>
                  <Typography variant="caption" sx={{color: '#999'}}>
                    {service.description}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip label={service.category} size="small" />
                </TableCell>
                <TableCell align="right">{service.price}</TableCell>
                <TableCell align="right">{service.duration}</TableCell>
                <TableCell align="center">
                  <IconButton
                    size="small"
                    onClick={() => handleOpenDialog(service)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => handleDeleteService(service.id)}>
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <Box sx={{p: 3}}>
          <Typography variant="h6" sx={{mb: 2}}>
            {editingService ? 'Редактировать услугу' : 'Новая услуга'}
          </Typography>

          <TextField
            fullWidth
            label="Название"
            value={formData.name}
            onChange={e => setFormData({...formData, name: e.target.value})}
            sx={{mb: 2}}
          />

          <TextField
            fullWidth
            label="Описание"
            multiline
            rows={3}
            value={formData.description}
            onChange={e => setFormData({...formData, description: e.target.value})}
            sx={{mb: 2}}
          />

          <TextField
            fullWidth
            label="Цена (₽)"
            type="number"
            value={formData.price}
            onChange={e => setFormData({...formData, price: e.target.value})}
            sx={{mb: 2}}
          />

          <TextField
            fullWidth
            label="Длительность (мин)"
            type="number"
            value={formData.duration}
            onChange={e => setFormData({...formData, duration: e.target.value})}
            sx={{mb: 2}}
          />

          <TextField
            fullWidth
            label="Категория"
            value={formData.category}
            onChange={e => setFormData({...formData, category: e.target.value})}
            sx={{mb: 3}}
          />

          <Box sx={{display: 'flex', justifyContent: 'flex-end', gap: 1}}>
            <Button onClick={handleCloseDialog}>Отмена</Button>
            <Button variant="contained" onClick={handleSaveService}>
              Сохранить
            </Button>
          </Box>
        </Box>
      </Dialog>
    </Container>
  );
};

export default Services;
