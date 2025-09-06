# XTPlot Vue Component Design

This document outlines the design and requirements for a Vue component that replicates the functionality of the Python `XT_plot` component.

## Component Name

`XTPlot`

## Overview

The `XTPlot` component will display a Plotly chart (either scatter or line) of time-series data. It will provide controls for customizing the plot's appearance and will interact with a shared state to display and manipulate data.

## Props

The component will accept the following props:

- `detections`: `Array` of `Object`. An array of data points to be plotted. Each object represents a detection and should have at least the following properties:
    - `timestamp`: `Number`
    - `bbox_x`: `Number`
    - `bbox_y`: `Number`
    - `bbox_w`: `Number`
    - `bbox_h`: `Number`
    - `source`: `String`
    - `confidence`: `Number` (optional)
    - `classification`: `String` (optional)
    - `eval_result`: `String` (optional)
- `timestamps`: `Array` of `Number`. A sorted array of all available timestamps.
- `vlines`: `Object`. An object where keys are labels and values are arrays of timestamps to display as vertical lines. Example: `{ "selected": [1678886400], "event": [1678886410, 1678886420] }`
- `yAxis`: `String`. The key from the `detections` objects to be used for the y-axis.
- `pivotColumn`: `String`. The key from the `detections` objects to be used for color-coding the data.
- `plotMode`: `String`. The type of plot to display. Can be either `"scatter"` or `"line"`.
- `confidenceTh`: `Number`. A value between 0 and 1 used to filter detections based on their `confidence` score.
- `selectedPoint`: `Object`. An object with `x` and `y` properties representing the currently selected point on the plot.
- `plotControls`: `Boolean`. If `true`, the component will display controls for changing the plot settings.
- `numCols`: `Number`. The number of columns the plot will be displayed in. Used to calculate the width of the plot.

## Emits

The component will emit the following events:

- `update:yAxis`: Emitted when the y-axis is changed via the plot controls.
- `update:pivotColumn`: Emitted when the pivot column is changed via the plot controls.
- `update:plotMode`: Emitted when the plot mode is changed via the plot controls.
- `update:confidenceTh`: Emitted when the confidence threshold is changed via the plot controls.
- `update:selectedPoint`: Emitted when a point on the plot is clicked.
- `add-global-annotation`: Emitted when the 't' key is pressed to add a new global annotation at the selected timestamp.

## Data

The component will have the following internal data properties:

- `figure`: `Object`. The Plotly figure object that is passed to the Plotly chart component.

## Methods

The component will have the following methods:

- `updatePlot()`: This method will be called whenever any of the props that affect the plot change. It will regenerate the `figure` object based on the current props.
- `onPlotClick(event)`: This method will be called when the Plotly chart's `plotly_click` event is triggered. It will extract the clicked point's coordinates and emit the `update:selectedPoint` event.
- `handleKeyboard(event)`: This method will handle keyboard shortcuts for navigation and other actions.

## Behavior

- The component will use a Plotly.js library (like `vue-plotly`) to render the chart.
- The plot will automatically update when its props change.
- If `plotControls` is `true`, the component will render the following UI elements:
    - A select dropdown for the **y-axis**. The options will be the keys of the `detections` objects, plus `'cx'` and `'cy'`.
    - A select dropdown for the **pivot column**. The options will be the keys of the `detections` objects.
    - A select dropdown for the **plot mode** with options "scatter" and "line".
    - An input field for the **confidence threshold**.
- The component will calculate `cx` and `cy` (center x and y of the bounding box) for each detection.
- The component will filter the `detections` based on the `confidenceTh` prop.
- The component will handle subsampling of the `detections` data if there are more than 10,000 data points to prevent performance issues.
- The component will display vertical lines on the plot based on the `vlines` prop.
- The component will highlight the `selectedPoint` on the plot.

## Appearance

- The plot should be styled to be responsive and take up the available width and height. The height should be `20vh` and the width should be `80/num_cols` of the viewport width.
- The plot should have no margins.
- The colors of the plot should be chosen based on the `pivotColumn`. If the `pivotColumn` is `classification`, specific colors should be used for `tp`, `fp`, and `fn`. Otherwise, a default color sequence should be used.

## Keyboard Shortcuts

The following keyboard shortcuts should be implemented:

- **ArrowLeft** / **ArrowRight**: Move the selected timestamp to the previous/next available timestamp in the `timestamps` array.
- **a** / **d**: Move the selected timestamp to the previous/next timestamp that has a detection.
- **q** / **e**: Move the selected timestamp to the previous/next timestamp in the `media_manager`'s timestamps (this might need to be passed as a prop).
- **h**: Toggle the visibility of the plot.
- **g** followed by a number **0-9**: Go to a timestamp that is at that percentage of the total duration.
- **t**: Emit an `add-global-annotation` event with the current timestamp.
