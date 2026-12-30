import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ allowedRoles = null, children }) {
  const { isAuthenticated, loading, activeRole, memberships } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="zp-card" style={{ margin: '2rem auto', maxWidth: 480, textAlign: 'center' }}>
        Loading ZameenPay workspace...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && allowedRoles.length > 0) {
    if (memberships.length > 0 && !allowedRoles.includes(activeRole)) {
      return <Navigate to="/unauthorized" replace />;
    }
    if (memberships.length === 0) {
      return <Navigate to="/no-society" replace />;
    }
  }

  return children;
}
