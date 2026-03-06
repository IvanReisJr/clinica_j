import { useState } from "react";
import { Plus, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface Prescription {
  id: number; patientName: string; professional: string; medication: string; dose: string;
  frequency: string; duration: string; notes: string; date: string;
}

const initial: Prescription[] = [
  { id: 1, patientName: "Maria Silva", professional: "Dr. Carlos", medication: "Amoxicilina 500mg", dose: "1 cápsula", frequency: "8/8h", duration: "7 dias", notes: "Tomar após refeições", date: "2026-03-05" },
  { id: 2, patientName: "João Santos", professional: "Dra. Ana", medication: "Losartana 50mg", dose: "1 comprimido", frequency: "1x/dia", duration: "Uso contínuo", notes: "", date: "2026-03-04" },
];

const empty = { patientName: "", professional: "", medication: "", dose: "", frequency: "", duration: "", notes: "", date: "" };

export default function PrescricaoPage() {
  const [items, setItems] = useState(initial);
  const [form, setForm] = useState(empty);
  const [open, setOpen] = useState(false);
  const [printItem, setPrintItem] = useState<Prescription | null>(null);

  const handleSave = () => {
    if (!form.patientName || !form.medication) return;
    setItems([{ ...form, id: Date.now() }, ...items]);
    setForm(empty); setOpen(false);
  };

  const handlePrint = (p: Prescription) => {
    setPrintItem(p);
    setTimeout(() => {
      const content = document.getElementById("print-prescription");
      if (content) {
        const w = window.open("", "_blank");
        w?.document.write(`<html><head><title>Prescrição</title><style>body{font-family:sans-serif;padding:40px;} h1{font-size:18px;} .field{margin:8px 0;} .label{font-weight:bold;color:#666;font-size:12px;}</style></head><body>${content.innerHTML}</body></html>`);
        w?.document.close();
        w?.print();
      }
      setPrintItem(null);
    }, 100);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="module-header">
        <h1 className="module-title">Prescrição Médica</h1>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setForm(empty); }}>
          <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" />Nova Prescrição</Button></DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Nova Prescrição</DialogTitle></DialogHeader>
            <div className="grid gap-4 py-2">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1"><Label>Paciente</Label><Input value={form.patientName} onChange={(e) => setForm({ ...form, patientName: e.target.value })} /></div>
                <div className="space-y-1"><Label>Data</Label><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
              </div>
              <div className="space-y-1"><Label>Profissional</Label><Input value={form.professional} onChange={(e) => setForm({ ...form, professional: e.target.value })} /></div>
              <div className="space-y-1"><Label>Medicamento</Label><Input value={form.medication} onChange={(e) => setForm({ ...form, medication: e.target.value })} /></div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1"><Label>Dose</Label><Input value={form.dose} onChange={(e) => setForm({ ...form, dose: e.target.value })} /></div>
                <div className="space-y-1"><Label>Frequência</Label><Input value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })} /></div>
                <div className="space-y-1"><Label>Duração</Label><Input value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} /></div>
              </div>
              <div className="space-y-1"><Label>Observações</Label><Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
            </div>
            <Button onClick={handleSave} className="w-full">Salvar</Button>
          </DialogContent>
        </Dialog>
      </div>

      <div className="table-container overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b bg-muted/50">
            <th className="px-4 py-3 text-left font-semibold">Paciente</th>
            <th className="px-4 py-3 text-left font-semibold hidden md:table-cell">Medicamento</th>
            <th className="px-4 py-3 text-left font-semibold hidden lg:table-cell">Dose</th>
            <th className="px-4 py-3 text-left font-semibold hidden lg:table-cell">Frequência</th>
            <th className="px-4 py-3 text-left font-semibold">Data</th>
            <th className="px-4 py-3 text-right font-semibold">Ações</th>
          </tr></thead>
          <tbody className="divide-y">
            {items.map((p) => (
              <tr key={p.id} className="hover:bg-muted/30 transition-colors">
                <td className="px-4 py-3 font-medium">{p.patientName}</td>
                <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">{p.medication}</td>
                <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground">{p.dose}</td>
                <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground">{p.frequency}</td>
                <td className="px-4 py-3 text-muted-foreground">{p.date}</td>
                <td className="px-4 py-3 text-right">
                  <Button variant="ghost" size="sm" onClick={() => handlePrint(p)}><Printer className="h-4 w-4" /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Hidden print content */}
      {printItem && (
        <div id="print-prescription" className="hidden">
          <h1>MEDTRACE — Prescrição Médica</h1>
          <div className="field"><span className="label">Paciente:</span> {printItem.patientName}</div>
          <div className="field"><span className="label">Data:</span> {printItem.date}</div>
          <div className="field"><span className="label">Profissional:</span> {printItem.professional}</div>
          <hr />
          <div className="field"><span className="label">Medicamento:</span> {printItem.medication}</div>
          <div className="field"><span className="label">Dose:</span> {printItem.dose} — {printItem.frequency} — {printItem.duration}</div>
          <div className="field"><span className="label">Observações:</span> {printItem.notes || "—"}</div>
          <br /><br /><p>_______________________________<br/>Assinatura / Carimbo</p>
        </div>
      )}
    </div>
  );
}
