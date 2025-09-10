import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { ReactiveFormsModule ,FormControl, FormGroupDirective, FormGroup} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';



@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterModule, CommonModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class Login {
  http = inject(HttpClient);
  router = inject(Router);
  incorrectLoginDetails = false;
  formData = new FormGroup({
    email : new FormControl(),
    password : new FormControl()
  })


  onSubmit(){
    console.log(this.formData.value)
    this.http.post<any>('http://localhost:5000/api/auth/login',this.formData.value).subscribe(
        response => {
          localStorage.setItem('authToken', response.token);
          this.router.navigate(["/home"])
     
        },
        error => {
        this.incorrectLoginDetails = true;
        console.error('Login  failed', error);
      }
      )
  }
}
