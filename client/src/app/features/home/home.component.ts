import { Component, OnInit, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { ApiService } from "../../core/api.service";
import { Product, Category } from "../../core/models";
@Component({
    standalone: true,
    imports: [CommonModule, FormsModule, RouterLink],
    selector: "app-home",
    template: `<section class="hero"><div class="hero-copy"><div class="eyebrow"><span class="dot"></span> THE GOOD-FIND EDIT</div><h1>Find your next<br><em>favourite thing.</em></h1><p>Thoughtful picks, useful discoveries and products worth knowing about — all in one place.</p><div class="hero-actions"><a class="btn btn-primary" href="#explore">Explore products <span>↘</span></a><span class="hero-note">Curated for everyday living</span></div></div><div class="hero-art"><div class="art-orbit orbit-one"></div><div class="art-orbit orbit-two"></div><div class="art-card card-a"><span>01 / EDITOR'S PICK</span><b>Everyday<br>essentials.</b><i>✳</i></div><div class="art-card card-b"><span>THE LITTLE DETAILS</span><b>Better things<br>for better days.</b></div><div class="art-sticker">GOOD<br>FINDS<br><strong>↗</strong></div></div><div class="hero-index">01 — DISCOVER / 2026</div></section><section class="trust-strip"><span>CURATED DISCOVERY</span><i></i><span>HONEST RECOMMENDATIONS</span><i></i><span>SMARTER SHOPPING</span></section><section id="categories" class="section"><div class="section-head"><div><div class="eyebrow">BROWSE YOUR INTERESTS</div><h2>A little something<br><em>for every day.</em></h2></div><span class="section-count">01 / CATEGORIES</span></div><div class="category-row"><button *ngFor="let c of categories()" (click)="chooseCategory(c._id)" [class.selected]="category()===c._id">{{c.name}} <span>↗</span></button><button (click)="chooseCategory('')" [class.selected]="!category()">All picks <span>＋</span></button></div></section><section class="section explore" id="explore"><div class="section-head product-head"><div><div class="eyebrow">THE CURRENT SHORTLIST</div><h2>Good things,<br><em>right this way.</em></h2></div><span class="section-count">{{products().length}} / PICKS SHOWN</span></div><div class="filter-bar"><div class="search-box"><span>⌕</span><input [(ngModel)]="search" (keyup.enter)="load()" placeholder="Search products, brands, ideas..."><button (click)="load()">Search</button></div><select [(ngModel)]="sort" (change)="load()"><option value="newest">Recently added</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="name">Name</option></select><label class="price-filter">Min ₹ <input type="number" [(ngModel)]="minPrice" (change)="load()" placeholder="0"></label><label class="price-filter">Max ₹ <input type="number" [(ngModel)]="maxPrice" (change)="load()" placeholder="Any"></label></div><div class="product-grid"><article class="product-card" *ngFor="let p of products()"><a [routerLink]="['/products',p.slug]" class="product-image"><img [src]="p.image" [alt]="p.name" loading="lazy"><span *ngIf="p.featured" class="featured-tag">✳ FEATURED</span><span class="image-arrow">↗</span></a><div class="product-meta"><span>{{categoryName(p.category)}}</span><span>{{p.brand}}</span></div><a [routerLink]="['/products',p.slug]" class="product-name">{{p.name}}</a><p class="product-description">{{p.description}}</p><div class="product-bottom"><div><strong>{{(p.salePrice||p.price)|currency:'INR':'symbol':'1.0-0'}}</strong><del *ngIf="p.salePrice">{{p.price|currency:'INR':'symbol':'1.0-0'}}</del></div><a class="shop-link" [href]="api.trackUrl(p._id)" target="_blank" rel="nofollow sponsored noopener">Shop pick ↗</a></div></article></div><div class="empty-state" *ngIf="!products().length">No products match those filters. Try a different search.</div><div class="pagination" *ngIf="pages>1"><button (click)="previousPage()" [disabled]="page===1">← Previous</button><span>Page {{page}} of {{pages}}</span><button (click)="nextPage()" [disabled]="page===pages">Next →</button></div></section><section class="bottom-cta"><div><div class="eyebrow">A BETTER WAY TO BROWSE</div><h2>Less scrolling.<br><em>More finding.</em></h2></div><a href="#explore" class="btn btn-dark">Find your next pick ↗</a></section>`,
})
export class HomeComponent implements OnInit {
    products = signal<Product[]>([]);
    categories = signal<Category[]>([]);
    search = "";
    sort = "newest";
    category = signal("");
    minPrice = "";
    maxPrice = "";
    page = 1;
    pages = 1;
    constructor(public api: ApiService) {}
    ngOnInit() {
        this.api.categories().subscribe((r) => this.categories.set(r.data));
        this.load();
    }
    load() {
        const f: any = {
            search: this.search,
            sort: this.sort,
            page: this.page,
            limit: 12,
            category: this.category(),
            minPrice: this.minPrice,
            maxPrice: this.maxPrice,
        };
        this.api.products(f).subscribe((r) => {
            this.products.set(r.data);
            this.pages = r.pagination?.pages || 1;
        });
    }
    previousPage() {
        if (this.page > 1) {
            this.page--;
            this.load();
        }
    }
    nextPage() {
        if (this.page < this.pages) {
            this.page++;
            this.load();
        }
    }
    chooseCategory(id: string) {
        this.category.set(id);
        this.page = 1;
        this.load();
    }
    categoryName(c: any) {
        return typeof c === "object" ? c?.name : "Curated";
    }
}
