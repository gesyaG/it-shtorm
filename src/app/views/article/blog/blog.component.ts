import { Component, HostListener, OnInit } from '@angular/core';
import {ArticleType} from "../../../../types/article.type";
import {ArticleService} from "../../../shared/services/article.service";
import {ActiveParamsType} from "../../../../types/active-params.type";
import {AppliedFilterType} from "../../../../types/applied-filter.type";
import {ActivatedRoute, Router} from "@angular/router";
import {debounceTime} from "rxjs";
import {ActiveParamsUtil} from "../../../shared/utils/active-params.util";

@Component({
  selector: 'app-blog',
  templateUrl: './blog.component.html',
  styleUrls: ['./blog.component.scss']
})
export class BlogComponent implements OnInit {

  articles: ArticleType[] = [];
  activeParams: ActiveParamsType = {categories: []};
  appliedFilters: AppliedFilterType[] = [];
  pages: number[] = [];
  filterOpen: boolean = false;

  filterOptions: { name: string, value: string }[] = [
    {name: 'Фриланс', value: 'frilans'},
    {name: 'Дизайн', value: 'dizain'},
    {name: 'SMM', value: 'smm'},
    {name: 'Таргет', value: 'target'},
    {name: 'Копирайтинг', value: 'kopiraiting'},
  ];

  constructor(private articleService: ArticleService,  private activatedRoute: ActivatedRoute, private router: Router) { }

  ngOnInit(): void {
    this.activatedRoute.queryParams
      .pipe(
        debounceTime(500)
      )
      .subscribe(params => {
        this.activeParams = ActiveParamsUtil.processParams(params);

        this.appliedFilters = [];
        this.activeParams.categories.forEach(url => {
          const foundCategory = this.filterOptions.find(option => option.value === url);
          if (foundCategory) {
            this.appliedFilters.push({
              name: foundCategory.name,
              urlParam: foundCategory.value,
            });
          }
        });

        this.loadArticles();
      });
  }

  toggleFilter() {
    this.filterOpen = !this.filterOpen;
  }

  isFilterActive(filterValue: string): boolean {
    return this.activeParams.categories.includes(filterValue);
  }

  toggleFilterOption(filterValue: string) {
    const categories = [...this.activeParams.categories];

    if (categories.includes(filterValue)) {
      this.activeParams.categories = categories.filter(cat => cat !== filterValue);
    } else {
      this.activeParams.categories = [...categories, filterValue];
    }

    this.activeParams.page = 1;

    this.router.navigate(['/articles'], {
      queryParams: this.activeParams
    });
  }

  private loadArticles() {
    this.articleService.getArticles(this.activeParams)
      .subscribe({
        next: (data) => {
          this.articles = data.items;
          this.pages = [];
          for (let i = 1; i <= data.pages; i++) {
            this.pages.push(i);
          }
        },
      });
  }

  removeAppliedFilter(appliedFilter: AppliedFilterType) {
    this.activeParams.categories = this.activeParams.categories.filter(
      cat => cat !== appliedFilter.urlParam
    );

    this.activeParams.page = 1;

    this.router.navigate(['/articles'], {
      queryParams: this.activeParams
    });
  }

  openPage(page: number) {
    this.activeParams.page = page;
    this.router.navigate(['/articles'], {
      queryParams: this.activeParams
    });
  }

  openPrevPage() {
    if (this.activeParams.page && this.activeParams.page > 1) {
      this.activeParams.page--;
      this.router.navigate(['/articles'], {
        queryParams: this.activeParams
      });
    }
  }

  openNextPage() {
    if (!this.activeParams.page) {
      this.activeParams.page = 1;
    }

    if (this.activeParams.page && this.activeParams.page < this.pages.length) {
      this.activeParams.page++;
      this.router.navigate(['/articles'], {
        queryParams: this.activeParams
      });
    }
  }

  @HostListener('document:click', ['$event'])
  click(event: Event) {
    if (this.filterOpen && (event.target as HTMLElement).className.indexOf('blog-filter') === -1) {
      this.filterOpen = false;
    }
  }
}
