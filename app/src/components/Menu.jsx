import React from 'react';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Avatar from '@mui/material/Avatar';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import MenuIcon from '@mui/icons-material/Menu';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Button from '@mui/material/Button';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';

const pages = ['Productos', 'Precios', 'Noticias', 'Contactar'];

function NavBar() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [anchorEl, setAnchorEl] = React.useState(null);

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  return (
    <AppBar position="static">
      <Toolbar sx={{ justifyContent: 'space-between' }}>
        {/* Título visible solo en pantallas grandes */}
        <Typography
          variant="h6"
          sx={{ display: { xs: 'none', md: 'block' } }}
        >
          MiTienda
        </Typography>

        {/* Menú para pantallas pequeñas */}
        {isMobile ? (
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <IconButton color="inherit" onClick={handleMenuOpen}>
              <MenuIcon />
            </IconButton>
            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
            >
              {pages.map((page) => (
                <MenuItem key={page} onClick={handleMenuClose}>
                  {page}
                </MenuItem>
              ))}
            </Menu>
          </Box>
        ) : (
          // Botones en pantallas grandes
          <Box sx={{ display: 'flex', gap: 2 }}>
            {pages.map((page) => (
              <Button key={page} color="inherit">
                {page}
              </Button>
            ))}
          </Box>
        )}

        {/* Icono del carrito y avatar del usuario */}
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <IconButton color="inherit">
            <ShoppingCartIcon />
          </IconButton>
          <Avatar
            alt="Usuario"
            src="/static/images/avatar/1.jpg"
            sx={{ ml: 1 }}
          />
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default NavBar;
