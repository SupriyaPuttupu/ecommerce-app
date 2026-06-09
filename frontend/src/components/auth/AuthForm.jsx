import { useState } from 'react';

const EMPTY_VALUES = {
  email: '',
  username: '',
  identifier: '',
  password: ''
};

export function AuthForm({ footer, mode, onSubmit, submitLabel, title }) {
  const [values, setValues] = useState(EMPTY_VALUES);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const isRegister = mode === 'register';

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = validate(values, mode);
    setErrors(nextErrors);
    setApiError(null);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);

    try {
      await onSubmit({
        ...values,
        email: values.email.trim(),
        identifier: values.identifier.trim(),
        username: values.username.trim()
      });
    } catch (error) {
      setApiError(error);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-panel" aria-labelledby="auth-title">
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        <div className="auth-heading">
          <h1 id="auth-title">{title}</h1>
        </div>

        {apiError ? <ApiError error={apiError} /> : null}

        {isRegister ? (
          <>
            <Field
              autoComplete="email"
              error={errors.email}
              label="Email"
              name="email"
              onChange={updateField}
              type="email"
              value={values.email}
            />
            <Field
              autoComplete="username"
              error={errors.username}
              label="Username"
              name="username"
              onChange={updateField}
              value={values.username}
            />
          </>
        ) : (
          <Field
            autoComplete="username"
            error={errors.identifier}
            label="Email or username"
            name="identifier"
            onChange={updateField}
            value={values.identifier}
          />
        )}

        <Field
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          error={errors.password}
          label="Password"
          name="password"
          onChange={updateField}
          type="password"
          value={values.password}
        />

        <button className="primary-action" type="submit" disabled={submitting}>
          {submitting ? 'Submitting' : submitLabel}
        </button>

        {footer ? <div className="auth-footer">{footer}</div> : null}
      </form>
    </section>
  );
}

function Field({ autoComplete, error, label, name, onChange, type = 'text', value }) {
  const errorId = `${name}-error`;

  return (
    <div className="form-field">
      <label htmlFor={name}>{label}</label>
      <input
        aria-describedby={error ? errorId : undefined}
        aria-invalid={Boolean(error)}
        autoComplete={autoComplete}
        id={name}
        name={name}
        onChange={onChange}
        type={type}
        value={value}
      />
      {error ? (
        <span className="field-error" id={errorId}>
          {error}
        </span>
      ) : null}
    </div>
  );
}

function ApiError({ error }) {
  const detailEntries = error.details ? Object.entries(error.details) : [];

  return (
    <div className="api-error" role="alert">
      <strong>{error.message || 'Request failed'}</strong>
      {detailEntries.length > 0 ? (
        <ul>
          {detailEntries.map(([field, message]) => (
            <li key={field}>
              {field}: {message}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function validate(values, mode) {
  const nextErrors = {};

  if (mode === 'register') {
    if (!values.email.trim()) {
      nextErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.email = 'Email must be valid';
    }

    if (values.username.trim() && values.username.trim().length < 3) {
      nextErrors.username = 'Username must be at least 3 characters';
    }
  } else if (!values.identifier.trim()) {
    nextErrors.identifier = 'Email or username is required';
  }

  if (!values.password) {
    nextErrors.password = 'Password is required';
  } else if (mode === 'register' && values.password.length < 8) {
    nextErrors.password = 'Password must be at least 8 characters';
  }

  return nextErrors;
}
