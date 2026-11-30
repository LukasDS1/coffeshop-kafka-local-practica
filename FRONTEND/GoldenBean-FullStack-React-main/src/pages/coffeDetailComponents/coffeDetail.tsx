import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type { coffeeProps } from "../../interfaces/coffe.interfaces";
import { capitalizeFirst } from "../../helpers";
import { getCoffeById } from "../../actions/get-coffe-by-id.actions";
import { NavBar } from "../sharedComponents/NavBar";
import "./coffeDetail.css";

const DetailNav = () => (
  <NavBar
    onQuery={() => {}}
    cart={[]}
    showCart={false}
    increaseQty={() => {}}
    decreaseQty={() => {}}
    clearCart={() => {}}
  />
);

export const CafeDetailComponent = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [coffe, setCoffe] = useState<coffeeProps | null>(null);
  const [loading, setLoading] = useState(true);

  const goBack = () => navigate(-1);

  useEffect(() => {
  if (!id) return;

  const fetchCoffeId = async () => {
    try {
      const coffeFound = await getCoffeById(Number(id));
      setCoffe(coffeFound); 
    } catch (error) {
      console.error("Error fetching coffee:", error);
      setCoffe(null);
    } finally {
      setLoading(false);
    }
  };

  fetchCoffeId();
}, [id]);

  if (loading) {
    return (
      <>
        <DetailNav />
        <div className="detail-page detail-center">
          <div className="spinner-border text-warning"></div>
          <p className="mt-3 mb-0">Cargando café...</p>
        </div>
      </>
    );
  }

  if (!coffe) {
    return (
      <>
        <DetailNav />
        <div className="detail-page detail-center">
          <h2 className="detail-notfound">Café no encontrado</h2>
          <button className="btn btn-warning mt-3" onClick={goBack}>
            <i className="fa-solid fa-arrow-left me-2"></i> Volver
          </button>
        </div>
      </>
    );
  }

  const coffeName = capitalizeFirst(coffe.nombre);
  const coffeDescription = coffe.descripcion;
  const coffeImg = coffe.imagen;
  const coffePrice = coffe.precioCLP;

  return (
    <>
      <DetailNav />
      <main className="detail-page">
        <article className="detail-card">
          <button className="btn btn-warning detail-back" onClick={goBack}>
            <i className="fa-solid fa-arrow-left me-2"></i>
            Volver
          </button>

          <div className="detail-grid">
            <div className="detail-media">
              <img src={coffeImg} alt={coffeName} className="detail-img" />
            </div>

            <div className="detail-info">
              <h1 className="detail-title">{coffeName}</h1>

              <section className="detail-section">
                <h2 className="detail-label">
                  <i className="fa-solid fa-mug-hot me-2"></i>Descripción
                </h2>
                <p className="detail-desc">{coffeDescription}</p>
              </section>

              <section className="detail-section">
                <h2 className="detail-label">
                  <i className="fa-solid fa-coins me-2"></i>Precio
                </h2>
                <p className="detail-price">$ {coffePrice.toLocaleString("es-CL")} CLP</p>
              </section>
            </div>
          </div>
        </article>
      </main>
    </>
  );
};
