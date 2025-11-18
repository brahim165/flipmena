

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as api from '../../services/api';
import type { Listing } from '../../types';
import { TrashIcon, ShieldCheckIcon, GoogleAnalyticsIcon, StripeIcon, ShopifyIcon, WordpressIcon } from '../../components/Icons';

const AdminListingsPage = () => {
    const [listings, setListings] = useState<Listing[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchListings = async () => {
        setIsLoading(true);
        try {
            const data = await api.apiGetListings();
            setListings(data);
        } catch (error) {
            console.error("Failed to fetch listings", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchListings();
    }, []);

    const handleDelete = async (listingId: string, listingTitle: string) => {
        if (window.confirm(`هل أنت متأكد من رغبتك في حذف الموقع "${listingTitle}"؟ لا يمكن التراجع عن هذا الإجراء.`)) {
            try {
                await api.apiDeleteListing(listingId);
                // Refresh the list after deletion
                fetchListings();
            } catch (error) {
                alert("فشل حذف الموقع.");
                console.error(error);
            }
        }
    };

    if (isLoading) {
        return <div>جاري تحميل المواقع...</div>;
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">إدارة المواقع</h1>
            </div>
            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm text-right text-gray-500">
                        <thead className="bg-gray-50 text-xs text-gray-700 uppercase">
                            <tr>
                                <th scope="col" className="px-6 py-3">العنوان</th>
                                <th scope="col" className="px-6 py-3">البائع</th>
                                <th scope="col" className="px-6 py-3">السعر</th>
                                <th scope="col" className="px-6 py-3">الحالة والتوثيق</th>
                                <th scope="col" className="px-6 py-3">تاريخ الإضافة</th>
                                <th scope="col" className="px-6 py-3">إجراءات</th>
                            </tr>
                        </thead>
                        <tbody>
                            {listings.map(listing => (
                                <tr key={listing.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900">
                                        <Link to={`/listing/${listing.id}`} target="_blank" className="hover:text-blue-600">
                                          {listing.title}
                                        </Link>
                                    </td>
                                    <td className="px-6 py-4">{listing.seller.name}</td>
                                    <td className="px-6 py-4">${listing.price.toLocaleString('en-US')}</td>
                                    <td className="px-6 py-4">
                                        <div>
                                            {listing.escrow 
                                                ? <span className="font-semibold text-yellow-600">{listing.escrow.status === 'Completed' ? 'تم البيع' : 'قيد البيع'}</span> 
                                                : <span className="font-semibold text-green-600">معروض</span>
                                            }
                                        </div>
                                        <div className="flex items-center gap-2 mt-1.5">
                                            {listing.isVerified && (
                                                <span title="تم إثبات ملكية النطاق">
                                                    <ShieldCheckIcon className="w-5 h-5 text-green-600" />
                                                </span>
                                            )}
                                            {listing.verifications?.googleAnalytics && (
                                                <span title="Google Analytics موثق">
                                                    <GoogleAnalyticsIcon className="w-5 h-5 text-yellow-500" />
                                                </span>
                                            )}
                                             {listing.verifications?.stripe && (
                                                <span title="Stripe موثق">
                                                    <StripeIcon className="w-5 h-5 text-indigo-500" />
                                                </span>
                                            )}
                                             {listing.verifications?.shopify && (
                                                <span title="Shopify موثق">
                                                    <ShopifyIcon className="w-5 h-5 text-green-700" />
                                                </span>
                                            )}
                                            {listing.verifications?.wordpress && (
                                                <span title="موقع ووردبريس">
                                                    <WordpressIcon className="w-5 h-5 text-gray-500" />
                                                </span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">{new Date(listing.createdAt).toLocaleDateString('ar-EG')}</td>
                                    <td className="px-6 py-4 flex items-center gap-3">
                                        <button className="text-gray-500 hover:text-red-600" onClick={() => handleDelete(listing.id, listing.title)}>
                                            <TrashIcon className="w-5 h-5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminListingsPage;