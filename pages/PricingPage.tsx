
import React from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, Accordion } from '../components/UI';
import { CreditCardIcon, ReceiptPercentIcon, CheckCircleIcon } from '../components/Icons';

const PricingPage = () => {

    const faqs = [
        {
            title: "متى يتم دفع رسوم الإضافة؟",
            content: "يتم دفع رسوم إضافة الموقع (5$) فقط بعد إضافتك الأولى المجانية. ستظهر لك شاشة الدفع قبل أن تتمكن من إنشاء إضافتك الثانية."
        },
        {
            title: "متى يتم خصم العمولة؟",
            content: "يتم خصم عمولة البيع (5%) تلقائيًا من سعر البيع النهائي بعد إتمام الصفقة بنجاح من خلال نظام الضمان الخاص بنا. المبلغ الذي يصلك هو صافي أرباحك بعد خصم العمولة."
        },
        {
            title: "هل هناك أي رسوم خفية أخرى؟",
            content: "لا، نحن نؤمن بالشفافية الكاملة. الرسوم المذكورة هي الرسوم الوحيدة التي نفرضها. لا توجد رسوم شهرية أو تكاليف إضافية."
        },
        {
            title: "ماذا لو لم يتم بيع موقعي؟",
            content: "إذا لم يتم بيع موقعك، فلن تدفع أي شيء سوى رسوم الإضافة (إذا كانت مطبقة). عمولة النجاح لا يتم فرضها إلا على الصفقات المكتملة."
        }
    ];

    return (
        <div className="bg-white py-12">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center max-w-3xl mx-auto">
                    <h1 className="text-4xl font-extrabold text-gray-900">أسعار واضحة وشفافة</h1>
                    <p className="mt-4 text-lg text-gray-600">
                        نحن نؤمن بنموذج تسعير بسيط وعادل. لا توجد رسوم خفية أو اشتراكات شهرية. أنت تدفع فقط عندما تنجح.
                    </p>
                </div>

                <div className="mt-12 grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                    <Card className="p-8 border-2 border-gray-200 shadow-xl flex flex-col">
                        <div className="flex-shrink-0">
                            <div className="bg-indigo-100 text-indigo-600 rounded-lg w-12 h-12 flex items-center justify-center">
                                <CreditCardIcon className="w-6 h-6" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 mt-4">رسوم إضافة الموقع</h2>
                        </div>
                        <div className="my-4 flex-grow">
                            <p className="text-4xl font-extrabold text-gray-900">مجاني</p>
                            <p className="text-gray-600">لأول موقع تضيفه</p>
                            <hr className="my-4" />
                            <p className="text-2xl font-extrabold text-gray-900">$5</p>
                            <p className="text-gray-600">لكل موقع إضافي بعد ذلك (دفعة لمرة واحدة)</p>
                        </div>
                        <ul className="space-y-2 text-gray-700 mt-4 text-sm flex-grow">
                            <li className="flex items-start"><CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" /><span>عرض موقعك أمام آلاف المشترين المحتملين.</span></li>
                            <li className="flex items-start"><CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" /><span>يظل موقعك معروضاً حتى يتم بيعه.</span></li>
                        </ul>
                    </Card>

                    <Card className="p-8 border-2 border-[var(--primary-color)] shadow-xl flex flex-col">
                         <div className="flex-shrink-0">
                            <div className="bg-green-100 text-green-600 rounded-lg w-12 h-12 flex items-center justify-center">
                                <ReceiptPercentIcon className="w-6 h-6" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 mt-4">عمولة النجاح</h2>
                        </div>
                        <div className="my-4 flex-grow">
                            <p className="text-4xl font-extrabold text-gray-900">5%</p>
                            <p className="text-gray-600">من سعر البيع النهائي</p>
                        </div>
                         <ul className="space-y-2 text-gray-700 mt-4 text-sm flex-grow">
                            <li className="flex items-start"><CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" /><span>تدفع فقط عند إتمام الصفقة بنجاح.</span></li>
                            <li className="flex items-start"><CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" /><span>تشمل استخدام نظام الضمان الآمن الخاص بنا.</span></li>
                             <li className="flex items-start"><CheckCircleIcon className="w-5 h-5 text-green-500 mr-2 flex-shrink-0 mt-0.5" /><span>دعم فني كامل خلال عملية البيع والنقل.</span></li>
                        </ul>
                    </Card>
                </div>

                <div className="text-center mt-12">
                     <Link to="/add-listing">
                        <Button variant="primary" className="text-lg px-10 py-3">
                            ابدأ البيع الآن مجاناً
                        </Button>
                    </Link>
                </div>

                <div className="mt-20 max-w-3xl mx-auto">
                    <h2 className="text-3xl font-bold text-center mb-8 text-gray-900">أسئلة شائعة</h2>
                    <div className="space-y-4">
                        {faqs.map((faq, index) => (
                            <Accordion key={index} title={faq.title}>
                                <p className="text-gray-600">{faq.content}</p>
                            </Accordion>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PricingPage;
