import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Wallet,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Scale,
  Coins,
  Info,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  FileSpreadsheet,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { format } from 'date-fns';
import ptBR from 'date-fns/locale/pt-BR';
import EntradasTable from './EntradasTable';
import SaidasTable from './SaidasTable';
import ChartsSection from './ChartsSection';
import EntradaModal from './EntradaModal';
import SaidaModal from './SaidaModal';
import DetalheEntradaModal from './DetalheEntradaModal';
import DetalheSaidaModal from './DetalheSaidaModal';
import { getCustomWeeks, isWithinIntervalStr } from '../utils/dateUtils';
import { supabase } from '../lib/supabaseClient';
import { exportCSV, exportPDF } from '../utils/exportUtils';

const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

const Dashboard = () => {
  const navigate = useNavigate();
  // States
  const [dadosFinanceiros, setDadosFinanceiros] = useState({ entradas: [], saidas: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [mesSelecionado, setMesSelecionado] = useState(6); // 6 = July
  const [semanaSelecionada, setSemanaSelecionada] = useState(1);
  const [isEntradaModalOpen, setIsEntradaModalOpen] = useState(false);
  const [isSaidaModalOpen, setIsSaidaModalOpen] = useState(false);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  
  const [selectedEntradaDate, setSelectedEntradaDate] = useState(null);
  const [selectedSaidaItem, setSelectedSaidaItem] = useState(null);

  // Fetch initial data from Supabase
  useEffect(() => {
    const fetchDados = async () => {
      setIsLoading(true);
      try {
        const [entradasRes, saidasRes] = await Promise.all([
          supabase.from('entradas').select('*').order('data', { ascending: true }),
          supabase.from('saidas').select('*').order('data', { ascending: true })
        ]);

        if (entradasRes.error) throw entradasRes.error;
        if (saidasRes.error) throw saidasRes.error;

        setDadosFinanceiros({
          entradas: entradasRes.data || [],
          saidas: saidasRes.data || []
        });
      } catch (error) {
        // Falha silenciosa ou futuro tratamento de erro
      } finally {
        setIsLoading(false);
      }
    };

    fetchDados();
  }, []);

  const meses = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  const mesLabel = meses[mesSelecionado];
  const year = 2026;

  // Lógica de Semanas
  const semanasEntradas = useMemo(() => getCustomWeeks(year, mesSelecionado, 'entradas'), [mesSelecionado]);
  const semanasSaidas = useMemo(() => getCustomWeeks(year, mesSelecionado, 'saidas'), [mesSelecionado]);

  const semanaAtualEntradas = semanasEntradas.find(s => s.semana === semanaSelecionada) || semanasEntradas[0];
  const semanaAtualSaidas = semanasSaidas.find(s => s.semana === semanaSelecionada) || semanasSaidas[0];

  const maxSemanas = Math.max(semanasEntradas.length, semanasSaidas.length);

  // Filtros de Dados (Semana)
  const entradasDaSemana = useMemo(() => {
    if (!semanaAtualEntradas) return [];
    return dadosFinanceiros.entradas.filter(e => 
      isWithinIntervalStr(e.data, semanaAtualEntradas.start, semanaAtualEntradas.end)
    ).map(e => ({
      ...e,
      total: e.dinheiro + e.pix + e.debito + e.credito + e.voucher
    }));
  }, [semanaAtualEntradas, dadosFinanceiros.entradas]);

  const saidasDaSemana = useMemo(() => {
    if (!semanaAtualSaidas) return [];
    return dadosFinanceiros.saidas.filter(s => 
      isWithinIntervalStr(s.data, semanaAtualSaidas.start, semanaAtualSaidas.end)
    ).map(s => ({
      ...s,
      valorTotal: s.valor + s.juros
    }));
  }, [semanaAtualSaidas, dadosFinanceiros.saidas]);

  // KPIs Semana
  const totalEntradasSemana = entradasDaSemana.reduce((acc, curr) => acc + curr.total, 0);
  const totalSaidasSemana = saidasDaSemana.reduce((acc, curr) => acc + curr.valorTotal, 0);
  const saldoSemana = totalEntradasSemana - totalSaidasSemana;
  
  const diasComMovimento = new Set(entradasDaSemana.filter(e => e.total > 0).map(e => e.data)).size;
  const mediaDiaria = diasComMovimento > 0 ? totalEntradasSemana / diasComMovimento : 0;

  // Totais Mensais (Dias que pertencem estritamente ao mês atual)
  const totalEntradasMes = useMemo(() => {
    return dadosFinanceiros.entradas
      .filter(e => e.data.startsWith(`${year}-${String(mesSelecionado + 1).padStart(2, '0')}`))
      .reduce((acc, e) => acc + (e.dinheiro + e.pix + e.debito + e.credito + e.voucher), 0);
  }, [mesSelecionado, dadosFinanceiros.entradas]);

  const totalSaidasMes = useMemo(() => {
    return dadosFinanceiros.saidas
      .filter(s => s.data.startsWith(`${year}-${String(mesSelecionado + 1).padStart(2, '0')}`))
      .reduce((acc, s) => acc + (s.valor + s.juros), 0);
  }, [mesSelecionado, dadosFinanceiros.saidas]);

  const saldoMes = totalEntradasMes - totalSaidasMes;

  // Distribution for Charts
  const distribuicaoEntradas = useMemo(() => {
    let d = 0, p = 0, deb = 0, c = 0, v = 0;
    entradasDaSemana.forEach(e => {
      d += e.dinheiro; p += e.pix; deb += e.debito; c += e.credito; v += e.voucher;
    });
    return [
      { name: 'Dinheiro', value: d, color: '#9CA3AF' },
      { name: 'PIX', value: p, color: '#10B981' },
      { name: 'Débito', value: deb, color: '#8B5CF6' },
      { name: 'Crédito', value: c, color: '#F59E0B' },
      { name: 'Voucher', value: v, color: '#EC4899' },
    ].filter(item => item.value > 0);
  }, [entradasDaSemana]);

  const distribuicaoSaidas = useMemo(() => {
    const agg = {};
    saidasDaSemana.forEach(s => {
      agg[s.pgto] = (agg[s.pgto] || 0) + s.valorTotal;
    });
    const colors = { 'PIX': '#10B981', 'BOLETO': '#3B82F6', 'DÉBITO AUTOMÁTICO': '#8B5CF6', 'DINHEIRO': '#9CA3AF' };
    return Object.keys(agg).map(key => ({
      name: key, value: agg[key], color: colors[key] || '#9CA3AF'
    }));
  }, [saidasDaSemana]);

  const changeMonth = (offset) => {
    let newMonth = mesSelecionado + offset;
    if (newMonth < 0) newMonth = 11;
    if (newMonth > 11) newMonth = 0;
    setMesSelecionado(newMonth);
    setSemanaSelecionada(1);
  };

  const handleSaveEntrada = async (novaEntrada) => {
    const { id, ...insertData } = novaEntrada; // Remover ID temporário
    try {
      const { data, error } = await supabase
        .from('entradas')
        .insert([insertData])
        .select();

      if (error) throw error;

      setDadosFinanceiros(prev => ({
        ...prev,
        entradas: [...prev.entradas, data[0]]
      }));
      setIsEntradaModalOpen(false);
    } catch (error) {
      alert('Erro ao salvar no banco de dados. Confira a aba Network ou o console.');
    }
  };

  const handleSaveSaida = async (novaSaida) => {
    const { id, ...insertData } = novaSaida; // Remover ID temporário
    try {
      const { data, error } = await supabase
        .from('saidas')
        .insert([insertData])
        .select();

      if (error) throw error;

      setDadosFinanceiros(prev => ({
        ...prev,
        saidas: [...prev.saidas, data[0]]
      }));
      setIsSaidaModalOpen(false);
    } catch (error) {
      alert('Erro ao salvar no banco de dados. Confira a aba Network ou o console.');
    }
  };

  const handleUpdateEntrada = async (id, updatedData) => {
    try {
      const { data, error } = await supabase
        .from('entradas')
        .update(updatedData)
        .eq('id', id)
        .select();

      if (error) throw error;

      setDadosFinanceiros(prev => ({
        ...prev,
        entradas: prev.entradas.map(e => e.id === id ? data[0] : e)
      }));
    } catch (error) {
      alert('Erro ao atualizar no banco de dados.');
    }
  };

  const handleDeleteEntrada = async (id) => {
    try {
      const { error } = await supabase
        .from('entradas')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setDadosFinanceiros(prev => ({
        ...prev,
        entradas: prev.entradas.filter(e => e.id !== id)
      }));
    } catch (error) {
      alert('Erro ao excluir no banco de dados.');
    }
  };

  const handleUpdateSaida = async (id, updatedData) => {
    try {
      const { data, error } = await supabase
        .from('saidas')
        .update(updatedData)
        .eq('id', id)
        .select();

      if (error) throw error;

      setDadosFinanceiros(prev => ({
        ...prev,
        saidas: prev.saidas.map(s => s.id === id ? data[0] : s)
      }));
    } catch (error) {
      alert('Erro ao atualizar no banco de dados.');
    }
  };

  const handleDeleteSaida = async (id) => {
    try {
      const { error } = await supabase
        .from('saidas')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setDadosFinanceiros(prev => ({
        ...prev,
        saidas: prev.saidas.filter(s => s.id !== id)
      }));
    } catch (error) {
      alert('Erro ao excluir no banco de dados.');
    }
  };

  const getWeekDateRange = (weekObj) => {
    if (!weekObj) return '';
    return `${format(weekObj.start, 'dd/MM')} a ${format(weekObj.end, 'dd/MM')}`;
  };

  const exportFileName = `Relatorio_Financeiro_Semana_${semanaSelecionada}_${mesLabel}_${year}`;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0B132B] flex flex-col items-center justify-center text-blue-400">
        <div className="w-12 h-12 border-4 border-blue-400/20 border-t-blue-400 rounded-full animate-spin mb-4"></div>
        <p className="text-gray-300 font-medium animate-pulse">Conectando ao Supabase...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B132B] text-white p-4 sm:p-6 md:p-8 font-sans">
      <div className="max-w-[1600px] mx-auto">
      
      {/* HEADER TOP ROW */}
      <div className="flex items-center justify-between mb-6 md:mb-8">
        {/* LOGO (Canto Superior Esquerdo) */}
        <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
          <img 
            src="/logo/rotaLogo.png" 
            alt="Logo" 
            className="absolute w-20 h-20 sm:w-24 sm:h-24 max-w-none object-contain drop-shadow-xl" 
          />
        </div>

        {/* VISÃO GERAL (Canto Superior Direito) */}
        <button 
          onClick={() => navigate('/')}
          className="flex items-center gap-2 px-4 py-2 bg-[#1C2541] border border-gray-700/50 hover:bg-white/10 text-gray-300 hover:text-white rounded-xl transition-all shadow-md group"
        >
          <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-bold text-sm hidden sm:inline">Visão Geral</span>
          <span className="font-bold text-sm sm:hidden">Voltar</span>
        </button>
      </div>

      <header className="flex flex-col md:flex-row items-start md:items-end justify-between mb-8 gap-8">
        {/* TITLE & SUBTITLE */}
        <div className="w-full text-center md:text-left">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-100">
            CONTROLE FINANCEIRO
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Acompanhe todas as entradas e saídas dinamicamente
          </p>
        </div>

        {/* CONTROLS (Maior espaçamento em telas menores: gap-4 e mt-4) */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full md:w-auto mt-2 md:mt-0">
          {/* Month Selector */}
          <div className="flex items-center justify-between sm:justify-center gap-4 bg-[#1C2541] px-2 py-2 rounded-xl border border-gray-700/50 shadow-md w-full sm:w-auto">
            <button onClick={() => changeMonth(-1)} className="p-3 sm:p-2 hover:bg-white/5 rounded-lg transition-colors">
              <ChevronLeft className="w-5 h-5 text-gray-400" />
            </button>
            <div className="flex items-center justify-center gap-2 px-4">
              <Calendar className="w-4 h-4 text-blue-400" />
              <span className="text-sm font-bold text-gray-200 min-w-[80px] text-center">
                {mesLabel} {year}
              </span>
            </div>
            <button onClick={() => changeMonth(1)} className="p-3 sm:p-2 hover:bg-white/5 rounded-lg transition-colors">
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>
          </div>
          
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto">
            {/* Week Tabs */}
            <div className="flex gap-2 bg-[#151c33] p-1.5 rounded-xl border border-gray-700/30 overflow-x-auto custom-scrollbar w-full sm:w-auto shadow-inner">
              {Array.from({ length: maxSemanas }).map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setSemanaSelecionada(idx + 1)}
                  className={`flex-1 sm:flex-none px-4 py-3 sm:py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap ${
                    semanaSelecionada === idx + 1 
                      ? 'bg-blue-500/20 text-blue-400 shadow-sm' 
                      : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                  }`}
                >
                  Sem {idx + 1}
                </button>
              ))}
            </div>

            {/* Export Dropdown */}
            <div className="relative w-full sm:w-auto">
              <button 
                onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-5 py-3 sm:py-2.5 rounded-xl font-bold text-sm transition-all duration-200 shadow-lg shadow-blue-900/20"
              >
                <Download className="w-4 h-4" />
                Exportar
              </button>

              {isExportMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-[#1C2541] border border-gray-700/50 rounded-xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <button 
                    onClick={() => {
                      exportCSV(entradasDaSemana, saidasDaSemana, exportFileName);
                      setIsExportMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 text-sm text-gray-300 hover:bg-white/5 hover:text-white flex items-center gap-2 border-b border-gray-700/30 transition-colors"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                    Exportar Excel (CSV)
                  </button>
                  <button 
                    onClick={() => {
                      exportPDF(entradasDaSemana, saidasDaSemana, exportFileName, semanaSelecionada, getWeekDateRange(semanaAtualEntradas));
                      setIsExportMenuOpen(false);
                    }}
                    className="w-full text-left px-4 py-3 text-sm text-gray-300 hover:bg-white/5 hover:text-white flex items-center gap-2 transition-colors"
                  >
                    <FileText className="w-4 h-4 text-red-400" />
                    Gerar PDF Semanal
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* MOBILE TITLE */}
      <div className="md:hidden mb-6">
        <h1 className="text-xl font-bold tracking-tight text-gray-100">
          CONTROLE FINANCEIRO
        </h1>
      </div>

      {/* TOTAIS MENSAIS (Summary Panel) */}
      <section className="bg-gradient-to-r from-[#1C2541] to-[#151c33] rounded-2xl p-6 border border-blue-900/30 shadow-xl mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h2 className="text-gray-400 font-bold uppercase tracking-widest text-xs mb-1">Resumo Mensal ({mesLabel})</h2>
          <p className="text-sm text-gray-500">Acumulado do mês corrente</p>
        </div>
        <div className="flex gap-8 w-full md:w-auto overflow-x-auto pb-2 md:pb-0">
          <div className="min-w-[120px]">
            <p className="text-xs text-gray-400 font-medium mb-1">Entradas (Mês)</p>
            <p className="text-xl font-bold text-income">{formatCurrency(totalEntradasMes)}</p>
          </div>
          <div className="min-w-[120px]">
            <p className="text-xs text-gray-400 font-medium mb-1">Saídas (Mês)</p>
            <p className="text-xl font-bold text-expense">{formatCurrency(totalSaidasMes)}</p>
          </div>
          <div className="min-w-[120px] pl-6 border-l border-gray-700/50">
            <p className="text-xs text-gray-400 font-bold mb-1">Saldo do Mês</p>
            <p className={`text-xl font-bold ${saldoMes >= 0 ? 'text-income' : 'text-expense'}`}>
              {formatCurrency(saldoMes)}
            </p>
          </div>
        </div>
      </section>

      {/* KPI CARDS (SEMANA) */}
      <h2 className="text-lg font-bold text-gray-200 mb-4 flex items-center gap-2">
        <Wallet className="w-5 h-5 text-blue-400" />
        Visão da Semana {semanaSelecionada}
      </h2>
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-[#1C2541] rounded-2xl p-6 border border-gray-700/40 shadow-lg relative overflow-hidden group hover:border-income/30 transition-colors duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <ArrowUpRight className="w-16 h-16 text-income" />
          </div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-400 font-medium text-sm">Entradas Semana</h3>
            <div className="bg-income/10 p-2 rounded-lg">
              <ArrowUpRight className="w-5 h-5 text-income" />
            </div>
          </div>
          <p className="text-3xl font-bold text-income">{formatCurrency(totalEntradasSemana)}</p>
        </div>

        <div className="bg-[#1C2541] rounded-2xl p-6 border border-gray-700/40 shadow-lg relative overflow-hidden group hover:border-expense/30 transition-colors duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <ArrowDownRight className="w-16 h-16 text-expense" />
          </div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-400 font-medium text-sm">Saídas Semana</h3>
            <div className="bg-expense/10 p-2 rounded-lg">
              <ArrowDownRight className="w-5 h-5 text-expense" />
            </div>
          </div>
          <p className="text-3xl font-bold text-expense">{formatCurrency(totalSaidasSemana)}</p>
        </div>

        <div className="bg-[#1C2541] rounded-2xl p-6 border border-gray-700/40 shadow-lg relative overflow-hidden group hover:border-expense/30 transition-colors duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Scale className="w-16 h-16 text-expense" />
          </div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-400 font-medium text-sm">Saldo da Semana</h3>
            <div className="bg-expense/10 p-2 rounded-lg">
              <Scale className="w-5 h-5 text-expense" />
            </div>
          </div>
          <p className={`text-3xl font-bold ${saldoSemana >= 0 ? 'text-income' : 'text-expense'}`}>
            {formatCurrency(saldoSemana)}
          </p>
        </div>

        <div className="bg-[#1C2541] rounded-2xl p-6 border border-gray-700/40 shadow-lg relative overflow-hidden group hover:border-blue-400/30 transition-colors duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <Coins className="w-24 h-24 text-blue-100" />
          </div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-400 font-medium text-sm">Média Diária</h3>
            <div className="bg-blue-500/10 p-2 rounded-lg">
              <Coins className="w-5 h-5 text-blue-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-blue-100">{formatCurrency(mediaDiaria)}</p>
        </div>
      </section>

      {/* GRID PRINCIPAL */}
      <section className="flex flex-col lg:flex-row gap-6 lg:gap-8 h-full">
          {/* Coluna Esquerda: Entradas */}
          <div className="flex-1 flex flex-col h-[500px] lg:h-auto overflow-hidden bg-[#1C2541] rounded-2xl border border-gray-700/40 p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="bg-income/10 p-2 rounded-lg border border-income/20">
                  <TrendingUp className="w-5 h-5 text-income" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-100">Entradas</h2>
                  <p className="text-xs text-gray-400">Período: {getWeekDateRange(semanaAtualEntradas)}</p>
                </div>
              </div>
              <button 
                onClick={() => setIsEntradaModalOpen(true)}
                className="w-full sm:w-auto bg-income/10 hover:bg-income/20 text-income border border-income/20 px-4 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                + Nova Entrada
              </button>
            </div>
            
            <EntradasTable 
              entradas={entradasDaSemana} 
              weekTotal={totalEntradasSemana}
              semanaSelecionada={semanaSelecionada}
              periodo={getWeekDateRange(semanaAtualEntradas)}
              onRowClick={(data) => setSelectedEntradaDate(data)}
            />
          </div>

          {/* Coluna Direita: Saídas */}
          <div className="flex-1 flex flex-col h-[500px] lg:h-auto overflow-hidden bg-[#1C2541] rounded-2xl border border-gray-700/40 p-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="bg-expense/10 p-2 rounded-lg border border-expense/20">
                  <TrendingDown className="w-5 h-5 text-expense" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-100">Saídas</h2>
                  <p className="text-xs text-gray-400">Período: {getWeekDateRange(semanaAtualSaidas)}</p>
                </div>
              </div>
              <button 
                onClick={() => setIsSaidaModalOpen(true)}
                className="w-full sm:w-auto bg-expense/10 hover:bg-expense/20 text-expense border border-expense/20 px-4 py-2 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                - Nova Saída
              </button>
            </div>
            
            <SaidasTable 
              saidas={saidasDaSemana}
              totalEntradasSemana={totalEntradasSemana}
              totalSaidasSemana={totalSaidasSemana}
              onRowClick={(item) => setSelectedSaidaItem(item)}
            />
          </div>
      </section>

      {/* SEÇÃO DE GRÁFICOS */}
      <ChartsSection 
        dataEntradas={distribuicaoEntradas} 
        dataSaidas={distribuicaoSaidas} 
      />

      <div className="mt-8 bg-[#1C2541]/50 border border-blue-500/20 rounded-xl p-4 flex items-center gap-4 text-blue-400">
        <div className="bg-blue-500/10 p-2 rounded-lg shrink-0">
          <Info className="w-5 h-5" />
        </div>
        <p className="text-sm">
          <strong className="text-blue-300">Dica:</strong> As semanas de Entrada (Terça a Domingo) e Saída (Segunda a Domingo) possuem lógicas próprias conforme as regras contábeis do negócio.
        </p>
      </div>

      <EntradaModal 
        isOpen={isEntradaModalOpen} 
        onClose={() => setIsEntradaModalOpen(false)} 
        onSave={handleSaveEntrada} 
      />
      
      <SaidaModal 
        isOpen={isSaidaModalOpen} 
        onClose={() => setIsSaidaModalOpen(false)} 
        onSave={handleSaveSaida} 
      />

      <DetalheEntradaModal
        date={selectedEntradaDate}
        entradas={dadosFinanceiros.entradas.filter(e => e.data === selectedEntradaDate)}
        onClose={() => setSelectedEntradaDate(null)}
        onUpdate={handleUpdateEntrada}
        onDelete={handleDeleteEntrada}
      />
      
      <DetalheSaidaModal
        saida={selectedSaidaItem}
        onClose={() => setSelectedSaidaItem(null)}
        onUpdate={handleUpdateSaida}
        onDelete={handleDeleteSaida}
      />
      </div>
    </div>
  );
};

export default Dashboard;
