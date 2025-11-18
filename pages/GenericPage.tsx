
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import * as api from '../services/api';
import type { Page } from '../types';
import { Card } from '../components/UI';

const GenericPage = () => {
    const { slug } = useParams<{ slug: string }>();
    const [page, setPage] = useState<Page | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchPage = async () => {
            if (!slug) return;
            setIsLoading(true);
            setError('');
            try {
                const data = await api.apiGetPageBySlug(slug);
                setPage(data);
            } catch (err) {
                setError('لم يتم العثور على الصفحة المطلوبة.');
            } finally {
                setIsLoading(false);
            }
        };
        fetchPage();
    }, [slug]);
    
    if (isLoading) return <div className="text-center py-20">جاري تحميل الصفحة...</div>;
    
    if (error) return (
        <div className="text-center py-20">
            <h1 className="text-2xl font-bold text-red-500 mb-4">{error}</h1>
            <Link to="/" className="text-[var(--primary-color)] hover:underline">العودة إلى الصفحة الرئيسية</Link>
        </div>
    );
    
    if (!page) return null;

    return (
        <div className="bg-gray-50 py-12">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <Card className="max-w-4xl mx-auto p-6 md:p-10">
                    <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-6">{page.title}</h1>
                    <div 
                        className="prose prose-lg max-w-none text-gray-800"
                        dangerouslySetInnerHTML={{ __html: page.content }}
                    />
                </Card>
            </div>
        </div>
    );
};

export default GenericPage;
