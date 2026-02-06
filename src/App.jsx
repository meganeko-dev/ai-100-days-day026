import React, { useState } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { TrendingUp, Activity, Bitcoin, RefreshCw } from 'lucide-react';
import { useCryptoData } from './useCryptoData';

const COINS = [
  { id: 'bitcoin', name: 'Bitcoin', symbol: 'BTC' },
  { id: 'ethereum', name: 'Ethereum', symbol: 'ETH' },
  { id: 'ripple', name: 'XRP', symbol: 'XRP' },
  { id: 'solana', name: 'Solana', symbol: 'SOL' },
];

const App = () => {
  const [selectedCoin, setSelectedCoin] = useState('bitcoin');
  const { data, loading, error } = useCryptoData(selectedCoin, 30);

  const currentPrice = data.findLast(d => d.type === 'history')?.price || 0;
  const forecastPrice = data.findLast(d => d.type === 'forecast')?.predicted || 0;
  const priceDiff = forecastPrice - currentPrice;
  const isPositive = priceDiff >= 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        
        {/* ヘッダー */}
        <header className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent flex items-center gap-3">
              <Activity className="text-cyan-400" /> Crypto AI Forecast
            </h1>
            <p className="text-slate-500 mt-1">Linear Regression Analysis (30 Days History)</p>
          </div>
          <div className="flex bg-slate-900 p-1.5 rounded-xl border border-slate-800">
            {COINS.map(coin => (
              <button
                key={coin.id}
                onClick={() => setSelectedCoin(coin.id)}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                  selectedCoin === coin.id 
                    ? 'bg-blue-600 text-white shadow-lg' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {coin.name}
              </button>
            ))}
          </div>
        </header>

        {loading ? (
          <div className="h-96 flex flex-col items-center justify-center text-slate-500 animate-pulse">
            <RefreshCw className="animate-spin mb-4" size={48} />
            <p>Analyzing Blockchain Data...</p>
          </div>
        ) : error ? (
          <div className="h-64 flex items-center justify-center text-rose-400 bg-rose-950/20 rounded-2xl border border-rose-900/50">
            {error}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* グラフエリア */}
            <div className="lg:col-span-2 bg-slate-900/50 p-6 rounded-3xl border border-slate-800 shadow-2xl backdrop-blur-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <TrendingUp size={20} className="text-cyan-400" />
                  Price Trend
                </h2>
                <div className="flex items-center gap-4 text-xs font-medium">
                  <span className="flex items-center gap-1"><div className="w-3 h-3 bg-blue-500 rounded-full"></div> History</span>
                  <span className="flex items-center gap-1"><div className="w-3 h-3 bg-teal-400 rounded-full"></div> Forecast</span>
                </div>
              </div>
              <div className="h-[400px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data}>
                    <defs>
                      <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorPredict" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2dd4bf" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#2dd4bf" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                    <XAxis dataKey="date" stroke="#64748b" tick={{fontSize: 12}} interval={6} axisLine={false} tickLine={false} />
                    <YAxis domain={['auto', 'auto']} stroke="#64748b" tickFormatter={(val) => `¥${(val/10000).toFixed(0)}万`} width={60} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '12px', color: '#f8fafc' }} formatter={(value) => [`¥${value.toLocaleString()}`, 'Price']} />
                    <Area type="monotone" dataKey="price" stroke="#3b82f6" strokeWidth={3} fill="url(#colorPrice)" />
                    <Area type="monotone" dataKey="predicted" stroke="#2dd4bf" strokeWidth={3} strokeDasharray="4 4" fill="url(#colorPredict)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 情報パネル */}
            <div className="space-y-6">
              <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 shadow-xl relative overflow-hidden">
                <div className="absolute -right-4 -top-4 text-slate-800"><Bitcoin size={120} /></div>
                <p className="text-slate-400 text-sm font-bold tracking-wider mb-2 uppercase">Current Price</p>
                <div className="text-4xl font-bold text-white relative z-10">¥{currentPrice.toLocaleString()}</div>
              </div>

              <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-8 rounded-3xl border border-slate-700/50 shadow-xl relative overflow-hidden">
                <div className={`absolute top-0 left-0 w-1 h-full ${isPositive ? 'bg-teal-500' : 'bg-rose-500'}`} />
                <p className="text-teal-400 text-xs font-bold tracking-[0.2em] mb-3 uppercase">AI Forecast (7 Days)</p>
                <div className="text-4xl font-bold text-white mb-4">¥{forecastPrice.toLocaleString()}</div>
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold ${isPositive ? 'bg-teal-500/10 text-teal-400' : 'bg-rose-500/10 text-rose-400'}`}>
                  {isPositive ? '▲ UP' : '▼ DOWN'} ¥{Math.abs(priceDiff).toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;