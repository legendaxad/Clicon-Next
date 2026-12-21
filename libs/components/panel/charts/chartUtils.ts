/** small helpers shared by the panel charts (plain SVG, no chart library) **/

export const compactNumber = (value: number): string => {
	const abs = Math.abs(value);
	if (abs >= 1_000_000) return `${parseFloat((value / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 1))}M`;
	if (abs >= 10_000) return `${Math.round(value / 1000)}K`;
	if (abs >= 1_000) return `${parseFloat((value / 1000).toFixed(1))}K`;
	return `${Math.round(value)}`;
};

export const formatMoney = (value: number): string => {
	const digits = Number.isInteger(value) ? 0 : 2;
	return `$${value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
};

export const compactMoney = (value: number): string => `$${compactNumber(value)}`;

/** clean axis ticks: 0 and 4 steps of 1, 2, 2.5 or 5 x 10^n **/
export const niceTicks = (max: number, count: number = 4): number[] => {
	if (max <= 0) return [0, 1, 2, 3, 4].slice(0, count + 1);
	const raw = max / count;
	const power = Math.pow(10, Math.floor(Math.log10(raw)));
	const step = [1, 2, 2.5, 5, 10].map((ele) => ele * power).find((ele) => ele >= raw) ?? raw;
	return Array.from({ length: count + 1 }, (_, index) => index * step);
};

/** entity -> slot, never by rank: the colour of an order status never changes **/
export const orderStatusSeries: { [key: string]: { label: string; slot: number } } = {
	PLACED: { label: 'Placed', slot: 1 },
	PACKAGING: { label: 'Packaging', slot: 4 },
	ON_THE_ROAD: { label: 'On the road', slot: 7 },
	DELIVERED: { label: 'Delivered', slot: 3 },
	CANCELLED: { label: 'Cancelled', slot: 8 },
};
