import { Component, OnInit, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { ApiService } from "../../core/api.service";
import { Product } from "../../core/models";
import { Title, Meta } from "@angular/platform-browser";
@Component({
    standalone: true,
    selector: "app-product-detail",
    imports: [CommonModule, RouterLink],
    template: `<div class="detail-wrap" *ngIf="product() as p"><a routerLink="/" class="back-link">← Back to all finds</a><div class="detail-grid"><div class="detail-image"><img [src]="p.image" [alt]="p.name"></div><div class="detail-copy"><div class="eyebrow">{{categoryName(p.category)}} / CURATED PICK</div><h1>{{p.name}}</h1><p class="detail-brand">{{p.brand}}</p><p class="detail-description">{{p.description}}</p><div class="detail-price"><strong>{{(p.salePrice||p.price)|currency:'INR':'symbol':'1.0-0'}}</strong><del *ngIf="p.salePrice">{{p.price|currency:'INR':'symbol':'1.0-0'}}</del></div><a class="btn btn-primary shop-now" [href]="api.trackUrl(p._id)" target="_blank" rel="nofollow sponsored noopener">View at retailer ↗</a><p class="affiliate-note">Affiliate disclosure: We may earn a commission from qualifying purchases made through this link, at no extra cost to you.</p></div></div></div><div *ngIf="!product()" class="empty-state">{{error}}</div>`,
})
export class ProductDetailComponent implements OnInit {
    product = signal<Product | null>(null);
    error = "Loading product…";
    constructor(
        private route: ActivatedRoute,
        public api: ApiService,
        private title: Title,
        private meta: Meta,
    ) {}
    ngOnInit() {
        this.route.paramMap.subscribe((m) => {
            const slug = m.get("slug") || "";
            this.api.product(slug).subscribe({
                next: (r) => {
                    this.product.set(r.data);
                    this.title.setTitle(
                        `${r.data.name} | Affiliate Shopping Hub`,
                    );
                    this.meta.updateTag({
                        name: "description",
                        content: r.data.description.slice(0, 155),
                    });
                },
                error: () => (this.error = "This product could not be found."),
            });
        });
    }
    categoryName(c: any) {
        return typeof c === "object" ? c?.name : "Curated";
    }
}
