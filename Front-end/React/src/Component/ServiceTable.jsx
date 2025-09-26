import React, { useState, useEffect } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import Header from "./Header";
import Footer from "./Footer";

// API endpoints
const SERVICE_APIS = {
  "National ID": "http://127.0.0.1:8000/customer/nation-ID/",
  "Passport": "http://127.0.0.1:8000/customer/passport/",
  "Death Certificate": "http://127.0.0.1:8000/customer/death-certificate/",
  "Birth Certificate": "http://127.0.0.1:8000/customer/birth-certificate/",
};

const ADMIN_APIS = {
  "National ID": "http://127.0.0.1:8000/customer/Admin-national/",
  "Passport": "http://127.0.0.1:8000/customer/Admin-passport/",
  "Death Certificate": "http://127.0.0.1:8000/customer/Admin-death/",
  "Birth Certificate": "http://127.0.0.1:8000/customer/Admin-birth/",
};

const STATUS_CHOICES_API = {
  "National ID": "http://127.0.0.1:8000/customer/nation-ID-status-choices/",
  "Passport": "http://127.0.0.1:8000/customer/passport-status-choices/",
  "Death Certificate": "http://127.0.0.1:8000/customer/death-certificate-status-choices/",
  "Birth Certificate": "http://127.0.0.1:8000/customer/birth-certificate-status-choices/",
};

// Map for allowed status transitions
const STATUS_TRANSITIONS = {
  "Submitted": ["Under review", "Rejected"],
  "Under review": ["Approved", "Rejected"],
  "Approved": ["Ready for collection", "Rejected"],
  "Ready for collection": ["Collected", "Rejected"],
};

function getNavStatusChoices(stage) {
  const s = (stage || "").toLowerCase();
  if (s === "under review") return ["Under review", "Rejected"];
  if (s === "approved") return ["Approved", "Rejected"];
  if (s === "ready for collection") return ["Ready for collection", "Rejected"];
  if (s === "collected") return ["Collected", "Rejected"];
  return [stage];
}

