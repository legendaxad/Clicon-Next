import React, { useState } from 'react';
import { Box, Stack } from '@mui/material';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined';
import HeadsetMicOutlinedIcon from '@mui/icons-material/HeadsetMicOutlined';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import { Product } from '../../types/product/product';
import { ProductOptionGroup } from '../../enums/product.enum';
import ProductReviews from './ProductReviews';
import { useTranslation } from 'next-i18next/pages';

const tabs = ['DESCRIPTION', 'ADDITIONAL INFORMATION', 'SPECIFICATION', 'REVIEW'];
const features = [
	{ icon: <WorkspacePremiumOutlinedIcon />, text: 'Free 1 Year Warranty' },
	{ icon: <LocalShippingOutlinedIcon />, text: 'Free Shipping & Fasted Delivery' },
	{ icon: <HandshakeOutlinedIcon />, text: '100% Money-back guarantee' },
	{ icon: <HeadsetMicOutlinedIcon />, text: '24/7 Customer support' },
	{ icon: <CreditCardOutlinedIcon />, text: 'Secure payment method' },
];

const ProductTabs = ({ product }: { product: Product }) => {
	const { t } = useTranslation('common');
	const [active, setActive] = useState<number>(0);
	const groups = Array.from(new Set(product.productOptions.map((ele) => ele.optionGroup)));

	return (
		<Stack className={'product-tabs'}>
			<Box className={'tab-head'}>
				{tabs.map((tab, index) => (
					<span key={tab} className={`tab ${index === active ? 'active' : ''}`} onClick={() => setActive(index)}>
						{t(tab)}
					</span>
				))}
			</Box>
			<Box className={'tab-body'}>
				{active === 0 && (
					<Box className={'description'}>
						<Box className={'text'}>
							<h4>{t('Description')}</h4>
							<p>{product.productDesc ?? t('No description yet.')}</p>
						</Box>
						<Box className={'feature'}>
							<h4>{t('Feature')}</h4>
							{features.map((ele) => (
								<p key={ele.text}>
									{ele.icon}
									{t(ele.text)}
								</p>
							))}
						</Box>
						<Box className={'shipping'}>
							<h4>{t('Shipping Information')}</h4>
							<p>
								<strong>{t('Courier:')}</strong> {t('2 - 4 days, free shipping')}
							</p>
							<p>
								<strong>{t('Local Shipping:')}</strong> {t('up to one week, $19.00')}
							</p>
							<p>
								<strong>{t('UPS Ground Shipping:')}</strong> {t('4 - 6 days, $29.00')}
							</p>
							<p>
								<strong>{t('Unishop Global Export:')}</strong> {t('3 - 4 days, $39.00')}
							</p>
						</Box>
					</Box>
				)}
				{active === 1 && (
					<table className={'info-table'}>
						<tbody>
							<tr>
								<td>{t('Brand')}</td>
								<td>{product.productBrand}</td>
							</tr>
							<tr>
								<td>{t('Category')}</td>
								<td>{t(product.categoryData?.categoryName ?? '')}</td>
							</tr>
							<tr>
								<td>{t('Sold by')}</td>
								<td>{product.memberData?.memberStoreName}</td>
							</tr>
							{groups.map((group) => (
								<tr key={group}>
									<td>
										{group === ProductOptionGroup.COLOR ? t('Colors') : group.charAt(0) + group.slice(1).toLowerCase()}
									</td>
									<td>
										{product.productOptions
											.filter((ele) => ele.optionGroup === group)
											.map((ele) => ele.optionValue)
											.join(', ')}
									</td>
								</tr>
							))}
							<tr>
								<td>{t('Tags')}</td>
								<td>{product.productTags.join(', ')}</td>
							</tr>
						</tbody>
					</table>
				)}
				{active === 2 && (
					<table className={'info-table'}>
						<tbody>
							{product.productSpecs.map((spec) => (
								<tr key={spec.specName}>
									<td>{spec.specName}</td>
									<td>{spec.specValue}</td>
								</tr>
							))}
							{!product.productSpecs.length && (
								<tr>
									<td colSpan={2}>{t('No specification yet.')}</td>
								</tr>
							)}
						</tbody>
					</table>
				)}
				{active === 3 && <ProductReviews product={product} />}
			</Box>
		</Stack>
	);
};

export default ProductTabs;
