import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Monitor, Volume2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api } from "@/integrations/django/client";
import medtraceLogo from "@/assets/medtrace-logo.png";

interface CallItem {
  id: number;
  patient_name: string;
  professional_name: string;
}

export default function PainelChamadaPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<CallItem[]>([]);
  const [clock, setClock] = useState(new Date());

  useEffect(() => {
    fetchCalls();
    const dataInterval = setInterval(fetchCalls, 5000);
    const clockInterval = setInterval(() => setClock(new Date()), 1000);
    return () => { clearInterval(dataInterval); clearInterval(clockInterval); };
  }, []);

  const fetchCalls = async () => {
    const today = new Date().toISOString().split("T")[0];
    const data = await api.appointments.list({ date: today, status: "em_atendimento", ordering: "appointment_time", page_size: "20" });
    setItems(data.results as CallItem[]);
  };

  return (
    <div className="min-h-screen bg-[hsl(210,40%,7%)] text-white p-6 sm:p-10 overflow-hidden relative">
      <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard")} className="absolute top-4 left-4 text-white/50 hover:text-white hover:bg-white/10 z-10">
        <ArrowLeft className="h-4 w-4 mr-1" /> Voltar
      </Button>
      <div className="flex items-center justify-between mb-8 sm:mb-12">
        <div>
          <img src={medtraceLogo} alt="MedTrace" className="h-12 sm:h-16 brightness-0 invert" />
          <p className="text-sm sm:text-base text-white/50 mt-1">Painel de Chamada</p>
        </div>
        <div className="text-right">
          <p className="text-3xl sm:text-5xl font-mono font-bold text-white/90">
            {clock.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
          </p>
          <p className="text-sm text-white/40">
            {clock.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" })}
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-20">
          <Volume2 className="h-20 w-20 mx-auto text-white/10 mb-6" />
          <p className="text-2xl text-white/30">Aguardando chamadas...</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-12 gap-4 px-6 py-3 text-sm font-semibold text-white/50 uppercase tracking-wider">
            <div className="col-span-2">Senha</div>
            <div className="col-span-6">Paciente</div>
            <div className="col-span-4">Médico</div>
          </div>
          {items.map((item, i) => (
            <div key={item.id} className={`grid grid-cols-12 gap-4 items-center px-6 py-5 rounded-2xl transition-all ${i === 0 ? "bg-[hsl(210,80%,55%)]/20 border-2 border-[hsl(210,80%,55%)]/40 animate-pulse" : "bg-white/5 border border-white/10"}`}>
              <div className="col-span-2">
                <span className={`text-3xl sm:text-5xl font-bold font-mono ${i === 0 ? "text-[hsl(210,80%,55%)]" : "text-white/70"}`}>
                  {String(item.id).padStart(3, "0")}
                </span>
              </div>
              <div className="col-span-6">
                <p className={`text-xl sm:text-3xl font-semibold truncate ${i === 0 ? "text-white" : "text-white/80"}`}>
                  {item.patient_name}
                </p>
              </div>
              <div className="col-span-4">
                <p className="text-sm sm:text-base text-white/50 truncate">{item.professional_name}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
