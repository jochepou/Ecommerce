import { useState } from 'react';

const InputCupon = ({ aplicarCupon }) => {
  const [codigo, setCodigo] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [tipoMensaje, setTipoMensaje] = useState(''); // 'exito' o 'error'

  const manejarAplicar = async () => {
    try {
      const respuesta = await aplicarCupon(codigo); // función que verifica el cupón
      if (respuesta.exito) {
        setTipoMensaje('exito');
        setMensaje(`Cupón aplicado: ${respuesta.nombre} (${respuesta.descuento}%)`);
      } else {
        setTipoMensaje('error');
        setMensaje('Código de cupón inválido o inactivo.');
      }
    } catch (error) {
      setTipoMensaje('error');
      setMensaje('Ocurrió un error al validar el cupón.');
    }
  };

  return (
    <div className="p-4 border rounded-lg max-w-md mx-auto">
      <label htmlFor="codigoCupon" className="block font-semibold mb-2">
        Ingresá tu cupón:
      </label>
      <input
        type="text"
        id="codigoCupon"
        value={codigo}
        onChange={(e) => setCodigo(e.target.value)}
        className="border px-2 py-1 rounded w-full mb-3"
        placeholder="Ej: DESCUENTO10"
      />
      <button
        onClick={manejarAplicar}
        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
      >
        Aplicar Cupón
      </button>
      {mensaje && (
        <p className={`mt-3 text-sm ${tipoMensaje === 'exito' ? 'text-green-600' : 'text-red-600'}`}>
          {mensaje}
        </p>
      )}
    </div>
  );
};

export default InputCupon;
