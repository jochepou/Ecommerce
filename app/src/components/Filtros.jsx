import React from "react";
import {
  Paper,
  Box,
  Chip,
  Slider,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  InputAdornment,
  IconButton,
  Button,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";

function Filtros() {
  const [categoria, setCategoria] = React.useState("todos");
  const [precio, setPrecio] = React.useState([0, 5000]);

  return (
    <Paper sx={{ mt: 2, p: 2 }}>
      <Box display="flex" flexWrap="wrap" alignItems="center" gap={2}>
        {/* Búsqueda por texto */}
        <TextField
          label="Buscar"
          variant="outlined"
          size="small"
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton>
                  <SearchIcon />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />

        {/* Filtro por categoría */}
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Categoría</InputLabel>
          <Select
            value={categoria}
            label="Categoría"
            onChange={(e) => setCategoria(e.target.value)}
          >
            <MenuItem value="todos">Todos</MenuItem>
            <MenuItem value="ropa">Ropa</MenuItem>
            <MenuItem value="tecnologia">Tecnología</MenuItem>
            <MenuItem value="hogar">Hogar</MenuItem>
            <MenuItem value="juguetes">Juguetes</MenuItem>
          </Select>
        </FormControl>

        {/* Rango de precio */}
        <Box sx={{ width: 200 }}>
          <Typography variant="body2">Precio: ${precio[0]} - ${precio[1]}</Typography>
          <Slider
            value={precio}
            onChange={(e, newValue) => setPrecio(newValue)}
            valueLabelDisplay="auto"
            min={0}
            max={10000}
          />
        </Box>

        {/* Chips de filtros activos */}
        <Chip label="Envío gratis" color="primary" clickable />
        <Chip label="Descuento" color="secondary" clickable />

        {/* Botón de aplicar filtros */}
        <Button
          variant="contained"
          color="primary"
          startIcon={<FilterListIcon />}
        >
          Aplicar filtros
        </Button>
      </Box>
    </Paper>
  );
}

export default Filtros;
