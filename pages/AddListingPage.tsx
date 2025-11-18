
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import * as api from '../services/api';
import { Button, Card, Input, TextArea } from '../components/UI';
import { CloudArrowDownIcon, CheckCircleIcon, XCircleIcon, GoogleAnalyticsIcon, StripeIcon, LinkIcon, ShieldCheckIcon, CreditCardIcon, FacebookIcon, TwitterIcon, LinkedInIcon, UsersIcon, PencilIcon, DocumentTextIcon } from '../components/Icons';

type VerificationStatus = 'idle' | 'verifying' | 'verified' | 'failed';
type ConnectionStatus = 'idle' | 'connecting' | 'connected';

interface ServiceConnection {
    name: 'Google Analytics' | 'Stripe';
    icon: React.ReactNode;
    status: ConnectionStatus;
    dataKey?: 'monthlyVisitors' | 'monthlyRevenue';
    verificationKey: 'googleAnalytics' | 'stripe';
}

interface SocialAccount {
    id: string;
    platform: string;
    url: string;
    followers: number;
    icon: React.ReactNode;
}

const Stepper = ({ currentStep }: { currentStep: number }) => {
    const steps = ["تفاصيل الموقع", "إثبات الملكية", "مراجعة ونشر"];
    return (
        <div className="flex items-center justify-center mb-8 w-full max-w-lg mx-auto">
            {steps.map((step, index) => (
                <React.Fragment key={index}>
                    <div className="flex flex-col items-center text-center">
                        <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg transition-colors duration-300 ${
                                currentStep > index + 1 ? 'bg-green-500 text-white' : 
                                currentStep === index + 1 ? 'bg-[var(--primary-color)] text-white' : 'bg-gray-200 text-gray-500'
                            }`}
                        >
                            {currentStep > index + 1 ? '✔' : index + 1}
                        </div>
                        <p className={`mt-2 text-sm font-semibold w-24 ${currentStep >= index + 1 ? 'text-blue-800' : 'text-gray-500'}`}>
                            {step}
                        </p>
                    </div>
                    {index < steps.length - 1 && (
                        <div className={`flex-1 h-1 mx-4 transition-colors duration-300 ${currentStep > index + 1 ? 'bg-green-500' : 'bg-gray-200'}`} />
                    )}
                </React.Fragment>
            ))}
        </div>
    );
};


const AddListingPage = () => {
    const { user } = useAppContext();
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    
    // Payment State
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [isPaying, setIsPaying] = useState(false);
    const [createdDraftId, setCreatedDraftId] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        price: '',
        category: 'مدونات',
        monthlyRevenue: '',
        monthlyVisitors: '',
        websiteUrl: '',
        location: '',
        siteAge: '',
    });
    
    const [screenshots, setScreenshots] = useState<File[]>([]);
    const [imageError, setImageError] = useState('');

    // Social Media State
    const [socialUrl, setSocialUrl] = useState('');
    const [isCheckingSocial, setIsCheckingSocial] = useState(false);
    const [socialAccounts, setSocialAccounts] = useState<SocialAccount[]>([]);

    const [verificationMethod, setVerificationMethod] = useState<'dns' | 'html'>('dns');
    const [verificationCode, setVerificationCode] = useState('');
    const [verificationFileName, setVerificationFileName] = useState('');
    const [verificationStatus, setVerificationStatus] = useState<VerificationStatus>('idle');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [verifications, setVerifications] = useState<{[key:string]: boolean}>({});

     const [connections, setConnections] = useState<ServiceConnection[]>([
        { name: 'Google Analytics', icon: <GoogleAnalyticsIcon className="w-6 h-6"/>, status: 'idle', dataKey: 'monthlyVisitors', verificationKey: 'googleAnalytics' },
        { name: 'Stripe', icon: <StripeIcon className="w-6 h-6"/>, status: 'idle', dataKey: 'monthlyRevenue', verificationKey: 'stripe'},
     ]);


    const handleConnect = async (serviceName: string) => {
        setConnections(prev => prev.map(c => c.name === serviceName ? { ...c, status: 'connecting' } : c));
        
        await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate OAuth flow

        setConnections(prev => prev.map(c => {
            if (c.name === serviceName) {
                // In a real app, you'd get this from the API response
                if (c.dataKey) {
                    const mockData = c.dataKey === 'monthlyVisitors' ? Math.floor(Math.random() * 50000) + 5000 : Math.floor(Math.random() * 5000) + 500;
                    setFormData(fd => ({ ...fd, [c.dataKey as string]: mockData.toString() }));
                }
                setVerifications(v => ({ ...v, [c.verificationKey]: true }));
                return { ...c, status: 'connected' };
            }
             // Disconnect other services of the same type (e.g. revenue)
            const service = connections.find(s => s.name === serviceName);
            if(service && service.dataKey && c.dataKey === service.dataKey) {
                 setVerifications(v => ({ ...v, [c.verificationKey]: false }));
                 return {...c, status: 'idle' };
            }

            return c;
        }));
    };
    
    // --- Social Media Logic ---
    const formatCompactNumber = (number: number) => {
        const formatter = Intl.NumberFormat('en-US', { notation: "compact", maximumFractionDigits: 1 });
        return formatter.format(number);
    };

    const handleCheckSocialMedia = async () => {
        if (!socialUrl) return;
        setIsCheckingSocial(true);

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        let platform = 'Unknown';
        let icon = <LinkIcon className="w-5 h-5" />;
        const lowerUrl = socialUrl.toLowerCase();

        if (lowerUrl.includes('facebook.com')) {
            platform = 'Facebook';
            icon = <FacebookIcon className="w-5 h-5 text-blue-600" />;
        } else if (lowerUrl.includes('twitter.com') || lowerUrl.includes('x.com')) {
            platform = 'Twitter';
            icon = <TwitterIcon className="w-5 h-5 text-black" />;
        } else if (lowerUrl.includes('linkedin.com')) {
            platform = 'LinkedIn';
            icon = <LinkedInIcon className="w-5 h-5 text-blue-700" />;
        } else if (lowerUrl.includes('instagram.com')) {
            platform = 'Instagram';
            icon = <div className="w-5 h-5 bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500 rounded-md text-white flex items-center justify-center text-xs font-bold">Ig</div>;
        }

        // Mock logic: Generate random followers (0 to 5 Million)
        const randomFollowers = Math.random() > 0.1 
            ? Math.floor(Math.random() * 5000000) + 1000 
            : 0;

        const newAccount: SocialAccount = {
            id: `social-${Date.now()}`,
            platform,
            url: socialUrl,
            followers: randomFollowers,
            icon
        };

        setSocialAccounts(prev => [...prev, newAccount]);
        setSocialUrl('');
        setIsCheckingSocial(false);
    };
    
    const handleUpdateFollowers = (id: string, newCount: string) => {
        const count = parseInt(newCount, 10);
        const validCount = isNaN(count) ? 0 : count;
        setSocialAccounts(prev => prev.map(acc => acc.id === id ? { ...acc, followers: validCount } : acc));
    };

    const handleRemoveSocial = (id: string) => {
        setSocialAccounts(prev => prev.filter(a => a.id !== id));
    };
    // --------------------------

    useEffect(() => {
        if (formData.websiteUrl && currentStep === 2) {
            const randomCode = `flipmena-verify=${Math.random().toString(36).substring(2, 15)}`;
            setVerificationCode(randomCode);
            setVerificationFileName(`flipmena-${Math.random().toString(36).substring(2, 10)}.html`);
            setVerificationStatus('idle');
        }
    }, [formData.websiteUrl, currentStep]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { id, value } = e.target;
        if(id === 'websiteUrl') {
             setFormData(prev => ({...prev, [id]: value.replace(/\/$/, "")}));
             setVerificationStatus('idle'); // Reset verification on URL change
        } else {
            setFormData(prev => ({...prev, [id]: value}));
        }
    };
    
    const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setImageError('');
        const files = Array.from(e.target.files || []);
        // Max 10 files
        if (screenshots.length + files.length > 10) {
            setImageError('لا يمكنك تحميل أكثر من 10 ملفات.');
            return;
        }

        const validFiles = files.filter((file: File) => {
            // Max 2MB
            if (file.size > 2 * 1024 * 1024) {
                setImageError(`حجم الملف ${file.name} يتجاوز 2 ميجابايت.`);
                return false;
            }
            return true;
        });

        setScreenshots(prev => [...prev, ...validFiles]);
    };

    const handleRemoveScreenshot = (index: number) => {
        setScreenshots(prev => prev.filter((_, i) => i !== index));
    };

    const handleVerifyDomain = async () => {
        setVerificationStatus('verifying');
        // Mock API call
        await new Promise(resolve => setTimeout(resolve, 2000));
        // Randomly succeed or fail for demonstration
        if (Math.random() > 0.2) {
            setVerificationStatus('verified');
        } else {
            setVerificationStatus('failed');
        }
    };
    
    const handleDownloadVerificationFile = () => {
        const fileContent = `<html><head><title>FlipMena Verification</title></head><body>${verificationCode}</body></html>`;
        const blob = new Blob([fileContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = verificationFileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleNext = () => {
        if (currentStep === 1) {
            const { title, description, price, monthlyRevenue, monthlyVisitors, location, siteAge } = formData;
            if (!title || !description || !price || !monthlyRevenue || !monthlyVisitors || !location || !siteAge) {
                alert("يرجى ملء جميع الحقول المطلوبة.");
                return;
            }
        }
        if (currentStep === 2) {
            if (verificationStatus !== 'verified') {
                alert("يجب إثبات ملكية النطاق للمتابعة.");
                return;
            }
        }
        setCurrentStep(prev => prev + 1);
    };

    const handleBack = () => setCurrentStep(prev => prev - 1);
    
    // Payment Logic
    const handlePayment = async () => {
        if (!createdDraftId) return;
        
        setIsPaying(true);
        try {
            // Simulate payment processing delay
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            // Update listing status to active
            await api.apiUpdateListing(createdDraftId, { status: 'active' });
            
            alert('تم الدفع ونشر الموقع بنجاح!');
            navigate(`/listing/${createdDraftId}`);
        } catch (error) {
            alert('فشل الدفع. تم حفظ الموقع كمسودة.');
            navigate('/dashboard');
        } finally {
            setIsPaying(false);
        }
    };
    
    const handleSkipPayment = () => {
        alert('تم حفظ الموقع كمسودة في لوحة التحكم.');
        navigate('/dashboard');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || verificationStatus !== 'verified') return;

        setIsSubmitting(true);
        try {
            // 1. Check if user has existing listings (active or draft)
            // Note: In a real app, check backend for "listings created count"
            const userListings = await api.apiGetUserListings(user.id);
            // Only count non-draft listings for the free tier limit if you want, 
            // OR count all. Here we count active listings for simplicity of the "1st free" logic
            const activeListings = userListings.filter(l => l.status === 'active' || l.status === undefined);
            const isFreeListing = activeListings.length === 0;

            const price = parseInt(formData.price, 10);
            const monthlyRevenue = parseInt(formData.monthlyRevenue, 10);
            
            const profitMargin = 80;
            const monthlyProfit = monthlyRevenue * (profitMargin / 100);
            const profitMultiple = monthlyProfit > 0 ? price / (monthlyProfit * 12) : 0;
            const revenueMultiple = monthlyRevenue > 0 ? price / (monthlyRevenue * 12) : 0;
            
            // Mock image URLs for files
            let finalImageUrls = screenshots.map(() => `https://picsum.photos/seed/${Math.random()}/800/600`);
            if (finalImageUrls.length === 0) {
                 finalImageUrls.push(`https://picsum.photos/seed/default/800/600`);
            }
            
            // Determine status based on free tier
            const initialStatus = isFreeListing ? 'active' : 'draft';

            const newListingData = {
                title: formData.title,
                description: formData.description,
                price: price,
                category: formData.category,
                imageUrls: finalImageUrls,
                isVerified: verificationStatus === 'verified',
                location: formData.location,
                siteAge: parseInt(formData.siteAge, 10),
                stats: {
                    monthlyRevenue: monthlyRevenue,
                    monthlyVisitors: parseInt(formData.monthlyVisitors, 10),
                    profitMargin: profitMargin,
                    profitMultiple: parseFloat(profitMultiple.toFixed(1)),
                    revenueMultiple: parseFloat(revenueMultiple.toFixed(1)),
                },
                verifications,
                socialAccounts: socialAccounts.map(({ platform, url, followers }) => ({ platform, url, followers })),
                status: initialStatus as 'active' | 'draft',
            };
            
            const createdListing = await api.apiAddListing(newListingData, user);

            if (initialStatus === 'active') {
                alert('تمت إضافة موقعك المجاني بنجاح!');
                navigate(`/listing/${createdListing.id}`);
            } else {
                // It's a draft, need payment
                setCreatedDraftId(createdListing.id);
                setShowPaymentModal(true);
            }

        } catch (error) {
            alert('حدث خطأ أثناء إضافة الموقع.');
            setIsSubmitting(false);
        }
    };
    
    const renderStep1 = () => (
        <div className="space-y-6">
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
             
             {/* Data Connections */}
             <div className="space-y-4 pt-4 border-t">
                 <div className="relative">
                     <Input label="الزوار شهرياً" id="monthlyVisitors" type="number" value={formData.monthlyVisitors} onChange={handleChange} required disabled={verifications.googleAnalytics} placeholder="ادخل البيانات يدوياً أو اربط حسابك" />
                     {connections.find(c => c.verificationKey === 'googleAnalytics')?.status === 'connected' && <div className="absolute top-9 left-2 flex items-center gap-1 text-xs text-green-700"><ShieldCheckIcon className="w-4 h-4" /> موثق</div>}
                 </div>
                 <div className="flex gap-2">
                     {connections.filter(c=>c.dataKey === 'monthlyVisitors').map(service => (
                        <Button key={service.name} type="button" variant="secondary" onClick={() => handleConnect(service.name)} disabled={service.status === 'connecting'} className="flex items-center gap-2">
                            {service.icon}
                            <span>{service.status === 'idle' ? `ربط ${service.name}` : (service.status === 'connecting' ? 'جاري الربط...' : 'متصل')}</span>
                        </Button>
                     ))}
                 </div>
             </div>

             <div className="space-y-4 pt-4 border-t">
                 <div className="relative">
                     <Input label="الأرباح الشهرية ($)" id="monthlyRevenue" type="number" value={formData.monthlyRevenue} onChange={handleChange} required disabled={verifications.stripe} placeholder="ادخل البيانات يدوياً أو اربط حسابك"/>
                     {(verifications.stripe) && <div className="absolute top-9 left-2 flex items-center gap-1 text-xs text-green-700"><ShieldCheckIcon className="w-4 h-4" /> موثق</div>}
                 </div>
                 <div className="flex gap-2">
                    {connections.filter(c=>c.dataKey === 'monthlyRevenue').map(service => (
                        <Button key={service.name} type="button" variant="secondary" onClick={() => handleConnect(service.name)} disabled={service.status === 'connecting'} className="flex items-center gap-2">
                            {service.icon}
                            <span>{service.status === 'idle' ? `ربط ${service.name}` : (service.status === 'connecting' ? 'جاري الربط...' : 'متصل')}</span>
                        </Button>
                     ))}
                 </div>
             </div>
             
             {/* Social Media Assets */}
             <div className="space-y-4 pt-4 border-t">
                <h4 className="font-semibold text-gray-700">أصول وسائل التواصل الاجتماعي</h4>
                <div className="flex gap-2">
                    <div className="flex-grow">
                        <Input 
                            label="" 
                            id="socialUrl" 
                            placeholder="مثال: https://facebook.com/mypage" 
                            value={socialUrl} 
                            onChange={(e) => setSocialUrl(e.target.value)} 
                        />
                    </div>
                    <Button type="button" variant="secondary" className="mt-1" onClick={handleCheckSocialMedia} disabled={isCheckingSocial || !socialUrl}>
                        {isCheckingSocial ? 'جاري التحقق...' : 'تحقق'}
                    </Button>
                </div>
                
                {socialAccounts.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                        {socialAccounts.map(account => (
                            <div key={account.id} className="flex items-center justify-between bg-white border border-gray-200 p-3 rounded-lg shadow-sm group hover:border-[var(--primary-color)] transition-colors">
                                <div className="flex items-center gap-3 overflow-hidden">
                                    <div className="flex-shrink-0">{account.icon}</div>
                                    <div className="min-w-0">
                                        <p className="text-sm font-bold text-gray-800 truncate">{account.platform}</p>
                                        <p className="text-xs text-gray-500 truncate">{account.url}</p>
                                    </div>
                                </div>
                                <div className="flex flex-col items-end ms-2">
                                    <div className="flex items-center gap-1 text-gray-700 relative" title="انقر للتعديل">
                                        <UsersIcon className="w-4 h-4" />
                                        <input
                                            type="number"
                                            value={account.followers}
                                            onChange={(e) => handleUpdateFollowers(account.id, e.target.value)}
                                            className="w-24 text-left ltr font-bold text-lg bg-transparent border-b border-transparent hover:border-gray-300 focus:border-[var(--primary-color)] focus:outline-none transition-colors p-0 text-gray-800"
                                        />
                                        <PencilIcon className="w-3 h-3 text-gray-400 absolute -left-4 top-1.5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                    </div>
                                    <button type="button" onClick={() => handleRemoveSocial(account.id)} className="text-xs text-red-500 hover:underline mt-1">حذف</button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
             </div>

             <div>
                <label className="block mb-2 text-sm font-medium text-gray-700">لقطات شاشة أو ملفات PDF (10 كحد أقصى, 2MB للملف)</label>
                <div className="mt-2 flex justify-center rounded-lg border border-dashed border-gray-900/25 px-6 py-10">
                    <div className="text-center">
                         <svg className="mx-auto h-12 w-12 text-gray-300" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M1.5 6a2.25 2.25 0 012.25-2.25h16.5A2.25 2.25 0 0122.5 6v12a2.25 2.25 0 01-2.25-2.25H3.75A2.25 2.25 0 011.5 18V6zM3 16.06V18c0 .414.336.75.75.75h16.5A.75.75 0 0021 18v-1.94l-2.69-2.689a1.5 1.5 0 00-2.12 0l-.88.879.97.97a.75.75 0 11-1.06 1.06l-5.16-5.159a1.5 1.5 0 00-2.12 0L3 16.061zm10.125-7.81a1.125 1.125 0 112.25 0 1.125 1.125 0 01-2.25 0z" clipRule="evenodd" /></svg>
                        <div className="mt-4 flex text-sm leading-6 text-gray-600">
                            <label htmlFor="file-upload" className="relative cursor-pointer rounded-md bg-white font-semibold text-[var(--primary-color)] focus-within:outline-none focus-within:ring-2 focus-within:ring-[var(--primary-color)] focus-within:ring-offset-2 hover:text-[var(--primary-color)]">
                                <span>اختر ملفات</span>
                                <input id="file-upload" name="file-upload" type="file" className="sr-only" multiple accept="image/png, image/jpeg, image/gif, application/pdf" onChange={handleScreenshotChange} disabled={screenshots.length >= 10} />
                            </label>
                            <p className="ps-1">أو اسحبها وأفلتها هنا</p>
                        </div>
                        <p className="text-xs leading-5 text-gray-600">JPG, PNG, PDF حتى 2MB</p>
                    </div>
                </div>
                {imageError && <p className="text-sm text-red-600 mt-2">{imageError}</p>}
                {screenshots.length > 0 && (
                    <div className="mt-4 grid grid-cols-3 sm:grid-cols-5 gap-4">
                        {screenshots.map((file, index) => (
                            <div key={index} className="relative group h-24 bg-gray-50 border border-gray-200 rounded-md flex items-center justify-center overflow-hidden">
                                {file.type.startsWith('image/') ? (
                                    <img src={URL.createObjectURL(file)} alt={`Screenshot ${index + 1}`} className="h-full w-full object-cover" />
                                ) : (
                                    <div className="text-center p-2">
                                        <DocumentTextIcon className="w-8 h-8 text-red-500 mx-auto mb-1" />
                                        <p className="text-[10px] text-gray-600 truncate w-full max-w-[80px]">{file.name}</p>
                                    </div>
                                )}
                                <button type="button" onClick={() => handleRemoveScreenshot(index)} className="absolute top-0 right-0 -mt-1 -mr-1 bg-red-600 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <XCircleIcon className="w-5 h-5" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );

    const renderVerificationStatus = () => {
        switch(verificationStatus) {
            case 'verified':
                return <div className="flex items-center gap-2 text-green-700 bg-green-100 p-3 rounded-md mt-4"><CheckCircleIcon className="w-6 h-6" /><span className="font-semibold">تم إثبات ملكية النطاق بنجاح!</span></div>;
            case 'failed':
                return <div className="flex items-center gap-2 text-red-700 bg-red-100 p-3 rounded-md mt-4"><XCircleIcon className="w-6 h-6" /><span className="font-semibold">فشل التحقق. يرجى مراجعة الإعدادات والمحاولة مرة أخرى.</span></div>;
            case 'verifying':
                 return <div className="flex items-center justify-center text-gray-600 bg-gray-100 p-3 rounded-md mt-4"><span className="font-semibold">جاري التحقق...</span></div>;
            default:
                return null;
        }
    }

    const renderStep2 = () => (
        <div>
            <Input label="رابط الموقع (URL)" id="websiteUrl" placeholder="https://example.com" value={formData.websiteUrl} onChange={handleChange} required />
            {formData.websiteUrl && (
                <div className="mt-6">
                    <p className="text-sm text-gray-600 mb-4">للتأكد من أنك تملك {formData.websiteUrl}، يرجى اختيار إحدى الطرق التالية:</p>
                    <div className="flex border-b mb-4"><button onClick={() => setVerificationMethod('dns')} className={`px-4 py-2 text-sm font-medium ${verificationMethod === 'dns' ? 'border-b-2 border-[var(--primary-color)] text-[var(--primary-color)]' : 'text-gray-500'}`}>DNS Record</button><button onClick={() => setVerificationMethod('html')} className={`px-4 py-2 text-sm font-medium ${verificationMethod === 'html' ? 'border-b-2 border-[var(--primary-color)] text-[var(--primary-color)]' : 'text-gray-500'}`}>HTML File</button></div>
                    <div className="bg-gray-50 p-4 rounded-lg">
                        {verificationMethod === 'dns' && (
                            <div><p className="text-sm mb-2">أضف سجل TXT التالي إلى إعدادات DNS لنطاقك:</p><div className="space-y-2 text-sm"><p><span className="font-semibold">النوع:</span> TXT</p><p><span className="font-semibold">المضيف:</span> @</p><p><span className="font-semibold">القيمة:</span> <code className="bg-gray-200 p-1 rounded">{verificationCode}</code></p></div><p className="text-xs text-gray-500 mt-2">قد يستغرق انتشار سجلات DNS ما يصل إلى 24 ساعة.</p></div>
                        )}
                        {verificationMethod === 'html' && (
                            <div><p className="text-sm mb-3">1. قم بتنزيل هذا الملف:</p><Button variant="secondary" onClick={handleDownloadVerificationFile}><CloudArrowDownIcon className="w-5 h-5 me-2" />{verificationFileName}</Button><p className="text-sm mt-3">2. قم برفع الملف إلى المجلد الرئيسي لموقعك.</p><p className="text-sm mt-1">3. تأكد من أنه يمكن الوصول إليه عبر: <code className="text-xs bg-gray-200 p-1 rounded">{formData.websiteUrl}/{verificationFileName}</code></p></div>
                        )}
                    </div>
                    <div className="mt-4">
                        {verificationStatus !== 'verified' && (
                            <Button onClick={handleVerifyDomain} disabled={verificationStatus === 'verifying'} className="w-full">
                                {verificationStatus === 'verifying' ? 'جاري التحقق...' : (verificationStatus === 'failed' ? 'إعادة المحاولة' : 'التحقق الآن')}
                            </Button>
                        )}
                    </div>
                    {renderVerificationStatus()}
                </div>
            )}
        </div>
    );
    
    const renderStep3 = () => (
        <div className="space-y-4 text-sm">
             <h3 className="text-xl font-bold mb-4 text-center">مراجعة التفاصيل</h3>
             <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                <p><strong>العنوان:</strong> {formData.title}</p>
                <p><strong>السعر:</strong> ${parseInt(formData.price || "0").toLocaleString('en-US')}</p>
                <p><strong>التصنيف:</strong> {formData.category}</p>
                <p><strong>الموقع:</strong> {formData.location}</p>
                <p><strong>عمر الموقع:</strong> {formData.siteAge} شهر</p>
                <p><strong>الرابط:</strong> {formData.websiteUrl}</p>
                <p><strong>الأرباح الشهرية:</strong> ${parseInt(formData.monthlyRevenue || "0").toLocaleString('en-US')} {verifications.stripe ? <span className="text-xs text-green-700">(موثق)</span> : ''}</p>
                <p><strong>الزوار شهرياً:</strong> {parseInt(formData.monthlyVisitors || "0").toLocaleString('en-US')} {verifications.googleAnalytics ? <span className="text-xs text-green-700">(موثق)</span> : ''}</p>
                
                {socialAccounts.length > 0 && (
                     <div>
                        <p className="mt-2"><strong>وسائل التواصل الاجتماعي:</strong></p>
                        <ul className="list-disc pr-5 text-xs text-gray-600">
                            {socialAccounts.map(acc => (
                                <li key={acc.id}>{acc.platform}: {formatCompactNumber(acc.followers)} متابع</li>
                            ))}
                        </ul>
                     </div>
                 )}

                 {screenshots.length > 0 && (
                     <p className="pt-2 border-t mt-2"><strong>الملفات المرفقة:</strong> {screenshots.length} ملفات</p>
                 )}
                <p className="pt-2 border-t mt-2"><strong>الوصف:</strong> {formData.description}</p>
             </div>
             <div className="bg-blue-50 p-4 rounded-lg border border-blue-100 text-blue-800">
                <p className="font-semibold">ملاحظة:</p>
                <ul className="list-disc pr-5 mt-1 text-sm">
                    <li>إذا كان هذا أول موقع لك، سيكون النشر <strong>مجاناً</strong>.</li>
                    <li>لأي موقع إضافي، تبلغ الرسوم <strong>$5</strong> تدفع لمرة واحدة قبل النشر.</li>
                    <li>يمكنك حفظ الموقع كمسودة والدفع لاحقاً.</li>
                </ul>
             </div>
        </div>
    );

    const renderNavigation = () => (
         <div className="mt-8 flex justify-between items-center">
            {currentStep > 1 && <Button variant="secondary" onClick={handleBack}>السابق</Button>}
            <div className="flex-1"></div> {/* Spacer */}
            {currentStep < 3 && <Button onClick={handleNext}>التالي</Button>}
            {currentStep === 3 && <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'جاري المعالجة...' : 'حفظ ومتابعة'}</Button>}
        </div>
    );
    
    // --- Payment Modal ---
    if (showPaymentModal) {
        return (
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <Card className="max-w-md mx-auto p-8 text-center">
                    <div className="mb-6 text-green-600">
                        <CheckCircleIcon className="w-16 h-16 mx-auto" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">تم حفظ المسودة!</h2>
                    <p className="text-gray-600 mb-6">لقد استنفذت إضافتك المجانية. لنشر هذا الموقع، يجب دفع رسوم لمرة واحدة.</p>
                    
                    <div className="bg-gray-50 p-4 rounded-lg mb-6">
                        <div className="flex justify-between items-center mb-2">
                            <span className="font-semibold">رسوم نشر الموقع</span>
                            <span className="font-bold text-xl">$5.00</span>
                        </div>
                        <p className="text-xs text-gray-500">دفعة واحدة. لا توجد رسوم شهرية.</p>
                    </div>

                    <div className="space-y-3">
                        <Button onClick={handlePayment} disabled={isPaying} className="w-full flex justify-center items-center gap-2 py-3">
                            <CreditCardIcon className="w-5 h-5" />
                            {isPaying ? 'جاري الدفع...' : 'ادفع 5$ وانشر الآن'}
                        </Button>
                        <Button variant="secondary" onClick={handleSkipPayment} className="w-full">
                            الدفع لاحقاً (إبقاء كمسودة)
                        </Button>
                    </div>
                </Card>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <Card className="max-w-3xl mx-auto p-8">
                <h1 className="text-3xl font-bold mb-2 text-center">أضف موقع جديد للبيع</h1>
                <p className="text-center text-gray-500 mb-8">اتبع الخطوات التالية لعرض موقعك في السوق</p>
                <Stepper currentStep={currentStep} />
                <form onSubmit={handleSubmit}>
                    <div className="min-h-[300px] py-4">
                       {currentStep === 1 && renderStep1()}
                       {currentStep === 2 && renderStep2()}
                       {currentStep === 3 && renderStep3()}
                    </div>
                    {renderNavigation()}
                </form>
            </Card>
        </div>
    );
};

export default AddListingPage;
