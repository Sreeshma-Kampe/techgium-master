import React from 'react';
import { motion } from 'framer-motion';
import { 
  Clock, 
  AlertTriangle, 
  Brain, 
  Zap, 
  CheckCircle,
  GraduationCap,
  ChevronRight
} from 'lucide-react';
import { useNetworkStore } from '../store/networkStore';
import { format } from 'date-fns';

const EventIcon = ({ type, severity }) => {
  const getConfig = () => {
    switch (type) {
      case 'anomaly':
        return { 
          icon: AlertTriangle, 
          bg: severity === 'critical' ? 'bg-neon-red/20' : 'bg-neon-amber/20',
          color: severity === 'critical' ? 'text-neon-red' : 'text-neon-amber'
        };
      case 'prediction':
        return { icon: Brain, bg: 'bg-purple-500/20', color: 'text-purple-400' };
      case 'action':
        return { icon: Zap, bg: 'bg-neon-blue/20', color: 'text-neon-blue' };
      case 'result':
        return { icon: CheckCircle, bg: 'bg-neon-green/20', color: 'text-neon-green' };
      case 'learning':
        return { icon: GraduationCap, bg: 'bg-cyan-500/20', color: 'text-cyan-400' };
      default:
        return { icon: Clock, bg: 'bg-gray-500/20', color: 'text-gray-400' };
    }
  };
  
  const config = getConfig();
  const Icon = config.icon;
  
  return (
    <div className={`p-2 rounded-lg ${config.bg}`}>
      <Icon className={`w-4 h-4 ${config.color}`} />
    </div>
  );
};

const EventItem = ({ event, isLatest }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className={`flex items-start gap-3 p-3 rounded-xl transition-colors ${
        isLatest ? 'bg-dark-700/50 border border-gray-700/50' : 'hover:bg-dark-700/30'
      }`}
    >
      <EventIcon type={event.type} severity={event.severity} />
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-medium text-white text-sm truncate">{event.title}</span>
          {isLatest && (
            <span className="px-2 py-0.5 text-[10px] bg-neon-green/20 text-neon-green rounded-full">
              Latest
            </span>
          )}
        </div>
        <p className="text-xs text-gray-500 mt-0.5 truncate">{event.description}</p>
      </div>
      
      <div className="text-[10px] text-gray-600 whitespace-nowrap">
        {format(event.timestamp, 'HH:mm:ss')}
      </div>
    </motion.div>
  );
};

const EventTimeline = () => {
  const { events } = useNetworkStore();
  
  return (
    <div className="bg-dark-800/50 backdrop-blur-sm rounded-2xl border border-gray-800/50 p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-gray-500/10">
          <Clock className="w-5 h-5 text-gray-400" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-white">Event & Learning Timeline</h2>
          <p className="text-xs text-gray-500">Continuous feedback loop • Model learning</p>
        </div>
        <div className="ml-auto text-xs text-gray-500">
          {events.length} events
        </div>
      </div>
      
      <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
        {events.length > 0 ? (
          events.map((event, index) => (
            <EventItem 
              key={event.id} 
              event={event} 
              isLatest={index === 0}
            />
          ))
        ) : (
          <div className="text-center py-12 text-gray-500">
            <Clock className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="text-sm">No events yet</p>
            <p className="text-xs mt-1 text-gray-600">
              Inject a fault or wait for AI predictions
            </p>
          </div>
        )}
      </div>
      
      {/* Learning Indicator */}
      <div className="mt-4 pt-4 border-t border-gray-700/50">
        <div className="flex items-center gap-3 text-xs text-gray-500">
          <motion.div
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <GraduationCap className="w-4 h-4 text-cyan-400" />
          </motion.div>
          <span>
            Feedback loop active: Model learns from outcomes → improves predictions
          </span>
        </div>
      </div>
    </div>
  );
};

export default EventTimeline;
