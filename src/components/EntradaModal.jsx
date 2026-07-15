import React, { useState } from 'react';

const EntradaModal = ({ isOpen, onClose, onSave }) => {
  const [data, setData] = useState('');
  const [dinheiro, setDinheiro] = useState('');
  const [pix, setPix] = useState('');
  const [debito, setDebito] = useState('');
  const [credito, setCredito] = useState('');
  const [voucher, setVoucher] = useState('');
  const [obs, setObs] = useState('');
  const [isFeriado, setIsFeriado] = useState(false);

  const isMonday = data ? new Date(data + 'T00:00:00').getDay() === 1 : false;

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

  const handleFeriadoChange = (e) => {
    const checked = e.target.checked;
    setIsFeriado(checked);
    if (checked) {
      setDinheiro('0,00');
      setPix('0,00');
      setDebito('0,00');
      setCredito('0,00');
      setVoucher('0,00');
      setObs('FERIADO');
    } else {
      setDinheiro('');
      setPix('');
      setDebito('');
      setCredito('');
      setVoucher('');
      setObs('');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!data) return alert('A data é obrigatória.');

    const parseValue = (val) => {
      if (!val) return 0.00;
      // Remove todos os pontos (separadores de milhar) e depois troca a vírgula decimal por ponto
      const cleanStr = String(val).replace(/\./g, '').replace(',', '.');
      const parsed = parseFloat(cleanStr);
      return isNaN(parsed) ? 0.00 : parsed;
    };

    const pDinheiro = parseValue(dinheiro);
    const pPix = parseValue(pix);
    const pDebito = parseValue(debito);
    const pCredito = parseValue(credito);
    const pVoucher = parseValue(voucher);

    if (!isFeriado && (pDinheiro + pPix + pDebito + pCredito + pVoucher === 0)) {
      return alert('⚠️ Preencha pelo menos um valor de entrada para salvar.');
    }

    const novaEntrada = {
      id: Date.now(),
      data,
      dinheiro: pDinheiro,
      pix: pPix,
      debito: pDebito,
      credito: pCredito,
      voucher: pVoucher,
      obs
    };

    onSave(novaEntrada);
    
    // Clear fields
    setData('');
    setDinheiro('');
    setPix('');
    setDebito('');
    setCredito('');
    setVoucher('');
    setObs('');
    setIsFeriado(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-[#1C2541] w-full max-w-lg rounded-2xl shadow-2xl border border-gray-700/50 overflow-hidden">
        <div className="p-6 border-b border-gray-700/50 flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-100">Adicionar Nova Entrada</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="flex items-center gap-3 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
            <input 
              type="checkbox" 
              id="feriado" 
              checked={isFeriado}
              onChange={handleFeriadoChange}
              className="w-5 h-5 rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-blue-500 focus:ring-offset-gray-800"
            />
            <label htmlFor="feriado" className="text-sm font-semibold text-blue-300 select-none cursor-pointer">
              Feriado / Sem Movimento
            </label>
          </div>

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
              {isMonday && (
                <p className="text-red-400 text-xs mt-1 bg-red-400/10 p-2 rounded border border-red-400/20">
                  ⚠️ A Rota do Frango não possui faturamento às segundas-feiras. Selecione uma data de terça a domingo.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Dinheiro</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium text-sm">R$</span>
                <input 
                  type="text" 
                  value={dinheiro}
                  onChange={handleCurrencyChange(setDinheiro)}
                  disabled={isFeriado}
                  className="w-full bg-white/5 border border-gray-700 rounded-lg py-2.5 pl-10 pr-3 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  placeholder="0,00"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">PIX</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium text-sm">R$</span>
                <input 
                  type="text" 
                  value={pix}
                  onChange={handleCurrencyChange(setPix)}
                  disabled={isFeriado}
                  className="w-full bg-white/5 border border-gray-700 rounded-lg py-2.5 pl-10 pr-3 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  placeholder="0,00"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Débito</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium text-sm">R$</span>
                <input 
                  type="text" 
                  value={debito}
                  onChange={handleCurrencyChange(setDebito)}
                  disabled={isFeriado}
                  className="w-full bg-white/5 border border-gray-700 rounded-lg py-2.5 pl-10 pr-3 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  placeholder="0,00"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Crédito</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium text-sm">R$</span>
                <input 
                  type="text" 
                  value={credito}
                  onChange={handleCurrencyChange(setCredito)}
                  disabled={isFeriado}
                  className="w-full bg-white/5 border border-gray-700 rounded-lg py-2.5 pl-10 pr-3 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  placeholder="0,00"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1 md:col-span-2">
              <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Voucher</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium text-sm">R$</span>
                <input 
                  type="text" 
                  value={voucher}
                  onChange={handleCurrencyChange(setVoucher)}
                  disabled={isFeriado}
                  className="w-full bg-white/5 border border-gray-700 rounded-lg py-2.5 pl-10 pr-3 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
              disabled={isMonday}
              className={`px-5 py-2.5 text-sm font-medium text-white rounded-lg transition-colors shadow-lg ${
                isMonday 
                  ? 'bg-gray-600 cursor-not-allowed opacity-50' 
                  : 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/20'
              }`}
            >
              Salvar Entrada
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EntradaModal;
