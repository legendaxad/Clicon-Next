import React from 'react';
import Link from 'next/link';
import { Box } from '@mui/material';
import { BoardArticle } from '../../types/board-article/board-article';
import { articleCategoryLabels } from '../../content';
import ArticleMeta from './ArticleMeta';
import { useTranslation } from 'next-i18next/pages';
import AppImage from '../common/AppImage';

interface ArticleCardProps {
	article: BoardArticle;
}

/** story card on the home page and the stories page **/
const ArticleCard = ({ article }: ArticleCardProps) => {
	const { t } = useTranslation('common');
	const href = `/blog/detail?id=${article._id}`;

	return (
		<Box className={'article-card'}>
			<Link href={href} className={'article-image'}>
				<AppImage
					src={article.articleImage}
					alt={article.articleTitle}
					width={760}
					height={520}
					sizes={'(max-width: 599px) 100vw, (max-width: 1199px) 50vw, 420px'}
				/>
				<span className={'article-badge'}>{t(articleCategoryLabels[article.articleCategory])}</span>
			</Link>
			<Box className={'article-body'}>
				<ArticleMeta article={article} />
				<Link href={href}>
					<h3>{article.articleTitle}</h3>
				</Link>
				<p>{article.articleSummary}</p>
			</Box>
		</Box>
	);
};

export default ArticleCard;
