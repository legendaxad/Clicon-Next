import React from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import { GET_CATEGORIES } from '../../../../apollo/user/query';
import { Category } from '../../../types/category/category';
import useDesignText from '../common/useDesignText';
import styles from '../../../../scss/designs/premium.module.scss';

/** facts from the checkout and the help center, the same numbers as there **/
const promises = [
	{ title: 'Delivered free from $100', text: 'Standard delivery takes about 5 days, express about 2.' },
	{ title: '30 days to change your mind', text: 'Write to us and we tell you where to send it.' },
	{ title: 'Every seller is approved', text: 'A new store waits for our yes before it can list a product.' },
];

/** all departments in one sentence, then what happens after you buy **/
const Departments = () => {
	const { t } = useDesignText();

	/** APOLLO REQUESTS **/
	const { data } = useQuery(GET_CATEGORIES, { fetchPolicy: 'cache-first' });
	const categories: Category[] = (data?.getCategories ?? []).filter((ele: Category) => ele.categoryProducts > 0);

	return (
		<section className={styles.departments}>
			<nav aria-label={t('Categories') as string}>
				{categories.map((category) => (
					<Link key={category._id} href={`/shop?category=${category._id}`}>
						{t(category.categoryName)}
					</Link>
				))}
			</nav>
			<dl>
				{promises.map((ele) => (
					<div key={ele.title}>
						<dt>{t(ele.title)}</dt>
						<dd>{t(ele.text)}</dd>
					</div>
				))}
			</dl>
		</section>
	);
};

export default Departments;
