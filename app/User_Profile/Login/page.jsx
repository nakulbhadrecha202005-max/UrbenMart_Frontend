/**
 * AuthForm — Login & Signup
 * -----------------------------------------------------------------------
 * Drop-in auth UI for a Next.js e-commerce project. Self-contained: no
 * external UI libraries, only Tailwind CDN (layout) + Google Material
 * Icons (icons) + a small scoped <style> block for the brand palette.
 *
 * SETUP (one-time, minimal changes to your project):
 * 1) Tailwind CDN — add once to your root layout/_document <head>:
 *      <script src="https://cdn.tailwindcss.com"></script>
 * 2) Google Material Icons — add once to the same <head>:
 *      <link rel="stylesheet"
 *            href="https://fonts.googleapis.com/icon?family=Material+Icons" />
 *    (Also auto-injected at runtime as a fallback.)
 * 3) Render on your /login (or /auth) page:
 *      import AuthForm from './AuthForm';
 *      export default function LoginPage() { return <AuthForm />; }
 * 4) Wire up the two TODOs marked below (handleLogin / handleSignup) to
 *    your real auth API calls — this file only handles UI + validation,
 *    it does not touch any existing routes or APIs.
 *
 * Palette: navy #3a405a  ice-blue #aec5eb  peach #f2b79f
 *          green #8cba80  brown #6d3d14
 * -----------------------------------------------------------------------
 */
"use client";
import { useEffect, useState } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { login, signup } from "@/app/API/page";
import { useRouter } from "next/navigation";
import Link from "next/link";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_RE = /^[0-9]{10}$/;
const NAME_RE = /^[A-Za-z][A-Za-z\s]{1,49}$/;

