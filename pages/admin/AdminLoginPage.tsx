
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { Button, Card, Input } from '../../components/UI';
import { ShieldCheckIcon } from '../../components/Icons';

const AdminLoginPage = () => {
    const { login, logout } = useAppContext();
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            const user = await login(email, password);
            
            if (user.role === 'admin') {
                navigate('/admin');
            } else {
                // If a regular user tries to log in here, log them out immediately and show error
                logout();
                setError('ليس لديك صلاحيات الدخول إلى لوحة تحكم المسؤولين.');
            }
        } catch (err: any) {
            setError('بيانات الدخول غير صحيحة.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 flex justify-center items-center px-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-800 text-blue-500 mb-4">
                        <ShieldCheckIcon className="w-8 h-8" />
                    </div>
                    <h1 className="text-3xl font-bold text-white">بوابة المسؤولين</h1>
                    <p className="text-slate-400 mt-2">تسجيل الدخول للوحة التحكم</p>
                </div>

                <Card className="p-8 bg-white shadow-2xl">
                    {error && <div className="bg-red-100 border-r-4 border-red-500 text-red-700 p-4 mb-6 text-sm rounded-md">{error}</div>}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <Input 
                            label='البريد الإلكتروني' 
                            id="email" 
                            type="email" 
                            value={email} 
                            onChange={e => setEmail(e.target.value)} 
                            required 
                            placeholder="admin@example.com"
                        />
                        <Input 
                            label='كلمة المرور' 
                            id="password" 
                            type="password" 
                            value={password} 
                            onChange={e => setPassword(e.target.value)} 
                            required 
                        />
                        <Button type="submit" className="w-full text-lg py-3 bg-slate-900 hover:bg-slate-800" disabled={isLoading}>
                            {isLoading ? 'جاري التحقق...' : 'دخول آمن'}
                        </Button>
                    </form>
                    
                    <div className="mt-6 text-center border-t pt-4">
                        <a href="/" className="text-sm text-slate-500 hover:text-slate-800">
                            &larr; العودة للموقع الرئيسي
                        </a>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default AdminLoginPage;
