import { Routes } from "@angular/router";
import { HomeComponent } from "./features/home/home.component";
import { ProductDetailComponent } from "./features/products/product-detail.component";
import { AdminLoginComponent } from "./features/auth/admin-login.component";
import { AdminComponent } from "./features/admin/admin.component";
import { adminGuard } from "./core/guards";
export const routes: Routes = [
    {
        path: "",
        component: HomeComponent,
        title: "Affiliate Shopping Hub | Discover better picks",
    },
    { path: "products/:slug", component: ProductDetailComponent },
    { path: "admin/login", component: AdminLoginComponent },
    { path: "admin", component: AdminComponent, canActivate: [adminGuard] },
    { path: "**", redirectTo: "" },
];
