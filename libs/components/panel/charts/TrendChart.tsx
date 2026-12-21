import React, { useEffect, useMemo, useRef, useState } from 'react';
import moment from 'moment';
import { Box } from '@mui/material';
import { niceTicks } from './chartUtils';

export interface TrendPoint {
	date: string;
	value: number;
}

interface TrendChartProps {
	data: TrendPoint[];
	height?: number;
	axisFormat: (value: number) => string;
	valueFormat: (value: number) => string;
	valueLabel: string;
}

const PAD = { top: 16, right: 16, bottom: 28, left: 52 };

/** one series over time: 2px line, 10% area wash, crosshair + tooltip on hover **/
const TrendChart = ({ data, height = 320, axisFormat, valueFormat, valueLabel }: TrendChartProps) => {
	const boxRef = useRef<HTMLDivElement>(null);
	const [width, setWidth] = useState<number>(720);
	const [hover, setHover] = useState<number | null>(null);

	/** LIFECYCLES **/
	useEffect(() => {
		const element = boxRef.current;
		if (!element || typeof ResizeObserver === 'undefined') return;
		const observer = new ResizeObserver((entries) => setWidth(Math.max(320, entries[0].contentRect.width)));
		observer.observe(element);
		return () => observer.disconnect();
	}, []);

	const chart = useMemo(() => {
		const plotW = width - PAD.left - PAD.right;
		const plotH = height - PAD.top - PAD.bottom;
		const ticks = niceTicks(Math.max(...data.map((ele) => ele.value), 0));
		const top = ticks[ticks.length - 1] || 1;
		const x = (index: number) => PAD.left + (data.length > 1 ? (index / (data.length - 1)) * plotW : plotW / 2);
		const y = (value: number) => PAD.top + plotH - (value / top) * plotH;
		const points = data.map((ele, index) => [x(index), y(ele.value)]);
		const line = points.map(([px, py], index) => `${index ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)}`).join(' ');
		const area = points.length
			? `${line} L${points[points.length - 1][0].toFixed(1)},${y(0)} L${points[0][0].toFixed(1)},${y(0)} Z`
			: '';
		const labelEvery = Math.max(1, Math.ceil(data.length / Math.max(2, Math.floor(plotW / 90))));
		return { plotW, plotH, ticks, x, y, line, area, labelEvery };
	}, [data, width, height]);

	/** HANDLERS **/
	const moveHandler = (e: React.MouseEvent<SVGRectElement>) => {
		const rect = e.currentTarget.getBoundingClientRect();
		const ratio = (e.clientX - rect.left) / rect.width;
		setHover(Math.min(data.length - 1, Math.max(0, Math.round(ratio * (data.length - 1)))));
	};

	const active = hover !== null ? data[hover] : null;

	return (
		<Box className={'trend-chart'} ref={boxRef}>
			<svg width={width} height={height} role="img" aria-label={`${valueLabel} by day`}>
				{chart.ticks.map((tick) => (
					<g key={tick} className={'grid'}>
						<line x1={PAD.left} x2={width - PAD.right} y1={chart.y(tick)} y2={chart.y(tick)} />
						<text x={PAD.left - 10} y={chart.y(tick)} textAnchor="end" dominantBaseline="middle">
							{axisFormat(tick)}
						</text>
					</g>
				))}
				{data.map((ele, index) =>
					index % chart.labelEvery === 0 ? (
						<text key={ele.date} className={'x-label'} x={chart.x(index)} y={height - 8} textAnchor="middle">
							{moment(ele.date).format('MMM D')}
						</text>
					) : null,
				)}
				<path key={`area-${data.length}`} className={'area'} d={chart.area} />
				<path key={`line-${data.length}-${chart.line.length}`} className={'line draw'} d={chart.line} pathLength={1} />
				{active && hover !== null && (
					<g className={'crosshair'}>
						<line x1={chart.x(hover)} x2={chart.x(hover)} y1={PAD.top} y2={PAD.top + chart.plotH} />
						<circle cx={chart.x(hover)} cy={chart.y(active.value)} r={5} />
					</g>
				)}
				<rect
					className={'hit'}
					x={PAD.left}
					y={PAD.top}
					width={chart.plotW}
					height={chart.plotH}
					onMouseMove={moveHandler}
					onMouseLeave={() => setHover(null)}
				/>
			</svg>
			{active && hover !== null && (
				<Box
					className={'chart-tooltip'}
					style={{
						left: Math.min(chart.x(hover) + 12, width - 170),
						top: Math.max(chart.y(active.value) - 64, 0),
					}}
				>
					<span>{moment(active.date).format('ddd, MMM D, YYYY')}</span>
					<strong>{valueFormat(active.value)}</strong>
					<em>{valueLabel}</em>
				</Box>
			)}
		</Box>
	);
};

export default TrendChart;
