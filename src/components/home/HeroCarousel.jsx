import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

/** Carrusel del Home implementado con estado de React (sin depender del JS de Bootstrap). */
export default function HeroCarousel({ slides, intervalo = 5000 }) {
  const [indice, setIndice] = useState(0);
  const total = slides.length;

  useEffect(() => {
    if (!intervalo || total < 2) return undefined;
    const t = setInterval(() => setIndice((i) => (i + 1) % total), intervalo);
    return () => clearInterval(t);
  }, [intervalo, total]);

  if (!total) return null;
  const ir = (i) => setIndice((i + total) % total);
  const s = slides[indice];

  return (
    <section className="hero-carousel position-relative overflow-hidden rounded-4 mb-5" aria-roledescription="carrusel" aria-label="Novedades">
      <div className={`hero-slide hero-slide--${s.tema || "rosa"}`} data-testid="slide-activo">
        <div className="row align-items-center g-4 h-100">
          <div className="col-md-7 order-2 order-md-1">
            <span className="badge bg-white text-dark mb-2">{s.etiqueta}</span>
            <h2 className="display-6 fw-bold text-white">{s.titulo}</h2>
            <p className="text-white-75 mb-4">{s.texto}</p>
            <Link to={s.enlace} className="btn btn-light fw-semibold rounded-pill px-4">{s.cta}</Link>
          </div>
          <div className="col-md-5 order-1 order-md-2 text-center">
            <img src={s.img} alt="" className="hero-img" />
          </div>
        </div>
      </div>
      <button className="hero-control hero-control--prev" aria-label="Anterior" onClick={() => ir(indice - 1)}><i className="bi bi-chevron-left" /></button>
      <button className="hero-control hero-control--next" aria-label="Siguiente" onClick={() => ir(indice + 1)}><i className="bi bi-chevron-right" /></button>
      <div className="hero-indicadores">
        {slides.map((sl, i) => (
          <button key={sl.titulo} aria-label={`Ir a la diapositiva ${i + 1}`} aria-current={i === indice}
            className={i === indice ? "activo" : ""} onClick={() => ir(i)} />
        ))}
      </div>
    </section>
  );
}
