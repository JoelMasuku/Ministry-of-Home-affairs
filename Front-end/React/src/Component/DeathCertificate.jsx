

import React, { useState, useEffect } from 'react';
import ServiceFormLayout from './ServiceFormLayout';
import Header from './Header';
import Footer from './Footer';
import {  useNavigate } from 'react-router-dom';


const API = "http://127.0.0.1:8000/customer/death-certificate/";
const LOCATIONS_API = "http://127.0.0.1:8000/branch/location/";

const initialForm = {
  second_name: '',
  first_name: '',
  date_of_birth: '',
  sex: '',
  marital_status: '',
  age: '',
  couse_of_death: '',
  occupation: '',
  place_of_death: '',
  wife_or_husband_name: '',
  birth_place: '',
  date_of_death: '',
  resting_place: '',
  phone_number: '',
  email: '',
};

const requiredFields = [
  'second_name',
  'first_name',
  'date_of_birth',
  'sex',
  'marital_status',
  'age',
  'couse_of_death',
  'occupation',
  'place_of_death',
  // 'wife_or_husband_name', // No longer required
  'birth_place',
  'date_of_death',
  'resting_place',
  'phone_number',
  'email',
  'collection_branch',
];

const errorStyle = {
  color: "#dc3545",
  fontSize: "0.97em",
  fontWeight: "bold",
  marginTop: "0.25em",
  marginBottom: "0.25em",
  letterSpacing: "0.01em",
  background: "#f8d7da",
  border: "1px solid #dc3545",
  borderRadius: "0.25em",
  padding: "0.25em 0.75em"
};

const DeathCertificate = ({ onLogout }) => {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);
  const [locations, setLocations] = useState([]);
  const [branchId, setBranchId] = useState('');
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverErrors, setServerErrors] = useState(null);

  // Fetch only branches with service "death certificate"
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
                String(l.service).toLowerCase().replace(/\s/g, '') ===
                  "deathcertificate"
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
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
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
      } else if (!form[field] || String(form[field]).trim() === '') {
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

    if (form.phone_number && !/^[0-9+\-\s()]{7,}$/.test(form.phone_number)) {
      newErrors.phone_number = "Invalid phone number";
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
      Object.entries(form).forEach(([k, v]) => body.append(k, v));
      body.append('collection_branch', branchId);
      if (file) body.append('file_attachment', file);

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
        setErrors({});
        setTimeout(() => navigate('/home'), 1200);
      }
    } catch (err) {
      setMsg('Submission failed');
    } finally {
      setLoading(false);
    }
  };

  // Field-level validation errors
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
      <ServiceFormLayout title="Death Certificate Application" onLogout={onLogout}>
        <div style={{ maxWidth: 700, margin: "0 auto", padding: "2rem 0" }}>
          
          <form onSubmit={handleSubmit} encType="multipart/form-data">
            <div className="mb-3">
              <label className="form-label">First Name <i className="bi bi-person-fill"></i> *</label>
              <input className="form-control" name="first_name" value={form.first_name} onChange={handleChange} autoComplete="off" />
              {errors.first_name && <div style={errorStyle}>{errors.first_name}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">Second Name <i className="bi bi-person-fill"></i>*</label>
              <input className="form-control" name="second_name" value={form.second_name} onChange={handleChange} autoComplete="off" />
              {errors.second_name && <div style={errorStyle}>{errors.second_name}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">Date of Birth <i className="bi bi-calendar-date-fill"></i>*</label>
              <input type="date" className="form-control" name="date_of_birth" value={form.date_of_birth} onChange={handleChange} autoComplete="off" />
              {errors.date_of_birth && <div style={errorStyle}>{errors.date_of_birth}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">Sex <i className="bi bi-gender-ambiguous"></i>*</label>
              <select className="form-select" name="sex" value={form.sex} onChange={handleChange}>
                <option value="">Select sex</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              {errors.sex && <div style={errorStyle}>{errors.sex}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">Marital Status <i className="bi bi-heart-fill"></i>*</label>
              <select className="form-select" name="marital_status" value={form.marital_status} onChange={handleChange}>
                <option value="">Select marital status</option>
                <option value="Single">Single</option>
                <option value="Married">Married</option>
                <option value="Widowed">Widowed</option>
                <option value="Divorced">Divorced</option>
                <option value="Other">Other</option>
              </select>
              {errors.marital_status && <div style={errorStyle}>{errors.marital_status}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">Age <i className="bi bi-hourglass-split"></i>*</label>
              <input className="form-control" name="age" value={form.age} onChange={handleChange} autoComplete="off" type="number" min="0" />
              {errors.age && <div style={errorStyle}>{errors.age}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">Cause of Death *</label>
              <input className="form-control" name="couse_of_death" value={form.couse_of_death} onChange={handleChange} autoComplete="off" />
              {errors.couse_of_death && <div style={errorStyle}>{errors.couse_of_death}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">Occupation <i className="bi bi-briefcase-fill"></i>*</label>
              <input className="form-control" name="occupation" value={form.occupation} onChange={handleChange} autoComplete="off" />
              {errors.occupation && <div style={errorStyle}>{errors.occupation}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">Place of Death <i className="bi bi-geo-alt-fill"></i>*</label>
              <input className="form-control" name="place_of_death" value={form.place_of_death} onChange={handleChange} autoComplete="off" />
              {errors.place_of_death && <div style={errorStyle}>{errors.place_of_death}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">Wife or Husband Name</label>
              <input className="form-control" name="wife_or_husband_name" value={form.wife_or_husband_name} onChange={handleChange} autoComplete="off" />
              {errors.wife_or_husband_name && <div style={errorStyle}>{errors.wife_or_husband_name}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">Birth Place *</label>
              <input className="form-control" name="birth_place" value={form.birth_place} onChange={handleChange} autoComplete="off" />
              {errors.birth_place && <div style={errorStyle}>{errors.birth_place}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">Date of Death *</label>
              <input type="date" className="form-control" name="date_of_death" value={form.date_of_death} onChange={handleChange} autoComplete="off" />
              {errors.date_of_death && <div style={errorStyle}>{errors.date_of_death}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">Resting Place *</label>
              <input className="form-control" name="resting_place" value={form.resting_place} onChange={handleChange} autoComplete="off" />
              {errors.resting_place && <div style={errorStyle}>{errors.resting_place}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">Phone Number <i className="bi bi-telephone-fill"></i>*</label>
              <input className="form-control" name="phone_number" value={form.phone_number} onChange={handleChange} autoComplete="off" type="number" />
              {errors.phone_number && <div style={errorStyle}>{errors.phone_number}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">Email <i className="bi bi-envelope-fill"></i> *</label>
              <input className="form-control" name="email" value={form.email} onChange={handleChange} autoComplete="off" type="email" />
              
              {errors.email && <div style={errorStyle}>{errors.email}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">File Attachment <i className="bi bi-file-earmark-fill"></i></label>
              <input type="file" className="form-control" onChange={e => setFile(e.target.files[0])} accept=".pdf,.jpg,.jpeg,.png" />
              <div className="form-text">Optional: Attach a supporting document (PDF, JPG, PNG)</div>
            </div>
            <div className="mb-3">
              <label className="form-label">Collection Branch <i className="bi bi-map-fill"></i>*</label>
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
                <div style={errorStyle}>{errors.collection_branch}</div>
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

export default DeathCertificate;
