import React, { useState, useEffect } from 'react';
import { Plus, List, CheckCircle, Circle, ArrowLeft, Save } from 'lucide-react';
import { Task, FilterType, ViewType } from './types';
import { TaskCard } from './components/TaskCard';

const STORAGE_KEY = 'taskpro_data_v1';

const App: React.FC = () => {
  // State
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error("Erro ao carregar tarefas", e);
      return [];
    }
  });

  const [filter, setFilter] = useState<FilterType>('all');
  const [currentView, setCurrentView] = useState<ViewType>('list');
  const [newTaskName, setNewTaskName] = useState('');

  // Persistence
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  // Actions
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskName.trim()) return;

    const newTask: Task = {
      id: crypto.randomUUID(),
      name: newTaskName.trim(),
      isCompleted: false, // Starts as pending (Red)
      createdAt: Date.now(),
    };

    setTasks(prev => [newTask, ...prev]);
    setNewTaskName('');
    setCurrentView('list'); // Return to list after saving
    setFilter('all'); // Show all so user can see new task
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => 
      t.id === id ? { ...t, isCompleted: !t.isCompleted } : t
    ));
  };

  const deleteTask = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta tarefa?')) {
      setTasks(prev => prev.filter(t => t.id !== id));
    }
  };

  // Filter Logic
  const filteredTasks = tasks.filter(task => {
    if (filter === 'pending') return !task.isCompleted;
    if (filter === 'completed') return task.isCompleted;
    return true;
  });

  const pendingCount = tasks.filter(t => !t.isCompleted).length;
  const completedCount = tasks.filter(t => t.isCompleted).length;

  // Render: Add Task View
  if (currentView === 'add') {
    return (
      <div className="min-h-screen bg-white flex flex-col max-w-md mx-auto shadow-2xl overflow-hidden">
        {/* Header */}
        <header className="px-6 py-6 bg-white border-b border-gray-100 flex items-center gap-4">
          <button 
            onClick={() => setCurrentView('list')}
            className="p-2 -ml-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft size={24} className="text-gray-700" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Nova Tarefa</h1>
        </header>

        {/* Form */}
        <main className="flex-1 p-6">
          <form onSubmit={handleAddTask} className="space-y-6">
            <div>
              <label htmlFor="taskName" className="block text-sm font-semibold text-gray-700 mb-2">
                Nome da tarefa <span className="text-red-500">*</span>
              </label>
              <input
                id="taskName"
                type="text"
                autoFocus
                placeholder="Ex: Comprar leite"
                value={newTaskName}
                onChange={(e) => setNewTaskName(e.target.value)}
                className="w-full text-lg p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
              />
              <p className="mt-2 text-sm text-gray-500">
                A tarefa será salva como <span className="font-bold text-red-500">Pendente 🔴</span>.
              </p>
            </div>

            <button
              type="submit"
              disabled={!newTaskName.trim()}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-lg font-semibold py-4 rounded-xl shadow-lg shadow-blue-200 transition-all flex items-center justify-center gap-2"
            >
              <Save size={20} />
              Salvar Tarefa
            </button>
          </form>
        </main>
      </div>
    );
  }

  // Render: List View
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col max-w-md mx-auto shadow-xl">
      {/* Header */}
      <header className="bg-white pt-8 pb-4 px-6 sticky top-0 z-10 border-b border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">TaskPro</h1>
          <button 
            onClick={() => setCurrentView('add')}
            className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full shadow-lg shadow-blue-200 transition-all active:scale-95"
            aria-label="Adicionar Tarefa"
          >
            <Plus size={24} />
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 p-1 bg-gray-100/80 rounded-xl overflow-x-auto no-scrollbar">
          <FilterButton 
            active={filter === 'all'} 
            onClick={() => setFilter('all')}
            label="Todas"
            count={tasks.length}
          />
          <FilterButton 
            active={filter === 'pending'} 
            onClick={() => setFilter('pending')}
            label="Pendentes"
            icon={<div className="w-2 h-2 rounded-full bg-pending mr-1.5" />}
            count={pendingCount}
          />
          <FilterButton 
            active={filter === 'completed'} 
            onClick={() => setFilter('completed')}
            label="Concluídas"
            icon={<div className="w-2 h-2 rounded-full bg-completed mr-1.5" />}
            count={completedCount}
          />
        </div>
      </header>

      {/* Task List */}
      <main className="flex-1 p-4 overflow-y-auto">
        {filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center text-gray-400">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <List size={32} className="text-gray-300" />
            </div>
            <p className="text-lg font-medium text-gray-500">Nenhuma tarefa encontrada</p>
            <p className="text-sm">
              {filter === 'all' 
                ? 'Toque em "+" para começar' 
                : filter === 'pending' 
                  ? 'Você não tem pendências!' 
                  : 'Nenhuma tarefa concluída ainda.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3 pb-24">
            {/* Summary Text */}
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider px-2 mb-2">
              {filter === 'all' ? 'Sua Lista' : filter === 'pending' ? 'Para fazer 🔴' : 'Feito 🟢'}
            </p>
            
            {filteredTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={toggleTask}
                onDelete={deleteTask}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

// Sub-component for Filter Buttons
const FilterButton: React.FC<{
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
  icon?: React.ReactNode;
}> = ({ active, onClick, label, count, icon }) => (
  <button
    onClick={onClick}
    className={`flex-1 flex items-center justify-center px-4 py-2.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
      active 
        ? 'bg-white text-gray-900 shadow-sm' 
        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200/50'
    }`}
  >
    {icon}
    {label}
    <span className={`ml-2 text-xs py-0.5 px-1.5 rounded-full ${
      active ? 'bg-gray-100 text-gray-900' : 'bg-gray-200 text-gray-600'
    }`}>
      {count}
    </span>
  </button>
);

export default App;