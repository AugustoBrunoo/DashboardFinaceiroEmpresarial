import React, { useState, useEffect, useMemo } from 'react';
import { format, parseISO } from 'date-fns';
import ptBR from 'date-fns/locale/pt-BR';
import { Edit2, Check } from 'lucide-react';

const EntradasTable = ({ entradas = [], weekTotal = 0, semanaSelecionada = 1, periodo = '', onRowClick = () => {} }) => {
  const [weekGoal, setWeekGoal] = useState(15000);
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState('');

  useEffect(() => {
    const savedGoal = localStorage.getItem('rota_meta_semanal');
    if (savedGoal) {
      setWeekGoal(Number(savedGoal));
    }
  }, []);

  const rawPercent = Math.round((weekTotal / weekGoal) * 100);
  const visualPercent = Math.min(rawPercent, 100);

  const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

  const handleCurrencyInput = (e) => {
    let rawValue = e.target.value.replace(/\D/g, '');
    if (!rawValue) {
      setGoalInput('');
      return;
    }
    const num = parseInt(rawValue, 10) / 100;
    setGoalInput(num.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  };

  const handleSaveGoal = () => {
    const num = Number(goalInput.replace(/\./g, '').replace(',', '.'));
    if (num > 0) {
      setWeekGoal(num);
      localStorage.setItem('rota_meta_semanal', num);
    }
    setIsEditingGoal(false);
  };

  const entradasConsolidadas = useMemo(() => {
    const agrupado = entradas.reduce((acc, curr) => {
      if (!acc[curr.data]) {
        acc[curr.data] = {
          id: curr.data,
          data: curr.data,
          dinheiro: 0,
          pix: 0,
          debito: 0,
          credito: 0,
          voucher: 0,
          total: 0,
          obs: []
        };
      }
      acc[curr.data].dinheiro += curr.dinheiro;
      acc[curr.data].pix += curr.pix;
      acc[curr.data].debito += curr.debito;
      acc[curr.data].credito += curr.credito;
      acc[curr.data].voucher += curr.voucher;
      acc[curr.data].total += curr.total;
      
      if (curr.obs && curr.obs.trim() !== '') {
        // Evita duplicar 'FERIADO' várias vezes
        if (!acc[curr.data].obs.includes(curr.obs)) {
          acc[curr.data].obs.push(curr.obs);
        }
      }

      return acc;
    }, {});

    const arrayConsolidado = Object.values(agrupado).sort((a, b) => {
      return new Date(a.data) - new Date(b.data);
    });

    return arrayConsolidado.map(item => ({
      ...item,
      obs: item.obs.join(' | ')
    }));
  }, [entradas]);

  return (
    <div className="flex flex-col h-full">
      <div className="bg-[#151c33] border border-gray-700/50 rounded-xl shadow-inner flex-1 flex flex-col overflow-hidden mb-6 min-h-[260px] sm:min-h-[320px]">
        <div className="overflow-x-auto overflow-y-auto flex-1 custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[650px] sm:min-w-[700px]">
            <thead className="sticky top-0 bg-[#151c33] z-10 shadow-sm">
              <tr className="border-b border-gray-700/50 text-gray-400 text-xs uppercase tracking-wider">
                <th className="py-4 px-4 font-medium">Data</th>
                <th className="py-4 px-2 font-medium text-right">Dinheiro</th>
                <th className="py-4 px-2 font-medium text-right">PIX</th>
                <th className="py-4 px-2 font-medium text-right">Débito</th>
                <th className="py-4 px-2 font-medium text-right">Crédito</th>
                <th className="py-4 px-2 font-medium text-right">Voucher</th>
                <th className="py-4 px-3 font-medium text-right text-income">Total</th>
                <th className="py-4 pl-4 pr-4 font-medium">Obs</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {entradasConsolidadas.length === 0 ? (
                <tr>
                  <td colSpan="8" className="py-8 text-center text-gray-500">
                    Nenhum lançamento de entrada nesta semana.
                  </td>
                </tr>
              ) : (
                entradasConsolidadas.map((row) => {
                  const dateObj = parseISO(row.data);
                  const diaSemana = format(dateObj, 'EEEE', { locale: ptBR });
                  const diaFormatado = format(dateObj, 'dd/MM');

                  return (
                    <tr 
                      key={row.id} 
                      onClick={() => onRowClick(row.data)}
                      className="border-b border-gray-800/50 hover:bg-white/5 transition-colors group cursor-pointer"
                    >
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="text-gray-300 font-medium capitalize block">{diaSemana}</span>
                        <span className="text-gray-500 text-xs">{diaFormatado}</span>
                      </td>
                      <td className="py-3 px-2 text-right text-gray-300">{formatCurrency(row.dinheiro)}</td>
                      <td className="py-3 px-2 text-right text-gray-300">{formatCurrency(row.pix)}</td>
                      <td className="py-3 px-2 text-right text-gray-300">{formatCurrency(row.debito)}</td>
                      <td className="py-3 px-2 text-right text-gray-300">{formatCurrency(row.credito)}</td>
                      <td className="py-3 px-2 text-right text-gray-300">{formatCurrency(row.voucher)}</td>
                      <td className="py-3 px-3 text-right font-bold text-income bg-income/5 group-hover:bg-income/10 rounded">
                        {formatCurrency(row.total)}
                      </td>
                      <td className="py-3 pl-4 pr-4 text-gray-500 text-xs truncate max-w-[120px]" title={row.obs}>
                        {row.obs || '-'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-[#151c33] border border-gray-700/50 rounded-xl p-5 sm:p-6 shadow-lg mt-auto">
        {isEditingGoal ? (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-6 animate-in fade-in zoom-in duration-200">
            <div className="flex-1 w-full">
              <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-2">Definir Meta Semanal</p>
              <div className="relative w-full">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-xs font-bold">R$</span>
                <input 
                  type="text" 
                  value={goalInput}
                  onChange={handleCurrencyInput}
                  className="w-full bg-[#0B132B] border border-blue-500/40 rounded-xl py-2.5 pl-8 pr-3 text-blue-400 font-bold text-base focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 shadow-inner"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveGoal();
                    if (e.key === 'Escape') setIsEditingGoal(false);
                  }}
                />
              </div>
            </div>
            <div className="flex items-center gap-2 self-stretch sm:self-end">
              <button 
                onClick={() => setIsEditingGoal(false)}
                className="flex-1 sm:flex-none px-4 py-2.5 text-xs font-medium text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 rounded-xl transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={handleSaveGoal}
                className="flex-1 sm:flex-none px-4 py-2.5 bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white rounded-xl flex items-center justify-center gap-1.5 text-xs transition-colors border border-emerald-500/30 font-bold shadow-sm"
              >
                <Check className="w-3.5 h-3.5" />
                Salvar
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <p className="text-gray-400 text-xs font-bold uppercase tracking-wider">Meta Semanal</p>
                <button 
                  onClick={() => {
                    setGoalInput(weekGoal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
                    setIsEditingGoal(true);
                  }} 
                  className="text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 p-1.5 rounded-lg border border-gray-700/50 transition-colors"
                  title="Editar Meta da Semana"
                >
                  <Edit2 className="w-3.5 h-3.5 text-blue-400" />
                </button>
              </div>
              <p className="text-xl sm:text-2xl font-extrabold text-gray-100">{formatCurrency(weekGoal)}</p>
              <p className="text-[11px] text-gray-500 mt-1 font-medium">
                {weekTotal >= weekGoal ? '🎉 Meta atingida!' : `Faltam ${formatCurrency(Math.max(0, weekGoal - weekTotal))}`}
              </p>
            </div>

            <div className="relative w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="transparent" stroke="currentColor" strokeWidth="8" className="text-gray-700/40" />
                <circle 
                  cx="50" 
                  cy="50" 
                  r="40" 
                  fill="transparent" 
                  stroke="currentColor" 
                  strokeWidth="8" 
                  strokeDasharray={`${2 * Math.PI * 40}`} 
                  strokeDashoffset={`${2 * Math.PI * 40 * (1 - visualPercent / 100)}`}
                  strokeLinecap="round"
                  className="text-income transition-all duration-1000 ease-out" 
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="text-base sm:text-lg font-black text-gray-100 tracking-tight leading-none">{rawPercent}%</span>
                <span className="text-[8px] sm:text-[9px] font-bold uppercase tracking-wider text-gray-400 mt-1">da meta</span>
              </div>
            </div>
          </div>
        )}

        <div className="border-t border-gray-700/50 pt-5 sm:pt-6 text-center bg-gray-900/40 -mx-5 -mb-5 sm:-mx-6 sm:-mb-6 p-5 sm:p-6 rounded-b-xl">
          <p className="text-gray-400 text-xs sm:text-sm font-bold uppercase tracking-widest mb-1.5 sm:mb-2">Total Entradas (Semana)</p>
          <p className="text-3xl sm:text-4xl md:text-5xl font-black text-income tracking-tight">
            {formatCurrency(weekTotal)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default EntradasTable;
