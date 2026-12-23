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
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import { Category } from '../../../types/category/category';
import { CategoryStatus } from '../../../enums/category.enum';
import { getImageUrl } from '../../../utils';
import { useTranslation } from 'next-i18next/pages';

interface CategoryListProps {
	categories: Category[];
	editCategoryHandler: (category: Category) => void;
	updateStatusHandler: (category: Category, categoryStatus: CategoryStatus) => void;
}

export const CategoryList = ({ categories, editCategoryHandler, updateStatusHandler }: CategoryListProps) => {
	const { t } = useTranslation('common');
	return (
		<TableContainer className={'panel-table'}>
			<Table>
				<TableHead>
					<TableRow>
						<TableCell>{t('Category')}</TableCell>
						<TableCell>{t('Description')}</TableCell>
						<TableCell>{t('Products')}</TableCell>
						<TableCell>{t('Position')}</TableCell>
						<TableCell>{t('Status')}</TableCell>
						<TableCell>{t('Updated')}</TableCell>
						<TableCell align="right">{t('Actions')}</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{categories.length === 0 && (
						<TableRow>
							<TableCell colSpan={7} className={'empty'}>
								{t('No categories here.')}
							</TableCell>
						</TableRow>
					)}
					{categories.map((category) => (
						<TableRow key={category._id} hover>
							<TableCell>
								<Box className={'member-cell'}>
									<Avatar variant="rounded" src={getImageUrl(category.categoryImage)} className={'product-thumb'} />
									<div>
										<strong>{category.categoryName}</strong>
										<span>/{category.categorySlug}</span>
									</div>
								</Box>
							</TableCell>
							<TableCell className={'wrap-cell'}>
								{category.categoryDesc ?? <span className={'muted'}>-</span>}
							</TableCell>
							<TableCell>{category.categoryProducts}</TableCell>
							<TableCell>{category.categoryOrder}</TableCell>
							<TableCell>
								<Chip
									size="small"
									variant="outlined"
									label={t(category.categoryStatus)}
									color={category.categoryStatus === CategoryStatus.ACTIVE ? 'success' : 'warning'}
								/>
							</TableCell>
							<TableCell>{moment(category.updatedAt).format('MMM D, YYYY')}</TableCell>
							<TableCell align="right">
								<Box className={'row-actions'}>
									<Tooltip title={t('Edit')}>
										<IconButton onClick={() => editCategoryHandler(category)}>
											<EditOutlinedIcon />
										</IconButton>
									</Tooltip>
									{category.categoryStatus === CategoryStatus.ACTIVE ? (
										<Tooltip title={t('Hide from the store')}>
											<IconButton onClick={() => updateStatusHandler(category, CategoryStatus.HIDDEN)}>
												<VisibilityOffOutlinedIcon />
											</IconButton>
										</Tooltip>
									) : (
										<Tooltip title={t('Show in the store')}>
											<IconButton onClick={() => updateStatusHandler(category, CategoryStatus.ACTIVE)}>
												<VisibilityOutlinedIcon />
											</IconButton>
										</Tooltip>
									)}
									<Tooltip title={category.categoryProducts > 0 ? t('Move its products first') : t('Delete')}>
										<span>
											<IconButton
												className={'danger'}
												disabled={category.categoryProducts > 0}
												onClick={() => updateStatusHandler(category, CategoryStatus.DELETE)}
											>
												<DeleteOutlineRoundedIcon />
											</IconButton>
										</span>
									</Tooltip>
								</Box>
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</TableContainer>
	);
};
