import React, { useState } from 'react';
import { useRouter } from 'next/router';
import useDesignText from '../common/useDesignText';
import styles from '../../../../scss/designs/minimal.module.scss';

/** the same facts as in the help center **/
const answers: { question: string; answer: string }[] = [
	{ question: 'When does it arrive?', answer: 'In about 5 days. Express takes about 2.' },
	{ question: 'What does delivery cost?', answer: 'Nothing from $100, otherwise $10.' },
	{ question: 'Can I send it back?', answer: 'Yes, within 30 days.' },
	{ question: 'Who sells it?', answer: 'Stores we have checked and approved.' },
];

/** four questions with short answers, then a search field for everything that was not on this page **/
const Answers = () => {
	const { t } = useDesignText();
	const router = useRouter();
	const [text, setText] = useState<string>('');

	/** HANDLERS **/
	const searchHandler = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!text.trim()) return;
		await router.push(`/shop?text=${encodeURIComponent(text.trim())}`);
	};

	return (
		<section className={styles.answers}>
			<dl>
				{answers.map((ele) => (
					<div key={ele.question}>
						<dt>{t(ele.question)}</dt>
						<dd>{t(ele.answer)}</dd>
					</div>
				))}
			</dl>
			<form role={'search'} onSubmit={searchHandler}>
				<label htmlFor={'minimal-search'}>{t('Did not see it here?')}</label>
				<div>
					<input
						id={'minimal-search'}
						type="search"
						value={text}
						placeholder={t('Type what you want') as string}
						onChange={(e) => setText(e.target.value)}
					/>
					<button type="submit" className={styles.button} disabled={!text.trim()}>
						{t('Search')}
					</button>
				</div>
			</form>
		</section>
	);
};

export default Answers;
