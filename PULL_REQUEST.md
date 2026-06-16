# PR: 小程序接入 Flask/MySQL 后端并完善任务管理体验

## Summary

- 将小程序从本地存储为主改为 Flask API 为主、本地缓存为辅
- 全量中文化页面文案、导航标题和表单提示
- 支持每个任务保存多条进展记录
- 项目页新增部门、负责人和关键词过滤
- 按日期页面在日期标题旁显示星期
- 修复项目页「新增任务」按钮宽度溢出问题

## Frontend Changes

- 新增 `utils/config.js` 配置后端 API 地址
- 重写 `utils/store.js`，封装：
  - `/api/bootstrap`
  - `/api/projects`
  - `/api/tasks`
  - `/api/tasks/<id>/updates`
- 更新项目、任务、日期、概览页面以使用后端数据
- 将状态调整为中文：`待办`、`进行中`、`已完成`
- 将优先级调整为中文：`高`、`中`、`低`
- 保留本地缓存 `taskManagerCache`，仅用于临时展示

## Test Plan

- `node --check` 校验所有小程序 JS 文件
- JSON manifest 解析校验
- Flask 入口文件 Python 编译校验

## Notes

当前工作区不是 Git repository，因此这里提供 PR 文案。将 `outputs/task-manager-miniprogram` 的变更复制到正式前端仓库后，可用本文作为 Pull Request 描述。
