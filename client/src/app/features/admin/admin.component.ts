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
    template: `<section class="admin-page"><div class="admin-heading"><div><div class="eyebrow">CONTROL ROOM / OVERVIEW</div><h1>Your hub,<br><em>at a glance.</em></h1></div><button class="btn btn-outline" (click)="logout()">Sign out ↗</button></div><div class="stats-grid"><div class="stat-card"><span>LIVE PRODUCTS</span><b>{{stats.products||0}}</b></div><div class="stat-card"><span>CATEGORIES</span><b>{{stats.categories||0}}</b></div><div class="stat-card"><span>OUTBOUND CLICKS</span><b>{{stats.clicks||0}}</b></div><div class="stat-card"><span>FEATURED PICKS</span><b>{{stats.featured||0}}</b></div></div><div class="admin-tabs"><button [class.active]="tab==='products'" (click)="tab='products'">Products</button><button [class.active]="tab==='categories'" (click)="tab='categories'">Categories</button><button [class.active]="tab==='analytics'" (click)="tab='analytics';loadClicks()">Click analytics</button></div><div *ngIf="tab==='products'" class="admin-panel"><div class="panel-title"><h2>Product collection</h2><button class="btn btn-primary" (click)="newProduct()">＋ Add product</button></div><div class="admin-table"><div class="admin-row table-head"><span>PRODUCT</span><span>PRICE</span><span>STATUS</span><span>ACTIONS</span></div><div class="admin-row" *ngFor="let p of products"><span class="admin-product"><img [src]="p.image"><b>{{p.name}}</b></span><span>{{p.price|currency:'INR':'symbol':'1.0-0'}}</span><span>{{p.featured?'✳ Featured':'Standard'}}</span><span><button (click)="editProduct(p)">Edit</button><button class="danger" (click)="removeProduct(p)">Archive</button></span></div></div><form *ngIf="productForm" class="editor-form" (ngSubmit)="saveProduct()"><h3>{{editingId?'Edit product':'New product'}}</h3><div class="form-grid"><label>Product name<input name="name" [(ngModel)]="draft.name" required minlength="2"></label><label>Brand<input name="brand" [(ngModel)]="draft.brand"></label><label>Category<select name="category" [(ngModel)]="draft.category" required><option value="">Choose category</option><option *ngFor="let c of categories" [value]="c._id">{{c.name}}</option></select></label><label>Image URL<input name="image" [(ngModel)]="draft.image" type="url" required></label><label>Price (₹)<input name="price" [(ngModel)]="draft.price" type="number" min="0" required></label><label>Sale price (₹)<input name="salePrice" [(ngModel)]="draft.salePrice" type="number" min="0"></label><label class="wide">Single affiliate URL<input name="affiliateUrl" [(ngModel)]="draft.affiliateUrl" type="url" required></label><label class="wide">Description<textarea name="description" [(ngModel)]="draft.description" required></textarea></label><label><input type="checkbox" name="featured" [(ngModel)]="draft.featured"> Featured product</label></div><div class="form-actions"><button type="button" class="btn btn-outline" (click)="productForm=false">Cancel</button><button class="btn btn-primary" [disabled]="saving">{{saving?'Saving…':'Save product ↗'}}</button></div><p class="form-error">{{formError}}</p></form></div><div *ngIf="tab==='categories'" class="admin-panel"><div class="panel-title"><h2>Manage categories</h2></div><form class="inline-form" (ngSubmit)="addCategory()"><input name="categoryName" [(ngModel)]="categoryName" placeholder="New category name" required minlength="2"><button class="btn btn-primary">Add category ＋</button></form><div class="category-admin" *ngFor="let c of categories"><span>{{c.name}}</span><button class="danger" (click)="removeCategory(c)">Archive</button></div></div><div *ngIf="tab==='analytics'" class="admin-panel"><h2>Outbound click activity</h2><p class="muted">Tracked affiliate visits. Unique visitor identity is not stored.</p><div class="admin-row table-head"><span>PRODUCT</span><span>CLICKS</span><span> </span><span> </span></div><div class="admin-row" *ngFor="let c of clickData"><b>{{c.name}}</b><span>{{c.clicks}}</span><span></span><span></span></div></div></section>`,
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
