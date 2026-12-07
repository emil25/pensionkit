import React, { Suspense } from "react";
import ReactDOM from "react-dom/client";
import App from "./AppV2.jsx";
import ErrorBoundary from './ErrorBoundary.jsx';
import "./index.css";
import "./pro.css";
import "./booking-form.css";
import "./calendar-month.css";
import "./finance.css";
import "./onboarding.css";
import "./reference-upgrade.css";
import "./host-upgrade.css";
import "./design-system.css";
import "./landing-editorial.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary><Suspense fallback={<div className="loading-page">A munkaterület betöltése…</div>}><App /></Suspense></ErrorBoundary>
  </React.StrictMode>
);
