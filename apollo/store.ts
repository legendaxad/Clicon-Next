import { makeVar } from '@apollo/client';
import { CustomJwtPayload } from '../libs/types/customJwtPayload';

export const themeVar = makeVar<{ mode: 'light' | 'dark' }>({ mode: 'light' });

export const userVar = makeVar<CustomJwtPayload>({
	_id: '',
	memberType: '',
	memberStatus: '',
	memberAuthType: '',
	memberEmail: '',
	memberFullName: '',
	memberPhone: '',
	memberImage: '',
	memberVerified: false,
	memberStoreName: '',
	memberStoreLogo: '',
});
