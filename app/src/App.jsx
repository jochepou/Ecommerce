import { BrowserRouter, Routes, Route  } from "react-router-dom";
import Home from "./pages/Home";
import NavBar from "./components/Menu";
import Pie from "./components/Pie";
import ProductoDetalle from './agregados/ProductoDetalle';
import GestionCategorias from "./pages/admin/GestionCategorias";
import GestionUsuarios from "./pages/admin/GestionUsuarios";
import GestionProductos from "./pages/admin/GestionProductos.jsx";



function App() {
  return (
    <>       
      <BrowserRouter>
        <NavBar />
        <Routes>
          <Route path="/" element={<Home />} /> 
          <Route path="/producto/:id" element={<ProductoDetalle />} />
          <Route path="/admin/categorias" element={<GestionCategorias />} />
          <Route path="/admin/usuarios" element={<GestionUsuarios />} />
          <Route path="/admin/productos" element={<GestionProductos />} />

        </Routes>  
        <Pie />    
      </BrowserRouter>      
    </>
  );
}

export default App;