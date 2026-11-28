import { Component } from "@angular/core";
import { RouterLink, RouterOutlet } from "@angular/router";
import { AuthService } from "./core/auth.service";
@Component({
    selector: "app-root",
    standalone: true,
    imports: [RouterOutlet, RouterLink],
    template: `<header class="topbar"><a class="brand" routerLink="/"><span class="brand-mark">A</span><span>affiliate<span class="brand-light">hub</span></span></a><nav><a routerLink="/">Discover</a><a href="#categories">Categories</a><a routerLink="/admin">Admin</a></nav><a class="nav-cta" routerLink="/admin/login">Admin sign in <span>↗</span></a></header><main><router-outlet/></main><footer class="footer"><div class="footer-brand">Affiliate Shopping Hub</div><p>Curated finds. Smarter choices. Every day.</p><small>We may earn a commission when you shop through qualifying links. This does not affect the price you pay.</small><div>© {{year}} Affiliate Shopping Hub</div></footer>`,
})
export class AppComponent {
    year = new Date().getFullYear();
    constructor(public auth: AuthService) {}
}
