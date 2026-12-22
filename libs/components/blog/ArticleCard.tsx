import React from 'react';
import Link from 'next/link';
import { Box, Button } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { BoardArticle } from '../../types/board-article/board-article';
import { getImageUrl } from '../../utils';
import { articleCategoryLabels } from '../../content';
import ArticleMeta from './ArticleMeta';
import { useTranslation } from 'next-i18next';

interface ArticleCardProps {
	article: BoardArticle;
}

/** blog card on screens 01 (Latest News) and 25 (Blog List) **/
const ArticleCard = ({ article }: ArticleCardProps) => {
	const { t } = useTranslation('common');
	const href = `/blog/detail?id=${article._id}`;

	return (
		<Box className={'article-card'}>
			<Link href={href} className={'article-image'}>
				<img src={getImageUrl(article.articleImage)} alt={article.articleTitle} />
				<span className={'article-badge'}>{t(articleCategoryLabels[article.articleCategory])}</span>
			</Link>
			<Box className={'article-body'}>
				<ArticleMeta article={article} />
				<Link href={href}>
					<h3>{article.articleTitle}</h3>
				</Link>
				<p>{article.articleSummary}</p>
				<Link href={href}>
					<Button variant="outlined" className={'read-more'} endIcon={<ArrowForwardRoundedIcon />}>
						{t('READ MORE')}
					</Button>
				</Link>
			</Box>
		</Box>
	);
};

export default ArticleCard;
