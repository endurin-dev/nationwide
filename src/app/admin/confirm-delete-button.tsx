"use client";

export function ConfirmDeleteButton({
  disabled = false,
  title,
}: {
  disabled?: boolean;
  title: string;
}) {
  return (
    <button
      className="danger compact-button"
      type="submit"
      disabled={disabled}
      title={title}
      onClick={event => {
        if (!window.confirm(title)) event.preventDefault();
      }}
    >
      Delete
    </button>
  );
}
