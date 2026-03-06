import { useState } from "react";
import { Save, Monitor, QrCode, Activity, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";

/**
 * ConfiguracoesPage - Configurações locais da clínica.
 *
 * Nota: as configurações são salvas no localStorage enquanto o backend
 * Django não implementa um endpoint de `system_settings`.
 * Isso é suficiente para o MVP — configurações por dispositivo/browser.
 */

const SETTINGS_KEY = "meditrace_settings";

function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
  } catch { return {}; }
}

function saveSettings(data: Record<string, unknown>) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(data));
}

export default function ConfiguracoesPage() {
  const saved = loadSettings();
  const [callPanel, setCallPanel] = useState(saved.callPanel !== false);
  const [qrCode, setQrCode] = useState(saved.qrCode !== false);
  const [triageEnabled, setTriageEnabled] = useState(saved.triageEnabled === true);
  const [clinicName, setClinicName] = useState(saved.clinicName || "MEDTRACE Clínica");
  const { toast } = useToast();

  const handleSave = () => {
    saveSettings({ callPanel, qrCode, triageEnabled, clinicName });
    toast({ title: "Configurações salvas" });
  };

  const settingsItems = [
    { icon: Monitor, label: "Painel de Chamada", desc: "Exibir painel de chamada de pacientes em TV/monitor", checked: callPanel, onChange: setCallPanel },
    { icon: QrCode, label: "QR Code de Atendimento", desc: "Gerar QR Code ao confirmar presença do paciente", checked: qrCode, onChange: setQrCode },
    { icon: Activity, label: "Triagem antes do atendimento", desc: "Habilitar etapa de triagem (sinais vitais) antes de enviar o paciente para a fila do médico", checked: triageEnabled, onChange: setTriageEnabled },
  ];

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <h1 className="module-title">Configurações</h1>

      {/* Identidade da instituição */}
      <div className="stat-card space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Building2 className="h-5 w-5 text-primary" />
          <h2 className="font-semibold">Identidade da Instituição</h2>
        </div>
        <div className="space-y-1">
          <Label>Nome da Clínica / Instituição</Label>
          <Input value={clinicName} onChange={(e) => setClinicName(e.target.value)} placeholder="Ex: Clínica MedTrace" />
          <p className="text-xs text-muted-foreground">O nome aparecerá nas impressões de prescrição e atestado.</p>
        </div>
      </div>

      {/* Switches */}
      <div className="stat-card space-y-6">
        {settingsItems.map((item) => (
          <div key={item.label} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <item.icon className="h-5 w-5 text-primary" />
              <div>
                <Label className="text-sm font-semibold">{item.label}</Label>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
            </div>
            <Switch checked={item.checked} onCheckedChange={item.onChange} />
          </div>
        ))}
      </div>

      <Button onClick={handleSave}><Save className="h-4 w-4 mr-2" />Salvar Configurações</Button>
    </div>
  );
}
