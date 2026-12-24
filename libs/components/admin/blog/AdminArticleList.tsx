import React from 'react';
import moment from 'moment';
import {
	Avatar,
	Box,
	Chip,
	IconButton,
	Table,
	TableBody,
	TableCell,
	TableContainer,
	TableHead,
	TableRow,
	Tooltip,
} from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import RestoreRoundedIcon from '@mui/icons-material/RestoreRounded';
import DeleteForeverOutlinedIcon from '@mui/icons-material/DeleteForeverOutlined';
import { BoardArticle } from '../../../types/board-article/board-article';
import { BoardArticleStatus } from '../../../enums/board-article.enum';
import { articleCategoryLabels } from '../../../content';
import { getImageUrl } from '../../../utils';
import { useTranslation } from 'next-i18next/pages';

interface AdminArticleListProps {
	articles: BoardArticle[];
	editArticleHandler: (article: BoardArticle) => void;
	updateStatusHandler: (article: BoardArticle, articleStatus: BoardArticleStatus) => void;
	removeArticleHandler: (article: BoardArticle) => void;
}

export const AdminArticleList = ({
	articles,
	editArticleHandler,
	updateStatusHandler,
	removeArticleHandler,
}: AdminArticleListProps) => {
	const { t } = useTranslation('common');
	return (
		<TableContainer className={'panel-table'}>
			<Table>
				<TableHead>
					<TableRow>
						<TableCell>{t('Post')}</TableCell>
						<TableCell>{t('Category')}</TableCell>
						<TableCell>{t('Views')}</TableCell>
						<TableCell>{t('Likes')}</TableCell>
						<TableCell>{t('Comments')}</TableCell>
						<TableCell>{t('Published')}</TableCell>
						<TableCell align="right">{t('Actions')}</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{articles.length === 0 && (
						<TableRow>
							<TableCell colSpan={7} className={'empty'}>
								{t('No posts here.')}
							</TableCell>
						</TableRow>
					)}
					{articles.map((article) => (
						<TableRow
							key={article._id}
							hover
							className={article.articleStatus === BoardArticleStatus.DELETE ? 'dimmed' : ''}
						>
							<TableCell className={'product-col'}>
								<Box className={'member-cell'}>
									<Avatar variant="rounded" src={getImageUrl(article.articleImage)} className={'article-thumb'} />
									<div>
										<strong className={'product-name'}>{article.articleTitle}</strong>
										<span>{article.articleTags.map((tag) => `#${tag}`).join(' ')}</span>
									</div>
								</Box>
							</TableCell>
							<TableCell>
								<Chip size="small" label={t(articleCategoryLabels[article.articleCategory])} />
							</TableCell>
							<TableCell>{article.articleViews.toLocaleString('en-US')}</TableCell>
							<TableCell>{article.articleLikes}</TableCell>
							<TableCell>{article.articleComments}</TableCell>
							<TableCell>{moment(article.createdAt).format('MMM D, YYYY')}</TableCell>
							<TableCell align="right">
								<Box className={'row-actions'}>
									{article.articleStatus === BoardArticleStatus.ACTIVE ? (
										<>
											<Tooltip title={t('Open on the blog')}>
												<IconButton onClick={() => window.open(`/blog/detail?id=${article._id}`, '_blank')}>
													<OpenInNewRoundedIcon />
												</IconButton>
											</Tooltip>
											<Tooltip title={t('Edit')}>
												<IconButton onClick={() => editArticleHandler(article)}>
													<EditOutlinedIcon />
												</IconButton>
											</Tooltip>
											<Tooltip title={t('Move to trash')}>
												<IconButton
													className={'danger'}
													onClick={() => updateStatusHandler(article, BoardArticleStatus.DELETE)}
												>
													<DeleteOutlineRoundedIcon />
												</IconButton>
											</Tooltip>
										</>
									) : (
										<>
											<Tooltip title={t('Restore')}>
												<IconButton onClick={() => updateStatusHandler(article, BoardArticleStatus.ACTIVE)}>
													<RestoreRoundedIcon />
												</IconButton>
											</Tooltip>
											<Tooltip title={t('Delete forever')}>
												<IconButton className={'danger'} onClick={() => removeArticleHandler(article)}>
													<DeleteForeverOutlinedIcon />
												</IconButton>
											</Tooltip>
										</>
									)}
								</Box>
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</TableContainer>
	);
};
