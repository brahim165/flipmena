
import React, { useState, useEffect } from 'react';
import * as api from '../../services/api';
import type { WebsiteSettings, MenuItem } from '../../types';
import { Button, Input, TextArea } from '../../components/UI';
import { TrashIcon } from '../../components/Icons';

const AdminSettingsPage = () => {
    const [settings, setSettings] = useState<WebsiteSettings | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [activeTab, setActiveTab] = useState('general');

    const availableFonts = ['Tajawal', 'Cairo', 'Almarai', 'Noto Kufi Arabic'];

    useEffect(() => {
        const fetchSettings = async () => {
            setIsLoading(true);
            try {
                const data = await api.apiGetWebsiteSettings();
                setSettings(data);
            } catch (error) {
                console.error("Failed to fetch website settings", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchSettings();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { id, value } = e.target;
        setSettings(prev => prev ? { ...prev, [id]: value } : null);
    };
    
    const handleSocialChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target; // id will be 'facebook', 'twitter', etc.
        setSettings(prev => prev ? { 
            ...prev, 
            socialLinks: {
                ...prev.socialLinks,
                [id]: value
            }
        } : null);
    };

    const handleAppearanceChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { id, value } = e.target;
        setSettings(prev => prev ? { 
            ...prev, 
            appearance: {
                ...prev.appearance,
                [id]: id === 'baseFontSize' ? parseInt(value, 10) : value,
            }
        } : null);
    };
    
    const handleMenuItemChange = (index: number, field: 'label' | 'link', value: string) => {
        setSettings(prev => {
            if (!prev) return null;
            const newMenuItems = [...prev.appearance.menuItems];
            newMenuItems[index] = { ...newMenuItems[index], [field]: value };
            return {
                ...prev,
                appearance: {
                    ...prev.appearance,
                    menuItems: newMenuItems,
                }
            };
        });
    };

    const handleRemoveMenuItem = (index: number) => {
        setSettings(prev => {
            if (!prev) return null;
            const newMenuItems = prev.appearance.menuItems.filter((_, i) => i !== index);
            return {
                ...prev,
                appearance: {
                    ...prev.appearance,
                    menuItems: newMenuItems,
                }
            };
        });
    };

    const handleAddNewMenuItem = () => {
        setSettings(prev => {
            if (!prev) return null;
            const newMenuItem: MenuItem = {
                id: `menu-${Date.now()}`,
                label: 'رابط جديد',
                link: '/',
            };
            return {
                ...prev,
                appearance: {
                    ...prev.appearance,
                    menuItems: [...prev.appearance.menuItems, newMenuItem],
                }
            };
        });
    };


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!settings) return;
        
        setIsSaving(true);
        setSuccessMessage('');
        try {
            await api.apiUpdateWebsiteSettings(settings);
            setSuccessMessage('تم حفظ الإعدادات بنجاح!');
            setTimeout(() => setSuccessMessage(''), 3000); // Clear message after 3 seconds
        } catch (error) {
            console.error("Failed to save settings", error);
            alert('فشل حفظ الإعدادات.');
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return <div>جاري تحميل الإعدادات...</div>;
    }

    if (!settings) {
        return <div>لم يتم العثور على الإعدادات.</div>
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800">إعدادات الموقع</h1>
                 {successMessage && <p className="text-green-600 bg-green-100 px-4 py-2 rounded-md">{successMessage}</p>}
            </div>
             <div className="flex border-b mb-6">
                <button onClick={() => setActiveTab('general')} className={`px-4 py-2 text-lg font-semibold ${activeTab === 'general' ? 'border-b-2 border-[var(--primary-color)] text-[var(--primary-color)]' : 'text-gray-500'}`}>
                    عام
                </button>
                <button onClick={() => setActiveTab('appearance')} className={`px-4 py-2 text-lg font-semibold ${activeTab === 'appearance' ? 'border-b-2 border-[var(--primary-color)] text-[var(--primary-color)]' : 'text-gray-500'}`}>
                    المظهر
                </button>
            </div>

            <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg shadow-md space-y-6 max-w-4xl mx-auto">
                
                {activeTab === 'general' && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Input label="اسم الموقع" id="siteName" value={settings.siteName} onChange={handleChange} required />
                            <Input label="البريد الإلكتروني للتواصل" id="contactEmail" type="email" value={settings.contactEmail} onChange={handleChange} required />
                        </div>
                        <TextArea label="وصف الموقع (لـ SEO)" id="siteDescription" value={settings.siteDescription} onChange={handleChange} rows={3} />
                        
                        <div className="pt-6 border-t">
                            <h2 className="text-xl font-bold text-gray-700 mb-4">روابط التواصل الاجتماعي</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <Input label="Facebook URL" id="facebook" value={settings.socialLinks.facebook || ''} onChange={handleSocialChange} />
                                <Input label="Twitter URL" id="twitter" value={settings.socialLinks.twitter || ''} onChange={handleSocialChange} />
                                <Input label="LinkedIn URL" id="linkedin" value={settings.socialLinks.linkedin || ''} onChange={handleSocialChange} />
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'appearance' && (
                     <div className="space-y-6">
                        <Input label="رابط الشعار (Logo URL)" id="logoUrl" value={settings.appearance.logoUrl} onChange={handleAppearanceChange} placeholder="اتركه فارغاً لاستخدام اسم الموقع" />

                        <div className="pt-6 border-t grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="primaryColor" className="block mb-2 text-sm font-medium text-gray-700">اللون الأساسي</label>
                                <input type="color" id="primaryColor" value={settings.appearance.primaryColor} onChange={handleAppearanceChange} className="w-full h-10 p-1 border border-gray-300 rounded-lg cursor-pointer"/>
                            </div>
                            <div>
                                <label htmlFor="fontFamily" className="block mb-2 text-sm font-medium text-gray-700">خط الموقع</label>
                                 <select id="fontFamily" value={settings.appearance.fontFamily} onChange={handleAppearanceChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition">
                                     {availableFonts.map(font => (
                                         <option key={font} value={font}>{font}</option>
                                     ))}
                                 </select>
                            </div>
                             <div>
                                <label htmlFor="baseFontSize" className="block mb-2 text-sm font-medium text-gray-700">حجم الخط الأساسي (px)</label>
                                <Input label="" id="baseFontSize" type="number" value={settings.appearance.baseFontSize} onChange={handleAppearanceChange} />
                            </div>
                        </div>

                         <div className="pt-6 border-t grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="headerBgColor" className="block mb-2 text-sm font-medium text-gray-700">لون خلفية الهيدر</label>
                                <input type="color" id="headerBgColor" value={settings.appearance.headerBgColor} onChange={handleAppearanceChange} className="w-full h-10 p-1 border border-gray-300 rounded-lg cursor-pointer"/>
                            </div>
                             <div>
                                <label htmlFor="footerBgColor" className="block mb-2 text-sm font-medium text-gray-700">لون خلفية الفوتر</label>
                                <input type="color" id="footerBgColor" value={settings.appearance.footerBgColor} onChange={handleAppearanceChange} className="w-full h-10 p-1 border border-gray-300 rounded-lg cursor-pointer"/>
                            </div>
                        </div>

                        <div className="pt-6 border-t">
                            <h2 className="text-xl font-bold text-gray-700 mb-4">قائمة التنقل (Header Menu)</h2>
                            <div className="space-y-4">
                                {settings.appearance.menuItems.map((item, index) => (
                                    <div key={item.id} className="grid grid-cols-12 gap-2 items-center p-2 bg-gray-50 rounded">
                                        <div className="col-span-5">
                                            <Input label={`النص ${index + 1}`} id={`menu-label-${index}`} value={item.label} onChange={(e) => handleMenuItemChange(index, 'label', e.target.value)} />
                                        </div>
                                        <div className="col-span-6">
                                            <Input label={`الرابط ${index + 1}`} id={`menu-link-${index}`} value={item.link} onChange={(e) => handleMenuItemChange(index, 'link', e.target.value)} />
                                        </div>
                                        <div className="col-span-1 text-center">
                                            <button type="button" onClick={() => handleRemoveMenuItem(index)} className="text-red-500 hover:text-red-700 mt-6" title="حذف العنصر">
                                                <TrashIcon className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <Button type="button" variant="secondary" size="sm" onClick={handleAddNewMenuItem} className="mt-4">
                                إضافة عنصر جديد
                            </Button>
                        </div>

                    </div>
                )}

                <div className="flex justify-end items-center gap-4 pt-4 border-t mt-6">
                    <Button type="submit" disabled={isSaving}>
                        {isSaving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default AdminSettingsPage;