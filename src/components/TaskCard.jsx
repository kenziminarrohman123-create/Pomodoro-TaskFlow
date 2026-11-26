import { Calendar, Clock, Trash2, ArrowRight, ArrowLeft, Zap } from 'lucide-react';

export default function TaskCard({
    task,
    isFocused,
    onSelectFocus,
    onDelete,
    onMove,
    onDragStart,
}) {
    const priorityStyles = {
        high: 'bg-rose-100 text-rose-700 border-rose-200',
        medium: 'bg-amber-100 text-amber-700 border-amber-200',
        low: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    };

    const priorityLabels = {
        high: 'High',
        medium: 'Medium',
        low: 'Low',
    };

    const getPrevStatus = () => {
        if (task.status === 'done') return 'in-progress';
        if (task.status === 'in-progress') return 'todo';
        return null;
    };

    const getNextStatus = () => {
        if (task.status === 'todo') return 'in-progress';
        if (task.status === 'in-progress') return 'done';
        return null;
    };

    const prevStatus = getPrevStatus();
    const nextStatus = getNextStatus();

    return (
        <div
            draggable
            onDragStart={() => onDragStart(task.id)}
            className={`bg-white p-4 rounded-xl border transition-all group cursor-grab active:cursor-grabbing ${isFocused
                    ? 'border-indigo-500 ring-2 ring-indigo-500/20 shadow-md'
                    : 'border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-200'
                }`}
        >
            {/* Baris Atas: Label Mata Kuliah, Prioritas, & Tombol Aksi */}
            <div className="flex items-center justify-between gap-2 mb-2.5">
                <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-md">
                        {task.course}
                    </span>
                    <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${priorityStyles[task.priority]
                            }`}
                    >
                        {priorityLabels[task.priority]}
                    </span>
                </div>

                <div className="flex items-center gap-1">
                    {/* Tombol Pilih untuk Fokus Pomodoro */}
                    {task.status !== 'done' && (
                        <button
                            onClick={() => onSelectFocus(task.id)}
                            title="Fokus kerjakan tugas ini"
                            className={`p-1 rounded-md transition cursor-pointer ${isFocused
                                    ? 'bg-indigo-100 text-indigo-600'
                                    : 'text-slate-400 hover:text-indigo-600 hover:bg-indigo-50'
                                }`}
                        >
                            <Zap className="w-3.5 h-3.5" />
                        </button>
                    )}

                    {/* Tombol Hapus */}
                    <button
                        onClick={() => onDelete(task.id)}
                        title="Hapus tugas"
                        className="text-slate-400 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-md hover:bg-rose-50 cursor-pointer"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                    </button>
                </div>
            </div>

            {/* Judul Tugas */}
            <h3 className="text-sm font-semibold text-slate-800 leading-snug mb-3">
                {task.title}
            </h3>

            {/* Info Bawah: Deadline, Sesi Pomodoro, & Navigasi Kolom */}
            <div className="flex items-center justify-between text-xs text-slate-500 pt-2.5 border-t border-slate-100">
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{task.dueDate}</span>
                    </div>

                    <div
                        className={`flex items-center gap-1 font-medium ${task.pomodoroSessions > 0 ? 'text-indigo-600' : 'text-slate-500'
                            }`}
                    >
                        <Clock className="w-3.5 h-3.5" />
                        <span>{task.pomodoroSessions} sesi</span>
                    </div>
                </div>

                <div className="flex items-center gap-1">
                    {prevStatus && (
                        <button
                            onClick={() => onMove(task.id, prevStatus)}
                            title="Mundurkan status"
                            className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                    )}
                    {nextStatus && (
                        <button
                            onClick={() => onMove(task.id, nextStatus)}
                            title="Majukan status"
                            className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                        >
                            <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}