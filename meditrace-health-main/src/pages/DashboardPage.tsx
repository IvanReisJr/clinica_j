import { useState, useEffect } from "react";
import { CalendarDays, Users, Pill, AlertTriangle, Clock, Activity, Zap, Timer, BarChart3 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { api } from "@/integrations/django/client";
import { differenceInMinutes, format, startOfMonth, endOfMonth, subMonths } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Stat { label: string; value: string; icon: React.ElementType; color: string; }

export default function DashboardPage() {
  const [stats, setStats] = useState<Stat[]>([]);
  const [monthlyData, setMonthlyData] = useState<{ month: string; total: number }[]>([]);
  const [statusData, setStatusData] = useState<{ name: string; value: number; color: string }[]>([]);
  const [avgWait, setAvgWait] = useState(0);
  const [avgAttendance, setAvgAttendance] = useState(0);
  const [encaixesToday, setEncaixesToday] = useState(0);
  const [atendidosHoje, setAtendidosHoje] = useState(0);
  const [todayByDoctor, setTodayByDoctor] = useState<{ name: string; total: number }[]>([]);

  useEffect(() => { fetchDashboard(); }, []);

  const fetchDashboard = async () => {
    const today = new Date().toISOString().split("T")[0];

    // Buscar dados base em paralelo (evita N+1)
    const [todayApptsData, patientsData, medsData] = await Promise.all([
      api.appointments.list({ date: today, page_size: "500" }),
      api.patients.list({ page_size: "1" }),   // só conta
      api.medications.list({ page_size: "1" }), // só conta
    ]);

    const todayAppts = todayApptsData.results as any[];
    const patientCount = patientsData.count;
    const medCount = medsData.count;

    // Calcular vencimentos próximos (30 dias) localmente
    const medsAll = (await api.medications.list({ page_size: "500" })).results as any[];
    const cutoff = new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0];
    const expiringCount = medsAll.filter(m => m.expiry_date && m.expiry_date > today && m.expiry_date <= cutoff).length;

    setStats([
      { label: "Consultas Hoje", value: String(todayAppts.length), icon: CalendarDays, color: "text-primary" },
      { label: "Pacientes Cadastrados", value: String(patientCount), icon: Users, color: "text-accent" },
      { label: "Medicamentos em Estoque", value: String(medCount), icon: Pill, color: "text-info" },
      { label: "Alertas de Validade", value: String(expiringCount), icon: AlertTriangle, color: "text-warning" },
    ]);

    // Estatísticas do dia
    const atendidos = todayAppts.filter((a: any) => a.status === "atendido");
    const encaixes = todayAppts.filter((a: any) => a.is_encaixe);
    setEncaixesToday(encaixes.length);
    setAtendidosHoje(atendidos.length);

    // Tempo médio de espera (confirmado → início)
    const waits = atendidos
      .filter((a: any) => a.confirmed_at && a.attendance_started_at)
      .map((a: any) => differenceInMinutes(new Date(a.attendance_started_at), new Date(a.confirmed_at)));
    setAvgWait(waits.length ? Math.round(waits.reduce((s: number, v: number) => s + v, 0) / waits.length) : 0);

    // Tempo médio de atendimento
    const atts = atendidos
      .filter((a: any) => a.attendance_started_at && a.attendance_finished_at)
      .map((a: any) => differenceInMinutes(new Date(a.attendance_finished_at), new Date(a.attendance_started_at)));
    setAvgAttendance(atts.length ? Math.round(atts.reduce((s: number, v: number) => s + v, 0) / atts.length) : 0);

    // Atendidos por médico hoje
    const byDoc: Record<string, number> = {};
    atendidos.forEach((a: any) => {
      const name = a.professional_name || "Sem médico";
      byDoc[name] = (byDoc[name] || 0) + 1;
    });
    setTodayByDoctor(Object.entries(byDoc).map(([name, total]) => ({ name, total })));

    // Distribuição de status
    const statusCounts: Record<string, number> = {};
    todayAppts.forEach((a: any) => { statusCounts[a.status] = (statusCounts[a.status] || 0) + 1; });
    const colorMap: Record<string, string> = {
      atendido: "hsl(152, 55%, 42%)", confirmado: "hsl(210, 80%, 55%)", agendado: "hsl(210, 25%, 70%)",
      aguardando: "hsl(38, 92%, 50%)", em_atendimento: "hsl(210, 80%, 45%)", triagem: "hsl(270, 60%, 55%)",
      faltou: "hsl(0, 72%, 51%)", cancelado: "hsl(210, 15%, 50%)",
    };
    const labelMap: Record<string, string> = {
      atendido: "Atendido", confirmado: "Confirmado", agendado: "Agendado",
      aguardando: "Aguardando", em_atendimento: "Em Atend.", triagem: "Triagem",
      faltou: "Faltou", cancelado: "Cancelado",
    };
    setStatusData(Object.entries(statusCounts).map(([k, v]) => ({ name: labelMap[k] || k, value: v, color: colorMap[k] || "hsl(210, 15%, 50%)" })));

    // Dados mensais (últimos 6 meses) — busca em paralelo, não sequencial
    const monthRanges = Array.from({ length: 6 }, (_, i) => {
      const d = subMonths(new Date(), 5 - i);
      return { label: format(d, "MMM", { locale: ptBR }), start: format(startOfMonth(d), "yyyy-MM-dd"), end: format(endOfMonth(d), "yyyy-MM-dd") };
    });

    const monthCounts = await Promise.all(
      monthRanges.map(({ start, end }) =>
        api.appointments.list({ date__gte: start, date__lte: end, page_size: "1" } as any)
          .then(r => r.count)
          .catch(() => 0)
      )
    );
    setMonthlyData(monthRanges.map(({ label }, i) => ({ month: label, total: monthCounts[i] })));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="module-title">Dashboard</h1>

      {/* Cards de stat */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="stat-card flex items-start gap-4">
            <div className={`rounded-lg bg-muted p-2.5 ${s.color}`}>
              <s.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-bold font-heading">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Indicadores de produtividade */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="stat-card text-center">
          <Clock className="h-5 w-5 mx-auto text-warning mb-1" />
          <p className="text-2xl font-bold font-heading">{avgWait}<span className="text-sm font-normal text-muted-foreground">min</span></p>
          <p className="text-[11px] text-muted-foreground">Tempo Médio Espera</p>
        </div>
        <div className="stat-card text-center">
          <Timer className="h-5 w-5 mx-auto text-primary mb-1" />
          <p className="text-2xl font-bold font-heading">{avgAttendance}<span className="text-sm font-normal text-muted-foreground">min</span></p>
          <p className="text-[11px] text-muted-foreground">Tempo Médio Atendimento</p>
        </div>
        <div className="stat-card text-center">
          <Zap className="h-5 w-5 mx-auto text-warning mb-1" />
          <p className="text-2xl font-bold font-heading">{encaixesToday}</p>
          <p className="text-[11px] text-muted-foreground">Encaixes Hoje</p>
        </div>
        <div className="stat-card text-center">
          <Activity className="h-5 w-5 mx-auto text-accent mb-1" />
          <p className="text-2xl font-bold font-heading">{atendidosHoje}</p>
          <p className="text-[11px] text-muted-foreground">Atendidos Hoje</p>
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="table-container p-5">
          <h2 className="text-sm font-semibold font-heading mb-4">Consultas por Mês</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyData}>
              <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="total" fill="hsl(210, 80%, 45%)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="table-container p-5">
          <h2 className="text-sm font-semibold font-heading mb-4">Status das Consultas (Hoje)</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                {statusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Atendimentos por médico hoje */}
      {todayByDoctor.length > 0 && (
        <div className="table-container p-5">
          <h2 className="text-sm font-semibold font-heading mb-4 flex items-center gap-2"><BarChart3 className="h-4 w-4 text-primary" />Atendimentos por Profissional (Hoje)</h2>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={todayByDoctor} layout="vertical">
              <XAxis type="number" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} width={120} />
              <Tooltip />
              <Bar dataKey="total" fill="hsl(152, 55%, 42%)" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
