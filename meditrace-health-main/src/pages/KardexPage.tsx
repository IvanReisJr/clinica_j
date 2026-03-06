import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface Movement {
  id: number; date: string; user: string; medication: string; type: string; quantity: number; balance: number;
}

const typeOptions = ["Entrada", "Dispensação", "Ajuste", "Empréstimo"];

const initial: Movement[] = [
  { id: 1, date: "2026-03-01", user: "Admin", medication: "Amoxicilina 500mg", type: "Entrada", quantity: 200, balance: 200 },
  { id: 2, date: "2026-03-02", user: "Recepção", medication: "Amoxicilina 500mg", type: "Dispensação", quantity: -10, balance: 190 },
  { id: 3, date: "2026-03-03", user: "Admin", medication: "Dipirona 1g", type: "Entrada", quantity: 150, balance: 150 },
  { id: 4, date: "2026-03-04", user: "Dr. Carlos", medication: "Omeprazol 20mg", type: "Ajuste", quantity: -3, balance: 45 },
  { id: 5, date: "2026-03-05", user: "Recepção", medication: "Dipirona 1g", type: "Dispensação", quantity: -10, balance: 140 },
];

const empty = { date: "", user: "", medication: "", type: "Entrada", quantity: 0 };

const typeColor: Record<string, string> = {
  Entrada: "bg-accent/10 text-accent",
  Dispensação: "bg-info/10 text-info",
  Ajuste: "bg-warning/10 text-warning",
  Empréstimo: "bg-secondary text-secondary-foreground",
};

export default function KardexPage() {
  const [movements, setMovements] = useState(initial);
  const [form, setForm] = useState(empty);
  const [open, setOpen] = useState(false);

  const handleSave = () => {
    if (!form.medication || !form.quantity) return;
    const lastBalance = movements.filter((m) => m.medication === form.medication).sort((a, b) => b.id - a.id)[0]?.balance || 0;
    const qty = form.type === "Entrada" ? Math.abs(form.quantity) : -Math.abs(form.quantity);
    setMovements([{ ...form, id: Date.now(), quantity: qty, balance: lastBalance + qty }, ...movements]);
    setForm(empty); setOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="module-header">
        <h1 className="module-title">Kardex — Movimentação de Estoque</h1>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setForm(empty); }}>
          <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" />Nova Movimentação</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Nova Movimentação</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1"><Label>Data</Label><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
                <div className="space-y-1"><Label>Usuário</Label><Input value={form.user} onChange={(e) => setForm({ ...form, user: e.target.value })} /></div>
              </div>
              <div className="space-y-1"><Label>Medicamento</Label><Input value={form.medication} onChange={(e) => setForm({ ...form, medication: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label>Tipo</Label>
                  <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{typeOptions.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1"><Label>Quantidade</Label><Input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} /></div>
              </div>
            </div>
            <Button onClick={handleSave} className="w-full">Registrar</Button>
          </DialogContent>
        </Dialog>
      </div>

      <div className="table-container overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b bg-muted/50">
            <th className="px-4 py-3 text-left font-semibold">Data</th>
            <th className="px-4 py-3 text-left font-semibold">Medicamento</th>
            <th className="px-4 py-3 text-left font-semibold hidden md:table-cell">Tipo</th>
            <th className="px-4 py-3 text-left font-semibold hidden lg:table-cell">Usuário</th>
            <th className="px-4 py-3 text-right font-semibold">Qtd</th>
            <th className="px-4 py-3 text-right font-semibold">Saldo</th>
          </tr></thead>
          <tbody className="divide-y">
            {movements.sort((a, b) => b.id - a.id).map((m) => (
              <tr key={m.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 text-muted-foreground">{m.date}</td>
                <td className="px-4 py-3 font-medium">{m.medication}</td>
                <td className="px-4 py-3 hidden md:table-cell"><Badge variant="secondary" className={`text-[11px] ${typeColor[m.type]}`}>{m.type}</Badge></td>
                <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground">{m.user}</td>
                <td className={`px-4 py-3 text-right font-semibold ${m.quantity > 0 ? "text-accent" : "text-destructive"}`}>
                  {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                </td>
                <td className="px-4 py-3 text-right font-bold">{m.balance}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
