import {Injectable} from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {environment} from "../../../environments/environment";
import {CommentType} from "../../../types/comment.type";
import {DefaultResponseType} from "../../../types/default-response.type";
import {CommentActionType} from "../../../types/comment-action.type";

@Injectable({
  providedIn: 'root'
})
export class CommentService {

  constructor(private http: HttpClient) {
  }

  getComments(params: {offset: number, article: string }): Observable<CommentType> {
    return this.http.get<CommentType>(environment.api + 'comments', {
      params: params
    });
  }

  addComments(params: {text: string, article: string }): Observable<DefaultResponseType> {
    return this.http.post<DefaultResponseType>(environment.api + 'comments', params);
  }

  // Получить действия пользователя для всех комментариев статьи
  getArticleCommentActions(articleId: string): Observable<CommentActionType[]> {
    return this.http.get<CommentActionType[]>(environment.api + 'comments/article-comment-actions', {
      params: {articleId: articleId}
    });
  }

  // Применить действие к комментарию
  applyAction(commentId: string, action: 'like' | 'dislike' | 'violate'): Observable<DefaultResponseType> {
    return this.http.post<DefaultResponseType>(environment.api + `comments/${commentId}/apply-action`, {
      action: action
    });
  }
}
