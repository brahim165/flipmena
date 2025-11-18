
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { MainLayout } from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import AdminLayout from './components/AdminLayout';
import * as api from './services/api';
import type { WebsiteSettings } from './types';


// Import Pages
import HomePage from './pages/HomePage';
import ListingsPage from './pages/ListingsPage';
import ListingDetailsPage from './pages/ListingDetailsPage';
import AddListingPage from './pages/AddListingPage';
import EditListingPage from './pages/EditListingPage';
import DashboardPage from './pages/DashboardPage';
import AuthPage from './pages/AuthPage';
import VerifyEmailPage from './pages/VerifyEmailPage';
import ValuationPage from './pages/ValuationPage';
import BlogPage from './pages/BlogPage';
import ArticlePage from './pages/ArticlePage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import GenericPage from './pages/GenericPage';
import NotificationsPage from './pages/NotificationsPage';
import PricingPage from './pages/PricingPage';
import ContactPage from './pages/ContactPage';


// Import Admin Pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminListingsPage from './pages/admin/AdminListingsPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminBlogPage from './pages/admin/AdminBlogPage';
import AdminArticleEditorPage from './pages/admin/AdminArticleEditorPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';
import AdminPagesPage from './pages/admin/AdminPagesPage';
import AdminPageEditorPage from './pages/admin/AdminPageEditorPage';
import AdminInboxPage from './pages/admin/AdminInboxPage';
import AdminLoginPage from './pages/admin/AdminLoginPage';

const GOOGLE_FONTS_URL = "https://fonts.googleapis.com/css2?family=";


const DynamicStyles = ({ settings }: { settings: WebsiteSettings | null }) => {
    useEffect(() => {
        if (!settings) return;

        const { appearance } = settings;

        // Inject CSS variables
        const style = document.createElement('style');
        style.innerHTML = `
            :root {
                --primary-color: ${appearance.primaryColor};
                --font-family: '${appearance.fontFamily}', sans-serif;
                --base-font-size: ${appearance.baseFontSize}px;
            }
        `;
        document.head.appendChild(style);
        
        // Load Google Font
        const fontLink = document.createElement('link');
        fontLink.href = `${GOOGLE_FONTS_URL}${appearance.fontFamily.replace(' ', '+')}:wght@400;500;700;800&display=swap`;
        fontLink.rel = 'stylesheet';
        
        const existingFontLink = document.querySelector(`link[href^="${GOOGLE_FONTS_URL}"]`);
        if (existingFontLink) {
             document.head.removeChild(existingFontLink);
        }
        document.head.appendChild(fontLink);


        return () => {
            document.head.removeChild(style);
            if (document.head.contains(fontLink)) {
              document.head.removeChild(fontLink);
            }
        };
    }, [settings]);

    return null;
};

const AppContent = ({ settings }: { settings: WebsiteSettings | null }) => {
  return (
    <>
      <DynamicStyles settings={settings} />
      <HashRouter>
        <Routes>
          {/* Public Website Routes */}
          <Route element={<MainLayout settings={settings} />}>
            <Route path="/" element={<HomePage />} />
            <Route path="listings" element={<ListingsPage />} />
            <Route path="listing/:id" element={<ListingDetailsPage />} />
            <Route path="auth" element={<AuthPage />} />
            <Route path="verify-email" element={<VerifyEmailPage />} />
            <Route path="forgot-password" element={<ForgotPasswordPage />} />
            <Route path="reset-password/:token" element={<ResetPasswordPage />} />
            <Route path="valuation" element={<ValuationPage />} />
            <Route path="pricing" element={<PricingPage />} />
            <Route path="blog" element={<BlogPage />} />
            <Route path="blog/:slug" element={<ArticlePage />} />
            <Route path="p/:slug" element={<GenericPage />} />
            <Route path="contact" element={<ContactPage />} />

            {/* Protected User Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="add-listing" element={<AddListingPage />} />
              <Route path="listing/:id/edit" element={<EditListingPage />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
            </Route>
            
            <Route
              path="*"
              element={
                <div className="text-center p-20">
                  <h2>404: Page Not Found</h2>
                </div>
              }
            />
          </Route>

          {/* Admin Login (Separate from Layout) */}
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Admin Panel Routes */}
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="listings" element={<AdminListingsPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="inbox" element={<AdminInboxPage />} />
            <Route path="blog" element={<AdminBlogPage />} />
            <Route path="blog/new" element={<AdminArticleEditorPage />} />
            <Route path="blog/edit/:slug" element={<AdminArticleEditorPage />} />
            <Route path="pages" element={<AdminPagesPage />} />
            <Route path="pages/new" element={<AdminPageEditorPage />} />
            <Route path="pages/edit/:slug" element={<AdminPageEditorPage />} />
            <Route path="settings" element={<AdminSettingsPage />} />
          </Route>
        </Routes>
      </HashRouter>
    </>
  );
};


const App = () => {
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);

  useEffect(() => {
      const fetchSettings = async () => {
          try {
              const data = await api.apiGetWebsiteSettings();
              setSettings(data);
              document.title = data.siteName;
              const metaDescription = document.querySelector('meta[name="description"]');
              if (metaDescription) {
                  metaDescription.setAttribute('content', data.siteDescription);
              }
          } catch (error) {
              console.error("Failed to load website settings", error);
          }
      };
      fetchSettings();
  }, []);
  
  return (
    <AppProvider>
      <AppContent settings={settings} />
    </AppProvider>
  );
};

export default App;
