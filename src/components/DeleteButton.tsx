"use client";

export default function DeleteButton({
  formAction,
  children,
  confirmMessage,
  className,
}: {
  formAction: (formData: FormData) => Promise<void>;
  children: React.ReactNode;
  confirmMessage: string;
  className?: string;
}) {
  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!window.confirm(confirmMessage)) {
          e.preventDefault();
        }
      }}
    >
      <button type="submit" className={className}>
        {children}
      </button>
    </form>
  );
}
