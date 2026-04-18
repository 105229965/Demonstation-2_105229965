
// shared-constants.js
// Shared dimensions, scales, and configuration used by
// histogram.js, scatterplot.js, and interactions.js

// Chart dimensions (margin convention) 
const margin = { top: 40, right: 30, bottom: 60, left: 65 };
const width  = 500;
const height = 320;
const innerWidth  = width  - margin.left - margin.right;
const innerHeight = height - margin.top  - margin.bottom;


// bodyBackgroundColor is used as the padAngle colour (gap between bars)
// matching the panel background
const bodyBackgroundColor = "#221e18";
const barColor            = "#c8603a";

//  Shared scales (declared here; domains set in each chart) 
// Histogram scales
const xScale = d3.scaleLinear();
const yScale = d3.scaleLinear();

// Scatterplot scales (S suffix to distinguish from histogram)
const xScaleS = d3.scaleLinear();
const yScaleS = d3.scaleLinear();

// Bin generator  Exercise 6.1 
// Placed here so interactions.js can also access it
// when re-binning filtered data
const binGenerator = d3.bin()
  .value(d => d.energyConsumption)
  .thresholds(14);        // 14 bins

// Colour scale for screen type — Exercise 6.3 
const colorScale = d3.scaleOrdinal()
  .domain(["LCD", "LED", "OLED", "QLED", "QNED"])
  .range(["#2e5fa3", "#3a7d44", "#c8603a", "#c8a96e", "#8b4513"]);

//  Tooltip dimensions — Exercise 6.4 
const tooltipWidth  = 130;
const tooltipHeight = 36;

// Filter state array — Exercise 6.2 
// Each filter has: id, label, isActive state
const screenFilters = [
  { id: "all",  label: "All Types",  isActive: true  },
  { id: "LCD",  label: "LCD",        isActive: false },
  { id: "LED",  label: "LED",        isActive: false },
  { id: "OLED", label: "OLED",       isActive: false },
  { id: "QLED", label: "QLED",       isActive: false }
];

// innerChart references 
// Declared here so interactions.js and scatterplot.js share the
// same reference to each chart's innerChart group
let innerChartH = null;  // histogram innerChart (set in histogram.js)
let innerChartS = null;  // scatterplot innerChart (set in scatterplot.js)
