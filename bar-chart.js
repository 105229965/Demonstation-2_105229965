
// Exercise 5.1 — Vertical Bar Chart with Axes
// Chart: Average energy consumption (Wh) by screen type (55")

// Define a function that takes the data array as an argument to build the chart
const drawBarChart = data => {

  // Sort the data array in descending order based on the avgEnergy value
  // This makes the chart easier to read (a "Very Good" rubric requirement)
  data.sort((a, b) => b.avgEnergy - a.avgEnergy);

  // Define the margin object to create "padding" for the axes and labels
  const margin = { top: 40, right: 30, bottom: 70, left: 70 };

  // Define total width and height of the SVG canvas
  const width  = 460;
  const height = 360;

  // Calculate the drawable area (Inner Chart) by subtracting margins from total size
  const innerWidth  = width  - margin.left - margin.right;
  const innerHeight = height - margin.top  - margin.bottom;

  // --- SVG container Setup ---
  // Select the div with ID #bar-chart and add an SVG element inside it
  const svg = d3.select("#bar-chart")
    .append("svg")
      // viewBox ensures the SVG scales correctly while maintaining its aspect ratio
      .attr("viewBox", `0 0 ${width} ${height}`)
      // Add visual styling (border) as requested by the exercise
      .style("border", "1px solid #ddd5c0")
      // Make the SVG responsive to its container width
      .style("width", "100%");

  // --- innerChart group — Offset by margins ---
  // Append a group <g> to the SVG to hold all chart elements
  const innerChart = svg.append("g")
    // Move the group's origin (0,0) from the top-left to inside the margins
    .attr("transform", `translate(${margin.left}, ${margin.top})`);

  // --- Scales Setup ---
  // xScale: scaleBand is used for categorical data (Screen Types)
  const xScale = d3.scaleBand()
    // The domain is the list of unique screen types from our data
    .domain(data.map(d => d.screenType))
    // The range is the physical space (width) we want the bars to span
    .range([0, innerWidth])
    // padding(0.3) adds a 30% gap between the bars
    .padding(0.3);

  // yScale: scaleLinear is used for continuous quantitative data (Energy)
  const yScale = d3.scaleLinear()
    // domain: min value is 0, max is 10% higher than the data max for visual breathing room
    .domain([0, d3.max(data, d => d.avgEnergy) * 1.1])
    // .nice() rounds the scale to "nice" numbers (e.g., 100 instead of 97.4)
    .nice()
    // range: [innerHeight, 0] because SVG Y starts at the top (top = 0, bottom = height)
    .range([innerHeight, 0]);

  // --- Axes Setup ---
  // Create a group for the bottom X-axis
  const xAxisGroup = innerChart.append("g")
    .attr("class", "axis")
    // Move the X-axis from the top (0) to the calculated bottom of the chart
    .attr("transform", `translate(0, ${innerHeight})`)
    // call() executes the D3 axisBottom function to draw the ticks and labels
    .call(d3.axisBottom(xScale));

  // Create a group for the left Y-axis
  const yAxisGroup = innerChart.append("g")
    .attr("class", "axis")
    // call() executes axisLeft using our yScale, limited to 5 tick marks
    .call(d3.axisLeft(yScale).ticks(5));

  // --- Y Axis Label ---
  innerChart.append("text")
    .attr("class", "axis-label")
    // Rotate text 90 degrees counter-clockwise to run alongside the axis
    .attr("transform", "rotate(-90)")
    // Position the label centered relative to the chart height
    .attr("x", -innerHeight / 2)
    // Offset the label to the left of the axis
    .attr("y", -52)
    .attr("text-anchor", "middle")
    .style("font-size", "11px")
    .style("fill", "#6b5a42")
    .text("Avg. Energy Consumption (Wh)");

  // X Axis Label 
  innerChart.append("text")
    .attr("class", "axis-label")
    // Position label centered relative to chart width
    .attr("x", innerWidth / 2)
    // Position label below the X-axis ticks
    .attr("y", innerHeight + 52)
    .attr("text-anchor", "middle")
    .style("font-size", "11px")
    .style("fill", "#6b5a42")
    .text("Screen Technology");

  // Chart Title
  svg.append("text")
    .attr("x", width / 2)
    .attr("y", 22)
    .attr("text-anchor", "middle")
    .style("font-size", "12px")
    .style("fill", "#2a1f0e")
    .style("font-weight", "600")
    .text("Avg Energy: 55\" TVs by Screen Type");

  //Drawing the Bars 
  // Select all current elements with class .bar (currently zero)
  innerChart.selectAll(".bar")
    // Bind the data array to the selection
    .data(data)
    // join() creates a <rect> for every data point not currently in the DOM
    .join("rect")
      .attr("class", "bar")
      // Set X position based on the screenType scale
      .attr("x",      d => xScale(d.screenType))
      // Set Y position (the "top" of the bar) based on the energy value
      .attr("y",      d => yScale(d.avgEnergy))
      // bandwidth() returns the pre-calculated width of a single bar
      .attr("width",  xScale.bandwidth())
      // height = bottom (innerHeight) minus the top (yScale(d.avgEnergy))
      .attr("height", d => innerHeight - yScale(d.avgEnergy))
      .attr("fill",   "#c8603a")
      // rx adds a slight corner radius for a modern look
      .attr("rx", 3);

  // Value Labels on Bars 
  // Select/Join text elements to the data
  innerChart.selectAll(".bar-label")
    .data(data)
    .join("text")
      // Position label horizontally in the center of the bar
      .attr("x", d => xScale(d.screenType) + xScale.bandwidth() / 2)
      // Position label 6 pixels above the top of the bar
      .attr("y", d => yScale(d.avgEnergy) - 6)
      .attr("text-anchor", "middle")
      .style("font-size", "11px")
      .style("fill", "#3d2b10")
      // Display the numeric value rounded to 1 decimal place
      .text(d => d.avgEnergy.toFixed(1));
};

// d3.csv loads the file and uses a "row conversion function" (the d => {...})
d3.csv("data/tv55_avgEnergy.csv", d => ({
  // Keep the screenType as a string
  screenType: d.screenType,
  // Convert the avgEnergy string into a Number using the unary plus (+)
  avgEnergy:  +d.avgEnergy
})).then(data => {
  // Log the array to the browser console for debugging (inspect -> console)
  console.log("Bar chart data:", data);
  // Pass the cleaned data to our drawing function
  drawBarChart(data);
});