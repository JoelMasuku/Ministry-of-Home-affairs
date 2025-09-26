import React, { useState, useEffect } from 'react';
import ServiceFormLayout from './ServiceFormLayout';
import Header from './Header';
import Footer from './Footer';
import {  useNavigate } from 'react-router-dom';


const API = "http://127.0.0.1:8000/customer/passport/";
const LOCATIONS_API = "http://127.0.0.1:8000/branch/location/";

const initialForm = {
  second_name: '',
  first_name: '',
  nationality: '',
  national_ID: '',
  sex: '',
  birth_place: '',
  date_of_birth: '',
  authority: '',
  profession: '',
  phone_number: '',
  email: '',
};

const requiredFields = [
  'second_name',
  'first_name',
  'nationality',
  'national_ID',
  'sex',
  'birth_place',
  'date_of_birth',
  'authority',
  'phone_number',
  'email',
  'collection_branch',
];

const Passport = ({ onLogout }) => {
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

  // Fetch only branches with service "passport" or "fast-passport"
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
                (
                  String(l.service).toLowerCase().replace(/\s/g, '') === "passport" ||
                  String(l.service).toLowerCase().replace(/\s/g, '') === "fast-passport"
                )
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
      Object.entries(form).forEach(([k, v]) => body.append(k, v));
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
      <ServiceFormLayout title="Passport Application" >
        <div style={{ maxWidth: 700, margin: "0 auto", padding: "2rem 0" }}>
          <form onSubmit={handleSubmit} encType="multipart/form-data">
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
              <label className="form-label">Nationality *</label>
              <input className="form-control" name="nationality" value={form.nationality} onChange={handleChange} autoComplete="off" />
              {errors.nationality && <div className="text-danger" style={{ fontSize: "0.95em" }}>{errors.nationality}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">National ID *</label>
              <input className="form-control" name="national_ID" value={form.national_ID} onChange={handleChange} autoComplete="off" />
              {errors.national_ID && <div className="text-danger" style={{ fontSize: "0.95em" }}>{errors.national_ID}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">Sex *</label>
              <select className="form-select" name="sex" value={form.sex} onChange={handleChange}>
                <option value="">Select sex</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              {errors.sex && <div className="text-danger" style={{ fontSize: "0.95em" }}>{errors.sex}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">Birth Place *</label>
              <input className="form-control" name="birth_place" value={form.birth_place} onChange={handleChange} autoComplete="off" />
              {errors.birth_place && <div className="text-danger" style={{ fontSize: "0.95em" }}>{errors.birth_place}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">Date of Birth *</label>
              <input type="date" className="form-control" name="date_of_birth" value={form.date_of_birth} onChange={handleChange} autoComplete="off" />
              {errors.date_of_birth && <div className="text-danger" style={{ fontSize: "0.95em" }}>{errors.date_of_birth}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">Authority *</label>
              <input className="form-control" name="authority" value={form.authority} onChange={handleChange} autoComplete="off" />
              {errors.authority && <div className="text-danger" style={{ fontSize: "0.95em" }}>{errors.authority}</div>}
            </div>
            <div className="mb-3">
              <label className="form-label">Profession</label>
              <input className="form-control" name="profession" value={form.profession} onChange={handleChange} autoComplete="off" />
              {errors.profession && <div className="text-danger" style={{ fontSize: "0.95em" }}>{errors.profession}</div>}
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
                step="1"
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
              <input type="file" className="form-control" onChange={e => setImage(e.target.files[0])} accept=".jpg,.jpeg,.png" />
              <div className="form-text">Optional: Upload a passport photo (JPG, PNG)</div>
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

export default Passport;

