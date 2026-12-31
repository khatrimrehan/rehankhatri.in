const entries = [
  ["RelayDesk", "155 146 231", "A support board for triaging requests, updating priorities and resolving tickets."],
  ["Roomshift", "166 197 167", "A desk booking simulator with a floor plan, time slots and reservation changes."],
  ["Citycast", "150 180 210", "A seven-day weather app with city search, live forecasts and a sample mode."],
  ["FlowLens", "157 119 255", "An analytics dashboard that turns a CSV into a conversion funnel and a sortable channel report."],
];

export const projects = entries.map(([name, glow, description]) => {
  const slug = name.toLowerCase();
  return {
    slug, name, glow, description,
    role: "Independent project",
    image: "/projects/" + slug + ".jpg",
    mobile: "/projects/" + slug + "-mobile.jpg",
  };
});
export const featured = projects;
