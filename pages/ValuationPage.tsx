
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, Input } from '../components/UI';
import { ArrowLeftIcon } from '../components/Icons';

const ValuationPage = () => {
    const [formData, setFormData] = useState({
        url: '',
        category: 'مدونات',
        age: '', // in months
        visitors: '',
        revenue: ''
    });

    const [valuation, setValuation] = useState<{ min: number; max: number } | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };

    const calculateValuation = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setValuation(null);

        // Simulate calculation delay
        setTimeout(() => {
            const revenue = parseFloat(formData.revenue) || 0;
            const age = parseInt(formData.age, 10) || 0;
            const visitors = parseInt(formData.visitors, 10) || 0;

            // Simple mock valuation logic
            let multiplier = 20; // Base multiplier for generic content sites

            // Age factor
            if (age > 12) multiplier += 5;
            if (age > 24) multiplier += 5;
            if (age > 60) multiplier += 5;

            // Traffic factor
            if (visitors > 10000) multiplier += 2;
            if (visitors > 50000) multiplier += 3;
            if (visitors > 100000) multiplier += 5;

            // Category factor (Approximate market multipliers)
            switch (formData.category) {
                case 'تجارة إلكترونية':
                    multiplier += 8; // Ecommerce typically 28-40x
                    break;
                case 'خدمات برمجية (SaaS)':
                    multiplier += 15; // SaaS typically 35-50x+
                    break;
                case 'تسويق بالعمولة (Affiliate)':
                    multiplier += 10; // Affiliate sites are highly valued
                    break;
                case 'منتجات رقمية':
                    multiplier += 8; // High margins
                    break;
                case 'أدوات (Tools)':
                    multiplier += 7;
                    break;
                case 'شركات':
                    multiplier += 4;
                    break;
                case 'مجتمع':
                    multiplier += 3;
                    break;
                case 'أخبار ومجلات':
                    multiplier += 2;
                    break;
                default:
                    break;
            }

            const estimatedValue = revenue * multiplier;

            setValuation({
                min: Math.round(estimatedValue * 0.85),
                max: Math.round(estimatedValue * 1.25),
            });
            setIsLoading(false);
        }, 1500);
    };
    
    const resetForm = () => {
        setValuation(null);
        setFormData({
            url: '',
            category: 'مدونات',
            age: '',
            visitors: '',
            revenue: ''
        });
    }

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <Card className="max-w-4xl mx-auto p-8">
                {!valuation ? (
                    <>
                        <h1 className="text-3xl font-bold mb-2 text-center">حاسبة تقييم المواقع</h1>
                        <p className="text-center text-gray-600 mb-8">احصل على تقدير فوري لقيمة موقعك بناءً على بياناتك.</p>
                        <form onSubmit={calculateValuation} className="grid md:grid-cols-2 gap-6">
                            <Input label="رابط الموقع (URL)" id="url" value={formData.url} onChange={handleChange} placeholder="https://example.com" required />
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
                            <Input label="عمر الموقع (بالأشهر)" id="age" type="number" value={formData.age} onChange={handleChange} placeholder="12" required />
                            <Input label="الزوار شهرياً" id="visitors" type="number" value={formData.visitors} onChange={handleChange} placeholder="10000" required />
                            <Input label="الأرباح الشهرية ($)" id="revenue" type="number" value={formData.revenue} onChange={handleChange} placeholder="500" required className="md:col-span-2" />
                            <div className="md:col-span-2 text-center pt-4">
                                <Button type="submit" className="w-full max-w-xs text-lg py-3" disabled={isLoading}>
                                    {isLoading ? 'جاري الحساب...' : 'احسب التقييم'}
                                </Button>
                            </div>
                        </form>
                    </>
                ) : (
                    <div className="text-center">
                        <p className="text-lg text-gray-600">التقييم التقديري لموقعك هو:</p>
                        <h2 className="text-4xl md:text-6xl font-extrabold text-[var(--primary-color)] my-4">
                            ${valuation.min.toLocaleString('en-US')} - ${valuation.max.toLocaleString('en-US')}
                        </h2>
                        <p className="max-w-2xl mx-auto text-gray-500 mb-8">هذا التقييم هو تقدير مبدئي. قد يختلف السعر الفعلي بناءً على جودة المحتوى، مصادر الزوار، وإمكانيات النمو.</p>
                        <div className="flex justify-center gap-4 flex-wrap">
                            <Link to="/add-listing">
                                <Button variant="primary" className="text-lg px-8 py-3">اعرض موقعك للبيع الآن</Button>
                            </Link>
                             <Button variant="secondary" onClick={resetForm} className="text-lg px-8 py-3 flex items-center gap-2">
                                <ArrowLeftIcon className="w-5 h-5" />
                                حساب تقييم جديد
                            </Button>
                        </div>
                    </div>
                )}

                <div className="mt-12 border-t pt-8">
                    <h3 className="text-xl font-bold text-center mb-4">منهجية التقييم</h3>
                    <div className="grid md:grid-cols-3 gap-6 text-sm text-gray-700">
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <h4 className="font-bold mb-2">الأرباح الشهرية</h4>
                            <p>العامل الأهم في التقييم. نستخدم مضاعفاً (Multiplier) على صافي الربح الشهري لتحديد القيمة الأساسية.</p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <h4 className="font-bold mb-2">عمر الموقع وجودته</h4>
                            <p>المواقع الأقدم والتي تمتلك سمعة جيدة تحصل على مضاعف أعلى، مما يزيد من قيمتها.</p>
                        </div>
                        <div className="bg-gray-50 p-4 rounded-lg">
                            <h4 className="font-bold mb-2">مصادر الزوار</h4>
                            <p>الزيارات من محركات البحث (Organic) أكثر قيمة من الزيارات من وسائل التواصل الاجتماعي، مما يؤثر على المضاعف.</p>
                        </div>
                    </div>
                </div>
            </Card>
        </div>
    );
};

export default ValuationPage;
