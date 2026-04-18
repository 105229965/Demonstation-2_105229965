// Exercise 5.2 — Scatter Plot and Line Chart
// Chart: Australian electricity spot prices 1998-2024

// Define the main function that receives the CSV data to build the chart
const drawLineChart = data => {

  // Define the margin object to create spacing for axis ticks and labels
  const margin = { top: 40, right: 30, bottom: 70, left: 70 };
  // Set the total width of the SVG canvas
  const width  = 460;
  // Set the total height of the SVG canvas
  const height = 360;
  // Calculate the drawable width by subtracting horizontal margins from the total width
  const innerWidth  = width  - margin.left - margin.right;
  // Calculate the drawable height by subtracting vertical margins from the total height
  const innerHeight = height - margin.top  - margin.bottom;

  //  SVG Container Setup 
  // Select the div with ID #line-chart and append an SVG element
  const svg = d3.select("#line-chart")
    .append("svg")
      // Use viewBox to ensure the chart is responsive and maintains its aspect ratio
      .attr("viewBox", `0 0 ${width} ${height}`)
      // Add a decorative border as requested by the exercise instructions
      .style("border", "1px solid #ddd5c0")
      // Make the SVG expand to fill the width of its parent container
      .style("width", "100%");

  // Append a group <g> to the SVG to hold the actual chart elements
  const innerChart = svg.append("g")
    // Use transform to move the group origin (0,0) inside the defined margins
    .attr("transform", `translate(${margin.left}, ${margin.top})`);

  // --- Scales Setup ---
  // xScale: Use scaleLinear because Year is a continuous numeric variable
  const xScale = d3.scaleLinear()
    // d3.extent() scans the data and returns the minimum (1998) and maximum (2024) years
    .domain(d3.extent(data, d => d.Year))
    // Map the years to the horizontal pixel space of the inner chart
    .range([0, innerWidth]);

  // yScale: Use scaleLinear for the electricity price values
  const yScale = d3.scaleLinear()
    // Set the domain from 0 to 10% above the maximum price for visual clearance
    .domain([0, d3.max(data, d => d.averagePrice) * 1.1])
    // .nice() rounds the scale to clean, human-readable numbers on the axis
    .nice()
    // Invert the range so 0 is at the bottom (innerHeight) and max price is at the top (0)
    .range([innerHeight, 0]);

  // --- Axes Setup ---
  // Append a group for the x-axis (Years)
  innerChart.append("g")
    // Assign a class for CSS styling
    .attr("class", "axis")
    // Move the x-axis from the top of the chart to the bottom
    .attr("transform", `translate(0, ${innerHeight})`)
    // Call axisBottom and force the years to display as integers (no commas or decimals)
    .call(d3.axisBottom(xScale)
      .ticks(8)
      .tickFormat(d3.format("d"))  // "d" format treats the number as a decimal integer
    );

  // Append a group for the y-axis (Prices)
  innerChart.append("g")
    // Assign a class for styling
    .attr("class", "axis")
    // Call axisLeft and limit the number of price ticks to 6 to prevent crowding
    .call(d3.axisLeft(yScale).ticks(6));

  // --- Axis Labels ---
  // Append text for the vertical Y-axis label
  innerChart.append("text")
    .attr("class", "axis-label")
    // Rotate the text 90 degrees to run vertically alongside the axis
    .attr("transform", "rotate(-90)")
    // Position the label centered along the chart height
    .attr("x", -innerHeight / 2)
    // Offset the label to the left of the axis line
    .attr("y", -52)
    .attr("text-anchor", "middle")
    .style("font-size", "11px")
    .style("fill", "#6b5a42")
    .text("Spot Price ($/MWh)");

  // Append text for the horizontal X-axis label
  innerChart.append("text")
    // Center the label horizontally across the chart width
    .attr("x", innerWidth / 2)
    // Position the label below the x-axis tick marks
    .attr("y", innerHeight + 50)
    .attr("text-anchor", "middle")
    .style("font-size", "11px")
    .style("fill", "#6b5a42")
    .text("Year");

  // Chart Title: Append a text element for the main heading
  svg.append("text")
    // Center the title horizontally relative to the full SVG width
    .attr("x", width / 2)
    // Position it at the top of the canvas
    .attr("y", 22)
    .attr("text-anchor", "middle")
    .style("font-size", "12px")
    .style("fill", "#2a1f0e")
    .style("font-weight", "600")
    .text("Australian Electricity Spot Prices (1998–2024)");

  //  Scatter Plot 
  // Select all current circles (initially none) and bind the data array
  innerChart.selectAll(".dot")
    .data(data)
    // join() creates a circle element for every row in our dataset
    .join("circle")
      .attr("class", "dot")
      // Set the x-coordinate of the circle center using the Year scale
      .attr("cx", d => xScale(d.Year))
      // Set the y-coordinate of the circle center using the Price scale
      .attr("cy", d => yScale(d.averagePrice))
      // Set the radius of the circles to 4 pixels
      .attr("r", 4)
      // Fill the circles with green
      .attr("fill", "#3a7d44")
      // Add a white stroke to make the points "pop" where they overlap
      .stroke("white")
      // Set the thickness of the white stroke
      .attr("stroke-width", 1.5);

  //  Line Generator 
  // Define the d3.line function which maps data properties to SVG coordinates
  const lineGenerator = d3.line()
    // Map Year data to the x-coordinate of the path
    .x(d => xScale(d.Year))
    // Map Price data to the y-coordinate of the path
    .y(d => yScale(d.averagePrice))
    // Use curveCatmullRom to draw a smooth, natural curve through the points
    .curve(d3.curveCatmullRom);

  // Append the Line Path 
  // Append a single <path> element to represent the entire data trend
  innerChart.append("path")
    // Use .datum() to bind the entire array as a single object (one line for many points)
    .datum(data)
    // Set fill to none so we don't create a solid shape under the line
    .attr("fill", "none")
    // Set the color of the line to match the scatter dots
    .attr("stroke", "#3a7d44")
    // Set the thickness of the line
    .attr("stroke-width", 2)
    // Use the lineGenerator to create the "d" path command string
    .attr("d", lineGenerator);

};

// Data Loading & Parsing 
// Use d3.csv to load the external file and provide a row conversion function
d3.csv("data/ARE_Spot_Prices.csv", d => ({
  // Convert the Year string into a Number using the unary plus operator (+)
  Year:         +d.Year,
  // Convert the price string into a Number
  averagePrice: +d.averagePrice
// Once the file is loaded and parsed, execute the drawing logic
})).then(data => {
  // Log the data to the console to verify successful loading
  console.log("Line chart data:", data);
  // Pass the data to the drawLineChart function
  drawLineChart(data);
});