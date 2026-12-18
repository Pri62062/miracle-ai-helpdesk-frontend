
import { Routes, Route, Navigate } from 'react-router-dom';

import LoginPage from './pages/Login.jsx';
import RegisterPage from './pages/Register.jsx';
import ChatPage from './pages/ChatPage.jsx';

import ProtectedRoute from './components/ProtectedRoute.jsx';

function App() {

    return (
        <Routes>

            {/* Default route */}
            <Route
                path="/"
                element={<Navigate to="/chat" replace />}
            />

            {/* Public routes */}
            <Route
                path="/login"
                element={<LoginPage />}
            />

            <Route
                path="/register"
                element={<RegisterPage />}
            />

            {/* Protected routes */}
            <Route element={<ProtectedRoute />}>

                <Route
                    path="/chat"
                    element={<ChatPage />}
                />

            </Route>

            {/* Unknown routes */}
            <Route
                path="*"
                element={<Navigate to="/login" replace />}
            />

        </Routes>
    );
}

export default App;
