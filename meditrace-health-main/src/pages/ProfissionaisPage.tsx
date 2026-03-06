import { useState, useEffect } from "react";
import { Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { api } from "@/integrations/django/client";
import { useToast } from "@/hooks/use-toast";

interface Professional {
  id: number; name: string; specialty: string | null; crm: string | null; phone: string | null; email: string | null;
}

const emptyForm = { name: "", specialty: "", crm: "", phone: "", email: "" };

export default function ProfissionaisPage() {
  const [profs, setProfs] = useState<Professional[]>([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => { fetchProfessionals(); }, []);

  const fetchProfessionals = async () => {
    const data = await api.professionals.list({ ordering: "name", page_size: "200" });
    setProfs(data.results as Professional[]);
  };

  const filtered = profs.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  const handleSave = async () => {
    if (!form.name) return;
    const payload = { name: form.name, specialty: form.specialty || null, crm: form.crm || null, phone: form.phone || null, email: form.email || null };
    try {
      if (editing) {
        await api.professionals.update(editing, payload);
        toast({ title: "Profissional atualizado" });
      } else {
        await api.professionals.create(payload);
        toast({ title: "Profissional cadastrado" });
      }
      setForm(emptyForm); setEditing(null); setOpen(false);
      fetchProfessionals();
    } catch (err: unknown) {
      toast({ title: "Erro ao salvar", description: err instanceof Error ? err.message : "", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Deseja excluir este profissional?")) return;
    try {
      await api.professionals.remove(id);
      fetchProfessionals();
      toast({ title: "Profissional excluído" });
    } catch {
      toast({ title: "Erro ao excluir", description: "Este profissional pode estar vinculado a consultas.", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="module-header">
        <h1 className="module-title">Profissionais</h1>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setForm(emptyForm); setEditing(null); } }}>
          <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" />Novo Profissional</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editing ? "Editar" : "Novo"} Profissional</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-2">
              {[{ key: "name", label: "Nome *" }, { key: "specialty", label: "Especialidade" }, { key: "crm", label: "CRM" }, { key: "phone", label: "Telefone" }, { key: "email", label: "E-mail" }].map((f) => (
                <div key={f.key} className="space-y-1"><Label>{f.label}</Label><Input value={(form as any)[f.key]} onChange={(e) => setForm({ ...form, [f.key]: e.target.value })} /></div>
              ))}
            </div>
            <Button onClick={handleSave} className="w-full">Salvar</Button>
          </DialogContent>
        </Dialog>
      </div>
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Buscar profissional..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>
      <div className="table-container overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b bg-muted/50">
            <th className="px-4 py-3 text-left font-semibold">Nome</th>
            <th className="px-4 py-3 text-left font-semibold hidden md:table-cell">Especialidade</th>
            <th className="px-4 py-3 text-left font-semibold hidden lg:table-cell">CRM</th>
            <th className="px-4 py-3 text-left font-semibold hidden lg:table-cell">Telefone</th>
            <th className="px-4 py-3 text-right font-semibold">Ações</th>
          </tr></thead>
          <tbody className="divide-y">
            {filtered.map((p) => (
              <tr key={p.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 font-medium">{p.name}</td>
                <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">{p.specialty || "—"}</td>
                <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground">{p.crm || "—"}</td>
                <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground">{p.phone || "—"}</td>
                <td className="px-4 py-3 text-right space-x-1">
                  <Button variant="ghost" size="sm" onClick={() => { setForm({ name: p.name, specialty: p.specialty || "", crm: p.crm || "", phone: p.phone || "", email: p.email || "" }); setEditing(p.id); setOpen(true); }}>Editar</Button>
                  <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive" onClick={() => handleDelete(p.id)}><Trash2 className="h-4 w-4" /></Button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Nenhum profissional encontrado.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
