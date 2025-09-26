import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';

const ServiceFormLayout = ({ title, children, onLogout }) => {
  return (
    <div className="container "  style={{ marginTop: "10%" }}>
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h2 className="m-0">{title}</h2>
      </div>

      <div className="card shadow-sm">
        <div className="card-body">{children}</div>
      </div>
    </div>
  );
};

export default ServiceFormLayout;
