import {SafeHtml} from "@angular/platform-browser";

export type ArticleBlockType = {
  title: string;
  content: SafeHtml;
  type?: 'heading' | 'content';
}
