
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import * as api from '../services/api';
import { useAppContext } from '../context/AppContext';
import type { Listing, Review } from '../types';
import { EscrowStatus } from '../types';
import { Button, Card, VerificationBadge, Accordion, TextArea, Input } from '../components/UI';
import { ChartBarIcon, UsersIcon, CheckCircleIcon, CreditCardIcon, FacebookIcon, TwitterIcon, LinkedInIcon, LinkIcon, ShieldCheckIcon, GoogleAnalyticsIcon, ShopifyIcon, StarIcon, WordpressIcon } from '../components/Icons';

const StatCard = ({ label, value, unit, verifiedBy }: { label: string; value: string | number; unit?: string, verifiedBy?: 'Google Analytics' | 'Shopify' | 'Stripe' }) => (
    <div className="text-center p-3 bg-gray-50 rounded-lg shadow-sm flex flex-col justify-between">
        <div>
          <p className="text-xs sm:text-sm text-gray-500">{label}</p>
          <p className="text-base sm:text-lg font-bold text-gray-900">
              {value}
              {unit && <span className="text-xs font-normal ms-1">{unit}</span>}
          </p>
        </div>
        {verifiedBy && (
            <div className="flex items-center justify-center gap-1 mt-2 text-xs text-green-700 bg-green-100 px-1.5 py-0.5 rounded-full">
                <ShieldCheckIcon className="w-3 h-3"/>
                <span>{verifiedBy}</span>
            </div>
        )}
    </div>
);


