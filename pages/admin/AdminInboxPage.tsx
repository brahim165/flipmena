import React, { useState, useEffect } from 'react';
import * as api from '../../services/api';
import type { ContactSubmission } from '../../types';
import { TrashIcon, EyeIcon, EnvelopeIcon, PaperAirplaneIcon } from '../../components/Icons';

const AdminInboxPage = () => {
    const [submissions, setSubmissions] = useState<ContactSubmission[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedSubmission, setSelectedSubmission] = useState<ContactSubmission | null>(null);
    const [replyingTo, setReplyingTo] = useState<ContactSubmission | null>(null);
    const [replyMessage, setReplyMessage] = useState('');
    const [isSending, setIsSending] = useState(false);

    const fetchSubmissions = async () => {
        setIsLoading(true);
        try {
            const data = await api.apiGetContactSubmissions();
            setSubmissions(data);
        } catch (error) {
            console.error("Failed to fetch contact submissions", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchSubmissions();
    }, []);

    const handleMarkAsRead = async (id: string) => {
        try {
            await api.apiMarkContactSubmissionAsRead(id);
            setSubmissions(prev =>
                prev.map(s => (s.id === id ? { ...s, isRead: true } : s))
            );
            if (selectedSubmission?.id === id) {
                setSelectedSubmission(prev => prev ? { ...prev, isRead: true } : null);
            }
        } catch (error) {
            alert("فشل تحديد الرسالة كمقروءة.");
            console.error(error);
        }
    };

    const handleDelete = async (id: string, subject: string) => {
        if (window.confirm(`هل أنت متأكد من رغبتك في حذف الرسالة "${subject}"؟`)) {
            try {
                await api.apiDeleteContactSubmission(id);
                fetchSubmissions(); // Refresh list
                if (selectedSubmission?.id === id) {
                    setSelectedSubmission(null);
                }
            } catch (error) {
                alert("فشل حذف الرسالة.");
                console.error(error);
            }
        }
    };
    
    const handleSendReply = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!replyingTo || !replyMessage) return;

        setIsSending(true);
        try {
            await api.apiSendReply(
                replyingTo.email,
                `Re: ${replyingTo.subject}`,
                replyMessage
            );
            alert('تم إرسال الرد بنجاح! (تحقق من الكونسول)');
            setReplyMessage('');
            setReplyingTo(null);
            // Mark as read after replying
            if (!replyingTo.isRead) {
                handleMarkAsRead(replyingTo.id);
            }
        } catch (error) {
            alert('فشل إرسال الرد.');
            console.error(error);
        } finally {
            setIsSending(false);
        }
    };

    if (isLoading) {
        return <div>جاري تحميل الرسائل...</div>;
    }

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">صندوق الوارد</h1>
            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                {submissions.length > 0 ? (
                    submissions.map(submission => (
                        <div key={submission.id} className={`border-b last:border-b-0 ${selectedSubmission?.id === submission.id ? 'bg-blue-50' : 'hover:bg-gray-50'}`}>
                            <div 
                                className="grid grid-cols-12 gap-4 px-6 py-4 cursor-pointer"
                                onClick={() => {
                                    setSelectedSubmission(submission.id === selectedSubmission?.id ? null : submission);
                                    if (replyingTo && replyingTo.id !== submission.id) {
                                        setReplyingTo(null);
                                        setReplyMessage('');
                                    }
                                }}
                            >
                                <div className="col-span-3 flex items-center gap-2">
                                    {!submission.isRead && <div className="w-2.5 h-2.5 bg-blue-500 rounded-full flex-shrink-0"></div>}
                                    <span className={`truncate ${!submission.isRead ? 'font-bold text-gray-900' : 'text-gray-700'}`}>
                                        {submission.name}
                                    </span>
                                </div>
                                <div className="col-span-5">
                                    <p className={`truncate ${!submission.isRead ? 'font-bold text-gray-900' : 'text-gray-600'}`}>
                                        {submission.subject}
                                    </p>
                                </div>
                                <div className="col-span-2 text-xs text-gray-500 text-left">
                                    {new Date(submission.createdAt).toLocaleDateString('ar-EG', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </div>
                                <div className="col-span-2 flex justify-end items-center gap-4">
                                    {!submission.isRead && (
                                        <button 
                                            title="تحديد كمقروء" 
                                            onClick={(e) => { e.stopPropagation(); handleMarkAsRead(submission.id); }} 
                                            className="text-gray-400 hover:text-blue-600"
                                        >
                                            <EyeIcon className="w-5 h-5" />
                                        </button>
                                    )}
                                    <button 
                                        title="حذف" 
                                        onClick={(e) => { e.stopPropagation(); handleDelete(submission.id, submission.subject); }} 
                                        className="text-gray-400 hover:text-red-600"
                                    >
                                        <TrashIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                            {selectedSubmission?.id === submission.id && (
                                <div className="px-6 pb-6 pt-4 border-t bg-white">
                                    <div className="text-sm text-gray-600 mb-4">
                                        <p><strong>من:</strong> {selectedSubmission.name} &lt;{selectedSubmission.email}&gt;</p>
                                        <p><strong>الموضوع:</strong> {selectedSubmission.subject}</p>
                                    </div>
                                    <p className="text-gray-800 whitespace-pre-wrap bg-gray-50 p-4 rounded-md">{selectedSubmission.message}</p>
                                    <div className="mt-4 flex justify-end">
                                        <button
                                            onClick={() => {
                                                setReplyingTo(selectedSubmission);
                                                // Pre-fill with a polite closing for convenience
                                                setReplyMessage("\n\n--\nمع تحيات فريق فليب مينا");
                                            }}
                                            className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-800"
                                        >
                                            <EnvelopeIcon className="w-5 h-5" />
                                            <span>رد</span>
                                        </button>
                                    </div>
                                </div>
                            )}
                             {replyingTo?.id === submission.id && (
                                <div className="px-6 pb-6 pt-4 border-t bg-gray-50">
                                    <h4 className="font-bold text-gray-800 mb-2">الرد على {replyingTo.name}</h4>
                                    <form onSubmit={handleSendReply}>
                                        <div className="space-y-1 text-sm mb-4 bg-white p-2 border rounded-md">
                                            <p><strong>إلى:</strong> {replyingTo.email}</p>
                                            <p><strong>الموضوع:</strong> Re: {replyingTo.subject}</p>
                                        </div>
                                        <textarea
                                            value={replyMessage}
                                            onChange={(e) => setReplyMessage(e.target.value)}
                                            rows={6}
                                            className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                            placeholder="اكتب ردك هنا..."
                                            required
                                        />
                                        <div className="mt-4 flex justify-end gap-2">
                                            <button type="button" onClick={() => setReplyingTo(null)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300">
                                                إلغاء
                                            </button>
                                            <button type="submit" disabled={isSending} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-blue-300 flex items-center gap-2">
                                                <PaperAirplaneIcon className="w-4 h-4" />
                                                {isSending ? 'جاري الإرسال...' : 'إرسال الرد'}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            )}
                        </div>
                    ))
                ) : (
                    <p className="text-center text-gray-500 py-12">صندوق الوارد فارغ.</p>
                )}
            </div>
        </div>
    );
};

export default AdminInboxPage;