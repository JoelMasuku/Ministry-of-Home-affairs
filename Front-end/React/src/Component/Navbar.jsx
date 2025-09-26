import React from 'react';
import { useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';

const Navbar = ({ activeService, setActiveService }) => {
  const navigate = useNavigate();
  const services = ['nationalID', 'passport', 'birth-certificate', 'death-certificate'];

  const handleLogout = () => {
    localStorage.clear(); // Clear all cached data
    sessionStorage.clear(); // Optional: clear session storage too
    navigate('/login'); // Redirect to login page
  };

  return (
    <>
      <nav className="navbar mt-5 navbar-expand-lg navbar-dark bg-secondary">
        <div className="container-fluid">
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="offcanvas"
            data-bs-target="#mobileNav"
            aria-controls="mobileNav"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <span className="navbar-brand ps-5">Customer Services</span>

          <div className="collapse navbar-collapse d-none d-lg-flex">
            <ul className="navbar-nav ms-auto pe-5">
              {services.map(service => (
                <li className="nav-item" key={service}>
                  <button
                    className={`nav-link btn btn-link text-white ${activeService === service ? 'fw-bold' : ''}`}
                    onClick={() => setActiveService(service)}
                  >
                    {service.replace('-', ' ').toUpperCase()}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </nav>

      {/* Offcanvas Sidebar for Mobile */}
      <div
        className="offcanvas offcanvas-start bg-primary text-white"
        tabIndex="-1"
        id="mobileNav"
        aria-labelledby="mobileNavLabel"
      >
        <div className="offcanvas-header">
          <h5 className="offcanvas-title" id="mobileNavLabel">Services</h5>
          <button type="button" className="btn-close btn-close-white" data-bs-dismiss="offcanvas" aria-label="Close"></button>
        </div>
        <div className="offcanvas-body">
          <ul className="navbar-nav">
            {services.map(service => (
              <li className="nav-item" key={service}>
                <button
                  className={`nav-link btn btn-link text-white ${activeService === service ? 'fw-bold' : ''}`}
                  onClick={() => {
                    setActiveService(service);
                    document.querySelector('#mobileNav .btn-close').click();
                  }}
                >
                  {service.replace('-', ' ').toUpperCase()}
                </button>
              </li>
            ))}
            <li className="nav-item">
              <button
                className="nav-link btn btn-link text-white"
                onClick={() => {
                  handleLogout();
                  document.querySelector('#mobileNav .btn-close').click();
                }}
              >
                LOGOUT
              </button>
            </li>
          </ul>
        </div>
      </div>
    </>
  );
};

export default Navbar;
