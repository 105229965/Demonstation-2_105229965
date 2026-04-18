
// Exercise 5.3 — Donut Chart
// Chart: Proportion of small / medium / large TV models


// Declare the main function that receives the CSV data to build the chart
const drawDonutChart = data => {

  //  Dimensions relative to radius 
  // Set the total width of the SVG canvas
  const width  = 360;
  // Set the total height of the SVG canvas
  const height = 340;

  // Calculate the maximum possible radius based on the smallest dimension
  // Subtract 20 pixels of padding so the donut doesn't touch the SVG borders
  const radius = Math.min(width, height) / 2 - 20;

  // Colour scale: d3.scaleOrdinal 
  // Create an ordinal scale which maps discrete names to discrete colors
  const colorScale = d3.scaleOrdinal()
    // The domain is the array of size categories (Small, Medium, Large)
    .domain(data.map(d => d.sizeCategory))
    // The range provides specific hex codes for each category respectively
    .range(["#c8603a", "#3a7d44", "#2e5fa3"]);

  // SVG container 
  // Select the HTML element with ID #donut-chart and append an SVG
  const svg = d3.select("#donut-chart")
    .append("svg")
      // Define the internal coordinate system for scaling
      .attr("viewBox", `0 0 ${width} ${height}`)
      // Apply a decorative border to match the unit's style requirements
      .style("border", "1px solid #ddd5c0")
      // Make the SVG expand to fill its parent container width
      .style("width", "100%");

  // Center the main chart group <g>
  const g = svg.append("g")
    // Move the group to the exact center of the SVG (crucial for polar charts)
    // Offset the Y by -10 to make room for the legend at the bottom
    .attr("transform", `translate(${width / 2}, ${height / 2 - 10})`);

  //  Pie function 
  // Initialize the pie generator which calculates angles
  const pie = d3.pie()
    // Tell D3 which data property determines the slice size (the count)
    .value(d => d.count)
    // Disable automatic sorting so slices appear in the CSV's original order
    .sort(null);

  //  Arc generator 
  // Initialize the arc generator which converts angles into SVG path strings
  const arcGenerator = d3.arc()
    // Set innerRadius > 0 to create the "hole" in the middle (donut effect)
    .innerRadius(radius * 0.55)
    // Set the outer boundary of the donut slices
    .outerRadius(radius)
    // Add a 0.02 radian gap between slices for better visual separation
    .padAngle(0.02)
    // Round the corners of the slices by 4 pixels
    .cornerRadius(4);

  // Define a second arc generator with a larger radius for the hover animation
  const arcHover = d3.arc()
    // Keep the same inner radius as the original
    .innerRadius(radius * 0.55)
    // Increase the outer radius by 8 pixels to make the slice "grow"
    .outerRadius(radius + 8)
    // Keep consistent padding and corner radius
    .padAngle(0.02)
    .cornerRadius(4);

  // Draw arcs 
  // Select all current arcs (none exist yet) and bind the calculated pie data
  g.selectAll(".arc")
    .data(pie(data))
    // Create a <path> element for every slice defined by the pie generator
    .join("path")
      // Assign a class for CSS selection or debugging
      .attr("class", "arc")
      // Use the arcGenerator to create the "d" path attribute string
      .attr("d", arcGenerator)
      // Fill the slice with the color mapped in our colorScale
      .attr("fill", d => colorScale(d.data.sizeCategory))
      // Add a white border to clearly define the slice edges
      .attr("stroke", "white")
      // Set the border thickness to 2 pixels
      .attr("stroke-width", 2)
      // Add an event listener for when the mouse enters a slice
      .on("mouseover", function() {
        // Swap the path data to the 'arcHover' version to expand the slice
        d3.select(this).attr("d", arcHover);
      })
      // Add an event listener for when the mouse leaves a slice
      .on("mouseout", function() {
        // Return the path data to the original 'arcGenerator' size
        d3.select(this).attr("d", arcGenerator);
      });

  // Slice labels 
  // Select all current labels and bind the same pie data
  g.selectAll(".arc-label")
    .data(pie(data))
    // Append a <text> element for each slice
    .join("text")
      // Assign a class for labels
      .attr("class", "arc-label")
      // Use the .centroid() method to find the geometric center of the slice
      .attr("transform", d => `translate(${arcGenerator.centroid(d)})`)
      // Align the text horizontally in the middle of its coordinates
      .attr("text-anchor", "middle")
      // Align the text vertically in the middle of its coordinates
      .attr("dominant-baseline", "middle")
      // Set the label font size
      .style("font-size", "11px")
      // Make the label text white for contrast against the slice colors
      .style("fill", "white")
      // Bold the labels to make them more readable
      .style("font-weight", "600")
      // Ensure mouse events pass through the text so they don't break the slice hover
      .style("pointer-events", "none")
      // Display the category name (Small, Medium, Large) as the text
      .text(d => d.data.sizeCategory);

  // Centre label
  // Append a static text element in the middle of the donut hole
  g.append("text")
    // Align text to the center horizontally
    .attr("text-anchor", "middle")
    // Shift it slightly up from the center
    .attr("y", -6)
    // Style the font size and color
    .style("font-size", "12px")
    .style("fill", "#6b5a42")
    // The main text for the center label
    .text("TV Models");
  // Append a second line of text in the donut hole
  g.append("text")
    .attr("text-anchor", "middle")
    // Shift it slightly down from the center
    .attr("y", 10)
    .style("font-size", "11px")
    .style("fill", "#9a8a72")
    // The secondary text for the center label
    .text("by Size");

  // legend
  // Append a new group to the SVG for the legend at the bottom
  const legendG = svg.append("g")
    // Position the legend centered at the bottom of the canvas
    .attr("transform", `translate(${width / 2 - 80}, ${height - 30})`);

  // Loop through each data point to manually create legend items
  data.forEach((d, i) => {
    // Create a sub-group for each item, spaced out horizontally by 70px
    const lg = legendG.append("g").attr("transform", `translate(${i * 70}, 0)`);
    // Add a small color rectangle to indicate which category is which
    lg.append("rect")
      // Set the square size and color using the colorScale
      .attr("width", 10).attr("height", 10)
      .attr("fill", colorScale(d.sizeCategory))
      // Round the rectangle corners slightly
      .attr("rx", 2);
    // Add the text label next to the color square
    lg.append("text")
      // Offset the text so it doesn't overlap the rectangle
      .attr("x", 14).attr("y", 9)
      .style("font-size", "11px")
      .style("fill", "#6b5a42")
      // Display the category name
      .text(d.sizeCategory);
  });

  // Chart title: Append a final text element for the overall title
  svg.append("text")
    // Center the title horizontally
    .attr("x", width / 2)
    // Position it at the very top of the SVG
    .attr("y", 16)
    .attr("text-anchor", "middle")
    .style("font-size", "12px")
    .style("fill", "#2a1f0e")
    .style("font-weight", "600")
    .text("TV Models by Size Category");
};

// Load data: Use d3.csv to fetch the external dataset
d3.csv("data/tvSizeCategory.csv", d => ({
  // Return the category name as a string
  sizeCategory: d.sizeCategory,
  // Convert the count string into a Number using the unary plus
  count:         +d.count
// Once data is loaded and formatted, execute the main drawing function
})).then(data => {
  // Log data to the console to verify successful loading
  console.log("Donut chart data:", data);
  // Call the function to build the chart
  drawDonutChart(data);
});