import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import PerfumeDetail from './pages/PerfumeDetail';
import AddPerfume from './pages/AddPerfume';
import AdminDashboard from './pages/AdminDashboard';
import EditPerfume from './pages/EditPerfume';
import Login from './pages/Login';
import Register from './pages/Register';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import AdminBrand from './pages/AdminBrand'; 

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/perfumes/:id" element={<PerfumeDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly={true}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/add"
          element={
            <ProtectedRoute adminOnly={true}>
              <AddPerfume />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/edit/:id"
          element={
            <ProtectedRoute adminOnly={true}>
              <EditPerfume />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/brands"
          element={
            <ProtectedRoute adminOnly={true}>
              <AdminBrand />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
