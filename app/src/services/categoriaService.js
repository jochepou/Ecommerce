import api from './api';

const BASE_URL = '/categorias';

const categoriaService = {
  /**
   * Obtiene todas las categorías con paginación y filtros
   * @param {Object} options - Opciones de búsqueda y paginación
   * @returns {Promise} - Promesa con los datos de las categorías
   */
  getAll: async (options = {}) => {
    const { page = 1, limit = 10, search, activo, sort, direction } = options;
    
    const params = {
      page,
      limit,
      ...(search && { search }),
      ...(activo !== undefined && { activo }),
      ...(sort && { sort }),
      ...(direction && { direction })
    };
    
    return api.get(BASE_URL, { params });
  },
  
  /**
   * Obtiene una categoría por su ID
   * @param {string|number} id - ID de la categoría
   * @returns {Promise} - Promesa con los datos de la categoría
   */
  getById: async (id) => {
    return api.get(`${BASE_URL}/${id}`);
  },
  
  /**
   * Crea una nueva categoría
   * @param {Object} data - Datos de la categoría a crear
   * @returns {Promise} - Promesa con la respuesta de la creación
   */
  create: async (data) => {
    return api.post(BASE_URL, data);
  },
  
  /**
   * Actualiza una categoría existente
   * @param {string|number} id - ID de la categoría a actualizar
   * @param {Object} data - Datos actualizados de la categoría
   * @returns {Promise} - Promesa con la respuesta de la actualización
   */
  update: async (id, data) => {
    return api.put(`${BASE_URL}/${id}`, data);
  },
  
  /**
   * Elimina una categoría por su ID
   * @param {string|number} id - ID de la categoría a eliminar
   * @returns {Promise} - Promesa con la respuesta de la eliminación
   */
  delete: async (id) => {
    return api.delete(`${BASE_URL}/${id}`);
  },
  
  /**
   * Obtiene todos los productos asociados a una categoría
   * @param {string|number} id - ID de la categoría
   * @param {Object} options - Opciones de búsqueda y paginación
   * @returns {Promise} - Promesa con los productos de la categoría
   */
  getProductosByCategoria: async (id, options = {}) => {
    const { page = 1, limit = 10 } = options;
    
    const params = {
      page,
      limit
    };
    
    return api.get(`${BASE_URL}/${id}/productos`, { params });
  }
};

export default categoriaService;
