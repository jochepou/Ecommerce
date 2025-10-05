import { useState } from 'react';
import axios from 'axios';
import { useCupon } from '../contexts/CuponContext';

const InputCupon = () => {
  const [codigo, setCodigo] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [tipoMensaje, setTipoMensaje] = useState('');
  const { cupon, aplicarCupon, quitarCupon } = useCupon();

  const manejarAplicar = async () => {
    try {
      const res = await axios.get(`/api/cupones/validar/${codigo}`);
      if (res.data && res.data.activo) {
        aplicarCupon({
          nombre: res.data.nombre,
          descuento: res.data.descuento
        });
        setTipoMensaje('exito');
        setMensaje(`Cupón "${res.data.nombre}" (${res.data.descuento}%) aplicado con éxito.`);
      } else {
        aplicarCupon(null);
        setTipoMensaje('error');
        setMensaje('El código de cupón no es válido o ha expirado.');
      }
    } catch (err) {
      setTipoMensaje('error');
      setMensaje('Error al validar el cupón.');
    }
  };

  const manejarQuitar = () => {
    quitarCupon();
    setMensaje('Cupón eliminado.');
    setTipoMensaje('info');
  };

  return (
    <div className="p-4 border rounded max-w-md">
      <input
        type="text"
        value={codigo}
        onChange={(e) => setCodigo(e.target.value)}
        className="border p-2 w-full mb-2"
        placeholder="Ingresá tu cupón"
      />
      <div className="flex gap-2">
        <button onClick={manejarAplicar} className="bg-blue-600 text-white px-3 py-2 rounded">
          Aplicar Cupón
        </button>
        {cupon && (
          <button onClick={manejarQuitar} className="bg-gray-400 text-white px-3 py-2 rounded">
            Quitar Cupón
          </button>
        )}
      </div>
      {mensaje && (
        <p className={`mt-3 ${tipoMensaje === 'exito' ? 'text-green-600' : 'text-red-600'}`}>
          {mensaje}
        </p>
      )}
    </div>
  );
};

export default InputCupon;
