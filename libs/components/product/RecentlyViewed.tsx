import React, { useEffect, useState } from 'react';
import { useQuery } from '@apollo/client';
import { useTranslation } from 'next-i18next/pages';
import { Box, Stack } from '@mui/material';
import { GET_PRODUCTS_BY_IDS } from '../../../apollo/user/query';
import { Product } from '../../types/product/product';
import { readViewed } from '../../shop';
import ProductRow from '../common/ProductRow';
import AnimatedTitle from '../common/AnimatedTitle';

const COUNT = 6;

/** the last products opened in this browser, works for guests too **/
const RecentlyViewed = ({ exceptId }: { exceptId?: string }) => {
	const { t } = useTranslation('common');
	const [ids, setIds] = useState<string[]>([]);

	/** LIFECYCLES **/
	useEffect(() => {
		setIds(
			readViewed()
				.filter((id) => id !== exceptId)
				.slice(0, COUNT),
		);
	}, [exceptId]);

	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_PRODUCTS_BY_IDS, { variables: { input: ids }, skip: !ids.length });
	const products: Product[] = data?.getProductsByIds ?? [];
	if (!products.length) return null;

	return (
		<Stack className={'recently-viewed'} component={'section'}>
			<Box className={'container'}>
				<Box className={'section-head'}>
					<AnimatedTitle text={t('You looked at')} />
				</Box>
				<Box className={'row-grid'}>
					{products.map((product) => (
						<ProductRow key={product._id} product={product} />
					))}
				</Box>
			</Box>
		</Stack>
	);
};

export default RecentlyViewed;
