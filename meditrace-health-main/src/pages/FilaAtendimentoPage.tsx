import { useState, useEffect } from "react";
import { Clock, Play, AlertTriangle, Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { api } from "@/integrations/django/client";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { differenceInMinutes } from "date-fns";

interface QueueItem {
  id: number;
  appointment_time: string;
  appointment_date: string;
  status: string;
  is_encaixe: boolean;
  confirmed_at: string | null;
  attendance_started_at: string | null;
  patient: number;
  patient_name: string;
  professional: number;
  professional_name: string;
}

function getWaitMinutes(item: QueueItem): number {
  try {
    const base = item.confirmed_at
      ? new Date(item.confirmed_at)
      : new Date(`${item.appointment_date}T${item.appointment_time}`);
    return differenceInMinutes(new Date(), base);
  } catch { return 0; }
}

function waitColor(mins: number): string {
  if (mins > 20) return "text-destructive font-bold";
  if (mins > 10) return "text-warning font-semibold";
  return "text-muted-foreground";
}

function waitBg(mins: number): string {
  if (mins > 20) return "border-l-4 border-l-destructive bg-destructive/5";
  if (mins > 10) return "border-l-4 border-l-warning bg-warning/5";
  return "";
}

export default function FilaAtendimentoPage() {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [inProgress, setInProgress] = useState<QueueItem[]>([]);
  const [, setTick] = useState(0);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchQueue();
    // Polling a cada 5s (substitui o realtime do Supabase)
    const dataInterval = setInterval(fetchQueue, 5000);
    const tickInterval = setInterval(() => setTick(t => t + 1), 15000);
    return () => { clearInterval(dataInterval); clearInterval(tickInterval); };
  }, []);

  const fetchQueue = async () => {
    const today = new Date().toISOString().split("T")[0];
    try {
      // Busca aguardando e em_atendimento do dia de hoje
      const [waiting, inProgressData] = await Promise.all([
        api.appointments.list({ date: today, status: "aguardando", ordering: "appointment_time", page_size: "100" }),
        api.appointments.list({ date: today, status: "em_atendimento", ordering: "appointment_time", page_size: "50" }),
      ]);
      setQueue(waiting.results as QueueItem[]);
      setInProgress(inProgressData.results as QueueItem[]);
    } catch {
      // Falha silenciosa no polling
    }
  };

  const startAttendance = async (item: QueueItem) => {
    try {
      await api.appointments.update(item.id, {
        status: "em_atendimento",
        attendance_started_at: new Date().toISOString(),
      });
      toast({ title: "Atendimento iniciado", description: item.patient_name });
      navigate(`/atendimento/${item.id}`);
    } catch (err: unknown) {
      toast({ title: "Erro ao iniciar atendimento", description: err instanceof Error ? err.message : "", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="module-header">
        <h1 className="module-title">Fila de Atendimento</h1>
        <Badge variant="secondary" className="text-sm">{queue.length} aguardando</Badge>
      </div>

      {/* Em atendimento */}
      {inProgress.length > 0 && (
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-primary flex items-center gap-2"><Play className="h-4 w-4" />Em Atendimento</h2>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {inProgress.map(item => {
              const startedAt = item.attendance_started_at
                ? differenceInMinutes(new Date(), new Date(item.attendance_started_at))
                : 0;
              return (
                <div key={item.id} className="stat-card border-primary/30">
                  <div className="flex items-center justify-between mb-2">
                    <Badge className="bg-primary/10 text-primary text-[10px]">Em Atendimento</Badge>
                    {startedAt > 0 && <span className="text-[10px] text-muted-foreground">⏱ {startedAt}min</span>}
                  </div>
                  <p className="font-semibold">{item.patient_name}</p>
                  <p className="text-xs text-muted-foreground">{item.professional_name}</p>
                  <Button size="sm" variant="outline" className="mt-3 w-full text-xs" onClick={() => navigate(`/atendimento/${item.id}`)}>
                    Abrir Prontuário
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Fila de espera */}
      <div className="space-y-2">
        <h2 className="text-sm font-semibold text-warning flex items-center gap-2"><Clock className="h-4 w-4" />Pacientes Aguardando</h2>
        {queue.length === 0 ? (
          <p className="text-center py-8 text-muted-foreground">Nenhum paciente aguardando.</p>
        ) : (
          <div className="table-container divide-y">
            {queue.map((item, i) => {
              const waitMins = getWaitMinutes(item);
              return (
                <div key={item.id} className={`flex items-center gap-3 px-4 py-3 text-sm ${waitBg(waitMins)}`}>
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-xs font-bold">{i + 1}</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">
                      {item.patient_name}
                      {item.is_encaixe && <Badge variant="outline" className="ml-2 text-[9px] border-warning text-warning">ENCAIXE</Badge>}
                    </p>
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground flex-wrap">
                      <span>🕐 {item.appointment_time?.slice(0, 5)}</span>
                      <span className={waitColor(waitMins)}>
                        {waitMins > 20 && <AlertTriangle className="inline h-3 w-3 mr-0.5" />}
                        Espera: {waitMins}min
                      </span>
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground hidden sm:block">{item.professional_name}</span>
                  <Button size="sm" onClick={() => startAttendance(item)} className="text-xs">
                    <Megaphone className="h-3 w-3 mr-1" />Chamar
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
