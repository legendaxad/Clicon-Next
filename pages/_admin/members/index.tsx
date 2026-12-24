import React from 'react';
import type { NextPage } from 'next';
import withAdminLayout from '../../../libs/components/layout/LayoutAdmin';
import MembersPanel from '../../../libs/components/admin/members/MembersPanel';
import { serverSideTranslations } from 'next-i18next/pages/serverSideTranslations';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const AdminMembers: NextPage = () => {
	return <MembersPanel sellerView={false} />;
};

export default withAdminLayout(AdminMembers, 'Members');
