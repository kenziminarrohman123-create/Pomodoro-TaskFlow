import { useState, useEffect, useCallback } from 'react';
import {
    Play,
    Pause,
    RotateCcw,
    CheckCircle,
    Flame,
    Settings2,
    Volume2,
    VolumeX,
} from 'lucide-react';

export default function PomodoroWidget({ activeTask, onCompleteSession, onClearTask }) {
    const [durationMinutes, setDurationMinutes] = useState(25);
    const [secondsLeft, setSecondsLeft] = useState(25 * 60);
    const [isRunning, setIsRunning] = useState(false);
    const [isMuted, setIsMuted] = useState(false);

    // Synthesizer Web Audio API: menghasilkan bunyi lonceng selesai (3 nada harmonis)
    const playAlarmSound = useCallback(() => {
        if (isMuted) return;

        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            const ctx = new AudioCtx();
            const notes = [523.25, 659.25, 783.99]; // Nada C5 - E5 - G5

            notes.forEach((freq, index) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();

                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, ctx.currentTime + index * 0.22);

                gain.gain.setValueAtTime(0.001, ctx.currentTime + index * 0.22);
                gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + index * 0.22 + 0.04);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + index * 0.22 + 0.6);

                osc.connect(gain);
                gain.connect(ctx.destination);

                osc.start(ctx.currentTime + index * 0.22);
                osc.stop(ctx.currentTime + index * 0.22 + 0.65);
            });
        } catch (err) {
            console.error('Audio tidak didukung browser:', err);
        }
    }, [isMuted]);

    const handleSelectDuration = (mins) => {
        const validMins = Math.max(1, Math.min(180, Number(mins) || 1));
        setIsRunning(false);
        setDurationMinutes(validMins);
        setSecondsLeft(validMins * 60);
    };

    useEffect(() => {
        setSecondsLeft(durationMinutes * 60);
        setIsRunning(false);
    }, [activeTask?.id]);

    // Mesin hitung mundur + memicu alarm saat waktu habis
    useEffect(() => {
        if (!isRunning) return;

        const interval = setInterval(() => {
            setSecondsLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(interval);
                    setIsRunning(false);
                    playAlarmSound(); // Bunyikan alarm!
                    if (activeTask) {
                        onCompleteSession(activeTask.id);
                    }
                    return durationMinutes * 60;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [isRunning, activeTask, onCompleteSession, durationMinutes, playAlarmSound]);

    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;
    const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    return (
        <div className="bg-slate-900 text-white p-4 rounded-xl shadow-md border border-slate-800 flex flex-col lg:flex-row items-center justify-between gap-4">
            {/* Kiri: Status Tugas yang Sedang Difokuskan */}
            <div className="flex items-center gap-3 w-full lg:w-auto">
                <div className={`p-2.5 rounded-lg shrink-0 ${isRunning ? 'bg-indigo-600 animate-pulse' : 'bg-slate-800'}`}>
                    <Flame className="w-5 h-5 text-indigo-300" />
                </div>
                <div className="min-w-0">
                    <span className="text-[11px] uppercase tracking-wider font-semibold text-indigo-400">
                        Focus Timer (Pomodoro)
                    </span>
                    {activeTask ? (
                        <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-slate-100 truncate">
                                {activeTask.title}
                            </p>
                            <button
                                onClick={onClearTask}
                                className="text-[11px] text-slate-400 hover:text-rose-400 underline shrink-0 cursor-pointer"
                            >
                                Lepas
                            </button>
                        </div>
                    ) : (
                        <p className="text-xs text-slate-400">
                            Klik ikon petir (⚡) pada kartu tugas untuk melacak sesi belajar
                        </p>
                    )}
                </div>
            </div>

            {/* Kanan: Pengaturan Durasi, Display Timer, & Kontrol */}
            <div className="flex flex-wrap items-center justify-end gap-3 w-full lg:w-auto">
                {/* Pilihan Cepat Durasi & Custom Menit */}
                <div className="flex items-center gap-1 bg-slate-800/80 p-1 rounded-lg border border-slate-700/80">
                    {[15, 25, 45].map((preset) => (
                        <button
                            key={preset}
                            onClick={() => handleSelectDuration(preset)}
                            className={`px-2 py-1 rounded text-xs font-medium transition cursor-pointer ${durationMinutes === preset
                                    ? 'bg-indigo-600 text-white shadow-xs'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
                                }`}
                        >
                            {preset}m
                        </button>
                    ))}

                    <div className="flex items-center pl-1.5 pr-1 border-l border-slate-700 ml-0.5">
                        <Settings2 className="w-3 h-3 text-slate-400 mr-1" />
                        <input
                            type="number"
                            min="1"
                            max="180"
                            value={durationMinutes}
                            onChange={(e) => handleSelectDuration(e.target.value)}
                            title="Atur durasi custom (menit)"
                            className="w-11 bg-transparent text-xs font-mono text-center text-white focus:outline-none focus:ring-1 focus:ring-indigo-500 rounded"
                        />
                        <span className="text-[10px] text-slate-400">m</span>
                    </div>
                </div>

                {/* Display Angka Timer */}
                <span className="font-mono text-2xl font-bold tracking-wider text-white bg-slate-800/90 px-3.5 py-1.5 rounded-lg border border-slate-700">
                    {formattedTime}
                </span>

                {/* Tombol Play / Pause */}
                <button
                    onClick={() => setIsRunning(!isRunning)}
                    title={isRunning ? 'Jeda Timer' : 'Mulai Fokus'}
                    className={`p-2.5 rounded-lg font-medium transition cursor-pointer ${isRunning
                            ? 'bg-amber-500 hover:bg-amber-600 text-slate-950'
                            : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                        }`}
                >
                    {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>

                {/* Tombol Reset */}
                <button
                    onClick={() => {
                        setIsRunning(false);
                        setSecondsLeft(durationMinutes * 60);
                    }}
                    title="Reset Timer"
                    className="p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
                >
                    <RotateCcw className="w-4 h-4" />
                </button>

                {/* Tombol Mute / Unmute Alarm */}
                <button
                    onClick={() => {
                        const nextMuted = !isMuted;
                        setIsMuted(nextMuted);
                        if (!nextMuted) playAlarmSound(); // Bunyikan preview nada saat di-unmute
                    }}
                    title={isMuted ? 'Nyalakan Suara Alarm' : 'Bisukan Suara Alarm'}
                    className={`p-2.5 rounded-lg border transition cursor-pointer ${isMuted
                            ? 'bg-rose-950/50 border-rose-800/60 text-rose-400'
                            : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
                        }`}
                >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>

                {/* Tombol Selesai 1 Sesi */}
                {activeTask && (
                    <button
                        onClick={() => {
                            setIsRunning(false);
                            setSecondsLeft(durationMinutes * 60);
                            playAlarmSound();
                            onCompleteSession(activeTask.id);
                        }}
                        title="Tandai 1 sesi selesai sekarang"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-medium transition cursor-pointer"
                    >
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>+1 Sesi</span>
                    </button>
                )}
            </div>
        </div>
    );
}