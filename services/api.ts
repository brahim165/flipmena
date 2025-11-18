
import type { User, Listing, Article, Review, WebsiteSettings, Page, Notification, Offer, OfferStatus, ContactSubmission } from '../types';
import { EscrowStatus } from '../types';
import { usersData, listingsData, reviewsData as mockReviews, websiteSettingsData, pagesData, notificationsData, contactSubmissionsData } from './mockData';
import { articlesData } from './mockBlogData';

let users: User[] = usersData;
let listings: Listing[] = listingsData;
let articles: Article[] = articlesData;
let reviews: { [listingId: string]: Review[] } = mockReviews;
let websiteSettings: WebsiteSettings = websiteSettingsData;
let pages: Page[] = pagesData;
let notifications: Notification[] = notificationsData;
let contactSubmissions: ContactSubmission[] = contactSubmissionsData;


// In-memory store for tokens
const passwordResetTokens = new Map<string, { userId: string; expires: number }>();
const otpStore = new Map<string, { code: string; expires: number }>();


const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const createNotification = (userId: string, text: string, link: string) => {
    const newNotification: Notification = {
        id: `notif-${Date.now()}-${Math.random()}`,
        userId,
        text,
        link,
        isRead: false,
        createdAt: new Date().toISOString(),
    };
    notifications.unshift(newNotification);
};

// --- OTP Generation ---
const generateOtp = (userId: string) => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = Date.now() + 600000; // OTP expires in 10 minutes
    otpStore.set(userId, { code, expires });
    console.log(`VERIFICATION CODE: For user ID ${userId}, the OTP is: ${code}`);
    return code;
};


// Auth
export const apiLogin = async (email: string, pass: string) => {
  await delay(500);
  const user = users.find(u => u.email === email);
  if (user) {
    if (user.status === 'unverified') {
        throw new Error("الحساب غير مفعل. يرجى التحقق من بريدك الإلكتروني للحصول على رمز التحقق (OTP).");
    }
    // In a real app, you'd verify the password
    return { token: `mock-jwt-for-${user.id}`, user };
  }
  throw new Error("Invalid credentials");
};

export const apiRegister = async (name: string, email: string, pass: string) => {
    await delay(500);
    if(users.some(u => u.email === email)) {
        throw new Error("User already exists");
    }
    const newUser: User = {
        id: `user-${Date.now()}`,
        name,
        email,
        avatar: `https://i.pravatar.cc/150?u=${Date.now()}`,
        status: 'unverified',
        role: 'user', // Default role
    };
    users.push(newUser);
    
    // Generate and "send" OTP
    generateOtp(newUser.id);
    
    // Notify admin
    const admin = users.find(u => u.role === 'admin');
    if (admin) {
        createNotification(admin.id, `مستخدم جديد سجل: ${name}`, '/admin/users');
    }

    return { user: newUser };
};


export const apiVerifyOtp = async (email: string, otp: string) => {
    await delay(700);
    const user = users.find(u => u.email === email);
    if (!user) {
        throw new Error("المستخدم غير موجود.");
    }

    const storedOtp = otpStore.get(user.id);
    if (!storedOtp || storedOtp.code !== otp || storedOtp.expires < Date.now()) {
        throw new Error("رمز التحقق غير صالح أو انتهت صلاحيته.");
    }

    // Activate user
    const userIndex = users.findIndex(u => u.id === user.id);
    users[userIndex].status = 'active';

    // Clean up OTP
    otpStore.delete(user.id);

    // Log the user in
    return { token: `mock-jwt-for-${user.id}`, user: users[userIndex] };
};

export const apiResendOtp = async (email: string) => {
    await delay(1000);
    const user = users.find(u => u.email === email);
    if (!user || user.status !== 'unverified') {
        throw new Error("لا يمكن إعادة إرسال الرمز لهذا الحساب.");
    }
    generateOtp(user.id);
    return { success: true };
};


export const apiForgotPassword = async (email: string): Promise<void> => {
    await delay(700);
    const user = users.find(u => u.email === email);
    if (!user) {
        // To prevent user enumeration, we don't throw an error here in a real app,
        // but for the mock, we will to make it clear.
        throw new Error("User with that email does not exist.");
    }

    const token = `reset-token-${Date.now()}-${Math.random()}`;
    const expires = Date.now() + 3600000; // Token expires in 1 hour

    passwordResetTokens.set(token, { userId: user.id, expires });

    // In a real app, you'd send an email. We'll log it to the console for testing.
    const resetLink = `/#/reset-password/${token}`;
    console.log(`PASSWORD RESET: Link for ${email}: ${resetLink}`);
};

