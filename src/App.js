import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./styles/App.css";
import { ThemeProvider } from "./contexts/ThemeContext";
import { UserProvider } from "./contexts/UserContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import About from "./pages/About";
import Projects from "./pages/project";
import Impact from "./pages/impacts";
import Contact from "./pages/Contact";

import Donation from "./pages/Donation";
import AdminDashboard from "./pages/AdminDashboard";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <UserProvider>
      <ThemeProvider>
        <BrowserRouter>
          <div className="App">
            {/* Navigation Bar */}
            <Navbar />

            {/* Main Content */}
            <main className="App-main">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/about" element={<About />} />
                <Route path="/projects" element={<Projects />} />
                <Route path="/impact" element={<Impact />} />
                <Route path="/contact" element={<Contact />} />

                <Route path="/donate" element={<Donation />} />
                <Route path="/admin-dashboard" element={<AdminDashboard />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>

            {/* Footer */}
            <Footer />
          </div>
        </BrowserRouter>
      </ThemeProvider>
    </UserProvider>
  );
}

export default App;