const ListingDetailsPage = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAppContext();
    const [listing, setListing] = useState<Listing | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [isCopied, setIsCopied] = useState(false);
    
    // Offers State
    const [showOfferForm, setShowOfferForm] = useState(false);
    const [offerAmount, setOfferAmount] = useState('');
    const [isSubmittingOffer, setIsSubmittingOffer] = useState(false);
    
    const [reviews, setReviews] = useState<Review[]>([]);
    const [reviewsLoading, setReviewsLoading] = useState(false);
    const [newReviewRating, setNewReviewRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [newReviewComment, setNewReviewComment] = useState('');
    const [isSubmittingReview, setIsSubmittingReview] = useState(false);

    const fetchListingData = async () => {
        if (!id) return;
        setIsLoading(true);
        try {
            const data = await api.apiGetListingById(id);
            setListing(data);
            if (data.escrow?.status === EscrowStatus.COMPLETED) {
                fetchReviews(data.id);
            }
        } catch (err) {
            setError('لم يتم العثور على الموقع.');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchReviews = async (listingId: string) => {
        setReviewsLoading(true);
        try {
            const reviewsData = await api.apiGetReviewsForListing(listingId);
            setReviews(reviewsData);
        } catch (err) {
            console.error("Failed to fetch reviews", err);
        } finally {
            setReviewsLoading(false);
        }
    };


    useEffect(() => {
        fetchListingData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const handleStartEscrow = async () => {
        if (!isAuthenticated) {
            navigate('/auth');
            return;
        }
        if (!listing || !user) return;
        try {
            await api.apiStartEscrow(listing.id, user.id);
            alert('تم بدء عملية الضمان بنجاح! تفقد لوحة التحكم للمتابعة.');
            navigate('/dashboard');
        } catch (err) {
            alert('حدث خطأ أثناء بدء عملية الضمان.');
        }
    };

    const handleMakeOfferClick = () => {
        if (!isAuthenticated) {
            navigate('/auth');
            return;
        }
        setShowOfferForm(!showOfferForm);
    };
    
    const handleSubmitOffer = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!listing || !user || !offerAmount) return;
        
        const amount = parseInt(offerAmount, 10);
        if (isNaN(amount) || amount <= 0) {
            alert("يرجى إدخال مبلغ صحيح للعرض.");
            return;
        }
        
        setIsSubmittingOffer(true);
        try {
            await api.apiMakeOffer(listing.id, amount, user);
            alert(`تم إرسال عرضك بقيمة $${amount.toLocaleString('en-US')} بنجاح!`);
            setShowOfferForm(false);
            setOfferAmount('');
            fetchListingData(); // Refresh data to show offer status if needed
        } catch (err) {
            alert("حدث خطأ أثناء إرسال عرضك.");
        } finally {
            setIsSubmittingOffer(false);
        }
    };
    
    const handleCopyLink = () => {
        navigator.clipboard.writeText(window.location.href).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000); // Reset after 2 seconds
        });
    };
    
    const handleReviewSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!listing || !user || newReviewRating === 0 || !newReviewComment) return;
        setIsSubmittingReview(true);
        try {
            await api.apiAddReview(listing.id, { rating: newReviewRating, comment: newReviewComment }, user);
            setNewReviewRating(0);
            setNewReviewComment('');
            await fetchReviews(listing.id);
        } catch (error) {
            alert('حدث خطأ أثناء إضافة تقييمك.');
        } finally {
            setIsSubmittingReview(false);
        }
    };
    
    const formatCompactNumber = (number: number) => {
        const formatter = Intl.NumberFormat('en-US', { notation: "compact", maximumFractionDigits: 1 });
        return formatter.format(number);
    };

    const getSocialIcon = (platform: string) => {
        const lowerPlatform = platform.toLowerCase();
        if (lowerPlatform === 'facebook') return <FacebookIcon className="w-5 h-5 text-blue-600" />;
        if (lowerPlatform === 'twitter') return <TwitterIcon className="w-5 h-5 text-black" />;
        if (lowerPlatform === 'linkedin') return <LinkedInIcon className="w-5 h-5 text-blue-700" />;
        if (lowerPlatform === 'instagram') return <div className="w-5 h-5 bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500 rounded-md text-white flex items-center justify-center text-xs font-bold">Ig</div>;
        return <LinkIcon className="w-5 h-5 text-gray-500" />;
    };

    if (isLoading) return <div className="text-center py-20">جاري تحميل تفاصيل الموقع...</div>;
    if (error) return <div className="text-center py-20 text-red-500">{error}</div>;
    if (!listing) return null;

    const isOwner = user?.id === listing.seller.id;
    const canMakeOffer = isAuthenticated && !isOwner && !listing.escrow;
    const primaryImage = listing.imageUrls && listing.imageUrls.length > 0 ? listing.imageUrls[0] : 'https://picsum.photos/seed/placeholder/800/600';
    const listingUrl = window.location.href;

    const averageRating = reviews.length > 0 ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1) : 0;
    const canAddReview = user?.id === listing?.escrow?.buyerId && !reviews.some(r => r.author.id === user?.id);


    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="grid lg:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="lg:col-span-2">
                    <Card className="p-0">
                        <img className="w-full h-96 object-cover" src={primaryImage} alt={listing.title} />
                        <div className="p-6">
                            <div className="flex justify-between items-start mb-2">
                               <div className="flex items-center gap-4">
                                   <h1 className="text-3xl font-bold">{listing.title}</h1>
                                   {listing.verifications?.wordpress && (
                                       <span title="موقع ووردبريس">
                                           <WordpressIcon className="w-8 h-8 text-gray-600" />
                                       </span>
                                   )}
                               </div>
                               {listing.isVerified && <VerificationBadge />}
                            </div>
                            <span className="text-sm font-semibold text-[var(--primary-color)] bg-[var(--primary-color)]/10 px-3 py-1 rounded-full">{listing.category}</span>
                            
                            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 md:gap-4 my-6 text-center border-y py-4">
                                <StatCard label="موقع العمل" value={listing.location} />
                                <StatCard label="عمر الموقع" value={listing.siteAge} unit="شهر" />
                                <StatCard label="الربح الشهري" value={`$${listing.stats.monthlyRevenue.toLocaleString('en-US')}`} verifiedBy={listing.verifications?.shopify ? 'Shopify' : (listing.verifications?.stripe ? 'Stripe' : undefined)} />
                                <StatCard label="هامش الربح" value={`${listing.stats.profitMargin}%`} />
                                <StatCard label="مشاهدات الصفحات" value={listing.stats.monthlyVisitors.toLocaleString('en-US')} verifiedBy={listing.verifications?.googleAnalytics ? 'Google Analytics' : undefined}/>
                                <StatCard label="مضاعف الربح" value={`${listing.stats.profitMultiple}x`} />
                                <StatCard label="مضاعف الإيرادات" value={`${listing.stats.revenueMultiple}x`} />
                            </div>

                            <div className="mt-6">
                                <h2 className="text-xl font-bold mb-4">وصف الموقع</h2>
                                <p className="text-gray-700 leading-relaxed">{listing.description}</p>
                            </div>
                            
                            {listing.socialAccounts && listing.socialAccounts.length > 0 && (
                                <div className="mt-6 border-t pt-4">
                                    <h2 className="text-xl font-bold mb-4">أصول التواصل الاجتماعي</h2>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {listing.socialAccounts.map((account, index) => (
                                            <div key={index} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg border">
                                                <div className="flex items-center gap-3">
                                                    {getSocialIcon(account.platform)}
                                                    <div>
                                                        <p className="font-bold text-gray-800">{account.platform}</p>
                                                        <a href={account.url} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline truncate max-w-[150px] block">{account.url}</a>
                                                    </div>
                                                </div>
                                                <div className="text-left">
                                                     <p className="text-xs text-gray-500">متابع</p>
                                                     <p className="font-bold">{formatCompactNumber(account.followers)}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                             <div className="mt-8 space-y-4">
                                {listing.details?.performanceOverview && (
                                    <Accordion title="نظرة عامة على الأداء">
                                        <p className="text-gray-600 whitespace-pre-wrap">{listing.details.performanceOverview}</p>
                                    </Accordion>
                                )}
                                {listing.details?.revenueAndExpenses && (
                                    <Accordion title="الإيرادات والمصروفات">
                                        {listing.verifications?.shopify || listing.verifications?.stripe ? (
                                            <div className="flex items-center gap-2 text-green-700 bg-green-50 p-3 rounded-md mb-2">
                                                <ShieldCheckIcon className="w-6 h-6" />
                                                <span className="font-semibold">تم التحقق من الإيرادات عبر {listing.verifications.shopify ? 'Shopify' : 'Stripe'}.</span>
                                            </div>
                                        ) : null}
                                        <p className="text-gray-600 whitespace-pre-wrap">{listing.details.revenueAndExpenses}</p>
                                    </Accordion>
                                )}
                                {listing.details?.googleAnalyticsData && (
                                    <Accordion title="بيانات Google Analytics">
                                        {listing.verifications?.googleAnalytics ? (
                                            <div className="flex items-center gap-2 text-green-700 bg-green-50 p-3 rounded-md mb-2">
                                                <GoogleAnalyticsIcon className="w-6 h-6" />
                                                <span className="font-semibold">متصل بـ Google Analytics. البيانات موثقة.</span>
                                            </div>
                                        ) : null}
                                        <p className="text-gray-600 whitespace-pre-wrap">{listing.details.googleAnalyticsData}</p>
                                    </Accordion>
                                )}
                                {listing.details?.visitorInsights && (
                                    <Accordion title="رؤى حول الزوار">
                                        <p className="text-gray-600 whitespace-pre-wrap">{listing.details.visitorInsights}</p>
                                    </Accordion>
                                )}
                                {listing.details?.monetizationMethods && (
                                    <Accordion title="طرق تحقيق الدخل">
                                        <p className="text-gray-600 whitespace-pre-wrap">{listing.details.monetizationMethods}</p>
                                    </Accordion>
                                )}
                                {listing.details?.whatYouGet && (
                                    <Accordion title="ما تشمله الصفقة">
                                        <p className="text-gray-600 whitespace-pre-wrap">{listing.details.whatYouGet}</p>
                                    </Accordion>
                                )}
                                {listing.details?.attachments && (
                                    <Accordion title="المرفقات">
                                        <p className="text-gray-600 whitespace-pre-wrap">{listing.details.attachments}</p>
                                    </Accordion>
                                )}
                            </div>
                             
                            {listing.escrow?.status === EscrowStatus.COMPLETED && (
                                <div className="mt-8 border-t pt-6">
                                    <h2 className="text-2xl font-bold mb-4">التقييمات ({reviews.length})</h2>
                                    {reviewsLoading ? (
                                        <p>جاري تحميل التقييمات...</p>
                                    ) : reviews.length > 0 ? (
                                        <div className="space-y-6">
                                            <div className="flex items-center gap-2 bg-gray-50 p-3 rounded-lg">
                                                <StarIcon className="w-6 h-6 text-yellow-400" />
                                                <span className="text-xl font-bold text-gray-800">{averageRating}</span>
                                                <span className="text-sm text-gray-500">متوسط التقييم من {reviews.length} مراجعة</span>
                                            </div>
                                            {reviews.map(review => (
                                                <div key={review.id} className="flex gap-4 border-b pb-4 last:border-b-0">
                                                    <img src={review.author.avatar} alt={review.author.name} className="w-12 h-12 rounded-full" />
                                                    <div>
                                                        <div className="flex items-center gap-4 mb-1">
                                                            <p className="font-bold">{review.author.name}</p>
                                                            <div className="flex gap-0.5">
                                                                {[1, 2, 3, 4, 5].map(star => <StarIcon key={star} className={`w-4 h-4 ${star <= review.rating ? 'text-yellow-400' : 'text-gray-300'}`} />)}
                                                            </div>
                                                        </div>
                                                        <p className="text-sm text-gray-500 mb-2">
                                                            {new Date(review.createdAt).toLocaleDateString('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' })}
                                                        </p>
                                                        <p className="text-gray-700">{review.comment}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <p>لا توجد تقييمات لهذا الموقع بعد.</p>
                                    )}

                                    {canAddReview && (
                                        <div className="mt-8 border-t pt-6">
                                            <h3 className="text-xl font-bold mb-2">أضف تقييمك</h3>
                                            <p className="text-sm text-gray-600 mb-4">بصفتك مشتري هذا الموقع، يمكنك ترك تقييم للمساعدة الآخرين.</p>
                                            <form onSubmit={handleReviewSubmit} className="space-y-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-1">تقييمك</label>
                                                    <div className="flex" onMouseLeave={() => setHoverRating(0)}>
                                                        {[1, 2, 3, 4, 5].map((star) => (
                                                          <button type="button" key={star} onClick={() => setNewReviewRating(star)} onMouseEnter={() => setHoverRating(star)} className="focus:outline-none p-1">
                                                              <StarIcon className={`w-6 h-6 transition-colors ${ star <= (hoverRating || newReviewRating) ? 'text-yellow-400' : 'text-gray-300' }`} />
                                                          </button>
                                                        ))}
                                                    </div>
                                                </div>
                                                <TextArea label="تعليقك" id="reviewComment" value={newReviewComment} onChange={(e) => setNewReviewComment(e.target.value)} required placeholder="صف تجربتك مع البائع والموقع..." />
                                                <Button type="submit" disabled={isSubmittingReview || newReviewRating === 0 || !newReviewComment}>
                                                    {isSubmittingReview ? 'جاري الإرسال...' : 'إرسال التقييم'}
                                                </Button>
                                            </form>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </Card>
                </div>

                {/* Sidebar */}
                <div className="lg:col-span-1 space-y-6">
                    <Card className="p-6 text-center">
                        <p className="text-gray-600">السعر المطلوب</p>
                        <p className="text-4xl font-extrabold text-gray-900 my-2">${listing.price.toLocaleString('en-US')}</p>
                        
                        {listing.escrow ? (
                            <Button disabled className="w-full">{listing.escrow.status === EscrowStatus.COMPLETED ? 'تم البيع' : 'قيد البيع'}</Button>
                        ) : isOwner ? (
                            <Button onClick={() => navigate(`/listing/${listing.id}/edit`)} className="w-full">تعديل الموقع</Button>
                        ): (
                            <div className="flex flex-col gap-2">
                                <Button onClick={handleStartEscrow} className="w-full">ابدأ الشراء الآن (نظام الضمان)</Button>
                                <Button variant="secondary" onClick={handleMakeOfferClick} className="w-full">
                                    {showOfferForm ? 'إلغاء' : 'قدم عرضاً'}
                                </Button>
                            </div>
                        )}
                        
                        {canMakeOffer && showOfferForm && (
                            <form onSubmit={handleSubmitOffer} className="mt-4 space-y-2 border-t pt-4">
                                <Input label="مبلغ العرض ($)" id="offerAmount" type="number" placeholder="e.g., 2000" value={offerAmount} onChange={(e) => setOfferAmount(e.target.value)} required />
                                <Button type="submit" className="w-full" disabled={isSubmittingOffer}>
                                    {isSubmittingOffer ? 'جاري الإرسال...' : 'إرسال العرض'}
                                </Button>
                            </form>
                        )}
                        
                        <div className="mt-6 border-t pt-4">
                            <h4 className="text-sm font-bold text-center text-gray-700 mb-3">شارك هذا الموقع</h4>
                            <div className="flex justify-center items-center gap-3">
                                <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(listingUrl)}`} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-[var(--primary-color)] transition-colors">
                                    <FacebookIcon className="w-6 h-6" />
                                </a>
                                <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(listingUrl)}&text=${encodeURIComponent(listing.title)}`} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-[var(--primary-color)] transition-colors">
                                    <TwitterIcon className="w-6 h-6" />
                                </a>
                                <a href={`https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(listingUrl)}`} target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-[var(--primary-color)] transition-colors">
                                    <LinkedInIcon className="w-6 h-6" />
                                </a>
                                <button onClick={handleCopyLink} className="flex items-center gap-1.5 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-full transition-colors">
                                    {isCopied ? (
                                        <>
                                            <CheckCircleIcon className="w-4 h-4 text-green-600" />
                                            <span>تم النسخ!</span>
                                        </>
                                    ) : (
                                        <>
                                            <LinkIcon className="w-4 h-4" />
                                            <span>نسخ الرابط</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </Card>
                    <Card className="p-6">
                         <h3 className="text-lg font-bold mb-4">إحصائيات الموقع</h3>
                         <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <ChartBarIcon className="w-6 h-6 text-green-500" />
                                <div>
                                    <p className="text-sm text-gray-500">الأرباح الشهرية</p>
                                    <p className="font-bold text-lg">${listing.stats.monthlyRevenue.toLocaleString('en-US')}</p>
                                </div>
                            </div>
                             <div className="flex items-center gap-3">
                                <UsersIcon className="w-6 h-6 text-[var(--primary-color)]" />
                                <div>
                                    <p className="text-sm text-gray-500">الزوار شهرياً</p>
                                    <p className="font-bold text-lg">{listing.stats.monthlyVisitors.toLocaleString('en-US')}</p>
                                </div>
                            </div>
                         </div>
                    </Card>
                    <Card className="p-6">
                         <h3 className="text-lg font-bold mb-4">معلومات البائع</h3>
                         <div className="flex items-center gap-4">
                             <img src={listing.seller.avatar} alt={listing.seller.name} className="w-16 h-16 rounded-full"/>
                             <div>
                                 <p className="font-bold text-lg">{listing.seller.name}</p>
                                 <p className="text-sm text-gray-500">عضو منذ عام</p>
                             </div>
                         </div>
                        <div className="mt-4 pt-4 border-t space-y-4">
                            <div className="flex items-center gap-2 text-green-700 text-sm">
                                <CheckCircleIcon className="w-5 h-5"/>
                                <span>التحقق مكتمل</span>
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-gray-800 mb-2">طرق الدفع المقبولة</h4>
                                <ul className="space-y-2 text-sm text-gray-600">
                                    <li className="flex items-center gap-2">
                                        <CreditCardIcon className="w-5 h-5 text-gray-400" /> 
                                        <span>تحويل بنكي</span>
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <CheckCircleIcon className="w-5 h-5 text-[var(--primary-color)]" />
                                        <span>ضمان فليب مينا</span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                         <Button variant="secondary" className="w-full mt-6">تواصل مع البائع</Button>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default ListingDetailsPage;