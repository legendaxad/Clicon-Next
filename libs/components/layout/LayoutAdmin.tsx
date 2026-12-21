import type { ComponentType } from 'react';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import PanelFrame from '../panel/PanelFrame';
import { adminMenu } from '../admin/AdminMenuList';
import { getJwtToken, updateUserInfo } from '../../auth';
import { userVar } from '../../../apollo/store';
import { MemberType } from '../../enums/member.enum';

const withAdminLayout = (Component: ComponentType, title: string = 'Dashboard') => {
	return (props: object) => {
		const router = useRouter();
		const user = useReactiveVar(userVar);
		const [loading, setLoading] = useState(true);

		/** LIFECYCLES **/
		useEffect(() => {
			const jwt = getJwtToken();
			if (jwt) updateUserInfo(jwt);
			setLoading(false);
		}, []);

		useEffect(() => {
			if (!loading && user.memberType !== MemberType.ADMIN) {
				router.push('/account/join').then();
			}
		}, [loading, user, router]);

		if (!user || user?.memberType !== MemberType.ADMIN) return null;

		return (
			<PanelFrame title={title} roleLabel={'Super Admin'} menu={adminMenu}>
				<Component {...props} />
			</PanelFrame>
		);
	};
};

export default withAdminLayout;
