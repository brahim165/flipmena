import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Button, Card, Input } from '../components/UI';


const AuthPage = () => {
    const [isLogin, setIsLogin] = useState(true);
    const { login, register, isAuthenticated, logout, user } = useAppContext();
    const navigate = useNavigate();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (isAuthenticated && user) {
            // If an admin somehow lands here while logged in, redirect to admin
            if (user.role === 'admin') {
                navigate('/admin');
            } else {
                navigate('/dashboard', { replace: true });
            }
        }
    }, [isAuthenticated, navigate, user]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            if (isLogin) {
                const loggedInUser = await login(email, password);
                
                // STRICT SEPARATION: If user is admin, force logout and redirect to admin login
                if (loggedInUser.role === 'admin') {
                    logout();
                    setError('يجب على المسؤولين تسجيل الدخول عبر بوابة الإدارة: /admin');
                    return;
                }
                // Navigation handled by useEffect
            } else {
                const { user } = await register(name, email, password);
                navigate('/verify-email', { state: { email: user.email } });
            }
        } catch (err: any) {
            setError(err.message || 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 flex justify-center items-center">
            <Card className="w-full max-w-md p-8">
                <h1 className="text-3xl font-bold text-center mb-2">{isLogin ? 'تسجيل الدخول' : 'إنشاء حساب جديد'}</h1>
                <p className="text-center text-gray-600 mb-6">
                    {isLogin ? 'ليس لديك حساب؟' : 'لديك حساب بالفعل?'}{' '}
                    <button onClick={() => setIsLogin(!isLogin)} className="font-semibold text-[var(--primary-color)] hover:underline">
                        {isLogin ? 'إنشاء حساب' : 'تسجيل الدخول'}
                    </button>
                </p>
                
                {error && <p className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-sm">{error}</p>}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {!isLogin && (
                        <Input label='الاسم الكامل' id="name" type="text" value={name} onChange={e => setName(e.target.value)} required />
                    )}
                    <Input label='البريد الإلكتروني' id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                    <div>
                        <Input label='كلمة المرور' id="password" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
                        {isLogin && (
                            <div className="text-end mt-2">
                                <Link to="/forgot-password" className="text-sm text-[var(--primary-color)] hover:underline">
                                    هل نسيت كلمة المرور؟
                                </Link>
                            </div>
                        )}
                    </div>
                    <Button type="submit" className="w-full text-lg py-3" disabled={isLoading}>
                        {isLoading ? '...' : (isLogin ? 'دخول' : 'تسجيل')}
                    </Button>
                </form>
            </Card>
        </div>
    );
};

export default AuthPage;