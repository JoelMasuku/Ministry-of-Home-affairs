// ...existing code...
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import Footer from './Footer';

const LOGIN_API = "http://127.0.0.1:8000/account/login/";

const initialForm = {
  email: '',
  password: '',
};

const Login = () => {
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

  function validateForm() {
    const newErrors = {};
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    if (!form.password) {
      newErrors.password = "Password is required";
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
      setMsg('Login failed');
      return;
    }

    try {
      const payload = {
        email: form.email,
        password: form.password,
      };
      const res = await axios.post(LOGIN_API, payload, {
        headers: { 'Content-Type': 'application/json' }
      });

      setMsg('Login successful!');
      setForm(initialForm);
      setErrors({});

      const userEmail = res.data?.email || res.data?.user?.email;
      localStorage.setItem('userEmail', userEmail);
      

      // Determine role and navigate
      const roleRaw = res.data?.role || res.data?.user?.role || '';
      const role = String(roleRaw).toLowerCase();

      if (role.includes('customer') && !role.includes('service')) {
        navigate('/home', { replace: true }); // LandingPage
      } else {
        navigate('/service-table', { replace: true }); // ServiceTable
      }
    } catch (err) {
      if (err.response && err.response.data) {
        setServerErrors(err.response.data);
      } else {
        setServerErrors("An error occurred. Please try again.");
      }
      setMsg('Login failed');
    } finally {
      setLoading(false);
    }
  };

  const renderAllFieldErrors = () => {
    const errorMessages = Object.values(errors).filter(Boolean);
    if (errorMessages.length === 0) return null;
    return (
      <div className="alert alert-danger" style={{ fontWeight: 'bold', fontSize: '1.05em' }}>
        <ul style={{ margin: 0, paddingLeft: '1.2em' }}>
          {errorMessages.map((err, idx) => (
            <li key={idx}>{err}</li>
          ))}
        </ul>
      </div>
    );
  };

  const renderServerErrors = () => {
    if (!serverErrors) return null;
    let content;
    if (typeof serverErrors === "string") {
      content = <span>{serverErrors}</span>;
    } else if (typeof serverErrors === "object") {
      content = (
        <ul style={{ margin: 0, paddingLeft: '1.2em' }}>
          {Object.entries(serverErrors).map(([field, msgs], idx) =>
            Array.isArray(msgs) ? msgs.map((m, i) => (
              <li key={field + i}><b>{field}:</b> {m}</li>
            )) : <li key={field + idx}><b>{field}:</b> {msgs}</li>
          )}
        </ul>
      );
    }
    return (
      <div className="alert alert-danger" style={{ fontWeight: 'bold', fontSize: '1.05em' }}>
        {content}
      </div>
    );
  };

  const renderMsg = () => {
    if (!msg) return null;
    const isSuccess = msg.startsWith('Login successful');
    return (
      <div
        className={`alert ${isSuccess ? 'alert-info' : 'alert-danger'}`}
        style={{
          fontWeight: 'bold',
          fontSize: '1.05em',
          border: isSuccess ? undefined : '2px solid #dc3545',
          background: isSuccess ? undefined : '#f8d7da'
        }}
      >
        {msg}
      </div>
    );
  };

  return (
    <div className="d-flex flex-column min-vh-100">
      {/* Header with Account dropdown */}
      <nav className="navbar navbar-expand-lg navbar-light  shadow-sm" style={{ backgroundColor: "green" }}>
        <div className="container">
          <h1 className="navbar-brand mb-0" style={{ fontSize: '1.25rem', color:'white', textAlign:"center" }}>
            Ministry of home affiars
          </h1>
          <div className="dropdown ms-auto">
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

      {/* Main content */}
      <main className="flex-fill d-flex align-items-center justify-content-center" style={{ background: "#f8f9fa" }}>
        <div className="card shadow-sm" style={{ width: 520 }}>
          <div className="card-header text-center">
            <strong>Sign In</strong>
          </div>
          <div className="card-body">
            {renderMsg()}
            {renderAllFieldErrors()}
            {renderServerErrors()}

            <form onSubmit={handleSubmit} autoComplete="off">
              <div className="mb-3">
                <label className="form-label">Email *</label>
                <input
                  className={`form-control${errors.email ? ' is-invalid' : ''}`}
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="off"
                  placeholder="you@example.com"
                />
                {errors.email && <div className="invalid-feedback d-block">{errors.email}</div>}
              </div>

              <div className="mb-3">
                <label className="form-label">Password *</label>
                <input
                  className={`form-control${errors.password ? ' is-invalid' : ''}`}
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  placeholder="Password"
                />
                {errors.password && <div className="invalid-feedback d-block">{errors.password}</div>}
              </div>

              <div className="d-grid mt-3">
                <button
                  className="btn btn-secondary" style={{ color:'white' }}
                  type="submit"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Signing in...
                    </>
                  ) : (
                    "Sign In"
                  )}
                </button>
              </div>
            </form>

            <div className="text-center mt-3">
              <span className="small">Don't have an account? </span>
              <Link to="/signup" className="small fw-bold" >Sign up</Link>
            </div>
          </div>

          {/* Footer same as LandingPage */}
          
        </div>
        
      </main>
      <Footer/>
    </div>
  );
}; 

export default Login;