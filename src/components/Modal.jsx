export default function Modal({ open, onClose, title, children, onConfirm, confirmText = '确认', danger = false, confirmDisabled = false }) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-[9998] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
          <h3 className="text-lg font-semibold text-slate-800" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
            {title}
          </h3>
          <button onClick={onClose} disabled={confirmDisabled} className="text-slate-400 hover:text-slate-600 disabled:opacity-30">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <div className="px-6 py-4">{children}</div>
        {onConfirm && (
          <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3">
            <button
              onClick={onClose}
              disabled={confirmDisabled}
              className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-sm disabled:opacity-30"
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              取消
            </button>
            <button
              onClick={onConfirm}
              disabled={confirmDisabled}
              className={`px-4 py-2 rounded-lg text-white text-sm disabled:opacity-50 disabled:cursor-not-allowed ${
                danger ? 'bg-red-600 hover:bg-red-700' : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
              style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
            >
              {confirmText}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
