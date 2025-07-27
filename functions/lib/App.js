"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importStar(require("react"));
const react_router_dom_1 = require("react-router-dom");
const react_hot_toast_1 = require("react-hot-toast");
// Presupunem că aceste contexte există, conform pașilor anteriori
const AuthContext_1 = require("./contexts/AuthContext");
const AppContext_1 = require("./contexts/AppContext");
// Pictograme
const lucide_react_1 = require("lucide-react");
// Încărcare "lazy" a vizualizărilor principale pentru performanță
const Studio = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('./components/views/Studio'))).then(m => ({ default: m.Studio })));
const EditorView = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('./components/views/EditorView'))).then(m => ({ default: m.EditorView })));
const ProjectDetailView = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('./components/views/ProjectDetailView'))).then(m => ({ default: m.ProjectDetailView })));
const SettingsView = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('./components/views/SettingsView'))).then(m => ({ default: m.SettingsView })));
const PricingPageView = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('./components/views/PricingPageView'))).then(m => ({ default: m.PricingPageView })));
const TemplateDetailView = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('./components/views/TemplateDetailView'))).then(m => ({ default: m.TemplateDetailView })));
const ShowcaseView = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('./components/views/ShowcaseView'))).then(m => ({ default: m.ShowcaseView })));
const TaxonomiesManagerView = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('./components/views/TaxonomiesManagerView'))).then(m => ({ default: m.TaxonomiesManagerView })));
const WelcomeView = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('./components/views/WelcomeView'))).then(m => ({ default: m.WelcomeView })));
const UpgradeToPremiumView = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('./components/views/UpgradeToPremiumView'))).then(m => ({ default: m.UpgradeToPremiumView })));
const LoginView = react_1.default.lazy(() => Promise.resolve().then(() => __importStar(require('./components/views/LoginView')))); // Presupunem că acest fișier va fi creat
// --- Componente de UI ---
const FullPageSpinner = () => (<div className="flex h-screen w-screen items-center justify-center bg-stone-50 dark:bg-stone-900">
    <lucide_react_1.Loader2 className="h-12 w-12 animate-spin text-purple-600"/>
  </div>);
const ViewSpinner = () => (<div className="flex h-full w-full items-center justify-center p-12">
        <lucide_react_1.Loader2 className="h-8 w-8 animate-spin text-purple-500"/>
    </div>);
