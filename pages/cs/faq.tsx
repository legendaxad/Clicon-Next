import React, { useEffect, useState } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { Accordion, AccordionDetails, AccordionSummary, Box, Stack } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { faqs, faqTopics } from '../../libs/content';
import AskSupportForm from '../../libs/components/content/AskSupportForm';
import { useTranslation } from 'next-i18next/pages';
import AnimatedTitle from '../../libs/components/common/AnimatedTitle';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

/** screen 21 FAQs: ?topic= and ?search= come from the help center (24) **/
const Faq: NextPage = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const [topic, setTopic] = useState<string>('');
	const [text, setText] = useState<string>('');
	const [expanded, setExpanded] = useState<string | false>(false);

	/** LIFECYCLES **/
	useEffect(() => {
		if (!router.isReady) return;
		const search = (router.query.search as string) ?? '';
		setTopic((router.query.topic as string) ?? '');
		setText(search);
		const exact = faqs.find((faq) => faq.question === search);
		setExpanded(exact ? exact.question : search ? false : faqs[0].question);
	}, [router.isReady, router.query.topic, router.query.search]);

	const keyword = text.trim().toLowerCase();
	const list = faqs.filter(
		(faq) =>
			(!topic || faq.topic === topic) && (!keyword || `${faq.question} ${faq.answer}`.toLowerCase().includes(keyword)),
	);

	return (
		<Stack className={'faq-page'}>
			<Stack className={'container'}>
				<Stack className={'faq-main'}>
					<AnimatedTitle tag={'h1'} text={t('Frequently Asked Questions')} />
					<Box className={'faq-tools'}>
						<Box className={'faq-search'}>
							<SearchRoundedIcon />
							<input value={text} placeholder={t('Search questions...')} onChange={(e) => setText(e.target.value)} />
						</Box>
						<Box className={'topic-chips'}>
							<button className={!topic ? 'active' : ''} onClick={() => setTopic('')}>
								{t('All')}
							</button>
							{faqTopics.map((ele) => (
								<button
									key={ele.key}
									className={topic === ele.key ? 'active' : ''}
									onClick={() => setTopic(topic === ele.key ? '' : ele.key)}
								>
									{t(ele.label)}
								</button>
							))}
						</Box>
					</Box>

					<Box className={'faq-list'}>
						{list.map((faq) => (
							<Accordion
								key={faq.question}
								disableGutters
								elevation={0}
								expanded={expanded === faq.question}
								onChange={(e, open) => setExpanded(open ? faq.question : false)}
							>
								<AccordionSummary expandIcon={expanded === faq.question ? <RemoveRoundedIcon /> : <AddRoundedIcon />}>
									{t(faq.question)}
								</AccordionSummary>
								<AccordionDetails>{t(faq.answer)}</AccordionDetails>
							</Accordion>
						))}
						{!list.length && (
							<Box className={'no-data'}>
								<img src={'/img/icons/empty.svg'} alt={''} />
								<p>{t('No question matches your search. Ask our support team on the right.')}</p>
							</Box>
						)}
					</Box>
				</Stack>

				<AskSupportForm />
			</Stack>
		</Stack>
	);
};

export default withLayoutBasic(Faq);
