import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ArticleItemComponent } from './components/article-item/article-item.component';
import {RouterModule} from "@angular/router";
import {ShortDescriptionPipe} from "./pipes/short-description.pipe";



@NgModule({
  declarations: [
    ArticleItemComponent,
    ShortDescriptionPipe
  ],
  imports: [
    CommonModule,
    RouterModule,
  ],
  exports: [
    ArticleItemComponent, ShortDescriptionPipe
  ]
})
export class SharedModule { }
