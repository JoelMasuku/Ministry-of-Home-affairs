import React, { useState, useEffect } from 'react';
import ServiceFormLayout from './ServiceFormLayout';
import Footer from './Footer';
import Header from './Header';
import {  useNavigate } from 'react-router-dom';


const API = "http://127.0.0.1:8000/customer/birth-certificate/";
const LOCATIONS_API = "http://127.0.0.1:8000/branch/location/";

const initialForm = {
  first_name: "",
  second_name: "",
  birth_place: "",
  date_of_birth: "",
  sex: "",
  father_first_name: "",
  father_second_name: "",
  father_birth_place: "",
  father_national_id: "",
  mother_first_name: "",
  mother_second_name: "",
  mother_birth_place: "",
  mother_national_id: "",
  qualification: "",
  home_address: "",
  phone_number: "",
  email: "",
  collection_branch: "",
};

const requiredFields = Object.keys(initialForm).filter(f => f !== "file_attachment");

const genderOptions = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
];

const BirthCertificateForm = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [file, setFile] = useState(null);
  const [locations, setLocations] = useState([]);
  const [errors, setErrors] = useState({});
  const [serverErrors, setServerErrors] = useState(null);
  const [msg, setMsg] = useState("");
  const [success, setSuccess] = useState(false);
  const [isLoading, setLoading] = useState(false);

  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const token = localStorage.getItem("access_token");
        const response = await fetch(LOCATIONS_API, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const data = await response.json();
        const filtered = Array.isArray(data)
          ? data.filter(
              (branch) =>
                branch.service &&
                branch.service.toLowerCase().replace(/\s/g, "") === "birthcertificate"
            )
          : [];

        setLocations(filtered);
      } catch (error) {
        console.error("Error fetching branches:", error);
        setLocations([]);
      }
    };

    fetchBranches();
  }, []);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    const val = type === "number" ? (value === "" ? "" : Number(value)) : value;
    setForm((prev) => ({ ...prev, [name]: val }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validateForm = () => {
    const newErrors = {};
    requiredFields.forEach((field) => {
      if (!form[field]) newErrors[field] = "This field is required";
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
    if (form.phone_number && (!/^\d+$/.test(String(form.phone_number)) || String(form.phone_number).length < 7)) {
      newErrors.phone_number = "Phone number must be valid";
    }
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrors({});
    setServerErrors(null);
    setMsg("");

    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setLoading(false);
      setMsg("Submission failed");
      setSuccess(false);
      return;
    }

    const formData = new FormData();
    Object.entries(form).forEach(([key, val]) => {
      if (val !== null && val !== undefined) formData.append(key, val);
    });
    if (file) formData.append("file_attachment", file);

    try {
      const token = localStorage.getItem("access_token");
      const res = await fetch(API, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw data;

      setMsg("Form submitted successfully");
      setSuccess(true);
      setForm(initialForm);
      setFile(null);
      setTimeout(() => navigate('/home'), 1200);
    } catch (err) {
      setServerErrors(err);
      setMsg("Submission failed");
      setSuccess(false);
    } finally {
      setLoading(false);
    }
  };

  const renderServerErrors = () => {
    if (!serverErrors) return null;
    return (
      <div className="alert alert-danger d-flex align-items-start gap-2">
        <i className="bi bi-bug-fill fs-4 mt-1" />
        <div>
          <strong>Server Error:</strong>
          <code style={{ whiteSpace: "pre-wrap" }}>
            {JSON.stringify(serverErrors, null, 2)}
          </code>
        </div>
      </div>
    );
  };

  const renderMsg = () => {
    if (!msg || !msg.toLowerCase().includes("submitted")) return null;
    return (
      <div className={`alert ${success ? "alert-success" : "alert-warning"} d-flex align-items-center gap-2`}>
        <i className={`bi ${success ? "bi-check-circle-fill text-success" : "bi-exclamation-circle-fill text-warning"} fs-4`} />
        <span className="fw-bold">{msg}</span>
      </div>
    );
  };

  return (
   <>
        <Header name={'logout'}/>
         <ServiceFormLayout title="Birth Certificate Application">
      <form onSubmit={handleSubmit} encType="multipart/form-data" className="mx-auto" style={{ width: "65%" }}>
        <div className="row">
          {Object.keys(initialForm).map((field, i) => {
            const label = field.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
            const isSelect = field === "sex";
            const isDate = field === "date_of_birth";
            const isEmail = field === "email";
            const isPhone = field === "phone_number";

            return (
              <div className="col-12 mb-3 text-start" key={i}>
                <label className="form-label">{label}</label>
                {isSelect ? (
                  <select className="form-select" name={field} value={form[field]} onChange={handleChange}>
                    <option value="">Select gender</option>
                    {genderOptions.map((opt, idx) => (
                      <option key={idx} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={isDate ? "date" : isEmail ? "email" : isPhone ? "number" : "text"}
                    className="form-control"
                    name={field}
                    value={form[field]}
                    onChange={handleChange}
                  />
                )}
                {errors[field] && <div className="text-danger" style={{ fontSize: "0.9em" }}>{errors[field]}</div>}
              </div>
            );
          })}

          <div className="col-12 mb-3 text-start">
            <label className="form-label">File Attachment</label>
            <input type="file" className="form-control" onChange={(e) => setFile(e.target.files[0])} />
            <div className="form-text">Optional: Attach a supporting document (PDF, JPG, PNG)</div>
          </div>

          <div className="col-12 mb-3 text-start">
            <label className="form-label">Collection Branch *</label>
            <select
              className="form-select"
              value={form.collection_branch}
              onChange={(e) => setForm((f) => ({ ...f, collection_branch: e.target.value }))}
            >
              <option value="">Select branch</option>
              {locations.length > 0 ? (
                locations.map((l, i) => (
                  <option key={i} value={l._id || l.id || l.name}>
                    {(l.branch_name || l.name || `Branch ${l.id}`) + (l.service ? ` (${l.service})` : '')}
                  </option>
                ))
              ) : (
                <option disabled>No branches available</option>
              )}
            </select>
            {errors.collection_branch && (
              <div className="text-danger" style={{ fontSize: "0.9em" }}>
                {errors.collection_branch}
              </div>
            )}
          </div>
        </div>

        {renderServerErrors()}
        {renderMsg()}

        <div className="d-grid mt-3">
          <button type="submit" className="btn btn-secondary">
            {isLoading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" />
                Submitting...
              </>

            ) : (
              "Submit"
            )}
          </button>
         
        </div>
      </form>
     
    </ServiceFormLayout>
    <Footer />
   </>
  );
};

export default BirthCertificateForm;
