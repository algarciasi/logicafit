import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ScrollToTop from "./components/ScrollToTop";
import ProtectedRoute from "./components/ProtectedRoute";
import ProtectedAdminRoute from "./components/ProtectedAdminRoute";
import RouteLoader from "./components/RouteLoader";
import { isAdminEmail } from "./lib/adminConfig";

// Home y Login se cargan siempre: son la puerta de entrada (web y app).
import Home from "./pages/Home";
import Login from "./pages/Login";

/*
  El resto se descarga solo cuando se visita. Antes todo iba en un único
  archivo: quien entraba a la Home se bajaba también el panel de admin,
  recharts, jsPDF… Ahora cada página es su propio trozo.
*/
const Planes = lazy(() => import("./pages/Planes"));
const Demo = lazy(() => import("./pages/Demo"));
const Calculadoras = lazy(() => import("./pages/Calculadoras"));
const Calculadora = lazy(() => import("./pages/Calculadora"));
const CalculadoraRunning = lazy(() => import("./pages/CalculadoraRunning"));
const Blog = lazy(() => import("./pages/Blog"));
const CasosReales = lazy(() => import("./pages/CasosReales"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const StravaCallback = lazy(() => import("./pages/StravaCallback"));
const AdminClients = lazy(() => import("./pages/admin/AdminClients"));
const AdminClientDetail = lazy(() => import("./pages/admin/AdminClientDetail"));
const About = lazy(() => import("./components/About"));
const Aprende = lazy(() => import("./pages/Aprende"));
const Article = lazy(() => import("./pages/Article"));
const PoliticaPrivacidad = lazy(() => import("./pages/PoliticaPrivacidad"));
const EliminarCuenta = lazy(() => import("./pages/EliminarCuenta"));
const NotFound = lazy(() => import("./pages/NotFound"));
const PlanGratis = lazy(() => import("./pages/PlanGratis"));

// Detecta la app nativa (Android/iOS). isNativePlatform() es la
// comprobación fiable: window.Capacitor puede existir también en la web
// si algún módulo carga @capacitor/core.
const isNativeApp = () =>
  typeof window !== "undefined" &&
  Boolean(window.Capacitor?.isNativePlatform?.());

// En app nativa, redirige rutas no disponibles al inicio
function NativeOnly({ children }) {
  if (isNativeApp()) return <Navigate to="/" replace />;
  return children;
}

// Ruta raíz inteligente
function RootRoute() {
  const { user, loading } = useAuth();
  if (loading) return isNativeApp() ? <RouteLoader /> : <Home />;
  if (isNativeApp()) {
    if (!user) return <Navigate to="/login" replace />;
    if (isAdminEmail(user.email))
      return <Navigate to="/admin/clientes" replace />;
    return <Navigate to="/dashboard" replace />;
  }
  return <Home />;
}

// Rutas que no existen: en la app vuelven al inicio; en la web, página 404
function CatchAll() {
  if (isNativeApp()) return <Navigate to="/" replace />;
  return <NotFound />;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="min-h-screen bg-white">
          <Navbar />
          <Suspense fallback={<RouteLoader />}>
            <Routes>
              <Route path="/" element={<RootRoute />} />

              {/* Solo disponibles en web */}
              <Route
                path="/planes"
                element={
                  <NativeOnly>
                    <Planes />
                  </NativeOnly>
                }
              />
              <Route
                path="/demo"
                element={
                  <NativeOnly>
                    <Demo />
                  </NativeOnly>
                }
              />
              <Route
                path="/blog"
                element={
                  <NativeOnly>
                    <Blog />
                  </NativeOnly>
                }
              />
              <Route
                path="/plan-gratis"
                element={
                  <NativeOnly>
                    <PlanGratis />
                  </NativeOnly>
                }
              />
              <Route
                path="/casos-reales"
                element={
                  <NativeOnly>
                    <CasosReales />
                  </NativeOnly>
                }
              />

              {/* Disponibles en web y en app */}
              <Route path="/conoceme" element={<About />} />
              <Route path="/calculadoras" element={<Calculadoras />} />
              <Route path="/calculadora" element={<Calculadora />} />
              <Route
                path="/calculadora-running"
                element={<CalculadoraRunning />}
              />
              <Route path="/aprende" element={<Aprende />} />
              <Route path="/aprende/:slug" element={<Article />} />
              <Route path="/login" element={<Login />} />
              <Route
                path="/politica-privacidad"
                element={<PoliticaPrivacidad />}
              />
              <Route path="/eliminar-cuenta" element={<EliminarCuenta />} />

              {/* Rutas protegidas */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/strava/callback"
                element={
                  <ProtectedRoute>
                    <StravaCallback />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/clientes"
                element={
                  <ProtectedAdminRoute>
                    <AdminClients />
                  </ProtectedAdminRoute>
                }
              />
              <Route
                path="/admin/clientes/:id"
                element={
                  <ProtectedAdminRoute>
                    <AdminClientDetail />
                  </ProtectedAdminRoute>
                }
              />

              {/* Cualquier otra dirección */}
              <Route path="*" element={<CatchAll />} />
            </Routes>
          </Suspense>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
