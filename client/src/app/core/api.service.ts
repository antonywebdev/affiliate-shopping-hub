import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { environment } from "../../environments/environment";
import { Category, Product } from "./models";
import { Observable } from "rxjs";
@Injectable({ providedIn: "root" })
export class ApiService {
    private http = inject(HttpClient);
    private base = environment.apiUrl;
    products(filters: Record<string, string | number | boolean> = {}) {
        let p = new HttpParams();
        Object.entries(filters).forEach(([k, v]) => {
            if (v !== "" && v !== undefined && v !== null)
                p = p.set(k, String(v));
        });
        return this.http.get<any>(`${this.base}/products`, { params: p });
    }
    featured() {
        return this.http.get<any>(`${this.base}/products/featured`);
    }
    product(slug: string) {
        return this.http.get<any>(`${this.base}/products/${slug}`);
    }
    categories() {
        return this.http.get<any>(`${this.base}/categories`);
    }
    login(email: string, password: string) {
        return this.http.post<any>(`${this.base}/auth/login`, {
            email,
            password,
        });
    }
    dashboard() {
        return this.http.get<any>(`${this.base}/admin/dashboard`);
    }
    clicks() {
        return this.http.get<any>(`${this.base}/admin/clicks`);
    }
    saveProduct(data: any, id?: string) {
        return id
            ? this.http.put<any>(`${this.base}/products/${id}`, data)
            : this.http.post<any>(`${this.base}/products`, data);
    }
    deleteProduct(id: string) {
        return this.http.delete<any>(`${this.base}/products/${id}`);
    }
    saveCategory(data: any, id?: string) {
        return id
            ? this.http.put<any>(`${this.base}/categories/${id}`, data)
            : this.http.post<any>(`${this.base}/categories`, data);
    }
    deleteCategory(id: string) {
        return this.http.delete<any>(`${this.base}/categories/${id}`);
    }
    trackUrl(id: string) {
        return `${this.base}/track/${id}`;
    }
}
