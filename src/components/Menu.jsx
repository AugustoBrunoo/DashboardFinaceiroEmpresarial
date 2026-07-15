import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabaseClient';
import { ArrowUpRight, ArrowDownRight, Scale, Settings, LayoutDashboard, TrendingUp, LineChart as LineChartIcon, LogOut, AlertTriangle } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  ChartTooltip,
  Legend,
  Filler
);

const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

const monthNames = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

const formatMonthKey = (key) => {
  const [yyyy, mm] = key.split('-');
  return `${monthNames[parseInt(mm, 10) - 1]} ${yyyy}`;
};

const Menu = () => {
  const navigate = useNavigate();
  const [dados, setDados] = useState({ entradas: [], saidas: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    const fetchGlobalData = async () => {
      setIsLoading(true);
      try {
        const [entradasRes, saidasRes] = await Promise.all([
          supabase.from('entradas').select('*'),
          supabase.from('saidas').select('*')
        ]);

        if (entradasRes.error) throw entradasRes.error;
        if (saidasRes.error) throw saidasRes.error;

        setDados({
          entradas: entradasRes.data || [],
          saidas: saidasRes.data || []
        });
      } catch (error) {
        // Falha silenciosa
      } finally {
        setIsLoading(false);
      }
    };

    fetchGlobalData();
  }, []);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      navigate('/login'); // Redireciona para login (ou raiz se preferir tratar no Router)
    } catch (error) {
      // Falha silenciosa
    }
  };

  const kpis = useMemo(() => {
    const totalEntradas = dados.entradas.reduce((acc, e) => acc + e.dinheiro + e.pix + e.debito + e.credito + e.voucher, 0);
    const totalSaidas = dados.saidas.reduce((acc, s) => acc + s.valor + s.juros, 0);
    const balanco = totalEntradas - totalSaidas;
    return { totalEntradas, totalSaidas, balanco };
  }, [dados]);

  const evolutionTable = useMemo(() => {
    const monthlyData = {};

    dados.entradas.forEach(e => {
      if (!e.data) return;
      const key = e.data.substring(0, 7);
      if (!monthlyData[key]) monthlyData[key] = { monthKey: key, entradas: 0, saidas: 0 };
      monthlyData[key].entradas += e.dinheiro + e.pix + e.debito + e.credito + e.voucher;
    });

    dados.saidas.forEach(s => {
      if (!s.data) return;
      const key = s.data.substring(0, 7);
      if (!monthlyData[key]) monthlyData[key] = { monthKey: key, entradas: 0, saidas: 0 };
      monthlyData[key].saidas += s.valor + (s.juros || 0);
    });

    return Object.values(monthlyData)
      .sort((a, b) => b.monthKey.localeCompare(a.monthKey)) // Decrescente (Mês mais recente primeiro)
      .map(item => ({
        ...item,
        label: formatMonthKey(item.monthKey),
        balanco: item.entradas - item.saidas
      }));
  }, [dados]);

  // ChartJS Data and Options
  const chartDataArray = useMemo(() => {
    return [...evolutionTable].reverse(); // Ordenação cronológica (esq -> dir)
  }, [evolutionTable]);

  const chartData = {
    labels: chartDataArray.map(item => item.label),
    datasets: [
      {
        label: 'Entradas',
        data: chartDataArray.map(item => item.entradas),
        borderColor: '#10B981', // Verde vivo
        backgroundColor: 'rgba(16, 185, 129, 0.05)',
        borderWidth: 3,
        tension: 0.4, // Curvas suaves
        fill: true,
      },
      {
        label: 'Saídas',
        data: chartDataArray.map(item => item.saidas),
        borderColor: '#F43F5E', // Vermelho/Rosa vivo
        backgroundColor: 'rgba(244, 63, 94, 0.05)',
        borderWidth: 3,
        tension: 0.4,
        fill: true,
      },
      {
        label: 'Balanço Geral',
        data: chartDataArray.map(item => item.balanco),
        borderColor: '#3B82F6', // Azul moderno
        backgroundColor: 'rgba(59, 130, 246, 0.05)',
        borderWidth: 3,
        tension: 0.4,
        fill: true,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#9CA3AF', // Textos cinza claro
          usePointStyle: true,
          boxWidth: 8,
          padding: 20 // Maior espaçamento entre os labels
        }
      },
      tooltip: {
        backgroundColor: '#0f1526', // Fundo escuro do nosso tema
        titleColor: '#9ca3af',
        bodyColor: '#f3f4f6',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: function (context) {
            let label = context.dataset.label || '';
            if (label) {
              label += ': ';
            }
            if (context.parsed.y !== null) {
              label += formatCurrency(context.parsed.y);
            }
            return label;
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: false, // Remove linhas verticais
        },
        ticks: {
          color: '#9CA3AF'
        }
      },
      y: {
        grid: {
          color: 'rgba(255, 255, 255, 0.05)', // Linhas horizontais discretas
        },
        ticks: {
          color: '#9CA3AF',
          callback: function (value) {
            return formatCurrency(value);
          }
        }
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0B132B] flex flex-col items-center justify-center text-blue-400">
        <div className="w-12 h-12 border-4 border-blue-400/20 border-t-blue-400 rounded-full animate-spin mb-4"></div>
        <p className="text-gray-300 font-medium animate-pulse">Sincronizando banco de dados...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B132B] text-white p-4 sm:p-6 font-sans flex flex-col items-center relative">
      <div className="w-full max-w-5xl mt-2 sm:mt-6">

        {/* Header Superior */}
        <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-10 md:mb-12">
          
          {/* Logo e Título (Logo esquerda, Título direita no mobile) */}
          <div className="w-full md:w-auto flex items-center justify-between md:justify-start gap-4 sm:gap-6">
            <div className="relative w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center shrink-0">
              <img
                src="/logo/rotaLogo.png"
                alt="Logo"
                className="absolute w-24 h-24 sm:w-32 sm:h-32 max-w-none object-contain drop-shadow-2xl"
              />
            </div>
            <div className="text-right md:text-left">
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-100">Visão Geral</h1>
              <p className="text-gray-400 text-xs sm:text-sm mt-1">Acumulado histórico</p>
            </div>
          </div>

          {/* Botões com mais espaçamento (gap-4) */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full md:w-auto">
            <button 
              onClick={() => setShowLogoutModal(true)}
              className="flex items-center justify-center gap-2 px-4 py-3 sm:py-2 text-sm font-bold border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white rounded-xl transition-all duration-300 shadow-lg hover:shadow-red-500/20 hover:scale-[1.02] active:scale-[0.98] group"
            >
              <LogOut className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Sair
            </button>
            <div className="flex flex-col sm:flex-row gap-4 w-full">
              <button
                onClick={() => navigate('/ajustes')}
                className="flex-1 sm:flex-none flex justify-center items-center gap-2 px-5 py-3 text-sm font-medium text-gray-300 hover:text-white bg-[#1C2541] hover:bg-white/10 rounded-xl transition-all duration-200 border border-gray-700/50 shadow-md hover:scale-[1.02] active:scale-[0.98]"
              >
                <Settings className="w-4 h-4" />
                Configurações
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="flex-1 sm:flex-none flex justify-center items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-6 py-3 rounded-xl font-bold text-sm transition-all duration-200 shadow-lg shadow-blue-900/20 hover:scale-[1.02] active:scale-[0.98]"
              >
                <LayoutDashboard className="w-4 h-4" />
                Controle Semanal →
              </button>
            </div>
          </div>
        </header>

        {/* Global KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* Entradas Card */}
          <div className="bg-[#1C2541]/80 backdrop-blur-md rounded-2xl p-6 border border-emerald-500/20 shadow-xl relative overflow-hidden group">
            <div className="absolute -top-4 -right-4 p-4 opacity-5 group-hover:scale-110 transition-transform duration-500">
              <ArrowUpRight className="w-32 h-32 text-emerald-400" />
            </div>
            <div className="flex items-center justify-between mb-6 relative z-10">
              <h3 className="text-emerald-400 font-bold uppercase tracking-widest text-[11px]">Total Histórico Entradas</h3>
              <div className="bg-emerald-500/10 p-2 rounded-xl">
                <ArrowUpRight className="w-5 h-5 text-emerald-400" />
              </div>
            </div>
            <p className="text-4xl font-black text-gray-100 relative z-10">{formatCurrency(kpis.totalEntradas)}</p>
          </div>

          {/* Saidas Card */}
          <div className="bg-[#1C2541]/80 backdrop-blur-md rounded-2xl p-6 border border-rose-500/20 shadow-xl relative overflow-hidden group">
            <div className="absolute -top-4 -right-4 p-4 opacity-5 group-hover:scale-110 transition-transform duration-500">
              <ArrowDownRight className="w-32 h-32 text-rose-400" />
            </div>
            <div className="flex items-center justify-between mb-6 relative z-10">
              <h3 className="text-rose-400 font-bold uppercase tracking-widest text-[11px]">Total Histórico Saídas</h3>
              <div className="bg-rose-500/10 p-2 rounded-xl">
                <ArrowDownRight className="w-5 h-5 text-rose-400" />
              </div>
            </div>
            <p className="text-4xl font-black text-gray-100 relative z-10">{formatCurrency(kpis.totalSaidas)}</p>
          </div>

          {/* Balanço Card */}
          <div className="bg-[#1C2541]/80 backdrop-blur-md rounded-2xl p-6 border border-indigo-500/20 shadow-xl relative overflow-hidden group">
            <div className="absolute -top-4 -right-4 p-4 opacity-5 group-hover:scale-110 transition-transform duration-500">
              <Scale className="w-32 h-32 text-indigo-400" />
            </div>
            <div className="flex items-center justify-between mb-6 relative z-10">
              <h3 className="text-indigo-400 font-bold uppercase tracking-widest text-[11px]">Balanço Geral</h3>
              <div className="bg-indigo-500/10 p-2 rounded-xl">
                <Scale className="w-5 h-5 text-indigo-400" />
              </div>
            </div>
            <p className={`text-4xl font-black relative z-10 ${kpis.balanco >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {formatCurrency(kpis.balanco)}
            </p>
          </div>
        </div>

        {/* Evolução Mensal */}
        <div className="bg-[#1C2541]/90 backdrop-blur-xl rounded-2xl border border-gray-700/40 shadow-2xl p-4 sm:p-8">
          <div className="flex items-center gap-3 mb-8 pb-4 border-b border-white/5">
            <div className="bg-blue-500/10 p-2.5 rounded-xl">
              <TrendingUp className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-100">Evolução Mensal</h2>
              <p className="text-xs text-gray-400 uppercase tracking-wider mt-1">Comparativo de performance</p>
            </div>
          </div>

          {evolutionTable.length === 0 ? (
            <div className="text-center py-12 text-gray-500">Nenhum dado financeiro encontrado no banco de dados.</div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-700/50">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="bg-black/20 text-gray-400 text-[10px] uppercase tracking-widest">
                    <th className="px-6 py-4 font-bold">Mês Referência</th>
                    <th className="px-6 py-4 font-bold text-right">Entradas</th>
                    <th className="px-6 py-4 font-bold text-right">Saídas</th>
                    <th className="px-6 py-4 font-bold text-right">Balanço do Mês</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700/50">
                  {evolutionTable.map((row, idx) => (
                    <tr key={idx} className="hover:bg-white/5 transition-colors group">
                      <td className="px-6 py-4 font-semibold text-gray-200">{row.label}</td>
                      <td className="px-6 py-4 text-emerald-400 font-medium text-right">{formatCurrency(row.entradas)}</td>
                      <td className="px-6 py-4 text-rose-400 font-medium text-right">{formatCurrency(row.saidas)}</td>
                      <td className={`px-6 py-4 font-bold text-right ${row.balanco >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {formatCurrency(row.balanco)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Gráfico de Evolução (Line Chart) */}
        <div className="bg-[#151c33]/50 backdrop-blur-xl rounded-2xl border border-white/5 shadow-2xl p-4 sm:p-8 mt-6 mb-12 overflow-hidden">
          <div className="flex items-center gap-3 mb-8 pb-4 border-b border-white/5">
            <div className="bg-indigo-500/10 p-2.5 rounded-xl">
              <LineChartIcon className="w-5 h-5 text-indigo-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-100">Desempenho Financeiro</h2>
              <p className="text-xs text-gray-400 uppercase tracking-wider mt-1">Comparativo mensal de entradas, saídas e saldo</p>
            </div>
          </div>

          <div className="h-[300px] md:h-[400px] w-full">
            {chartDataArray.length === 0 ? (
              <div className="h-full flex items-center justify-center text-gray-500">Nenhum dado para exibir no gráfico.</div>
            ) : (
              <Line data={chartData} options={chartOptions} />
            )}
          </div>
        </div>

        {/* Footer Premium */}
        <footer className="w-full border-t border-white/5 pt-6 mt-12 pb-6 flex flex-col md:flex-row justify-between items-center text-xs text-gray-500 gap-4">
          <div className="flex items-center gap-3">
            <img src="/logo/rotaLogo.png" alt="Rota do Frango Logo" className="w-6 h-6 object-contain opacity-50 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-300" />
            <span>Rota do Frango © 2026 | Versão v1.0.0</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <span>Desenvolvido por: Augusto Bruno</span>
            <div className="flex items-center justify-center gap-3 sm:border-l sm:border-white/10 sm:pl-4">
              <a href="https://github.com/augustobruno" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-gray-200 hover:scale-110 transition-all duration-300" aria-label="Github">
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" /></svg>
              </a>
              <a href="https://linkedin.com/in/augustobruno" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-blue-500 hover:scale-110 transition-all duration-300" aria-label="LinkedIn">
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" /></svg>
              </a>
              <a href="#" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-green-500 hover:scale-110 transition-all duration-300" aria-label="WhatsApp">
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12.004 2C6.48 2 2 6.48 2 12.004c0 1.88.52 3.636 1.416 5.148l-1.396 5.108 5.228-1.372a9.94 9.94 0 0 0 4.756 1.212c5.524 0 10.004-4.48 10.004-10.004C22.008 6.48 17.528 2 12.004 2zm3.87 13.93c-.24.672-1.212 1.236-1.668 1.284-.456.048-.888.168-2.904-.636-2.58-1.02-4.224-3.612-4.356-3.792-.12-.168-1.008-1.344-1.008-2.568 0-1.224.636-1.824.864-2.064.228-.24.492-.3.66-.3.168 0 .336 0 .48.012.156.012.36-.048.564.444.204.504.708 1.716.768 1.836.06.12.108.264.024.432-.084.168-.132.276-.264.432-.132.156-.276.348-.396.468-.132.132-.276.276-.12.54.156.264.696 1.14 1.488 1.848.996.9 1.836 1.176 2.1 1.296.264.12.42.108.576-.072.156-.18.66-.768.84-.1032.18-.264.36-.576.54-.708.18-.132.36-.252.684-.096.324.156 2.052 1.008 2.4 1.188.348.18.576.264.66.408.084.144.084.816-.156 1.488z" />
                </svg>
              </a>
            </div>
          </div>
        </footer>

      </div>

      {/* Modal de Confirmação de Logout */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-[#151c33] border border-gray-700/50 rounded-2xl shadow-2xl p-6 w-full max-w-md animate-in zoom-in-95 duration-200 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <LogOut className="w-24 h-24 text-red-500" />
            </div>
            
            <div className="flex flex-col items-center text-center relative z-10">
              <div className="bg-red-500/10 p-4 rounded-full mb-4 border border-red-500/20">
                <AlertTriangle className="w-8 h-8 text-red-500 animate-pulse" />
              </div>
              <h2 className="text-xl font-bold text-gray-100 mb-2">Deseja mesmo sair?</h2>
              <p className="text-gray-400 text-sm mb-8">
                Sua sessão será encerrada e você precisará fazer login novamente para acessar o sistema.
              </p>
              
              <div className="flex gap-4 w-full">
                <button
                  onClick={() => setShowLogoutModal(false)}
                  className="flex-1 px-4 py-3 text-sm font-bold text-gray-300 bg-gray-800/50 hover:bg-gray-700 hover:text-white rounded-xl transition-colors border border-gray-700/50"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleLogout}
                  className="flex-1 px-4 py-3 text-sm font-bold text-white bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 rounded-xl transition-all duration-200 shadow-lg shadow-red-900/20 flex items-center justify-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Sim, Sair
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Menu;
