import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Card, Button } from '../components/UI';
import { BellIcon } from '../components/Icons';

const NotificationsPage = () => {
    const { notifications, markNotificationRead, markAllNotificationsRead, unreadCount } = useAppContext();
    const navigate = useNavigate();

    const handleNotificationClick = (notificationId: string, link: string) => {
        markNotificationRead(notificationId);
        navigate(link);
    };

    const timeSince = (date: string) => {
        const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
        let interval = seconds / 31536000;
        if (interval > 1) return `منذ ${Math.floor(interval)} سنة`;
        interval = seconds / 2592000;
        if (interval > 1) return `منذ ${Math.floor(interval)} شهر`;
        interval = seconds / 86400;
        if (interval > 1) return `منذ ${Math.floor(interval)} يوم`;
        interval = seconds / 3600;
        if (interval > 1) return `منذ ${Math.floor(interval)} ساعة`;
        interval = seconds / 60;
        if (interval > 1) return `منذ ${Math.floor(interval)} دقيقة`;
        return 'الآن';
    };

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <Card className="max-w-4xl mx-auto p-6 md:p-8">
                <div className="flex justify-between items-center mb-6 border-b pb-4">
                    <h1 className="text-3xl font-bold">الإشعارات</h1>
                    {unreadCount > 0 && (
                        <Button variant="secondary" size="sm" onClick={markAllNotificationsRead}>
                            تحديد الكل كمقروء
                        </Button>
                    )}
                </div>

                <div className="space-y-4">
                    {notifications.length > 0 ? (
                        notifications.map(notif => (
                            <div
                                key={notif.id}
                                onClick={() => handleNotificationClick(notif.id, notif.link)}
                                className={`flex items-start gap-4 p-4 rounded-lg cursor-pointer transition-colors ${
                                    notif.isRead ? 'bg-white hover:bg-gray-50' : 'bg-[var(--primary-color)]/10 hover:bg-[var(--primary-color)]/20'
                                }`}
                            >
                                <div className="flex-shrink-0 mt-1">
                                    {!notif.isRead ? (
                                        <div className="w-2.5 h-2.5 rounded-full bg-[var(--primary-color)]"></div>
                                    ) : (
                                        <div className="w-2.5 h-2.5"></div>
                                    )}
                                </div>
                                <div className="flex-grow">
                                    <p className="text-gray-800">{notif.text}</p>
                                    <p className="text-sm text-gray-500 mt-1">{timeSince(notif.createdAt)}</p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-12">
                            <BellIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <h2 className="text-xl font-semibold text-gray-700">لا توجد إشعارات</h2>
                            <p className="text-gray-500 mt-2">ستظهر إشعاراتك الجديدة هنا.</p>
                        </div>
                    )}
                </div>
            </Card>
        </div>
    );
};

export default NotificationsPage;