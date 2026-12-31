import { Component, OnInit, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { ApiService } from "../../core/api.service";
import { AuthService } from "../../core/auth.service";
import { Category, Product } from "../../core/models";
import { Router } from "@angular/router";
import * as XLSX from "xlsx";
import { forkJoin } from "rxjs";
@Component({
    standalone: true,
    selector: "app-admin",
    imports: [CommonModule, FormsModule],
    templateUrl: "./admin.component.html",
    styleUrls: ["./admin.component.css"],
})
export class AdminComponent implements OnInit {
    stats: any = {};
    products: Product[] = [];
    categories: Category[] = [];
    clickData: any[] = [];
    tab = "products";
    productForm = false;
    editingId = "";
    saving = false;
    formError = "";
    categoryName = "";
    bulkUploadEnabled = false;
    bulkRows: any[] = [];
    bulkErrors: string[] = [];
    bulkFileName = "";
    bulkUploading = false;
    bulkMessage = "";
    draft: any = this.blank();


// Server-side pagination
currentPage = 1;
pageSize = 10;
totalProducts = 0;
totalPagesVar = 0;
filters = {
    search: '',
    category: '',
    featured: '',
    minPrice: null as number | null,
    maxPrice: null as number | null,
    sort: 'newest'
};
    constructor(
        private api: ApiService,
        private auth: AuthService,
        private router: Router,
    ) {}
    ngOnInit() {
        this.loadProducts();
    }
    blank() {
        return {
            name: "",
            brand: "",
            description: "",
            category: "",
            image: "",
            images: [],
            imageUrlsText: "",
            price: 0,
            salePrice: null,
            affiliateUrl: "",
            featured: false,
        };
    }
    loadProducts(page: number = 1) {
    this.api.categories().subscribe((r) => {
        this.categories = r.data;
    });
    const params: any = {
        page,
        limit: this.pageSize,
        sort: this.filters.sort
    };

    // Search
    if (this.filters.search.trim()) {
        params.search = this.filters.search.trim();
    }

    // Category
    if (this.filters.category) {
        params.category = this.filters.category;
    }

    // Featured / Standard
    if (this.filters.featured !== '') {
        params.featured = this.filters.featured;
    }

    // Minimum price
    if (this.filters.minPrice !== null) {
        params.minPrice = this.filters.minPrice;
    }

    // Maximum price
    if (this.filters.maxPrice !== null) {
        params.maxPrice = this.filters.maxPrice;
    }
        this.api.dashboard().subscribe((r) => (this.stats = r.data));

    this.api.products(params).subscribe({
        next: (r: any) => {

            this.products = r.data || [];

            this.currentPage = r.pagination.page;
            this.pageSize = r.pagination.limit;
            this.totalProducts = r.pagination.total;
            this.totalPagesVar = r.pagination.pages;

        },
        error: (e) => {
            console.error('Product loading failed', e);
        }
    });
}
applyFilters() {

    if (
        this.filters.minPrice !== null &&
        this.filters.maxPrice !== null &&
        this.filters.minPrice > this.filters.maxPrice
    ) {
        alert('Minimum price cannot be greater than maximum price.');
        return;
    }

    this.loadProducts(1);
}

resetFilters() {

    this.filters = {
        search: '',
        category: '',
        featured: '',
        minPrice: null,
        maxPrice: null,
        sort: 'newest'
    };

    this.loadProducts(1);
}
    newProduct() {
        this.editingId = "";
        this.draft = this.blank();
        this.formError = "";
        this.productForm = true;
    }
    editProduct(p: Product) {
        this.editingId = p._id;
        const existingImages = Array.isArray((p as any).images)
            ? (p as any).images
            : (Array.isArray((p as any).image) ? (p as any).image : [p.image].filter(Boolean));
        this.draft = {
            ...p,
            images: existingImages,
            image: existingImages[0] || "",
            imageUrlsText: existingImages.join("\n"),
            category:
                typeof p.category === "object" ? p.category._id : p.category,
        };
        this.formError = "";
        this.productForm = true;
    }
    saveProduct() {
        this.saving = true;
        const images = this.parseImageUrls(this.draft.imageUrlsText || this.draft.image);
        const payload = { ...this.draft, images, image: images[0] || "" };
        delete payload.imageUrlsText;
        const call = this.api.saveProduct(
            payload,
            this.editingId || undefined,
        );
        call.subscribe({
            next: () => {
                this.productForm = false;
                this.saving = false;
                this.loadProducts();
            },
            error: (e) => {
                this.formError =
                    e.error?.errors?.join(", ") ||
                    e.error?.message ||
                    "Could not save";
                this.saving = false;
            },
        });
    }
    removeProduct(p: Product) {
        if (confirm(`Archive ${p.name}?`))
            this.api.deleteProduct(p._id).subscribe(() => this.loadProducts());
    }
    addCategory() {
        this.api.saveCategory({ name: this.categoryName }).subscribe({
            next: () => {
                this.categoryName = "";
                this.loadProducts();
            },
            error: (e) => alert(e.error?.message || "Could not add category"),
        });
    }
    removeCategory(c: Category) {
        if (confirm(`Archive ${c.name}?`))
            this.api.deleteCategory(c._id).subscribe(() => this.loadProducts());
    }

    downloadExcelTemplate() {
        const headers = [
            "name", "brand", "description", "category", "images",
            "price", "salePrice", "affiliateUrl", "featured"
        ];
        const sample = [
            {
                name: "Wireless Bluetooth Headphones",
                brand: "SoundMax",
                description: "Over-ear wireless headphones with deep bass and long battery life.",
                category: this.categories[0]?.name || "Electronics",
                images: "https://example.com/images/headphones-front.jpg | https://example.com/images/headphones-side.jpg | https://example.com/images/headphones-back.jpg",
                price: 2499,
                salePrice: 1799,
                affiliateUrl: "https://www.amazon.in/dp/EXAMPLE",
                featured: true
            },
            {
                name: "Cotton Printed Kurti",
                brand: "Fashion House",
                description: "Comfortable printed cotton kurti for everyday wear.",
                category: this.categories[1]?.name || this.categories[0]?.name || "Fashion",
                images: "https://example.com/images/kurti-front.jpg | https://example.com/images/kurti-back.jpg",
                price: 999,
                salePrice: 699,
                affiliateUrl: "https://www.meesho.com/example-product",
                featured: false
            }
        ];
        const ws = XLSX.utils.json_to_sheet(sample, { header: headers });
        ws["!cols"] = headers.map((h) => ({ wch: Math.max(14, h.length + 3) }));
        const instructions = [
            ["Column", "Required", "Description"],
            ["name", "Yes", "Product name"],
            ["brand", "No", "Brand name"],
            ["description", "Yes", "Product description"],
            ["category", "Yes", "Must exactly match an existing category name"],
            ["images", "Yes", "Multiple public image URLs separated by | (pipe). First URL is the main image."],
            ["price", "Yes", "Numeric original price"],
            ["salePrice", "No", "Numeric sale price; leave blank if not applicable"],
            ["affiliateUrl", "Yes", "Full affiliate product URL"],
            ["featured", "No", "TRUE/FALSE, YES/NO, or 1/0"]
        ];
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Products");
        XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(instructions), "Instructions");
        XLSX.writeFile(wb, "affiliate-products-template.xlsx");
    }

    /** Accept pipe, comma, semicolon, or newline separated image URLs. */
    parseImageUrls(value: unknown): string[] {
        if (Array.isArray(value)) return value.map((v) => String(v).trim()).filter(Boolean);
        return String(value ?? "")
            .split(/[|,;\n\r]+/)
            .map((url) => url.trim())
            .filter(Boolean);
    }

    onExcelSelected(event: Event) {
        const input = event.target as HTMLInputElement;
        const file = input.files?.[0];
        this.bulkRows = [];
        this.bulkErrors = [];
        this.bulkMessage = "";
        this.bulkFileName = file?.name || "";
        if (!file) return;
        if (!/\.xlsx?$/i.test(file.name)) {
            this.bulkErrors = ["Please select an Excel .xlsx or .xls file."];
            input.value = "";
            return;
        }
        const reader = new FileReader();
        reader.onload = () => {
            try {
                const workbook = XLSX.read(reader.result, { type: "array" });
                const sheet = workbook.Sheets[workbook.SheetNames[0]];
                const rows = XLSX.utils.sheet_to_json<Record<string, any>>(sheet, { defval: "" });
                if (!rows.length) {
                    this.bulkErrors = ["The first worksheet has no product rows."];
                    return;
                }
                this.bulkRows = rows.map((row, index) => {
                    const normalized: Record<string, any> = {};
                    Object.keys(row).forEach((key) => normalized[key.trim().toLowerCase()] = row[key]);
                    const categoryName = String(normalized["category"] || "").trim();
                    const category = this.categories.find(
                        (c) => c.name.toLowerCase() === categoryName.toLowerCase()
                    );
                    const featuredValue = String(normalized["featured"] ?? "").trim().toLowerCase();
                    const product = {
                        name: String(normalized["name"] || "").trim(),
                        brand: String(normalized["brand"] || "").trim(),
                        description: String(normalized["description"] || "").trim(),
                        category: category?._id || "",
                        images: this.parseImageUrls(normalized["images"] || normalized["image"] || ""),
                        image: this.parseImageUrls(normalized["images"] || normalized["image"] || "")[0] || "",
                        price: Number(normalized["price"]),
                        salePrice: normalized["saleprice"] === "" ? null : Number(normalized["saleprice"]),
                        affiliateUrl: String(normalized["affiliateurl"] || "").trim(),
                        featured: ["true", "yes", "1"].includes(featuredValue)
                    };
                    const rowErrors: string[] = [];
                    if (!product.name) rowErrors.push("name is required");
                    if (!product.description) rowErrors.push("description is required");
                    if (!category) rowErrors.push(`category "${categoryName}" does not match an existing category`);
                    if (!product.images.length) rowErrors.push("at least one image URL is required");
                    product.images.forEach((url: string, imageIndex: number) => {
                        if (!/^https?:\/\//i.test(url)) rowErrors.push(`image URL ${imageIndex + 1} must be a valid http(s) URL`);
                    });
                    if (!Number.isFinite(product.price) || product.price <= 0) rowErrors.push("price must be greater than 0");
                    if (normalized["saleprice"] !== "" &&
                        (!Number.isFinite(product.salePrice) || Number(product.salePrice) < 0)) {
                        rowErrors.push("salePrice must be a valid number");
                    }
                    if (product.salePrice !== null && product.salePrice > product.price) {
                        rowErrors.push("salePrice cannot be greater than price");
                    }
                    if (!/^https?:\/\//i.test(product.affiliateUrl)) rowErrors.push("affiliateUrl must be a valid http(s) URL");
                    if (rowErrors.length) this.bulkErrors.push(`Excel row ${index + 2}: ${rowErrors.join(", ")}`);
                    return { ...product, _rowNumber: index + 2, _valid: rowErrors.length === 0 };
                });
                this.bulkMessage = `${this.bulkRows.length} product row(s) read. ${this.bulkRows.filter(r => r._valid).length} valid.`;
            } catch {
                this.bulkErrors = ["Could not read this Excel file. Please use the provided template."];
            }
        };
        reader.readAsArrayBuffer(file);
    }

    uploadExcelProducts() {
        const validRows = this.bulkRows.filter((row) => row._valid);
        if (!validRows.length || this.bulkErrors.length) {
            this.bulkMessage = "Fix all Excel validation errors before uploading.";
            return;
        }
        if (!confirm(`Upload ${validRows.length} products to your store?`)) return;
        this.bulkUploading = true;
        const requests = validRows.map(({ _rowNumber, _valid, _categoryName, ...product }) =>
            this.api.saveProduct({ ...product, image: product.images[0] || "" })
        );
        forkJoin(requests).subscribe({
            next: () => {
                this.bulkUploading = false;
                this.bulkMessage = `Successfully uploaded ${validRows.length} products.`;
                this.bulkRows = [];
                this.bulkFileName = "";
                this.loadProducts();
            },
            error: (e) => {
                this.bulkUploading = false;
                this.bulkMessage = e.error?.message ||
                    "Bulk upload failed. Some earlier products may already have been saved; check the product list before retrying.";
            }
        });
    }

    loadClicks() {
        this.api.clicks().subscribe((r) => (this.clickData = r.data.byProduct));
    }
    logout() {
        this.auth.logout();
        this.router.navigate(["/admin/login"]);
    }

    get totalPages(): number {
    return Math.ceil(this.products.length / this.pageSize);
}

get paginatedProducts(): Product[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;

    return this.products.slice(
        startIndex,
        startIndex + this.pageSize
    );
}
changePage(page: number) {
    if (page < 1 || page > this.totalPagesVar) {
        return;
    }

    this.loadProducts(page);
}
changePageSize(size: number) {
    this.pageSize = size;
    this.loadProducts(1);
}

get pageNumbers(): number[] {
    return Array.from(
        { length: this.totalPagesVar },
        (_, index) => index + 1
    );
}

get startItem(): number {
    return this.totalProducts
        ? (this.currentPage - 1) * this.pageSize + 1
        : 0;
}

get endItem(): number {
    return Math.min(
        this.currentPage * this.pageSize,
        this.totalProducts
    );
}

// changePage(page: number) {
//     if (page < 1 || page > this.totalPagesVar) {
//         return;
//     }

//     this.loadProducts(page);
// }

// changePageSize(size: number) {
//     this.pageSize = size;
//     this.loadProducts(1);
// }

}
