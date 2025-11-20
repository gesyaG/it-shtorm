import {Component, OnInit} from '@angular/core';
import {ArticleService} from "../../../shared/services/article.service";
import {ActivatedRoute} from "@angular/router";
import {MatSnackBar} from "@angular/material/snack-bar";
import {AuthService} from "../../../core/auth/auth.service";
import {ArticleType} from "../../../../types/article.type";
import {FullArticleType} from "../../../../types/full-article.type";
import {environment} from "../../../../environments/environment";
import {DomSanitizer} from "@angular/platform-browser";
import {CommentType} from "../../../../types/comment.type";
import {CommentService} from "../../../shared/services/comment.service";
import {CommentsType} from "../../../../types/comments.type";
import {DefaultResponseType} from "../../../../types/default-response.type";
import {HttpErrorResponse} from "@angular/common/http";
import {CommentActionType} from "../../../../types/comment-action.type";
import {ArticleBlockType} from "../../../../types/article-block.type";

@Component({
  selector: 'app-detail',
  templateUrl: './detail.component.html',
  styleUrls: ['./detail.component.scss']
})
export class DetailComponent implements OnInit {

  relatedArticles: ArticleType[] = [];
  comments: CommentsType[] = [];
  article: FullArticleType;
  serverStaticPath = environment.serverStaticPath;
  isLogged: boolean = false;

  articleTitle: string = '';
  articleDescription: string = '';
  articleBlocks: ArticleBlockType[] = [];

  allCommentsCount: number = 0;
  currentOffset: number = 0;
  isLoadingComments: boolean = false;
  initialCommentsLimit: number = 3;
  displayedCommentsCount: number = 0;

  commentText: string = '';
  isSubmittingComment: boolean = false;

  userCommentActions: Map<string, 'like' | 'dislike'> = new Map();
  isApplyingAction: Map<string, boolean> = new Map();
  reportedComments: Set<string> = new Set();

  constructor(
    private articleService: ArticleService,
    private commentService: CommentService,
    private activatedRoute: ActivatedRoute,
    private _snackBar: MatSnackBar,
    private authService: AuthService,
    private sanitizer: DomSanitizer
  ) {
    this.isLogged = this.authService.getIsLoggedIn();

    this.article = {
      text: '',
      comments: [],
      commentsCount: 0,
      id: '',
      title: '',
      description: '',
      image: '',
      date: '',
      category: '',
      url: '',
    }
  }

  ngOnInit(): void {
    this.activatedRoute.params.subscribe(params => {
      this.articleService.getArticle(params['url'])
        .subscribe((data: FullArticleType) => {
          this.article = data;
          this.extractContentFromHtml();

          this.articleService.getRelatedArticles(data.url)
            .subscribe((dataRelated: ArticleType[]) => {
              this.relatedArticles = dataRelated;
            });

          this.loadComments(0, data.id);

          if (this.isLogged) {
            this.loadUserCommentActions(data.id);
          }
        });
    });
  }

  loadUserCommentActions(articleId: string): void {
    this.commentService.getArticleCommentActions(articleId)
      .subscribe({
        next: (actions: CommentActionType[]) => {
          this.userCommentActions.clear();
          this.reportedComments.clear();

          actions.forEach(action => {
            if (action.action === 'like' || action.action === 'dislike') {
              this.userCommentActions.set(action.comment, action.action);
            } else if (action.action === 'violate') {
              this.reportedComments.add(action.comment);
            }
          });
        },
        error: (error) => {
          console.error('Ошибка загрузки комментариев:', error);
        }
      });
  }

