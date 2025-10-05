import React from 'react';
import { AppBar, Toolbar, Typography, IconButton, Box, Avatar, Container, Grid, Button, Card, CardContent, CardMedia, BottomNavigation, BottomNavigationAction, Paper, Tabs, Tab } from '@mui/material';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import ImageIcon from '@mui/icons-material/Image';
import InstagramIcon from '@mui/icons-material/Instagram';
import FacebookIcon from '@mui/icons-material/Facebook';
import TwitterIcon from '@mui/icons-material/Twitter';
import Carrusel from "../components/Carrusel";
import Filtros from "../components/Filtros";
import ListaProductos from "../components/ListaProductos";
import Hero from "../components/Hero";


function Home() {
  return (
    <Box>
      {/* 2. Banner de fotografías */}
      <Box sx={{ mt: 2, height: 400, backgroundColor: '#ccc', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Carrusel/>
      </Box>

      {/* 3. Barra de filtros */}
      <Filtros/>

      {/* 4. Lista de productos */}
      <ListaProductos/>

      {/* 5. Bloque "Hero" */}
      <Hero/>

    </Box>
  );
}

export default Home;
