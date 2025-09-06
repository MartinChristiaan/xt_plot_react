import React, { useEffect, useRef, useState, useCallback } from 'react';
import Plotly from 'plotly.js-dist';
// @ts-ignore
import type { PlotlyHTMLElement } from 'plotly.js-dist';

function generateData() {
	const x = Array.from({ length: 10000 }, (_, i) => i);
	const y = x.map(v => Math.sin(v / 10) + Math.random() * 0.2);
	return { x, y };
}

// Types for props based on design.md
export interface Detection {
	timestamp: number;
	bbox_x: number;
	bbox_y: number;
	bbox_w: number;
	bbox_h: number;
	source: string;
	confidence?: number;
	classification?: string;
	eval_result?: string;
	[key: string]: any;
}

export interface VLines {
	[label: string]: number[];
}

export interface SelectedPoint {
	x: number;
	y: number;
}

export interface XtPlotProps {
	detections: Detection[];
	timestamps: number[];
		// vlines prop removed
	yAxis: string;
	pivotColumn: string;
	plotMode: 'scatter' | 'line';
	confidenceTh: number;
	selectedPoint: SelectedPoint | null;
	plotControls: boolean;
	numCols: number;
	// Event handlers (emits)
	onUpdateYAxis?: (yAxis: string) => void;
	onUpdatePivotColumn?: (pivot: string) => void;
	onUpdatePlotMode?: (mode: 'scatter' | 'line') => void;
	onUpdateConfidenceTh?: (th: number) => void;
	onUpdateSelectedPoint?: (pt: SelectedPoint) => void;
	onAddGlobalAnnotation?: (timestamp: number) => void;
}

// Default props for demonstration/testing
const defaultProps: XtPlotProps = {
	detections: [],
	timestamps: [],
	yAxis: 'bbox_y',
	pivotColumn: 'source',
	plotMode: 'scatter',
	confidenceTh: 0,
	selectedPoint: null,
	plotControls: false,
	numCols: 1,
};

