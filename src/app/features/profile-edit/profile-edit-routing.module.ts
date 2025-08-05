// Đường dẫn: src/app/features/profile-edit/profile-edit-routing.module.ts

import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ProfileEditComponent } from './profile-edit.component'; // <-- Import component

const routes: Routes = [
  {
    path: '', // Khi vào /profile/edit, route này sẽ khớp
    component: ProfileEditComponent // Và hiển thị component
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProfileEditRoutingModule { }