const EQUIPO = [
  { nombre: "Misión", icono: "bullseye", texto: "Llevar alegría a cada hogar de Chile con juguetes seguros, de calidad y a precios justos." },
  { nombre: "Visión", icono: "eye", texto: "Ser la juguetería online favorita de las familias chilenas al 2030." },
  { nombre: "Valores", icono: "heart", texto: "Seguridad, creatividad, cercanía y compromiso con el desarrollo infantil." }
];

export default function Nosotros() {
  return (
    <div className="container">
      <div className="row align-items-center g-4 mb-5">
        <div className="col-md-6">
          <h1 className="h2 fw-bold">Sobre <span className="text-brand">ToyWorld</span></h1>
          <p className="text-secondary">ToyWorld nació como una pequeña juguetería de barrio y hoy despacha a todo Chile. Seleccionamos cada juguete pensando en la seguridad y en el desarrollo de los niños.</p>
          <p className="text-secondary">Esta tienda online es el proyecto semestral del ramo Desarrollo Fullstack II (DSY1104).</p>
        </div>
        <div className="col-md-6"><img src="/img/fondo-jugueteria.avif" alt="Interior de la juguetería" className="img-fluid rounded-4 shadow-sm" /></div>
      </div>
      <div className="row g-4">
        {EQUIPO.map((e) => (
          <div key={e.nombre} className="col-md-4">
            <div className="card card-toy h-100 p-4 text-center">
              <i className={`bi bi-${e.icono} fs-1 text-brand`} aria-hidden="true" />
              <h2 className="h5 fw-bold mt-2">{e.nombre}</h2>
              <p className="small text-secondary mb-0">{e.texto}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
