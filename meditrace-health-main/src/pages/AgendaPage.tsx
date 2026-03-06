import { useState, useEffect } from "react";
import { Plus, ChevronLeft, ChevronRight, CheckCircle, UserPlus, Zap, Filter, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, addDays, startOfWeek, isSameDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { api } from "@/integrations/django/client";
import { useToast } from "@/hooks/use-toast";

const statusOptions = ["agendado", "confirmado", "aguardando", "triagem", "em_atendimento", "atendido", "faltou", "cancelado"];
const statusLabels: Record<string, string> = {
  agendado: "Agendado", confirmado: "Confirmado", aguardando: "Aguardando", triagem: "Triagem",
  em_atendimento: "Em Atendimento", atendido: "Atendido", faltou: "Faltou", cancelado: "Cancelado",
};
const statusColor: Record<string, string> = {
  agendado: "bg-secondary text-secondary-foreground",
  confirmado: "bg-info/10 text-info",
  aguardando: "bg-warning/10 text-warning",
  triagem: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
  em_atendimento: "bg-primary/10 text-primary",
  atendido: "bg-accent/10 text-accent",
  faltou: "bg-destructive/10 text-destructive",
  cancelado: "bg-muted text-muted-foreground",
};

interface Appointment {
  id: number;
  patient: number;
  patient_name: string;
  professional: number;
  professional_name: string;
  appointment_date: string;
  appointment_time: string;
  status: string;
  notes: string | null;
  is_encaixe: boolean;
  confirmed_at: string | null;
}

interface Patient { id: number; name: string; cpf: string | null; sex: string | null; phone: string | null; birth_date: string | null; address: string | null; insurance: string | null; emergency_contact: string | null; }
interface Professional { id: number; name: string; }

const TRIAGE_ENABLED = false; // configurável futuramente via settings endpoint

export default function AgendaPage() {
  const [appts, setAppts] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [view, setView] = useState<"day" | "week">("day");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [open, setOpen] = useState(false);
  const [isEncaixe, setIsEncaixe] = useState(false);
  const [filterProf, setFilterProf] = useState<string>("all");
  const emptyForm = { patient: "", professional: "", date: format(new Date(), "yyyy-MM-dd"), time: "", status: "agendado", notes: "" };
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<number | null>(null);
  const [patientRegDialog, setPatientRegDialog] = useState<{ appt: Appointment; patient: Patient | null } | null>(null);
  const [patientForm, setPatientForm] = useState({ name: "", cpf: "", birth_date: "", sex: "", phone: "", address: "", insurance: "", emergency_contact: "" });
  const { toast } = useToast();

  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      const [apptData, patientData, profData] = await Promise.all([
        api.appointments.list({ ordering: "appointment_time", page_size: "200" }),
        api.patients.list({ ordering: "name", page_size: "500" }),
        api.professionals.list({ ordering: "name", page_size: "100" }),
      ]);
      setAppts(apptData.results as Appointment[]);
      setPatients(patientData.results as Patient[]);
      setProfessionals(profData.results as Professional[]);
    } catch {
      toast({ title: "Erro ao carregar agenda", variant: "destructive" });
    }
  };

  const dayAppts = appts
    .filter((a) => a.appointment_date === format(currentDate, "yyyy-MM-dd"))
    .filter((a) => filterProf === "all" || String(a.professional) === filterProf)
    .sort((a, b) => a.appointment_time.localeCompare(b.appointment_time));

  const handleSave = async () => {
    if (!form.patient || !form.date || !form.time) return;
    const payload: Record<string, unknown> = {
      patient: Number(form.patient),
      professional: form.professional ? Number(form.professional) : null,
      appointment_date: form.date,
      appointment_time: form.time,
      status: form.status,
      notes: form.notes || null,
    };
    if (isEncaixe && !editing) payload.is_encaixe = true;

    try {
      if (editing) {
        await api.appointments.update(editing, payload);
      } else {
        await api.appointments.create(payload);
      }
      setForm(emptyForm); setEditing(null); setOpen(false); setIsEncaixe(false);
      fetchData();
      toast({ title: editing ? "Consulta atualizada" : isEncaixe ? "Encaixe realizado" : "Consulta agendada" });
    } catch (err: unknown) {
      toast({ title: "Erro ao salvar", description: err instanceof Error ? err.message : "", variant: "destructive" });
    }
  };

  const handleDeleteAppt = async (id: number) => {
    if (!confirm("Deseja excluir esta consulta?")) return;
    await api.appointments.remove(id);
    fetchData();
    toast({ title: "Consulta excluída" });
  };

  const handleConfirmPresence = async (appt: Appointment) => {
    const patient = patients.find(p => p.id === appt.patient);
    if (patient && (!patient.cpf || !patient.sex || !patient.phone)) {
      setPatientRegDialog({ appt, patient });
      setPatientForm({ name: patient.name || "", cpf: patient.cpf || "", birth_date: patient.birth_date || "", sex: patient.sex || "", phone: patient.phone || "", address: patient.address || "", insurance: patient.insurance || "", emergency_contact: patient.emergency_contact || "" });
      return;
    }
    await confirmAndSetNext(appt.id);
  };

  const confirmAndSetNext = async (apptId: number) => {
    const nextStatus = TRIAGE_ENABLED ? "triagem" : "aguardando";
    await api.appointments.update(apptId, { status: nextStatus, confirmed_at: new Date().toISOString() });
    fetchData();
    toast({ title: "Presença confirmada", description: TRIAGE_ENABLED ? "Paciente encaminhado para triagem." : "Paciente na fila de atendimento." });
  };

  const handleSavePatientAndConfirm = async () => {
    if (!patientRegDialog) return;
    const { appt, patient } = patientRegDialog;
    if (!patientForm.name || !patientForm.cpf || !patientForm.sex || !patientForm.phone) {
      toast({ title: "Preencha os campos obrigatórios", variant: "destructive" });
      return;
    }
    if (patient) {
      await api.patients.update(patient.id, { name: patientForm.name, cpf: patientForm.cpf, birth_date: patientForm.birth_date || null, sex: patientForm.sex, phone: patientForm.phone, address: patientForm.address || null, insurance: patientForm.insurance || null, emergency_contact: patientForm.emergency_contact || null });
    }
    setPatientRegDialog(null);
    await confirmAndSetNext(appt.id);
    fetchData();
  };

  const openEdit = (a: Appointment) => {
    setForm({ patient: String(a.patient), professional: String(a.professional), date: a.appointment_date, time: a.appointment_time, status: a.status, notes: a.notes || "" });
    setEditing(a.id); setOpen(true);
  };

  const openEncaixe = () => {
    setIsEncaixe(true);
    setForm({ patient: "", professional: "", date: format(currentDate, "yyyy-MM-dd"), time: "", status: "agendado", notes: "Encaixe" });
    setOpen(true);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="module-header flex-wrap gap-2">
        <h1 className="module-title">Agenda</h1>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant={view === "day" ? "default" : "outline"} size="sm" onClick={() => setView("day")}>Dia</Button>
          <Button variant={view === "week" ? "default" : "outline"} size="sm" onClick={() => setView("week")}>Semana</Button>
          <Button variant="outline" size="sm" onClick={openEncaixe} className="border-warning text-warning hover:bg-warning/10">
            <Zap className="h-4 w-4 mr-1" />Encaixar
          </Button>
          <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) { setForm(emptyForm); setEditing(null); setIsEncaixe(false); } }}>
            <DialogTrigger asChild><Button size="sm" onClick={() => setForm(emptyForm)}><Plus className="h-4 w-4 mr-1" />Nova Consulta</Button></DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  {isEncaixe && <Zap className="h-5 w-5 text-warning" />}
                  {editing ? "Editar" : isEncaixe ? "Encaixar" : "Nova"} Consulta
                </DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-2">
                <div className="space-y-1">
                  <Label>Paciente *</Label>
                  <Select value={form.patient} onValueChange={(v) => setForm({ ...form, patient: v })}>
                    <SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger>
                    <SelectContent>{patients.map(p => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1">
                  <Label>Profissional</Label>
                  <Select value={form.professional} onValueChange={(v) => setForm({ ...form, professional: v })}>
                    <SelectTrigger><SelectValue placeholder="Selecione o profissional..." /></SelectTrigger>
                    <SelectContent>
                      {professionals.length === 0 && <SelectItem value="_none" disabled>Nenhum profissional</SelectItem>}
                      {professionals.map(p => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1"><Label>Data *</Label><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
                  <div className="space-y-1"><Label>Hora *</Label><Input type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} /></div>
                </div>
                <div className="space-y-1">
                  <Label>Status</Label>
                  <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{statusOptions.map(s => <SelectItem key={s} value={s}>{statusLabels[s]}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-1"><Label>Observação</Label><Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
              </div>
              <Button onClick={handleSave} className="w-full">Salvar</Button>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filter + Date nav */}
      <div className="flex items-center gap-4 flex-wrap">
        <Button variant="outline" size="icon" onClick={() => setCurrentDate(addDays(currentDate, view === "day" ? -1 : -7))}><ChevronLeft className="h-4 w-4" /></Button>
        <span className="font-semibold font-heading text-sm sm:text-base">
          {view === "day"
            ? format(currentDate, "EEEE, dd 'de' MMMM", { locale: ptBR })
            : `${format(weekStart, "dd/MM")} — ${format(addDays(weekStart, 6), "dd/MM/yyyy")}`}
        </span>
        <Button variant="outline" size="icon" onClick={() => setCurrentDate(addDays(currentDate, view === "day" ? 1 : 7))}><ChevronRight className="h-4 w-4" /></Button>
        <Button variant="ghost" size="sm" onClick={() => setCurrentDate(new Date())}>Hoje</Button>

        {professionals.length > 0 && (
          <Select value={filterProf} onValueChange={setFilterProf}>
            <SelectTrigger className="w-[180px] h-8 text-xs">
              <Filter className="h-3 w-3 mr-1" /><SelectValue placeholder="Todos profissionais" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos profissionais</SelectItem>
              {professionals.map(p => <SelectItem key={p.id} value={String(p.id)}>{p.name}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
      </div>

      {view === "day" ? (
        <div className="table-container divide-y">
          {dayAppts.length === 0 && <p className="px-5 py-8 text-center text-muted-foreground">Nenhuma consulta neste dia.</p>}
          {dayAppts.map((a) => (
            <div key={a.id} className={`flex items-center gap-2 sm:gap-4 px-3 sm:px-5 py-3 text-sm hover:bg-muted/30 transition-colors ${a.is_encaixe ? "border-l-4 border-l-warning bg-warning/5" : ""}`}>
              <span className="font-mono text-muted-foreground w-12 text-xs sm:text-sm">{a.appointment_time?.slice(0, 5)}</span>
              <div className="flex-1 min-w-0">
                <span className="font-medium block truncate">
                  {a.patient_name || "—"}
                  {a.is_encaixe && <Badge variant="outline" className="ml-2 text-[9px] border-warning text-warning">ENCAIXE</Badge>}
                </span>
              </div>
              <span className="text-muted-foreground hidden sm:block text-xs">{a.professional_name || "—"}</span>
              <Badge variant="secondary" className={`text-[10px] sm:text-[11px] ${statusColor[a.status] || ""}`}>{statusLabels[a.status] || a.status}</Badge>
              <div className="flex gap-1">
                {(a.status === "agendado" || a.status === "confirmado") && (
                  <Button variant="outline" size="sm" className="text-xs h-7 px-2" onClick={() => handleConfirmPresence(a)}>
                    <CheckCircle className="h-3 w-3 mr-1" />{a.status === "agendado" ? "Confirmar" : "Enviar p/ Fila"}
                  </Button>
                )}
                <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => openEdit(a)}>Editar</Button>
                <Button variant="ghost" size="sm" className="h-7 px-2 text-xs text-destructive hover:text-destructive" onClick={() => handleDeleteAppt(a.id)}>
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {weekDays.map((day) => {
            const dayItems = appts
              .filter((a) => a.appointment_date === format(day, "yyyy-MM-dd"))
              .filter((a) => filterProf === "all" || String(a.professional) === filterProf);
            const isToday = isSameDay(day, new Date());
            return (
              <div key={day.toISOString()} className={`table-container p-3 min-h-[100px] ${isToday ? "ring-2 ring-primary" : ""}`}>
                <p className={`text-xs font-semibold mb-2 ${isToday ? "text-primary" : "text-muted-foreground"}`}>
                  {format(day, "EEE dd", { locale: ptBR })}
                </p>
                {dayItems.map((a) => (
                  <div key={a.id} className={`text-[10px] sm:text-[11px] mb-1 p-1.5 rounded cursor-pointer hover:bg-muted transition-colors ${a.is_encaixe ? "bg-warning/10 border border-warning/30" : "bg-muted/50"}`} onClick={() => openEdit(a)}>
                    <span className="font-mono text-muted-foreground">{a.appointment_time?.slice(0, 5)}</span>{" "}
                    <span className="truncate">{a.patient_name}</span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {/* Patient registration dialog */}
      <Dialog open={!!patientRegDialog} onOpenChange={() => setPatientRegDialog(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><UserPlus className="h-5 w-5" />Cadastro Obrigatório do Paciente</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">Complete o cadastro para confirmar a presença.</p>
          <div className="grid gap-3 py-2">
            <div className="space-y-1"><Label>Nome completo *</Label><Input value={patientForm.name} onChange={(e) => setPatientForm({ ...patientForm, name: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>CPF *</Label><Input value={patientForm.cpf} onChange={(e) => setPatientForm({ ...patientForm, cpf: e.target.value })} /></div>
              <div className="space-y-1"><Label>Data Nascimento</Label><Input type="date" value={patientForm.birth_date} onChange={(e) => setPatientForm({ ...patientForm, birth_date: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label>Sexo *</Label>
                <Select value={patientForm.sex} onValueChange={(v) => setPatientForm({ ...patientForm, sex: v })}>
                  <SelectTrigger><SelectValue placeholder="Selecione" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="masculino">Masculino</SelectItem>
                    <SelectItem value="feminino">Feminino</SelectItem>
                    <SelectItem value="outro">Outro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1"><Label>Telefone *</Label><Input value={patientForm.phone} onChange={(e) => setPatientForm({ ...patientForm, phone: e.target.value })} /></div>
            </div>
            <div className="space-y-1"><Label>Endereço</Label><Input value={patientForm.address} onChange={(e) => setPatientForm({ ...patientForm, address: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1"><Label>Convênio</Label><Input value={patientForm.insurance} onChange={(e) => setPatientForm({ ...patientForm, insurance: e.target.value })} /></div>
              <div className="space-y-1"><Label>Contato Emergência</Label><Input value={patientForm.emergency_contact} onChange={(e) => setPatientForm({ ...patientForm, emergency_contact: e.target.value })} /></div>
            </div>
          </div>
          <Button onClick={handleSavePatientAndConfirm} className="w-full">Salvar e Confirmar Presença</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
