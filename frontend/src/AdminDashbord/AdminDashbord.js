import React, { useEffect, useState } from "react";
import API from "../api";
import "./AdminDashbord.css";

export default function AdminDashboard() {
  const [requests, setRequests] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);

  const rowsPerPage = 5; // Show only 5 per page

  useEffect(() => {
    fetchPendingRequests();
  }, []);

  const fetchPendingRequests = async () => {
    try {
      const res = await API.get("/contact/");
      const pending = res.data.filter((req) => req.status === "Pending");

      setRequests(pending);
    } catch (error) {
      console.error("Error fetching requests:", error);
      alert("Failed to load inquiries");
    }
  };

  const handleStatusChange = async (id) => {
    try {
      await API.patch(`/contact/${id}/`, { status: "Completed" });

      // Remove instantly from UI
      setRequests((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Could not mark resolved — try again.");
    }
  };

  // PAGINATION CALC
  const lastIndex = currentPage * rowsPerPage;
  const firstIndex = lastIndex - rowsPerPage;
  const currentRows = requests.slice(firstIndex, lastIndex);

  const totalPages = Math.ceil(requests.length / rowsPerPage);

  return (
    <div className="admin-dashboard">
      <h1>📞 Customer Inquiries</h1>

      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Phone</th>
            <th>Message</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          {currentRows.map((req) => (
            <tr key={req.id}>
              <td>{req.name}</td>
              <td>{req.phone}</td>
              <td>{req.message}</td>

              <td>
                <span className="status pending">Pending</span>
              </td>

              <td>
                <button
                  className="resolve-btn"
                  onClick={() => handleStatusChange(req.id)}
                >
                  ✅ Mark Resolved
                </button>
              </td>
            </tr>
          ))}

          {requests.length === 0 && (
            <tr>
              <td colSpan="5" style={{ textAlign: "center", color: "#aaa" }}>
                🎉 No pending inquiries!
              </td>
            </tr>
          )}
        </tbody>
      </table>

      {/* PAGINATION UI */}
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
              className={`page-num ${currentPage === i + 1 ? "active" : ""}`}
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
