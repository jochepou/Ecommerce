// utils/calcularPrecioFinal.js
export const calcularPrecioFinal = (producto, cupon) => {
  if (cupon && cupon.descuento > 0) {
    const precioConCupon =
      producto.precioUnitario - (producto.precioUnitario * cupon.descuento) / 100;
    return { tipo: 'cupon', precio: precioConCupon };
  }

  if (producto.oferta && producto.descuento > 0) {
    const precioConOferta =
      producto.precioUnitario - (producto.precioUnitario * producto.descuento) / 100;
    return { tipo: 'oferta', precio: precioConOferta };
  }

  return { tipo: 'normal', precio: producto.precioUnitario };
};
