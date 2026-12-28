import React from 'react';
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
import { Brand } from '../../../types/brand/brand';
import { BrandStatus } from '../../../enums/brand.enum';
import { getImageUrl } from '../../../utils';
import { useTranslation } from 'next-i18next/pages';

interface BrandListProps {
	brands: Brand[];
	editBrandHandler: (brand: Brand) => void;
	updateStatusHandler: (brand: Brand, brandStatus: BrandStatus) => void;
	removeBrandHandler: (brand: Brand) => void;
}

export const BrandList = ({ brands, editBrandHandler, updateStatusHandler, removeBrandHandler }: BrandListProps) => {
	const { t } = useTranslation('common');
	return (
		<TableContainer className={'panel-table'}>
			<Table>
				<TableHead>
					<TableRow>
						<TableCell>{t('Brand')}</TableCell>
						<TableCell>{t('Description')}</TableCell>
						<TableCell>{t('Products')}</TableCell>
						<TableCell>{t('Shown first')}</TableCell>
						<TableCell>{t('Status')}</TableCell>
						<TableCell align="right">{t('Actions')}</TableCell>
					</TableRow>
				</TableHead>
				<TableBody>
					{brands.length === 0 && (
						<TableRow>
							<TableCell colSpan={6} className={'empty'}>
								{t('No brands here.')}
							</TableCell>
						</TableRow>
					)}
					{brands.map((brand) => (
						<TableRow key={brand.brandName} hover>
							<TableCell>
								<Box className={'member-cell'}>
									<Avatar
										variant="rounded"
										src={brand.brandLogo ? getImageUrl(brand.brandLogo) : undefined}
										className={'product-thumb'}
									>
										{brand.brandName.charAt(0)}
									</Avatar>
									<div>
										<strong>{brand.brandName}</strong>
										<span>{brand._id ? '' : t('From products, not set up yet')}</span>
									</div>
								</Box>
							</TableCell>
							<TableCell className={'wrap-cell'}>{brand.brandDesc || <span className={'muted'}>-</span>}</TableCell>
							<TableCell>{brand.brandProducts}</TableCell>
							<TableCell>{brand.brandFeatured ? t('Yes') : <span className={'muted'}>-</span>}</TableCell>
							<TableCell>
								<Chip
									size="small"
									variant="outlined"
									label={t(brand.brandStatus)}
									color={brand.brandStatus === BrandStatus.ACTIVE ? 'success' : 'warning'}
								/>
							</TableCell>
							<TableCell align="right">
								<Box className={'row-actions'}>
									<Tooltip title={brand._id ? t('Edit') : t('Set up this brand')}>
										<IconButton onClick={() => editBrandHandler(brand)}>
											<EditOutlinedIcon />
										</IconButton>
									</Tooltip>
									{brand._id && brand.brandStatus === BrandStatus.ACTIVE && (
										<Tooltip title={t('Hide from the store')}>
											<IconButton onClick={() => updateStatusHandler(brand, BrandStatus.HIDDEN)}>
												<VisibilityOffOutlinedIcon />
											</IconButton>
										</Tooltip>
									)}
									{brand._id && brand.brandStatus === BrandStatus.HIDDEN && (
										<Tooltip title={t('Show in the store')}>
											<IconButton onClick={() => updateStatusHandler(brand, BrandStatus.ACTIVE)}>
												<VisibilityOutlinedIcon />
											</IconButton>
										</Tooltip>
									)}
									{brand._id && (
										<Tooltip title={t('Delete')}>
											<IconButton className={'danger'} onClick={() => removeBrandHandler(brand)}>
												<DeleteOutlineRoundedIcon />
											</IconButton>
										</Tooltip>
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
