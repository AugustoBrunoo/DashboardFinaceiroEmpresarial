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
    <div className="flex flex-col gap-6">
      <div className="bg-[#151c33] border border-gray-700/50 rounded-xl p-4 flex flex-col xl:flex-row gap-6 shadow-inner relative overflow-hidden">
        
        <div className="flex-1 overflow-x-auto">
          <div className="flex items-center gap-2 mb-4">
            <span className="bg-income/20 text-income text-xs font-bold px-2 py-1 rounded">Semana {semanaSelecionada}</span>
            <span className="text-gray-400 text-sm">{periodo}</span>
          </div>

          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-gray-700/50 text-gray-400 text-xs uppercase tracking-wider">
                <th className="pb-3 pr-4 font-medium">Data</th>
                <th className="pb-3 px-2 font-medium text-right">Dinheiro</th>
                <th className="pb-3 px-2 font-medium text-right">PIX</th>
                <th className="pb-3 px-2 font-medium text-right">Débito</th>
                <th className="pb-3 px-2 font-medium text-right">Crédito</th>
                <th className="pb-3 px-2 font-medium text-right">Voucher</th>
                <th className="pb-3 px-2 font-medium text-right text-income">Total</th>
                <th className="pb-3 pl-4 font-medium">Obs</th>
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
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <span className="text-gray-300 font-medium capitalize block">{diaSemana}</span>
                        <span className="text-gray-500 text-xs">{diaFormatado}</span>
                      </td>
                      <td className="py-3 px-2 text-right text-gray-300">{formatCurrency(row.dinheiro)}</td>
                      <td className="py-3 px-2 text-right text-gray-300">{formatCurrency(row.pix)}</td>
                      <td className="py-3 px-2 text-right text-gray-300">{formatCurrency(row.debito)}</td>
                      <td className="py-3 px-2 text-right text-gray-300">{formatCurrency(row.credito)}</td>
                      <td className="py-3 px-2 text-right text-gray-300">{formatCurrency(row.voucher)}</td>
                      <td className="py-3 px-2 text-right font-bold text-income bg-income/5 group-hover:bg-income/10 rounded">
                        {formatCurrency(row.total)}
                      </td>
                      <td className="py-3 pl-4 text-gray-500 text-xs truncate max-w-[100px]" title={row.obs}>
                        {row.obs || '-'}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="xl:w-48 bg-[#0B132B]/50 rounded-xl p-5 border border-gray-700/50 flex flex-col items-center justify-center shrink-0 shadow-lg relative group transition-all duration-300">
          
          {!isEditingGoal && (
            <div className="absolute top-3 right-3 opacity-100 xl:opacity-0 group-hover:opacity-100 transition-opacity">
              <button 
                onClick={() => {
                  setGoalInput(weekGoal.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
                  setIsEditingGoal(true);
                }} 
                className="text-gray-500 hover:text-white bg-black/20 p-1.5 rounded-lg border border-gray-700/50 transition-colors"
                title="Editar Meta da Semana"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {isEditingGoal ? (
            <div className="flex flex-col items-center justify-center w-full min-h-[180px] animate-in fade-in zoom-in duration-200">
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest text-center mb-4">Editar Meta<br/>Semanal</p>
              
              <div className="relative w-full mb-4">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-xs font-bold">R$</span>
                <input 
                  type="text" 
                  value={goalInput}
                  onChange={handleCurrencyInput}
                  className="w-full bg-[#151c33] border border-blue-500/30 rounded-lg py-2.5 pl-8 pr-2 text-blue-400 font-bold text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 text-center shadow-inner"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveGoal();
                    if (e.key === 'Escape') setIsEditingGoal(false);
                  }}
                />
              </div>

              <div className="flex items-center gap-2 w-full">
                <button 
                  onClick={() => setIsEditingGoal(false)}
                  className="flex-1 py-2 text-xs font-medium text-gray-400 hover:text-white bg-gray-800 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={handleSaveGoal}
                  className="flex-1 py-2 bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-white rounded-lg flex items-center justify-center gap-1 text-xs transition-colors border border-emerald-500/30 font-bold"
                >
                  <Check className="w-3.5 h-3.5" />
                  Salvar
                </button>
              </div>
            </div>
          ) : (
            <>
              <h4 className="text-gray-400 text-[10px] font-bold uppercase tracking-widest text-center mb-5">Total da<br/>Semana</h4>
              
              <div className="relative w-24 h-24 flex items-center justify-center mb-5">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" fill="transparent" stroke="currentColor" strokeWidth="8" className="text-gray-700/50" />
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
                <div className="absolute flex flex-col items-center">
                  <span className="text-lg font-black text-gray-200">{rawPercent}%</span>
                  <span className="text-[9px] font-bold uppercase tracking-wider text-gray-500 mt-0.5">da meta</span>
                </div>
              </div>

              <div className="text-center w-full">
                <p className="text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1">
                  Meta: {formatCurrency(weekGoal)}
                </p>
                <p className="text-xl font-black text-income break-words">{formatCurrency(weekTotal)}</p>
              </div>
            </>
          )}
        </div>

      </div>
    </div>
  );
};

export default EntradasTable;
