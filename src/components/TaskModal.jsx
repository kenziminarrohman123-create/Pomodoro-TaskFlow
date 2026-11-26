import { useState, useEffect } from 'react';
import { X, Plus } from 'lucide-react';

export default function TaskModal({ isOpen, onClose, onAddTask, courses, onAddCourse }) {
    const [title, setTitle] = useState('');
    const [course, setCourse] = useState(courses[0] || '');
    const [isAddingNewCourse, setIsAddingNewCourse] = useState(false);
    const [newCourseName, setNewCourseName] = useState('');
    const [priority, setPriority] = useState('medium');
    const [dueDate, setDueDate] = useState(
        new Date().toISOString().split('T')[0]
    );

    // Pastikan dropdown selalu memilih mata kuliah pertama yang tersedia saat dibuka
    useEffect(() => {
        if (courses.length > 0 && !courses.includes(course)) {
            setCourse(courses[0]);
        }
    }, [courses, course]);

    if (!isOpen) return null;

    const handleSaveNewCourse = () => {
        const trimmed = newCourseName.trim();
        if (!trimmed) return;
        onAddCourse(trimmed);
        setCourse(trimmed);
        setNewCourseName('');
        setIsAddingNewCourse(false);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!title.trim() || !course.trim()) return;

        const newTask = {
            id: `task-${Date.now()}`,
            title: title.trim(),
            course: course.trim(),
            priority,
            status: 'todo',
            dueDate,
            pomodoroSessions: 0,
        };

        onAddTask(newTask);
        setTitle('');
        setPriority('medium');
        setIsAddingNewCourse(false);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
            <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
                {/* Header Modal */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                    <h2 className="text-base font-bold text-slate-900">
                        Tambah Tugas Baru
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Form Input */}
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {/* Input Judul Tugas */}
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Judul Tugas <span className="text-rose-500">*</span>
                        </label>
                        <input
                            type="text"
                            required
                            autoFocus
                            placeholder="Contoh: Implementasi API Sanctum di Laravel"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                        />
                    </div>

                    {/* Pilih atau Tambah Mata Kuliah */}
                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label className="block text-xs font-semibold text-slate-700">
                                Mata Kuliah <span className="text-rose-500">*</span>
                            </label>
                            <button
                                type="button"
                                onClick={() => setIsAddingNewCourse(!isAddingNewCourse)}
                                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-0.5 cursor-pointer"
                            >
                                <Plus className="w-3 h-3" />
                                {isAddingNewCourse ? 'Pilih dari daftar' : 'Mata kuliah baru'}
                            </button>
                        </div>

                        {isAddingNewCourse ? (
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    placeholder="Nama mata kuliah baru..."
                                    value={newCourseName}
                                    onChange={(e) => setNewCourseName(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            handleSaveNewCourse();
                                        }
                                    }}
                                    className="flex-1 px-3.5 py-2 text-sm rounded-xl border border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                                <button
                                    type="button"
                                    onClick={handleSaveNewCourse}
                                    className="px-3 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition cursor-pointer"
                                >
                                    Tambah
                                </button>
                            </div>
                        ) : (
                            <select
                                value={course}
                                onChange={(e) => setCourse(e.target.value)}
                                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                            >
                                {courses.map((c) => (
                                    <option key={c} value={c}>
                                        {c}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>

                    {/* Grid 2 Kolom: Prioritas & Deadline */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                Prioritas
                            </label>
                            <select
                                value={priority}
                                onChange={(e) => setPriority(e.target.value)}
                                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                            >
                                <option value="low">Low (Santai)</option>
                                <option value="medium">Medium (Sedang)</option>
                                <option value="high">High (Mendesak)</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                Tenggat Waktu (Deadline)
                            </label>
                            <input
                                type="date"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"
                            />
                        </div>
                    </div>

                    {/* Tombol Aksi */}
                    <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-sm transition cursor-pointer"
                        >
                            Simpan Tugas
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}