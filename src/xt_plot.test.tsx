import { render} from 'vitest-browser-react'
import { expect, describe,it } from 'vitest'
import XTPlot from './xt_plot';


const testDetections = [
  { id: 1, source: 'cam1', bbox_y: 100, confidence: 0.8, timestamp: 0 },
  { id: 2, source: 'cam2', bbox_y: 120, confidence: 0.9, timestamp: 1 },
  { id: 3, source: 'cam1', bbox_y: 110, confidence: 0.6, timestamp: 2 },
  { id: 4, source: 'cam2', bbox_y: 130, confidence: 0.7, timestamp: 3 },
];

const testTimestamps = [0, 1, 2, 3];

describe('XTPlot', () => {
  const baseProps = {
    detections: testDetections,
    timestamps: testTimestamps,
    vlines: {},
    yAxis: 'bbox_y',
    pivotColumn: 'source',
    plotMode: 'scatter' as const,
    confidenceTh: 0.5,
    selectedPoint: null,
    plotControls: false,
    numCols: 1,
  };

  it('renders without crashing', async () => {
    const screen = render(<XTPlot {...baseProps} />);
    // Should render a Plotly chart container
    await expect(screen.getByTestId('my-div')).toBeVisible();
  });

});
