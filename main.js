// Exercise 4.3 — Set up SVG: Selects the container and appends the SVG element
// Select the HTML div with the specific responsive class
const svg = d3.select(".responsive-svg-container")
  // Append a new SVG element into that div
  .append("svg")
    // Use viewBox to allow the SVG to scale responsively while maintaining aspect ratio
    .attr("viewBox", "0 0 860 600")
    // Apply a thin border for visual framing in the dashboard
    .style("border", "1px solid #ddd5c0");

// Exercise 4.4 — Load data from CSV: Uses a promise-based fetch to get data
// d3.csv() loads the file; the second argument is a row conversion function
d3.csv("data/tvBrandCount.csv", d => {
  // Return an object that cleans and formats the incoming data
  return {
    // Keep the brand name as a string
    brand: d.brand,
    // Coerce the count string into a number using the unary plus (+) operator
    count: +d.count    // Example: "312" (string) becomes 312 (number)
  };
// .then runs only after the CSV file is successfully loaded and parsed
}).then(data => {

  // Exercise 4.5: Write summary statistics to the browser console for debugging
  console.log("=== TV Brand Dataset ===");
  // Logs the raw array of objects
  console.log("Full data array:", data);
  // Logs the total number of brands found in the file
  console.log("Number of records:", data.length);
  // Uses d3.max to find the highest value in the 'count' column
  console.log("Max count:", d3.max(data, d => d.count));
  // Uses d3.min to find the lowest value in the 'count' column
  console.log("Min count:", d3.min(data, d => d.count));
  // Uses d3.extent to get an array containing both min and max [min, max]
  console.log("Extent [min, max]:", d3.extent(data, d => d.count));
  // Prints the data in a clean, interactive table format in the console
  console.table(data);

  // Calls a custom function to print this data directly onto the webpage UI
  mirrorConsole(data);

  // Sorts the data array in descending order so the biggest bar is at the top
  data.sort((a, b) => b.count - a.count);

  // Calls a function to render the data into a standard HTML <table> (Exercise 4.6)
  buildTable(data);

  // Calls the main chart drawing function and passes the sorted data
  drawBarChart(data);

});

