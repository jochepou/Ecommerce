import { useState, useEffect } from 'react'
import axios from 'axios'
 
function AppSimple() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Función para obtener los productos del backend
    const obtenerProductos = async () => {
      try {
        setCargando(true);
        // Llamada a la API usando axios
        const respuesta = await axios.get('http://localhost:3000/api/productos');
        console.log("Respuesta de la API:",respuesta.data);
        setProductos(respuesta.data.data);
        // console.log("Productos 1:",respuesta.data.data[0]);
        setError(null);
      } catch (err) {
        console.error('Error al obtener productos:', err);
        setError('Error al cargar los productos. Por favor, intenta de nuevo más tarde.');
      } finally {
        setCargando(false);
      }
    };

    obtenerProductos();
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <header className="bg-gray-800 py-6 shadow-lg">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold text-center text-indigo-400">Catálogo de Productos</h1>
          <p className="text-center text-gray-400 mt-2">Demo de conexión React-Backend con Axios</p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {cargando && (
          <div className="flex justify-center items-center py-12">
            <div className="animate-pulse text-indigo-400 text-lg">Cargando productos...</div>
          </div>
        )}
        
        {error && (
          <div className="bg-red-900 text-white p-4 rounded-lg shadow-lg my-4">
            <p className="text-center">{error}</p>
          </div>
        )}
      
        {!cargando && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6"> 
            {productos.length > 0 ? (
              productos.map(producto => (
                <div key={producto.id} className="bg-gray-800 rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow duration-300 hover:bg-gray-700">
                  <div className="p-6">
                    <h2 className="text-xl font-semibold text-indigo-400 mb-2">{producto.nombre}</h2>
                    <p className="text-green-400 font-medium mb-2">Precio: ${producto.precio}</p>
                    <p className="text-gray-400 mb-2">Categoría: <span className="text-indigo-300">{producto.categoria}</span></p>
                    <p className="text-gray-400">Stock disponible: <span className="text-yellow-400 font-medium">{producto.stock} unidades</span></p>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-gray-400">
                <p>No hay productos disponibles.</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  )
}

export default AppSimple


 