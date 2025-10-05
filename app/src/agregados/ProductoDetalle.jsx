// src/pages/ProductoDetalle.jsx
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

function ProductoDetalle() {
  const { id } = useParams();

  const [producto, setProducto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cargarProducto = async () => {
      try {
        setCargando(true);
        setError(null);

        const resProducto = await axios.get(`/api/productos/${id}`);
        setProducto(resProducto.data); // tu backend devuelve el objeto directo
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setCargando(false);
      }
    };

    cargarProducto();
  }, [id]);

  if (cargando) return <p>Cargando producto...</p>;
  if (error) return <p>Error: {error}</p>;
  if (!producto) return <p>Producto no disponible.</p>;

  return (
    <div>
      <h2>{producto.nombre}</h2>
      <p>Precio: ${Number(producto.precioUnitario).toFixed(2)}</p>
      {producto.descripcion && <p>{producto.descripcion}</p>}
    </div>
  );
}

export default ProductoDetalle;
