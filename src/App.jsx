import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import ServicesPage from './pages/ServicesPage';
import PortfoliosPage from './pages/PortfoliosPage';
import OrdersPage from './pages/OrdersPage';
import MilestonesPage from './pages/MilestonesPage';
import ReviewsPage from './pages/ReviewsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ClientDashboardPage from './pages/ClientDashboardPage';
import ProviderDashboardPage from './pages/ProviderDashboardPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="jasa" element={<ServicesPage />} />
        <Route path="portofolio" element={<PortfoliosPage />} />
        <Route
          path="pesanan"
          element={(
            <ProtectedRoute roles={['klien', 'penyedia']}>
              <OrdersPage />
            </ProtectedRoute>
          )}
        />
        <Route
          path="milestone"
          element={(
            <ProtectedRoute roles={['klien', 'penyedia']}>
              <MilestonesPage />
            </ProtectedRoute>
          )}
        />
        <Route
          path="ulasan"
          element={(
            <ProtectedRoute roles={['klien']}>
              <ReviewsPage />
            </ProtectedRoute>
          )}
        />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route
          path="klien"
          element={(
            <ProtectedRoute roles={['klien']}>
              <ClientDashboardPage />
            </ProtectedRoute>
          )}
        />
        <Route
          path="penyedia"
          element={(
            <ProtectedRoute roles={['penyedia']}>
              <ProviderDashboardPage />
            </ProtectedRoute>
          )}
        />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