export default function AuthForm() {
  const [mode, setMode] = useState("login"); // 'login' | 'signup'

  useEffect(() => {
    if (!document.getElementById("gm-icons-link")) {
      const link = document.createElement("link");
      link.id = "gm-icons-link";
      link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/icon?family=Material+Icons";
      document.head.appendChild(link);
    }
  }, []);

  return (
    <>
      <style>{`
        .af-root { --navy:#3a405a; --blue:#aec5eb; --peach:#f2b79f; --green:#8cba80; --brown:#6d3d14; }
        .af-page { background: #ffffff; }
        .af-card { background:#ffffff; border:1px solid rgba(174,197,235,0.5); }
        .af-logo-mark { color: var(--navy); }
        .af-logo-text { color: var(--navy); }
        .af-logo-dot { color: var(--peach); }
        .af-heading { color: var(--navy); }
        .af-subtext { color: rgba(58,64,90,0.65); }

        .af-tabs { background: rgba(174,197,235,0.15); }
        .af-tab { color: rgba(58,64,90,0.6); transition: color .15s ease; }
        .af-tab.active { color: #dae9f5e6 }
        .af-tab-pill {  box-shadow: 0 1px 2px rgba(58,64,90,0.15); }

        .af-label { color: var(--navy); }
        .af-icon { color: rgba(58,64,90,0.45); }
        .af-input-wrap { background:#ffffff; border:1.5px solid var(--blue); transition: border-color .15s ease, box-shadow .15s ease; }
        .af-input-wrap.focused { border-color: var(--green); box-shadow: 0 0 0 3px rgba(140,186,128,0.18); }
        .af-input-wrap.error { border-color: var(--brown); box-shadow: 0 0 0 3px rgba(109,61,20,0.10); }
        .af-input-wrap.valid { border-color: var(--green); }
        .af-input { color: var(--navy); }
        .af-input::placeholder { color: rgba(58,64,90,0.35); }
        .af-toggle-btn { color: rgba(58,64,90,0.5); transition: color .15s ease; }
        .af-toggle-btn:hover { color: var(--navy); }
        .af-error-text { color: var(--brown); }
        .af-valid-icon { color: var(--green); }

        .af-checkbox { accent-color: var(--green); }
        .af-link { color: var(--brown); transition: opacity .15s ease; }
        .af-link:hover { opacity: 0.75; }

        .af-submit { background: var(--navy); color: #ffffff; transition: background-color .15s ease, transform .1s ease; }
        .af-submit:hover:not(:disabled) { background: var(--brown); }
        .af-submit:active:not(:disabled) { transform: scale(0.99); }
        .af-submit:disabled { background: rgba(58,64,90,0.35); cursor: not-allowed; }

        .af-switch-text { color: rgba(58,64,90,0.7); }
        .af-switch-link { color: var(--navy); font-weight: 600; }
        .af-switch-link:hover { color: var(--brown); }

        .af-strength-bar { background: rgba(174,197,235,0.35); }
        .af-strength-fill { transition: width .2s ease, background-color .2s ease; }

        .af-banner { background: rgba(140,186,128,0.15); border: 1px solid rgba(140,186,128,0.4); color: var(--navy); }
        .af-error-banner { background: rgba(109,61,20,0.10); border: 1px solid rgba(109,61,20,0.3); color: var(--brown); }
            `}</style>

      <div className="af-root af-page min-h-screen flex items-center justify-center px-4 py-10 sm:py-14">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <span className="material-icons af-logo-mark text-3xl">
              storefront
            </span>
            <span className="af-logo-text text-xl font-bold tracking-tight">
              UrbanMart<span className="af-logo-dot">.</span>
            </span>
          </div>

          <div className="af-card rounded-2xl shadow-sm px-6 py-7 sm:px-8 sm:py-8">
            {/* Tab switch */}
            <div className="af-tabs relative  grid grid-cols-2 rounded-xl p-1 mb-7 overflow-hidden">
              <span
                className="af-tab-pill absolute top-1 bottom-1 left-1 w-[calc(50%-6px)] rounded-lg !bg-[#6d3d14] !text-[#3a405a] transition-transform duration-200 ease-out"
                style={{
                  transform:
                    mode === "signup"
                      ? "translateX(calc(100% + 4px))"
                      : "translateX(0)",
                }}
              />

              <button
                type="button"
                onClick={() => setMode("login")}
                className={`af-tab relative z-10 py-2 text-sm font-semibold rounded-lg ${
                  mode === "login" ? "active" : ""
                }`}
              >
                Log In
              </button>

              <button
                type="button"
                onClick={() => setMode("signup")}
                className={`af-tab relative z-10 py-2 text-sm font-semibold rounded-lg ${
                  mode === "signup" ? "active" : ""
                }`}
              >
                Sign Up
              </button>
            </div>

            {mode === "login" ? (
              <LoginPanel onSwitch={() => setMode("signup")} />
            ) : (
              <SignupPanel onSwitch={() => setMode("login")} />
            )}
          </div>
        </div>
      </div>
    </>
  );
}

/* ======================= Shared field ======================= */

function Field({
  id,
  label,
  icon,
  type = "text",
  value,
  onChange,
  onBlur,
  placeholder,
  error,
  touched,
  valid,
  rightSlot,
  inputMode,
  maxLength,
  autoComplete,
}) {
  const [focused, setFocused] = useState(false);
  const showError = touched && error;
  const showValid = touched && !error && valid;

  return (
    <div>
      <label htmlFor={id} className="af-label block text-sm font-medium mb-1.5">
        {label}
      </label>
      <div
        className={`af-input-wrap flex items-center gap-2 rounded-xl px-3.5 py-2.5 ${
          focused ? "focused" : ""
        } ${showError ? "error" : ""} ${showValid ? "valid" : ""}`}
      >
        <span className="material-icons af-icon text-[20px]">{icon}</span>
        <input
          id={id}
          type={type}
          value={value}
          onChange={onChange}
          onFocus={() => setFocused(true)}
          onBlur={(e) => {
            setFocused(false);
            onBlur && onBlur(e);
          }}
          placeholder={placeholder}
          inputMode={inputMode}
          maxLength={maxLength}
          autoComplete={autoComplete}
          className="af-input flex-1 min-w-0 bg-transparent text-sm outline-none py-0.5"
        />
        {showValid && !rightSlot && (
          <span className="material-icons af-valid-icon text-[18px]">
            check_circle
          </span>
        )}
        {rightSlot}
      </div>
      {showError && (
        <p className="af-error-text flex items-center gap-1 text-xs mt-1.5">
          <span className="material-icons text-[14px]">error_outline</span>
          {error}
        </p>
      )}
    </div>
  );
}

