import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Welcome } from '../pages/Welcome/Welcome';
import { Login } from '../pages/Login/Login';
import { Proveedores } from '../pages/Proveedores/Proveedores';
import { AppLayout } from '../components/AppLayout/AppLayout';
import { ProtectedRoute } from './ProtectedRoute';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/login" element={<Login />} />
        <Route element={<AppLayout />}>
          <Route
            path="/proveedores"
            element={
              <ProtectedRoute>
                <Proveedores />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
