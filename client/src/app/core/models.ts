export interface Category {
    _id: string;
    name: string;
    slug: string;
    description?: string;
    image?: string;
}
export interface Product {
    _id: string;
    name: string;
    slug: string;
    description: string;
    brand?: string;
    category: Category | string;
    image: string;
    images?: string[];
    price: number;
    salePrice?: number | null;
    affiliateUrl?: string;
    featured: boolean;
    tags?: string[];
    createdAt?: string;
}
export interface ApiList<T> {
    success: boolean;
    data: T[];
    pagination?: { page: number; limit: number; total: number; pages: number };
}
