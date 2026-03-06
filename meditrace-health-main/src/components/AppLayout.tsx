import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Users, UserCog, CalendarDays, FileText,
  Pill, Package, BarChart3, Settings, LogOut,
  Menu, Activity, ListOrdered, Monitor, Cog, PanelLeftClose, PanelLeft
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface NavItem {
  path: string;
  label: string;
  icon: any;
  permission?: string;
}

const navItems: NavItem[] = [
  { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { path: "/pacientes", label: "Pacientes", icon: Users, permission: "pacientes.view" },
  { path: "/profissionais", label: "Profissionais", icon: UserCog, permission: "profissionais.view" },
  { path: "/agenda", label: "Agenda", icon: CalendarDays, permission: "agenda.view" },
  { path: "/fila", label: "Fila de Atendimento", icon: ListOrdered, permission: "atendimento.iniciar" },
  { path: "/triagem", label: "Triagem", icon: Activity, permission: "atendimento.iniciar" },
  { path: "/prontuario", label: "Prontuário", icon: FileText, permission: "prontuario.view" },
  { path: "/medicamentos", label: "Medicamentos", icon: Pill, permission: "medicamentos.view" },
  { path: "/kardex", label: "Kardex", icon: Package, permission: "kardex.view" },
  { path: "/relatorios", label: "Relatórios", icon: BarChart3, permission: "relatorios.view" },
  { path: "/usuarios", label: "Usuários", icon: Settings, permission: "usuarios.view" },
  { path: "/painel", label: "Painel de Chamada", icon: Monitor },
  { path: "/configuracoes", label: "Configurações", icon: Cog, permission: "configuracoes.manage" },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { user, role, permissions, signOut } = useAuth();

  const filteredNav = navItems.filter((item) => {
    if (!item.permission) return true;
    if (role === "admin") return true;
    return permissions.includes(item.permission);
  });

  const handleLogout = async () => {
    await signOut();
    navigate("/");
  };

  const sidebarWidth = collapsed ? "w-16" : "w-64";

  const NavItemLink = ({ item }: { item: NavItem }) => {
    const active = location.pathname === item.path;
    const linkContent = (
      <Link
        to={item.path}
        onClick={() => setMobileOpen(false)}
        className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
          collapsed ? "justify-center px-0" : ""
        } ${
          active
            ? "bg-sidebar-accent text-sidebar-primary"
            : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
        }`}
      >
        <item.icon className="h-[18px] w-[18px] shrink-0" />
        {!collapsed && item.label}
      </Link>
    );

    if (collapsed) {
      return (
        <Tooltip delayDuration={0}>
          <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
          <TooltipContent side="right" className="text-xs">{item.label}</TooltipContent>
        </Tooltip>
      );
    }
    return linkContent;
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {mobileOpen && (
        <div className="fixed inset-0 z-30 bg-foreground/30 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 ${sidebarWidth} transform bg-sidebar transition-all duration-200 lg:relative lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className={`flex items-center border-b border-sidebar-border ${collapsed ? "justify-center px-2 py-4" : "gap-3 px-6 py-5"}`}>
            <div className={`flex items-center justify-center rounded-lg bg-sidebar-primary ${collapsed ? "h-8 w-8" : "h-9 w-9"}`}>
              <Activity className={`text-sidebar-primary-foreground ${collapsed ? "h-4 w-4" : "h-5 w-5"}`} />
            </div>
            {!collapsed && (
              <div>
                <h1 className="text-base font-bold text-sidebar-foreground font-heading tracking-tight">MEDTRACE</h1>
                <p className="text-[10px] text-sidebar-muted tracking-widest uppercase">Smart Healthcare</p>
              </div>
            )}
          </div>

          {/* Nav */}
          <nav className={`flex-1 overflow-y-auto py-4 space-y-1 ${collapsed ? "px-2" : "px-3"}`}>
            {filteredNav.map((item) => (
              <NavItemLink key={item.path} item={item} />
            ))}
          </nav>

          {/* Footer */}
          <div className={`border-t border-sidebar-border py-3 ${collapsed ? "px-2" : "px-3"}`}>
            {!collapsed && user && (
              <p className="px-3 py-1 text-xs text-sidebar-muted truncate">{user.email}</p>
            )}
            {!collapsed && role && (
              <p className="px-3 py-0.5 text-[10px] text-sidebar-muted capitalize">{role}</p>
            )}
            {collapsed ? (
              <Tooltip delayDuration={0}>
                <TooltipTrigger asChild>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center justify-center rounded-lg py-2.5 text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors"
                  >
                    <LogOut className="h-[18px] w-[18px]" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right" className="text-xs">Sair</TooltipContent>
              </Tooltip>
            ) : (
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors"
              >
                <LogOut className="h-[18px] w-[18px]" />
                Sair
              </button>
            )}
          </div>
        </div>
      </aside>

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:px-6">
          <button onClick={() => setMobileOpen(true)} className="lg:hidden text-muted-foreground hover:text-foreground">
            <Menu className="h-5 w-5" />
          </button>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex text-muted-foreground hover:text-foreground transition-colors"
            title={collapsed ? "Expandir menu" : "Recolher menu"}
          >
            {collapsed ? <PanelLeft className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
          </button>
          <div className="flex-1" />
          <div className="flex items-center gap-2">
            {role && (
              <span className="text-xs text-muted-foreground capitalize bg-muted px-2 py-1 rounded-md">{role}</span>
            )}
            <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-semibold">
              {user?.email?.substring(0, 2).toUpperCase() || "U"}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
