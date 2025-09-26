import React from 'react'
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";

const Header = ({name}) => {
  return (
    <div>
        {/* Header*/}
      <nav className="navbar navbar-expand-lg navbar-light position-fixed w-100 top-0 start-0 z-3  shadow-sm" style={{ backgroundColor: "green" }}>
        <div className="container">
          <h1 className="navbar-brand mb-0" style={{ fontSize: '1.65rem', color:'white' }}>
            Ministry of home affairs
          </h1>
          <div className="collapse navbar-collapse" id="navbarNav">
                <ul className="navbar-nav ms-auto">
                <li className="nav-item dropdown">
                    <a className="nav-link dropdown-toggle text-white" href="#login" id="loginDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">Login</a>
                    <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="loginDropdown">
                    <li><a className="dropdown-item hover-dark" href="/login">
                        <i className='bi bi-box-arrow-right'>{name} </i></a>
                    </li>
                    </ul>
                </li>
                </ul>
            </div>
        </div>
      </nav>
    </div>
  )
}

export default Header