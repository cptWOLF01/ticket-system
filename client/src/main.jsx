
import React from "react";

// Import React's DOM rendering function.
import ReactDOM from "react-dom/client";

// Import the main App component containing our routes.
import App from "./App.jsx";

// Import our authentication provider.
import { AuthProvider } from "./context/AuthContext.jsx";

// Import global CSS.
import "./index.css";

// Find the HTML element with id="root" and render our React application inside it.
ReactDOM.createRoot(document.getElementById("root")).render(

  // React.StrictMode helps identify potential problems during development.
  <React.StrictMode>

    {/* Wrap the entire application so every component can access authentication data. */}
    <AuthProvider>

      {/* Render the main application and its routes. */}
      <App />

    </AuthProvider>

  </React.StrictMode>
);
