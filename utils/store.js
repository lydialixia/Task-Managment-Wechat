const { API_BASE_URL } = require('./config');

const STORAGE_KEY = 'taskManagerCache';

function splitTags(value) {
  if (Array.isArray(value)) return value;
  return (value || '')
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function getData() {
  return wx.getStorageSync(STORAGE_KEY) || { projects: [], tasks: [], updates: [] };
}

function saveData(data) {
  wx.setStorageSync(STORAGE_KEY, {
    projects: data.projects || [],
    tasks: data.tasks || [],
    updates: data.updates || []
  });
}

function request(method, path, data) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: `${API_BASE_URL}${path}`,
      method,
      data,
      header: { 'content-type': 'application/json' },
      success(res) {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data);
        } else {
          reject(new Error((res.data && res.data.error) || '请求失败'));
        }
      },
      fail(err) {
        reject(err);
      }
    });
  });
}

async function refreshData() {
  const data = await request('GET', '/bootstrap');
  saveData(data);
  return getData();
}

async function safeRefreshData() {
  try {
    return await refreshData();
  } catch (error) {
    wx.showToast({ title: '使用本地缓存', icon: 'none' });
    return getData();
  }
}

function getProject(id) {
  return getData().projects.find((project) => String(project.id) === String(id));
}

function getTask(id) {
  return getData().tasks.find((task) => String(task.id) === String(id));
}

function taskUpdates(taskId) {
  return getData().updates.filter((update) => String(update.task_id) === String(taskId));
}

async function saveProject(project) {
  const payload = { ...project, tags: splitTags(project.tags) };
  let result;
  if (payload.id) {
    result = await request('PUT', `/projects/${payload.id}`, payload);
  } else {
    result = await request('POST', '/projects', payload);
  }
  await refreshData();
  return result.project;
}

async function deleteProject(id) {
  await request('DELETE', `/projects/${id}`);
  return refreshData();
}

async function saveTask(task) {
  const payload = {
    ...task,
    project_id: task.project_id || task.projectId,
    tags: splitTags(task.tags)
  };
  delete payload.projectId;
  let result;
  if (payload.id) {
    result = await request('PUT', `/tasks/${payload.id}`, payload);
  } else {
    result = await request('POST', '/tasks', payload);
  }
  await refreshData();
  return result.task;
}

async function deleteTask(id) {
  await request('DELETE', `/tasks/${id}`);
  return refreshData();
}

async function saveTaskUpdate(taskId, update) {
  await request('POST', `/tasks/${taskId}/updates`, update);
  return refreshData();
}

function statusCounts(tasks) {
  return tasks.reduce(
    (counts, task) => {
      counts.total += 1;
      counts[task.status] = (counts[task.status] || 0) + 1;
      return counts;
    },
    { total: 0, '待办': 0, '进行中': 0, '已完成': 0 }
  );
}

function enrichTasks(tasks, projects) {
  return tasks.map((task) => {
    const project = projects.find((item) => String(item.id) === String(task.project_id));
    return {
      ...task,
      projectId: task.project_id,
      projectName: project ? project.name : '未关联项目',
      tagText: (task.tags || []).join(', ')
    };
  });
}

module.exports = {
  deleteProject,
  deleteTask,
  enrichTasks,
  getData,
  getProject,
  getTask,
  refreshData,
  safeRefreshData,
  saveProject,
  saveTask,
  saveTaskUpdate,
  splitTags,
  statusCounts,
  taskUpdates
};
