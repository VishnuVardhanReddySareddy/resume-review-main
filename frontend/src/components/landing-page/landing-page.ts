import { Component, inject } from '@angular/core';
import { RouterModule,Router } from '@angular/router';


@Component({
  selector: 'app-landing-page',
  imports: [RouterModule],
  templateUrl: './landing-page.html',
  styleUrl: './landing-page.scss'
})
export class LandingPage {
  private router = inject(Router);
  toLoginPage(){
    this.router.navigate(['/login']);
  }
}
