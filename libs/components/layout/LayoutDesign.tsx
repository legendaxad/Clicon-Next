import React, { CSSProperties, useEffect } from 'react';
import Head from 'next/head';
import { Stack } from '@mui/material';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { getJwtToken, updateUserInfo } from '../../auth';
import { designs } from '../../designs';
import Top from '../Top';
import Footer from '../Footer';
import DesignSwitch from '../designs/common/DesignSwitch';

interface DesignLook {
	/** 1 to 5 **/
	number: number;
	/** class of the design's own style module, it also colors the shared header and footer **/
	className: string;
	fonts: CSSProperties;
}

/** the store's real header, cart, search and footer around one of the five home page designs **/
const withLayoutDesign = (Component: any, look: DesignLook) => {
	const WithLayoutDesign = (props: any) => {
		const device = useDeviceDetect();
		const title = `${designs[look.number - 1].name}, Clicon`;

		/** LIFECYCLES **/
		useEffect(() => {
			const jwt = getJwtToken();
			if (jwt) updateUserInfo(jwt);
		}, []);

		return (
			<>
				<Head>
					<title>{title}</title>
					<meta name={'title'} content={title} />
					{/* a design to compare, not a page for search engines */}
					<meta name={'robots'} content={'noindex'} key={'robots-design'} />
				</Head>
				<DesignSwitch current={look.number} />
				<Stack
					id={device === 'mobile' ? 'mobile-wrap' : 'pc-wrap'}
					className={look.className}
					style={look.fonts}
					suppressHydrationWarning
				>
					<Stack id={'top'}>
						<Top />
					</Stack>

					<Stack component={'main'} id={'main'}>
						<Component {...props} />
					</Stack>

					<Stack id={'footer'}>
						<Footer />
					</Stack>
				</Stack>
			</>
		);
	};
	return WithLayoutDesign;
};

export default withLayoutDesign;
