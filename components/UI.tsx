import React, { useState, useRef } from 'react';
import type { Listing, User } from '../types';
import { EscrowStatus } from '../types';
import { Link } from 'react-router-dom';
import { CheckCircleIcon, ChartBarIcon, UsersIcon, ChevronDownIcon } from './Icons';
import { trackEvent } from '../services/analytics';

// --- Atomic Components ---

export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'danger' | 'outline', size?: 'sm' | 'md' }> = ({ children, className, variant = 'primary', size = 'md', ...props }) => {
    const baseClasses = "rounded-lg font-bold shadow-md transition-all transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100";
    const sizeClasses = {
        md: "px-6 py-2.5 text-sm",
        sm: "px-3 py-1.5 text-xs",
    };
    const variantClasses = {
        primary: 'bg-[var(--primary-color)] text-white hover:opacity-90 focus:ring-[var(--primary-color)]',
        secondary: 'bg-gray-200 text-gray-800 hover:bg-gray-300 focus:ring-gray-400',
        danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
        outline: 'bg-transparent border-2 border-[var(--primary-color)] text-[var(--primary-color)] hover:bg-[var(--primary-color)] hover:text-white focus:ring-[var(--primary-color)]',
    };
    return (
        <button className={`${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]} ${className}`} {...props}>
            {children}
        </button>
    );
};


export const Card: React.FC<{ children: React.ReactNode; className?: string, onMouseEnter?: () => void; onMouseLeave?: () => void; }> = ({ children, className, ...props }) => {
    return (
        <div className={`bg-white rounded-xl shadow-lg overflow-hidden ${className}`} {...props}>
            {children}
        </div>
    );
};

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, id, ...props }) => {
    return (
        <div>
            <label htmlFor={id} className="block mb-2 text-sm font-medium text-gray-700">{label}</label>
            <input id={id} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-[var(--primary-color)] focus:border-[var(--primary-color)] transition" {...props} />
        </div>
    );
};

export const TextArea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }> = ({ label, id, ...props }) => {
    return (
        <div>
            <label htmlFor={id} className="block mb-2 text-sm font-medium text-gray-700">{label}</label>
            <textarea id={id} rows={4} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-[var(--primary-color)] focus:border-[var(--primary-color)] transition" {...props}></textarea>
        </div>
    );
};

export const VerificationBadge = () => (
    <span className="flex items-center gap-1 bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
        <CheckCircleIcon className="w-4 h-4" />
        موقع موثق
    </span>
);


// --- Composite Components ---

export const ListingCard: React.FC<{ listing: Listing }> = ({ listing }) => {
    const hoverStartRef = useRef<number | null>(null);
    const primaryImage = listing.imageUrls && listing.imageUrls.length > 0 ? listing.imageUrls[0] : 'https://picsum.photos/seed/placeholder/800/600';

    const handleMouseEnter = () => {
        hoverStartRef.current = Date.now();
    };

    const handleMouseLeave = () => {
        if (hoverStartRef.current) {
            const duration = Date.now() - hoverStartRef.current;
            trackEvent('listing_hover_duration', {
                listingId: listing.id,
                listingTitle: listing.title,
                durationMs: duration,
            });
            hoverStartRef.current = null;
        }
    };
    
    const handleTrackClick = (clickedElement: 'image' | 'title' | 'button') => {
        trackEvent('view_details_click', {
            listingId: listing.id,
            listingTitle: listing.title,
            clickedElement,
        });
    };

    return (
        <Card 
            className="hover:shadow-2xl transition-shadow duration-300 flex flex-col"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            <Link to={`/listing/${listing.id}`} className="block relative" onClick={() => handleTrackClick('image')}>
                <img className="w-full h-48 object-cover" src={primaryImage} alt={listing.title} />
                <div className="absolute top-2 left-2 flex gap-2">
                   {listing.isVerified && <VerificationBadge />}
                </div>
            </Link>
            <div className="p-5 flex flex-col flex-grow">
                 <span className="text-xs font-semibold text-[var(--primary-color)]">{listing.category}</span>
                <h3 className="text-lg font-bold text-gray-900 mt-1 mb-3 flex-grow">
                    <Link to={`/listing/${listing.id}`} className="hover:text-[var(--primary-color)] line-clamp-2" onClick={() => handleTrackClick('title')}>{listing.title}</Link>
                </h3>
                
                <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm my-3">
                    <div className="flex items-center gap-2 text-gray-600">
                        <ChartBarIcon className="w-5 h-5 text-green-500" />
                        <div>
                           <span className="font-bold text-gray-800">${listing.stats.monthlyRevenue.toLocaleString('en-US')}</span>
                           <span className="text-xs text-gray-500">/شهرياً</span>
                        </div>
                    </div>
                     <div className="flex items-center gap-2 text-gray-600">
                        <UsersIcon className="w-5 h-5 text-[var(--primary-color)]" />
                         <div>
                           <span className="font-bold text-gray-800">{listing.stats.monthlyVisitors.toLocaleString('en-US')}</span>
                           <span className="text-xs text-gray-500">/شهرياً</span>
                        </div>
                    </div>
                </div>

                <div className="border-t pt-4 mt-2">
                    <div className="flex justify-between items-center mb-4">
                        <div className="flex items-center gap-2">
                            <img src={listing.seller.avatar} alt={listing.seller.name} className="w-8 h-8 rounded-full"/>
                            <span className="text-sm font-semibold text-gray-700">{listing.seller.name}</span>
                        </div>
                        <span className="text-xl font-extrabold text-gray-900">${listing.price.toLocaleString('en-US')}</span>
                    </div>
                    <Button onClick={() => {
                        handleTrackClick('button');
                        window.location.hash = `/listing/${listing.id}`;
                    }} className="w-full">
                        عرض التفاصيل
                    </Button>
                </div>
            </div>
        </Card>
    );
};


export const EscrowStatusBar: React.FC<{ status: EscrowStatus }> = ({ status }) => {
    const steps = [
        EscrowStatus.AWAITING_PAYMENT,
        EscrowStatus.PAYMENT_RECEIVED,
        EscrowStatus.TRANSFER_IN_PROGRESS,
        EscrowStatus.DELIVERY_CONFIRMED,
        EscrowStatus.COMPLETED
    ];
    const currentStepIndex = steps.indexOf(status);

    return (
        <div>
            <h4 className="text-lg font-bold mb-4">حالة الضمان</h4>
            <div className="flex items-center">
                {steps.map((step, index) => (
                    <React.Fragment key={step}>
                        <div className="flex flex-col items-center">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${index <= currentStepIndex ? 'bg-[var(--primary-color)] text-white' : 'bg-gray-300 text-gray-600'}`}>
                                {index < currentStepIndex ? '✔' : index + 1}
                            </div>
                            <p className={`mt-2 text-xs text-center ${index <= currentStepIndex ? 'text-gray-800 font-semibold' : 'text-gray-500'}`}>{step}</p>
                        </div>
                        {index < steps.length - 1 && (
                            <div className={`flex-1 h-1 mx-2 ${index < currentStepIndex ? 'bg-[var(--primary-color)]' : 'bg-gray-300'}`}></div>
                        )}
                    </React.Fragment>
                ))}
            </div>
        </div>
    );
};

export const Accordion: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="border border-gray-200 rounded-lg">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center p-4 text-right bg-gray-50 hover:bg-gray-100 focus:outline-none"
            >
                <span className="font-bold text-gray-800">{title}</span>
                <ChevronDownIcon className={`w-5 h-5 transition-transform transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
                <div className="p-4 border-t border-gray-200 bg-white">
                    {children}
                </div>
            )}
        </div>
    );
};