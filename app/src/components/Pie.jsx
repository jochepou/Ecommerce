import { Link } from "react-router-dom";
import { Paper, Container, Grid, Typography, IconButton } from "@mui/material";
import InstagramIcon from '@mui/icons-material/Instagram';
import FacebookIcon from '@mui/icons-material/Facebook';
import TwitterIcon from '@mui/icons-material/Twitter';

function Pie() {
  return (
        <Paper
        sx={{ mt: 4, p: 2, backgroundColor: '#1976d2', color: 'white' }}
        component="footer"
      >
        <Container>
          <Grid container spacing={2}>
            {/* Contacto */}
            <Grid item xs={12} sm={4}>
              <Typography variant="h6">Contacto</Typography>
              <Typography variant="body2">jochepou@gmail.com</Typography>
              <Typography variant="body2">+54 341 651-4762</Typography>
            </Grid>

            {/* Enlaces con Link */}
            <Grid item xs={12} sm={4}>
              <Typography variant="h6">Enlaces</Typography>
              <Typography variant="body2">
                <Link to="/privacidad" style={{ color: 'white', textDecoration: 'none' }}>
                  Política de privacidad
                </Link>
              </Typography>
              <Typography variant="body2">
                <Link to="/terminos" style={{ color: 'white', textDecoration: 'none' }}>
                  Términos y condiciones
                </Link>
              </Typography>

            </Grid>

            {/* Redes sociales */}
            <Grid item xs={12} sm={4}>
              <Typography variant="h6">Síguenos</Typography>

              <a href="https://www.instagram.com/joseluispou/" target="_blank" rel="noopener noreferrer">
                <IconButton color="inherit">
                  <InstagramIcon />
                </IconButton>
              </a>

              <a href="https://www.facebook.com/joseluis.pou.9" target="_blank" rel="noopener noreferrer">
                <IconButton color="inherit">
                  <FacebookIcon />
                </IconButton>
              </a>

              <a href="https://x.com/JochePou" target="_blank" rel="noopener noreferrer">
                <IconButton color="inherit">
                  <TwitterIcon />
                </IconButton>
              </a>
            </Grid>
          </Grid>
        </Container>
      </Paper>
  );
}

export default Pie;

