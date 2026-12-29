import React, { useState } from 'react';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import { assistantVar } from '../../../../apollo/store';
import { assistantQuestions } from '../../../content';
import useDesignText from '../common/useDesignText';
import styles from '../../../../scss/designs/futuristic.module.scss';

/** the shopping assistant of the store, it opens with the question typed here **/
const Orb = () => {
	const { t } = useDesignText();
	const [question, setQuestion] = useState<string>('');

	/** HANDLERS **/
	const askHandler = (text: string) => {
		if (!text.trim()) return;
		assistantVar({ open: true, question: text.trim() });
		setQuestion('');
	};

	return (
		<section className={styles.orbSection}>
			<div className={styles.orb} aria-hidden />
			<h2>{t('Say it. Find it.')}</h2>
			<form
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
				<button type="submit" className={styles.round} aria-label={t('Ask') as string} disabled={!question.trim()}>
					<ArrowUpwardRoundedIcon />
				</button>
			</form>
			<div className={styles.examples}>
				{assistantQuestions.map((ele) => (
					<button key={ele} type="button" onClick={() => askHandler(t(ele) as string)}>
						{t(ele)}
					</button>
				))}
			</div>
		</section>
	);
};

export default Orb;
