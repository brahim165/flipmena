
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as api from '../../services/api';
import type { Article } from '../../types';
import { Button } from '../../components/UI';
import { PlusCircleIcon, TrashIcon, PencilIcon } from '../../components/Icons';

const AdminBlogPage = () => {
    const [articles, setArticles] = useState<Article[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();

    const fetchArticles = async () => {
        setIsLoading(true);
        try {
            const data = await api.apiGetArticles();
            setArticles(data);
        } catch (error) {
            console.error("Failed to fetch articles", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchArticles();
    }, []);

    const handleDelete = async (articleId: string, articleTitle: string) => {
        if (window.confirm(`هل أنت متأكد من رغبتك في حذف المقال "${articleTitle}"؟`)) {
            try {
                await api.apiDeleteArticle(articleId);
                fetchArticles(); // Refresh list
            } catch (error) {
                alert("فشل حذف المقال.");
                console.error(error);
            }
        }
    };

    if (isLoading) {
        return <div>جاري تحميل المقالات...</div>;
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">إدارة المدونة</h1>
                <Button onClick={() => navigate('/admin/blog/new')} className="flex items-center gap-2">
                    <PlusCircleIcon className="w-5 h-5" />
                    مقال جديد
                </Button>
            </div>
            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm text-right text-gray-500">
                        <thead className="bg-gray-50 text-xs text-gray-700 uppercase">
                            <tr>
                                <th scope="col" className="px-6 py-3">العنوان</th>
                                <th scope="col" className="px-6 py-3">الكاتب</th>
                                <th scope="col" className="px-6 py-3">تاريخ النشر</th>
                                <th scope="col" className="px-6 py-3">إجراءات</th>
                            </tr>
                        </thead>
                        <tbody>
                            {articles.map(article => (
                                <tr key={article.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900">
                                        <Link to={`/blog/${article.slug}`} target="_blank" className="hover:text-blue-600">
                                          {article.title}
                                        </Link>
                                    </td>
                                    <td className="px-6 py-4">{article.author.name}</td>
                                    <td className="px-6 py-4">{new Date(article.createdAt).toLocaleDateString('ar-EG')}</td>
                                    <td className="px-6 py-4 flex items-center gap-3">
                                        <Link to={`/admin/blog/edit/${article.slug}`} className="text-gray-500 hover:text-blue-600">
                                            <PencilIcon className="w-5 h-5" />
                                        </Link>
                                        <button className="text-gray-500 hover:text-red-600" onClick={() => handleDelete(article.id, article.title)}>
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

export default AdminBlogPage;
