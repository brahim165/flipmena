
import React, { useEffect, useState } from 'react';
import * as api from '../../services/api';
import type { User, Listing } from '../../types';
import { UsersIcon, DocumentTextIcon, ChartBarIcon } from '../../components/Icons';

const StatCard = ({ title, value, icon, bgColor }: { title: string, value: string | number, icon: React.ReactNode, bgColor: string }) => (
    <div className="bg-white p-6 rounded-lg shadow-md flex items-center gap-6">
        <div className={`w-16 h-16 rounded-full flex items-center justify-center ${bgColor}`}>
            {icon}
        </div>
        <div>
            <p className="text-3xl font-bold text-gray-800">{value}</p>
            <p className="text-gray-500">{title}</p>
        </div>
    </div>
);

const AdminDashboardPage = () => {
    const [stats, setStats] = useState({
        users: 0,
        listings: 0,
        totalValue: 0,
    });
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            setIsLoading(true);
            try {
                const [usersData, listingsData] = await Promise.all([
                    api.apiGetAllUsers(),
                    api.apiGetListings(),
                ]);

                const totalValue = listingsData.reduce((sum, listing) => sum + listing.price, 0);

                setStats({
                    users: usersData.length,
                    listings: listingsData.length,
                    totalValue: totalValue,
                });
            } catch (error) {
                console.error("Failed to fetch admin stats", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (isLoading) {
        return <div>جاري تحميل الإحصائيات...</div>
    }

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">نظرة عامة</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard 
                    title="إجمالي المستخدمين" 
                    value={stats.users} 
                    icon={<UsersIcon className="w-8 h-8 text-white" />}
                    bgColor="bg-blue-500"
                />
                <StatCard 
                    title="إجمالي المواقع" 
                    value={stats.listings}
                    icon={<DocumentTextIcon className="w-8 h-8 text-white" />}
                    bgColor="bg-green-500"
                />
                <StatCard 
                    title="القيمة الإجمالية للمواقع" 
                    value={`$${stats.totalValue.toLocaleString('en-US')}`}
                    icon={<ChartBarIcon className="w-8 h-8 text-white" />}
                    bgColor="bg-yellow-500"
                />
            </div>

            <div className="mt-10 bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-bold text-gray-800 mb-4">أنشطة أخيرة</h2>
                <p className="text-gray-600">هنا سيتم عرض أحدث التسجيلات والإضافات... (ميزة مستقبلية)</p>
            </div>
        </div>
    );
};

export default AdminDashboardPage;