const { formatDate, isOverdue } = require('../../utils/date');
const { enrichTasks, safeRefreshData, statusCounts } = require('../../utils/store');

const STATUS_CLASS = { '待办': 'Todo', '进行中': 'In-Progress', '已完成': 'Done' };
const PRIORITY_CLASS = { '高': 'High', '中': 'Medium', '低': 'Low' };

Page({
  data: {
    activeCount: 0,
    counts: { total: 0, '待办': 0, '进行中': 0, '已完成': 0 },
    overdueCount: 0,
    projectCount: 0,
    todoCount: 0,
    upcoming: []
  },

  onShow() {
    this.load();
  },

  async load() {
    const data = await safeRefreshData();
    const activeTasks = enrichTasks(data.tasks, data.projects)
      .filter((task) => task.status !== '已完成')
      .sort((a, b) => (a.deadline || '9999-99-99').localeCompare(b.deadline || '9999-99-99'))
      .slice(0, 6)
      .map((task) => ({
        ...task,
        deadlineLabel: formatDate(task.deadline),
        overdue: isOverdue(task.deadline, task.status),
        priorityClass: PRIORITY_CLASS[task.priority] || 'Medium',
        statusClass: STATUS_CLASS[task.status] || 'Todo'
      }));
    const counts = statusCounts(data.tasks);

    this.setData({
      activeCount: counts['进行中'],
      counts,
      overdueCount: data.tasks.filter((task) => isOverdue(task.deadline, task.status)).length,
      projectCount: data.projects.length,
      todoCount: counts['待办'],
      upcoming: activeTasks
    });
  }
});
