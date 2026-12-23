import React, { useState } from 'react';
import type { NextPage } from 'next';
import { useMutation, useQuery } from '@apollo/client';
import { Box, Button, MenuItem, Select, Stack, Tab, Tabs, TablePagination, Typography } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import { AdminArticleList } from '../../../libs/components/admin/blog/AdminArticleList';
import ArticleDialog from '../../../libs/components/admin/blog/ArticleDialog';
import { GET_ALL_BOARD_ARTICLES_BY_ADMIN } from '../../../apollo/admin/query';
import {
	CREATE_BOARD_ARTICLE,
	REMOVE_BOARD_ARTICLE_BY_ADMIN,
	UPDATE_BOARD_ARTICLE_BY_ADMIN,
} from '../../../apollo/admin/mutation';
import { BoardArticle } from '../../../libs/types/board-article/board-article';
import { AllBoardArticlesInquiry, BoardArticleInput } from '../../../libs/types/board-article/board-article.input';
import { BoardArticleCategory, BoardArticleStatus } from '../../../libs/enums/board-article.enum';
import { Direction } from '../../../libs/enums/common.enum';
import { articleCategoryLabels } from '../../../libs/content';
import { T } from '../../../libs/types/common';
import { sweetConfirmAlert, sweetErrorHandlingForAdmin, sweetTopSmallSuccessAlert } from '../../../libs/sweetAlert';
import { useTranslation } from 'next-i18next/pages';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const statusTabs = [
	{ value: BoardArticleStatus.ACTIVE, label: 'PUBLISHED' },
	{ value: BoardArticleStatus.DELETE, label: 'TRASH' },
];

