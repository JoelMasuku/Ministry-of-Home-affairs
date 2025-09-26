import React, { useState } from 'react';
import axios from 'axios';

const adminEndpoints = {
  nationalID: 'http://127.0.0.1:8000/customer/Admin-national/',
  passport: 'http://127.0.0.1:8000/customer/Admin-passport/',
  'birth-certificate': 'http://127.0.0.1:8000/customer/Admin-birth/',
  'death-certificate': 'http://127.0.0.1:8000/customer/Admin-death/',
};

const validStatuses = [
  'Under review',
  'Approved',
  'Ready for collection',
  'Collected',
  'Rejected',
];

const CustomerModal = ({ customer, service, onClose, onUpdate }) => {
  const [newStatus, setNewStatus] = useState(customer.status);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const handleUpdate = async () => {
    if (newStatus === customer.status) {
      setErrorMsg(`Status is already "${newStatus}". Please select a different status.`);
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    try {
      const response = await axios.put(
        `${adminEndpoints[service]}${customer.id}/`,
        { status: newStatus }
      );
      onUpdate({ ...customer, status: newStatus });
      onClose();
    } catch (error) {
      console.error('Update failed:', error);
      setErrorMsg('Failed to update status. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
      <div className="modal-dialog modal-lg">
        <div className="modal-content p-4 rounded shadow">
          <div className="modal-header border-bottom">
            <h2 className="modal-title text-success ">Customer Status</h2>
            <button type="button" className="btn-close" onClick={onClose}></button>
          </div>

          <div className="modal-body">
            <div className="row mb-3 shadow p-4">
              <div className="col-md-6">
                <p><strong>First Name:</strong> {customer.first_name}</p>
                <p><strong>Second Name:</strong> {customer.second_name}</p>
                <p><strong>Date of Birth:</strong> {customer.date_of_birth}</p>
              </div>
              <div className="col-md-6">
                <p><strong>Status:</strong> {customer.status}</p>
                {customer.status === 'Ready for collection' && (
                  <>
                    <p><strong>Reference Number:</strong> {customer.reference_number}</p>
                    <img
                      src={`http://127.0.0.1:8000${customer.qr_code}`}
                      alt="QR Code"
                      className="img-fluid border rounded"
                      style={{ maxHeight: '150px' }}
                    />
                  </>
                )}
              </div>
            </div>

            <div className="mb-3">
              <label className="form-label">Change Status</label>
              <select
                className="form-select"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
              >
                {validStatuses.map((status, i) => (
                  <option key={i} value={status}>{status}</option>
                ))}
              </select>
            </div>

            {errorMsg && (
              <div className="alert alert-warning d-flex align-items-center gap-2">
                <i className="bi bi-exclamation-circle-fill fs-5 text-warning"></i>
                <div>{errorMsg}</div>
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button
              className="btn btn-success"
              onClick={handleUpdate}
              disabled={loading || newStatus === customer.status}
            >
              {loading ? 'Updating...' : 'Update'}
            </button>
            <button className="btn btn-danger" onClick={onClose}>Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerModal;
