import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Save, CheckCircle2, FileText, Pill, Stethoscope, Timer, Printer, Plus, Trash2, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { api } from "@/integrations/django/client";
import { useToast } from "@/hooks/use-toast";
import { differenceInSeconds, format } from "date-fns";

interface AppointmentDetail {
  id: number;
  appointment_date: string;
  appointment_time: string;
  status: string;
  notes: string | null;
  patient: number;
  patient_name: string;
  professional: number;
  professional_name: string;
  is_encaixe: boolean;
  confirmed_at: string | null;
  attendance_started_at: string | null;
  attendance_finished_at: string | null;
}

interface PatientDetail {
  id: number;
  name: string;
  cpf: string | null;
  birth_date: string | null;
  sex: string | null;
  insurance: string | null;
  phone: string | null;
}

interface ProfessionalDetail {
  id: number;
  name: string;
  crm: string | null;
}

interface MedRecord {
  id: number;
  record_date: string;
  chief_complaint: string | null;
  clinical_evolution: string | null;
  diagnosis: string | null;
  notes: string | null;
  professional_name: string;
}

export default function AtendimentoPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [appt, setAppt] = useState<AppointmentDetail | null>(null);
  const [patient, setPatient] = useState<PatientDetail | null>(null);
  const [professional, setProfessional] = useState<ProfessionalDetail | null>(null);
  const [history, setHistory] = useState<MedRecord[]>([]);
  const [historyPrescriptions, setHistoryPrescriptions] = useState<Record<string, any[]>>({});
  const [form, setForm] = useState({ complaint: "", evolution: "", diagnosis: "", notes: "" });
  const [rxList, setRxList] = useState<{ medication: string; dose: string; frequency: string; duration: string; notes: string }[]>([]);
  const [atestado, setAtestado] = useState({ dias: "", inicio: format(new Date(), "yyyy-MM-dd"), retorno: "", observacoes: "" });
  const [saving, setSaving] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [viewRecord, setViewRecord] = useState<MedRecord | null>(null);
  const [clinicName] = useState("MEDTRACE Clínica");

  useEffect(() => { if (id) fetchAppt(); }, [id]);

  useEffect(() => {
    if (!appt?.attendance_started_at) return;
    const tick = () => setElapsed(differenceInSeconds(new Date(), new Date(appt.attendance_started_at!)));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [appt?.attendance_started_at]);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const fetchAppt = async () => {
    try {
      const apptData = await api.appointments.get(Number(id)) as AppointmentDetail;
      setAppt(apptData);

      // Carregar dados do paciente e profissional em paralelo
      const [patientData, profData, recsData, rxsData] = await Promise.all([
        api.patients.get(apptData.patient) as Promise<PatientDetail>,
        api.professionals.get(apptData.professional) as Promise<ProfessionalDetail>,
        api.medicalRecords.list({ patient: String(apptData.patient), ordering: "-record_date", page_size: "50" }),
        api.prescriptions.list({ patient: String(apptData.patient), ordering: "-created_at", page_size: "100" }),
      ]);

      setPatient(patientData);
      setProfessional(profData);
      setHistory(recsData.results as MedRecord[]);

      // Agrupar prescrições por data para o histórico
      const grouped: Record<string, any[]> = {};
      (rxsData.results as any[]).forEach((rx: any) => {
        const date = rx.created_at?.split("T")[0] || "unknown";
        if (!grouped[date]) grouped[date] = [];
        grouped[date].push(rx);
      });
      setHistoryPrescriptions(grouped);
    } catch (err) {
      toast({ title: "Erro ao carregar atendimento", variant: "destructive" });
    }
  };

  const addRxItem = () => setRxList([...rxList, { medication: "", dose: "", frequency: "", duration: "", notes: "" }]);
  const updateRxItem = (i: number, field: string, value: string) => { const u = [...rxList]; (u[i] as any)[field] = value; setRxList(u); };
  const removeRxItem = (i: number) => setRxList(rxList.filter((_, idx) => idx !== i));

  const handleSave = async () => {
    if (!appt) return;
    setSaving(true);
    try {
      // Salvar prontuário
      await api.medicalRecords.create({
        patient: appt.patient,
        professional: appt.professional,
        chief_complaint: form.complaint || null,
        clinical_evolution: form.evolution || null,
        diagnosis: form.diagnosis || null,
        notes: form.notes || null,
      } as any);

      // Salvar prescrições
      for (const rx of rxList) {
        if (rx.medication.trim()) {
          await api.prescriptions.create({
            patient: appt.patient,
            professional: appt.professional,
            medication: rx.medication,
            dose: rx.dose || null,
            frequency: rx.frequency || null,
            duration: rx.duration || null,
            notes: rx.notes || null,
          } as any);
        }
      }

      toast({ title: "Registro salvo com sucesso" });
      fetchAppt();
    } catch (err: unknown) {
      toast({ title: "Erro ao salvar", description: err instanceof Error ? err.message : "", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleFinish = async () => {
    if (!appt) return;
    if (form.complaint || form.evolution || form.diagnosis || rxList.length > 0) {
      await handleSave();
    }
    await api.appointments.update(appt.id, {
      status: "atendido",
      attendance_finished_at: new Date().toISOString(),
    });
    toast({ title: "Atendimento encerrado", description: "Paciente recebeu alta." });
    navigate("/fila");
  };

  const printPrescription = () => {
    if (!appt || rxList.length === 0) return;
    const html = `<html><head><title>Prescrição Médica</title>
    <style>body{font-family:'Segoe UI',sans-serif;padding:40px;max-width:700px;margin:0 auto;color:#333}
    h1{font-size:20px;text-align:center;border-bottom:2px solid #333;padding-bottom:10px}
    .info{display:flex;justify-content:space-between;margin:10px 0;font-size:13px}
    .rx-item{margin:12px 0;padding:10px;border:1px solid #ddd;border-radius:4px}
    .rx-med{font-weight:bold;font-size:15px}.rx-detail{font-size:12px;color:#666;margin-top:4px}
    .footer{margin-top:60px;text-align:center;font-size:13px}.sig{border-top:1px solid #333;display:inline-block;padding-top:5px;min-width:300px}
    @media print{body{padding:20px}}</style></head><body>
    <h1>${clinicName}</h1>
    <p style="text-align:center;font-size:16px;font-weight:bold">PRESCRIÇÃO MÉDICA</p>
    <div class="info"><span><b>Paciente:</b> ${patient?.name}</span><span><b>Data:</b> ${new Date().toLocaleDateString("pt-BR")}</span></div>
    <hr/>
    ${rxList.filter(r => r.medication.trim()).map((rx, i) => `
      <div class="rx-item"><div class="rx-med">${i + 1}. ${rx.medication}</div>
      <div class="rx-detail">${[rx.dose && `Dose: ${rx.dose}`, rx.frequency && `Frequência: ${rx.frequency}`, rx.duration && `Duração: ${rx.duration}`].filter(Boolean).join(" | ")}</div>
      ${rx.notes ? `<div class="rx-detail">Obs: ${rx.notes}</div>` : ""}</div>`).join("")}
    <div class="footer"><br/><br/><div class="sig">${professional?.name || "Médico"}<br/>${professional?.crm ? `CRM: ${professional.crm}` : ""}</div></div>
    </body></html>`;
    const w = window.open("", "_blank");
    w?.document.write(html); w?.document.close(); w?.print();
  };

  const printAtestado = () => {
    if (!appt || !atestado.dias) return;
    const html = `<html><head><title>Atestado Médico</title>
    <style>body{font-family:'Segoe UI',sans-serif;padding:40px;max-width:700px;margin:0 auto;color:#333}
    h1{font-size:20px;text-align:center;border-bottom:2px solid #333;padding-bottom:10px}
    .content{margin:30px 0;line-height:1.8;font-size:14px}
    .footer{margin-top:60px;text-align:center;font-size:13px}.sig{border-top:1px solid #333;display:inline-block;padding-top:5px;min-width:300px}
    @media print{body{padding:20px}}</style></head><body>
    <h1>${clinicName}</h1>
    <p style="text-align:center;font-size:16px;font-weight:bold">ATESTADO MÉDICO</p>
    <div class="content">
    <p>Atesto para os devidos fins que o(a) paciente <b>${patient?.name}</b>
    esteve sob cuidados médicos e necessita de afastamento de suas atividades por
    <b>${atestado.dias} dia(s)</b>.</p>
    <p><b>Data de início:</b> ${atestado.inicio ? new Date(atestado.inicio + "T12:00:00").toLocaleDateString("pt-BR") : "—"}</p>
    <p><b>Data de retorno:</b> ${atestado.retorno ? new Date(atestado.retorno + "T12:00:00").toLocaleDateString("pt-BR") : "—"}</p>
    ${atestado.observacoes ? `<p><b>Observações:</b> ${atestado.observacoes}</p>` : ""}
    </div>
    <p style="font-size:13px">${new Date().toLocaleDateString("pt-BR")}</p>
    <div class="footer"><br/><br/><div class="sig">${professional?.name || "Médico"}<br/>${professional?.crm ? `CRM: ${professional.crm}` : ""}</div></div>
    </body></html>`;
    const w = window.open("", "_blank");
    w?.document.write(html); w?.document.close(); w?.print();
  };

  if (!appt) return <div className="flex items-center justify-center h-64"><div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" /></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3 flex-wrap">
        <Button variant="ghost" size="sm" onClick={() => navigate("/fila")}><ArrowLeft className="h-4 w-4 mr-1" />Voltar</Button>
        <h1 className="module-title flex-1">Prontuário — Atendimento</h1>
        <Badge className="bg-primary/10 text-primary">{appt.status === "em_atendimento" ? "Em Atendimento" : appt.status}</Badge>
        {appt.attendance_started_at && (
          <Badge variant="outline" className="font-mono text-sm gap-1">
            <Timer className="h-3 w-3" />{formatTimer(elapsed)}
          </Badge>
        )}
      </div>

      {/* Patient info card */}
      <div className="stat-card">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Stethoscope className="h-6 w-6" />
          </div>
          <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm">
            <div><span className="text-muted-foreground text-xs block">Paciente</span><span className="font-semibold">{patient?.name || appt.patient_name}</span></div>
            <div><span className="text-muted-foreground text-xs block">ID</span><span className="font-mono">#{String(appt.patient).padStart(6, "0")}</span></div>
            <div><span className="text-muted-foreground text-xs block">Profissional</span><span>{professional?.name || appt.professional_name}{professional?.crm ? ` (CRM: ${professional.crm})` : ""}</span></div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 text-xs text-muted-foreground">
          <span>CPF: {patient?.cpf || "—"}</span>
          <span>Nascimento: {patient?.birth_date || "—"}</span>
          <span>Sexo: {patient?.sex || "—"}</span>
          <span>Convênio: {patient?.insurance || "—"}</span>
        </div>
      </div>

      <Tabs defaultValue="atendimento">
        <TabsList className="w-full sm:w-auto flex-wrap">
          <TabsTrigger value="atendimento" className="flex items-center gap-1"><FileText className="h-3 w-3" />Evolução</TabsTrigger>
          <TabsTrigger value="prescricao" className="flex items-center gap-1"><Pill className="h-3 w-3" />Prescrição</TabsTrigger>
          <TabsTrigger value="atestado" className="flex items-center gap-1"><Calendar className="h-3 w-3" />Atestado</TabsTrigger>
          <TabsTrigger value="historico" className="flex items-center gap-1"><Stethoscope className="h-3 w-3" />Histórico ({history.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="atendimento" className="space-y-4 mt-4">
          <div className="grid gap-4">
            <div className="space-y-1"><Label>Queixa Principal</Label><Textarea rows={2} value={form.complaint} onChange={(e) => setForm({ ...form, complaint: e.target.value })} placeholder="Motivo da consulta..." /></div>
            <div className="space-y-1"><Label>Evolução Clínica</Label><Textarea rows={4} value={form.evolution} onChange={(e) => setForm({ ...form, evolution: e.target.value })} placeholder="Descrição da avaliação clínica..." /></div>
            <div className="space-y-1"><Label>Diagnóstico</Label><Input value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} placeholder="CID / Diagnóstico..." /></div>
            <div className="space-y-1"><Label>Observações</Label><Textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Exames solicitados, orientações..." /></div>
          </div>
        </TabsContent>

        <TabsContent value="prescricao" className="space-y-4 mt-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Medicamentos</h3>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={addRxItem}><Plus className="h-3 w-3 mr-1" />Adicionar</Button>
              {rxList.length > 0 && <Button size="sm" variant="outline" onClick={printPrescription}><Printer className="h-3 w-3 mr-1" />Imprimir</Button>}
            </div>
          </div>
          {rxList.length === 0 && <p className="text-center py-6 text-muted-foreground text-sm">Clique em "Adicionar" para incluir medicamentos na prescrição.</p>}
          {rxList.map((rx, i) => (
            <div key={i} className="stat-card space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground">Medicamento {i + 1}</span>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0 text-destructive" onClick={() => removeRxItem(i)}><Trash2 className="h-3 w-3" /></Button>
              </div>
              <div className="space-y-1"><Label className="text-xs">Medicamento *</Label><Input value={rx.medication} onChange={(e) => updateRxItem(i, "medication", e.target.value)} placeholder="Nome do medicamento..." /></div>
              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1"><Label className="text-xs">Dose</Label><Input value={rx.dose} onChange={(e) => updateRxItem(i, "dose", e.target.value)} placeholder="Ex: 500mg" /></div>
                <div className="space-y-1"><Label className="text-xs">Frequência</Label><Input value={rx.frequency} onChange={(e) => updateRxItem(i, "frequency", e.target.value)} placeholder="Ex: 8/8h" /></div>
                <div className="space-y-1"><Label className="text-xs">Duração</Label><Input value={rx.duration} onChange={(e) => updateRxItem(i, "duration", e.target.value)} placeholder="Ex: 7 dias" /></div>
              </div>
              <div className="space-y-1"><Label className="text-xs">Observações</Label><Input value={rx.notes} onChange={(e) => updateRxItem(i, "notes", e.target.value)} placeholder="Tomar após refeições..." /></div>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="atestado" className="space-y-4 mt-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-sm">Atestado Médico</h3>
            {atestado.dias && <Button size="sm" variant="outline" onClick={printAtestado}><Printer className="h-3 w-3 mr-1" />Imprimir Atestado</Button>}
          </div>
          <div className="grid gap-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1"><Label>Dias de afastamento</Label><Input type="number" value={atestado.dias} onChange={(e) => setAtestado({ ...atestado, dias: e.target.value })} placeholder="Ex: 3" /></div>
              <div className="space-y-1"><Label>Data início</Label><Input type="date" value={atestado.inicio} onChange={(e) => setAtestado({ ...atestado, inicio: e.target.value })} /></div>
              <div className="space-y-1"><Label>Data retorno</Label><Input type="date" value={atestado.retorno} onChange={(e) => setAtestado({ ...atestado, retorno: e.target.value })} /></div>
            </div>
            <div className="space-y-1"><Label>Observações médicas</Label><Textarea rows={3} value={atestado.observacoes} onChange={(e) => setAtestado({ ...atestado, observacoes: e.target.value })} placeholder="Observações adicionais..." /></div>
          </div>
        </TabsContent>

        <TabsContent value="historico" className="space-y-3 mt-4">
          {history.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">Nenhum registro anterior.</p>
          ) : history.map(r => (
            <div key={r.id} className="stat-card cursor-pointer hover:shadow-md transition-shadow" onClick={() => setViewRecord(r)}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-muted-foreground">{new Date(r.record_date).toLocaleDateString("pt-BR")}</span>
                <span className="text-xs text-muted-foreground">{r.professional_name}</span>
              </div>
              {r.chief_complaint && <p className="text-sm"><span className="font-semibold text-muted-foreground">Queixa:</span> {r.chief_complaint}</p>}
              {r.diagnosis && <p className="text-sm mt-1"><span className="font-semibold text-muted-foreground">Diagnóstico:</span> {r.diagnosis}</p>}
            </div>
          ))}
        </TabsContent>
      </Tabs>

      {/* Botões de ação */}
      <div className="flex gap-3 flex-wrap border-t pt-4">
        <Button onClick={handleSave} disabled={saving} variant="outline"><Save className="h-4 w-4 mr-1" />Salvar Rascunho</Button>
        <Button onClick={handleFinish} className="bg-accent hover:bg-accent/90"><CheckCircle2 className="h-4 w-4 mr-1" />Encerrar Atendimento / Alta</Button>
      </div>

      {/* Modal histórico */}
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
              {historyPrescriptions[viewRecord.record_date?.split("T")[0]]?.length > 0 && (
                <div className="border-t pt-3 mt-3">
                  <p className="font-semibold text-muted-foreground mb-2 flex items-center gap-1"><Pill className="h-3 w-3" />Prescrições vinculadas</p>
                  {historyPrescriptions[viewRecord.record_date?.split("T")[0]].map((rx: any) => (
                    <div key={rx.id} className="bg-muted/50 rounded p-2 mb-1 text-xs">
                      <p className="font-medium">{rx.medication}</p>
                      <p className="text-muted-foreground">{[rx.dose, rx.frequency, rx.duration].filter(Boolean).join(" | ")}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
