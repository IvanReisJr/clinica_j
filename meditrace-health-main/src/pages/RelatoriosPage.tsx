import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const reportTypes = [
  { value: "movements", label: "Movimentação de Medicamentos" },
  { value: "stock", label: "Estoque Atual" },
  { value: "appointments", label: "Consultas Realizadas" },
  { value: "patients", label: "Pacientes Cadastrados" },
];

const mockData: Record<string, { columns: string[]; rows: string[][] }> = {
  movements: {
    columns: ["Data", "Medicamento", "Tipo", "Qtd", "Saldo"],
    rows: [
      ["05/03/2026", "Dipirona 1g", "Dispensação", "-10", "140"],
      ["04/03/2026", "Omeprazol 20mg", "Ajuste", "-3", "45"],
      ["03/03/2026", "Dipirona 1g", "Entrada", "+150", "150"],
      ["02/03/2026", "Amoxicilina 500mg", "Dispensação", "-10", "190"],
      ["01/03/2026", "Amoxicilina 500mg", "Entrada", "+200", "200"],
    ],
  },
  stock: {
    columns: ["Medicamento", "Lote", "Validade", "Estoque"],
    rows: [
      ["Losartana 50mg", "LOT-2025-044", "30/01/2027", "300"],
      ["Amoxicilina 500mg", "LOT-2025-001", "15/06/2026", "200"],
      ["Dipirona 1g", "LOT-2025-032", "10/04/2026", "150"],
      ["Paracetamol 750mg", "LOT-2025-055", "12/03/2026", "80"],
      ["Omeprazol 20mg", "LOT-2025-018", "20/03/2026", "45"],
    ],
  },
  appointments: {
    columns: ["Data", "Paciente", "Profissional", "Status"],
    rows: [
      ["05/03/2026", "Maria Silva", "Dr. Carlos", "Atendido"],
      ["05/03/2026", "João Santos", "Dra. Ana", "Confirmado"],
      ["05/03/2026", "Pedro Lima", "Dr. Carlos", "Agendado"],
      ["04/03/2026", "Ana Costa", "Dra. Beatriz", "Atendido"],
    ],
  },
  patients: {
    columns: ["Nome", "CPF", "Telefone", "Convênio"],
    rows: [
      ["Maria Silva", "123.456.789-00", "(11) 98765-4321", "Unimed"],
      ["João Santos", "987.654.321-00", "(11) 91234-5678", "SulAmérica"],
      ["Ana Costa", "111.222.333-44", "(21) 99876-5432", "Bradesco Saúde"],
    ],
  },
};

export default function RelatoriosPage() {
  const [type, setType] = useState("movements");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const data = mockData[type];

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="module-title">Relatórios</h1>

      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1 min-w-[200px]">
          <Label>Tipo de Relatório</Label>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>{reportTypes.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label>De</Label>
          <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
        </div>
        <div className="space-y-1">
          <Label>Até</Label>
          <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
        </div>
        <Button>Gerar</Button>
      </div>

      <div className="table-container overflow-x-auto">
        <table className="w-full text-sm">
          <thead><tr className="border-b bg-muted/50">
            {data.columns.map((c) => <th key={c} className="px-4 py-3 text-left font-semibold">{c}</th>)}
          </tr></thead>
          <tbody className="divide-y">
            {data.rows.map((row, i) => (
              <tr key={i} className="hover:bg-muted/30 transition-colors">
                {row.map((cell, j) => <td key={j} className="px-4 py-3 text-muted-foreground">{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
