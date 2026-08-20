import React, { useState, useEffect, useCallback, useMemo } from 'react';
import API from '../services/api.js';
import TaskCard from '../components/TaskCard.jsx';
import TaskFormModal from '../components/TaskFormModal.jsx';

const STATUS_FILTERS = [
  { label: 'All', value: 'ALL' },
  { label: 'Pending', value: 'PENDING' },
  { label: 'In progress', value: 'IN_PROGRESS' },
  { label: 'Done', value: 'DONE' },
];

const DashboardPage = () => {
  const [tasks, setTasks] = useState([]);
  const [weatherByLocation, setWeatherByLocation] = useState({});
  const [status, setStatus] = useState('ALL');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (status !== 'ALL') params.status = status;
      if (search) params.search = search;
      const { data } = await API.get('/tasks', { params });
      setTasks(data.data || []);
    } catch (err) {
      console.error('Failed to load tasks', err);
    } finally {
      setLoading(false);
    }
  }, [status, search]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    const locations = [...new Set(tasks.map((t) => t.location).filter(Boolean))];
    locations.forEach(async (city) => {
      if (weatherByLocation[city]) return;
      try {
        const { data } = await API.get('/tasks/weather', { params: { city } });
        if (data.data) setWeatherByLocation((prev) => ({ ...prev, [city]: data.data }));
      } catch {
        /* ignore weather failures */
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasks]);

  const stats = useMemo(
    () => ({
      total: tasks.length,
      pending: tasks.filter((t) => t.status !== 'DONE').length,
      done: tasks.filter((t) => t.status === 'DONE').length,
    }),
    [tasks]
  );

  const openCreateModal = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const handleSubmit = async (formData, id) => {
    try {
      if (id) {
        await API.put(`/tasks/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await API.post('/tasks', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      setModalOpen(false);
      fetchTasks();
    } catch (err) {
      console.error('Failed to save task', err);
    }
  };

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      await API.delete(`/tasks/${task._id}`);
      fetchTasks();
    } catch (err) {
      console.error('Failed to delete task', err);
    }
  };

  const handleCycleStatus = async (task, nextStatus) => {
    try {
      await API.put(`/tasks/${task._id}`, { status: nextStatus });
      fetchTasks();
    } catch (err) {
      console.error('Failed to update status', err);
    }
  };

  return (
    <div className="wrap">
      <header className="masthead">
        <div className="masthead-left">
          <p className="eyebrow">Personal Task Log · MERN</p>
          <h1>Dashboard</h1>
        </div>
        <div className="stat-row">
          <div className="stat"><div className="n">{stats.total}</div><div className="l">total</div></div>
          <div className="stat pending"><div className="n">{stats.pending}</div><div className="l">pending</div></div>
          <div className="stat done"><div className="n">{stats.done}</div><div className="l">done</div></div>
        </div>
      </header>

      <div className="console">
        <div className="search">
          <input placeholder="search title or description…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="chip-group">
          {STATUS_FILTERS.map((f) => (
            <button key={f.value} className={`chip ${status === f.value ? 'active' : ''}`} onClick={() => setStatus(f.value)}>
              {f.label}
            </button>
          ))}
        </div>
        <button className="btn-primary" onClick={openCreateModal}>+ New task</button>
      </div>

      {loading ? (
        <p className="empty-state">Loading tasks…</p>
      ) : tasks.length === 0 ? (
        <p className="empty-state">No tasks match this filter. Create one to get started.</p>
      ) : (
        <div className="grid">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              weather={task.location ? weatherByLocation[task.location] : null}
              onEdit={openEditModal}
              onDelete={handleDelete}
              onCycleStatus={handleCycleStatus}
            />
          ))}
        </div>
      )}

      <p className="footnote">req.user._id scoped · jwt verified · showing {tasks.length} of {stats.total}</p>

      <TaskFormModal open={modalOpen} initialTask={editingTask} onClose={() => setModalOpen(false)} onSubmit={handleSubmit} />
    </div>
  );
};

export default DashboardPage;
