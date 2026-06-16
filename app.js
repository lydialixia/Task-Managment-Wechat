App({
  onLaunch() {
    const hasData = wx.getStorageSync('taskManagerCache');
    if (!hasData) {
      wx.setStorageSync('taskManagerCache', { projects: [], tasks: [], updates: [] });
    }
  }
});
