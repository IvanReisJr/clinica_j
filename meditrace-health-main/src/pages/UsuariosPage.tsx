import { useState } from "react";
import { Shield, UserPlus, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

/**
 * UsuariosPage — Gestão de usuários
 *
 * A criação e gerenciamento de usuários Django é feita via Django Admin
 * (/admin/) por ser uma operação administrativa de baixa frequência.
 *
 * As permissões de perfil são salvas localmente (localStorage) para o MVP.
 * Uma implementação futura pode ter um endpoint `/api/users/` com DRF.
 */

const roleLabels: Record<string, string> = {
  admin: "Administrador", recepcao: "Recepção", profissional: "Profissional",
  enfermagem: "Enfermagem", farmacia: "Farmácia", financeiro: "Financeiro", painel: "Painel",
};

const roleColor: Record<string, string> = {
  admin: "bg-primary/10 text-primary", recepcao: "bg-accent/10 text-accent",
  profissional: "bg-info/10 text-info", enfermagem: "bg-warning/10 text-warning",
  farmacia: "bg-secondary text-secondary-foreground", financeiro: "bg-muted text-muted-foreground",
  painel: "bg-primary/20 text-primary",
};

const allPermissions = [
  { key: "agenda.view", label: "Visualizar Agenda" }, { key: "agenda.manage", label: "Gerenciar Agenda" },
  { key: "pacientes.view", label: "Visualizar Pacientes" }, { key: "pacientes.manage", label: "Gerenciar Pacientes" },
  { key: "prontuario.view", label: "Visualizar Prontuário" }, { key: "prontuario.manage", label: "Registrar Prontuário" },
  { key: "prescricao.view", label: "Visualizar Prescrições" }, { key: "prescricao.manage", label: "Criar Prescrições" },
  { key: "medicamentos.view", label: "Visualizar Medicamentos" }, { key: "medicamentos.manage", label: "Gerenciar Medicamentos" },
  { key: "kardex.view", label: "Visualizar Kardex" }, { key: "kardex.manage", label: "Gerenciar Kardex" },
  { key: "relatorios.view", label: "Visualizar Relatórios" }, { key: "usuarios.view", label: "Visualizar Usuários" },
  { key: "usuarios.manage", label: "Gerenciar Usuários" }, { key: "profissionais.view", label: "Visualizar Profissionais" },
  { key: "profissionais.manage", label: "Gerenciar Profissionais" }, { key: "configuracoes.manage", label: "Gerenciar Configurações" },
  { key: "atendimento.iniciar", label: "Iniciar Atendimento" }, { key: "atendimento.encerrar", label: "Encerrar Atendimento" },
  { key: "recepcao.confirmar", label: "Confirmar Chegada" },
];

const PERMS_KEY = "meditrace_role_perms";

function loadPerms(): Record<string, string[]> {
  try { return JSON.parse(localStorage.getItem(PERMS_KEY) || "{}"); } catch { return {}; }
}

export default function UsuariosPage() {
  const { toast } = useToast();
  const [permTab, setPermTab] = useState("admin");
  const [rolePerms, setRolePerms] = useState<Record<string, string[]>>(loadPerms());
  const [savingPerms, setSavingPerms] = useState(false);

  const togglePerm = (role: string, perm: string) => {
    setRolePerms(prev => {
      const current = prev[role] || [];
      const updated = current.includes(perm) ? current.filter(p => p !== perm) : [...current, perm];
      return { ...prev, [role]: updated };
    });
  };

  const savePerms = () => {
    setSavingPerms(true);
    localStorage.setItem(PERMS_KEY, JSON.stringify(rolePerms));
    setSavingPerms(false);
    toast({ title: `Permissões salvas para ${roleLabels[permTab]}` });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="module-title">Usuários e Perfis</h1>

      <Tabs defaultValue="usuarios">
        <TabsList>
          <TabsTrigger value="usuarios">Usuários</TabsTrigger>
          <TabsTrigger value="permissoes" className="flex items-center gap-1"><Shield className="h-3 w-3" />Permissões</TabsTrigger>
        </TabsList>

        <TabsContent value="usuarios" className="space-y-4 mt-4">
          <div className="stat-card space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <UserPlus className="h-5 w-5 text-primary" />
              <h2 className="font-semibold">Gerenciamento de Usuários</h2>
            </div>
            <p className="text-sm text-muted-foreground">
              A criação e gerenciamento de usuários é feita pelo <strong>Django Admin</strong>, a central administrativa do sistema.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => window.open("/admin/", "_blank")} className="flex items-center gap-2">
                <ExternalLink className="h-4 w-4" />Abrir Django Admin
              </Button>
            </div>
            <div className="border-t pt-4">
              <p className="text-xs text-muted-foreground font-semibold mb-2">Perfis disponíveis:</p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(roleLabels).map(([k, v]) => (
                  <Badge key={k} variant="secondary" className={`text-[11px] ${roleColor[k] || ""}`}>{v}</Badge>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="permissoes" className="space-y-4 mt-4">
          <div className="flex gap-2 flex-wrap">
            {Object.keys(roleLabels).map(role => (
              <Button key={role} variant={permTab === role ? "default" : "outline"} size="sm" onClick={() => setPermTab(role)}>
                {roleLabels[role]}
              </Button>
            ))}
          </div>
          <div className="stat-card">
            <h3 className="font-semibold mb-3">Permissões para: {roleLabels[permTab]}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {allPermissions.map(p => (
                <label key={p.key} className="flex items-center gap-2 text-sm cursor-pointer hover:bg-muted/30 rounded p-1.5 transition-colors">
                  <Checkbox checked={(rolePerms[permTab] || []).includes(p.key)} onCheckedChange={() => togglePerm(permTab, p.key)} />
                  <Label className="cursor-pointer font-normal">{p.label}</Label>
                </label>
              ))}
            </div>
            <Button onClick={savePerms} disabled={savingPerms} className="mt-4">Salvar Permissões</Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