  reportComment(commentId: string): void {
    if (!this.isLogged) {
      this._snackBar.open('Для отправки жалобы необходимо авторизоваться');
      return;
    }

    if (this.reportedComments.has(commentId)) {
      this._snackBar.open('Жалоба уже отправлена');
      return;
    }

    this.isApplyingAction.set(commentId, true);

    this.commentService.applyAction(commentId, 'violate')
      .subscribe({
        next: (response: DefaultResponseType) => {
          if (response.error) {
            if (response.message && response.message.includes('уже')) {
              this._snackBar.open('Жалоба уже отправлена');
              this.reportedComments.add(commentId);
            } else {
              this._snackBar.open('Ошибка при отправке жалобы');
            }
          } else {
            this._snackBar.open('Жалоба отправлена');
            this.reportedComments.add(commentId);
          }
          this.isApplyingAction.set(commentId, false);
        },
        error: (errorResponse: HttpErrorResponse) => {
          console.error('Ошибка жалобы на комментарий', errorResponse);

          if (errorResponse.error && errorResponse.error.message &&
            errorResponse.error.message.includes('уже')) {
            this._snackBar.open('Жалоба уже отправлена');
            this.reportedComments.add(commentId);
          } else {
            this._snackBar.open('Ошибка при отправке жалобы');
          }

          this.isApplyingAction.set(commentId, false);
        }
      });
  }

  isCommentReported(commentId: string): boolean {
    return this.reportedComments.has(commentId);
  }

  applyCommentAction(commentId: string, action: 'like' | 'dislike'): void {
    if (!this.isLogged) {
      this._snackBar.open('Для оценки комментария необходимо авторизоваться');
      return;
    }

    this.isApplyingAction.set(commentId, true);

    const currentAction = this.userCommentActions.get(commentId);

    let actionToApply: 'like' | 'dislike';

    if (currentAction === action) {
      actionToApply = action;
    } else {
      actionToApply = action;
    }

    this.commentService.applyAction(commentId, actionToApply)
      .subscribe({
        next: (response: DefaultResponseType) => {
          if (response.error) {
            this._snackBar.open('Ошибка при оценке комментария');
          } else {
            this._snackBar.open('Ваш голос учтен');

            this.updateCommentActionState(commentId, action, currentAction);
          }
          this.isApplyingAction.set(commentId, false);
        },
        error: (errorResponse: HttpErrorResponse) => {
          console.error('Error applying comment action:', errorResponse);
          this._snackBar.open('Ошибка при оценке комментария');
          this.isApplyingAction.set(commentId, false);
        }
      });
  }

  private updateCommentActionState(commentId: string, clickedAction: 'like' | 'dislike', currentAction: 'like' | 'dislike' | undefined): void {
    const comment = this.comments.find(c => c.id === commentId);
    if (!comment) return;

    if (currentAction === clickedAction) {
      this.userCommentActions.delete(commentId);
      if (clickedAction === 'like') {
        comment.likesCount = Math.max(0, comment.likesCount - 1);
      } else {
        comment.dislikesCount = Math.max(0, comment.dislikesCount - 1);
      }
    } else {
      this.userCommentActions.set(commentId, clickedAction);

      if (clickedAction === 'like') {
        comment.likesCount += 1;
      } else {
        comment.dislikesCount += 1;
      }

      if (currentAction === 'like') {
        comment.likesCount = Math.max(0, comment.likesCount - 1);
      } else if (currentAction === 'dislike') {
        comment.dislikesCount = Math.max(0, comment.dislikesCount - 1);
      }
    }
  }

  isActionActive(commentId: string, action: 'like' | 'dislike'): boolean {
    return this.userCommentActions.get(commentId) === action;
  }

  isActionLoading(commentId: string): boolean {
    return this.isApplyingAction.get(commentId) || false;
  }

  submitComment(): void {
    if (!this.commentText.trim()) {
      this._snackBar.open('Введите текст комментария');
      return;
    }

    if (!this.article?.id) {
      this._snackBar.open('Ошибка: статья не найдена');
      return;
    }

    this.isSubmittingComment = true;

    this.commentService.addComments({
      text: this.commentText.trim(),
      article: this.article.id
    }).subscribe({
      next: (response: DefaultResponseType) => {
        if (response.error) {
          this._snackBar.open('Ошибка при отправке комментария');
        } else {
          this._snackBar.open('Комментарий успешно добавлен');
          this.commentText = '';
          this.loadComments(0, this.article.id);
          if (this.isLogged) {
            this.loadUserCommentActions(this.article.id);
          }
        }
        this.isSubmittingComment = false;
      },
      error: (errorResponse: HttpErrorResponse) => {
        console.error('Error submitting comment:', errorResponse);
        this._snackBar.open('Ошибка при отправке комментария');
        this.isSubmittingComment = false;
      }
    });
  }

