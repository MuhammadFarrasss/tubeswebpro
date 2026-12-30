export const computeStats = (items) => ({
  inProgress: items.filter((k) => k.status === 'Perbaikan').length,
  done: items.filter((k) => k.status === 'Normal').length,
});
export const filterMyTasks = (tasks, username) => tasks.filter((t) => t.mekanik?.username === username || t.status === 'Perbaikan');
export const ACTION_TOOLTIPS = { DONE: 'Tandai pekerjaan telah selesai', DETAIL: 'Buka rincian kerusakan' };
