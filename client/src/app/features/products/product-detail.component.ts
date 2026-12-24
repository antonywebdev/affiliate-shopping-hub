
import { Component, OnInit, signal, Inject } from "@angular/core";
import { CommonModule, DOCUMENT } from "@angular/common";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { ApiService } from "../../core/api.service";
import { Product } from "../../core/models";
import { Title, Meta } from "@angular/platform-browser";
import { CarouselComponent } from "../../shared/carosel/carosel.component";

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

    private readonly baseUrl =
        "https://affiliate-shopping-hub.vercel.app";

    constructor(
        private route: ActivatedRoute,
        public api: ApiService,
        private title: Title,
        private meta: Meta,
        @Inject(DOCUMENT) private document: Document
    ) {}

    ngOnInit() {
        this.route.paramMap.subscribe((m) => {
            const slug = m.get("slug") || "";

            this.product.set(null);
            this.error = "Loading product…";

            this.api.product(slug).subscribe({
                next: (r) => {
                    if (!r.data) {
                        this.error = "This product could not be found.";
                        return;
                    }

                    this.product.set(r.data);
                    this.updateProductSEO(r.data, slug);
                },
                error: () => {
                    this.error = "This product could not be found.";
                },
            });
        });
    }

    updateProductSEO(p: Product, routeSlug: string) {

        const productData = p as Product & {
            slug?: string;
            brand?: string;
            images?: unknown[];
            price?: number;
            salePrice?: number | null;
            description?: string;
        };

        const name = p.name || "Discover Products";

        // Clean HTML from product description
        const description = this.stripHTML(
            productData.description || name
        ).substring(0, 155);

        const slug = productData.slug || routeSlug;

        const canonicalUrl =
            `${this.baseUrl}/products/${encodeURIComponent(slug)}`;

        // Get product image safely
        const firstImage = productData.images?.[0];

        const imageUrl =
            typeof firstImage === "string"
                ? firstImage
                : firstImage && typeof firstImage === "object"
                    ? (firstImage as { url?: string; src?: string }).url ||
                      (firstImage as { src?: string }).src ||
                      ""
                    : "";

        // SEO title
        this.title.setTitle(
            `${name} | Affiliate Shopping Hub`
        );

        // Basic SEO metadata
        this.meta.updateTag({
            name: "description",
            content: description
        });

        this.meta.updateTag({
            name: "robots",
            content: "index, follow"
        });

        // Open Graph metadata
        this.meta.updateTag({
            property: "og:type",
            content: "product"
        });

        this.meta.updateTag({
            property: "og:site_name",
            content: "Affiliate Shopping Hub"
        });

        this.meta.updateTag({
            property: "og:title",
            content: name
        });

        this.meta.updateTag({
            property: "og:description",
            content: description
        });

        this.meta.updateTag({
            property: "og:url",
            content: canonicalUrl
        });

        if (imageUrl) {
            this.meta.updateTag({
                property: "og:image",
                content: imageUrl
            });
        }

        // Twitter metadata
        this.meta.updateTag({
            name: "twitter:card",
            content: imageUrl ? "summary_large_image" : "summary"
        });

        this.meta.updateTag({
            name: "twitter:title",
            content: name
        });

        this.meta.updateTag({
            name: "twitter:description",
            content: description
        });

        if (imageUrl) {
            this.meta.updateTag({
                name: "twitter:image",
                content: imageUrl
            });
        }

        // Canonical URL
        let canonical = this.document.querySelector(
            'link[rel="canonical"]'
        ) as HTMLLinkElement | null;

        if (!canonical) {
            canonical = this.document.createElement("link");
            canonical.rel = "canonical";
            this.document.head.appendChild(canonical);
        }

        canonical.href = canonicalUrl;

        // Product structured data
        const structuredData: Record<string, unknown> = {
            "@context": "https://schema.org",
            "@type": "Product",
            "name": name,
            "description": description,
            "url": canonicalUrl
        };

        if (imageUrl) {
            structuredData["image"] = [imageUrl];
        }

        if (productData.brand) {
            structuredData["brand"] = {
                "@type": "Brand",
                "name": productData.brand
            };
        }

        const price = Number(
            productData.salePrice ?? productData.price
        );

        if (Number.isFinite(price) && price > 0) {
            structuredData["offers"] = {
                "@type": "Offer",
                "priceCurrency": "INR",
                "price": price,
                "url": canonicalUrl
            };
        }

        // Create or update JSON-LD script
        let script = this.document.getElementById(
            "product-jsonld"
        ) as HTMLScriptElement | null;

        if (!script) {
            script = this.document.createElement("script");
            script.id = "product-jsonld";
            script.type = "application/ld+json";
            this.document.head.appendChild(script);
        }

        script.textContent = JSON.stringify(structuredData)
            .replace(/</g, "\\u003c");
    }

    private stripHTML(value: string): string {
        const element = this.document.createElement("div");
        element.innerHTML = value;
        return (element.textContent || element.innerText || "")
            .replace(/\s+/g, " ")
            .trim();
    }

    categoryName(c: any) {
        return typeof c === "object" ? c?.name : "Curated";
    }
}
