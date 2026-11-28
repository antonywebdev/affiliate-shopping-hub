import { Component, OnInit, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { ApiService } from "../../core/api.service";
import { AuthService } from "../../core/auth.service";
import { Category, Product } from "../../core/models";
import { Router } from "@angular/router";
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
    draft: any = this.blank();
    constructor(
        private api: ApiService,
        private auth: AuthService,
        private router: Router,
    ) {}
    ngOnInit() {
        this.refresh();
    }
    blank() {
        return {
            name: "",
            brand: "",
            description: "",
            category: "",
            image: "",
            price: 0,
            salePrice: null,
            affiliateUrl: "",
            featured: false,
        };
    }
    refresh() {
        this.api.dashboard().subscribe((r) => (this.stats = r.data));
        this.api
            .products({ limit: 48 })
            .subscribe((r) => (this.products = r.data));
        this.api.categories().subscribe((r) => (this.categories = r.data));
    }
    newProduct() {
        this.editingId = "";
        this.draft = this.blank();
        this.formError = "";
        this.productForm = true;
    }
    editProduct(p: Product) {
        this.editingId = p._id;
        this.draft = {
            ...p,
            category:
                typeof p.category === "object" ? p.category._id : p.category,
        };
        this.formError = "";
        this.productForm = true;
    }
    saveProduct() {
        this.saving = true;
        const call = this.api.saveProduct(
            this.draft,
            this.editingId || undefined,
        );
        call.subscribe({
            next: () => {
                this.productForm = false;
                this.saving = false;
                this.refresh();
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
            this.api.deleteProduct(p._id).subscribe(() => this.refresh());
    }
    addCategory() {
        this.api.saveCategory({ name: this.categoryName }).subscribe({
            next: () => {
                this.categoryName = "";
                this.refresh();
            },
            error: (e) => alert(e.error?.message || "Could not add category"),
        });
    }
    removeCategory(c: Category) {
        if (confirm(`Archive ${c.name}?`))
            this.api.deleteCategory(c._id).subscribe(() => this.refresh());
    }
    loadClicks() {
        this.api.clicks().subscribe((r) => (this.clickData = r.data.byProduct));
    }
    logout() {
        this.auth.logout();
        this.router.navigate(["/admin/login"]);
    }
}
