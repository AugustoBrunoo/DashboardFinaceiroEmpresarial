import { jsPDF } from 'jspdf';
import { applyPlugin } from 'jspdf-autotable';
applyPlugin(jsPDF);
import { format, parseISO } from 'date-fns';
import ptBR from 'date-fns/locale/pt-BR';

const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

const formatDate = (dateStr) => {
  try {
    return format(parseISO(dateStr), 'dd/MM/yyyy');
  } catch {
    return dateStr;
  }
};

export const exportCSV = (entradas, saidas, fileName) => {
  // Configuração inicial com o BOM para garantir acentuação correta no Excel
  let csvContent = "\uFEFF";
  
  // Cabeçalhos
  csvContent += "Tipo;Data;Descricao/Credor;Categoria/Pagamento;Valor Principal;Juros;Valor Total;Observacoes\n";

  // Linhas de Entradas
  entradas.forEach(e => {
    // Para simplificar no CSV, mostramos a entrada desmembrada por categoria onde valor > 0
    const addRow = (catName, val) => {
      if (val > 0) {
        const row = [
          "Entrada",
          formatDate(e.data),
          "Cliente Geral",
          catName,
          val.toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
          "0,00",
          val.toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
          (e.obs || "").replace(/(\r\n|\n|\r)/gm, " ") // sanitizar quebras de linha
        ];
        csvContent += row.join(";") + "\n";
      }
    };
    addRow("Dinheiro", e.dinheiro);
    addRow("PIX", e.pix);
    addRow("Debito", e.debito);
    addRow("Credito", e.credito);
    addRow("Voucher", e.voucher);
  });

  // Linhas de Saídas
  saidas.forEach(s => {
    const row = [
      "Saida",
      formatDate(s.data),
      (s.credor || "").replace(/(\r\n|\n|\r)/gm, " "),
      s.pgto,
      s.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
      (s.juros || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
      s.valorTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 }),
      (s.obs || "").replace(/(\r\n|\n|\r)/gm, " ")
    ];
    csvContent += row.join(";") + "\n";
  });

  // Criar e disparar o download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `${fileName}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};


export const exportPDF = (entradas, saidas, fileName, semanaName, periodoText) => {
  const doc = new jsPDF('p', 'pt', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();

  // 1. Cabeçalho Corporativo
  doc.setFillColor(28, 37, 65); // Azul escuro (#1C2541)
  doc.rect(0, 0, pageWidth, 80, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("ROTA DO FRANGO", 40, 45);

  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Relatório Financeiro Semanal", pageWidth - 40, 40, { align: 'right' });
  doc.text(`Semana ${semanaName} - Período: ${periodoText}`, pageWidth - 40, 55, { align: 'right' });

  let cursorY = 110;

  // 2. Tabela de Entradas
  doc.setTextColor(40, 40, 40);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Entradas da Semana", 40, cursorY);
  cursorY += 15;

  const entradasRows = [];
  entradas.forEach(e => {
    // Como a entrada pode ter vários meios agrupados, criamos uma linha resumo pro dia
    const formas = [];
    if (e.dinheiro > 0) formas.push(`Dinheiro: ${formatCurrency(e.dinheiro)}`);
    if (e.pix > 0) formas.push(`PIX: ${formatCurrency(e.pix)}`);
    if (e.debito > 0) formas.push(`Débito: ${formatCurrency(e.debito)}`);
    if (e.credito > 0) formas.push(`Crédito: ${formatCurrency(e.credito)}`);
    if (e.voucher > 0) formas.push(`Voucher: ${formatCurrency(e.voucher)}`);

    entradasRows.push([
      formatDate(e.data),
      e.obs || "Vendas do Dia",
      formas.join('\n'),
      formatCurrency(e.total)
    ]);
  });

  if (entradasRows.length === 0) {
    entradasRows.push(["-", "Nenhuma entrada na semana", "-", "-"]);
  }

  doc.autoTable({
    startY: cursorY,
    head: [['Data', 'Descrição', 'Detalhes (Pagamentos)', 'Total Diário']],
    body: entradasRows,
    theme: 'grid',
    headStyles: { fillColor: [16, 185, 129] }, // Verde (#10B981)
    styles: { fontSize: 9, cellPadding: 5 },
    columnStyles: { 3: { halign: 'right', fontStyle: 'bold' } }
  });

  cursorY = doc.lastAutoTable.finalY + 40;

  // 3. Tabela de Saídas
  doc.setTextColor(40, 40, 40);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Saídas da Semana", 40, cursorY);
  cursorY += 15;

  const saidasRows = saidas.map(s => [
    formatDate(s.data),
    s.credor || "Não informado",
    s.pgto,
    s.juros > 0 ? formatCurrency(s.juros) : "-",
    formatCurrency(s.valorTotal)
  ]);

  if (saidasRows.length === 0) {
    saidasRows.push(["-", "Nenhuma saída na semana", "-", "-", "-"]);
  }

  doc.autoTable({
    startY: cursorY,
    head: [['Data', 'Credor / Fornecedor', 'Forma Pagamento', 'Juros Aplicados', 'Total Pago']],
    body: saidasRows,
    theme: 'grid',
    headStyles: { fillColor: [239, 68, 68] }, // Vermelho (#EF4444)
    styles: { fontSize: 9, cellPadding: 5 },
    columnStyles: { 3: { halign: 'right' }, 4: { halign: 'right', fontStyle: 'bold' } }
  });

  cursorY = doc.lastAutoTable.finalY + 40;

  // 4. Resumo Financeiro (Rodapé da página)
  // Verificar espaço disponível, se precisar quebrar página
  if (cursorY > doc.internal.pageSize.getHeight() - 150) {
    doc.addPage();
    cursorY = 60;
  }

  const totalEntradas = entradas.reduce((acc, curr) => acc + curr.total, 0);
  const totalSaidas = saidas.reduce((acc, curr) => acc + curr.valorTotal, 0);
  const totalJuros = saidas.reduce((acc, curr) => acc + (curr.juros || 0), 0);
  const saldoGeral = totalEntradas - totalSaidas;

  doc.setFillColor(243, 244, 246); // Fundo cinza super claro
  doc.setDrawColor(209, 213, 219); // Borda cinza
  // Aumentar a altura do box para acomodar todas as linhas confortavelmente (ex: de 80 para 110)
  doc.roundedRect(40, cursorY, pageWidth - 80, 110, 5, 5, 'FD');

  doc.setTextColor(55, 65, 81);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Resumo Semanal", 55, cursorY + 25);

  let yPos = cursorY + 45;
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Total de Entradas: ${formatCurrency(totalEntradas)}`, 55, yPos);
  yPos += 15;
  
  doc.text(`Total de Saídas: ${formatCurrency(totalSaidas)}`, 55, yPos);
  yPos += 15;
  
  doc.text(`Juros Pagos: ${formatCurrency(totalJuros)}`, 55, yPos);
  yPos += 22; // Espaço extra antes do saldo final

  // Destaque visual para o Saldo Geral
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  if (saldoGeral >= 0) {
    doc.setTextColor(34, 197, 94); // Verde Escuro do jsPDF
  } else {
    doc.setTextColor(239, 68, 68); // Vermelho
  }
  doc.text(`Saldo Geral: ${formatCurrency(saldoGeral)}`, 55, yPos);

  // Resetar a cor para os padrões (caso precisemos desenhar mais coisas abaixo)
  doc.setTextColor(55, 65, 81);
  doc.setFontSize(10);

  // Disparar Download
  doc.save(`${fileName}.pdf`);
};
