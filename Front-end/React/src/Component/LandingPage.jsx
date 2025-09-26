// ...existing code...
import React from "react";
import viteLogo from '/download.jpg'
import "./LandingPage.css";
import { Link } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import AppliedServices from "./AppliedServices.jsx"


const LandingPage = () => {
  const items = [
    { label: "ID", img: "/images/id.jpg", path: "/national-id" },
    { label: "Passport", img: "/images/passport.jpg", path: "/passport" },
    { label: "Death Certificate", img: "/images/death-certificate.jpg", path: "/death-certificate" },
    { label: "Birth Certificate", img: "/images/birth-certificate.jpg", path: "/birth-certificate" },
  ];

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header name={'Login out'}/>

      {/* Page content */}
      <main className="container-fluid py-5 mt-5 text-center flex-fill">
        <h1 className="mb-5 fw-bold">Welcome</h1>
        <p className="mb-5 lead">Please select a service</p>
        <div className="row shadow mx-5 g-4 justify-content-center py-5">
          {items.map((item) => (
            <div
              key={item.label}
              className="services col-6 col-md-3 d-flex justify-content-center"
            >
              <Link
                to={item.path}
                className=" btn btn-secondary shadow rounded p-0 border-0 landing-btn text-decoration-none"
              >
                <img style={{ width:'100%' }}
                  src={viteLogo}
                  alt={item.label}
                  className="img-fluid rounded-top"
                />
                <div className="py-2  text-white fw-semibold rounded-bottom bg-secondary" >
                  {item.label}
                </div>
              </Link>
            </div>
          ))}
        </div>
        <AppliedServices/>
      </main>
      {/* Footer */}
        <Footer/>
    </div>
  );
};

export default LandingPage;
// ...existing code...