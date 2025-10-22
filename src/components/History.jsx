import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { History as HistoryIcon, Trash2, ChevronDown, ChevronUp, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { toast } from '@/components/ui/use-toast';

const History = () => {
  const [history, setHistory] = useState([]);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = () => {
    const saved = localStorage.getItem('tipsHistory');
    if (saved) {
      setHistory(JSON.parse(saved));
    }
  };

  const deleteEntry = (id) => {
    const updated = history.filter(entry => entry.id !== id);
    localStorage.setItem('tipsHistory', JSON.stringify(updated));
    setHistory(updated);
    toast({
      title: "Entrada eliminada",
      description: "El registro ha sido eliminado del historial",
    });
  };

  const clearHistory = () => {
    localStorage.setItem('tipsHistory', JSON.stringify([]));
    setHistory([]);
    toast({
      title: "Historial limpiado",
      description: "Todos los registros han sido eliminados",
    });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="bg-gradient-to-br from-purple-900/50 to-indigo-900/50 backdrop-blur-xl border-white/10 p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <HistoryIcon className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Historial de Repartos</h2>
                <p className="text-sm text-gray-400">{history.length} registro{history.length !== 1 ? 's' : ''} guardado{history.length !== 1 ? 's' : ''}</p>
              </div>
            </div>

            {history.length > 0 && (
              <Button
                variant="destructive"
                onClick={clearHistory}
                className="bg-red-600 hover:bg-red-700"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Limpiar Todo
              </Button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <HistoryIcon className="w-10 h-10 text-purple-400" />
              </div>
              <p className="text-gray-400 text-lg">No hay repartos registrados aún</p>
              <p className="text-gray-500 text-sm mt-2">Los repartos calculados aparecerán aquí</p>
            </div>
          ) : (
            <div className="space-y-4">
              {history.map((entry, index) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="bg-black/30 border-white/10 overflow-hidden hover:border-purple-500/50 transition-all">
                    <div className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4 flex-1">
                          <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
                            <Calendar className="w-6 h-6" />
                          </div>
                          <div className="flex-1">
                            <p className="font-semibold text-lg">{formatDate(entry.date)}</p>
                            <p className="text-sm text-gray-400">
                              {entry.workers.length} trabajador{entry.workers.length !== 1 ? 'es' : ''} • 
                              <span className="text-green-400 font-semibold ml-1">{entry.totalAmount.toFixed(2)}€</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
                            className="hover:bg-purple-500/20"
                          >
                            {expandedId === entry.id ? (
                              <ChevronUp className="w-5 h-5" />
                            ) : (
                              <ChevronDown className="w-5 h-5" />
                            )}
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteEntry(entry.id)}
                            className="hover:bg-red-500/20 hover:text-red-400"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <AnimatePresence>
                        {expandedId === entry.id && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                          >
                            <div className="mt-4 pt-4 border-t border-white/10 space-y-2">
                              {entry.workers.map((worker, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-center justify-between p-3 bg-black/20 rounded-lg"
                                >
                                  <div>
                                    <p className="font-semibold">{worker.name}</p>
                                    <p className="text-sm text-gray-400">
                                      {worker.area === 'sala' ? '🍽️ Sala' : '👨‍🍳 Cocina'} • 
                                      {worker.shift === 'completa' ? ' Completa' : ' Media'} • 
                                      {' '}{worker.points} punto{worker.points !== 1 ? 's' : ''}
                                    </p>
                                  </div>
                                  <p className="text-xl font-bold text-green-400">{worker.amount}€</p>
                                </div>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  );
};

export default History;