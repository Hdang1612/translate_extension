interface Props {
  playing: boolean;
  label: string;
  onClick: () => void;
}

/** Nút loa nhỏ đặt cạnh một đoạn chữ. Đang đọc thì đổi thành nút dừng. */
export function SpeakButton({ playing, label, onClick }: Props) {
  const title = playing ? 'Dừng đọc' : label;
  return (
    <button
      type="button"
      className={playing ? 'speak playing' : 'speak'}
      onClick={onClick}
      aria-label={title}
      title={title}
    >
      {/* Hình vẽ theo bộ icon Lucide (volume-2 và square) */}
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {playing ? (
          <rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" />
        ) : (
          <>
            <path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6a1.4 1.4 0 0 1-1 .4H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z" />
            <path d="M16 9a5 5 0 0 1 0 6" />
            <path d="M19.4 18.4a9 9 0 0 0 0-12.8" />
          </>
        )}
      </svg>
    </button>
  );
}
