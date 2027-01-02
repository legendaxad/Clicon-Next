import React from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { Badge, Tooltip } from '@mui/material';
import ForumRoundedIcon from '@mui/icons-material/ForumRounded';
import { useTranslation } from 'next-i18next/pages';
import { chatVar } from '../../../apollo/store';

/** on phones it would sit on the total and the pay button **/
const QUIET_PAGES = ['/cart', '/checkout'];

/** the public chat room, above the round "AI" button **/
const ChatButton = () => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const { open, unread } = useReactiveVar(chatVar);
	const quiet = QUIET_PAGES.some((page) => router.pathname.startsWith(page));

	return (
		<Tooltip title={open ? '' : t('Live chat')} placement={'left'}>
			<button
				type="button"
				className={`chat-float ${quiet ? 'quiet' : ''}`}
				aria-label={(unread ? `${t('Live chat')}, ${t('New messages')}: ${unread}` : t('Live chat')) as string}
				aria-expanded={open}
				onClick={() => chatVar({ open: !open, unread: 0 })}
			>
				<Badge badgeContent={unread || null} max={9} className={'count-badge'}>
					<ForumRoundedIcon />
				</Badge>
			</button>
		</Tooltip>
	);
};

export default ChatButton;
