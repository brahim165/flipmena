import React from 'react';
import { NavLink, Outlet, Link, Navigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { 
    ChartBarSquareIcon, 
    UsersIcon, 
    DocumentTextIcon, 
    ArrowRightOnRectangleIcon,
    Cog6ToothIcon,
    DocumentDuplicateIcon,
    EnvelopeIcon
} from './Icons';

const AdminLayout = () => {
    const { isAuthenticated, user, isLoading, logout } = useAppContext();

    if (isLoading) {
        return <div className="flex justify-center items-center h-screen">جاري التحميل...</div>;
    }

    // If not logged in, redirect to Admin Login
    if (!isAuthenticated) {
        return <Navigate to="/admin/login" replace />;
    }

    // If logged in but not an admin, redirect to Home
    if (user?.role !== 'admin') {
        return <Navigate to="/" replace />;
    }

    const navLinks = [
        { to: "/admin", label: "لوحة التحكم", icon: <ChartBarSquareIcon className="w-6 h-6" /> },
        { to: "/admin/listings", label: "إدارة المواقع", icon: <DocumentTextIcon className="w-6 h-6" /> },
        { to: "/admin/users", label: "إدارة المستخدمين", icon: <UsersIcon className="w-6 h-6" /> },
        { to: "/admin/inbox", label: "صندوق الوارد", icon: <EnvelopeIcon className="w-6 h-6" /> },
        { to: "/admin/blog", label: "إدارة المدونة", icon: <DocumentTextIcon className="w-6 h-6" /> },
        { to: "/admin/pages", label: "إدارة الصفحات", icon: <DocumentDuplicateIcon className="w-6 h-6" /> },
        { to: "/admin/settings", label: "إعدادات الموقع", icon: <Cog6ToothIcon className="w-6 h-6" /> },
    ];

    return (
        <div className="flex h-screen bg-gray-100">
            {/* Sidebar */}
            <aside className="w-64 flex-shrink-0 bg-slate-900 text-white flex flex-col">
                <div className="h-20 flex items-center justify-center text-2xl font-bold border-b border-slate-700">
                    <Link to="/admin">لوحة التحكم</Link>
                </div>
                <nav className="flex-grow px-4 py-6 space-y-2">
                    {navLinks.map(link => (
                        <NavLink
                            key={link.to}
                            to={link.to}
                            end={link.to === "/admin"}
                            className={({ isActive }) => 
                                `flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                                    isActive 
                                        ? 'bg-slate-700 text-white' 
                                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                                }`
                            }
                        >
                            {link.icon}
                            <span>{link.label}</span>
                        </NavLink>
                    ))}
                </nav>
                <div className="p-4 border-t border-slate-700">
                     <Link to="/" className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white">
                        <ArrowRightOnRectangleIcon className="w-6 h-6 transform scale-x-[-1]" />
                        <span>العودة للموقع</span>
                    </Link>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="h-20 bg-white shadow-md flex items-center justify-between px-8">
                    <h1 className="text-xl font-semibold text-gray-800">مرحباً, {user?.name}</h1>
                    <button onClick={logout} className="text-gray-600 hover:text-blue-600">
                        تسجيل الخروج
                    </button>
                </header>
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;