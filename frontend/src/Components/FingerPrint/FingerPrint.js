import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./FingerPrint.css";

export default function FingerPrint() {
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect to landing page after 3.5 seconds
    const timer = setTimeout(() => {
      navigate("/");
    }, 3500);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="container">
      <span className="text">AUTHENTICATING...</span>

      {/* Fingerprint SVG */}
      <svg
        className="fingerprint"
        xmlns="http://www.w3.org/2000/svg"
        width="140"
        height="140"
        viewBox="0 0 100 100"
      >
        <g fill="none" strokeWidth="2" strokeLinecap="round" className="fingerprint-lines">
          <path d="M25 58c-2-7-1-14 1-19s6-9 6-9" />
          <path d="M32 31c2-3 6-6 12-7s12 0 12 0" />
          <path d="M57 27c5 1 9 4 13 9s5 11 5 11" />
          <path d="M27 63c0 0 1-2 1-4s-2-8 0-13 4-9 4-9" />
          <path d="M36 34c0 0 9-7 19-3s12 15 12 15" />
          <path d="M68 50c1 2 1 5 1 7s-1 5-1 5" />
          <path d="M32 66c0 0 2-4 2-7s-2-10 0-15 6-8 6-8" />
          <path d="M46 34c0 0 12-2 17 10s1 24 1 24" />
          <path d="M49 74c0 0 3-8 3-16s0-12-5-12-4 5-4 5" />
          <path d="M42 72c0 0 2-5 3-9s0-10 0-10" />
          <path d="M45 74c0 0 2-4 2-7s0-7 0-7" />
          <path d="M49 56c0 0 0-2 0-3s-1-3-1-3" />
        </g>
      </svg>

      {/* Tick Mark */}
      <svg
        className="ok"
        xmlns="http://www.w3.org/2000/svg"
        width="100"
        height="100"
        viewBox="0 0 100 100"
      >
        <path d="M34.912 50.75l10.89 10.125L67 36.75" fill="none" stroke="#fff" strokeWidth="6" />
      </svg>
    </div>
  );
}
