const { getTask, safeRefreshData, saveTask, deleteTask, saveTaskUpdate, taskUpdates } = require('../../utils/store');
const { today } = require('../../utils/date');

Page({
  data: {
    priorityIndex: 1,
    priorityOptions: ['高', '中', '低'],
    projectIndex: 0,
    projectNames: [],
    projects: [],
    statusIndex: 0,
    statusOptions: ['待办', '进行中', '已完成'],
    tagText: '',
    updates: [],
    task: {
      deadline: today(),
      priority: '中',
      status: '待办'
    }
  },

  async onLoad(options) {
    const data = await safeRefreshData();
    let task = {
      deadline: today(),
      priority: '中',
      status: '待办',
      project_id: options.projectId || (data.projects[0] && data.projects[0].id) || ''
    };

    if (options.id) {
      const existing = getTask(options.id);
      if (existing) {
        task = existing;
        wx.setNavigationBarTitle({ title: '更新任务' });
      }
    } else {
      wx.setNavigationBarTitle({ title: '新增任务' });
    }

    const projectIndex = Math.max(
      0,
      data.projects.findIndex((project) => String(project.id) === String(task.project_id))
    );

    this.setData({
      priorityIndex: Math.max(0, this.data.priorityOptions.indexOf(task.priority)),
      projectIndex,
      projectNames: data.projects.map((project) => project.name),
      projects: data.projects,
      statusIndex: Math.max(0, this.data.statusOptions.indexOf(task.status)),
      tagText: (task.tags || []).join(', '),
      task,
      updates: task.id ? taskUpdates(task.id) : []
    });
  },

  changeProject(event) {
    this.setData({ projectIndex: Number(event.detail.value) });
  },

  changeStatus(event) {
    this.setData({ statusIndex: Number(event.detail.value) });
  },

  changePriority(event) {
    this.setData({ priorityIndex: Number(event.detail.value) });
  },

  changeDeadline(event) {
    this.setData({ 'task.deadline': event.detail.value });
  },

  async save(event) {
    if (!this.data.projects.length) {
      wx.showToast({ title: '请先新增项目', icon: 'none' });
      return;
    }

    const values = event.detail.value;
    if (!values.title.trim()) {
      wx.showToast({ title: '请填写任务标题', icon: 'none' });
      return;
    }

    const project = this.data.projects[this.data.projectIndex];
    try {
      const savedTask = await saveTask({
        ...this.data.task,
        ...values,
        title: values.title.trim(),
        project_id: project.id,
        status: this.data.statusOptions[this.data.statusIndex],
        priority: this.data.priorityOptions[this.data.priorityIndex],
        deadline: this.data.task.deadline
      });

      if (values.newUpdate && values.newUpdate.trim()) {
        await saveTaskUpdate(savedTask.id, {
          content: values.newUpdate.trim(),
          author: values.assignee || ''
        });
      }

      wx.showToast({ title: '已保存' });
      wx.navigateBack();
    } catch (error) {
      wx.showToast({ title: error.message || '保存失败', icon: 'none' });
    }
  },

  remove() {
    wx.showModal({
      title: '删除任务？',
      content: '该任务及其进展记录都会被删除。',
      success: async (res) => {
        if (res.confirm) {
          try {
            await deleteTask(this.data.task.id);
            wx.navigateBack();
          } catch (error) {
            wx.showToast({ title: error.message || '删除失败', icon: 'none' });
          }
        }
      }
    });
  }
});
