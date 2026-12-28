import React from 'react';

/** CLICON mark: a ring made of two machined parts that open around a blue core. Colors follow the text around it **/
const Logo = ({ markOnly = false }: { markOnly?: boolean }) => (
	<span className={'clicon-logo'} role={'img'} aria-label={'Clicon'}>
		<svg viewBox="0 0 40 40" fill="none" aria-hidden>
			<path className={'part top'} d="M31.03 11.38A14 14 0 0 0 6.08 18.54" stroke="currentColor" strokeWidth="6.5" />
			<path className={'part bottom'} d="M31.03 28.62A14 14 0 0 1 6.08 21.46" stroke="currentColor" strokeWidth="6.5" />
			<circle className={'core'} cx="20" cy="20" r="4.6" fill="#1F5BFF" />
		</svg>
		{!markOnly && <b aria-hidden>CLICON</b>}
	</span>
);

export default Logo;
