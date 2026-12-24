import { Routes, Route, Navigate } from 'react-router';
import ProtectedRoute from './components/auth/ProtectedRoute.jsx';
import preciousRoutes from './pages/auth/routes.js';
import assessmentRoutes from './pages/assessment/routes.js';
import courseRoutes from './pages/courses/routes.js';

// All three lists joined into one.
const allRoutes = [...preciousRoutes, ...assessmentRoutes, ...courseRoutes];

// Addresses that need login.
const PROTECTED = ['/home', '/account', '/start', '/assessment', '/choose', '/result'];

// Turns one list entry into a route.
function toRoute(route) {
  return <Route key={route.path} path={route.path} element={<route.Page />} />;
}

export default function App() {
  return (
    <Routes>
      {/* Open to everyone */}
      {allRoutes.filter((r) => !PROTECTED.includes(r.path)).map(toRoute)}

      {/* Only for logged in students: the guard wraps these */}
      <Route element={<ProtectedRoute />}>
        {allRoutes.filter((r) => PROTECTED.includes(r.path)).map(toRoute)}
      </Route>

      {/* Unknown addresses go to Welcome */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}