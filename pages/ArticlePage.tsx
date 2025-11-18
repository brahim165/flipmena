
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import * as api from '../services/api';
import type { Article } from '../types';
import { Card } from '../components/UI';

const ArticlePage = () => {
    const { slug } = useParams<{ slug: string }>();
    const [article, setArticle] = useState<Article | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchArticle = async () => {
            if (!slug) return;
            setIsLoading(true);
            try {
                const data = await api.apiGetArticleBySlug(slug);
                setArticle(data);
            } catch (err) {
                setError('لم يتم العثور على المقال.');
            } finally {
                setIsLoading(false);
            }
        };
        fetchArticle();
    }, [slug]);
    
    // Effect to inject schema
    useEffect(() => {
        if (article) {
            // Remove existing schemas
            document.querySelectorAll('script[type="application/ld+json"]').forEach(e => e.remove());

            // Article Schema
            const articleSchema = {
                "@context": "https://schema.org",
                "@type": "Article",
                "headline": article.title,
                "image": article.imageUrl,
                "author": {
                    "@type": "Person",
                    "name": article.author.name
                },
                "datePublished": article.createdAt,
                "description": article.excerpt
            };
            const articleScript = document.createElement('script');
            articleScript.type = 'application/ld+json';
            articleScript.innerHTML = JSON.stringify(articleSchema);
            document.head.appendChild(articleScript);

            // FAQ Schema
            if (article.faq && article.faq.length > 0) {
                const faqSchema = {
                    "@context": "https://schema.org",
                    "@type": "FAQPage",
                    "mainEntity": article.faq.map(item => ({
                        "@type": "Question",
                        "name": item.question,
                        "acceptedAnswer": {
                            "@type": "Answer",
                            "text": item.answer
                        }
                    }))
                };
                const faqScript = document.createElement('script');
                faqScript.type = 'application/ld+json';
                faqScript.innerHTML = JSON.stringify(faqSchema);
                document.head.appendChild(faqScript);
            }
        }

        // Cleanup function
        return () => {
             document.querySelectorAll('script[type="application/ld+json"]').forEach(e => e.remove());
        }
    }, [article]);

    if (isLoading) return <div className="text-center py-20">جاري تحميل المقال...</div>;
    if (error) return <div className="text-center py-20 text-red-500">{error}</div>;
    if (!article) return null;

    return (
        <div className="bg-gray-50 py-12">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <Card className="max-w-4xl mx-auto overflow-hidden">
                    <img className="w-full h-96 object-cover" src={article.imageUrl} alt={article.title} />
                    <div className="p-6 md:p-10">
                        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4">{article.title}</h1>
                        <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
                            <img src={article.author.avatar} alt={article.author.name} className="w-10 h-10 rounded-full" />
                            <div>
                                <strong>{article.author.name}</strong>
                                <span className="mx-2">|</span>
                                <span>{new Date(article.createdAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                            </div>
                        </div>
                        <div 
                            className="prose prose-lg max-w-none text-gray-800"
                            dangerouslySetInnerHTML={{ __html: article.content }}
                        />
                         <div className="mt-10 border-t pt-6 space-y-4">
                            <h3 className="text-xl font-bold text-gray-800">إعدادات SEO</h3>
                            <div className="text-sm space-y-2 text-gray-600">
                                <p><strong>Meta Description:</strong> {article.metaDescription}</p>
                                <p><strong>Keywords:</strong> {article.keywords.join(', ')}</p>
                            </div>
                            <div>
                                <Link to="/blog" className="text-[var(--primary-color)] hover:underline">
                                    &larr; العودة إلى المدونة
                                </Link>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default ArticlePage;
