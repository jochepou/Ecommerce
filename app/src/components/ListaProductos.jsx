import {
  Box,
  Grid,
  Card,
  CardMedia,
  CardContent,
  CardActions,
  Typography,
  Button,
  Rating,
  Chip,
  IconButton,
} from "@mui/material";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import { Link } from "react-router-dom";
import { useEffect } from "react";
import { useState } from "react";

// Formatear precios
const formatoPrecio = (valor) =>
  new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: 0,
  }).format(valor);

  function ListaProductos() {
    const [productos, setProductos] = useState([])

    console.log(productos)

    useEffect(() => {
        const fetchData = async () => {
          try {
            const res = await fetch("http://localhost:3000/api/productos");
            if (!res.ok) throw new Error("Error en la respuesta del servidor");
            const json = await res.json();
            setProductos(json);
          } catch (err) {
            console.log(err.message);
          } finally {
            console.log("se obtuvieron los productos: "+productos);
          }
        };

        fetchData();
      }, []);




    return (
    <Box sx={{ mt: 2 }}>
      <Grid container spacing={2}>
        {productos.map((producto) => {
          const tieneDescuento = producto.oferta && producto.descuento > 0;
          const precioConDescuento = tieneDescuento
            ? producto.precioUnitario * (1 - producto.descuento / 100)
            : producto.precioUnitario;


          return (
            <Grid item xs={12} sm={6} md={3} key={producto.id}>
              <Card
                component={Link}
                to={`/producto/${producto.id}`}
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  position: "relative",
                  border: producto.oferta ? "2px solid #f50057" : "none",
                  textDecoration: "none",
                  color: "inherit",
                  cursor: "pointer",
                  "&:hover": {
                    boxShadow: 6,
                  },
                }}
              >
                {producto.oferta && (
                  <Chip
                    label="¡Oferta!"
                    color="secondary"
                    size="small"
                    sx={{
                      position: "absolute",
                      top: 8,
                      left: 8,
                      zIndex: 1,
                      fontWeight: "bold",
                    }}
                  />
                )}

                <CardMedia
                  component="img"
                  height="160"
                  image={producto.imagen}
                  alt={producto.nombre}
                />

                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6">{producto.nombre}</Typography>

                  {tieneDescuento ? (
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ textDecoration: "line-through" }}
                      >
                        {formatoPrecio(producto.precioUnitario)}
                      </Typography>
                      <Typography variant="subtitle1" color="primary" fontWeight="bold">
                        {formatoPrecio(precioConDescuento)}
                      </Typography>
                    </Box>
                  ) : (
                    <Typography variant="subtitle1" color="primary" fontWeight="bold">
                      {formatoPrecio(producto.precioUnitario)}
                    </Typography>
                  )}

                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    {producto.descripcion}
                  </Typography>

                  <Box sx={{ mt: 1 }}>
                    <Rating
                      name="read-only"
                      value={producto.rating}
                      readOnly
                      size="small"
                    />
                  </Box>

                  {producto.envioGratis && (
                    <Chip label="Envío gratis" color="success" size="small" sx={{ mt: 1 }} />
                  )}
                </CardContent>

                <CardActions sx={{ justifyContent: "space-between" }}>
                  <Button variant="contained" size="small" startIcon={<ShoppingCartIcon />}>
                    Comprar
                  </Button>
                  <IconButton color="secondary">
                    <FavoriteBorderIcon />
                  </IconButton>
                </CardActions>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
}

export default ListaProductos;
