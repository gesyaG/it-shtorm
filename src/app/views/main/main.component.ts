import {Component, ElementRef, OnInit, TemplateRef, ViewChild} from '@angular/core';
import {OwlOptions} from "ngx-owl-carousel-o";
import {FormBuilder, Validators} from "@angular/forms";
import {MatDialog, MatDialogRef} from "@angular/material/dialog";
import {PopupService} from "../../shared/services/popup.service";
import {MatSnackBar} from "@angular/material/snack-bar";
import {RequestResponseType} from "../../../types/request-response.type";
import {HttpErrorResponse} from "@angular/common/http";
import {Router} from "@angular/router";
import {ArticleType} from "../../../types/article.type";
import {ArticleService} from "../../shared/services/article.service";

@Component({
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss']
})
export class MainComponent implements OnInit {

  customOptionsSails: OwlOptions = {
    loop: true,
    mouseDrag: false,
    touchDrag: false,
    pullDrag: false,
    dots: true,
    navSpeed: 700,
    navText: ['', ''],
    responsive: {
      0: {
        items: 1
      },
    },
    nav: false
  }

  customOptionsReviews: OwlOptions = {
    loop: true,
    mouseDrag: false,
    touchDrag: false,
    pullDrag: false,
    margin: 26,
    dots: false,
    navSpeed: 700,
    navText: ['', ''],
    responsive: {
      0: {
        items: 1
      },
      400: {
        items: 2
      },
      740: {
        items: 3
      }
    },
    nav: false
  }

  sails = [
    {
      title: 'Предложение месяца',
      afterTitle: `Продвижение в Instagram для вашего бизнеса <span class="sail-item-after-title-highlight">-15%!</span>`,
      text: '',
      image: 'sail1.png',
      service: 'Продвижение'
    },
    {
      title: 'Акция',
      afterTitle: `Нужен грамотный <span class="sail-item-after-title-highlight">копирайтер</span>?`,
      text: 'Весь декабрь у нас действует акция на работу копирайтера.',
      image: 'sail2.png',
      service: 'Копирайтинг'
    },
    {
      title: 'Новость дня',
      afterTitle: `<span class="sail-item-after-title-highlight">6 место</span> в ТОП-10
        SMM-агенств Москвы!`,
      text: 'Мы благодарим каждого, кто голосовал за нас!',
      image: 'sail3.png',
      service: 'Новость'
    },
  ]

  services = [
    {
      image: 'service1.png',
      title: 'Создание сайтов',
      text: 'В краткие сроки мы создадим качественный и самое главное продающий сайт для продвижения Вашего бизнеса!',
      price: '7 500',
      service: 'Создание сайтов'
    },
    {
      image: 'service2.png',
      title: 'Продвижение',
      text: 'Вам нужен качественный SMM-специалист или грамотный таргетолог? Мы готовы оказать Вам услугу “Продвижения” на наивысшем уровне!',
      price: '3 500',
      service: 'Продвижение'
    },
    {
      image: 'service3.png',
      title: 'Реклама',
      text: 'Без рекламы не может обойтись ни один бизнес или специалист. Обращаясь к нам, мы гарантируем быстрый прирост клиентов за счёт правильно настроенной рекламы.',
      price: '1 000',
      service: 'Реклама'
    },
    {
      image: 'service4.png',
      title: 'Копирайтинг',
      text: 'Наши копирайтеры готовы написать Вам любые продающие текста, которые не только обеспечат рост охватов, но и помогут выйти на новый уровень в продажах.',
      price: '750',
      service: 'Копирайтинг'
    },
  ]

  reviews = [
    {
      name: 'Станислав',
      image: 'review1.png',
      text: 'Спасибо огромное АйтиШторму за прекрасный блог с полезными статьями! Именно они и побудили меня углубиться в тему SMM и начать свою карьеру.',
    },
    {
      name: 'Алёна',
      image: 'review2.png',
      text: 'Обратилась в АйтиШторм за помощью копирайтера. Ни разу ещё не пожалела! Ребята действительно вкладывают душу в то, что делают, и каждый текст, который я получаю, с нетерпением хочется выложить в сеть.',
    },
    {
      name: 'Мария',
      image: 'review3.png',
      text: 'Команда АйтиШторма за такой короткий промежуток времени сделала невозможное: от простой фирмы по услуге продвижения выросла в мощный блог о важности личного бренда. Класс!',
    },
    {
      name: 'Аделина',
      image: 'review4.jpg',
      text: 'Никогда бы не подумала, что буду писать отзыв, но АйтиШторм меня просто поразил. Выражаю огромное уважение за существование данного проекта. Спасибо вам огромное!',
    },
    {
      name: 'Яника',
      image: 'review5.jpg',
      text: 'Цена. Скорость. Качество. Стиль. Индивидуальный подход. АйтиШторм. Всё это СИНОНИМЫ! Я в шоке!',
    },
  ]

  FooterForm = this.fb.group({
    service: [''],
    name: ['', [Validators.required]],
    phone: ['', [Validators.required]],
  });

  @ViewChild('popup') popup!: TemplateRef<ElementRef>;
  dialogRef: MatDialogRef<any> | null = null;
  popupSuccess: boolean = false;
  articles: ArticleType[] = [];

  constructor(private fb: FormBuilder, private dialog: MatDialog,
              private popupService: PopupService, private _snackBar: MatSnackBar, private router: Router,
              private articleService: ArticleService) { }

  ngOnInit(): void {
    this.articleService.getPopularArticles()
      .subscribe((data: ArticleType[]) => {
        this.articles = data;
      })
  }


  send() {
    if (this.FooterForm.valid && this.FooterForm.value.name && this.FooterForm.value.phone && this.FooterForm.value.service) {

      const paramsObject: RequestResponseType = {
        service: this.FooterForm.value.service,
        name: this.FooterForm.value.name,
        phone: this.FooterForm.value.phone,
        type: "order"
      }

      this.popupService.createOrder(paramsObject)
        .subscribe({
          next: () => {
            this.popupSuccess = true;
          },
          error: (errorResponse: HttpErrorResponse) => {
            if (errorResponse.error && errorResponse.error.message) {
              this._snackBar.open(errorResponse.error.message);
            } else {
              this._snackBar.open('Ошибка заявки');
            }
          }
        });
    } else {
      this.FooterForm.markAllAsTouched();
      this._snackBar.open('Заполните необходимые поля');
    }
  }

  closePopup() {
    this.dialogRef?.close(this.popup);
  }

  openPopup(service: string) {
    if (service === 'Новость') {
      this.router.navigate(['/login']);
    } else {
      this.popupSuccess = false;
      this.FooterForm.patchValue({
        service: service
      });
      this.dialogRef = this.dialog.open(this.popup);
    }
  }
}
