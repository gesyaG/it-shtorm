import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BlogComponent } from './blog/blog.component';
import { DetailComponent } from './detail/detail.component';
import {SharedModule} from "../../shared/shared.module";
import {ArticleRoutingModule} from "./article-routing.module";
import {FormsModule} from "@angular/forms";



@NgModule({
  declarations: [
    BlogComponent,
    DetailComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    SharedModule,
    ArticleRoutingModule,
  ]
})
export class ArticleModule { }
