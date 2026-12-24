import React from 'react';
import moment from 'moment';
import { Box } from '@mui/material';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined';
import { BoardArticle } from '../../types/board-article/board-article';
import { articleCategoryLabels } from '../../content';
import { useTranslation } from 'next-i18next/pages';

interface ArticleMetaProps {
	article: BoardArticle;
	withCategory?: boolean;
}

const ArticleMeta = ({ article, withCategory = false }: ArticleMetaProps) => {
	const { t } = useTranslation('common');
	return (
		<Box className={'article-meta'}>
			{withCategory && (
				<span>
					<LayersOutlinedIcon />
					{t(articleCategoryLabels[article.articleCategory])}
				</span>
			)}
			<span>
				<AccountCircleOutlinedIcon />
				{article.memberData?.memberFullName ?? t('Clicon')}
			</span>
			<span>
				<CalendarTodayOutlinedIcon />
				{moment(article.createdAt).format('DD MMM, YYYY')}
			</span>
			<span>
				<ChatBubbleOutlineRoundedIcon />
				{article.articleComments}
			</span>
		</Box>
	);
};

export default ArticleMeta;
