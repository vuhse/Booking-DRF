import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowRight, CalendarDays, Clock3, Plus, AlertCircle } from "lucide-react";
import { S } from "../strings";
import { bookingsApi, resourcesApi } from "../api/client";
import { useToast } from "../context/useToast";
import { formatDateTime } from "../utils/format";
import {
  Button,
  Field,
  EmptyState,
  Pagination,
  Badge,
  Modal,
  Skeleton,
} from "../components/ui";
export function MyBookingsPage() {
  const [data, setData] = useState(null),
    [page, setPage] = useState(1),
    [reloadKey, setReloadKey] = useState(0),
    [filter, setFilter] = useState("all"),
    [busy, setBusy] = useState(true),
    [error, setError] = useState(""),
    [cancel, setCancel] = useState(null),
    [cancelBusy, setCancelBusy] = useState(false),
    toast = useToast(),
    load = () => setReloadKey((key) => key + 1);
  useEffect(() => {
    let active = true;
    setBusy(true);
    setError("");
    bookingsApi
      .list({ page })
      .then((result) => {
        if (active) setData(result);
      })
      .catch((e) => {
        if (active) setError(e.message);
      })
      .finally(() => {
        if (active) setBusy(false);
      });
    return () => {
      active = false;
    };
  }, [page, reloadKey]);
  const confirm = async () => {
    if (!cancel || cancelBusy) return;
    setCancelBusy(true);
    try {
      await bookingsApi.cancel(cancel.id);
      toast.notify("Бронирование отменено");
      setCancel(null);
      load();
    } catch (e) {
      toast.notify(e.message, "error");
      setCancel(null);
    } finally {
      setCancelBusy(false);
    }
  };
  const tabs = [
    ["all", "Все"],
    ["pending", "Ожидают"],
    ["confirmed", "Подтверждены"],
    ["cancelled", "Отменены"],
    ["completed", "Завершены"],
  ];
  const visibleBookings =
    data?.results?.filter((booking) => filter === "all" || booking.status === filter) ||
    [];
  return (
    <main className="page-shell">
      <div className="page-heading">
        <div>
          <span className="eyebrow">ВАШИ ПЛАНЫ</span>
          <h1>{S.bookingsTitle}</h1>
          <p>{S.bookingsLead}</p>
        </div>
        <Link className="button button--primary" to="/">
          <Plus size={17} />
          {S.book}
        </Link>
      </div>
      <div className="tabs" role="group" aria-label="Фильтр по статусу">
        {tabs.map(([value, label]) => (
          <button
            type="button"
            aria-pressed={filter === value}
            className={filter === value ? "selected" : ""}
            key={value}
            onClick={() => {
              setFilter(value);
              setPage(1);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {error ? (
        <div className="alert alert--error" role="alert">
          {error}
          <button type="button" onClick={load}>
            {S.retry}
          </button>
        </div>
      ) : busy ? (
        <div className="booking-list">
          <div className="booking-skeleton" />
          <div className="booking-skeleton" />
        </div>
      ) : visibleBookings.length ? (
        <div className="booking-list">
          {visibleBookings.map((b) => (
            <article className="booking-card" key={b.id}>
              <div className="booking-date">
                <CalendarDays size={20} />
                <span>{formatDateTime(b.start)}</span>
              </div>
              <div className="booking-main">
                <Link to={`/resources/${b.resource}`}>
                  <h3>Пространство №{b.resource}</h3>
                </Link>
                <p>
                  <Clock3 size={15} />
                  {formatDateTime(b.start)} — {formatDateTime(b.end)}
                </p>
                {b.comment && <p className="booking-comment">{b.comment}</p>}
              </div>
              <Badge status={b.status} />
              {!["cancelled", "completed"].includes(b.status) && (
                <button
                  className="button button--quiet cancel-button"
                  onClick={() => setCancel(b)}
                >
                  {S.cancel}
                </button>
              )}
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          title={
            filter === "all"
              ? S.emptyBookings
              : "Нет бронирований с таким статусом"
          }
          text={
            filter === "all"
              ? S.emptyBookingsText
              : "Попробуйте выбрать другой статус или посмотреть все бронирования."
          }
          action={filter === "all" ? S.browse : "Показать все"}
          onAction={filter === "all" ? undefined : () => setFilter("all")}
        />
      )}
      <Pagination page={page} count={data?.count || 0} onChange={setPage} />
      {cancel && (
        <Modal
          title={S.cancelTitle}
          onClose={() => setCancel(null)}
          onConfirm={confirm}
          confirming={cancelBusy}
        >
          {S.cancelText}
        </Modal>
      )}
    </main>
  );
}
const blank = {
  name: "",
  description: "",
  type: "",
  capacity: 1,
  price_per_slot: "0.00",
  attributes: "{}",
  open_time: "09:00",
  close_time: "18:00",
  slot_minutes: 60,
  min_slots: 1,
  max_slots: 4,
  is_active: true,
};
export function ResourceFormPage() {
  const { id } = useParams(),
    nav = useNavigate(),
    toast = useToast(),
    [values, setValues] = useState(blank),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [fieldErrors, setFieldErrors] = useState({}),
    [loading, setLoading] = useState(Boolean(id)),
    [loadedId, setLoadedId] = useState(null),
    [loadError, setLoadError] = useState(""),
    [retryKey, setRetryKey] = useState(0);
  useEffect(() => {
    if (!id) {
      setValues(blank);
      setLoading(false);
      setLoadedId(null);
      setLoadError("");
      return;
    }
    let active = true;
    setLoading(true);
    setLoadedId(null);
    setLoadError("");
    resourcesApi
      .detail(id)
      .then((r) => {
        if (active)
          setValues({
            ...r,
            type: r.type,
            attributes: JSON.stringify(r.attributes || {}, null, 2),
          });
        if (active) setLoadedId(id);
      })
      .catch((e) => {
        if (active) setLoadError(e.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, retryKey]);
  const submit = async (e) => {
    e.preventDefault();
    let attributes;
    try {
      attributes = JSON.parse(values.attributes || "{}");
    } catch {
      setFieldErrors({ attributes: "Введите корректный JSON." });
      setError("Проверьте формат характеристик.");
      return;
    }
    if (Number(values.min_slots) > Number(values.max_slots)) {
      setFieldErrors({
        max_slots: "Максимум слотов не может быть меньше минимума.",
      });
      setError("Проверьте диапазон слотов.");
      return;
    }
    setBusy(true);
    setError("");
    setFieldErrors({});
    try {
      const data = {
        ...values,
        type: Number(values.type),
        capacity: Number(values.capacity),
        price_per_slot: String(values.price_per_slot),
        slot_minutes: Number(values.slot_minutes),
        min_slots: Number(values.min_slots),
        max_slots: Number(values.max_slots),
        attributes,
      };
      id ? await resourcesApi.update(id, data) : await resourcesApi.create(data);
      toast.notify(S.successResource);
      nav("/");
    } catch (err) {
      setFieldErrors(err.fields || {});
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  const field = (key, label, type = "text") => (
    <Field label={label} error={fieldErrors[key]}>
      <input
        type={type}
        min={
          type === "number"
            ? key === "price_per_slot"
              ? "0"
              : "1"
            : undefined
        }
        step={key === "price_per_slot" ? "0.01" : type === "number" ? "1" : undefined}
        value={values[key] ?? ""}
        onChange={(e) => updateValue(key, e.target.value)}
        required
      />
    </Field>
  );
  const updateValue = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
    if (error) setError("");
  };
  if (loading || (id && loadedId !== id && !loadError))
    return (
      <main className="page-shell form-page">
        <Skeleton />
      </main>
    );
  if (id && loadError)
    return (
      <main className="page-shell form-page">
        <EmptyState
          title="Не удалось загрузить пространство"
          text={loadError}
          action={S.retry}
          onAction={() => setRetryKey((key) => key + 1)}
        />
      </main>
    );
  return (
    <main className="page-shell form-page">
      <Link to="/" className="back-link">
        Назад к пространствам
      </Link>
      <div className="form-page-heading">
        <span className="eyebrow">ДЛЯ ВЛАДЕЛЬЦЕВ</span>
        <h1>{id ? S.editResource : S.createResource}</h1>
        <p>Расскажите о пространстве — его увидят в каталоге.</p>
      </div>
      <form className="resource-form card" onSubmit={submit}>
        <div className="form-row">
          {field("name", S.resourceName)}
          {field("type", S.resourceType, "number")}
        </div>
        <Field label={S.description}>
          <textarea
            rows="4"
            value={values.description}
            onChange={(e) => updateValue("description", e.target.value)}
          />
        </Field>
        <div className="form-row">
          {field("capacity", S.capacityLabel, "number")}
          {field("price_per_slot", S.price, "number")}
        </div>
        <div className="form-row">
          {field("open_time", S.openTime, "time")}
          {field("close_time", S.closeTime, "time")}
        </div>
        <div className="form-row">
          {field("slot_minutes", S.slotMinutes, "number")}
          {field("min_slots", S.minSlots, "number")}
          {field("max_slots", S.maxSlots, "number")}
        </div>
        <Field label="Характеристики (JSON)" error={fieldErrors.attributes}>
          <textarea
            rows="3"
            value={values.attributes}
            onChange={(e) => updateValue("attributes", e.target.value)}
          />
        </Field>
        {error && (
          <div className="alert alert--error">
            <AlertCircle />
            {error}
          </div>
        )}
        <div className="form-bottom">
          <span className="form-hint">
            Укажите ID типа, созданного администратором.
          </span>
          <Button loading={busy}>
            {S.save}
            <ArrowRight size={17} />
          </Button>
        </div>
      </form>
    </main>
  );
}
export function NotFoundPage() {
  return (
    <main className="not-found">
      <span className="not-found-code">404</span>
      <h1>{S.notFound}</h1>
      <p>Кажется, эта страница затерялась среди пространств.</p>
      <Link className="button button--primary" to="/">
        {S.backHome}
        <ArrowRight size={16} />
      </Link>
    </main>
  );
}
