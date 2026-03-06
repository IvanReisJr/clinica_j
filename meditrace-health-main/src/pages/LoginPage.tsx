import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import medtraceLogo from "@/assets/medtrace-logo.png";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authApi } from "@/integrations/django/client";
import { useToast } from "@/hooks/use-toast";

export default function LoginPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [showPass, setShowPass] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.login(username, password);
      navigate("/dashboard");
    } catch (err: unknown) {
      toast({ title: "Erro ao entrar", description: err instanceof Error ? err.message : "Credenciais inválidas.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Painel esquerdo */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 h-72 w-72 rounded-full bg-accent" />
          <div className="absolute bottom-20 right-10 h-96 w-96 rounded-full bg-primary-foreground" />
        </div>
        <div className="relative text-center px-12">
          <div className="bg-white/95 rounded-2xl p-6 inline-block mb-8 shadow-lg">
            <img src={medtraceLogo} alt="MedTrace" className="h-20 sm:h-24 object-contain" />
          </div>
          <p className="text-primary-foreground/70 text-base leading-relaxed max-w-md mx-auto">
            Gestão inteligente da sua clínica. Prontuário eletrônico, controle de medicamentos e agenda médica em um só lugar.
          </p>
        </div>
      </div>

      {/* Painel direito */}
      <div className="flex w-full lg:w-1/2 items-center justify-center px-6 bg-background">
        <div className="w-full max-w-sm">
          <div className="lg:hidden flex items-center justify-center mb-8">
            <img src={medtraceLogo} alt="MedTrace" className="h-10" />
          </div>

          <h2 className="text-2xl font-bold text-foreground font-heading">Bem-vindo de volta</h2>
          <p className="text-muted-foreground text-sm mt-1 mb-8">Acesse sua conta para continuar</p>

          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="username">Usuário</Label>
              <Input id="username" type="text" placeholder="seu.usuario" value={username} onChange={(e) => setUsername(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <div className="relative">
                <Input id="password" type={showPass ? "text" : "password"} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Aguarde..." : "Entrar"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
