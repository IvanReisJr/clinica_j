import { useState, useEffect } from "react";
import { Plus, Search, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { api } from "@/integrations/django/client";
import { useToast } from "@/hooks/use-toast";

interface Medication {
  id: number;
  uuid: string;
  name: string;
  batch: string | null;
  expiry_date: string | null;
  quantity: number;
  supplier: string | null;
  notes: string | null;
  is_active: boolean;
}

const empty = { name: "", batch: "", expiry_date: "", quantity: 0, supplier: "", notes: "" };

function isNearExpiry(date: string | null): boolean {
  if (!date) return false;
  const diff = new Date(date).getTime() - new Date().getTime();
  return diff > 0 && diff < 30 * 24 * 60 * 60 * 1000;
}

export default function MedicamentosPage() {
  const [meds, setMeds] = useState<Medication[]>([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => { fetchMeds(); }, []);

  const fetchMeds = async () => {
    setLoading(true);
    try {
      const data = await api.medications.list({ ordering: "name", page_size: "200" });
      setMeds(data.results as Medication[]);
    } catch {
      toast({ title: "Erro ao carregar medicamentos", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const filtered = meds.filter((m) => m.name.toLowerCase().includes(search.toLowerCase()));

  const handleSave = async () => {
    if (!form.name) return;
    try {
      if (editing !== null) {
        await api.medications.update(editing, {
          name: form.name, batch: form.batch || null,
          expiry_date: form.expiry_date || null,
          quantity: form.quantity, supplier: form.supplier || null, notes: form.notes || null,
        });
        toast({ title: "Medicamento atualizado" });
      } else {
        await api.medications.create({
          name: form.name, batch: form.batch || null,
          expiry_date: form.expiry_date || null,
          quantity: form.quantity, supplier: form.supplier || null, notes: form.notes || null,
        });
        toast({ title: "Medicamento cadastrado" });
      }
      setForm(empty); setEditing(null); setOpen(false);
      fetchMeds();
    } catch (err: unknown) {
      toast({ title: "Erro ao salvar", description: err instanceof Error ? err.message : "", variant: "destructive" });
    }
  };

  const handleEdit = (m: Medication) => {
    setForm({ name: m.name, batch: m.batch || "", expiry_date: m.expiry_date || "", quantity: m.quantity, supplier: m.supplier || "", notes: m.notes || "" });
    setEditing(m.id);
    setOpen(true);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="module-header">
        <h1 className="module-title">Medicamentos</h1>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setForm(empty); setEditing(null); } }}>
          <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" />Novo Medicamento</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editing ? "Editar" : "Novo"} Medicamento</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-2">
              <div className="space-y-1"><Label>Nome *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1"><Label>Lote</Label><Input value={form.batch} onChange={(e) => setForm({ ...form, batch: e.target.value })} /></div>
                <div className="space-y-1"><Label>Validade</Label><Input type="date" value={form.expiry_date} onChange={(e) => setForm({ ...form, expiry_date: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1"><Label>Quantidade</Label><Input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} /></div>
                <div className="space-y-1"><Label>Fornecedor</Label><Input value={form.supplier} onChange={(e) => setForm({ ...form, supplier: e.target.value })} /></div>
              </div>
              <div className="space-y-1"><Label>Observações</Label><Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
            </div>
            <Button onClick={handleSave} className="w-full">Salvar</Button>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Buscar medicamento..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
      </div>

      <div className="table-container overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b bg-muted/50">
            <th className="px-4 py-3 text-left font-semibold">Medicamento</th>
            <th className="px-4 py-3 text-left font-semibold hidden md:table-cell">Lote</th>
            <th className="px-4 py-3 text-left font-semibold">Validade</th>
            <th className="px-4 py-3 text-right font-semibold">Estoque</th>
            <th className="px-4 py-3 text-right font-semibold">Ações</th>
          </tr></thead>
          <tbody className="divide-y">
            {loading ? (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Carregando...</td></tr>
            ) : filtered.map((m) => (
              <tr key={m.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 font-medium">
                  <div className="flex items-center gap-2">
                    {m.name}
                    {isNearExpiry(m.expiry_date) && <AlertTriangle className="h-3.5 w-3.5 text-warning" />}
                  </div>
                </td>
                <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">{m.batch || "—"}</td>
                <td className="px-4 py-3">
                  <Badge variant="secondary" className={isNearExpiry(m.expiry_date) ? "bg-warning/10 text-warning" : ""}>
                    {m.expiry_date || "—"}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right font-semibold">{m.quantity}</td>
                <td className="px-4 py-3 text-right">
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(m)}>Editar</Button>
                </td>
              </tr>
            ))}
            {!loading && filtered.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Nenhum medicamento encontrado.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
