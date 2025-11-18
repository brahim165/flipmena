import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as api from '../services/api';
import type { Article } from '../types';
import { Card } from '../components/UI';

const ArticleCard: React.FC<{ article: Article }> = ({ article }) => (
    <Card className="hover:shadow-2xl transition-shadow duration-300 flex flex-col">
        <Link to={`/blog/${article.slug}`} className="block">
            <img className="w-full h-48 object-cover" src={article.imageUrl} alt={article.title} />
        </Link>
        <div className="p-5 flex flex-col flex-grow">
            <h3 className="text-lg font-bold text-gray-900 mb-2">
                <Link to={`/blog/${article.slug}`} className="hover:text-[var(--primary-color)]">{article.title}</Link>
            </h3>
            <p className="text-gray-600 text-sm mb-4 flex-grow line-clamp-3">{article.excerpt}</p>
            <div className="mt-auto text-sm text-gray-500">
                <span>{new Date(article.createdAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
        </div>
    </Card>
);

const BlogPage = () => {
    const [articles, setArticles] = useState<Article[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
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
        fetchArticles();
    }, []);

    return (
        <div className="bg-white">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="text-center py-10">
                    <h1 className="text-4xl font-extrabold text-gray-900">مدونة فليب مينا</h1>
                    <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">مقالات ونصائح الخبراء في عالم بيع وشراء المواقع الإلكترونية والاستثمار الرقمي.</p>
                </div>

                {isLoading ? (
                    <p className="text-center">جاري تحميل المقالات...</p>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {articles.map(article => (
                            <ArticleCard key={article.id} article={article} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default BlogPage;