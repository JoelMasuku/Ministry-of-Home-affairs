import React from 'react';


const Footer = () => {
  return (
    <div>
      <footer className="row text-white text-center py-3 mt-5" style={{ backgroundColor: "green" }}>
        <p className="col">© {new Date().getFullYear()} Zimbabwe Ministry of Home Affairs</p>
        <div className="mb-2 col">
          
          <i className="bi bi-facebook px-2 fs-4"></i>
          <i className="bi bi-twitter px-2 fs-4"></i>
          <i className="bi bi-whatsapp px-2 fs-4"></i>
          <i className="bi bi-envelope-fill px-2 fs-4"></i>
        </div>
        
      </footer>
    </div>
  );
};

export default Footer;