// Exercise 4.5 — 4.7: Function to draw the bar chart based on the data
const drawBarChart = data => {

  // Exercise 4.6: Scales — Maps data values to physical pixel coordinates
  // xScale: A linear scale for quantitative data (the width of the bar)
  const xScale = d3.scaleLinear()
    // domain: The input data range (0 to 1200 models)
    .domain([0, 1200])
    // range: The output pixel range (0 to 680 pixels)
    .range([0, 680]);

  // yScale: A band scale for categorical data (positioning bars vertically)
  const yScale = d3.scaleBand()
    // domain: The list of brand names to be plotted
    .domain(data.map(d => d.brand))
    // range: The total height available in the viewBox
    .range([0, 560])
    // padding: Adds a 20% gap between the bars
    .padding(0.2);

  // Define a constant for the left margin space where brand names will sit
  const labelWidth = 150;

  // Y Axis: Draws the vertical labels for the brands
  svg.append("g")
    // Assign a class for CSS styling (fonts/lines)
    .attr("class", "axis")
    // Position the axis based on our label margin and top offset
    .attr("transform", `translate(${labelWidth}, 20)`)
    // Build the axis using the yScale, removing tick marks for a cleaner look
    .call(d3.axisLeft(yScale).tickSize(0))
    // Select the axis backbone line and remove it for a minimalist aesthetic
    .select(".domain").remove();

  // X Axis: Draws the horizontal scale at the bottom of the chart
  svg.append("g")
    // Assign the axis class
    .attr("class", "axis")
    // Position the axis at the bottom of the bars
    .attr("transform", `translate(${labelWidth}, 580)`)
    // Build the axis using xScale with 6 tick marks
    .call(d3.axisBottom(xScale)
      .ticks(6)
      // Forces the labels to show the raw number
      .tickFormat(d => d)
    );

  // X Axis Label: Adds descriptive text for the horizontal axis
  svg.append("text")
    .attr("class", "axis-label")
    // Position text centered relative to the bar chart area
    .attr("x", labelWidth + 340)
    // Position text at the very bottom of the SVG
    .attr("y", 598)
    .attr("text-anchor", "middle")
    // The descriptive label for the x-axis
    .text("Number of TV Models");

  // Data bind: Group container for bar + label (Exercise 4.7 pattern)
  // Select all groups with the class 'bar-group' (currently none)
  const barAndLabel = svg
    .selectAll("g.bar-group")
    // Bind our sorted data array to the selection
    .data(data)
    // join() creates a <g> element for every data point
    .join("g")
    .attr("class", "bar-group")
    // Use transform to position the entire group (bar and text) at once
    .attr("transform", d => `translate(${labelWidth}, ${yScale(d.brand) + 20})`);

  // Rectangle (the bar): Appends the actual visual bar to the group
  barAndLabel
    .append("rect")
    .attr("class", "bar")
    // Starts at x=0 relative to the group's translation
    .attr("x", 0)
    // Starts at y=0 relative to the group's translation
    .attr("y", 0)
    // Use xScale to convert the TV count into a pixel width
    .attr("width", d => xScale(d.count))
    // Use bandwidth() to let D3 calculate the bar thickness automatically
    .attr("height", yScale.bandwidth())
    // Interaction: Mouseover event to show the tooltip
    .on("mouseover", function(event, d) {
      // Select the tooltip div and make it visible
      d3.select("#tooltip")
        .style("opacity", 1)
        // Inject the brand name and count into the tooltip HTML
        .html(`<strong>${d.brand}</strong><br>${d.count} models`);
    })
    // Interaction: Mousemove event to make the tooltip follow the cursor
    .on("mousemove", function(event) {
      // Calculate current mouse position and offset the tooltip slightly
      d3.select("#tooltip")
        .style("left", (event.pageX + 12) + "px")
        .style("top",  (event.pageY - 30) + "px");
    })
    // Interaction: Mouseout event to hide the tooltip
    .on("mouseout", function() {
      // Set tooltip opacity back to 0
      d3.select("#tooltip").style("opacity", 0);
    });

  // Brand name label: Appends the name of the brand to the left of each bar
  barAndLabel
    .append("text")
    // Pull the brand name from the data
    .text(d => d.brand)
    // Position slightly to the left (negative x) of the bar start
    .attr("x", -8)
    // Center the text vertically within the bar's height
    .attr("y", yScale.bandwidth() / 2 + 4)
    // Right-justify the text so it ends at the same point
    .attr("text-anchor", "end")
    // Apply styling for font size and color
    .style("font-size", "13px")
    .style("fill", "#3d2b10")
    .style("font-family", "Segoe UI, sans-serif");

  // Count value label: Appends the numeric value to the right end of each bar
  barAndLabel
    .append("text")
    // Pull the count from the data
    .text(d => d.count)
    // Position 6 pixels to the right of the end of the bar (calculated by xScale)
    .attr("x", d => xScale(d.count) + 6)
    // Center the text vertically within the bar's height
    .attr("y", yScale.bandwidth() / 2 + 4)
    // Apply styling
    .style("font-size", "12px")
    .style("fill", "#6b5a42")
    .style("font-family", "Segoe UI, sans-serif");
};

// Mirror function: Replicates console.log stats onto the webpage UI (Exercise 4.5)
function mirrorConsole(data) {
  // Find the pre-formatted text box in the HTML
  const box = document.getElementById("console-mirror");
  // Safety check to ensure the element exists
  if (!box) return;
  // Initialize the box with a comment showing the record count
  box.innerHTML = `<span class="dim">// ${data.length} records loaded from tvBrandCount.csv</span>\n`;
  // Loop through every item and print its index, brand, and count
  data.forEach((d, i) => {
    box.innerHTML +=
      `[${i}] brand: <span class="str">"${d.brand}"</span>  count: <span class="num">${d.count}</span>\n`;
  });
  // Calculate max/min for the "on-page console" footer
  const max = d3.max(data, d => d.count);
  const min = d3.min(data, d => d.count);
  // Add a final summary line to the mirrored console
  box.innerHTML += `\n<span class="dim">d3.max → <span class="num">${max}</span>   d3.min → <span class="num">${min}</span>   d3.extent → [<span class="num">${min}, ${max}</span>]</span>`;
}

// buildTable: Creates an HTML table using the D3 data-join pattern (Exercise 4.6)
function buildTable(data) {
  // Select the table body from the HTML
  const tbody = d3.select("#table-body");
  // Safety check to exit if the table element is missing
  if (tbody.empty()) return;

  // D3 Selection: Select all rows and bind the CSV data array
  const rows = tbody.selectAll("tr")
    .data(data)
    // .join creates a <tr> for every row in our dataset
    .join("tr");

  // Create the first column (#) and fill it with the index + 1
  rows.append("td").text((d, i) => i + 1);
  // Create the second column and fill it with the brand name
  rows.append("td").text(d => d.brand);
  // Create the third column and fill it with the numeric count
  rows.append("td").text(d => d.count);
}
