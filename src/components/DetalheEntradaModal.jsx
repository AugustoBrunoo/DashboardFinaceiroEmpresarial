import React, { useState, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import ptBR from 'date-fns/locale/pt-BR';
import { Edit2, Trash2, ArrowLeft, Save, ChevronRight, AlertTriangle } from 'lucide-react';

const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

const DetalheEntradaModal = ({ date, entradas, onClose, onUpdate, onDelete }) => {
  const [selectedItem, setSelectedItem] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const [editData, setEditData] = useState('');
  const [dinheiro, setDinheiro] = useState('');
  const [pix, setPix] = useState('');
  const [debito, setDebito] = useState('');
  const [credito, setCredito] = useState('');
  const [voucher, setVoucher] = useState('');
  const [obs, setObs] = useState('');
  const [isFeriado, setIsFeriado] = useState(false);

  // Sync state when entering edit mode
  useEffect(() => {
    if (selectedItem && !isEditing) {
      setEditData(selectedItem.data);

      const formatToBRL = (val) => val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      setDinheiro(formatToBRL(selectedItem.dinheiro));
      setPix(formatToBRL(selectedItem.pix));
      setDebito(formatToBRL(selectedItem.debito));
      setCredito(formatToBRL(selectedItem.credito));
      setVoucher(formatToBRL(selectedItem.voucher));
      setObs(selectedItem.obs || '');
      setIsFeriado(selectedItem.obs === 'FERIADO');
      setIsDirty(false);
    }
  }, [selectedItem, isEditing]);

  // If the last item of the list is deleted, close the modal automatically
  useEffect(() => {
    if (date && entradas.length === 0) {
      onClose();
    }
  }, [entradas.length, date, onClose]);

  if (!date) return null;

  const dateObj = parseISO(date);
  const diaSemana = format(dateObj, 'EEEE', { locale: ptBR });
  const diaFormatado = format(dateObj, 'dd/MM/yyyy');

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

  const handleFeriadoChange = (e) => {
    const checked = e.target.checked;
    setIsFeriado(checked);
    setIsDirty(true);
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

  const handleDeleteClick = () => {
    setShowConfirmDelete(true);
  };

  const confirmDelete = () => {
    onDelete(selectedItem.id);
    setSelectedItem(null);
    setShowConfirmDelete(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!editData) return alert('A data é obrigatória.');

    const parseValue = (val) => {
      if (!val) return 0.00;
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

    const updatedData = {
      data: editData,
      dinheiro: pDinheiro,
      pix: pPix,
      debito: pDebito,
      credito: pCredito,
      voucher: pVoucher,
      obs
    };

    onUpdate(selectedItem.id, updatedData);
    setIsEditing(false);
    setSelectedItem({ ...selectedItem, ...updatedData });

    const toast = document.createElement('div');
    toast.className = 'fixed bottom-4 right-4 bg-emerald-500 text-white px-4 py-2 rounded-lg shadow-lg z-50 animate-in slide-in-from-bottom-5';
    toast.innerText = 'Valores salvos com sucesso!';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-[#151c33]/90 backdrop-blur-md w-full max-w-lg rounded-2xl shadow-2xl border border-white/10 border-l-4 border-l-emerald-500 overflow-hidden flex flex-col max-h-[90vh]">

        {/* Dynamic Content */}
        {showConfirmDelete ? (
          <div className="p-8 flex flex-col items-center justify-center flex-1 text-center min-h-[300px]">
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-4 animate-in zoom-in duration-300">
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-100 mb-2">Excluir Registro?</h3>
            <p className="text-gray-400 text-sm mb-8">Esta ação não pode ser desfeita. Tem certeza de que deseja apagar este lançamento permanentemente?</p>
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
            {selectedItem && (
              <button
                onClick={() => {
                  if (isEditing) setIsEditing(false);
                  else setSelectedItem(null);
                }}
                className="text-gray-400 hover:text-white transition-colors p-1"
                title="Voltar"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
            )}
            <h2 className="text-xl font-bold text-gray-100">
              {!selectedItem
                ? 'Lançamentos do Dia'
                : isEditing ? 'Editar Entrada' : 'Detalhes da Entrada'}
            </h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            &times;
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto custom-scrollbar flex-1">

          {/* VIEW 1: List View */}
          {!selectedItem && (
            <div className="space-y-4">
              <div className="mb-6">
                <p className="text-sm text-gray-500">Data Selecionada</p>
                <p className="text-lg font-medium text-gray-200 capitalize">{diaSemana}, {diaFormatado}</p>
                <p className="text-xs text-gray-500 mt-1">Este dia possui {entradas.length} registro(s). Selecione qual deseja visualizar.</p>
              </div>

              <div className="space-y-3">
                {entradas.map((entrada, idx) => {
                  const total = entrada.dinheiro + entrada.pix + entrada.debito + entrada.credito + entrada.voucher;
                  return (
                    <div
                      key={entrada.id}
                      onClick={() => setSelectedItem(entrada)}
                      className="bg-white/5 border border-gray-700/50 rounded-xl p-4 flex items-center justify-between cursor-pointer hover:bg-white/10 hover:border-income/30 transition-all group"
                    >
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="bg-income/20 text-income text-xs font-bold px-2 py-0.5 rounded">
                            Registro #{idx + 1}
                          </span>
                        </div>
                        <p className="text-gray-400 text-sm">{entrada.obs || 'Sem observações'}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <p className="text-lg font-bold text-income">{formatCurrency(total)}</p>
                        <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-income transition-colors" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* VIEW 2: Detail View */}
          {selectedItem && !isEditing && (
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-5 border-b border-white/10">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Data</p>
                  <p className="text-lg font-medium text-gray-200 capitalize">{diaSemana}, {format(parseISO(selectedItem.data), 'dd/MM/yyyy')}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Total do Registro</p>
                  <p className="text-2xl font-black text-income">
                    {formatCurrency(selectedItem.dinheiro + selectedItem.pix + selectedItem.debito + selectedItem.credito + selectedItem.voucher)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className={`bg-white/5 p-4 rounded-xl border border-white/10 ${selectedItem.dinheiro === 0 ? 'opacity-40' : ''}`}>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Dinheiro</p>
                  <p className="font-bold text-gray-200">{formatCurrency(selectedItem.dinheiro)}</p>
                </div>
                <div className={`bg-white/5 p-4 rounded-xl border border-white/10 ${selectedItem.pix === 0 ? 'opacity-40' : ''}`}>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">PIX</p>
                  <p className="font-bold text-blue-400">{formatCurrency(selectedItem.pix)}</p>
                </div>
                <div className={`bg-white/5 p-4 rounded-xl border border-white/10 ${selectedItem.debito === 0 ? 'opacity-40' : ''}`}>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Débito</p>
                  <p className="font-bold text-purple-400">{formatCurrency(selectedItem.debito)}</p>
                </div>
                <div className={`bg-white/5 p-4 rounded-xl border border-white/10 ${selectedItem.credito === 0 ? 'opacity-40' : ''}`}>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Crédito</p>
                  <p className="font-bold text-orange-400">{formatCurrency(selectedItem.credito)}</p>
                </div>
                <div className={`bg-white/5 p-4 rounded-xl border border-white/10 sm:col-span-2 ${selectedItem.voucher === 0 ? 'opacity-40' : ''}`}>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Voucher</p>
                  <p className="font-bold text-pink-400">{formatCurrency(selectedItem.voucher)}</p>
                </div>
              </div>

              {selectedItem.obs && (
                <div className="mt-6">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-2">Observações</p>
                  <div className="bg-white/5 p-4 rounded-xl border border-white/10 text-sm text-gray-300 leading-relaxed">
                    {selectedItem.obs}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* VIEW 3: Edit Form */}
          {selectedItem && isEditing && (
            <form id="editEntradaForm" onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                <input
                  type="checkbox"
                  id="feriadoEdit"
                  checked={isFeriado}
                  onChange={handleFeriadoChange}
                  className="w-5 h-5 rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-blue-500 focus:ring-offset-gray-800"
                />
                <label htmlFor="feriadoEdit" className="text-sm font-semibold text-blue-300 select-none cursor-pointer">
                  Feriado / Sem Movimento
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1 md:col-span-2">
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Data *</label>
                  <input
                    type="date"
                    value={editData}
                    onChange={(e) => { setEditData(e.target.value); setIsDirty(true); }}
                    required
                    className="bg-white/5 border border-gray-700 rounded-lg p-2.5 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors [color-scheme:dark]"
                  />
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
                      className="w-full bg-white/5 border border-gray-700 rounded-lg py-2.5 pl-10 pr-3 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors disabled:opacity-50"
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
                      className="w-full bg-white/5 border border-gray-700 rounded-lg py-2.5 pl-10 pr-3 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors disabled:opacity-50"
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
                      className="w-full bg-white/5 border border-gray-700 rounded-lg py-2.5 pl-10 pr-3 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors disabled:opacity-50"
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
                      className="w-full bg-white/5 border border-gray-700 rounded-lg py-2.5 pl-10 pr-3 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors disabled:opacity-50"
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
                      className="w-full bg-white/5 border border-gray-700 rounded-lg py-2.5 pl-10 pr-3 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors disabled:opacity-50"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1 md:col-span-2">
                  <label className="text-xs font-medium text-gray-400 uppercase tracking-wider">Observações</label>
                  <textarea
                    value={obs}
                    onChange={(e) => { setObs(e.target.value); setIsDirty(true); }}
                    className="bg-white/5 border border-gray-700 rounded-lg p-2.5 text-gray-200 focus:outline-none focus:border-blue-500 transition-colors min-h-[80px]"
                  />
                </div>
              </div>
            </form>
          )}

        </div>

        {/* Footer (Only shown in Detail or Edit mode) */}
        {selectedItem && (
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
                  form="editEntradaForm"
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
        )}
          </>
        )}
      </div>
    </div>
  );
};

export default DetalheEntradaModal;
