import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as api from '../../services/api';
import type { Page } from '../../types';
import { Button, Input, TextArea } from '../../components/UI';

const AdminPageEditorPage = () => {
    const { slug: pageSlug } = useParams<{ slug: string }>();
    const navigate = useNavigate();
    const [page, setPage] = useState<Page | null>(null);
    
    const [formData, setFormData] = useState({
        title: '',
        slug: '',
        content: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoading, setIsLoading] = useState(!!pageSlug);

    useEffect(() => {
        if (pageSlug) {
            const fetchPage = async () => {
                try {
                    const data = await api.apiGetPageBySlug(pageSlug);
                    setPage(data);
                    setFormData({
                        title: data.title,
                        slug: data.slug,
                        content: data.content,
                    });
                } catch (error) {
                    console.error("Failed to fetch page", error);
                    alert("لم يتم العثور على الصفحة.");
                    navigate('/admin/pages');
                } finally {
                    setIsLoading(false);
                }
            };
            fetchPage();
        }
    }, [pageSlug, navigate]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { id, value } = e.target;
        if (id === 'title' && !page) { // Only auto-generate slug for new pages
            const newSlug = value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
            setFormData(prev => ({ ...prev, title: value, slug: newSlug }));
        } else {
            setFormData(prev => ({ ...prev, [id]: value }));
        }
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            if (page) {
                // Update existing page
                await api.apiUpdatePage(page.id, formData);
                alert("تم تحديث الصفحة بنجاح!");
            } else {
                // Add new page
                await api.apiAddPage(formData);
                alert("تم إضافة الصفحة بنجاح!");
            }
            navigate('/admin/pages');

        } catch (error) {
            console.error("Failed to save page", error);
            alert("حدث خطأ أثناء حفظ الصفحة.");
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return <div>جاري تحميل بيانات الصفحة...</div>;
    }

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">{page ? 'تعديل صفحة' : 'صفحة جديدة'}</h1>
            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md space-y-6">
                <Input label="عنوان الصفحة" id="title" value={formData.title} onChange={handleChange} required />
                <Input label="الرابط (Slug)" id="slug" value={formData.slug} onChange={handleChange} required disabled={!!page} />
                <TextArea label="المحتوى (HTML مسموح)" id="content" value={formData.content} onChange={handleChange} required rows={15} />
                
                <div className="flex justify-end gap-4 pt-4">
                    <Button type="button" variant="secondary" onClick={() => navigate('/admin/pages')} disabled={isSubmitting}>
                        إلغاء
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? 'جاري الحفظ...' : 'حفظ الصفحة'}
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default AdminPageEditorPage;
