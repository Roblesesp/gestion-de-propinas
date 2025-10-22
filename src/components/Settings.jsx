import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Save, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { toast } from '@/components/ui/use-toast';

const DEFAULT_POINTS_CONFIG = {
  salaCompleta: 1.0,
  salaMedia: 0.5,
  cocinaCompleta: 1.0,
  cocinaMedia: 0.5
};

const Settings = () => {
  const [pointsConfig, setPointsConfig] = useState(DEFAULT_POINTS_CONFIG);

  useEffect(() => {
    const saved = localStorage.getItem('pointsConfig');
    if (saved) {
      setPointsConfig(JSON.parse(saved));
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem('pointsConfig', JSON.stringify(pointsConfig));
    toast({
      title: "¡Configuración guardada!",
      description: "Los puntos se han actualizado correctamente",
    });
  };

  const handleReset = () => {
    setPointsConfig(DEFAULT_POINTS_CONFIG);
    localStorage.setItem('pointsConfig', JSON.stringify(DEFAULT_POINTS_CONFIG));
    toast({
      title: "¡Configuración restaurada!",
      description: "Los puntos han vuelto a sus valores por defecto.",
    });
  };

  const updatePoints = (key, value) => {
    if (value === '') {
      setPointsConfig({ ...pointsConfig, [key]: '' });
      return;
    }
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue >= 0) {
      setPointsConfig({ ...pointsConfig, [key]: numValue });
    }
  };

  const handleBlur = (key, value) => {
    if (value === '') {
      setPointsConfig({ ...pointsConfig, [key]: 0 });
    }
  };

  const configurations = [
    {
      key: 'salaCompleta',
      title: 'Sala - Jornada Completa',
      icon: '🍽️',
      gradient: 'from-blue-500 to-cyan-500'
    },
    {
      key: 'salaMedia',
      title: 'Sala - Media Jornada',
      icon: '🍽️',
      gradient: 'from-blue-400 to-cyan-400'
    },
    {
      key: 'cocinaCompleta',
      title: 'Cocina - Jornada Completa',
      icon: '👨‍🍳',
      gradient: 'from-orange-500 to-red-500'
    },
    {
      key: 'cocinaMedia',
      title: 'Cocina - Media Jornada',
      icon: '👨‍🍳',
      gradient: 'from-orange-400 to-red-400'
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card className="bg-gradient-to-br from-purple-900/50 to-indigo-900/50 backdrop-blur-xl border-white/10 p-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
              <SettingsIcon className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">Configuración de Puntos</h2>
              <p className="text-sm text-gray-400">Ajusta los puntos para cada tipo de trabajador</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {configurations.map((config, index) => (
              <motion.div
                key={config.key}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="bg-black/30 border-white/10 p-6 hover:border-purple-500/50 transition-all">
                  <div className="flex items-center space-x-3 mb-4">
                    <div className={`w-10 h-10 bg-gradient-to-br ${config.gradient} rounded-lg flex items-center justify-center text-xl`}>
                      {config.icon}
                    </div>
                    <h3 className="font-semibold">{config.title}</h3>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor={config.key}>Puntos</Label>
                    <Input
                      id={config.key}
                      type="number"
                      step="0.1"
                      min="0"
                      value={pointsConfig[config.key]}
                      onChange={(e) => updatePoints(config.key, e.target.value)}
                      onBlur={(e) => handleBlur(config.key, e.target.value)}
                      className="bg-black/30 border-white/20 focus:border-purple-500 text-lg h-12"
                    />
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <Button
              onClick={handleSave}
              className="w-full h-12 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-lg font-semibold"
            >
              <Save className="w-5 h-5 mr-2" />
              Guardar Configuración
            </Button>
            <Button
              onClick={handleReset}
              variant="outline"
              className="w-full h-12 bg-transparent border-yellow-500 text-yellow-500 hover:bg-yellow-500/10 hover:text-yellow-400 text-lg font-semibold"
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              Restaurar
            </Button>
          </motion.div>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card className="bg-gradient-to-br from-indigo-900/30 to-purple-900/30 backdrop-blur-xl border-white/10 p-6">
          <h3 className="text-lg font-semibold mb-4">ℹ️ Información</h3>
          <div className="space-y-2 text-sm text-gray-300">
            <p>• Los puntos determinan la proporción del reparto que recibe cada trabajador</p>
            <p>• Un trabajador con 1.0 puntos recibe el doble que uno con 0.5 puntos</p>
            <p>• Puedes usar decimales para ajustes más precisos (ej: 0.75, 1.25)</p>
            <p>• Los cambios se aplicarán a los próximos repartos calculados</p>
          </div>
        </Card>
      </motion.div>
    </div>
  );
};

export default Settings;