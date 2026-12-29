import { useEffect, useRef, useState } from 'react';
import { Check, Pause, Play, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { playChime, setAmbientVolume, startAmbient, stopAmbient } from '../../utils/ambientAudio';

const MODES = {
  focus: { label: 'Focus · 25m', minutes: 25 },
  short: { label: 'Break · 5m', minutes: 5 },
  long: { label: 'Rest · 15m', minutes: 15 },
};

export default function FocusOverlay({
  task,
  onClose,
  onLogFocus,
  onToggleSubtask,
  onCompleteTask,
}) {
  const [mode, setMode] = useState('focus');
  const [secondsLeft, setSecondsLeft] = useState(MODES.focus.minutes * 60);
  const [running, setRunning] = useState(false);
  const [ambient, setAmbient] = useState('off');
  const [volume, setVolume] = useState(0.35);
  const elapsedFocusSecRef = useRef(0);

  const totalSeconds = MODES[mode].minutes * 60;
  const progress = Math.max(0, Math.min(1, (totalSeconds - secondsLeft) / totalSeconds));
  const circumference = 2 * Math.PI * 116;

  useEffect(() => {
    return () => {
      stopAmbient();
    };
  }, []);

  useEffect(() => {
    if (ambient === 'off') {
      stopAmbient();
    } else {
      startAmbient(ambient, volume);
    }
  }, [ambient]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (ambient !== 'off') {
      setAmbientVolume(volume);
    }
  }, [volume, ambient]);

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      if (mode === 'focus') {
        elapsedFocusSecRef.current += 1;
      }
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          playChime();
          if (mode === 'focus' && task) {
            const loggedMins = Math.max(1, Math.round(elapsedFocusSecRef.current / 60));
            elapsedFocusSecRef.current = 0;
            onLogFocus(task.id, loggedMins, true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, mode, task, onLogFocus]);

  const switchMode = (nextMode) => {
    setRunning(false);
    setMode(nextMode);
    setSecondsLeft(MODES[nextMode].minutes * 60);
  };

  const handleClose = () => {
    if (task && elapsedFocusSecRef.current >= 60) {
      onLogFocus(task.id, Math.round(elapsedFocusSecRef.current / 60), false);
      elapsedFocusSecRef.current = 0;
    }
    stopAmbient();
    onClose();
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Focus Room"
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-xl"
    >
      <div className="liquid-card max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-md p-5 sm:p-6">
        {/* Top Row: Label on left, Cross button pinned top-right */}
        <div className="flex items-center justify-between gap-2">
          <span className="liquid-bar inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-accent-soft">
            Focus Room
          </span>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Exit focus room"
            className="liquid-bar flex h-8 w-8 items-center justify-center rounded-md text-muted transition hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switcher — Liquid Glass Bar */}
        <div className="liquid-bar mt-4 grid grid-cols-3 gap-1 rounded-md p-1">
          {Object.entries(MODES).map(([key, cfg]) => (
            <button
              key={key}
              type="button"
              onClick={() => switchMode(key)}
              className={`rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition ${
                mode === key ? 'cta-primary shadow-sm' : 'text-muted hover:text-ink'
              }`}
            >
              {cfg.label}
            </button>
          ))}
        </div>

        {/* Active Task */}
        <div className="mt-5 text-center">
          <h2 className="text-xl font-semibold tracking-tight text-ink">
            {task ? task.title : 'Deep Work Session'}
          </h2>
          {task && (
            <span className="liquid-bar mt-2 inline-block rounded-md px-2.5 py-0.5 font-mono text-[11px] text-muted">
              {task.pomodorosCompleted || 0} sessions · {task.focusMinutes || 0}m logged
            </span>
          )}
        </div>

        {/* Precision Dial */}
        <div className="relative mx-auto my-5 flex h-48 w-48 items-center justify-center sm:my-6 sm:h-56 sm:w-56">
          <svg className="h-full w-full -rotate-90" viewBox="0 0 256 256">
            <circle
              cx="128"
              cy="128"
              r="116"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              className="text-line/70"
            />
            <circle
              cx="128"
              cy="128"
              r="116"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - progress)}
              className="text-accent transition-all duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-4xl font-medium tracking-tight tabular-nums text-ink sm:text-5xl">
              {mins}:{secs}
            </span>
            <span className="liquid-bar mt-2 rounded-md px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
              {running ? 'In Progress' : 'Standby'}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="cta-primary inline-flex items-center gap-2 rounded-md px-7 py-2.5 text-xs font-semibold shadow-md transition hover:opacity-90"
          >
            {running ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current" />}
            {running ? 'Pause' : 'Start Focus'}
          </button>

          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(MODES[mode].minutes * 60);
            }}
            aria-label="Reset timer"
            className="liquid-bar rounded-md p-2.5 text-muted transition hover:text-ink"
          >
            <RotateCcw className="h-4 w-4" />
          </button>

          {task && !task.completed && (
            <button
              type="button"
              onClick={() => {
                onCompleteTask(task.id);
                handleClose();
              }}
              className="liquid-bar inline-flex items-center gap-1 rounded-md px-3.5 py-2.5 text-xs font-semibold text-success transition hover:opacity-90"
            >
              <Check className="h-3.5 w-3.5" />
              Done
            </button>
          )}
        </div>

        {/* Ambient Soundscape — Liquid Glass Bar */}
        <div className="liquid-bar mt-6 rounded-md p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-medium text-ink">
              {ambient === 'off' ? (
                <VolumeX className="h-3.5 w-3.5 text-muted" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-accent-soft" />
              )}
              <span>Soundscape</span>
            </div>
            <div className="flex gap-1">
              {[
                { id: 'off', label: 'Off' },
                { id: 'brown', label: 'Brown' },
                { id: 'rain', label: 'Rain' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAmbient(opt.id)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                    ambient === opt.id
                      ? 'cta-primary shadow-sm'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {ambient !== 'off' && (
            <input
              type="range"
              min="0.05"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="mt-3 h-1 w-full cursor-pointer accent-accent"
            />
          )}
        </div>

        {/* Subtasks inside Focus Room */}
        {task?.subtasks?.length > 0 && (
          <ul className="mt-4 max-h-28 space-y-1.5 overflow-y-auto border-t border-line/60 pt-3">
            {task.subtasks.map((st) => (
              <li key={st.id}>
                <button
                  type="button"
                  onClick={() => onToggleSubtask(task.id, st.id)}
                  className="flex w-full items-center gap-2 text-left text-xs text-ink/85 hover:text-ink"
                >
                  <span
                    className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-sm border ${
                      st.done ? 'border-success bg-success text-canvas' : 'border-muted/50'
                    }`}
                  >
                    {st.done && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                  </span>
                  <span className={st.done ? 'line-through text-muted' : ''}>{st.title}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
