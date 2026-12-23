import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';

const eslintConfig = [
	...nextCoreWebVitals,
	{ ignores: ['.next/**', 'node_modules/**', 'next-env.d.ts'] },
	{
		rules: {
			'@next/next/no-img-element': 'off',
			// layouts are wrappers without a name, and dialogs fill their form in an effect
			'react/display-name': 'off',
			'react-hooks/set-state-in-effect': 'off',
		},
	},
];

export default eslintConfig;
