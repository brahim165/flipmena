
import React, { useState, useEffect } from 'react';
import * as api from '../../services/api';
import type { User } from '../../types';
import { TrashIcon } from '../../components/Icons';

const AdminUsersPage = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const fetchUsers = async () => {
        setIsLoading(true);
        try {
            const data = await api.apiGetAllUsers();
            setUsers(data);
        } catch (error) {
            console.error("Failed to fetch users", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleDelete = async (userId: string, userName: string) => {
        if (window.confirm(`هل أنت متأكد من رغبتك في حذف المستخدم "${userName}"؟`)) {
            try {
                await api.apiDeleteUser(userId);
                fetchUsers(); // Refresh list
            } catch (error: any) {
                alert(`فشل حذف المستخدم: ${error.message}`);
                console.error(error);
            }
        }
    };

    if (isLoading) {
        return <div>جاري تحميل المستخدمين...</div>;
    }

    return (
        <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-6">إدارة المستخدمين</h1>
            <div className="bg-white shadow-md rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full text-sm text-right text-gray-500">
                        <thead className="bg-gray-50 text-xs text-gray-700 uppercase">
                            <tr>
                                <th scope="col" className="px-6 py-3">المستخدم</th>
                                <th scope="col" className="px-6 py-3">البريد الإلكتروني</th>
                                <th scope="col" className="px-6 py-3">الدور</th>
                                <th scope="col" className="px-6 py-3">إجراءات</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(user => (
                                <tr key={user.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900 flex items-center gap-3">
                                        <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full" />
                                        <span>{user.name}</span>
                                    </td>
                                    <td className="px-6 py-4">{user.email}</td>
                                    <td className="px-6 py-4">
                                        {user.role === 'admin' 
                                            ? <span className="bg-green-100 text-green-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full">أدمن</span>
                                            : <span className="bg-gray-100 text-gray-800 text-xs font-medium mr-2 px-2.5 py-0.5 rounded-full">مستخدم</span>
                                        }
                                    </td>
                                    <td className="px-6 py-4">
                                        <button 
                                            className="text-gray-500 hover:text-red-600 disabled:opacity-50 disabled:cursor-not-allowed" 
                                            onClick={() => handleDelete(user.id, user.name)}
                                            disabled={user.role === 'admin'}
                                            title={user.role === 'admin' ? 'لا يمكن حذف الأدمن' : 'حذف المستخدم'}
                                        >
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

export default AdminUsersPage;
