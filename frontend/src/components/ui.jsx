import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useRef,
} from "react";
import { LoaderCircle, ArrowUpRight, Inbox } from "lucide-react";
import { Link } from "react-router-dom";
export function Button({
  children,
  loading = false,
  variant = "primary",
  className = "",
  ...props
}) {
  return (
    <button
      {...props}
      className={`button button--${variant} ${className}`}
      disabled={loading || props.disabled}
      aria-busy={loading || undefined}
    >
      {loading ? <LoaderCircle className="spin" size={17} /> : null}
      {children}
    </button>
  );
}
function addFieldAttributes(children, attributes) {
  return Children.map(children, (child) => {
    if (!isValidElement(child)) return child;
    if (["input", "select", "textarea"].includes(child.type)) {
      const describedBy = [
        child.props["aria-describedby"],
        attributes["aria-describedby"],
      ]
        .filter(Boolean)
        .join(" ");
      return cloneElement(child, {
        ...attributes,
        id: child.props.id || attributes.id,
        "aria-describedby": describedBy || undefined,
      });
    }
    return child.props.children
      ? cloneElement(child, {}, addFieldAttributes(child.props.children, attributes))
      : child;
  });
}
export function Field({ label, error, children, hint }) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error && errorId, hint && hintId].filter(Boolean).join(" ");
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>
        {label}
      </label>
      {addFieldAttributes(children, {
        id,
        "aria-invalid": error ? "true" : undefined,
        "aria-describedby": describedBy || undefined,
      })}
      {error && (
        <span className="field-error" id={errorId} role="alert">
          {error}
        </span>
      )}
      {hint && (
        <span className="field-hint" id={hintId}>
          {hint}
        </span>
      )}
    </div>
  );
}
export function EmptyState({ title, text, action, to = "/", onAction }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Inbox size={24} />
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
      {action && (
        onAction ? (
          <button className="button button--primary" type="button" onClick={onAction}>
            {action}
          </button>
        ) : (
          <Link className="button button--primary" to={to}>
            {action}
            <ArrowUpRight size={16} />
          </Link>
        )
      )}
    </div>
  );
}
export function Skeleton() {
  return (
    <div className="resource-card skeleton" aria-hidden="true">
      <div className="skeleton-art" />
      <div className="skeleton-line wide" />
      <div className="skeleton-line" />
    </div>
  );
}
export function Pagination({ page, count, onChange }) {
  const pages = Math.ceil(count / 20);
  if (pages < 2) return null;
  return (
    <div className="pagination">
      <button disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Назад
      </button>
      <span>
        {page} / {pages}
      </span>
      <button disabled={page >= pages} onClick={() => onChange(page + 1)}>
        Дальше
      </button>
    </div>
  );
}
export function Badge({ status }) {
  const labels = {
    pending: "Ожидает",
    confirmed: "Подтверждено",
    cancelled: "Отменено",
    completed: "Завершено",
  };
  return (
    <span className={`badge badge--${status}`}>
      <span className="badge-dot" />
      {labels[status] || status}
    </span>
  );
}
export function Modal({
  title,
  children,
  onClose,
  onConfirm,
  confirming = false,
}) {
  const dialog = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const focusable =
      "button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex]:not([tabindex='-1'])";
    const initialFocus = dialog.current?.querySelector(focusable);
    (initialFocus || dialog.current)?.focus();
    const keydown = (e) => {
      if (e.key === "Escape" && !confirming) onClose();
      if (e.key === "Tab") {
        const items = [...dialog.current.querySelectorAll(focusable)];
        if (!items.length) return;
        const first = items[0],
          last = items.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", keydown);
    return () => {
      document.removeEventListener("keydown", keydown);
      if (previous?.isConnected) previous.focus();
    };
  }, [onClose, confirming]);
  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(e) =>
        !confirming && e.target === e.currentTarget && onClose()
      }
    >
      <section
        ref={dialog}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        tabIndex="-1"
      >
        <h2 id="modal-title">{title}</h2>
        <div className="modal-body">{children}</div>
        <div className="modal-actions">
          <button
            className="button button--quiet"
            type="button"
            disabled={confirming}
            onClick={onClose}
          >
            Закрыть
          </button>
          <Button
            variant="danger"
            type="button"
            loading={confirming}
            onClick={onConfirm}
          >
            Да, отменить
          </Button>
        </div>
      </section>
    </div>
  );
}
