
<script setup>
import { ref, onMounted } from 'vue';
import Plotly from 'plotly.js-dist';

const plotDiv = ref(null);
const currentX = ref(null);
let x = [];
let y = [];

function generateData() {
  x = Array.from({length: 10000}, (_, i) => i);
  y = x.map(v => Math.sin(v/10) + Math.random()*0.2);
}

function drawPlot() {
  Plotly.newPlot(plotDiv.value, [
    {
      x: x,
      y: y,
      type: 'scatter',
      mode: 'markers',
      marker: {color: 'blue', size: 4},
      name: 'Main Trace'
    },
    {
      x: x,
      y: x.map(() => 0),
      type: 'scatter',
      mode: 'markers',
      marker: {color: 'green', size: 4},
      name: 'y = 0'
    }
  ], {
    margin: { t: 40 },
    hovermode: 'x',
  });

  plotDiv.value.on('plotly_hover', (data) => {
    const xval = data.points[0].x;
    currentX.value = xval;
    Plotly.relayout(plotDiv.value, {
      'shapes[0]': {
        type: 'line',
        x0: xval, x1: xval,
        y0: Math.min(...y), y1: Math.max(...y),
        line: {color: 'red', width: 2}
      }
    });
  });
  plotDiv.value.on('plotly_unhover', () => {
    Plotly.relayout(plotDiv.value, {'shapes[0]': null});
    currentX.value = null;
  });

  plotDiv.value.on('plotly_click', (data) => {
    const xval = data.points[0].x;
    console.log('Clicked x:', xval);
    Plotly.relayout(plotDiv.value, {
      'shapes[1]': null
    }).then(() => {
      Plotly.relayout(plotDiv.value, {
        'shapes[1]': {
          type: 'line',
          x0: xval, x1: xval,
          y0: Math.min(...y), y1: Math.max(...y),
          line: {color: 'black', width: 2, dash: 'dot'}
        }
      });
    });
  });
}

function regeneratePlot() {
  generateData();
  drawPlot();
  currentX.value = null;
}

// Initial setup
generateData();
onMounted(() => {
  drawPlot();
});

</script>



<template>
  <div>
    <h1>Plotly Timeseries in Vue</h1>
    <div style="margin-bottom: 10px;">
      <span v-if="currentX !== null">Current x position: <b>{{ currentX }}</b></span>
      <span v-else>Hover over the plot to see x position</span>
    </div>
    <button @click="regeneratePlot" style="margin-bottom: 20px;">Regenerate Plot Values</button>
    <div ref="plotDiv" id="plot" style="width: 800px; height: 500px;"></div>
  </div>
</template>


<style scoped>
#plot {
  margin-top: 20px;
}
</style>
