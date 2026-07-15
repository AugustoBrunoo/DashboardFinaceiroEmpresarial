import React, { useState } from 'react';

const SaidaModal = ({ isOpen, onClose, onSave }) => {
  const [data, setData] = useState('');
  const [credor, setCredor] = useState('');
  const [formaPagamento, setFormaPagamento] = useState('PIX');
  const [valor, setValor] = useState('');
  const [juros, setJuros] = useState('');
  const [obs, setObs] = useState('');

  if (!isOpen) return null;

  const handleCurrencyChange = (setter) => (e) => {
    let rawValue = e.target.value.replace(/\D/g, '');
    if (!rawValue) {
      setter('');
      return;
    }
    const numericValue = parseInt(rawValue, 10) / 100;
    if (isNaN(numericValue)) {
      setter('');
      return;
    }
    const formatted = numericValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    setter(formatted);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!data || !credor) return alert('Data e Credor são obrigatórios.');

    const parseValue = (val) => {
      if (!val) return 0.00;
      // Remove todos os pontos (separadores de milhar) e depois troca a vírgula decimal por ponto
      const cleanStr = String(val).replace(/\./g, '').replace(',', '.');
      const parsed = parseFloat(cleanStr);
      return isNaN(parsed) ? 0.00 : parsed;
    };

    const parsedValor = parseValue(valor);
    if (parsedValor <= 0) {
      return alert('⚠️ O valor da saída deve ser maior que R$ 0,00.');
    }

    const novaSaida = {
      id: Date.now(),
      data,
      credor,
      pgto: formaPagamento,
      valor: parsedValor,
      juros: parseValue(juros),
      obs
    };

    onSave(novaSaida);

    // Clear fields
    setData('');
    setCredor('');
    setFormaPagamento('PIX');
    setValor('');
    setJuros('');
    setObs('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-[#1C2541] w-full max-w-lg rounded-2xl shadow-2xl border border-gray-700/50 overflow-hidden">
        <div className="p-6 border-b border-gray-700/50 flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-100">Adicionar Nova Saída</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1 md:col-span-2">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Data *</label>
              <input
                type="date"
                value={data}
                onChange={(e) => setData(e.target.value)}
                required
                className="bg-white/5 border border-gray-700 rounded-lg p-2.5 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors [color-scheme:dark]"
              />
            </div>

            <div className="flex flex-col gap-1 md:col-span-2">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Credor/Fornecedor *</label>
              <input
                type="text"
                value={credor}
                onChange={(e) => setCredor(e.target.value)}
                required
                className="bg-white/5 border border-gray-700 rounded-lg p-2.5 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="Nome do favorecido"
              />
            </div>

            <div className="flex flex-col gap-1 md:col-span-2">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Forma de Pagamento</label>
              <select
                value={formaPagamento}
                onChange={(e) => setFormaPagamento(e.target.value)}
                className="bg-[#151c33] border border-gray-700 rounded-lg p-2.5 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors"
              >
                <option value="PIX">PIX</option>
                <option value="BOLETO">Boleto</option>
                <option value="DÉBITO AUTOMÁTICO">Débito Automático</option>
                <option value="DINHEIRO">Dinheiro</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Valor *</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium text-sm">R$</span>
                <input
                  type="text"
                  value={valor}
                  onChange={handleCurrencyChange(setValor)}
                  className="w-full bg-white/5 border border-gray-700 rounded-lg py-2.5 pl-10 pr-3 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="0,00"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Juros</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium text-sm">R$</span>
                <input
                  type="text"
                  value={juros}
                  onChange={handleCurrencyChange(setJuros)}
                  className="w-full bg-white/5 border border-gray-700 rounded-lg py-2.5 pl-10 pr-3 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors"
                  placeholder="0,00"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1 md:col-span-2">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Observações</label>
              <textarea
                value={obs}
                onChange={(e) => setObs(e.target.value)}
                className="bg-white/5 border border-gray-700 rounded-lg p-2.5 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors min-h-[80px]"
                placeholder="Opcional"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-gray-700/50">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 text-sm font-medium text-gray-300 hover:text-white bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-sm font-medium text-white bg-red-600 hover:bg-red-500 rounded-lg transition-colors shadow-lg shadow-red-900/20"
            >
              Salvar Saída
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SaidaModal;
