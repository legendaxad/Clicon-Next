import React from 'react';
import Link from 'next/link';
import { Stack } from '@mui/material';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import { useTranslation } from 'next-i18next/pages';

export interface BreadcrumbItem {
	label: string;
	href?: string;
}

const Breadcrumb = ({ items }: { items: BreadcrumbItem[] }) => {
	const { t } = useTranslation('common');
	return (
		<Stack className={'breadcrumb'}>
			<Stack className={'container'}>
				<Link href={'/'} className={'crumb'}>
					<HomeOutlinedIcon />
					<span>{t('Home')}</span>
				</Link>
				{items.map((item: BreadcrumbItem, index: number) => {
					const isLast = index === items.length - 1;
					return (
						<React.Fragment key={item.label}>
							<ChevronRightRoundedIcon className={'arrow'} />
							{item.href && !isLast ? (
								<Link href={item.href} className={'crumb'}>
									<span>{t(item.label)}</span>
								</Link>
							) : (
								<span className={`crumb ${isLast ? 'active' : ''}`}>{t(item.label)}</span>
							)}
						</React.Fragment>
					);
				})}
			</Stack>
		</Stack>
	);
};

export default Breadcrumb;
