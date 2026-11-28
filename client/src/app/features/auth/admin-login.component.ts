import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router } from "@angular/router";
import { AuthService } from "../../core/auth.service";
@Component({
    standalone: true,
    selector: "app-admin-login",
    imports: [CommonModule, FormsModule],
    template: `<section class="login-page"><form class="login-card" (ngSubmit)="submit()"><div class="eyebrow">AFFILIATE SHOPPING HUB</div><h1>Welcome<br><em>back.</em></h1><p>Sign in to manage your product collection.</p><label>Email address<input type="email" name="email" [(ngModel)]="email" required autocomplete="username"></label><label>Password<input type="password" name="password" [(ngModel)]="password" required autocomplete="current-password"></label><p class="form-error" *ngIf="error">{{error}}</p><button class="btn btn-primary" [disabled]="loading">{{loading?'Signing in…':'Sign in ↗'}}</button><a href="/" class="back-link">← Return to storefront</a></form></section>`,
})
export class AdminLoginComponent {
    email = "";
    password = "";
    error = "";
    loading = false;
    constructor(
        private auth: AuthService,
        private router: Router,
    ) {}
    submit() {
        this.loading = true;
        this.error = "";
        this.auth.login(this.email, this.password).subscribe({
            next: () => this.router.navigate(["/admin"]),
            error: (e) => {
                this.error = e.error?.message || "Unable to sign in";
                this.loading = false;
            },
        });
    }
}
