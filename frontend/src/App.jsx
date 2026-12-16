import { Component } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ToastProvider } from "./context/ToastContext";
import { useAuth } from "./context/useAuth";
import { Navbar } from "./components/Navbar";
import {
  LoginPage,
  RegisterPage,
  ResourcesPage,
  ResourceDetailPage,
} from "./pages/PublicPages";
import {
  MyBookingsPage,
  ResourceFormPage,
  NotFoundPage,
} from "./pages/PrivatePages";
import "./styles/tokens.css";
import "./styles/base.css";

function Protected({ children }) {
  const { user } = useAuth(),
    location = useLocation();
  return user ? (
    children
  ) : (
    <Navigate to="/login" state={{ from: location.pathname }} replace />
  );
}
class ErrorBoundary extends Component {
  constructor(p) {
    super(p);
    this.state = { error: false };
  }
  static getDerivedStateFromError() {
    return { error: true };
  }
  render() {
    return this.state.error ? (
      <main className="not-found">
        <h1>Что-то пошло не так</h1>
        <p>Обновите страницу или вернитесь в каталог.</p>
        <button
          className="button button--primary"
          onClick={() => location.reload()}
        >
          Обновить
        </button>
      </main>
    ) : (
      this.props.children
    );
  }
}
function AppLayout() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<ResourcesPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/resources/:id" element={<ResourceDetailPage />} />
        <Route
          path="/bookings"
          element={
            <Protected>
              <MyBookingsPage />
            </Protected>
          }
        />
        <Route
          path="/resources/new"
          element={
            <Protected>
              <ResourceFormPage />
            </Protected>
          }
        />
        <Route
          path="/resources/:id/edit"
          element={
            <Protected>
              <ResourceFormPage />
            </Protected>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <ToastProvider>
            <AppLayout />
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}
