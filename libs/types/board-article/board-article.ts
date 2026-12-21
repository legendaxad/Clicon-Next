import { BoardArticleCategory, BoardArticleStatus } from '../../enums/board-article.enum';
import { MeLiked, MetaCounter } from '../common';
import { Member } from '../member/member';

export interface BoardArticle {
	_id: string;
	articleCategory: BoardArticleCategory;
	articleStatus: BoardArticleStatus;
	articleTitle: string;
	articleSummary: string;
	articleContent: string;
	articleImage: string;
	articleTags: string[];
	articleViews: number;
	articleLikes: number;
	articleComments: number;
	memberId: string;
	createdAt: Date;
	updatedAt: Date;
	meLiked?: MeLiked[];
	memberData?: Member;
}

export interface BoardArticles {
	list: BoardArticle[];
	metaCounter: MetaCounter[];
}

export interface ArticleCategoryCount {
	articleCategory: BoardArticleCategory;
	count: number;
}
