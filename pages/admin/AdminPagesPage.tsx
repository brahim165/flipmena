
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as api from '../../services/api';
import type { Page } from '../../types';
import { Button } from '../../components/UI';
import { PlusCircleIcon, TrashIcon, PencilIcon } from '../../components/Icons';

const AdminPagesPage = () => {
    const [pages, setPages] = useState<Page[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();

    const fetchPages = async () => {
        setIsLoading(true);
        try {
            const data = await api.apiGetPages();
            setPages(data);
        } catch (error) {
            console.error("Failed to fetch pages", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchPages();
    }, []);

    const handleDelete = async (pageId: string, pageTitle: string) => {
        if (window.confirm(`هل أنت متأكد من رغبتك في حذف صفحة "${pageTitle}"؟`)) {
            try {
                await api.apiDeletePage(pageId);
                fetchPages(); // Refresh list
            } catch (error) {
                alert("فشل حذف الصفحة.");
                console.error(error);
            }
        }
    };

    if (isLoading) {
        return <div>جاري تحميل الصفحات...</div>;
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">إدارة الصفحات</h1>
                <Button onClick={() => navigate('/admin/pages/new')} className="flex items-center gap-2">
                    <PlusCircleIcon className="w-5 h-5" />
                    صفحة جديدة
                </Button>
            </div>
            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm text-right text-gray-500">
                        <thead className="bg-gray-50 text-xs text-gray-700 uppercase">
                            <tr>
                                <th scope="col" className="px-6 py-3">العنوان</th>
                                <th scope="col" className="px-6 py-3">الرابط (Slug)</th>
                                <th scope="col" className="px-6 py-3">تاريخ الإنشاء</th>
                                <th scope="col" className="px-6 py-3">إجراءات</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pages.map(page => (
                                <tr key={page.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900">
                                        <Link to={`/p/${page.slug}`} target="_blank" className="hover:text-blue-600">
                                          {page.title}
                                        </Link>
                                    </td>
                                    <td className="px-6 py-4">/{page.slug}</td>
                                    <td className="px-6 py-4">{new Date(page.createdAt).toLocaleDateString('ar-EG')}</td>
                                    <td className="px-6 py-4 flex items-center gap-3">
                                        <Link to={`/admin/pages/edit/${page.slug}`} className="text-gray-500 hover:text-blue-600">
                                            <PencilIcon className="w-5 h-5" />
                                        </Link>
                                        <button className="text-gray-500 hover:text-red-600" onClick={() => handleDelete(page.id, page.title)}>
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

export default AdminPagesPage;