export const apiResetPassword = async (token: string, newPassword: string): Promise<void> => {
    await delay(700);
    const tokenData = passwordResetTokens.get(token);

    if (!tokenData || tokenData.expires < Date.now()) {
        throw new Error("Invalid or expired password reset token.");
    }
    
    const userIndex = users.findIndex(u => u.id === tokenData.userId);
    if (userIndex === -1) {
        throw new Error("User not found.");
    }

    // In a real app, you would hash the newPassword and save it to the database.
    // For our mock, we just log the success.
    console.log(`PASSWORD RESET: Password for user ${users[userIndex].email} has been reset.`);

    // Invalidate the token after use
    passwordResetTokens.delete(token);
};


// Listings
export const apiGetListings = async () => {
  await delay(300);
  // Filter out drafts, undefined status is treated as active for legacy mock data
  return listings
    .filter(l => l.status === undefined || l.status === 'active')
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const apiGetListingById = async (id: string) => {
    await delay(300);
    const listing = listings.find(l => l.id === id);
    if (!listing) {
        throw new Error("Listing not found");
    }
    return listing;
};

export const apiAddListing = async (listingData: Omit<Listing, 'id' | 'createdAt' | 'seller'>, seller: User): Promise<Listing> => {
    await delay(700);
    const newListing: Listing = {
        ...listingData,
        id: `listing-${Date.now()}`,
        createdAt: new Date().toISOString(),
        seller,
        // Default status to active if not provided, but usually logic will pass 'draft' if unpaid
        status: listingData.status || 'active' 
    };
    listings.unshift(newListing);
    return newListing;
};

export const apiUpdateListing = async (listingId: string, updatedData: Partial<Omit<Listing, 'id' | 'seller' | 'createdAt'>>): Promise<Listing> => {
    await delay(700);
    const listingIndex = listings.findIndex(l => l.id === listingId);
    if (listingIndex === -1) {
        throw new Error("Listing not found");
    }

    const existingListing = listings[listingIndex];
    
    const newPrice = updatedData.price ?? existingListing.price;
    const newMonthlyRevenue = updatedData.stats?.monthlyRevenue ?? existingListing.stats.monthlyRevenue;
    const newProfitMargin = updatedData.stats?.profitMargin ?? existingListing.stats.profitMargin;

    const monthlyProfit = newMonthlyRevenue * (newProfitMargin / 100);
    const profitMultiple = monthlyProfit > 0 ? newPrice / (monthlyProfit * 12) : 0;
    const revenueMultiple = newMonthlyRevenue > 0 ? newPrice / (newMonthlyRevenue * 12) : 0;
    
    const updatedListing: Listing = {
        ...existingListing,
        ...updatedData,
        stats: {
            ...existingListing.stats,
            ...(updatedData.stats || {}),
            profitMultiple: parseFloat(profitMultiple.toFixed(1)),
            revenueMultiple: parseFloat(revenueMultiple.toFixed(1)),
        },
        details: {
            ...existingListing.details,
            ...updatedData.details
        }
    };

    listings[listingIndex] = updatedListing;
    return updatedListing;
};

export const apiGetUserListings = async (userId: string) => {
    await delay(300);
    // Return ALL listings for the user, including drafts
    return listings.filter(l => l.seller.id === userId);
};

export const apiGetUserPurchases = async (userId: string) => {
    await delay(300);
    return listings.filter(l => l.escrow?.buyerId === userId);
}


// Escrow
export const apiStartEscrow = async (listingId: string, buyerId: string) => {
    await delay(500);
    const listingIndex = listings.findIndex(l => l.id === listingId);
    if (listingIndex > -1) {
        listings[listingIndex] = {
            ...listings[listingIndex],
            escrow: {
                status: EscrowStatus.AWAITING_PAYMENT,
                buyerId,
            }
        };
        return listings[listingIndex];
    }
    throw new Error("Listing not found");
};

export const apiUpdateEscrowStatus = async (listingId: string, newStatus: EscrowStatus) => {
     await delay(500);
    const listingIndex = listings.findIndex(l => l.id === listingId);
    const listing = listings[listingIndex];
    if (listingIndex > -1 && listing.escrow) {
        listing.escrow.status = newStatus;
        
        if (newStatus === EscrowStatus.COMPLETED) {
            // Notify buyer and seller
            createNotification(listing.escrow.buyerId, `اكتملت عملية شراء "${listing.title}" بنجاح!`, `/dashboard`);
            createNotification(listing.seller.id, `اكتملت عملية بيع "${listing.title}" بنجاح!`, `/dashboard`);
        }

        return listing;
    }
    throw new Error("Escrow not found");
}

// Offers
export const apiMakeOffer = async (listingId: string, amount: number, buyer: User): Promise<Offer> => {
    await delay(600);
    const listingIndex = listings.findIndex(l => l.id === listingId);
    if (listingIndex === -1) {
        throw new Error("Listing not found");
    }

    const newOffer: Offer = {
        id: `offer-${Date.now()}`,
        buyer,
        amount,
        status: 'pending',
        createdAt: new Date().toISOString(),
    };

    if (!listings[listingIndex].offers) {
        listings[listingIndex].offers = [];
    }
    listings[listingIndex].offers!.unshift(newOffer);

    createNotification(
        listings[listingIndex].seller.id,
        `لديك عرض جديد بقيمة $${amount.toLocaleString('en-US')} على "${listings[listingIndex].title}"`,
        '/dashboard'
    );

    return newOffer;
};

export const apiRespondToOffer = async (listingId: string, offerId: string, response: 'accepted' | 'declined' | 'countered', counterAmount?: number): Promise<Listing> => {
    await delay(800);
    const listingIndex = listings.findIndex(l => l.id === listingId);
    if (listingIndex === -1) {
        throw new Error("Listing not found");
    }

    const listing = listings[listingIndex];
    if (!listing.offers) {
        throw new Error("No offers found for this listing");
    }

    const offerIndex = listing.offers.findIndex(o => o.id === offerId);
    if (offerIndex === -1) {
        throw new Error("Offer not found");
    }
    
    const offer = listing.offers[offerIndex];

    if (response === 'accepted') {
        offer.status = 'accepted';
        // Decline all other pending offers
        listing.offers.forEach(o => {
            if (o.id !== offerId && o.status === 'pending') {
                o.status = 'declined';
            }
        });
        // Update listing price and start escrow
        listing.price = offer.amount;
        listing.escrow = {
            status: EscrowStatus.AWAITING_PAYMENT,
            buyerId: offer.buyer.id,
        };
        createNotification(offer.buyer.id, `تم قبول عرضك لشراء "${listing.title}"! يرجى المتابعة للدفع.`, '/dashboard');
    } else if (response === 'declined') {
        offer.status = 'declined';
        createNotification(offer.buyer.id, `تم رفض عرضك لشراء "${listing.title}".`, '/dashboard');
    } else if (response === 'countered' && counterAmount) {
        offer.status = 'countered';
        offer.counterAmount = counterAmount;
        createNotification(offer.buyer.id, `لديك عرض مضاد بقيمة $${counterAmount.toLocaleString('en-US')} على "${listing.title}".`, '/dashboard');
    }
    
    listings[listingIndex] = listing;
    return listing;
};


// Reviews
export const apiGetReviewsForListing = async (listingId: string): Promise<Review[]> => {
    await delay(400);
    return reviews[listingId] || [];
}

export const apiAddReview = async (
    listingId: string, 
    reviewData: { rating: number; comment: string }, 
    author: User
): Promise<Review> => {
    await delay(600);
    const newReview: Review = {
        id: `review-${Date.now()}`,
        author: {
            id: author.id,
            name: author.name,
            avatar: author.avatar
        },
        rating: reviewData.rating,
        comment: reviewData.comment,
        createdAt: new Date().toISOString(),
    };
    
    if (!reviews[listingId]) {
        reviews[listingId] = [];
    }
    reviews[listingId].unshift(newReview);
    
    return newReview;
}


// Blog
export const apiGetArticles = async (): Promise<Article[]> => {
    await delay(300);
    return [...articles].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export const apiGetArticleBySlug = async (slug: string): Promise<Article> => {
    await delay(300);
    const article = articles.find(a => a.slug === slug);
    if (!article) {
        throw new Error("Article not found");
    }
    return article;
}

export const apiUpdateArticle = async (slug: string, updatedData: Partial<Omit<Article, 'id'>>): Promise<Article> => {
    await delay(600);
    const articleIndex = articles.findIndex(a => a.slug === slug);
    if (articleIndex === -1) {
        throw new Error("Article not found");
    }
    
    const updatedArticle = {
        ...articles[articleIndex],
        ...updatedData,
    };
    
    articles[articleIndex] = updatedArticle;
    
    return updatedArticle;
};

// --- Contact Form ---
export const apiSendContactMessage = async (formData: { name: string; email: string; subject: string; message: string }) => {
    await delay(1000);
    
    const newSubmission: ContactSubmission = {
        id: `sub-${Date.now()}`,
        ...formData,
        isRead: false,
        createdAt: new Date().toISOString(),
    };
    contactSubmissions.unshift(newSubmission);
    
    console.log("--- CONTACT FORM SUBMISSION SAVED ---", newSubmission);
    return { success: true };
};

export const apiSendReply = async (to: string, subject: string, body: string) => {
    await delay(1000);
    console.log("--- EMAIL REPLY SENT (SIMULATED) ---");
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body:\n${body}`);
    console.log("------------------------------------");
    return { success: true };
};


// --- Notifications ---
export const apiGetNotificationsForUser = async (userId: string): Promise<Notification[]> => {
    await delay(400);
    return notifications
        .filter(n => n.userId === userId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const apiMarkNotificationAsRead = async (notificationId: string): Promise<Notification> => {
    await delay(200);
    const index = notifications.findIndex(n => n.id === notificationId);
    if (index > -1) {
        notifications[index].isRead = true;
        return { ...notifications[index] };
    }
    throw new Error("Notification not found");
};

export const apiMarkAllNotificationsAsRead = async (userId: string): Promise<void> => {
    await delay(300);
    notifications.forEach(n => {
        if (n.userId === userId && !n.isRead) {
            n.isRead = true;
        }
    });
};


// --- Admin Panel APIs ---

export const apiGetAllUsers = async (): Promise<User[]> => {
    await delay(300);
    return [...users];
}

export const apiDeleteUser = async (userId: string): Promise<void> => {
    await delay(500);
    // Don't delete the admin user
    if (userId === 'user-1') {
        throw new Error("Cannot delete admin user.");
    }
    users = users.filter(u => u.id !== userId);
}

export const apiDeleteListing = async (listingId: string): Promise<void> => {
    await delay(500);
    listings = listings.filter(l => l.id !== listingId);
}

export const apiDeleteArticle = async (articleId: string): Promise<void> => {
    await delay(500);
    articles = articles.filter(a => a.id !== articleId);
}

export const apiAddArticle = async (articleData: Omit<Article, 'id' | 'createdAt' | 'author' | 'faq'>): Promise<Article> => {
    await delay(700);
    const newArticle: Article = {
        ...articleData,
        id: `blog-${Date.now()}`,
        createdAt: new Date().toISOString(),
        author: {
            name: 'فريق فليب مينا', // Hardcoded admin author
            avatar: 'https://i.pravatar.cc/150?u=team'
        }
    };
    articles.unshift(newArticle);
    return newArticle;
};

// Pages Management
export const apiGetPages = async (): Promise<Page[]> => {
    await delay(300);
    return [...pages].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export const apiGetPageBySlug = async (slug: string): Promise<Page> => {
    await delay(300);
    const page = pages.find(p => p.slug === slug);
    if (!page) {
        throw new Error("Page not found");
    }
    return page;
}

export const apiAddPage = async (pageData: Omit<Page, 'id' | 'createdAt' | 'updatedAt'>): Promise<Page> => {
    await delay(700);
    const newPage: Page = {
        ...pageData,
        id: `page-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    };
    pages.unshift(newPage);
    return newPage;
};

export const apiUpdatePage = async (pageId: string, pageData: Partial<Omit<Page, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Page> => {
    await delay(600);
    const pageIndex = pages.findIndex(p => p.id === pageId);
    if (pageIndex === -1) {
        throw new Error("Page not found");
    }

    const updatedPage = {
        ...pages[pageIndex],
        ...pageData,
        updatedAt: new Date().toISOString(),
    };
    pages[pageIndex] = updatedPage;
    return updatedPage;
};

export const apiDeletePage = async (pageId: string): Promise<void> => {
    await delay(500);
    pages = pages.filter(p => p.id !== pageId);
}


export const apiGetWebsiteSettings = async (): Promise<WebsiteSettings> => {
    await delay(200);
    return { ...websiteSettings };
};

export const apiUpdateWebsiteSettings = async (settings: WebsiteSettings): Promise<WebsiteSettings> => {
    await delay(600);
    websiteSettings = { ...settings };
    return { ...websiteSettings };
};

// Contact Submissions
export const apiGetContactSubmissions = async (): Promise<ContactSubmission[]> => {
    await delay(400);
    return [...contactSubmissions].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const apiMarkContactSubmissionAsRead = async (id: string): Promise<ContactSubmission> => {
    await delay(200);
    const index = contactSubmissions.findIndex(s => s.id === id);
    if (index > -1) {
        contactSubmissions[index].isRead = true;
        return { ...contactSubmissions[index] };
    }
    throw new Error("Submission not found");
};

export const apiDeleteContactSubmission = async (id: string): Promise<void> => {
    await delay(500);
    contactSubmissions = contactSubmissions.filter(s => s.id !== id);
};
