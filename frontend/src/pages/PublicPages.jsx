import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Clock3,
  MapPin,
  Search,
  Users,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
} from "lucide-react";
import { S } from "../strings";
import { useAuth } from "../context/useAuth";
import { useToast } from "../context/useToast";
import { resourcesApi, bookingsApi } from "../api/client";
import { useDebounced } from "../api/useDebounced";
import { formatCurrency } from "../utils/format";
import { Button, Field, EmptyState, Skeleton, Pagination } from "../components/ui";
const asLocalInput = (date) => {
  const rounded = new Date(date);
  rounded.setSeconds(0, 0);
  if (rounded <= date) rounded.setMinutes(rounded.getMinutes() + 1);
  const d = new Date(rounded.getTime() - rounded.getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 16);
};
function AuthForm({ mode }) {
  const { login, register } = useAuth(),
    nav = useNavigate(),
    loc = useLocation(),
    [busy, setBusy] = useState(false),
    [errors, setErrors] = useState({}),
    [show, setShow] = useState(false),
    [values, setValues] = useState({
      first_name: "",
      last_name: "",
      email: "",
      password: "",
    });
  const signup = mode === "register";
  const updateValue = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[key];
      delete next.form;
      return next;
    });
  };
  const submit = async (e) => {
    e.preventDefault();
    setErrors({});
    if (!values.email.includes("@")) {
      setErrors({ email: "Введите корректный адрес почты" });
      return;
    }
    if (signup && values.password.length < 8) {
      setErrors({ password: "Пароль должен содержать не менее 8 символов" });
      return;
    }
    setBusy(true);
    try {
      signup
        ? await register(values)
        : await login({ email: values.email, password: values.password });
      nav(loc.state?.from || "/", { replace: true });
    } catch (err) {
      setErrors(err.fields || { form: err.message });
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="auth-page">
      <Link to="/" className="back-link">
        <ArrowLeft size={16} />К пространствам
      </Link>
      <div className="auth-card">
        <div className="auth-brand">
          <span className="brand-mark">м</span>
          <span>{S.brand}</span>
        </div>
        <h1>{signup ? S.registerTitle : S.loginTitle}</h1>
        <p className="muted">{signup ? S.registerLead : S.loginLead}</p>
        <form onSubmit={submit} className="form-stack">
          {signup && (
            <div className="form-row">
              <Field label={S.firstName} error={errors.first_name}>
                <input
                  autoComplete="given-name"
                  value={values.first_name}
                  onChange={(e) => updateValue("first_name", e.target.value)}
                  required
                />
              </Field>
              <Field label={S.lastName} error={errors.last_name}>
                <input
                  autoComplete="family-name"
                  value={values.last_name}
                  onChange={(e) => updateValue("last_name", e.target.value)}
                  required
                />
              </Field>
            </div>
          )}
          <Field label={S.email} error={errors.email}>
            <input
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={(e) => updateValue("email", e.target.value)}
              required
            />
          </Field>
          <Field label={S.password} error={errors.password}>
            <span className="password-wrap">
              <input
                type={show ? "text" : "password"}
                autoComplete={signup ? "new-password" : "current-password"}
                minLength={signup ? 8 : undefined}
                value={values.password}
                onChange={(e) => updateValue("password", e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                aria-label={show ? "Скрыть пароль" : "Показать пароль"}
                aria-pressed={show}
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </span>
          </Field>
          {errors.form && (
            <div className="alert alert--error" role="alert">
              {errors.form}
            </div>
          )}
          <Button loading={busy} className="button--full">
            {signup ? S.register : S.login}
            <ArrowRight size={17} />
          </Button>
        </form>
        <p className="auth-switch">
          {signup ? "Уже есть аккаунт?" : "Впервые здесь?"}{" "}
          <Link to={signup ? "/login" : "/register"}>
            {signup ? S.login : S.register}
          </Link>
        </p>
      </div>
      <p className="auth-foot">Комфортное место для каждого плана.</p>
    </main>
  );
}
export function LoginPage() {
  return <AuthForm mode="login" />;
}
export function RegisterPage() {
  return <AuthForm mode="register" />;
}
export function ResourcesPage() {
  const searchRef = useRef(null);
  const [term, setTerm] = useState(""),
    query = useDebounced(term),
    [page, setPage] = useState(1),
    [data, setData] = useState(null),
    [busy, setBusy] = useState(true),
    [error, setError] = useState(""),
    [retryKey, setRetryKey] = useState(0);
  useEffect(() => {
    let active = true;
    setBusy(true);
    setError("");
    resourcesApi
      .list({ page, ...(query ? { search: query } : {}) })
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
  }, [query, page, retryKey]);
  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);
  return (
    <main className="page-shell">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">{S.resourcesEyebrow}</span>
          <h1>{S.resourcesTitle}</h1>
          <p>{S.resourcesLead}</p>
          <div className="hero-note">
            <span className="hero-note-icon">
              <CheckCircle2 size={17} />
            </span>
            Подберите место для встречи, работы или вдохновения
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="art-sun" />
          <div className="art-window">
            <div />
            <div />
            <div />
            <div />
          </div>
          <div className="art-plant" />
          <div className="art-table" />
        </div>
      </section>
      <section className="section-heading">
        <div>
          <span className="eyebrow">КАТАЛОГ</span>
          <h2>Пространства</h2>
        </div>
        <label className="search-box">
          <Search size={18} />
          <input
            ref={searchRef}
            aria-label={S.search}
            placeholder={S.search}
            value={term}
            onChange={(e) => {
              setTerm(e.target.value);
              setPage(1);
            }}
          />
          <kbd>{S.searchShortcut}</kbd>
        </label>
      </section>
      {error ? (
        <div className="error-panel" role="alert">
          <AlertCircle />
          <div>
            <b>Не удалось загрузить пространства</b>
            <p>{error}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setRetryKey((key) => key + 1);
            }}
          >
            {S.retry}
          </button>
        </div>
      ) : busy ? (
        <div className="resource-grid">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} />
          ))}
        </div>
      ) : data?.results?.length ? (
        <div className="resource-grid">
          {data.results.map((r, i) => (
            <Link to={`/resources/${r.id}`} className="resource-card" key={r.id}>
              <div className={`resource-art resource-art--${i % 4}`}>
                <span className="art-tag">{r.type_name || "Пространство"}</span>
                <div className="resource-art-shape" />
                <div className="resource-art-caption">
                  {String(r.id).padStart(2, "0")}
                </div>
              </div>
              <div className="resource-content">
                <div className="resource-title-row">
                  <h3>{r.name}</h3>
                  <span className="round-arrow">
                    <ArrowUpRight size={17} />
                  </span>
                </div>
                <p>
                  {r.description || "Место для продуктивной работы и важных встреч."}
                </p>
                <div className="resource-meta">
                  <span>
                    <Users size={15} />
                    {r.capacity} {S.capacity}
                  </span>
                  <span>
                    <Clock3 size={15} />
                    {r.open_time?.slice(0, 5)}–{r.close_time?.slice(0, 5)}
                  </span>
                </div>
                <div className="resource-price">
                  {formatCurrency(r.price_per_slot)}{" "}
                  <small>{S.perSlot}</small>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          title={query ? S.searchNoResources : S.noResources}
          text={S.noResourcesText}
          action={query ? S.clearSearch : undefined}
          onAction={query ? () => setTerm("") : undefined}
        />
      )}
      <Pagination page={page} count={data?.count || 0} onChange={setPage} />
      <footer className="page-footer">
        <span>© 2026 место</span>
        <span>Пространство для хороших идей</span>
      </footer>
    </main>
  );
}
export function ResourceDetailPage() {
  const { id } = useParams(),
    { user } = useAuth(),
    nav = useNavigate(),
    toast = useToast(),
    [resource, setResource] = useState(null),
    [busy, setBusy] = useState(true),
    [sending, setSending] = useState(false),
    [error, setError] = useState(""),
    [retryKey, setRetryKey] = useState(0),
    [values, setValues] = useState({ start: "", end: "", comment: "" });
  useEffect(() => {
    let active = true;
    setBusy(true);
    setResource(null);
    setError("");
    resourcesApi
      .detail(id)
      .then((result) => {
        if (active) setResource(result);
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
  }, [id, retryKey]);
  const submit = async (e) => {
    e.preventDefault();
    if (!user) {
      nav("/login", { state: { from: `/resources/${id}` } });
      return;
    }
    const a = new Date(values.start),
      b = new Date(values.end);
    if (
      !Number.isFinite(a.getTime()) ||
      !Number.isFinite(b.getTime()) ||
      b <= a ||
      a <= new Date()
    ) {
      setError(
        "Укажите корректное время: окончание позже начала, а бронирование — в будущем.",
      );
      return;
    }
    setError("");
    setSending(true);
    try {
      await bookingsApi.create({
        resource: Number(id),
        start: a.toISOString(),
        end: b.toISOString(),
        comment: values.comment,
      });
      toast.notify(S.successBooking);
      nav("/bookings");
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };
  if (busy)
    return (
      <main className="page-shell">
        <Skeleton />
      </main>
    );
  if (!resource)
    return (
      <main className="page-shell">
        <EmptyState
          title={error ? "Не удалось загрузить пространство" : "Пространство не найдено"}
          text={error || "Возможно, оно было удалено или ссылка устарела."}
          action={error ? S.retry : "К каталогу"}
          onAction={error ? () => setRetryKey((key) => key + 1) : undefined}
        />
      </main>
    );
  return (
    <main className="page-shell detail-page">
      <Link to="/" className="back-link">
        <ArrowLeft size={16} />
        Все пространства
      </Link>
      <section className="detail-hero">
        <div className="detail-art">
          <div className="art-sun" />
          <div className="art-window">
            <div />
            <div />
            <div />
            <div />
          </div>
          <div className="art-table" />
        </div>
        <div className="detail-copy">
          <span className="eyebrow">{resource.type_name || "ПРОСТРАНСТВО"}</span>
          <h1>{resource.name}</h1>
          <p>
            {resource.description ||
              "Уютное пространство для встреч, работы и новых идей."}
          </p>
          <div className="detail-facts">
            <span>
              <Users />
              {resource.capacity} {S.capacity}
            </span>
            <span>
              <Clock3 />
              {resource.open_time?.slice(0, 5)}–{resource.close_time?.slice(0, 5)}
            </span>
            <span>
              <MapPin />
              Городское пространство
            </span>
          </div>
          <div className="detail-price">
            {formatCurrency(resource.price_per_slot)}{" "}
            <small>{S.perSlot}</small>
          </div>
        </div>
      </section>
      <div className="booking-panel">
        <div>
          <span className="eyebrow">ВАШЕ ВРЕМЯ</span>
          <h2>{S.bookingTitle}</h2>
          <p className="muted">Выберите начало и окончание визита.</p>
        </div>
        <form className="booking-form" onSubmit={submit}>
          <div className="form-row">
            <Field label={S.start}>
              <input
                type="datetime-local"
                min={asLocalInput(new Date())}
                required
                value={values.start}
                onChange={(e) => setValues({ ...values, start: e.target.value })}
              />
            </Field>
            <Field label={S.end}>
              <input
                type="datetime-local"
                min={values.start || asLocalInput(new Date())}
                required
                value={values.end}
                onChange={(e) => setValues({ ...values, end: e.target.value })}
              />
            </Field>
          </div>
          <Field label={S.comment}>
            <textarea
              rows="3"
              placeholder="Например, нужна доска для заметок"
              value={values.comment}
              onChange={(e) => setValues({ ...values, comment: e.target.value })}
            />
          </Field>
          {error && (
            <div className="alert alert--error" role="alert">
              <AlertCircle />
              {error}
            </div>
          )}
          {!user && (
            <p className="form-hint">
              Для бронирования нужно{" "}
              <Link to="/login" state={{ from: `/resources/${id}` }}>
                войти в аккаунт
              </Link>
              .
            </p>
          )}
          <Button loading={sending} className="button--full">
            {S.sendBooking}
            <ArrowRight size={17} />
          </Button>
        </form>
      </div>
    </main>
  );
}
