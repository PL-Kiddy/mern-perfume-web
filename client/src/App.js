import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/user/Navbar';
import Footer from './components/user/Footer';
import Home from './pages/user/Home';
import Login from './pages/user/Login';
import Register from './pages/user/Register';
import ForgotPassword from './pages/user/ForgotPassword';
import PerfumeDetail from './pages/user/PerfumeDetail';
import AddPerfume from './pages/admin/AddPerfume';
import EditPerfume from './pages/admin/EditPerfume';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminBrand from './pages/admin/AdminBrand';
import AdminMembers from './pages/admin/AdminMembers';
import Profile from './pages/user/Profile';
import ProductList from './pages/user/ProductList';
import Brands from './pages/user/Brands';
import ProtectedRoute from './components/shared/ProtectedRoute';

function AppRoutes() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="App" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {!isAdminRoute && <Navbar />}
      <div className={isAdminRoute ? '' : 'container mt-4'} style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<ProductList />} />
          <Route path="/brands" element={<Brands />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/perfume/:id" element={<PerfumeDetail />} />
          <Route
            path="/admin/perfume/add"
            element={
              <ProtectedRoute adminOnly={true}>
                <AddPerfume />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/perfume/edit/:id"
            element={
              <ProtectedRoute adminOnly={true}>
                <EditPerfume />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute adminOnly={true}>
                <AdminDashboard />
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
          <Route
            path="/admin/members"
            element={
              <ProtectedRoute adminOnly={true}>
                <AdminMembers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute adminOnly={false}>
                <Profile />
              </ProtectedRoute>
            }
          />
        </Routes>
      </div>
      {!isAdminRoute && <Footer />}
    </div>
  );
}

function App() {
  return (
    <Router>
      <>
        <AppRoutes />
      </>
    </Router>
  );
}

export default App;
