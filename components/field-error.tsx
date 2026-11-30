import { errorClass } from "@/components/form-styles";

// The message of the API for one field. Its id is the aria-describedby of the input.
export default function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className={`mt-1 ${errorClass}`}>
      {message}
    </p>
  );
}

// Links an input to its error message for screen readers
export function fieldAria(id: string, message?: string) {
  return {
    "aria-invalid": Boolean(message),
    "aria-describedby": message ? `${id}-error` : undefined,
  };
}