function PasswordToggle({ visible, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="af-toggle-btn shrink-0"
      aria-label={visible ? "Hide password" : "Show password"}
      tabIndex={-1}
    >
      <span className="material-icons text-[20px]">
        {visible ? "visibility_off" : "visibility"}
      </span>
    </button>
  );
}

/* ======================= Login ======================= */

function LoginPanel({ onSwitch }) {
  const router = useRouter();
  const [values, setValues] = useState({ email: "", password: "" });
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [apiError, setApiError] = useState(null);

  const [captcha, setCaptcha] = useState("");

  const errors = {
    email: !values.email
      ? "Email is required"
      : !EMAIL_RE.test(values.email)
        ? "Enter a valid email address"
        : "",
    password: !values.password ? "Password is required" : "",
  };
  const isValid = !errors.email && !errors.password;

  function update(field, val) {
    setValues((v) => ({ ...v, [field]: val }));
    if (apiError) setApiError(null);
  }
  function blur(field) {
    setTouched((t) => ({ ...t, [field]: true }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setApiError(null);
    setSubmitted(false);
    setTouched({ email: true, password: true });

    if (!isValid) return;

    if (!captcha) {
      setApiError({
        status: null,
        message: "Please verify that you are not a robot.",
      });
      return;
    }

    setSubmitting(true);
    const data = {
      email: values.email,
      password: values.password,
    };

    try {
      const res = await login(data);
      console.log("Login Response : ", res?.data?.user?.role);
      setSubmitted(true);
      if (res?.data?.user?.role === "user") {
        router.push("/");
      }
      if (res?.data?.user?.role === "admin") {
        router.push("/Admin");
      }
      if (res?.data?.user?.role === "super_admin") {
        router.push("/Admin");
      }
    } catch (error) {
      const status = error.response?.status;
      let message = "";

      if (status === 403) {
        message = "Email or Password was wrong";
      } else {
        message = error.response?.data?.message || error.response?.data?.error;
        if (!message) {
          if (status === 400)
            message =
              "Bad Request: Please check your email and password format.";
          else if (status === 401)
            message = "Unauthorized: Invalid email or password.";
          else if (status === 409)
            message = "Conflict: Account conflict detected.";
          else if (status === 429)
            message = "Too Many Requests: Please try again later.";
          else if (status === 500)
            message = "Server Error: Please try again later.";
          else message = "Something went wrong. Please try again.";
        }
      }

      setApiError({ status: status || null, message });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <h1 className="af-heading text-2xl font-bold mb-1">Welcome back</h1>
      <p className="af-subtext text-sm mb-6">
        Log in to continue to your account.
      </p>

      {submitted && (
        <div className="af-banner rounded-lg px-3.5 py-2.5 text-sm mb-5 flex items-center gap-2">
          <span className="material-icons text-[18px]">check_circle</span>
          Logged in successfully.
        </div>
      )}

      {apiError && (
        <div className="af-error-banner rounded-lg px-3.5 py-2.5 text-sm mb-5 flex items-start gap-2">
          <span className="material-icons text-[18px] shrink-0 mt-0.5">
            error_outline
          </span>
          <span>{apiError.message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Field
          id="login-email"
          label="Email"
          icon="mail_outline"
          type="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={(e) => update("email", e.target.value)}
          onBlur={() => blur("email")}
          error={errors.email}
          touched={touched.email}
          valid={!!values.email}
          autoComplete="email"
        />

        <Field
          id="login-password"
          label="Password"
          icon="lock_outline"
          type={showPassword ? "password" : "text"}
          placeholder="Enter your password"
          value={values.password}
          onChange={(e) => update("password", e.target.value)}
          onBlur={() => blur("password")}
          error={errors.password}
          touched={touched.password}
          valid={!!values.password}
          autoComplete="current-password"
          rightSlot={
            <PasswordToggle
              visible={showPassword}
              onToggle={() => setShowPassword((s) => !s)}
            />
          }
        />
        <ReCAPTCHA
          sitekey="6LdPi6MtAAAAAFogUbz0q2FJBIBtoXWZ-AQwUk-5"
          onChange={(value) => setCaptcha(value)}
        />

        <div className="flex items-center justify-between pt-0.5">
          <label className="flex items-center gap-2 text-sm af-subtext cursor-pointer select-none">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="af-checkbox w-4 h-4 rounded"
            />
            Remember me
          </label>
          <Link href="/ForgotPassword" className="af-link text-sm font-medium">
            Forgot password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="af-submit w-full rounded-xl py-3 text-sm font-semibold mt-2"
        >
          {submitting ? "Logging in…" : "Log In"}
        </button>
      </form>

      <p className="af-switch-text text-sm text-center mt-6">
        Don't have an account?{" "}
        <button type="button" onClick={onSwitch} className="af-switch-link">
          Sign up
        </button>
      </p>
    </div>
  );
}

/* ======================= Signup ======================= */

function SignupPanel({ onSwitch }) {
  const [values, setValues] = useState({
    fullName: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
  });
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [captcha, setCaptcha] = useState("");
  const [apiError, setApiError] = useState(null);

  const passwordStrong =
    values.password.length >= 8 &&
    /[A-Za-z]/.test(values.password) &&
    /[0-9]/.test(values.password);

  const errors = {
    fullName: !values.fullName
      ? "Full name is required"
      : !NAME_RE.test(values.fullName.trim())
        ? "Enter a valid name (letters only, min 2 characters)"
        : "",
    email: !values.email
      ? "Email is required"
      : !EMAIL_RE.test(values.email)
        ? "Enter a valid email address"
        : "",
    mobile: !values.mobile
      ? "Mobile number is required"
      : !MOBILE_RE.test(values.mobile)
        ? "Enter a valid 10-digit mobile number"
        : "",
    password: !values.password
      ? "Password is required"
      : !passwordStrong
        ? "Min 8 characters, with at least one letter and one number"
        : "",
    confirmPassword: !values.confirmPassword
      ? "Please confirm your password"
      : values.confirmPassword !== values.password
        ? "Passwords do not match"
        : "",
  };
  const isValid = Object.values(errors).every((e) => !e);

  function update(field, val) {
    setValues((v) => ({ ...v, [field]: val }));
    if (apiError) setApiError(null);
  }
  function blur(field) {
    setTouched((t) => ({ ...t, [field]: true }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setApiError(null);
    setSubmitted(false);
    setTouched({
      fullName: true,
      email: true,
      mobile: true,
      password: true,
      confirmPassword: true,
    });

    if (!isValid) return;

    if (!captcha) {
      setApiError({
        status: null,
        message: "Please verify that you are not a robot.",
      });
      return;
    }

    setSubmitting(true);
    const data = {
      user: values.fullName,
      email: values.email,
      mobile: values.mobile,
      password: values.password,
      confirmPassword: values.confirmPassword,
    };

    try {
      const res = await signup(data);
      console.log("Signup Response : ", res);
      console.log("email : ", res?.data?.user?.email);
      console.log("token : ", res?.data?.user?.token);
      console.log("role : ", res?.data?.user?.role);
      console.log("Id : ", res?.data?.user?._id);

      setSubmitted(true);
    } catch (error) {
      const status = error.response?.status;
      let message = "";

      if (status === 403) {
        message = "User dont exists (Email or Password was wrong)";
      } else {
        message = error.response?.data?.message || error.response?.data?.error;
        if (!message) {
          if (status === 400)
            message = "Bad Request: Please check your input fields.";
          else if (status === 401) message = "Unauthorized access.";
          else if (status === 409)
            message = "Conflict: User or mobile number already exists.";
          else if (status === 429)
            message = "Too Many Requests: Please try again later.";
          else if (status === 500)
            message = "Server Error: Please try again later.";
          else message = "Something went wrong. Please try again.";
        }
      }

      // console.log(error);

      setApiError({ status: status || null, message });
    } finally {
      setSubmitting(false);
    }
  }

  const strengthPct = !values.password
    ? 0
    : passwordStrong
      ? 100
      : values.password.length >= 4
        ? 55
        : 25;
  const strengthColor =
    strengthPct >= 100
      ? "var(--green)"
      : strengthPct >= 55
        ? "var(--peach)"
        : "var(--brown)";

  return (
    <div>
      <h1 className="af-heading text-2xl font-bold mb-1">
        Create your account
      </h1>
      <p className="af-subtext text-sm mb-6">
        Sign up to start shopping with us.
      </p>

      {submitted && (
        <div className="af-banner rounded-lg px-3.5 py-2.5 text-sm mb-5 flex items-center gap-2">
          <span className="material-icons text-[18px]">check_circle</span>
          Account created successfully.
        </div>
      )}

      {apiError && (
        <div className="af-error-banner rounded-lg px-3.5 py-2.5 text-sm mb-5 flex items-start gap-2">
          <span className="material-icons text-[18px] shrink-0 mt-0.5">
            error_outline
          </span>
          <span>{apiError.message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Field
          id="signup-name"
          label="Full Name"
          icon="person_outline"
          placeholder="Jordan Smith"
          value={values.fullName}
          onChange={(e) => update("fullName", e.target.value)}
          onBlur={() => blur("fullName")}
          error={errors.fullName}
          touched={touched.fullName}
          valid={!!values.fullName}
          autoComplete="name"
        />

        <Field
          id="signup-email"
          label="Email"
          icon="mail_outline"
          type="email"
          placeholder="you@example.com"
          value={values.email}
          onChange={(e) => update("email", e.target.value)}
          onBlur={() => blur("email")}
          error={errors.email}
          touched={touched.email}
          valid={!!values.email}
          autoComplete="email"
        />

        <Field
          id="signup-mobile"
          label="Mobile Number"
          icon="call"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          placeholder="10-digit mobile number"
          value={values.mobile}
          onChange={(e) =>
            update("mobile", e.target.value.replace(/[^0-9]/g, ""))
          }
          onBlur={() => blur("mobile")}
          error={errors.mobile}
          touched={touched.mobile}
          valid={!!values.mobile}
          autoComplete="tel"
        />

        <div>
          <Field
            id="signup-password"
            label="Password"
            icon="lock_outline"
            type={showPassword ? "text" : "password"}
            placeholder="Create a password"
            value={values.password}
            onChange={(e) => update("password", e.target.value)}
            onBlur={() => blur("password")}
            error={errors.password}
            touched={touched.password}
            valid={passwordStrong}
            autoComplete="new-password"
            rightSlot={
              <PasswordToggle
                visible={showPassword}
                onToggle={() => setShowPassword((s) => !s)}
              />
            }
          />
          {values.password && (
            <div className="af-strength-bar w-full h-1 rounded-full mt-2 overflow-hidden">
              <div
                className="af-strength-fill h-full rounded-full"
                style={{
                  width: `${strengthPct}%`,
                  backgroundColor: strengthColor,
                }}
              />
            </div>
          )}
        </div>

        <Field
          id="signup-confirm-password"
          label="Confirm Password"
          icon="lock_outline"
          type={showConfirm ? "text" : "password"}
          placeholder="Re-enter your password"
          value={values.confirmPassword}
          onChange={(e) => update("confirmPassword", e.target.value)}
          onBlur={() => blur("confirmPassword")}
          error={errors.confirmPassword}
          touched={touched.confirmPassword}
          valid={
            !!values.confirmPassword &&
            values.confirmPassword === values.password
          }
          autoComplete="new-password"
          rightSlot={
            <PasswordToggle
              visible={showConfirm}
              onToggle={() => setShowConfirm((s) => !s)}
            />
          }
        />

        <ReCAPTCHA
          sitekey="6LdPi6MtAAAAAFogUbz0q2FJBIBtoXWZ-AQwUk-5"
          onChange={(value) => setCaptcha(value)}
        />

        <button
          type="submit"
          disabled={submitting}
          className="af-submit w-full rounded-xl py-3 text-sm font-semibold mt-2"
        >
          {submitting ? "Creating account…" : "Sign Up"}
        </button>
      </form>

      <p className="af-switch-text text-sm text-center mt-6">
        Already have an account?{" "}
        <button type="button" onClick={onSwitch} className="af-switch-link">
          Log in
        </button>
      </p>
    </div>
  );
}
