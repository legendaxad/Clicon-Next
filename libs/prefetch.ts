import Router from 'next/router';

/**
 * Next.js loads the texts of a page again for every link with another ?id= or ?category=, although they are the same file.
 * A shelf with 20 products would load them 20 times, so each page is only prepared once and without its query.
 **/
export const prefetchPagesOnce = () => {
	const router = Router.router;
	if (!router) return;
	const done = new Set<string>();
	const prefetch = router.prefetch.bind(router);

	router.prefetch = async (url, asPath, options) => {
		const [page] = url.split(/[?#]/);
		const key = `${options?.locale ?? ''}${page}`;
		if (done.has(key)) return;
		done.add(key);
		await prefetch(page, page, options);
	};
};
