function Boton({texto, onclic }) {
  return (
    <>
      <button onClick={onclic} className="bg-blue-400 hover:bg-blue-600 cursor-pointer p-3 rounded-2xl text-white">{texto}</button>
    </>
  );
}

export default Boton;
