import React, { useEffect, useState } from 'react';
import { useMutation, useReactiveVar } from '@apollo/client';
import { Box, Button, CircularProgress } from '@mui/material';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { CREATE_INQUIRY } from '../../../apollo/user/mutation';
import { userVar } from '../../../apollo/store';
import { InquiryInput } from '../../types/inquiry/inquiry';
import { getErrorMessage } from '../../auth';
import { sweetMixinErrorAlert } from '../../sweetAlert';

const emptyInput: InquiryInput = { inquiryName: '', inquiryEmail: '', inquirySubject: '', inquiryMessage: '' };

/** "Don’t find your answer, Ask for support." box on screen 21 **/
const AskSupportForm = () => {
	const user = useReactiveVar(userVar);
	const [input, setInput] = useState<InquiryInput>(emptyInput);
	const [sending, setSending] = useState<boolean>(false);
	const [sent, setSent] = useState<boolean>(false);

	/** APOLLO REQUESTS **/
	const [createInquiry] = useMutation(CREATE_INQUIRY);

	/** LIFECYCLES **/
	useEffect(() => {
		if (!user?._id) return;
		setInput((prev) => ({
			...prev,
			inquiryName: prev.inquiryName || user.memberFullName || '',
			inquiryEmail: prev.inquiryEmail || user.memberEmail || '',
		}));
	}, [user?._id, user?.memberFullName, user?.memberEmail]);

	/** HANDLERS **/
	const handleInput = (key: keyof InquiryInput, value: string) => setInput({ ...input, [key]: value });

	const submitHandler = async (e: React.FormEvent) => {
		e.preventDefault();
		try {
			setSending(true);
			await createInquiry({
				variables: {
					input: {
						inquiryName: input.inquiryName.trim(),
						inquiryEmail: input.inquiryEmail.trim(),
						inquirySubject: input.inquirySubject.trim(),
						inquiryMessage: input.inquiryMessage.trim(),
					},
				},
			});
			setSent(true);
			setInput({ ...input, inquirySubject: '', inquiryMessage: '' });
		} catch (err: any) {
			sweetMixinErrorAlert(getErrorMessage(err)).then();
		} finally {
			setSending(false);
		}
	};

	const disabled =
		sending ||
		input.inquiryName.trim().length < 2 ||
		!/^\S+@\S+\.\S+$/.test(input.inquiryEmail.trim()) ||
		input.inquirySubject.trim().length < 3 ||
		input.inquiryMessage.trim().length < 10;

	return (
		<Box className={'ask-support'} id={'ask'}>
			<h3>Don’t find your answer, Ask for support.</h3>
			<p>Send us your question and our support team will reply to your email within one business day.</p>
			{sent ? (
				<Box className={'sent-box'}>
					<CheckCircleOutlineRoundedIcon />
					<strong>Thank you! Your message was sent.</strong>
					<span>We will answer to {input.inquiryEmail} soon.</span>
					<Button variant="text" onClick={() => setSent(false)}>
						Send another message
					</Button>
				</Box>
			) : (
				<form onSubmit={submitHandler}>
					<input
						value={input.inquiryName}
						placeholder={'Your name'}
						maxLength={50}
						onChange={(e) => handleInput('inquiryName', e.target.value)}
					/>
					<input
						type="email"
						value={input.inquiryEmail}
						placeholder={'Email address'}
						onChange={(e) => handleInput('inquiryEmail', e.target.value)}
					/>
					<input
						value={input.inquirySubject}
						placeholder={'Subject'}
						maxLength={100}
						onChange={(e) => handleInput('inquirySubject', e.target.value)}
					/>
					<textarea
						value={input.inquiryMessage}
						placeholder={'How can we help? (at least 10 characters)'}
						maxLength={2000}
						onChange={(e) => handleInput('inquiryMessage', e.target.value)}
					/>
					<Button
						type="submit"
						variant="contained"
						disabled={disabled}
						endIcon={!sending && <ArrowForwardRoundedIcon />}
					>
						{sending ? <CircularProgress size={18} color="inherit" /> : 'SEND MESSAGE'}
					</Button>
				</form>
			)}
		</Box>
	);
};

export default AskSupportForm;
