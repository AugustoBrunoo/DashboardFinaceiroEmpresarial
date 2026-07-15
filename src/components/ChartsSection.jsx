import React from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

const formatCurrency = (val) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);

const getChartData = (dataArray) => {
  return {
    labels: dataArray.map(item => item.name),
    datasets: [
      {
        data: dataArray.map(item => item.value),
        backgroundColor: dataArray.map(item => item.color),
        borderWidth: 2,
        borderColor: '#1C2541', // Matches card background for elegant spacing
      }
    ]
  };
};

const chartOptions = {
  cutout: '75%', // Makes the ring thinner and more elegant
  plugins: {
    legend: {
      display: false // We use our custom Tailwind legend
    },
    tooltip: {
      backgroundColor: '#0f1526',
      titleColor: '#9ca3af',
      bodyColor: '#f3f4f6',
      bodyFont: {
        weight: 'bold'
      },
      borderColor: 'rgba(255,255,255,0.1)',
      borderWidth: 1,
      padding: 12,
      cornerRadius: 8,
      displayColors: true,
      callbacks: {
        label: function(context) {
          let label = context.label || '';
          if (label) {
            label += ': ';
          }
          if (context.parsed !== null) {
            label += formatCurrency(context.parsed);
          }
          return label;
        }
      }
    }
  },
  maintainAspectRatio: false,
};

const CustomLegend = ({ dataArray }) => {
  const filteredData = dataArray.filter(item => item.value > 0);
  
  if (filteredData.length === 0) return null;

  return (
    <ul className="flex flex-col gap-4 justify-center pl-6 border-l border-white/5">
      {filteredData.map((item, index) => (
        <li key={index} className="flex items-center gap-3 text-xs group">
          <span 
            className="w-3 h-3 rounded-full block shadow-md group-hover:scale-125 transition-transform" 
            style={{ backgroundColor: item.color }}
          />
          <div className="flex flex-col">
             <span className="text-gray-500 font-bold uppercase tracking-wider text-[10px]">{item.name}</span>
             <span className="text-gray-200 font-black text-sm">{formatCurrency(item.value)}</span>
          </div>
        </li>
      ))}
    </ul>
  );
};

const ChartsSection = ({ dataEntradas = [], dataSaidas = [] }) => {
  return (
    <section className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
      
      {/* Chart 1: Entradas */}
      <div className="bg-[#1C2541] rounded-2xl border border-gray-700/40 shadow-xl p-6">
        <h2 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-6 border-b border-gray-700/50 pb-3">
          Entradas por Forma de Pagamento
        </h2>
        
        <div className="flex items-center justify-between gap-4">
          <div className="h-[200px] w-[200px] flex-shrink-0 relative flex items-center justify-center">
            {dataEntradas.length === 0 || dataEntradas.every(d => d.value === 0) ? (
              <p className="text-gray-500 text-sm absolute">Sem dados</p>
            ) : (
              <Doughnut data={getChartData(dataEntradas.filter(d => d.value > 0))} options={chartOptions} />
            )}
          </div>
          <div className="flex-1">
             <CustomLegend dataArray={dataEntradas} />
          </div>
        </div>
      </div>

      {/* Chart 2: Saídas */}
      <div className="bg-[#1C2541] rounded-2xl border border-gray-700/40 shadow-xl p-6">
        <h2 className="text-[11px] font-bold text-gray-400 uppercase tracking-widest mb-6 border-b border-gray-700/50 pb-3">
          Saídas por Forma de Pagamento
        </h2>
        
        <div className="flex items-center justify-between gap-4">
          <div className="h-[200px] w-[200px] flex-shrink-0 relative flex items-center justify-center">
            {dataSaidas.length === 0 || dataSaidas.every(d => d.value === 0) ? (
              <p className="text-gray-500 text-sm absolute">Sem dados</p>
            ) : (
              <Doughnut data={getChartData(dataSaidas.filter(d => d.value > 0))} options={chartOptions} />
            )}
          </div>
          <div className="flex-1">
             <CustomLegend dataArray={dataSaidas} />
          </div>
        </div>
      </div>

    </section>
  );
};

export default ChartsSection;
