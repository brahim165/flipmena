import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, Input } from '../components/UI';
import * as api from '../services/api';

const ForgotPasswordPage = () => {
    const [email, setEmail] = useState('');
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        setIsLoading(true);
        try {
            await api.apiForgotPassword(email);
            setSuccessMessage('إذا كان البريد الإلكتروني موجودًا، فقد أرسلنا رابطًا لإعادة تعيين كلمة المرور. يرجى التحقق من صندوق الوارد الخاص بك (والبريد العشوائي).');
        } catch (err: any) {
             // To prevent user enumeration, we show a generic success message even on error.
             // The specific error is only for the mock environment.
            setSuccessMessage('إذا كان البريد الإلكتروني موجودًا، فقد أرسلنا رابطًا لإعادة تعيين كلمة المرور. يرجى التحقق من صندوق الوارد الخاص بك (والبريد العشوائي).');
            console.error(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 flex justify-center items-center">
            <Card className="w-full max-w-md p-8">
                <h1 className="text-3xl font-bold text-center mb-2">إعادة تعيين كلمة المرور</h1>
                <p className="text-center text-gray-600 mb-6">
                    أدخل بريدك الإلكتروني وسنرسل لك رابطًا لتعيين كلمة مرور جديدة.
                </p>
                
                {successMessage ? (
                    <div className="bg-green-100 text-green-800 p-4 rounded-md text-center">
                        <p>{successMessage}</p>
                        <p className="mt-4">تحقق من الكونسول لرؤية الرابط (لأغراض الاختبار).</p>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <Input label="البريد الإلكتروني" id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                        <Button type="submit" className="w-full text-lg py-3" disabled={isLoading}>
                            {isLoading ? 'جاري الإرسال...' : 'إرسال رابط إعادة التعيين'}
                        </Button>
                    </form>
                )}
                 <div className="text-center mt-6">
                    <Link to="/auth" className="text-sm text-[var(--primary-color)] hover:underline">
                        العودة لتسجيل الدخول
                    </Link>
                </div>
            </Card>
        </div>
    );
};

export default ForgotPasswordPage;