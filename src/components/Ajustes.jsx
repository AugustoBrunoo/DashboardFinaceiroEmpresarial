import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { Settings, ArrowLeft, Lock, Eye, EyeOff, Loader2, CheckCircle2 } from 'lucide-react';

const Ajustes = () => {
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const isPasswordValid = newPassword.length >= 6;
  const doPasswordsMatch = newPassword === confirmPassword;
  const isFormValid = isPasswordValid && doPasswordsMatch && newPassword !== '';

  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (!isFormValid) return;

    setIsLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) {
        setErrorMsg(error.message);
      } else {
        setSuccessMsg('Senha alterada com sucesso! Redirecionando...');
        setTimeout(() => {
          navigate('/');
        }, 2000);
      }
    } catch (err) {
      setErrorMsg('Ocorreu um erro ao atualizar a senha. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B132B] text-white p-6 font-sans flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background Decorativo */}
      <div className="absolute top-[-10%] right-[-10%] w-96 h-96 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-96 h-96 bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-lg mx-4 relative z-10 animate-in fade-in zoom-in-95 duration-500">
        
        {/* Botão Voltar */}
        <button 
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6 sm:mb-8 group"
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium text-sm">Voltar ao Menu</span>
        </button>

        {/* Card Principal */}
        <div className="bg-[#1C2541]/80 backdrop-blur-xl border border-gray-700/50 rounded-3xl shadow-2xl p-6 sm:p-10 relative overflow-hidden">
          
          {/* Header do Card */}
          <div className="flex flex-col items-center mb-10 relative z-10">
            <div className="bg-blue-500/10 p-4 rounded-full mb-4 border border-blue-500/20 shadow-inner">
              <Settings className="w-8 h-8 text-blue-400" />
            </div>
            <h1 className="text-2xl font-bold text-gray-100 tracking-tight text-center">Configurações de Segurança</h1>
            <p className="text-gray-400 text-sm mt-2 text-center">Altere a senha de acesso da sua conta</p>
          </div>

          <form onSubmit={handleUpdatePassword} className="space-y-6 relative z-10">
            
            {/* Input Nova Senha */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider ml-1">Nova Senha</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-gray-500 group-focus-within:text-blue-400 transition-colors">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-[#0B132B]/50 border border-gray-700/50 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 text-gray-100 rounded-xl py-3 pl-12 pr-12 transition-all duration-300 outline-none placeholder:text-gray-600"
                  placeholder="Mínimo 6 caracteres"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-500 hover:text-gray-300 transition-colors"
                >
                  {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Input Confirmar Nova Senha */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider ml-1">Confirmar Nova Senha</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-gray-500 group-focus-within:text-blue-400 transition-colors">
                  <Lock className="w-5 h-5" />
                </div>
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`w-full bg-[#0B132B]/50 border ${confirmPassword && !doPasswordsMatch ? 'border-red-500/50 focus:border-red-500/50 focus:ring-red-500/20' : 'border-gray-700/50 focus:border-blue-500/50 focus:ring-blue-500/20'} focus:ring-2 text-gray-100 rounded-xl py-3 pl-12 pr-12 transition-all duration-300 outline-none placeholder:text-gray-600`}
                  placeholder="Repita a nova senha"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-4 text-gray-500 hover:text-gray-300 transition-colors"
                >
                  {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {/* Feedback de Senhas Não Coincidem */}
              {confirmPassword && !doPasswordsMatch && (
                <p className="text-red-400 text-xs mt-1 ml-1 font-medium animate-in fade-in">As senhas não coincidem</p>
              )}
            </div>

            {/* Mensagens de Erro ou Sucesso */}
            {errorMsg && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex items-start gap-3 animate-in fade-in duration-300">
                <p className="text-red-400 text-sm font-medium">{errorMsg}</p>
              </div>
            )}
            
            {successMsg && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 flex items-center gap-3 animate-in fade-in duration-300">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <p className="text-emerald-400 text-sm font-medium">{successMsg}</p>
              </div>
            )}

            {/* Botão Salvar */}
            <button
              type="submit"
              disabled={!isFormValid || isLoading || successMsg}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-3.5 px-4 rounded-xl transition-all duration-300 shadow-lg shadow-blue-900/30 hover:shadow-blue-900/50 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2 mt-4"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Salvando...</span>
                </>
              ) : (
                <span>Salvar Nova Senha</span>
              )}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
};

export default Ajustes;
