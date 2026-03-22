import React, {useState} from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Box,
  IconButton,
  Menu,
  MenuItem,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import InventoryIcon from '@mui/icons-material/Inventory';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import ChatIcon from '@mui/icons-material/Chat';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import {Link} from 'react-router-dom';

const Layout = ({user, onLogout, children}) => {
  const [openDrawer, setOpenDrawer] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  const menuItems = [
    {icon: DashboardIcon, label: 'Dashboard', path: '/'},
    {icon: InventoryIcon, label: 'Services', path: '/services'},
    {icon: ShoppingCartIcon, label: 'Orders', path: '/orders'},
    {icon: ChatIcon, label: 'Chats', path: '/chats'},
  ];

  return (
    <Box sx={{display: 'flex'}}>
      <AppBar position="fixed" sx={{zIndex: 1301}}>
        <Toolbar>
          <IconButton
            color="inherit"
            onClick={() => setOpenDrawer(!openDrawer)}
            sx={{mr: 2}}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" sx={{flex: 1}}>
            Services Admin Panel
          </Typography>
          <IconButton
            color="inherit"
            onClick={e => setAnchorEl(e.currentTarget)}>
            <AccountCircleIcon />
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={() => setAnchorEl(null)}>
            <MenuItem disabled>{user?.name}</MenuItem>
            <MenuItem onClick={onLogout}>Logout</MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Drawer
        anchor="left"
        open={openDrawer}
        onClose={() => setOpenDrawer(false)}
        sx={{width: 250}}>
        <Box sx={{pt: 8, width: 250}}>
          <List>
            {menuItems.map((item, idx) => (
              <ListItem
                button
                key={idx}
                component={Link}
                to={item.path}
                onClick={() => setOpenDrawer(false)}>
                <ListItemIcon>
                  <item.icon />
                </ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>

      <Box sx={{flex: 1, marginTop: 8}}>
        {children}
      </Box>
    </Box>
  );
};

export default Layout;
