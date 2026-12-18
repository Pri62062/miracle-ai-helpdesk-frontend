
import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';

import authService from '../services/authService';

function ProtectedRoute() {

    const [authenticated, setAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {

        const checkAuthentication = async () => {

            try {
                await authService.me();

                setAuthenticated(true);

            } catch {

                setAuthenticated(false);

            } finally {

                setLoading(false);

            }
        };

        checkAuthentication();

    }, []);

    // Check authentication first
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-950">
                <div className="text-center">
                    <div className="w-10 h-10 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>

                    <p className="text-slate-300">
                        Checking authentication...
                    </p>
                </div>
            </div>
        );
    }

    // Redirect unauthenticated users to login
    if (!authenticated) {
        return <Navigate to="/login" replace />;
    }

    // Allow authenticated users
    return <Outlet />;
}

export default ProtectedRoute;