const XtPlot: React.FC<Partial<XtPlotProps>> = (props) => {
	// Merge with defaults for demo
		const {
			detections,
			timestamps,
			// vlines removed
			yAxis,
			pivotColumn,
			plotMode,
			confidenceTh,
			selectedPoint,
			plotControls,
			numCols,
			onUpdateYAxis,
			onUpdatePivotColumn,
			onUpdatePlotMode,
			onUpdateConfidenceTh,
			onUpdateSelectedPoint,
			onAddGlobalAnnotation,
		} = { ...defaultProps, ...props };

		// State for the single active vertical line (vlineX: number | null)
		const [vlineX, setVlineX] = useState<number | null>(null);
			const plotDiv = useRef<HTMLDivElement>(null);
			const [currentX, setCurrentX] = useState<number | null>(null);
				// Compute cx, cy for each detection
				const detectionsWithCenters = detections.map(d => ({
					...d,
					cx: d.bbox_x + d.bbox_w / 2,
					cy: d.bbox_y + d.bbox_h / 2,
				}));

				// Filter by confidence
				const filtered = detectionsWithCenters.filter(d =>
					d.confidence === undefined || d.confidence >= confidenceTh
				);

				// Subsample if too many points
				const subsample = (arr: any[], max: number) =>
					arr.length > max ? arr.filter((_, i) => i % Math.ceil(arr.length / max) === 0) : arr;
				const plotData = subsample(filtered, 10000);

				// Color logic for pivotColumn
				const getColor = (val: string) => {
					if (pivotColumn === 'classification') {
						if (val === 'tp') return 'green';
						if (val === 'fp') return 'red';
						if (val === 'fn') return 'orange';
						return 'gray';
					}
					// Default color palette
					const palette = ['blue', 'purple', 'orange', 'brown', 'pink', 'cyan', 'black'];
					let idx = 0;
					if (typeof val === 'string') {
						idx = val.split('').reduce((a, c) => a + c.charCodeAt(0), 0) % palette.length;
					}
					return palette[idx];
				};

				// Group by pivotColumn
				const groups: { [key: string]: typeof plotData } = {};
				plotData.forEach(d => {
					const key = d[pivotColumn] ?? 'unknown';
					if (!groups[key]) groups[key] = [];
					groups[key].push(d);
				});

				// Prepare traces
				const traces = Object.entries(groups).map(([key, arr]) => ({
					x: arr.map(d => d.timestamp),
					y: arr.map(d => d[yAxis]),
					type: plotMode,
					mode: plotMode === 'scatter' ? 'markers' : 'lines+markers',
					marker: { color: getColor(key), size: 8 },
					name: String(key),
				}));

				// Highlight selectedPoint
				if (selectedPoint) {
					traces.push({
						x: [selectedPoint.x],
						y: [selectedPoint.y],
						type: 'scatter',
						mode: 'markers',
						marker: { color: 'black', size: 16, symbol: 'star' },
						name: 'Selected',
					});
				}

					// Only one vline at a time, at vlineX
					const vlineShapes = vlineX !== null ? [
						{
							type: 'line',
							x0: vlineX,
							x1: vlineX,
							yref: 'paper',
							y0: 0,
							y1: 1,
							line: { color: 'black', width: 2, dash: 'dot' },
						},
					] : [];

				// Axis range
				const allY = plotData.map(d => d[yAxis]).filter(y => typeof y === 'number');
				const yRange = allY.length ? [Math.min(...allY), Math.max(...allY)] : undefined;

				// Responsive width/height
				const width = Math.round(80 / numCols) + 'vw';
				const height = '20vh';

			// Draw or redraw the plot
			const drawPlot = useCallback(() => {
				if (!plotDiv.current) return;
				Plotly.newPlot(
					plotDiv.current,
					traces,
					{
						margin: { t: 40, l: 40, r: 10, b: 40 },
						hovermode: 'x',
						shapes: vlineShapes,
						yaxis: yRange ? { range: yRange } : undefined,
						width: undefined,
						height: undefined,
					},
					{ responsive: true }
				).then(() => {
					const plotlyDiv = plotDiv.current as unknown as PlotlyHTMLElement;
					// Remove all listeners by cloning node (React way)
					// @ts-expect-error for Plotly custom methods
					if (plotlyDiv.removeAllListeners) plotlyDiv.removeAllListeners();

					// Add hover event for red vertical line
					plotlyDiv.on('plotly_hover', (eventData: any) => {
						if (eventData.points && eventData.points.length > 0) {
							const xval = eventData.points[0].x;
							// Combine vlineShapes with red hover line at index 99 (arbitrary unused index)
							Plotly.relayout(plotlyDiv, {
								shapes: [
									...vlineShapes,
									{
										type: 'line',
										x0: xval,
										x1: xval,
										yref: 'paper',
										y0: 0,
										y1: 1,
										line: { color: 'red', width: 2 },
									},
								],
							});
						}
					});

					plotlyDiv.on('plotly_unhover', () => {
						// Remove the last shape (hover line)
						Plotly.relayout(plotlyDiv, {
							shapes: vlineShapes,
						});
					});

							plotlyDiv.on('plotly_click', (eventData: any) => {
								if (eventData.points && eventData.points.length > 0) {
									const pt = eventData.points[0];
									setVlineX(pt.x); // Set the vline to the clicked x
									if (onUpdateSelectedPoint) {
										onUpdateSelectedPoint({ x: pt.x, y: pt.y });
									}
								}
							});
				});
			}, [traces, vlineShapes, yRange, onUpdateSelectedPoint]);
	// Initial mount and redraw on data change
			useEffect(() => {
				drawPlot();
				return () => {
					if (plotDiv.current) {
						Plotly.purge(plotDiv.current);
					}
				};
			}, [drawPlot]);



		return (
			<div>
				<div
					ref={plotDiv}
					id="plot"
					style={{ width, height, marginTop: 20, minWidth: 300, minHeight: 200 }}
				/>
			</div>
		);
};

export default XtPlot;
