import React, { CSSProperties } from 'react';
import { NextPage } from 'next';
import Head from 'next/head';
import Link from 'next/link';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import AppImage from '../libs/components/common/AppImage';
import Logo from '../libs/components/common/Logo';
import useDesignText from '../libs/components/designs/common/useDesignText';
import { designPath, designs } from '../libs/designs';
import { premiumFonts } from '../libs/fonts/designs/premium';
import { minimalFonts } from '../libs/fonts/designs/minimal';
import { futuristicFonts } from '../libs/fonts/designs/futuristic';
import { editorialFonts } from '../libs/fonts/designs/editorial';
import { hybridFonts } from '../libs/fonts/designs/hybrid';
import styles from '../scss/designs/showcase.module.scss';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common', 'designs'])),
	},
});

const fonts: CSSProperties[] = [premiumFonts, minimalFonts, futuristicFonts, editorialFonts, hybridFonts];
const looks = [styles.premium, styles.minimal, styles.futuristic, styles.editorial, styles.hybrid];

/** the five home page designs side by side, each card in the colors and letters of its own page **/
const DesignShowcase: NextPage = () => {
	const { t } = useDesignText();
	const title = `${t('Five home pages for Clicon')}`;

	return (
		<div className={styles.page}>
			<Head>
				<title>{title}</title>
				<meta name={'title'} content={title} />
				<meta name={'robots'} content={'noindex'} key={'robots-design'} />
			</Head>
			<header className={styles.header}>
				<Logo />
				<h1>{title}</h1>
				<p>
					{t('Every page works with the real products, cart, wishlist and search. Open them, try them, then pick one.')}{' '}
					<Link href={'/'}>{t('See the home page of today')}</Link>
				</p>
			</header>
			<main>
				{designs.map((design, index) => (
					<article key={design.number} className={`${styles.card} ${looks[index]}`} style={fonts[index]}>
						<Link href={designPath(design.number)} className={styles.pictures} tabIndex={-1} aria-hidden>
							{(['desktop', 'more', 'phone'] as const).map((shot) => (
								<AppImage
									key={shot}
									src={`/img/designs/shots/${design.number}-${shot}.webp`}
									alt={''}
									width={shot === 'phone' ? 585 : 1440}
									height={shot === 'phone' ? 1200 : 900}
									sizes={shot === 'phone' ? '(max-width: 899px) 30vw, 16vw' : '(max-width: 899px) 90vw, 54vw'}
									priority={index === 0}
									className={styles[shot]}
								/>
							))}
						</Link>
						<div className={styles.text}>
							<h2>
								<span>{design.number}</span> {t(design.name)}
							</h2>
							<p>{t(design.idea)}</p>
							<ul className={styles.colors} aria-label={t('Colors') as string}>
								{design.colors.map((color) => (
									<li key={color} style={{ background: color }} title={color} />
								))}
							</ul>
							<dl>
								<div>
									<dt>{t('Typefaces')}</dt>
									<dd>{design.fonts}</dd>
								</div>
								<div>
									<dt>{t('Layout')}</dt>
									<dd>{t(design.layout)}</dd>
								</div>
								<div>
									<dt>{t('Motion')}</dt>
									<dd>{t(design.motion)}</dd>
								</div>
								<div>
									<dt>{t('Try this')}</dt>
									<dd>{t(design.tryThis)}</dd>
								</div>
							</dl>
							<Link href={designPath(design.number)} className={styles.open}>
								{t('Open design {{number}}', { number: design.number })}
							</Link>
						</div>
					</article>
				))}
			</main>
		</div>
	);
};

export default DesignShowcase;
