import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Calculator, DollarSign, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { toast } from '@/components/ui/use-toast';

const Dashboard = () => {
  const [totalAmount, setTotalAmount] = useState(() => {
    const saved = localStorage.getItem('tipApp_totalAmount');
    return saved ? JSON.parse(saved) : '';
  });
  const [workers, setWorkers] = useState(() => {
    const saved = localStorage.getItem('tipApp_workers');
    return saved ? JSON.parse(saved) : [];
  });
  const [newWorker, setNewWorker] = useState({
    name: '',
    area: 'sala',
    shift: 'completa'
  });
  const [results, setResults] = useState(() => {
    const saved = localStorage.getItem('tipApp_results');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    localStorage.setItem('tipApp_totalAmount', JSON.stringify(totalAmount));
  }, [totalAmount]);

  useEffect(() => {
    localStorage.setItem('tipApp_workers', JSON.stringify(workers));
  }, [workers]);

  useEffect(() => {
    localStorage.setItem('tipApp_results', JSON.stringify(results));
  }, [results]);

  const getPointsConfig = () => {
    const saved = localStorage.getItem('pointsConfig');
    if (saved) {
      return JSON.parse(saved);
    }
    return {
      salaCompleta: 1.0,
      salaMedia: 0.5,
      cocinaCompleta: 1.0,
      cocinaMedia: 0.5
    };
  };

  const addWorker = () => {
    if (!newWorker.name.trim()) {
      toast({
        title: "Error",
        description: "Por favor, introduce el nombre del trabajador",
        variant: "destructive"
      });
      return;
    }

    setWorkers([...workers, { ...newWorker, id: Date.now() }]);
    setNewWorker({ name: '', area: 'sala', shift: 'completa' });
    toast({
      title: "¡Trabajador añadido!",
      description: `${newWorker.name} ha sido añadido correctamente`,
    });
  };

  const removeWorker = (id) => {
    setWorkers(workers.filter(w => w.id !== id));
    toast({
      title: "Trabajador eliminado",
      description: "El trabajador ha sido eliminado de la lista",
    });
  };

  const calculateDistribution = () => {
    if (!totalAmount || parseFloat(totalAmount) <= 0) {
      toast({
        title: "Error",
        description: "Por favor, introduce una cantidad válida",
        variant: "destructive"
      });
      return;
    }

    if (workers.length === 0) {
      toast({
        title: "Error",
        description: "Añade al menos un trabajador para calcular",
        variant: "destructive"
      });
      return;
    }

    const pointsConfig = getPointsConfig();
    const workersWithPoints = workers.map(worker => {
      let points = 0;
      const key = `${worker.area}${worker.shift.charAt(0).toUpperCase() + worker.shift.slice(1)}`;
      points = pointsConfig[key] || 0;
      
      return { ...worker, points };
    });

    const totalPoints = workersWithPoints.reduce((sum, w) => sum + w.points, 0);
    
    if (totalPoints === 0) {
        toast({
            title: "Error de cálculo",
            description: "El total de puntos es 0. No se puede realizar el reparto.",
            variant: "destructive"
        });
        return;
    }

    const amountPerPoint = parseFloat(totalAmount) / totalPoints;

    const distribution = workersWithPoints.map(worker => ({
      ...worker,
      amount: (worker.points * amountPerPoint).toFixed(2)
    }));

    setResults(distribution);

    const history = JSON.parse(localStorage.getItem('tipsHistory') || '[]');
    history.unshift({
      id: Date.now(),
      date: new Date().toISOString(),
      totalAmount: parseFloat(totalAmount),
      workers: distribution,
      pointsConfig
    });
    localStorage.setItem('tipsHistory', JSON.stringify(history.slice(0, 50)));

    toast({
      title: "¡Reparto calculado!",
      description: `Se ha distribuido ${totalAmount}€ entre ${workers.length} trabajadores`,
    });
  };

  const copyResultsToClipboard = () => {
    if (!results) return;

    let textToCopy = `Reparto de Propinas - Total: ${totalAmount}€\n\n`;
    results.forEach(worker => {
      textToCopy += `${worker.name}: ${worker.amount}€\n`;
    });

    navigator.clipboard.writeText(textToCopy)
      .then(() => {
        toast({
          title: "¡Copiado!",
          description: "Resultados copiados al portapapeles.",
        });
      })
      .catch(() => {
        toast({
          title: "Error al copiar",
          description: "No se pudieron copiar los resultados. Inténtalo de nuevo.",
          variant: "destructive"
        });
      });
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="bg-gradient-to-br from-purple-900/50 to-indigo-900/50 backdrop-blur-xl border-white/10 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
              <DollarSign className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Bote Total</h2>
              <p className="text-sm text-gray-400">Introduce la cantidad total a repartir</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="totalAmount" className="text-lg">Cantidad (€)</Label>
            <Input
              id="totalAmount"
              type="number"
              step="0.01"
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
              placeholder="0.00"
              className="text-2xl h-14 bg-black/30 border-white/20 focus:border-purple-500"
            />
          </div>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Card className="bg-gradient-to-br from-indigo-900/50 to-purple-900/50 backdrop-blur-xl border-white/10 p-6">
          <h2 className="text-2xl font-bold mb-6 flex items-center">
            <Plus className="w-6 h-6 mr-2" />
            Añadir Trabajador
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="workerName">Nombre</Label>
              <Input
                id="workerName"
                value={newWorker.name}
                onChange={(e) => setNewWorker({ ...newWorker, name: e.target.value })}
                placeholder="Nombre del trabajador"
                className="bg-black/30 border-white/20 focus:border-purple-500"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="workerArea">Área</Label>
              <select
                id="workerArea"
                value={newWorker.area}
                onChange={(e) => setNewWorker({ ...newWorker, area: e.target.value })}
                className="w-full h-10 px-3 rounded-md bg-black/30 border border-white/20 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              >
                <option value="sala">Sala</option>
                <option value="cocina">Cocina</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="workerShift">Jornada</Label>
              <select
                id="workerShift"
                value={newWorker.shift}
                onChange={(e) => setNewWorker({ ...newWorker, shift: e.target.value })}
                className="w-full h-10 px-3 rounded-md bg-black/30 border border-white/20 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/50"
              >
                <option value="completa">Completa</option>
                <option value="media">Media</option>
              </select>
            </div>

            <div className="flex items-end">
              <Button
                onClick={addWorker}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Añadir
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>

      {workers.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="bg-gradient-to-br from-slate-900/50 to-indigo-900/50 backdrop-blur-xl border-white/10 p-6">
            <h2 className="text-2xl font-bold mb-6">Trabajadores ({workers.length})</h2>
            
            <div className="space-y-3">
              {workers.map((worker, index) => (
                <motion.div
                  key={worker.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center justify-between p-4 bg-black/30 rounded-lg border border-white/10 hover:border-purple-500/50 transition-all"
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center font-bold">
                      {worker.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-semibold">{worker.name}</p>
                      <p className="text-sm text-gray-400">
                        {worker.area === 'sala' ? '🍽️ Sala' : '👨‍🍳 Cocina'} • 
                        {worker.shift === 'completa' ? ' Jornada Completa' : ' Media Jornada'}
                      </p>
                    </div>
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeWorker(worker.id)}
                    className="hover:bg-red-500/20 hover:text-red-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </motion.div>
              ))}
            </div>

            <Button
              onClick={calculateDistribution}
              className="w-full mt-6 h-12 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-lg font-semibold"
            >
              <Calculator className="w-5 h-5 mr-2" />
              Calcular Reparto
            </Button>
          </Card>
        </motion.div>
      )}

      {results && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="bg-gradient-to-br from-green-900/50 to-emerald-900/50 backdrop-blur-xl border-green-500/30 p-6">
            <h2 className="text-2xl font-bold mb-6 flex items-center">
              <DollarSign className="w-6 h-6 mr-2 text-green-400" />
              Resultado del Reparto
            </h2>
            
            <div className="space-y-3">
              {results.map((worker, index) => (
                <motion.div
                  key={worker.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center justify-between p-4 bg-black/30 rounded-lg border border-green-500/20"
                >
                  <div>
                    <p className="font-semibold text-lg">{worker.name}</p>
                    <p className="text-sm text-gray-400">
                      {worker.points} punto{worker.points !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-400">{worker.amount}€</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-green-500/10 rounded-lg border border-green-500/30">
              <p className="text-center text-lg">
                <span className="text-gray-400">Total repartido:</span>{' '}
                <span className="font-bold text-green-400 text-2xl">{totalAmount}€</span>
              </p>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-6"
            >
              <Button
                onClick={copyResultsToClipboard}
                className="w-full h-12 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-lg font-semibold"
              >
                <Copy className="w-5 h-5 mr-2" />
                Copiar Resultados
              </Button>
            </motion.div>
          </Card>
        </motion.div>
      )}
    </div>
  );
};

export default Dashboard;