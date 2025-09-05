// Sampling simulator (population of heights in inches)
// Population is generated once as a large array (N = 10000) from a normal distribution.
// The top histogram shows the population. The bottom shows a drawn sample.
// Uses Plotly for histograms and vertical mean lines.

function randn_bm() {
  // Box-Muller transform to produce approx normal(0,1)
  let u = 0, v = 0;
  while(u === 0) u = Math.random();
  while(v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

function generatePopulation(n, mean, sd) {
  const arr = new Array(n);
  for(let i=0;i<n;i++) arr[i] = mean + sd * randn_bm();
  return arr;
}

const POP_N = 10000;
let population = generatePopulation(POP_N, 66.5, 3.2); // mean ~66.5 inches, sd ~3.2

function mean(arr) {
  if(!arr.length) return NaN;
  return arr.reduce((s,x)=>s+x,0)/arr.length;
}

function round2(x){ return Math.round(x*100)/100; }

function drawPopulation() {
  const popMean = mean(population);
  document.getElementById('popMean').textContent = round2(popMean) + ' in';
  const trace = {
    x: population,
    type: 'histogram',
    nbinsx: 30,
    marker: {color: 'rgba(100,150,240,0.8)'},
    opacity: 0.9,
    showlegend:false
  };
  const layout = {
    title: 'Population',
    bargap: 0.05,
    xaxis: {title: 'Height (inches)', range: [52, 80]},
    yaxis: {title: 'Count'}
  };
  Plotly.newPlot('popPlot', [trace], layout, {responsive:true});
  // add vertical line for pop mean
  Plotly.addTraces('popPlot', {
    x: [popMean, popMean],
    y: [0, POP_N/5],
    mode: 'lines',
    line: {color:'red', width:2},
    hoverinfo:'none',
    showlegend:false
  });
}

function drawSample(size) {
  const sample = [];
  for(let i=0;i<size;i++) {
    const idx = Math.floor(Math.random() * population.length);
    sample.push(population[idx]);
  }
  const sMean = mean(sample);
  document.getElementById('sampMean').textContent = round2(sMean) + ' in';
  const traceS = {
    x: sample,
    type: 'histogram',
    nbinsx: 30,
    marker: {color: 'rgba(240,140,100,0.9)'},
    opacity: 0.9,
    showlegend:false
  };
  const layoutS = {
    title: 'Sample',
    bargap: 0.05,
    xaxis: {title:'Height (inches)', range: [52, 80]},
    yaxis: {title:'Count'}
  };
  Plotly.newPlot('sampPlot', [traceS], layoutS, {responsive:true});
  // add vertical lines: population mean (red dashed) and sample mean (solid red)
  const popMean = mean(population);
  Plotly.addTraces('sampPlot', [
    { x: [popMean, popMean], y: [0, sample.length/2], mode:'lines', line:{color:'red', width:2, dash:'dash'}, showlegend:false, hoverinfo:'none' },
    { x: [sMean, sMean], y: [0, sample.length/2], mode:'lines', line:{color:'red', width:2}, showlegend:false, hoverinfo:'none' }
  ]);
  return sample;
}

// Controls
const sampsize = document.getElementById('sampsize');
const sampsizeLabel = document.getElementById('sampsizeLabel');
const drawBtn = document.getElementById('draw');
const resetBtn = document.getElementById('reset');

sampsize.oninput = ()=> { sampsizeLabel.textContent = sampsize.value; };
drawBtn.onclick = ()=> { drawSample(Number(sampsize.value)); };
resetBtn.onclick = ()=> { population = generatePopulation(POP_N, 66.5, 3.2); drawPopulation(); document.getElementById('sampMean').textContent = '—'; };

// initial render
drawPopulation();

// draw first sample with default size 20 for a similar starting state to the Shiny app
drawSample(20);
