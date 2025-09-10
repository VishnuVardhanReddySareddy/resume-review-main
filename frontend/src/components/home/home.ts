
import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';

@Component({
  selector: 'app-home',
  imports: [],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home {
  http = inject(HttpClient)
  selectedFile: File | null = null;
  
  onFileSelected(event: Event): void {
    console.log(event.target,"asdas");
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
      console.log('Selected file:', this.selectedFile);
    }
  }

  onUpload(): void {
    if (this.selectedFile) {
      console.log('Uploading:', this.selectedFile.name);

      const formData = new FormData();
      formData.append('resume', this.selectedFile);

      this.http.post('http://localhost:5000/api/resumes',formData).subscribe(
        response => {
          console.log(`upload sucess`)
        },
        err => {
          console.log(err,"error received")
        }
      )

    }
  }
}
