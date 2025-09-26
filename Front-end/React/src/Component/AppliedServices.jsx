import React, { useEffect, useState } from 'react';
import axios from 'axios';
import 'bootstrap/dist/css/bootstrap.min.css';

const serviceEndpoints = {
  'National ID': 'http://127.0.0.1:8000/customer/nation-ID/',
  'Passport': 'http://127.0.0.1:8000/customer/passport/',
  'Death Certificate': 'http://127.0.0.1:8000/customer/death-certificate/',
  'Birth Certificate': 'http://127.0.0.1:8000/customer/birth-certificate/',
};

const mediaBaseURL = 'http://127.0.0.1:8000';

const getStatusClass = (status) => {
  const normalized = status?.toLowerCase();
  switch (normalized) {
    case 'submitted':
      return 'text-primary';
    case 'under review':
      return 'text-info';
    case 'approved':
      return 'text-success';
    case 'ready for collection':
      return 'text-warning';
    case 'collected':
      return 'text-secondary';
    case 'rejected':
      return 'text-danger';
    default:
      return 'text-muted';
  }
};

const AppliedServices = () => {
  const [servicesData, setServicesData] = useState({});
  const [loading, setLoading] = useState(true);
  const loggedInEmail = localStorage.getItem('userEmail');

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const responses = await Promise.all(
          Object.entries(serviceEndpoints).map(([key, url]) =>
            axios.get(url).then((res) => ({ key, data: res.data }))
          )
        );

        const formattedData = responses.reduce((acc, { key, data }) => {
          acc[key] = data;
          return acc;
        }, {});

        setServicesData(formattedData);
      } catch (error) {
        console.error('Error fetching services:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  const buildQRCodeURL = (customerId) => {
    if (!customerId) return null;
    return `${mediaBaseURL}/media/qrcodes/qr_${customerId}.png`;
  };

  if (loading) return <div className="text-center mt-5">Loading services...</div>;

  return (
    <div className="container mt-4">
      <h2 className="mb-4 text-center">Applied Services</h2>
      {Object.entries(servicesData).map(([serviceName, applications]) => {
        const filteredApps = applications.filter(app => app.email === loggedInEmail);

        return (
          <div key={serviceName} className="mb-5 shadow rounded p-3">
            <h3 className="mb-3">{serviceName}</h3>
            <div className="row">
              {filteredApps.length === 0 ? (
                <div className="col-12">
                  <p className="text-muted">No applications found for your account under this service.</p>
                </div>
              ) : (
                filteredApps.map((app, index) => {
                  const qrURL = buildQRCodeURL(app.customer || app.id);
                  const statusClass = getStatusClass(app.status);

                  return (
                    <div className="col-md-6 col-lg-4 mb-4" key={index}>
                      <div className="card shadow-sm border-0 rounded-3">
                        <div className="card-header bg-secondary text-white text-center fw-bold">
                          {app.first_name} {app.second_name}
                        </div>

                        <div className="card-body">
                          <p className="mb-2">
                            <span className="fw-semibold text-muted">Status:</span>{' '}
                            <span className={`fw-bold ${statusClass}`}>{app.status}</span>
                          </p>
                          <p className="mb-2">
                            <span className="fw-semibold text-muted">Birth Place:</span>{' '}
                            <span>{app.birth_place}</span>
                          </p>
                          <p className="mb-2">
                            <span className="fw-semibold text-muted">Date of birth:</span>{' '}
                            <span>{app.date_of_birth}</span>
                          </p>
                          <p className="mb-2">
                            <span className="fw-semibold text-muted">Email:</span>{' '}
                            <span>{app.email}</span>
                          </p>
                          {app.status?.toLowerCase() === 'ready for collection' && (
                            <>
                              <p className="mb-2">
                                <span className="fw-semibold text-muted">Reference Number:</span>{' '}
                                <span className="text-dark">{app.reference_number}</span>
                              </p>
                              {qrURL && (
                                <div className="text-center mt-3">
                                  <img
                                    src={qrURL}
                                    alt="QR Code"
                                    className="img-fluid border rounded"
                                    style={{ maxHeight: '150px' }}
                                    onError={(e) => {
                                      e.currentTarget.src = 'https://via.placeholder.com/150?text=QR+Missing';
                                    }}
                                  />
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default AppliedServices;
