import { lazy, Suspense } from "react";
import { Route, Routes, useLocation } from "react-router";
import { SiteLayout } from "@/components/Layout";
import { pageByPath, type Lang } from "@/content/site";
import Home from "@/pages/Home";
import { CheckPage, NotFoundPage, RootRedirect, SearchPage, UnsubscribePage } from "@/pages/Tools";

const StaticPage = lazy(() => import("@/pages/StaticPage"));
const Login = lazy(() => import("@/pages/Login"));
const Admin = lazy(() => import("@/pages/Admin"));
const collection = (name: "ArticlePage" | "DashboardPage" | "EventsPage" | "GalleryPage" | "NewsPage" | "ProgrammeDetailPage" | "ProgrammesPage" | "ResearchPage" | "ResourceDetailPage" | "ResourcesPage") =>
  lazy(() => import("@/pages/Collections").then((module) => ({ default: module[name] })));
const ProgrammesPage = collection("ProgrammesPage");
const ProgrammeDetailPage = collection("ProgrammeDetailPage");
const NewsPage = collection("NewsPage");
const ArticlePage = collection("ArticlePage");
const ResourcesPage = collection("ResourcesPage");
const ResourceDetailPage = collection("ResourceDetailPage");
const ResearchPage = collection("ResearchPage");
const DashboardPage = collection("DashboardPage");
const EventsPage = collection("EventsPage");
const GalleryPage = collection("GalleryPage");

function StaticResolver({ lang }: { lang: Lang }) {
  const location = useLocation();
  const path = location.pathname.replace(new RegExp(`^/${lang}/?`), "").replace(/\/$/, "");
  const definition = pageByPath(lang, path);
  return definition ? <StaticPage definition={definition} /> : <NotFoundPage />;
}

function LocaleRoutes({ lang }: { lang: Lang }) {
  return <Route path={`/${lang}`} element={<SiteLayout />}>
    <Route index element={<Home />} />
    <Route path="check" element={<CheckPage />} />
    <Route path="search" element={<SearchPage />} />
    <Route path="programmes" element={<ProgrammesPage />} />
    <Route path="programmes/:slug" element={<ProgrammeDetailPage />} />
    <Route path={lang === "en" ? "news" : "actualites"} element={<NewsPage />} />
    <Route path={lang === "en" ? "news/:slug" : "actualites/:slug"} element={<ArticlePage />} />
    <Route path={lang === "en" ? "resources" : "ressources"} element={<ResourcesPage />} />
    <Route path={lang === "en" ? "resources/:slug" : "ressources/:slug"} element={<ResourceDetailPage />} />
    <Route path={lang === "en" ? "research" : "recherche"} element={<ResearchPage />} />
    <Route path={lang === "en" ? "dashboard" : "tableau-de-bord"} element={<DashboardPage />} />
    <Route path={lang === "en" ? "events" : "evenements"} element={<EventsPage />} />
    <Route path={lang === "en" ? "gallery" : "galerie"} element={<GalleryPage />} />
    <Route path="*" element={<StaticResolver lang={lang} />} />
  </Route>;
}

export default function App() {
  return <Suspense fallback={<div className="route-loading" role="status">Loading…</div>}><Routes>
    <Route path="/" element={<RootRedirect />} />
    {LocaleRoutes({ lang: "en" })}
    {LocaleRoutes({ lang: "fr" })}
    <Route path="/login" element={<Login />} />
    <Route path="/admin/*" element={<Admin />} />
    <Route path="/unsubscribe" element={<UnsubscribePage />} />
    <Route path="*" element={<NotFoundPage />} />
  </Routes></Suspense>;
}
