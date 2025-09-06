import './App.css'
import XTPlot from './xt_plot'




// Generate 1000 test detections with unique timestamps
const baseTimestamp = 1678886400;
const testDetections = Array.from({ length: 1000 }, (_, i) => {
  const classificationTypes = ['tp', 'fp', 'fn'];
  const sources = ['cam1', 'cam2', 'cam3'];
  return {
    timestamp: baseTimestamp + i * 10,
    bbox_x: 10 + (i % 50),
    bbox_y: 20 + (i % 40),
    bbox_w: 30 + (i % 20),
    bbox_h: 40 + (i % 10),
    source: sources[i % sources.length],
    confidence: 0.5 + 0.5 * Math.abs(Math.sin(i / 100)),
    classification: classificationTypes[i % classificationTypes.length],
    eval_result: i % 2 === 0 ? 'ok' : 'fail',
  };
});

const testTimestamps = Array.from({ length: 1000 }, (_, i) => baseTimestamp + i * 10);
const testVlines = {
  selected: [baseTimestamp + 100 * 10],
  event: [baseTimestamp + 200 * 10, baseTimestamp + 500 * 10],
};

function App() {
  return (
    <>
      <XTPlot
        detections={testDetections}
        timestamps={testTimestamps}
        vlines={testVlines}
        yAxis="bbox_y"
        pivotColumn="classification"
        plotMode="scatter"
        confidenceTh={0.8}
        selectedPoint={null}
        plotControls={true}
        numCols={1}
        onUpdateYAxis={y => console.log('update:yAxis', y)}
        onUpdatePivotColumn={p => console.log('update:pivotColumn', p)}
        onUpdatePlotMode={m => console.log('update:plotMode', m)}
        onUpdateConfidenceTh={th => console.log('update:confidenceTh', th)}
        onUpdateSelectedPoint={pt => console.log('update:selectedPoint', pt)}
        onAddGlobalAnnotation={ts => console.log('add-global-annotation', ts)}
      />
    </>
  );
}

export default App
