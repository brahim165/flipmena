
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import * as api from '../services/api';
import type { Listing, Offer, OfferStatus } from '../types';
import { EscrowStatus } from '../types';
import { Card, Button, EscrowStatusBar, Input } from '../components/UI';
import { UsersIcon, ReceiptPercentIcon, PencilIcon, CheckCircleIcon, XCircleIcon, CreditCardIcon } from '../components/Icons';

const StatusBadge = ({ status }: { status: EscrowStatus }) => {
  const statusStyles: { [key in EscrowStatus]: { text: string; bg: string; } } = {
    [EscrowStatus.AWAITING_PAYMENT]: { text: 'text-yellow-800', bg: 'bg-yellow-100' },
    [EscrowStatus.PAYMENT_RECEIVED]: { text: 'text-blue-800', bg: 'bg-blue-100' },
    [EscrowStatus.TRANSFER_IN_PROGRESS]: { text: 'text-indigo-800', bg: 'bg-indigo-100' },
    [EscrowStatus.DELIVERY_CONFIRMED]: { text: 'text-purple-800', bg: 'bg-purple-100' },
    [EscrowStatus.COMPLETED]: { text: 'text-green-800', bg: 'bg-green-100' },
    [EscrowStatus.DISPUTED]: { text: 'text-red-800', bg: 'bg-red-100' },
  };

  const style = statusStyles[status] || { text: 'text-gray-800', bg: 'bg-gray-100' };

  return (
    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${style.bg} ${style.text}`}>
      {status}
    </span>
  );
};

const OfferStatusBadge = ({ status }: { status: OfferStatus }) => {
    const statusInfo = {
        pending: { text: 'بانتظار الرد', color: 'yellow' },
        accepted: { text: 'مقبول', color: 'green' },
        declined: { text: 'مرفوض', color: 'red' },
        countered: { text: 'عرض مضاد', color: 'indigo' },
    };
    const { text, color } = statusInfo[status];
    return <span className={`text-xs font-semibold text-${color}-800 bg-${color}-100 px-2 py-0.5 rounded-full`}>{text}</span>;
};


const DashboardPage = () => {
    const { user } = useAppContext();
    const [activeTab, setActiveTab] = useState('myListings');
    const [myListings, setMyListings] = useState<Listing[]>([]);
    const [myPurchases, setMyPurchases] = useState<Listing[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [counterOffer, setCounterOffer] = useState<{ [offerId: string]: string }>({});
    const [payingId, setPayingId] = useState<string | null>(null);

    const fetchData = async () => {
        if (!user) return;
        setIsLoading(true);
        try {
            const [listings, purchases] = await Promise.all([
                api.apiGetUserListings(user.id),
                api.apiGetUserPurchases(user.id)
            ]);
            setMyListings(listings);
            setMyPurchases(purchases);
        } catch (error) {
            console.error("Failed to fetch dashboard data", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);
    
    const handleUpdateStatus = async (listingId: string, status: EscrowStatus) => {
        try {
            await api.apiUpdateEscrowStatus(listingId, status);
            fetchData();
        } catch (error) {
            alert("Failed to update status");
        }
    }
    
    const handlePublishDraft = async (listingId: string) => {
        if(!window.confirm("سيتم خصم 5$ من حسابك لنشر هذا الموقع. هل أنت متأكد؟")) return;
        
        setPayingId(listingId);
        try {
            // Simulate payment
            await new Promise(resolve => setTimeout(resolve, 1500));
            await api.apiUpdateListing(listingId, { status: 'active' });
            alert("تم الدفع ونشر الموقع بنجاح!");
            fetchData();
        } catch (error) {
             alert("فشل في الدفع والنشر.");
        } finally {
            setPayingId(null);
        }
    }
    
    const handleOfferResponse = async (listingId: string, offerId: string, response: 'accepted' | 'declined' | 'countered') => {
        try {
            if (response === 'countered') {
                const amount = parseInt(counterOffer[offerId], 10);
                if (!amount || amount <= 0) {
                    alert("يرجى إدخال مبلغ صحيح للعرض المضاد.");
                    return;
                }
                await api.apiRespondToOffer(listingId, offerId, response, amount);
            } else {
                await api.apiRespondToOffer(listingId, offerId, response);
            }
            fetchData();
        } catch (error) {
            alert(`فشل الاستجابة للعرض: ${error}`);
        }
    };

    const renderMyListings = () => (
        <div className="space-y-6">
            {myListings.length > 0 ? myListings.map(listing => {
                const primaryImage = listing.imageUrls && listing.imageUrls.length > 0 ? listing.imageUrls[0] : '';
                const pendingOffers = listing.offers?.filter(o => o.status === 'pending') || [];
                const historicalOffers = listing.offers?.filter(o => o.status !== 'pending') || [];
                const isDraft = listing.status === 'draft';
                
                return (
                    <Card key={listing.id} className={`p-4 ${isDraft ? 'bg-gray-50 border border-dashed border-gray-300' : ''}`}>
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div className="flex items-center gap-4 flex-grow">
                                <img src={primaryImage} alt={listing.title} className={`w-24 h-24 object-cover rounded-md hidden sm:block ${isDraft ? 'opacity-50' : ''}`} />
                                <div className="flex-grow">
                                    <Link to={isDraft ? '#' : `/listing/${listing.id}`} className={`font-bold ${isDraft ? 'text-gray-600 pointer-events-none' : 'hover:text-[var(--primary-color)]'}`}>
                                        {listing.title} 
                                        {isDraft && <span className="mx-2 text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded-full">مسودة (غير منشور)</span>}
                                    </Link>
                                    <p className="text-sm text-gray-500">${listing.price.toLocaleString('en-US')}</p>
                                     <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 border-t pt-2">
                                        <div className="flex items-center gap-1">
                                            <UsersIcon className="w-4 h-4 text-[var(--primary-color)]" />
                                            <span>{listing.stats.monthlyVisitors.toLocaleString('en-US')} زائر/شهرياً</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <ReceiptPercentIcon className="w-4 h-4 text-green-500" />
                                            <span>{listing.stats.profitMargin}% هامش الربح</span>
                                        </div>
                                    </div>
                                    {listing.escrow?.status === EscrowStatus.COMPLETED && (
                                        <div className="text-xs text-gray-500 mt-2 border-t pt-2 space-y-1">
                                            <p><strong>سعر البيع:</strong> ${listing.price.toLocaleString('en-US')}</p>
                                            <p><strong>عمولة المنصة (5%):</strong> -${(listing.price * 0.05).toLocaleString('en-US')}</p>
                                            <p className="font-bold text-green-700"><strong>صافي أرباحك:</strong> ${(listing.price * 0.95).toLocaleString('en-US')}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="w-full md:w-auto flex items-center gap-4">
                                <div className="text-left md:text-right">
                                    {isDraft ? (
                                        <Button size="sm" onClick={() => handlePublishDraft(listing.id)} disabled={payingId === listing.id} className="flex items-center gap-2">
                                            <CreditCardIcon className="w-4 h-4" />
                                            {payingId === listing.id ? 'جاري المعالجة...' : 'ادفع 5$ وانشر'}
                                        </Button>
                                    ) : listing.escrow ? (
                                        <div className="w-full md:w-auto">
                                            <div className="flex items-center gap-2 justify-end mb-2">
                                                <span className="text-sm font-semibold">الحالة:</span>
                                                <StatusBadge status={listing.escrow.status} />
                                            </div>
                                             {listing.escrow.status === EscrowStatus.PAYMENT_RECEIVED && (
                                                <Button size="sm" onClick={() => handleUpdateStatus(listing.id, EscrowStatus.TRANSFER_IN_PROGRESS)}>تأكيد بدء النقل</Button>
                                             )}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-gray-600">معروض للبيع</p>
                                    )}
                                </div>
                                {!listing.escrow && (
                                    <Link to={`/listing/${listing.id}/edit`} className="text-gray-500 hover:text-blue-600" title="تعديل">
                                        <PencilIcon className="w-5 h-5 flex-shrink-0" />
                                    </Link>
                                )}
                            </div>
                        </div>

                        {/* Offers Section */}
                        {pendingOffers.length > 0 && !listing.escrow && !isDraft && (
                            <div className="mt-4 pt-4 border-t space-y-3">
                                <h4 className="font-bold text-md text-gray-800">العروض المستلمة ({pendingOffers.length})</h4>
                                {pendingOffers.map(offer => (
                                    <div key={offer.id} className="bg-gray-50 p-3 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                                        <div className="flex items-center gap-3">
                                            <img src={offer.buyer.avatar} alt={offer.buyer.name} className="w-8 h-8 rounded-full" />
                                            <div>
                                                <p className="font-semibold text-sm">{offer.buyer.name}</p>
                                                <p className="text-lg font-bold text-gray-900">${offer.amount.toLocaleString('en-US')}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 w-full sm:w-auto">
                                            <div className="w-28">
                                                <Input
                                                    label="عرض مضاد"
                                                    id={`counter-${offer.id}`}
                                                    type="number"
                                                    placeholder="عرض مضاد"
                                                    className="!p-1.5 text-xs"
                                                    value={counterOffer[offer.id] || ''}
                                                    onChange={(e) => setCounterOffer(prev => ({ ...prev, [offer.id]: e.target.value }))}
                                                />
                                            </div>
                                            <Button size="sm" variant="secondary" onClick={() => handleOfferResponse(listing.id, offer.id, 'countered')}>
                                                إرسال
                                            </Button>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Button size="sm" variant="danger" onClick={() => handleOfferResponse(listing.id, offer.id, 'declined')}>رفض</Button>
                                            <Button size="sm" variant="primary" onClick={() => handleOfferResponse(listing.id, offer.id, 'accepted')}>قبول</Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                         {historicalOffers.length > 0 && !isDraft && (
                            <details className="mt-2 text-sm">
                                <summary className="cursor-pointer text-gray-600 hover:text-gray-900">عرض سجل العروض ({historicalOffers.length})</summary>
                                <div className="mt-2 space-y-2">
                                    {historicalOffers.map(offer => (
                                        <div key={offer.id} className="flex justify-between items-center text-gray-500 bg-gray-50 p-2 rounded">
                                            <span>عرض من {offer.buyer.name} بقيمة ${offer.amount.toLocaleString('en-US')}</span>
                                            <OfferStatusBadge status={offer.status} />
                                        </div>
                                    ))}
                                </div>
                            </details>
                        )}

                    </Card>
                )
            }) : <p>لم تقم بإضافة أي مواقع بعد.</p>}
        </div>
    );

    const renderMyPurchases = () => (
        <div className="space-y-6">
            {myPurchases.length > 0 ? myPurchases.map(listing => {
                 const primaryImage = listing.imageUrls && listing.imageUrls.length > 0 ? listing.imageUrls[0] : '';
                 return (
                    <Card key={listing.id} className="p-6">
                        <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-4">
                            <div className="flex items-center gap-4">
                                 <img src={primaryImage} alt={listing.title} className="w-24 h-16 object-cover rounded-md" />
                                <div>
                                    <div className="flex items-center gap-3 mb-1">
                                        <Link to={`/listing/${listing.id}`} className="text-lg font-bold hover:text-[var(--primary-color)]">{listing.title}</Link>
                                        {listing.escrow && <StatusBadge status={listing.escrow.status} />}
                                    </div>
                                    <p className="text-sm text-gray-500">البائع: {listing.seller.name}</p>
                                </div>
                            </div>
                            <p className="text-lg font-bold text-gray-900">${listing.price.toLocaleString('en-US')}</p>
                        </div>
                        {listing.escrow && <EscrowStatusBar status={listing.escrow.status} />}
                        <div className="mt-4 flex gap-2">
                            {listing.escrow?.status === EscrowStatus.TRANSFER_IN_PROGRESS && (
                                <Button onClick={() => handleUpdateStatus(listing.id, EscrowStatus.DELIVERY_CONFIRMED)}>تأكيد الاستلام</Button>
                            )}
                             {listing.escrow?.status === EscrowStatus.DELIVERY_CONFIRMED && (
                                <Button onClick={() => handleUpdateStatus(listing.id, EscrowStatus.COMPLETED)}>إنهاء الصفقة</Button>
                            )}
                        </div>
                    </Card>
                )
            }) : <p>لم تقم بشراء أي مواقع بعد.</p>}
        </div>
    );


    if (isLoading) return <div className="text-center py-10">جاري تحميل بياناتك...</div>;

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <h1 className="text-3xl font-bold mb-6">لوحة التحكم</h1>
            <div className="flex border-b mb-6">
                <button onClick={() => setActiveTab('myListings')} className={`px-4 py-2 ${activeTab === 'myListings' ? 'border-b-2 border-[var(--primary-color)] text-[var(--primary-color)] font-semibold' : 'text-gray-500'}`}>
                    مواقعي المعروضة
                </button>
                <button onClick={() => setActiveTab('myPurchases')} className={`px-4 py-2 ${activeTab === 'myPurchases' ? 'border-b-2 border-[var(--primary-color)] text-[var(--primary-color)] font-semibold' : 'text-gray-500'}`}>
                    مشترياتي
                </button>
            </div>
            <div>
                {activeTab === 'myListings' ? renderMyListings() : renderMyPurchases()}
            </div>
        </div>
    );
};

export default DashboardPage;
