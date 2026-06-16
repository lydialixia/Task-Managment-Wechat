const { deleteProject, getProject, saveProject } = require('../../utils/store');

Page({
  data: {
    project: {},
    tagText: ''
  },

  onLoad(options) {
    if (options.id) {
      const project = getProject(options.id);
      if (project) {
        wx.setNavigationBarTitle({ title: '编辑项目' });
        this.setData({
          project,
          tagText: (project.tags || []).join(', ')
        });
      }
    } else {
      wx.setNavigationBarTitle({ title: '新增项目' });
    }
  },

  async save(event) {
    const values = event.detail.value;
    if (!values.name.trim()) {
      wx.showToast({ title: '请填写项目名称', icon: 'none' });
      return;
    }

    try {
      await saveProject({
        ...this.data.project,
        ...values,
        name: values.name.trim()
      });
      wx.showToast({ title: '已保存' });
      wx.navigateBack();
    } catch (error) {
      wx.showToast({ title: error.message || '保存失败', icon: 'none' });
    }
  },

  remove() {
    wx.showModal({
      title: '删除项目？',
      content: '该项目下的任务也会一起删除。',
      success: async (res) => {
        if (res.confirm) {
          try {
            await deleteProject(this.data.project.id);
            wx.switchTab({ url: '/pages/projects/projects' });
          } catch (error) {
            wx.showToast({ title: error.message || '删除失败', icon: 'none' });
          }
        }
      }
    });
  }
});
