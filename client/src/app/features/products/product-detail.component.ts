import { Component, OnInit, signal } from "@angular/core";
import { CommonModule } from "@angular/common";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { ApiService } from "../../core/api.service";
import { Product } from "../../core/models";
import { Title, Meta } from "@angular/platform-browser";
import { CarouselComponent } from '../../shared/carosel/carosel.component';
@Component({
    standalone: true,
    selector: "app-product-detail",
    imports: [CommonModule, RouterLink, CarouselComponent],
    templateUrl: "./product-detail.component.html",
    styleUrls: ["./product-detail.component.css"],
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
