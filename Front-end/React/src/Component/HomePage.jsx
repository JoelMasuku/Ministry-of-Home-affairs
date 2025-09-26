import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./HomePage.css"; // optional extra styles
import deathImg from "./death.jpg";
import passport1Img from "./passport1.jpg";
import passport2Img from "./passport2.jpg";
import passport3Img from "./passport3.jpg";
import death2Img from "./death2.jpg";
import Header from "./Header";
import Footer from "./Footer";




// Use Vite public base so assets in public/ resolve even if app is served from a subpath
const publicBase = import.meta.env.BASE_URL || "/";

// tiny transparent GIF fallback
const FALLBACK = "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";

const HomePage = () => {
  const services = [
   {
      title: "National ID Registration",
      img: death2Img, // or import a separate image for National ID if needed
      desc: "Secure and efficient processing of national identification cards for all citizens.",
      btnText: "National ID",
    },
    {
      title: "Passport Services",
      img: passport2Img,
      desc: "Fast, reliable passport application and renewal services.",
      btnText: "Passport",
    },
    {
      title: "Death Certificates",
      img: deathImg,
      desc: "Timely registration and provision of death certificates with dignity and respect.",
      btnText: "Death certificate",
    },
    {
      title: "Birth Certificates",
      img: death2Img, // still using public asset, update if you have import
      desc: "Accurate recording and issuance of birth certificates for every child.",
      btnText: "Birth certificate",
    },
  ];

  const handleImgError = (e) => {
    console.warn("image not found:", e?.currentTarget?.dataset?.src || e.currentTarget.src);
    e.currentTarget.onerror = null;
    e.currentTarget.src = FALLBACK;
  };

  return (
    <>
      {/* NAV */}
        <Header name={'Login'}/>
      {/* HERO */}
      <section className="hero-section text-center text-white d-flex align-items-center justify-content-center" style={{ position: "relative", minHeight: 300 }}>
        <div className="overlay"></div>
        <img
          data-src={`${publicBase}images/hero.jpg`}
          src={`${publicBase}images/hero.jpg`}
          alt="Zimbabwe Landscape"
          className="hero-img"
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
          onError={handleImgError}
        />
        <div className="hero-content position-absolute" style={{ top: "50%", left: "50%", transform: "translate(-50%,-50%)" }}>
          <h1 className="display-4 fw-bold">Zimbabwe Ministry of Home Affairs</h1>
        </div>
      </section>

      {/* CAROUSEL */}
      <section className="my-5">
        <div id="imageCarousel" className="carousel slide carousel-fade" data-bs-ride="carousel">
          <div style={{ width: "70%", margin: "0 auto" }}>
  <div
    id="imageCarousel"
    className="carousel slide carousel-fade"
    data-bs-ride="carousel"
    data-bs-interval="3000"
  >
    <div className="carousel-inner">
      <div className="carousel-item active">
        <img
          src={deathImg}
          className="d-block w-100"
          alt="Slide 1"
          style={{ objectFit: "cover", height: 400 }}
        />
      </div>
      <div className="carousel-item">
        <img
          src={passport2Img}
          className="d-block w-100"
          alt="Slide 2"
          style={{ objectFit: "cover", height: 400 }}
        />
      </div>
      <div className="carousel-item">
        <img
          src={passport1Img}
          className="d-block w-100"
          alt="Slide 3"
          style={{ objectFit: "cover", height: 400 }}
        />
      </div>
    </div>

    <button
      className="carousel-control-prev"
      type="button"
      data-bs-target="#imageCarousel"
      data-bs-slide="prev"
    >
      <span className="carousel-control-prev-icon" />
    </button>
    <button
      className="carousel-control-next"
      type="button"
      data-bs-target="#imageCarousel"
      data-bs-slide="next"
    >
      <span className="carousel-control-next-icon" />
    </button>
  </div>
</div>

          <button className="carousel-control-prev" type="button" data-bs-target="#imageCarousel" data-bs-slide="next">
            <span className="carousel-control-prev-icon"></span>
          </button>
          <button className="carousel-control-next" type="button" data-bs-target="#imageCarousel" data-bs-slide="prev">
            <span className="carousel-control-next-icon"></span>
          </button>
        </div>
      </section>

      {/* SERVICES */}
      <section className="container my-5 shadow py-2 ">
        <h2 className="fw-bold text-center mb-5">Our Services</h2>
        {services.map((service) => (
          <div className="row align-items-center mb-5 shadow mx-2 py-1" key={service.title}>
            <div className="col-md-4 text-center">
              <img data-src={service.img} src={service.img} alt={service.title} className="img-fluid rounded shadow" style={{ maxHeight: 220, objectFit: "cover", width: "100%" }} onError={handleImgError} />
              <div>
                <a href="/login" className="btn btn-sm mt-2 btn-secondary" style={{width:'100%', color: "#fff", border: "none" }}>{service.btnText}</a>
              </div>
            </div>
            <div className="col-md-8">
              <h4 className="fw-bold">{service.title}</h4>
              <p className="mb-0">{service.desc}</p>
            </div>
          </div>
        ))}
      </section>
        <Footer/>
    </>
  );
};

export default HomePage;