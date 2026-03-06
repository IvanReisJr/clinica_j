import { useState, useEffect, useRef } from "react";
import { Plus, Search, Eye, Trash2, Camera, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { api } from "@/integrations/django/client";
import { useToast } from "@/hooks/use-toast";

interface Patient {
  id: number;
  uuid: string;
  name: string;
  cpf: string | null;
  birth_date: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  insurance: string | null;
  notes: string | null;
  sex?: string | null;
  emergency_contact: string | null;
  is_active: boolean;
}

const emptyForm = {
  name: "", cpf: "", birth_date: "", phone: "",
  email: "", address: "", insurance: "", notes: "",
  sex: "", emergency_contact: "",
};

export default function PacientesPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [viewPatient, setViewPatient] = useState<Patient | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => { fetchPatients(); }, []);

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const data = await api.patients.list({ ordering: "name" });
      setPatients(data.results);
    } catch {
      toast({ title: "Erro ao carregar pacientes", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  // Filtro local em cima da lista já paginada (busca via API para listas grandes)
  const filtered = patients.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.cpf || "").includes(search)
  );

  const handleSave = async () => {
    if (!form.name) return;
    setSaving(true);
    const payload = {
      name: form.name,
      cpf: form.cpf || null,
      birth_date: form.birth_date || null,
      phone: form.phone || null,
      email: form.email || null,
      address: form.address || null,
      insurance: form.insurance || null,
      notes: form.notes || null,
      emergency_contact: form.emergency_contact || null,
    };

    try {
      if (editing) {
        await api.patients.update(editing, payload);
        toast({ title: "Paciente atualizado" });
      } else {
        await api.patients.create(payload);
        toast({ title: "Paciente cadastrado" });
      }
      setForm(emptyForm);
      setEditing(null);
      setOpen(false);
      fetchPatients();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erro ao salvar.";
      toast({ title: "Erro", description: msg, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Deseja excluir este paciente?")) return;
    try {
      await api.patients.remove(id);
      fetchPatients();
      toast({ title: "Paciente excluído" });
    } catch {
      toast({
        title: "Erro ao excluir",
        description: "Este paciente pode estar vinculado a consultas.",
        variant: "destructive",
      });
    }
  };

  const handleEdit = (p: Patient) => {
    setForm({
      name: p.name, cpf: p.cpf || "", birth_date: p.birth_date || "",
      phone: p.phone || "", email: p.email || "", address: p.address || "",
      insurance: p.insurance || "", notes: p.notes || "",
      sex: p.sex || "", emergency_contact: p.emergency_contact || "",
    });
    setEditing(p.id);
    setOpen(true);
  };

  const closeDialog = () => {
    setForm(emptyForm);
    setEditing(null);
    setOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="module-header flex-wrap gap-2">
        <h1 className="module-title">Pacientes</h1>
        <Dialog open={open} onOpenChange={(o) => { if (!o) closeDialog(); else setOpen(true); }}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" />Novo Paciente</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editing ? "Editar" : "Novo"} Paciente</DialogTitle></DialogHeader>
            <div className="grid gap-3 py-2">
              {/* Avatar placeholder - upload de foto virá em fase posterior */}
              <div className="flex flex-col items-center gap-2">
                <div className="w-24 h-24 rounded-full border-2 border-dashed border-muted-foreground/30 flex items-center justify-center bg-muted">
                  <User className="h-10 w-10 text-muted-foreground/40" />
                </div>
              </div>

              <div className="space-y-1"><Label>Nome Completo *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1"><Label>CPF</Label><Input value={form.cpf} onChange={(e) => setForm({ ...form, cpf: e.target.value })} /></div>
                <div className="space-y-1"><Label>Data de Nascimento</Label><Input type="date" value={form.birth_date} onChange={(e) => setForm({ ...form, birth_date: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Sexo</Label>
                  <Select value={form.sex} onValueChange={(v) => setForm({ ...form, sex: v })}>
                    <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="masculino">Masculino</SelectItem>
                      <SelectItem value="feminino">Feminino</SelectItem>
                      <SelectItem value="outro">Outro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1"><Label>Telefone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              </div>
              <div className="space-y-1"><Label>E-mail</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
              <div className="space-y-1"><Label>Endereço</Label><Input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1"><Label>Convênio</Label><Input value={form.insurance} onChange={(e) => setForm({ ...form, insurance: e.target.value })} /></div>
                <div className="space-y-1"><Label>Contato Emergência</Label><Input value={form.emergency_contact} onChange={(e) => setForm({ ...form, emergency_contact: e.target.value })} /></div>
              </div>
              <div className="space-y-1"><Label>Observações</Label><Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
            </div>
            <Button onClick={handleSave} disabled={saving} className="w-full">
              {saving ? "Salvando..." : "Salvar"}
            </Button>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Buscar por nome ou CPF..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      <div className="table-container overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="px-4 py-3 text-left font-semibold w-12"></th>
              <th className="px-4 py-3 text-left font-semibold">ID</th>
              <th className="px-4 py-3 text-left font-semibold">Nome</th>
              <th className="px-4 py-3 text-left font-semibold hidden md:table-cell">CPF</th>
              <th className="px-4 py-3 text-left font-semibold hidden lg:table-cell">Telefone</th>
              <th className="px-4 py-3 text-left font-semibold hidden lg:table-cell">Convênio</th>
              <th className="px-4 py-3 text-right font-semibold">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading ? (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">Carregando...</td></tr>
            ) : filtered.map((p) => (
              <tr key={p.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-xs">{p.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">#{String(p.id).padStart(6, "0")}</td>
                <td className="px-4 py-3 font-medium">{p.name}</td>
                <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">{p.cpf || "—"}</td>
                <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground">{p.phone || "—"}</td>
                <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground">{p.insurance || "—"}</td>
                <td className="px-4 py-3 text-right space-x-1">
                  <Button variant="ghost" size="sm" onClick={() => setViewPatient(p)}><Eye className="h-4 w-4" /></Button>
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(p)}>Editar</Button>
                  <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => handleDelete(p.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
            {!loading && filtered.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">Nenhum paciente encontrado.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal de visualização */}
      <Dialog open={!!viewPatient} onOpenChange={() => setViewPatient(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{viewPatient?.name}</DialogTitle></DialogHeader>
          {viewPatient && (
            <div className="space-y-3 text-sm py-2">
              <div className="flex justify-center mb-4">
                <Avatar className="h-20 w-20">
                  <AvatarFallback className="text-xl">{viewPatient.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><span className="text-muted-foreground text-xs block">ID</span>#{String(viewPatient.id).padStart(6, "0")}</div>
                <div><span className="text-muted-foreground text-xs block">CPF</span>{viewPatient.cpf || "—"}</div>
                <div><span className="text-muted-foreground text-xs block">Nascimento</span>{viewPatient.birth_date || "—"}</div>
                <div><span className="text-muted-foreground text-xs block">Sexo</span>{viewPatient.sex || "—"}</div>
                <div><span className="text-muted-foreground text-xs block">Telefone</span>{viewPatient.phone || "—"}</div>
                <div><span className="text-muted-foreground text-xs block">E-mail</span>{viewPatient.email || "—"}</div>
                <div className="col-span-2"><span className="text-muted-foreground text-xs block">Endereço</span>{viewPatient.address || "—"}</div>
                <div><span className="text-muted-foreground text-xs block">Convênio</span>{viewPatient.insurance || "—"}</div>
                <div><span className="text-muted-foreground text-xs block">Contato Emergência</span>{viewPatient.emergency_contact || "—"}</div>
                <div className="col-span-2"><span className="text-muted-foreground text-xs block">Obs</span>{viewPatient.notes || "—"}</div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
