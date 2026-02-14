import React, { useEffect, useState } from "react";
import API from "../api";
import "./Leads.css";
import Toast from "../Toast";

export default function Leads() {
  const [leads, setLeads] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);

  const [deleteId, setDeleteId] = useState(null);
  const [toast, setToast] = useState(null);

  const rowsPerPage = 5;

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      const res = await API.get("/contact/");
      const completed = res.data.filter((r) => r.status === "Completed");
      setLeads(completed);
    } catch (err) {
      console.error("Error fetching leads:", err);
    }
  };

  // EXPORT CSV
const exportCSV = () => {
  const header = "Name,Phone,Message,Resolved At\n";

  const rows = leads
    .map(
      (l) =>
        `${l.name},${l.phone},${l.message.replace(/,/g, " ")},${new Date(
          l.created_at
        ).toLocaleString()}`
    )
    .join("\n");

  const blob = new Blob([header + rows], { type: "text/csv" });

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");

  a.href = url;
  a.download = "Resolved_Leads.csv";
  a.click();
};

// EXPORT EXCEL
const exportExcel = () => {
  const header = "Name,Phone,Message,Resolved At\n";

  const rows = leads
    .map(
      (l) =>
        `${l.name},${l.phone},${l.message.replace(/,/g, " ")},${new Date(
          l.created_at
        ).toLocaleString()}`
    )
    .join("\n");

  const blob = new Blob([header + rows], { type: "application/vnd.ms-excel" });

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");

  a.href = url;
  a.download = "Resolved_Leads.xls";
  a.click();
};


  // SHOW TOAST
  const showToast = (text, type = "success") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 2500);
  };

  // OPEN DELETE MODAL
  const openDeleteConfirm = (id) => {
    setDeleteId(id);
  };

  // CONFIRM DELETE
  const confirmDelete = async () => {
    try {
      await API.delete(`/contact/${deleteId}/`);
      setLeads((prev) => prev.filter((l) => l.id !== deleteId));

      showToast("🗑 Lead deleted successfully!", "success");
    } catch (err) {
      console.error("Delete error:", err);
      showToast("❌ Could not delete lead", "error");
    }

    setDeleteId(null);
  };

  // CANCEL DELETE
  const cancelDelete = () => {
    setDeleteId(null);
  };

  // PAGINATION
  const lastIndex = currentPage * rowsPerPage;
  const firstIndex = lastIndex - rowsPerPage;
  const currentRows = leads.slice(firstIndex, lastIndex);
  const totalPages = Math.ceil(leads.length / rowsPerPage);

  return (
    <div className="leads-page">
      {toast && <Toast text={toast.text} type={toast.type} />}

      {/* DELETE MODAL */}
      {deleteId && (
        <div className="delete-modal-backdrop">
          <div className="delete-modal">
            <h2>⚠ Confirm Delete</h2>
            <p>This lead will be permanently removed.</p>

            <div className="delete-modal-actions">
              <button className="cancel-btn" onClick={cancelDelete}>
                Cancel
              </button>
              <button className="confirm-delete-btn" onClick={confirmDelete}>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="lead-header-section">
        <h1>📁 Resolved Leads</h1>

        <div className="export-buttons">
          <button className="export-btn" onClick={exportCSV}>⬇ CSV</button>
          <button className="export-btn" onClick={exportExcel}>⬇ Excel</button>
        </div>
      </div>

      <table className="leads-table">
        <thead>
          <tr>
            <th>NAME</th>
            <th>PHONE</th>
            <th>MESSAGE</th>
            <th>RESOLVED AT</th>
            <th>ACTION</th>
          </tr>
        </thead>

        <tbody>
          {currentRows.map((l) => (
            <tr key={l.id}>
              <td>{l.name}</td>
              <td>{l.phone}</td>
              <td>{l.message}</td>
              <td>{new Date(l.created_at).toLocaleString()}</td>

              <td className="action-buttons">
                <a href={`tel:${l.phone}`} className="call-btn">📞 Call</a>

                <button
                  className="delete-btn"
                  onClick={() => openDeleteConfirm(l.id)}
                >
                  🗑 Delete
                </button>
              </td>
            </tr>
          ))}

          {leads.length === 0 && (
            <tr>
              <td colSpan="5" style={{ textAlign: "center", padding: "2rem", color: "#aaa" }}>
                No resolved leads yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className="pagination">
          <button
            className="page-btn"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
          >
            ⬅ Prev
          </button>

          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              className={`page-num ${i + 1 === currentPage ? "active" : ""}`}
              onClick={() => setCurrentPage(i + 1)}
            >
              {i + 1}
            </button>
          ))}

          <button
            className="page-btn"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
          >
            Next ➡
          </button>
        </div>
      )}
    </div>
  );
}
