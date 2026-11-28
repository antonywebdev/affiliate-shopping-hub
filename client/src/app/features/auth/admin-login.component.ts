import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Router } from "@angular/router";
import { AuthService } from "../../core/auth.service";
@Component({
    standalone: true,
    selector: "app-admin-login",
    imports: [CommonModule, FormsModule],
    templateUrl: "./admin-login.component.html",
    styleUrls: ["./admin-login.component.css"],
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
