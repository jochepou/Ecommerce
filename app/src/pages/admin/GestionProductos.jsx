import React, { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Edit,
  Trash2,
  ChevronUp,
  ChevronDown,
  Search,
  Filter,
  Package,
} from "lucide-react";
import api from "../../services/api";
import * as toast from "../../utils/toast";
import moment from "moment";
import "react-toastify/dist/ReactToastify.css";
import Modal from "../../components/Modal";
import ConfirmationDialog from "../../components/ConfirmationDialog";
import Pagination from "../../components/Paginacion";
import RenderSkeletonRows from "../../components/RenderSkeletonRows";

const API_URL = "/productos";

// ⚠️ Cambiá estas credenciales o guardá `adminBasic` en localStorage con el base64 "email:password"
const BASIC_AUTH =
  localStorage.getItem("adminBasic") ||
  btoa("juan.perez@empresa.com:admin1234");

function GestionProductos() {
  // listados
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [etiquetas, setEtiquetas] = useState([]);
  const [proveedores, setProveedores] = useState([]);

  // ui / filtros / orden
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [estadoFilter, setEstadoFilter] = useState("all"); // all | true | false
  const [ofertaFilter, setOfertaFilter] = useState("all"); // all | true | false
  const [categoriaFilter, setCategoriaFilter] = useState("all"); // all | <id>
  const [sortField, setSortField] = useState("nombre");
  const [sortDirection, setSortDirection] = useState("asc");

  // paginación client-side (simple)
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProducto, setEditingProducto] = useState(null);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [productoToDelete, setProductoToDelete] = useState(null);

  // form
  const [formData, setFormData] = useState({
    nombre: "",
    descripcion: "",
    precioUnitario: "",
    stock: 0,
    imagen: "",
    estado: true,
    idEtiqueta: "",
    idProveedor: "",
    idCategoria: "",
    oferta: false,
    descuento: 0,
  });

  // ------------------ CARGAS INICIALES ------------------
  useEffect(() => {
    fetchProductos();
    fetchReferencias();
  }, []);

  // ------------------ FETCHERS ------------------
  const fetchProductos = async () => {
    setLoading(true);
    try {
      const res = await api.get(API_URL);
      // Normalización
      const lista = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.data)
        ? res.data.data
        : [];
      setProductos(lista);
    } catch (err) {
      console.error("Error al obtener productos:", err);
      toast.error("Error al cargar los productos");
      setProductos([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchReferencias = async () => {
    try {
      const [cRes, eRes, pRes] = await Promise.all([
        api.get("/categorias"),
        api.get("/etiquetas"),
        api.get("/proveedores"),
      ]);
      setCategorias(
        Array.isArray(cRes.data) ? cRes.data : cRes.data?.data || []
      );
      setEtiquetas(Array.isArray(eRes.data) ? eRes.data : eRes.data?.data || []);
      setProveedores(
        Array.isArray(pRes.data) ? pRes.data : pRes.data?.data || []
      );
    } catch (err) {
      console.error("Error referencias:", err);
    }
  };

  // ------------------ FILTROS + ORDEN ------------------
  const filteredSorted = useMemo(() => {
    let data = [...productos];

    // búsqueda
    const q = searchTerm.trim().toLowerCase();
    if (q) {
      data = data.filter(
        (p) =>
          String(p.nombre || "").toLowerCase().includes(q) ||
          String(p.descripcion || "").toLowerCase().includes(q)
      );
    }

    // filtros
    if (estadoFilter !== "all") {
      const val = estadoFilter === "true";
      data = data.filter((p) => Boolean(p.estado) === val);
    }
    if (ofertaFilter !== "all") {
      const val = ofertaFilter === "true";
      data = data.filter((p) => Boolean(p.oferta) === val);
    }
    if (categoriaFilter !== "all") {
      data = data.filter((p) => String(p.idCategoria) === String(categoriaFilter));
    }

    // orden
    data.sort((a, b) => {
      const A = a[sortField];
      const B = b[sortField];
      let cmp = 0;
      if (typeof A === "number" || typeof B === "number") {
        cmp = Number(A) - Number(B);
      } else {
        cmp = String(A || "").localeCompare(String(B || ""));
      }
      return sortDirection === "asc" ? cmp : -cmp;
    });

    return data;
  }, [productos, searchTerm, estadoFilter, ofertaFilter, categoriaFilter, sortField, sortDirection]);

  // paginación
  const totalItems = filteredSorted.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const pageData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredSorted.slice(start, start + itemsPerPage);
  }, [filteredSorted, currentPage, itemsPerPage]);

  // ------------------ ORDEN ------------------
  const handleSort = (column) => {
    if (sortField === column) {
      setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(column);
      setSortDirection("asc");
    }
    setCurrentPage(1);
  };

  // ------------------ FORM ------------------
  const handleOpenModal = (producto = null) => {
    if (producto) {
      setEditingProducto(producto);
      setFormData({
        nombre: producto.nombre || "",
        descripcion: producto.descripcion || "",
        precioUnitario: String(producto.precioUnitario ?? ""),
        stock: Number(producto.stock ?? 0),
        imagen: producto.imagen || "",
        estado: Boolean(producto.estado),
        idEtiqueta: String(producto.idEtiqueta || ""),
        idProveedor: String(producto.idProveedor || ""),
        idCategoria: String(producto.idCategoria || ""),
        oferta: Boolean(producto.oferta),
        descuento: Number(producto.descuento ?? 0),
      });
    } else {
      setEditingProducto(null);
      setFormData({
        nombre: "",
        descripcion: "",
        precioUnitario: "",
        stock: 0,
        imagen: "",
        estado: true,
        idEtiqueta: "",
        idProveedor: "",
        idCategoria: "",
        oferta: false,
        descuento: 0,
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => setIsModalOpen(false);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // validaciones mínimas
    if (!formData.nombre.trim()) return toast.error("El nombre es obligatorio");
    if (formData.precioUnitario === "" || isNaN(Number(formData.precioUnitario)))
      return toast.error("Precio inválido");
    if (isNaN(Number(formData.stock))) return toast.error("Stock inválido");
    if (!formData.idCategoria) return toast.error("Seleccioná una categoría");
    if (!formData.idEtiqueta) return toast.error("Seleccioná una etiqueta");
    if (!formData.idProveedor) return toast.error("Seleccioná un proveedor");
    if (Number(formData.descuento) < 0 || Number(formData.descuento) > 100)
      return toast.error("Descuento debe estar entre 0 y 100");

    const payload = {
      ...formData,
      precioUnitario: Number(formData.precioUnitario),
      stock: Number(formData.stock),
      idCategoria: Number(formData.idCategoria),
      idEtiqueta: Number(formData.idEtiqueta),
      idProveedor: Number(formData.idProveedor),
      descuento: Number(formData.descuento),
    };

    try {
      if (editingProducto) {
        await api.put(`${API_URL}/${editingProducto.id}`, payload, {
          headers: { Authorization: `Basic ${BASIC_AUTH}` },
        });
        toast.success("Producto actualizado");
      } else {
        await api.post(API_URL, payload, {
          headers: { Authorization: `Basic ${BASIC_AUTH}` },
        });
        toast.success("Producto creado");
      }
      handleCloseModal();
      await fetchProductos();
    } catch (err) {
      console.error("Error guardar producto:", err);
      toast.error(err.response?.data?.message || "Error al guardar el producto");
    }
  };

  // ------------------ DELETE ------------------
  const handleDeleteClick = (producto) => {
    setProductoToDelete(producto);
    setShowDeleteConfirm(true);
  };
  const handleCancelDelete = () => {
    setShowDeleteConfirm(false);
    setProductoToDelete(null);
  };
  const handleConfirmDelete = async () => {
    if (!productoToDelete) return;
    try {
      await api.delete(`${API_URL}/${productoToDelete.id}`, {
        headers: { Authorization: `Basic ${BASIC_AUTH}` },
      });
      toast.success("Producto eliminado");
      setShowDeleteConfirm(false);
      setProductoToDelete(null);
      await fetchProductos();
    } catch (err) {
      console.error("Error al eliminar:", err);
      toast.error("No se pudo eliminar el producto");
    }
  };

  // ------------------ RENDER ------------------
  return (
    <div className="p-6 bg-white dark:bg-gray-900 min-h-screen">
      <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
            <Package className="mr-2" />
            Gestión de Productos
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Administra el catálogo de productos
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
          <div className="relative">
            <input
              type="text"
              placeholder="Buscar producto..."
              className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 dark:bg-gray-700 dark:text-white"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
            />
            <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>

          <div className="relative">
            <select
              className="pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 appearance-none dark:bg-gray-700 dark:text-white"
              value={estadoFilter}
              onChange={(e) => {
                setEstadoFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="all">Todos los estados</option>
              <option value="true">Activo</option>
              <option value="false">Inactivo</option>
            </select>
            <Filter className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>

          <select
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 dark:bg-gray-700 dark:text-white"
            value={ofertaFilter}
            onChange={(e) => {
              setOfertaFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="all">Oferta (todas)</option>
            <option value="true">Solo en oferta</option>
            <option value="false">Sin oferta</option>
          </select>

          <select
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 dark:bg-gray-700 dark:text-white"
            value={categoriaFilter}
            onChange={(e) => {
              setCategoriaFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="all">Todas las categorías</option>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>

          <button
            onClick={() => handleOpenModal()}
            className="flex items-center justify-center px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-700 text-white rounded-lg hover:from-orange-600 hover:to-orange-800 transition-all duration-200 shadow-md"
          >
            <Plus className="h-5 w-5 mr-2" />
            Nuevo Producto
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full bg-white dark:bg-gray-800 rounded-lg overflow-hidden">
          <thead className="bg-gray-100 dark:bg-gray-700">
            <tr>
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
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Categoría
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort("precioUnitario")}
              >
                <div className="flex items-center">
                  Precio
                  {sortField === "precioUnitario" &&
                    (sortDirection === "asc" ? (
                      <ChevronUp className="h-4 w-4 ml-1" />
                    ) : (
                      <ChevronDown className="h-4 w-4 ml-1" />
                    ))}
                </div>
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort("stock")}
              >
                <div className="flex items-center">
                  Stock
                  {sortField === "stock" &&
                    (sortDirection === "asc" ? (
                      <ChevronUp className="h-4 w-4 ml-1" />
                    ) : (
                      <ChevronDown className="h-4 w-4 ml-1" />
                    ))}
                </div>
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Oferta
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                Estado
              </th>
              <th
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                onClick={() => handleSort("createdAt")}
              >
                <div className="flex items-center">
                  Creación
                  {sortField === "createdAt" &&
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
              <RenderSkeletonRows itemsPerPage={itemsPerPage} />
            ) : (
              pageData.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                    {p.nombre}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    {categorias.find((c) => Number(c.id) === Number(p.idCategoria))?.nombre || "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    ${Number(p.precioUnitario).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    {p.stock}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    {p.oferta ? (
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                        Sí ({p.descuento}%)
                      </span>
                    ) : (
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">
                        No
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    <span
                      className={
                        p.estado
                          ? "px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                          : "px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                      }
                    >
                      {p.estado ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                    {p.createdAt ? moment(p.createdAt).format("DD/MM/YYYY HH:mm") : "-"}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleOpenModal(p)}
                        className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300"
                      >
                        <Edit className="h-5 w-5" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(p)}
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
        itemsPerPage={pageData.length}
        onPageChange={(p) => setCurrentPage(p)}
      />

      {/* MODAL CREAR/EDITAR */}
      {isModalOpen && (
        <Modal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          title={editingProducto ? "Editar Producto" : "Crear Nuevo Producto"}
        >
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Nombre</label>
                <input
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Precio</label>
                <input
                  type="number"
                  step="0.01"
                  name="precioUnitario"
                  value={formData.precioUnitario}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Stock</label>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Imagen (URL)</label>
                <input
                  type="text"
                  name="imagen"
                  value={formData.imagen}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="https://..."
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-1">Descripción</label>
                <textarea
                  name="descripcion"
                  value={formData.descripcion}
                  onChange={handleInputChange}
                  rows={3}
                  className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Categoría</label>
                <select
                  name="idCategoria"
                  value={formData.idCategoria}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  required
                >
                  <option value="">Seleccionar</option>
                  {categorias.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Etiqueta</label>
                <select
                  name="idEtiqueta"
                  value={formData.idEtiqueta}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  required
                >
                  <option value="">Seleccionar</option>
                  {etiquetas.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Proveedor</label>
                <select
                  name="idProveedor"
                  value={formData.idProveedor}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  required
                >
                  <option value="">Seleccionar</option>
                  {proveedores.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.razonSocial || p.nombre || `Proveedor #${p.id}`}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="estado"
                  checked={formData.estado}
                  onChange={handleInputChange}
                  className="h-4 w-4"
                />
                <span className="text-sm">Activo</span>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  name="oferta"
                  checked={formData.oferta}
                  onChange={handleInputChange}
                  className="h-4 w-4"
                />
                <span className="text-sm">Oferta</span>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Descuento (%)
                </label>
                <input
                  type="number"
                  name="descuento"
                  min="0"
                  max="100"
                  value={formData.descuento}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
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
              <button
                type="submit"
                className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
              >
                {editingProducto ? "Actualizar" : "Crear"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* CONFIRM DELETE */}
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
          ¿Eliminar el producto <strong>{productoToDelete?.nombre}</strong>?
        </ConfirmationDialog>
      )}
    </div>
  );
}

export default GestionProductos;
