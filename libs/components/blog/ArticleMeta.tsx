import React from 'react';
import moment from 'moment';
import { Box } from '@mui/material';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import LayersOutlinedIcon from '@mui/icons-material/LayersOutlined';
import { BoardArticle } from '../../types/board-article/board-article';
import { articleCategoryLabels } from '../../content';

interface ArticleMetaProps {
	article: BoardArticle;
	withCategory?: boolean;
}

const ArticleMeta = ({ article, withCategory = false }: ArticleMetaProps) => {
	return (
		<Box className={'article-meta'}>
			{withCategory && (
				<span>
					<LayersOutlinedIcon />
					{articleCategoryLabels[article.articleCategory]}
				</span>
			)}
			<span>
				<AccountCircleOutlinedIcon />
				{article.memberData?.memberFullName ?? 'Clicon'}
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
