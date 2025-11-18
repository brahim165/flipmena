
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import * as api from '../services/api';
import { Button, Card, Input, TextArea } from '../components/UI';
import type { Listing } from '../types';

const EditListingPage = () => {
    const { id } = useParams<{ id: string }>();
    const { user } = useAppContext();
    const navigate = useNavigate();
    
    const [listing, setListing] = useState<Listing | null>(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        price: '',
        category: '',
        monthlyRevenue: '',
        monthlyVisitors: '',
        location: '',
        siteAge: '',
        // Accordion details
        performanceOverview: '',
        revenueAndExpenses: '',
        googleAnalyticsData: '',
        visitorInsights: '',
        monetizationMethods: '',
        whatYouGet: '',
        attachments: '',
    });
    
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchListing = async () => {
            if (!id) {
                navigate('/dashboard');
                return;
            }
            try {
                const data = await api.apiGetListingById(id);
                // Authorization check
                if (data.seller.id !== user?.id) {
                    setError('ليس لديك صلاحية لتعديل هذا الموقع.');
                    setTimeout(() => navigate('/dashboard'), 3000);
                    setIsLoading(false);
                    return;
                }
                 if (data.escrow) {
                    setError('لا يمكن تعديل موقع قيد البيع.');
                    setTimeout(() => navigate('/dashboard'), 3000);
                    setIsLoading(false);
                    return;
                }
                setListing(data);
                setFormData({
                    title: data.title,
                    description: data.description,
                    price: String(data.price),
                    category: data.category,
                    monthlyRevenue: String(data.stats.monthlyRevenue),
                    monthlyVisitors: String(data.stats.monthlyVisitors),
                    location: data.location,
                    siteAge: String(data.siteAge),
                    performanceOverview: data.details?.performanceOverview || '',
                    revenueAndExpenses: data.details?.revenueAndExpenses || '',
                    googleAnalyticsData: data.details?.googleAnalyticsData || '',
                    visitorInsights: data.details?.visitorInsights || '',
                    monetizationMethods: data.details?.monetizationMethods || '',
                    whatYouGet: data.details?.whatYouGet || '',
                    attachments: data.details?.attachments || '',
                });
            } catch (err) {
                setError('لم يتم العثور على الموقع.');
            } finally {
                setIsLoading(false);
            }
        };

        if (user) {
            fetchListing();
        } else {
             setIsLoading(false);
             setError("يجب تسجيل الدخول لتعديل الموقع.");
        }
    }, [id, user, navigate]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!listing) return;

        setIsSubmitting(true);
        try {
            const updatedData = {
                title: formData.title,
                description: formData.description,
                price: parseInt(formData.price, 10),
                category: formData.category,
                location: formData.location,
                siteAge: parseInt(formData.siteAge, 10),
                stats: {
                    ...listing.stats,
                    monthlyRevenue: parseInt(formData.monthlyRevenue, 10),
                    monthlyVisitors: parseInt(formData.monthlyVisitors, 10),
                },
                details: {
                    performanceOverview: formData.performanceOverview,
                    revenueAndExpenses: formData.revenueAndExpenses,
                    googleAnalyticsData: formData.googleAnalyticsData,
                    visitorInsights: formData.visitorInsights,
                    monetizationMethods: formData.monetizationMethods,
                    whatYouGet: formData.whatYouGet,
                    attachments: formData.attachments,
                }
            };

            const updatedListing = await api.apiUpdateListing(listing.id, updatedData);
            alert('تم تحديث الموقع بنجاح!');
            navigate(`/listing/${updatedListing.id}`);
        } catch (error) {
            alert('حدث خطأ أثناء تحديث الموقع.');
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return <div className="text-center py-20">جاري تحميل بيانات الموقع...</div>;
    }

    if (error) {
        return <div className="text-center py-20 text-red-500">{error}</div>;
    }

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <Card className="max-w-3xl mx-auto p-8">
                <h1 className="text-3xl font-bold mb-6 text-center">تعديل الموقع</h1>
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Info */}
                    <fieldset className="space-y-6">
                        <legend className="text-xl font-semibold border-b pb-2 mb-4">المعلومات الأساسية</legend>
                        <Input label="عنوان الموقع" id="title" value={formData.title} onChange={handleChange} required />
                        <TextArea label="وصف الموقع" id="description" value={formData.description} onChange={handleChange} required />
                        <div className="grid md:grid-cols-2 gap-6">
                            <Input label="السعر ($)" id="price" type="number" value={formData.price} onChange={handleChange} required />
                            <div>
                                <label htmlFor="category" className="block mb-2 text-sm font-medium text-gray-700">التصنيف</label>
                                <select id="category" value={formData.category} onChange={handleChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-[var(--primary-color)] focus:border-[var(--primary-color)] transition">
                                    <option>مدونات</option>
                                    <option>تجارة إلكترونية</option>
                                    <option>خدمات برمجية (SaaS)</option>
                                    <option>أخبار ومجلات</option>
                                    <option>شركات</option>
                                    <option>تسويق بالعمولة (Affiliate)</option>
                                    <option>أدوات (Tools)</option>
                                    <option>منتجات رقمية</option>
                                    <option>مجتمع</option>
                                </select>
                            </div>
                        </div>
                        <div className="grid md:grid-cols-2 gap-6">
                            <Input label="الموقع" id="location" value={formData.location} onChange={handleChange} placeholder="مثال: السعودية" required />
                            <Input label="عمر الموقع (بالأشهر)" id="siteAge" type="number" value={formData.siteAge} onChange={handleChange} required />
                        </div>
                    </fieldset>

                    {/* Stats */}
                     <fieldset className="space-y-6 pt-6 border-t">
                        <legend className="text-xl font-semibold border-b pb-2 mb-4">الإحصائيات</legend>
                        <div className="grid md:grid-cols-2 gap-6">
                            <Input label="الزوار شهرياً" id="monthlyVisitors" type="number" value={formData.monthlyVisitors} onChange={handleChange} required />
                            <Input label="الأرباح الشهرية ($)" id="monthlyRevenue" type="number" value={formData.monthlyRevenue} onChange={handleChange} required />
                        </div>
                    </fieldset>
                    
                    {/* Accordion Details */}
                    <fieldset className="space-y-6 pt-6 border-t">
                        <legend className="text-xl font-semibold border-b pb-2 mb-4">تفاصيل إضافية</legend>
                        <p className="text-sm text-gray-500 -mt-2">هذه المعلومات ستظهر في الأقسام المنسدلة في صفحة موقعك. اترك الحقل فارغاً لعدم إظهار القسم.</p>
                        <TextArea label="نظرة عامة على الأداء" id="performanceOverview" value={formData.performanceOverview} onChange={handleChange} rows={4} />
                        <TextArea label="الإيرادات والمصروفات" id="revenueAndExpenses" value={formData.revenueAndExpenses} onChange={handleChange} rows={4} />
                        <TextArea label="بيانات Google Analytics" id="googleAnalyticsData" value={formData.googleAnalyticsData} onChange={handleChange} rows={4} />
                        <TextArea label="رؤى حول الزوار" id="visitorInsights" value={formData.visitorInsights} onChange={handleChange} rows={4} />
                        <TextArea label="طرق تحقيق الدخل" id="monetizationMethods" value={formData.monetizationMethods} onChange={handleChange} rows={4} />
                        <TextArea label="ما تشمله الصفقة" id="whatYouGet" value={formData.whatYouGet} onChange={handleChange} rows={4} />
                        <TextArea label="المرفقات" id="attachments" value={formData.attachments} onChange={handleChange} rows={4} />
                    </fieldset>


                    <div className="flex justify-end gap-4 pt-4">
                        <Button type="button" variant="secondary" onClick={() => navigate(-1)} disabled={isSubmitting}>
                            إلغاء
                        </Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting ? 'جاري الحفظ...' : 'حفظ التغييرات'}
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
};

export default EditListingPage;
