// Shared rules for the creator portfolio template. One place decides what a
// project card is allowed to show and in what order, so the public section and
// the dashboard manager never disagree about it.

export const MAX_PROJECTS = 12;

export const emptyProject = () => ({
  title: "",
  category: "",
  description: "",
  image_url: "",
  link_url: "",
  project_date: "",
  visible: true,
});

// Newest first, then anything undated. Only projects with a real image are
// shown — a card with an empty frame is never rendered.
const stamp = (item) => {
  const value = item?.project_date || item?.created_date;
  const time = value ? new Date(value).getTime() : 0;
  return Number.isFinite(time) ? time : 0;
};

export function latestProjects(items = [], limit = MAX_PROJECTS) {
  return [...(items || [])]
    .filter((item) => item && item.image_url && item.visible !== false)
    .sort((a, b) => stamp(b) - stamp(a))
    .slice(0, limit);
}

export function portfolioDraft(item) {
  return {
    ...emptyProject(),
    ...item,
    project_date: item?.project_date ? String(item.project_date).slice(0, 10) : "",
  };
}