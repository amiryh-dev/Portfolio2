import React, { Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import { PortfolioProvider } from "./context/PortfolioContext";
import { AuthProvider } from "./context/AuthContext";
import "./styles.css";
// Secondary pages are loaded on demand; the shared shell stays mounted while routing.
const loadPage = {
  about: () => import("./pages/About"),
  projects: () => import("./pages/Projects"),
  education: () => import("./pages/Education"),
  services: () => import("./pages/Services"),
  contact: () => import("./pages/Contact"),
  signin: () => import("./pages/SignIn"),
  signup: () => import("./pages/SignUp"),
  dashboard: () => import("./pages/admin/Dashboard"),
};
// Start downloading the page being opened right away, in parallel with the
// portfolio data, instead of waiting for the data first (faster first paint).
loadPage[window.location.pathname.split("/")[1]]?.();

const About = lazy(loadPage.about);
const Projects = lazy(loadPage.projects);
const ProjectDetail = lazy(() =>
  loadPage.projects().then((module) => ({
    default: module.ProjectDetail,
  })),
);
const Education = lazy(loadPage.education);
const Services = lazy(loadPage.services);
const Contact = lazy(loadPage.contact);
const NotFound = lazy(() => import("./pages/NotFound"));
const SignIn = lazy(loadPage.signin);
const SignUp = lazy(loadPage.signup);
const Dashboard = lazy(loadPage.dashboard);
function Page({ children }) {
  return (
    <Suspense
      fallback={
        <p role="status" className="py-16 text-muted">
          Loading page…
        </p>
      }
    >
      {children}
    </Suspense>
  );
}
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <PortfolioProvider>
      <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Sign-in, sign-up and the dashboard use their own full-width layout. */}
          <Route
            path="signin"
            element={
              <Page>
                <SignIn />
              </Page>
            }
          />
          <Route
            path="signup"
            element={
              <Page>
                <SignUp />
              </Page>
            }
          />
          <Route
            path="dashboard"
            element={
              <Page>
                <Dashboard />
              </Page>
            }
          />
          <Route path="admin" element={<Navigate to="/dashboard" replace />} />
          <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route
            path="about"
            element={
              <Page>
                <About />
              </Page>
            }
          />
          <Route
            path="projects"
            element={
              <Page>
                <Projects />
              </Page>
            }
          />
          <Route
            path="projects/:slug"
            element={
              <Page>
                <ProjectDetail />
              </Page>
            }
          />
          <Route
            path="education"
            element={
              <Page>
                <Education />
              </Page>
            }
          />
          <Route
            path="services"
            element={
              <Page>
                <Services />
              </Page>
            }
          />
          <Route
            path="contact"
            element={
              <Page>
                <Contact />
              </Page>
            }
          />
          <Route
            path="*"
            element={
              <Page>
                <NotFound />
              </Page>
            }
          />
          </Route>
        </Routes>
      </BrowserRouter>
      </AuthProvider>
    </PortfolioProvider>
  </React.StrictMode>,
);
