/**
 * This file contains the main entry point of the React application.
 * It imports necessary dependencies and sets up the routing and context providers.
 */

import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext.tsx";
import { NavigationProvider } from "./contexts/NavigationContext.tsx";
import App from "./App.tsx";
import Login from "./Login.tsx";
import Admin from "./Admin.tsx";
import ProtectedRoute from "./components/ProtectedRoute.tsx";
import "./CSS/index.css";
import "./CSS/login.css";
import "./CSS/admin.css";
import { SensorDataProvider } from "./contexts/SensorContext.tsx";

// Expand the DataView interface to include a getString method
declare global {
  interface DataView {
    getString(offset: number, length: number): string;
    setString(offset: number, text: string): void;
  }
}

DataView.prototype.getString = function(offset: number, length: number) {
  const end = typeof length == 'number' ? offset + length : this.byteLength;
  let text = "";
  let val = -1;
  while (offset < this.byteLength && offset < end){
      val = this.getUint8(offset++);
      if (val == 0) break;
      text += String.fromCharCode(val);
  }
  return text;
};

DataView.prototype.setString = function(offset: number, text: string) {
  const length = Math.min(text.length, this.byteLength - offset);
  for (let i = 0; i < length; i++) {
    this.setUint8(offset + i, text.charCodeAt(i));
  }
}

const appRoot = document.getElementById("app-root");
if (appRoot) {
  const root = ReactDOM.createRoot(appRoot);
  root.render(
    <React.StrictMode>
      <Router>
        <AuthProvider>
          <NavigationProvider>
            <SensorDataProvider>
              <Routes>
                <Route path="/" element={<App />} />
                <Route path="/login" element={<Login />} />
                <Route path="/admin" element={
                  <ProtectedRoute>
                    <Admin />
                  </ProtectedRoute>
                } />
              </Routes>
            </SensorDataProvider>
          </NavigationProvider>
        </AuthProvider>
      </Router>
    </React.StrictMode>
  );
}
