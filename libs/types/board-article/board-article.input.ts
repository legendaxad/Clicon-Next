import { BoardArticleCategory, BoardArticleStatus } from '../../enums/board-article.enum';
import { Direction } from '../../enums/common.enum';

interface BAISearch {
	articleCategory?: BoardArticleCategory;
	text?: string;
	articleTag?: string;
}

export interface BoardArticlesInquiry {
	page: number;
	limit: number;
	sort?: string;
	direction?: Direction;
	search: BAISearch;
}

export interface BoardArticleInput {
	articleCategory: BoardArticleCategory;
	articleTitle: string;
	articleSummary: string;
	articleContent: string;
	articleImage: string;
	articleTags: string[];
}

export interface AllBoardArticlesInquiry {
	page: number;
	limit: number;
	sort?: string;
	direction?: Direction;
	search: {
		articleStatus?: BoardArticleStatus;
		articleCategory?: BoardArticleCategory;
	};
}
