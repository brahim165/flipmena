
import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useNavigate, Outlet } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Button } from './UI';
import { ChevronDownIcon, SearchIcon, BellIcon } from './Icons';
import * as api from '../services/api';
import type { Page, WebsiteSettings } from '../types';

const Navbar = ({ settings }: { settings: WebsiteSettings | null }) => {
    const { 
        isAuthenticated, 
        user, 
        logout, 
        searchTerm, 
        setSearchTerm,
        notifications,
        unreadCount,
        markNotificationRead,
        markAllNotificationsRead,
    } = useAppContext();

    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [notificationMenuOpen, setNotificationMenuOpen] = useState(false);
    const navigate = useNavigate();
    const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm);

    const userMenuRef = useRef<HTMLDivElement>(null);
    const notificationMenuRef = useRef<HTMLDivElement>(null);

    // Debounce effect for search
    useEffect(() => {
        const handler = setTimeout(() => {
            if (localSearchTerm && window.location.hash !== '#/listings') {
                navigate('/listings');
            }
            setSearchTerm(localSearchTerm);
        }, 500);
        return () => clearTimeout(handler);
    }, [localSearchTerm, setSearchTerm, navigate]);
    
    // Sync local search state if global term changes
    useEffect(() => {
        if (searchTerm !== localSearchTerm) {
            setLocalSearchTerm(searchTerm);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [searchTerm]);

    // Close menus on outside click
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
                setUserMenuOpen(false);
            }
            if (notificationMenuRef.current && !notificationMenuRef.current.contains(event.target as Node)) {
                setNotificationMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);


    const handleLogout = () => {
        logout();
        navigate('/');
    }

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSearchTerm(localSearchTerm); 
        if(window.location.hash !== '#/listings') {
            navigate('/listings');
        }
    };

    const handleNotificationClick = (notificationId: string, link: string) => {
        markNotificationRead(notificationId);
        setNotificationMenuOpen(false);
        navigate(link);
    };

    const handleMarkAllRead = () => {
        markAllNotificationsRead();
    };

    const timeSince = (date: string) => {
        const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
        let interval = seconds / 31536000;
        if (interval > 1) return `منذ ${Math.floor(interval)} سنة`;
        interval = seconds / 2592000;
        if (interval > 1) return `منذ ${Math.floor(interval)} شهر`;
        interval = seconds / 86400;
        if (interval > 1) return `منذ ${Math.floor(interval)} يوم`;
        interval = seconds / 3600;
        if (interval > 1) return `منذ ${Math.floor(interval)} ساعة`;
        interval = seconds / 60;
        if (interval > 1) return `منذ ${Math.floor(interval)} دقيقة`;
        return 'الآن';
    };

    return (
        <nav style={{ backgroundColor: settings?.appearance.headerBgColor }} className="bg-white shadow-md sticky top-0 z-50">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-20">
                    <div className="flex items-center">
                        <Link to="/" className="text-2xl font-extrabold text-gray-900">
                           {settings?.appearance.logoUrl ? (
                             <img src={settings.appearance.logoUrl} alt={settings.siteName} className="h-10 max-w-xs" />
                           ) : (
                             settings?.siteName.split('-')[0].trim() || 'Flip Mena'
                           )}
                        </Link>
                        <div className="hidden md:block">
                            <div className="ms-10 flex items-baseline space-x-4 rtl:space-x-reverse">
                                {settings?.appearance.menuItems.map(item => (
                                    <NavLink 
                                        key={item.id} 
                                        to={item.link} 
                                        className={({isActive}) => isActive ? `text-[var(--primary-color)] font-bold px-3 py-2` : 'text-gray-700 hover:text-[var(--primary-color)] px-3 py-2'}
                                    >
                                        {item.label}
                                    </NavLink>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className="hidden md:flex items-center">
                        <form onSubmit={handleSearchSubmit} className="me-4">
                            <div className="relative">
                                <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3">
                                    <SearchIcon className="h-5 w-5 text-gray-400" />
                                </div>
                                <input
                                    type="search"
                                    className="block w-full lg:w-64 p-2 ps-10 pe-4 text-sm text-gray-900 border border-gray-300 rounded-lg bg-gray-50 focus:ring-[var(--primary-color)] focus:border-[var(--primary-color)]"
                                    placeholder='ابحث عن موقع...'
                                    value={localSearchTerm}
                                    onChange={(e) => setLocalSearchTerm(e.target.value)}
                                />
                            </div>
                        </form>

                        <div className="ms-4 flex items-center md:ms-6">
                            {isAuthenticated && user ? (
                                <div className="flex items-center gap-4">
                                    <Button onClick={() => navigate('/add-listing')} size="sm" className="hidden md:block">بيع موقعك الآن</Button>
                                    {/* Notifications Bell */}
                                    <div ref={notificationMenuRef} className="relative">
                                        <button onClick={() => setNotificationMenuOpen(!notificationMenuOpen)} className="p-1 rounded-full text-gray-600 hover:text-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--primary-color)]">
                                            <BellIcon className="h-6 w-6" />
                                            {unreadCount > 0 && (
                                                <span className="absolute -top-1 -end-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-xs text-white">
                                                    {unreadCount}
                                                </span>
                                            )}
                                        </button>
                                        {notificationMenuOpen && (
                                            <div className="origin-top-left absolute end-0 mt-2 w-80 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none">
                                                <div className="p-2 border-b flex justify-between items-center">
                                                    <h3 className="font-bold text-sm">الإشعارات</h3>
                                                    {unreadCount > 0 && <button onClick={handleMarkAllRead} className="text-xs text-[var(--primary-color)] hover:underline">تحديد الكل كمقروء</button>}
                                                </div>
                                                <div className="py-1 max-h-80 overflow-y-auto">
                                                    {notifications.length > 0 ? notifications.slice(0, 5).map(notif => (
                                                        <div key={notif.id} onClick={() => handleNotificationClick(notif.id, notif.link)} className="flex items-start gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer">
                                                            {!notif.isRead && <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 flex-shrink-0"></div>}
                                                            <div className={notif.isRead ? 'ms-5' : ''}>
                                                                <p className="line-clamp-2">{notif.text}</p>
                                                                <p className="text-xs text-gray-400 mt-1">{timeSince(notif.createdAt)}</p>
                                                            </div>
                                                        </div>
                                                    )) : <p className="text-center text-sm text-gray-500 py-4">لا توجد إشعارات.</p>}
                                                </div>
                                                <div className="border-t p-2 text-center">
                                                    <Link to="/notifications" onClick={() => setNotificationMenuOpen(false)} className="text-sm font-semibold text-[var(--primary-color)] hover:underline">عرض كل الإشعارات</Link>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                    {/* User Menu */}
                                    <div ref={userMenuRef} className="relative">
                                        <button onClick={() => setUserMenuOpen(!userMenuOpen)} className="max-w-xs bg-gray-800 rounded-full flex items-center text-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-white">
                                            <img className="h-10 w-10 rounded-full" src={user.avatar} alt={user.name} />
                                        </button>
                                        {userMenuOpen && (
                                            <div className="origin-top-left absolute end-0 mt-2 w-48 rounded-md shadow-lg py-1 bg-white ring-1 ring-black ring-opacity-5 focus:outline-none">
                                                <Link to="/dashboard" onClick={() => setUserMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">لوحة التحكم</Link>
                                                {user.role === 'admin' && (
                                                    <Link to="/admin" onClick={() => setUserMenuOpen(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">لوحة تحكم الأدمن</Link>
                                                )}
                                                <button onClick={handleLogout} className="w-full text-start block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">تسجيل الخروج</button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <Link to="/auth" className="text-gray-700 hover:text-[var(--primary-color)] px-3 py-2">تسجيل الدخول</Link>
                                    <Button onClick={() => navigate('/add-listing')}>بيع موقعك الآن</Button>
                                </div>
                            )}
                        </div>
                    </div>
                     <div className="-me-2 flex md:hidden">
                         {/* Mobile menu button */}
                     </div>
                </div>
            </div>
        </nav>
    );
};


const Footer = ({ settings }: { settings: WebsiteSettings | null }) => {
    const [pages, setPages] = useState<Page[]>([]);

    useEffect(() => {
        const fetchPages = async () => {
            try {
                const pagesData = await api.apiGetPages();
                setPages(pagesData);
            } catch (error) {
                console.error("Could not fetch pages for footer", error);
            }
        };
        fetchPages();
    }, []);

    return (
        <footer style={{ backgroundColor: settings?.appearance.footerBgColor }} className="bg-brand-blue-950 text-slate-200">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div>
                        <h3 className="text-xl font-bold mb-4">{settings?.siteName.split('-')[0].trim() || 'Flip Mena'}</h3>
                        <p className="text-gray-300">منصتك العربية لبيع وشراء المواقع الجاهزة بأمان وسهولة.</p>
                    </div>
                    <div>
                        <h4 className="font-bold mb-4">روابط سريعة</h4>
                        <ul>
                            <li className="mb-2"><Link to="/listings" className="hover:text-white transition-colors">استعراض المواقع</Link></li>
                            <li className="mb-2"><Link to="/add-listing" className="hover:text-white transition-colors">بيع موقعك الآن</Link></li>
                            <li className="mb-2"><Link to="/blog" className="hover:text-white transition-colors">المدونة</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold mb-4">قانوني</h4>
                        <ul>
                           {pages.map(page => (
                                <li key={page.id} className="mb-2">
                                    <Link to={`/p/${page.slug}`} className="hover:text-white transition-colors">
                                        {page.title}
                                    </Link>
                                </li>
                            ))}
                            <li className="mb-2"><Link to="/contact" className="hover:text-white transition-colors">تواصل معنا</Link></li>
                        </ul>
                    </div>
                </div>
                <div className="mt-8 border-t border-white/10 pt-6 text-center text-gray-400">
                    <p>&copy; {new Date().getFullYear()} {settings?.siteName}. جميع الحقوق محفوظة.</p>
                </div>
            </div>
        </footer>
    );
};


export const MainLayout = ({ settings }: { settings: WebsiteSettings | null }) => (
    <div className="bg-gray-50 min-h-screen flex flex-col">
        <Navbar settings={settings} />
        <main className="flex-grow">
            <Outlet />
        </main>
        <Footer settings={settings} />
    </div>
);
