import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { AdminAuthProvider } from './contexts/AdminAuthContext'
import { ToastProvider } from './components/Toast'
import Home from './pages/Home'
import PetDetail from './pages/PetDetail'
import AdoptionApplication from './pages/AdoptionApplication'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import About from './pages/About'
import Messages from './pages/Messages'
import Favorites from './pages/Favorites'
import MyApplications from './pages/MyApplications'
import PetArchive from './pages/PetArchive'
import Verify from './pages/Verify'
import Guide from './pages/Guide'
import Settings from './pages/Settings'
import NotFound from './pages/NotFound'
import AdminLogin from './pages/admin/AdminLogin'
import AdminLayout from './pages/admin/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import AdminPets from './pages/admin/AdminPets'
import AdminApplications from './pages/admin/AdminApplications'
import AdminUsers from './pages/admin/AdminUsers'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/pet/:id" element={<PetDetail />} />
          <Route path="/adopt/:id" element={<AdoptionApplication />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/about" element={<About />} />
          <Route path="/messages" element={<Messages />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/profile/applications" element={<MyApplications />} />
          <Route path="/profile/pets" element={<PetArchive />} />
          <Route path="/verify" element={<Verify />} />
          <Route path="/guide" element={<Guide />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/admin/login" element={
            <AdminAuthProvider>
              <AdminLogin />
            </AdminAuthProvider>
          } />
          <Route path="/admin" element={
            <AdminAuthProvider>
              <ToastProvider>
                <AdminLayout />
              </ToastProvider>
            </AdminAuthProvider>
          }>
            <Route index element={<AdminDashboard />} />
            <Route path="pets" element={<AdminPets />} />
            <Route path="applications" element={<AdminApplications />} />
            <Route path="users" element={<AdminUsers />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
