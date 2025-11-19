export type FullArticleType = {
  text: string,
  comments : {
    id: string,
    text: string,
    date: string,
    likeCount: number
    dislikesCount: number,
    user: {
      id: string,
      name: string,
    }
  }[],
  commentsCount: number,
  id: string,
  title: string,
  description: string,
  image: string,
  date: string,
  category: string,
  url: string,
}
