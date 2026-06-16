const { isOverdue } = require('../../utils/date');
const { safeRefreshData } = require('../../utils/store');

const STATUS_CLASS = { '待办': 'Todo', '进行中': 'In-Progress', '已完成': 'Done' };

Page({
  data: {
    departmentIndex: 0,
    departmentOptions: ['全部'],
    keyword: '',
    ownerIndex: 0,
    ownerOptions: ['全部'],
    projectLabel: '0 个项目',
    projects: []
  },

  onShow() {
    this.load();
  },

  async load() {
    const data = await safeRefreshData();
    const departments = Array.from(new Set(data.projects.map((project) => project.department).filter(Boolean))).sort();
    const owners = Array.from(new Set(data.projects.map((project) => project.owner).filter(Boolean))).sort();
    const departmentOptions = ['全部', ...departments];
    const ownerOptions = ['全部', ...owners];
    const departmentFilter = departmentOptions[this.data.departmentIndex] || '全部';
    const ownerFilter = ownerOptions[this.data.ownerIndex] || '全部';
    const keyword = this.data.keyword.trim().toLowerCase();

    const projects = data.projects.filter((project) => {
      const matchDepartment = departmentFilter === '全部' || project.department === departmentFilter;
      const matchOwner = ownerFilter === '全部' || project.owner === ownerFilter;
      const searchable = `${project.name} ${project.description || ''}`.toLowerCase();
      const matchKeyword = !keyword || searchable.includes(keyword);
      return matchDepartment && matchOwner && matchKeyword;
    }).map((project) => {
      const tasks = data.tasks
        .filter((task) => String(task.project_id) === String(project.id))
        .sort((a, b) => (a.deadline || '9999-99-99').localeCompare(b.deadline || '9999-99-99'))
        .map((task) => ({
          ...task,
          statusClass: STATUS_CLASS[task.status] || 'Todo'
        }));

      return {
        ...project,
        taskCount: tasks.length,
        doneCount: tasks.filter((task) => task.status === '已完成').length,
        overdueCount: tasks.filter((task) => isOverdue(task.deadline, task.status)).length,
        tasks
      };
    });

    this.setData({
      departmentIndex: Math.min(this.data.departmentIndex, departmentOptions.length - 1),
      departmentOptions,
      ownerIndex: Math.min(this.data.ownerIndex, ownerOptions.length - 1),
      ownerOptions,
      projectLabel: `${projects.length} 个项目`,
      projects
    });
  },

  changeKeyword(event) {
    this.setData({ keyword: event.detail.value });
    this.load();
  },

  changeDepartment(event) {
    this.setData({ departmentIndex: Number(event.detail.value) });
    this.load();
  },

  changeOwner(event) {
    this.setData({ ownerIndex: Number(event.detail.value) });
    this.load();
  }
});
