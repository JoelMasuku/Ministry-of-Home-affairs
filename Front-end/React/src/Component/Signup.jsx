import React, { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import Footer from './Footer';

const SIGNUP_API = "http://127.0.0.1:8000/account/create/user/";

const initialForm = { email: '', password: '', second_password: '' };

const Signup = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverErrors, setServerErrors] = useState(null);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
    setServerErrors(null);
    setMsg(null);
  };

  const validate = () => {
    const errs = {};
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Enter a valid email';
    if (!form.password) errs.password = 'Password is required';
    if (form.password !== form.second_password) errs.second_password = 'Passwords do not match';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    setServerErrors(null);

    const v = validate();
    setErrors(v);
    if (Object.keys(v).length > 0) { setLoading(false); return; }

    try {
      const payload = {
        email: form.email,
        password: form.password,
        second_password: form.second_password
      };
      const res = await axios.post(SIGNUP_API, payload, { headers: { 'Content-Type': 'application/json' } });
      setMsg('Account created successfully. Redirecting to sign in...');
      setForm(initialForm);
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      if (err.response && err.response.data) setServerErrors(err.response.data);
      else setServerErrors('Signup failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderFieldErrors = () => {
    const msgs = Object.values(errors).filter(Boolean);
    if (!msgs.length) return null;
    return <div className="alert alert-danger"><ul className="mb-0">{msgs.map((m,i)=>(<li key={i}>{m}</li>))}</ul></div>;
  };

  const renderServerErrors = () => {
    if (!serverErrors) return null;
    if (typeof serverErrors === 'string') return <div className="alert alert-danger">{serverErrors}</div>;
    return (
      <div className="alert alert-danger">
        <ul className="mb-0">
          {Object.entries(serverErrors).map(([k,v]) => (
            Array.isArray(v)
              ? v.map((m,i)=>(<li key={k+i}><b>{k}:</b> {m}</li>))
              : <li key={k}><b>{k}:</b> {String(v)}</li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      <nav className="navbar navbar-expand-lg navbar-light shadow-sm" style={{ backgroundColor: "green" }}>
        <div className="container">
          <h1 className="navbar-brand mb-0" style={{ fontSize: '1.25rem', color: 'white' }}>
            Ministry of Home Affairs
          </h1>
          <div className="dropdown ms-auto ms-5">
            <button className="btn btn-secondary dropdown-toggle" type="button" id="accountDropdown" data-bs-toggle="dropdown" aria-expanded="false">
              Account
            </button>
            <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="accountDropdown">
              <li><Link className="dropdown-item" to="/signup">Sign up</Link></li>
              <li><Link className="dropdown-item" to="/login">Sign in</Link></li>
            </ul>
          </div>
        </div>
      </nav>

      <main className="flex-fill d-flex align-items-center justify-content-center" style={{ background: "#f8f9fa" }}>
        <div className="card shadow-sm" style={{ width: 520 }}>
          <div className="card-header text-center"><strong>Sign Up</strong></div>
          <div className="card-body">
            {msg && <div className="alert alert-success">{msg}</div>}
            {renderFieldErrors()}
            {renderServerErrors()}

            <form onSubmit={handleSubmit} autoComplete="off">
              <div className="mb-3">
                <label className="form-label">Email *</label>
                <input name="email" type="email" className={`form-control${errors.email ? ' is-invalid' : ''}`} value={form.email} onChange={handleChange} placeholder="you@example.com" required />
                {errors.email && <div className="invalid-feedback d-block">{errors.email}</div>}
              </div>

              <div className="mb-3">
                <label className="form-label">Password *</label>
                <input name="password" type="password" className={`form-control${errors.password ? ' is-invalid' : ''}`} value={form.password} onChange={handleChange} required />
                {errors.password && <div className="invalid-feedback d-block">{errors.password}</div>}
              </div>

              <div className="mb-3">
                <label className="form-label">Confirm Password *</label>
                <input name="second_password" type="password" className={`form-control${errors.second_password ? ' is-invalid' : ''}`} value={form.second_password} onChange={handleChange} required />
                {errors.second_password && <div className="invalid-feedback d-block">{errors.second_password}</div>}
              </div>

              <div className="d-grid mt-3">
                <button className="btn btn-secondary" style={{ color: 'white' }} type="submit" disabled={loading}>
                  {loading ? (<><span className="spinner-border spinner-border-sm me-2" />Creating...</>) : 'Create account'}
                </button>
              </div>
            </form>

            <div className="text-center mt-3">
              <span className="small">Already have an account? </span>
              <Link to="/login" className="small fw-bold">Sign in</Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Signup;
