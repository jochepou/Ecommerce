//Simulacro 3
import React, { useState } from 'react';
import { Box, Button, TextField, Typography } from '@mui/material';

function EntradaCupon() {
  const [codigoCupon, setCodigoCupon] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [exito, setExito] = useState(false);

    const aplicarCupon = async () => {
        if (!codigoCupon.trim()) {
            setMensaje('Por favor ingrese un código de cupón.');
            setExito(false);
            return;
        }

        try {
            const res = await fetch(`/api/cupones-descuento/validar/${codigoCupon}`);
            const data = await res.json();

            if (!res.ok || !data?.cupon) {
            throw new Error(data.message || 'Cupón inválido o inactivo');
            }

            setMensaje(`Cupón aplicado: ${data.cupon.nombreCupon} (${data.cupon.porcentajeDescuento}%)`);
            setExito(true);
        } catch (error) {
            setMensaje(error.message);
            setExito(false);
        }
    };

    return (
        <Box sx={{ mb: 3 }}>
            <TextField
                label="Código de cupón"
                variant="outlined"
                value={codigoCupon}
                onChange={(e) => setCodigoCupon(e.target.value.toUpperCase())} // Opcional: convertir a mayúsculas
                size="small"
            />
            <Button variant="contained" sx={{ ml: 2 }} onClick={aplicarCupon}>
                Aplicar Cupón
            </Button>

            {mensaje && (
                <Typography sx={{ mt: 1, color: exito ? 'green' : 'red' }}>
                {mensaje}
                </Typography>
            )}
        </Box>
    );
}

export default EntradaCupon;
