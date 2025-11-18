import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Button, Card, Input } from '../components/UI';
import * as api from '../services/api';

const ResetPasswordPage = () => {
    const { token } = useParams<{ token: string }>();
    const navigate = useNavigate();

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (password !== confirmPassword) {
            setError('كلمتا المرور غير متطابقتين.');
            return;
        }
        if (!token) {
            setError('رابط إعادة التعيين غير صالح أو مفقود.');
            return;
        }

        setError('');
        setSuccessMessage('');
        setIsLoading(true);

        try {
            await api.apiResetPassword(token, password);
            setSuccessMessage('تم تغيير كلمة المرور بنجاح! يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة.');
        } catch (err: any) {
            setError(err.message || 'حدث خطأ ما. قد يكون الرابط غير صالح أو انتهت صلاحيته.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 flex justify-center items-center">
            <Card className="w-full max-w-md p-8">
                <h1 className="text-3xl font-bold text-center mb-6">تعيين كلمة مرور جديدة</h1>
                
                {error && <p className="bg-red-100 text-red-700 p-3 rounded-md mb-4 text-sm">{error}</p>}
                
                {successMessage ? (
                     <div className="text-center">
                        <p className="bg-green-100 text-green-800 p-4 rounded-md">{successMessage}</p>
                        <Button onClick={() => navigate('/auth')} className="mt-6">
                            الذهاب لصفحة الدخول
                        </Button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <Input 
                            label="كلمة المرور الجديدة" 
                            id="password" 
                            type="password" 
                            value={password} 
                            onChange={e => setPassword(e.target.value)} 
                            required 
                        />
                        <Input 
                            label="تأكيد كلمة المرور الجديدة" 
                            id="confirmPassword" 
                            type="password" 
                            value={confirmPassword} 
                            onChange={e => setConfirmPassword(e.target.value)} 
                            required 
                        />
                        <Button type="submit" className="w-full text-lg py-3" disabled={isLoading}>
                            {isLoading ? 'جاري التعيين...' : 'تعيين كلمة المرور'}
                        </Button>
                    </form>
                )}
            </Card>
        </div>
    );
};

export default ResetPasswordPage;
