import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "./App.css";
import Navbar from "./component/nav";
import FormPage from "./pages/formpage";
import EditStatus from "./pages/editstate";

function App() {
  return (
    <div className="App">
      <Router>
        <Routes>
          <Route path="/" element={<Navbar />} />
          <Route path="/form" element={<FormPage />} />
          <Route path="/edit-status" element={<EditStatus />} />
        </Routes>
      </Router>
    </div>
  );
}

export default App;
