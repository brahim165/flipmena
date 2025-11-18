
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';

const ProtectedRoute = () => {
    const { isAuthenticated, isLoading } = useAppContext();

    if (isLoading) {
        return <div className="flex justify-center items-center h-screen">جاري التحميل...</div>;
    }

    if (!isAuthenticated) {
        return <Navigate to="/auth" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;
