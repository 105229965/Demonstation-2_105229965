
// histogram.js — Exercise 6.1
// Draws a histogram of TV energy consumption

// Define the main function that receives the CSV data to build the histogram
const drawHistogram = data => {

  //  SVG container 
  // Select the div with ID #histogram and append the SVG element
  const svg = d3.select("#histogram")
    .append("svg")
      // Define the internal coordinate system based on shared width and height constants
      .attr("viewBox", `0 0 ${width} ${height}`)
      // Ensure the SVG expands to fill the width of its parent container
      .style("width", "100%");

  // innerChart group offset by margins 
  // Append a group <g> to the SVG to hold the chart area
  // Store this in a shared variable (innerChartH) so updateHistogram can access it later
  innerChartH = svg.append("g")
    // Move the group origin inside the margins defined in shared-constants.js
    .attr("transform", `translate(${margin.left}, ${margin.top})`);

  // Create bins from the full dataset 
  // Use the binGenerator (from shared-constants.js) to group the raw data into buckets
  const bins = binGenerator(data);

  // Log the number of bins and the bin array to the console for inspection
  console.log("Bins created:", bins.length, bins);

  // Define scale domains 
  // Set the x-axis domain starting at the first bin's floor (x0) and ending at the last bin's ceiling (x1)
  xScale.domain([bins[0].x0, bins[bins.length - 1].x1])
        // Map that domain to the physical width of the inner chart
        .range([0, innerWidth]);

  // Calculate the maximum number of items found in any single bin
  const binsMaxLength = d3.max(bins, d => d.length);
  // Set the y-axis domain from 0 to that maximum count
  yScale.domain([0, binsMaxLength])
        // Round the scale to produce clean, even axis ticks
        .nice()
        // Map the domain to the inner height (inverted: high values at Y=0)
        .range([innerHeight, 0]);

  // Draw bars 
  // Select all current bars (none yet) and bind the binned data array
  innerChartH.selectAll(".histogram-bar")
    .data(bins)
    // Create a rectangle for each bin
    .join("rect")
      // Assign the class for styling defined in visualisation.css
      .attr("class", "histogram-bar")
      // Set the X position based on the start of the bin (x0), adding 1px for a gap
      .attr("x",      d => xScale(d.x0) + 1)
      // Set the Y position (top of bar) based on the number of items in the bin
      .attr("y",      d => yScale(d.length))
      // Calculate width by subtracting x0 from x1 (using Math.max to avoid negative widths)
      .attr("width",  d => Math.max(0, xScale(d.x1) - xScale(d.x0) - 2))
      // Calculate height by subtracting the bar's top position from the floor
      .attr("height", d => innerHeight - yScale(d.length))
      // Add a slight corner radius for a more modern aesthetic
      .attr("rx", 2);

  //  X Axis 
  // Append a group for the bottom axis
  innerChartH.append("g")
    // Define the axis class for shared styling
    .attr("class", "axis")
    // Move the axis to the bottom of the drawable area
    .attr("transform", `translate(0, ${innerHeight})`)
    // Execute the axisBottom function and limit it to approximately 8 ticks
    .call(d3.axisBottom(xScale).ticks(8));

  //  Y Axis 
  // Append a group for the left axis
  innerChartH.append("g")
    // Define the axis class
    .attr("class", "axis")
    // Execute axisLeft and limit it to 5 ticks to avoid crowding
    .call(d3.axisLeft(yScale).ticks(5));

  // Axis Labels 
  // Append a text element for the X-axis label
  innerChartH.append("text")
    .attr("class", "axis-label")
    // Center the label horizontally in the middle of the chart
    .attr("x", innerWidth / 2)
    // Position it below the x-axis ticks
    .attr("y", innerHeight + 44)
    .attr("text-anchor", "middle")
    // Set the label text content
    .text("Energy Consumption (Wh)");

  // Append a text element for the Y-axis label
  innerChartH.append("text")
    .attr("class", "axis-label")
    // Rotate the text 90 degrees counter-clockwise
    .attr("transform", "rotate(-90)")
    // Center the label vertically along the chart height
    .attr("x", -innerHeight / 2)
    // Offset the label to the left of the y-axis
    .attr("y", -50)
    .attr("text-anchor", "middle")
    // Set the label text content
    .text("Number of TV Models");

  // Chart title: Append a final text element to the main SVG
  svg.append("text")
    // Center the title horizontally relative to the full SVG width
    .attr("x", width / 2)
    // Position it near the top of the canvas
    .attr("y", 22)
    .attr("text-anchor", "middle")
    // Set font size for the title
    .style("font-size", "12px")
    // Set title color
    .style("fill", "#e8d5a8")
    // Set font weight to semi-bold
    .style("font-weight", "600")
    // Set the main title text
    .text("Distribution of TV Energy Consumption");
};