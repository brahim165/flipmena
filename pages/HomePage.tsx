
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card } from '../components/UI';
import { useAppContext } from '../context/AppContext';
import * as api from '../services/api';
import type { Article } from '../types';
import { ShieldCheckIcon, ChartPieIcon, RocketLaunchIcon, ChatBubbleLeftRightIcon } from '../components/Icons';


const HomePage = () => {
    const { listings, fetchListings } = useAppContext();
    const [latestArticles, setLatestArticles] = useState<Article[]>([]);
    
    useEffect(() => {
        if(listings.length === 0) {
           fetchListings();
        }
        
        const getArticles = async () => {
            const allArticles = await api.apiGetArticles();
            setLatestArticles(allArticles.slice(0, 3));
        };
        getArticles();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    
    const whyChooseUs = [
        { icon: <ShieldCheckIcon className="w-8 h-8 text-[var(--primary-color)]" />, title: 'نظام ضمان آمن', description: 'نحمي أموالك حتى إتمام الصفقة بنجاح ورضا تام من الطرفين.' },
        { icon: <ChartPieIcon className="w-8 h-8 text-[var(--primary-color)]" />, title: 'بيانات موثقة', description: 'نتيح ربط مباشر مع Google Analytics ومنصات الدفع لشفافية كاملة.' },
        { icon: <RocketLaunchIcon className="w-8 h-8 text-[var(--primary-color)]" />, title: 'عملية بيع سريعة', description: 'أدوات سهلة وواضحة لمساعدتك على عرض موقعك للبيع في دقائق.' },
        { icon: <ChatBubbleLeftRightIcon className="w-8 h-8 text-[var(--primary-color)]" />, title: 'دعم فني متخصص', description: 'فريقنا جاهز لمساعدتك في كل خطوة من خطوات البيع أو الشراء.' }
    ];

    const testimonials = [
        { quote: 'كانت تجربة بيع موقعي عبر فليب مينا سلسة وآمنة بشكل لا يصدق. نظام الضمان أعطاني ثقة كبيرة.', name: 'أحمد محمود', role: 'بائع موقع' },
        { quote: 'وجدت الموقع المثالي لمشروعي القادم بسهولة. البيانات الموثقة ساعدتني على اتخاذ قرار سريع ومبني على معلومات صحيحة.', name: 'فاطمة الزهراء', role: 'مشتري' }
    ];

    const howItWorksSteps = [
      { number: '01', title: 'الدفع الآمن', description: 'يقوم المشتري بدفع المبلغ المطلوب، ونحتفظ به بأمان حتى إتمام الصفقة.' },
      { number: '02', title: 'نقل الملكية', description: 'يقوم البائع بنقل ملكية الموقع وملحقاته إلى المشتري.' },
      { number: '03', title: 'تحرير المبلغ', description: 'بعد تأكيد المشتري استلام كل شيء، نقوم بتحويل المبلغ إلى البائع.' }
    ];

    return (
        <div className="bg-white">
            {/* Hero Section */}
            <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                    <div className="text-center lg:text-right">
                        <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 leading-tight">
                            منصتك العربية لبيع وشراء المواقع الجاهزة
                        </h1>
                        <p className="mt-6 text-lg text-gray-600 max-w-xl mx-auto lg:mx-0">
                            اعثر على فرصة استثمارية جديدة أو بع مشروعك الرقمي بأمان وثقة عبر نظام الضمان المتكامل لدينا.
                        </p>
                        <div className="mt-8 flex justify-center lg:justify-start gap-4 flex-wrap">
                            <Link to="/add-listing">
                                <Button variant="primary" className="text-base px-8 py-3">ابدأ البيع الآن</Button>
                            </Link>
                            <Link to="/listings">
                                <Button variant="secondary" className="text-base px-8 py-3">تصفح المواقع</Button>
                            </Link>
                        </div>
                    </div>
                    <div className="flex justify-center items-center">
                       <img className="h-auto max-w-full rounded-lg shadow-2xl" src="https://picsum.photos/seed/web-transaction/600/500" alt="Digital Business Marketplace"/>
                    </div>
                </div>
            </section>

            {/* Why Choose Us Section */}
            <section className="py-20 bg-gray-50">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-3xl mx-auto">
                        <h2 className="text-3xl font-bold text-center text-gray-900">لماذا تختار فليب مينا؟</h2>
                        <p className="mt-4 text-gray-600">نحن نقدم منصة متكاملة مصممة خصيصًا لتلبية احتياجات السوق العربي، مع التركيز على الأمان والشفافية وسهولة الاستخدام.</p>
                    </div>
                    <div className="mt-16 grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                        {whyChooseUs.map(item => (
                            <Card key={item.title} className="text-center p-8 border hover:shadow-2xl hover:-translate-y-2 transition-all duration-300">
                                <div className="flex justify-center items-center h-16 w-16 rounded-full bg-[var(--primary-color)]/10 mx-auto mb-6">
                                    {item.icon}
                                </div>
                                <h3 className="text-xl font-bold mb-2 text-gray-900">{item.title}</h3>
                                <p className="text-gray-600">{item.description}</p>
                            </Card>
                        ))}
                    </div>
                </div>
            </section>
            
            {/* How It Works */}
            <section className="py-20 bg-white">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-3xl mx-auto">
                        <h2 className="text-3xl font-bold text-gray-900">كيف يعمل نظام الضمان؟</h2>
                         <p className="mt-4 text-gray-600">عملية آمنة ومبسطة من 3 خطوات تضمن حقوق كل من البائع والمشتري حتى إتمام الصفقة بنجاح.</p>
                    </div>
                    <div className="relative mt-16 max-w-4xl mx-auto">
                        <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-gray-300 -translate-y-1/2"></div>
                         <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-[var(--primary-color)] -translate-y-1/2 line-animation"></div>
                        <div className="relative grid md:grid-cols-3 gap-12">
                            {howItWorksSteps.map((step, index) => (
                                <div key={step.number} className="relative text-center">
                                    <div className="flex items-center justify-center w-16 h-16 mx-auto bg-white border-2 border-[var(--primary-color)] rounded-full text-2xl font-bold text-[var(--primary-color)] shadow-lg">
                                        {step.number}
                                    </div>
                                    <h3 className="mt-6 text-xl font-bold text-gray-900">{step.title}</h3>
                                    <p className="mt-2 text-gray-600">{step.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <section className="py-20 bg-gray-50">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-3xl mx-auto">
                        <h2 className="text-3xl font-bold text-gray-900">ماذا يقول عملاؤنا؟</h2>
                    </div>
                    <div className="mt-16 grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                        {testimonials.map((testimonial, index) => (
                             <Card key={index} className="p-8 relative overflow-hidden border bg-white">
                                <div className="absolute -top-4 -right-4 text-9xl text-[var(--primary-color)]/10 font-serif opacity-75">”</div>
                                <div className="relative z-10">
                                    <p className="text-gray-700 italic text-lg mb-6">"{testimonial.quote}"</p>
                                    <div className="flex items-center">
                                        <img className="w-12 h-12 rounded-full me-4 rtl:me-0 rtl:ms-4" src={`https://i.pravatar.cc/150?u=testimonial-${index}`} alt={testimonial.name} />
                                        <div>
                                            <p className="font-bold text-gray-900">{testimonial.name}</p>
                                            <p className="text-sm text-gray-500">{testimonial.role}</p>
                                        </div>
                                    </div>
                                </div>
                             </Card>
                        ))}
                    </div>
                </div>
            </section>

            {/* From the Blog */}
            {latestArticles.length > 0 && (
                <section className="py-20 bg-white">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center max-w-3xl mx-auto">
                            <h2 className="text-3xl font-bold text-gray-900">من مدونتنا</h2>
                            <p className="mt-4 text-gray-600">مقالات ونصائح الخبراء في عالم بيع وشراء المواقع الإلكترونية والاستثمار الرقمي.</p>
                        </div>
                        <div className="mt-16 grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {latestArticles.map(article => (
                               <Card key={article.id} className="hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
                                    <Link to={`/blog/${article.slug}`} className="block">
                                        <img className="w-full h-48 object-cover" src={article.imageUrl} alt={article.title} />
                                    </Link>
                                    <div className="p-5 flex flex-col flex-grow">
                                        <h3 className="text-lg font-bold text-gray-900 mb-2">
                                            <Link to={`/blog/${article.slug}`} className="hover:text-[var(--primary-color)]">{article.title}</Link>
                                        </h3>
                                        <p className="text-gray-600 text-sm mb-4 flex-grow line-clamp-3">{article.excerpt}</p>
                                        <div className="mt-auto">
                                            <Link to={`/blog/${article.slug}`} className="font-semibold text-[var(--primary-color)] hover:underline text-sm">
                                                اقرأ المزيد &rarr;
                                            </Link>
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>
                        <div className="text-center mt-16">
                            <Link to="/blog">
                                <Button variant="secondary">زيارة المدونة</Button>
                            </Link>
                        </div>
                    </div>
                </section>
            )}
        </div>
    );
};

export default HomePage;
