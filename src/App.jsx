import { Routes, Route, Navigate } from 'react-router';
import preciousRoutes from './pages/auth/routes.js';
import assessmentRoutes from './pages/assessment/routes.js';
import courseRoutes from './pages/courses/routes.js';

const allRoutes = [...preciousRoutes, ...assessmentRoutes, ...courseRoutes];

export default function App() {
  return (
    <Routes>
      {allRoutes.map((route) => (
        <Route key={route.path} path={route.path} element={<route.Page />} />
      ))}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}