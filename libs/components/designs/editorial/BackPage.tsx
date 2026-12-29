import React from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { GET_CATEGORIES } from '../../../../apollo/user/query';
import { Category } from '../../../types/category/category';
import useDesignText from '../common/useDesignText';
import Spread from './Spread';
import styles from '../../../../scss/designs/editorial.module.scss';

/** the index on the last page: every category and how many products it has now **/
const BackPage = () => {
	const { t } = useDesignText();

	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_CATEGORIES, { fetchPolicy: 'cache-first' });
	const categories: Category[] = (data?.getCategories ?? []).filter((ele: Category) => ele.categoryProducts > 0);

	return (
		<Spread className={styles.back} last>
			<h2>{t('Index')}</h2>
			<ul>
				{categories.map((category) => (
					<li key={category._id}>
						<Link href={`/shop?category=${category._id}`}>
							<span>{t(category.categoryName)}</span>
							<i aria-hidden />
							<span>{category.categoryProducts}</span>
						</Link>
					</li>
				))}
			</ul>
			<Link href={'/shop'} className={styles.button}>
				{t('Shop all products')}
			</Link>
		</Spread>
	);
};

export default BackPage;
