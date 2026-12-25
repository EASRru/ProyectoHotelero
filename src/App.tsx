import { Route, Routes } from 'react-router-dom'
import { SiteLayout } from './components/layout/SiteLayout.tsx'
import { AdminLayout } from './components/layout/AdminLayout.tsx'
import { ProtectedRoute } from './components/layout/ProtectedRoute.tsx'
import { HomePage } from './pages/HomePage.tsx'
import { DestinationsPage } from './pages/DestinationsPage.tsx'
import { DestinationDetailPage } from './pages/DestinationDetailPage.tsx'
import { AboutPage } from './pages/AboutPage.tsx'
import { LoginPage } from './pages/LoginPage.tsx'
import { RegisterPage } from './pages/RegisterPage.tsx'
import { MyBookingsPage } from './pages/MyBookingsPage.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage.tsx'
import { AdminDestinationsPage } from './pages/admin/AdminDestinationsPage.tsx'
import { AdminDestinationFormPage } from './pages/admin/AdminDestinationFormPage.tsx'
import { AdminBookingsPage } from './pages/admin/AdminBookingsPage.tsx'
import { AdminUsersPage } from './pages/admin/AdminUsersPage.tsx'

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />
        <Route path="destinos" element={<DestinationsPage />} />
        <Route path="destinos/:slug" element={<DestinationDetailPage />} />
        <Route path="nosotros" element={<AboutPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="registro" element={<RegisterPage />} />
        <Route
          path="mis-reservas"
          element={
            <ProtectedRoute>
              <MyBookingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboardPage />} />
          <Route path="destinos" element={<AdminDestinationsPage />} />
          <Route path="destinos/nuevo" element={<AdminDestinationFormPage />} />
          <Route path="destinos/:id/editar" element={<AdminDestinationFormPage />} />
          <Route path="reservas" element={<AdminBookingsPage />} />
          <Route path="usuarios" element={<AdminUsersPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
