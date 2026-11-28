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
    templateUrl: "./home.component.html",
    styleUrls: ["./home.component.css"],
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