function ServiceTable() {
  const [activeService, setActiveService] = useState("National ID");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [modalUser, setModalUser] = useState(null);
  const [modalStatus, setModalStatus] = useState("");
  const [modalStatusStage, setModalStatusStage] = useState(0);
  const [modalStatusNav, setModalStatusNav] = useState(0);
  const [statusStages, setStatusStages] = useState([]);
  const [modalStatusChoices, setModalStatusChoices] = useState([]);
  const [updating, setUpdating] = useState(false);

  const [statusError, setStatusError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteUserId, setDeleteUserId] = useState(null);

  useEffect(() => {
    fetchData();
    setCurrentPage(1);
  }, [activeService]);

  useEffect(() => {
    fetchStatusChoices();
  }, [activeService]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch(SERVICE_APIS[activeService]);
      const json = await res.json();
      setData(json);
    } catch (err) {
      setData([]);
    }
    setLoading(false);
  };

  // Fetch status choices from backend
  const fetchStatusChoices = async () => {
    try {
      let url = STATUS_CHOICES_API[activeService];
      let statusChoices = [];
      if (url) {
        const res = await fetch(url);
        const json = await res.json();
        if (json && Array.isArray(json.status_choices)) {
          statusChoices = json.status_choices.map(s =>
            s === "Accepted" ? "Approved" : s
          );
        }
      }
      if (!statusChoices.length) {
        const res = await fetch(ADMIN_APIS[activeService]);
        const json = await res.json();
        if (Array.isArray(json) && json.length > 0 && json[0].status) {
          statusChoices = [
            "Submitted",
            "Under review",
            "Approved",
            "Ready for collection",
            "Collected",
            "Rejected",
          ];
        }
      }
      if (!statusChoices.length) {
        statusChoices = [
          "Under review",
          "Approved",
          "Ready for collection",
          "Collected",
          "Rejected",
        ];
      }
      setStatusStages(statusChoices);
    } catch (err) {
      setStatusStages([
        "Under review",
        "Approved",
        "Ready for collection",
        "Collected",
        "Rejected",
      ]);
    }
  };

  // Show delete confirmation modal
  const handleDeleteClick = (id) => {
    setDeleteUserId(id);
    setShowDeleteModal(true);
  };

  // Confirm delete
  const handleDeleteConfirm = async () => {
    if (!deleteUserId) return;
    try {
      await fetch(`${SERVICE_APIS[activeService]}${deleteUserId}/`, {
        method: "DELETE",
      });
      setShowDeleteModal(false);
      setDeleteUserId(null);
      fetchData();
    } catch (err) {
      setShowDeleteModal(false);
      setDeleteUserId(null);
      alert("Failed to delete.");
    }
  };

  // Cancel delete
  const handleDeleteCancel = () => {
    setShowDeleteModal(false);
    setDeleteUserId(null);
  };

  // Fetch status choices for a specific user (using their UUID/id)
  const fetchUserStatusChoices = async (userId) => {
    let url = STATUS_CHOICES_API[activeService];
    if (url && userId) {
      try {
        let userUrl = url.endsWith("/") ? url : url + "/";
        userUrl += `?user_id=${userId}`;
        const res = await fetch(userUrl);
        const json = await res.json();
        if (json && Array.isArray(json.status_choices) && json.status_choices.length > 0) {
          return json.status_choices.map(s =>
            s === "Accepted" ? "Approved" : s
          );
        }
      } catch (err) {
        // fallback below
      }
    }
    return statusStages;
  };

  // Fetch the specific customer data for editing
  const handleAddit = async (user) => {
    try {
      // Fetch the specific customer from the main service API (not admin API)
      const res = await fetch(`${SERVICE_APIS[activeService]}${user.id}/`);
      if (!res.ok) throw new Error("Failed to fetch user details.");
      const json = await res.json();

      // Fetch status choices for this user
      let userStatusChoices = [];
      try {
        let url = STATUS_CHOICES_API[activeService];
        if (url) {
          let userUrl = url.endsWith("/") ? url : url + "/";
          userUrl += `?user_id=${user.id}`;
          const resChoices = await fetch(userUrl);
          const jsonChoices = await resChoices.json();
          if (jsonChoices && Array.isArray(jsonChoices.status_choices) && jsonChoices.status_choices.length > 0) {
            userStatusChoices = jsonChoices.status_choices.map(s =>
              s === "Accepted" ? "Approved" : s
            );
          }
        }
      } catch (err) {
        // fallback below
      }
      if (!userStatusChoices.length) {
        userStatusChoices = statusStages;
      }
      setModalStatusChoices(userStatusChoices);

      // Find the index of the current status in the choices
      let idx = userStatusChoices.findIndex(
        (s) => s.toLowerCase() === (json.status || "").toLowerCase().replace("accepted", "approved")
      );
      let approvedIdx = userStatusChoices.findIndex(
        (s) => s.toLowerCase() === "approved"
      );
      let nextIdx = idx;
      if (
        idx !== -1 &&
        userStatusChoices[idx].toLowerCase() === "under review" &&
        approvedIdx !== -1
      ) {
        nextIdx = approvedIdx;
      }
      if (idx === -1) idx = 0;
      if (nextIdx === -1) nextIdx = idx;

      setModalUser(json);
      setModalStatus(userStatusChoices[nextIdx] || userStatusChoices[0] || "");
      setModalStatusStage(idx);
      setModalStatusNav(nextIdx);
      setShowModal(true);
      setStatusError(""); // Reset error on open
    } catch (err) {
      alert("Failed to fetch user details.");
    }
  };

  const handleModalStatusNav = (idx) => {
    setModalStatusNav(idx);
    // When navbar changes, also update modalStatus to the first allowed value for that stage
    const stage = statusStages[idx];
    const allowedChoices = getNavStatusChoices(stage);
    setModalStatus(allowedChoices[0]);
    setStatusError(""); // Reset error on nav change
  };

  const handleModalChange = (e) => {
    setModalStatus(e.target.value);
    setStatusError(""); // Reset error on change
    // Also update modalStatusNav to match the selected index in the navbar if possible
    // (not strictly necessary, but keeps UI in sync if user picks a status from a different stage)
    // We'll keep modalStatusNav as is, since navbar is for navigation, not for status selection
  };

  // Update the specific customer data with the new status
  const handleModalSubmit = async () => {
    if (!modalUser) return;
    // Validate status before sending
    const allowedChoices = getNavStatusChoices(statusStages[modalStatusNav]);
    if (!allowedChoices.includes(modalStatus)) {
      setStatusError("Invalid status selected. Please choose a valid status for this stage.");
      return;
    }
    try {
      // PATCH the specific customer at the ADMIN API endpoint (not SERVICE_APIS)
      // Use the correct admin endpoint for the current service
      const adminApiUrl = ADMIN_APIS[activeService];
      if (!adminApiUrl) throw new Error("No admin API endpoint for this service.");

      const res = await fetch(`${adminApiUrl}${modalUser.id}/`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: modalStatus }),
      });
      if (!res.ok) {
        // Try to parse error message from backend
        let errorMsg = "Failed to update status.";
        try {
          const errorJson = await res.json();
          if (errorJson && errorJson.detail) {
            errorMsg = errorJson.detail;
          } else if (errorJson && errorJson.status) {
            errorMsg = errorJson.status;
          }
        } catch (e) {}
        setStatusError(errorMsg);
        return;
      }
      // After successful update, re-fetch the data from backend to ensure consistency
      await fetchData();
      setShowModal(false);
      setStatusError("");
    } catch (err) {
      setStatusError("Failed to update status.");
    }
  };

  // Pagination logic
  const totalItems = Array.isArray(data) ? data.length : 0;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const paginatedData = Array.isArray(data)
    ? data.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
    : [];

  const handlePageChange = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  // Helper: get image url or fallback
  // Try to get the image that was attached by the customer
  const getUserImage = (user) => {
    if (!user) return "https://via.placeholder.com/120x120?text=No+Image";
    // Try common image fields
    if (user.image && typeof user.image === "string" && user.image.trim() !== "") {
      return user.image;
    }
    if (user.photo && typeof user.photo === "string" && user.photo.trim() !== "") {
      return user.photo;
    }
    if (user.profile_image && typeof user.profile_image === "string" && user.profile_image.trim() !== "") {
      return user.profile_image;
    }
    // Try attached files array
    if (Array.isArray(user.attachments) && user.attachments.length > 0) {
      // Try to find an image file
      const img = user.attachments.find(
        (att) =>
          typeof att === "string" &&
          (att.endsWith(".jpg") ||
            att.endsWith(".jpeg") ||
            att.endsWith(".png") ||
            att.endsWith(".gif"))
      );
      if (img) return img;
      // Try to find an object with url
      const imgObj = user.attachments.find(
        (att) =>
          att &&
          typeof att === "object" &&
          (att.url || att.file || att.path)
      );
      if (imgObj) return imgObj.url || imgObj.file || imgObj.path;
    }
    // Try file/image fields
    if (user.file && typeof user.file === "string" && user.file.match(/\.(jpg|jpeg|png|gif)$/i)) {
      return user.file;
    }
    // Fallback
    return "https://via.placeholder.com/120x120?text=No+Image";
  };

  // Helper: get id number (try several fields)
  const getIdNumber = (user) => {
    if (!user) return "";
    return (
      user.id_number ||
      user.national_id ||
      user.passport_number ||
      user.death_certificate_number ||
      user.birth_certificate_number ||
      user.id ||
      ""
    );
  };

  // Helper: get phone number
  const getPhoneNumber = (user) => {
    if (!user) return "";
    return user.phone_number || user.phone || user.mobile || "";
  };

  // Helper: get reference number (replace address)
  const getReferenceNumber = (user) => {
    if (!user) return "";
    return (
      user.reference_number ||
      user.ref_number ||
      user.ref_no ||
      user.referenceNo ||
      user.reference ||
      ""
    );
  };

  // Helper: get sex (for death certificate)
  const getSex = (user) => {
    if (!user) return "";
    return user.sex || user.gender || "";
  };

  // Helper: should show image
  const shouldShowImage = (service) => {
    return service !== "Death Certificate" && service !== "Birth Certificate";
  };

  // Helper: should show id number
  const shouldShowIdNumber = (service) => {
    return service !== "Death Certificate";
  };

  // Helper: should show sex
  const shouldShowSex = (service) => {
    return service === "Death Certificate";
  };

  // Helper: get label for reference number (for styling)
  const getReferenceLabel = (service) => {
    return "Reference Number";
  };

  // Helper: get label for id number
  const getIdNumberLabel = (service) => {
    if (service === "Passport") return "Passport Number";
    if (service === "National ID") return "ID Number";
    if (service === "Birth Certificate") return "Birth Certificate No";
    return "ID Number";
  };

  // Helper: get label for sex
  const getSexLabel = () => "Sex";

  // Helper: get label for phone
  const getPhoneLabel = () => "Phone Number";

  // Helper: get label for status
  const getStatusLabel = () => "Status";

  // Helper: get label for name
  const getFirstNameLabel = () => "First Name";
  const getSecondNameLabel = () => "Second Name";

  // Modal info card style
  const infoCardStyle = {
    background: "#f8f9fa",
    borderRadius: "12px",
    border: "1px solid #e3e6ea",
    padding: "24px 20px 16px 20px",
    marginBottom: "24px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
  };

  // For label alignment, use a fixed width and right align
  const infoLabelStyle = {
    color: "#495057",
    fontWeight: 500,
    fontSize: "1rem",
    minWidth: "140px",
    textAlign: "right",
    display: "inline-block",
    marginRight: "10px",
    verticalAlign: "middle",
  };

  const infoValueStyle = {
    color: "#212529",
    fontWeight: 400,
    fontSize: "1.05rem",
    wordBreak: "break-word",
    verticalAlign: "middle",
  };

  const infoRowStyle = {
    marginBottom: "10px",
    alignItems: "center",
    display: "flex",
    flexWrap: "wrap",
  };

  // Error message style for status
  const statusErrorStyle = {
    color: "#b02a37",
    background: "#f8d7da",
    border: "1px solid #f5c2c7",
    borderRadius: "6px",
    padding: "8px 12px",
    marginBottom: "12px",
    fontWeight: 500,
    fontSize: "1rem",
    display: "block",
  };

  return (
    <div className="container-fluid mt-4">
       <Header name={"logout"}/>
      {/* Navbar */}
      <ul className="nav nav-tabs mb-4 bg-secondary ">
        {Object.keys(SERVICE_APIS).map((service) => (
          <li className="nav-item " key={service}
            style={{width:'20%', marginLeft:'4%'}}

          >
            <button
              className={`nav-link  btn  py-4 text-dark ${activeService === service ? "active" : ""}`}
              onClick={() => setActiveService(service)}
              style={{ cursor: "pointer", width:'120%', fontSize:'17px', marginRight:'50%',alignItems:'center', margin:'0 auto' }}
            >
              {service}
            </button>
          </li>
        ))}
      </ul>

      {/* Table */}
      <div className="card">
        <div className="card-body">
          {loading ? (
            <div className="text-center">Loading...</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-success table-hover table-striped   align-middle">
                <thead className="table-dark">
                  <tr className="">
                    <th style={{ width: "60px" }}>#</th>
                    <th>First Name</th>
                    <th>Second Name</th>
                    <th>Status</th>
                    <th>Edit</th>
                    <th>Delete</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(paginatedData) && paginatedData.length > 0 ? (
                    paginatedData.map((user, idx) => (
                      <tr key={user.id}>
                        <td>
                          {(currentPage - 1) * itemsPerPage + idx + 1}
                        </td>
                        <td>{user.first_name}</td>
                        <td>{user.second_name}</td>
                        <td>{user.status === "Accepted" ? "Approved" : user.status}</td>
                        <td>
                          <button
                            className="btn btn-sm btn-success"
                            onClick={() => handleAddit(user)}
                          >
                            Addit
                          </button>
                        </td>
                        <td>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleDeleteClick(user.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center">
                        No records found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              {/* Pagination controls */}
              {totalPages > 1 && (
                <nav>
                  <ul className="pagination  justify-content-center">
                    <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                      <button
                        className="page-link bg-secondary text-light"
                        onClick={() => handlePageChange(currentPage - 1)}
                        tabIndex={-1}
                      >
                        Previous
                      </button>
                    </li>
                    {Array.from({ length: totalPages }, (_, i) => (
                      <li
                        key={i + 1}
                        className={`page-item  ${currentPage === i + 1 ? "active" : ""}`}
                      >
                        <button
                          className="page-link "
                          onClick={() => handlePageChange(i + 1)}
                        >
                          {i + 1}
                        </button>
                      </li>
                    ))}
                    <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                      <button
                        className="page-link bg-secondary text-light"
                        onClick={() => handlePageChange(currentPage + 1)}
                      >
                        Next
                      </button>
                    </li>
                  </ul>
                </nav>
              )}
              
            </div>
            
          )}
        </div>
        
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div
          className="modal show fade d-block"
          tabIndex="-1"
          style={{ background: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header bg-danger text-white">
                <h5 className="modal-title">Confirm Delete</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  aria-label="Close"
                  onClick={handleDeleteCancel}
                ></button>
              </div>
              <div className="modal-body">
                <p className="mb-0">
                  Are you sure you want to delete this record?
                </p>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleDeleteCancel}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleDeleteConfirm}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && modalUser && (
        <div
          className="modal show fade d-block"
          tabIndex="-1"
          style={{ background: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header ">
                <h5 className="modal-title">
                  Application Status for {modalUser.first_name} {modalUser.second_name}
                </h5>
                
                <button
                  type="button"
                  className="btn-close btn-outline-danger text-light"
                  aria-label="Close"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                {/* Status Navbar */}
                <ul className="nav nav-pills mb-3">
                  {statusStages.map((stage, idx) => (
                    <li className="nav-item" key={stage}>
                      <button
                        className={`nav-link btn-outline-secondary ${modalStatusNav === idx ? "active" : ""}`}
                        onClick={() => handleModalStatusNav(idx)}
                        style={{ cursor: "pointer"}}
                      >
                        {stage}
                      </button>
                    </li>
                  ))}
                </ul>
                {/* Customer Info Card */}
                <div style={infoCardStyle}>
                  <div className="row" style={{ alignItems: "center" }}>
                    {/* Row 1: Image (if not death/birth), Second Name, First Name */}
                    {shouldShowImage(activeService) && (
                      <div className="col-auto d-flex align-items-center justify-content-center" style={{ minWidth: 0 }}>
                        <img
                          src={getUserImage(modalUser)} alt="Customer"
                          style={{width: 140,height: 140,
                            objectFit: "cover",borderRadius: "12px",border: "2px solid #2a79c9ff",
                            background: "#3a3434ff",boxShadow: "0 2px 8px rgba(0,0,0,0.07)",
                            marginRight: "28px",
                          }}
                          onError={e => {
                            e.target.onerror = null;
                            e.target.src = "/images/no-image.png";
                          }}
                        />
                      </div>
                    )}
                    <div className={shouldShowImage(activeService) ? "col d-flex flex-column justify-content-center" : "col-12 d-flex flex-column justify-content-center"}>
                      {/* Row 1: Second Name, First Name */}
                      <div style={infoRowStyle}>
                        <div className="d-flex align-items-center" style={{ flex: 1 }}>
                          <span style={infoLabelStyle}>{getSecondNameLabel()}:</span>
                          <span style={infoValueStyle}>{modalUser.second_name}</span>
                        </div>
                        <div className="d-flex align-items-center" style={{ flex: 1 }}>
                          <span style={infoLabelStyle}>{getFirstNameLabel()}:</span>
                          <span style={infoValueStyle}>{modalUser.first_name}</span>
                        </div>
                      </div>
                      {/* Row 2: ID Number/SEX, Phone Number */}
                      <div style={infoRowStyle}>
                        {shouldShowIdNumber(activeService) && (
                          <div className="d-flex align-items-center" style={{ flex: 1 }}>
                            <span style={infoLabelStyle}>{getIdNumberLabel(activeService)}:</span>
                            <span style={infoValueStyle}>{getIdNumber(modalUser)}</span>
                          </div>
                        )}
                        {shouldShowSex(activeService) && (
                          <div className="d-flex align-items-center" style={{ flex: 1 }}>
                            <span style={infoLabelStyle}>{getSexLabel()}:</span>
                            <span style={infoValueStyle}>{getSex(modalUser)}</span>
                          </div>
                        )}
                        <div className="d-flex align-items-center" style={{ flex: 1 }}>
                          <span style={infoLabelStyle}>{getPhoneLabel()}:</span>
                          <span style={infoValueStyle}>{getPhoneNumber(modalUser)}</span>
                        </div>
                      </div>
                      {/* Row 3: Reference Number, Status */}
                      <div style={infoRowStyle}>
                        <div className="d-flex align-items-center" style={{ flex: 1 }}>
                          <span style={infoLabelStyle}>{getReferenceLabel(activeService)}:</span>
                          <span style={infoValueStyle}>{getReferenceNumber(modalUser)}</span>
                        </div>
                        <div className="d-flex align-items-center" style={{ flex: 1 }}>
                          <span style={infoLabelStyle}>{getStatusLabel()}:</span>
                          <span style={infoValueStyle}>{modalUser.status === "Accepted" ? "Approved" : modalUser.status}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                {/* End Customer Info Card */}
                <div className="mb-3">
                  <label className="form-label">Change Status</label>
                  <select
                    className="form-select"
                    value={modalStatus}
                    onChange={handleModalChange}
                  >
                    {getNavStatusChoices(statusStages[modalStatusNav]).map((choice, idx) => (
                      <option key={choice} value={choice}>
                        {choice}
                      </option>
                    ))}
                  </select>
                  {statusError && (
                    <div style={statusErrorStyle} role="alert">
                      {statusError}
                    </div>
                  )}
                </div>
              </div>
              <div className="modal-footer justify-content-between">
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => setShowModal(false)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="btn btn-success"
                  onClick={handleModalSubmit}
                >
                  Change
                </button>
              </div>
            </div>
          </div>
          
        </div>
      )}
      <Footer/>
    </div>
    
  );
}
export default ServiceTable;
