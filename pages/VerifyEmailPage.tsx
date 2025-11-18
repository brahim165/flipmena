import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Button, Card, Input } from '../components/UI';
import { useAppContext } from '../context/AppContext';
import * as api from '../services/api';

const VerifyEmailPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { completeLogin } = useAppContext();

    const [otp, setOtp] = useState('');
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isResending, setIsResending] = useState(false);

    useEffect(() => {
        if (location.state?.email) {
            setEmail(location.state.email);
        } else {
            // If there's no email in state, the user probably landed here directly.
            // Redirect them to registration.
            navigate('/auth');
        }
    }, [location.state, navigate]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        setIsLoading(true);
        try {
            const { token, user } = await api.apiVerifyOtp(email, otp);
            await completeLogin(user, token);
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.message || 'فشل التحقق.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleResendOtp = async () => {
        setError('');
        setSuccessMessage('');
        setIsResending(true);
        try {
            await api.apiResendOtp(email);
            setSuccessMessage('تم إرسال رمز جديد. يرجى التحقق من بريدك الإلكتروني (والكونسول).');
        } catch (err: any) {
            setError(err.message || 'فشل إعادة الإرسال.');
        } finally {
            setIsResending(false);
        }
    };

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 flex justify-center items-center">
            <Card className="w-full max-w-md p-8">
                <div className="text-center">
                    <h1 className="text-3xl font-bold mb-2">تفعيل الحساب</h1>
                    <p className="text-gray-600 mb-6">
                        لقد أرسلنا رمز تحقق مكون من 6 أرقام إلى <br />
                        <strong className="font-semibold text-gray-800">{email}</strong>
                    </p>
                    <p className="text-sm text-blue-600 bg-blue-50 p-2 rounded-md">
                        لأغراض الاختبار، تحقق من الكونسول في متصفحك للحصول على الرمز.
                    </p>
                </div>
                
                {error && <p className="bg-red-100 text-red-700 p-3 rounded-md my-4 text-sm text-center">{error}</p>}
                {successMessage && <p className="bg-green-100 text-green-800 p-3 rounded-md my-4 text-sm text-center">{successMessage}</p>}
                
                <form onSubmit={handleSubmit} className="space-y-6 mt-6">
                    <Input 
                        label='رمز التحقق (OTP)' 
                        id="otp" 
                        type="text" 
                        value={otp} 
                        onChange={e => setOtp(e.target.value)} 
                        required 
                        maxLength={6}
                        className="text-center tracking-[1em]"
                    />
                    <Button type="submit" className="w-full text-lg py-3" disabled={isLoading}>
                        {isLoading ? 'جاري التحقق...' : 'تحقق وتفعيل'}
                    </Button>
                </form>
                
                <div className="text-center mt-6">
                    <p className="text-sm text-gray-600">
                        لم تستلم الرمز؟{' '}
                        <button onClick={handleResendOtp} disabled={isResending} className="font-semibold text-[var(--primary-color)] hover:underline disabled:opacity-50">
                            {isResending ? 'جاري الإرسال...' : 'إعادة إرسال الرمز'}
                        </button>
                    </p>
                     <p className="mt-4">
                        <Link to="/auth" className="text-sm text-gray-500 hover:text-gray-800">
                           &larr; العودة لصفحة التسجيل
                        </Link>
                    </p>
                </div>
            </Card>
        </div>
    );
};

export default VerifyEmailPage;