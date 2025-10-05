import { useCupon } from '../contexts/CuponContext';
import { calcularPrecioFinal } from '../utils/calcularPrecioFinal';

const ProductoCard = ({ producto }) => {
  const { cupon } = useCupon();
  const { tipo, precio } = calcularPrecioFinal(producto, cupon);
  const base = producto.precioUnitario;

  return (
    <div className="border p-4 rounded">
      <h2 className="text-lg font-bold mb-2">{producto.nombre}</h2>

      {tipo === 'cupon' && (
        <>
          <p className="line-through text-sm text-gray-500">
            ${base.toFixed(2)}
          </p>
          <p className="text-green-600 font-bold text-xl">
            ${precio.toFixed(2)} <span className="text-sm">con cupón</span>
          </p>
        </>
      )}

      {tipo === 'oferta' && (
        <>
          <p className="line-through text-sm text-gray-500">
            ${base.toFixed(2)}
          </p>
          <p className="text-orange-500 font-bold text-xl">
            ${precio.toFixed(2)} <span className="text-sm">en oferta</span>
          </p>
        </>
      )}

      {tipo === 'normal' && (
        <p className="text-black font-semibold text-xl">
          ${base.toFixed(2)}
        </p>
      )}
    </div>
  );
};

export default ProductoCard;
