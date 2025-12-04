import React, { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, DollarSign, AlertCircle, Send, Trash2 } from 'lucide-react';

const API_URL = 'http://localhost:8000';

// ✅ COMPONENTES FORA - Com todas as props necessárias

const DashboardTab = ({ portfolio, alertas, precos }) => (
  <div className="space-y-6">
    {/* Portfolio Summary */}
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm">Saldo USD</p>
            <p className="text-2xl font-bold">${portfolio?.saldo_usd?.toFixed(2) || '0.00'}</p>
          </div>
          <DollarSign className="text-green-500" size={32} />
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm">Valor Total</p>
            <p className="text-2xl font-bold">${portfolio?.valor_total?.toFixed(2) || '0.00'}</p>
          </div>
          <TrendingUp className="text-blue-500" size={32} />
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm">Lucro/Prejuízo</p>
            <p className={`text-2xl font-bold ${portfolio?.lucro_prejuizo >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ${portfolio?.lucro_prejuizo?.toFixed(2) || '0.00'}
            </p>
          </div>
          {portfolio?.lucro_prejuizo >= 0 ?
            <TrendingUp className="text-green-500" size={32} /> :
            <TrendingDown className="text-red-500" size={32} />
          }
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-500 text-sm">Alertas Ativos</p>
            <p className="text-2xl font-bold">{alertas?.length || 0}</p>
          </div>
          <AlertCircle className="text-orange-500" size={32} />
        </div>
      </div>
    </div>

    {/* Preços ao Vivo */}
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">Preços ao Vivo</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {precos?.map((preco, idx) => (
          <div key={idx} className="border rounded p-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg">{preco?.simbolo}</h3>
              <span className={`text-sm ${preco?.variacao_24h >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {preco?.variacao_24h >= 0 ? '▲' : '▼'} {Math.abs(preco?.variacao_24h || 0).toFixed(2)}%
              </span>
            </div>
            <p className="text-2xl font-bold mt-2">${(preco?.preco_usd ?? 0).toLocaleString()}</p>
            <p className="text-gray-500 text-sm">MC: ${(preco?.market_cap ?? 0).toLocaleString()}</p>
          </div>
        ))}
      </div>
    </div>

    {/* Portfolio Detalhado */}
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">Meu Portfolio</h2>
      {portfolio?.criptos?.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left">Cripto</th>
                <th className="px-4 py-2 text-right">Quantidade</th>
                <th className="px-4 py-2 text-right">Preço Unit.</th>
                <th className="px-4 py-2 text-right">Valor Total</th>
              </tr>
            </thead>
            <tbody>
              {portfolio.criptos.map((cripto, idx) => (
                <tr key={idx} className="border-t">
                  <td className="px-4 py-2 font-bold">{cripto.simbolo}</td>
                  <td className="px-4 py-2 text-right">{cripto.quantidade.toFixed(4)}</td>
                  <td className="px-4 py-2 text-right">${(cripto?.preco_unitario ?? 0).toLocaleString()}</td>
                  <td className="px-4 py-2 text-right font-bold">${(cripto?.valor_total ?? 0).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-gray-500 text-center py-8">Nenhuma criptomoeda no portfolio</p>
      )}
    </div>
  </div>
);

const TradingTab = ({ setShowTradeModal, setShowAlertModal, transacoes, alertas, removerAlerta }) => (
  <div className="space-y-6">
    <div className="flex gap-4">
      <button
        onClick={() => setShowTradeModal(true)}
        className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 font-bold"
      >
        Nova Operação
      </button>
      <button
        onClick={() => setShowAlertModal(true)}
        className="bg-orange-500 text-white px-6 py-3 rounded-lg hover:bg-orange-600 font-bold"
      >
        Criar Alerta
      </button>
    </div>

    {/* Histórico de Transações */}
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">Histórico de Transações</h2>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-2 text-left">Data/Hora</th>
              <th className="px-4 py-2 text-left">Tipo</th>
              <th className="px-4 py-2 text-left">Cripto</th>
              <th className="px-4 py-2 text-right">Quantidade</th>
              <th className="px-4 py-2 text-right">Preço</th>
              <th className="px-4 py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {transacoes?.slice().reverse().map((t, idx) => (
              <tr key={idx} className="border-t">
                <td className="px-4 py-2 text-sm">{new Date(t.timestamp).toLocaleString()}</td>
                <td className="px-4 py-2">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${t.tipo === 'COMPRA' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {t.tipo}
                  </span>
                </td>
                <td className="px-4 py-2 font-bold">{t.simbolo}</td>
                <td className="px-4 py-2 text-right">{t.quantidade}</td>
                <td className="px-4 py-2 text-right">${t.preco_unitario.toFixed(2)}</td>
                <td className="px-4 py-2 text-right font-bold">${t.total.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>

    {/* Alertas */}
    <div className="bg-white p-6 rounded-lg shadow">
      <h2 className="text-xl font-bold mb-4">Alertas de Preço</h2>
      <div className="space-y-2">
        {alertas?.map((alerta, idx) => (
          <div key={idx} className="flex items-center justify-between p-4 border rounded">
            <div>
              <span className="font-bold">{alerta.simbolo}</span>
              <span className="mx-2">-</span>
              <span>
                Alertar quando {alerta.tipo === 'acima' ? '≥' : '≤'} ${alerta.preco_alvo}
              </span>
              {alerta.disparado && <span className="ml-2 text-green-600 font-bold">✓ DISPARADO</span>}
            </div>
            <button
              onClick={() => removerAlerta(alerta.id)}
              className="text-red-500 hover:text-red-700"
            >
              <Trash2 size={20} />
            </button>
          </div>
        ))}
        {alertas?.length === 0 && (
          <p className="text-gray-500 text-center py-4">Nenhum alerta ativo</p>
        )}
      </div>
    </div>
  </div>
);

const ChatTab = ({ chatMessages, chatInput, setChatInput, loading, enviarMensagemChat }) => (
  <div className="bg-white rounded-lg shadow h-[600px] flex flex-col">
    <div className="p-4 border-b">
      <h2 className="text-xl font-bold">Chat com Agente de IA</h2>
    </div>

    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {chatMessages?.map((msg, idx) => (
        <div key={idx} className={`flex ${msg.papel === 'humano' ? 'justify-end' : 'justify-start'}`}>
          <div className={`max-w-[70%] p-3 rounded-lg ${msg.papel === 'humano' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-800'}`}>
            {msg.mensagem}
          </div>
        </div>
      ))}
      {loading && (
        <div className="flex justify-start">
          <div className="bg-gray-100 p-3 rounded-lg">
            <div className="flex space-x-2">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
            </div>
          </div>
        </div>
      )}
    </div>

    <div className="p-4 border-t">
      <div className="flex gap-2">
        <input
          type="text"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              enviarMensagemChat();
            }
          }}
          placeholder="Pergunte sobre preços, análises, estratégias..."
          className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={loading}
        />
        <button
          onClick={enviarMensagemChat}
          disabled={loading || !(chatInput ?? "").trim()}
          className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  </div>
);

const NoticiasTab = ({ noticias }) => (
  <div className="bg-white p-6 rounded-lg shadow">
    <h2 className="text-xl font-bold mb-4">Notícias Recentes</h2>
    <div className="space-y-4">
      {noticias?.map((noticia, idx) => (
        <div key={idx} className="border-l-4 border-blue-500 pl-4 py-2">
          <h3 className="font-bold text-lg">{noticia.titulo}</h3>
          <p className="text-gray-600 mt-1">{noticia.descricao}</p>
          <a
            href={noticia.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500 hover:underline text-sm mt-2 inline-block"
          >
            Ler mais →
          </a>
        </div>
      ))}
    </div>
  </div>
);

// ✅ COMPONENTE PRINCIPAL
export default function CryptoTradingDashboard() {
  const [precos, setPrecos] = useState([]);
  const [portfolio, setPortfolio] = useState(null);
  const [transacoes, setTransacoes] = useState([]);
  const [alertas, setAlertas] = useState([]);
  const [noticias, setNoticias] = useState([]);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');

  const [showTradeModal, setShowTradeModal] = useState(false);
  const [tradeForm, setTradeForm] = useState({
    simbolo: 'BTC',
    quantidade: '',
    tipo: 'compra'
  });

  const [showAlertModal, setShowAlertModal] = useState(false);
  const [alertForm, setAlertForm] = useState({
    simbolo: 'BTC',
    preco_alvo: '',
    tipo: 'acima'
  });

  useEffect(() => {
    carregarDados();
    const interval = setInterval(carregarDados, 30000);
    return () => clearInterval(interval);
  }, []);

  const carregarDados = async () => {
    try {
      const [precosRes, portfolioRes, transacoesRes, alertasRes, noticiasRes] = await Promise.all([
        fetch(`${API_URL}/api/precos`),
        fetch(`${API_URL}/api/portfolio`),
        fetch(`${API_URL}/api/transacoes`),
        fetch(`${API_URL}/api/alertas`),
        fetch(`${API_URL}/api/noticias`)
      ]);

      setPrecos(await precosRes.json());
      setPortfolio(await portfolioRes.json());
      setTransacoes(await transacoesRes.json());
      setAlertas(await alertasRes.json());
      setNoticias(await noticiasRes.json());
    } catch (error) {
      console.error('❌ Erro ao carregar dados:', error);
    }
  };

  const enviarMensagemChat = async () => {
    if (!chatInput.trim()) return;

    const mensagemParaEnviar = chatInput;
    setChatMessages(prev => [...prev, { papel: 'humano', mensagem: mensagemParaEnviar }]);
    setChatInput('');
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pergunta: mensagemParaEnviar })
      });
      const data = await response.json();
      setChatMessages(prev => [...prev, { papel: 'assistente', mensagem: data.resposta }]);
    } catch (error) {
      console.error('Erro no chat:', error);
      setChatMessages(prev => [...prev, {
        papel: 'assistente',
        mensagem: '❌ Erro ao conectar com o servidor.'
      }]);
    } finally {
      setLoading(false);
    }
  };

  const executarTrade = async () => {
    if (!tradeForm.quantidade) return;
    try {
      const response = await fetch(`${API_URL}/api/trade`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tradeForm)
      });
      const data = await response.json();
      if (data.sucesso) {
        alert(`✅ ${data.mensagem}`);
        setShowTradeModal(false);
        carregarDados();
      }
    } catch (error) {
      alert('❌ Erro: ' + error.message);
    }
  };

  const criarAlerta = async () => {
    if (!alertForm.preco_alvo) return;
    try {
      const response = await fetch(`${API_URL}/api/alerta`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(alertForm)
      });
      const data = await response.json();
      if (data.sucesso) {
        alert('✅ Alerta criado!');
        setShowAlertModal(false);
        carregarDados();
      }
    } catch (error) {
      alert('❌ Erro ao criar alerta');
    }
  };

  const removerAlerta = async (id) => {
    try {
      await fetch(`${API_URL}/api/alerta/${id}`, { method: 'DELETE' });
      carregarDados();
    } catch (error) {
      console.error('Erro:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6 shadow-lg">
        <h1 className="text-3xl font-bold">🚀 Crypto Trading Agent</h1>
        <p className="text-blue-100 mt-1">Agente de IA para Trading de Criptomoedas</p>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex space-x-8">
            {['dashboard', 'trading', 'chat', 'noticias'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`py-4 px-2 border-b-2 font-medium transition-colors ${activeTab === tab
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        {activeTab === 'dashboard' && (
          <DashboardTab
            portfolio={portfolio}
            alertas={alertas}
            precos={precos}
          />
        )}

        {activeTab === 'trading' && (
          <TradingTab
            setShowTradeModal={setShowTradeModal}
            setShowAlertModal={setShowAlertModal}
            transacoes={transacoes}
            alertas={alertas}
            removerAlerta={removerAlerta}
          />
        )}

        {activeTab === 'chat' && (
          <ChatTab
            chatMessages={chatMessages}
            chatInput={chatInput}
            setChatInput={setChatInput}
            loading={loading}
            enviarMensagemChat={enviarMensagemChat}
          />
        )}

        {activeTab === 'noticias' && (
          <NoticiasTab
            noticias={noticias}
          />
        )}
      </div>

      {/* Modal de Trade */}
      {showTradeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <h2 className="text-xl font-bold mb-4">Nova Operação</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Tipo</label>
                <select
                  value={tradeForm.tipo}
                  onChange={(e) => setTradeForm({ ...tradeForm, tipo: e.target.value })}
                  className="w-full p-2 border rounded"
                >
                  <option value="compra">Compra</option>
                  <option value="venda">Venda</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Criptomoeda</label>
                <select
                  value={tradeForm.simbolo}
                  onChange={(e) => setTradeForm({ ...tradeForm, simbolo: e.target.value })}
                  className="w-full p-2 border rounded"
                >
                  {['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'ADA'].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Quantidade</label>
                <input
                  type="number"
                  step="0.0001"
                  value={tradeForm.quantidade}
                  onChange={(e) => setTradeForm({ ...tradeForm, quantidade: e.target.value })}
                  className="w-full p-2 border rounded"
                  placeholder="0.0"
                />
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button
                onClick={executarTrade}
                className="flex-1 bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
              >
                Confirmar
              </button>
              <button
                onClick={() => setShowTradeModal(false)}
                className="flex-1 bg-gray-200 py-2 rounded hover:bg-gray-300"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Alerta */}
      {showAlertModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <h2 className="text-xl font-bold mb-4">Criar Alerta</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Criptomoeda</label>
                <select
                  value={alertForm.simbolo}
                  onChange={(e) => setAlertForm({ ...alertForm, simbolo: e.target.value })}
                  className="w-full p-2 border rounded"
                >
                  {['BTC', 'ETH', 'SOL', 'BNB', 'XRP', 'ADA'].map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Condição</label>
                <select
                  value={alertForm.tipo}
                  onChange={(e) => setAlertForm({ ...alertForm, tipo: e.target.value })}
                  className="w-full p-2 border rounded"
                >
                  <option value="acima">Quando preço subir acima de</option>
                  <option value="abaixo">Quando preço cair abaixo de</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Preço Alvo ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={alertForm.preco_alvo}
                  onChange={(e) => setAlertForm({ ...alertForm, preco_alvo: e.target.value })}
                  className="w-full p-2 border rounded"
                  placeholder="0.00"
                />
              </div>
            </div>

            <div className="flex gap-2 mt-6">
              <button
                onClick={criarAlerta}
                className="flex-1 bg-orange-500 text-white py-2 rounded hover:bg-orange-600"
              >
                Criar Alerta
              </button>
              <button
                onClick={() => setShowAlertModal(false)}
                className="flex-1 bg-gray-200 py-2 rounded hover:bg-gray-300"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}