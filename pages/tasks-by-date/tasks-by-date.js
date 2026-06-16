const { formatDate, isOverdue, weekday } = require('../../utils/date');
const { enrichTasks, safeRefreshData } = require('../../utils/store');

const STATUS_CLASS = { '待办': 'Todo', '进行中': 'In-Progress', '已完成': 'Done' };
const PRIORITY_CLASS = { '高': 'High', '中': 'Medium', '低': 'Low' };

Page({
  data: {
    departmentIndex: 0,
    departmentOptions: ['全部'],
    groups: [],
    statusIndex: 0,
    statusOptions: ['全部', '待办', '进行中', '已完成']
  },

  onShow() {
    this.load();
  },

  changeStatus(event) {
    this.setData({ statusIndex: Number(event.detail.value) });
    this.load();
  },

  changeDepartment(event) {
    this.setData({ departmentIndex: Number(event.detail.value) });
    this.load();
  },

  async load() {
    const data = await safeRefreshData();
    const departments = Array.from(
      new Set(data.tasks.map((task) => task.department).filter(Boolean))
    ).sort();
    const departmentOptions = ['全部', ...departments];
    const statusFilter = this.data.statusOptions[this.data.statusIndex];
    const departmentFilter = departmentOptions[this.data.departmentIndex] || '全部';

    const tasks = enrichTasks(data.tasks, data.projects)
      .filter((task) => statusFilter === '全部' || task.status === statusFilter)
      .filter((task) => departmentFilter === '全部' || task.department === departmentFilter)
      .sort((a, b) => (a.deadline || '9999-99-99').localeCompare(b.deadline || '9999-99-99'))
      .map((task) => ({
        ...task,
        overdue: isOverdue(task.deadline, task.status),
        priorityClass: PRIORITY_CLASS[task.priority] || 'Medium',
        statusClass: STATUS_CLASS[task.status] || 'Todo'
      }));

    const groups = tasks.reduce((result, task) => {
      const dateKey = task.deadline || 'none';
      let group = result.find((item) => item.dateKey === dateKey);
      if (!group) {
        group = {
          dateKey,
          label: task.deadline ? formatDate(task.deadline) : '无截止日期',
          weekday: task.deadline ? weekday(task.deadline) : '',
          tasks: []
        };
        result.push(group);
      }
      group.tasks.push(task);
      return result;
    }, []);

    this.setData({
      departmentIndex: Math.min(this.data.departmentIndex, departmentOptions.length - 1),
      departmentOptions,
      groups
    });
  }
});
