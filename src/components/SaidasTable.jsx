import React from 'react';
import { format, parseISO } from 'date-fns';
import ptBR from 'date-fns/locale/pt-BR';

const badgeColors = {
  'PIX': 'bg-green-500/20 text-green-400 border-green-500/30',
  'BOLETO': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  'DÉBITO AUTOMÁTICO': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  'DINHEIRO': 'bg-gray-500/20 text-gray-300 border-gray-500/30',
};

const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

const SaidasTable = ({ saidas = [], totalEntradasSemana = 0, totalSaidasSemana = 0, onRowClick = () => {} }) => {
  const totalJuros = saidas.reduce((acc, row) => acc + row.juros, 0);
  const saldoGeral = totalEntradasSemana - totalSaidasSemana;

  return (
    <div className="flex flex-col h-full">
      <div className="bg-[#151c33] border border-gray-700/50 rounded-xl shadow-inner flex-1 flex flex-col overflow-hidden mb-6 min-h-[260px] sm:min-h-[320px]">
        <div className="overflow-y-auto flex-1 custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead className="sticky top-0 bg-[#151c33] z-10 shadow-sm">
              <tr className="border-b border-gray-700/50 text-gray-400 text-xs uppercase tracking-wider">
                <th className="py-4 px-4 font-medium">Data</th>
                <th className="py-4 px-4 font-medium">Credor</th>
                <th className="py-4 px-4 font-medium">Pgto</th>
                <th className="py-4 px-4 font-medium text-right">Valor</th>
                <th className="py-4 px-4 font-medium text-right">Juros</th>
                <th className="py-4 px-4 font-medium text-right text-expense">Total</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {saidas.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-gray-500">
                    Nenhum lançamento de saída nesta semana.
                  </td>
                </tr>
              ) : (
                saidas.map((row) => {
                  const dateObj = parseISO(row.data);
                  const diaSemana = format(dateObj, 'EEEE', { locale: ptBR });
                  const diaFormatado = format(dateObj, 'dd/MM');

                  return (
                    <tr 
                      key={row.id} 
                      onClick={() => onRowClick(row)}
                      className="border-b border-gray-800/50 hover:bg-white/5 transition-colors cursor-pointer"
                    >
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="text-gray-300 font-medium capitalize block">{diaSemana}</span>
                        <span className="text-gray-500 text-xs">{diaFormatado}</span>
                      </td>
                      <td className="py-3 px-4 text-gray-300 font-medium">{row.credor}</td>
                      <td className="py-3 px-4">
                        <span className={`text-[10px] font-bold px-2 py-1 rounded-full border ${badgeColors[row.pgto] || badgeColors['DINHEIRO']}`}>
                          {row.pgto}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right text-gray-400">{formatCurrency(row.valor)}</td>
                      <td className="py-3 px-4 text-right text-orange-400">{row.juros > 0 ? formatCurrency(row.juros) : '-'}</td>
                      <td className="py-3 px-4 text-right font-bold text-expense">
                        {formatCurrency(row.valorTotal)}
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
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div>
            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Total Saídas</p>
            <p className="text-xl sm:text-2xl font-extrabold text-expense">{formatCurrency(totalSaidasSemana)}</p>
          </div>
          <div className="text-right">
            <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Total Juros</p>
            <p className="text-xl sm:text-2xl font-extrabold text-orange-400">{formatCurrency(totalJuros)}</p>
          </div>
        </div>

        <div className="border-t border-gray-700/50 pt-5 sm:pt-6 text-center bg-gray-900/40 -mx-5 -mb-5 sm:-mx-6 sm:-mb-6 p-5 sm:p-6 rounded-b-xl">
          <p className="text-gray-400 text-xs sm:text-sm font-bold uppercase tracking-widest mb-1.5 sm:mb-2">Saldo Geral (Semana)</p>
          <p className={`text-3xl sm:text-4xl md:text-5xl font-black tracking-tight ${saldoGeral >= 0 ? 'text-income' : 'text-expense'}`}>
            {saldoGeral >= 0 ? '+' : ''}{formatCurrency(saldoGeral)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default SaidasTable;
