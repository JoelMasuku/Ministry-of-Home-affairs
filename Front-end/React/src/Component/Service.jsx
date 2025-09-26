import React, { useEffect, useState } from 'react';
import axios from 'axios';
import CustomerModal from './CustomerModal';

const endpoints = {
  nationalID: 'http://127.0.0.1:8000/customer/nation-ID/',
  passport: 'http://127.0.0.1:8000/customer/passport/',
  'birth-certificate': 'http://127.0.0.1:8000/customer/birth-certificate/',
  'death-certificate': 'http://127.0.0.1:8000/customer/death-certificate/',
};

const statusColorMap = {
  Submitted: 'warning',
  'Under review': 'info',
  Approved: 'primary',
  'Ready for collection': 'success',
  Collected: 'dark',
  Rejected: 'danger',
};

const Service = ({ service }) => {
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  useEffect(() => {
    axios.get(endpoints[service])
      .then(res => setCustomers(res.data))
      .catch(err => console.error(err));
  }, [service]);

  const handleDelete = (id) => {
    axios.delete(`${endpoints[service]}${id}/`)
      .then(() => setCustomers(prev => prev.filter(c => c.id !== id)))
      .catch(err => console.error(err));
  };

  const statusCounts = customers.reduce((acc, c) => {
    acc[c.status] = (acc[c.status] || 0) + 1;
    return acc;
  }, {});

  const totalPages = Math.ceil(customers.length / itemsPerPage);
  const paginatedCustomers = customers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const blankRows = itemsPerPage - paginatedCustomers.length;

  return (
    <div className="container mt-4">
      {/* Responsive Status Statistics */}
      <div className="row row-cols-2 row-cols-md-3 row-cols-lg-6 g-3 mb-4">
        {Object.entries(statusCounts).map(([status, count]) => (
          <div className="col" key={status}>
            <div className={`card text-white bg-${statusColorMap[status] || 'secondary'} h-100`}>
              <div className="card-body text-center">
                <h6 className="card-title">{status}</h6>
                <p className="card-text fs-5">{count}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Responsive Table */}
      <div className="table-responsive">
        <table className="table table-bordered table-hover table-secondary ">
          <thead className="table-dark">
            <tr>
              <th>#</th>
              <th>First Name</th>
              <th>Second Name</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedCustomers.map((c, index) => (
              <tr key={c.id}>
                <td>{(currentPage - 1) * itemsPerPage + index + 1}</td>
                <td>{c.first_name}</td>
                <td>{c.second_name}</td>
                <td>
                  <span className={`badge bg-${statusColorMap[c.status] || 'secondary'}`}>
                    {c.status}
                  </span>
                </td>
                <td>
                  <button className="btn btn-sm btn-outline-success me-2" onClick={() => setSelectedCustomer(c)}>Add</button>
                  <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(c.id)}>Delete</button>
                </td>
              </tr>
            ))}

            {/* Blank rows to maintain layout */}
            {Array.from({ length: blankRows }).map((_, i) => (
              <tr key={`blank-${i}`}>
                <td>{(currentPage - 1) * itemsPerPage + paginatedCustomers.length + i + 1}</td>
                <td colSpan={4} className="text-muted text-center">—</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <nav className="d-flex justify-content-center">
        <ul className="pagination">
          {[...Array(totalPages)].map((_, i) => (
            <li key={i} className={`page-item ${currentPage === i + 1 ? 'active' : ''}`}>
              <button className="page-link bg-success" onClick={() => setCurrentPage(i + 1)}>
                {i + 1}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {selectedCustomer && (
        <CustomerModal
          customer={selectedCustomer}
          service={service}
          onClose={() => setSelectedCustomer(null)}
          onUpdate={(updated) => {
            setCustomers(prev => prev.map(c => c.id === updated.id ? updated : c));
            setSelectedCustomer(null);
          }}
        />
      )}
    </div>
  );
};

export default Service;
