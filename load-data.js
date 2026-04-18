
// load-data.js — Exercise 6.1
// Loads the TV dataset and passes it to all chart functions


d3.csv("data/Ex6_TVdata_withStar.csv", d => {
  return {
    brand:             d.brand,
    model:             d.model,
    energyConsumption: +d.energyConsumption,  // coerce to number
    screenType:        d.screenType,
    screenSize:        +d.screenSize,         // coerce to number
    starRating:        +d.starRating          // coerce to number
  };

}).then(data => {

  console.log("=== TV Dataset loaded ===");
  console.log("Records:", data.length);
  console.table(data.slice(0, 10));  // show first 10 in console

  // Draw histogram (Exercise 6.1)
  drawHistogram(data);

  // Draw scatter plot (Exercise 6.3)
  drawScatterplot(data);

  // Build filter buttons UI (Exercise 6.2)
  populateFilters(data);

  // Set up tooltip (Exercise 6.4) — called after charts are drawn
  createTooltip();
  handleMouseEvents();

});
