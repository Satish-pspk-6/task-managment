import React, { useState, useEffect } from 'react';

const emptyForm = {
  title: '',
  description: '',
  status: 'PENDING',
  priority: 'MEDIUM',
  dueDate: '',
  location: '',
};

const TaskFormModal = ({ open, initialTask, onClose, onSubmit }) => {
  const [form, setForm] = useState(emptyForm);
  const [file, setFile] = useState(null);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialTask) {
      setForm({
        title: initialTask.title || '',
        description: initialTask.description || '',
        status: initialTask.status || 'PENDING',
        priority: initialTask.priority || 'MEDIUM',
        dueDate: initialTask.dueDate ? initialTask.dueDate.slice(0, 10) : '',
        location: initialTask.location || '',
      });
    } else {
      setForm(emptyForm);
    }
    setFile(null);
    setErrors({});
  }, [initialTask, open]);

  if (!open) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setErrors({ title: 'Title is required' });
      return;
    }

    const formData = new FormData();
    Object.entries(form).forEach(([key, value]) => formData.append(key, value));
    if (file) formData.append('attachment', file);

    onSubmit(formData, initialTask?._id);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <h2>{initialTask ? 'Edit task' : 'New task'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="title">Title</label>
            <input id="title" name="title" value={form.title} onChange={handleChange} placeholder="Write the deploy script" />
            {errors.title && <div className="field-error">{errors.title}</div>}
          </div>

          <div className="field">
            <label htmlFor="description">Description</label>
            <textarea id="description" name="description" rows={3} value={form.description} onChange={handleChange} placeholder="Optional details" />
          </div>

          <div className="field">
            <label htmlFor="status">Status</label>
            <select id="status" name="status" value={form.status} onChange={handleChange}>
              <option value="PENDING">Pending</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="DONE">Done</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="priority">Priority</label>
            <select id="priority" name="priority" value={form.priority} onChange={handleChange}>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="dueDate">Due date</label>
            <input id="dueDate" type="date" name="dueDate" value={form.dueDate} onChange={handleChange} />
          </div>

          <div className="field">
            <label htmlFor="location">Location</label>
            <input id="location" name="location" value={form.location} onChange={handleChange} placeholder="City for weather context" />
          </div>

          <div className="field">
            <label htmlFor="attachment">Attachment</label>
            <input id="attachment" type="file" onChange={(e) => setFile(e.target.files[0])} />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary">{initialTask ? 'Save changes' : 'Create task'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskFormModal;
