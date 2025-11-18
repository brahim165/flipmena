
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as api from '../../services/api';
import { Button, Input, TextArea } from '../../components/UI';
import { XCircleIcon } from '../../components/Icons';
import type { Article } from '../../types';

const AdminArticleEditorPage = () => {
    const { slug } = useParams<{ slug: string }>();
    const navigate = useNavigate();
    const [article, setArticle] = useState<Article | null>(null);
    const [isLoading, setIsLoading] = useState(!!slug);
    
    const [formData, setFormData] = useState({
        title: '',
        slug: '',
        excerpt: '',
        content: '',
        metaDescription: '',
        keywords: '',
    });
    const [featuredImage, setFeaturedImage] = useState<{ file: File | null; preview: string | null }>({ file: null, preview: null });
    const [imageError, setImageError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    useEffect(() => {
        if (slug) {
            const fetchArticle = async () => {
                try {
                    const data = await api.apiGetArticleBySlug(slug);
                    setArticle(data);
                    setFormData({
                        title: data.title,
                        slug: data.slug,
                        excerpt: data.excerpt,
                        content: data.content,
                        metaDescription: data.metaDescription,
                        keywords: data.keywords.join(', '),
                    });
                    setFeaturedImage({ file: null, preview: data.imageUrl });
                } catch (error) {
                    console.error("Failed to fetch article", error);
                    alert("لم يتم العثور على المقال.");
                    navigate('/admin/blog');
                } finally {
                    setIsLoading(false);
                }
            };
            fetchArticle();
        }
    }, [slug, navigate]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { id, value } = e.target;
        if (id === 'title' && !article) {
            const newSlug = value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-\u0600-\u06FF]/g, '');
            setFormData(prev => ({ ...prev, title: value, slug: newSlug }));
        } else {
            setFormData(prev => ({ ...prev, [id]: value }));
        }
    };
    
    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setImageError('');
        const file = e.target.files?.[0];

        if (!file) return;

        if (file.size > 2 * 1024 * 1024) { // 2MB limit
            setImageError('حجم الملف يجب أن يكون أقل من 2 ميجابايت.');
            return;
        }

        if (!['image/png', 'image/jpeg', 'image/gif'].includes(file.type)) {
            setImageError('يرجى اختيار ملف صورة (PNG, JPG, GIF).');
            return;
        }

        setFeaturedImage({
            file,
            preview: URL.createObjectURL(file)
        });
    };
    
    const handleRemoveImage = () => {
        if (featuredImage.preview) {
            URL.revokeObjectURL(featuredImage.preview);
        }
        setFeaturedImage({ file: null, preview: null });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!featuredImage.preview && !featuredImage.file) {
            setImageError('الصورة الرئيسية مطلوبة.');
            return;
        }

        setIsSubmitting(true);

        try {
            let uploadedImageUrl = article?.imageUrl;
            if (featuredImage.file) {
                uploadedImageUrl = `https://picsum.photos/seed/${formData.slug || 'article'}/800/400`;
            }

            const articleData = {
                ...formData,
                imageUrl: uploadedImageUrl as string,
                keywords: formData.keywords.split(',').map(k => k.trim()).filter(Boolean),
            };
            
            if (article) {
                await api.apiUpdateArticle(article.slug, articleData);
                alert("تم تحديث المقال بنجاح!");
            } else {
                await api.apiAddArticle(articleData);
                alert("تم إضافة المقال بنجاح!");
            }
            navigate('/admin/blog');

        } catch (error) {
            console.error("Failed to save article", error);
            alert("حدث خطأ أثناء حفظ المقال.");
            setIsSubmitting(false);
        }
    };
    
    if (isLoading) {
        return <div>جاري تحميل بيانات المقال...</div>;
    }

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">{article ? 'تعديل المقال' : 'مقال جديد'}</h1>
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md space-y-6">
                <Input label="عنوان المقال" id="title" value={formData.title} onChange={handleChange} required />
                <Input label="الرابط (Slug)" id="slug" value={formData.slug} onChange={handleChange} required />
                <TextArea label="مقتطف (Excerpt)" id="excerpt" value={formData.excerpt} onChange={handleChange} required rows={3} />
                <TextArea label="المحتوى (HTML مسموح)" id="content" value={formData.content} onChange={handleChange} required rows={12} />
                
                <div>
                    <label className="block mb-2 text-sm font-medium text-gray-700">الصورة الرئيسية</label>
                    {featuredImage.preview ? (
                        <div className="relative group w-full h-64">
                            <img src={featuredImage.preview} alt="Preview" className="w-full h-full object-cover rounded-md" />
                            <button
                                type="button"
                                onClick={handleRemoveImage}
                                className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <XCircleIcon className="w-6 h-6" />
                            </button>
                        </div>
                    ) : (
                        <div className="mt-2 flex justify-center rounded-lg border border-dashed border-gray-900/25 px-6 py-10">
                            <div className="text-center">
                                <svg className="mx-auto h-12 w-12 text-gray-300" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M1.5 6a2.25 2.25 0 012.25-2.25h16.5A2.25 2.25 0 0122.5 6v12a2.25 2.25 0 01-2.25-2.25H3.75A2.25 2.25 0 011.5 18V6zM3 16.06V18c0 .414.336.75.75.75h16.5A.75.75 0 0021 18v-1.94l-2.69-2.689a1.5 1.5 0 00-2.12 0l-.88.879.97.97a.75.75 0 11-1.06 1.06l-5.16-5.159a1.5 1.5 0 00-2.12 0L3 16.061zm10.125-7.81a1.125 1.125 0 112.25 0 1.125 1.125 0 01-2.25 0z" clipRule="evenodd" /></svg>
                                <div className="mt-4 flex text-sm leading-6 text-gray-600">
                                    <label
                                        htmlFor="image-upload"
                                        className="relative cursor-pointer rounded-md bg-white font-semibold text-[var(--primary-color)] focus-within:outline-none focus-within:ring-2 focus-within:ring-[var(--primary-color)] focus-within:ring-offset-2 hover:text-[var(--primary-color)]"
                                    >
                                        <span>اختر ملفًا</span>
                                        <input id="image-upload" name="image-upload" type="file" className="sr-only" accept="image/png, image/jpeg, image/gif" onChange={handleImageChange} />
                                    </label>
                                    <p className="ps-1">أو اسحبه وأفلته هنا</p>
                                </div>
                                <p className="text-xs leading-5 text-gray-600">PNG, JPG, GIF حتى 2MB</p>
                            </div>
                        </div>
                    )}
                    {imageError && <p className="text-sm text-red-600 mt-2">{imageError}</p>}
                </div>
                
                <div className="pt-6 border-t">
                    <h2 className="text-xl font-bold text-gray-700 mb-4">إعدادات SEO</h2>
                    <TextArea label="Meta Description" id="metaDescription" value={formData.metaDescription} onChange={handleChange} rows={2} />
                    <Input label="Keywords (مفصولة بفاصلة)" id="keywords" value={formData.keywords} onChange={handleChange} />
                </div>
                
                <div className="flex justify-end gap-4 pt-4">
                    <Button type="button" variant="secondary" onClick={() => navigate('/admin/blog')} disabled={isSubmitting}>
                        إلغاء
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'جاري الحفظ...' : 'حفظ المقال'}
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default AdminArticleEditorPage;
