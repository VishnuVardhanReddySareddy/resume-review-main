
import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { ReactiveFormsModule ,FormControl, FormGroupDirective, FormGroup} from '@angular/forms';
import { RouterModule } from '@angular/router';


@Component({
  selector: 'app-signup',
  imports: [ReactiveFormsModule, RouterModule],
  templateUrl: './signup.html',
  styleUrl: './signup.scss'
})
export class Signup {
  http = inject(HttpClient)
  formData = new FormGroup({
    email : new FormControl(),
    password : new FormControl(),
    name : new FormControl(),
    role : new FormControl("user")
  })


  onSubmit(){
    console.log(this.formData.value)
    this.http.post<any>('http://localhost:5000/api/auth/register',this.formData.value).subscribe(
        respon => {
          alert("Yoh bro you are registred")
          console.log(respon,"scc")
        },
        error => {
        console.error('Registration failed', error);
      }
      )
  }
}