  loadComments(offset: number = 0, articleId?: string): void {
    const articleIdToUse = articleId || this.article?.id;
    if (!articleIdToUse) return;

    this.isLoadingComments = true;

    this.commentService.getComments({offset: offset, article: articleIdToUse})
      .subscribe({
        next: (dataComment: CommentType) => {
          if (offset === 0) {
            this.comments = dataComment.comments;
            this.displayedCommentsCount = Math.min(this.initialCommentsLimit, dataComment.comments.length);
          } else {
            this.comments = [...this.comments, ...dataComment.comments];
            this.displayedCommentsCount = this.comments.length;
          }

          this.allCommentsCount = dataComment.allCount;
          this.currentOffset = offset + dataComment.comments.length;
          this.isLoadingComments = false;
        },
        error: (error) => {
          console.error('Ошибка загрузки комментариев:', error);
          this.isLoadingComments = false;
        }
      });
  }

  loadMoreComments(): void {
    if (this.displayedCommentsCount === this.initialCommentsLimit &&
      this.comments.length > this.initialCommentsLimit) {
      this.displayedCommentsCount = this.comments.length;
    } else {
      this.loadComments(this.currentOffset);
    }
  }

  get displayedComments(): CommentsType[] {
    return this.comments.slice(0, this.displayedCommentsCount);
  }

  get shouldShowLoadMoreButton(): boolean {
    return !this.isLoadingComments &&
      this.comments.length > 0 &&
      (this.displayedCommentsCount < this.comments.length || this.comments.length < this.allCommentsCount);
  }

  get shouldShowNoCommentsMessage(): boolean {
    return this.comments.length === 0 && !this.isLoadingComments;
  }

  get loadMoreButtonText(): string {
    if (this.displayedCommentsCount < this.comments.length) {
      return `Показать ещё ${this.comments.length - this.displayedCommentsCount} комментариев`;
    } else {
      return 'Загрузить ещё комментарии';
    }
  }

  private extractContentFromHtml(): void {
    if (!this.article?.text) return;

    const parser = new DOMParser();
    const doc = parser.parseFromString(this.article.text, 'text/html');

    const h1Element = doc.querySelector('h1');
    this.articleTitle = h1Element?.textContent?.trim() || this.article.title;

    const firstParagraph = doc.querySelector('p');
    this.articleDescription = firstParagraph?.textContent?.trim() || this.article.description;

    this.articleBlocks = this.createArticleBlocks(doc);
  }

  private createArticleBlocks(doc: Document): ArticleBlockType[] {
    const blocks: ArticleBlockType[] = [];

    const firstH1 = doc.querySelector('h1');
    const firstP = doc.querySelector('p');
    if (firstH1) firstH1.remove();
    if (firstP) firstP.remove();

    const headings = doc.querySelectorAll('h2, h3');

    if (headings.length > 0) {
      headings.forEach((heading, index) => {
        const content: string[] = [];
        let nextElement = heading.nextElementSibling;

        while (nextElement && !nextElement.matches('h2, h3')) {
          content.push(nextElement.outerHTML);
          nextElement = nextElement.nextElementSibling;
        }

        blocks.push({
          title: heading.textContent?.trim() || '',
          content: this.sanitizer.bypassSecurityTrustHtml(content.join(''))
        });
      });
    } else {
      blocks.push({
        title: '',
        content: this.sanitizer.bypassSecurityTrustHtml(doc.body.innerHTML)
      });
    }

    return blocks;
  }
}
