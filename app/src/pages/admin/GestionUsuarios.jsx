import React, { useEffect, useState } from "react";
import {
  Plus,
  Edit,
  Trash2,
  ChevronUp,
  ChevronDown,
  Search,
  Users as UsersIcon,
} from "lucide-react";
import api from "../../services/api";
import * as toast from "../../utils/toast";
import "react-toastify/dist/ReactToastify.css";
import ConfirmationDialog from "../../components/ConfirmationDialog";
import Modal from "../../components/Modal";
import Pagination from "../../components/Paginacion";
import RenderSkeletonRows from "../../components/RenderSkeletonRows";

const API_URL = "/usuarios";

// Basic Auth como en Categorías
const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || "juan.perez@empresa.com";
const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD || "admin1234";
const AUTH = "Basic " + btoa(`${ADMIN_EMAIL}:${ADMIN_PASSWORD}`);

function GestionUsuarios() {
  const [users, setUsers] = useState([]);

  // filtros / orden
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState("nombre"); // cuil | nombre | email | ciudad | provincia | calle
  const [sortDirection, setSortDirection] = useState("asc");

  // paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // modal / edición
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  const [formData, setFormData] = useState({
    cuil: "",
    nombre: "",
    calle: "",
    ciudad: "",
    provincia: "",
    email: "",
    contraseña: "", // ¡con ñ!
  });

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [loading, setLoading] = useState(false);

  // cargar lista cada vez que cambian filtros/orden/página
  useEffect(() => {
    fetchUsuarios();
  }, [currentPage, searchTerm, sortField, sortDirection]);

    const fetchUsuarios = async () => {
      setLoading(true);
      try {
        // en tu API /usuarios no usa paginación ni filtros del front
        const res = await api.get('/usuarios');

        // Normalización de respuesta: array plano o { data: [...] }
        const lista =
          Array.isArray(res.data) ? res.data
          : Array.isArray(res.data?.data) ? res.data.data
          : Array.isArray(res.data?.usuarios) ? res.data.usuarios
          : [];

        setUsers(lista);
        setTotalItems(lista.length);
        setTotalPages(Math.max(1, Math.ceil(lista.length / itemsPerPage)));
      } catch (err) {
        console.error('Error al obtener usuarios:', err);
        toast.error('Error al cargar los usuarios');
        setUsers([]);
        setTotalItems(0);
        setTotalPages(1);
      } finally {
        setLoading(false);
      }
    };

  // ordenamiento
  const handleSort = (column) => {
    if (sortField === column) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(column);
      setSortDirection("asc");
    }
    setCurrentPage(1);
  };

  // formulario
  const handleInputChange = (e) => {
    const { name, value } = e.target; // para 'contraseña' usamos name="contraseña"
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleOpenModal = (user = null) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        cuil: user.cuil || "",
        nombre: user.nombre || "",
        calle: user.calle || "",
        ciudad: user.ciudad || "",
        provincia: user.provincia || "",
        email: user.email || "",
        contraseña: "", // en edición se deja vacío; si lo completás se envía
      });
    } else {
      setEditingUser(null);
      setFormData({
        cuil: "",
        nombre: "",
        calle: "",
        ciudad: "",
        provincia: "",
        email: "",
        contraseña: "",
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => setIsModalOpen(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Validaciones mínimas frontend
      if (!formData.cuil?.trim() || !formData.nombre?.trim() || !formData.email?.trim()) {
        toast.error("Completá CUIL, Nombre y Email");
        return;
      }
      if (!editingUser && !formData["contraseña"]?.trim()) {
        toast.error("Completá la contraseña");
        return;
      }

      // payload: enviamos todo MENOS contraseña si está vacía en edición
      const payload = {
        cuil: formData.cuil?.trim(),
        nombre: formData.nombre?.trim(),
        calle: formData.calle?.trim() || undefined,
        ciudad: formData.ciudad?.trim() || undefined,
        provincia: formData.provincia?.trim() || undefined,
        email: formData.email?.trim(),
        ...(formData["contraseña"]?.trim() ? { ["contraseña"]: formData["contraseña"].trim() } : {}),
      };

      if (editingUser) {
        await api.put(`${API_URL}/${editingUser.id}`, payload, {
          headers: { Authorization: AUTH },
        });
        toast.success("Usuario actualizado");
      } else {
        await api.post(API_URL, payload, {
          headers: { Authorization: AUTH },
        });
        toast.success("Usuario creado");
      }

      handleCloseModal();
      fetchUsuarios();
    } catch (e) {
      console.error(e);
      const msg =
        e.response?.data?.message ||
        e.response?.data?.error ||
        "Error al guardar usuario";
      toast.error(msg);
    }
  };

  // eliminar
  const handleDeleteClick = (user) => {
    setUserToDelete(user);
    setShowDeleteConfirm(true);
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    try {
      await api.delete(`${API_URL}/${userToDelete.id}`, {
        headers: { Authorization: AUTH },
      });
      toast.success("Usuario eliminado");
      setShowDeleteConfirm(false);
      setUserToDelete(null);
      fetchUsuarios();
    } catch (e) {
      console.error(e);
      toast.error("Error al eliminar usuario");
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteConfirm(false);
    setUserToDelete(null);
  };

  return (
    <div className="p-6 bg-white dark:bg-gray-900 min-h-screen">
      <style>{`
        .animate-progress{animation:progress 2s infinite}
        @keyframes progress{0%{width:0%}100%{width:100%}}
      `}</style>

      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
            <UsersIcon className="mr-2" />
            Gestión de Usuarios
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Administra los usuarios del sistema
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar por nombre, email o CUIL..."
              className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 dark:bg-gray-700 dark:text-white"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>

          <button
            onClick={() => handleOpenModal()}
            className="flex items-center justify-center px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-700 text-white rounded-lg hover:from-orange-600 hover:to-orange-800 transition-all duration-200 shadow-md"
          >
            <Plus className="h-5 w-5 mr-2" />
            Nuevo Usuario
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white dark:bg-gray-800 rounded-lg overflow-hidden">
          <thead className="bg-gray-100 dark:bg-gray-700">
            <tr>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort("cuil")}
              >
                <div className="flex items-center">
                  CUIL
                  {sortField === "cuil" &&
                    (sortDirection === "asc" ? (
                      <ChevronUp className="h-4 w-4 ml-1" />
                    ) : (
                      <ChevronDown className="h-4 w-4 ml-1" />
                    ))}
                </div>
              </th>

              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort("nombre")}
              >
                <div className="flex items-center">
                  Nombre
                  {sortField === "nombre" &&
                    (sortDirection === "asc" ? (
                      <ChevronUp className="h-4 w-4 ml-1" />
                    ) : (
                      <ChevronDown className="h-4 w-4 ml-1" />
                    ))}
                </div>
              </th>

              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort("email")}
              >
                <div className="flex items-center">
                  Email
                  {sortField === "email" &&
                    (sortDirection === "asc" ? (
                      <ChevronUp className="h-4 w-4 ml-1" />
                    ) : (
                      <ChevronDown className="h-4 w-4 ml-1" />
                    ))}
                </div>
              </th>

              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort("ciudad")}
              >
                <div className="flex items-center">
                  Ciudad
                  {sortField === "ciudad" &&
                    (sortDirection === "asc" ? (
                      <ChevronUp className="h-4 w-4 ml-1" />
                    ) : (
                      <ChevronDown className="h-4 w-4 ml-1" />
                    ))}
                </div>
              </th>

              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort("provincia")}
              >
                <div className="flex items-center">
                  Provincia
                  {sortField === "provincia" &&
                    (sortDirection === "asc" ? (
                      <ChevronUp className="h-4 w-4 ml-1" />
                    ) : (
                      <ChevronDown className="h-4 w-4 ml-1" />
                    ))}
                </div>
              </th>

              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort("calle")}
              >
                <div className="flex items-center">
                  Calle
                  {sortField === "calle" &&
                    (sortDirection === "asc" ? (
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
              <RenderSkeletonRows itemsPerPage={itemsPerPage} columns={6} />
            ) : (
              users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {u.cuil}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    {u.nombre}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    {u.email}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    {u.ciudad || "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    {u.provincia || "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    {u.calle || "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleOpenModal(u)}
                        className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        <Edit className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(u)}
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
        onPageChange={(p) => setCurrentPage(p)}
      />

      {/* Modal Crear/Editar */}
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          title={editingUser ? "Editar Usuario" : "Crear Nuevo Usuario"}
          width="max-w-xl"
        >
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  CUIL
                </label>
                <input
                  type="text"
                  name="cuil"
                  value={formData.cuil}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nombre
                </label>
                <input
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Contraseña {editingUser ? "(opcional para cambiar)" : ""}
                </label>
                <input
                  type="password"
                  name="contraseña"
                  value={formData["contraseña"]}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
                  required={!editingUser}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Calle
                </label>
                <input
                  type="text"
                  name="calle"
                  value={formData.calle}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Ciudad
                </label>
                <input
                  type="text"
                  name="ciudad"
                  value={formData.ciudad}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Provincia
                </label>
                <input
                  type="text"
                  name="provincia"
                  value={formData.provincia}
                  onChange={handleInputChange}
                  className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-2 mt-6">
              <button
                type="button"
                onClick={handleCloseModal}
                className="px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
              >
                {editingUser ? "Actualizar" : "Crear"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Confirmación de eliminación */}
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
          ¿Eliminar al usuario <strong>{userToDelete?.nombre}</strong>?
        </ConfirmationDialog>
      )}
    </div>
  );
}

export default GestionUsuarios;