// --- Componente de Layout ---
function Sidebar() {
    const { activeWorkspace } = (0, AppContext_1.useAppState)();
    const { logout } = (0, AuthContext_1.useAuth)();
    const [isCollapsed, setIsCollapsed] = (0, react_1.useState)(false);
    const navItems = [
        { to: "/studio", icon: lucide_react_1.LayoutDashboard, label: "Studio" },
        { to: "/editor", icon: lucide_react_1.Zap, label: "Editor" },
        { to: "/showcase", icon: lucide_react_1.LayoutGrid, label: "Showcase" },
        { to: "/taxonomies/categories", icon: lucide_react_1.Library, label: "Categories" },
        { to: "/taxonomies/tags", icon: lucide_react_1.Tags, label: "Tags" },
        { to: "/taxonomies/visual-styles", icon: lucide_react_1.Palette, label: "Visual Styles" },
        { to: "/pricing", icon: lucide_react_1.Crown, label: "Plans & Upgrade" },
        { to: "/settings", icon: lucide_react_1.Settings, label: "Settings" }
    ];
    return (<aside className={`flex flex-col bg-stone-800 text-stone-200 shadow-lg transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-64'}`}>
            <div className="flex h-16 items-center justify-center border-b border-stone-700 p-4">
                <lucide_react_1.Sparkles className="h-8 w-8 text-purple-400"/>
                {!isCollapsed && <span className="ml-2 text-xl font-bold">Sparky</span>}
            </div>

            {/* Selector de Workspace (placeholder) */}
            {!isCollapsed && activeWorkspace && (<div className="border-b border-stone-700 p-4">
                    <div className="truncate rounded-md bg-stone-700 p-2 text-center">
                        <lucide_react_1.Briefcase className="mr-2 inline h-4 w-4"/>
                        {activeWorkspace.name}
                    </div>
                </div>)}

            <nav className="flex-grow space-y-2 p-4">
                {navItems.map(item => (<react_router_dom_1.NavLink key={item.to} to={item.to} title={item.label} className={({ isActive }) => `flex items-center rounded-md p-3 transition-colors ${isCollapsed ? 'justify-center' : ''} ${isActive ? 'bg-purple-600 text-white' : 'hover:bg-stone-700'}`}>
                        <item.icon className="h-5 w-5"/>
                        {!isCollapsed && <span className="ml-4">{item.label}</span>}
                    </react_router_dom_1.NavLink>))}
            </nav>

            <div className="border-t border-stone-700 p-4">
                <button onClick={() => logout()} title="Logout" className={`flex w-full items-center rounded-md p-3 text-red-400 transition-colors hover:bg-red-500/20 ${isCollapsed ? 'justify-center' : ''}`}>
                    <lucide_react_1.LogOut className="h-5 w-5"/>
                    {!isCollapsed && <span className="ml-4">Logout</span>}
                </button>
                <button onClick={() => setIsCollapsed(!isCollapsed)} title={isCollapsed ? 'Expand' : 'Collapse'} className={`mt-2 flex w-full items-center rounded-md p-3 transition-colors hover:bg-stone-700 ${isCollapsed ? 'justify-center' : ''}`}>
                    {isCollapsed ? <lucide_react_1.Menu className="h-5 w-5"/> : <lucide_react_1.X className="h-5 w-5"/>}
                </button>
            </div>
        </aside>);
}
function AuthenticatedAppLayout() {
    return (<div className="flex h-screen bg-stone-100 dark:bg-stone-900">
            <Sidebar />
            <main className="flex-1 overflow-y-auto">
                <react_1.Suspense fallback={<ViewSpinner />}>
                    <react_router_dom_1.Outlet />
                </react_1.Suspense>
            </main>
        </div>);
}
// --- Router-ul Principal al Aplicației ---
function AppRouter() {
    const { currentUser, loading } = (0, AuthContext_1.useAuth)();
    if (loading) {
        return <FullPageSpinner />;
    }
    return (<react_router_dom_1.Routes>
      {currentUser ? (<react_router_dom_1.Route path="/*" element={<AuthenticatedAppLayout />}>
          <react_router_dom_1.Route index element={<react_router_dom_1.Navigate to="/studio" replace/>}/>
          <react_router_dom_1.Route path="studio" element={<Studio />}/>
          <react_router_dom_1.Route path="editor" element={<EditorView />}/>
          <react_router_dom_1.Route path="project/:projectId" element={<ProjectDetailView />}/>
          <react_router_dom_1.Route path="showcase" element={<ShowcaseView />}/>
          <react_router_dom_1.Route path="template/:templateId" element={<TemplateDetailView />}/>
          <react_router_dom_1.Route path="taxonomies/:taxonomyType" element={<TaxonomiesManagerView />}/>
          <react_router_dom_1.Route path="settings" element={<SettingsView />}/>
          <react_router_dom_1.Route path="pricing" element={<PricingPageView />}/>
          <react_router_dom_1.Route path="upgrade" element={<UpgradeToPremiumView />}/>
          <react_router_dom_1.Route path="*" element={<react_router_dom_1.Navigate to="/studio" replace/>}/>
        </react_router_dom_1.Route>) : (<>
          <react_router_dom_1.Route path="/welcome" element={<react_1.Suspense fallback={<FullPageSpinner />}><WelcomeView /></react_1.Suspense>}/>
          <react_router_dom_1.Route path="/login" element={<react_1.Suspense fallback={<FullPageSpinner />}><LoginView /></react_1.Suspense>}/>
          <react_router_dom_1.Route path="*" element={<react_router_dom_1.Navigate to="/welcome" replace/>}/>
        </>)}
    </react_router_dom_1.Routes>);
}
// --- Componenta Rădăcină ---
function App() {
    return (<react_router_dom_1.BrowserRouter>
      <AuthContext_1.AuthProvider>
        <AppContext_1.AppStateProvider>
          <AppRouter />
          <react_hot_toast_1.Toaster position="bottom-right" toastOptions={{
            className: 'dark:bg-stone-700 dark:text-white',
        }}/>
        </AppContext_1.AppStateProvider>
      </AuthContext_1.AuthProvider>
    </react_router_dom_1.BrowserRouter>);
}
exports.default = App;
//# sourceMappingURL=App.js.map