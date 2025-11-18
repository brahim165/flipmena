
import React, { useEffect, useState, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { ListingCard, Card, Input } from '../components/UI';
import type { Listing } from '../types';

const ListingFilter = ({ onFilterChange, listings }: { onFilterChange: (filters: any) => void, listings: Listing[] }) => {
    const [category, setCategory] = useState('');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    
    const uniqueCategories = useMemo(() => {
      const categories = new Set(listings.map(l => l.category));
      return Array.from(categories).sort();
    }, [listings]);

    const handleApply = () => {
        onFilterChange({ category, minPrice, maxPrice });
    };

    return (
        <Card className="p-5">
            <h3 className="text-lg font-bold mb-4">تصفية النتائج</h3>
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700">التصنيف</label>
                    <select value={category} onChange={e => setCategory(e.target.value)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-[var(--primary-color)] focus:border-[var(--primary-color)] sm:text-sm rounded-md">
                        <option value="">الكل</option>
                        {uniqueCategories.map(cat => (
                            <option key={cat} value={cat}>{cat}</option>
                        ))}
                    </select>
                </div>
                <div className="flex gap-2">
                    <Input label="أقل سعر" type="number" placeholder="0" value={minPrice} onChange={e => setMinPrice(e.target.value)} />
                    <Input label="أعلى سعر" type="number" placeholder="5000" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} />
                </div>
                <button onClick={handleApply} className="w-full bg-[var(--primary-color)] text-white py-2 rounded-md hover:opacity-90">تطبيق</button>
            </div>
        </Card>
    );
}

const ListingsPage = () => {
    const { listings, fetchListings, searchTerm } = useAppContext();
    const [filters, setFilters] = useState({});
    const [sort, setSort] = useState('newest');

    useEffect(() => {
        fetchListings();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const filteredAndSortedListings = useMemo(() => {
        let result: Listing[] = [...listings];
        
        // Search term filter
        if (searchTerm) {
            result = result.filter(l => 
                l.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                l.description.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Other filters
        const { category, minPrice, maxPrice } = filters as any;
        if (category) {
            result = result.filter(l => l.category === category);
        }
        if (minPrice) {
            result = result.filter(l => l.price >= parseInt(minPrice));
        }
        if (maxPrice) {
            result = result.filter(l => l.price <= parseInt(maxPrice));
        }

        // Apply sort
        if (sort === 'newest') {
            result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        } else if (sort === 'price_asc') {
            result.sort((a, b) => a.price - b.price);
        } else if (sort === 'price_desc') {
            result.sort((a, b) => b.price - a.price);
        }

        return result;
    }, [listings, filters, sort, searchTerm]);

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <h1 className="text-3xl font-bold mb-6">تصفح المواقع المعروضة للبيع</h1>
            <div className="grid lg:grid-cols-4 gap-8">
                <aside className="lg:col-span-1">
                    <ListingFilter onFilterChange={setFilters} listings={listings} />
                </aside>
                <main className="lg:col-span-3">
                    <div className="flex justify-between items-center mb-4 p-4 bg-white rounded-lg shadow-sm">
                        <span>{filteredAndSortedListings.length} نتيجة</span>
                        <select value={sort} onChange={e => setSort(e.target.value)} className="border-gray-300 rounded-md">
                            <option value="newest">الأحدث أولاً</option>
                            <option value="price_asc">السعر: من الأقل للأعلى</option>
                            <option value="price_desc">السعر: من الأعلى للأقل</option>
                        </select>
                    </div>
                    {filteredAndSortedListings.length > 0 ? (
                        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {filteredAndSortedListings.map(listing => (
                                <ListingCard key={listing.id} listing={listing} />
                            ))}
                        </div>
                    ) : (
                         <div className="text-center py-20 bg-white rounded-lg shadow-sm">
                            <h2 className="text-xl font-semibold">لا توجد نتائج تطابق بحثك</h2>
                            <p className="text-gray-500 mt-2">حاول تغيير معايير التصفية أو البحث.</p>
                         </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default ListingsPage;
