import React, { useState, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import ptBR from 'date-fns/locale/pt-BR';
import { Edit2, Trash2, ArrowLeft, Save, AlertTriangle } from 'lucide-react';

const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

const DetalheSaidaModal = ({ saida, onClose, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const [data, setData] = useState('');
  const [credor, setCredor] = useState('');
  const [formaPagamento, setFormaPagamento] = useState('PIX');
  const [valor, setValor] = useState('');
  const [juros, setJuros] = useState('');
  const [obs, setObs] = useState('');

  // Sync state when saida changes or we exit edit mode
  useEffect(() => {
    if (saida && !isEditing) {
      setData(saida.data);
      setCredor(saida.credor);
      setFormaPagamento(saida.pgto);

      const formatToBRL = (val) => val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      setValor(formatToBRL(saida.valor));
      setJuros(formatToBRL(saida.juros));
      setObs(saida.obs || '');
      setIsDirty(false);
    }
  }, [saida, isEditing]);

  if (!saida) return null;

  const handleCurrencyChange = (setter) => (e) => {
    let rawValue = e.target.value.replace(/\D/g, '');
    if (!rawValue) {
      setter('');
      setIsDirty(true);
      return;
    }
    const numericValue = parseInt(rawValue, 10) / 100;
    if (isNaN(numericValue)) {
      setter('');
      setIsDirty(true);
      return;
    }
    const formatted = numericValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    setter(formatted);
    setIsDirty(true);
  };

  const handleFieldChange = (setter) => (e) => {
    setter(e.target.value);
    setIsDirty(true);
  };

  const handleDeleteClick = () => {
    setShowConfirmDelete(true);
  };

  const confirmDelete = () => {
    onDelete(saida.id);
    onClose();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!data || !credor) return alert('Data e Credor são obrigatórios.');

    const parseValue = (val) => {
      if (!val) return 0.00;
      const cleanStr = String(val).replace(/\./g, '').replace(',', '.');
      const parsed = parseFloat(cleanStr);
      return isNaN(parsed) ? 0.00 : parsed;
    };

    const parsedValor = parseValue(valor);
    if (parsedValor <= 0) {
      return alert('⚠️ O valor da saída deve ser maior que R$ 0,00.');
    }

    const updatedData = {
      data,
      credor,
      pgto: formaPagamento,
      valor: parsedValor,
      juros: parseValue(juros),
      obs
    };

    onUpdate(saida.id, updatedData);
    setIsEditing(false);

    // Optional success feedback
    const toast = document.createElement('div');
    toast.className = 'fixed bottom-4 right-4 bg-emerald-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 animate-in slide-in-from-bottom-5';
    toast.innerText = 'Valores salvos com sucesso!';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  };

  const dateObj = parseISO(saida.data);
  const diaSemana = format(dateObj, 'EEEE', { locale: ptBR });
  const diaFormatado = format(dateObj, 'dd/MM/yyyy');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-[#151c33]/90 backdrop-blur-md w-full max-w-lg rounded-2xl shadow-2xl border border-white/10 border-l-4 border-l-expense overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Dynamic Content */}
        {showConfirmDelete ? (
          <div className="p-8 flex flex-col items-center justify-center flex-1 text-center min-h-[300px]">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-4 animate-in zoom-in duration-300">
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-100 mb-2">Excluir Registro?</h3>
            <p className="text-gray-400 text-sm mb-8">Esta ação não pode ser desfeita. Tem certeza de que deseja apagar esta saída permanentemente?</p>
            <div className="flex items-center gap-4 w-full">
              <button 
                onClick={() => setShowConfirmDelete(false)}
                className="flex-1 px-5 py-3 text-sm font-medium text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all duration-200 border border-white/10 hover:scale-[1.02] active:scale-[0.98]"
              >
                Cancelar
              </button>
              <button 
                onClick={confirmDelete}
                className="flex-1 px-5 py-3 text-sm font-bold text-white bg-red-600 hover:bg-red-500 rounded-xl transition-all duration-200 shadow-lg shadow-red-900/20 hover:scale-[1.02] active:scale-[0.98]"
              >
                Sim, Excluir
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-transparent">
              <div className="flex items-center gap-3">
                {isEditing && (
                  <button 
                    onClick={() => setIsEditing(false)}
                    className="text-gray-400 hover:text-white transition-colors p-1"
                    title="Voltar"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                )}
                <h2 className="text-xl font-bold text-gray-100">
                  {isEditing ? 'Editar Saída' : 'Detalhes da Saída'}
                </h2>
              </div>
              <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                &times;
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
              {!isEditing ? (
                // View Mode
                <div className="space-y-6">
                  <div className="flex items-center justify-between pb-5 border-b border-white/10">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Data</p>
                      <p className="text-lg font-medium text-gray-200 capitalize">{diaSemana}, {diaFormatado}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Forma de Pagamento</p>
                      <p className="text-lg font-bold text-blue-400">{saida.pgto}</p>
                    </div>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Credor / Fornecedor</p>
                    <p className="text-xl font-bold text-gray-100">{saida.credor}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white/5 p-4 rounded-xl border border-white/10">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Valor Principal</p>
                      <p className="text-xl font-bold text-gray-200">{formatCurrency(saida.valor)}</p>
                    </div>
                    <div className={`bg-white/5 p-4 rounded-xl border border-white/10 ${saida.juros === 0 ? 'opacity-40' : ''}`}>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Juros</p>
                      <p className="text-xl font-bold text-orange-400">{saida.juros > 0 ? formatCurrency(saida.juros) : 'R$ 0,00'}</p>
                    </div>
                    <div className="col-span-2 pt-3 border-t border-white/5 mt-1 flex items-center justify-between">
                      <p className="text-sm text-gray-500 mb-1">Total da Saída</p>
                      <p className="text-2xl font-black text-expense">{formatCurrency(saida.valor + saida.juros)}</p>
                    </div>
                  </div>

                  {saida.obs && (
                    <div className="mt-6">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2">Observações</p>
                      <div className="bg-white/5 p-4 rounded-xl border border-white/10 text-sm text-gray-300 leading-relaxed">
                        {saida.obs}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                // Edit Mode Form
                <form id="editSaidaForm" onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1 md:col-span-2">
                      <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Data *</label>
                      <input
                        type="date"
                        value={data}
                        onChange={handleFieldChange(setData)}
                        required
                        className="bg-white/5 border border-gray-700 rounded-lg p-2.5 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors [color-scheme:dark]"
                      />
                    </div>

                    <div className="flex flex-col gap-1 md:col-span-2">
                      <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Credor/Fornecedor *</label>
                      <input
                        type="text"
                        value={credor}
                        onChange={handleFieldChange(setCredor)}
                        required
                        className="bg-white/5 border border-gray-700 rounded-lg p-2.5 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors"
                      />
                    </div>

                    <div className="flex flex-col gap-1 md:col-span-2">
                      <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Forma de Pagamento</label>
                      <select
                        value={formaPagamento}
                        onChange={handleFieldChange(setFormaPagamento)}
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
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1 md:col-span-2">
                      <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Observações</label>
                      <textarea
                        value={obs}
                        onChange={handleFieldChange(setObs)}
                        className="bg-white/5 border border-gray-700 rounded-lg p-2.5 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors min-h-[80px]"
                      />
                    </div>
                  </div>
                </form>
              )}
            </div>

            {/* Footer */}
            <div className="border-t border-white/5 bg-[#0f1526]/40 px-6 py-5 flex items-center justify-between mt-auto">
              {!isEditing ? (
                <>
                  <button 
                    onClick={handleDeleteClick}
                    className="bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white px-4 py-2.5 rounded-xl transition-all duration-200 flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span className="font-medium text-sm">Excluir</span>
                  </button>
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-blue-500/15 hover:shadow-blue-500/25 transition-all duration-200 flex items-center gap-2 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    <Edit2 className="w-4 h-4" />
                    <span className="font-semibold text-sm">Editar Lançamento</span>
                  </button>
                </>
              ) : (
                <>
                  <button 
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-5 py-2.5 text-sm font-medium text-gray-300 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all duration-200 border border-white/10 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    Cancelar
                  </button>
                  <button 
                    type="submit"
                    form="editSaidaForm"
                    disabled={!isDirty}
                    className={`flex items-center gap-2 px-6 py-2.5 text-sm font-bold text-white rounded-xl transition-all duration-200 ease-in-out hover:scale-[1.02] active:scale-[0.98] shadow-lg ${
                      isDirty 
                        ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-500/20 border border-emerald-500/50' 
                        : 'bg-gray-700/50 opacity-50 cursor-not-allowed border border-gray-600/30'
                    }`}
                  >
                    <Save className="w-4 h-4" />
                    Salvar Alterações
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DetalheSaidaModal;
