export function normalizeError(error) {
  const status = error?.status,
    data = error?.data,
    fields = {};
  let message =
    error?.message || "Не удалось связаться с сервером. Проверьте подключение.";
  if (data && typeof data === "object")
    for (const [key, value] of Object.entries(data)) {
      const text = Array.isArray(value) ? value.join(" ") : String(value);
      if (["non_field_errors", "detail", "message"].includes(key))
        message = text;
      else fields[key] = text;
    }
  if (status === 429)
    message = "Слишком много запросов. Подождите и попробуйте снова.";
  if (status === 403) message = "У вас нет прав для этого действия.";
  if (status >= 500) message = "На сервере произошла ошибка. Попробуйте позже.";
  if (status === 401) message = "Сессия завершена. Войдите снова.";
  if (
    Object.keys(fields).length &&
    !data?.non_field_errors &&
    !data?.detail &&
    !data?.message
  )
    message = "Проверьте поля формы.";
  return Object.assign(new Error(message), { status, fields, data });
}
