
import { useState, useEffect } from "react";
import './TodoPage.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTrash, faPen, faTimes, faArrowRightFromBracket } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from "react-router-dom";

function TodoPage() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [editingTask, setEditingTask] = useState(null);
  const [isEditFormVisible, setIsEditFormVisible] = useState(false);
  const [selectedTodoStatus, setSelectedTodoStatus] = useState("All");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const userId = localStorage.getItem('userId');

  useEffect(() => {
    if (!userId) navigate('/login');
  }, [userId, navigate]);

  useEffect(() => {
    if (!userId) return;
    const fetchTodos = async () => {
      try {
        setLoading(true);
        const res = await fetch(`http://localhost:8080/list/${userId}`);
        if (!res.ok) throw new Error("Failed to fetch tasks");
        const data = await res.json();
        setTasks(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchTodos();
  }, [userId]);

  const handleAdd = async () => {
    if (!title || !description) return;
    try {
      const res = await fetch(`http://localhost:8080/todos/${userId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, status: 'pending' })
      });
      const data = await res.json();
      setTasks(prev => [...prev, data]);
      setTitle('');
      setDescription('');
    } catch { setError("Error adding task"); }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setTitle(task.title);
    setDescription(task.description);
    setIsEditFormVisible(true);
  };

  const handleSaveEdit = async () => {
    try {
      await fetch(`http://localhost:8080/edit/${editingTask.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description })
      });
      setTasks(prev => prev.map(t => t.id === editingTask.id ? { ...t, title, description } : t));
      handleCancelEdit();
    } catch { setError("Update failed"); }
  };

  const handleCancelEdit = () => {
    setEditingTask(null);
    setIsEditFormVisible(false);
    setTitle('');
    setDescription('');
  };

  const handleDelete = async (id) => {
    await fetch(`http://localhost:8080/delete/${id}`, { method: 'DELETE' });
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const handleStatusChange = async (id, checked) => {
    const status = checked ? 'completed' : 'pending';
    await fetch(`http://localhost:8080/todos/${id}?status=${status}`, { method: 'PUT' });
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t));
  };

  const handleLogout = () => {
    localStorage.removeItem('userId');
    navigate('/');
  };

  const statusCat = ['All', 'completed', 'pending'];
  const filteredTodos = selectedTodoStatus === 'All' ? tasks : tasks.filter(t => t.status === selectedTodoStatus);

  return (
    <div className="todo-container">
      <h1>My Tasks</h1>

      <button className="logout-btn" onClick={handleLogout}>
        <FontAwesomeIcon icon={faArrowRightFromBracket} /> Logout
      </button>

      <div className="input-area">
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Task title" />
        <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Task description" />

        {!isEditFormVisible ? (
          <button onClick={handleAdd} className="edit-buttons">Add</button>
        ) : (
          <div className="edit-buttons">
            <button onClick={handleSaveEdit}><FontAwesomeIcon icon={faPen} /> Update</button>
            <button onClick={handleCancelEdit}><FontAwesomeIcon icon={faTimes} /> Cancel</button>
          </div>
        )}
      </div>

      <div className="filter-container">
        <label>Filter By Status</label>
        <select value={selectedTodoStatus} onChange={e => setSelectedTodoStatus(e.target.value)}>
          {statusCat.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {filteredTodos.length === 0 ? <p>No tasks found</p> :
        <table className="task-table">
          <thead>
            <tr>
              <th>Task</th>
              <th>Status</th>
              <th>Description</th>
              <th>Change</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredTodos.map(t => (
              <tr key={t.id} className={t.status === 'completed' ? 'completed-row' : 'pending-row'}>
                <td>{t.title}</td>
                <td>{t.status}</td>
                <td>{t.description}</td>
                <td>
                  <input type="checkbox" checked={t.status === 'completed'} onChange={e => handleStatusChange(t.id, e.target.checked)} />
                </td>
                <td>
                  <button className="icon-button delete" onClick={() => handleDelete(t.id)}><FontAwesomeIcon icon={faTrash} /></button>
                  <button className="icon-button edit" onClick={() => handleEdit(t)}><FontAwesomeIcon icon={faPen} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      }

      {error && <p>{error}</p>}
      {loading && <p>Loading...</p>}
    </div>
  );
}

export default TodoPage;
