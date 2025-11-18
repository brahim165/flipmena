


import React, { useState, useEffect } from 'react';
import { Button, Card, Input, TextArea } from '../components/UI';
import { FacebookIcon, TwitterIcon, LinkedInIcon } from '../components/Icons';
import * as api from '../services/api';
import type { WebsiteSettings } from '../types';

const SocialLink = ({ href, icon, name }: { href?: string; icon: React.ReactNode; name: string }) => {
    if (!href) return null;
    return (
        <a href={href} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-[var(--primary-color)] transition-colors" aria-label={`Follow us on ${name}`}>
            {icon}
        </a>
    );
};

const ContactPage = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: '',
    });
    const [settings, setSettings] = useState<WebsiteSettings | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const data = await api.apiGetWebsiteSettings();
                setSettings(data);
            } catch (error) {
                console.error("Failed to load website settings for contact page", error);
            }
        };
        fetchSettings();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setSuccessMessage('');
        setErrorMessage('');
        try {
            await api.apiSendContactMessage(formData);
            setSuccessMessage('تم إرسال رسالتك بنجاح! سنتواصل معك قريباً. (تحقق من الكونسول لرؤية بيانات الرسالة)');
            setFormData({ name: '', email: '', subject: '', message: '' });
        } catch (error) {
            setErrorMessage('حدث خطأ أثناء إرسال الرسالة. يرجى المحاولة مرة أخرى.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-gray-50 py-12">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-extrabold text-gray-900">تواصل معنا</h1>
                    <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
                        لديك سؤال أو استفسار؟ فريقنا جاهز لمساعدتك.
                    </p>
                </div>

                <Card className="max-w-5xl mx-auto p-0 md:grid md:grid-cols-5">
                    <div className="md:col-span-3 p-8">
                        <h2 className="text-2xl font-bold mb-6">أرسل لنا رسالة</h2>
                        {successMessage && <div className="bg-green-100 text-green-800 p-4 rounded-md mb-6">{successMessage}</div>}
                        {errorMessage && <div className="bg-red-100 text-red-700 p-4 rounded-md mb-6">{errorMessage}</div>}
                        <form onSubmit={handleSubmit} className="space-y-6">
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <Input label="الاسم" id="name" value={formData.name} onChange={handleChange} required />
                                <Input label="البريد الإلكتروني" id="email" type="email" value={formData.email} onChange={handleChange} required />
                            </div>
                            <Input label="الموضوع" id="subject" value={formData.subject} onChange={handleChange} required />
                            <TextArea label="رسالتك" id="message" value={formData.message} onChange={handleChange} rows={6} required />
                            <div>
                                <Button type="submit" disabled={isLoading} className="w-full md:w-auto">
                                    {isLoading ? 'جاري الإرسال...' : 'إرسال الرسالة'}
                                </Button>
                            </div>
                        </form>
                    </div>
                    <div className="md:col-span-2 bg-gray-100 p-8 rounded-b-xl md:rounded-l-xl md:rounded-b-none">
                        <h3 className="text-xl font-bold mb-4">معلومات التواصل</h3>
                        <div className="space-y-4 text-gray-700">
                             {settings?.contactEmail && (
                                <div>
                                    <h4 className="font-semibold">البريد الإلكتروني</h4>
                                    <a href={`mailto:${settings.contactEmail}`} className="text-[var(--primary-color)] hover:underline">
                                        {settings.contactEmail}
                                    </a>
                                </div>
                            )}
                            <div>
                                <h4 className="font-semibold">تابعنا على</h4>
                                <div className="flex items-center gap-4 mt-2">
                                    <SocialLink href={settings?.socialLinks.facebook} name="Facebook" icon={<FacebookIcon className="w-6 h-6" />} />
                                    <SocialLink href={settings?.socialLinks.twitter} name="Twitter" icon={<TwitterIcon className="w-6 h-6" />} />
                                    <SocialLink href={settings?.socialLinks.linkedin} name="LinkedIn" icon={<LinkedInIcon className="w-6 h-6" />} />
                                </div>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default ContactPage;