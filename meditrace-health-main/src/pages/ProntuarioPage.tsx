import { useState, useEffect } from "react";
import { Search, FileText, Play, Stethoscope, Pill } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { api } from "@/integrations/django/client";
import { useNavigate } from "react-router-dom";

interface Patient {
  id: number;
  name: string;
  cpf: string | null;
}

interface ActiveAppt {
  id: number;
  status: string;
  appointment_time: string;
  patient: number;
  patient_name: string;
  professional: number;
  professional_name: string;
}

interface MedRecord {
  id: number;
  uuid: string;
  record_date: string;
  chief_complaint: string | null;
  clinical_evolution: string | null;
  diagnosis: string | null;
  notes: string | null;
  professional: number;
  professional_name: string;
}

interface PrescriptionRecord {
  id: number;
  medication: string;
  dose: string | null;
  frequency: string | null;
  duration: string | null;
  notes: string | null;
  created_at: string;
  professional_name: string;
}

export default function ProntuarioPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [search, setSearch] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [records, setRecords] = useState<MedRecord[]>([]);
  const [prescriptions, setPrescriptions] = useState<PrescriptionRecord[]>([]);
  const [viewRecord, setViewRecord] = useState<MedRecord | null>(null);
  const [activeAppts, setActiveAppts] = useState<ActiveAppt[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchPatients();
    fetchActiveAppts();
  }, []);

  const fetchPatients = async () => {
    const data = await api.patients.list({ ordering: "name", page_size: "500" });
    setPatients(data.results as Patient[]);
  };

  const fetchActiveAppts = async () => {
    const today = new Date().toISOString().split("T")[0];
    const [waiting, inProg] = await Promise.all([
      api.appointments.list({ date: today, status: "aguardando", page_size: "50" }),
      api.appointments.list({ date: today, status: "em_atendimento", page_size: "50" }),
    ]);
    setActiveAppts([...inProg.results, ...waiting.results] as ActiveAppt[]);
  };

  const selectPatient = async (p: Patient) => {
    setSelectedPatient(p);
    const [recs, rxs] = await Promise.all([
      api.medicalRecords.list({ patient: String(p.id), ordering: "-record_date", page_size: "100" }),
      api.prescriptions.list({ patient: String(p.id), ordering: "-created_at", page_size: "100" }),
    ]);
    setRecords(recs.results as MedRecord[]);
    setPrescriptions(rxs.results as PrescriptionRecord[]);
  };

  const filtered = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) || (p.cpf || "").includes(search)
  );

  const inAttendance = activeAppts.filter(a => a.status === "em_atendimento");
  const waiting = activeAppts.filter(a => a.status === "aguardando");

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="module-title">Prontuário Eletrônico</h1>

      {/* Atendimentos em andamento */}
      {inAttendance.length > 0 && !selectedPatient && (
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-primary flex items-center gap-2"><Play className="h-4 w-4" />Atendimentos em Andamento</h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {inAttendance.map(a => (
              <div key={a.id} className="stat-card border-primary/30">
                <div className="flex items-center justify-between mb-1">
                  <Badge className="bg-primary/10 text-primary text-[10px]">Em Atendimento</Badge>
                </div>
                <p className="font-semibold">{a.patient_name}</p>
                <p className="text-xs text-muted-foreground">{a.professional_name} • {a.appointment_time?.slice(0, 5)}</p>
                <Button size="sm" className="mt-2 w-full text-xs" onClick={() => navigate(`/atendimento/${a.id}`)}>
                  <Stethoscope className="h-3 w-3 mr-1" />Abrir Prontuário
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {waiting.length > 0 && !selectedPatient && (
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-warning flex items-center gap-2"><Stethoscope className="h-4 w-4" />Aguardando Atendimento</h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {waiting.map(a => (
              <div key={a.id} className="stat-card">
                <p className="font-semibold text-sm">{a.patient_name}</p>
                <p className="text-xs text-muted-foreground">{a.professional_name} • {a.appointment_time?.slice(0, 5)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {!selectedPatient ? (
        <>
          <h2 className="text-sm font-semibold text-muted-foreground">Buscar Prontuário</h2>
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Buscar paciente por nome ou CPF..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
          </div>
          <div className="table-container divide-y">
            {filtered.map(p => (
              <div key={p.id} className="flex items-center gap-4 px-4 py-3 text-sm hover:bg-muted/30 cursor-pointer transition-colors" onClick={() => selectPatient(p)}>
                <span className="font-mono text-xs text-muted-foreground w-20">#{String(p.id).padStart(6, "0")}</span>
                <span className="font-medium flex-1">{p.name}</span>
                <span className="text-muted-foreground text-xs hidden sm:block">{p.cpf || "—"}</span>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </div>
            ))}
            {filtered.length === 0 && <p className="px-4 py-8 text-center text-muted-foreground">Nenhum paciente encontrado.</p>}
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-3 flex-wrap">
            <button onClick={() => setSelectedPatient(null)} className="text-sm text-primary hover:underline">← Voltar</button>
            <h2 className="font-semibold font-heading">{selectedPatient.name}</h2>
            <Badge variant="secondary" className="text-[10px]">{records.length} registros</Badge>
          </div>

          {/* Atendimento ativo para este paciente */}
          {(() => {
            const active = activeAppts.find(a => a.patient === selectedPatient.id && a.status === "em_atendimento");
            if (!active) return null;
            return (
              <div className="stat-card border-primary/30">
                <div className="flex items-center justify-between">
                  <div>
                    <Badge className="bg-primary/10 text-primary text-[10px]">Em Atendimento Agora</Badge>
                    <p className="text-sm mt-1">{active.professional_name}</p>
                  </div>
                  <Button size="sm" onClick={() => navigate(`/atendimento/${active.id}`)}>
                    <Stethoscope className="h-3 w-3 mr-1" />Abrir Atendimento
                  </Button>
                </div>
              </div>
            );
          })()}

          {records.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">Nenhum registro clínico.</p>
          ) : (
            <div className="space-y-3">
              {records.map(r => {
                const recDate = r.record_date?.split("T")[0];
                const recPrescriptions = prescriptions.filter(rx => rx.created_at?.split("T")[0] === recDate);
                return (
                  <div key={r.id} className="stat-card cursor-pointer hover:shadow-md" onClick={() => setViewRecord(r)}>
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">
                          {new Date(r.record_date).toLocaleDateString("pt-BR")} • {r.professional_name || "—"}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        {recPrescriptions.length > 0 && <Badge variant="outline" className="text-[9px]"><Pill className="h-2 w-2 mr-0.5" />{recPrescriptions.length} Rx</Badge>}
                        <FileText className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </div>
                    {r.chief_complaint && <p className="text-sm mt-1 line-clamp-1">{r.chief_complaint}</p>}
                    {r.diagnosis && <p className="text-xs text-muted-foreground mt-1">Diagnóstico: {r.diagnosis}</p>}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Modal de visualização do registro */}
      <Dialog open={!!viewRecord} onOpenChange={() => setViewRecord(null)}>
        <DialogContent className="max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Registro Clínico</DialogTitle></DialogHeader>
          {viewRecord && (
            <div className="space-y-3 text-sm py-2">
              <div><span className="font-semibold text-muted-foreground">Data:</span> {new Date(viewRecord.record_date).toLocaleDateString("pt-BR")}</div>
              <div><span className="font-semibold text-muted-foreground">Profissional:</span> {viewRecord.professional_name || "—"}</div>
              {viewRecord.chief_complaint && <div><span className="font-semibold text-muted-foreground">Queixa:</span> {viewRecord.chief_complaint}</div>}
              {viewRecord.clinical_evolution && <div><span className="font-semibold text-muted-foreground">Evolução:</span> {viewRecord.clinical_evolution}</div>}
              {viewRecord.diagnosis && <div><span className="font-semibold text-muted-foreground">Diagnóstico:</span> {viewRecord.diagnosis}</div>}
              {viewRecord.notes && <div><span className="font-semibold text-muted-foreground">Observações:</span> {viewRecord.notes}</div>}

              {/* Prescrições vinculadas */}
              {(() => {
                const recDate = viewRecord.record_date?.split("T")[0];
                const recRxs = prescriptions.filter(rx => rx.created_at?.split("T")[0] === recDate);
                if (recRxs.length === 0) return null;
                return (
                  <div className="border-t pt-3 mt-3">
                    <p className="font-semibold text-muted-foreground mb-2 flex items-center gap-1"><Pill className="h-3 w-3" />Prescrição</p>
                    {recRxs.map(rx => (
                      <div key={rx.id} className="bg-muted/50 rounded p-2 mb-1 text-xs">
                        <p className="font-medium">{rx.medication}</p>
                        <p className="text-muted-foreground">{[rx.dose, rx.frequency, rx.duration].filter(Boolean).join(" | ")}</p>
                        {rx.notes && <p className="text-muted-foreground">Obs: {rx.notes}</p>}
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
