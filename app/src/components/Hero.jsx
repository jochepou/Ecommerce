import { Box, Container, Typography, Button, Grid, Paper } from '@mui/material';

function OfertaEspecial() {
  return (
    <Box sx={{ mt: 4 }}>
      <Container>
        <Paper elevation={3} sx={{ p: 4, backgroundColor: '#f5f5f5' }}>
          <Grid container alignItems="center" justifyContent="center" spacing={2}>
            <Grid item xs={12}>
              <Typography variant="h4" align="center" gutterBottom>
                ¡Oferta especial por tiempo limitado!
              </Typography>
            </Grid>
            <Grid item>
              <Button variant="contained" color="primary">
                Compra ahora
              </Button>
            </Grid>
          </Grid>
        </Paper>
      </Container>
    </Box>
  );
}

export default OfertaEspecial;
