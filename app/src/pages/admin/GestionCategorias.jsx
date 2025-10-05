// src/pages/admin/GestionCategorias.jsx
import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, ChevronUp, ChevronDown, Search, Filter, Tag } from 'lucide-react';
import api from '../../services/api';
import * as toast from '../../utils/toast';
import moment from 'moment';
import 'react-toastify/dist/ReactToastify.css';
import ConfirmationDialog from '../../components/ConfirmationDialog';
import Modal from '../../components/Modal';
import Pagination from '../../components/Paginacion';
import RenderSkeletonRows from '../../components/RenderSkeletonRows';

const API_URL = '/categorias';

// Para DEV: definí estos en .env del frontend (Vite) y reiniciá el dev server:
// VITE_API_URL=http://localhost:3000/api
// VITE_ADMIN_EMAIL=juan.perez@empresa.com
// VITE_ADMIN_PASS=admin1234
const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL;
const ADMIN_PASS = import.meta.env.VITE_ADMIN_PASS;
const authHeader =
  ADMIN_EMAIL && ADMIN_PASS ? { Authorization: `Basic ${btoa(`${ADMIN_EMAIL}:${ADMIN_PASS}`)}` } : {};

function GestionCategorias() {
  const [categorias, setCategorias] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortField, setSortField] = useState('nombre');
  const [sortDirection, setSortDirection] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategoria, setEditingCategoria] = useState(null);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    activo: true,
  });

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [categoriaToDelete, setCategoriaToDelete] = useState(null);

  const [loading, setLoading] = useState(false);
  const [productosCount, setProductosCount] = useState({});

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearchTerm(searchTerm), 500);
    return () => clearTimeout(t);
  }, [searchTerm]);

  useEffect(() => {
    fetchCategorias();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, debouncedSearchTerm, statusFilter, sortField, sortDirection]);

  const fetchCategorias = async () => {
    setLoading(true);
    try {
      const params = {
        page: currentPage,
        limit: itemsPerPage,
        search: debouncedSearchTerm || undefined,
        activo: statusFilter, // 'all' | 'true' | 'false'
        sort: sortField,
        direction: sortDirection,
      };

      // GET público
      const response = await api.get(API_URL, { params });

      if (response.data?.data) {
        setCategorias(response.data.data);
        setTotalPages(response.data.pagination?.totalPages || 1);
        setTotalItems(response.data.pagination?.totalItems || 0);

        const ids = response.data.data.map((c) => c.id);
        await fetchProductosCount(ids);
      } else {
        setCategorias([]);
        setTotalPages(1);
        setTotalItems(0);
      }
    } catch (err) {
      console.error('Error al obtener categorías:', err);
      toast.error('Error al cargar las categorías');
      setCategorias([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchProductosCount = async (categoriaIds) => {
    try {
      const counts = {};
      // GET público
      for (const id of categoriaIds) {
        const r = await api.get(`${API_URL}/${id}/productos`, { params: { limit: 1 } });
        counts[id] = r.data.pagination?.totalItems || 0;
      }
      setProductosCount(counts);
    } catch (err) {
      console.error('Error al obtener conteo de productos:', err);
    }
  };

  const handleSort = (col) => {
    if (sortField === col) setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    else {
      setSortField(col);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((p) => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleOpenModal = (categoria = null) => {
    if (categoria) {
      setEditingCategoria(categoria);
      setFormData({
        nombre: categoria.nombre,
        descripcion: categoria.descripcion || '',
        activo: categoria.activo,
      });
    } else {
      setEditingCategoria(null);
      setFormData({ nombre: '', descripcion: '', activo: true });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => setIsModalOpen(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const body = { ...formData };

      if (editingCategoria) {
        // PUT protegido con Basic
        await api.put(`${API_URL}/${editingCategoria.id}`, body, { headers: authHeader });
        toast.success('Categoría actualizada con éxito');
      } else {
        // POST protegido con Basic
        await api.post(API_URL, body, { headers: authHeader });
        toast.success('Categoría creada con éxito');
      }

      handleCloseModal();
      fetchCategorias();
    } catch (err) {
      console.error('Error al guardar categoría:', err);
      toast.error(err.response?.data?.message || 'Error al guardar categoría');
    }
  };

  const handleDeleteClick = (categoria) => {
    setCategoriaToDelete(categoria);
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (!categoriaToDelete) return;
    try {
      await api.delete(`${API_URL}/${categoriaToDelete.id}`, { headers: authHeader });
      toast.success('Categoría eliminada con éxito');
      setShowDeleteConfirm(false);
      setCategoriaToDelete(null);
      fetchCategorias();
    } catch (err) {
      console.error('Error al eliminar categoría:', err);
      toast.error('Error al eliminar la categoría');
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteConfirm(false);
    setCategoriaToDelete(null);
  };

  const paginatedCategorias = categorias || [];

  return (
    <div className="p-6 bg-white dark:bg-gray-900 min-h-screen">
      <style>{`
        .animate-progress { animation: progress 2s infinite; }
        @keyframes progress { 0% { width: 0% } 100% { width: 100% } }
      `}</style>

      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
            <Tag className="mr-2" />
            Gestión de Categorías
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">Administra las categorías de productos</p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar categoría..."
              className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 dark:bg-gray-700 dark:text-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>

          <div className="relative">
            <select
              className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 appearance-none dark:bg-gray-700 dark:text-white"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Todos los estados</option>
              <option value="true">Activo</option>
              <option value="false">Inactivo</option>
            </select>
            <Filter className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>

          <button
            onClick={() => handleOpenModal()}
            className="flex items-center justify-center px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-700 text-white rounded-lg hover:from-orange-600 hover:to-orange-800 transition-all duration-200 shadow-md"
          >
            <Plus className="h-5 w-5 mr-2" />
            Nueva Categoría
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white dark:bg-gray-800 rounded-lg overflow-hidden">
          <thead className="bg-gray-100 dark:bg-gray-700">
            <tr>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort('nombre')}
              >
                <div className="flex items-center">
                  Nombre
                  {sortField === 'nombre' &&
                    (sortDirection === 'asc' ? (
                      <ChevronUp className="h-4 w-4 ml-1" />
                    ) : (
                      <ChevronDown className="h-4 w-4 ml-1" />
                    ))}
                </div>
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort('descripcion')}
              >
                <div className="flex items-center">
                  Descripción
                  {sortField === 'descripcion' &&
                    (sortDirection === 'asc' ? (
                      <ChevronUp className="h-4 w-4 ml-1" />
                    ) : (
                      <ChevronDown className="h-4 w-4 ml-1" />
                    ))}
                </div>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                <div className="flex items-center">Productos</div>
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort('activo')}
              >
                <div className="flex items-center">
                  Estado
                  {sortField === 'activo' &&
                    (sortDirection === 'asc' ? (
                      <ChevronUp className="h-4 w-4 ml-1" />
                    ) : (
                      <ChevronDown className="h-4 w-4 ml-1" />
                    ))}
                </div>
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort('createdAt')}
              >
                <div className="flex items-center">
                  Fecha Creación
                  {sortField === 'createdAt' &&
                    (sortDirection === 'asc' ? (
                      <ChevronUp className="h-4 w-4 ml-1" />
                    ) : (
                      <ChevronDown className="h-4 w-4 ml-1" />
                    ))}
                </div>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {loading ? (
              <RenderSkeletonRows itemsPerPage={itemsPerPage} />
            ) : (
              paginatedCategorias.map((categoria) => (
                <tr key={categoria.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                    {categoria.nombre}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 dark:text-gray-300">
                    {categoria.descripcion || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                      {productosCount[categoria.id] || 0} productos
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    <span
                      className={
                        categoria.activo
                          ? 'px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : 'px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                      }
                    >
                      {categoria.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    {moment(categoria.createdAt).format('DD/MM/YYYY HH:mm:ss')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleOpenModal(categoria)}
                        className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        <Edit className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(categoria)}
                        className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        onPageChange={(page) => setCurrentPage(page)}
      />

      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          title={editingCategoria ? 'Editar Categoría' : 'Crear Nueva Categoría'}
        >
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label
                  htmlFor="nombre"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Nombre
                </label>
                <input
                  type="text"
                  id="nombre"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="descripcion"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Descripción
                </label>
                <textarea
                  id="descripcion"
                  name="descripcion"
                  value={formData.descripcion}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
                  rows="3"
                />
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="activo"
                  name="activo"
                  checked={formData.activo}
                  onChange={handleInputChange}
                  className="h-4 w-4 text-orange-600 focus:ring-orange-500 border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700"
                />
                <label
                  htmlFor="activo"
                  className="ml-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                  Activo
                </label>
              </div>
            </div>
            <div className="flex justify-end space-x-2 mt-4">
              <button
                type="button"
                onClick={handleCloseModal}
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
              >
                Cancelar
              </button>
              <button type="submit" className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600">
                {editingCategoria ? 'Actualizar' : 'Crear'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {showDeleteConfirm && (
        <ConfirmationDialog
          isOpen={showDeleteConfirm}
          onClose={handleCancelDelete}
          title="Confirmar Eliminación"
          onConfirm={handleConfirmDelete}
          confirmText="Eliminar"
          cancelText="Cancelar"
          confirmClass="bg-red-500 hover:bg-red-600 text-white"
        >
          ¿Estás seguro de que deseas eliminar la categoría <strong>{categoriaToDelete?.nombre}</strong>? Esta
          acción no se puede deshacer.
          {productosCount[categoriaToDelete?.id] > 0 && (
            <p className="mt-2 text-yellow-600 dark:text-yellow-400">
              ¡Atención! Esta categoría tiene {productosCount[categoriaToDelete?.id]} productos asociados.
            </p>
          )}
        </ConfirmationDialog>
      )}
    </div>
  );
}

export default GestionCategorias;
