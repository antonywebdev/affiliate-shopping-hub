import { Injectable, signal } from "@angular/core";
import { ApiService } from "./api.service";
import { tap } from "rxjs";
@Injectable({ providedIn: "root" })
export class AuthService {
    token = signal<string | null>(localStorage.getItem("ash_token"));
    isAdmin = () => !!this.token();
    constructor(private api: ApiService) {}
    login(email: string, password: string) {
        return this.api.login(email, password).pipe(
            tap((r) => {
                localStorage.setItem("ash_token", r.data.token);
                this.token.set(r.data.token);
            }),
        );
    }
    logout() {
        localStorage.removeItem("ash_token");
        this.token.set(null);
    }
}
