import { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  CheckCircle2,
  Circle,
  Timer,
  Filter,
  RotateCcw,
  BookOpen,
  X,
} from 'lucide-react';
import { initialTasks, initialCourses } from './data/initialTasks';
import TaskCard from './components/TaskCard';
import TaskModal from './components/TaskModal';
import PomodoroWidget from './components/PomodoroWidget';

const TASKS_STORAGE_KEY = 'taskflow_tasks_v1';
const COURSES_STORAGE_KEY = 'taskflow_courses_v1';

export default function App() {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem(TASKS_STORAGE_KEY);
    return saved ? JSON.parse(saved) : initialTasks;
  });

  // State daftar mata kuliah yang tersimpan di localStorage
  const [courses, setCourses] = useState(() => {
    const saved = localStorage.getItem(COURSES_STORAGE_KEY);
    return saved ? JSON.parse(saved) : initialCourses;
  });

  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [newCourseInput, setNewCourseInput] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('ALL');
  const [focusedTaskId, setFocusedTaskId] = useState(null);

  useEffect(() => {
    localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem(COURSES_STORAGE_KEY, JSON.stringify(courses));
  }, [courses]);

  const columns = [
    { id: 'todo', title: 'To Do', icon: Circle, color: 'text-slate-500' },
    { id: 'in-progress', title: 'In Progress', icon: Timer, color: 'text-indigo-600' },
    { id: 'done', title: 'Done', icon: CheckCircle2, color: 'text-emerald-600' },
  ];

  // Keyboard Shortcut 'N' & 'Escape'
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        setIsModalOpen(true);
      } else if (e.key === 'Escape') {
        setIsModalOpen(false);
        setIsCourseModalOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Fungsi Tambah & Hapus Mata Kuliah (mencegah duplikat)
  const handleAddCourse = (courseName) => {
    const trimmed = courseName.trim();
    if (!trimmed) return;
    const exists = courses.some((c) => c.toLowerCase() === trimmed.toLowerCase());
    if (!exists) {
      setCourses([...courses, trimmed]);
    }
  };

  const handleDeleteCourse = (courseToRemove) => {
    if (courses.length <= 1) {
      alert('Minimal harus tersisa 1 mata kuliah.');
      return;
    }
    setCourses(courses.filter((c) => c !== courseToRemove));
    if (selectedCourse === courseToRemove) {
      setSelectedCourse('ALL');
    }
  };

  const handleAddTask = (newTask) => {
    setTasks([newTask, ...tasks]);
    handleAddCourse(newTask.course);
  };

  const handleDeleteTask = (taskId) => {
    setTasks(tasks.filter((task) => task.id !== taskId));
    if (focusedTaskId === taskId) setFocusedTaskId(null);
  };

  const handleMoveTask = (taskId, newStatus) => {
    setTasks(
      tasks.map((task) =>
        task.id === taskId ? { ...task, status: newStatus } : task
      )
    );
  };

  const handleCompletePomodoro = useCallback((taskId) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) =>
        task.id === taskId
          ? { ...task, pomodoroSessions: task.pomodoroSessions + 1 }
          : task
      )
    );
  }, []);

  const handleResetDemoData = () => {
    if (window.confirm('Reset papan dan daftar mata kuliah ke data contoh awal?')) {
      setTasks(initialTasks);
      setCourses(initialCourses);
      setFocusedTaskId(null);
      setSelectedCourse('ALL');
    }
  };

  const handleDragStart = (taskId) => {
    setDraggedTaskId(taskId);
  };

  const handleDrop = (targetStatus) => {
    if (!draggedTaskId) return;
    handleMoveTask(draggedTaskId, targetStatus);
    setDraggedTaskId(null);
  };

  const filteredTasks =
    selectedCourse === 'ALL'
      ? tasks
      : tasks.filter((t) => t.course === selectedCourse);

  const activeFocusTask = tasks.find((t) => t.id === focusedTaskId) || null;
  const completedCount = tasks.filter((t) => t.status === 'done').length;
  const progressPercentage =
    tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <div className="min-h-screen p-6 md:p-8">
      {/* Header & Kontrol Utama */}
      <header className="max-w-7xl mx-auto mb-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              TaskFlow <span className="text-indigo-600">Kanban</span>
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Workspace Produktivitas & Manajemen Tugas Kuliah
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Tombol Reset Demo */}
            <button
              onClick={handleResetDemoData}
              title="Reset ke data contoh awal"
              className="inline-flex items-center gap-1.5 px-3 py-2.5 bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 rounded-xl text-xs font-medium transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Reset Demo</span>
            </button>

            {/* Tombol Kelola / Tambah Mata Kuliah */}
            <button
              onClick={() => setIsCourseModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 bg-white hover:bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-xl text-xs font-semibold transition cursor-pointer shadow-xs"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Mata Kuliah</span>
            </button>

            {/* Dropdown Filter Mata Kuliah */}
            <div className="relative flex items-center">
              <Filter className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
              <select
                value={selectedCourse}
                onChange={(e) => setSelectedCourse(e.target.value)}
                className="pl-8 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer shadow-xs"
              >
                <option value="ALL">Semua Mata Kuliah</option>
                {courses.map((course) => (
                  <option key={course} value={course}>
                    {course}
                  </option>
                ))}
              </select>
            </div>

            {/* Tombol Tugas Baru */}
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-medium transition shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Tugas Baru</span>
              <kbd className="hidden sm:inline-block text-[10px] bg-indigo-500/80 px-1.5 py-0.5 rounded border border-indigo-400/50">
                N
              </kbd>
            </button>
          </div>
        </div>

        {/* Widget Pomodoro Focus Timer */}
        <PomodoroWidget
          activeTask={activeFocusTask}
          onCompleteSession={handleCompletePomodoro}
          onClearTask={() => setFocusedTaskId(null)}
        />

        {/* Progress Bar Otomatis */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="flex-1">
            <div className="flex justify-between text-xs font-medium mb-1.5">
              <span className="text-slate-600">Progres Penyelesaian Tugas</span>
              <span className="text-indigo-600 font-bold">
                {progressPercentage}% ({completedCount}/{tasks.length})
              </span>
            </div>
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Papan Kanban 3 Kolom */}
      <main className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        {columns.map((col) => {
          const IconComponent = col.icon;
          const columnTasks = filteredTasks.filter(
            (task) => task.status === col.id
          );

          return (
            <section
              key={col.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(col.id)}
              className="bg-slate-100/80 p-4 rounded-2xl border border-slate-200/80 flex flex-col min-h-[480px] transition-colors"
            >
              <div className="flex items-center justify-between mb-4 px-1">
                <div className="flex items-center gap-2">
                  <IconComponent className={`w-4 h-4 ${col.color}`} />
                  <h2 className="font-semibold text-slate-800 text-sm">
                    {col.title}
                  </h2>
                </div>
                <span className="bg-white text-slate-600 text-xs font-bold px-2.5 py-0.5 rounded-full border border-slate-200">
                  {columnTasks.length}
                </span>
              </div>

              <div className="flex flex-col gap-3 flex-1">
                {columnTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    isFocused={task.id === focusedTaskId}
                    onSelectFocus={(id) => setFocusedTaskId(id)}
                    onDelete={handleDeleteTask}
                    onMove={handleMoveTask}
                    onDragStart={handleDragStart}
                  />
                ))}

                {columnTasks.length === 0 && (
                  <div className="flex-1 border-2 border-dashed border-slate-200 rounded-xl flex items-center justify-center text-xs text-slate-400 p-4">
                    Tarik kartu ke sini atau tambah tugas baru
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </main>

      {/* Modal Tambah Tugas */}
      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddTask={handleAddTask}
        courses={courses}
        onAddCourse={handleAddCourse}
      />

      {/* Modal Kelola Mata Kuliah */}
      {isCourseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900">
                Kelola Daftar Mata Kuliah
              </h2>
              <button
                onClick={() => setIsCourseModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Form Tambah Mata Kuliah */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAddCourse(newCourseInput);
                  setNewCourseInput('');
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  autoFocus
                  placeholder="Contoh: Kecerdasan Buatan"
                  value={newCourseInput}
                  onChange={(e) => setNewCourseInput(e.target.value)}
                  className="flex-1 px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-xl transition cursor-pointer"
                >
                  Tambah
                </button>
              </form>

              {/* Daftar Chip Mata Kuliah */}
              <div className="space-y-2 max-h-60 overflow-y-auto pt-1">
                {courses.map((c) => (
                  <div
                    key={c}
                    className="flex items-center justify-between px-3.5 py-2 bg-slate-50 rounded-xl border border-slate-200/80 text-sm text-slate-700"
                  >
                    <span className="font-medium">{c}</span>
                    <button
                      onClick={() => handleDeleteCourse(c)}
                      title="Hapus mata kuliah"
                      className="text-slate-400 hover:text-rose-600 p-1 rounded-md hover:bg-rose-50 transition cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}