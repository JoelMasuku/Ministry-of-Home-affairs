import React, { useState, useEffect } from 'react';
import ServiceFormLayout from './ServiceFormLayout';
import Header from './Header';
import {  useNavigate } from 'react-router-dom';
import Footer from './Footer';

const API = "http://127.0.0.1:8000/customer/nation-ID/"; // Adjust if your backend uses a different endpoint
const LOCATIONS_API = "http://127.0.0.1:8000/branch/location/";

const initialForm = {
  second_name: '',
  first_name: '',
  id_number: '',
  date_of_birth: '',
  Village_of_origin: '',
  birth_place: '',
  gender: '',
  nationality: '',
  home_address: '',
  phone_number: '',
  email: '',
};

const requiredFields = [
  'second_name',
  'first_name',
  'id_number',
  'date_of_birth',
  'Village_of_origin',
  'birth_place',
  'gender',
  'nationality',
  'home_address',
  'phone_number',
  'email',
  'collection_branch',
];

const genderOptions = [
  { value: '', label: 'Select gender' },
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
];

const NationalID = ({ onLogout }) => {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);
  const [locations, setLocations] = useState([]);
  const [branchId, setBranchId] = useState('');
  const [file, setFile] = useState(null);
  const [image, setImage] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverErrors, setServerErrors] = useState(null);

  // Fetch only branches with service "ID"
  useEffect(() => {
    async function fetchLocations() {
      try {
        const res = await fetch(LOCATIONS_API);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (Array.isArray(data)) {
          setLocations(
            data.filter(
              l =>
                l.service &&
                String(l.service).toLowerCase().replace(/\s/g, '') === "id"
            )
          );
        } else {
          setLocations([]);
        }
      } catch (err) {
        setLocations([]);
      }
    }
    fetchLocations();
  }, []);

  const safeLocations = Array.isArray(locations) ? locations : [];

  const handleChange = e => {
    const { name, value, type } = e.target;
    let val = value;
    if (type === "number") {
      val = value === "" ? "" : Number(value);
    }
    setForm({ ...form, [name]: val });
    setErrors({ ...errors, [name]: undefined });
  };

  const handleBranchChange = e => {
    setBranchId(e.target.value);
    setErrors({ ...errors, collection_branch: undefined });
  };

  function validateForm() {
    const newErrors = {};
    requiredFields.forEach(field => {
      if (field === 'collection_branch') {
        if (!branchId) newErrors.collection_branch = "Please select a collection branch.";
      } else if (
        form[field] === undefined ||
        form[field] === null ||
        String(form[field]).trim() === ''
      ) {
        newErrors[field] = "This field is required";
      }
    });

    const storedEmail = localStorage.getItem('userEmail');

    if (form.email) {
      const isValidFormat = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
      const matchesStoredEmail = form.email === storedEmail;

      if (!isValidFormat) {
        newErrors.email = "Invalid email address format";
      } else if (!matchesStoredEmail) {
        newErrors.email = "Email does not match the registered address";
      }
    }




    if (
      form.phone_number !== "" &&
      (!/^\d+$/.test(String(form.phone_number)) || String(form.phone_number).length < 7)
    ) {
      newErrors.phone_number = "Phone number must be a valid number";
    }
    return newErrors;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    setServerErrors(null);

    const newErrors = validateForm();
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      setLoading(false);
      setMsg('Submission failed');
      return;
    }

    try {
      const body = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== "" && v !== null && v !== undefined) {
          body.append(k, v);
        }
      });
      body.append('collection_branch', branchId);
      if (file) body.append('file_attachment', file);
      if (image) body.append('image', image);

      const res = await fetch(API, { method: 'POST', body });
      let result;
      let txt = await res.text();
      try { result = JSON.parse(txt); } catch { result = txt; }
      if (!res.ok) {
        setServerErrors(result);
        setMsg('Submission failed');
      } else {
        setMsg('Submitted successfully');
        setForm(initialForm);
        setBranchId('');
        setFile(null);
        setImage(null);
        setErrors({});
        setTimeout(() => navigate('/home'), 1200);
      }
    } catch (err) {
      setMsg('Submission failed');
    } finally {
      setLoading(false);
    }
  };

  // Helper to render all field errors in a styled alert