const AdminBlog: NextPage = ({ initialInquiry, ...props }: any) => {
	const { t } = useTranslation('common');
	const [articlesInquiry, setArticlesInquiry] = useState<AllBoardArticlesInquiry>(initialInquiry);
	const [articles, setArticles] = useState<BoardArticle[]>([]);
	const [articlesTotal, setArticlesTotal] = useState<number>(0);
	const [dialogOpen, setDialogOpen] = useState<boolean>(false);
	const [editing, setEditing] = useState<BoardArticle | null>(null);

	/** APOLLO REQUESTS **/
	const [createBoardArticle] = useMutation(CREATE_BOARD_ARTICLE);
	const [updateBoardArticleByAdmin] = useMutation(UPDATE_BOARD_ARTICLE_BY_ADMIN);
	const [removeBoardArticleByAdmin] = useMutation(REMOVE_BOARD_ARTICLE_BY_ADMIN);

	const { loading, refetch: getAllArticlesRefetch } = useQuery(GET_ALL_BOARD_ARTICLES_BY_ADMIN, {
		fetchPolicy: 'network-only',
		variables: { input: articlesInquiry },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setArticles(data?.getAllBoardArticlesByAdmin?.list ?? []);
			setArticlesTotal(data?.getAllBoardArticlesByAdmin?.metaCounter[0]?.total ?? 0);
		},
	});

	/** HANDLERS **/
	const tabChangeHandler = (event: React.SyntheticEvent, value: BoardArticleStatus) => {
		setArticlesInquiry({ ...articlesInquiry, page: 1, search: { ...articlesInquiry.search, articleStatus: value } });
	};

	const categoryChangeHandler = (value: string) => {
		const search: T = { ...articlesInquiry.search };
		if (value === 'ALL') delete search.articleCategory;
		else search.articleCategory = value;
		setArticlesInquiry({ ...articlesInquiry, page: 1, search });
	};

	const changePageHandler = (event: unknown, newPage: number) => {
		setArticlesInquiry({ ...articlesInquiry, page: newPage + 1 });
	};

	const changeRowsPerPageHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
		setArticlesInquiry({ ...articlesInquiry, page: 1, limit: parseInt(event.target.value, 10) });
	};

	const openDialogHandler = (article: BoardArticle | null) => {
		setEditing(article);
		setDialogOpen(true);
	};

	const saveArticleHandler = async (input: BoardArticleInput): Promise<boolean> => {
		try {
			if (editing) await updateBoardArticleByAdmin({ variables: { input: { _id: editing._id, ...input } } });
			else await createBoardArticle({ variables: { input } });

			await getAllArticlesRefetch({ input: articlesInquiry });
			await sweetTopSmallSuccessAlert(editing ? 'Post saved' : 'Post published');
			return true;
		} catch (err: any) {
			await sweetErrorHandlingForAdmin(err);
			return false;
		}
	};

	const updateStatusHandler = async (article: BoardArticle, articleStatus: BoardArticleStatus) => {
		try {
			if (articleStatus === BoardArticleStatus.DELETE) {
				const confirmed = await sweetConfirmAlert(t('Move "{{title}}" to trash?', { title: article.articleTitle }));
				if (!confirmed) return;
			}
			await updateBoardArticleByAdmin({ variables: { input: { _id: article._id, articleStatus } } });
			await getAllArticlesRefetch({ input: articlesInquiry });
			await sweetTopSmallSuccessAlert(articleStatus === BoardArticleStatus.DELETE ? 'Moved to trash' : 'Post restored');
		} catch (err: any) {
			await sweetErrorHandlingForAdmin(err);
		}
	};

	const removeArticleHandler = async (article: BoardArticle) => {
		try {
			const confirmed = await sweetConfirmAlert(
				t('Delete "{{title}}" forever? This cannot be undone.', { title: article.articleTitle }),
			);
			if (!confirmed) return;
			await removeBoardArticleByAdmin({ variables: { input: article._id } });
			await getAllArticlesRefetch({ input: articlesInquiry });
			await sweetTopSmallSuccessAlert('Post deleted');
		} catch (err: any) {
			await sweetErrorHandlingForAdmin(err);
		}
	};

	return (
		<Stack className={'panel-page'}>
			<Box className={'panel-page-head'}>
				<div>
					<Typography variant="h4">{t('Blog')}</Typography>
					<span>{t('News, guides and reviews on the store blog. New posts show on the home page right away.')}</span>
				</div>
				<Box className={'head-actions'}>
					<Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => openDialogHandler(null)}>
						{t('New post')}
					</Button>
				</Box>
			</Box>

			<Stack className={'panel-card'}>
				<Box className={'panel-card-toolbar'}>
					<Tabs
						value={articlesInquiry.search.articleStatus ?? BoardArticleStatus.ACTIVE}
						onChange={tabChangeHandler}
						textColor="primary"
						indicatorColor="primary"
					>
						{statusTabs.map((tab) => (
							<Tab key={tab.value} value={tab.value} label={t(tab.label)} />
						))}
					</Tabs>
					<Box className={'toolbar-right'}>
						<Select
							size="small"
							value={articlesInquiry.search.articleCategory ?? 'ALL'}
							onChange={(e) => categoryChangeHandler(e.target.value)}
							className={'panel-select'}
						>
							<MenuItem value={'ALL'}>{t('All categories')}</MenuItem>
							{Object.values(BoardArticleCategory).map((category) => (
								<MenuItem key={category} value={category}>
									{t(articleCategoryLabels[category])}
								</MenuItem>
							))}
						</Select>
					</Box>
				</Box>

				<Box className={loading ? 'loading' : ''}>
					<AdminArticleList
						articles={articles}
						editArticleHandler={openDialogHandler}
						updateStatusHandler={updateStatusHandler}
						removeArticleHandler={removeArticleHandler}
					/>
				</Box>

				<TablePagination
					rowsPerPageOptions={[10, 20, 40]}
					component="div"
					count={articlesTotal}
					rowsPerPage={articlesInquiry.limit}
					page={articlesInquiry.page - 1}
					onPageChange={changePageHandler}
					onRowsPerPageChange={changeRowsPerPageHandler}
				/>
			</Stack>

			<ArticleDialog
				open={dialogOpen}
				article={editing}
				onClose={() => setDialogOpen(false)}
				onSave={saveArticleHandler}
			/>
		</Stack>
	);
};

AdminBlog.defaultProps = {
	initialInquiry: {
		page: 1,
		limit: 10,
		sort: 'createdAt',
		direction: Direction.DESC,
		search: { articleStatus: BoardArticleStatus.ACTIVE },
	},
};

export default withAdminLayout(AdminBlog, 'Blog');
