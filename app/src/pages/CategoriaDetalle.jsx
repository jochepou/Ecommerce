// src/pages/CategoriaDetalle.jsx
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Typography, Container, CircularProgress, Alert } from '@mui/material';

function CategoriaDetalle() {
  const { id } = useParams(); // Obtener el :id de la URL
  const [categoria, setCategoria] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const obtenerCategoria = async () => {
      try {
        setCargando(true);
        const respuesta = await axios.get(`http://localhost:3000/api/categorias/${id}`);
        setCategoria(respuesta.data.data);
        setError(null);
      } catch (err) {
        console.error('Error al obtener la categoría:', err);
        setError('No se pudo cargar la categoría.');
      } finally {
        setCargando(false);
      }
    };

    obtenerCategoria();
  }, [id]);

  return (
    <Container sx={{ mt: 4 }}>
      {cargando && <CircularProgress />}
      {error && <Alert severity="error">{error}</Alert>}
      {!cargando && categoria && (
        <>
          <Typography variant="h3" gutterBottom>
            {categoria.nombre}
          </Typography>
          <img
            src={categoria.imagenUrl}
            alt={categoria.nombre}
            style={{ maxWidth: '100%', height: 'auto', borderRadius: '8px' }}
          />
        </>
      )}
    </Container>
  );
}

export default CategoriaDetalle;