// Field-level validation errors
const renderAllFieldErrors = () => {
  const errorMessages = Object.values(errors).filter(Boolean);
  if (errorMessages.length === 0) return null;
  return (
    <div className="alert alert-danger d-flex align-items-start gap-2">
      <i className="bi bi-exclamation-triangle-fill fs-4 text-danger"></i>
      <div>
        <strong>Please fix the following:</strong>
        <ul className="mb-0 ps-3">
          {errorMessages.map((err, idx) => (
            <li key={idx}>{err}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};

// Server-side errors
    const renderServerErrors = () => {
      if (!serverErrors) return null;
      return (
        <div className="alert alert-danger d-flex align-items-start gap-2">
          <i className="bi bi-bug-fill fs-4 text-danger"></i>
          <div>
            <strong>Server Error:</strong>
            <pre className="mb-0" style={{ whiteSpace: 'pre-wrap' }}>
              {JSON.stringify(serverErrors, null, 2)}
            </pre>
          </div>
        </div>
      );
    };

    // Submission status message
    const renderMsg = () => {
      if (!msg) return null;
      const isSuccess = msg.toLowerCase().includes('submitted');
      return (
        <div
          className={`alert ${isSuccess ? 'alert-success' : 'alert-warning'} d-flex align-items-center gap-2`}
        >
          <i className={`bi ${isSuccess ? 'bi-check-circle-fill text-success' : 'bi-exclamation-circle-fill text-warning'} fs-4`}></i>
          <div className="fw-bold">{msg}</div>
        </div>
      );
    };

   

  return (
    <>
      <Header name={'logout'}/>
      <ServiceFormLayout title="National ID Application" >
      <div style={{ maxWidth: 700, margin: "0 auto", padding: "2rem 0", }}>
        
        {/* {renderMsg()}
        {renderAllFieldErrors()}
        {renderServerErrors()} */}
        <form onSubmit={handleSubmit} encType="multipart/form-data py-2">
          <div className="mb-3">
            <label className="form-label">Second Name *</label>
            <input className="form-control" name="second_name" value={form.second_name} onChange={handleChange} autoComplete="off" />
            {errors.second_name && <div className="text-danger" style={{ fontSize: "0.95em" }}>{errors.second_name}</div>}
          </div>
          <div className="mb-3">
            <label className="form-label">First Name *</label>
            <input className="form-control" name="first_name" value={form.first_name} onChange={handleChange} autoComplete="off" />
            {errors.first_name && <div className="text-danger" style={{ fontSize: "0.95em" }}>{errors.first_name}</div>}
          </div>
          <div className="mb-3">
            <label className="form-label">ID Number *</label>
            <input className="form-control" name="id_number" value={form.id_number} onChange={handleChange} autoComplete="off" />
            {errors.id_number && <div className="text-danger" style={{ fontSize: "0.95em" }}>{errors.id_number}</div>}
          </div>
          <div className="mb-3">
            <label className="form-label">Date of Birth *</label>
            <input type="date" className="form-control" name="date_of_birth" value={form.date_of_birth} onChange={handleChange} autoComplete="off" />
            {errors.date_of_birth && <div className="text-danger" style={{ fontSize: "0.95em" }}>{errors.date_of_birth}</div>}
          </div>
          <div className="mb-3">
            <label className="form-label">Village of Origin *</label>
            <input className="form-control" name="Village_of_origin" value={form.Village_of_origin} onChange={handleChange} autoComplete="off" />
            {errors.Village_of_origin && <div className="text-danger" style={{ fontSize: "0.95em" }}>{errors.Village_of_origin}</div>}
          </div>
          <div className="mb-3">
            <label className="form-label">Birth Place *</label>
            <input className="form-control" name="birth_place" value={form.birth_place} onChange={handleChange} autoComplete="off" />
            {errors.birth_place && <div className="text-danger" style={{ fontSize: "0.95em" }}>{errors.birth_place}</div>}
          </div>
          <div className="mb-3">
            <label className="form-label">Gender *</label>
            <select className="form-select" name="gender" value={form.gender} onChange={handleChange}>
              {genderOptions.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            {errors.gender && <div className="text-danger" style={{ fontSize: "0.95em" }}>{errors.gender}</div>}
          </div>
          <div className="mb-3">
            <label className="form-label">Nationality *</label>
            <input className="form-control" name="nationality" value={form.nationality} onChange={handleChange} autoComplete="off" />
            {errors.nationality && <div className="text-danger" style={{ fontSize: "0.95em" }}>{errors.nationality}</div>}
          </div>
          <div className="mb-3">
            <label className="form-label">Home Address *</label>
            <input className="form-control" name="home_address" value={form.home_address} onChange={handleChange} autoComplete="off" />
            {errors.home_address && <div className="text-danger" style={{ fontSize: "0.95em" }}>{errors.home_address}</div>}
          </div>
          <div className="mb-3">
            <label className="form-label">Phone Number *</label>
            <input
              className="form-control"
              name="phone_number"
              value={form.phone_number}
              onChange={handleChange}
              autoComplete="off"
              type="number"
              min="0"
              inputMode="numeric"
              pattern="[0-9]*"
            />
            {errors.phone_number && <div className="text-danger" style={{ fontSize: "0.95em" }}>{errors.phone_number}</div>}
          </div>
          <div className="mb-3">
            <label className="form-label">Email *</label>
            <input className="form-control" name="email" value={form.email} onChange={handleChange} autoComplete="off" type="email" />
            {errors.email && <div className="text-danger" style={{ fontSize: "0.95em" }}>{errors.email}</div>}
          </div>
          <div className="mb-3">
            <label className="form-label">File Attachment</label>
            <input type="file" className="form-control" onChange={e => setFile(e.target.files[0])} accept=".pdf,.jpg,.jpeg,.png" />
            <div className="form-text">Optional: Attach a supporting document (PDF, JPG, PNG)</div>
          </div>
          <div className="mb-3">
            <label className="form-label">Image</label>
            <input type="file" className="form-control" onChange={e => setImage(e.target.files[0])} accept="image/*" />
            <div className="form-text">Optional: Upload a photo (JPG, PNG, etc.)</div>
          </div>
          <div className="mb-3">
            <label className="form-label">Collection Branch *</label>
            <select
              className="form-select"
              value={branchId}
              onChange={handleBranchChange}
            >
              <option value="">Select branch</option>
              {safeLocations.length === 0 && (
                <option disabled>Loading branches...</option>
              )}
              {safeLocations.map(l => (
                <option key={l.id} value={l.id}>
                  {(l.branch_name || l.name || `Branch ${l.id}`) + (l.service ? ` (${l.service})` : '')}
                </option>
              ))}
            </select>
            {errors.collection_branch && (
              <div className="text-danger" style={{ fontSize: "0.95em" }}>{errors.collection_branch}</div>
            )}
          </div>
          <div className="d-grid mt-3">
            <button
              className="btn btn-secondary"
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Submitting...
                </>
              ) : (
                "Submit"
              )}
            </button>
          </div>
        </form>
        <div className='py-4'>
          {renderMsg()}
        </div>
      </div>
    </ServiceFormLayout>
    <Footer/>
    </>
  );
};

export default NationalID;

