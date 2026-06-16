function today() {
  const now = new Date();
  const month = `${now.getMonth() + 1}`.padStart(2, '0');
  const day = `${now.getDate()}`.padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

function isOverdue(date, status) {
  return Boolean(date && status !== '已完成' && date < today());
}

function formatDate(date) {
  if (!date) return '无截止日期';
  const parts = date.split('-');
  return `${parts[1]}/${parts[2]}/${parts[0]}`;
}

function weekday(date) {
  if (!date) return '';
  const names = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return names[new Date(`${date}T00:00:00`).getDay()];
}

module.exports = {
  today,
  isOverdue,
  formatDate,
  weekday
};
