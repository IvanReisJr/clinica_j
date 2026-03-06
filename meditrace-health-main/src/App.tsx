import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import AppLayout from "@/components/AppLayout";
import ProtectedRoute from "@/components/ProtectedRoute";
import LoginPage from "@/pages/LoginPage";
import DashboardPage from "@/pages/DashboardPage";
import PacientesPage from "@/pages/PacientesPage";
import ProfissionaisPage from "@/pages/ProfissionaisPage";
import AgendaPage from "@/pages/AgendaPage";
import FilaAtendimentoPage from "@/pages/FilaAtendimentoPage";
import AtendimentoPage from "@/pages/AtendimentoPage";
import ProntuarioPage from "@/pages/ProntuarioPage";
import PrescricaoPage from "@/pages/PrescricaoPage";
import MedicamentosPage from "@/pages/MedicamentosPage";
import KardexPage from "@/pages/KardexPage";
import RelatoriosPage from "@/pages/RelatoriosPage";
import UsuariosPage from "@/pages/UsuariosPage";
import PainelChamadaPage from "@/pages/PainelChamadaPage";
import ConfiguracoesPage from "@/pages/ConfiguracoesPage";
import TriagemPage from "@/pages/TriagemPage";
import NotFound from "@/pages/NotFound";

const queryClient = new QueryClient();

function ProtectedLayout({ children }: { children: React.ReactNode }) {
  return (
    <ProtectedRoute>
      <AppLayout>{children}</AppLayout>
    </ProtectedRoute>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/dashboard" element={<ProtectedLayout><DashboardPage /></ProtectedLayout>} />
            <Route path="/pacientes" element={<ProtectedLayout><PacientesPage /></ProtectedLayout>} />
            <Route path="/profissionais" element={<ProtectedLayout><ProfissionaisPage /></ProtectedLayout>} />
            <Route path="/agenda" element={<ProtectedLayout><AgendaPage /></ProtectedLayout>} />
            <Route path="/fila" element={<ProtectedLayout><FilaAtendimentoPage /></ProtectedLayout>} />
            <Route path="/atendimento/:id" element={<ProtectedLayout><AtendimentoPage /></ProtectedLayout>} />
            <Route path="/prontuario" element={<ProtectedLayout><ProntuarioPage /></ProtectedLayout>} />
            <Route path="/prescricao" element={<ProtectedLayout><PrescricaoPage /></ProtectedLayout>} />
            <Route path="/medicamentos" element={<ProtectedLayout><MedicamentosPage /></ProtectedLayout>} />
            <Route path="/kardex" element={<ProtectedLayout><KardexPage /></ProtectedLayout>} />
            <Route path="/relatorios" element={<ProtectedLayout><RelatoriosPage /></ProtectedLayout>} />
            <Route path="/usuarios" element={<ProtectedLayout><UsuariosPage /></ProtectedLayout>} />
            <Route path="/triagem" element={<ProtectedLayout><TriagemPage /></ProtectedLayout>} />
            <Route path="/painel" element={<PainelChamadaPage />} />
            <Route path="/configuracoes" element={<ProtectedLayout><ConfiguracoesPage /></ProtectedLayout>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
