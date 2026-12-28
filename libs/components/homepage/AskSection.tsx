import React, { useState } from 'react';
import { useTranslation } from 'next-i18next/pages';
import { Box, Button, Stack } from '@mui/material';
import { assistantVar } from '../../../apollo/store';
import { assistantQuestions } from '../../content';
import AnimatedTitle from '../common/AnimatedTitle';

/** "say what you need" box, it opens the shopping assistant with the question **/
const AskSection = () => {
	const { t } = useTranslation('common');
	const [question, setQuestion] = useState<string>('');

	/** HANDLERS **/
	const askHandler = (text: string) => {
		if (!text.trim()) return;
		assistantVar({ open: true, question: text.trim() });
		setQuestion('');
	};

	return (
		<Stack className={'ask-section'} component={'section'}>
			<Box className={'container'}>
				<AnimatedTitle text={t('Say what you need')} />
				<p>
					{t(
						'Describe it in your own words. Clicon looks through the products we have in stock and explains its picks.',
					)}
				</p>
				<form
					className={'ask-field'}
					onSubmit={(e) => {
						e.preventDefault();
						askHandler(question);
					}}
				>
					<input
						value={question}
						maxLength={400}
						aria-label={t('Your question') as string}
						placeholder={t('Headphones for a noisy train, under $150') as string}
						onChange={(e) => setQuestion(e.target.value)}
					/>
					<Button type="submit" variant="contained" disabled={!question.trim()}>
						{t('Ask')}
					</Button>
				</form>
				<Box className={'examples'}>
					{assistantQuestions.map((ele) => (
						<button key={ele} type="button" onClick={() => askHandler(t(ele) as string)}>
							{t(ele)}
						</button>
					))}
				</Box>
			</Box>
		</Stack>
	);
};

export default AskSection;
